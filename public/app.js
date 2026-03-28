const uploadForm = document.getElementById('uploadForm');
const statusEl = document.getElementById('status');
const resultEl = document.getElementById('result');
const downloadLinkInput = document.getElementById('downloadLink');
const qrImage = document.getElementById('qrImage');
const copyBtn = document.getElementById('copyBtn');
const submitBtn = document.getElementById('submitBtn');

uploadForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const fileInput = document.getElementById('fileInput');
  const file = fileInput.files[0];

  if (!file) {
    statusEl.textContent = 'Veuillez sélectionner un fichier.';
    return;
  }

  const formData = new FormData();
  formData.append('file', file);

  try {
    submitBtn.disabled = true;
    statusEl.textContent = 'Upload en cours...';

    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Erreur pendant l\'upload.');
    }

    downloadLinkInput.value = data.downloadUrl;
    qrImage.src = data.qrCodeDataUrl;
    resultEl.classList.remove('hidden');
    statusEl.textContent = '✅ Fichier uploadé avec succès.';
  } catch (error) {
    statusEl.textContent = `❌ ${error.message}`;
  } finally {
    submitBtn.disabled = false;
  }
});

copyBtn.addEventListener('click', async () => {
  if (!downloadLinkInput.value) return;

  await navigator.clipboard.writeText(downloadLinkInput.value);
  copyBtn.textContent = 'Copié';

  setTimeout(() => {
    copyBtn.textContent = 'Copier';
  }, 1500);
});
