// kartice popularnih destinacija na početnoj
$('#popular').innerHTML = POPULAR.map((id) => cardHTML(getDest(id))).join('');
loadPhotos($('#popular'));
