// planner.js - planer putovanja: forma, bodovanje, plan po danima, mapa rute

const form = $('#planner');
const QUESTIONS = ['duration', 'budget', 'interests', 'style', 'region', 'acc', 'group', 'discovery'];
// koliko dana plan stvarno ima (za 10 dana pravimo 9 da ne bude previse praznih)
const DAYS = { 1: 1, 3: 3, 5: 5, 7: 7, 10: 10 };

// unaprijed popunjeni odgovori za kartice sa pocetne (?preset=...)
const PRESETS = {
  coastal: { interests: ['beach', 'food', 'nightlife'], region: 'coast', style: 'relaxed', acc: ['hotel', 'apartment'] },
  mountain: { interests: ['mountain', 'nature', 'adventure'], region: 'north', style: 'adventurous', acc: ['lodge', 'camping'] },
  cultural: { interests: ['culture', 'food'], region: 'all', style: 'balanced', acc: ['boutique'] },
  hidden: { interests: ['rural', 'nature', 'food'], region: 'all', style: 'balanced', acc: ['rural'], discovery: 'hidden' }
};

// ===== Forma =====

// cita odgovore iz forme
function readForm() {
  const f = new FormData(form);
  return {
    duration: f.get('duration'),
    budget: Number(f.get('budget')),
    interests: f.getAll('interests'),
    style: f.get('style'),
    region: f.get('region'),
    acc: f.getAll('acc'),
    group: f.get('group'),
    discovery: f.get('discovery')
  };
}

// cekira polja prema datim odgovorima (koristi se za preset)
function fillForm(answers) {
  for (const name in answers) {
    const inputs = form.querySelectorAll(`[name="${name}"]`);
    const values = String(answers[name]).split(',');
    for (const input of inputs) {
      input.checked = values.includes(input.value);
    }
  }
}

// provjerava da li je na sva pitanja odgovoreno, i prikazuje greske
function validate() {
  let ok = true;
  for (const name of QUESTIONS) {
    const answered = form.querySelector(`[name="${name}"]:checked`) !== null;
    $('#err-' + name).hidden = answered;
    $('#err-' + name).textContent = t('err.' + name);
    if (!answered) {
      ok = false;
    }
  }
  return ok;
}

// ===== Bodovanje i preporuke =====

// racuna bodove jedne destinacije prema odgovorima korisnika (p)
function score(d, p) {
  // koja se interesovanja poklapaju
  const matches = [];
  for (const c of d.cats) {
    if (p.interests.includes(c)) {
      matches.push(c);
    }
  }

  let points = matches.length * 3;               // +3 za svako poklapanje
  if (matches.length === 0) points -= 5;         // nista se ne poklapa
  if (d.budget > p.budget) {
    points -= (d.budget - p.budget) * 3;         // -3 za svaki nivo iznad budzeta
  }
  for (const a of d.acc) {
    if (p.acc.includes(a)) {
      points += 2;                               // nudi zeljeni smjestaj
      break;
    }
  }

  // aktivna destinacija = avantura ili planina
  const active = d.cats.includes('adventure') || d.cats.includes('mountain');
  if (p.style === 'adventurous' && active) points += 2;
  if (p.style === 'relaxed' && !active) points += 2;

  if (p.discovery === 'hidden' && !d.popular) points += 2;
  if (p.discovery === 'popular' && d.popular) points += 2;

  // Drustvo daje mali bonus; svako izabrano interesovanje vrijedi tri boda.
  if (p.group === 'solo' && d.bus) points += 1;
  if (p.group === 'couple' && d.acc.includes('boutique')) points += 1;
  if (p.group === 'friends' && (active || d.cats.includes('nightlife'))) points += 1;
  if (p.group === 'family' && d.acc.includes('apartment')) points += 1;

  return { d: d, points: points, matches: matches };
}

// destinacije iz izabrane regije, sortirane po bodovima (najbolje prve)
function recommend(p) {
  const list = [];
  for (const d of DESTINATIONS) {
    if (p.region === 'all' || d.region === p.region) {
      list.push(score(d, p));
    }
  }
  list.sort((a, b) => b.points - a.points);
  return list;
}

// ===== Pravljenje plana =====

// bira mjesta za plan i cuva ga u LocalStorage
function generate(p) {
  const days = DAYS[p.duration];
  const perDay = p.style === 'relaxed' ? 1 : 2;
  const maxPlaces = days * perDay;

  // uzimamo samo mjesta sa bar jednim poklopljenim interesovanjem
  const good = [];
  for (const r of recommend(p)) {
    if (r.matches.length > 0) good.push(r);
  }

  const ids = [];
  for (const r of good) {
    const best = good[0].d; // najbolje ocijenjeno mjesto
    if (days <= 3 && road(best, r.d).km > 60) continue;      // kratak put: samo blizu najboljeg
    if (days <= 5 && r.d.region !== best.region) continue;   // do 5 dana: jedna regija
    if (ids.length < maxPlaces) {
      ids.push(r.d.id);
    }
  }
  save('mne-plan', { prefs: p, ids: ids });
}

