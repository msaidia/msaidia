const fs = require('fs');
const path = require('path');
const { EventEmitter } = require('events');

const uploadsRoot = path.join(__dirname, '..', 'data', 'uploads');
const transferEvents = new Map();

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function getTransferDir(transferId) {
  return path.join(uploadsRoot, transferId);
}

function getChunkPath(transferId, fileIndex, chunkIndex) {
  return path.join(getTransferDir(transferId), `f${fileIndex}`, `${chunkIndex}.bin`);
}

function ensureTransferDirs(transferId, fileCount) {
  ensureDir(getTransferDir(transferId));
  for (let i = 0; i < fileCount; i += 1) {
    ensureDir(path.join(getTransferDir(transferId), `f${i}`));
  }
}

function writeChunk(transferId, fileIndex, chunkIndex, buffer) {
  const chunkPath = getChunkPath(transferId, fileIndex, chunkIndex);
  ensureDir(path.dirname(chunkPath));
  fs.writeFileSync(chunkPath, buffer);

  const emitter = transferEvents.get(transferId);
  if (emitter) {
    emitter.emit('chunk', { fileIndex, chunkIndex });
  }
}

function readChunkIfExists(transferId, fileIndex, chunkIndex) {
  const chunkPath = getChunkPath(transferId, fileIndex, chunkIndex);
  if (!fs.existsSync(chunkPath)) return null;
  return fs.readFileSync(chunkPath);
}

function deleteTransferFiles(transferId) {
  fs.rmSync(getTransferDir(transferId), { recursive: true, force: true });
  transferEvents.delete(transferId);
}

function getTransferEmitter(transferId) {
  if (!transferEvents.has(transferId)) {
    transferEvents.set(transferId, new EventEmitter());
  }
  return transferEvents.get(transferId);
}

module.exports = {
  ensureTransferDirs,
  writeChunk,
  readChunkIfExists,
  deleteTransferFiles,
  getTransferEmitter,
};
