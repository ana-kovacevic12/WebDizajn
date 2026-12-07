// home.js - popularne destinacije na pocetnoj stranici

let popularHTML = '';
for (const id of POPULAR) {
  popularHTML += cardHTML(getDest(id));
}
$('#popular').innerHTML = popularHTML;
loadPhotos($('#popular'));