// raspodjeljuje mjesta po danima (primorje -> centar -> sjever, unutar regije zapad -> istok)
function splitIntoDays(ids, p) {
  const ORDER = { coast: 1, central: 2, north: 3 };

  const stops = [];
  for (const id of ids) {
    stops.push(getDest(id));
  }
  stops.sort((a, b) => ORDER[a.region] - ORDER[b.region] || a.lon - b.lon);

  const days = DAYS[p.duration];
  const perDay = Math.max(p.style === 'relaxed' ? 1 : 2, Math.ceil(stops.length / days));

  const result = [];
  for (const d of stops) {
    const day = result[result.length - 1]; // posljednji dan
    // novi dan: nema dana, dan je pun ili se prelazi u drugu regiju
    const newDay = !day || day.length >= perDay || day[0].region !== d.region;
    if (newDay && result.length < days) {
      result.push([d]);
    } else {
      day.push(d);
    }
  }
  // ako ima manje mjesta nego dana, ostali dani su slobodni
  while (result.length > 0 && result.length < days) {
    result.push([]);
  }
  return result;
}

// ===== Ruta (Google Maps linkovi i mapa) =====

let routeMap = null;

function place(d) {
  return destName2(d) + ', Montenegro';
}

// za navigaciju uvijek koristimo crnogorski naziv
function destName2(d) {
  if (typeof d.name === 'string') return d.name;
  return d.name.me;
}

// Google Maps link za voznju kroz sva mjesta redom (from = odakle krece, moze biti prazno)
function directions(stops, from) {
  const end = stops[stops.length - 1];
  const via = stops.slice(0, -1).map(place).join('|');
  let link = 'https://www.google.com/maps/dir/?api=1&travelmode=driving';
  if (from) link += '&origin=' + encodeURIComponent(place(from));
  link += '&destination=' + encodeURIComponent(place(end));
  if (via) link += '&waypoints=' + encodeURIComponent(via);
  return link;
}

// HTML za dio sa rutom: naslov, prazna mapa i dugmad za navigaciju
function routeHTML(days) {
  // sva mjesta iz svih dana u jednoj listi
  let all = [];
  for (const stops of days) {
    all = all.concat(stops);
  }

  // dugme za svaki dan (pocetna tacka je posljednje mjesto prethodnog dana)
  let links = '';
  let prev = null;
  for (let i = 0; i < days.length; i++) {
    const stops = days[i];
    if (stops.length === 0) continue;
    links += `<a class="btn btn-outline" href="${directions(stops, prev)}" target="_blank" rel="noopener">🚗 ${t('res.day', { n: i + 1 })}</a>`;
    prev = stops[stops.length - 1];
  }

  // dugme za cijelu rutu (Google Maps podrzava najvise 10 tacaka)
  let whole = '';
  if (all.length <= 10) {
    whole = `<a class="btn btn-gold" href="${directions(all)}" target="_blank" rel="noopener">🧭 ${t('res.routeAll')}</a>`;
  }

  return `<h3>${t('res.routeTitle')}</h3><p>${t('res.routeText')}</p>
    <div id="route-map" class="map route-map"></div>
    <p class="route-links">${whole}${links}</p>`;
}

// crta numerisane oznake i liniju rute na mapi
function drawRoute(days) {
  const box = $('#route-map');
  if (!box) return;
  if (!window.L) {
    box.innerHTML = `<p class="map-offline">${t('map.offline')}</p>`;
    return;
  }

  routeMap = L.map(box, { scrollWheelZoom: false });
  addSatellite(routeMap);

  const points = [];
  for (let i = 0; i < days.length; i++) {
    for (const d of days[i]) {
      points.push([d.lat, d.lon]);
      const pin = L.divIcon({ className: 'route-pin', html: String(points.length), iconSize: [30, 30] });
      L.marker([d.lat, d.lon], { icon: pin })
        .bindTooltip(`${t('res.day', { n: i + 1 })} · ${destName(d)}`)
        .on('click', () => openDetails(d.id))
        .addTo(routeMap);
    }
  }

  L.polyline(points, { color: '#C5A15A', weight: 3, dashArray: '8 8' }).addTo(routeMap);
  if (points.length > 1) {
    routeMap.fitBounds(points, { padding: [40, 40] });
  } else {
    routeMap.setView(points[0], 11);
  }
}

// ===== Prikaz rezultata =====

