/* Français — Tarot Clair de Lune & Rêves (2026-12-21) */
(function (g) {
  g.TAROT_I18N = g.TAROT_I18N || {};
  g.TAROT_I18N.fr = {
    lang: 'fr', htmlLang: 'fr', dateLocale: 'fr-FR',
    meta: {
      title: 'Tarot Clair de Lune & Dictionnaire des rêves — Tirage 3 cartes gratuit & 36 rêves',
      desc: 'Choisissez un thème, touchez trois cartes et votre lecture d’une page s’affiche aussitôt. Retrouvez le rêve de la nuit en un geste : 36 rêves avec indice de chance et lectures argent, santé et relations. Gratuit, sans inscription.'
    },
    brand: { name: 'Tarot Clair de Lune', sub: 'Tirage 3 cartes · Dictionnaire des rêves' },
    nav: { store: '📚 Librairie gratuite', play: '🎮 Jeux gratuits', lang: 'Langue' },
    tabs: { tarot: '🔮 Tirage 3 cartes', tarotSub: 'Choisir un thème, toucher 3 cartes', dream: '🌙 Dictionnaire des rêves', dreamSub: 'Toucher une icône de rêve' },
    tarot: {
      tabLabel: 'Tirage 3 cartes',
      step1Title: 'Étape 1 · Sur quoi voulez-vous savoir ?',
      step1Sub: 'Appuyez sur un grand bouton. Ensuite, choisissez trois cartes — c’est tout.',
      topics: [
        { id: 'general', icon: '🌞', label: 'Aujourd’hui, en général', hint: 'L’énergie de toute la journée',
          verdicts: { low: 'Aujourd’hui, pas de nouveau départ : remettez de l’ordre dans le fil des choses et laissez votre corps se reposer.', mid: 'La moitié va dans votre sens, l’autre dépend du timing. Mettez les grandes décisions en pause un instant.', high: 'Aujourd’hui, l’élan paie. Terminez une chose que vous repoussez depuis longtemps.' } },
        { id: 'money', icon: '💰', label: 'Argent & finances', hint: 'Ce qui entre et ce qui sort',
          verdicts: { low: 'Aujourd’hui, ouvrir le portefeuille, c’est dépenser. Attendez un jour avant de payer.', mid: 'L’argent entre, mais il sort tout aussi vite. Vérifiez d’abord les charges fixes.', high: 'Les finances sont ouvertes aujourd’hui. Négocier, solder et récupérer ce qu’on vous doit réussit.' } },
        { id: 'love', icon: '💞', label: 'Amour & famille', hint: 'Partenaire, conjoint et famille',
          verdicts: { low: 'Une phrase peut vite devenir un malentendu. Si les émotions montent, laissez la réponse de côté.', mid: 'C’est calme au quotidien, mais celui qui fait le premier pas gagne aujourd’hui. Un petit message est votre meilleur atout.', high: 'Les cœurs sont en accord aujourd’hui. Bon moment pour les aveux, les réconciliations et les réunions de famille.' } },
        { id: 'health', icon: '🫀', label: 'Santé', hint: 'Corps, sommeil et énergie',
          verdicts: { low: 'N’ignorez pas les signaux de fatigue de votre corps. Se coucher tôt est la meilleure ordonnance aujourd’hui.', mid: 'Vous allez bien, mais forcer vous coûtera demain. Gardez de l’eau et des étirements près de vous.', high: 'L’énergie monte aujourd’hui. Bon jour pour commencer une marche ou un entraînement léger.' } },
        { id: 'work', icon: '💼', label: 'Travail & affaires', hint: 'Emploi, clients et chance professionnelle',
          verdicts: { low: 'Aujourd’hui, on défend plutôt qu’on ne s’étend. Vérifiez deux fois papiers et chiffres et reportez la signature.', mid: 'Le travail avance, mais les gens sont la variable. Mettez chaque promesse et rendez-vous par écrit.', high: 'Le travail et les affaires prennent de l’élan aujourd’hui. Propositions, réunions et ventes donnent de bons résultats.' } }
      ],
      step2Title: 'Étape 2 · Choisissez les trois cartes qui vous attirent',
      step2Sub: 'Touchez trois des cinq cartes ci-dessous. Chacune se retourne et ouvre votre lecture.',
      cardSelectAria: 'Retourner la carte {n}',
      pickCount: '{n} / 3 choisies',
      building: 'Votre lecture se prépare…',
      soundOn: '🔊 Son activé', soundOff: '🔇 Son coupé',
      reshuffle: '🔄 Mélanger encore', backToTopic: '← Choisir un autre thème',
      upright: 'À l’endroit', reversed: 'À l’envers',
      reportKicker: 'Votre tirage du jour', reportTitle: '{topic} — Votre tirage du jour',
      overallLabel: 'Indice de chance du jour', overallOutOf: '/ 100', scoreAria: 'Indice de chance du jour : {n} sur 100',
      bandLabel: { low: 'Jour de prudence', mid: 'Journée tranquille', high: 'Bon élan' },
      cardsDiagramTitle: 'Vos trois cartes', positions: ['Où vous en êtes', 'Le sens des choses', 'Conseil du jour'], positionsShort: ['Maintenant', 'Élan', 'Conseil'],
      aspectsTitle: 'Énergie par domaine', aspectLabels: ['Argent', 'Santé', 'Amour & famille', 'Travail & affaires'],
      interpTitle: 'Lecture carte par carte', bluntTitle: 'Les avertissements sans détour',
      luckyTitle: 'Chance du jour', luckyColor: 'Couleur porte-bonheur', luckyTime: 'Heures porte-bonheur', luckyNumber: 'Numéro porte-bonheur',
      avoidTitle: 'À éviter aujourd’hui', doTitle: 'À essayer aujourd’hui',
      redraw: '🔄 Recommencer', print: '🖨️ Imprimer · PDF',
      topicBlunt: {
        general: ['Sans plan, à faire au hasard, vous regretterez quelque chose le soir. Choisissez d’abord une seule chose.', 'Ce n’est pas parce que vous êtes de bonne humeur qu’il faut ajouter des rendez-vous. Une chose bien faite suffit aujourd’hui.', 'Dire oui à toutes les demandes pousse votre propre travail à la fin de la file.'],
        money: ['Achats impulsifs, renouvellements d’abonnement et prêts à des amis : ce sont les trois fuites du jour.', 'Les promesses de gros rendements sans se poser de questions : la perte arrive en premier. Vérifiez avant de faire confiance.', 'Ce n’est pas parce que l’argent liquide est visible que vous pouvez le dépenser. Ne touchez pas à la réserve d’urgence.'],
        love: ['Répondre en colère à un message non lu ne fait qu’abîmer la relation.', 'Ne jugez pas les paroles de l’autre à l’aune des vôtres. Une question de vérification évite la plupart des malentendus.', 'Même en famille, parlez d’argent d’abord avec des chiffres, ensuite avec des émotions.'],
        health: ['Caféine, en-cas et alcool tard le soir s’accumulent dans le corps aujourd’hui.', 'Ne reportez pas un bilan sous prétexte que vous n’avez mal nulle part. Tension et glycémie méritent un coup d’œil maintenant.', 'Une marche régulière bat aujourd’hui un entraînement acharné.'],
        work: ['Les rendez-vous et tarifs convenus à l’oral deviennent des litiges plus tard. Mettez-les par écrit.', 'N’envoyez jamais un e-mail en colère. Enregistrez le brouillon et relisez demain.', 'Lisez le contrat que vous signez aujourd’hui jusqu’à la plus petite clause.']
      },
      topicDos: {
        general: ['Choisissez une chose à finir aujourd’hui et faites-la en premier.', 'Envoyez un court message au contact qui vous trotte dans la tête.'],
        money: ['Prenez trois minutes pour revoir charges fixes et abonnements. Une ou deux fuites apparaîtront.', 'Écrivez la dépense dans votre budget avant de décider avec la carte.'],
        love: ['Dites ou écrivez une chose pour laquelle vous êtes reconnaissant.', 'Si un sujet chauffe, ne le soulevez pas aujourd’hui. Parlez-en demain.'],
        health: ['Buvez d’abord un verre d’eau, puis marchez 10 minutes.', 'Posez le téléphone une heure avant de dormir.'],
        work: ['Avant une réunion importante, écrivez votre objectif du jour en une phrase.', 'Si vous devez dire non, dites-le poliment aujourd’hui au lieu de reporter.']
      },
      topicAvoid: {
        general: ['Trop de décisions tôt le matin', 'Repas lourds tard le soir', 'Se mêler des affaires des autres'],
        money: ['Achats impulsifs', 'Renouveler les abonnements', 'Répondre à une demande de caution ou de prêt'],
        love: ['Réponses en colère', 'Ressortir les vieilles histoires', 'Arriver en retard au rendez-vous'],
        health: ['Trop de caféine', 'En-cas tardifs', 'Exercice excessif'],
        work: ['Ne laisser que des promesses orales', 'Envoyer un e-mail en colère', 'Survoler le contrat']
      }
    },
    dream: {
      tabLabel: 'Dictionnaire des rêves', title: 'Dictionnaire des rêves', sub: 'Un appui sur une icône et la lecture apparaît aussitôt. Vous pouvez aussi chercher.',
      searchPh: 'Chercher un rêve (ex. serpent, cochon, eau)', searchBtn: 'Chercher', searchAria: 'Chercher un rêve',
      cats: { all: 'Tous', wealth: 'Argent & chance', health: 'Santé', love: 'Amour & famille', mind: 'Esprit & émotions', life: 'Vie & signes' },
      tapHint: 'Un appui sur une icône ouvre la lecture.', noResult: 'Aucun rêve ne correspond. Essayez un autre mot ou touchez un des rêves populaires ci-dessous.',
      resultCount: '{n} rêves', reportKicker: 'Lecture du rêve',
      gaugeTitle: 'Indice bon rêve · rêve de prudence', goodLabel: 'Bon rêve', neutralLabel: 'Rêve mitigé', cautionLabel: 'Rêve de prudence', scoreOutOf: '/ 100',
      aspectTitle: 'Indice par domaine', aspects: ['Argent', 'Santé', 'Relations'],
      summaryTitle: 'Lecture essentielle', wealthTitle: 'Argent', healthTitle: 'Santé', relationTitle: 'Relations',
      bluntTitle: 'Sans détour', tipTitle: 'À essayer aujourd’hui', warnTitle: 'À surveiller', relatedTitle: 'Rêves liés',
      luckyColor: 'Couleur porte-bonheur', luckyTime: 'Heures porte-bonheur', luckyNumber: 'Numéro porte-bonheur', back: '← Retour aux rêves', print: '🖨️ Imprimer · PDF'
    },
    rec: {
      sectionTitle: 'Ensuite — rang 1 → 2 → 3', sectionSub: 'D’abord la correspondance exacte, puis une chose similaire, puis une nouvelle curiosité — pour ne pas s’arrêter à une page.',
      adLabel: 'GRATUIT RECOMMANDÉ', affiliateLabel: 'SERVICE PARTENAIRE', subscribeBtn: '✨ Sans publicité',
      rankLabels: ['#1 · Meilleur choix', '#2 · Choix similaire', '#3 · Nouvelle curiosité'],
      pool: {
        fortune: { icon: '🔮', title: 'Votre thème des Quatre Piliers gratuit', desc: 'Entrez votre date de naissance pour la chance du jour, 2026–2027 et toute la vie, avec votre carte de naissance — gratuit.', cta: 'Voir mon thème →' },
        gameok: { icon: '🎮', title: '1 minute pour le cerveau et l’esprit — jeux gratuits', desc: 'Posez un instant la réflexion et détendez-vous avec le sudoku, les échecs ou les jeux de cartes. Gratuit.', cta: 'Jouer gratuitement →' },
        calmBoundary: { icon: '🃏', title: 'Limites calmes — 25 répliques face aux gens difficiles', desc: 'Des scripts de psychologie du quotidien pour gérer les clients maladroits, les demandes difficiles et la fatigue émotionnelle.', cta: 'Lire le livre →', slug: 'calm-boundary' },
        familyTalk: { icon: '💬', title: '24 façons de parler sans dispute familiale', desc: '24 façons de dire la même chose sans que cela tourne à la dispute à la maison.', cta: 'Lire le livre →', slug: 'family-talk-24' },
        dream: { icon: '🌙', title: 'Curieux du rêve de la nuit dernière ? — Dictionnaire des rêves', desc: '36 rêves — cochon, serpent, eau, feu, ancêtres et plus — avec indice bon/prudence en un appui.', cta: 'Ouvrir le dictionnaire →', anchor: 'dream' },
        tarot: { icon: '🔮', title: 'Le tirage 3 cartes du jour', desc: 'Choisissez un thème, touchez trois cartes et votre lecture du jour apparaît aussitôt.', cta: 'Tirer les cartes →', anchor: 'tarot' },
        randomGame: { icon: '🎲', title: 'Jeu gratuit populaire du jour', desc: 'Une minute de pause avec un jeu très joué sur en ce moment.', cta: 'Jouer →' },
        moneyLeaks: { icon: '💸', title: '33 fuites d’argent silencieuses', desc: 'Abonnements, frais et dépenses d’habitude — la liste pratique pour trouver et boucher l’argent qui file chaque mois.', cta: 'Lire le livre →', slug: 'money-leaks' },
        freeMoneyLeak: { icon: '🧾', title: '[GRATUIT] Bilan charges fixes & abonnements en 3 minutes + calculateur d’économies', desc: 'Passez en revue vos charges fixes et abonnements mensuels en trois minutes et voyez combien vous pouvez économiser.', cta: 'Faire le bilan gratuit →', slug: 'free-money-leak-kit' },
        comicMoney: { icon: '🗯️', title: 'Échapper au salaire — webtoon pratique, épisodes 1–10', desc: 'Un webtoon gratuit (épisodes 1–4 offerts) qui traverse charges fixes, abonnements et pièges fiscaux.', cta: 'Lire le webtoon →', slug: 'comic-money-escape' },
        healthAging: { icon: '🌿', title: 'Vieillir lentement — muscles, glycémie, sommeil & inflammation', desc: 'Les routines d’exercice, d’alimentation et de sommeil qui ralentissent le vieillissement, en un guide.', cta: 'Lire le livre →', slug: 'health-aging' },
        deepSleep: { icon: '😴', title: 'La routine du soir en 20 minutes pour un sommeil profond', desc: 'Une routine du soir et une liste de contrôle pour l’insomnie et les réveils précoces.', cta: 'Lire le livre →', slug: 'deep-sleep-routine' },
        bloodTest: { icon: '🩸', title: 'Comprendre votre prise de sang — guide 30 minutes', desc: 'Un guide de 30 minutes pour savoir ce que disent vraiment les chiffres de votre bilan de santé.', cta: 'Lire le livre →', slug: 'blood-test-decoder' },
        career40: { icon: '🧭', title: 'Carrière & patrimoine après 40 ans', desc: 'Un guide pratique pour la reconversion en milieu de vie, le retour à l’emploi et la reconstruction du patrimoine avec de vrais chiffres.', cta: 'Lire le livre →', slug: 'career-40-reset' },
        zeroAd: { icon: '🏪', title: 'Fidèles sans publicité — 25 règles de psychologie du commerce', desc: '25 principes pour que les petits commerces créent des habitués sans budget publicitaire.', cta: 'Lire le livre →', slug: 'zero-ad-regulars' },
        burnoutReset: { icon: '🔋', title: 'Le reset burnout & fatigue en 21 jours', desc: 'Comment réinitialiser la fatigue chronique et le burnout en 21 jours quand le repos seul ne suffit plus.', cta: 'Lire le livre →', slug: 'burnout-reset-21' }
      }
    },
    ads: { label: 'AD', note: 'Publicité' },
    links: {
      gameok: 'https://korenart.kr/play/fr/',
      fortune: 'https://korenart.kr/play/fortune/fr/',
      storeHome: 'https://korenart.kr/store/en/',
      storeDetail: 'https://korenart.kr/store/p/en/{slug}.html'
    },
    pools: {
      r2: { base: ['gameok', 'calmBoundary'] },
      r3: {
        general: ['moneyLeaks', 'freeMoneyLeak', 'randomGame'],
        money: ['moneyLeaks', 'freeMoneyLeak', 'randomGame'],
        love: ['familyTalk', 'calmBoundary', 'randomGame'],
        health: ['healthAging', 'deepSleep', 'randomGame'],
        work: ['career40', 'zeroAd', 'randomGame']
      },
      dreamR2: ['gameok', 'calmBoundary'],
      dreamR3: {
        wealth: ['moneyLeaks', 'freeMoneyLeak', 'randomGame'],
        health: ['healthAging', 'deepSleep', 'randomGame'],
        love: ['familyTalk', 'calmBoundary', 'randomGame'],
        mind: ['burnoutReset', 'calmBoundary', 'randomGame'],
        life: ['moneyLeaks', 'healthAging', 'randomGame']
      }
    },
    luckyColors: ['Or', 'Cramoisi', 'Émeraude', 'Bleu nuit', 'Violet', 'Gris argenté', 'Corail', 'Bleu canard', 'Ambre', 'Rose', 'Ivoire', 'Indigo'],
    luckyHours: ['7–9 h', '9–11 h', '11–13 h', '13–15 h', '15–17 h', '19–21 h'],
    footer: {
      disclaimer: 'Cette lecture réunit symbolisme du tarot et interprétation des rêves pour votre référence et votre divertissement du jour. Elle ne garantit pas l’avenir — pour les décisions médicales, juridiques ou financières, consultez un professionnel qualifié.'
    }
  };
})(window);
