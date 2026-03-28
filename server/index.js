const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');
const db = require('./db');
const {
  ensureTransferDirs,
  writeChunk,
  readChunkIfExists,
  deleteTransferFiles,
  getTransferEmitter,
} = require('./storage');

const PORT = process.env.PORT || 3000;
const MAX_FILE_SIZE = Number(process.env.MAX_FILE_SIZE || 2 * 1024 * 1024 * 1024); // 2GB
const RETENTION_HOURS = Number(process.env.RETENTION_HOURS || 24);

const app = express();

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(morgan('combined'));
app.use(express.json({ limit: '2mb' }));

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

app.use('/api', apiLimiter);

app.use(express.static(path.join(__dirname, '..', 'public')));


function getPublicBaseUrl(req) {
  const envUrl = process.env.PUBLIC_BASE_URL;
  if (envUrl) return envUrl.replace(/\/$/, '');

  const protoHeader = req.headers['x-forwarded-proto'];
  const hostHeader = req.headers['x-forwarded-host'] || req.headers.host;
  const proto = (Array.isArray(protoHeader) ? protoHeader[0] : protoHeader) || req.protocol;

  if (hostHeader) return `${proto}://${hostHeader}`;
  return `${req.protocol}://${req.get('host')}`;
}


function nowIso() {
  return new Date().toISOString();
}

function expiryIso() {
  return new Date(Date.now() + RETENTION_HOURS * 60 * 60 * 1000).toISOString();
}

function transferBase(transferId) {
  const transfer = db
    .prepare('SELECT * FROM transfers WHERE id = ?')
    .get(transferId);
  if (!transfer) return null;

  const files = db
    .prepare('SELECT file_index, filename, size, chunk_size, total_chunks, uploaded_chunks, uploaded_bytes FROM files WHERE transfer_id = ? ORDER BY file_index ASC')
    .all(transferId);

  return { ...transfer, files };
}

app.post('/api/transfers', (req, res) => {
  const { files } = req.body;

  if (!Array.isArray(files) || files.length === 0) {
    return res.status(400).json({ error: 'files is required' });
  }

  let totalSize = 0;
  for (const file of files) {
    if (!file.filename || !Number.isInteger(file.size) || !Number.isInteger(file.chunkSize) || !Number.isInteger(file.totalChunks)) {
      return res.status(400).json({ error: 'invalid file metadata' });
    }
    if (file.size > MAX_FILE_SIZE) {
      return res.status(413).json({ error: `file too large (${file.filename})` });
    }
    totalSize += file.size;
  }

  const transferId = uuidv4();

  db.prepare('INSERT INTO transfers (id, created_at, expiry_date, status, total_files, total_size) VALUES (?, ?, ?, ?, ?, ?)')
    .run(transferId, nowIso(), expiryIso(), 'uploading', files.length, totalSize);

  const insertFile = db.prepare(
    'INSERT INTO files (transfer_id, file_index, filename, size, chunk_size, total_chunks, uploaded_chunks, uploaded_bytes) VALUES (?, ?, ?, ?, ?, ?, 0, 0)'
  );

  const tx = db.transaction((metadataFiles) => {
    metadataFiles.forEach((file, fileIndex) => {
      insertFile.run(transferId, fileIndex, file.filename, file.size, file.chunkSize, file.totalChunks);
    });
  });

  tx(files);

  ensureTransferDirs(transferId, files.length);

  const publicBaseUrl = getPublicBaseUrl(req);

  return res.status(201).json({
    transferId,
    expiryDate: db.prepare('SELECT expiry_date FROM transfers WHERE id = ?').get(transferId).expiry_date,
    uploadChunkUrl: `/api/transfers/${transferId}/chunks`,
    downloadPageUrl: `/download/${transferId}`,
    publicBaseUrl,
  });
});

app.put('/api/transfers/:id/chunks', express.raw({ type: 'application/octet-stream', limit: '64mb' }), (req, res) => {
  const { id } = req.params;
  const fileIndex = Number(req.query.fileIndex);
  const chunkIndex = Number(req.query.chunkIndex);

  if (!Number.isInteger(fileIndex) || !Number.isInteger(chunkIndex)) {
    return res.status(400).json({ error: 'fileIndex and chunkIndex are required' });
  }

  const transfer = transferBase(id);
  if (!transfer) return res.status(404).json({ error: 'transfer not found' });
  if (transfer.status === 'deleted') return res.status(410).json({ error: 'transfer deleted' });

  if (new Date(transfer.expiry_date).getTime() <= Date.now()) {
    return res.status(410).json({ error: 'transfer expired' });
  }

  const file = transfer.files.find((f) => f.file_index === fileIndex);
  if (!file) return res.status(404).json({ error: 'file metadata not found' });

  if (!req.body || req.body.length === 0) {
    return res.status(400).json({ error: 'empty chunk payload' });
  }

  writeChunk(id, fileIndex, chunkIndex, req.body);

  db.prepare('UPDATE files SET uploaded_chunks = uploaded_chunks + 1, uploaded_bytes = uploaded_bytes + ? WHERE transfer_id = ? AND file_index = ?')
    .run(req.body.length, id, fileIndex);

  const stats = db
    .prepare('SELECT SUM(uploaded_chunks) as uploadedChunks, SUM(total_chunks) as totalChunks FROM files WHERE transfer_id = ?')
    .get(id);

  if (stats.uploadedChunks >= stats.totalChunks) {
    db.prepare('UPDATE transfers SET status = ? WHERE id = ?').run('complete', id);
    getTransferEmitter(id).emit('complete');
  }

  return res.json({ ok: true });
});

