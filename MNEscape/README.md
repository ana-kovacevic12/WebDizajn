# MNEscape 
Naš projekat je personalizovani planer putovanja po Crnoj Gori.
Samo HTML5, CSS i JavaScript, bez frameworka i bez servera. Jedina spoljna biblioteka je Leaflet,koja nam je bila potrebna za mapu.

## Fajlovi
Ovdje Vam je predstavljeno koje fajlove imamo i sta oni rade
`index.html`-početna: naslovna fotografija, inspiracija, popularna mjesta, mapa, utisci 
`destinations.html` -20 destinacija sa pretragom i filterima 
`planner.html` Planer: 4 koraka pitanja, preporuke i plan po danima 
`favorites.html` -sačuvana omiljena mjesta
`about.html`-O projektu 
`css/style.css` -cijeli dizajn
`js/translations.js` -tekstovi na 6 jezika (ME, EN, FR, TR, IT, RU) 
`js/data.js` -20 destinacija sa pravim lokalima i koordinatama 
`js/main.js`-zajednički kod: jezik, LocalStorage, kartice, prozor sa detaljima, fotografije 
`js/home.js`, `map.js`, `destinations.js`, `planner.js`, `favorites.js` -kod za pojedinacne stranice

## Kako radi naš planer

1. Svaka destinacija iz izabrane regije dobija bodove: +3 za svako poklopljeno interesovanje,
   −3 za svaki nivo iznad budžeta, +2 ako nudi željeni smještaj, +2 ako odgovara stilu putovanja
   i +2 za popularna ili skrivena mjesta, zavisno od izbora.
2. Najbolja mjesta ulaze u plan. Za put do 3 dana uzimaju se samo mjesta blizu najboljeg (do 60 km),
   a za put do 5 dana samo mjesta iz jedne regije.
3. Ruta ide primorje → centar → sjever, a unutar regije od zapada ka istoku.
   Novi dan počinje kad je dan pun ili kad se prelazi u drugu regiju.
4. Za svaki dan prikazuju se prevoz (autobus ili rent-a-car), smještaj, restoran i okvirni trošak.

Na našem sajtu udaljenost se računa Pitagorinom teoremom (1° geografske dužine ≈ 82 km, 1° širine ≈ 111 km),
pa se pomnoži sa 1,5 jer putevi vijugaju. Vrijeme vožnje računa se uz prosječnu brzinu od 45 km/h.
Lokali su provjereni u novembru 2026. Utisci putnika na početnoj su naši ilustrativni primjeri, ne prave recenzije.
