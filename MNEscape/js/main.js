// čita sačuvanu vrijednost iz LocalStorage-a
function load(key, fallback) {
  const text = localStorage.getItem(key);
  return text ? JSON.parse(text) : fallback;
}

// upisuje vrijednost u LocalStorage
function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

let lang = load('mne-lang', 'me');

// vraća prevod za ključ na trenutnom jeziku
function t(key, vars = {}) {
  let text = TRANSLATIONS[lang][key] || TRANSLATIONS.en[key] || key;
  for (const name in vars) text = text.replace('{' + name + '}', vars[name]);
  return text;
}

// prevodi sve elemente sa data-i18n atributima
function translatePage() {
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
  document.documentElement.lang = lang === 'me' ? 'cnr' : lang;
  document.title = t('title.' + document.body.dataset.page);
}

// pomoćne funkcije: selektor, destinacija po id-u, ime, opis i mjesta za posjetu
const $ = (selector) => document.querySelector(selector);
const getDest = (id) => DESTINATIONS.find((d) => d.id === id);
const destName = (d) => (typeof d.name === 'string' ? d.name : d.name[lang] || d.name.en);
const destDesc = (d) => d.desc[lang];
const destSee = (d) => (d.see ? d.see[lang] || d.see.en : []);
const ACC_ICON = { hotel: '🏨', rural: '🏡', lodge: '🛖', apartment: '🏢', boutique: '🏰', camping: '⛺' };

// pravi link ka mjestu na Google Maps
function mapsLink(place, d, query = place) {
  const search = encodeURIComponent(query.replace(/\s*\(.*?\)/g, '') + ', ' + destName(d) + ', Montenegro');
  return `<a href="https://www.google.com/maps/search/?api=1&query=${search}" target="_blank" rel="noopener">${place}</a>`;
}

// dodaje satelitsku podlogu na Leaflet mapu
function addSatellite(map) {
  L.tileLayer('https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/{z}/{y}/{x}.jpg', {
    maxZoom: 14, attribution: 'Sentinel-2 cloudless – <a href="https://s2maps.eu">s2maps.eu</a> by EOX (Copernicus Sentinel data 2020)'
  }).addTo(map);
  L.tileLayer('https://tiles.maps.eox.at/wmts/1.0.0/overlay_bright_3857/default/g/{z}/{y}/{x}.png', { maxZoom: 14 }).addTo(map);
}

// kratka poruka na dnu ekrana
function toast(message, type = 'ok') {
  const box = document.createElement('div');
  box.className = 'toast ' + type;
  box.setAttribute('role', 'status');
  box.textContent = message;
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3000);
}

// omiljena mjesta i plan iz LocalStorage-a
const getFavs = () => load('mne-favs', []);
const getPlan = () => load('mne-plan', null);
const inPlan = (id) => getPlan() !== null && getPlan().ids.includes(id);

// dodaje ili uklanja mjesto iz omiljenog
function toggleFav(id) {
  let favs = getFavs();
  if (favs.includes(id)) {
    favs = favs.filter((f) => f !== id);
    toast(t('common.favRemoved', { name: destName(getDest(id)) }));
  } else {
    favs.push(id);
    toast(t('common.favAdded', { name: destName(getDest(id)) }));
  }
  save('mne-favs', favs);
}

// dodaje ili uklanja mjesto iz plana
function togglePlan(id) {
  const plan = getPlan() || { prefs: null, ids: [] };
  if (plan.ids.includes(id)) {
    plan.ids = plan.ids.filter((x) => x !== id);
    toast(t('common.itinRemoved', { name: destName(getDest(id)) }));
  } else {
    plan.ids.push(id);
    toast(t('common.itinAdded', { name: destName(getDest(id)) }));
  }
  save('mne-plan', plan);
}

// procjena udaljenosti i vremena vožnje između dva mjesta
function road(a, b) {
  const x = (b.lon - a.lon) * 82;
  const y = (b.lat - a.lat) * 111;
  const km = Math.round(Math.sqrt(x * x + y * y) * 1.5);
  return { km: km, min: Math.round(km / 45 * 60) };
}

// autobus ako oba mjesta imaju liniju, inače rent-a-car
function transportMode(a, b) {
  return a.bus && b.bus ? 'bus' : 'car';
}

