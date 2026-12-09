// map.js - interaktivna mapa na pocetnoj (Leaflet)

// boja markera zavisi od regije
const COLORS = { coast: '#2A9D9F', central: '#701F32', north: '#D8BD83' };
let map = null;

// prikazuje izabrano mjesto u panelu pored mape i priblizi mapu na njega
function showPlace(id) {
  const d = getDest(id);
  $('#map-panel').innerHTML = `
    <div class="photo"><img data-wiki="${d.wiki}" alt="${destName(d)}"></div>
    <div class="panel-body">
      <p class="meta">${t('region.' + d.region)}</p>
      <h3>${destName(d)}</h3>
      <p>${destDesc(d)}</p>
      <a class="btn" href="destinations.html#${d.id}">${t('map.discover')} →</a>
    </div>`;
  loadPhotos($('#map-panel'));

  // oznacimo aktivno dugme u listi
  const buttons = document.querySelectorAll('#map-list button');
  for (const b of buttons) {
    b.setAttribute('aria-pressed', b.dataset.id === id);
  }

  if (map) {
    map.flyTo([d.lat, d.lon], 11);
  }
}

// lista svih destinacija pored mape
let listHTML = '';
for (const d of DESTINATIONS) {
  listHTML += `<li><button data-id="${d.id}" class="dot-${d.region}">${destName(d)}</button></li>`;
}
$('#map-list').innerHTML = listHTML;
$('#map-list').addEventListener('click', (e) => {
  if (e.target.dataset.id) {
    showPlace(e.target.dataset.id);
  }
});

// ako se Leaflet ucitao, pravimo mapu; ako ne (nema interneta), prikazemo poruku
if (window.L) {
  map = L.map('map', { scrollWheelZoom: false });
  addSatellite(map);

  const points = [];
  for (const d of DESTINATIONS) {
    points.push([d.lat, d.lon]);
    L.circleMarker([d.lat, d.lon], { radius: 8, color: '#fff', weight: 2, fillColor: COLORS[d.region], fillOpacity: 1 })
      .bindTooltip(destName(d))
      .on('click', () => showPlace(d.id))
      .addTo(map);
  }
  // mapa se prilagodi da se vide sve tacke
  map.fitBounds(points, { padding: [30, 30] });
} else {
  $('#map').innerHTML = `<p class="map-offline">${t('map.offline')}</p>`;
}
