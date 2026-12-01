// Contenu du carnet de route — modifiez ici, la page se met à jour toute seule.
window.TRIP = {
  title: "Roadtrip Asie du Sud-Est",
  author: "@pilou",
  updated: "26 nov. 2026",
  start: "2026-12-08",
  end: "2027-06-06",
  travelers: 2,
  budgetTotal: 15700,
  budgetCap: 15000,

  countries: [
    {
      id: "sri-lanka", code: "LK", name: "Sri Lanka", flag: "🇱🇰", accent: "#D9822B",
      start: "2026-12-08", end: "2026-12-29", duration: "3 sem",
      pitch: "Côte sud, plantations de thé, safari, train vers Ella",
      hero: "lk-hero",
      budget: { days: 21, perDay: 70 },
      visa: "ETA en ligne · 30 j · gratuit",
      season: "Côte sud et montagnes en bonne saison. La côte est, sous la mousson, est pour un autre voyage.",
      steps: [
        { title: "Triangle culturel", days: "4-5 j", text: "Rocher de Sigiriya (ou Pidurangala, moins cher et avec vue sur Sigiriya), temples de Dambulla, Polonnaruwa.", note: "Il peut pleuvoir en décembre dans cette zone.", imgs: ["sigiriya", "pidurangala", "dambulla", "polonnaruwa"] },
        { title: "Kandy", days: "2 j", text: "Temple de la Dent, jardin botanique de Peradeniya.", imgs: ["kandy", "peradeniya"] },
        { title: "Nuwara Eliya, puis train jusqu'à Ella", days: "1-2 j", text: "Plantations de thé, puis le tronçon de train le plus beau du pays.", warn: "Le train ne circule pas encore entre Kandy et Nanu Oya depuis le cyclone. Le tronçon Nanu Oya → Ella a rouvert en juin 2026 : faire Kandy → Nuwara Eliya en bus ou en taxi, puis le train.", imgs: ["nuwara", "train-ella", "lk-hero"] },
        { title: "Ella", days: "3 j", text: "Little Adam's Peak, Nine Arch Bridge, Ella Rock.", imgs: ["ella-nine-arch", "little-adams", "ella-rock"] },
        { title: "Safari", days: "1-2 j", text: "Udawalawe pour les éléphants, ou Yala pour les léopards.", imgs: ["udawalawe", "yala"] },
        { title: "Côte sud", days: "6-7 j", text: "Mirissa (baleines à partir de décembre), Weligama (cours de surf), Tangalle, fort de Galle.", tag: "Noël ici", imgs: ["mirissa", "mirissa-whale", "weligama", "tangalle", "galle"] }
      ]
    },
    {
      id: "thailande", code: "TH", name: "Thaïlande", flag: "🇹🇭", accent: "#1C8C8C",
      start: "2026-12-29", end: "2027-01-28", duration: "4 sem",
      pitch: "Îles côté Andaman, Bangkok, Chiang Mai, Pai",
      hero: "th-hero",
      budget: { days: 30, perDay: 65 },
      visa: "Exemption · 30 j · TDAC en ligne",
      season: "Meilleure période côté Andaman, nord frais et sec. Passer au nord avant février évite la saison des brûlis.",
      steps: [
        { move: true, title: "Vol Colombo → Bangkok, puis low-cost vers Krabi", icon: "plane" },
        { title: "Îles Andaman", days: "10-12 j", text: "Railay, Koh Lanta, Koh Phi Phi ou Koh Lipe.", tag: "Nouvel An sur une île", imgs: ["railay", "koh-lanta", "phi-phi", "koh-lipe"] },
        { title: "Bangkok", days: "3 j", text: "Grand Palais, Wat Pho, marchés, Chinatown.", imgs: ["grand-palace", "wat-pho", "chinatown-bkk"] },
        { title: "Chiang Mai", days: "4-5 j", text: "Vieille ville, Doi Suthep, cours de cuisine, sanctuaire d'éléphants éthique (sans balade à dos d'éléphant).", imgs: ["chiang-mai", "doi-suthep", "elephant-sanctuary"] },
        { title: "Pai", days: "3-4 j", text: "À scooter. Si vous aimez la route, la boucle de Mae Hong Son est un bon échauffement avant Ha Giang.", icon: "bike", imgs: ["pai", "mae-hong-son"] },
        { title: "Chiang Rai", days: "2 j", text: "Temple blanc, Temple bleu, puis la frontière à Chiang Khong.", imgs: ["white-temple", "blue-temple"] }
      ]
    },
    {
      id: "laos", code: "LA", name: "Laos", flag: "🇱🇦", accent: "#4D7C3A",
      start: "2027-01-28", end: "2027-02-21", duration: "3,5 sem",
      pitch: "Slow boat sur le Mékong, Luang Prabang, boucle de Thakhek à moto",
      hero: "la-hero",
      budget: { days: 24, perDay: 50 },
      visa: "Visa à l'arrivée ou e-visa · 30 j · ~40 $",
      season: "Sec et doux, avant les fumées. Le Têt (début février 2027) tombe pendant le Laos : pas de transports pris d'assaut au Vietnam.",
      steps: [
        { title: "Slow boat Huay Xai → Luang Prabang", days: "2 j", text: "Deux jours de bateau sur le Mékong, nuit à Pakbeng.", icon: "ship", imgs: ["slow-boat"] },
        { title: "Luang Prabang", days: "4 j", text: "Procession des moines à l'aube, chutes de Kuang Si, mont Phousi.", imgs: ["luang-prabang", "alms", "kuang-si", "phousi"] },
        { title: "Nong Khiaw et Muang Ngoi", days: "3 j", text: "Villages, randonnées, kayak.", imgs: ["nong-khiaw", "muang-ngoi"] },
        { title: "Vang Vieng", days: "3 j", text: "Kayak, grottes, lagons, montgolfière.", note: "Le train rapide relie Luang Prabang, Vang Vieng et Vientiane.", imgs: ["vang-vieng"] },
        { title: "Boucle de Thakhek à moto", days: "4 j", text: "Falaises karstiques et grotte de Kong Lor.", tag: "2ᵉ roadtrip moto", icon: "bike", imgs: ["thakhek", "kong-lor"] },
        { title: "4 000 îles", days: "3 j", text: "Don Det et Don Khone à vélo, chutes de Khone Phapheng.", imgs: ["don-det", "khone"] }
      ]
    },
    {
      id: "cambodge", code: "KH", name: "Cambodge", flag: "🇰🇭", accent: "#A8642B",
      start: "2027-02-21", end: "2027-03-09", duration: "2,5 sem",
      pitch: "Temples d'Angkor, îles, Kampot",
      hero: "kh-hero",
      budget: { days: 16, perDay: 50 },
      visa: "e-visa ou à l'arrivée · 30 j · 30-35 $",
      season: "Sec mais déjà chaud. Mieux vaut en partir avant avril, le mois le plus chaud.",
      steps: [
        { move: true, title: "Bus des 4 000 îles → Siem Reap", icon: "bus" },
        { title: "Siem Reap", days: "4 j", text: "Temples d'Angkor avec le pass 3 jours, lac Tonlé Sap.", imgs: ["angkor-wat", "bayon", "ta-prohm", "tonle-sap"] },
        { title: "Phnom Penh", days: "2 j", text: "Prison S-21 et Killing Fields : deux visites dures, mais essentielles.", imgs: ["phnom-penh", "s21"] },
        { title: "Koh Rong Samloem", days: "3 j", text: "Plages, et plancton bioluminescent la nuit.", imgs: ["koh-rong"] },
        { title: "Kampot et Kep", days: "3 j", text: "Plantations de poivre, crabe au poivre vert, mont Bokor à scooter.", imgs: ["kampot", "kep", "bokor"] },
        { move: true, title: "Passage au Vietnam par Ha Tien, direct vers le delta du Mékong", icon: "map-pin" }
      ]
    },
    {
      id: "vietnam", code: "VN", name: "Vietnam", flag: "🇻🇳", accent: "#C8372D",
      start: "2027-03-09", end: "2027-04-22", duration: "6 sem",
      pitch: "Du sud au nord, jusqu'à la Ha Giang Loop",
      hero: "vn-hero",
      budget: { days: 44, perDay: 55 },
      visa: "Exemption 45 j · e-visa 90 j conseillé (~25 $)",
      season: "Le centre (Hoi An) sort de la saison des pluies, le nord se réchauffe. Avril est une bonne période pour Ha Giang (3 à 12 °C sur les cols en janvier).",
      steps: [
        { title: "Delta du Mékong", days: "2 j", text: "Can Tho et ses marchés flottants.", imgs: ["can-tho"] },
        { title: "Hô Chi Minh-Ville", days: "3 j", text: "Tunnels de Cu Chi, street food.", imgs: ["saigon", "cu-chi"] },
        { title: "Da Lat", days: "3 j", text: "Canyoning, cascades, fraîcheur.", imgs: ["da-lat"] },
        { title: "Hoi An et Da Nang", days: "4-5 j", text: "Vieille ville, tailleurs, plage d'An Bang.", imgs: ["hoi-an", "an-bang"] },
        { title: "Col de Hai Van → Hué", days: "2-3 j", text: "La route côtière la plus célèbre du pays, à moto, puis la cité impériale.", icon: "bike", imgs: ["hai-van", "hue"] },
        { title: "Phong Nha", days: "3 j", text: "Les plus belles grottes du pays.", imgs: ["phong-nha"] },
        { title: "Ninh Binh", days: "3 j", text: "Tam Coc et Trang An en barque, vélo dans les rizières.", imgs: ["ninh-binh", "trang-an"] },
        { title: "Hanoï", days: "3 j", text: "Vieux quartier, train street, café à l'œuf.", imgs: ["hanoi", "train-street"] },
        { title: "Ha Giang Loop", days: "4 j + 2 nuits de bus", text: "Environ 350 km de cols, le col de Ma Pi Leng et les villages hmong.", tag: "Le gros morceau", icon: "bike", imgs: ["ha-giang", "vn-hero"], hagiang: true },
        { title: "Baie de Lan Ha depuis Cat Ba", days: "2-3 j", text: "Les mêmes karsts que la baie d'Ha Long, avec moins de monde.", imgs: ["lan-ha"] },
        { title: "En option : Sapa ou Ban Gioc", days: "option", optional: true, text: "Sapa, ou les chutes de Ban Gioc vers Cao Bang.", imgs: ["sapa", "ban-gioc"] }
      ]
    },
    {
      id: "indonesie", code: "ID", name: "Indonésie", flag: "🇮🇩", accent: "#2E5E8C",
      start: "2027-04-22", end: "2027-06-06", duration: "6,5 sem",
      pitch: "Bali, Gili et Lombok, Komodo, volcans de Java",
      hero: "id-hero",
      budget: { days: 45, perDay: 65 },
      visa: "e-VOA · 30 j + 30 j · ~25 € ×2",
      season: "Début de la saison sèche, idéale pour Komodo et les volcans.",
      steps: [
        { move: true, title: "Vol Hanoï → Bali", icon: "plane" },
        { title: "Bali", days: "10-12 j", text: "Ubud (rizières, temples), Sidemen, Amed pour le snorkeling, Uluwatu pour les plages et le temple au coucher du soleil.", warn: "Prolonger le visa avant le 30ᵉ jour, à Bali.", imgs: ["ubud", "sidemen", "amed", "uluwatu"] },
        { title: "Nusa Penida et Lembongan", days: "3 j", text: "Falaise de Kelingking, snorkeling avec les raies manta.", imgs: ["nusa-penida", "manta"] },
        { title: "Îles Gili et Lombok", days: "6-7 j", text: "Tortues à Gili Air et Meno. En option, le trek du Rinjani (2-3 j).", note: "Ouverture du Rinjani à vérifier en avril.", imgs: ["gili", "gili-turtle", "rinjani"] },
        { title: "Flores et Komodo", days: "4-5 j", text: "Bateau depuis Labuan Bajo pour voir les dragons, l'île de Padar et les raies manta.", note: "Variante : traversée Lombok → Labuan Bajo en bateau (4 jours, 3 nuits).", icon: "ship", imgs: ["komodo", "padar", "labuan-bajo"] },
        { title: "Java", days: "6-7 j", text: "Feu bleu de l'Ijen de nuit, Bromo au lever du soleil, Yogyakarta avec Borobudur et Prambanan.", note: "Vol retour depuis Yogyakarta, Jakarta ou Bali.", imgs: ["ijen", "bromo", "borobudur", "prambanan"] }
      ]
    }
  ],

  changes: "La Thaïlande passe de 6 à 4 semaines (l'exemption de visa est tombée à 30 jours), et le Laos, le Cambodge et le Vietnam prennent la place des Philippines.",

  route: [
    { from: "Colombo", to: "Bangkok", how: "plane" },
    { from: "Chiang Khong", to: "Huay Xai", how: "footprints" },
    { from: "Mékong", to: "Siem Reap", how: "bus" },
    { from: "Kep", to: "Ha Tien", how: "bus" },
    { from: "Hanoï", to: "Bali", how: "plane" }
  ],

  seasons: [
    { id: "sri-lanka", month: "Déc.", icon: "sun", text: "Côte sud et montagnes dans leur bonne saison. La côte est, sous la mousson, est pour un autre voyage." },
    { id: "thailande", month: "Janv.", icon: "waves", text: "Meilleure période côté Andaman (Krabi, Koh Lanta), nord frais et sec. Partir du nord avant février évite les fumées de mars-avril." },
    { id: "laos", month: "Févr.", icon: "leaf", text: "Sec et doux, avant les fumées." },
    { id: "cambodge", month: "Fin févr.", icon: "thermometer-sun", text: "Sec mais déjà chaud. En partir avant avril, le mois le plus chaud." },
    { id: "vietnam", month: "Mars-avr.", icon: "mountain-snow", text: "Hoi An sort des pluies, le nord se réchauffe. Avril, bonne période pour Ha Giang." },
    { id: "indonesie", month: "Mai-juin", icon: "flame", text: "Début de la saison sèche : idéal pour Komodo et les volcans." }
  ],

  extras: [
    { label: "Grosses activités", hint: "Ha Giang en easy rider, pass Angkor, bateau Komodo, Rinjani ou plongée", amount: 1200, icon: "sparkles" },
    { label: "Vols internes", hint: "Colombo → Bangkok, Hanoï → Bali, 1 à 2 vols en Indonésie", amount: 1000, icon: "plane" },
    { label: "Visas", hint: "Laos, Cambodge, Indonésie + prolongation, e-visa Vietnam", amount: 300, icon: "stamp" },
    { label: "Assurance 6 mois", hint: "2 personnes", amount: 1200, icon: "shield-check" },
    { label: "Vol retour vers Paris", hint: "2 personnes", amount: 1200, icon: "plane-landing" }
  ],

  visas: [
    { id: "sri-lanka", name: "Sri Lanka", flag: "🇱🇰", form: "ETA en ligne", length: "30 j", price: "Gratuit", todo: "Demander l'ETA sur eta.gov.lk avant le vol" },
    { id: "thailande", name: "Thaïlande", flag: "🇹🇭", form: "Exemption de visa + carte d'arrivée TDAC", length: "30 j, prolongeable de 30 j sur demande", price: "Gratuit", todo: "Remplir la TDAC en ligne avant d'arriver", alert: "Plus que 30 jours d'exemption" },
    { id: "laos", name: "Laos", flag: "🇱🇦", form: "Visa à l'arrivée ou e-visa + carte d'arrivée LDIF", length: "30 j", price: "~40 $", todo: "Prévoir des billets de dollars neufs" },
    { id: "cambodge", name: "Cambodge", flag: "🇰🇭", form: "e-visa ou visa à l'arrivée + e-Arrival", length: "30 j", price: "30 à 35 $", todo: "Remplir l'e-Arrival dans les 7 jours avant l'entrée" },
    { id: "vietnam", name: "Vietnam", flag: "🇻🇳", form: "Exemption de visa", length: "45 j, jours d'entrée et de sortie compris", price: "Gratuit (e-visa 90 j : ~25 $)", todo: "Prendre l'e-visa 90 jours pour être tranquilles", alert: "44 j prévus pour 45 j autorisés" },
    { id: "indonesie", name: "Indonésie", flag: "🇮🇩", form: "e-VOA ou visa à l'arrivée", length: "30 j + 30 j de prolongation", price: "~500 000 IDR (~25 €), à repayer pour la prolongation", todo: "Prolonger avant le 30ᵉ jour, à Bali" },
    { id: "philippines", name: "Philippines", flag: "🇵🇭", form: "Exemption de visa", length: "30 j", price: "Gratuit", todo: "Preuve de sortie du territoire exigée" }
  ],

  hagiang: {
    rider: { label: "Easy rider", price: "150-200 $", per: "par personne", points: ["Un pilote local conduit, vous êtes passagers", "Même route, mêmes homestays", "Aucun permis nécessaire"] },
    self: { label: "Conduire soi-même", price: "67-105 $", per: "par personne · 3 j", points: ["Permis moto + permis international (convention de 1968)", "Sans eux : assurance nulle, amendes de 150 à 190 €", "Permis de zone frontalière géré par l'agence"] }
  },

  philippines: {
    cost: "~2 000 € à deux pour 3 semaines, vols compris",
    window: "Entre le Vietnam et l'Indonésie (fin avril-mi-mai) : la saison des typhons commence en juin.",
    rule: "Décision à l'arrivée au Vietnam (~9 mars) : si vous avez dépensé moins de ~6 000 € (hors assurance et vol retour), les Philippines deviennent jouables.",
    how: ["Prolonger le voyage jusqu'à mi-juin si l'argent suit", "Ou réduire l'Indonésie à 4 semaines et gratter une semaine ailleurs"],
    regions: [
      { name: "Palawan", places: "El Nido, Coron", imgs: ["el-nido", "coron"] },
      { name: "Visayas", places: "Bohol, Siquijor, Siargao", imgs: ["bohol", "siargao"] }
    ]
  }
};