app.post('/api/transfers/:id/complete', (req, res) => {
  const { id } = req.params;
  const transfer = transferBase(id);
  if (!transfer) return res.status(404).json({ error: 'transfer not found' });

  db.prepare('UPDATE transfers SET status = ? WHERE id = ?').run('complete', id);
  getTransferEmitter(id).emit('complete');

  return res.json({ ok: true });
});

app.get('/api/transfers/:id/manifest', (req, res) => {
  const { id } = req.params;
  const transfer = transferBase(id);
  if (!transfer) return res.status(404).json({ error: 'transfer not found' });

  if (new Date(transfer.expiry_date).getTime() <= Date.now()) {
    return res.status(410).json({ error: 'transfer expired' });
  }

  return res.json({
    id: transfer.id,
    status: transfer.status,
    expiryDate: transfer.expiry_date,
    totalFiles: transfer.total_files,
    totalSize: transfer.total_size,
    files: transfer.files.map((f) => ({
      fileIndex: f.file_index,
      filename: f.filename,
      size: f.size,
      chunkSize: f.chunk_size,
      totalChunks: f.total_chunks,
      uploadedChunks: f.uploaded_chunks,
      uploadedBytes: f.uploaded_bytes,
    })),
  });
});

app.get('/api/transfers/:id/chunks', (req, res) => {
  const { id } = req.params;
  const fileIndex = Number(req.query.fileIndex);
  const chunkIndex = Number(req.query.chunkIndex);

  if (!Number.isInteger(fileIndex) || !Number.isInteger(chunkIndex)) {
    return res.status(400).json({ error: 'fileIndex and chunkIndex are required' });
  }

  const transfer = transferBase(id);
  if (!transfer) return res.status(404).json({ error: 'transfer not found' });

  const transferExpired = new Date(transfer.expiry_date).getTime() <= Date.now();
  if (transferExpired || transfer.status === 'deleted') {
    return res.status(410).json({ error: 'transfer unavailable' });
  }

  const chunk = readChunkIfExists(id, fileIndex, chunkIndex);
  if (chunk) {
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Cache-Control', 'no-store');
    return res.send(chunk);
  }

  if (transfer.status === 'complete') {
    return res.status(404).json({ error: 'chunk not found' });
  }

  const emitter = getTransferEmitter(id);
  const timeout = setTimeout(() => {
    emitter.removeListener('chunk', onChunk);
    emitter.removeListener('complete', onComplete);
    res.status(425).json({ error: 'chunk not uploaded yet' });
  }, 20000);

  function cleanup() {
    clearTimeout(timeout);
    emitter.removeListener('chunk', onChunk);
    emitter.removeListener('complete', onComplete);
  }

  function onChunk(event) {
    if (event.fileIndex === fileIndex && event.chunkIndex === chunkIndex) {
      const data = readChunkIfExists(id, fileIndex, chunkIndex);
      if (data) {
        cleanup();
        res.setHeader('Content-Type', 'application/octet-stream');
        res.setHeader('Cache-Control', 'no-store');
        res.send(data);
      }
    }
  }

  function onComplete() {
    cleanup();
    res.status(404).json({ error: 'chunk not found' });
  }

  emitter.on('chunk', onChunk);
  emitter.on('complete', onComplete);
});

app.delete('/api/transfers/:id', (req, res) => {
  const { id } = req.params;
  const transfer = transferBase(id);
  if (!transfer) return res.status(404).json({ error: 'transfer not found' });

  db.prepare('UPDATE transfers SET status = ? WHERE id = ?').run('deleted', id);
  deleteTransferFiles(id);

  return res.json({ ok: true });
});

app.get('/api/transfers/:id/qr', async (req, res) => {
  const { id } = req.params;
  const fullUrl = req.query.url;
  if (!fullUrl || typeof fullUrl !== 'string') {
    return res.status(400).json({ error: 'url query parameter is required' });
  }

  try {
    const png = await QRCode.toBuffer(fullUrl, { width: 280, margin: 1 });
    res.setHeader('Content-Type', 'image/png');
    res.send(png);
  } catch (error) {
    res.status(500).json({ error: 'unable to generate qr' });
  }
});

function cleanupExpiredTransfers() {
  const expired = db
    .prepare("SELECT id FROM transfers WHERE expiry_date <= ? OR status = 'deleted'")
    .all(nowIso());

  const deleteTransfer = db.prepare('DELETE FROM transfers WHERE id = ?');

  expired.forEach((row) => {
    deleteTransferFiles(row.id);
    deleteTransfer.run(row.id);
  });
}

setInterval(cleanupExpiredTransfers, 5 * 60 * 1000);
cleanupExpiredTransfers();

app.get('/download/:id', (_, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

if (require.main === module) {
  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

module.exports = app;
