/* English dictionary — Starlight Tarot & Dream Dictionary (2026-12-21) */
(function (g) {
  g.TAROT_I18N = g.TAROT_I18N || {};
  g.TAROT_I18N.en = {
    lang: 'en', htmlLang: 'en', dateLocale: 'en-US',
    meta: {
      title: 'Starlight Tarot & Dream Dictionary — Free 3-Card Tarot Draw & 36-Dream Guide',
      desc: 'Pick a topic, tap three cards and get a one-page reading right away. Look up last night’s dream in one tap — 36 dreams with a luck meter and money, health and relationship readings. Free, no sign-up.'
    },
    brand: { name: 'Starlight Tarot', sub: '3-Card Tarot · Dream Dictionary' },
    nav: { store: '📚 Free bookshop', play: '🎮 Free games', lang: 'Language' },
    tabs: { tarot: '🔮 Draw 3 Tarot Cards', tarotSub: 'Pick a topic, tap 3 cards', dream: '🌙 Dream Dictionary', dreamSub: 'Tap one dream icon' },
    tarot: {
      tabLabel: 'Draw 3 tarot cards',
      step1Title: 'Step 1 · What would you like to know about?',
      step1Sub: 'Tap one big button. Then pick three cards — that’s all.',
      topics: [
        { id: 'general', icon: '🌞', label: 'Today’s Overall', hint: 'The energy of your whole day',
          verdicts: { low: 'Today is for tidying the flow and resting your body, not for starting something new.', mid: 'Half goes your way, half depends on timing. Hold big decisions back one beat.', high: 'Today rewards pushing forward. Finish one thing you have been putting off.' } },
        { id: 'money', icon: '💰', label: 'Money & Finances', hint: 'Money flowing in and out',
          verdicts: { low: 'Opening your wallet today is spending. Wait one day before you pay.', mid: 'Money comes in, but it leaves just as fast. Check your fixed costs first.', high: 'Finances are open today. Negotiating, settling and collecting what you are owed works in your favour.' } },
        { id: 'love', icon: '💞', label: 'Love & Family', hint: 'Partner, spouse and family',
          verdicts: { low: 'One sentence can turn into a misunderstanding. Put the reply down when emotions rise.', mid: 'Things are steady, but whoever reaches out first wins today. A short check-in is your best move.', high: 'Hearts are in tune today. A good time for confessions, making up and family gatherings.' } },
        { id: 'health', icon: '🫀', label: 'Health', hint: 'Body, sleep and energy',
          verdicts: { low: 'Do not ignore the tired signals your body is sending. An early night is the best prescription today.', mid: 'You are fine, but overdoing it will cost you tomorrow. Keep water and stretching close.', high: 'Energy is rising today. A good day to start a walk or a light workout.' } },
        { id: 'work', icon: '💼', label: 'Work & Business', hint: 'Job, clients and business luck',
          verdicts: { low: 'Today is for defence, not expansion. Check papers and numbers twice and delay signing.', mid: 'Your work is moving, but people are the variable. Put every promise and schedule in writing.', high: 'Work and business gain momentum today. Pitching, meeting and selling bring good results.' } }
      ],
      step2Title: 'Step 2 · Pick the three cards that draw your eye',
      step2Sub: 'Tap three of the five cards below. Each one flips over and opens your reading.',
      cardSelectAria: 'Turn over card {n}',
      pickCount: '{n} / 3 picked',
      building: 'Building your reading…',
      soundOn: '🔊 Sound on', soundOff: '🔇 Sound off',
      reshuffle: '🔄 Shuffle again', backToTopic: '← Choose another topic',
      upright: 'Upright', reversed: 'Reversed',
      reportKicker: 'Today’s Tarot Reading', reportTitle: '{topic} — Today’s Tarot Reading',
      overallLabel: 'Today’s luck index', overallOutOf: '/ 100', scoreAria: 'Today’s luck index {n} out of 100',
      bandLabel: { low: 'A day to be careful', mid: 'A steady day', high: 'A good flow' },
      cardsDiagramTitle: 'Your three cards', positions: ['Where you stand now', 'The direction of events', 'Advice for today'], positionsShort: ['Now', 'Flow', 'Advice'],
      aspectsTitle: 'Energy by area', aspectLabels: ['Money', 'Health', 'Love & family', 'Work & business'],
      interpTitle: 'Card-by-card reading', bluntTitle: 'The blunt warnings',
      luckyTitle: 'Today’s luck', luckyColor: 'Lucky colour', luckyTime: 'Lucky hours', luckyNumber: 'Lucky number',
      avoidTitle: 'Avoid today', doTitle: 'Try this today',
      redraw: '🔄 Start over', print: '🖨️ Print · Save PDF',
      topicBlunt: {
        general: ['Without a plan you will end up regretting something by evening. Pick one thing first.', 'Do not add appointments just because you feel good. One done properly is enough today.', 'Saying yes to every favour pushes your own work to the back of the queue.'],
        money: ['Impulse purchases, subscription renewals and lending to friends are today’s three leaks.', 'Money promises with great returns and no questions asked bring losses first. Check before you trust.', 'Just because cash is visible does not mean it is yours to spend. Leave the emergency fund alone.'],
        love: ['Replying in anger to an unread message only hurts the relationship.', 'Do not judge what your partner said by your own standards. One clarifying question prevents most misunderstandings.', 'Even within family, open money talks with numbers before emotions.'],
        health: ['Late-night caffeine, snacks and alcohol stack up in your body today.', 'Do not skip a check-up just because nothing hurts. Blood pressure and glucose numbers deserve a look now.', 'A steady walk beats a punishing workout today.'],
        work: ['Verbal schedules and rates become disputes later. Put them in writing.', 'Never send an email while angry. Save the draft and look again tomorrow.', 'Read the contract you sign today down to the small clauses.']
      },
      topicDos: {
        general: ['Choose one thing you must finish today and do it first.', 'Send a short message to the one contact you have been thinking about.'],
        money: ['Spend three minutes reviewing fixed costs and subscriptions. One or two leaks will show.', 'Write the expense in your budget before you decide with the card.'],
        love: ['Say or text one thing you were grateful for.', 'If a topic is heated, do not raise it today. Talk again tomorrow.'],
        health: ['Drink a glass of water first, then walk for 10 minutes.', 'Put the phone down an hour before bed.'],
        work: ['Before an important meeting, write today’s goal in one sentence.', 'If you need to say no, say it politely today instead of postponing.']
      },
      topicAvoid: {
        general: ['Too many decisions early in the day', 'Heavy late-night meals', 'Rushing into other people’s business'],
        money: ['Impulse buying', 'Renewing subscriptions', 'Answering requests to guarantee or lend'],
        love: ['Angry replies', 'Bringing up old stories', 'Being late for a date'],
        health: ['Too much caffeine', 'Late-night snacks', 'Overdoing exercise'],
        work: ['Leaving promises verbal only', 'Sending emails while angry', 'Skimming a contract']
      }
    },
    dream: {
      tabLabel: 'Dream dictionary', title: 'Dream Dictionary', sub: 'Tap one icon and the reading appears instantly. You can also search.',
      searchPh: 'Search a dream (e.g. snake, pig, water)', searchBtn: 'Search', searchAria: 'Search dreams',
      cats: { all: 'All', wealth: 'Money & luck', health: 'Health', love: 'Love & family', mind: 'Mind & feelings', life: 'Life & symbols' },
      tapHint: 'One tap on an icon opens the reading.', noResult: 'No dream matched. Try another word or tap one of the popular dreams below.',
      resultCount: '{n} dreams', reportKicker: 'Dream reading',
      gaugeTitle: 'Good-dream · Caution-dream index', goodLabel: 'Good dream', neutralLabel: 'Mixed dream', cautionLabel: 'Caution dream', scoreOutOf: '/ 100',
      aspectTitle: 'Index by area', aspects: ['Money', 'Health', 'Relationships'],
      summaryTitle: 'Core reading', wealthTitle: 'Money', healthTitle: 'Health', relationTitle: 'Relationships',
      bluntTitle: 'Straight talk', tipTitle: 'Try today', warnTitle: 'Watch out for', relatedTitle: 'Connected dreams',
      luckyColor: 'Lucky colour', luckyTime: 'Lucky hours', luckyNumber: 'Lucky number', back: '← Back to dreams', print: '🖨️ Print · Save PDF'
    },
    rec: {
      sectionTitle: 'Next — ranked 1 → 2 → 3', sectionSub: 'An exact match first, then something similar, then a fresh curiosity — so you do not stop at one page.',
      adLabel: 'FREE RECOMMENDED', affiliateLabel: 'PARTNER SERVICE', subscribeBtn: '✨ Go ad-free',
      rankLabels: ['#1 · Best match', '#2 · Similar pick', '#3 · Fresh curiosity'],
      pool: {
        fortune: { icon: '🔮', title: 'Your free Four Pillars chart', desc: 'Enter your birth date for today’s luck, 2026–2027 and lifetime readings plus your birth chart — free.', cta: 'See my chart →' },
        gameok: { icon: '🎮', title: '1-minute brain & mind refresh — free games', desc: 'Put the thinking down for a moment and relax with sudoku, chess or card games. Free.', cta: 'Play free games →' },
        calmBoundary: { icon: '🃏', title: 'Calm Boundaries — 25 scripts for difficult people', desc: 'Everyday psychology scripts to handle rude customers, hard requests and emotional drain.', cta: 'Read the book →', slug: 'calm-boundary' },
        familyTalk: { icon: '💬', title: '24 Ways to Talk Without a Family Fight', desc: '24 ways to say the same thing without it turning into an argument at home.', cta: 'Read the book →', slug: 'family-talk-24' },
        dream: { icon: '🌙', title: 'Curious about last night’s dream? — Dream Dictionary', desc: '36 dreams — pig, snake, water, fire, ancestors and more — with a good/caution index in one tap.', cta: 'Open the Dream Dictionary →', anchor: 'dream' },
        tarot: { icon: '🔮', title: 'Today’s 3-card tarot draw', desc: 'Pick a topic, tap three cards and get today’s reading right away.', cta: 'Draw the cards →', anchor: 'tarot' },
        randomGame: { icon: '🎲', title: 'Popular free game today', desc: 'Take a one-minute break with a game people are playing on right now.', cta: 'Play a game →' },
        moneyLeaks: { icon: '💸', title: '33 Silent Money Leaks', desc: 'Subscriptions, fees and habit spending — the practical list to find and plug money that slips away each month.', cta: 'Read the book →', slug: 'money-leaks' },
        freeMoneyLeak: { icon: '🧾', title: '[FREE] 3-minute fixed-cost & subscription check + savings calculator', desc: 'Review your monthly fixed costs and subscriptions in three minutes and see how much you can save.', cta: 'Get the free check →', slug: 'free-money-leak-kit' },
        comicMoney: { icon: '🗯️', title: 'Paycheck Escape — practical webtoon, episodes 1–10', desc: 'A free webtoon (episodes 1–4 free) that walks through fixed costs, subscriptions and tax traps.', cta: 'Read the webtoon →', slug: 'comic-money-escape' },
        healthAging: { icon: '🌿', title: 'Slow Aging — muscle, glucose, sleep & inflammation', desc: 'The exercise, food and sleep routines that slow ageing, collected in one guide.', cta: 'Read the book →', slug: 'health-aging' },
        deepSleep: { icon: '😴', title: 'The 20-Minute Night Routine for Deep Sleep', desc: 'An evening routine and sleep checklist for insomnia and early-morning waking.', cta: 'Read the book →', slug: 'deep-sleep-routine' },
        bloodTest: { icon: '🩸', title: 'Reading Your Blood Test — 30-minute guide', desc: 'A 30-minute guide to what the numbers on your health-check sheet actually mean.', cta: 'Read the book →', slug: 'blood-test-decoder' },
        career40: { icon: '🧭', title: '40+ Career & Asset Reset', desc: 'A practical guide to midlife career change, re-employment and rebuilding your assets with real numbers.', cta: 'Read the book →', slug: 'career-40-reset' },
        zeroAd: { icon: '🏪', title: 'Zero-Ad Regulars — 25 rules of shop psychology', desc: '25 principles small shops and solo businesses use to build regulars without ad spend.', cta: 'Read the book →', slug: 'zero-ad-regulars' },
        burnoutReset: { icon: '🔋', title: 'The 21-Day Burnout & Fatigue Reset', desc: 'How to reset chronic fatigue and burnout in 21 days when rest alone no longer helps.', cta: 'Read the book →', slug: 'burnout-reset-21' }
      }
    },
    ads: { label: 'AD', note: 'Advertisement' },
    links: {
      gameok: 'https://korenart.kr/play/en/',
      fortune: 'https://korenart.kr/play/fortune/en/',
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
    luckyColors: ['Gold', 'Crimson', 'Emerald', 'Navy', 'Violet', 'Silver grey', 'Coral', 'Teal', 'Amber', 'Rose', 'Ivory', 'Indigo'],
    luckyHours: ['7–9 a.m.', '9–11 a.m.', '11 a.m.–1 p.m.', '1–3 p.m.', '3–5 p.m.', '7–9 p.m.'],
    footer: {
      disclaimer: 'This reading weaves traditional tarot symbolism and dream lore for today’s reference and entertainment. It doesn’t predict or guarantee the future — for medical, legal or financial decisions, please consult a qualified professional.'
    }
  };
})(window);
