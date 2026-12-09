// Podaci: cijene po danu, aerodromi, popularna mjesta i 20 destinacija sa pravim lokalima (naziv, region, kategorije, budzet, koordinate, opisi na 6 jezika)
const BUDGET_DAILY = { 1: 40, 2: 75, 3: 150, 4: 280 };
const AIRPORTS = [{ name: 'Tivat', lat: 42.404, lon: 18.723 }, { name: 'Podgorica', lat: 42.359, lon: 19.252 }];
const POPULAR = ['kotor', 'budva', 'durmitor', 'skadar-lake', 'sveti-stefan', 'tara-canyon', 'perast', 'cetinje'];

const DESTINATIONS = [
  {
    id: 'kotor', name: 'Kotor', region: 'coast', cats: ['culture', 'food', 'nightlife'], budget: 2, popular: true,
    acc: ['boutique', 'hotel', 'apartment'], bus: true, lat: 42.424, lon: 18.771, wiki: 'Kotor',
    stay: ['Hotel Hippocampus', 'boutique'], eat: 'Galion', night: 'Maximus',
    see: {
      me: ['Tvrđava Sv. Ivana', 'Katedrala Sv. Tripuna', 'Pomorski muzej Crne Gore', 'Trg od oružja', 'Crkva Sv. Luke'],
      en: ['St. John\'s Fortress', 'Cathedral of St. Tryphon', 'Maritime Museum of Montenegro', 'Square of Arms', 'Church of St. Luke'],
    },
    desc: {
      me: 'Srednjovjekovni grad pod zidinama na kraju Bokokotorskog zaliva, sa kamenim uličicama, romaničkim crkvama i usponom do tvrđave iznad krovova.',
      en: 'A medieval walled town at the end of the Bay of Kotor, with stone alleys, Romanesque churches and a fortress climb above the rooftops.',
      fr: 'Ville médiévale fortifiée au fond des Bouches de Kotor, avec ses ruelles de pierre, ses églises romanes et sa forteresse dominant les toits.',
      tr: 'Kotor Körfezi\'nin ucunda, taş sokakları, Romanesk kiliseleri ve çatıların üzerinde yükselen kalesiyle surlarla çevrili bir Orta Çağ kenti.',
      it: 'Città medievale cinta da mura in fondo alle Bocche di Cattaro, tra vicoli di pietra, chiese romaniche e una fortezza che domina i tetti.',
      ru: 'Средневековый город-крепость в глубине Которского залива: каменные улочки, романские храмы и подъём к крепости над черепичными крышами.',
    }
  },
  {
    id: 'budva', name: 'Budva', region: 'coast', cats: ['beach', 'nightlife', 'food', 'culture'], budget: 2, popular: true,
    acc: ['hotel', 'apartment', 'boutique'], bus: true, lat: 42.288, lon: 18.84, wiki: 'Budva',
    stay: ['Avala Resort & Villas', 'hotel'], eat: 'Jadran kod Krsta', night: 'Top Hill',
    see: {
      me: ['Stari grad Budva', 'Citadela', 'Plaža Mogren', 'Ostrvo Sv. Nikola', 'Crkva Sv. Trojice'],
      en: ['Budva Old Town', 'Citadel', 'Mogren Beach', 'St. Nicholas Island', 'Holy Trinity Church'],
    },
    desc: {
      me: 'Živo srce Budvanske rivijere – kompaktni Stari grad, dugačke pješčane plaže i najživlji noćni život na primorju.',
      en: 'The lively heart of the Budva Riviera – a compact old town, long sandy beaches and the busiest nightlife on the coast.',
      fr: 'Le cœur animé de la Riviera de Budva : une vieille ville compacte, de longues plages de sable et la vie nocturne la plus animée de la côte.',
      tr: 'Budva Rivierası\'nın canlı kalbi: küçük bir eski şehir, uzun kumsallar ve kıyının en hareketli gece hayatı.',
      it: 'Il cuore vivace della Riviera di Budva: un centro storico raccolto, lunghe spiagge sabbiose e la movida più animata della costa.',
      ru: 'Живое сердце Будванской ривьеры: компактный старый город, длинные песчаные пляжи и самая яркая ночная жизнь побережья.',
    }
  },
  {
    id: 'perast', name: 'Perast', region: 'coast', cats: ['culture'], budget: 3, popular: true,
    acc: ['boutique', 'apartment'], bus: true, lat: 42.486, lon: 18.699, wiki: 'Perast',
    stay: ['Hotel Conte', 'boutique'], eat: 'Restaurant Conte',
    see: {
      me: ['Gospa od Škrpjela', 'Ostrvo Sv. Đorđe', 'Crkva Sv. Nikole', 'Muzej grada Perasta'],
      en: ['Our Lady of the Rocks', 'St. George Island', 'St. Nicholas Church', 'Perast Town Museum'],
    },
    desc: {
      me: 'Mali barokni gradić kapetanskih palata naspram dva ostrvca sa crkvama, među kojima je i čuvena Gospa od Škrpjela.',
      en: 'A tiny baroque town of captains\' palaces facing two island churches, including the legendary Our Lady of the Rocks.',
      fr: 'Petite ville baroque aux palais de capitaines, face à deux îlots-églises dont la célèbre Notre-Dame-du-Rocher.',
      tr: 'Kaptan saraylarıyla dolu küçük bir Barok kasaba; karşısında efsanevi Kayalıklar Meryem Ana\'sı dahil iki ada kilisesi yer alır.',
      it: 'Piccolo borgo barocco di palazzi di capitani affacciato su due isolotti con chiese, tra cui la leggendaria Madonna dello Scalpello.',
      ru: 'Крошечный барочный городок капитанских дворцов напротив двух островков с храмами, включая легендарную Богородицу на Рифе.',
    }
  },
  {
    id: 'herceg-novi', name: 'Herceg Novi', region: 'coast', cats: ['beach', 'culture', 'food'], budget: 2, popular: true,
    acc: ['hotel', 'apartment'], bus: true, lat: 42.453, lon: 18.537, wiki: 'Herceg Novi',
    stay: ['Lazure Hotel & Marina', 'hotel'], eat: 'Konoba Feral',
    see: {
      me: ['Kanli kula', 'Forte Mare', 'Sahat kula', 'Šetalište Pet Danica', 'Manastir Savina'],
      en: ['Kanli Kula', 'Forte Mare', 'Clock Tower', 'Pet Danica Promenade', 'Savina Monastery'],
    },
    desc: {
      me: 'Sunčani grad stepeništa, vrtova i tvrđava na ulazu u zaliv, sa opuštenim šetalištem uz more.',
      en: 'A sunny town of stairways, gardens and fortresses at the entrance to the bay, with a relaxed seafront promenade.',
      fr: 'Ville ensoleillée d\'escaliers, de jardins et de forteresses à l\'entrée de la baie, avec une promenade paisible en bord de mer.',
      tr: 'Körfezin girişinde merdivenleri, bahçeleri ve kaleleriyle güneşli bir kasaba; sakin bir sahil yürüyüş yolu var.',
      it: 'Città soleggiata di scalinate, giardini e fortezze all\'ingresso delle Bocche, con un rilassante lungomare.',
      ru: 'Солнечный город лестниц, садов и крепостей у входа в залив с неспешной набережной вдоль моря.',
    }
  },
  {
    id: 'ulcinj', name: 'Ulcinj', region: 'coast', cats: ['beach', 'food', 'culture'], budget: 1, popular: true,
    acc: ['apartment', 'hotel', 'camping'], bus: true, lat: 41.929, lon: 19.224, wiki: 'Ulcinj',
    stay: ['Hotel Palata Venezia', 'hotel'], eat: 'Antigona',
    see: {
      me: ['Stari grad Ulcinj', 'Velika plaža', 'Mala plaža', 'Solana Ulcinj', 'Uvala Valdanos'],
      en: ['Ulcinj Old Town', 'Velika Plaža (Long Beach)', 'Mala Plaža (Small Beach)', 'Ulcinj Salina', 'Valdanos Bay'],
    },
    desc: {
      me: 'Najjužniji crnogorski grad, spoj orijentalnog i mediteranskog nasljeđa, sa Velikom plažom dugom 12 km.',
      en: 'Montenegro\'s southernmost town, blending oriental and Mediterranean heritage, with Velika Plaža – a 12 km sandy beach.',
      fr: 'La ville la plus méridionale du pays, mêlant héritages oriental et méditerranéen, avec Velika Plaža, une plage de sable de 12 km.',
      tr: 'Doğu ve Akdeniz mirasını harmanlayan Karadağ\'ın en güney kenti; 12 km uzunluğundaki Velika Plaža kumsalıyla ünlü.',
      it: 'La città più meridionale del Montenegro, tra eredità orientale e mediterranea, con Velika Plaža, una spiaggia sabbiosa di 12 km.',
      ru: 'Самый южный город страны, где сплелись восточное и средиземноморское наследие, с 12-километровым пляжем Велика-Плажа.',
    }
  },
  {
    id: 'sveti-stefan', name: 'Sveti Stefan', region: 'coast', cats: ['beach', 'culture'], budget: 4, popular: true,
    acc: ['hotel', 'boutique'], bus: true, lat: 42.256, lon: 18.891, wiki: 'Sveti Stefan',
    stay: ['Aman Sveti Stefan', 'hotel'],
    see: {
      me: ['Plaža Sveti Stefan', 'Park Miločer', 'Kraljičina plaža', 'Manastir Praskvica'],
      en: ['Sveti Stefan Beach', 'Miločer Park', 'Queen\'s Beach', 'Praskvica Monastery'],
    },
    desc: {
      me: 'Čuveno utvrđeno ostrvo iz 15. vijeka, danas luksuzni rizort, povezano sa kopnom uskom pješčanom prevlakom.',
      en: 'An iconic 15th-century fortified islet turned luxury resort, linked to the mainland by a narrow sandy isthmus.',
      fr: 'Îlot fortifié emblématique du XVe siècle devenu resort de luxe, relié à la côte par un étroit isthme de sable.',
      tr: 'Lüks bir tatil köyüne dönüştürülmüş 15. yüzyıldan kalma ikonik tahkimli adacık; kıyıya dar bir kum şeridiyle bağlı.',
      it: 'L\'iconico isolotto fortificato del XV secolo diventato resort di lusso, unito alla terraferma da un sottile istmo di sabbia.',
      ru: 'Знаменитый укреплённый островок XV века, ставший роскошным курортом и соединённый с берегом узкой песчаной косой.',
    }
  },
  {
    id: 'ada-bojana', name: 'Ada Bojana', region: 'coast', cats: ['beach', 'adventure', 'food'], budget: 2, popular: false,
    acc: ['camping', 'apartment', 'rural'], bus: false, lat: 41.865, lon: 19.345, wiki: 'Ada Bojana',
    eat: 'Miško',
    see: {
      me: ['Ušće Bojane', 'Plaža Ada Bojana', 'Velika plaža', 'Šasko jezero'],
      en: ['Bojana River Mouth', 'Ada Bojana Beach', 'Velika Plaža', 'Lake Šas'],
    },
    desc: {
      me: 'Trouglasto riječno ostrvo gdje Bojana uvire u more – divlje plaže, kajtsurfing i riblji restorani na stubovima.',
      en: 'A triangular river island where the Bojana meets the sea – wild beaches, kitesurfing and fish restaurants on stilts.',
      fr: 'Île fluviale triangulaire où la Bojana rejoint la mer : plages sauvages, kitesurf et restaurants de poisson sur pilotis.',
      tr: 'Bojana Nehri\'nin denize kavuştuğu üçgen ada: vahşi plajlar, kitesörf ve kazıklar üzerinde balık restoranları.',
      it: 'Isola fluviale triangolare dove la Bojana incontra il mare: spiagge selvagge, kitesurf e ristoranti di pesce su palafitte.',
      ru: 'Треугольный речной остров в устье Бояны: дикие пляжи, кайтсёрфинг и рыбные ресторанчики на сваях.',
    }
  },
  {
    id: 'cetinje', name: 'Cetinje', region: 'central', cats: ['culture'], budget: 1, popular: true,
    acc: ['boutique', 'apartment', 'rural'], bus: true, lat: 42.393, lon: 18.923, wiki: 'Cetinje',
    eat: 'Kole',
    see: {
      me: ['Cetinjski manastir', 'Biljarda (Njegošev muzej)', 'Muzej kralja Nikole', 'Vlaška crkva', 'Reljef Crne Gore'],
      en: ['Cetinje Monastery', 'Biljarda (Njegoš Museum)', 'King Nikola Museum', 'Vlach Church', 'Relief Map of Montenegro'],
    },
    desc: {
      me: 'Prijestonica Crne Gore, puna muzeja, nekadašnjih ambasada i Cetinjskog manastira – kolijevka crnogorske istorije.',
      en: 'The old royal capital, full of museums, former embassies and the Cetinje Monastery – the cradle of Montenegrin history.',
      fr: 'L\'ancienne capitale royale, riche en musées, anciennes ambassades et le monastère de Cetinje : berceau de l\'histoire monténégrine.',
      tr: 'Müzeleri, eski elçilik binaları ve Cetinje Manastırı ile eski kraliyet başkenti; Karadağ tarihinin beşiği.',
      it: 'L\'antica capitale reale, ricca di musei, ex ambasciate e del Monastero di Cetinje: la culla della storia montenegrina.',
      ru: 'Старая королевская столица с музеями, бывшими посольствами и Цетинским монастырём — колыбель черногорской истории.',
    }
  },
  {
    id: 'lovcen', name: 'Lovćen', region: 'central', cats: ['nature', 'mountain', 'culture'], budget: 1, popular: true,
    acc: ['rural', 'lodge'], bus: false, lat: 42.399, lon: 18.838, wiki: 'Lovćen',
    eat: 'Konoba kod Radonjića',
    see: {
      me: ['Njegošev mauzolej', 'Ivanova korita', 'Avanturistički park Lovćen', 'Njeguši'],
      en: ['Njegoš\'s Mausoleum', 'Ivanova Korita', 'Lovćen Adventure Park', 'Njeguši Village'],
    },
    desc: {
      me: 'Planina koja je zemlji dala ime, krunisana Njegoševim mauzolejem sa pogledom na zaliv i jezero.',
      en: 'The "black mountain" that gave Montenegro its name, crowned by Njegoš\'s Mausoleum with views over the bay and the lake.',
      fr: 'La « montagne noire » qui a donné son nom au pays, couronnée par le mausolée de Njegoš avec vue sur la baie et le lac.',
      tr: 'Ülkeye adını veren "kara dağ"; zirvesindeki Njegoš Anıt Mezarı\'ndan körfez ve göl manzarası görülür.',
      it: 'La «montagna nera» che ha dato il nome al Paese, coronata dal Mausoleo di Njegoš con vista sulle Bocche e sul lago.',
      ru: 'Та самая «чёрная гора», давшая стране имя, увенчанная мавзолеем Негоша с видом на залив и озеро.',
    }
  },
  {
    id: 'ostrog', name: { me: 'Manastir Ostrog', en: 'Ostrog Monastery', fr: 'Monastère d\'Ostrog', tr: 'Ostrog Manastırı', it: 'Monastero di Ostrog', ru: 'Монастырь Острог' }, region: 'central', cats: ['culture'], budget: 1, popular: true,
    acc: ['rural'], bus: false, lat: 42.675, lon: 19.03, wiki: 'Ostrog Monastery',
    stay: ['Konak manastira Ostrog', 'rural'],
    see: {
      me: ['Gornji manastir Ostrog', 'Donji manastir Ostrog', 'Manastir Ždrebaonik'],
      en: ['Upper Ostrog Monastery', 'Lower Ostrog Monastery', 'Ždrebaonik Monastery'],
    },
    desc: {
      me: 'Blistavo bijeli manastir uklesan u okomitu stijenu – jedno od najposjećenijih svetilišta na Balkanu.',
      en: 'A gleaming white monastery built into a vertical cliff – one of the most visited pilgrimage sites in the Balkans.',
      fr: 'Monastère d\'un blanc éclatant encastré dans une falaise verticale, l\'un des lieux de pèlerinage les plus visités des Balkans.',
      tr: 'Dik bir kayalığa oyulmuş bembeyaz manastır; Balkanlar\'ın en çok ziyaret edilen hac yerlerinden biri.',
      it: 'Un candido monastero incastonato in una parete verticale, tra i luoghi di pellegrinaggio più visitati dei Balcani.',
      ru: 'Белоснежный монастырь, встроенный в отвесную скалу, — одна из самых посещаемых святынь Балкан.',
    }
  },
  {
    id: 'skadar-lake', name: { me: 'Skadarsko jezero', en: 'Skadar Lake', fr: 'Lac de Skadar', tr: 'İşkodra Gölü', it: 'Lago di Scutari', ru: 'Скадарское озеро' }, region: 'central', cats: ['nature', 'food', 'rural'], budget: 1, popular: true,
    acc: ['rural', 'camping', 'boutique'], bus: false, lat: 42.27, lon: 19.18, wiki: 'Lake Skadar',
    see: {
      me: ['Vidikovac Pavlova strana', 'Rijeka Crnojevića', 'Žabljak Crnojevića', 'Manastir Starčevo', 'Pančeva oka'],
      en: ['Pavlova Strana Viewpoint', 'Rijeka Crnojevića', 'Žabljak Crnojevića Fortress', 'Starčevo Monastery', 'Pančeva Oka Bird Reserve'],
    },
    desc: {
      me: 'Najveće jezero na Balkanu, sa lokvanjima, pelikanima, ribarskim selima i manastirima na ostrvima – najljepše iz čamca.',
      en: 'The largest lake in the Balkans, with water lilies, pelicans, fishing villages and island monasteries best seen by boat.',
      fr: 'Le plus grand lac des Balkans : nénuphars, pélicans, villages de pêcheurs et monastères insulaires à découvrir en bateau.',
      tr: 'Balkanlar\'ın en büyük gölü; nilüferleri, pelikanları, balıkçı köyleri ve ada manastırları en güzel tekneyle keşfedilir.',
      it: 'Il lago più grande dei Balcani, tra ninfee, pellicani, villaggi di pescatori e monasteri sulle isole, da scoprire in barca.',
      ru: 'Крупнейшее озеро Балкан: кувшинки, пеликаны, рыбацкие деревни и островные монастыри — лучше всего с лодки.',
    }
  },
  {
    id: 'virpazar', name: 'Virpazar', region: 'central', cats: ['food', 'rural', 'nature'], budget: 1, popular: false,
    acc: ['rural', 'boutique'], bus: true, lat: 42.246, lon: 19.091, wiki: 'Virpazar',
    stay: ['Hotel Pelikan', 'hotel'], eat: 'Konoba Badanj',
    see: {
      me: ['Tvrđava Besac', 'Ostrvo Grmožur', 'Godinje', 'Tvrđava Lesendro'],
      en: ['Besac Fortress', 'Grmožur Island', 'Godinje Village', 'Lesendro Fortress'],
    },
    desc: {
      me: 'Malo mjesto na obali jezera poznato po izletima čamcem, porodičnim vinarijama i restoranima sa šaranom i dimljenom ukljevom.',
      en: 'A small lakeside village known for boat trips, family wineries and restaurants serving carp and smoked bleak.',
      fr: 'Petit village au bord du lac connu pour ses balades en bateau, ses caves familiales et ses restaurants de carpe et d\'ablette fumée.',
      tr: 'Tekne turları, aile şaraphaneleri ve sazan ile füme inci balığı sunan lokantalarıyla bilinen küçük bir göl kıyısı köyü.',
      it: 'Piccolo villaggio sul lago noto per le gite in barca, le cantine di famiglia e i ristoranti con carpa e alborella affumicata.',
      ru: 'Деревня у озера, известная прогулками на лодке, семейными винодельнями и ресторанами с карпом и копчёной уклейкой.',
    }
  },
  {
    id: 'durmitor', name: 'Durmitor', region: 'north', cats: ['nature', 'mountain', 'adventure'], budget: 1, popular: true,
    acc: ['lodge', 'camping', 'rural'], bus: false, lat: 43.12, lon: 19.01, wiki: 'Durmitor National Park',
    stay: ['Kamp Ivan Do', 'camping'], eat: 'Nacionalni restoran Crno jezero',
    see: {
      me: ['Crno jezero', 'Bobotov kuk', 'Ledena pećina', 'Škrčka jezera', 'Prevoj Sedlo'],
      en: ['Black Lake', 'Bobotov Kuk', 'Ice Cave', 'Škrka Lakes', 'Sedlo Pass'],
    },
    desc: {
      me: 'Nacionalni park sa UNESCO liste, sa 48 vrhova viših od 2.000 m, glečerskim jezerima i četinarskim šumama – raj za planinare.',
      en: 'A UNESCO-listed national park with 48 peaks over 2,000 m, glacial lakes and pine forests – a paradise for hikers.',
      fr: 'Parc national classé à l\'UNESCO : 48 sommets de plus de 2 000 m, lacs glaciaires et forêts de pins, paradis de la randonnée.',
      tr: 'UNESCO listesindeki milli park: 2.000 metreyi aşan 48 zirve, buzul gölleri ve çam ormanlarıyla bir yürüyüş cenneti.',
      it: 'Parco nazionale patrimonio UNESCO con 48 vette oltre i 2.000 m, laghi glaciali e boschi di pini: un paradiso per il trekking.',
      ru: 'Национальный парк из списка ЮНЕСКО: 48 вершин выше 2000 м, ледниковые озёра и хвойные леса — рай для походов.',
    }
  },
  {
    id: 'zabljak', name: 'Žabljak', region: 'north', cats: ['mountain', 'nature', 'adventure'], budget: 1, popular: true,
    acc: ['lodge', 'apartment', 'rural'], bus: true, lat: 43.155, lon: 19.123, wiki: 'Žabljak',
    stay: ['Hotel Soa', 'hotel'], eat: 'Restoran Koliba',
    see: {
      me: ['Crno jezero', 'Savin kuk', 'Vidikovac Ćurevac', 'Zminje jezero'],
      en: ['Black Lake', 'Savin Kuk', 'Ćurevac Viewpoint', 'Zminje Lake'],
    },
    desc: {
      me: 'Najviši grad na Balkanu i kapija Durmitora, sa Crnim jezerom na samo nekoliko minuta hoda.',
      en: 'The highest town in the Balkans and the gateway to Durmitor, with the Black Lake a short walk away.',
      fr: 'La ville la plus haute des Balkans et porte du Durmitor, à quelques pas du Lac Noir.',
      tr: 'Balkanlar\'ın en yüksek kasabası ve Durmitor\'un kapısı; Kara Göl yürüme mesafesinde.',
      it: 'La città più alta dei Balcani e porta del Durmitor, a pochi passi dal Lago Nero.',
      ru: 'Самый высокогорный город Балкан и ворота в Дурмитор; до Чёрного озера — короткая прогулка.',
    }
  },
  {
    id: 'tara-canyon', name: { me: 'Kanjon Tare', en: 'Tara Canyon', fr: 'Canyon de la Tara', tr: 'Tara Kanyonu', it: 'Canyon del Tara', ru: 'Каньон реки Тара' }, region: 'north', cats: ['adventure', 'nature'], budget: 2, popular: true,
    acc: ['lodge', 'camping'], bus: false, lat: 43.19, lon: 19.31, wiki: 'Tara River Canyon',
    stay: ['Grab Ethno Village and Camp', 'camping'],
    see: {
      me: ['Most na Đurđevića Tari', 'Manastir Dobrilovina', 'Šćepan Polje (rafting)', 'Brštanovo (rafting)'],
      en: ['Đurđevića Tara Bridge', 'Dobrilovina Monastery', 'Šćepan Polje (rafting)', 'Brštanovo (rafting)'],
    },
    desc: {
      me: 'Najdublji kanjon u Evropi, dubok oko 1.300 m – poznat po raftingu i zip-lajnu kod mosta na Đurđevića Tari.',
      en: 'Europe\'s deepest canyon, about 1,300 m deep – famous for rafting and the zip-line at the Đurđevića Tara bridge.',
      fr: 'Le canyon le plus profond d\'Europe (env. 1 300 m), réputé pour le rafting et la tyrolienne du pont de Đurđevića Tara.',
      tr: 'Yaklaşık 1.300 m derinliğiyle Avrupa\'nın en derin kanyonu; rafting ve Đurđevića Tara köprüsündeki zip-line ile ünlü.',
      it: 'Il canyon più profondo d\'Europa, circa 1.300 m, famoso per il rafting e la zip-line sul ponte di Đurđevića Tara.',
      ru: 'Самый глубокий каньон Европы (около 1300 м), знаменитый рафтингом и зиплайном у моста Джурджевича-Тара.',
    }
  },
  {
    id: 'biogradska-gora', name: 'Biogradska Gora', region: 'north', cats: ['nature', 'mountain'], budget: 1, popular: false,
    acc: ['lodge', 'camping'], bus: false, lat: 42.895, lon: 19.605, wiki: 'Biogradska Gora National Park',
    see: {
      me: ['Biogradsko jezero', 'Pešića jezero', 'Zekova glava'],
      en: ['Biograd Lake', 'Pešića Lake', 'Zekova Glava Peak'],
    },
    desc: {
      me: 'Jedna od posljednjih prašuma Evrope, oko mirnog Biogradskog jezera u planinama Bjelasice.',
      en: 'One of Europe\'s last primeval forests, wrapped around the calm Biograd Lake in the Bjelasica mountains.',
      fr: 'L\'une des dernières forêts primaires d\'Europe, autour du paisible lac de Biograd dans le massif de Bjelasica.',
      tr: 'Bjelasica dağlarındaki sakin Biograd Gölü\'nü saran, Avrupa\'nın son balta girmemiş ormanlarından biri.',
      it: 'Una delle ultime foreste primarie d\'Europa, attorno al placido lago di Biograd sui monti Bjelasica.',
      ru: 'Один из последних девственных лесов Европы вокруг тихого Биоградского озера в горах Бьеласица.',
    }
  },
  {
    id: 'kolasin', name: 'Kolašin', region: 'north', cats: ['mountain', 'adventure', 'nature'], budget: 2, popular: false,
    acc: ['lodge', 'hotel', 'rural'], bus: true, lat: 42.823, lon: 19.519, wiki: 'Kolašin',
    stay: ['Bianca Resort & Spa', 'hotel'], eat: 'Savardak',
    see: {
      me: ['Ski centar Kolašin 1600', 'Manastir Morača', 'Kanjon Morače', 'Biogradsko jezero'],
      en: ['Kolašin 1600 Ski Resort', 'Morača Monastery', 'Morača Canyon', 'Biograd Lake'],
    },
    desc: {
      me: 'Planinski grad između Bjelasice i Sinjajevine, idealan za skijanje zimi i planinarenje ili biciklizam ljeti.',
      en: 'A mountain town between Bjelasica and Sinjajevina, ideal for skiing in winter and hiking or biking in summer.',
      fr: 'Ville de montagne entre Bjelasica et Sinjajevina, idéale pour le ski en hiver et la randonnée ou le VTT en été.',
      tr: 'Bjelasica ile Sinjajevina arasında bir dağ kasabası; kışın kayak, yazın yürüyüş ve bisiklet için ideal.',
      it: 'Cittadina di montagna tra Bjelasica e Sinjajevina, ideale per sciare d\'inverno e per trekking o bici d\'estate.',
      ru: 'Горный городок между Бьеласицей и Синяевиной: зимой — лыжи, летом — походы и велосипед.',
    }
  },
  {
    id: 'komovi', name: 'Komovi', region: 'north', cats: ['mountain', 'adventure', 'rural'], budget: 1, popular: false,
    acc: ['rural', 'camping', 'lodge'], bus: false, lat: 42.685, lon: 19.65, wiki: 'Komovi',
    stay: ['Eko katun Štavna', 'rural'],
    see: {
      me: ['Kom Kučki', 'Kom Vasojevički', 'Eko katun Štavna'],
      en: ['Kom Kučki Peak', 'Kom Vasojevički Peak', 'Štavna Eco Katun'],
    },
    desc: {
      me: 'Dramatični krečnjački vrhovi iznad tradicionalnih katuna, gdje možete probati domaći sir i kajmak.',
      en: 'Dramatic limestone peaks above traditional katuns – summer shepherd settlements where you can taste cheese and kajmak.',
      fr: 'Spectaculaires sommets calcaires au-dessus des katuns, villages d\'estive de bergers où goûter fromage et kajmak.',
      tr: 'Geleneksel katunların (yaz çoban yerleşimleri) üzerinde yükselen etkileyici kireçtaşı zirveler; peynir ve kaymak tadın.',
      it: 'Spettacolari vette calcaree sopra i katun, insediamenti estivi dei pastori dove assaggiare formaggio e kajmak.',
      ru: 'Эффектные известняковые вершины над традиционными катунами — летними пастушьими стойбищами с сыром и каймаком.',
    }
  },
  {
    id: 'piva', name: { me: 'Pivsko jezero', en: 'Piva Lake', fr: 'Lac de Piva', tr: 'Piva Gölü', it: 'Lago di Piva', ru: 'Пивское озеро' }, region: 'north', cats: ['nature', 'adventure'], budget: 1, popular: false,
    acc: ['lodge', 'camping', 'rural'], bus: false, lat: 43.24, lon: 18.86, wiki: 'Piva Lake',
    stay: ['Etno selo Pivska Vila', 'rural'],
    see: {
      me: ['Manastir Piva', 'Brana Mratinje', 'Plužine', 'Šćepan Polje'],
      en: ['Piva Monastery', 'Mratinje Dam', 'Plužine', 'Šćepan Polje'],
    },
    desc: {
      me: 'Smaragdno jezero nalik fjordu u kanjonu Pive, okruženo liticama, tunelima u stijeni i mirnim selima.',
      en: 'An emerald, fjord-like lake in the Piva canyon, surrounded by cliffs, tunnels carved in rock and quiet villages.',
      fr: 'Lac émeraude aux allures de fjord dans le canyon de la Piva, entre falaises, tunnels taillés dans la roche et villages paisibles.',
      tr: 'Piva kanyonunda fiyort benzeri zümrüt bir göl; sarp kayalıklar, kayaya oyulmuş tüneller ve sakin köylerle çevrili.',
      it: 'Lago smeraldo simile a un fiordo nel canyon della Piva, tra scogliere, gallerie scavate nella roccia e villaggi tranquilli.',
      ru: 'Изумрудное озеро, похожее на фьорд, в каньоне Пивы: скалы, тоннели в камне и тихие деревни.',
    }
  },
  {
    id: 'pluzine', name: 'Plužine', region: 'north', cats: ['nature', 'rural', 'adventure'], budget: 1, popular: false,
    acc: ['rural', 'lodge'], bus: true, lat: 43.153, lon: 18.84, wiki: 'Plužine',
    see: {
      me: ['Manastir Piva', 'Trsa', 'Pivska planina', 'Brana Mratinje'],
      en: ['Piva Monastery', 'Trsa Village', 'Piva Plateau', 'Mratinje Dam'],
    },
    desc: {
      me: 'Mirno mjesto iznad Pivskog jezera i polazište za kajak, vidikovce nad kanjonom i boravak u planinskim domaćinstvima.',
      en: 'A peaceful village above Piva Lake and a base for kayaking, canyon viewpoints and stays in traditional mountain households.',
      fr: 'Village paisible au-dessus du lac de Piva, point de départ pour le kayak, les belvédères et les séjours chez l\'habitant.',
      tr: 'Piva Gölü\'nün üzerinde huzurlu bir kasaba; kano, kanyon manzaraları ve geleneksel dağ evlerinde konaklama için üs.',
      it: 'Tranquillo villaggio sopra il Lago di Piva, base per kayak, panorami sul canyon e soggiorni in case tradizionali di montagna.',
      ru: 'Тихий посёлок над Пивским озером — база для каяков, смотровых площадок и проживания в горных усадьбах.',
    }
  },
];
