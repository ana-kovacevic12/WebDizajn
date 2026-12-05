const form = $('#planner');
const QUESTIONS = ['duration', 'budget', 'interests', 'style', 'region', 'acc', 'group', 'discovery'];
const DAYS = { 1: 1, 3: 3, 5: 5, 7: 7, 10: 9 };

// unaprijed popunjeni odgovori za kartice sa početne
const PRESETS = {
  coastal: { interests: ['beach', 'food', 'nightlife'], region: 'coast', style: 'relaxed', acc: ['hotel', 'apartment'] },
  mountain: { interests: ['mountain', 'nature', 'adventure'], region: 'north', style: 'adventurous', acc: ['lodge', 'camping'] },
  cultural: { interests: ['culture', 'food'], region: 'all', style: 'balanced', acc: ['boutique'] },
  hidden: { interests: ['rural', 'nature', 'food'], region: 'all', style: 'balanced', acc: ['rural'], discovery: 'hidden' }
};

// čita odgovore iz forme
function readForm() {
  const f = new FormData(form);
  return {
    duration: f.get('duration'),
    budget: Number(f.get('budget')),
    interests: f.getAll('interests'),
    style: f.get('style'),
    region: f.get('region'),
    acc: f.getAll('acc'),
    discovery: f.get('discovery')
  };
}

// čekira polja prema datim odgovorima
function fillForm(answers) {
  for (const name in answers) {
    form.querySelectorAll(`[name="${name}"]`).forEach((input) => {
      input.checked = String(answers[name]).split(',').includes(input.value);
    });
  }
}

// provjerava da li su sva pitanja odgovorena
function validate() {
  let ok = true;
  QUESTIONS.forEach((name) => {
    const answered = form.querySelector(`[name="${name}"]:checked`) !== null;
    $('#err-' + name).hidden = answered;
    $('#err-' + name).textContent = t('err.' + name);
    if (!answered) ok = false;
  });
  return ok;
}

// boduje destinaciju prema odgovorima korisnika
function score(d, p) {
  const matches = d.cats.filter((c) => p.interests.includes(c));
  let points = matches.length * 3;
  if (matches.length === 0) points -= 5;
  if (d.budget > p.budget) points -= (d.budget - p.budget) * 3;
  if (d.acc.some((a) => p.acc.includes(a))) points += 2;
  const active = d.cats.includes('adventure') || d.cats.includes('mountain');
  if (p.style === 'adventurous' && active) points += 2;
  if (p.style === 'relaxed' && !active) points += 2;
  if (p.discovery === 'hidden' && !d.popular) points += 2;
  if (p.discovery === 'popular' && d.popular) points += 2;
  return { d: d, points: points, matches: matches };
}

// destinacije iz izabrane regije, sortirane po bodovima
function recommend(p) {
  return DESTINATIONS
    .filter((d) => p.region === 'all' || d.region === p.region)
    .map((d) => score(d, p))
    .sort((a, b) => b.points - a.points);
}

// bira mjesta za plan i čuva ga
function generate(p) {
  const days = DAYS[p.duration];
  const perDay = p.style === 'relaxed' ? 1 : 2;
  const good = recommend(p).filter((r) => r.matches.length > 0);
  const ids = [];
  good.forEach((r) => {
    const best = good[0].d;
    if (days <= 3 && road(best, r.d).km > 60) return;
    if (days <= 5 && r.d.region !== best.region) return;
    if (ids.length < days * perDay) ids.push(r.d.id);
  });
  save('mne-plan', { prefs: p, ids: ids });
}

// raspoređuje mjesta po danima (primorje → centar → sjever)
function splitIntoDays(ids, p) {
  const ORDER = { coast: 1, central: 2, north: 3 };
  const stops = ids.map(getDest).sort((a, b) => ORDER[a.region] - ORDER[b.region] || a.lon - b.lon);
  const days = DAYS[p.duration];
  const perDay = Math.max(p.style === 'relaxed' ? 1 : 2, Math.ceil(stops.length / days));
  const result = [];
  stops.forEach((d) => {
    const day = result[result.length - 1];
    const newDay = !day || day.length >= perDay || day[0].region !== d.region;
    if (newDay && result.length < days) result.push([d]);
    else day.push(d);
  });
  while (result.length > 0 && result.length < days) result.push([]);
  return result;
}

let routeMap = null;
const place = (d) => (typeof d.name === 'string' ? d.name : d.name.me) + ', Montenegro';

// google Maps link za navigaciju kroz mjesta redom
function directions(stops, from) {
  const end = stops[stops.length - 1];
  const via = stops.slice(0, -1).map(place).join('|');
  return 'https://www.google.com/maps/dir/?api=1&travelmode=driving'
    + (from ? '&origin=' + encodeURIComponent(place(from)) : '')
    + '&destination=' + encodeURIComponent(place(end))
    + (via ? '&waypoints=' + encodeURIComponent(via) : '');
}

// naslov, mapa i dugmad za navigaciju ispod plana
function routeHTML(days) {
  const all = days.flat();
  let links = '', prev = null;
  days.forEach((stops, i) => {
    if (!stops.length) return;
    links += `<a class="btn btn-outline" href="${directions(stops, prev)}" target="_blank" rel="noopener">🚗 ${t('res.day', { n: i + 1 })}</a>`;
    prev = stops[stops.length - 1];
  });
  const whole = all.length <= 10
    ? `<a class="btn btn-gold" href="${directions(all)}" target="_blank" rel="noopener">🧭 ${t('res.routeAll')}</a>` : '';
  return `<h3>${t('res.routeTitle')}</h3><p>${t('res.routeText')}</p>
    <div id="route-map" class="map route-map"></div>
    <p class="route-links">${whole}${links}</p>`;
}

