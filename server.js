const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const QRCode = require('qrcode');

const app = express();
const PORT = process.env.PORT || 3000;
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;
const MAX_FILE_SIZE_BYTES = Number(process.env.MAX_FILE_SIZE_BYTES || 1024 * 1024 * 1024); // 1 GB

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const fileIndex = new Map();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const id = crypto.randomUUID().replace(/-/g, '');
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${id}_${safeName}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
});

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Aucun fichier envoyé.' });
    }

    const id = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
    const downloadUrl = `${BASE_URL}/api/file/${id}/download`;

    fileIndex.set(id, {
      id,
      path: req.file.path,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      uploadedAt: new Date().toISOString(),
    });

    const qrCodeDataUrl = await QRCode.toDataURL(downloadUrl, {
      errorCorrectionLevel: 'M',
      width: 280,
      margin: 2,
    });

    return res.status(201).json({
      id,
      fileName: req.file.originalname,
      size: req.file.size,
      downloadUrl,
      qrCodeDataUrl,
    });
  } catch (error) {
    return res.status(500).json({ error: 'Erreur interne pendant l\'upload.' });
  }
});

app.get('/api/file/:id/download', (req, res) => {
  const entry = fileIndex.get(req.params.id);
  if (!entry || !fs.existsSync(entry.path)) {
    return res.status(404).send('Fichier introuvable ou expiré.');
  }

  return res.download(entry.path, entry.originalName);
});

app.get('/api/file/:id/meta', (req, res) => {
  const entry = fileIndex.get(req.params.id);
  if (!entry || !fs.existsSync(entry.path)) {
    return res.status(404).json({ error: 'Fichier introuvable ou expiré.' });
  }

  return res.json({
    id: entry.id,
    fileName: entry.originalName,
    size: entry.size,
    uploadedAt: entry.uploadedAt,
    downloadUrl: `${BASE_URL}/api/file/${entry.id}/download`,
  });
});

app.use((err, req, res, next) => {
  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      error: `Fichier trop volumineux. Limite: ${(MAX_FILE_SIZE_BYTES / (1024 * 1024)).toFixed(0)} MB.`,
    });
  }

  return res.status(500).json({ error: 'Erreur serveur.' });
});

app.listen(PORT, () => {
  console.log(`✅ File sharing app running on ${BASE_URL}`);
});
