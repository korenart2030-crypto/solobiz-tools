window.BRAIN_I18N = {
  lang: "en",
  htmlLang: "en",
  locale: "en_US",
  meta: {
    title: "Free 1-Minute Brain Age Test — Memory, Reaction & Everyday Math (No Sign-Up)",
    desc: "Find out your brain age in 1 minute. A 3→5-digit memory span, a colour and Stroop reaction check, and 3 everyday math questions. Big buttons, no sign-up, 100% free, instant one-page report."
  },
  brand: { name: "Brain Age Lab", sub: "1-MINUTE COGNITIVE CHECK" },
  top: { store: "📚 Books", play: "🎮 Games", themeAria: "Switch light/dark screen", langAria: "Choose language" },
  hero: {
    badge: "Free 1-minute brain age test",
    h1: "Know your brain age in 1 minute",
    sub: "3–5 digit memory → colour-trap reaction → everyday math. Just tap big buttons. No sign-up, free.",
    chips: ["About 1 minute", "No sign-up", "Instant result", "Big text · big buttons"]
  },
  landing: {
    startBtn: "🧠 Start My Brain Age Test Now",
    startMeta: "About 1 minute · big buttons · no sign-up · 100% free",
    howTitle: "How it works",
    how: [
      { t: "① Instant memory", d: "3-digit warm-up → 5 digits → 3 positions. Look for about 4 seconds, then tap what you saw." },
      { t: "② Colour judgement", d: "2 warm-up trials, then 4 trap trials where the word and its ink colour disagree." },
      { t: "③ Everyday math", d: "3 questions: shopping, discount and a number pattern. It gets a little tougher each time." }
    ],
    note: "Built so anyone 50+ can just tap without thinking. Numbers, colours and questions are newly generated every run. Results are calculated only on this device and never sent anywhere."
  },
  s1: {
    ico: "🧠", step: "Stage 1", name: "Instant Memory",
    introTitle: "Stage 1 · Instant Memory",
    introDesc: "Remember the numbers and symbol positions that flash on screen, then tap them back. Three rounds: 3-digit warm-up → 5 digits → 3 positions. Press the big button when ready.",
    ready: "Start round 1 — show me",
    roundTitle: ["Quick! Remember this number", "This time 5 digits. Remember them", "Remember the 3 spots with symbols"],
    roundInputTitle: ["Tap the digits you just saw, in order", "Tap the 5 digits you just saw, in order", "Tap the 3 spots where symbols were"],
    roundSub: ["3 digits · warm-up", "5 digits · the real test", "3 of 6 cells"],
    roundOf: "Round {i} / 3",
    watching: "Hold on… remember",
    clear: "Clear", del: "Delete one",
    fbTitle: ["Round 1 result", "Round 2 result", "Round 3 result"],
    fbCorrect: "{n} correct",
    fbMem: "Answer {ans} · yours {mine}",
    fbPos: "Spots right: {n} / 3",
    next: ["To round 2 →", "To round 3 →", "To stage 2 →"]
  },
  s2: {
    ico: "⚡", step: "Stage 2", name: "Colour Judgement",
    introTitle: "Stage 2 · Colour Judgement",
    introDesc: "Tap the instructed colour as fast as you can. First 2 warm-up trials, then 4 trap trials where the word and its ink colour disagree. On the traps, tap the COLOUR of the ink, not the word!",
    ready: "Let's go",
    warm: "Tap the colour you are told, fast",
    stroop: "Don't read the word — tap the COLOUR of the ink!",
    prompt: "Tap {c}!",
    partWarm: "Warm-up", partStroop: "Focus trap",
    colors: { red: "red", blue: "blue", green: "green", yellow: "yellow" },
    good: "Correct!", bad: "Not quite",
    trialOf: "{i} / 6",
    fbTitle: "Stage 2 result",
    fbLine: "Accuracy {acc}% · average reaction {ms}ms",
    next: "To stage 3 →"
  },
  s3: {
    ico: "🧮", step: "Stage 3", name: "Everyday Math",
    introTitle: "Stage 3 · Everyday Math",
    introDesc: "3 questions: shopping, a real-life application and a number pattern. Question 1 is a warm-up, 2 is real-life, 3 is a pattern — a bit harder each time. Do it in your head, no paper.",
    ready: "Show questions",
    kinds: ["Warm-up question", "Real-life question", "Pattern question"],
    qOf: "{i} / 3",
    whyLabel: "How", correct: "Correct", wrong: "Not quite",
    next: "Next question →", seeResult: "See my result →",
    items: ["apple", "milk", "bread", "juice", "egg"],
    t: {
      mult: "Each {item} costs {price}. You buy {n}. What is the total?",
      discount: "A {item} priced {price} is {pct}% off. How much do you pay?",
      time: "A bus leaves at {start} and takes {mins} minutes. What time does it arrive?",
      change: "You buy a {item} for {price} and pay with {bill}. How much change do you get?",
      pattern: "{seq} — what number comes next?",
      why_mult: "{price} × {n} = {ans}",
      why_discount: "{pct}% of {price} = {off} off → {ans}",
      why_time: "{start} + {mins} min = {ans}",
      why_change: "{bill} − {price} = {ans}",
      why_arith: "The gap grows by {step} each time → {ans}",
      why_incr: "The gaps grow by 1, 2, 3, 4, 5 → {ans}",
      why_double: "Each number doubles → {ans}",
      why_minus: "The gap shrinks by {step} each time → {ans}",
      why_alt: "The gaps alternate {a}, {b}, {a}, {b} → {ans}"
    }
  },
  result: {
    kicker: "1-minute brain age report",
    title: "Your brain age",
    unit: "yrs",
    topFmt: "Top {p}%",
    ageNote: "A play score scaled against the average adult to 100 points.",
    summary: {
      b20: "A brain as sharp as most 20-somethings. That is rare — keep the maintenance habits from the prescriptions below.",
      b30: "Clear and sharp. But leave the weak link we flag in the prescriptions alone and you will feel it within three years.",
      b40: "Middle of the pack. Your daily routine is too comfortable for your brain — this is the turning point.",
      b50: "Caution zone. Memory and calculation speed show up in daily life first. Start the prescriptions today.",
      b60: "Let's be straight with you. It is time to train your brain and get a health check-up at the same time."
    },
    radarTitle: "Balance of the 3 areas",
    barsTitle: "Scores by area (out of 100)",
    domains: { memory: "Memory", speed: "Reaction", logic: "Math" },
    detail: {
      memory: "{mem}/11 correct",
      speed: "Avg reaction {ms}ms · accuracy {acc}%",
      logic: "{log}/3 math questions"
    },
    weakTag: "Weakest area", strongTag: "Strongest area", midTag: "Steady area", balTag: "Balanced",
    rxTitle: "3 blunt brain-care prescriptions",
    rxSub: "No empty praise. We point straight at the weak spots your numbers revealed, weakest first.",
    rxNum: ["Prescription 1", "Prescription 2", "Prescription 3"],
    measured: "What the numbers say", doToday: "Do this today",
    rx: {
      memory: {
        low: {
          t: "Memory is holding you back — {mem} of 11 correct",
          why: "You lost digits you had just seen within seconds. Before blaming age, the cause is a habit of looking without storing.",
          how: "From today, say phone numbers and your 4-item shopping list out loud twice, then write them down. Once each evening, recall 3 things you bought today ('recall three')."
        },
        mid: {
          t: "Memory is fair, but you store things passively — {mem} of 11 correct",
          why: "You held 3–5 digits but wobbled on positions. Without turning things into an image as you store them, they drop out fast.",
          how: "Split numbers into two chunks (e.g. 384 / 71) and picture a route or shop name as a mental map. 5 minutes of Sudoku a day."
        },
        high: {
          t: "Memory is in the top range — {mem} of 11 correct",
          why: "Sharp. But this level drops quickly the moment you stop using it.",
          how: "Each day pick one new 4–6 digit number and try to recall it 10 minutes later. 'New things' protect the brain better than repeating the same puzzle."
        }
      },
      speed: {
        low: {
          t: "Reaction speed is clearly slow — avg {ms}ms · accuracy {acc}%",
          why: "You hesitated most when the word and its colour disagreed. In daily life that is risky for fast decisions like transfers and scam calls.",
          how: "Walk briskly 10 minutes a day (5 days a week). Each morning name 3 colours you see before touching anything. Always count 3 seconds before pressing 'confirm'."
        },
        mid: {
          t: "Reaction speed is average — avg {ms}ms · accuracy {acc}%",
          why: "Simple colours were fast, but the 4 traps split your speed from your accuracy. Being quick and being hasty are not the same.",
          how: "Once a day, set a 60-second timer and play Sudoku or mental-math games. Before driving or withdrawing cash, pause 3 seconds and ask 'am I rushing?'."
        },
        high: {
          t: "Reaction speed is strong — avg {ms}ms · accuracy {acc}%",
          why: "Fast and accurate even on the traps. Exercise and sleep drive this speed, so look after your condition.",
          how: "3 times a week, walk 30 minutes while counting down from 100 by 7s (100, 93, 86…). Keep the 'confirm after a fast decision' habit."
        }
      },
      logic: {
        low: {
          t: "You missed more than one everyday-math question — {log} of 3",
          why: "Discounts, percentages and patterns blocked you without paper. Calculation slips are the quickest way for money to leak in shopping and contracts.",
          how: "When shopping, work out 10% of the price first (e.g. 10% of $80 → $8). Never do contract or tax figures in your head — write them down first."
        },
        mid: {
          t: "Everyday math is fair — {log} of 3",
          why: "Basic sums were fine, but percentages and patterns tripped you once. You were one line short: writing out the differences in order.",
          how: "Tonight, add up 3 lines of your spending by hand. For discounts, do '10% first, then multiply'. Solve one number pattern a day."
        },
        high: {
          t: "Everyday math is in the top range — {log} of 3",
          why: "Discounts and patterns were both spot on. To make this count, just watch the habit of calculating right but not double-checking.",
          how: "Re-check numbers on finance and tax papers a second way. Once a week, sum up your spending and explain the trend out loud."
        }
      }
    },
    retake: "Take the test again",
    medNote: "This result is not a medical diagnosis. If you notice memory decline in daily life, see a doctor for a check-up."
  },
  share: {
    title: "Share your result",
    btn: "📋 Share my result",
    previewLabel: "This is what gets copied",
    copied: "Copied! Paste it into your family chat.",
    failed: "Share window opened. If copying failed, long-press the text above to copy.",
    again: "Copied ✓",
    text: "🧠 My Brain Age: {age} (top {top}%)\nMemory {m} · Reaction {s} · Everyday Math {l}\nTake the free 1-minute test → {url}"
  },
  challenge: {
    title: "🔥 One level up: advanced brain challenge",
    desc: "Optional. If your score felt short, give your brain 5 more minutes with free Sudoku, memory and mental-math games.",
    btn: "Try the advanced brain games →",
    note: "Optional · free, no sign-up"
  },
  ad: { topLabel: "AD · Ad", recLabel: "FREE · RECOMMENDED", topPh: "Ad space" },
  rec: {
    title: "Worth a look next",
    ranks: ["Top pick", "#2", "#3"],
    games: { ico: "🧩", title: "Free brain-training games", desc: "Sudoku, memory, mental math and card puzzles — free, no sign-up", cta: "Play the games →", bookCta: "📖 Health & longevity books →" },
    fortune: { ico: "🔮", title: "Today's tarot, dream meaning & fortune", desc: "Daily fortune, dream dictionary and four-pillar reading — free", cta: "See today's fortune →" },
    money: { ico: "💸", title: "30-second tax & money check", desc: "Money people miss simply because nobody told them — check first", cta: "Take the 30-second check →" }
  },
  footer: {
    disclaimer: "This test is a brain-training game, not a medical diagnosis.",
    privacy: "Results are calculated on this device only and never sent to a server."
  }
};
