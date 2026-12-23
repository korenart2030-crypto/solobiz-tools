/* Français — Quatre Piliers (BaZi) & horoscope de naissance occidental (2026-12-22) */
(function (g) {
  g.FORTUNE_I18N = g.FORTUNE_I18N || {};
  g.FORTUNE_I18N.fr = {
    loc: 'fr', htmlLang: 'fr', dateLocale: 'fr-FR',
    dateFormat: '{d} {month} {y}', dateFormatShort: '{d} {month}',
    meta: {
      title: 'Horoscope de naissance (BaZi) & horoscope du jour gratuits — Aujourd’hui · 2026 · 2027 · Étude de vie',
      desc: 'Entrez votre date et heure de naissance pour obtenir un vrai thème des Quatre Piliers (BaZi) combiné à votre signe du zodiaque : équilibre des cinq éléments, élément utile, cycles de chance de 10 ans et 8 domaines de vie — argent, affaires, carrière, études, mariage, amour, santé et rencontres bénéfiques — pour aujourd’hui, 2026, 2027 et toute votre vie. Gratuit, sans inscription.'
    },
    brand: { name: 'Boussole Astrale', sub: 'Astrologie · Horoscope · BaZi', heroTitle: 'Horoscope du jour & thème de naissance est-ouest', heroSub: 'Votre vrai thème des Quatre Piliers (BaZi) est calculé à partir des 24 termes solaires exacts du calendrier d’Asie orientale, puis associé à votre signe solaire occidental — équilibre des éléments, élément utile, cycles décennaux et huit domaines de vie, expliqués en mots clairs.' },
    heroChips: ['100 % gratuit · sans inscription', 'Trois Piliers (三柱) & Quatre Piliers (四柱)', '8 domaines de vie · 4 périodes', 'E-mail enregistré uniquement avec votre accord'],
    nav: { chart: 'Votre thème', today: 'Aujourd’hui', thisYear: '2026', nextYear: '2027', life: 'Toute la vie', related: 'Livres pour nourrir votre chance', zodiac: 'Graphiques', partner: 'Consultation' },
    langLabel: 'Langue', themeToggle: 'Basculer clair / sombre', topbar: { store: '📚 Librairie', play: '🎮 Jeux' },
    ui: {
      formTitle: 'Votre thème de naissance et votre fortune',
      formSub: 'Choisissez simplement l’année, le mois et le jour : la lecture gratuite s’affiche aussitôt. L’heure de naissance et le genre sont facultatifs.',
      labelBirth: 'Date de naissance',
      birthHint: 'Choisissez année, mois et jour (calendrier solaire) — il n’en faut pas plus. Pour le calendrier lunaire, ouvrez « Pour un thème plus précis » ci-dessous.',
      optSummary: 'Pour un thème plus précis — calendrier lunaire · fuseau horaire du lieu de naissance · centres d’intérêt (facultatif)',
      sijinSelect: 'Choisir une heure (laissez tel quel si vous n’êtes pas sûr)',
      tocLabel: 'Sommaire — touchez pour y aller',
      labelCalendar: 'Calendrier solaire / lunaire',
      optSolar: 'Solaire', optLunar: 'Lunaire',
      labelLeap: 'C’est un mois intercalaire',
      labelYear: 'Année de naissance', labelMonth: 'Mois', labelDay: 'Jour',
      labelTimeMode: 'Heure de naissance (facultatif)',
      optTimeUnknown: 'Heure inconnue (trois Piliers · 三柱)',
      optTimeKnown: 'Saisir l’heure (quatre Piliers · 四柱)',
      labelTime: 'Heure de naissance',
      timeHint: 'Pas sûr à la minute près ? Choisissez ci-dessous la tranche de deux heures la plus proche. 23:00–01:00 est l’heure Zi.',
      quickSijin: 'Choix rapide par double heure',
      labelTz: 'Fuseau horaire du lieu de naissance',
      tzKst: 'Corée / Japon (UTC+9)',
      labelGender: 'Genre (facultatif · détermine le sens des cycles de chance)',
      optMale: 'Homme', optFemale: 'Femme',
      labelInterest: 'Centres d’intérêt prioritaires (les choisis remontent en tête)',
      interestHint: 'Jusqu’à trois. Les huit domaines de vie restent lus en entier.',
      labelEmail: 'E-mail (facultatif)',
      emailPh: 'ex. nom@exemple.fr',
      labelConsent: 'J’accepte que ma date, mon heure de naissance et mon e-mail soient conservés pour m’envoyer des horoscopes personnalisés quotidiens/annuels et des lettres d’information par tranche d’âge (facultatif)',
      consentNote: 'Vous pouvez lire chaque horoscope gratuitement sans accepter. Sans cocher cette case, rien de ce que vous saisissez n’est conservé sur un serveur — tout est calculé sur cet écran.',
      btnSubmit: 'Voir ma lecture gratuite',
      btnReset: 'Saisir à nouveau',
      errDate: 'Veuillez saisir une date de naissance valide entre 1919 et 2026.',
      errLunarDay: 'Ce jour n’existe pas dans ce mois lunaire. Veuillez vérifier la date.',
      errEmail: 'Vous avez accepté — veuillez aussi indiquer votre adresse e-mail.',
      errEmailBad: 'Veuillez vérifier le format de votre adresse e-mail.',
      errTime: 'Veuillez saisir votre heure de naissance (heure : minute).',
      errYear: 'Veuillez choisir une année entre 1919 et 2026.',
      toastNeedInput: 'Veuillez d’abord saisir votre date de naissance.',
      calculating: 'Construction de votre thème à partir du calendrier solaire…',
      privacyLink: 'Lire notre notice de confidentialité',
      hasResult: 'Votre lecture est prête — faites défiler vers le bas.'
    },
    labels: {
      gan: ['Jia', 'Yi', 'Bing', 'Ding', 'Wu', 'Ji', 'Geng', 'Xin', 'Ren', 'Gui'],
      zhi: ['Zi', 'Chou', 'Yin', 'Mao', 'Chen', 'Si', 'Wu', 'Wei', 'Shen', 'You', 'Xu', 'Hai'],
      animal: ['Rat', 'Bœuf', 'Tigre', 'Lapin', 'Dragon', 'Serpent', 'Cheval', 'Chèvre', 'Singe', 'Coq', 'Chien', 'Cochon'],
      ganElem: ['Bois Yang', 'Bois Yin', 'Feu Yang', 'Feu Yin', 'Terre Yang', 'Terre Yin', 'Métal Yang', 'Métal Yin', 'Eau Yang', 'Eau Yin'],
      zhiAnimal: ['Rat', 'Bœuf', 'Tigre', 'Lapin', 'Dragon', 'Serpent', 'Cheval', 'Chèvre', 'Singe', 'Coq', 'Chien', 'Cochon'],
      pillar: { year: 'Pilier de l’année', month: 'Pilier du mois', day: 'Pilier du jour', hour: 'Pilier de l’heure' },
      pillarShort: { year: 'A', month: 'M', day: 'J', hour: 'H' },
      pillarMeaning: { year: 'Ancêtres · jeunesse', month: 'Parents · début', day: 'Soi · partenaire', hour: 'Enfants · fin de vie' },
      daymaster: 'Maître du Jour',
      dayWord: ' jour', yearGzWord: '', dayPillarWord: 'pilier du jour',
      avoidDaySuffix: ' jour',
      sijinSuffix: ' h',
      fourLabel: 'Quatre Piliers · 8 caractères', threeLabel: 'Trois Piliers · 6 caractères',
      leapFormat: '{y} mois intercalaire {m}',
      compassDirs: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'],
      emptyHour: 'Heure de naissance inconnue',
      emptyHourSub: 'Ajoutez l’heure pour plus de précision',
      timeUnknownLabel: 'Heure de naissance inconnue',
      solarStr: 'Solaire', lunarStr: 'Lunaire', leapTag: '(mois intercalaire)',
      hourText: '{sijin} h ({range})',
      sijinNames: ['Heure Zi (23:00–00:59)', 'Heure Chou (01:00–02:59)', 'Heure Yin (03:00–04:59)', 'Heure Mao (05:00–06:59)', 'Heure Chen (07:00–08:59)', 'Heure Si (09:00–10:59)', 'Heure Wu (11:00–12:59)', 'Heure Wei (13:00–14:59)', 'Heure Shen (15:00–16:59)', 'Heure You (17:00–18:59)', 'Heure Xu (19:00–20:59)', 'Heure Hai (21:00–22:59)'],
      sijinShort: ['Zi', 'Chou', 'Yin', 'Mao', 'Chen', 'Si', 'Wu', 'Wei', 'Shen', 'You', 'Xu', 'Hai'],
      hourRanges: ['23–01', '01–03', '03–05', '05–07', '07–09', '09–11', '11–13', '13–15', '15–17', '17–19', '19–21', '21–23'],
      monthShort: 'mois',
      tzOffsets: [-8, -7, -6, -5, 0, 1, 8, 9, 10],
      tzNames: ['Côte ouest des États-Unis (UTC−8)', 'Montagnes Rocheuses (UTC−7)', 'Centre des États-Unis (UTC−6)', 'Côte est des États-Unis (UTC−5)', 'Royaume-Uni · Portugal (UTC+0)', 'Europe centrale (UTC+1)', 'Chine · Taïwan · Hong Kong (UTC+8)', 'Corée · Japon (UTC+9)', 'Est de l’Australie (UTC+10)']
    },
    monthNamesLong: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
    monthNamesShort: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
    threeBadge: 'Lecture Trois Piliers (三柱)', fourBadge: 'Lecture complète Quatre Piliers (四柱)',
    threeNote: 'L’heure de naissance est inconnue : cette lecture s’appuie donc sur les six caractères des piliers de l’année, du mois et du jour. Ajoutez votre heure de naissance pour affiner la lecture de la seconde partie de vie, la ligne des enfants, les heures de chance quotidiennes et l’équilibre des éléments.',
    fourNote: 'Lecture complète à partir des huit caractères — votre pilier de l’heure entre dans l’équilibre des éléments, l’élément utile, les cycles de chance et le chapitre de la fin de vie.',
    termDayNote: 'Vous êtes né un jour de terme solaire. Selon l’heure exacte, le pilier du mois peut changer — veuillez vérifier votre heure de naissance.',
    sections: {
      chartTitle: 'Votre thème des Quatre Piliers (BaZi)', chartSub: '{pillars} · chaque caractère coloré selon son élément',
      elemTitle: 'Équilibre des cinq éléments', elemSub: 'L’élément qui vous manque le plus (votre élément utile) est marqué en or',
      strengthTitle: 'Fort / faible', strengthSub: 'Votre énergie déborde-t-elle, ou a-t-elle besoin de soutien ?',
      yongTitle: 'Utile · favorable · à éviter', yongSub: 'L’élément qui élève votre thème, celui qui le soutient et celui dont il faut se méfier',
      summaryTitle: 'Votre thème en un coup d’œil',
      scoreboardTitle: 'Tableau de bord des 8 domaines de vie',
      focusTag: 'Intérêt principal',
      overallLabel: 'global',
      todayTitle: 'Horoscope du jour', todaySub: '{date} · pilier du jour {gz}',
      monthsTitle: '{year} — mois par mois', monthsSub: '12 barres mensuelles — les meilleurs mois et les plus délicats sont mis en évidence',
      bestMonths: 'Mois favorables', careMonths: 'Mois de prudence',
      luckyHoursTitle: 'Heures de chance aujourd’hui', luckyHoursSub: 'Les meilleures des douze heures doubles du jour pour votre thème',
      avoidTitle: '14 prochains jours — dates à surveiller', avoidSub: 'Jours qui entrent en conflit avec votre branche du jour et jours où l’énergie est basse',
      compassTitle: 'Direction favorable', clockTitle: 'Heures de chance',
      lifeTitle: 'Toute la vie — nature profonde & cycles de 10 ans', lifeSub: 'Enfance · âge mûr · années plus tardives sur une seule courbe de chance',
      daewoonTitle: 'Courbe des cycles de chance de 10 ans', daewoonSub: 'Plus le point est haut, plus cette décennie vous porte',
      chapterTitle: 'Enfance · âge mûr · années plus tardives', chapterSub: 'Trois chapitres de vie regroupés à partir des scores de vos cycles',
      childTitle: 'Palais des enfants et de la fin de vie',
      zodiacTitle: 'Bonus : signe du zodiaque occidental', zodiacSub: 'Votre signe solaire selon la date, avec une perspective pour 2027',
      wheelTitle: 'Roue de naissance est-ouest', wheelSub: 'Les 12 signes du zodiaque et vos Quatre Piliers en un seul cercle',
      relatedTitle: 'Livres & jeux gratuits pour nourrir votre chance', relatedSub: 'Guides pratiques et aire de jeux gratuite liés à votre lecture',
      methodTitle: 'Comment ce thème est calculé', methodBody: 'Vos piliers sont construits à partir des temps astronomiquement calculés des 24 termes solaires (heure normale d’Asie orientale) et des données du calendrier lunaire de l’Institut d’astronomie de Corée. Le pilier de l’année tourne au début du printemps (Lichun) et le pilier du jour change à 23:00 (heure Zi nocturne). Les ratios d’éléments additionnent les troncs cachés de chaque branche pour six caractères (trois piliers) ou huit (quatre piliers). L’élément utile est choisi d’après l’équilibre fort/faible et la saison. Les cycles de chance démarrent selon la règle 3 jours = 1 an.',
      disclaimer: 'Les lectures horoscopiques sont des repères d’interprétation traditionnelle pour la réflexion et le plaisir. Prenez les grandes décisions avec les faits du monde réel en main.',
      backTop: 'Retour en haut', adLabel: 'Publicité',
      relatedFree: 'Ressources gratuites', relatedStore: 'Voir la librairie', relatedPlay: 'Aire de jeux gratuite',
      lockedTitle: 'Ajoutez votre heure de naissance pour débloquer plus',
      lockedDesc: 'Le pilier de l’heure gouverne votre fin de vie et le palais des enfants. Saisissez votre heure de naissance pour un chapitre tardif précis, la lecture des enfants et la chance heure par heure.',
      btnLock: 'Ajouter mon heure de naissance',
      runAgain: 'Essayer une autre date de naissance',
      consentOkTitle: 'Votre lettre d’information horoscope personnalisée est enregistrée',
      consentOkBody: 'Merci pour votre accord. Nous vous enverrons par e-mail vos lectures personnelles quotidiennes et annuelles ainsi que des lettres d’information par tranche d’âge. Vous pouvez arrêter à tout moment.',
      consentPreviewTitle: 'Mode aperçu — le serveur de stockage n’est pas encore connecté',
      consentPreviewBody: 'Votre lecture s’affiche uniquement sur cet appareil. Dès que le service en direct sera connecté, les lettres partiront vers l’adresse e-mail acceptée.',
      consentFailTitle: 'Nous n’avons pas pu envoyer votre demande',
      consentFailBody: 'Veuillez réessayer dans un instant. Votre lecture reste juste ici.',
      consentUnchecked: 'Consentement non coché — calculé sur cet écran uniquement, rien n’est conservé.',
      privacyNote: 'Vos informations ne sont conservées qu’avec votre consentement ; sans consentement, rien n’est conservé.',
      telDesktopNotice: 'Veuillez utiliser un appareil mobile pour les appels téléphoniques. Sur ordinateur, vous pouvez utiliser la lecture web à la place.',
      toastClose: 'OK',
      none: 'aucun'
    },
    elements: {
      wood: { name: 'Bois (木)', short: 'Bois', colorName: 'Vert', hex: '#2E8B57', dir: 'Est', dirKey: 'E', nums: '3 · 8', season: 'Printemps', organ: 'Foie · vésicule biliaire · yeux', industry: 'Éducation, édition, design, mode', trait: 'Croissance et commencements, élan doux' },
      fire: { name: 'Feu (火)', short: 'Feu', colorName: 'Rouge', hex: '#C8452C', dir: 'Sud', dirKey: 'S', nums: '2 · 7', season: 'Été', organ: 'Cœur · vaisseaux · intestin grêle', industry: 'Médias, alimentation, énergie, électronique', trait: 'Passion et expression, réputation rayonnante' },
      earth: { name: 'Terre (土)', short: 'Terre', colorName: 'Jaune', hex: '#B98A2F', dir: 'Centre', dirKey: 'C', nums: '5 · 0', season: 'Changements de saison', organ: 'Digestion · estomac · rate', industry: 'Immobilier, construction, agriculture, courtage', trait: 'Médiation et stabilité, fondation de confiance' },
      metal: { name: 'Métal (金)', short: 'Métal', colorName: 'Blanc / Argent', hex: '#7C8A96', dir: 'Ouest', dirKey: 'O', nums: '4 · 9', season: 'Automne', organ: 'Poumons · côlon · peau', industry: 'Finance, mécanique, droit, sécurité', trait: 'Décision et ordre, principes fermes' },
      water: { name: 'Eau (水)', short: 'Eau', colorName: 'Noir / Marine', hex: '#1F4E79', dir: 'Nord', dirKey: 'N', nums: '1 · 6', season: 'Hiver', organ: 'Reins · vessie · os · oreilles', industry: 'Commerce, logistique, voyages, transport maritime, télécoms', trait: 'Sagesse et souplesse, flux profond' }
    },
    elementShort: ['Bois', 'Feu', 'Terre', 'Métal', 'Eau'],
    tenGods: {
      bijian: { name: 'Compagnon (比肩)', short: 'Compagnon', line: 'Confiance en soi et conviction — vous épaule, mais apporte aussi la concurrence' },
      jiecai: { name: 'Détournement de la richesse (劫財)', short: 'Richesse détournée', line: 'Élan et audace — courageux, mais l’argent s’échappe facilement' },
      shishen: { name: 'Dieu nourricier (食神)', short: 'Dieu nourricier', line: 'Bénédictions et talent — métier régulier, plaisirs sains' },
      shangguan: { name: 'Officier blessant (傷官)', short: 'Officier blessant', line: 'Esprit et expression — créativité originale qui brille par les mots et le savoir-faire' },
      piancai: { name: 'Richesse indirecte (偏財)', short: 'Richesse indirecte', line: 'Gros argent et occasions — richesse liquide, à grande échelle, et instinct des affaires' },
      zhengcai: { name: 'Richesse directe (正財)', short: 'Richesse directe', line: 'Épargne régulière — revenu honnête et stable, bonne tenue du foyer' },
      pianguan: { name: 'Sept destructions (偏官)', short: 'Sept destructions', line: 'Décision en pleine crise — forte responsabilité et esprit de compétition' },
      zhengguan: { name: 'Officier direct (正官)', short: 'Officier direct', line: 'Honneur et ordre — fonction, diplôme, responsabilité et juste cause' },
      pianyin: { name: 'Ressource indirecte (偏印)', short: 'Ressource indirecte', line: 'Sagesse inhabituelle et intuition — dons particuliers, pensée profonde' },
      zhengyin: { name: 'Ressource directe (正印)', short: 'Ressource directe', line: 'Protection et apprentissage — aide des mentors, diplômes, honneur et stabilité' }
    },
    groups: { bigyeop: 'Compagnons (比劫)', siksang: 'Production (食傷)', jaeseong: 'Richesse (財星)', gwanseong: 'Officier (官星)', inseong: 'Ressource (印星)' },
    stages: {
      jangseng: { name: 'Naissance', line: 'Nouvelle pousse — commencements, croissance, aide des bienfaiteurs' },
      mokyok: { name: 'Bain', line: 'Lavé et nouveau-né — changement, sensualité, phase un peu agitée' },
      gwandae: { name: 'Coiffe', line: 'La coiffe de l’adulte — responsabilité, croissance, un nom qui monte' },
      geonrok: { name: 'Prospérité', line: 'Traitement gagné — indépendance, stabilité, résultats réguliers' },
      jewang: { name: 'Apogée', line: 'Le sommet de l’énergie — leadership, mais gare à l’entêtement' },
      soe: { name: 'Déclin', line: 'L’après-midi décline — finition de l’expérience, pas la vitesse' },
      byeong: { name: 'Maladie', line: 'Énergie fragile — soins et repos, prenez soin du corps' },
      sa: { name: 'Mort', line: 'L’énergie s’arrête — faire le tri, lâcher prise, préparer un nouveau tour' },
      myo: { name: 'Tombe', line: 'Rassembler — épargne, secrets, entretenir le trésor intérieur' },
      jeol: { name: 'Coupure', line: 'Une rupture — fins et tournants ; lâcher prise ouvre la porte suivante' },
      tae: { name: 'Conception', line: 'Encore dans le berceau — possibilité et préparation, l’attente' },
      yang: { name: 'Élevage', line: 'Sur le point de venir au monde — espoir et vie nouvelle demain' }
    },
    strength: {
      taegang: { name: 'Très fort', line: 'Énergie débordante — elle a besoin d’une sortie' },
      singang: { name: 'Fort', line: 'Un thème qui avance sur sa propre force' },
      junghwa: { name: 'Équilibré', line: 'Un thème des cinq éléments rare et bien équilibré' },
      sinnyak: { name: 'Doux', line: 'Énergie plus douce — besoin de soutien et de nourriture' },
      taeyak: { name: 'Très doux', line: 'Énergie faible — repos et aide indispensables' }
    },
    yongRules: {
      strong_gwan: 'Avec une énergie forte, une touche de l’élément Officier (devoir, discipline) garde cette puissance dans le meilleur ordre.',
      strong_sik: 'Avec une énergie forte, la faire couler vers l’extérieur par la Production (talent, expression, activité) ouvre grand votre chance.',
      strong_jae: 'Avec une énergie forte, l’élément Richesse (résultats concrets, argent) ramène la récolte à la maison.',
      weak_in: 'Avec une énergie douce, appuyez-vous sur la Ressource (apprentissage, protection, mentors) pour remplir le corps et l’esprit.',
      weak_bi: 'Avec une énergie douce, l’énergie Compagnon (pairs, volonté, confiance en soi) ajoute le soutien nécessaire.',
      balance_low: 'Vos éléments sont égaux ; ajouter le plus petit complète l’équilibre.',
      johoo: 'La saison de votre naissance est déséquilibrée : l’élément qui rétablit l’équilibre saisonnier est votre remède.'
    },
    yong: { title: 'Élément utile', hisin: 'Élément favorable', gisin: 'À éviter', hsuchin: 'Fardeau', johoo: 'Équilibre saisonnier', yongHint: 'Élève votre thème', hisinHint: 'Soutient l’élément utile', gisinHint: 'L’élément dont il faut se méfier', johooHint: 'Équilibre la saison de naissance' },
    dayMasters: [
      { title: 'Bois Jia (甲木) · Le grand arbre', trait: 'Comme un arbre qui s’élève vers le ciel, vous avez des convictions fermes et un leadership naturel. Généreux, étroitement lié aux mentors et aux aînés — et quand la souplesse manque, cela ressemble à de l’entêtement.', keyword: 'Conviction · Leader · Générosité' },
      { title: 'Bois Yi (乙木) · Herbe & liane', trait: 'Une énergie douce et souple qui s’enroule autour de ce qu’elle rencontre. Persévérance remarquable, sens pratique et douceur avec les gens : vous vous adaptez partout.', keyword: 'Persévérance · Adaptabilité · Grâce' },
      { title: 'Feu Bing (丙火) · Le soleil', trait: 'Lumineux, chaleureux et ouvert comme le soleil de midi. Expressif et apprécié, rien de caché — même si vous pouvez vous emporter d’un coup de temps en temps.', keyword: 'Passion · Expression · Éclat' },
      { title: 'Feu Ding (丁火) · La bougie', trait: 'Fin et tendre comme une bougie qui éclaire une pièce sombre. Intuition aiguë et sens artistique ; vous lisez profondeur des cœurs.', keyword: 'Délicatesse · Intuition · Tendresse' },
      { title: 'Terre Wu (戊土) · La montagne', trait: 'Solide et généreuse comme une grande montagne. On vous fait confiance et on s’appuie sur vous ; une fois décidé, il est difficile de vous faire bouger.', keyword: 'Constance · Ampleur · Confiance' },
      { title: 'Terre Ji (己土) · Le champ', trait: 'Économe et pratique comme un champ fertile qui nourrit la récolte. Très attentionné, minutieux dans le travail et discret sur ce qui est à l’intérieur.', keyword: 'Économie · Pratique · Sollicitude' },
      { title: 'Métal Geng (庚金) · La lame', trait: 'Prompt à décider et loyal comme l’acier dur. Fort sens de la justice et formidable énergie — mais des mots directs peuvent heurter.', keyword: 'Décision · Loyauté · Élan' },
      { title: 'Métal Xin (辛金) · Le joyau', trait: 'Poli et raffiné comme une pierre taillée. Œil esthétique aigu, goût de la perfection et estime de soi claire.', keyword: 'Goût · Élégance · Poli' },
      { title: 'Eau Ren (壬水) · L’océan', trait: 'De grande envergure et sage comme la mer ouverte. Souple et accueillante, faite pour les grandes choses — une fois le courant attrapé, rien ne vous arrête.', keyword: 'Envergure · Sagesse · Flux' },
      { title: 'Eau Gui (癸水) · La rosée', trait: 'Fine et maligne comme une pluie silencieuse. Intuition lumineuse, cœur attentionné et plans soigneusement tracés.', keyword: 'Finesse · Esprit · Planification' }
    ],
    pillars60Titles: [
      'Grand arbre près de l’eau d’hiver', 'Jeune pousse en terre gelée', 'Soleil du matin sur la forêt', 'Bougie dans la lumière du printemps', 'Grande montagne qui forme une digue',
      'Grain dans le champ d’été', 'Acier dur dans le feu', 'Joyau du champ ouvert', 'Rivière d’automne', 'Joyau touché de rosée',
      'Arbre sur la colline d’automne', 'Herbe au bord du ruisseau d’automne', 'Phare par une nuit d’hiver', 'Feu dans l’âtre d’hiver', 'Grande montagne qui garde le printemps',
      'Champ de printemps', 'Acier dans le fourneau', 'Joyau d’un jour d’été', 'Houle marine d’été', 'Rosée d’un soir d’été',
      'L’arbre rencontre l’automne', 'Herbe dans le vent d’automne', 'Soleil couchant', 'Bougie sous la lumière des étoiles', 'Grande montagne au bord de l’eau',
      'Champ d’hiver', 'Acier sur la montagne de printemps', 'Joyau qui polit le printemps', 'Là où les grands fleuves se rassemblent', 'Rosée d’un matin d’été',
      'Grand arbre éclairé par le feu', 'Herbe dans le champ d’été', 'Soleil qui s’incline vers l’automne', 'Bougie au clair de lune d’automne', 'Montagne d’automne',
      'Champ d’automne au bord du ruisseau', 'Acier dans l’eau d’hiver', 'Joyau couvert de neige', 'Grand fleuve d’un jour de printemps', 'Rosée du printemps',
      'Grand arbre où le dragon se lève', 'Liane d’été', 'Soleil de midi', 'Bougie de fin d’été', 'Grande montagne du début d’automne',
      'Champ d’automne', 'Acier qui garde l’automne', 'Joyau au bord de l’eau d’automne', 'Océan au cœur de l’hiver', 'Rosée sur la terre gelée',
      'Grand arbre de la montagne printanière', 'Herbe du champ de printemps', 'Soleil où le dragon se lève', 'Bougie d’été', 'Grande montagne à midi',
      'Champ de fin d’été', 'Acier dur de l’automne', 'Joyau de l’automne', 'Embouchure d’automne', 'Bruine du cœur de l’hiver'
    ],
    pillars60Lines: [
      'La sagesse vient tôt et votre esprit est vif. Dès qu’un peu de chaleur (Feu) arrive, vous éclorez.', 'Patient et méthodique — ce que vous bâtissez plus tard est riche.', 'Élan et éclat forts — votre nom se fait connaître très tôt.', 'Richesse de sentiment et charme facile ; fait pour l’art et les mots.', 'Grande ambition et responsabilité exceptionnelle.',
      'Assidu et économe ; un bon mariage apporte de la force en plus.', 'Volonté ferme et passion réunies — reposez-vous quand les émotions chauffent.', 'Fin et ordonné — un effort régulier gagne confiance et éclat.', 'Esprit vif et grande débrouillardise ; vous portez de grandes tâches.', 'Sensible et raffiné ; vous aimez les choses propres et exactes.',
      'Volonté forte et sens pratique ; vous gardez bien votre bien.', 'Cœur profond et souple qui abrite les autres ; doué pour l’étude et l’art.', 'Lumineux et vigilant — vous éclairez le chemin la nuit.', 'Cœur chaleureux et persévérance ; l’effort discret brille enfin.', 'Grande vision et élan — vous commencez bien les choses nouvelles.',
      'Doux et aimable, les gens se rassemblent autour de vous ; évitez de trop donner.', 'Audacieux et de grande envergure ; vous lisez le grand courant.', 'Sens aigu et charme net ; vous brillez par les mots et les écrits.', 'Vif et populaire, prompt à saisir l’occasion.', 'Fin et pratique — vous bâtissez la force intérieure pas à pas.',
      'Décisions rapides et action forte ; vous savez quand y aller.', 'Goût raffiné et sensible ; avec des principes, vous ne flanchez jamais.', 'Accueil chaleureux et responsabilité ; vous éclairez beaucoup de gens.', 'Intuition lumineuse et grande empathie ; vous lisez bien les cœurs.', 'Grande estime de soi et beaucoup de talents — l’équilibre apporte la grandeur.',
      'Honnête et économe ; la régularité est votre arme la plus forte.', 'Élan fort et volonté — un meneur qui ouvre un terrain nouveau.', 'Goût aigu et charme ; vous repérez les bonnes choses.', 'Grande ambition et envergure — comme un dragon qui atteint l’eau.', 'Malin et vite adapté ; les mots spirituels sont votre don.',
      'Plein de passion et d’expression ; un talent pour éclairer le chemin.', 'Doux mais courageux ; vous maniez la réalité avec attention.', 'Décisions et actions rapides ; bon pour changer le cours des choses.', 'Sens artistique et goût raffiné ; les finitions propres sont votre métier.', 'Volonté ferme et confiance profonde ; vous gardez ce qui doit être gardé.',
      'Ampleur et sens pratique ensemble ; vous prenez soin des gens.', 'Esprit vif et débrouillard ; vous saisissez les occasions au fil du courant.', 'Force intérieure profonde et endurance ; la patience apporte un grand éclat.', 'Grande vision et vitalité lumineuse ; vous rendez les gens heureux.', 'Fin et bienveillant ; vous mettez les gens à l’aise.',
      'Grande ambition et le pouvoir de saisir l’occasion.', 'Persévérance et souplesse ; vous liez les gens avec douceur.', 'Élan prodigieux et passion — prenez soin des autres et brillez davantage.', 'Chaleureux et stable ; la profondeur intérieure brille longtemps.', 'Décidé et pratique ; vous entreprenez de grandes choses et les finissez.',
      'Soigneux et économe ; vous rentrez la récolte et finissez proprement.', 'Principe et loyauté ; vous portez la responsabilité jusqu’au bout.', 'Vif et pénétrant — une phrase peut émouvoir.', 'Sagesse profonde et envergure ; maîtrisez vos vagues émotionnelles et montez.', 'Patient et profond ; ce que vous rassemblez dans l’attente brille.',
      'Droit, haut et autonome — un leader naturel.', 'Plein de vie et doux — vous aidez les autres à grandir.', 'Grande vision et éclat ; vous portez de grandes choses.', 'Passion et délicatesse — un don pour l’art et le plan.', 'Élan fort et leadership ; tempérez votre puissance et accomplissez beaucoup.',
      'Économe, pratique et profondément enraciné ; vous récoltez bien.', 'Décisions rapides et loyauté ; les principes gagnent la confiance.', 'Aigu et raffiné ; un charme net éclaire la pièce.', 'Grande ambition et ampleur ; vous achevez le grand flux.', 'Souple et sage ; la pensée profonde fait revivre les gens.'
    ],
    domains: {
      wealth: { name: 'Argent', short: 'Argent', icon: '💰', q: 'Par où l’argent entre-t-il, et par où fuit-il ?' },
      business: { name: 'Affaires', short: 'Affaires', icon: '🏢', q: 'Ouvrir un terrain nouveau, ou consolider ?' },
      career: { name: 'Carrière', short: 'Carrière', icon: '💼', q: 'Où vont votre place et votre nom ?' },
      study: { name: 'Études & examens', short: 'Études', icon: '🎓', q: 'Études, examens et la porte de la réussite' },
      marriage: { name: 'Mariage', short: 'Mariage', icon: '💍', q: 'Partenariat, foyer et vie conjugale' },
      love: { name: 'Amour', short: 'Amour', icon: '💗', q: 'Où va le cœur, comment coule la romance' },
      health: { name: 'Santé', short: 'Santé', icon: '🫀', q: 'Corps et esprit — ce dont il faut prendre soin' },
      noble: { name: 'Rencontres bénéfiques', short: 'Bienfaiteurs', icon: '🤝', q: 'Qui vous tendra la main ?' }
    },
    periods: {
      today: { name: 'Aujourd’hui', short: 'Aujourd’hui', lead: 'Aujourd’hui, ' },
      y2026: { name: '2026 (année Bing-Wu)', short: '2026', lead: 'En 2026, ' },
      y2027: { name: '2027 (année Ding-Wei)', short: '2027', lead: 'En 2027, ' },
      life: { name: 'Toute la vie', short: 'Vie', lead: 'Sur toute une vie, ' }
    },
    tierNames: ['Prudence', 'Stable', 'En hausse', 'Excellent'],
    tierHints: ['Mieux vaut marquer un temps d’arrêt', 'Coule sans forcer', 'Le courant est avec vous', 'Une fenêtre précieuse — ne la manquez pas'],
    tierSeparator: ' pts · ',
    oneLine: {
      wealth: ['Le moment de boucher les fuites — vérifiez d’abord vos dépenses', 'Stable comme d’habitude — un temps d’arrêt avant les gros achats', 'Les revenus montent — mettez vos comptes en ordre', 'L’argent vous suit — l’occasion frappe deux fois'],
      business: ['Protéger passe avant agrandir', 'Tourne rond — prenez soin des habitués', 'Les affaires grossissent — de bonnes offres arrivent', 'Le moment de passer à l’échelle — présentez votre projet avec assurance'],
      career: ['Ne précipitez pas vos décisions — renforcez votre position', 'Bon moment pour bâtir vos compétences en silence', 'Votre nom monte — l’occasion est visible', 'Votre travail rayonne — avancez'],
      study: ['L’attention vacille — étudiez par courts blocs', 'Journée tranquille pour bâtir les bases', 'Esprit vif — fort sur les questions appliquées', 'Chance aux examens — idéal pour les tests et les exposés'],
      marriage: ['Les mots peuvent se manquer — marquez un temps d’arrêt', 'Comme d’habitude, un peu d’attention suffit', 'Les cœurs s’accordent — partagez votre gratitude', 'Bonne nouvelle pour le foyer'],
      love: ['Le cœur se laisse facilement emporter — ne précipitez pas', 'Journée calme pour apprendre à se connaître doucement', 'Les papillons mûrissent — rapprochez-vous', 'Un lien s’approfondit — une déclaration passe bien'],
      health: ['Écoutez les signaux de votre corps', 'Repos et soins comme d’habitude — stable', 'La forme monte — une activité légère fait du bien', 'Énergie pleine — une grande journée pour bouger'],
      noble: ['Comptez plus sur vous que sur les autres aujourd’hui', 'Dites bonjour à quelqu’un de proche', 'L’aide d’un bienfaiteur vous atteint', 'Une grande aide arrive — journée idéale pour demander']
    },
    tips: {
      wealth: [
        ['Fermez le porte-monnaie et notez simplement vos dépenses aujourd’hui', 'Pas de cautions, de prêts ni d’achats impulsifs', 'Coupez une dépense fixe et la chance s’ouvre'],
        ['Vérifiez le rapport entre dépenses et épargne', 'Marquez un temps d’arrêt sur les nouveaux placements ou prêts', 'Un plan économe bat une petite remise'],
        ['Listez vos revenus sur une page', 'Bon moment pour récupérer les remboursements en attente', 'Comparez encore un jour avant un gros achat'],
        ['Acceptez même les petites offres avec plaisir', 'Mettez d’abord 10 % de ce qui entre de côté', 'Vérifiez attentivement contrats et factures aujourd’hui']
      ],
      business: [
        ['Reportez au mois prochain les gros investissements ou l’expansion', 'Refusez poliment les promesses sans substance', 'Passez une fois votre tableau de trésorerie en revue'],
        ['Concentrez-vous sur les clients existants avant de prospecter', 'Vérifiez dépenses et stock en chiffres', 'Gardez les promesses courtes et claires'],
        ['Concentrez-vous sur le produit qui marche', 'Fixez les accords avec les partenaires par écrit', 'Il est bon de demander d’abord l’aide des autres'],
        ['Avancez sur les présentations et rendez-vous qui ouvrent des portes', 'Notez un commentaire client et agissez', 'Testez le marché avec un petit essai d’abord']
      ],
      career: [
        ['Retenez la décision et parlez avec un aîné', 'Admettez vite vos erreurs et corrigez-les', 'Relisez avant tout changement de poste ou de contrat'],
        ['Finissez bien, en silence, ce que vous faites d’habitude', 'Réfléchissez un jour de plus avant une démission à chaud', 'Acceptez les demandes des collègues dans des limites claires'],
        ['Bon moment pour monter en compétence — investissez dans l’apprentissage', 'Organisez vos tâches pour que vos résultats se voient', 'Surveillez les nouvelles RH et les évaluations'],
        ['Une occasion de signer votre travail de votre nom', 'Contactez d’abord les aînés et les collègues', 'Pour les entretiens ou les exposés, avancez avec assurance']
      ],
      study: [
        ['Plutôt que du bachotage, découpez en blocs de 10 minutes', 'Vérifiez maintenant votre planning d’examen et vos supports', 'Si vous êtes fatigué, reposez-vous d’abord 15 minutes'],
        ['Bâtissez les bases en relisant plutôt qu’en mémorisant', 'Écartez le téléphone un instant avant d’étudier', 'Bloqué sur la mémorisation ? Commencez par des questions d’entraînement'],
        ['Un carnet d’erreurs bien tenu fait grimper vite la note', 'Tenez les mêmes 30 minutes chaque jour', 'Découpez le programme en trois parties'],
        ['Le moment parfait pour commencer un nouveau chapitre ou un certificat', 'Résumez aussitôt appris sur une page', 'Utilisez un groupe d’étude ou l’aide d’un professeur']
      ],
      marriage: [
        ['Si la colère monte, réfléchissez un jour de plus avant de parler', 'Demandez directement au lieu de deviner', 'Ne portez pas les soucis de famille à l’extérieur'],
        ['Ne gardez pas la blessure — dites-la doucement', 'Respectez le temps personnel de chacun', 'Vérifiez ensemble les grandes décisions'],
        ['Écouter jusqu’au bout vous rapproche', 'Faites d’abord une tâche sans qu’on vous le demande', 'Marquez une petite date anniversaire et la chance s’améliore'],
        ['Dites à votre partenaire un mot de remerciement', 'Offrez-vous un repas ou une promenade ensemble', 'Bon jour pour décider ensemble les affaires de famille']
      ],
      love: [
        ['Retenez les mots émotionnels — marquez un temps d’arrêt', 'Ne laissez pas la vitesse des réponses guider votre cœur', 'Priorité au calme du cœur avant de nouvelles rencontres'],
        ['Ne vous pressez pas — apprenez à connaître lentement', 'Demandez honnêtement plutôt que d’être jaloux ou de deviner', 'Gardez aussi du temps pour vous'],
        ['Gardez le contact souvent et bâtissez le lien', 'Apprenez l’un de ses goûts', 'Un projet léger réchauffe la relation'],
        ['Dites d’abord bonjour à celle ou celui qui attire votre cœur', 'Les mots honnêtes et les déclarations portent bien', 'Planifiez quelque chose à faire ensemble']
      ],
      health: [
        ['Reposez-vous bien aujourd’hui et surveillez les signaux du corps', 'Écartez les écrans avant le coucher', 'Si une douleur ou un vertige persiste, consultez un médecin'],
        ['Une marche légère vous convient mieux qu’un entraînement dur', 'Gardez des heures de repas régulières', 'Buvez souvent de l’eau tiède ou à température ambiante'],
        ['Gardez vos heures de sommeil habituelles', 'La cuisine maison bat les plats gras', 'Étirez épaules et bas du dos'],
        ['Marchez 20 minutes même doucement et buvez de l’eau', 'Prenez rendez-vous de contrôle tant que vous allez bien', 'Un bon rire est le remède du jour']
      ],
      noble: [
        ['Ne comptez pas sur les autres — faites votre propre travail aujourd’hui', 'Formulez clairement l’ampleur de vos demandes', 'Partagez brièvement un souci avec quelqu’un de confiance'],
        ['Plutôt que de ruminer seul, demandez une fois', 'Refusez poliment les demandes sans cause juste', 'Allez d’abord vers quelqu’un de proche'],
        ['Complimentez un collègue en une phrase', 'N’hésitez pas sur les petites demandes', 'Transmettez toujours vos remerciements pour l’aide reçue'],
        ['Demandez d’abord et un bienfaiteur répond volontiers', 'Envoyez un bonjour à un ancien mentor ou ami', 'Ayez une conversation profonde dans une réunion']
      ]
    },
    caution: {
      wealth: 'Évitez les achats impulsifs, les cautions et les prêts.',
      business: 'Méfiez-vous de l’expansion précipitée et des promesses en l’air.',
      career: 'Attendez un jour de plus avant une démission ou un changement de poste sous le coup de l’émotion.',
      study: '30 minutes de répétition quotidienne battent le bachotage de la dernière nuit.',
      marriage: 'Écoutez votre partenaire jusqu’au bout avant de juger.',
      love: 'Choisissez une phrase honnête plutôt que la jalousie et les suppositions.',
      health: 'Ne laissez pas vaciller heures de sommeil et de repas.',
      noble: 'Refusez poliment les demandes sans cause juste.'
    },
    why: {
      today: 'Aujourd’hui est un jour {gz} — l’énergie {tg} arrive pour votre Maître du Jour {dm}{rel}. {tierLine}',
      year: '{year} est une année {gz} — l’énergie {tg} arrive pour votre Maître du Jour {dm}{rel}. {tierLine}',
      life: 'Dans votre thème natal, l’énergie {group} représente {share} % du total{extra}. {tierLine}',
      rel: { clash: ', en conflit avec votre branche du jour — une journée de grand changement', combine: ', en union avec votre branche du jour — des liens précieux vous atteignent', samhap: ', formant une demi-combinaison avec votre branche du jour — les énergies se rassemblent', hyeong: ', touchant une punition avec votre branche du jour — une journée sensible', wonjin: ', formant un conflit de rancune wonjin avec votre branche du jour — le ressentiment monte facilement', same: ', doublant l’énergie de votre branche du jour', hgap: ', les troncs se combinent — des liens se forment', hclash: ', les troncs se heurtent — les opinions s’accrochent' },
      relShort: { clash: 'choc de branches', combine: 'union de branches', samhap: 'demi-combinaison', hyeong: 'punition', wonjin: 'conflit wonjin', hgap: 'union de troncs', hclash: 'choc de troncs' },
      tierLine: ['L’énergie est basse maintenant — marquer un temps d’arrêt est sage.', 'Coule confortablement si vous n’en faites pas trop.', 'Soutient votre élément utile — un courant agréable vous porte.', 'Aligné sur votre élément utile — la chance du jour s’éveille.'],
      johooExtra: ' (ajouter l’énergie {el} équilibre encore mieux la saison)'
    },
    annual: {
      thisYearNote: 'Il ne reste qu’une dizaine de jours de 2026. La fin d’année (décembre, mois Zi) est incluse ci-dessous.',
      nextYearNote: '2027 est l’année Ding-Wei — les énergies Feu et Terre arrivent ensemble.',
      bestMonths: 'Mois favorables', careMonths: 'Mois de prudence',
      monthNames: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
      monthNote: 'Planifiez les mouvements clés dans les mois à score élevé et marquez un temps d’arrêt dans les plus bas.'
    },
    life: {
      chapters: { early: 'Enfance (0–20)', mid: 'Âge mûr (20–40)', prime: 'Belles années (40–60)', late: 'Années plus tardives (60+)' },
      chapterLine: {
        early: ['Un début précoce ou irrégulier, mais vous trouvez vite votre propre voie.', 'Une enfance stable qui pose un socle solide.', 'Des premières années lumineuses — le talent se montre jeune.'],
        mid: ['En début d’âge mûr, s’arrêter pour bâtir sa base paie.', 'L’âge mûr est le moment où l’effort régulier devient récolte.', 'L’élan de l’âge mûr bondit — de grandes choses se réalisent.'],
        prime: ['Dans vos plus belles années, les charges s’alourdissent — gérez ensemble énergie et argent.', 'Les belles années transforment l’expérience accumulée en position sociale.', 'Les belles années s’ouvrent puissamment — la plus grande récolte se fait ici.'],
        late: ['Plus tard, prendre soin de la santé et du rythme facilite la vie.', 'Les années plus tardives rendent la chaleur que vous avez donnée — un chapitre stable.', 'Les années plus tardives s’ouvrent en grand — enfants et cadets prêtent un généreux appui.']
      },
      daewoonNote: 'L’âge de départ de vos cycles de chance se compte à partir des jours entre votre naissance et le terme solaire le plus proche (3 jours = 1 an).',
      startAge: 'Les cycles commencent', ageUnit: ' ans', from: 'à partir de', yearUnit: '',
      peak: 'En hausse', turn: 'Tournant', caution: 'Prudence',
      childTpl4: 'Votre pilier de l’heure {gz} ({tg}) se trouve au stade {stage}. {childLine}',
      childLine: ['Liens profonds avec les enfants et les cadets ; le soutien grandit avec l’âge.', 'Une distance respectueuse avec les enfants et les cadets rend la fin de vie confortable.', 'Prévoyez vous-même votre prise en charge pour plus tard et gardez le contact avec vos enfants.'],
      childLocked: 'Saisissez votre heure de naissance pour établir le pilier de l’heure (palais des enfants et de la fin de vie) et lire la ligne des enfants et le chapitre du grand âge.',
      lateLockedLine: 'Sans l’heure, nous ne lisons que le courant général de la fin de vie. Avec elle, les Dix Dieux et les douze stades de votre palais tardif deviennent précis.',
      summarize: 'Vie globale'
    },
    lucky: {
      color: 'Couleur de chance', number: 'Numéro de chance', direction: 'Direction favorable', item: 'Objet de chance',
      luckyHours: 'Heures de chance', careHours: 'Heures de prudence',
      noHourData: 'Ajoutez votre heure de naissance pour plus de précision',
      threeHourNote: 'Base trois piliers — ajoutez votre heure de naissance pour des scores horaires plus fins.',
      fourHourNote: 'Base quatre piliers — heures précises avec votre pilier de l’heure.',
      avoidNone: 'Aucun jour des 14 prochains jours n’entre directement en conflit avec votre branche du jour. Restez simplement prudent les jours à faible énergie.',
      avoidTpl: '{date} ({wd}) — {why}',
      avoidWhyClash: 'Conflit avec votre branche du jour — évitez grandes décisions, contrats et longs voyages',
      avoidWhyWeak: 'Jour à faible énergie — gardez le programme léger',
      avoidWhyGood: 'Bon jour — agréable pour les affaires importantes',
      weekdays: ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'],
      today: 'Aujourd’hui', tomorrow: 'Demain'
    },
    zodiac: {
      title: 'Signe solaire occidental', signs: ['Bélier', 'Taureau', 'Gémeaux', 'Cancer', 'Lion', 'Vierge', 'Balance', 'Scorpion', 'Sagittaire', 'Capricorne', 'Verseau', 'Poissons'],
      elNames: { fire: 'Feu', earth: 'Terre', air: 'Air', water: 'Eau' },
      line: ['Un signe qui s’élance comme une étincelle', 'Un signe qui construit pierre par pierre', 'Un signe qui lit le monde par les mots et la curiosité', 'Un signe qui ressent les marées profondes du cœur', 'Un signe qui brille sur la scène', 'Un signe qui achève avec une fine précision', 'Un signe qui aime l’équilibre et l’harmonie', 'Un signe qui, une fois décidé, va jusqu’au bout', 'Un signe tourné vers la liberté et les grands horizons', 'Un signe qui gravit vers les hauteurs', 'Un signe qui mène par des idées originales', 'Un signe qui nage dans l’imagination et le ressenti'],
      y2027: 'En 2027, élargissez votre vue d’un pas et de bonnes occasions apparaissent.',
      wheelNote: 'Anneau extérieur : les 12 signes occidentaux. Centre : vos quatre piliers.'
    },
    partnerUi: {
      title: 'De vrais conseillers — lecture approfondie en 1:1',
      more: '🔄 Afficher d’autres conseillers (actualiser)',
      all: 'Voir tous les conseillers sur leur site →',
      count: 'Affichage {a}–{b} sur {n}',
      ctaDefault: 'Commencer une lecture →'
    },
    blunt: {
      title: 'La partie franche — nous ne disons pas que du bien',
      sub: 'Votre thème natal et vos cycles de chance montrent de vrais points faibles et des périodes fragiles. Nous les nommons honnêtement pour que vous puissiez vous préparer — c’est à cela que sert une lecture.',
      consult: 'Cette partie est facile à mal juger seul. Poursuivez avec une lecture personnelle plus approfondie à partir de la carte de consultation ci-dessous.',
      boxTitle: 'Sans détour — ce qu’il faut surveiller',
      tags: { rel: 'Conflits natals', yong: 'Élément utile faible', gis: 'Excès de l’élément à éviter', excess: 'Déséquilibre des éléments', period: 'Période fragile', year: 'Année faible', weak: 'Domaine le plus faible' },
      relName: { clash: 'choc de branches (冲)', hyeong: 'punition (刑)', wonjin: 'conflit de rancune wonjin', hclash: 'choc de troncs (沖)' },
      relMeaning: {
        clash: 'Un choc dans votre thème annonce des changements brusques aux postes clés (partenaire, foyer, travail). Sous la pression, les relations peuvent se casser — dormez une nuit avant une grande décision.',
        hyeong: 'Une structure de punition favorise les frictions avec les proches et un stress qui se consume. Quand l’entêtement monte, les mots deviennent tranchants — retenez votre réponse un instant.',
        wonjin: 'Plus le lien est étroit, plus la rancune cachée peut s’accumuler. Si les attentes ne se disent pas, les malentendus durent des années.',
        hclash: 'Un choc de troncs oppose vos pensées à vos actes, et les disputes avec les aînés ou le partenaire peuvent se répéter. Doutez de votre propre cause avant de convaincre les autres.'
      },
      tpl: {
        rel: 'Dans votre thème natal, {pair} se trouve dans une {rel}. {meaning}',
        yongWeak: 'Votre élément utile, {el}, ne représente que {pct} % du thème. L’élan s’épuise vite : les occasions se brouillent à l’arrivée et les périodes bloquées tournent autour du même point.',
        gisStrong: 'L’élément à éviter, {el}, prend {pct} % du thème — plus qu’il n’est bon pour vous. Quand il se renforce, la convoitise et la hâte troublent le jugement : vérifiez deux fois argent, contrats et relations.',
        excess: 'L’élément le plus fort, {el}, domine à {pct} %. Un thème déséquilibré transforme les forces en entêtement, méfiance ou impatience, et affaiblit le côté {organ} du corps.',
        daewoonLow: 'De {ageStart} à {ageEnd} ans, le cycle {gz} obtient {score} — votre décennie la plus fragile. N’y précipitez pas gros investissements, changements de poste ou contrats ; prenez d’abord soin de la santé et de la famille.',
        yearLow: '{year}, année {gz}, obtient {score} — une année faible. Protéger ce que vous avez vaut mieux que s’étendre ; {elNote}',
        yearGis: 'avec trop d’énergie {el}, précipiter les résultats invite aux erreurs.',
        yearNorel: 'découpez les projets en petits pas et doublez les vérifications.',
        lowDomain: 'Parmi les huit domaines de vie, {domain} obtient le score le plus bas, {score}. {caution} Remarquer cette erreur répétée est le premier pas d’une vraie consultation.',
        todayRel: 'Aujourd’hui, le jour {gz} touche votre pilier du jour par un {rel}. Évitez les disputes à chaud, les contrats impulsifs et les déplacements inutiles — remettez les décisions à demain.',
        todayWeak: 'Le score global d’aujourd’hui est {score} — une journée à faible énergie. Utilisez-la pour trier et vérifier plutôt que pour forcer de grands pas.',
        yearRel: '{year}, année {gz}, touche votre pilier du jour par un {rel} — {meaning}'
      }
    },
    related: {
      freeLabel: 'Gratuit', storeName: 'Librairie ', storeDesc: 'E-books, kits pratiques et guides d’examen en quatre langues',
      guidesName: 'Guides gratuits 2027', guidesDesc: 'Guides gratuits sur les examens, les impôts, la santé et le droit du quotidien',
      playName: 'Aire de jeux gratuite ', playDesc: '100 jeux — cartes, échecs, go, sudoku, mots — gratuits, sans inscription',
      guidesGo: 'Guides →',
      titles: {
        'money-leaks': '33 fuites d’argent silencieuses', 'etf-dividend-start': 'Premier ETF & premiers dividendes', 'bizcalc-kit': 'Calculateurs pour indépendants et micro-entreprises', 'one-line-biz': 'Le levier d’une phrase', 'career-40-reset': 'Réinventer carrière et patrimoine après 40 ans', 'job-interview-kit': 'Kit entretien & négociation salariale', 'ai-workflow': 'Automatiser son travail avec l’IA — 12 flux', 'creator-kit': 'Monétisation de créateur & calendrier de contenu', 'calm-boundary': 'Limites sereines : 25 phrases', 'burnout-reset-21': 'Le reset burnout de 21 jours', 'healthy-meeting-guide': 'Guide des rencontres saines', 'health-aging': 'Vieillir lentement : muscles, glycémie, sommeil', 'deep-sleep-routine': 'Routine du soir de 20 minutes pour un sommeil profond', 'blood-test-decoder': 'Lire votre bilan sanguin', 'comic-money-escape': 'Échapper au salaire — webtoon'
      }
    },
    wheel: { center: 'MON THÈME', dayMaster: 'Maître du Jour', elements: 'Éléments' },
    /* 2026-12-22 — encadré publicité/recommandation orange + rotation 1-2-3 */
    spider: {
      label: 'GRATUIT RECOMMANDÉ',
      title: 'Lectures et outils gratuits à explorer ensuite',
      sub: 'Les trois liens ci-dessous sont d’autres services gratuits recommandés par l’éditeur — un espace de recommandation séparé de votre lecture.',
      ranks: ['N° 1', 'N° 2', 'N° 3'],
      go: 'Ouvrir maintenant',
      items: [
        { key: 'brain', icon: '🧠', title: 'Test d’âge cérébral', desc: 'Votre âge cérébral en 3 minutes — mémoire, réaction et logique, gratuit et sans inscription.', url: 'https://korenart.kr/play/brain/fr/' },
        { key: 'benefit', icon: '💸', title: 'Aides et remboursements cachés en 30 secondes', desc: 'Choisissez votre tranche d’âge, votre foyer et votre situation pour trouver les aides auxquelles vous pourriez avoir droit.', url: 'https://korenart.kr/play/benefit/fr/' },
        { key: 'tarot', icon: '🔮', title: 'Tarot & dictionnaire des rêves gratuits', desc: 'Choisissez un thème, touchez trois cartes — la lecture du jour plus 36 significations de rêves, gratuit.', url: 'https://korenart.kr/play/tarot/fr/' },
        { key: 'games', icon: '🎮', title: 'Jeux & énigmes gratuits GAMEOK', desc: '100 jeux gratuits — cartes, échecs, go, sudoku, mots — sans inscription.', url: 'https://korenart.kr/play/fr/' }
      ]
    },
    subFree: '✨ Sans publicité dès 2,99 €/mois',
    /* 2026-12-22 — offres partenaires CJ (publicité) pour fr */
    cj: {
      label: 'SERVICE PARTENAIRE',
      title: 'Nos recommandations du quotidien',
      sub: 'Ces liens sont des liens partenaires (publicité). Si vous achetez par leur intermédiaire, nous recevons une petite commission — pour vous, le prix ne change pas.',
      note: 'Publicité · commission possible en cas d’achat qualifié. Offres et prix affichés par le partenaire.',
      items: [
        { id: 'nordvpn', icon: '🛡️', title: 'NordVPN — 40 % de réduction VPN', desc: 'Navigation rapide et sécurisée · garantie 30 jours', cta: 'Voir l’offre →', url: 'https://www.tkqlhce.com/click-{PID}-12814529' },
        { id: 'corel', icon: '🎨', title: 'CorelDRAW Graphics Suite 2026', desc: 'Logiciel de design professionnel pour Windows, Mac et Web', cta: 'En savoir plus →', url: 'https://www.tkqlhce.com/click-{PID}-17254962' },
        { id: 'rocket', icon: '🗣️', title: 'Rocket Languages — 20 % de réduction sur les cours primés', desc: 'Coréen, japonais, espagnol et plus · cours de langues en ligne', cta: 'Voir les cours →', url: 'https://www.dpbolvw.net/click-{PID}-15467038', urlGameok: 'https://www.jdoqocy.com/click-101966187-15467038' }
      ]
    } ,
    reviews: {
      title: 'Avis (pris en compte pour nos livres et jeux)',
      sub: 'De vrais avis de visiteurs — jamais retouchés ni supprimés.',
      loading: 'Chargement des avis…',
      empty: 'Aucun avis pour l’instant — laissez le premier avis sincère !',
      ph: 'Avis en une ligne (ex. : C’est tout à fait ça !)',
      nickPh: 'Pseudo (facultatif · vide = Anonyme)',
      anon: 'Anonyme',
      send: 'Publier l’avis',
      thanks: 'Merci — votre avis est publié.',
      err: 'Impossible d’enregistrer pour l’instant. Réessayez dans un instant.',
      rate: 'Anti-spam : jusqu’à 3 avis par 10 minutes. Réessayez dans un instant.',
      pick: 'Choisissez d’abord une note en étoiles.',
      summary: '⭐ {avg} · {n} avis',
      more: 'Voir plus d’avis',
      starAria: '{n} étoiles',
      inputAria: 'Avis en une ligne'
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
