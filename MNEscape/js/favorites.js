// prikazuje sačuvana omiljena mjesta
function showFavorites() {
  const favs = getFavs();
  $('#fav-grid').innerHTML = favs.map((id) =>
    cardHTML(getDest(id), `<button class="btn" data-plan="${id}">${t(inPlan(id) ? 'common.removeItin' : 'common.addItin')}</button>`)
  ).join('');
  $('#fav-empty').hidden = favs.length > 0;
  $('#fav-tools').hidden = favs.length === 0;
  loadPhotos($('#fav-grid'));
}

// dodaje sva omiljena mjesta u plan
$('#add-all').onclick = () => {
  const plan = getPlan() || { prefs: null, ids: [] };
  getFavs().forEach((id) => {
    if (!plan.ids.includes(id)) plan.ids.push(id);
  });
  save('mne-plan', plan);
  toast(t('fav.allAdded'));
  showFavorites();
};

document.addEventListener('changed', showFavorites);
showFavorites();
