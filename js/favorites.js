// favorites.js - stranica Omiljeno

// prikazuje sacuvana omiljena mjesta
function showFavorites() {
  const favs = getFavs();
  let html = '';
  for (const id of favs) {
    const label = inPlan(id) ? t('common.removeItin') : t('common.addItin');
    const button = `<button class="btn" data-plan="${id}">${label}</button>`;
    html += cardHTML(getDest(id), button);
  }
  $('#fav-grid').innerHTML = html;
  // ako nema omiljenih prikazujemo poruku, a dugmad sakrijemo
  $('#fav-empty').hidden = favs.length > 0;
  $('#fav-tools').hidden = favs.length === 0;
  loadPhotos($('#fav-grid'));
}

// dugme "dodaj sve u plan"
$('#add-all').onclick = () => {
  const plan = getPlan() || { prefs: null, ids: [] };
  for (const id of getFavs()) {
    if (!plan.ids.includes(id)) {
      plan.ids.push(id);
    }
  }
  save('mne-plan', plan);
  toast(t('fav.allAdded'));
  showFavorites();
};

// kad se nesto promijeni (srce ili plan), osvjezimo prikaz
document.addEventListener('changed', showFavorites);
showFavorites();
