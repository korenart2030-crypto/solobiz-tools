/* English dictionary — Four Pillars & Western-Eastern Birth Chart (2026-12-21) */
(function (g) {
  g.FORTUNE_I18N = g.FORTUNE_I18N || {};
  g.FORTUNE_I18N.en = {
    loc: 'en', htmlLang: 'en', dateLocale: 'en-US',
    meta: {
      title: 'Free Four Pillars Birth Chart & Daily Horoscope — Today · 2026 · 2027 Fortune · Lifetime Reading',
      desc: 'Enter your birth date and time for a real Four Pillars (Saju) chart combined with Western zodiac: five-element balance, your useful element, 10-year luck cycles and 8 life areas — wealth, business, career, study, marriage, love, health and lucky connections — for today, 2026, 2027 and your lifetime. Free, no sign-up.'
    },
    brand: { name: 'Myeongri Hall', sub: 'Daily Horoscope & Eastern-Western Birth Chart', heroTitle: 'Daily Horoscope & Eastern-Western Birth Chart', heroSub: 'Your real Four Pillars chart is calculated from the exact 24 solar terms, then blended with your Western sun sign — five-element balance, your useful element, 10-year luck cycles and eight life areas, explained in plain words.' },
    heroChips: ['100% free · no sign-up', 'Three Pillars (3柱) & Four Pillars (4柱)', '8 life areas · 4 time horizons', 'Email saved only with your consent'],
    nav: { chart: 'Your Chart', today: 'Today', thisYear: '2026', nextYear: '2027', life: 'Lifetime', related: 'Books to grow your luck', zodiac: 'Charts', partner: 'Consultation' },
    langLabel: 'Language', themeToggle: 'Toggle dark / light', topbar: { store: '📚 Bookstore', play: '🎮 ' },
    ui: {
      formTitle: 'See your birth chart & fortune',
      formSub: 'Just choose your year, month and day to get a free reading. Birth time and gender are optional.',
      labelBirth: 'Date of birth',
      birthHint: 'Pick year, month and day (solar) — that is all you need. For the lunar calendar, open “For a more precise chart” below.',
      optSummary: 'For a more precise chart — lunar calendar · birthplace timezone · interests (optional)',
      sijinSelect: 'Pick an hour branch (leave as is if unsure)',
      tocLabel: 'Contents — tap to jump',
      labelCalendar: 'Solar / Lunar calendar',
      optSolar: 'Solar', optLunar: 'Lunar',
      labelLeap: 'This is a leap month',
      labelYear: 'Year of birth', labelMonth: 'Month', labelDay: 'Day',
      labelTimeMode: 'Birth time (optional)',
      optTimeUnknown: 'Time unknown (Three Pillars · 3柱)',
      optTimeKnown: 'Enter time (Four Pillars · 4柱)',
      labelTime: 'Time of birth',
      timeHint: 'Not sure of the exact minute? Pick the nearest 2-hour branch below. 23:00–01:00 is the Zi hour.',
      quickSijin: 'Quick pick by hour branch',
      labelTz: 'Timezone of birthplace',
      tzKst: 'Korea / Japan (UTC+9)',
      labelGender: 'Gender (optional · sets the luck-cycle direction)',
      optMale: 'Male', optFemale: 'Female',
      labelInterest: 'Top interests (chosen ones move to the top)',
      interestHint: 'Pick up to three. All eight life areas are still read in full.',
      labelEmail: 'Email (optional)',
      emailPh: 'e.g. name@example.com',
      labelConsent: 'I agree that my birth date, birth time and email may be stored to send me daily/yearly personalised fortune readings and age-group newsletters (optional)',
      consentNote: 'You can read every fortune for free without agreeing. If you do not tick this box, nothing you enter is stored on any server — it is calculated only on this screen.',
      btnSubmit: 'See my free reading',
      btnReset: 'Enter again',
      errDate: 'Please enter a valid birth date between 1919 and 2026.',
      errLunarDay: 'That day does not exist in this lunar month. Please check the date.',
      errEmail: 'You ticked consent — please add your email address too.',
      errEmailBad: 'Please check the format of your email address.',
      errTime: 'Please enter your birth time (hour : minute).',
      errYear: 'Please choose a year between 1919 and 2026.',
      toastNeedInput: 'Please enter your birth date first.',
      calculating: 'Building your chart from the solar calendar…',
      privacyLink: 'Read our privacy notice',
      hasResult: 'Your reading is ready — scroll down.'
    },
    labels: {
      gan: ['Jia', 'Yi', 'Bing', 'Ding', 'Wu', 'Ji', 'Geng', 'Xin', 'Ren', 'Gui'],
      zhi: ['Zi', 'Chou', 'Yin', 'Mao', 'Chen', 'Si', 'Wu', 'Wei', 'Shen', 'You', 'Xu', 'Hai'],
      animal: ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'],
      ganElem: ['Yang Wood', 'Yin Wood', 'Yang Fire', 'Yin Fire', 'Yang Earth', 'Yin Earth', 'Yang Metal', 'Yin Metal', 'Yang Water', 'Yin Water'],
      zhiAnimal: ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'],
      pillar: { year: 'Year', month: 'Month', day: 'Day', hour: 'Hour' },
      pillarShort: { year: 'Y', month: 'M', day: 'D', hour: 'H' },
      pillarMeaning: { year: 'Ancestry · youth', month: 'Parents · start', day: 'Self · partner', hour: 'Children · late life' },
      daymaster: 'Day Master',
      dayWord: ' day', yearGzWord: '', dayPillarWord: 'day pillar',
      emptyHour: 'Birth time unknown',
      emptyHourSub: 'Add the hour for precision',
      timeUnknownLabel: 'Birth time unknown',
      solarStr: 'Solar', lunarStr: 'Lunar', leapTag: '(leap month)',
      hourText: '{sijin} hour ({range})',
      sijinNames: ['Zi hour (23:00–00:59)', 'Chou hour (01:00–02:59)', 'Yin hour (03:00–04:59)', 'Mao hour (05:00–06:59)', 'Chen hour (07:00–08:59)', 'Si hour (09:00–10:59)', 'Wu hour (11:00–12:59)', 'Wei hour (13:00–14:59)', 'Shen hour (15:00–16:59)', 'You hour (17:00–18:59)', 'Xu hour (19:00–20:59)', 'Hai hour (21:00–22:59)'],
      sijinShort: ['Zi', 'Chou', 'Yin', 'Mao', 'Chen', 'Si', 'Wu', 'Wei', 'Shen', 'You', 'Xu', 'Hai'],
      hourRanges: ['23–01', '01–03', '03–05', '05–07', '07–09', '09–11', '11–13', '13–15', '15–17', '17–19', '19–21', '21–23'],
      monthShort: 'mo',
      tzOffsets: [-8, -7, -6, -5, 0, 1, 8, 9, 10],
      tzNames: ['US Pacific (UTC−8)', 'US Mountain (UTC−7)', 'US Central (UTC−6)', 'US Eastern (UTC−5)', 'UK · Portugal (UTC+0)', 'Central Europe (UTC+1)', 'China · Taiwan · Hong Kong (UTC+8)', 'Korea · Japan (UTC+9)', 'Eastern Australia (UTC+10)']
    },
    monthNamesLong: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    monthNamesShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    threeBadge: 'Three Pillars (3柱) reading', fourBadge: 'Four Pillars (4柱) full reading',
    threeNote: 'Birth time unknown, so this reading uses the six characters of the Year, Month and Day pillars. Add your birth hour to sharpen your later-life reading, children line, daily lucky hours and element balance.',
    fourNote: 'Full reading from all eight characters — your hour pillar is included in the element balance, useful element, luck cycles and late-life chapter.',
    termDayNote: 'You were born on a solar-term day. Depending on the exact hour, the month pillar can shift — please make sure your birth time is entered.',
    sections: {
      chartTitle: 'Your Four Pillars Chart', chartSub: '{pillars} · every character coloured by its element',
      elemTitle: 'Five-Element Balance', elemSub: 'The element you lack most (your useful element) is marked in gold',
      strengthTitle: 'Strong / Weak Balance', strengthSub: 'Is your energy overflowing, or does it need support?',
      yongTitle: 'Useful · Helpful · Avoid', yongSub: 'The element that lifts your chart, the one that helps it, and the one to be careful with',
      summaryTitle: 'Your chart at a glance',
      scoreboardTitle: '8-Area Scoreboard',
      focusTag: 'Top interest',
      overallLabel: 'overall',
      todayTitle: 'Today’s fortune', todaySub: '{date} · today’s pillar {gz}',
      monthsTitle: '{year} — month-by-month energy', monthsSub: '12 monthly bars — the best and the trickiest months are highlighted',
      bestMonths: 'Lucky months', careMonths: 'Careful months',
      luckyHoursTitle: 'Today’s lucky hours', luckyHoursSub: 'The best of today’s twelve double-hours for your chart',
      avoidTitle: 'Next 14 days — dates to be careful', avoidSub: 'Days that clash with your day branch, and days when your energy runs low',
      compassTitle: 'Lucky direction', clockTitle: 'Lucky hours',
      lifeTitle: 'Lifetime — innate nature & 10-year luck cycles', lifeSub: 'Childhood · midlife · later years on one 10-year luck curve',
      daewoonTitle: '10-Year Luck-Cycle Curve', daewoonSub: 'Higher points mean that decade carries you forward',
      chapterTitle: 'Childhood · Midlife · Later years', chapterSub: 'Three life chapters grouped from your luck-cycle scores',
      childTitle: 'Children & later-life palace',
      zodiacTitle: 'Western Zodiac Bonus', zodiacSub: 'Your sun sign by date, with a one-line 2027 outlook',
      wheelTitle: 'Eastern-Western Birth Chart Wheel', wheelSub: 'The 12 zodiac signs and your Four Pillars in one circle',
      relatedTitle: 'Books & free play to grow your luck', relatedSub: 'Practical guides and a free games playground linked to your reading',
      methodTitle: 'How this chart is calculated', methodBody: 'Your pillars are built from astronomically computed times of the 24 solar terms (Korea Standard Time) and Korea Astronomy Institute lunar calendar data. The year pillar turns at the Start of Spring (Lichun), and the day pillar changes at 23:00 (the night Zi hour). Element ratios add the hidden stems of every branch for six characters (Three Pillars) or eight (Four Pillars). The useful element is chosen from your strong/weak balance and the season. Luck cycles start on the 3-days-equals-1-year rule.',
      disclaimer: 'Fortune readings are traditional interpretative guidance for reflection and enjoyment. Please make big decisions with real-world facts in hand.',
      backTop: 'Back to top', adLabel: 'Advertisement',
      relatedFree: 'Free resources', relatedStore: 'Browse the bookstore', relatedPlay: 'Free games playground',
      lockedTitle: 'Add your birth hour to unlock more',
      lockedDesc: 'The Hour Pillar governs your later years and the children palace. Enter your birth time for a precise late-life chapter, children reading and hourly luck.',
      btnLock: 'Add my birth time',
      runAgain: 'Try another birth date',
      consentOkTitle: 'Your personalised fortune newsletter is booked',
      consentOkBody: 'Thank you for agreeing. We will email your daily and yearly personal readings plus age-group newsletters. You can stop them at any time.',
      consentPreviewTitle: 'Preview mode — the storage server is not connected yet',
      consentPreviewBody: 'Your reading is shown on this device only. Once the live service is connected, newsletters will go to the email you agreed to.',
      consentFailTitle: 'We could not send your request',
      consentFailBody: 'Please try again in a moment. Your reading stays right here.',
      consentUnchecked: 'Consent not ticked — calculated on this screen only, nothing stored anywhere.',
      privacyNote: 'Your details are stored only if you consent; without consent nothing is stored anywhere.',
      telDesktopNotice: 'Please use a mobile device for phone calls. On a desktop you can use the web reading instead.',
      toastClose: 'OK',
      none: 'none'
    },
    elements: {
      wood: { name: 'Wood (木)', short: 'Wood', colorName: 'Green', hex: '#2E8B57', dir: 'East', dirKey: 'E', nums: '3 · 8', season: 'Spring', organ: 'Liver · gallbladder · eyes', industry: 'Education, publishing, design, fashion', trait: 'Growth and beginnings, gentle momentum' },
      fire: { name: 'Fire (火)', short: 'Fire', colorName: 'Red', hex: '#C8452C', dir: 'South', dirKey: 'S', nums: '2 · 7', season: 'Summer', organ: 'Heart · vessels · small intestine', industry: 'Media, food, energy, electronics', trait: 'Passion and expression, shining reputation' },
      earth: { name: 'Earth (土)', short: 'Earth', colorName: 'Yellow', hex: '#B98A2F', dir: 'Centre', dirKey: 'C', nums: '5 · 0', season: 'Season changes', organ: 'Digestion · stomach · spleen', industry: 'Property, construction, farming, brokerage', trait: 'Mediation and stability, a trusted foundation' },
      metal: { name: 'Metal (金)', short: 'Metal', colorName: 'White / Silver', hex: '#7C8A96', dir: 'West', dirKey: 'W', nums: '4 · 9', season: 'Autumn', organ: 'Lungs · colon · skin', industry: 'Finance, machinery, law, security', trait: 'Decision and order, firm principles' },
      water: { name: 'Water (水)', short: 'Water', colorName: 'Black / Navy', hex: '#1F4E79', dir: 'North', dirKey: 'N', nums: '1 · 6', season: 'Winter', organ: 'Kidneys · bladder · bones · ears', industry: 'Trade, logistics, travel, shipping, telecom', trait: 'Wisdom and flexibility, deep flow' }
    },
    elementShort: ['Wood', 'Fire', 'Earth', 'Metal', 'Water'],
    tenGods: {
      bijian: { name: 'Companion (比肩)', short: 'Companion', line: 'Self-reliance and conviction — stands beside you, but also brings competition' },
      jiecai: { name: 'Rob Wealth (劫財)', short: 'Rob Wealth', line: 'Drive and daring — bold, yet money slips away easily' },
      shishen: { name: 'Eating God (食神)', short: 'Eating God', line: 'Blessings and talent — steady craft, healthy enjoyment' },
      shangguan: { name: 'Hurting Officer (傷官)', short: 'Hurting Officer', line: 'Wit and expression — original creativity that shines through words and skill' },
      piancai: { name: 'Indirect Wealth (偏財)', short: 'Indirect Wealth', line: 'Big money and opportunity — liquid, large-scale wealth and business instinct' },
      zhengcai: { name: 'Direct Wealth (正財)', short: 'Direct Wealth', line: 'Steady savings — honest, stable income and good housekeeping' },
      pianguan: { name: 'Seven Killings (偏官)', short: 'Seven Killings', line: 'Decisiveness in crisis — strong responsibility and a competitive edge' },
      zhengguan: { name: 'Direct Officer (正官)', short: 'Direct Officer', line: 'Honour and order — office, qualification, responsibility and rightful cause' },
      pianyin: { name: 'Indirect Resource (偏印)', short: 'Indirect Resource', line: 'Unusual wisdom and intuition — special gifts, deep thinking' },
      zhengyin: { name: 'Direct Resource (正印)', short: 'Direct Resource', line: 'Protection and learning — help from mentors, qualifications, honour, stability' }
    },
    groups: { bigyeop: 'Companion (比劫)', siksang: 'Output (食傷)', jaeseong: 'Wealth (財星)', gwanseong: 'Officer (官星)', inseong: 'Resource (印星)' },
    stages: {
      jangseng: { name: 'Birth', line: 'New sprout — beginnings, growth, help from benefactors' },
      mokyok: { name: 'Bath', line: 'Washed and newborn — change, sensuality, a slightly restless phase' },
      gwandae: { name: 'Cap', line: 'Putting on the cap — responsibility, growth, a name on the rise' },
      geonrok: { name: 'Prosperity', line: 'Drawing a stipend — independence, stability, steady results' },
      jewang: { name: 'Peak', line: 'The height of energy — leadership, but watch stubbornness' },
      soe: { name: 'Decline', line: 'The afternoon wanes — seasoned finishing, not speed' },
      byeong: { name: 'Illness', line: 'Fragile energy — care and rest, look after the body' },
      sa: { name: 'Death', line: 'Energy pauses — clearing out, letting go, preparing a new round' },
      myo: { name: 'Tomb', line: 'Gathering in — savings, secrets, tending the inner store' },
      jeol: { name: 'Cut-off', line: 'A break — endings and turns; letting go opens the next gate' },
      tae: { name: 'Conception', line: 'Still in the cradle — possibility and preparation, waiting' },
      yang: { name: 'Nurture', line: 'About to enter the world — hope and new life tomorrow' }
    },
    strength: {
      taegang: { name: 'Very strong', line: 'Overflowing energy — it needs an outlet' },
      singang: { name: 'Strong', line: 'A chart that pushes forward on its own power' },
      junghwa: { name: 'Balanced', line: 'A rare, well-balanced five-element chart' },
      sinnyak: { name: 'Gentle', line: 'Softer energy — needs support and nourishment' },
      taeyak: { name: 'Very gentle', line: 'Weak energy — rest and help are essential' }
    },
    yongRules: {
      strong_gwan: 'With strong energy, a touch of the Officer element (duty, discipline) keeps that power in the best order.',
      strong_sik: 'With strong energy, pouring it outward through Output (talent, expression, activity) opens your luck wide.',
      strong_jae: 'With strong energy, the Wealth element (practical results, money) brings the harvest home.',
      weak_in: 'With gentle energy, lean on Resource (learning, protection, mentors) to fill body and mind.',
      weak_bi: 'With gentle energy, Companion energy (peers, willpower, self-reliance) adds the support you need.',
      balance_low: 'Your elements are even; adding the smallest one completes the balance.',
      johoo: 'The season of your birth is lopsided, so the element that restores seasonal balance is your medicine.'
    },
    yong: { title: 'Useful element', hisin: 'Helpful element', gisin: 'Avoid', hsuchin: 'Burden', johoo: 'Seasonal balance', yongHint: 'Lifts your chart', hisinHint: 'Supports the useful element', gisinHint: 'The element to be careful with', johooHint: 'Balances the birth season' },
    dayMasters: [
      { title: 'Jia Wood (甲木) · The Tall Tree', trait: 'Like a tree reaching for the sky, you hold firm convictions and natural leadership. Generous, closely tied to mentors and elders — and when flexibility is missing, it can look like stubbornness.', keyword: 'Conviction · Leader · Generosity' },
      { title: 'Yi Wood (乙木) · Grass & Vine', trait: 'A soft, bending energy that wraps around whatever it meets. You have remarkable persistence, practical sense and a gentle way with people, so you adapt well anywhere.', keyword: 'Persistence · Adaptability · Grace' },
      { title: 'Bing Fire (丙火) · The Sun', trait: 'Bright, warm and open like the midday sun. Expressive and popular with nothing hidden — though you can flare up quickly now and then.', keyword: 'Passion · Expression · Brightness' },
      { title: 'Ding Fire (丁火) · The Candle', trait: 'Fine and tender like a candle lighting a dark room. Sharp intuition and artistic sense; you read people’s hearts deeply.', keyword: 'Delicacy · Intuition · Tenderness' },
      { title: 'Wu Earth (戊土) · The Mountain', trait: 'Solid and generous like a great mountain. People trust you and lean on you; once you decide, it is hard to move you.', keyword: 'Steadiness · Embrace · Trust' },
      { title: 'Ji Earth (己土) · The Field', trait: 'Thrifty and practical like a fertile field that feeds the harvest. Deeply considerate, careful with work, and private about what is inside.', keyword: 'Thrift · Practicality · Care' },
      { title: 'Geng Metal (庚金) · The Blade', trait: 'Quick to decide and loyal like hard steel. A strong sense of justice and tremendous drive — though direct words can clash.', keyword: 'Decisiveness · Loyalty · Drive' },
      { title: 'Xin Metal (辛金) · The Jewel', trait: 'Polished and refined like a cut gem. A keen aesthetic eye, a taste for perfection and a clear sense of self-respect.', keyword: 'Taste · Elegance · Polish' },
      { title: 'Ren Water (壬水) · The Ocean', trait: 'Large in scale and wise like the open sea. Flexible and embracing, meant for big things — once you catch the current, nothing stops you.', keyword: 'Scale · Wisdom · Flow' },
      { title: 'Gui Water (癸水) · The Dew', trait: 'Fine and clever like silent rain. Bright intuition, a caring heart and carefully laid plans.', keyword: 'Fine sense · Clever · Planning' }
    ],
    pillars60Titles: [
      'Tall tree by winter water', 'New shoot in frozen ground', 'Morning sun over the forest', 'Candle in spring light', 'Great mountain that forms a levee',
      'Grain in the summer field', 'Hard steel in fire', 'Jewel of the open field', 'Autumn river', 'Jewel touched with dew',
      'Tree on an autumn hill', 'Grass by an autumn stream', 'Lighthouse on a winter night', 'Fire by a winter hearth', 'Great mountain holding spring',
      'Spring field', 'Steel holding a furnace', 'Jewel of a summer day', 'Summer sea swell', 'Dew on a summer evening',
      'Tree meeting autumn', 'Grass in the autumn wind', 'Sunset sun', 'Candle under starlight', 'Great mountain by the water',
      'Winter field', 'Steel on a spring mountain', 'Jewel polishing spring', 'Where great rivers gather', 'Dew on a summer morning',
      'Tall tree lit by firelight', 'Grass in the summer field', 'Sun bending into autumn', 'Candle in autumn moonlight', 'Autumn mountain',
      'Autumn field by a stream', 'Steel in winter water', 'Snow-covered jewel', 'Great river of a spring day', 'Spring dew',
      'Tall tree where the dragon rises', 'Summer vine', 'Midday sun', 'Late-summer candle', 'Great mountain of early autumn',
      'Autumn field', 'Steel guarding autumn', 'Jewel by autumn water', 'Midwinter ocean', 'Dew on frozen ground',
      'Tall tree of a spring mountain', 'Grass of the spring field', 'Sun where the dragon rises', 'Summer candle', 'Great mountain at midday',
      'Late-summer field', 'Hard steel of autumn', 'Jewel of autumn', 'Autumn river mouth', 'Midwinter drizzle'
    ],
    pillars60Lines: [
      'Wisdom comes early and your mind is bright. Once a little warmth (Fire) arrives, you bloom.', 'Patient and methodical — what you build in later life is rich.', 'Strong momentum and brightness — your name is known early.', 'Rich feeling and easy charm; a natural for art and words.', 'Large ambition and exceptional responsibility.',
      'Diligent and thrifty; a good marriage brings extra strength.', 'Firm will and passion together — rest when feelings run hot.', 'Fine and tidy — steady effort earns trust and shine.', 'Quick mind and great resourcefulness; you carry big tasks.', 'Keen and refined; you like clean, exact things.',
      'Strong will and practical sense; you guard your wealth well.', 'Deep, flexible heart that shelters others; good for study and art.', 'Bright and alert — you light the path at night.', 'Warm heart and persistence; quiet effort shines at last.', 'Big vision and drive — you start new things well.',
      'Gentle and kind, so people gather around you; avoid giving too much.', 'Bold and large-scale; you read the big current.', 'Keen sense and clean charm; you shine through words and papers.', 'Lively and popular, quick to seize the moment.', 'Fine and practical — you build inner strength step by step.',
      'Fast decisions and strong action; you know when to move.', 'Refined, sensitive taste; with principles you never waver.', 'Warm embrace and responsibility; you light up many people.', 'Bright intuition and deep empathy; you read hearts well.', 'Strong self-respect and many talents — balance brings greatness.',
      'Honest and thrifty; steadiness is your strongest weapon.', 'Strong momentum and drive — a leader who opens new ground.', 'Keen taste and charm; you spot the good things.', 'Big ambition and scale — like a dragon reaching water.', 'Clever and quick to adapt; witty words are your gift.',
      'Full of passion and expression; a talent for lighting the way.', 'Gentle but gutsy; you handle reality carefully.', 'Quick decisions and action; good at changing the flow.', 'Artistic sense and refined taste; clean finishes are your craft.', 'Firm will and deep trust; you keep what must be kept.',
      'Embrace and practical sense together; you take care of people.', 'Bright mind and resourcefulness; catch opportunities as they flow.', 'Deep inner strength and endurance; patience brings great shine.', 'Big vision and bright vitality; you make people happy.', 'Fine and kind; you put people at ease.',
      'Big ambition and the power to seize opportunity.', 'Persistence and flexibility; you tie people together gently.', 'Sky-high momentum and passion — care for others and shine more.', 'Warm and steady; inner depth shines long.', 'Decisive and practical; you take on big things and finish them.',
      'Careful and thrifty; you bring in the harvest and finish cleanly.', 'Principle and loyalty; you carry responsibility to the end.', 'Bright and keen — one sentence can move people.', 'Deep wisdom and scale; master your emotional waves and rise.', 'Patient and deep; what you gather in waiting shines.',
      'Tall, upright and self-reliant — a natural leader.', 'Full of life and gentle — you help others grow.', 'Big vision and brightness; you shoulder big things.', 'Passion and delicacy — a gift for art and planning.', 'Strong momentum and leadership; temper your power and achieve much.',
      'Thrifty, practical and deep-rooted; you harvest well.', 'Quick decisions and loyalty; principles earn trust.', 'Keen and refined; clean charm lights up the room.', 'Big ambition and embrace; you complete the great flow.', 'Flexible and wise; deep thought brings people back to life.'
    ],
    domains: {
      wealth: { name: 'Wealth', short: 'Wealth', icon: '💰', q: 'Where does money come in, and where does it leak?' },
      business: { name: 'Business', short: 'Business', icon: '🏢', q: 'Open new ground, or consolidate?' },
      career: { name: 'Career', short: 'Career', icon: '💼', q: 'Where are your place and your name heading?' },
      study: { name: 'Study & Exams', short: 'Study', icon: '🎓', q: 'Study, exams and the gate to passing' },
      marriage: { name: 'Marriage', short: 'Marriage', icon: '💍', q: 'Partnership, home and married life' },
      love: { name: 'Love', short: 'Love', icon: '💗', q: 'Where the heart goes, how romance flows' },
      health: { name: 'Health', short: 'Health', icon: '🫀', q: 'Body and mind — what to look after' },
      noble: { name: 'Lucky Connections', short: 'Benefactors', icon: '🤝', q: 'Who will lend you a hand?' }
    },
    periods: {
      today: { name: 'Today', short: 'Today', lead: 'Today, ' },
      y2026: { name: '2026 (Bing-Wu year)', short: '2026', lead: 'In 2026, ' },
      y2027: { name: '2027 (Ding-Wei year)', short: '2027', lead: 'In 2027, ' },
      life: { name: 'Lifetime', short: 'Lifetime', lead: 'Over a lifetime, ' }
    },
    tierNames: ['Care', 'Steady', 'Rising', 'Great'],
    tierHints: ['Better to pause a beat', 'Flows without forcing', 'The current is with you', 'A precious window — don’t miss it'],
    tierSeparator: ' pts · ',
    oneLine: {
      wealth: ['Time to stop leaks — check your spending first', 'Steady as usual — pause before big purchases', 'Income is rising — tidy up your books', 'Money follows you — opportunity knocks twice'],
      business: ['Focus on what to protect rather than expand', 'Runs smoothly — look after regulars', 'Deals are growing — good offers arrive', 'Time to scale — make your pitch with confidence'],
      career: ['Don’t rush decisions — strengthen your position', 'A good time to build skills quietly', 'Your name is rising — opportunity is visible', 'Your work shines — step forward'],
      study: ['Focus wobbles — study in short blocks', 'A steady day to build the basics', 'A sharp mind — strong on applied questions', 'Luck for exams — great for tests and talks'],
      marriage: ['Words may miss each other — pause a beat', 'As usual, a little care is enough', 'Hearts are in tune — share your gratitude', 'Good news for the household'],
      love: ['Heart easily swayed — don’t rush', 'A calm day to get to know someone slowly', 'Butterflies are maturing — step closer', 'A bond deepens — a confession goes well'],
      health: ['Listen to your body’s signals', 'Rest and care as usual — steady', 'Condition is lifting — light exercise is good', 'Energy is full — a great day to be active'],
      noble: ['Rely on yourself more than on others today', 'Share a hello with someone close', 'A benefactor’s help reaches you', 'Great help arrives — a perfect day to ask']
    },
    tips: {
      wealth: [
        ['Close the wallet and just log your spending today', 'No guarantees, lending or impulse buys', 'Cut one fixed expense and luck opens'],
        ['Check the ratio of spending to saving', 'Pause a beat on new investments or loans', 'A thrifty plan beats a small discount'],
        ['List your income on one page', 'A good time to collect pending refunds', 'Compare one more day before a big purchase'],
        ['Accept even small offers gladly', 'Set aside 10% of what comes in first', 'Check contracts and invoices carefully today']
      ],
      business: [
        ['Postpone big investment or expansion to next month', 'Politely refuse promises without substance', 'Review your cash-flow sheet once today'],
        ['Focus on existing customers over new expansion', 'Check expenses and stock in numbers', 'Keep promises short and clear'],
        ['Focus on one product that is working', 'Keep terms with partners in writing', 'It’s fine to ask others for help first'],
        ['Step up to pitches and meetings that open doors', 'Note one customer comment and act on it', 'Test the market with a small trial first']
      ],
      career: [
        ['Hold the decision and talk with a senior', 'Admit mistakes quickly and fix them', 'Review before any job or contract change'],
        ['Quietly finish what you usually do, well', 'Think one more day before a heated resignation', 'Accept colleagues’ requests within clear limits'],
        ['A good time to build skills — invest in learning', 'Organise tasks so your results show', 'Watch for HR and review news'],
        ['A chance to sign your name on your work', 'Reach out to seniors and colleagues first', 'For interviews or talks, step up with confidence']
      ],
      study: [
        ['Instead of cramming, break it into 10-minute blocks', 'Check your exam schedule and materials now', 'If tired, rest 15 minutes first'],
        ['Build basics by re-reading rather than memorising', 'Put the phone away for a moment before studying', 'Stuck memorising? Start with practice questions'],
        ['Organising your mistake notebook lifts scores fast', 'Keep the same 30 minutes every day', 'Split the exam scope into three parts'],
        ['A perfect time to start a new chapter or certificate', 'Summarise what you learned on one page right away', 'Use a study group or a teacher’s help']
      ],
      marriage: [
        ['If angry, think one more day before speaking', 'Ask directly instead of guessing', 'Don’t carry family issues outside'],
        ['Don’t hold onto hurt — say it gently', 'Respect each other’s own time', 'Double-check big decisions together'],
        ['Listening to the end brings you closer', 'Do one chore first without being asked', 'Mark a small anniversary and luck improves'],
        ['Tell your partner one word of thanks', 'Set aside time for a meal or a walk together', 'A good day to decide family matters together']
      ],
      love: [
        ['Hold back emotional words — pause a beat', 'Don’t let reply speed sway your heart', 'Focus on settling your heart over new meetings'],
        ['Don’t rush — get to know slowly', 'Ask honestly instead of being jealous or guessing', 'Keep some time to yourself too'],
        ['Keep in touch often and build the bond', 'Learn one of their tastes', 'A light plan warms the relationship'],
        ['Say hello first to the one who draws your heart', 'Honest words and confessions land well', 'Make a plan to do something together']
      ],
      health: [
        ['Rest well today and watch the body’s signals', 'Keep screens away before bed', 'If pain or dizziness lingers, see a doctor'],
        ['A light walk suits you better than hard exercise', 'Keep meal times regular', 'Sip warm or room-temperature water often'],
        ['Keep your usual sleep hours', 'Warm home cooking beats greasy food', 'Stretch your shoulders and lower back'],
        ['Walk 20 minutes even lightly and drink water', 'Book a check-up while you feel well', 'A good laugh is today’s medicine']
      ],
      noble: [
        ['Don’t count on others — handle your own work today', 'Make the scope of requests clear', 'Share a worry briefly with someone you trust'],
        ['Instead of stewing alone, ask once', 'Politely decline requests without a fair cause', 'Reach out first to someone close'],
        ['Compliment a colleague in one sentence', 'Don’t hesitate on small requests', 'Always pass on thanks for help received'],
        ['Ask first and a benefactor gladly steps up', 'Send a hello to an old mentor or friend', 'Have one deep conversation in a gathering']
      ]
    },
    caution: {
      wealth: 'Avoid impulse purchases, guarantees and lending.',
      business: 'Beware rushed expansion and promises made only of words.',
      career: 'Wait one more day before an emotional resignation or job change.',
      study: 'Daily 30-minute repetition beats last-minute cramming.',
      marriage: 'Hear your partner out to the end before judging.',
      love: 'Choose one honest sentence over jealousy and guessing.',
      health: 'Don’t let sleep and meal times wobble.',
      noble: 'Politely decline requests without a fair cause.'
    },
    why: {
      today: 'Today is {gz} day — {tg} energy arrives for your Day Master {dm}{rel}. {tierLine}',
      year: '{year} is a {gz} year — {tg} energy arrives for your Day Master {dm}{rel}. {tierLine}',
      life: 'In your natal chart, {group} energy takes {share}% of the total{extra}. {tierLine}',
      rel: { clash: ', clashing with your day branch — a day of big change', combine: ', combining with your day branch — valuable connections reach you', samhap: ', forming a half-combination with your day branch — energies gather', hyeong: ', touching a punishment with your day branch — a sensitive day', wonjin: ', forming a wonjin grudge-clash with your day branch — resentment builds easily', same: ', doubling the energy of your day branch', hgap: ', stems combining — bonds form', hclash: ', stems clashing — opinions rub the wrong way' },
      relShort: { clash: 'branch clash', combine: 'branch combine', samhap: 'half-combine', hyeong: 'punishment', wonjin: 'wonjin clash', hgap: 'stem combine', hclash: 'stem clash' },
      tierLine: ['Energy is low now — pausing a beat is wise.', 'Flows comfortably if you don’t overdo it.', 'Supporting your useful element — a pleasant current carries you.', 'Aligned with your useful element — today’s luck comes alive.'],
      johooExtra: ' (adding {el} energy balances the season even better)'
    },
    annual: {
      thisYearNote: 'Only about ten days of 2026 remain. The year-end flow (December Zi month) is included below.',
      nextYearNote: '2027 is the Ding-Wei year — Fire and Earth energy arriving together.',
      bestMonths: 'Lucky months', careMonths: 'Careful months',
      monthNames: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      monthNote: 'Plan key moves in high-scoring months and pause a beat in low ones.'
    },
    life: {
      chapters: { early: 'Childhood (0–20)', mid: 'Midlife (20–40)', prime: 'Prime years (40–60)', late: 'Later years (60+)' },
      chapterLine: {
        early: ['An early or uneven start, yet you find your own path quickly.', 'A steady childhood that lays a solid foundation.', 'Bright early years — talent shows itself young.'],
        mid: ['In early midlife, pausing to build your base pays off.', 'Midlife is when steady effort turns into harvest.', 'Midlife momentum surges — big things get done.'],
        prime: ['In your prime years, duties grow heavier — manage energy and money together.', 'Prime years turn accumulated experience into social standing.', 'Prime years open powerfully — the biggest harvest is made here.'],
        late: ['In later years, caring for health and rhythm makes life easier.', 'Later years return the warmth you gave — a stable chapter.', 'Later years open wide — children and juniors lend generous support.']
      },
      daewoonNote: 'The starting age of your luck cycles is counted from the days between your birth and the nearest solar term (3 days = 1 year).',
      startAge: 'Luck cycles start', ageUnit: 'y', from: 'from', yearUnit: '',
      peak: 'Rising', turn: 'Turning point', caution: 'Care',
      childTpl4: 'Your Hour Pillar {gz} ({tg}) sits in the {stage} stage. {childLine}',
      childLine: ['Deep ties with children and juniors; support grows in later years.', 'A respectful distance from children and juniors makes a comfortable late life.', 'Plan your own care for later years and check in often with your children.'],
      childLocked: 'Enter your birth time to set the Hour Pillar (the children & late-life palace) and read your children line and late-life chapter.',
      lateLockedLine: 'Without the hour we read only the broad late-life current. With it, the Ten God and twelve stages of your later-life palace are precise.',
      summarize: 'Lifetime overall'
    },
    lucky: {
      color: 'Lucky colour', number: 'Lucky number', direction: 'Lucky direction', item: 'Lucky item',
      luckyHours: 'Lucky hours', careHours: 'Care hours',
      noHourData: 'Add your birth hour for more precision',
      threeHourNote: 'Three Pillars basis — add your birth hour for sharper hourly scores.',
      fourHourNote: 'Four Pillars basis — precise hours including your Hour Pillar.',
      avoidNone: 'No day clashes head-on with your day branch in the next 14 days. Just go easy on low-energy days.',
      avoidTpl: '{date} ({wd}) — {why}',
      avoidWhyClash: 'Clash with your day branch — avoid big decisions, contracts and long trips',
      avoidWhyWeak: 'A low-energy day — keep the schedule light',
      avoidWhyGood: 'Good day — nice for important matters',
      weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      today: 'Today', tomorrow: 'Tomorrow'
    },
    zodiac: {
      title: 'Western Sun Sign', signs: ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'],
      elNames: { fire: 'Fire', earth: 'Earth', air: 'Air', water: 'Water' },
      line: ['A sign that pushes forward like a spark', 'A sign that builds steadily, stone by stone', 'A sign that reads the world through words and curiosity', 'A sign that feels the deep tides of the heart', 'A sign that shines on the stage', 'A sign that completes things with fine precision', 'A sign that loves balance and harmony', 'A sign that goes all the way once decided', 'A sign aimed at freedom and wide horizons', 'A sign that climbs towards high places', 'A sign that leads with original ideas', 'A sign swimming in imagination and feeling'],
      y2027: 'In 2027, widen your view one step and good opportunities appear.',
      wheelNote: 'Outer ring: the 12 Western signs. Centre: your four pillars.'
    },
    partnerUi: {
      title: 'Real advisors — 1:1 in-depth reading',
      more: '🔄 Show other advisors (refresh)',
      all: 'See all advisors on their site →',
      count: 'Showing {a}–{b} of {n}',
      ctaDefault: 'Start a reading →'
    },
    blunt: {
      title: 'The candid part — we do not only tell you good news',
      sub: 'Your natal chart and luck cycles show real weak spots and shaky periods. We name them honestly so you can prepare — that is what a reading is for.',
      consult: 'This part is easy to misjudge on your own. Continue with a deeper personal reading from the consultation card below.',
      boxTitle: 'Straight talk — what to watch',
      tags: { rel: 'Natal clashes', yong: 'Weak useful element', gis: 'Excess of the adverse element', excess: 'Element imbalance', period: 'Shaky period', year: 'Weak year', weak: 'Weakest area' },
      relName: { clash: 'branch clash (冲)', hyeong: 'punishment (刑)', wonjin: 'wonjin grudge-clash', hclash: 'stem clash (沖)' },
      relMeaning: {
        clash: 'A clash in your chart points to abrupt changes in key positions (partner, home, job). When you are rushed, relationships can snap — sleep on big decisions for a day first.',
        hyeong: 'A punishment structure makes friction with close people and self-consuming stress likely. When stubbornness rises, words turn sharp — delay your reply by one beat.',
        wonjin: 'The closer the bond, the more hidden resentment can pile up. If expectations are not said out loud, misunderstandings linger for years.',
        hclash: 'A stem clash sets your thoughts against your actions, and disputes with seniors or a partner can repeat. Doubt your own case before persuading others.'
      },
      tpl: {
        rel: 'In your natal chart, {pair} sits in a {rel}. {meaning}',
        yongWeak: 'Your useful element, {el}, makes up only {pct}% of the chart. Drive runs out quickly, so opportunities blur at the finish and blocked times circle the same spot.',
        gisStrong: 'The adverse element, {el}, takes {pct}% of the chart — more than is good for you. When it strengthens, greed and haste cloud judgment: double-check money, contracts and relationships.',
        excess: 'The strongest element, {el}, dominates at {pct}%. A skewed chart turns strengths into stubbornness, distrust or impatience, and weakens the {organ} side of the body.',
        daewoonLow: 'Ages {ageStart}–{ageEnd}, the {gz} luck cycle scores {score} — your shakiest decade. Do not rush big investments, job changes or contracts then; tend health and family first.',
        yearLow: '{year}, the {gz} year, scores {score} — a weak year. Protecting what you have beats expanding; {elNote}',
        yearGis: 'with excess {el} energy, rushing results invites mistakes.',
        yearNorel: 'split plans into smaller steps and double the checking.',
        lowDomain: 'Among the eight life areas, {domain} scores lowest at {score}. {caution} Noticing this repeating mistake is the first step of a real consultation.',
        todayRel: 'Today, the {gz} day touches your day pillar with a {rel}. Avoid heated arguments, impulse contracts and needless travel — push decisions to tomorrow.',
        todayWeak: 'Today’s overall score is {score} — a low-energy day. Use it for sorting and checking rather than forcing big moves.',
        yearRel: '{year}, the {gz} year, touches your day pillar with a {rel} — {meaning}'
      }
    },
    related: {
      freeLabel: 'Free', storeName: 'Bookstore', storeDesc: 'E-books, practical kits and exam guides in four languages',
      guidesName: '2027 Free Guides', guidesDesc: 'Free guides on exams, tax, health and everyday law',
      playName: 'Free Playground', playDesc: '100 games — cards, chess, Go, sudoku, word puzzles — free, no sign-up',
      titles: {
        'money-leaks': '33 Silent Money Leaks', 'etf-dividend-start': 'First ETF & Dividend Investing', 'bizcalc-kit': 'Freelance & Solo Business Calculators', 'one-line-biz': 'One-Line Leverage', 'career-40-reset': '40+ Career & Asset Reset', 'job-interview-kit': 'Interview & Salary Negotiation Kit', 'ai-workflow': 'AI Workflow Automation — 12 Workflows', 'creator-kit': 'Creator Monetization & Content Calendar', 'calm-boundary': 'Calm Boundaries: 25 Scripts', 'burnout-reset-21': 'The 21-Day Burnout Reset', 'healthy-meeting-guide': 'Healthy Meeting Guide', 'health-aging': 'Slow Aging: Muscle, Glucose, Sleep', 'deep-sleep-routine': '20-Minute Night Routine for Deep Sleep', 'blood-test-decoder': 'Reading Your Blood Test', 'comic-money-escape': 'Paycheck Escape — Webtoon'
      }
    },
    wheel: { center: 'MY CHART', dayMaster: 'Day Master', elements: 'Elements' },
    /* 2026-12-22 P2-1: shared orange ad/recommendation box + 1-2-3 ranked rotating spider */
    spider: {
      label: 'FREE RECOMMENDED',
      title: 'Free reads & tools to explore next',
      sub: 'The three links below are other free services recommended by the operator — a recommendation area kept separate from your reading.',
      ranks: ['#1', '#2', '#3'],
      go: 'Open now',
      items: [
        { key: 'brain', icon: '🧠', title: 'Brain Age Test', desc: 'Find your brain age in 3 minutes — memory, reaction and logic, free and without sign-up.', url: 'https://korenart.kr/play/brain/en/' },
        { key: 'benefit', icon: '💸', title: 'Hidden benefits & refunds in 30 seconds', desc: 'Pick your age band, household and situation to find benefits you may qualify for.', url: 'https://korenart.kr/play/benefit/en/' },
        { key: 'tarot', icon: '🔮', title: 'Free Tarot & Dream Dictionary', desc: 'Choose a topic, tap three cards — today’s reading plus 36 dream meanings, free.', url: 'https://korenart.kr/play/tarot/en/' },
        { key: 'games', icon: '🎮', title: 'GAMEOK Free Games & Puzzles', desc: '100 free games — cards, chess, Go, sudoku, word puzzles — no sign-up.', url: 'https://korenart.kr/play/en/' }
      ]
    } ,
    reviews: {
      title: 'Reviews (used to improve our books & games)',
      sub: 'Real visitor reviews — never edited or deleted.',
      loading: 'Loading reviews…',
      empty: 'No reviews yet — be the first to leave an honest one!',
      ph: 'One-line review (e.g. Spot on!)',
      nickPh: 'Nickname (optional · blank = Anonymous)',
      anon: 'Anonymous',
      send: 'Post review',
      thanks: 'Thank you — your review is posted.',
      err: 'Could not post right now. Please try again shortly.',
      rate: 'Spam guard: up to 3 reviews per 10 minutes. Please try again shortly.',
      pick: 'Please choose a star rating first.',
      summary: '⭐ {avg} · {n} reviews',
      more: 'See more reviews',
      starAria: '{n} stars',
      inputAria: 'One-line review'
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
