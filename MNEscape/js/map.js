const COLORS = { coast: '#2A9D9F', central: '#701F32', north: '#D8BD83' };
let map = null;

// prikazuje izabrano mjesto u panelu i približava mapu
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
  document.querySelectorAll('#map-list button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === id));
  if (map) map.flyTo([d.lat, d.lon], 11);
}

$('#map-list').innerHTML = DESTINATIONS.map((d) => `<li><button data-id="${d.id}" class="dot-${d.region}">${destName(d)}</button></li>`).join('');
$('#map-list').addEventListener('click', (e) => { if (e.target.dataset.id) showPlace(e.target.dataset.id); });

// satelitska mapa sa oznakom za svaku destinaciju
if (window.L) {
  map = L.map('map', { scrollWheelZoom: false });
  addSatellite(map);
  DESTINATIONS.forEach((d) => {
    L.circleMarker([d.lat, d.lon], { radius: 8, color: '#fff', weight: 2, fillColor: COLORS[d.region], fillOpacity: 1 })
      .bindTooltip(destName(d))
      .on('click', () => showPlace(d.id))
      .addTo(map);
  });
  map.fitBounds(DESTINATIONS.map((d) => [d.lat, d.lon]), { padding: [30, 30] });
} else {
  $('#map').innerHTML = `<p class="map-offline">${t('map.offline')}</p>`;
}
