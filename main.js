// main.js - zajednicki kod za sve stranice (jezik, LocalStorage, kartice, prozor sa detaljima, slike)

// ===== LocalStorage =====

// cita vrijednost iz LocalStorage-a, ako je nema vraca fallback
function load(key, fallback) {
  const text = localStorage.getItem(key);
  if (text) {
    return JSON.parse(text);
  }
  return fallback;
}

// upisuje vrijednost u LocalStorage (kao JSON tekst)
function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// ===== Jezik =====

let lang = load('mne-lang', 'me');

// vraca prevod za kljuc; ako ga nema na izabranom jeziku, uzima engleski
function t(key, vars = {}) {
  let text = TRANSLATIONS[lang][key] || TRANSLATIONS.en[key] || key;
  for (const name in vars) {
    text = text.replace('{' + name + '}', vars[name]);
  }
  return text;
}

// prolazi kroz elemente sa data-i18n atributima i upisuje prevod
function translatePage() {
  const texts = document.querySelectorAll('[data-i18n]');
  for (const el of texts) {
    el.textContent = t(el.dataset.i18n);
  }
  const placeholders = document.querySelectorAll('[data-i18n-ph]');
  for (const el of placeholders) {
    el.placeholder = t(el.dataset.i18nPh);
  }
  const labels = document.querySelectorAll('[data-i18n-aria]');
  for (const el of labels) {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  }
  document.documentElement.lang = lang === 'me' ? 'cnr' : lang;
  document.title = t('title.' + document.body.dataset.page);
}

// ===== Pomocne funkcije =====

const $ = (selector) => document.querySelector(selector);

// destinacija po id-u
function getDest(id) {
  for (const d of DESTINATIONS) {
    if (d.id === id) return d;
  }
  return undefined;
}

// ime destinacije (neke imaju samo jedno ime, neke ime po jezicima)
function destName(d) {
  if (typeof d.name === 'string') return d.name;
  return d.name[lang] || d.name.en;
}

// opis destinacije na izabranom jeziku
function destDesc(d) {
  return d.desc[lang];
}

// mjesta koja vrijedi posjetiti (nemaju sve destinacije)
function destSee(d) {
  if (!d.see) return [];
  return d.see[lang] || d.see.en;
}

const ACC_ICON = { hotel: '🏨', rural: '🏡', lodge: '🛖', apartment: '🏢', boutique: '🏰', camping: '⛺' };

// pravi link ka mjestu na Google Maps (zagrade iz naziva se izbace)
function mapsLink(place, d, query = place) {
  const clean = query.replace(/\s*\(.*?\)/g, '');
  const search = encodeURIComponent(clean + ', ' + destName(d) + ', Montenegro');
  return `<a href="https://www.google.com/maps/search/?api=1&query=${search}" target="_blank" rel="noopener">${place}</a>`;
}

// dodaje satelitsku podlogu na Leaflet mapu
function addSatellite(map) {
  L.tileLayer('https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/{z}/{y}/{x}.jpg', {
    maxZoom: 14,
    attribution: 'Sentinel-2 cloudless – <a href="https://s2maps.eu">s2maps.eu</a> by EOX (Copernicus Sentinel data 2020)'
  }).addTo(map);
  L.tileLayer('https://tiles.maps.eox.at/wmts/1.0.0/overlay_bright_3857/default/g/{z}/{y}/{x}.png', { maxZoom: 14 }).addTo(map);
}

// kratka poruka na dnu ekrana, nestaje poslije 3 sekunde
function toast(message, type = 'ok') {
  const box = document.createElement('div');
  box.className = 'toast ' + type;
  box.setAttribute('role', 'status');
  box.textContent = message;
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3000);
}

// ===== Omiljeno i plan (LocalStorage) =====

function getFavs() {
  return load('mne-favs', []);
}

function getPlan() {
  return load('mne-plan', null);
}

// da li je mjesto vec u planu
function inPlan(id) {
  const plan = getPlan();
  return plan !== null && plan.ids.includes(id);
}

// dodaje mjesto u omiljeno ili ga ukloni ako je vec tamo
function toggleFav(id) {
  let favs = getFavs();
  const name = destName(getDest(id));
  if (favs.includes(id)) {
    favs = favs.filter((f) => f !== id);
    toast(t('common.favRemoved', { name: name }));
  } else {
    favs.push(id);
    toast(t('common.favAdded', { name: name }));
  }
  save('mne-favs', favs);
}

// dodaje mjesto u plan ili ga ukloni ako je vec tamo
function togglePlan(id) {
  const plan = getPlan() || { prefs: null, ids: [] };
  const name = destName(getDest(id));
  if (plan.ids.includes(id)) {
    plan.ids = plan.ids.filter((x) => x !== id);
    toast(t('common.itinRemoved', { name: name }));
  } else {
    plan.ids.push(id);
    toast(t('common.itinAdded', { name: name }));
  }
  save('mne-plan', plan);
}

// ===== Udaljenost i prevoz =====

// procjena udaljenosti i vremena voznje izmedju dva mjesta (Pitagora)
function road(a, b) {
  const x = (b.lon - a.lon) * 82;   // 1 stepen duzine ~ 82 km
  const y = (b.lat - a.lat) * 111;  // 1 stepen sirine ~ 111 km
  const km = Math.round(Math.sqrt(x * x + y * y) * 1.5); // x1.5 jer su putevi vijugavi
  const min = Math.round(km / 45 * 60);                  // prosjecna brzina 45 km/h
  return { km: km, min: min };
}

// autobus ako oba mjesta imaju liniju, inace rent-a-car
function transportMode(a, b) {
  if (a.bus && b.bus) return 'bus';
  return 'car';
}

