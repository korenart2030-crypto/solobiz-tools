/* pet-core.js — companion pet room (puppy / kitten, one evening meal per day) shared core — STAGING PROTOTYPE
 * Used by the pet room (pet-app.js) and the embeddable mini widget (pet-mini-widget.js).
 * No UI strings live here: every visible word comes from the page's single-language i18n file.
 */
(function (global) {
  'use strict';

  if (!global.kpPetVoice) {
    global.kpPetVoice = function (cue, cb) {
      if (global.KorenPetSound) global.KorenPetSound.play(cue, cb);
      else global.kpPendingVoice = { cue: cue, cb: cb, at: Date.now() };
    };
    var soundScript = document.createElement('script');
    soundScript.src = '/pet/shared/pet-sound.js?v=ka20-efc729d41db58448';
    (document.head || document.documentElement).appendChild(soundScript);
  }

  var LS_KEY = ('korenart_pet_state_v1' + ((document.documentElement.lang || 'ko').slice(0,2).toLowerCase() === 'ko' ? '' : '_' + (document.documentElement.lang || 'ko').slice(0,2).toLowerCase()));
  var VERSION = 1;

  /* ---- tuning constants (documented in WORKER_PUSH_DESIGN.md / REPORT.md) ---- */
  var FEED_HOUR = 19;                 // daily dinner cycle resets at 19:00 local time
  var ACTIVE_MIN_CAP = 8;             // active minutes counted per day (x10 -> affinity)
  var BONUS_PER_PAST_DAY = 60;        // pastActiveBonus per past active day
  var SLEEP_IDLE_MS = 25000;          // baby stage falls asleep after 25s idle (wakes on visit/interaction)
  var EXCITED_MS = 6500;              // after-feeding joyful animation window
  var GREET_MS = 3200;                // wake-up greeting window

  var COND_MIN = 15, COND_MAX = 100;  // floor 15% — never dies
  /* Final economy (#70398 / #70430):
   *   every day starts hungry at 15~20% -> one evening meal recovers UP TO 50% (+500,000 nyang)
   *   -> games / books / fortune / AI consult add +15~25% each (2~3 fill the rest) -> 100% = home +2,000,000 nyang
   *   -> 5 full charges (stamps 1/5..5/5) = 1 free reading ticket */
  var DAILY_START_MIN = 15, DAILY_START_MAX = 20;
  var FEED_CAP = 50;
  var FEED_BONUS = 500000;
  var FULL_BONUS = 2000000;
  var STAMP_GOAL = 5;
  var TICKET_REWARD = 1;
  var PAT_MIND = 10, PAT_DAILY_CAP = 20;

  /* Activity events: +15~25% per activity to both gauges (2~3 activities fill the remaining 50%) */
  var EVENT_GAIN = { game_win: 20, game_lose: 5, read_start: 5, read_done: 25, fortune_good: 20, fortune_care: 10, shop_wish: 5, ai_consult: 25 };
  var EVENT_BODY = EVENT_GAIN;
  var EVENT_MIND = EVENT_GAIN;
  var REACTION_MS = { game_win: 1500, game_lose: 1500, read_start: 1500, read_done: 1500, fortune_good: 1500, fortune_care: 1500, shop_wish: 1500, ai_consult: 1500 };
  var REACTION_FACE = { game_win: 'excited', game_lose: 'hungry', read_start: 'happy', read_done: 'excited', fortune_good: 'excited', fortune_care: 'hungry', shop_wish: 'happy', ai_consult: 'excited' };
  var EVENTS = ['game_win', 'game_lose', 'read_start', 'read_done', 'fortune_good', 'fortune_care', 'shop_wish', 'ai_consult'];

  /* Breeds (#69932): 4 puppies + 4 kittens; img prefix maps to asset files <prefix>_<stage>_<emotion>.webp */
  var BREEDS = {
    maltipoo:    { kind: 'puppy',  img: 'puppy' },
    shiba:       { kind: 'puppy',  img: 'shiba' },
    retriever:   { kind: 'puppy',  img: 'retriever' },
    frenchie:    { kind: 'puppy',  img: 'frenchie' },
    british:     { kind: 'kitten', img: 'kitten' },
    russianblue: { kind: 'kitten', img: 'russianblue' },
    calico:      { kind: 'kitten', img: 'calico' },
    ragdoll:     { kind: 'kitten', img: 'ragdoll' }
  };
  var BREED_ORDER = { puppy: ['maltipoo', 'shiba', 'retriever', 'frenchie'], kitten: ['british', 'russianblue', 'calico', 'ragdoll'] };
  function breedInfo(breed) { return BREEDS[breed] || BREEDS.maltipoo; }
  var ONE_TIME_PRICE = '₩2,900';

  var GAME_BONUS = FEED_BONUS;        // 500,000 nyang per feed day (stub bridge)
  var SNOOZE_MS = 7 * 86400000;       // 'Later' -> 7-day cooldown
  var ADULT_WEEK_CAP = 2;             // adult stage gentle suggestion: max 2 per rolling 7 days
  var NUDGE_EMAIL_ONCE = true;        // young stage: non-registered only, once

  var STAGES = [
    { key: 'baby',  min: 0,   next: 100 },
    { key: 'kid',   min: 100, next: 250 },
    { key: 'young', min: 250, next: 450 },
    { key: 'adult', min: 450, next: null }
  ];
  var STAGE_INDEX = { baby: 0, kid: 1, young: 2, adult: 3 };

  var SOUND_FILES = {
    puppy_bark_happy: 'puppy_bark_happy.mp3',
    puppy_whimper_hungry: 'puppy_whimper_hungry.mp3',
    cat_meow_hello: 'cat_meow_hello.mp3',
    cat_meow_hungry: 'cat_meow_hungry.mp3',
    cat_purr_happy: 'cat_purr_happy.mp3'
  };
  /* sound map by kind + cue */
  var SOUND_CUE = {
    puppy: { hello: 'puppy_bark_happy', thanks: 'puppy_bark_happy', pat: 'puppy_bark_happy', hungry: 'puppy_whimper_hungry' },
    kitten: { hello: 'cat_meow_hello', thanks: 'cat_purr_happy', pat: 'cat_meow_hello', hungry: 'cat_meow_hungry' }
  };

  /* ---------------- date helpers ---------------- */
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function parseYmd(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(key, n) { var d = parseYmd(key); d.setDate(d.getDate() + n); return ymd(d); }
  function nowOf(s, base) {
    base = base || new Date();
    var off = (s && s.simOffsetDays) ? s.simOffsetDays : 0;
    var d = new Date(base.getTime() + off * 86400000);
    if (s && s.simNight) d.setHours(23, 30, 0, 0);
    return d;
  }
  /* Quiet hours follow the local clock. */
  function isNight(now) {
    var time = now || new Date();
    var minutes = time.getHours() * 60 + time.getMinutes();
    return minutes >= 21 * 60 || minutes < 8 * 60;
  }
  /* #70176 push window: 19:00–20:59 local only; 21:00–07:59 never */
  function inPushWindow(now) {
    var h = (now || new Date()).getHours();
    return h === 19 || h === 20;
  }
  function todayKey(now) { return ymd(now || new Date()); }
  function feedDayKey(now) { return ymd(new Date((now || new Date()).getTime() - FEED_HOUR * 3600 * 1000)); }

  /* ---------------- state ---------------- */
  function defaultState() {
    return {
      v: VERSION,
      kind: '', breed: '', name: '', adoptedAt: '',
      freeChangeUsed: 0, pastPets: [],
      feedDays: [], feedCount: 0,
      visitDays: [], activeDay: '', activeSecondsToday: 0,
      registered: false, email: '',
      subscribed: false, fortuneUser: false,
      soundMuted: false,
      notifyAsked: false, notifyState: 'default',
      body: 70, mind: 70, condDay: '',
      history: {}, gainsDay: '',
      gains: { patMind: 0 },
      lastSettledDay: '', missedDays: [],
      highestStage: 'baby',
      nudges: { emailSuggestedAt: null, emailSuggestedDay: '', snoozeUntil: 0, adultLog: [], lastShownDay: '' },
      gameMoneyPending: 0, lastBonusDay: '',
      stampCount: 0, stampTotal: 0, freeTickets: 0, fullDoneDay: '', fullCount: 0,
      introSeen: false,
      welcomeShownDay: '',
      simOffsetDays: 0, simNight: false,
      excitedUntil: 0, greetUntil: 0,
      petFullUntil: ''
    };
  }
  function normalize(s) {
    var d = defaultState(), k;
    for (k in d) { if (!(k in s)) s[k] = d[k]; }
    if (!s.gains || typeof s.gains !== 'object') s.gains = d.gains;
    if (typeof s.gains.patMind !== 'number') s.gains.patMind = 0;
    if (typeof s.stampCount !== 'number') s.stampCount = 0;
    if (typeof s.stampTotal !== 'number') s.stampTotal = 0;
    s.freeTickets = 0;
    if (typeof s.fullCount !== 'number') s.fullCount = 0;
    if (typeof s.condDay !== 'string') s.condDay = '';
    if (typeof s.fullDoneDay !== 'string') s.fullDoneDay = '';
    if (typeof s.introSeen !== 'boolean') s.introSeen = false;
    if (typeof s.petFullUntil !== 'string') s.petFullUntil = '';
    if (!s.nudges || typeof s.nudges !== 'object') s.nudges = d.nudges;
    if (!Array.isArray(s.feedDays)) s.feedDays = [];
    if (!Array.isArray(s.visitDays)) s.visitDays = [];
    if (!Array.isArray(s.missedDays)) s.missedDays = [];
    if (!Array.isArray(s.nudges.adultLog)) s.nudges.adultLog = [];
    if (!s.history || typeof s.history !== 'object') s.history = {};
    s.body = clampCond(s.body); s.mind = clampCond(s.mind);
    return s;
  }
  function clampCond(v) { v = Math.round(+v || 0); return v < COND_MIN ? COND_MIN : (v > COND_MAX ? COND_MAX : v); }

  function load() {
    try {
      var raw = global.localStorage.getItem(LS_KEY);
      if (!raw) return null;
      var s = JSON.parse(raw);
      if (!s || s.v !== VERSION) return null;
      return normalize(s);
    } catch (e) { return null; }
  }
  function save(s) {
    try { s.v = VERSION; global.localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch (e) {}
    emit('korenpet:state', null);
    return s;
  }
  function clearAll() {
    try { global.localStorage.removeItem(LS_KEY); } catch (e) {}
    emit('korenpet:state', null);
  }

  function emit(name, detail) {
    try { global.dispatchEvent(new CustomEvent(name, { detail: detail || null })); } catch (e) {}
  }

  /* ---------------- settlement / visit / condition ---------------- */
  function ensureDayGains(s, t) {
    if (s.gainsDay !== t) {
      s.gainsDay = t;
      s.gains = { patMind: 0 };
    }
  }
  function snapshotHistory(s, t) {
    s.history[t] = [Math.round(s.body), Math.round(s.mind)];
    // prune older than 40 entries
    var keys = Object.keys(s.history).sort();
    while (keys.length > 40) { delete s.history[keys.shift()]; }
  }

  /* Every feed-day (19:00 local reset) starts hungry at 15~20% (#70398). Deterministic per date. */
  function dailyStartFor(fk) {
    var n = 0;
    for (var i = 0; i < fk.length; i++) n = (n * 31 + fk.charCodeAt(i)) % 9973;
    return DAILY_START_MIN + (n % (DAILY_START_MAX - DAILY_START_MIN + 1));
  }

  /* Settle: new day -> condition resets to the 15~20% start; record today's visit. */
  /* r18 — 24시간 행복 유지 버프: 서버 pet_full_until(ISO) 까지 게이지 100% 고정(하락 정지) */
  function petFullActive(s, now) {
    if (!s || !s.petFullUntil) return false;
    var t = Date.parse(s.petFullUntil);
    return isFinite(t) && t > (now ? now.getTime() : Date.now());
  }
  function applyFullBuff(untilIso) {
    var s = load(); if (!s) return null;
    var t = Date.parse(untilIso || '');
    if (!isFinite(t) || t <= Date.now()) return s;
    s.petFullUntil = new Date(t).toISOString();
    s.body = COND_MAX; s.mind = COND_MAX;
    snapshotHistory(s, todayKey(nowOf(s)));
    save(s);
    return s;
  }
  function settle(s, now) {
    now = now || nowOf(s);
    if (!s.adoptedAt) return s;
    var t = todayKey(now), fk = feedDayKey(now);
    if (!s.lastSettledDay) s.lastSettledDay = t;
    if (!s.condDay) s.condDay = fk;
    if (s.condDay !== fk) {
      s.condDay = fk;
      if (petFullActive(s, now)) { s.body = COND_MAX; s.mind = COND_MAX; }
      else {
        var st = dailyStartFor(fk);
        s.body = st; s.mind = st;
        s.fullDoneDay = '';
      }
    }
    /* 행복 유지 버프 중에는 게이지 하락 정지 = 100% 유지 */
    if (petFullActive(s, now)) { s.body = COND_MAX; s.mind = COND_MAX; }
    s.lastSettledDay = t;
    if (s.activeDay !== t) { s.activeDay = t; s.activeSecondsToday = 0; }
    if (s.missedDays.indexOf(t) < 0 && s.visitDays.indexOf(t) < 0) s.visitDays.push(t);
    ensureDayGains(s, t);
    snapshotHistory(s, t);
    return s;
  }

  /* ---------------- affinity & growth ---------------- */
  function calcAffinity(s, now) {
    now = now || nowOf(s);
    var t = todayKey(now);
    var activeToday = (s.activeDay === t) ? Math.min((s.activeSecondsToday || 0) / 60, ACTIVE_MIN_CAP) : 0;
    var past = 0, i;
    for (i = 0; i < s.visitDays.length; i++) if (s.visitDays[i] < t) past++;
    return Math.floor((s.feedCount || 0) * 100 + activeToday * 10 + past * BONUS_PER_PAST_DAY);
  }
  function stageOfAffinity(a) {
    for (var i = STAGES.length - 1; i >= 0; i--) if (a >= STAGES[i].min) return STAGES[i];
    return STAGES[0];
  }
  function currentStage(s, now) {
    var a = calcAffinity(s, now);
    var st = stageOfAffinity(a);
    if (STAGE_INDEX[s.highestStage] > STAGE_INDEX[st.key]) st = STAGES[STAGE_INDEX[s.highestStage]];
    return st;
  }
  function bumpStage(s, now) {
    var st = currentStage(s, now);
    if (STAGE_INDEX[st.key] > STAGE_INDEX[s.highestStage || 'baby']) s.highestStage = st.key;
    return st;
  }

  function isHungry(s, now) {
    now = now || nowOf(s);
    return !!s.kind && s.feedDays.indexOf(feedDayKey(now)) < 0;
  }
  function isFull(s) { return s.body >= COND_MAX && s.mind >= COND_MAX; }
  function isLowCond(s) { return s.body < 40 || s.mind < 40; }
  function nextResetMs(now) {
    var n = now || new Date();
    var next = new Date(n.getFullYear(), n.getMonth(), n.getDate(), FEED_HOUR, 0, 0, 0);
    if (n.getTime() >= next.getTime()) next = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1, FEED_HOUR, 0, 0, 0);
    return next.getTime() - n.getTime();
  }

  /* ---------------- actions ---------------- */
  function adopt(kind, name, breed) {
    var s = defaultState();
    if (breed && BREEDS[breed]) {
      s.breed = breed;
      s.kind = BREEDS[breed].kind;
    } else {
      s.kind = kind === 'kitten' ? 'kitten' : 'puppy';
      s.breed = s.kind === 'kitten' ? 'british' : 'maltipoo';
    }
    s.name = String(name || '').slice(0, 12);
    var base = new Date();
    s.adoptedAt = base.toISOString();
    var now = nowOf(s);
    var t = todayKey(now), fk = feedDayKey(now);
    s.lastSettledDay = t; s.condDay = fk;
    var st0 = dailyStartFor(fk);
    s.body = st0; s.mind = st0;          // day starts hungry at 15~20% (#70398)
    s.introSeen = false;                  // one-time first-meeting intro line (#70453)
    s.greetUntil = Date.now() + GREET_MS;
    settle(s, now);
    save(s);
    return s;
  }

  /* Free reselect: only while baby and not used yet (#69932) */
  function freeChangeAvailable(s, now) {
    if (!s || !s.kind) return false;
    return currentStage(s, now || nowOf(s)).key === 'baby' && !s.freeChangeUsed;
  }
  /* Replace the active companion with a new baby.
   * mode: 'free' | 'second' (second companion switch) | 'villa' (country villa holiday)
   * Account-level fields (email, subscription, sound, pending game money) are preserved;
   * the outgoing companion is kept in pastPets (never deleted). */
  function changeCompanion(newBreed, newName, mode) {
    var s = load(); if (!s || !s.kind || !BREEDS[newBreed]) return { ok: false };
    var keep = {
      registered: s.registered, email: s.email, subscribed: s.subscribed, fortuneUser: s.fortuneUser,
      soundMuted: s.soundMuted, notifyAsked: s.notifyAsked, notifyState: s.notifyState,
      gameMoneyPending: s.gameMoneyPending, freeChangeUsed: s.freeChangeUsed, pastPets: s.pastPets || [],
      stampCount: s.stampCount || 0, stampTotal: s.stampTotal || 0, freeTickets: s.freeTickets || 0,
      fullCount: s.fullCount || 0, introSeen: !!s.introSeen,
      nudges: s.nudges
    };
    keep.pastPets.push({
      kind: s.kind, breed: s.breed || (s.kind === 'kitten' ? 'british' : 'maltipoo'), name: s.name,
      stage: currentStage(s, nowOf(s)).key, feedCount: s.feedCount, adoptedAt: s.adoptedAt,
      body: s.body, mind: s.mind, mode: mode || 'second', leftAt: new Date().toISOString()
    });
    if (keep.pastPets.length > 12) keep.pastPets = keep.pastPets.slice(-12);
    var ns = defaultState();
    ns.breed = newBreed; ns.kind = BREEDS[newBreed].kind;
    ns.name = String(newName || '').slice(0, 12);
    ns.adoptedAt = new Date().toISOString();
    ns.freeChangeUsed = (mode === 'free') ? 1 : keep.freeChangeUsed;
    var base = new Date();
    var now = nowOf(ns);
    var fk2 = feedDayKey(now);
    ns.lastSettledDay = todayKey(now); ns.condDay = fk2;
    var st2 = dailyStartFor(fk2);
    ns.body = st2; ns.mind = st2;
    ns.registered = keep.registered; ns.email = keep.email; ns.subscribed = keep.subscribed; ns.fortuneUser = keep.fortuneUser;
    ns.soundMuted = keep.soundMuted; ns.notifyAsked = keep.notifyAsked; ns.notifyState = keep.notifyState;
    ns.gameMoneyPending = keep.gameMoneyPending; ns.pastPets = keep.pastPets; ns.nudges = keep.nudges;
    ns.stampCount = keep.stampCount; ns.stampTotal = keep.stampTotal; ns.freeTickets = keep.freeTickets;
    ns.fullCount = keep.fullCount; ns.introSeen = keep.introSeen;
    ns.greetUntil = Date.now() + GREET_MS;
    settle(ns, now);
    save(ns);
    return { ok: true, state: ns };
  }

  /* 100% full: daily home rest + 2,000,000 nyang + one stamp (5 stamps -> 1 free reading ticket) */
  function checkFull(s, now) {
    now = now || nowOf(s);
    var fk = feedDayKey(now);
    if (!isFull(s)) return { full: false };
    if (s.fullDoneDay === fk) return { full: true, already: true, stamp: s.stampCount || 0 };
    s.fullDoneDay = fk;
    s.fullCount = (s.fullCount || 0) + 1;
    var res = awardGameMoneyToState(s, FULL_BONUS);
    var ledger = global.KPTicketLedger;
    var status = ledger && ledger.gameStatus();
    var prev = status ? Number(status.pet_stamps) || 0 : 0;
    s.stampCount = prev;
    s.freeTickets = 0;
    if (ledger && ledger.authenticated()) ledger.petStamp().then(function (reply) {
      if (!reply || !ledger.authenticated()) return;
      s.stampCount = reply.stamps;
      if (reply.granted && !reply.duplicate) toast(ticketToast());
    });
    return { full: true, already: false, fullBonus: FULL_BONUS, viaWallet: res.viaWallet,
      stampBefore: prev, stamp: prev, ticket: 0, freeTickets: ledger ? ledger.total() : 0 };
  }

  function feed(s, now) {
    now = now || nowOf(s);
    if (!s.kind) return { ok: false, reason: 'nopet' };
    var fk = feedDayKey(now);
    if (s.feedDays.indexOf(fk) >= 0) return { ok: false, reason: 'already' };
    var b0 = s.body, m0 = s.mind;
    s.feedDays.push(fk);
    s.feedCount = (s.feedCount || 0) + 1;
    /* one evening meal recovers UP TO 50% (#70398) */
    s.body = Math.max(s.body, Math.min(COND_MAX, FEED_CAP));
    s.mind = Math.max(s.mind, Math.min(COND_MAX, FEED_CAP));
    var bodyGain = s.body - b0, mindGain = s.mind - m0;
    s.excitedUntil = Date.now() + EXCITED_MS;
    s.greetUntil = 0;
    s.introSeen = true;
    var bonus = 0, viaWallet = false;
    if (s.lastBonusDay !== fk) {
      bonus = FEED_BONUS;
      s.lastBonusDay = fk;
      var res = awardGameMoneyToState(s, bonus);
      viaWallet = res.viaWallet;
    }
    var prevStage = s.highestStage;
    bumpStage(s, now);
    var full = checkFull(s, now);
    snapshotHistory(s, todayKey(now));
    save(s);
    return { ok: true, bonus: bonus, viaWallet: viaWallet, bodyGain: bodyGain, mindGain: mindGain,
      stage: currentStage(s, now).key, stageUp: s.highestStage !== prevStage, full: full };
  }

  function pat(s, now) {
    now = now || nowOf(s);
    if (!s.kind) return { ok: false, gain: 0 };
    var t = todayKey(now);
    ensureDayGains(s, t);
    var remain = PAT_DAILY_CAP - (s.gains.patMind || 0);
    var gain = Math.max(0, Math.min(PAT_MIND, remain, COND_MAX - s.mind));
    if (gain > 0) {
      s.gains.patMind = (s.gains.patMind || 0) + gain;
      s.mind = Math.min(COND_MAX, s.mind + gain);
    }
    s.introSeen = true;
    var full = checkFull(s, now);
    snapshotHistory(s, t);
    save(s);
    return { ok: true, gain: gain, full: full };
  }

  function applyEvent(ev, now) {
    var s = load(); if (!s || !s.kind) return { ok: false };
    now = now || nowOf(s);
    var before = { body: s.body, mind: s.mind };
    var g = EVENT_GAIN[ev] || 0;
    var bg = 0, mg = 0;
    if (g > 0) {
      var nb = Math.min(COND_MAX, s.body + g), nm = Math.min(COND_MAX, s.mind + g);
      bg = nb - s.body; mg = nm - s.mind;
      s.body = nb; s.mind = nm;
    }
    s.introSeen = true;
    var full = checkFull(s, now);
    snapshotHistory(s, todayKey(now));
    save(s);
    return { ok: true, mindGain: mg, bodyGain: bg, before: before, after: { body: s.body, mind: s.mind }, full: full };
  }

  function awardGameMoneyToState(s, amount) {
    // Game-money bridge stub: hosts may provide window.KorenartGameWallet.add(amount)
    var w = global.KorenartGameWallet;
    if (w && typeof w.add === 'function') {
      try { w.add(amount); return { viaWallet: true, pending: s.gameMoneyPending }; } catch (e) {}
    }
    s.gameMoneyPending = (s.gameMoneyPending || 0) + amount;
    return { viaWallet: false, pending: s.gameMoneyPending };
  }

  /* ---------------- nudges (#69821) ---------------- */
  function nudgeEligible(s, now) {
    now = now || nowOf(s);
    if (!s.kind) return null;
    if (s.subscribed) return null;                                   // subscribers: 0 paid nudges forever
    var st = currentStage(s, now);
    if (st.key === 'baby' || st.key === 'kid') return null;          // baby/kid: 0 nudges
    if (s.nudges.snoozeUntil && Date.now() < s.nudges.snoozeUntil) return null;
    if (st.key === 'young') {
      if (s.registered) return null;
      // once only: stays visible on the day it is first shown, never again on later days
      if (NUDGE_EMAIL_ONCE && s.nudges.emailSuggestedAt && s.nudges.emailSuggestedDay !== todayKey(now)) return null;
      return 'email';
    }
    if (st.key === 'adult') {
      var weekAgo = Date.now() - 7 * 86400000, n = 0;
      for (var i = 0; i < s.nudges.adultLog.length; i++) if (s.nudges.adultLog[i] > weekAgo) n++;
      if (n >= ADULT_WEEK_CAP) return null;
      return s.fortuneUser ? 'ai' : 'sub';
    }
    return null;
  }
  /* For the room: show a nudge at most once per day; record exposure. */
  function nudgeForDisplay(s, now) {
    now = now || nowOf(s);
    var kind = nudgeEligible(s, now);
    if (!kind) return null;
    var t = todayKey(now);
    if (s.nudges.lastShownDay === t) return { kind: kind, repeatSameDay: true };
    return { kind: kind, repeatSameDay: false };
  }
  function markNudgeShown(s, kind, now) {
    now = now || nowOf(s);
    var t = todayKey(now);
    if (s.nudges.lastShownDay === t) return;
    s.nudges.lastShownDay = t;
    if (kind === 'email') { s.nudges.emailSuggestedAt = Date.now(); s.nudges.emailSuggestedDay = t; }
    else s.nudges.adultLog.push(Date.now());
    save(s);
  }
  function snoozeNudge(s, ms) {
    s.nudges.snoozeUntil = Date.now() + (ms || SNOOZE_MS);
    save(s);
    return s.nudges.snoozeUntil;
  }
  function nudgePreview(s, now) {
    now = now || nowOf(s);
    if (!s.kind) return { kind: null, code: 'zero' };
    if (s.subscribed) return { kind: null, code: 'subscribed' };
    var st = currentStage(s, now);
    if (st.key === 'baby' || st.key === 'kid') return { kind: null, code: 'zero' };
    if (s.nudges.snoozeUntil && Date.now() < s.nudges.snoozeUntil) return { kind: null, code: 'cooldown' };
    if (st.key === 'young' && s.registered) return { kind: null, code: 'registered' };
    if (st.key === 'young' && s.nudges.emailSuggestedAt && s.nudges.emailSuggestedDay !== todayKey(now)) return { kind: null, code: 'suggested' };
    var kind = nudgeEligible(s, now);
    if (kind) return { kind: kind, code: 'one' };
    return { kind: null, code: (st.key === 'adult' || st.key === 'young') ? 'cooldown' : 'zero' };
  }

  /* ---------------- registration / subscription flags ---------------- */
  function registerEmail(email) {
    var s = load(); if (!s) return { ok: false };
    s.email = String(email || '').trim();
    s.registered = true;
    save(s);
    return { ok: true };
  }
  function setSubscribed(on) {
    var s = load(); if (!s) return;
    s.subscribed = !!on;
    save(s);
  }

  /* ---------------- active time ---------------- */
  function addActiveSeconds(sec) {
    var s = load(); if (!s || !s.kind) return;
    var now = nowOf(s), t = todayKey(now);
    if (s.activeDay !== t) { s.activeDay = t; s.activeSecondsToday = 0; }
    s.activeSecondsToday = Math.min((s.activeSecondsToday || 0) + sec, ACTIVE_MIN_CAP * 60 + 120);
    settle(s, now);
    save(s);
  }

  /* ---------------- debug / staging simulation ---------------- */
  function debugFeed() {
    var s = load(); if (!s || !s.kind) return { ok: false };
    var now = nowOf(s), fk = feedDayKey(now);
    if (s.feedDays.indexOf(fk) < 0) return feed(s, now);
    // already fed today: simulate one extra feeding day (up to 50%)
    s.feedCount = (s.feedCount || 0) + 1;
    s.body = Math.max(s.body, FEED_CAP); s.mind = Math.max(s.mind, FEED_CAP);
    s.introSeen = true;
    bumpStage(s, now);
    var full = checkFull(s, now);
    snapshotHistory(s, todayKey(now));
    save(s);
    return { ok: true, simulated: true, stage: currentStage(s, now).key, full: full };
  }
  function debugActive4() {
    var s = load(); if (!s || !s.kind) return;
    addActiveSeconds(240);
  }
  function debugNextDay() {
    var s = load(); if (!s || !s.kind) return;
    s.simOffsetDays = (s.simOffsetDays || 0) + 1;
    var now = nowOf(s);
    settle(s, now);                       // new day -> hungry, 15~20% start (#70398)
    bumpStage(s, now);
    save(s);
  }
  function debugSkipDay() {
    // simulate a missed day: today (sim) counts as missed; next day starts at the 15~20% baseline
    var s = load(); if (!s || !s.kind) return;
    var now = nowOf(s), t = todayKey(now);
    if (s.missedDays.indexOf(t) < 0) s.missedDays.push(t);
    s.simOffsetDays = (s.simOffsetDays || 0) + 1;
    var now2 = nowOf(s);
    settle(s, now2);
    bumpStage(s, now2);
    save(s);
  }
  function debugResetBaby() {
    var s = load(); if (!s || !s.kind) return;
    var keep = { kind: s.kind, name: s.name };
    s = defaultState();
    s.kind = keep.kind; s.name = keep.name;
    s.adoptedAt = new Date().toISOString();
    var now = nowOf(s), fk = feedDayKey(now);
    s.lastSettledDay = todayKey(now); s.condDay = fk;
    var st = dailyStartFor(fk);
    s.body = st; s.mind = st;
    s.visitDays.push(todayKey(now));
    s.gainsDay = todayKey(now);
    snapshotHistory(s, todayKey(now));
    save(s);
  }
  function debugGotoAdult() {
    var s = load(); if (!s || !s.kind) return;
    var now = nowOf(s), t = todayKey(now);
    var need = 3 - s.visitDays.filter(function (d) { return d < t; }).length;
    for (var i = 1; i <= Math.max(0, need); i++) {
      var d = addDays(t, -i);
      if (s.visitDays.indexOf(d) < 0) s.visitDays.push(d);
    }
    s.feedCount = Math.max(s.feedCount || 0, 4);
    s.feedDays = [feedDayKey(now)];
    s.highestStage = 'adult';
    s.nudges.snoozeUntil = 0;
    s.nudges.emailSuggestedAt = null;
    s.nudges.lastShownDay = '';
    s.body = Math.max(s.body, 75); s.mind = Math.max(s.mind, 70);
    snapshotHistory(s, t);
    save(s);
  }
  /* demo: jump straight to 100% — runs the real full award (once per feed-day) */
  function debugFillMax() {
    var s = load(); if (!s || !s.kind) return { ok: false };
    var now = nowOf(s);
    s.body = 100; s.mind = 100;
    var full = checkFull(s, now);
    snapshotHistory(s, todayKey(now));
    save(s);
    return full;
  }
  function debugMakeHungry() {
    var s = load(); if (!s || !s.kind) return;
    var now = nowOf(s), fk = feedDayKey(now);
    s.feedDays = s.feedDays.filter(function (d) { return d !== fk; });
    s.lastBonusDay = '';
    s.condDay = fk; s.fullDoneDay = '';
    var st = dailyStartFor(fk);
    s.body = st; s.mind = st;
    snapshotHistory(s, todayKey(now));
    save(s);
  }
  function debugUnsnooze() {
    var s = load(); if (!s) return;
    s.nudges.snoozeUntil = 0;
    s.nudges.lastShownDay = '';
    s.nudges.emailSuggestedAt = null;
    s.nudges.emailSuggestedDay = '';
    s.nudges.adultLog = [];
    save(s);
  }
  function debugWelcomePreview() {
    var s = load(); if (!s) return;
    s.welcomeShownDay = '';
    save(s);
  }
  function debugMakeDemoPet() {
    var s = load();
    if (s && s.kind) return s;
    return adopt('puppy', 'Mochi');
  }

  /* ---------------- i18n ---------------- */
  function t(key, vars) {
    var pack = global.KP_I18N || {};
    var s = pack[key];
    if (typeof s !== 'string') return key;
    if (vars) {
      s = s.replace(/\{(\w+)\}/g, function (m, k) { return (k in vars) ? String(vars[k]) : m; });
    }
    return s;
  }

  /* ---- non-blocking center toast (pointer-events: none, 1.5s auto dismiss) ---- */
  function toast(text, ms) {
    if (!text || typeof document === 'undefined' || !document.body) return;
    var el = document.getElementById('kpCenterToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'kpCenterToast';
      el.className = 'kp-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.classList.remove('kp-toast-out');
    el.classList.add('kp-toast-in');
    if (el._t1) clearTimeout(el._t1);
    if (el._t2) clearTimeout(el._t2);
    el._t1 = setTimeout(function () { el.classList.remove('kp-toast-in'); el.classList.add('kp-toast-out'); }, ms || 1500);
    el._t2 = setTimeout(function () { el.classList.remove('kp-toast-in', 'kp-toast-out'); }, (ms || 1500) + 400);
  }
  function toastForGains(name, mindGain, bodyGain) {
    if (mindGain > 0 && bodyGain > 0) return t('toast.both', { name: name, m: mindGain, b: bodyGain });
    if (mindGain > 0) return t('toast.mind', { name: name, m: mindGain });
    if (bodyGain > 0) return t('toast.body', { name: name, b: bodyGain });
    return '';
  }
  function fullToast(name) { return t('toast.full', { name: name || '' }); }
  function ticketToast() { return t('toast.ticket'); }

  /* ---- data-i18n helpers (single-language pages) ---- */
  function applyI18n(root) {
    if (typeof document === 'undefined') return;
    root = root || document;
    var i, els;
    els = root.querySelectorAll('[data-i18n]');
    for (i = 0; i < els.length; i++) els[i].textContent = t(els[i].getAttribute('data-i18n'));
    els = root.querySelectorAll('[data-i18n-ph]');
    for (i = 0; i < els.length; i++) els[i].setAttribute('placeholder', t(els[i].getAttribute('data-i18n-ph')));
    els = root.querySelectorAll('[data-i18n-aria]');
    for (i = 0; i < els.length; i++) els[i].setAttribute('aria-label', t(els[i].getAttribute('data-i18n-aria')));
    els = root.querySelectorAll('[data-i18n-title]');
    for (i = 0; i < els.length; i++) els[i].setAttribute('title', t(els[i].getAttribute('data-i18n-title')));
  }
  function imgPrefix(s) { return breedInfo(s.breed || (s.kind === 'kitten' ? 'british' : 'maltipoo')).img; }
  function petImg(s, stageKey, emo) { return 'pet/' + imgPrefix(s) + '_' + stageKey + '_' + emo + '.webp'; }
  function petHeadImg(s, stageKey, emo) { return 'pet/head_' + imgPrefix(s) + '_' + stageKey + '_' + emo + '.webp'; }
  function fmtDuration(ms) {
    if (ms < 0) ms = 0;
    var total = Math.floor(ms / 1000);
    var h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
    return pad2(h) + ':' + pad2(m) + ':' + pad2(s);
  }

  var core = {
    LS_KEY: LS_KEY, VERSION: VERSION,
    BREEDS: BREEDS, BREED_ORDER: BREED_ORDER, breedInfo: breedInfo, ONE_TIME_PRICE: ONE_TIME_PRICE,
    freeChangeAvailable: freeChangeAvailable, changeCompanion: changeCompanion,
    FEED_HOUR: FEED_HOUR, SLEEP_IDLE_MS: SLEEP_IDLE_MS, EXCITED_MS: EXCITED_MS, GREET_MS: GREET_MS,
    COND_MIN: COND_MIN, COND_MAX: COND_MAX, STAGES: STAGES, STAGE_INDEX: STAGE_INDEX,
    DAILY_START_MIN: DAILY_START_MIN, DAILY_START_MAX: DAILY_START_MAX, FEED_CAP: FEED_CAP, FEED_BONUS: FEED_BONUS,
    FULL_BONUS: FULL_BONUS, STAMP_GOAL: STAMP_GOAL, TICKET_REWARD: TICKET_REWARD,
    EVENTS: EVENTS, EVENT_GAIN: EVENT_GAIN, EVENT_BODY: EVENT_BODY, EVENT_MIND: EVENT_MIND, SOUND_FILES: SOUND_FILES, SOUND_CUE: SOUND_CUE,
    REACTION_MS: REACTION_MS, REACTION_FACE: REACTION_FACE, GAME_BONUS: GAME_BONUS, SNOOZE_MS: SNOOZE_MS,
    dailyStartFor: dailyStartFor, checkFull: checkFull,
    defaultState: defaultState, normalize: normalize, load: load, save: save, clearAll: clearAll,
    nowOf: nowOf, todayKey: todayKey, feedDayKey: feedDayKey, addDays: addDays, isNight: isNight, inPushWindow: inPushWindow,
    settle: settle, calcAffinity: calcAffinity, currentStage: currentStage, stageOfAffinity: stageOfAffinity,
    bumpStage: bumpStage, isHungry: isHungry, isFull: isFull, isLowCond: isLowCond, nextResetMs: nextResetMs,
    adopt: adopt, feed: feed, pat: pat, applyEvent: applyEvent, petFullActive: petFullActive, applyFullBuff: applyFullBuff,
    nudgeEligible: nudgeEligible, nudgeForDisplay: nudgeForDisplay, markNudgeShown: markNudgeShown,
    snoozeNudge: snoozeNudge, nudgePreview: nudgePreview, registerEmail: registerEmail, setSubscribed: setSubscribed,
    addActiveSeconds: addActiveSeconds, awardGameMoneyToState: awardGameMoneyToState,
    debugFeed: debugFeed, debugActive4: debugActive4, debugNextDay: debugNextDay, debugSkipDay: debugSkipDay,
    debugResetBaby: debugResetBaby, debugGotoAdult: debugGotoAdult, debugFillMax: debugFillMax,
    debugMakeHungry: debugMakeHungry, debugUnsnooze: debugUnsnooze, debugWelcomePreview: debugWelcomePreview,
    debugMakeDemoPet: debugMakeDemoPet,
    t: t, fmtDuration: fmtDuration, emit: emit, toast: toast, toastForGains: toastForGains, fullToast: fullToast, ticketToast: ticketToast,
    applyI18n: applyI18n, imgPrefix: imgPrefix, petImg: petImg, petHeadImg: petHeadImg
  };

  /* ---------------- global reaction API (#69790) ---------------- */
  var listeners = [];
  var api = {
    version: '1.0.0-staging',
    core: core,
    t: t,
    on: function (fn) { if (typeof fn === 'function') listeners.push(fn); },
    _emitLocal: function (ev, detail) { for (var i = 0; i < listeners.length; i++) { try { listeners[i](ev, detail); } catch (e) {} } },
    state: function () { return load(); },
    refresh: function () { emit('korenpet:state', null); },
    /* react('game_win' | 'game_lose' | 'read_start' | 'read_done' | 'fortune_good' | 'fortune_care' | 'shop_wish') */
    react: function (ev) {
      if (EVENTS.indexOf(ev) < 0) return { ok: false, reason: 'unknown_event' };
      var res = applyEvent(ev);
      var detail = { event: ev, result: res, face: REACTION_FACE[ev], ms: REACTION_MS[ev] };
      emit('korenpet:react', detail);
      api._emitLocal(ev, detail);
      return detail;
    },
    wake: function () {
      emit('korenpet:wake', null);
      api._emitLocal('wake', null);
    },
    sleep: function () {
      emit('korenpet:sleep', null);
      api._emitLocal('sleep', null);
    },
    awardGameMoney: function (amount) {
      var s = load(); if (!s) return { ok: false };
      var r = awardGameMoneyToState(s, amount);
      save(s);
      return { ok: true, viaWallet: r.viaWallet, pending: s.gameMoneyPending };
    },
    debug: {
      feed: debugFeed, active4: debugActive4, nextDay: debugNextDay, skipDay: debugSkipDay,
      resetBaby: debugResetBaby, gotoAdult: debugGotoAdult, fillMax: debugFillMax,
      makeHungry: debugMakeHungry, unsnooze: debugUnsnooze, welcomePreview: debugWelcomePreview,
      makeDemoPet: debugMakeDemoPet
    }
  };
  global.korenPet = api;
  global.korenPetCore = core;

  // keep tabs/widgets in sync
  try {
    global.addEventListener('storage', function (e) {
      if (e && e.key === LS_KEY) emit('korenpet:state', null);
    });
  } catch (e) {}
})(window);
