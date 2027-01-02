/* ============================================================================
   pet-snacks-engine.js — 반려친구 간식 「황금 비율」 순수 엔진 (ES5 · UMD · 의존성 0)
   ----------------------------------------------------------------------------
   재화 3원 분리 (절대 혼합 금지)
     ① 게임머니(냥, knplay_nyang_v2) : 게임 전용 · 매일 출석 1회 +300만 냥
     ② 반려친구 간식 (이 엔진)        : 강아지·고양이 먹이 전용 — AI 상담·리포트 사용 절대 금지
     ③ 유료·구독 전용                 : AI 상담·사주 A4·실물 PDF (이 엔진이 지급·차감하지 않음)

   황금 비율 (기본값 · createEngine({rules}) 로 조정 가능)
     · 매일 출석 1회            : 게임머니 +3,000,000 냥 (KST 하루 1회)
     · 7일 연속 출석(로그인)     : 간식 +2개 (한 달 최대 8개)
     · 강아지 집 안 공유         : 간식 +1개 (하루 최대 1개)
     · 월 구독자(₩2,900)        : 매일 간식 +3개 자동 충전 (한 달 최대 90개 · KST 리셋)
     · 먹이기                    : 1개 소모 · 에너지 100% · celebrate 콜백(빵빠레/하트)
     · 진화 4단계                : 기본 → 탐정 모자(1) → 황금 목줄(5) → 망토(15)

   하드 가드
     · assertNotForAiConsult(action) : 간식 잔액으로 AI 상담·리포트를 호출하려 하면 즉시 예외 거부
     · spendSnacks(amount, purpose)  : purpose 가 'feed' 가 아니면 전부 거부 (AI 포함)
     · canSpendOn(action)            : 'feed'/'pet_feed' 외 전부 false

   브라우저:  window.KPPetSnacksEngine.createEngine({ storage: window.localStorage })
   Node:      const E = require('./pet-snacks-engine.js'); E.createEngine({ storage: fake })
   ========================================================================== */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.KPPetSnacksEngine = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var VERSION = '20270102a';
  var STORAGE_KEY = 'kp_pet_snacks_v1';
  var NYANG_KEY = 'knplay_nyang_v2';

  var DEFAULT_RULES = {
    dailyNyang: 3000000,     /* 매일 출석 1회 게임머니 */
    streakDays: 7,           /* 연속 출석 기준 일수 */
    streakSnacks: 2,         /* 7일 연속 보상 간식 */
    streakMonthlyCap: 8,     /* 7일 보상 월 상한 (간식 개수) */
    shareDailyCap: 1,        /* 강아지 집 내부 공유 보상 1일 상한 */
    subDailySnacks: 3,       /* 구독자 하루 자동 충전 */
    subMonthlyCap: 90,       /* 구독자 월 상한 */
    energyFull: 100          /* 먹이면 에너지 100% */
  };

  var DEFAULT_STAGES = [
    { id: 'basic', minFed: 0 },
    { id: 'detective', minFed: 1 },
    { id: 'goldchain', minFed: 5 },
    { id: 'cape', minFed: 15 }
  ];

  var DEFAULT_GUARD = '반려친구 간식은 강아지·고양이 먹이 전용이에요. AI 상담·리포트에는 쓸 수 없어요.';

  /* ── KST 날짜 도우미 ─────────────────────────────────────────────────── */
  function toMs(now) {
    if (now == null) return Date.now();
    if (typeof now === 'number') return now;
    if (now instanceof Date) return now.getTime();
    var n = Number(now);
    return isFinite(n) ? n : Date.now();
  }
  function kstParts(now) {
    var ms = toMs(now);
    var d = new Date(ms + 9 * 3600 * 1000);
    var iso = d.toISOString();
    return {
      ms: ms,
      day: iso.slice(0, 10),     /* YYYY-MM-DD (KST) */
      month: iso.slice(0, 7),    /* YYYY-MM (KST) */
      date: d.getUTCDate()
    };
  }
  function addDays(dayStr, delta) {
    var p = String(dayStr || '').split('-');
    var t = Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    return new Date(t + delta * 86400000).toISOString().slice(0, 10);
  }

  function memoryStorage() {
    var m = {};
    return {
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null; },
      setItem: function (k, v) { m[k] = String(v); },
      removeItem: function (k) { delete m[k]; }
    };
  }

  function emptyState() {
    return {
      v: 1,
      snacks: 0,
      totalFed: 0,
      energy: 0,
      stage: 'basic',
      lastAttendDay: '',
      streak: 0,
      streakMonth: '',
      streakMonthSnacks: 0,
      lastShareDay: '',
      lastSubDay: '',
      subMonth: '',
      subMonthSnacks: 0,
      sub: 0,
      updatedAt: 0
    };
  }

  function normalizeStages(stages) {
    var list = [];
    if (Array.isArray(stages) && stages.length) {
      for (var i = 0; i < stages.length; i++) {
        var s = stages[i];
        if (!s || s.id == null) continue;
        list.push({ id: String(s.id), minFed: Math.max(0, Math.floor(Number(s.minFed) || 0)) });
      }
    }
    if (!list.length) {
      list = DEFAULT_STAGES.map(function (s) { return { id: s.id, minFed: s.minFed }; });
    }
    list.sort(function (a, b) { return a.minFed - b.minFed; });
    if (list[0].minFed !== 0) list.unshift({ id: 'basic', minFed: 0 });
    return list;
  }

  function createEngine(opts) {
    opts = opts || {};
    var storage = opts.storage || (typeof localStorage !== 'undefined' ? localStorage : memoryStorage());
    var KEY = opts.key || STORAGE_KEY;
    var guardMessage = opts.guardMessage || DEFAULT_GUARD;
    var rules = {};
    var k;
    for (k in DEFAULT_RULES) if (Object.prototype.hasOwnProperty.call(DEFAULT_RULES, k)) rules[k] = DEFAULT_RULES[k];
    if (opts.rules) for (k in opts.rules) if (Object.prototype.hasOwnProperty.call(opts.rules, k) && typeof opts.rules[k] === 'number' && isFinite(opts.rules[k])) rules[k] = opts.rules[k];
    var stages = normalizeStages(opts.stages);
    var listeners = {};
    var lastNow = Date.now();

    /* ── 이벤트 ──────────────────────────────────────────────────────── */
    function on(evt, fn) {
      if (typeof fn !== 'function') return function () {};
      if (!listeners[evt]) listeners[evt] = [];
      listeners[evt].push(fn);
      return function () { off(evt, fn); };
    }
    function off(evt, fn) {
      if (!listeners[evt]) return;
      listeners[evt] = listeners[evt].filter(function (f) { return f !== fn; });
    }
    function emit(evt, payload) {
      var arr = (listeners[evt] || []).slice();
      for (var i = 0; i < arr.length; i++) {
        try { arr[i](payload); } catch (e) {}
      }
      if (typeof window !== 'undefined' && window && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
        try { window.dispatchEvent(new CustomEvent('kp:pet-snacks-' + evt, { detail: payload })); } catch (e2) {}
      }
    }

    /* ── 저장 ────────────────────────────────────────────────────────── */
    function load() {
      var st = emptyState();
      var raw = null;
      try { raw = storage.getItem(KEY); } catch (e) {}
      if (raw) {
        try {
          var j = JSON.parse(raw);
          if (j && typeof j === 'object') {
            for (var key in st) {
              if (Object.prototype.hasOwnProperty.call(st, key) && Object.prototype.hasOwnProperty.call(j, key)) {
                if (typeof st[key] === 'number') st[key] = Number(j[key]) || 0;
                else st[key] = j[key] == null ? '' : String(j[key]);
              }
            }
          }
        } catch (e2) {}
      }
      if (st.snacks < 0) st.snacks = 0;
      if (st.totalFed < 0) st.totalFed = 0;
      return st;
    }
    function save(st) {
      try { storage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
    }

    /* ── 게임머니(냥) 연동 인터페이스 · localStorage 'knplay_nyang_v2' ──── */
    var NYANG_FIELDS = ['nyang', 'balance', 'amount', 'value', 'v', 'points', 'coin', 'coins'];
    function nyangRead() {
      if (opts.nyang && typeof opts.nyang.read === 'function') return Number(opts.nyang.read()) || 0;
      var raw = null;
      try { raw = storage.getItem(NYANG_KEY); } catch (e) {}
      if (raw == null) return 0;
      var s = String(raw).trim();
      if (s === '') return 0;
      if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s) || 0;
      try {
        var j = JSON.parse(s);
        if (typeof j === 'number') return j;
        if (j && typeof j === 'object') {
          for (var i = 0; i < NYANG_FIELDS.length; i++) {
            if (typeof j[NYANG_FIELDS[i]] === 'number' && isFinite(j[NYANG_FIELDS[i]])) return j[NYANG_FIELDS[i]];
          }
        }
      } catch (e2) {}
      return 0;
    }
    function nyangWrite(total, nowMs) {
      if (opts.nyang && typeof opts.nyang.write === 'function') { opts.nyang.write(total); return; }
      var raw = null;
      try { raw = storage.getItem(NYANG_KEY); } catch (e) {}
      var s = raw == null ? '' : String(raw).trim();
      if (/^-?\d+(\.\d+)?$/.test(s)) {
        try { storage.setItem(NYANG_KEY, String(total)); } catch (e2) {}
        return;
      }
      var obj = null;
      try {
        if (s) {
          var j = JSON.parse(s);
          if (j && typeof j === 'object' && !Array.isArray(j)) obj = j;
        }
      } catch (e3) {}
      if (!obj) obj = {};
      var set = false;
      for (var i = 0; i < NYANG_FIELDS.length; i++) {
        if (typeof obj[NYANG_FIELDS[i]] === 'number') { obj[NYANG_FIELDS[i]] = total; set = true; break; }
      }
      if (!set) obj.nyang = total;
      obj.updated_at = toMs(nowMs || Date.now());
      try { storage.setItem(NYANG_KEY, JSON.stringify(obj)); } catch (e4) {}
    }
    function addNyang(delta, nowMs) {
      var total = nyangRead() + delta;
      if (total < 0) total = 0;
      nyangWrite(total, nowMs);
      return total;
    }

    /* ── 진화 ────────────────────────────────────────────────────────── */
    function stageIndexFor(totalFed) {
      var idx = 0;
      for (var i = 0; i < stages.length; i++) {
        if (totalFed >= stages[i].minFed) idx = i;
      }
      return idx;
    }

    function snapshot(st, nowMs) {
      var p = kstParts(nowMs);
      var idx = stageIndexFor(st.totalFed);
      var next = stages[idx + 1] || null;
      var energy = st.energy;
      if (energy < 0) energy = 0;
      if (energy > 100) energy = 100;
      return {
        version: 1,
        snacks: st.snacks,
        totalFed: st.totalFed,
        energy: energy,
        energyFull: energy >= rules.energyFull,
        stage: stages[idx].id,
        stageIndex: idx,
        stageCount: stages.length,
        nextStage: next ? next.id : '',
        nextStageAt: next ? next.minFed : null,
        treatsToNext: next ? Math.max(0, next.minFed - st.totalFed) : 0,
        streak: st.streak,
        today: p.day,
        month: p.month,
        attendedToday: st.lastAttendDay === p.day,
        sharedToday: st.lastShareDay === p.day,
        subChargedToday: st.lastSubDay === p.day,
        streakMonthSnacks: st.streakMonth === p.month ? st.streakMonthSnacks : 0,
        subMonthSnacks: st.subMonth === p.month ? st.subMonthSnacks : 0,
        isSubscriber: !!st.sub,
        lastAttendDay: st.lastAttendDay,
        updatedAt: st.updatedAt || 0
      };
    }

    /* ── 하드 가드: 간식 → AI 상담·리포트 절대 금지 ───────────────────── */
    function assertNotForAiConsult(action) {
      var err = new Error(guardMessage);
      err.code = 'E_SNACK_AI_FORBIDDEN';
      err.action = action == null ? '' : String(action);
      err.guardMessage = guardMessage;
      throw err;
    }
    function isFeedPurpose(purpose) {
      var p = String(purpose == null ? '' : purpose).toLowerCase();
      return p === 'feed' || p === 'pet_feed';
    }
    function isAiPurpose(action) {
      return /(^|[^a-z])(ai|consult|consultation|report|fortune|saju)([^a-z]|$)|상담|리포트|사주/i.test(String(action == null ? '' : action));
    }
    function canSpendOn(action) {
      return isFeedPurpose(action);
    }

    /* ── 소비(먹이기 전용) ───────────────────────────────────────────── */
    function spendSnacks(amount, purpose, nowMs) {
      if (!isFeedPurpose(purpose)) return assertNotForAiConsult(purpose);
      var n = Math.floor(Number(amount));
      if (!isFinite(n) || n <= 0) n = 1;
      var st = load();
      if (st.snacks < n) return { ok: false, code: 'NO_SNACK', spent: 0, state: snapshot(st, nowMs) };
      st.snacks -= n;
      st.updatedAt = toMs(nowMs);
      save(st);
      return { ok: true, spent: n, state: snapshot(st, nowMs) };
    }

    /* ── 1) 매일 출석 (게임머니 +300만 냥 · 7일 연속 +2간식) ─────────── */
    function attend(now, opt) {
      var ms = toMs(now);
      lastNow = ms;
      var p = kstParts(ms);
      var loggedIn = typeof opt === 'boolean' ? opt : !!(opt && opt.loggedIn);
      var st = load();

      if (st.lastAttendDay === p.day) {
        return { ok: false, code: 'ALREADY_ATTENDED', nyangAwarded: 0, snacksAwarded: 0, streak: st.streak, state: snapshot(st, ms) };
      }

      var yesterday = addDays(p.day, -1);
      st.streak = (st.lastAttendDay && st.lastAttendDay === yesterday) ? (st.streak + 1) : 1;
      st.lastAttendDay = p.day;

      var nyangAwarded = 0;
      if (rules.dailyNyang > 0) {
        nyangAwarded = rules.dailyNyang;
        var newBalance = addNyang(nyangAwarded, ms);
        emit('nyang', { amount: nyangAwarded, total: newBalance, day: p.day });
      }

      var snacksAwarded = 0;
      var bonus7 = false;
      var capReached = false;
      if (loggedIn && rules.streakDays > 0 && st.streak > 0 && st.streak % rules.streakDays === 0) {
        if (st.streakMonth !== p.month) { st.streakMonth = p.month; st.streakMonthSnacks = 0; }
        var remain = Math.max(0, rules.streakMonthlyCap - st.streakMonthSnacks);
        snacksAwarded = Math.min(rules.streakSnacks, remain);
        if (snacksAwarded > 0) {
          st.snacks += snacksAwarded;
          st.streakMonthSnacks += snacksAwarded;
          bonus7 = true;
        } else {
          capReached = true;
        }
      }

      st.updatedAt = ms;
      save(st);
      var out = {
        ok: true, day: p.day, nyangAwarded: nyangAwarded, snacksAwarded: snacksAwarded,
        streak: st.streak, bonus7: bonus7, streakCapReached: capReached,
        state: snapshot(st, ms)
      };
      emit('attend', out);
      emit('change', out.state);
      return out;
    }

    /* ── 2) 강아지 집 안 공유 보상 (+1 · 하루 최대 1) ─────────────────── */
    function awardInternalShare(now) {
      var ms = toMs(now);
      lastNow = ms;
      var p = kstParts(ms);
      var st = load();
      if (st.lastShareDay === p.day) {
        return { ok: false, code: 'DAILY_CAP', snacksAwarded: 0, dailyCap: rules.shareDailyCap, state: snapshot(st, ms) };
      }
      var add = Math.max(0, Math.floor(rules.shareDailyCap));
      st.lastShareDay = p.day;
      if (add > 0) st.snacks += add;
      st.updatedAt = ms;
      save(st);
      var out = { ok: true, day: p.day, snacksAwarded: add, dailyCap: rules.shareDailyCap, state: snapshot(st, ms) };
      emit('share', out);
      emit('change', out.state);
      return out;
    }

    /* ── 3) 구독자 하루 +3개 자동 충전 (월 90개 · KST 리셋) ───────────── */
    function syncSubscription(isSubscriber, now) {
      var ms = toMs(now);
      lastNow = ms;
      var p = kstParts(ms);
      var sub = !!isSubscriber;
      var st = load();
      var wasSub = !!st.sub;
      st.sub = sub ? 1 : 0;
      if (!sub) {
        if (wasSub) { st.updatedAt = ms; save(st); }
        return { ok: true, charged: 0, isSubscriber: false, alreadyCharged: false, capReached: false, state: snapshot(st, ms) };
      }
      if (st.lastSubDay === p.day) {
        return { ok: true, charged: 0, isSubscriber: true, alreadyCharged: true, capReached: false, state: snapshot(st, ms) };
      }
      if (st.subMonth !== p.month) { st.subMonth = p.month; st.subMonthSnacks = 0; }
      var remain = Math.max(0, rules.subMonthlyCap - st.subMonthSnacks);
      var add = Math.min(Math.max(0, Math.floor(rules.subDailySnacks)), remain);
      if (add > 0) {
        st.snacks += add;
        st.subMonthSnacks += add;
      }
      st.lastSubDay = p.day;
      st.updatedAt = ms;
      save(st);
      var out = { ok: true, day: p.day, charged: add, isSubscriber: true, alreadyCharged: false, capReached: add === 0, state: snapshot(st, ms) };
      emit('charge', out);
      emit('change', out.state);
      return out;
    }

    /* ── 4) 먹이기 (1개 소모 · 에너지 100% · 빵빠레/하트 콜백) ─────────── */
    function feed(now) {
      var ms = toMs(now);
      lastNow = ms;
      var st = load();
      if (st.snacks < 1) {
        return { ok: false, code: 'NO_SNACK', celebrate: false, evolved: false, state: snapshot(st, ms) };
      }
      var beforeIdx = stageIndexFor(st.totalFed);
      var beforeStage = stages[beforeIdx].id;

      st.snacks -= 1;
      st.totalFed += 1;
      st.energy = rules.energyFull;

      var idx = stageIndexFor(st.totalFed);
      var stageId = stages[idx].id;
      st.stage = stageId;
      st.updatedAt = ms;
      save(st);

      var evolved = stageId !== beforeStage;
      var out = {
        ok: true,
        energy: rules.energyFull,
        energyFull: true,
        totalFed: st.totalFed,
        snacks: st.snacks,
        stage: stageId,
        evolved: evolved,
        fromStage: beforeStage,
        celebrate: true,
        state: snapshot(st, ms)
      };
      emit('feed', out);
      emit('celebrate', out);
      if (evolved) emit('evolve', out);
      emit('change', out.state);
      return out;
    }

    function getState(now) {
      return snapshot(load(), now == null ? lastNow : now);
    }
    function reset() {
      try { storage.removeItem(KEY); } catch (e) {}
    }
    function setGuardMessage(msg) {
      if (msg) guardMessage = String(msg);
    }
    function getGoldenRatio() {
      var out = {};
      for (var key in rules) if (Object.prototype.hasOwnProperty.call(rules, key)) out[key] = rules[key];
      return out;
    }

    return {
      VERSION: VERSION,
      STORAGE_KEY: KEY,
      NYANG_KEY: NYANG_KEY,
      stages: stages.slice(),
      rules: getGoldenRatio(),
      getState: getState,
      attend: attend,
      awardInternalShare: awardInternalShare,
      syncSubscription: syncSubscription,
      feed: feed,
      spendSnacks: function (amount, purpose, now) { return spendSnacks(amount, purpose, now); },
      assertNotForAiConsult: assertNotForAiConsult,
      useSnacksForAiConsult: assertNotForAiConsult,
      isAiPurpose: isAiPurpose,
      canSpendOn: canSpendOn,
      nyangBalance: function () { return nyangRead(); },
      addNyang: function (delta, now) { return addNyang(Number(delta) || 0, now); },
      on: on,
      off: off,
      reset: reset,
      setGuardMessage: setGuardMessage,
      getGoldenRatio: getGoldenRatio
    };
  }

  return {
    VERSION: VERSION,
    STORAGE_KEY: STORAGE_KEY,
    NYANG_KEY: NYANG_KEY,
    DEFAULT_RULES: DEFAULT_RULES,
    DEFAULT_STAGES: DEFAULT_STAGES,
    DEFAULT_GUARD: DEFAULT_GUARD,
    kstParts: kstParts,
    addDays: addDays,
    createEngine: createEngine
  };
});