// ===== Kartica i prozor sa detaljima =====

// pravi HTML kartice jedne destinacije (extra je dodatno dugme)
function cardHTML(d, extra = '') {
  const fav = getFavs().includes(d.id);

  let tags = '';
  for (const c of d.cats) {
    tags += `<span>${t('cat.' + c)}</span>`;
  }

  const popularText = d.popular ? t('pop.popular') : t('pop.hidden');

  return `<article class="card">
    <div class="photo card-img"><img data-wiki="${d.wiki}" alt="${destName(d)}">
      <button class="fav" data-fav="${d.id}" aria-pressed="${fav}" aria-label="${t('common.addFav')}">♥</button>
    </div>
    <div class="card-body">
      <p class="meta">${t('region.' + d.region)} · ${popularText}</p>
      <h3>${destName(d)}</h3>
      <p>${destDesc(d)}</p>
      <p class="tags">${tags}</p>
      <p class="price">${'€'.repeat(d.budget)} <small>${t('budget.' + d.budget)}</small></p>
      <div class="actions"><button class="btn btn-outline" data-details="${d.id}">${t('common.viewDetails')}</button>${extra}</div>
    </div>
  </article>`;
}

// otvara prozor (dialog) sa detaljima destinacije
function openDetails(id) {
  const d = getDest(id);

  // lista lokala: smjestaj, restoran, nocni zivot
  let venues = '';
  if (d.stay) venues += `<li>${ACC_ICON[d.stay[1]]} <b>${t('res.stay')}:</b> ${mapsLink(d.stay[0], d)}</li>`;
  if (d.eat) venues += `<li>🍽️ <b>${t('venue.eat')}:</b> ${mapsLink(d.eat, d)}</li>`;
  if (d.night) venues += `<li>🍸 <b>${t('venue.night')}:</b> ${mapsLink(d.night, d)}</li>`;
  if (venues === '') venues = `<li>🏨 ${t('venue.none')}</li>`;

  // mjesta koja vrijedi posjetiti (za pretragu na mapi koristimo crnogorski naziv)
  const seeList = destSee(d);
  let see = '';
  for (let i = 0; i < seeList.length; i++) {
    see += `<li>${mapsLink(seeList[i], d, d.see.me[i])}</li>`;
  }

  // tipovi smjestaja
  const accList = [];
  for (const a of d.acc) {
    accList.push(ACC_ICON[a] + ' ' + t('acc.' + a));
  }

  const seeBlock = see ? `<h3>${t('modal.see')}:</h3><ul class="see">${see}</ul>` : '';
  const transport = d.bus ? '🚌 ' + t('tag.bus') : '🚗 ' + t('tag.car');

  const dialog = $('#details');
  dialog.innerHTML = `
    <button class="modal-close" aria-label="${t('common.close')}">✕</button>
    <div class="photo modal-img"><img data-wiki="${d.wiki}" alt="${destName(d)}"></div>
    <div class="modal-body">
      <p class="meta">${t('region.' + d.region)} · ${'€'.repeat(d.budget)} ${t('budget.' + d.budget)}</p>
      <h2>${destName(d)}</h2>
      <p>${destDesc(d)}</p>
      ${seeBlock}
      <p><b>${t('modal.stay')}:</b> ${accList.join(', ')}</p>
      <ul class="guide">${venues}</ul>
      <h3>${t('transport.title')}</h3>
      <p>${transport}</p>
      <p class="note">${t('venue.note')}</p>
    </div>`;
  dialog.querySelector('.modal-close').onclick = () => dialog.close();
  loadPhotos(dialog);
  dialog.showModal();
}

// ===== Fotografije sa Wikipedije =====

const WIKI_API = 'https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&redirects=1&prop=pageimages&pithumbsize=1000&titles=';

// za svaki element sa data-wiki trazi sliku na Wikipediji i stavlja je
function loadPhotos(container = document) {
  const elements = container.querySelectorAll('[data-wiki]');
  for (const el of elements) {
    fetch(WIKI_API + encodeURIComponent(el.dataset.wiki))
      .then((response) => response.json())
      .then((data) => {
        const page = data.query.pages[0];
        if (!page.thumbnail) return; // nema slike
        if (el.tagName === 'IMG') {
          el.onload = () => el.classList.add('ok');
          el.src = page.thumbnail.source;
        } else {
          el.style.backgroundImage = `url("${page.thumbnail.source}")`;
        }
      })
      .catch(() => {}); // ako nema interneta, samo ostane bez slike
  }
}

// ===== Dogadjaji =====

// jedan click listener za srce, dugme za plan i dugme za detalje
document.addEventListener('click', (e) => {
  const fav = e.target.closest('[data-fav]');
  const plan = e.target.closest('[data-plan]');
  const details = e.target.closest('[data-details]');

  if (fav) {
    toggleFav(fav.dataset.fav);
    fav.setAttribute('aria-pressed', getFavs().includes(fav.dataset.fav));
  }
  if (plan) {
    togglePlan(plan.dataset.plan);
  }
  if (details) {
    openDetails(details.dataset.details);
  }
  // javimo ostalim skriptama da se nesto promijenilo (da osvjeze prikaz)
  if (fav || plan) {
    document.dispatchEvent(new Event('changed'));
  }
});

// promjena jezika: sacuvamo izbor i ponovo ucitamo stranicu
$('#lang').value = lang;
$('#lang').onchange = () => {
  save('mne-lang', $('#lang').value);
  location.reload();
};

// meni na telefonu
$('.nav-toggle').onclick = () => {
  const open = document.body.classList.toggle('menu-open');
  $('.nav-toggle').setAttribute('aria-expanded', open);
};

// ===== Pokretanje =====
translatePage();
loadPhotos();