// crta numerisane oznake i liniju rute na mapi
function drawRoute(days) {
  const box = $('#route-map');
  if (!box) return;
  if (!window.L) { box.innerHTML = `<p class="map-offline">${t('map.offline')}</p>`; return; }
  routeMap = L.map(box, { scrollWheelZoom: false });
  addSatellite(routeMap);
  const points = [];
  days.forEach((stops, i) => stops.forEach((d) => {
    points.push([d.lat, d.lon]);
    L.marker([d.lat, d.lon], { icon: L.divIcon({ className: 'route-pin', html: String(points.length), iconSize: [30, 30] }) })
      .bindTooltip(`${t('res.day', { n: i + 1 })} · ${destName(d)}`)
      .on('click', () => openDetails(d.id))
      .addTo(routeMap);
  }));
  L.polyline(points, { color: '#C5A15A', weight: 3, dashArray: '8 8' }).addTo(routeMap);
  if (points.length > 1) routeMap.fitBounds(points, { padding: [40, 40] });
  else routeMap.setView(points[0], 11);
}

// prikazuje sačuvani plan po danima i preporuke
function showResults(scroll) {
  if (routeMap) { routeMap.remove(); routeMap = null; }
  const plan = getPlan();
  $('#results').hidden = plan === null;
  if (plan === null) return;
  const p = plan.prefs || { duration: '3', budget: 2, interests: [], style: 'balanced', region: 'all', acc: [] };

  let html = '';
  let prev = null;
  let total = 0, totalKm = 0, needCar = false;
  const days = splitIntoDays(plan.ids, p);
  days.forEach((stops, i) => {
    const sleep = stops.length ? stops[stops.length - 1] : prev;
    const cost = BUDGET_DAILY[Math.max(p.budget, ...stops.map((d) => d.budget))];
    total += cost;
    let items = '';
    stops.forEach((d) => {
      if (prev) {
        const r = road(prev, d), mode = transportMode(prev, d);
        totalKm += r.km;
        if (mode === 'car') needCar = true;
        items += `<li class="leg">${mode === 'car' ? '🚗' : '🚌'} ${t('mode.' + mode)}: ${destName(prev)} → ${destName(d)} · ~${r.km} km · ~${r.min} min</li>`;
      }
      items += `<li class="stop"><b>${destName(d)}</b>
        <button class="link" data-details="${d.id}">${t('common.viewDetails')}</button>
        <button class="link danger" data-plan="${d.id}">${t('common.removeItin')}</button></li>`;
      prev = d;
    });
    const stay = sleep.stay ? mapsLink(sleep.stay[0], sleep) : t('acc.' + sleep.acc[0]);
    const food = stops.filter((d) => d.eat).map((d) => mapsLink(d.eat, d)).join(', ');
    html += `<li class="day"><span class="day-num">${i + 1}</span><div class="day-card">
      <h4>${t('res.day', { n: i + 1 })} – ${stops.length ? stops.map(destName).join(', ') : t('res.free', { place: destName(sleep) })}</h4>
      <ul>${items}</ul>
      <p>🏨 <b>${t('res.stay')}:</b> ${stay}</p>
      ${food ? `<p>🍽️ <b>${t('res.eatHere')}:</b> ${food}</p>` : ''}
      <p>💶 <b>${t('res.cost')}:</b> ~€${cost} ${t('res.perPerson')}</p></div></li>`;
  });

  let recs = '';
  recommend(p).slice(0, 8).forEach((r) => {
    const button = `<button class="btn" data-plan="${r.d.id}">${t(inPlan(r.d.id) ? 'common.removeItin' : 'common.addItin')}</button>`;
    recs += cardHTML(r.d, button);
  });

  $('#results').innerHTML = `<div class="container">
    <h2 id="results-title" tabindex="-1">${t('res.title')}</h2><div class="ornament"></div>
    ${html ? `
      <div class="advice">${needCar ? '🚗' : '🚌'} <div><b>${t('rec.title')}: ${t(needCar ? 'mode.car' : 'mode.bus')}</b>
        <p>${t(needCar ? 'rec.car' : 'rec.bus')}</p><small>${t('rec.distance', { km: totalKm })} · ${t('leg.note')}</small></div></div>
      <ol class="timeline">${html}</ol>
      <p class="total">${t('res.totalLabel')}: <b>~€${total}</b> (${t('res.total', { n: DAYS[p.duration] })})<small>${t('res.disclaimer')}</small></p>
      ${routeHTML(days)}`
    : `<p class="empty">${t('res.emptyItin')}</p>`}
    <button class="btn btn-outline" id="clear">${t('res.clear')}</button>
    ${p.interests.length ? `<h3>${t('res.recs')}</h3><p>${t('res.recsText')}</p>` : ''}
    <div class="grid" id="recs">${p.interests.length ? recs : ''}</div>
  </div>`;

  $('#clear').onclick = () => { localStorage.removeItem('mne-plan'); showResults(false); toast(t('res.cleared')); };
  loadPhotos($('#recs'));
  drawRoute(days);
  if (scroll) $('#results').scrollIntoView({ behavior: 'smooth' });
}

// klik na „Napravi moj plan“-glavna funkcija 
form.onsubmit = (e) => {
  e.preventDefault();
  if (!validate()) { toast(t('err.form'), 'error'); return; }
  generate(readForm());
  showResults(true);
  toast(t('res.saved'));
};

const preset = new URLSearchParams(location.search).get('preset');
if (PRESETS[preset]) fillForm(PRESETS[preset]);
showResults(false);
document.addEventListener('changed', () => showResults(false));
