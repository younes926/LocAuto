const imageFallback = 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=900&q=80';
const demoCars = [
  { id: 'demo-1', title: 'Peugeot 208', category: 'citadine', city: 'Paris 11e', price: 39, seats: 5, transmission: 'Manuelle', fuel: 'Essence', rating: '4,9', reviews: 18, image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80', badge: 'Exemple de démo' },
  { id: 'demo-2', title: 'Renault Captur', category: 'suv', city: 'Boulogne-Billancourt', price: 56, seats: 5, transmission: 'Automatique', fuel: 'Hybride', rating: '4,8', reviews: 12, image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=900&q=80', badge: 'Exemple de démo' },
  { id: 'demo-3', title: 'Fiat 500e', category: 'electrique', city: 'Paris 15e', price: 48, seats: 4, transmission: 'Automatique', fuel: 'Électrique', rating: '5,0', reviews: 9, image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=80', badge: 'Exemple de démo' },
  { id: 'demo-4', title: 'Citroën C3', category: 'citadine', city: 'Montreuil', price: 34, seats: 5, transmission: 'Manuelle', fuel: 'Essence', rating: '4,7', reviews: 21, image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=900&q=80', badge: 'Exemple de démo' },
  { id: 'demo-5', title: 'Volkswagen Tiguan', category: 'suv', city: 'Saint-Denis', price: 69, seats: 5, transmission: 'Automatique', fuel: 'Diesel', rating: '4,9', reviews: 14, image: 'https://images.unsplash.com/photo-151 SUV?auto=format&fit=crop&w=900&q=80', badge: 'Exemple de démo' },
  { id: 'demo-6', title: 'Tesla Model 3', category: 'electrique', city: 'Versailles', price: 85, seats: 5, transmission: 'Automatique', fuel: 'Électrique', rating: '4,9', reviews: 7, image: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=900&q=80', badge: 'Exemple de démo' }
];
demoCars[4].image = 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=900&q=80';
let activeFilter = 'all';
let searchCity = '';
let sortMode = 'recommended';
let savedIds = new Set();
let supabase = null;
let currentUser = null;
let currentProfile = null;
let liveCars = [];
const grid = document.querySelector('#car-grid');
const count = document.querySelector('#results-count');
const emptyState = document.querySelector('#empty-state');
const listingDialog = document.querySelector('#listing-dialog');
const contactDialog = document.querySelector('#contact-dialog');

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
function categoryName(category) {
  return ({ citadine: 'Citadine', suv: 'SUV & familiale', electrique: 'Électrique' })[category] || 'Voiture';
}
function allCars() { return [...liveCars, ...demoCars]; }
function renderCars() {
  let cars = allCars().filter(car => activeFilter === 'all' || car.category === activeFilter);
  if (searchCity.trim()) {
    const query = searchCity.trim().toLocaleLowerCase('fr');
    cars = cars.filter(car => car.city.toLocaleLowerCase('fr').includes(query));
  }
  if (sortMode === 'price-asc') cars.sort((a, b) => Number(a.price) - Number(b.price));
  if (sortMode === 'price-desc') cars.sort((a, b) => Number(b.price) - Number(a.price));
  count.textContent = `${cars.length} voiture${cars.length > 1 ? 's' : ''}`;
  emptyState.hidden = cars.length !== 0;
  grid.hidden = cars.length === 0;
  grid.innerHTML = cars.map(car => `
    <article class="car-card">
      <div class="car-photo-wrap"><img class="car-photo" src="${escapeHTML(car.image || imageFallback)}" alt="${escapeHTML(car.title)}" loading="lazy" onerror="this.src='${imageFallback}'"><span class="car-badge">${escapeHTML(car.badge || categoryName(car.category))}</span><button class="heart-button${savedIds.has(car.id) ? ' is-saved' : ''}" type="button" aria-label="${savedIds.has(car.id) ? 'Retirer des favoris' : 'Ajouter aux favoris'}" aria-pressed="${savedIds.has(car.id)}" data-save="${escapeHTML(car.id)}">${savedIds.has(car.id) ? '♥' : '♡'}</button></div>
      <div class="car-info"><div class="car-topline"><h3 class="car-title">${escapeHTML(car.title)}</h3><span class="car-rating"><b>★</b> ${escapeHTML(car.rating || '—')} <span>(${escapeHTML(car.reviews || 'démo')})</span></span></div><p class="car-location">⌖ &nbsp;${escapeHTML(car.city)} · ${escapeHTML(categoryName(car.category))}</p><div class="car-specs"><span>♙ ${escapeHTML(car.seats)} places</span><span>⚙ ${escapeHTML(car.transmission || 'Selon annonce')}</span><span>⛽ ${escapeHTML(car.fuel || categoryName(car.category))}</span></div><div class="car-bottom"><span class="car-price">${escapeHTML(car.price)} € <small>/ jour*</small></span><button class="details-button" type="button" data-contact="${escapeHTML(car.id)}">Voir l'annonce ↗</button></div></div>
    </article>`).join('');
}

function addInterfaceStyles() {
  const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = 'account-legal.css'; document.head.append(link);
}
function addAccountControl() {
  const topbar = document.querySelector('.topbar');
  const button = document.createElement('button'); button.className = 'button button-outline button-small account-trigger'; button.type = 'button'; button.id = 'account-trigger'; button.textContent = 'Mon compte';
  topbar?.insertBefore(button, topbar.querySelector('[data-open-listing]'));
  const footer = document.querySelector('.footer');
  if (footer) {
    const nav = document.createElement('nav'); nav.className = 'legal-links'; nav.setAttribute('aria-label', 'Informations légales');
    nav.innerHTML = '<a href="mentions-legales.html">Mentions légales</a><a href="confidentialite.html">Confidentialité</a><a href="conditions.html">Conditions d’utilisation</a><a href="cookies.html">Cookies</a>';
    footer.append(nav);
  }
  const dialog = document.createElement('dialog'); dialog.className = 'site-dialog account-dialog'; dialog.id = 'account-dialog'; dialog.setAttribute('aria-labelledby', 'account-title');
  dialog.innerHTML = '<div class="dialog-card account-card"><button class="dialog-close" type="button" data-account-close aria-label="Fermer">×</button><p class="eyebrow">VOTRE ESPACE LOCAUTO</p><h2 id="account-title">Connexion ou inscription</h2><p class="dialog-intro" id="account-notice">Créez un compte particulier ou propriétaire. Les fonctions de compte nécessitent la configuration sécurisée de Supabase.</p><div id="account-content"></div></div>';
  document.body.append(dialog);
  button.addEventListener('click', () => { renderAccount(); dialog.showModal(); });
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.querySelector('[data-account-close]').addEventListener('click', () => dialog.close());
}
function accountMessage(text, kind = '') {
  const node = document.querySelector('#account-message');
  if (node) { node.textContent = text; node.className = `account-message ${kind}`; }
}
function renderAccount(mode = 'login') {
  const content = document.querySelector('#account-content');
  const notice = document.querySelector('#account-notice');
  if (!content) return;
  if (currentUser) {
    notice.textContent = 'Vous êtes connecté. Les annonces de propriétaires restent soumises à vérification avant publication.';
    content.innerHTML = `<div class="account-profile"><span class="profile-avatar">${escapeHTML((currentUser.email || 'L').slice(0, 1).toUpperCase())}</span><div><strong>${escapeHTML(currentUser.email)}</strong><small>Compte ${currentProfile?.role === 'owner' ? 'propriétaire' : 'particulier'}</small></div></div><p class="account-message" id="account-message" role="status"></p><button class="button button-dark button-full" id="sign-out" type="button">Se déconnecter</button>`;
    content.querySelector('#sign-out').addEventListener('click', async () => { const { error } = await supabase.auth.signOut(); if (error) return accountMessage('Déconnexion impossible. Réessayez.', 'error'); currentUser = null; currentProfile = null; updateAccountButton(); renderAccount(); });
    return;
  }
  notice.textContent = mode === 'signup' ? 'Créez un compte LocAuto. Une confirmation par e-mail peut être requise.' : 'Connectez-vous ou créez un compte particulier ou propriétaire.';
  if (!supabase) {
    content.innerHTML = `<div class="setup-notice"><strong>Comptes non activés</strong><p>Le site est en mode vitrine. Configurez un projet Supabase et ses règles de sécurité avant d’accepter des identifiants.</p><a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer">Ouvrir Supabase ↗</a></div><div class="account-switch"><button type="button" data-mode="login">Connexion</button><button type="button" data-mode="signup">Créer un compte</button></div>`;
    content.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => { document.querySelector('#account-title').textContent = button.dataset.mode === 'signup' ? 'Créer un compte' : 'Connexion'; renderAccount(button.dataset.mode); }));
    return;
  }
  if (mode === 'signup') {
    content.innerHTML = `<form id="signup-form" class="account-form"><label class="form-label">Adresse e-mail<input name="email" type="email" autocomplete="email" required maxlength="254"></label><label class="form-label">Mot de passe<input name="password" type="password" autocomplete="new-password" required minlength="10" aria-describedby="password-hint"><small id="password-hint">10 caractères minimum ; choisissez un mot de passe unique.</small></label><label class="form-label">Type de compte<select name="role" required><option value="individual">Particulier — rechercher une voiture</option><option value="owner">Propriétaire — proposer une voiture</option></select></label><label class="consent-check"><input name="terms" type="checkbox" required><span>J’accepte les <a href="conditions.html" target="_blank" rel="noopener">conditions d’utilisation</a> (version 0.1, projet en test).</span></label><label class="consent-check"><input name="privacy" type="checkbox" required><span>J’ai lu la <a href="confidentialite.html" target="_blank" rel="noopener">politique de confidentialité</a>.</span></label><p class="account-message" id="account-message" role="status"></p><button class="button button-green button-full" type="submit">Créer mon compte</button></form><div class="account-switch">Déjà inscrit ? <button type="button" data-mode="login">Se connecter</button></div>`;
    content.querySelector('[data-mode="login"]').addEventListener('click', () => { document.querySelector('#account-title').textContent = 'Connexion'; renderAccount('login'); });
    content.querySelector('#signup-form').addEventListener('submit', signUp);
  } else {
    content.innerHTML = `<form id="login-form" class="account-form"><label class="form-label">Adresse e-mail<input name="email" type="email" autocomplete="email" required maxlength="254"></label><label class="form-label">Mot de passe<input name="password" type="password" autocomplete="current-password" required></label><p class="account-message" id="account-message" role="status"></p><button class="button button-green button-full" type="submit">Se connecter</button><button class="text-action" id="reset-password" type="button">Mot de passe oublié ?</button></form><div class="account-switch">Pas encore de compte ? <button type="button" data-mode="signup">Créer un compte</button></div>`;
    content.querySelector('[data-mode="signup"]').addEventListener('click', () => { document.querySelector('#account-title').textContent = 'Créer un compte'; renderAccount('signup'); });
    content.querySelector('#login-form').addEventListener('submit', signIn);
    content.querySelector('#reset-password').addEventListener('click', resetPassword);
  }
}
function updateAccountButton() {
  const button = document.querySelector('#account-trigger');
  if (button) button.textContent = currentUser ? 'Mon espace' : 'Mon compte';
}
async function signUp(event) {
  event.preventDefault();
  if (!supabase) return;
  const form = new FormData(event.currentTarget); const email = String(form.get('email')).trim(); const password = String(form.get('password'));
  if (!form.get('terms') || !form.get('privacy')) return accountMessage('Veuillez accepter les conditions et confirmer avoir lu la politique de confidentialité.', 'error');
  const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { account_type: String(form.get('role')), terms_version: '0.1-draft', privacy_version: '0.1-draft', accepted_at: new Date().toISOString() } } });
  if (error) return accountMessage('Inscription impossible : vérifiez votre adresse et les réglages d’authentification.', 'error');
  if (data.session) { currentUser = data.user; await loadProfile(); updateAccountButton(); renderAccount(); }
  else accountMessage('Inscription enregistrée. Consultez votre messagerie pour confirmer l’adresse avant de vous connecter.', 'success');
}
async function signIn(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const { data, error } = await supabase.auth.signInWithPassword({ email: String(form.get('email')).trim(), password: String(form.get('password')) });
  if (error) return accountMessage('Connexion impossible. Vérifiez vos identifiants ou confirmez votre e-mail.', 'error');
  currentUser = data.user; await loadProfile(); updateAccountButton(); renderAccount();
}
async function resetPassword() {
  const email = document.querySelector('#login-form [name="email"]').value.trim();
  if (!email) return accountMessage('Saisissez votre e-mail pour recevoir un lien de réinitialisation.', 'error');
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
  accountMessage(error ? 'Impossible d’envoyer le lien pour le moment.' : 'Si ce compte existe, un e-mail de réinitialisation va être envoyé.', error ? 'error' : 'success');
}
async function loadProfile() {
  if (!supabase || !currentUser) return;
  const { data } = await supabase.from('profiles').select('role').eq('id', currentUser.id).maybeSingle();
  currentProfile = data || null;
}
async function loadPublishedListings() {
  if (!supabase) return;
  const { data, error } = await supabase.from('listings').select('id,title,city,price_per_day,category,seats,image_url').eq('status', 'active').limit(60);
  if (error || !data) return;
  liveCars = data.map(car => ({ id: car.id, title: car.title, city: car.city, price: car.price_per_day, category: car.category, seats: car.seats, image: car.image_url || imageFallback, transmission: 'Voir annonce', fuel: categoryName(car.category), rating: '—', reviews: 'annonce vérifiée', badge: 'Annonce publiée' }));
  renderCars();
}
async function submitListing(event) {
  event.preventDefault();
  const feedback = document.querySelector('#form-feedback');
  if (!supabase) { feedback.textContent = 'Les annonces en ligne sont désactivées tant que le backend sécurisé n’est pas configuré.'; return; }
  if (!currentUser) { listingDialog.close(); renderAccount('login'); document.querySelector('#account-dialog').showModal(); return; }
  await loadProfile();
  if (currentProfile?.role !== 'owner') { feedback.textContent = 'Cette fonction est réservée aux comptes propriétaire.'; return; }
  const form = new FormData(event.currentTarget);
  const payload = { title: String(form.get('title')).trim(), city: String(form.get('city')).trim(), price_per_day: Number(form.get('price')), category: String(form.get('category')), seats: Number(form.get('seats')), image_url: String(form.get('image') || '').trim() || null, owner_id: currentUser.id, status: 'pending_review' };
  const { error } = await supabase.from('listings').insert(payload);
  if (error) { feedback.textContent = 'Annonce non envoyée. Vérifiez le schéma Supabase et réessayez.'; return; }
  feedback.textContent = 'Annonce envoyée pour vérification. Elle ne sera pas visible avant approbation.';
  event.currentTarget.reset();
}

