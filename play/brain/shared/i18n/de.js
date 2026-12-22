window.BRAIN_I18N = {
  lang: "de",
  htmlLang: "de",
  locale: "de_DE",
  meta: {
    title: "Gehirnalter-Test in 1 Minute — Gedächtnis, Reaktion & Alltagsrechnen (kostenlos)",
    desc: "In 1 Minute erfahren Sie Ihr Gehirnalter: 3→5-stelliges Kurzzeitgedächtnis, Farb- und Stroop-Reaktionstest sowie 3 Alltagsrechenaufgaben. Große Buttons, keine Anmeldung, 100 % kostenlos, sofortiger Bericht auf einer Seite."
  },
  brand: { name: "Gehirnalter-Labor", sub: "1-MINUTEN-DENKCHECK" },
  top: { store: "📚 Bücher", play: "🎮 Spiele", themeAria: "Hell/Dunkel umschalten", langAria: "Sprache wählen" },
  hero: {
    badge: "Kostenloser Gehirnalter-Test in 1 Minute",
    h1: "Ihr Gehirnalter in 1 Minute",
    sub: "3–5 Ziffern merken → Farb-Falle → Alltagsrechnen. Einfach große Buttons tippen. Keine Anmeldung, kostenlos.",
    chips: ["Ca. 1 Minute", "Keine Anmeldung", "Ergebnis sofort", "Große Schrift · große Buttons"]
  },
  landing: {
    startBtn: "🧠 Gehirnalter-Test jetzt starten",
    startMeta: "Ca. 1 Minute · große Buttons · keine Anmeldung · 100 % kostenlos",
    howTitle: "So läuft es ab",
    how: [
      { t: "① Kurzzeitgedächtnis", d: "Aufwärmen mit 3 Ziffern → 5 Ziffern → 3 Positionen. Etwa 4 Sekunden ansehen, dann nachtippen." },
      { t: "② Farb-Urteil", d: "2 Aufwärm-Fragen, dann 4 Fangfragen, bei denen Wort und Schriftfarbe nicht zusammenpassen." },
      { t: "③ Alltagsrechnen", d: "3 Fragen: Einkauf, Rabatt und Zahlenmuster. Mit jeder Frage ein wenig kniffliger." }
    ],
    note: "Gemacht, damit auch über 50-Jährige einfach tippen können. Zahlen, Farben und Fragen werden bei jedem Durchlauf neu erzeugt. Das Ergebnis wird nur auf diesem Gerät berechnet und nirgendwohin gesendet."
  },
  s1: {
    ico: "🧠", step: "Stufe 1", name: "Kurzzeitgedächtnis",
    introTitle: "Stufe 1 · Kurzzeitgedächtnis",
    introDesc: "Merken Sie sich die Zahlen und Symbol-Positionen, die kurz auf dem Bildschirm erscheinen, und tippen Sie sie dann genauso ein. Drei Runden: 3 Ziffern zum Aufwärmen → 5 Ziffern → 3 Positionen. Drücken Sie den großen Button, wenn Sie bereit sind.",
    ready: "Runde 1 starten — zeigen",
    roundTitle: ["Gut aufpassen! Merken Sie sich diese Zahl", "Jetzt 5 Ziffern. Gut merken", "Die 3 Felder mit den Symbolen merken"],
    roundInputTitle: ["Tippen Sie die gerade gesehenen Ziffern der Reihe nach", "Tippen Sie die 5 Ziffern der Reihe nach", "Tippen Sie die 3 Felder, in denen Symbole waren"],
    roundSub: ["3 Ziffern · Aufwärmen", "5 Ziffern · der echte Test", "3 von 6 Feldern"],
    roundOf: "Runde {i} / 3",
    watching: "Kurz warten… gut merken",
    clear: "Löschen", del: "Eine Ziffer löschen",
    fbTitle: ["Ergebnis Runde 1", "Ergebnis Runde 2", "Ergebnis Runde 3"],
    fbCorrect: "{n} richtig",
    fbMem: "Lösung {ans} · Ihre Eingabe {mine}",
    fbPos: "Richtige Felder: {n} / 3",
    next: ["Zu Runde 2 →", "Zu Runde 3 →", "Weiter zu Stufe 2 →"]
  },
  s2: {
    ico: "⚡", step: "Stufe 2", name: "Farb-Urteil",
    introTitle: "Stufe 2 · Farb-Urteil",
    introDesc: "Tippen Sie die genannte Farbe so schnell wie möglich. Zuerst 2 Aufwärm-Fragen, dann 4 Fangfragen, bei denen das Wort und seine Schriftfarbe nicht zusammenpassen. Bei den Fangfragen tippen Sie die FARBE der Schrift, nicht das Wort!",
    ready: "Los geht’s",
    warm: "Tippen Sie die genannte Farbe, schnell",
    stroop: "Nicht das Wort lesen — die FARBE der Schrift tippen!",
    prompt: "Tippen Sie {c}!",
    partWarm: "Aufwärmen", partStroop: "Konzentrationsfalle",
    colors: { red: "Rot", blue: "Blau", green: "Grün", yellow: "Gelb" },
    good: "Richtig!", bad: "Knapp daneben",
    trialOf: "{i} / 6",
    fbTitle: "Ergebnis Stufe 2",
    fbLine: "Genauigkeit {acc} % · mittlere Reaktion {ms} ms",
    next: "Weiter zu Stufe 3 →"
  },
  s3: {
    ico: "🧮", step: "Stufe 3", name: "Alltagsrechnen",
    introTitle: "Stufe 3 · Alltagsrechnen",
    introDesc: "3 Fragen: Einkauf, eine Alltagsaufgabe und ein Zahlenmuster. Frage 1 ist Aufwärmen, 2 ist Alltag, 3 ist Muster — Stück für Stück etwas schwerer. Rechnen Sie im Kopf, ohne Papier.",
    ready: "Fragen zeigen",
    kinds: ["Aufwärm-Frage", "Alltags-Frage", "Muster-Frage"],
    qOf: "{i} / 3",
    whyLabel: "Rechenweg", correct: "Richtig", wrong: "Knapp daneben",
    next: "Nächste Frage →", seeResult: "Ergebnis ansehen →",
    items: ["Brot", "Apfel", "Saft", "Käse", "Ei"],
    t: {
      mult: "{item}: {price} pro Stück. Sie kaufen {n} Stück. Wie viel zusammen?",
      discount: "Ein {item} für {price} ist um {pct} % reduziert. Wie viel zahlen Sie?",
      time: "Ein Bus fährt um {start} ab und braucht {mins} Minuten. Wann kommt er an?",
      change: "Sie kaufen ein {item} für {price} und zahlen mit {bill}. Wie viel Wechselgeld bekommen Sie?",
      pattern: "{seq} — welche Zahl kommt als Nächstes?",
      why_mult: "{price} × {n} = {ans}",
      why_discount: "{pct} % von {price} = {off} Rabatt → {ans}",
      why_time: "{start} + {mins} Min. = {ans}",
      why_change: "{bill} − {price} = {ans}",
      why_arith: "Der Abstand wächst um {step} → {ans}",
      why_incr: "Die Abstände wachsen um 1, 2, 3, 4, 5 → {ans}",
      why_double: "Jede Zahl verdoppelt sich → {ans}",
      why_minus: "Der Abstand schrumpft um {step} → {ans}",
      why_alt: "Die Abst\u00e4nde wechseln {a}, {b}, {a}, {b} → {ans}"
    }
  },
  result: {
    kicker: "1-Minuten-Gehirnalter-Bericht",
    title: "Ihr Gehirnalter",
    unit: "Jahre",
    topFmt: "Top {p} %",
    ageNote: "Ein Spielwert, der am Durchschnitt der Erwachsenen auf 100 Punkte skaliert ist.",
    summary: {
      b20: "Ein Kopf wie bei den meisten Zwanzigjährigen. Das ist selten — behalten Sie die Gewohnheiten aus den Empfehlungen unten bei.",
      b30: "Klar und wach. Doch wenn Sie die schwache Stelle aus den Empfehlungen liegen lassen, spüren Sie es innerhalb von drei Jahren.",
      b40: "Mittelfeld. Ihr Alltag ist zu bequem für Ihr Gehirn — jetzt ist der Wendepunkt.",
      b50: "Warnzone. Gedächtnis und Rechengeschwindigkeit merkt man zuerst im Alltag. Starten Sie die Empfehlungen heute.",
      b60: "Ganz offen: Jetzt ist die Zeit, Gehirntraining und eine Gesundheitsuntersuchung zugleich anzugehen."
    },
    radarTitle: "Balance der 3 Bereiche",
    barsTitle: "Punkte je Bereich (von 100)",
    domains: { memory: "Gedächtnis", speed: "Reaktion", logic: "Rechnen" },
    detail: {
      memory: "{mem}/11 richtig",
      speed: "Ø Reaktion {ms} ms · Genauigkeit {acc} %",
      logic: "{log}/3 Rechenfragen"
    },
    weakTag: "Schwächster Bereich", strongTag: "Stärkster Bereich", midTag: "Solider Bereich", balTag: "Ausgeglichen",
    rxTitle: "3 klare Empfehlungen für Ihr Gehirn",
    rxSub: "Kein leeres Lob. Wir zeigen direkt auf die schwachen Stellen, die Ihre Zahlen verraten — die schwächste zuerst.",
    rxNum: ["Empfehlung 1", "Empfehlung 2", "Empfehlung 3"],
    measured: "Was die Zahlen sagen", doToday: "Heute tun",
    rx: {
      memory: {
        low: {
          t: "Das Gedächtnis bremst Sie — {mem} von 11 richtig",
          why: "Sie haben gerade gesehene Ziffern in Sekunden verloren. Bevor Sie das Alter verantwortlich machen: Die Ursache ist die Gewohnheit, nur zu schauen und nicht abzuspeichern.",
          how: "Sagen Sie ab heute Telefonnummern und Ihre 4 Einkaufsposten zweimal laut, dann schreiben Sie sie auf. Erinnern Sie sich jeden Abend an 3 Dinge, die Sie heute gekauft haben („Drei zurückholen“)."
        },
        mid: {
          t: "Gedächtnis geht so, aber Sie speichern passiv — {mem} von 11 richtig",
          why: "3–5 Ziffern hielten, bei den Positionen wackelte es. Wer beim Abspeichern kein Bild daraus macht, vergisst schnell wieder.",
          how: "Teilen Sie Zahlen in zwei Blöcke (z. B. 384 / 71) und malen Sie Wege oder Ladenname als Karte im Kopf. Täglich 5 Minuten Sudoku."
        },
        high: {
          t: "Gedächtnis in der Spitzengruppe — {mem} von 11 richtig",
          why: "Sehr wach. Dieses Niveau fällt aber schnell, sobald Sie aufhören, es zu nutzen.",
          how: "Nehmen Sie sich täglich eine neue 4–6-stellige Zahl vor und rufen Sie sie nach 10 Minuten ab. „Neues“ schützt das Gehirn besser als dasselbe Rätsel zu wiederholen."
        }
      },
      speed: {
        low: {
          t: "Die Reaktionsgeschwindigkeit ist deutlich langsam — Ø {ms} ms · Genauigkeit {acc} %",
          why: "Am meisten stockten Sie, wenn Wort und Farbe nicht passten. Im Alltag wird das bei schnellen Entscheidungen wie Überweisungen oder Betrugsanrufen riskant.",
          how: "Täglich 10 Minuten zügig gehen (5 Tage pro Woche). Morgens erst 3 Farben laut nennen, die Sie sehen. Vor jedem „Bestätigen“-Button immer bis 3 zählen."
        },
        mid: {
          t: "Reaktionsgeschwindigkeit im Mittelfeld — Ø {ms} ms · Genauigkeit {acc} %",
          why: "Einfache Farben waren schnell, doch die 4 Fangfragen trennten Tempo und Treffer. Schnell richtig und hastig sind nicht dasselbe.",
          how: "Einmal täglich 60 Sekunden Timer stellen und Sudoku oder Kopfrechnen spielen. Vor dem Autofahren oder Geldabheben 3 Sekunden innehalten: „Bin ich gerade in Eile?“"
        },
        high: {
          t: "Reaktionsgeschwindigkeit stark — Ø {ms} ms · Genauigkeit {acc} %",
          why: "Auch bei den Fangfragen schnell und genau. Diese Geschwindigkeit hängt an Bewegung und Schlaf — achten Sie auf Ihr Befinden.",
          how: "3-mal pro Woche 30 Minuten gehen und dabei von 100 in 7er-Schritten rückwärts zählen (100, 93, 86 …). Die Gewohnheit „nach schneller Entscheidung prüfen“ beibehalten."
        }
      },
      logic: {
        low: {
          t: "Beim Alltagsrechnen mehr als eine Frage falsch — {log} von 3",
          why: "Bei Rabatt, Prozent und Mustern kamen Sie ohne Papier ins Stocken. Rechenfehler sind der schnellste Weg, beim Einkaufen und bei Verträgen Geld zu verlieren.",
          how: "Rechnen Sie beim Einkaufen zuerst 10 % des Preises aus (z. B. 10 % von 80 € → 8 €). Vertrags- und Steuerzahlen nie im Kopf — erst aufschreiben."
        },
        mid: {
          t: "Alltagsrechnen solide — {log} von 3",
          why: "Die Grundrechnung saß, bei Prozent und Muster hakte es einmal. Es fehlte eine Zeile: die Abstände der Reihe nach aufschreiben.",
          how: "Addieren Sie heute Abend 3 Zeilen Ihrer Ausgaben von Hand. Bei Rabatten erst „10 % rechnen, dann mal“ — in Schritten. Täglich ein Zahlenmuster lösen."
        },
        high: {
          t: "Alltagsrechnen in der Spitzengruppe — {log} von 3",
          why: "Rabatt und Muster beide korrekt. Um dieses Können zu nutzen, achten Sie nur auf die Gewohnheit, richtig zu rechnen und nicht zu prüfen.",
          how: "Prüfen Sie Zahlen auf Finanz- und Steuerpapieren ein zweites Mal auf anderem Weg. Einmal pro Woche Ausgaben zusammenrechnen und den Verlauf laut erklären."
        }
      }
    },
    retake: "Test wiederholen",
    medNote: "Dieses Ergebnis ist keine medizinische Diagnose. Wenn Sie im Alltag nachlassendes Gedächtnis bemerken, lassen Sie sich ärztlich untersuchen."
  },
  share: {
    title: "Ergebnis teilen",
    btn: "📋 Mein Ergebnis teilen",
    previewLabel: "Das wird kopiert",
    copied: "Kopiert! Fügen Sie es in den Familienchat ein.",
    failed: "Teilen-Fenster geöffnet. Falls das Kopieren nicht klappt, halten Sie den Text oben lange gedrückt.",
    again: "Kopiert ✓",
    text: "🧠 Mein Gehirnalter: {age} Jahre (Top {top} %)\nGedächtnis {m} · Reaktion {s} · Alltagsrechnen {l}\nKostenloser 1-Minuten-Test → {url}"
  },
  challenge: {
    title: "🔥 Eine Stufe höher: die große Gehirn-Challenge",
    desc: "Freiwillig. Wenn Ihr Ergebnis knapp war, geben Sie Ihrem Kopf heute noch 5 Minuten mit kostenlosen Sudoku-, Gedächtnis- und Kopfrechenspielen.",
    btn: "Erweiterte Gehirnspiele spielen →",
    note: "Freiwillig · kostenlos, keine Anmeldung"
  },
  ad: { topLabel: "AD · Anzeige", recLabel: "GRATIS · EMPFEHLUNG", topPh: "Anzeigenfläche" },
  rec: {
    title: "Als Nächstes interessant",
    ranks: ["Platz 1", "Platz 2", "Platz 3"],
    games: { ico: "🧩", title: "Kostenlose Gehirnspiele", desc: "Sudoku, Gedächtnis, Kopfrechnen und Kartenspiele — kostenlos ohne Anmeldung", cta: "Spiele öffnen →", bookCta: "📖 Gesundheits- & Langlebigkeitsbücher →" },
    fortune: { ico: "🔮", title: "Tarot, Traumdeutung & Schicksal von heute", desc: "Tageshoroskop, Traumlexikon und Sternzeichen-Analyse — kostenlos", cta: "Tageshoroskop ansehen →" },
    money: { ico: "💸", title: "30-Sekunden-Check: Steuern & Geld", desc: "Geld, das man nur verliert, weil es keiner sagt — zuerst prüfen", cta: "30-Sekunden-Check öffnen →" }
  },
  footer: {
    disclaimer: "Dieser Test ist ein Gehirntraining-Spiel und keine medizinische Diagnose.",
    privacy: "Ergebnisse werden nur auf diesem Gerät berechnet und nie an einen Server gesendet."
  }
};
