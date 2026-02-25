const authScreen = document.getElementById('authScreen');
const appScreen = document.getElementById('appScreen');
const loginForm = document.getElementById('loginForm');
const logoutBtn = document.getElementById('logoutBtn');

const tabs = document.querySelectorAll('.tab');
const panels = document.querySelectorAll('.tab-panel');

const batchRows = document.getElementById('batchRows');
const ticketForm = document.getElementById('ticketForm');
const ticketList = document.getElementById('ticketList');
const drugSearch = document.getElementById('drugSearch');
const drugCards = document.getElementById('drugCards');

const batches = [
  { name: 'Claims_Daily_Summary', frequency: 'Quotidien', lastRun: '07:00', status: 'Réussi', css: 'ok' },
  { name: 'Fraud_Risk_Scoring', frequency: 'Toutes les 4h', lastRun: '10:00', status: 'Attention', css: 'warn' },
  { name: 'Provider_Reconciliation', frequency: 'Hebdomadaire', lastRun: 'Lun 06:00', status: 'Erreur', css: 'error' }
];

const drugs = [
  { name: 'Amoxicilline', class: 'Antibiotique', coverage: 'Remboursé à 70%', alert: 'Vérifier dosage pédiatrique' },
  { name: 'Metformine', class: 'Antidiabétique', coverage: 'Remboursé à 80%', alert: 'Contrôle interactions rénales' },
  { name: 'Apixaban', class: 'Anticoagulant', coverage: 'Remboursé à 65%', alert: 'Validation ordonnance spécialiste' },
  { name: 'Atorvastatine', class: 'Hypolipémiant', coverage: 'Remboursé à 75%', alert: 'Suivre tolérance hépatique' }
];

function renderBatches() {
  batchRows.innerHTML = batches.map(batch => `
    <tr>
      <td>${batch.name}</td>
      <td>${batch.frequency}</td>
      <td>${batch.lastRun}</td>
      <td class="status ${batch.css}">${batch.status}</td>
    </tr>
  `).join('');
}

function renderDrugs(filter = '') {
  const normalized = filter.toLowerCase().trim();
  const shown = drugs.filter(d => d.name.toLowerCase().includes(normalized) || d.class.toLowerCase().includes(normalized));

  drugCards.innerHTML = shown.map(d => `
    <article class="drug-card">
      <h4>${d.name}</h4>
      <p><strong>Classe:</strong> ${d.class}</p>
      <p><strong>Couverture:</strong> ${d.coverage}</p>
      <p><strong>Alerte claims:</strong> ${d.alert}</p>
    </article>
  `).join('');
}

loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  if (!email || password.length < 6) return;

  authScreen.classList.remove('active');
  appScreen.classList.add('active');
  renderBatches();
  renderDrugs();
});

logoutBtn.addEventListener('click', () => {
  appScreen.classList.remove('active');
  authScreen.classList.add('active');
  loginForm.reset();
});

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    panels.forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(tab.dataset.tab).classList.add('active');
  });
});

ticketForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = document.getElementById('ticketTitle').value;
  const priority = document.getElementById('ticketPriority').value;
  const desc = document.getElementById('ticketDesc').value;

  const li = document.createElement('li');
  li.innerHTML = `<strong>${title}</strong> — Priorité: ${priority}<br>${desc}`;
  ticketList.prepend(li);
  ticketForm.reset();
});

drugSearch.addEventListener('input', (e) => renderDrugs(e.target.value));
