const CHUNK_SIZE = 1024 * 512; // 512KB chunks
const MAX_FILE_SIZE = 2 * 1024 * 1024 * 1024;

const state = {
  transferId: null,
  keyB64: null,
  files: [],
  shareLink: null,
};

const el = {
  uploadView: document.getElementById('uploadView'),
  downloadView: document.getElementById('downloadView'),
  fileInput: document.getElementById('fileInput'),
  dropZone: document.getElementById('dropZone'),
  uploadList: document.getElementById('uploadList'),
  downloadList: document.getElementById('downloadList'),
  linkBox: document.getElementById('linkBox'),
  shareLink: document.getElementById('shareLink'),
  copyBtn: document.getElementById('copyBtn'),
  deleteBtn: document.getElementById('deleteBtn'),
  qrImage: document.getElementById('qrImage'),
  limits: document.getElementById('limits'),
  tpl: document.getElementById('progressItemTpl'),
  themeToggle: document.getElementById('themeToggle'),
};

function bytesHuman(bytes) {
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let i = 0;
  while (value > 1024 && i < units.length - 1) {
    value /= 1024;
    i += 1;
  }
  return `${value.toFixed(value < 10 && i > 0 ? 1 : 0)} ${units[i]}`;
}

function toB64(bytes) {
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function fromB64(base64url) {
  const base64 = base64url.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  return new Uint8Array([...binary].map((char) => char.charCodeAt(0)));
}

async function generateAesKey() {
  const key = await crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );
  const raw = new Uint8Array(await crypto.subtle.exportKey('raw', key));
  return { key, keyB64: toB64(raw) };
}

function ivFrom(fileIndex, chunkIndex) {
  const iv = new Uint8Array(12);
  const view = new DataView(iv.buffer);
  view.setUint32(0, fileIndex);
  view.setUint32(4, chunkIndex);
  crypto.getRandomValues(iv.subarray(8));
  return iv;
}

async function encryptChunk(key, fileIndex, chunkIndex, plainChunk) {
  const iv = ivFrom(fileIndex, chunkIndex);
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    plainChunk
  );

  // Prefix each payload with IV to allow stateless decryption.
  const payload = new Uint8Array(iv.length + encrypted.byteLength);
  payload.set(iv, 0);
  payload.set(new Uint8Array(encrypted), iv.length);
  return payload;
}

async function decryptChunk(key, encryptedChunk) {
  const iv = encryptedChunk.slice(0, 12);
  const cipher = encryptedChunk.slice(12);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipher);
  return new Uint8Array(plain);
}

function buildFileMetadata(files) {
  return files.map((file) => ({
    filename: file.name,
    size: file.size,
    chunkSize: CHUNK_SIZE,
    totalChunks: Math.ceil(file.size / CHUNK_SIZE),
  }));
}

function createProgressItem(container, name, label = 'En attente…') {
  const node = el.tpl.content.cloneNode(true);
  const item = node.querySelector('.item');
  const nameEl = node.querySelector('.name');
  const statusEl = node.querySelector('.status');
  const percentEl = node.querySelector('.percent');
  const progressEl = node.querySelector('progress');

  nameEl.textContent = name;
  statusEl.textContent = label;

  container.appendChild(node);

  return {
    update(percent, statusText) {
      const p = Math.max(0, Math.min(100, percent));
      progressEl.value = p;
      percentEl.textContent = `${p.toFixed(0)}%`;
      statusEl.textContent = statusText;
    },
    done(statusText) {
      progressEl.value = 100;
      percentEl.textContent = '100%';
      statusEl.textContent = statusText;
    },
    item,
  };
}

async function postTransfer(files) {
  const response = await fetch('/api/transfers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ files: buildFileMetadata(files) }),
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || 'Unable to create transfer');
  }

  return response.json();
}