// prikazuje sacuvani plan po danima, preporuke i mapu rute
function showResults(scroll) {
  // ako vec postoji mapa rute, prvo je uklonimo
  if (routeMap) {
    routeMap.remove();
    routeMap = null;
  }

  const plan = getPlan();
  $('#results').hidden = plan === null;
  if (plan === null) return;

  // plan dodat samo preko "Omiljeno" nema odgovore, pa uzimamo podrazumijevane
  const p = plan.prefs || { duration: '3', budget: 2, interests: [], style: 'balanced', region: 'all', acc: [] };

  let html = '';       // HTML svih dana
  let prev = null;     // prethodno mjesto
  let total = 0;       // ukupan trosak
  let totalKm = 0;     // ukupno kilometara
  let needCar = false; // da li treba rent-a-car

  const days = splitIntoDays(plan.ids, p);

  for (let i = 0; i < days.length; i++) {
    const stops = days[i];

    // gdje se spava: posljednje mjesto tog dana (ili isto kao prethodni dan ako je dan slobodan)
    let sleep = prev;
    if (stops.length > 0) sleep = stops[stops.length - 1];

    // trosak dana zavisi od najskuplje destinacije (ili budzeta korisnika)
    let level = p.budget;
    for (const d of stops) {
      if (d.budget > level) level = d.budget;
    }
    const cost = BUDGET_DAILY[level];
    total += cost;

    // lista mjesta tog dana, sa putovanjem izmedju njih
    let items = '';
    for (const d of stops) {
      if (prev) {
        const r = road(prev, d);
        const mode = transportMode(prev, d);
        totalKm += r.km;
        if (mode === 'car') needCar = true;
        const icon = mode === 'car' ? '🚗' : '🚌';
        items += `<li class="leg">${icon} ${t('mode.' + mode)}: ${destName(prev)} → ${destName(d)} · ~${r.km} km · ~${r.min} min</li>`;
      }
      items += `<li class="stop"><b>${destName(d)}</b>
        <button class="link" data-details="${d.id}">${t('common.viewDetails')}</button>
        <button class="link danger" data-plan="${d.id}">${t('common.removeItin')}</button></li>`;
      prev = d;
    }

    // smjestaj i restorani
    let stay;
    if (sleep.stay) {
      stay = mapsLink(sleep.stay[0], sleep);
    } else {
      stay = t('acc.' + sleep.acc[0]);
    }
    const foods = [];
    const names = [];
    for (const d of stops) {
      names.push(destName(d));
      if (d.eat) foods.push(mapsLink(d.eat, d));
    }
    const food = foods.join(', ');
    const title = stops.length > 0 ? names.join(', ') : t('res.free', { place: destName(sleep) });

    html += `<li class="day"><span class="day-num">${i + 1}</span><div class="day-card">
      <h4>${t('res.day', { n: i + 1 })} – ${title}</h4>
      <ul>${items}</ul>
      <p>🏨 <b>${t('res.stay')}:</b> ${stay}</p>
      ${food ? `<p>🍽️ <b>${t('res.eatHere')}:</b> ${food}</p>` : ''}
      <p>💶 <b>${t('res.cost')}:</b> ~€${cost} ${t('res.perPerson')}</p></div></li>`;
  }

  // 8 najbolje ocijenjenih preporuka
  let recs = '';
  const top = recommend(p).slice(0, 8);
  for (const r of top) {
    const label = inPlan(r.d.id) ? t('common.removeItin') : t('common.addItin');
    const button = `<button class="btn" data-plan="${r.d.id}">${label}</button>`;
    recs += cardHTML(r.d, button);
  }

  // dio sa planom (ako plan nije prazan) ili poruka da je prazan
  let planBlock;
  if (html) {
    planBlock = `
      <div class="advice">${needCar ? '🚗' : '🚌'} <div><b>${t('rec.title')}: ${t(needCar ? 'mode.car' : 'mode.bus')}</b>
        <p>${t(needCar ? 'rec.car' : 'rec.bus')}</p><small>${t('rec.distance', { km: totalKm })} · ${t('leg.note')}</small></div></div>
      <ol class="timeline">${html}</ol>
      <p class="total">${t('res.totalLabel')}: <b>~€${total}</b> (${t('res.total', { n: DAYS[p.duration] })})<small>${t('res.disclaimer')}</small></p>
      ${routeHTML(days)}`;
  } else {
    planBlock = `<p class="empty">${t('res.emptyItin')}</p>`;
  }

  const hasInterests = p.interests.length > 0;

  $('#results').innerHTML = `<div class="container">
    <h2 id="results-title" tabindex="-1">${t('res.title')}</h2><div class="ornament"></div>
    ${planBlock}
    <button class="btn btn-outline" id="clear">${t('res.clear')}</button>
    ${hasInterests ? `<h3>${t('res.recs')}</h3><p>${t('res.recsText')}</p>` : ''}
    <div class="grid" id="recs">${hasInterests ? recs : ''}</div>
  </div>`;

  // dugme za brisanje plana
  $('#clear').onclick = () => {
    localStorage.removeItem('mne-plan');
    showResults(false);
    toast(t('res.cleared'));
  };

  loadPhotos($('#recs'));
  drawRoute(days);
  if (scroll) {
    $('#results').scrollIntoView({ behavior: 'smooth' });
  }
}

// ===== Pokretanje =====

// klik na "Napravi moj plan"
form.onsubmit = (e) => {
  e.preventDefault();
  if (!validate()) {
    toast(t('err.form'), 'error');
    return;
  }
  generate(readForm());
  showResults(true);
  toast(t('res.saved'));
};

// ako link ima ?preset=..., popunimo formu
const preset = new URLSearchParams(location.search).get('preset');
if (PRESETS[preset]) {
  fillForm(PRESETS[preset]);
}

showResults(false);
document.addEventListener('changed', () => showResults(false));
