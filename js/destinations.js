// destinations.js - pretraga i filteri na stranici Destinacije

// pretvara tekst u mala slova bez kvacica, da pretraga radi i kad se ne kucaju kvacice
function plain(text) {
  text = text.toLowerCase();
  text = text.replace(/[čć]/g, 'c');
  text = text.replace(/ž/g, 'z');
  text = text.replace(/š/g, 's');
  text = text.replace(/đ/g, 'dj');
  return text;
}

// prikazuje samo kartice koje prolaze sve filtere
function showDestinations() {
  const text = plain($('#search').value);
  const cat = $('#category').value;
  const region = $('#region').value;
  const budget = $('#budget').value;

  const list = [];
  for (const d of DESTINATIONS) {
    const nameOk = plain(destName(d)).includes(text);
    const catOk = cat === 'all' || d.cats.includes(cat);
    const regionOk = region === 'all' || d.region === region;
    const budgetOk = budget === 'all' || d.budget === Number(budget);
    if (nameOk && catOk && regionOk && budgetOk) {
      list.push(d);
    }
  }

  let html = '';
  for (const d of list) {
    html += cardHTML(d);
  }
  $('#grid').innerHTML = html;
  $('#count').textContent = t('dest.count', { n: list.length });
  $('#empty').hidden = list.length > 0;
  loadPhotos($('#grid'));
}

// svaka promjena u filterima osvjezava prikaz
$('#filters').oninput = showDestinations;
$('#filters').onsubmit = (e) => e.preventDefault();
// setTimeout jer se forma resetuje tek poslije klika
$('#reset').onclick = () => setTimeout(showDestinations);

showDestinations();

// ako link ima #id (npr. sa mape), odmah otvori detalje te destinacije
const hashId = location.hash.slice(1);
if (getDest(hashId)) {
  openDetails(hashId);
}
