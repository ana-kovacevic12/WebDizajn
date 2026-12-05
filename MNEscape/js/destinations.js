// tekst bez kvačica, za pretragu
const plain = (text) => text.toLowerCase().replace(/[čć]/g, 'c').replace(/ž/g, 'z').replace(/š/g, 's').replace(/đ/g, 'dj');

// prikazuje kartice koje prolaze filtere
function showDestinations() {
  const text = plain($('#search').value);
  const cat = $('#category').value;
  const region = $('#region').value;
  const budget = $('#budget').value;
  const list = DESTINATIONS.filter((d) =>
    plain(destName(d)).includes(text) &&
    (cat === 'all' || d.cats.includes(cat)) &&
    (region === 'all' || d.region === region) &&
    (budget === 'all' || d.budget === Number(budget)));
  $('#grid').innerHTML = list.map((d) => cardHTML(d)).join('');
  $('#count').textContent = t('dest.count', { n: list.length });
  $('#empty').hidden = list.length > 0;
  loadPhotos($('#grid'));
}

$('#filters').oninput = showDestinations;
$('#filters').onsubmit = (e) => e.preventDefault();
$('#reset').onclick = () => setTimeout(showDestinations);

showDestinations();
const id = location.hash.slice(1);
if (getDest(id)) openDetails(id);