async function uploadChunk(transferId, fileIndex, chunkIndex, payload) {
  const response = await fetch(`/api/transfers/${transferId}/chunks?fileIndex=${fileIndex}&chunkIndex=${chunkIndex}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/octet-stream' },
    body: payload,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || 'Chunk upload failed');
  }
}

async function completeTransfer(transferId) {
  await fetch(`/api/transfers/${transferId}/complete`, { method: 'POST' });
}

async function startUpload(selectedFiles) {
  const files = [...selectedFiles];
  if (!files.length) return;

  const tooLarge = files.find((f) => f.size > MAX_FILE_SIZE);
  if (tooLarge) {
    alert(`Le fichier ${tooLarge.name} dépasse la limite.`);
    return;
  }

  el.uploadList.innerHTML = '';
  const progressEntries = files.map((file) => createProgressItem(el.uploadList, file.name));

  const { key, keyB64 } = await generateAesKey();
  state.keyB64 = keyB64;

  const transfer = await postTransfer(files);
  state.transferId = transfer.transferId;

  const baseUrl = transfer.publicBaseUrl || location.origin;
  const shareUrl = `${baseUrl}${transfer.downloadPageUrl}#${keyB64}`;
  state.shareLink = shareUrl;
  el.shareLink.value = shareUrl;
  el.linkBox.classList.remove('hidden');
  el.qrImage.src = `/api/transfers/${transfer.transferId}/qr?url=${encodeURIComponent(shareUrl)}`;

  const previousHint = el.linkBox.querySelector('.public-url-hint');
  if (previousHint) previousHint.remove();

  if (baseUrl.includes('localhost') || baseUrl.includes('127.0.0.1')) {
    const hint = document.createElement('p');
    hint.className = 'muted public-url-hint';
    hint.textContent = '⚠️ Ce lien utilise localhost. Pour le partager à distance, configure PUBLIC_BASE_URL (ex: https://mon-domaine.com) ou utilise un tunnel (ngrok/cloudflared).';
    el.linkBox.appendChild(hint);
  }

  for (let fileIndex = 0; fileIndex < files.length; fileIndex += 1) {
    const file = files[fileIndex];
    const entry = progressEntries[fileIndex];
    const chunks = Math.ceil(file.size / CHUNK_SIZE);

    for (let chunkIndex = 0; chunkIndex < chunks; chunkIndex += 1) {
      const start = chunkIndex * CHUNK_SIZE;
      const end = Math.min(file.size, start + CHUNK_SIZE);
      const plainChunk = new Uint8Array(await file.slice(start, end).arrayBuffer());
      const encryptedPayload = await encryptChunk(key, fileIndex, chunkIndex, plainChunk);
      await uploadChunk(transfer.transferId, fileIndex, chunkIndex, encryptedPayload);

      const progress = ((chunkIndex + 1) / chunks) * 100;
      entry.update(progress, `Envoi en cours • ${bytesHuman(end)} / ${bytesHuman(file.size)}`);
    }

    entry.done('Terminé');
  }

  await completeTransfer(transfer.transferId);
}

async function waitForChunk(transferId, fileIndex, chunkIndex) {
  while (true) {
    const response = await fetch(`/api/transfers/${transferId}/chunks?fileIndex=${fileIndex}&chunkIndex=${chunkIndex}`, {
      cache: 'no-store',
    });

    if (response.ok) {
      return new Uint8Array(await response.arrayBuffer());
    }

    if (response.status === 425) {
      await new Promise((resolve) => setTimeout(resolve, 600));
      continue;
    }

    throw new Error(`Chunk indisponible (${response.status})`);
  }
}

async function downloadFlow(transferId, keyB64) {
  const raw = fromB64(keyB64);
  const key = await crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['decrypt']);

  const manifestRes = await fetch(`/api/transfers/${transferId}/manifest`, { cache: 'no-store' });
  if (!manifestRes.ok) {
    throw new Error('Lien invalide ou expiré');
  }

  const manifest = await manifestRes.json();
  el.downloadList.innerHTML = '';

  for (const file of manifest.files) {
    const progress = createProgressItem(el.downloadList, file.filename, 'Préparation…');
    const chunks = [];

    for (let chunkIndex = 0; chunkIndex < file.totalChunks; chunkIndex += 1) {
      const encryptedChunk = await waitForChunk(transferId, file.fileIndex, chunkIndex);
      const plainChunk = await decryptChunk(key, encryptedChunk);
      chunks.push(plainChunk);

      const doneBytes = Math.min((chunkIndex + 1) * file.chunkSize, file.size);
      progress.update((doneBytes / file.size) * 100, `Téléchargement • ${bytesHuman(doneBytes)} / ${bytesHuman(file.size)}`);
    }

    const blob = new Blob(chunks, { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.filename;
    a.textContent = `Télécharger ${file.filename}`;
    a.className = 'muted';

    progress.item.appendChild(a);
    progress.done('Prêt');
  }
}

function setupTheme() {
  const key = 'securedrop-theme';
  const current = localStorage.getItem(key);
  if (current === 'dark') {
    document.documentElement.classList.add('dark');
  }

  el.themeToggle.addEventListener('click', () => {
    document.documentElement.classList.toggle('dark');
    const isDark = document.documentElement.classList.contains('dark');
    localStorage.setItem(key, isDark ? 'dark' : 'light');
  });
}

function setupDnD() {
  const prevent = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach((eventName) => {
    el.dropZone.addEventListener(eventName, prevent);
  });

  ['dragenter', 'dragover'].forEach((eventName) => {
    el.dropZone.addEventListener(eventName, () => el.dropZone.classList.add('dragging'));
  });

  ['dragleave', 'drop'].forEach((eventName) => {
    el.dropZone.addEventListener(eventName, () => el.dropZone.classList.remove('dragging'));
  });

  el.dropZone.addEventListener('drop', (event) => {
    const files = event.dataTransfer?.files;
    if (files?.length) {
      startUpload(files).catch((error) => alert(error.message));
    }
  });

  el.dropZone.addEventListener('click', () => el.fileInput.click());
  el.fileInput.addEventListener('change', () => startUpload(el.fileInput.files).catch((error) => alert(error.message)));
}

function setupActions() {
  el.copyBtn.addEventListener('click', async () => {
    if (!state.shareLink) return;
    await navigator.clipboard.writeText(state.shareLink);
    el.copyBtn.textContent = 'Copié';
    setTimeout(() => {
      el.copyBtn.textContent = 'Copier';
    }, 1000);
  });

  el.deleteBtn.addEventListener('click', async () => {
    if (!state.transferId) return;
    await fetch(`/api/transfers/${state.transferId}`, { method: 'DELETE' });
    alert('Transfert supprimé');
  });

  el.limits.textContent = `Limite par fichier: ${bytesHuman(MAX_FILE_SIZE)} • Rétention: 24h`;
}

async function init() {
  setupTheme();
  setupDnD();
  setupActions();

  const isDownloadPage = location.pathname.startsWith('/download/');
  if (!isDownloadPage) return;

  el.uploadView.classList.add('hidden');
  el.downloadView.classList.remove('hidden');

  const transferId = location.pathname.split('/').pop();
  const keyB64 = location.hash.replace('#', '');

  if (!keyB64) {
    el.downloadList.innerHTML = '<p>Clé absente dans le lien (#fragment). Impossible de déchiffrer.</p>';
    return;
  }

  try {
    await downloadFlow(transferId, keyB64);
  } catch (error) {
    el.downloadList.innerHTML = `<p>${error.message}</p>`;
  }
}

init();