// HTML kartice jedne destinacije
function cardHTML(d, extra = '') {
  const fav = getFavs().includes(d.id);
  return `<article class="card">
    <div class="photo card-img"><img data-wiki="${d.wiki}" alt="${destName(d)}">
      <button class="fav" data-fav="${d.id}" aria-pressed="${fav}" aria-label="${t('common.addFav')}">♥</button>
    </div>
    <div class="card-body">
      <p class="meta">${t('region.' + d.region)} · ${t(d.popular ? 'pop.popular' : 'pop.hidden')}</p>
      <h3>${destName(d)}</h3>
      <p>${destDesc(d)}</p>
      <p class="tags">${d.cats.map((c) => `<span>${t('cat.' + c)}</span>`).join('')}</p>
      <p class="price">${'€'.repeat(d.budget)} <small>${t('budget.' + d.budget)}</small></p>
      <div class="actions"><button class="btn btn-outline" data-details="${d.id}">${t('common.viewDetails')}</button>${extra}</div>
    </div>
  </article>`;
}

// otvara prozor sa detaljima destinacije
function openDetails(id) {
  const d = getDest(id);
  let venues = '';
  if (d.stay) venues += `<li>${ACC_ICON[d.stay[1]]} <b>${t('res.stay')}:</b> ${mapsLink(d.stay[0], d)}</li>`;
  if (d.eat) venues += `<li>🍽️ <b>${t('venue.eat')}:</b> ${mapsLink(d.eat, d)}</li>`;
  if (d.night) venues += `<li>🍸 <b>${t('venue.night')}:</b> ${mapsLink(d.night, d)}</li>`;
  if (!venues) venues = `<li>🏨 ${t('venue.none')}</li>`;
  const see = destSee(d).map((s, i) => `<li>${mapsLink(s, d, d.see.me[i])}</li>`).join('');

  const dialog = $('#details');
  dialog.innerHTML = `
    <button class="modal-close" aria-label="${t('common.close')}">✕</button>
    <div class="photo modal-img"><img data-wiki="${d.wiki}" alt="${destName(d)}"></div>
    <div class="modal-body">
      <p class="meta">${t('region.' + d.region)} · ${'€'.repeat(d.budget)} ${t('budget.' + d.budget)}</p>
      <h2>${destName(d)}</h2>
      <p>${destDesc(d)}</p>
      ${see ? `<h3>${t('modal.see')}:</h3><ul class="see">${see}</ul>` : ''}
      <p><b>${t('modal.stay')}:</b> ${d.acc.map((a) => ACC_ICON[a] + ' ' + t('acc.' + a)).join(', ')}</p>
      <ul class="guide">${venues}</ul>
      <h3>${t('transport.title')}</h3>
      <p>${d.bus ? '🚌 ' + t('tag.bus') : '🚗 ' + t('tag.car')}</p>
      <p class="note">${t('venue.note')}</p>
    </div>`;
  dialog.querySelector('.modal-close').onclick = () => dialog.close();
  loadPhotos(dialog);
  dialog.showModal();
}

const WIKI_API = 'https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&redirects=1&prop=pageimages&pithumbsize=1000&titles=';

// učitava fotografije sa Wikipedije za elemente sa data-wiki
function loadPhotos(container = document) {
  container.querySelectorAll('[data-wiki]').forEach((el) => {
    fetch(WIKI_API + encodeURIComponent(el.dataset.wiki))
      .then((response) => response.json())
      .then((data) => {
        const page = data.query.pages[0];
        if (!page.thumbnail) return;
        if (el.tagName === 'IMG') {
          el.onload = () => el.classList.add('ok');
          el.src = page.thumbnail.source;
        } else {
          el.style.backgroundImage = `url("${page.thumbnail.source}")`;
        }
      })
      .catch(() => {});
  });
}

// klikovi na srce, dugme za plan i detalje
document.addEventListener('click', (e) => {
  const fav = e.target.closest('[data-fav]');
  const plan = e.target.closest('[data-plan]');
  const details = e.target.closest('[data-details]');
  if (fav) {
    toggleFav(fav.dataset.fav);
    fav.setAttribute('aria-pressed', getFavs().includes(fav.dataset.fav));
  }
  if (plan) togglePlan(plan.dataset.plan);
  if (details) openDetails(details.dataset.details);
  if (fav || plan) document.dispatchEvent(new Event('changed'));
});

$('#lang').value = lang;
$('#lang').onchange = () => { save('mne-lang', $('#lang').value); location.reload(); };

$('.nav-toggle').onclick = () => {
  const open = document.body.classList.toggle('menu-open');
  $('.nav-toggle').setAttribute('aria-expanded', open);
};

// ovdje imamo pokretanje
translatePage();
loadPhotos();
