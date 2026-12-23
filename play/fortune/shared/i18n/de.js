/* Deutsch — Vier Säulen (BaZi) & Sternzeichen-Geburtshoroskop (2026-12-22) */
(function (g) {
  g.FORTUNE_I18N = g.FORTUNE_I18N || {};
  g.FORTUNE_I18N.de = {
    loc: 'de', htmlLang: 'de', dateLocale: 'de-DE',
    dateFormat: '{d}. {month} {y}', dateFormatShort: '{d}. {month}',
    meta: {
      title: 'Kostenloses BaZi-Geburtshoroskop & Tageshoroskop — Heute · 2026 · 2027 · Lebensanalyse',
      desc: 'Geben Sie Geburtsdatum und Geburtszeit ein und erhalten Sie ein echtes Vier-Säulen-Chart (BaZi) zusammen mit Ihrem Sternzeichen: Balance der fünf Elemente, Ihr nützliches Element, 10-Jahres-Glückszyklen und 8 Lebensbereiche — Vermögen, Beruf, Karriere, Studium, Ehe, Liebe, Gesundheit und Glückskontakte — für heute, 2026, 2027 und Ihr ganzes Leben. Kostenlos, ohne Anmeldung.'
    },
    brand: { name: 'Sternenkompass', sub: 'Astrologie · Horoskop · BaZi', heroTitle: 'Tageshoroskop & östlich-westliches Geburtshoroskop', heroSub: 'Ihr echtes Vier-Säulen-Chart (BaZi) wird nach den exakten 24 Sonnenbegriffen des ostasiatischen Kalenders berechnet und mit Ihrem westlichen Sternzeichen verbunden — Elementbalance, nützliches Element, 10-Jahres-Zyklen und acht Lebensbereiche, in klaren Worten erklärt.' },
    heroChips: ['100 % kostenlos · ohne Anmeldung', 'Drei Säulen (三柱) & vier Säulen (四柱)', '8 Lebensbereiche · 4 Zeiträume', 'E-Mail nur mit Ihrer Einwilligung gespeichert'],
    nav: { chart: 'Ihr Chart', today: 'Heute', thisYear: '2026', nextYear: '2027', life: 'Lebensweg', related: 'Bücher für Ihr Glück', zodiac: 'Grafiken', partner: 'Beratung' },
    langLabel: 'Sprache', themeToggle: 'Hell / Dunkel umschalten', topbar: { store: '📚 Buchladen', play: '🎮 Spiele' },
    ui: {
      formTitle: 'Ihr Geburtshoroskop & Ihre Fortuna',
      formSub: 'Wählen Sie einfach Jahr, Monat und Tag — die kostenlose Lesung erscheint sofort. Geburtszeit und Geschlecht sind freiwillig.',
      labelBirth: 'Geburtsdatum',
      birthHint: 'Jahr, Monat und Tag wählen (Sonnenkalender) — mehr brauchen Sie nicht. Für den Mondkalender öffnen Sie unten „Für ein genaueres Chart“.',
      optSummary: 'Für ein genaueres Chart — Mondkalender · Zeitzone des Geburtsorts · Interessen (freiwillig)',
      sijinSelect: 'Stunde wählen (bei Unsicherheit einfach so lassen)',
      tocLabel: 'Inhalt — zum Springen tippen',
      labelCalendar: 'Sonnen- / Mondkalender',
      optSolar: 'Sonnenkalender', optLunar: 'Mondkalender',
      labelLeap: 'Das ist ein Schaltmonat',
      labelYear: 'Geburtsjahr', labelMonth: 'Monat', labelDay: 'Tag',
      labelTimeMode: 'Geburtszeit (freiwillig)',
      optTimeUnknown: 'Zeit unbekannt (drei Säulen · 三柱)',
      optTimeKnown: 'Zeit eingeben (vier Säulen · 四柱)',
      labelTime: 'Geburtszeit',
      timeHint: 'Nicht sicher auf die Minute? Wählen Sie unten die nächste Zwei-Stunden-Einheit. 23:00–01:00 ist die Zi-Stunde.',
      quickSijin: 'Schnellwahl nach Doppelstunde',
      labelTz: 'Zeitzone des Geburtsorts',
      tzKst: 'Korea / Japan (UTC+9)',
      labelGender: 'Geschlecht (freiwillig · bestimmt die Richtung der Glückszyklen)',
      optMale: 'Männlich', optFemale: 'Weiblich',
      labelInterest: 'Top-Interessen (gewählte rücken nach oben)',
      interestHint: 'Bis zu drei wählen. Alle acht Lebensbereiche werden trotzdem vollständig gelesen.',
      labelEmail: 'E-Mail (freiwillig)',
      emailPh: 'z. B. name@example.de',
      labelConsent: 'Ich stimme zu, dass Geburtsdatum, Geburtszeit und E-Mail gespeichert werden, um mir tägliche/jährliche persönliche Horoskope und Newsletter für meine Altersgruppe zu schicken (freiwillig)',
      consentNote: 'Jedes Horoskop lässt sich gratis lesen, ohne zuzustimmen. Ohne Häkchen wird nichts, was Sie eingeben, auf einem Server gespeichert — es wird nur auf diesem Bildschirm berechnet.',
      btnSubmit: 'Meine kostenlose Lesung ansehen',
      btnReset: 'Neu eingeben',
      errDate: 'Bitte geben Sie ein gültiges Geburtsdatum zwischen 1919 und 2026 ein.',
      errLunarDay: 'Diesen Tag gibt es in diesem Mondmonat nicht. Bitte prüfen Sie das Datum.',
      errEmail: 'Sie haben zugestimmt — bitte tragen Sie auch Ihre E-Mail-Adresse ein.',
      errEmailBad: 'Bitte prüfen Sie das Format Ihrer E-Mail-Adresse.',
      errTime: 'Bitte geben Sie Ihre Geburtszeit ein (Stunde : Minute).',
      errYear: 'Bitte wählen Sie ein Jahr zwischen 1919 und 2026.',
      toastNeedInput: 'Bitte geben Sie zuerst Ihr Geburtsdatum ein.',
      calculating: 'Ihr Chart wird aus dem Sonnenkalender aufgebaut…',
      privacyLink: 'Datenschutzhinweis lesen',
      hasResult: 'Ihre Lesung ist fertig — bitte nach unten scrollen.'
    },
    labels: {
      gan: ['Jia', 'Yi', 'Bing', 'Ding', 'Wu', 'Ji', 'Geng', 'Xin', 'Ren', 'Gui'],
      zhi: ['Zi', 'Chou', 'Yin', 'Mao', 'Chen', 'Si', 'Wu', 'Wei', 'Shen', 'You', 'Xu', 'Hai'],
      animal: ['Ratte', 'Ochse', 'Tiger', 'Hase', 'Drache', 'Schlange', 'Pferd', 'Ziege', 'Affe', 'Hahn', 'Hund', 'Schwein'],
      ganElem: ['Yang-Holz', 'Yin-Holz', 'Yang-Feuer', 'Yin-Feuer', 'Yang-Erde', 'Yin-Erde', 'Yang-Metall', 'Yin-Metall', 'Yang-Wasser', 'Yin-Wasser'],
      zhiAnimal: ['Ratte', 'Ochse', 'Tiger', 'Hase', 'Drache', 'Schlange', 'Pferd', 'Ziege', 'Affe', 'Hahn', 'Hund', 'Schwein'],
      pillar: { year: 'Jahressäule', month: 'Monatssäule', day: 'Tagessäule', hour: 'Stundensäule' },
      pillarShort: { year: 'J', month: 'M', day: 'T', hour: 'S' },
      pillarMeaning: { year: 'Vorfahren · Jugend', month: 'Eltern · Anfang', day: 'Selbst · Partner', hour: 'Kinder · spätes Leben' },
      daymaster: 'Tagesmeister',
      dayWord: '-Tag', yearGzWord: '-Jahr', dayPillarWord: 'Tagessäule',
      avoidDaySuffix: '-Tag',
      sijinSuffix: '-Stunde',
      fourLabel: 'Vier Säulen · 8 Zeichen', threeLabel: 'Drei Säulen · 6 Zeichen',
      leapFormat: '{y} Schaltmonat {m}',
      compassDirs: ['N', 'NO', 'O', 'SO', 'S', 'SW', 'W', 'NW'],
      emptyHour: 'Geburtszeit unbekannt',
      emptyHourSub: 'Mit der Stunde wird es genauer',
      timeUnknownLabel: 'Geburtszeit unbekannt',
      solarStr: 'Sonnenkalender', lunarStr: 'Mondkalender', leapTag: '(Schaltmonat)',
      hourText: '{sijin}-Stunde ({range})',
      sijinNames: ['Zi-Stunde (23:00–00:59)', 'Chou-Stunde (01:00–02:59)', 'Yin-Stunde (03:00–04:59)', 'Mao-Stunde (05:00–06:59)', 'Chen-Stunde (07:00–08:59)', 'Si-Stunde (09:00–10:59)', 'Wu-Stunde (11:00–12:59)', 'Wei-Stunde (13:00–14:59)', 'Shen-Stunde (15:00–16:59)', 'You-Stunde (17:00–18:59)', 'Xu-Stunde (19:00–20:59)', 'Hai-Stunde (21:00–22:59)'],
      sijinShort: ['Zi', 'Chou', 'Yin', 'Mao', 'Chen', 'Si', 'Wu', 'Wei', 'Shen', 'You', 'Xu', 'Hai'],
      hourRanges: ['23–01', '01–03', '03–05', '05–07', '07–09', '09–11', '11–13', '13–15', '15–17', '17–19', '19–21', '21–23'],
      monthShort: 'Mon.',
      tzOffsets: [-8, -7, -6, -5, 0, 1, 8, 9, 10],
      tzNames: ['US-Westküste (UTC−8)', 'US-Rocky Mountains (UTC−7)', 'US-Zentral (UTC−6)', 'US-Ostküste (UTC−5)', 'Großbritannien · Portugal (UTC+0)', 'Mitteleuropa (UTC+1)', 'China · Taiwan · Hongkong (UTC+8)', 'Korea · Japan (UTC+9)', 'Ostaustralien (UTC+10)']
    },
    monthNamesLong: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
    monthNamesShort: ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sept.', 'Okt.', 'Nov.', 'Dez.'],
    threeBadge: 'Drei-Säulen-Lesung (三柱)', fourBadge: 'Vollständige Vier-Säulen-Lesung (四柱)',
    threeNote: 'Die Geburtszeit ist unbekannt — daher beruht diese Lesung auf den sechs Zeichen der Jahres-, Monats- und Tagessäule. Mit Ihrer Geburtsstunde werden das spätere Leben, die Kinderlinie, die täglichen Glücksstunden und die Elementbalance präziser.',
    fourNote: 'Vollständige Lesung aus allen acht Zeichen — Ihre Stundensäule fließt in Elementbalance, nützliches Element, Glückszyklen und das Kapitel des späten Lebens ein.',
    termDayNote: 'Sie wurden an einem Sonnenbegriffstag geboren. Je nach genauer Stunde kann sich die Monatssäule verschieben — bitte prüfen Sie Ihre Geburtszeit.',
    sections: {
      chartTitle: 'Ihr Vier-Säulen-Chart (BaZi)', chartSub: '{pillars} · jedes Zeichen nach seinem Element eingefärbt',
      elemTitle: 'Balance der fünf Elemente', elemSub: 'Das Element, das Ihnen am meisten fehlt (Ihr nützliches Element), ist gold markiert',
      strengthTitle: 'Stark / schwach', strengthSub: 'Ist Ihre Energie im Überfluss, oder braucht sie Unterstützung?',
      yongTitle: 'Nützlich · hilfreich · meiden', yongSub: 'Das Element, das Ihr Chart hebt, das es stützt und das, bei dem Sie vorsichtig sein sollten',
      summaryTitle: 'Ihr Chart auf einen Blick',
      scoreboardTitle: 'Punktetafel der 8 Lebensbereiche',
      focusTag: 'Top-Interesse',
      overallLabel: 'gesamt',
      todayTitle: 'Horoskop für heute', todaySub: '{date} · heutige Säule {gz}',
      monthsTitle: '{year} — Monat für Monat', monthsSub: '12 Monatsbalken — die besten und die heikelsten Monate sind hervorgehoben',
      bestMonths: 'Glücksmonate', careMonths: 'Vorsichtsmonate',
      luckyHoursTitle: 'Glücksstunden heute', luckyHoursSub: 'Die besten der zwölf Doppelstunden des Tages für Ihr Chart',
      avoidTitle: 'Nächste 14 Tage — Tage zur Vorsicht', avoidSub: 'Tage, die mit Ihrem Tageszweig kollidieren, und Tage mit wenig Energie',
      compassTitle: 'Glücksrichtung', clockTitle: 'Glücksstunden',
      lifeTitle: 'Lebensweg — Wesensart & 10-Jahres-Zyklen', lifeSub: 'Kindheit · Mitte · spätere Jahre auf einer Glückskurve',
      daewoonTitle: 'Kurve der 10-Jahres-Glückszyklen', daewoonSub: 'Höhere Punkte bedeuten: Dieses Jahrzehnt trägt Sie voran',
      chapterTitle: 'Kindheit · Mitte · spätere Jahre', chapterSub: 'Drei Lebenskapitel aus den Werten Ihrer Glückszyklen',
      childTitle: 'Kinder- und Alterspalast',
      zodiacTitle: 'Bonus: westliches Sternzeichen', zodiacSub: 'Ihr Sonnenzeichen nach Datum, mit einem Ausblick für 2027',
      wheelTitle: 'Östlich-westliche Geburtsrad', wheelSub: 'Die 12 Sternbilder und Ihre Vier Säulen in einem Kreis',
      relatedTitle: 'Bücher & gratis Spielen für mehr Glück', relatedSub: 'Praktische -Ratgeber und ein kostenloser Spielplatz passend zu Ihrer Lesung',
      methodTitle: 'So wird dieses Chart berechnet', methodBody: 'Ihre Säulen entstehen aus astronomisch berechneten Zeiten der 24 Sonnenbegriffe (ostasiatische Normalzeit) und den Mondkalender-Daten des Korea Astronomy Institute. Die Jahressäule wechselt zum Frühlingsanfang (Lichun), die Tagessäule um 23:00 (Nacht-Zi-Stunde). Die Elementanteile addieren die verborgenen Stämme jedes Zweigs für sechs (drei Säulen) oder acht (vier Säulen) Zeichen. Das nützliche Element wird aus Stark/Schwach-Balance und der Jahreszeit bestimmt. Die Glückszyklen beginnen nach der Regel 3 Tage = 1 Jahr.',
      disclaimer: 'Horoskoplesungen sind traditionelle Deutungshilfen zum Nachdenken und zur Unterhaltung. Treffen Sie große Entscheidungen bitte mit den Fakten der realen Welt in der Hand.',
      backTop: 'Nach oben', adLabel: 'Werbeanzeige',
      relatedFree: 'Kostenlose Ressourcen', relatedStore: 'Buchladen ansehen', relatedPlay: 'Kostenloser Spielplatz',
      lockedTitle: 'Geburtsstunde ergänzen und mehr freischalten',
      lockedDesc: 'Die Stundensäule regiert Ihr spätes Leben und den Kinderpalast. Geben Sie Ihre Geburtszeit ein für ein genaues Spätkapitel, die Kinderdeutung und den Stunden-Glücksindex.',
      btnLock: 'Geburtszeit ergänzen',
      runAgain: 'Anderes Geburtsdatum versuchen',
      consentOkTitle: 'Ihr persönlicher Horoskop-Newsletter ist gebucht',
      consentOkBody: 'Vielen Dank für Ihr Einverständnis. Wir senden Ihnen tägliche und jährliche persönliche Lesungen sowie Newsletter für Ihre Altersgruppe per E-Mail. Sie können jederzeit abbestellen.',
      consentPreviewTitle: 'Vorschaumodus — der Speicherserver ist noch nicht verbunden',
      consentPreviewBody: 'Ihre Lesung wird nur auf diesem Gerät angezeigt. Sobald der Live-Dienst verbunden ist, gehen die Newsletter an die E-Mail-Adresse, der Sie zugestimmt haben.',
      consentFailTitle: 'Ihre Anfrage konnte nicht gesendet werden',
      consentFailBody: 'Bitte versuchen Sie es gleich noch einmal. Ihre Lesung bleibt hier stehen.',
      consentUnchecked: 'Einwilligung nicht gesetzt — nur auf diesem Bildschirm berechnet, nichts gespeichert.',
      privacyNote: 'Ihre Angaben werden nur mit Ihrer Einwilligung gespeichert; ohne Einwilligung wird nirgends etwas gespeichert.',
      telDesktopNotice: 'Bitte nutzen Sie Telefonate auf einem Mobilgerät. Am Desktop können Sie stattdessen die Weble sung nutzen.',
      toastClose: 'OK',
      none: 'keins'
    },
    elements: {
      wood: { name: 'Holz (木)', short: 'Holz', colorName: 'Grün', hex: '#2E8B57', dir: 'Osten', dirKey: 'E', nums: '3 · 8', season: 'Frühling', organ: 'Leber · Gallenblase · Augen', industry: 'Bildung, Verlag, Design, Mode', trait: 'Wachstum und Anfänge, sanfter Schwung' },
      fire: { name: 'Feuer (火)', short: 'Feuer', colorName: 'Rot', hex: '#C8452C', dir: 'Süden', dirKey: 'S', nums: '2 · 7', season: 'Sommer', organ: 'Herz · Gefäße · Dünndarm', industry: 'Medien, Gastronomie, Energie, Elektronik', trait: 'Leidenschaft und Ausdruck, strahlender Ruf' },
      earth: { name: 'Erde (土)', short: 'Erde', colorName: 'Gelb', hex: '#B98A2F', dir: 'Mitte', dirKey: 'C', nums: '5 · 0', season: 'Jahreszeitenwechsel', organ: 'Verdauung · Magen · Milz', industry: 'Immobilien, Bau, Landwirtschaft, Vermittlung', trait: 'Vermittlung und Stabilität, verlässliches Fundament' },
      metal: { name: 'Metall (金)', short: 'Metall', colorName: 'Weiß / Silber', hex: '#7C8A96', dir: 'Westen', dirKey: 'W', nums: '4 · 9', season: 'Herbst', organ: 'Lunge · Darm · Haut', industry: 'Finanzen, Maschinenbau, Recht, Sicherheit', trait: 'Entscheidung und Ordnung, feste Prinzipien' },
      water: { name: 'Wasser (水)', short: 'Wasser', colorName: 'Schwarz / Navy', hex: '#1F4E79', dir: 'Norden', dirKey: 'N', nums: '1 · 6', season: 'Winter', organ: 'Nieren · Blase · Knochen · Ohren', industry: 'Handel, Logistik, Reisen, Schifffahrt, Telekommunikation', trait: 'Weisheit und Flexibilität, tiefer Fluss' }
    },
    elementShort: ['Holz', 'Feuer', 'Erde', 'Metall', 'Wasser'],
    tenGods: {
      bijian: { name: 'Gefährte (比肩)', short: 'Gefährte', line: 'Selbstvertrauen und Überzeugung — steht Ihnen bei, bringt aber auch Konkurrenz' },
      jiecai: { name: 'Raub des Reichtums (劫財)', short: 'Raub des Reichtums', line: 'Antrieb und Wagemut — mutig, doch Geld fließt leicht davon' },
      shishen: { name: 'Nährender Gott (食神)', short: 'Nährender Gott', line: 'Segen und Talent — stetiges Handwerk, gesunder Genuss' },
      shangguan: { name: 'Verletzender Offizier (傷官)', short: 'Verletzender Offizier', line: 'Witz und Ausdruck — eigenständige Kreativität, die durch Worte und Können leuchtet' },
      piancai: { name: 'Indirekter Reichtum (偏財)', short: 'Indirekter Reichtum', line: 'Großes Geld und Gelegenheiten — liquides, großes Vermögen und Geschäftssinn' },
      zhengcai: { name: 'Direkter Reichtum (正財)', short: 'Direkter Reichtum', line: 'Stetiges Sparen — ehrliches, stabiles Einkommen und gute Haushaltsführung' },
      pianguan: { name: 'Sieben Tötungen (偏官)', short: 'Sieben Tötungen', line: 'Entschlossenheit in der Krise — starke Verantwortung und Wettbewerbsinstinkt' },
      zhengguan: { name: 'Direkter Offizier (正官)', short: 'Direkter Offizier', line: 'Ehre und Ordnung — Amt, Qualifikation, Verantwortung und rechte Sache' },
      pianyin: { name: 'Indirekte Ressource (偏印)', short: 'Indirekte Ressource', line: 'Ungewöhnliche Weisheit und Intuition — besondere Gaben, tiefes Denken' },
      zhengyin: { name: 'Direkte Ressource (正印)', short: 'Direkte Ressource', line: 'Schutz und Lernen — Hilfe von Mentoren, Qualifikationen, Ehre und Stabilität' }
    },
    groups: { bigyeop: 'Gefährten (比劫)', siksang: 'Ausgabe (食傷)', jaeseong: 'Reichtum (財星)', gwanseong: 'Offizier (官星)', inseong: 'Ressource (印星)' },
    stages: {
      jangseng: { name: 'Geburt', line: 'Neuer Keim — Anfänge, Wachstum, Hilfe von Förderern' },
      mokyok: { name: 'Bad', line: 'Gewaschen und neu geboren — Wandel, Sinnlichkeit, eine leicht unruhige Phase' },
      gwandae: { name: 'Hut', line: 'Den Hut aufgesetzt — Verantwortung, Wachstum, ein aufsteigender Name' },
      geonrok: { name: 'Wohlstand', line: 'Amt und Einkommen — Unabhängigkeit, Stabilität, stetige Ergebnisse' },
      jewang: { name: 'Höhepunkt', line: 'Höchste Energie — Führung, aber achten Sie auf Starrsinn' },
      soe: { name: 'Niedergang', line: 'Der Nachmittag neigt sich — gereiftes Vollenden, nicht Eile' },
      byeong: { name: 'Krankheit', line: 'Zerbrechliche Energie — Pflege und Ruhe, schauen Sie auf den Körper' },
      sa: { name: 'Tod', line: 'Energie hält inne — aufräumen, loslassen, einen neuen Umlauf vorbereiten' },
      myo: { name: 'Grab', line: 'Sammeln — Erspartes, Geheimnisse, den inneren Speicher pflegen' },
      jeol: { name: 'Schnitt', line: 'Ein Bruch — Enden und Wenden; Loslassen öffnet das nächste Tor' },
      tae: { name: 'Empfängnis', line: 'Noch in der Wiege — Möglichkeit und Vorbereitung, Warten' },
      yang: { name: 'Aufzucht', line: 'Bald in der Welt — Hoffnung und neues Leben im Morgen' }
    },
    strength: {
      taegang: { name: 'Sehr stark', line: 'Energie im Überfluss — sie braucht ein Ventil' },
      singang: { name: 'Stark', line: 'Ein Chart, das aus eigener Kraft vorwärtsdrängt' },
      junghwa: { name: 'Ausgeglichen', line: 'Ein seltenes, gut ausbalanciertes Fünf-Elemente-Chart' },
      sinnyak: { name: 'Sanft', line: 'Weichere Energie — braucht Stütze und Nahrung' },
      taeyak: { name: 'Sehr sanft', line: 'Schwache Energie — Ruhe und Hilfe sind unverzichtbar' }
    },
    yongRules: {
      strong_gwan: 'Bei starker Energie hält eine Prise Offizier-Element (Pflicht, Disziplin) diese Kraft in bester Ordnung.',
      strong_sik: 'Bei starker Energie öffnet sich Ihr Glück weit, wenn Sie sie über Ausgabe (Talent, Ausdruck, Aktivität) nach außen fließen lassen.',
      strong_jae: 'Bei starker Energie bringt das Reichtum-Element (praktische Ergebnisse, Geld) die Ernte nach Hause.',
      weak_in: 'Bei sanfter Energie stützen Sie sich auf Ressource (Lernen, Schutz, Mentoren), um Körper und Geist zu füllen.',
      weak_bi: 'Bei sanfter Energie gibt Ihnen Gefährten-Energie (Gleichgesinnte, Willenskraft, Selbstvertrauen) den nötigen Halt.',
      balance_low: 'Ihre Elemente sind ausgeglichen; das kleinste hinzuzufügen vollendet die Balance.',
      johoo: 'Die Jahreszeit Ihrer Geburt ist einseitig — das Element, das das Gleichgewicht der Jahreszeit wiederherstellt, ist Ihr Heilmittel.'
    },
    yong: { title: 'Nützliches Element', hisin: 'Hilfselement', gisin: 'Meiden', hsuchin: 'Belastung', johoo: 'Jahreszeiten-Ausgleich', yongHint: 'Hebt Ihr Chart', hisinHint: 'Stützt das nützliche Element', gisinHint: 'Das Element, bei dem Sie vorsichtig sein sollten', johooHint: 'Gleicht die Geburtsjahreszeit aus' },
    dayMasters: [
      { title: 'Jia-Holz (甲木) · Der hohe Baum', trait: 'Wie ein Baum, der zum Himmel strebt, haben Sie feste Überzeugungen und natürliche Führungskraft. Großzügig, eng mit Mentoren und Älteren verbunden — und wenn Flexibilität fehlt, wirkt das wie Starrsinn.', keyword: 'Überzeugung · Führung · Großzügigkeit' },
      { title: 'Yi-Holz (乙木) · Gras & Ranke', trait: 'Eine weiche, biegsame Energie, die sich um alles legt, was ihr begegnet. Bemerkenswerte Ausdauer, praktischer Sinn und ein sanfter Umgang mit Menschen — so passen Sie sich überall gut an.', keyword: 'Ausdauer · Anpassung · Anmut' },
      { title: 'Bing-Feuer (丙火) · Die Sonne', trait: 'Hell, warm und offen wie die Mittagssonne. Ausdrucksstark und beliebt, nichts verborgen — auch wenn Sie hin und wieder schnell aufflammen.', keyword: 'Leidenschaft · Ausdruck · Helligkeit' },
      { title: 'Ding-Feuer (丁火) · Die Kerze', trait: 'Fein und zart wie eine Kerze in einem dunklen Raum. Scharfe Intuition und Kunstsinn; Sie lesen die Herzen der Menschen tief.', keyword: 'Feinheit · Intuition · Zartheit' },
      { title: 'Wu-Erde (戊土) · Der Berg', trait: 'Fest und großzügig wie ein großer Berg. Menschen vertrauen Ihnen und stützen sich auf Sie; einmal entschieden, sind Sie schwer zu bewegen.', keyword: 'Beständigkeit · Weite · Vertrauen' },
      { title: 'Ji-Erde (己土) · Das Feld', trait: 'Sparsam und praktisch wie ein fruchtbares Feld, das die Ernte nährt. Sehr rücksichtsvoll, sorgfältig im Tun und diskret im Inneren.', keyword: 'Sparsamkeit · Praxis · Fürsorge' },
      { title: 'Geng-Metall (庚金) · Die Klinge', trait: 'Schnell entschieden und loyal wie harter Stahl. Starker Gerechtigkeitssinn und enorme Antriebskraft — direkte Worte können aber anecken.', keyword: 'Entschlossenheit · Loyalität · Antrieb' },
      { title: 'Xin-Metall (辛金) · Das Juwel', trait: 'Geschliffen und edel wie ein geschliffener Edelstein. Feiner Schönheitssinn, Sinn für Perfektion und gesundes Selbstwertgefühl.', keyword: 'Geschmack · Eleganz · Schliff' },
      { title: 'Ren-Wasser (壬水) · Der Ozean', trait: 'Groß im Maßstab und weise wie das offene Meer. Flexibel und umfassend, für Großes gemacht — einmal in der Strömung, hält Sie nichts auf.', keyword: 'Maßstab · Weisheit · Fluss' },
      { title: 'Gui-Wasser (癸水) · Der Tau', trait: 'Fein und klug wie stiller Regen. Helle Intuition, ein fürsorgliches Herz und sorgfältig gelegte Pläne.', keyword: 'Feinsinn · Klugheit · Planung' }
    ],
    pillars60Titles: [
      'Hoher Baum am Winterwasser', 'Keimling im gefrorenen Boden', 'Morgensonne über dem Wald', 'Kerze im Frühlingslicht', 'Hoher Berg, der einen Damm bildet',
      'Getreide im Sommerfeld', 'Harter Stahl im Feuer', 'Juwel im weiten Feld', 'Herbstlicher Fluss', 'Juwel mit Tau benetzt',
      'Baum auf dem Herbsthügel', 'Gras am Herbstbach', 'Leuchtturm in der Winternacht', 'Feuer am Winterherd', 'Großer Berg, der den Frühling birgt',
      'Frühlingsfeld', 'Stahl im Schmelzofen', 'Juwel eines Sommertags', 'Sommerliche Meereswelle', 'Tau an einem Sommerabend',
      'Baum begegnet dem Herbst', 'Gras im Herbstwind', 'Sonne im Untergang', 'Kerze im Sternenlicht', 'Großer Berg am Wasser',
      'Winterfeld', 'Stahl auf dem Frühlingsberg', 'Juwel, das den Frühling poliert', 'Wo große Ströme zusammenfließen', 'Tau an einem Sommermorgen',
      'Hoher Baum im Feuerschein', 'Gras im Sommerfeld', 'Sonne neigt sich zum Herbst', 'Kerze im Herbstmondlicht', 'Herbstberg',
      'Herbstfeld am Bach', 'Stahl im Winterwasser', 'Schneebedecktes Juwel', 'Großer Strom eines Frühlingstags', 'Frühlingstau',
      'Hoher Baum, wo der Drache steigt', 'Sommerranke', 'Mittagssonne', 'Spätsommer-Kerze', 'Großer Berg des Frühherbstes',
      'Herbstfeld', 'Stahl, der den Herbst bewacht', 'Juwel am Herbstwasser', 'Meer in der Mittwinterzeit', 'Tau auf gefrorenem Boden',
      'Hoher Baum des Frühlingsbergs', 'Gras des Frühlingsfelds', 'Sonne, wo der Drache steigt', 'Sommerkerze', 'Großer Berg zu Mittag',
      'Spätsommerfeld', 'Harter Stahl des Herbstes', 'Juwel des Herbstes', 'Herbstliche Flussmündung', 'Mittwinter-Nieselregen'
    ],
    pillars60Lines: [
      'Weisheit kommt früh, Ihr Geist ist hell. Sobald ein wenig Wärme (Feuer) eintrifft, blühen Sie auf.', 'Geduldig und planvoll — was Sie später aufbauen, ist reich.', 'Starker Schwung und Helligkeit — Ihr Name ist früh bekannt.', 'Reiches Gefühl und leichter Charme; wie geschaffen für Kunst und Worte.', 'Großer Ehrgeiz und außergewöhnliche Verantwortung.',
      'Fleißig und sparsam; eine gute Ehe bringt zusätzliche Stärke.', 'Fester Wille und Leidenschaft zugleich — ruhen Sie, wenn Gefühle heiß laufen.', 'Fein und ordentlich — stetige Mühe verdient Vertrauen und Glanz.', 'Schneller Geist und große Findigkeit; Sie tragen große Aufgaben.', 'Scharf und edel; Sie mögen saubere, genaue Dinge.',
      'Starker Wille und praktischer Sinn; Sie bewahren Ihren Reichtum gut.', 'Tiefes, flexibles Herz, das andere behütet; gut für Studium und Kunst.', 'Hell und wachsam — Sie leuchten den Weg in der Nacht.', 'Warmes Herz und Ausdauer; stille Mühe glänzt endlich.', 'Große Vision und Antrieb — Sie beginnen Neues gut.',
      'Sanft und freundlich, so scharen sich Menschen um Sie; geben Sie nicht zu viel her.', 'Kühn und groß angelegt; Sie lesen die große Strömung.', 'Feiner Sinn und sauberer Charme; durch Worte und Schrift scheinen Sie.', 'Lebendig und beliebt, schnell im Ergreifen des Augenblicks.', 'Fein und praktisch — Sie bauen innere Stärke Schritt für Schritt.',
      'Schnelle Entscheidungen und starkes Handeln; Sie wissen, wann es losgeht.', 'Edler, feinfühliger Geschmack; mit Prinzipien wanken Sie nie.', 'Warme Umarmung und Verantwortung; Sie leuchten für viele.', 'Helle Intuition und tiefe Empathie; Sie lesen Herzen gut.', 'Starkes Selbstwertgefühl und viele Talente — Balance bringt Größe.',
      'Ehrlich und sparsam; Beständigkeit ist Ihre stärkste Waffe.', 'Starker Schwung und Antrieb — eine Führerin, die Neuland öffnet.', 'Feiner Geschmack und Charme; Sie erkennen die guten Dinge.', 'Großer Ehrgeiz und Maßstab — wie ein Drache, der das Wasser erreicht.', 'Klug und schnell angepasst; witzige Worte sind Ihre Gabe.',
      'Voller Leidenschaft und Ausdruck; ein Talent, Wege zu leuchten.', 'Sanft, doch mutig; Sie gehen behutsam mit der Wirklichkeit um.', 'Schnelle Entscheidungen und Taten; gut darin, den Lauf zu ändern.', 'Kunstsinn und edler Geschmack; saubere Vollendung ist Ihr Handwerk.', 'Fester Wille und tiefes Vertrauen; Sie bewahren, was bewahrt werden muss.',
      'Weite und praktischer Sinn zusammen; Sie kümmern sich um Menschen.', 'Heller Geist und Findigkeit; Sie fangen Gelegenheiten im Fluss.', 'Tiefe innere Stärke und Ausdauer; Geduld bringt großen Glanz.', 'Große Vision und helle Lebenskraft; Sie machen Menschen froh.', 'Fein und freundlich; Sie lassen Menschen sich wohlfühlen.',
      'Großer Ehrgeiz und die Kraft, Gelegenheiten zu ergreifen.', 'Ausdauer und Flexibilität; Sie verbinden Menschen sanft.', 'Himmelhoher Schwung und Leidenschaft — kümmern Sie sich um andere und strahlen mehr.', 'Warm und beständig; innere Tiefe leuchtet lange.', 'Entschieden und praktisch; Sie nehmen Großes in Angriff und vollenden es.',
      'Sorgsam und sparsam; Sie bringen die Ernte ein und schließen sauber ab.', 'Prinzip und Loyalität; Sie tragen Verantwortung bis zum Ende.', 'Hell und scharf — ein Satz kann Menschen bewegen.', 'Tiefe Weisheit und Maßstab; meistern Sie Ihre Gefühlswellen und steigen Sie auf.', 'Geduldig und tief; was Sie im Warten sammeln, leuchtet.',
      'Hoch, aufrecht und selbstständig — eine natürliche Führung.', 'Voll Leben und sanft — Sie helfen anderen zu wachsen.', 'Große Vision und Helligkeit; Sie schultern Großes.', 'Leidenschaft und Zartheit — eine Gabe für Kunst und Planung.', 'Starker Schwung und Führungskraft; mäßigen Sie Ihre Macht und erreichen viel.',
      'Sparsam, praktisch und tief verwurzelt; Sie ernten gut.', 'Schnelle Entscheidungen und Loyalität; Prinzipien schaffen Vertrauen.', 'Scharf und edel; sauberer Charme erhellt den Raum.', 'Großer Ehrgeiz und Weite; Sie vollenden den großen Fluss.', 'Flexibel und weise; tiefes Denken erweckt Menschen wieder zum Leben.'
    ],
    domains: {
      wealth: { name: 'Vermögen', short: 'Vermögen', icon: '💰', q: 'Wo kommt Geld herein, wo läuft es hinaus?' },
      business: { name: 'Geschäft', short: 'Geschäft', icon: '🏢', q: 'Neuland öffnen oder festigen?' },
      career: { name: 'Karriere', short: 'Karriere', icon: '💼', q: 'Wohin steuern Ihre Stellung und Ihr Name?' },
      study: { name: 'Lernen & Prüfungen', short: 'Lernen', icon: '🎓', q: 'Lernen, Prüfungen und das Tor zum Bestehen' },
      marriage: { name: 'Ehe', short: 'Ehe', icon: '💍', q: 'Partnerschaft, Heim und Eheleben' },
      love: { name: 'Liebe', short: 'Liebe', icon: '💗', q: 'Wohin das Herz geht, wie die Romanze fließt' },
      health: { name: 'Gesundheit', short: 'Gesundheit', icon: '🫀', q: 'Körper und Geist — worauf Sie achten sollten' },
      noble: { name: 'Glückskontakte', short: 'Förderer', icon: '🤝', q: 'Wer Ihnen eine Hand reichen wird' }
    },
    periods: {
      today: { name: 'Heute', short: 'Heute', lead: 'Heute: ' },
      y2026: { name: '2026 (Bing-Wu-Jahr)', short: '2026', lead: '2026: ' },
      y2027: { name: '2027 (Ding-Wei-Jahr)', short: '2027', lead: '2027: ' },
      life: { name: 'Lebensweg', short: 'Leben', lead: 'Aufs ganze Leben gesehen: ' }
    },
    tierNames: ['Vorsicht', 'Stetig', 'Aufsteigend', 'Großartig'],
    tierHints: ['Besser einen Augenblick innehalten', 'Fließt ohne Zwang', 'Die Strömung ist mit Ihnen', 'Ein kostbares Fenster — nicht verpassen'],
    tierSeparator: ' Punkte · ',
    oneLine: {
      wealth: ['Zeit, Lecks zu stopfen — prüfen Sie zuerst Ihre Ausgaben', 'Stetig wie gewohnt — vor großen Käufen innehalten', 'Das Einkommen steigt — bringen Sie Ihre Bücher in Ordnung', 'Geld folgt Ihnen — die Gelegenheit klopft zweimal'],
      business: ['Sichern steht heute über Ausbau', 'Läuft rund — pflegen Sie die Stammgäste', 'Aufträge wachsen — gute Angebote treffen ein', 'Zeit zu wachsen — treten Sie mit Zuversicht auf'],
      career: ['Entscheidungen nicht überstürzen — stärken Sie Ihre Position', 'Gute Zeit, in Ruhe Fähigkeiten aufzubauen', 'Ihr Name steigt — die Gelegenheit ist sichtbar', 'Ihre Arbeit leuchtet — treten Sie vor'],
      study: ['Die Konzentration schwankt — in kurzen Blöcken lernen', 'Ein ruhiger Tag für die Grundlagen', 'Scharfer Geist — stark bei angewandten Aufgaben', 'Prüfungsglück — ideal für Tests und Vorträge'],
      marriage: ['Worte können sich verfehlen — einen Moment innehalten', 'Wie gewohnt — ein wenig Aufmerksamkeit genügt', 'Die Herzen schwingen zusammen — schenken Sie Dankbarkeit', 'Gute Nachrichten für das Haus'],
      love: ['Das Herz wird leicht bewegt — lassen Sie sich Zeit', 'Ein ruhiger Tag, um sich langsam kennenzulernen', 'Die Schmetterlinge reifen — gehen Sie einen Schritt näher', 'Eine Bindung vertieft sich — ein Geständnis gelingt'],
      health: ['Hören Sie auf die Signale Ihres Körpers', 'Ruhe und Pflege wie gewohnt — stabil', 'Die Kondition steigt — leichte Bewegung tut gut', 'Energie ist voll — ein großer Tag für Aktivität'],
      noble: ['Heute mehr auf sich selbst als auf andere verlassen', 'Ein Hallo an einen nahen Menschen', 'Die Hilfe eines Förderers erreicht Sie', 'Große Hilfe kommt — ein idealer Tag zum Fragen']
    },
    tips: {
      wealth: [
        ['Geldbeutel zu und heute nur die Ausgaben notieren', 'Keine Bürgschaften, Darlehen oder Spontankäufe', 'Eine Fixkosten kürzen und das Glück öffnet sich'],
        ['Verhältnis von Ausgaben zu Sparen prüfen', 'Bei neuen Anlagen oder Krediten einen Moment innehalten', 'Ein Sparplan schlägt einen kleinen Rabatt'],
        ['Einnahmen auf einer Seite auflisten', 'Gute Zeit, ausstehende Erstattungen einzusammeln', 'Vor einem großen Kauf noch einen Tag vergleichen'],
        ['Auch kleine Angebote gern annehmen', '10 % des Eingangs zuerst beiseitelegen', 'Heute Verträge und Rechnungen genau prüfen']
      ],
      business: [
        ['Große Investitionen oder Expansion auf nächsten Monat verschieben', 'Versprechen ohne Substanz höflich ablehnen', 'Heute einmal die Cashflow-Tabelle durchsehen'],
        ['Vor der Neuakquise die bestehenden Kunden pflegen', 'Ausgaben und Lager in Zahlen prüfen', 'Versprechen kurz und klar halten'],
        ['Auf das eine Produkt konzentrieren, das läuft', 'Absprachen mit Partnern schriftlich festhalten', 'Es ist in Ordnung, zuerst andere um Hilfe zu bitten'],
        ['Bei Pitches und Terminen, die Türen öffnen, vortreten', 'Einen Kundenkommentar notieren und umsetzen', 'Den Markt zuerst mit einem kleinen Test prüfen']
      ],
      career: [
        ['Entscheidung zurückstellen und mit einer erfahrenen Person sprechen', 'Fehler schnell zugeben und beheben', 'Vor Job- oder Vertragswechsel noch einmal prüfen'],
        ['In Ruhe das Gewohnte gut zu Ende bringen', 'Vor einer hitzigen Kündigung einen Tag nachdenken', 'Bitten von Kollegen in klaren Grenzen annehmen'],
        ['Gute Zeit für Weiterbildung — in Lernen investieren', 'Aufgaben ordnen, damit Ergebnisse sichtbar werden', 'Auf Personal- und Beurteilungsnachrichten achten'],
        ['Gelegenheit, Ihren Namen unter Ihre Arbeit zu setzen', 'Zuerst Vorgesetzte und Kollegen ansprechen', 'Bei Interviews oder Vorträgen selbstbewusst vortreten']
      ],
      study: [
        ['Statt Pauken in 10-Minuten-Blöcke teilen', 'Jetzt Prüfungstermine und Material prüfen', 'Wenn müde: erst 15 Minuten ruhen'],
        ['Grundlagen durch Wiederlesen statt Auswendiglernen aufbauen', 'Vor dem Lernen kurz das Handy weglegen', 'Beim Auswendiglernen hängen? Mit Übungsfragen beginnen'],
        ['Ein Fehlerheft hebt die Punktzahl schnell', 'Jeden Tag dieselben 30 Minuten halten', 'Den Prüfungsstoff in drei Teile gliedern'],
        ['Perfekte Zeit für ein neues Kapitel oder Zertifikat', 'Gelerntes sofort auf einer Seite zusammenfassen', 'Lerngruppe oder Lehrkraft nutzen']
      ],
      marriage: [
        ['Wenn Sie zornig sind, einen Tag nachdenken, bevor Sie sprechen', 'Direkt fragen statt zu raten', 'Familienthemen nicht nach außen tragen'],
        ['Kränkungen nicht festhalten — sanft ansprechen', 'Die eigene Zeit des anderen respektieren', 'Große Entscheidungen gemeinsam gegenprüfen'],
        ['Bis zum Ende zuhören bringt Sie einander näher', 'Eine Hausarbeit ungefragt zuerst erledigen', 'Einen kleinen Jahrestag markieren und das Glück steigt'],
        ['Dem Partner ein Wort des Dankes sagen', 'Zeit für ein gemeinsames Essen oder einen Spaziergang einplanen', 'Ein guter Tag, Familienfragen gemeinsam zu entscheiden']
      ],
      love: [
        ['Emotionale Worte zurückhalten — einen Moment innehalten', 'Die Antwortgeschwindigkeit nicht über Ihr Herz entscheiden lassen', 'Erst das eigene Herz zur Ruhe bringen, dann neue Begegnungen'],
        ['Nicht drängen — langsam kennenlernen', 'Ehrlich fragen statt eifersüchtig zu raten', 'Auch etwas Zeit für sich selbst lassen'],
        ['Oft Kontakt halten und die Bindung aufbauen', 'Einen seiner Geschmäcker kennenlernen', 'Ein leichter Plan wärmt die Beziehung'],
        ['Sagen Sie zuerst Hallo zu dem Menschen, der Ihr Herz anzieht', 'Ehrliche Worte und Geständnisse landen gut', 'Gemeinsam etwas unternehmen planen']
      ],
      health: [
        ['Heute gut ausruhen und auf Körpersignale achten', 'Bildschirme vor dem Schlafengehen fernhalten', 'Wenn Schmerz oder Schwindel bleibt, zum Arzt gehen'],
        ['Ein leichter Spaziergang passt besser als hartes Training', 'Mahlzeiten regelmäßig einhalten', 'Oft warmes oder zimmerwarmes Wasser trinken'],
        ['Gewohnte Schlafzeiten halten', 'Hausmannskost schlägt fettiges Essen', 'Schultern und unteren Rücken dehnen'],
        ['Auch nur leicht 20 Minuten gehen und Wasser trinken', 'Vorsorge buchen, solange es Ihnen gut geht', 'Herzhaftes Lachen ist heute Ihre Medizin']
      ],
      noble: [
        ['Heute nicht auf andere zählen — die eigene Arbeit erledigen', 'Den Umfang von Bitten klar formulieren', 'Eine Sorge kurz mit einem vertrauten Menschen teilen'],
        ['Statt allein zu grübeln, einmal fragen', 'Bitten ohne triftigen Grund höflich ablehnen', 'Zuerst auf einen nahen Menschen zugehen'],
        ['Einen Kollegen in einem Satz wertschätzen', 'Bei kleinen Bitten nicht zögern', 'Für erhaltene Hilfe immer Dank weitergeben'],
        ['Erst fragen, und ein Förderer hilft gern', 'Einem alten Mentor oder Freund ein Hallo senden', 'Auf einer Feier ein tiefes Gespräch führen']
      ]
    },
    caution: {
      wealth: 'Meiden Sie Spontankäufe, Bürgschaften und Darlehen.',
      business: 'Hüten Sie sich vor überstürzter Expansion und Versprechen ohne Substanz.',
      career: 'Vor emotionaler Kündigung oder Jobwechsel noch einen Tag warten.',
      study: 'Täglich 30 Minuten Wiederholung schlagen die letzte Nacht vor der Prüfung.',
      marriage: 'Hören Sie den Partner bis zum Ende, bevor Sie urteilen.',
      love: 'Wählen Sie einen ehrlichen Satz statt Eifersucht und Raten.',
      health: 'Lassen Sie Schlaf- und Mahlzeitenzeiten nicht wanken.',
      noble: 'Bitten ohne triftigen Grund höflich ablehnen.'
    },
    why: {
      today: 'Heute ist {gz}-Tag — {tg}-Energie trifft Ihren Tagesmeister {dm}{rel}. {tierLine}',
      year: '{year} ist ein {gz}-Jahr — {tg}-Energie trifft Ihren Tagesmeister {dm}{rel}. {tierLine}',
      life: 'In Ihrem Geburtschart trägt {group}-Energie {share} % des Ganzen{extra}. {tierLine}',
      rel: { clash: ', das mit Ihrem Tageszweig kollidiert — ein Tag großer Veränderung', combine: ', das sich mit Ihrem Tageszweig verbindet — wertvolle Kontakte erreichen Sie', samhap: ', das eine Halbverbindung mit Ihrem Tageszweig bildet — Energien sammeln sich', hyeong: ', das eine Bestrafung mit Ihrem Tageszweig berührt — ein feinfühliger Tag', wonjin: ', das einen Wonjin-Grollkonflikt mit Ihrem Tageszweig bildet — Groll baut sich leicht auf', same: ', das die Energie Ihres Tageszweigs verdoppelt', hgap: ', Stämme verbinden sich — Bindungen entstehen', hclash: ', Stämme kollidieren — Meinungen reiben sich aneinander' },
      relShort: { clash: 'Zweig-Kollision', combine: 'Zweig-Verbindung', samhap: 'Halbverbindung', hyeong: 'Bestrafung', wonjin: 'Wonjin-Konflikt', hgap: 'Stamm-Verbindung', hclash: 'Stamm-Kollision' },
      tierLine: ['Die Energie ist jetzt niedrig — ein Augenblick Pause ist weise.', 'Fließt angenehm, wenn Sie es nicht übertreiben.', 'Stützt Ihr nützliches Element — eine angenehme Strömung trägt Sie.', 'Mit Ihrem nützlichen Element verbunden — das Glück von heute erwacht.'],
      johooExtra: ' (zusätzliche {el}-Energie gleicht die Jahreszeit noch besser aus)'
    },
    annual: {
      thisYearNote: 'Von 2026 bleiben nur noch etwa zehn Tage. Der Jahresausklang (Dezember, Zi-Monat) ist unten enthalten.',
      nextYearNote: '2027 ist das Ding-Wei-Jahr — Feuer- und Erde-Energie kommen gemeinsam.',
      bestMonths: 'Glücksmonate', careMonths: 'Vorsichtsmonate',
      monthNames: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'],
      monthNote: 'Planen Sie wichtige Schritte in Monaten mit hohen Werten und halten Sie in niedrigen einen Moment inne.'
    },
    life: {
      chapters: { early: 'Kindheit (0–20)', mid: 'Mitte (20–40)', prime: 'Beste Jahre (40–60)', late: 'Spätere Jahre (60+)' },
      chapterLine: {
        early: ['Ein früher oder unruhiger Start, doch Sie finden schnell Ihren eigenen Weg.', 'Eine stetige Kindheit legt ein solides Fundament.', 'Helle frühe Jahre — Talent zeigt sich jung.'],
        mid: ['In der ersten Lebensmitte zahlt sich Innehalten für den Aufbau Ihrer Basis aus.', 'In der Mitte wird stetige Mühe zur Ernte.', 'Der Schwung der Mitte steigt — Großes wird geschafft.'],
        prime: ['In den besten Jahren wachsen die Pflichten — Energie und Geld gemeinsam führen.', 'Die besten Jahre verwandeln Erfahrung in gesellschaftliche Stellung.', 'Die besten Jahre öffnen sich kraftvoll — hier fällt die größte Ernte.'],
        late: ['Später macht Pflege von Gesundheit und Rhythmus das Leben leichter.', 'Die späteren Jahre geben die Wärme zurück, die Sie gegeben haben — ein stabiles Kapitel.', 'Die späteren Jahre öffnen sich weit — Kinder und Jüngere helfen großzügig.']
      },
      daewoonNote: 'Das Startalter Ihrer Glückszyklen wird aus den Tagen zwischen Geburt und dem nächsten Sonnenbegriff berechnet (3 Tage = 1 Jahr).',
      startAge: 'Glückszyklen beginnen', ageUnit: ' J.', from: 'ab', yearUnit: '',
      peak: 'Aufsteigend', turn: 'Wendepunkt', caution: 'Vorsicht',
      childTpl4: 'Ihre Stundensäule {gz} ({tg}) steht in der Stufe {stage}. {childLine}',
      childLine: ['Enge Bindung zu Kindern und Jüngeren; die Unterstützung wächst im späteren Leben.', 'Ein respektvoller Abstand zu Kindern und Jüngeren macht den Lebensabend angenehm.', 'Planen Sie die eigene Pflege im Alter und halten Sie regelmäßig Kontakt zu Ihren Kindern.'],
      childLocked: 'Geben Sie Ihre Geburtszeit ein, um die Stundensäule (Kinder- und Alterspalast) zu bestimmen und Ihre Kinderlinie sowie das Spätkapitel zu lesen.',
      lateLockedLine: 'Ohne die Stunde lesen wir nur den groben Strom des späteren Lebens. Mit ihr werden Zehn-Götter und zwölf Stufen Ihres Alterspalasts genau.',
      summarize: 'Lebensweg gesamt'
    },
    lucky: {
      color: 'Glücksfarbe', number: 'Glückszahl', direction: 'Glücksrichtung', item: 'Glücksgegenstand',
      luckyHours: 'Glücksstunden', careHours: 'Vorsichtsstunden',
      noHourData: 'Mit Ihrer Geburtsstunde wird es genauer',
      threeHourNote: 'Basis drei Säulen — geben Sie Ihre Geburtsstunde ein für schärfere Stundenwerte.',
      fourHourNote: 'Basis vier Säulen — genaue Stunden inklusive Ihrer Stundensäule.',
      avoidNone: 'In den nächsten 14 Tagen kollidiert kein Tag direkt mit Ihrem Tageszweig. Gehen Sie an Tagen mit wenig Energie einfach ruhig an.',
      avoidTpl: '{date} ({wd}) — {why}',
      avoidWhyClash: 'Kollision mit Ihrem Tageszweig — große Entscheidungen, Verträge und lange Reisen meiden',
      avoidWhyWeak: 'Ein Tag mit wenig Energie — halten Sie den Terminplan leicht',
      avoidWhyGood: 'Guter Tag — schön für wichtige Dinge',
      weekdays: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'],
      today: 'Heute', tomorrow: 'Morgen'
    },
    zodiac: {
      title: 'Westliches Sonnenzeichen', signs: ['Widder', 'Stier', 'Zwillinge', 'Krebs', 'Löwe', 'Jungfrau', 'Waage', 'Skorpion', 'Schütze', 'Steinbock', 'Wassermann', 'Fische'],
      elNames: { fire: 'Feuer', earth: 'Erde', air: 'Luft', water: 'Wasser' },
      line: ['Ein Zeichen, das wie ein Funke vorwärtsdrängt', 'Ein Zeichen, das Stein für Stein stetig aufbaut', 'Ein Zeichen, das die Welt durch Worte und Neugier liest', 'Ein Zeichen, das die tiefen Gezeiten des Herzens fühlt', 'Ein Zeichen, das auf der Bühne leuchtet', 'Ein Zeichen, das mit feiner Genauigkeit vollendet', 'Ein Zeichen, das Balance und Harmonie liebt', 'Ein Zeichen, das einmal entschieden den ganzen Weg geht', 'Ein Zeichen auf Freiheit und weiten Horizont gerichtet', 'Ein Zeichen, das zu hohen Gipfeln steigt', 'Ein Zeichen, das mit originellen Ideen führt', 'Ein Zeichen, das in Fantasie und Gefühl schwimmt'],
      y2027: '2027 erweitern Sie Ihren Blick einen Schritt — und gute Gelegenheiten erscheinen.',
      wheelNote: 'Außenring: die 12 westlichen Sternbilder. Mitte: Ihre vier Säulen.'
    },
    partnerUi: {
      title: 'Echte Berater — 1:1 Tiefenlesung',
      more: '🔄 Weitere Berater zeigen (aktualisieren)',
      all: 'Alle Berater auf ihrer Website sehen →',
      count: '{a}–{b} von {n} werden gezeigt',
      ctaDefault: 'Lesung beginnen →'
    },
    blunt: {
      title: 'Der ehrliche Teil — wir sagen nicht nur Gutes',
      sub: 'Ihr Geburtschart und Ihre Glückszyklen zeigen echte Schwachstellen und unsichere Phasen. Wir benennen sie offen, damit Sie sich vorbereiten können — dafür ist eine Lesung da.',
      consult: 'Dieser Teil lässt sich allein leicht falsch einschätzen. Fahren Sie mit einer tieferen persönlichen Lesung aus der Beratungskarte unten fort.',
      boxTitle: 'Klartext — worauf Sie achten sollten',
      tags: { rel: 'Kollisionen im Chart', yong: 'Schwaches nützliches Element', gis: 'Zu viel des Meide-Elements', excess: 'Element-Ungleichgewicht', period: 'Wackelige Phase', year: 'Schwaches Jahr', weak: 'Schwächster Bereich' },
      relName: { clash: 'Zweig-Kollision (沖)', hyeong: 'Bestrafung (刑)', wonjin: 'Wonjin-Grollkonflikt', hclash: 'Stamm-Kollision (沖)' },
      relMeaning: {
        clash: 'Eine Kollision im Chart deutet auf jähe Veränderungen an Schlüsselstellen (Partner, Heim, Job). Unter Zeitdruck können Beziehungen reißen — schlafen Sie eine Nacht über großen Entscheidungen.',
        hyeong: 'Ein Bestrafungsgefüge macht Reibung mit nahen Menschen und selbstzehrenden Stress wahrscheinlich. Wenn Starrsinn steigt, werden Worte scharf — verschieben Sie Ihre Antwort um einen Augenblick.',
        wonjin: 'Je enger die Bindung, desto mehr verborgener Groll kann sich ansammeln. Wenn Erwartungen nicht ausgesprochen werden, bleiben Missverständnisse jahrelang.',
        hclash: 'Eine Stamm-Kollision stellt Denken gegen Handeln, und Streit mit Älteren oder dem Partner kann sich wiederholen. Prüfen Sie die eigene Sache, bevor Sie andere überzeugen.'
      },
      tpl: {
        rel: 'In Ihrem Geburtschart steht {pair} in einer {rel}. {meaning}',
        yongWeak: 'Ihr nützliches Element, {el}, macht nur {pct} % des Charts aus. Der Antrieb reicht schnell nicht weit, Gelegenheiten verschwimmen am Ziel und blockierte Zeiten kreisen um dieselbe Stelle.',
        gisStrong: 'Das Meide-Element, {el}, nimmt {pct} % des Charts ein — mehr, als Ihnen guttut. Wird es stark, trüben Gier und Eile das Urteil: Geld, Verträge und Beziehungen doppelt prüfen.',
        excess: 'Das stärkste Element, {el}, dominiert mit {pct} %. Ein schiefes Chart macht Stärken zu Starrsinn, Misstrauen oder Ungeduld und schwächt die {organ}-Seite des Körpers.',
        daewoonLow: 'Im Alter von {ageStart}–{ageEnd} erreicht der {gz}-Glückszyklus {score} Punkte — Ihr wackeligstes Jahrzehnt. Dann keine großen Investitionen, Jobwechsel oder Verträge überstürzen; pflegen Sie zuerst Gesundheit und Familie.',
        yearLow: '{year}, das {gz}-Jahr, erreicht {score} Punkte — ein schwaches Jahr. Was Sie haben, zu schützen schlägt Expansion; {elNote}',
        yearGis: 'mit zu viel {el}-Energie laden übereilte Ergebnisse zu Fehlern ein.',
        yearNorel: 'teilen Sie Pläne in kleinere Schritte und verdoppeln Sie die Kontrolle.',
        lowDomain: 'Unter den acht Lebensbereichen hat {domain} mit {score} den niedrigsten Wert. {caution} Diesen wiederkehrenden Fehler zu bemerken ist der erste Schritt einer echten Beratung.',
        todayRel: 'Heute berührt der {gz}-Tag Ihre Tagessäule mit einer {rel}. Vermeiden Sie hitzige Diskussionen, impulsive Verträge und unnötige Reisen — verschieben Sie Entscheidungen auf morgen.',
        todayWeak: 'Der Gesamtwert von heute ist {score} — ein Tag mit wenig Energie. Nutzen Sie ihn zum Sortieren und Prüfen statt für große Schritte.',
        yearRel: '{year}, das {gz}-Jahr, berührt Ihre Tagessäule mit einer {rel} — {meaning}'
      }
    },
    related: {
      freeLabel: 'Kostenlos', storeName: 'Buchladen', storeDesc: 'E-Books, Praxis-Kits und Prüfungsratgeber in vier Sprachen',
      guidesName: '2027 Gratis-Ratgeber', guidesDesc: 'Kostenlose Ratgeber zu Prüfungen, Steuern, Gesundheit und Alltagsrecht',
      playName: 'Gratis-Spielplatz', playDesc: '100 Spiele — Karten, Schach, Go, Sudoku, Worträtsel — kostenlos, ohne Anmeldung',
      guidesGo: 'Ratgeber →',
      titles: {
        'money-leaks': '33 stille Geldlecks', 'etf-dividend-start': 'Erster ETF & Dividenden-Start', 'bizcalc-kit': 'Rechner für Freiberufler & Solo-Selbstständige', 'one-line-biz': 'Ein-Satz-Hebel', 'career-40-reset': 'Karriere & Vermögen mit 40+ neu ordnen', 'job-interview-kit': 'Interview- & Gehaltsverhandlungs-Kit', 'ai-workflow': 'KI-Workflows im Alltag — 12 Abläufe', 'creator-kit': 'Creator-Monetarisierung & Content-Kalender', 'calm-boundary': 'Ruhige Grenzen: 25 Sätze', 'burnout-reset-21': 'Der 21-Tage-Burnout-Reset', 'healthy-meeting-guide': 'Leitfaden für gesunde Treffen', 'health-aging': 'Langsam altern: Muskeln, Blutzucker, Schlaf', 'deep-sleep-routine': '20-Minuten-Abendroutine für tiefen Schlaf', 'blood-test-decoder': 'Ihre Blutwerte lesen', 'comic-money-escape': 'Dem Gehaltsscheck entkommen — Webtoon'
      }
    },
    wheel: { center: 'MEIN CHART', dayMaster: 'Tagesmeister', elements: 'Elemente' },
    /* 2026-12-22 — oranger Werbe-/Empfehlungskasten + 1-2-3-Rotation */
    spider: {
      label: 'KOSTENLOS EMPFOHLEN',
      title: 'Kostenlose Lektüren & Tools zum Weiterstöbern',
      sub: 'Die drei Links unten sind weitere kostenlose Dienste, die der Betreiber empfiehlt — ein Empfehlungsbereich, getrennt von Ihrer Lesung.',
      ranks: ['Nr. 1', 'Nr. 2', 'Nr. 3'],
      go: 'Jetzt öffnen',
      items: [
        { key: 'brain', icon: '🧠', title: 'Gehirnalter-Test', desc: 'Ihr Gehirnalter in 3 Minuten — Gedächtnis, Reaktion und Logik, kostenlos und ohne Anmeldung.', url: 'https://korenart.kr/play/brain/de/' },
        { key: 'benefit', icon: '💸', title: 'Versteckte Hilfen & Erstattungen in 30 Sekunden', desc: 'Altersgruppe, Haushalt und Situation wählen und Leistungen finden, auf die Sie Anspruch haben könnten.', url: 'https://korenart.kr/play/benefit/de/' },
        { key: 'tarot', icon: '🔮', title: 'Kostenloses Tarot & Traumdeutung', desc: 'Thema wählen, drei Karten tippen — heutige Lesung plus 36 Traumbedeutungen, kostenlos.', url: 'https://korenart.kr/play/tarot/de/' },
        { key: 'games', icon: '🎮', title: 'GAMEOK Gratis-Spiele & Rätsel', desc: '100 kostenlose Spiele — Karten, Schach, Go, Sudoku, Worträtsel — ohne Anmeldung.', url: 'https://korenart.kr/play/de/' }
      ]
    },
    subFree: '✨ Werbefrei ab 2,99 €/Monat',
    /* 2026-12-22 — CJ-Partnerangebote (Anzeige) für de */
    cj: {
      label: 'PARTNERSERVICE',
      title: 'Empfehlungen für jeden Tag',
      sub: 'Diese Links sind Partnerlinks (Werbung). Wenn Sie darüber einkaufen, erhalten wir eine kleine Provision — für Sie ändert sich der Preis nicht.',
      note: 'Anzeige · Provision bei qualifiziertem Kauf möglich. Angebote und Preise gelten wie beim Anbieter angezeigt.',
      items: [
        { id: 'nordvpn', icon: '🛡️', title: 'NordVPN — 40 % VPN-Angebot', desc: 'Schnelles, sicheres Surfen · 30 Tage Geld-zurück-Garantie', cta: 'Angebot ansehen →', url: 'https://www.tkqlhce.com/click-{PID}-13481868' },
        { id: 'corel', icon: '🎨', title: 'CorelDRAW Graphics Suite 2026', desc: 'Professionelle Grafiksoftware für Windows, Mac & Web', cta: 'Mehr erfahren →', url: 'https://www.tkqlhce.com/click-{PID}-17254474' },
        { id: 'rocket', icon: '🗣️', title: 'Rocket Languages — 20 % Rabatt auf preisgekrönte Sprachkurse', desc: 'Koreanisch, Japanisch, Spanisch & mehr · Online-Sprachkurse', cta: 'Sprachkurs ansehen →', url: 'https://www.dpbolvw.net/click-{PID}-15467038', urlGameok: 'https://www.jdoqocy.com/click-101966187-15467038' }
      ]
    } ,
    reviews: {
      title: 'Bewertungen (fließen in Bücher & Spiele ein)',
      sub: 'Echte Besucherbewertungen — nie geschönt oder gelöscht.',
      loading: 'Bewertungen werden geladen…',
      empty: 'Noch keine Bewertungen — schreib die erste ehrliche!',
      ph: 'Kurzfazit (z. B. Trifft genau zu!)',
      nickPh: 'Spitzname (optional · leer = Anonym)',
      anon: 'Anonym',
      send: 'Bewertung senden',
      thanks: 'Danke — deine Bewertung ist online.',
      err: 'Konnte gerade nicht gesendet werden. Bitte kurz danach erneut versuchen.',
      rate: 'Spamschutz: bis zu 3 Bewertungen pro 10 Minuten. Bitte kurz danach erneut versuchen.',
      pick: 'Bitte zuerst eine Sternebewertung wählen.',
      summary: '⭐ {avg} · {n} Bewertungen',
      more: 'Mehr Bewertungen',
      starAria: '{n} Sterne',
      inputAria: 'Kurzfazit'
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