addInterfaceStyles();
addAccountControl();
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  document.querySelector('.filter-chip.is-active')?.classList.remove('is-active'); button.classList.add('is-active'); activeFilter = button.dataset.filter; renderCars();
}));
document.querySelector('#search-form').addEventListener('submit', event => {
  event.preventDefault(); searchCity = document.querySelector('#search-city').value; renderCars();
  document.querySelector('#voitures').scrollIntoView({ behavior: 'smooth', block: 'start' });
});
document.querySelector('#search-city').addEventListener('input', event => { if (!event.target.value) { searchCity = ''; renderCars(); } });
document.querySelector('#sort-select').addEventListener('change', event => { sortMode = event.target.value; renderCars(); });
document.querySelector('#reset-filters').addEventListener('click', () => {
  searchCity = ''; activeFilter = 'all'; document.querySelector('#search-city').value = '';
  document.querySelector('.filter-chip.is-active')?.classList.remove('is-active'); document.querySelector('[data-filter="all"]').classList.add('is-active'); renderCars();
});
document.addEventListener('click', event => {
  const saveButton = event.target.closest('[data-save]');
  if (saveButton) { const id = saveButton.dataset.save; if (savedIds.has(id)) savedIds.delete(id); else savedIds.add(id); renderCars(); return; }
  if (event.target.closest('[data-contact]')) contactDialog.showModal();
  if (event.target.closest('[data-open-listing]')) {
    document.querySelector('#form-feedback').textContent = '';
    if (currentUser && currentProfile?.role === 'owner') listingDialog.showModal();
    else { renderAccount(currentUser ? 'login' : 'login'); document.querySelector('#account-dialog').showModal(); if (currentUser) accountMessage('Pour proposer une voiture, créez un compte de type propriétaire.', 'error'); }
  }
  if (event.target.closest('[data-close-dialog]')) event.target.closest('dialog').close();
});
listingDialog.addEventListener('click', event => { if (event.target === listingDialog) listingDialog.close(); });
contactDialog.addEventListener('click', event => { if (event.target === contactDialog) contactDialog.close(); });
document.querySelector('#listing-form').addEventListener('submit', submitListing);
document.querySelector('#current-year').textContent = new Date().getFullYear();
renderCars();

async function initializeAuth() {
  const configScript = document.createElement('script'); configScript.src = 'supabase-config.js';
  try { await new Promise((resolve, reject) => { configScript.onload = resolve; configScript.onerror = reject; document.head.append(configScript); }); }
  catch { renderAccount(); return; }
  const config = window.LOCAUTO_SUPABASE;
  if (!config?.url || !config?.anonKey) { renderAccount(); return; }
  try {
    const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
    supabase = createClient(config.url, config.anonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    const { data } = await supabase.auth.getSession(); currentUser = data.session?.user || null;
    if (currentUser) await loadProfile();
    supabase.auth.onAuthStateChange((_event, session) => { currentUser = session?.user || null; setTimeout(async () => { await loadProfile(); updateAccountButton(); }, 0); });
    updateAccountButton(); await loadPublishedListings();
  } catch (error) { console.error('LocAuto auth configuration error', error); }
}
initializeAuth();
