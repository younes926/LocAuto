const imageFallback = 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=900&q=80';
const demoCars = [
  { id: 'demo-1', title: 'Peugeot 208', category: 'citadine', city: 'Paris 11e', price: 39, seats: 5, transmission: 'Manuelle', fuel: 'Essence', rating: '4,9', reviews: 18, image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80', badge: 'Très appréciée' },
  { id: 'demo-2', title: 'Renault Captur', category: 'suv', city: 'Boulogne-Billancourt', price: 56, seats: 5, transmission: 'Automatique', fuel: 'Hybride', rating: '4,8', reviews: 12, image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=900&q=80', badge: 'Spacieuse' },
  { id: 'demo-3', title: 'Fiat 500e', category: 'electrique', city: 'Paris 15e', price: 48, seats: 4, transmission: 'Automatique', fuel: 'Électrique', rating: '5,0', reviews: 9, image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=80', badge: '100 % électrique' },
  { id: 'demo-4', title: 'Citroën C3', category: 'citadine', city: 'Montreuil', price: 34, seats: 5, transmission: 'Manuelle', fuel: 'Essence', rating: '4,7', reviews: 21, image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=900&q=80', badge: 'Petit budget' },
  { id: 'demo-5', title: 'Volkswagen Tiguan', category: 'suv', city: 'Saint-Denis', price: 69, seats: 5, transmission: 'Automatique', fuel: 'Diesel', rating: '4,9', reviews: 14, image: 'https://images.unsplash.com/photo-151 SUV?auto=format&fit=crop&w=900&q=80', badge: 'Idéale en famille' },
  { id: 'demo-6', title: 'Tesla Model 3', category: 'electrique', city: 'Versailles', price: 85, seats: 5, transmission: 'Automatique', fuel: 'Électrique', rating: '4,9', reviews: 7, image: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=900&q=80', badge: 'Grande autonomie' }
];
// Correct a deliberately optional photo URL safely if an external source changes.
demoCars[4].image = 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=900&q=80';
const storageKey = 'locauto-demo-listings-v1';
let activeFilter = 'all';
let searchCity = '';
let sortMode = 'recommended';
let savedIds = new Set();
const grid = document.querySelector('#car-grid');
const count = document.querySelector('#results-count');
const emptyState = document.querySelector('#empty-state');
const listingDialog = document.querySelector('#listing-dialog');
const contactDialog = document.querySelector('#contact-dialog');

function getUserCars() {
  try { return JSON.parse(localStorage.getItem(storageKey) || '[]'); }
  catch { return []; }
}
function allCars() { return [...getUserCars(), ...demoCars]; }
function categoryName(category) {
  return ({ citadine: 'Citadine', suv: 'SUV & familiale', electrique: 'Électrique' })[category] || 'Voiture';
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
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

document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  document.querySelector('.filter-chip.is-active')?.classList.remove('is-active');
  button.classList.add('is-active'); activeFilter = button.dataset.filter; renderCars();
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
  if (saveButton) {
    const id = saveButton.dataset.save;
    if (savedIds.has(id)) savedIds.delete(id); else savedIds.add(id);
    renderCars(); return;
  }
  if (event.target.closest('[data-contact]')) contactDialog.showModal();
  if (event.target.closest('[data-open-listing]')) { document.querySelector('#form-feedback').textContent = ''; listingDialog.showModal(); }
  if (event.target.closest('[data-close-dialog]')) event.target.closest('dialog').close();
});

listingDialog.addEventListener('click', event => { if (event.target === listingDialog) listingDialog.close(); });
contactDialog.addEventListener('click', event => { if (event.target === contactDialog) contactDialog.close(); });
document.querySelector('#listing-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const image = String(form.get('image') || '').trim();
  const userCar = {
    id: `local-${Date.now()}`, title: String(form.get('title')).trim(), city: String(form.get('city')).trim(),
    price: Number(form.get('price')), category: String(form.get('category')), seats: Number(form.get('seats')),
    image: image || imageFallback, transmission: 'À préciser', fuel: categoryName(String(form.get('category'))),
    rating: '—', reviews: 'démo', badge: 'Annonce locale • démo'
  };
  const current = getUserCars();
  try {
    localStorage.setItem(storageKey, JSON.stringify([userCar, ...current]));
    document.querySelector('#form-feedback').textContent = 'Annonce de démonstration enregistrée sur cet appareil.';
    event.currentTarget.reset(); renderCars();
    setTimeout(() => { listingDialog.close(); document.querySelector('#voitures').scrollIntoView({ behavior: 'smooth' }); }, 900);
  } catch {
    document.querySelector('#form-feedback').textContent = 'Stockage indisponible dans ce navigateur. Aucune donnée n’a été envoyée.';
  }
});
document.querySelector('#current-year').textContent = new Date().getFullYear();
renderCars();
