/* Deutsch — Mondlicht-Tarot & Traumdeutung (2026-12-21) */
(function (g) {
  g.TAROT_I18N = g.TAROT_I18N || {};
  g.TAROT_I18N.de = {
    lang: 'de', htmlLang: 'de', dateLocale: 'de-DE',
    meta: {
      title: 'Mondlicht-Tarot & Traumdeutung — Kostenlos 3 Tarotkarten ziehen & 36 Träume',
      desc: 'Thema wählen, drei Karten antippen und sofort eine einseitige Lesung erhalten. Den Traum der letzten Nacht in einem Tipp nachschlagen — 36 Träume mit Glücksindex sowie Geld-, Gesundheits- und Beziehungsdeutung. Kostenlos, ohne Anmeldung.'
    },
    brand: { name: 'Mondlicht-Tarot', sub: 'Tarot 3 Karten · Traumdeutung' },
    nav: { store: '📚 Kostenloser Buchladen', play: '🎮 Kostenlose Spiele', lang: 'Sprache' },
    tabs: { tarot: '🔮 Tarot: 3 Karten ziehen', tarotSub: 'Thema wählen, 3 Karten tippen', dream: '🌙 Traumdeutung', dreamSub: 'Ein Traumsymbol antippen' },
    tarot: {
      tabLabel: 'Tarot: 3 Karten ziehen',
      step1Title: 'Schritt 1 · Wozu möchtest du etwas wissen?',
      step1Sub: 'Tippe auf einen großen Knopf. Danach wählst du drei Karten – das ist alles.',
      topics: [
        { id: 'general', icon: '🌞', label: 'Heute insgesamt', hint: 'Die Energie des ganzen Tages',
          verdicts: { low: 'Heute ist nicht der Tag für neue Vorhaben – ordne den Ablauf und gönn deinem Körper Ruhe.', mid: 'Die Hälfte läuft nach deinem Willen, die andere Hälfte hängt vom Timing ab. Große Entscheidungen lieber einen Augenblick aufschieben.', high: 'Heute bringt Engagement auch Ergebnisse. Erledige eine Sache, die du lange aufgeschoben hast.' } },
        { id: 'money', icon: '💰', label: 'Geld & Finanzen', hint: 'Was hereinkommt und hinausgeht',
          verdicts: { low: 'Heute kostet jeder Griff zur Geldbörse Geld. Warte mit der Zahlung einen Tag.', mid: 'Es kommt Geld herein, aber es geht genauso schnell wieder hinaus. Prüfe zuerst die Fixkosten.', high: 'Die Finanzen sind heute offen. Verhandeln, Abrechnen und Forderungen eintreiben gelingt.' } },
        { id: 'love', icon: '💞', label: 'Liebe & Familie', hint: 'Partner, Ehepartner und Familie',
          verdicts: { low: 'Ein Satz kann schnell zum Missverständnis werden. Wenn Gefühle hochkochen, die Antwort ruhen lassen.', mid: 'Im Alltag läuft es ruhig, aber wer zuerst auf den anderen zugeht, gewinnt heute. Ein kurzes Lebenszeichen ist dein bester Zug.', high: 'Die Herzen sind heute im Einklang. Gute Zeit für Geständnisse, Versöhnung und Familientreffen.' } },
        { id: 'health', icon: '🫀', label: 'Gesundheit', hint: 'Körper, Schlaf und Energie',
          verdicts: { low: 'Ignoriere die Müdigkeitssignale deines Körpers nicht. Heute ist frühes Schlafengehen das beste Rezept.', mid: 'Du bist in Ordnung, aber ein Zuviel kostet dich morgen. Wasser und Dehnübungen in Reichweite halten.', high: 'Die Energie steigt heute. Ein guter Tag, um einen Spaziergang oder leichtes Training zu beginnen.' } },
        { id: 'work', icon: '💼', label: 'Arbeit & Beruf', hint: 'Job, Kunden und geschäftliches Glück',
          verdicts: { low: 'Heute heißt es verteidigen, nicht expandieren. Unterlagen und Zahlen doppelt prüfen und das Unterschreiben verschieben.', mid: 'Die Arbeit läuft, aber die Menschen sind die Variable. Jede Zusage und jeden Termin schriftlich festhalten.', high: 'Arbeit und Geschäft kommen heute in Fahrt. Angebote, Meetings und Verkauf bringen gute Ergebnisse.' } }
      ],
      step2Title: 'Schritt 2 · Wähle die drei Karten, die dich anziehen',
      step2Sub: 'Tippe auf drei der fünf Karten unten. Jede dreht sich um und öffnet deine Lesung.',
      cardSelectAria: 'Karte {n} umdrehen',
      pickCount: '{n} / 3 gewählt',
      building: 'Deine Lesung wird erstellt…',
      soundOn: '🔊 Ton an', soundOff: '🔇 Ton aus',
      reshuffle: '🔄 Neu mischen', backToTopic: '← Anderes Thema wählen',
      upright: 'Aufrecht', reversed: 'Umgekehrt',
      reportKicker: 'Deine Tarot-Lesung für heute', reportTitle: '{topic} — Deine Tarot-Lesung für heute',
      overallLabel: 'Glücksindex heute', overallOutOf: '/ 100', scoreAria: 'Glücksindex heute: {n} von 100',
      bandLabel: { low: 'Ein Tag zur Vorsicht', mid: 'Ein ruhiger Tag', high: 'Guter Lauf' },
      cardsDiagramTitle: 'Deine drei Karten', positions: ['Wo du jetzt stehst', 'Wohin es läuft', 'Rat für heute'], positionsShort: ['Jetzt', 'Lauf', 'Rat'],
      aspectsTitle: 'Energie nach Bereichen', aspectLabels: ['Geld', 'Gesundheit', 'Liebe & Familie', 'Arbeit & Beruf'],
      interpTitle: 'Deutung Karte für Karte', bluntTitle: 'Die klaren Warnungen',
      luckyTitle: 'Glück für heute', luckyColor: 'Glücksfarbe', luckyTime: 'Glücksstunden', luckyNumber: 'Glückszahl',
      avoidTitle: 'Heute besser meiden', doTitle: 'Heute gleich ausprobieren',
      redraw: '🔄 Von vorn beginnen', print: '🖨️ Drucken · PDF speichern',
      topicBlunt: {
        general: ['Ohne Plan einfach drauflos – am Abend bereust du etwas. Wähle zuerst eine Sache.', 'Nur weil dir gut ist, keine Termine drauflegen. Eine Sache richtig erledigt reicht heute.', 'Alles Ja zu jedem Gefallen schiebt deine eigene Arbeit nach hinten.'],
        money: ['Impulskäufe, Abo-Verlängerungen und Geldleihen an Freunde sind heute die drei Lecks.', 'Versprechen mit toller Rendite, ohne nachzufragen: erst kommt der Verlust. Prüfe, bevor du vertraust.', 'Nur weil Bargeld zu sehen ist, kannst du es noch lange nicht ausgeben. Lass die Notreserve in Ruhe.'],
        love: ['Auf eine ungelesene Nachricht wütend zu antworten schadet nur der Beziehung.', 'Beurteile die Worte des anderen nicht nach deinem Maßstab. Eine Rückfrage verhindert die meisten Missverständnisse.', 'Auch in der Familie: über Geld erst mit Zahlen, dann mit Gefühlen sprechen.'],
        health: ['Koffein, Snacks und Alkohol am späten Abend lagern sich heute im Körper an.', 'Verschiebe eine Vorsorge nicht, nur weil nichts weh tut. Blutdruck und Blutzucker lohnen jetzt einen Blick.', 'Ein stetiger Spaziergang schlägt heute ein hartes Training.'],
        work: ['Termine und Sätze nur mündlich werden später zum Streit. Halte sie schriftlich fest.', 'Sende nie eine E-Mail im Zorn. Speichere den Entwurf und lies morgen noch einmal.', 'Lies den Vertrag, den du heute unterschreibst, bis zur kleinsten Klausel.']
      },
      topicDos: {
        general: ['Wähle eine Sache, die heute fertig werden muss, und erledige sie zuerst.', 'Schreib dem einen Kontakt, an den du den ganzen Tag gedacht hast, eine kurze Nachricht.'],
        money: ['Prüfe in drei Minuten Fixkosten und Abos. Ein oder zwei Lecks werden sichtbar.', 'Schreib die Ausgabe in dein Budget, bevor du mit der Karte entscheidest.'],
        love: ['Sag oder schreib eine Sache, für die du dankbar warst.', 'Ist ein Thema hitzig, heute nicht ansprechen. Morgen wieder reden.'],
        health: ['Trink zuerst ein Glas Wasser und geh dann 10 Minuten.', 'Leg das Handy eine Stunde vor dem Schlafengehen weg.'],
        work: ['Schreib vor einem wichtigen Termin dein Tagesziel in einem Satz auf.', 'Wenn du Nein sagen musst, sag es heute höflich, statt es aufzuschieben.']
      },
      topicAvoid: {
        general: ['Zu viele Entscheidungen am frühen Tag', 'Schweres Essen spät am Abend', 'Sich in anderer Leute Angelegenheiten drängen'],
        money: ['Impulskäufe', 'Abos verlängern', 'Bitten um Bürgschaft oder Kredit beantworten'],
        love: ['Wütende Antworten', 'Alte Geschichten hervorholen', 'Zu spät zum Termin kommen'],
        health: ['Zu viel Koffein', 'Späte Snacks', 'Übertriebenes Sportpensum'],
        work: ['Nur mündliche Zusagen', 'E-Mails im Zorn senden', 'Vertrag nur überfliegen']
      }
    },
    dream: {
      tabLabel: 'Traumdeutung', title: 'Traumdeutung', sub: 'Ein Tipp auf ein Symbol, und die Deutung erscheint sofort. Du kannst auch suchen.',
      searchPh: 'Traum suchen (z. B. Schlange, Schwein, Wasser)', searchBtn: 'Suchen', searchAria: 'Träume suchen',
      cats: { all: 'Alle', wealth: 'Geld & Glück', health: 'Gesundheit', love: 'Liebe & Familie', mind: 'Seele & Gefühle', life: 'Leben & Zeichen' },
      tapHint: 'Ein Tipp auf ein Symbol öffnet die Deutung.', noResult: 'Kein Traum passt dazu. Versuch ein anderes Wort oder tippe auf einen der beliebten Träume unten.',
      resultCount: '{n} Träume', reportKicker: 'Traumdeutung',
      gaugeTitle: 'Guter Traum · Vorsicht-Traum-Index', goodLabel: 'Guter Traum', neutralLabel: 'Gemischter Traum', cautionLabel: 'Vorsicht-Traum', scoreOutOf: '/ 100',
      aspectTitle: 'Index nach Bereichen', aspects: ['Geld', 'Gesundheit', 'Beziehungen'],
      summaryTitle: 'Kernaussage', wealthTitle: 'Geld', healthTitle: 'Gesundheit', relationTitle: 'Beziehungen',
      bluntTitle: 'Klartext', tipTitle: 'Heute ausprobieren', warnTitle: 'Darauf achten', relatedTitle: 'Verwandte Träume',
      luckyColor: 'Glücksfarbe', luckyTime: 'Glücksstunden', luckyNumber: 'Glückszahl', back: '← Zurück zu den Träumen', print: '🖨️ Drucken · PDF speichern'
    },
    rec: {
      sectionTitle: 'Weiter — Rang 1 → 2 → 3', sectionSub: 'Zuerst der genaue Treffer, dann etwas Ähnliches, dann eine neue Neugier – damit du nicht auf einer Seite stehen bleibst.',
      adLabel: 'KOSTENLOS EMPFOHLEN', affiliateLabel: 'PARTNERSERVICE', subscribeBtn: '✨ Ohne Werbung',
      rankLabels: ['#1 · Bester Treffer', '#2 · Ähnliche Wahl', '#3 · Neue Neugier'],
      pool: {
        fortune: { icon: '🔮', title: 'Dein kostenloses Vier-Säulen-Horoskop', desc: 'Geburtsdatum eingeben und Horoskop für heute, 2026–2027 und das ganze Leben samt Geburtsdiagramm kostenlos erhalten.', cta: 'Horoskop ansehen →' },
        gameok: { icon: '🎮', title: '1 Minute Kopf & Geist auffrischen — kostenlose Spiele', desc: 'Denken kurz beiseitelegen und mit Sudoku, Schach oder Kartenspielen entspannen. Kostenlos.', cta: 'Kostenlos spielen →' },
        calmBoundary: { icon: '🃏', title: 'Ruhige Grenzen — 25 Sätze für schwierige Menschen', desc: 'Alltagspsychologie für unhöfliche Kunden, schwierige Bitten und emotionalen Kraftverlust.', cta: 'Zum Buch →', slug: 'calm-boundary' },
        familyTalk: { icon: '💬', title: '24 Wege, ohne Familienstreit zu reden', desc: '24 Arten, dasselbe zu sagen, ohne dass es zu Hause zum Streit wird.', cta: 'Zum Buch →', slug: 'family-talk-24' },
        dream: { icon: '🌙', title: 'Neugierig auf den Traum der letzten Nacht? — Traumdeutung', desc: '36 Träume – Schwein, Schlange, Wasser, Feuer, Vorfahren und mehr – mit Gut/Vorsicht-Index in einem Tipp.', cta: 'Zur Traumdeutung →', anchor: 'dream' },
        tarot: { icon: '🔮', title: 'Die 3 Tarotkarten von heute', desc: 'Thema wählen, drei Karten tippen und die Lesung für heute sofort erhalten.', cta: 'Karten ziehen →', anchor: 'tarot' },
        randomGame: { icon: '🎲', title: 'Beliebtes kostenloses Spiel heute', desc: 'Eine Minute Pause mit einem Spiel, das gerade viele auf spielen.', cta: 'Spiel starten →' },
        moneyLeaks: { icon: '💸', title: '33 stille Geldlecks', desc: 'Abos, Gebühren und Gewohnheitsausgaben – die praktische Liste, um Geld zu finden und zu stopfen, das jeden Monat entweicht.', cta: 'Zum Buch →', slug: 'money-leaks' },
        freeMoneyLeak: { icon: '🧾', title: '[KOSTENLOS] 3-Minuten-Check für Fixkosten & Abos + Sparrechner', desc: 'Monatliche Fixkosten und Abos in drei Minuten prüfen und sieh, wie viel du sparen kannst.', cta: 'Gratis prüfen →', slug: 'free-money-leak-kit' },
        comicMoney: { icon: '🗯️', title: 'Gehalt entkommen – Praxis-Webtoon, Folgen 1–10', desc: 'Ein kostenloser Webtoon (Folgen 1–4 gratis), der durch Fixkosten, Abos und Steuerfallen führt.', cta: 'Zum Webtoon →', slug: 'comic-money-escape' },
        healthAging: { icon: '🌿', title: 'Langsam altern — Muskeln, Blutzucker, Schlaf & Entzündung', desc: 'Die Übungs-, Ess- und Schlafroutinen, die das Altern bremsen, in einem Leitfaden.', cta: 'Zum Buch →', slug: 'health-aging' },
        deepSleep: { icon: '😴', title: 'Die 20-Minuten-Abendroutine für tiefen Schlaf', desc: 'Abendroutine und Schlafcheckliste für Schlaflosigkeit und frühes Aufwachen.', cta: 'Zum Buch →', slug: 'deep-sleep-routine' },
        bloodTest: { icon: '🩸', title: 'Blutwerte verstehen — 30-Minuten-Leitfaden', desc: 'Ein 30-Minuten-Leitfaden, was die Zahlen auf deinem Vorsorgeblatt wirklich bedeuten.', cta: 'Zum Buch →', slug: 'blood-test-decoder' },
        career40: { icon: '🧭', title: 'Karriere & Vermögen mit 40+ neu ordnen', desc: 'Ein praktischer Leitfaden für Berufswechsel in der Lebensmitte, Wiedereinstieg und Vermögensaufbau mit echten Zahlen.', cta: 'Zum Buch →', slug: 'career-40-reset' },
        zeroAd: { icon: '🏪', title: 'Null-Werbe-Stammkunden — 25 Regeln der Ladenpsychologie', desc: '25 Prinzipien, mit denen kleine Läden ohne Werbebudget Stammkunden aufbauen.', cta: 'Zum Buch →', slug: 'zero-ad-regulars' },
        burnoutReset: { icon: '🔋', title: 'Der 21-Tage-Burnout- & Erschöpfungs-Reset', desc: 'Wie du chronische Müdigkeit und Burnout in 21 Tagen zurücksetzt, wenn Ausruhen allein nicht mehr hilft.', cta: 'Zum Buch →', slug: 'burnout-reset-21' }
      }
    },
    ads: { label: 'AD', note: 'Anzeige' },
    links: {
      gameok: 'https://korenart.kr/play/de/',
      fortune: 'https://korenart.kr/play/fortune/de/',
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
    luckyColors: ['Gold', 'Karminrot', 'Smaragd', 'Nachtblau', 'Violett', 'Silbergrau', 'Koralle', 'Petrol', 'Bernstein', 'Rosé', 'Elfenbein', 'Indigo'],
    luckyHours: ['7–9 Uhr', '9–11 Uhr', '11–13 Uhr', '13–15 Uhr', '15–17 Uhr', '19–21 Uhr'],
    footer: {
      disclaimer: 'Diese Lesung fasst traditionelle Tarotsymbolik und Traumdeutung zur Information und Unterhaltung für heute zusammen. Die Lesung garantiert keine Zukunft – bei medizinischen, rechtlichen oder finanziellen Fragen wende dich bitte an Fachleute.'
    }
  };
})(window);
