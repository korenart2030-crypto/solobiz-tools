window.BRAIN_I18N = {
  lang: "fr",
  htmlLang: "fr",
  locale: "fr_FR",
  meta: {
    title: "Test d’âge cérébral en 1 minute — mémoire, réflexes et calcul du quotidien (gratuit)",
    desc: "Découvrez votre âge cérébral en 1 minute : mémoire immédiate de 3→5 chiffres, jugement des couleurs et test de Stroop, puis 3 calculs du quotidien. Gros boutons, sans inscription, 100 % gratuit, rapport immédiat sur une page."
  },
  brand: { name: "Labo Âge Cérébral", sub: "DÉFI CERVEAU D’UNE MINUTE" },
  top: { store: "📚 Livres", play: "🎮 Jeux", themeAria: "Basculer clair/sombre", langAria: "Choisir la langue" },
  hero: {
    badge: "Test d’âge cérébral gratuit en 1 minute",
    h1: "Votre âge cérébral en 1 minute",
    sub: "Mémoire de 3–5 chiffres → pièges de couleurs → calcul du quotidien. Il suffit d’appuyer sur de gros boutons. Sans inscription, gratuit.",
    chips: ["Environ 1 minute", "Sans inscription", "Résultat immédiat", "Gros caractères · gros boutons"]
  },
  landing: {
    startBtn: "🧠 Lancer mon test d’âge cérébral",
    startMeta: "Environ 1 minute · gros boutons · sans inscription · 100 % gratuit",
    howTitle: "Comment ça se passe",
    how: [
      { t: "① Mémoire immédiate", d: "Échauffement à 3 chiffres → 5 chiffres → 3 positions. Regardez environ 4 secondes, puis tapez ce que vous avez vu." },
      { t: "② Jugement des couleurs", d: "2 questions d’échauffement, puis 4 pièges où le mot et la couleur de l’encre ne concordent pas." },
      { t: "③ Calcul du quotidien", d: "3 questions : courses, remise et suite de nombres. Un peu plus corsé à chaque fois." }
    ],
    note: "Conçu pour que les plus de 50 ans puissent simplement appuyer sans réfléchir. Chiffres, couleurs et questions sont régénérés à chaque partie. Le résultat est calculé uniquement sur cet appareil et n’est jamais envoyé."
  },
  s1: {
    ico: "🧠", step: "Étape 1", name: "Mémoire immédiate",
    introTitle: "Étape 1 · Mémoire immédiate",
    introDesc: "Mémorisez les chiffres et les positions des symboles qui apparaissent brièvement, puis tapez-les à l’identique. Trois manches : échauffement 3 chiffres → 5 chiffres → 3 positions. Appuyez sur le grand bouton quand vous êtes prêt.",
    ready: "Lancer la manche 1 — montrez-moi",
    roundTitle: ["Regardez bien ! Mémorisez ce nombre", "Cette fois 5 chiffres. Mémorisez-les", "Mémorisez les 3 cases avec des symboles"],
    roundInputTitle: ["Tapez les chiffres que vous venez de voir, dans l’ordre", "Tapez les 5 chiffres que vous venez de voir, dans l’ordre", "Tapez les 3 cases où se trouvaient les symboles"],
    roundSub: ["3 chiffres · échauffement", "5 chiffres · le vrai test", "3 cases sur 6"],
    roundOf: "Manche {i} / 3",
    watching: "Un instant… mémorisez",
    clear: "Effacer", del: "Effacer un chiffre",
    fbTitle: ["Résultat de la manche 1", "Résultat de la manche 2", "Résultat de la manche 3"],
    fbCorrect: "{n} bons chiffres",
    fbMem: "Réponse {ans} · la vôtre {mine}",
    fbPos: "Bonnes cases : {n} / 3",
    next: ["Vers la manche 2 →", "Vers la manche 3 →", "Vers l’étape 2 →"]
  },
  s2: {
    ico: "⚡", step: "Étape 2", name: "Jugement des couleurs",
    introTitle: "Étape 2 · Jugement des couleurs",
    introDesc: "Tapez la couleur demandée le plus vite possible. D’abord 2 questions d’échauffement, puis 4 pièges où le mot et la couleur de l’encre ne concordent pas. Sur les pièges, tapez la COULEUR de l’encre, pas le mot !",
    ready: "On commence",
    warm: "Tapez la couleur demandée, vite",
    stroop: "Ne lisez pas le mot — tapez la COULEUR de l’encre !",
    prompt: "Tapez {c} !",
    partWarm: "Échauffement", partStroop: "Piège de concentration",
    colors: { red: "rouge", blue: "bleu", green: "vert", yellow: "jaune" },
    good: "Correct !", bad: "Presque",
    trialOf: "{i} / 6",
    fbTitle: "Résultat de l’étape 2",
    fbLine: "Précision {acc} % · réaction moyenne {ms} ms",
    next: "Vers l’étape 3 →"
  },
  s3: {
    ico: "🧮", step: "Étape 3", name: "Calcul du quotidien",
    introTitle: "Étape 3 · Calcul du quotidien",
    introDesc: "3 questions : courses, une situation de la vie réelle et une suite de nombres. La question 1 est l’échauffement, la 2 le quotidien, la 3 la suite — un peu plus difficile à chaque fois. Calculez de tête, sans papier.",
    ready: "Voir les questions",
    kinds: ["Question d’échauffement", "Question du quotidien", "Question de suite"],
    qOf: "{i} / 3",
    whyLabel: "Calcul", correct: "Correct", wrong: "Presque",
    next: "Question suivante →", seeResult: "Voir mon résultat →",
    items: ["pain", "jus", "gâteau", "fromage", "café"],
    t: {
      mult: "Un {item} coûte {price}. Vous en achetez {n}. Combien au total ?",
      discount: "Votre {item} à {price} est remisé de {pct} %. Combien payez-vous ?",
      time: "Un bus part à {start} et met {mins} minutes. À quelle heure arrive-t-il ?",
      change: "Vous achetez un {item} à {price} et payez avec {bill}. Combien vous rend-on ?",
      pattern: "{seq} — quel nombre vient ensuite ?",
      why_mult: "{price} × {n} = {ans}",
      why_discount: "{pct} % de {price} = {off} de remise → {ans}",
      why_time: "{start} + {mins} min = {ans}",
      why_change: "{bill} − {price} = {ans}",
      why_arith: "L’écart augmente de {step} → {ans}",
      why_incr: "Les écarts augmentent de 1, 2, 3, 4, 5 → {ans}",
      why_double: "Chaque nombre double → {ans}",
      why_minus: "L’écart diminue de {step} → {ans}",
      why_alt: "Les écarts alternent {a}, {b}, {a}, {b} → {ans}"
    }
  },
  result: {
    kicker: "Rapport d’âge cérébral en 1 minute",
    title: "Votre âge cérébral",
    unit: "ans",
    topFmt: "Top {p} %",
    ageNote: "Un score de jeu ramené à 100 points par rapport à la moyenne des adultes.",
    summary: {
      b20: "Un cerveau qui n’a rien à envier à la plupart des vingtenaires. C’est rare — gardez les habitudes d’entretien des prescriptions ci-dessous.",
      b30: "Clair et vif. Mais laissez le point faible signalé dans les prescriptions et vous le sentirez d’ici trois ans.",
      b40: "Dans la moyenne. Votre quotidien est trop confortable pour votre cerveau — c’est le tournant.",
      b50: "Zone d’attention. La mémoire et la vitesse de calcul se ressentent d’abord dans la vie quotidienne. Commencez les prescriptions aujourd’hui.",
      b60: "Soyons francs : il est temps de muscler le cerveau et de faire un bilan de santé en même temps."
    },
    radarTitle: "Équilibre des 3 domaines",
    barsTitle: "Points par domaine (sur 100)",
    domains: { memory: "Mémoire", speed: "Réaction", logic: "Calcul" },
    detail: {
      memory: "{mem}/11 corrects",
      speed: "Réaction moy. {ms} ms · précision {acc} %",
      logic: "{log}/3 questions de calcul"
    },
    weakTag: "Point le plus faible", strongTag: "Point le plus fort", midTag: "Domaine solide", balTag: "Équilibré",
    rxTitle: "3 prescriptions franches pour votre cerveau",
    rxSub: "Pas de compliments creux. Nous pointons droit sur les points faibles révélés par vos chiffres, le plus faible d’abord.",
    rxNum: ["Prescription 1", "Prescription 2", "Prescription 3"],
    measured: "Ce que disent les chiffres", doToday: "À faire dès aujourd’hui",
    rx: {
      memory: {
        low: {
          t: "La mémoire vous freine — {mem} sur 11 corrects",
          why: "Vous avez perdu des chiffres vus quelques secondes avant. Avant d’accuser l’âge, la cause est l’habitude de regarder sans enregistrer.",
          how: "Dès aujourd’hui, dites à voix haute deux fois les numéros de téléphone et votre liste de 4 courses, puis notez-les. Chaque soir, rappelez-vous 3 choses achetées dans la journée (« rappeler trois »)."
        },
        mid: {
          t: "Mémoire correcte, mais vous enregistrez passivement — {mem} sur 11 corrects",
          why: "Les 3–5 chiffres ont tenu, mais les positions ont vacillé. Sans transformer l’information en image au moment de l’enregistrer, elle s’échappe vite.",
          how: "Coupez les nombres en deux blocs (ex. 384 / 71) et dessinez mentalement un trajet ou un nom de magasin comme une carte. 5 minutes de sudoku par jour."
        },
        high: {
          t: "Mémoire dans le haut du classement — {mem} sur 11 corrects",
          why: "Très vif. Mais ce niveau chute vite dès que vous arrêtez de l’utiliser.",
          how: "Chaque jour, choisissez un nouveau nombre de 4 à 6 chiffres et rappelez-le 10 minutes plus tard. La « nouveauté » protège le cerveau mieux que de répéter la même grille."
        }
      },
      speed: {
        low: {
          t: "La vitesse de réaction est nettement lente — moy. {ms} ms · précision {acc} %",
          why: "Vous avez surtout hésité quand le mot et la couleur ne concordaient pas. Dans la vie, c’est risqué pour les décisions rapides comme les virements ou les appels frauduleux.",
          how: "Marchez d’un bon pas 10 minutes par jour (5 jours sur 7). Chaque matin, nommez 3 couleurs que vous voyez avant de toucher quoi que ce soit. Avant chaque bouton « confirmer », comptez toujours jusqu’à 3."
        },
        mid: {
          t: "Vitesse de réaction dans la moyenne — moy. {ms} ms · précision {acc} %",
          why: "Les couleurs simples étaient rapides, mais les 4 pièges ont séparé vitesse et exactitude. Être rapide et se précipiter, ce n’est pas pareil.",
          how: "Une fois par jour, réglez un minuteur de 60 secondes et jouez au sudoku ou au calcul mental. Avant de conduire ou de retirer de l’argent, arrêtez-vous 3 secondes : « est-ce que je me presse ? »"
        },
        high: {
          t: "Vitesse de réaction excellente — moy. {ms} ms · précision {acc} %",
          why: "Rapide et juste même sur les pièges. Cette vitesse dépend du mouvement et du sommeil : soignez votre forme.",
          how: "3 fois par semaine, marchez 30 minutes en comptant à rebours de 100 par 7 (100, 93, 86…). Gardez le réflexe de vérifier après une décision rapide."
        }
      },
      logic: {
        low: {
          t: "Plus d’une erreur en calcul du quotidien — {log} sur 3",
          why: "Remises, pourcentages et suites vous ont bloqué sans papier. Une erreur de calcul est le chemin le plus court pour perdre de l’argent en courses et en contrats.",
          how: "Pour une remise, calculez d’abord 10 % du prix (ex. 10 % de 80 € → 8 €). Pour les contrats et impôts, pas de calcul de tête — écrivez d’abord."
        },
        mid: {
          t: "Calcul du quotidien correct — {log} sur 3",
          why: "Les bases étaient là, mais pourcentage et suite ont coincé une fois. Il manquait une ligne : écrire les écarts dans l’ordre.",
          how: "Ce soir, additionnez à la main 3 lignes de vos dépenses. Pour les remises, découpez : « 10 % d’abord, puis multiplier ». Une suite de nombres par jour."
        },
        high: {
          t: "Calcul du quotidien dans le haut du classement — {log} sur 3",
          why: "Remises et suites toutes justes. Pour en profiter, surveillez seulement l’habitude de bien calculer sans vérifier.",
          how: "Vérifiez une seconde fois, autrement, les chiffres des papiers financiers et fiscaux. Une fois par semaine, faites le bilan de vos dépenses et expliquez la tendance à voix haute."
        }
      }
    },
    retake: "Refaire le test",
    medNote: "Ce résultat n’est pas un diagnostic médical. Si vous remarquez des oublis au quotidien, consultez un médecin pour un bilan."
  },
  share: {
    title: "Partager votre résultat",
    btn: "📋 Partager mon résultat",
    previewLabel: "Voici ce qui sera copié",
    copied: "Copié ! Collez-le dans la discussion familiale.",
    failed: "Fenêtre de partage ouverte. Si la copie échoue, appuyez longuement sur le texte ci-dessus.",
    again: "Copié ✓",
    text: "🧠 Mon âge cérébral : {age} ans (top {top} %)\nMémoire {m} · Réaction {s} · Calcul du quotidien {l}\nFaites le test gratuit de 1 minute → {url}"
  },
  challenge: {
    title: "🔥 Un cran plus haut : le défi cerveau avancé",
    desc: "Facultatif. Si votre score vous laisse sur votre faim, offrez 5 minutes de plus à votre cerveau avec des jeux gratuits de sudoku, mémoire et calcul mental.",
    btn: "Essayer les jeux cérébraux avancés →",
    note: "Facultatif · gratuit, sans inscription"
  },
  ad: { topLabel: "AD · Publicité", recLabel: "GRATUIT · RECOMMANDÉ", topPh: "Espace publicitaire" },
  rec: {
    title: "À voir ensuite",
    ranks: ["Choix n°1", "N°2", "N°3"],
    games: { ico: "🧩", title: "Jeux cérébraux gratuits", desc: "Sudoku, mémoire, calcul mental et puzzle de cartes — gratuits, sans inscription", cta: "Jouer maintenant →", bookCta: "📖 Livres santé et longévité →" },
    fortune: { ico: "🔮", title: "Tarot, rêves et destin du jour", desc: "Horoscope du jour, dictionnaire des rêves et analyse astrologique — gratuit", cta: "Voir l’horoscope du jour →" },
    money: { ico: "💸", title: "Bilan impôts et argent en 30 secondes", desc: "L’argent qu’on perd faute d’information — à vérifier d’abord", cta: "Ouvrir le bilan de 30 secondes →" }
  },
  footer: {
    disclaimer: "Ce test est un jeu d’entraînement cérébral, pas un diagnostic médical.",
    privacy: "Les résultats sont calculés uniquement sur cet appareil et jamais envoyés à un serveur."
  }
};
