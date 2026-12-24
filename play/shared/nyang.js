/* GAMEOK — 🪙 게임머니(냥) 지갑 · 실전 배팅 모드 · 열람권 환전 2026-12-22 · 서버 D1 원장 W17 2026-12-25
   ------------------------------------------------------------------
   · 내부 단위 1 = 1만(10,000). 1,000 = 1,000만 냥 = 10M Coins = 1,000万両
     = 1,000萬金幣 = 10 Mio. Münzen = 10 M Pièces = 10 M Monedas = 📚 책 열람권 1장
   · window.KP_NYANG_MODE:
       'all' (기본 · 현행) — 모든 게임(일반 AI 대전 포함)이 냥 게임머니 판돈으로 겨루는 실전 모드 (차감·지급)
       'big' (A안)        — 일반 AI 대전은 무료 연습, 🔥 큰판(고수 큰판)에서만 배팅 (window.KP_NYANG_MODE = 'big' 한 줄로 전환)
   · 첫 방문 1,000(=1,000만 냥) 무료 지급 → 바로 큰판 체험 가능
   · 열람권 1장 → 1,000 충전 (KP.tickets.spend(1) — korenart.kr 서재와 공용 열람권함)
   · 2,000만 냥 → 열람권 1장 역방향 환전 (SELL_UNITS=2000 · SELL_DAILY_CAP=1 · 2× sink, 2026-12-24 #67473 확정)
   · 앱 모드(GAMEOK_APP_MODE)에서는 배팅·충전 요소를 전부 숨긴다.
*/
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  function appMode() { try { return !!(KP.appMode || window.GAMEOK_APP_MODE === true); } catch (e) { return false; } }
  function ls(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function jget(k) { try { return JSON.parse(ls(k) || 'null'); } catch (e) { return null; } }
  function jset(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }

  var K_NYANG = 'knplay_nyang_v2', K_OLD = 'knplay_nyang_v1';
  var STARTER = 1000;     /* 첫 방문 지급 = 1,000만 냥 (골든 이코노미 2026-12-23 유지) */
  var PASS_UNITS = 1000;  /* 열람권 1장 → 1,000만 냥 (유지) */
  var DAILY_CHECKIN = 300;      /* 2026-12-23 골든 이코노미 — 하루 1회 출석 게임머니 +300 (열람권 아님!) */
  var VIP_REFILL = 5000;        /* VIP: 매일 자정 +5,000단위(=5,000만 냥) 자동 충전 (2026-12-24) */
  var VIP_PERIOD = 24 * 60 * 60 * 1000;
  var VIP_CAP = 50000;          /* VIP 최대 보유 50,000단위(=5억 냥) */
  var VIP_INSTANT = 300;        /* VIP 올인 구제: 즉시 +300단위(=+300만 냥) 충전 */
  var VIP_SHARE = 500;          /* VIP '친구에게 나눠 주기' → 게임머니 +500 (열람권 아님!) */
  var SELL_UNITS = 2000;        /* 2026-12-24 #67473 확정 — 2,000만 냥 → 열람권 1장 (2× sink, 차익거래 차단) */
  var SELL_DAILY_CAP = 1;       /* 역방향 환전 하루 최대 1장 (VIP 자정 충전으로도 최대 1장/일) */
  function todayStr() { try { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1 < 10 ? '0' : '') + (d.getMonth() + 1) + '-' + (d.getDate() < 10 ? '0' : '') + d.getDate(); } catch (e) { return ''; } }

  /* 언어별 게임머니 표기 — ko 냥 · en Coins · ja 両 · zh 金幣 · de Münzen · fr Pièces · es Monedas */
  var CUR = {
    ko: function (v) { return v === 0 ? '0냥' : v.toLocaleString('en-US') + '만 냥'; },
    en: function (v) { if (v === 0) return '0 Coins'; var m = Math.round(v / 100 * 100) / 100; return m.toString() + 'M Coins'; },
    ja: function (v) { return v === 0 ? '0両' : v.toLocaleString('en-US') + '万両'; },
    zh: function (v) { return v === 0 ? '0金幣' : v.toLocaleString('en-US') + '萬金幣'; },
    de: function (v) { var c = v * 10000; if (c >= 1000000) return (Math.round(c / 10000) / 100).toLocaleString('de-DE') + ' Mio. Münzen'; return c.toLocaleString('de-DE') + ' Münzen'; },
    fr: function (v) { var c = v * 10000; if (c >= 1000000) return (Math.round(c / 10000) / 100).toLocaleString('fr-FR') + ' M Pièces'; return c.toLocaleString('fr-FR') + ' Pièces'; },
    es: function (v) { var c = v * 10000; if (c >= 1000000) return (Math.round(c / 10000) / 100).toLocaleString('es-ES') + ' M Monedas'; return c.toLocaleString('es-ES') + ' Monedas'; }
  };

  function mode() {
    var m = '';
    try { m = String(window.KP_NYANG_MODE || 'all').toLowerCase(); } catch (e) {}
    return (m === 'big') ? 'big' : 'all';
  }

  KP.nyang = (function () {
    var listeners = [];
    var exchEl = null;

    function load() {
      var raw = jget(K_NYANG);
      var o = (raw && typeof raw === 'object') ? raw : null;
      if (!o) {
        /* v1(첫 지급 500) → v2(첫 지급 1,000) 승계:
           · v1 첫 지급분(500)을 아직 그대로 들고 있을 때만 새 첫 지급(1,000)으로 올리고,
           · 이미 쓴 잔고(0 포함 — 올인!)는 절대 되살리지 않고 그대로 승계한다. */
        var old = jget(K_OLD);
        if (old && typeof old === 'object' && old.init) {
          var ob = Math.max(0, Math.round(num(old.bal)));
          o = { bal: (ob === 500 ? STARTER : ob), init: true, at: Date.now(), v: 2, mig: 2 };
          jset(K_NYANG, o);
        } else {
          o = { bal: 0, init: false, at: Date.now(), v: 2 };
        }
      } else {
        /* 2026-12-22 1회 보정: 첫 v2 이전 로직이 'v1에서 이미 쓴 잔고(0 포함)'를 1,000으로 되살린 문제 되돌림 */
        if (o.v === 2 && o.mig == null) {
          var old2 = jget(K_OLD);
          if (old2 && typeof old2 === 'object' && old2.init) {
            var ob2 = Math.max(0, Math.round(num(old2.bal)));
            if (ob2 < 500 && num(o.bal) === STARTER) o.bal = ob2;
          }
          o.mig = 2; save(o);
        }
        /* 저장된 기록이 있으면 첫 체험 지급을 다시 주지 않는다 — 0냥은 반드시 0냥으로 유지 */
        o.init = true;
      }
      if (typeof o.bal !== 'number' || !isFinite(o.bal) || o.bal < 0) o.bal = 0;
      return o;
    }
    function save(o) { o.at = Date.now(); o.v = 2; jset(K_NYANG, o); }

    function ensure() {
      var o = load();
      if (!o.init) { o.init = true; o.bal = STARTER; o.starterDay = todayStr(); save(o); refresh(); try { document.dispatchEvent(new CustomEvent('kp:nyang-changed', { detail: { before: 0, after: o.bal, delta: o.bal, source: 'starter' } })); } catch (eEn) {} return { granted: true, bal: o.bal }; }
      return { granted: false, bal: o.bal };
    }
    function bal() { ensure(); return load().bal; }
    function setBal(n, silent) { var o = load(); var prev = Math.max(0, Math.round(num(o.bal))); o.init = true; o.bal = Math.max(0, Math.round(num(n))); save(o); fire({ before: prev, after: o.bal, delta: o.bal - prev, silent: !!silent }); return o.bal; }
    function add(n, silent) { return setBal(bal() + Math.round(num(n)), silent); }
    function sub(n, silent) { return setBal(bal() - Math.round(num(n)), silent); }
    /* ::KP_NYANG_SERVER_V1:: 2026-12-25 W17 — VIP 게임머니(냥) 서버 D1 원장 연동 (korenart-reviews-api /api/nyang/*)
       · 서버(nyang_wallets + nyang_ledger)가 진실. 로그인 토큰(korenart_member_token_v1)이 있을 때만 호출하고,
         토큰 없음/서버 무응답은 기존 localStorage 로직으로 폴백한다.
       · 단위 1 = 1만 냥 (서버 balance_man 과 동일). 서버 응답의 balance_man 을 로컬 bal 로 반영한다. */
    var KP_NY_API = 'https://korenart-reviews-api.korenart2030.workers.dev/api';
    var nyApplying = false, nySeq = 0, nyAck = 0, nyBusy = { daily: false, allin: false };
    function nyToken() { try { return localStorage.getItem('korenart_member_token_v1') || ''; } catch (e) { return ''; } }
    function nyFetch(path, method, payload) {
      var tk = nyToken();
      if (!tk) return Promise.resolve(null);
      var opt = { method: method || 'GET', cache: 'no-store', headers: { 'Authorization': 'Bearer ' + tk } };
      if ((method || 'GET') === 'POST') { opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(Object.assign({ token: tk }, payload || {})); }
      return fetch(KP_NY_API + path, opt)
        .then(function (r) { return r.json().catch(function () { return null; }); })
        .catch(function () { return null; });
    }
    /* 서버 잔고(balance_man)를 로컬 bal 에 반영 — nyApplying 로 sync 재전송을 막는다(무한 왕복 방지) */
    function nyApplyServerBalance(j) {
      if (!j || typeof j.balance_man !== 'number') return false;
      var cur = Math.max(0, Math.round(num(load().bal)));
      var want = Math.max(0, Math.round(num(j.balance_man)));
      if (cur === want) return false;
      nyApplying = true;
      try { setBal(want, true); } finally { nyApplying = false; }
      return true;
    }
    /* 게임 승패 델타를 서버 원장에 기록 — client_id 로 재전송 멱등, 서버가 상한(요청/하루/잔고)을 강제 */
    function nyServerSync(delta, extra) {
      if (nyApplying || appMode() || !delta || !nyToken()) return;
      var seq = ++nySeq;
      var cid = 'cl' + Date.now().toString(36) + '_' + seq;
      var payload = Object.assign({ delta: Math.round(num(delta)), client_id: cid }, extra || {});
      nyFetch('/nyang/sync', 'POST', payload).then(function (j) {
        if (!j || !j.ok) return;
        if (seq < nyAck) return;   /* 늦게 도착한 옛 응답은 무시 */
        nyAck = seq;
        if (typeof j.balance_man === 'number') nyApplyServerBalance(j);
      });
    }
    /* 부팅 동기화 — 서버 잔고가 진실. 이 기기에만 있던 큰 잔고는 첫 호출(wallet_created)일 때만 1회 서버로 올린다. */
    function nyServerBoot() {
      if (appMode() || !nyToken()) return;
      nyFetch('/nyang/status', 'GET').then(function (j) {
        if (!j || !j.ok || typeof j.balance_man !== 'number') return;
        var cur = Math.max(0, Math.round(num(load().bal)));
        if (cur === j.balance_man) return;
        if (j.wallet_created && cur > j.balance_man) { nyServerSync(cur - j.balance_man, { source: 'local_migrate' }); return; }
        nyApplyServerBalance(j);
      });
    }

    /* ---------- 2026-12-24 — 일일 출석 +300 · VIP 매일 자정 +5,000(최대 50,000) · VIP 나눠주기 +500 · 올인 즉시 +300 ---------- */
    var VIP_SHARE_DAILY = 2;   /* VIP '친구에게 나눠 주기' 하루 최대 2회 (+500만 냥 × 2 = 최대 +1,000만 냥/일) */
    function dailyCheckin() {
      if (appMode()) return 0;
      if (isVip()) return 0;
      ensure();
      var o = load(), td = todayStr();
      if (o.lastDaily === td) return 0;
      /* 안티 루프홀: 첫 방문일(Day 1)에는 스타터 1,000만 냥만 — +300 출석 보너스는 Day 2부터 */
      if (o.starterDay === td) { o.lastDaily = td; save(o); return 0; }
      o.lastDaily = td;
      var preD = Math.max(0, Math.round(num(o.bal)));
      o.bal = Math.max(0, Math.round(num(o.bal) + DAILY_CHECKIN));
      save(o); fire({ before: preD, after: o.bal, delta: o.bal - preD });
      try { KP.toast(KP.t('nyangDaily', { n: fmt(DAILY_CHECKIN) })); } catch (e) {}
      try { if (KP.track) KP.track('nyang_daily_checkin', { units: DAILY_CHECKIN, bal: o.bal, lang: KP.lang }); } catch (e2) {}
      return DAILY_CHECKIN;
    }
    function vipRefill() {
      if (appMode() || !isVip()) return 0;
      ensure();
      var o = load(), td = todayStr();
      /* ::KP_NYANG_SERVER_V1:: 서버 D1 원장 우선 — POST /api/nyang/refill {type:'daily'} (KST 하루 1회 멱등 +5,000 · 상한 50,000) */
      if (nyToken()) {
        if (o.vipDay === td && o.vipSrv === true) return 0;   /* 서버가 오늘 처리 완료라고 확인한 날 */
        if (nyBusy.daily) return 0;
        nyBusy.daily = true;
        nyFetch('/nyang/refill', 'POST', { type: 'daily' }).then(function (j) {
          nyBusy.daily = false;
          if (!j) return;                                        /* 서버 무응답 → 다음 주기에 로컬 로직 그대로 */
          if (!j.ok) return;                                     /* VIP_REQUIRED 등 → 서버 판정을 따른다 */
          var o2 = load();
          o2.vipSrv = true;
          if (j.granted) {
            o2.vipDay = td; o2.vipAt = Date.now(); save(o2);
            nyApplyServerBalance(j);
            try { fire({ before: Math.max(0, num(j.balance_man) - num(j.amount_man)), after: num(j.balance_man), delta: num(j.amount_man), noSync: true }); } catch (eF) {}
            try { KP.toast(KP.t('vipRefill', { n: fmt(num(j.amount_man)), b: fmt(num(j.balance_man)), c: fmt(num(j.cap_man || VIP_CAP)) })); } catch (e) {}
            try { if (KP.track) KP.track('vip_refill', { units: num(j.amount_man), bal: num(j.balance_man), lang: KP.lang, server: true }); } catch (e2) {}
            return;
          }
          if (j.already || j.daily_refill_done_today) { o2.vipDay = td; save(o2); }
          else save(o2);
        });
        return 0;
      }
      /* 2026-12-24 — 매일 자정(현지 시간) 1회 +5,000단위(=5,000만 냥) 자동 충전 · 최대 50,000단위(=5억 냥) */
      if (o.vipDay === td) return 0;
      var room = VIP_CAP - num(o.bal);
      o.vipDay = td;
      if (room <= 0) { save(o); return 0; }
      var give = Math.min(VIP_REFILL, room);
      var preV = Math.max(0, Math.round(num(o.bal)));
      o.bal = Math.max(0, Math.round(num(o.bal) + give));
      o.vipAt = Date.now();
      save(o); fire({ before: preV, after: o.bal, delta: o.bal - preV });
      try { KP.toast(KP.t('vipRefill', { n: fmt(give), b: fmt(o.bal), c: fmt(VIP_CAP) })); } catch (e) {}
      try { if (KP.track) KP.track('vip_refill', { units: give, bal: o.bal, lang: KP.lang }); } catch (e2) {}
      return give;
    }
    /* VIP 올인 구제 — 즉시 +300단위(=+300만 냥) 충전 (최대 보유 상한 안에서) */
    function vipInstantTopUp() {
      if (appMode() || !isVip()) return 0;
      ensure();
      /* ::KP_NYANG_SERVER_V1:: 서버 D1 원장 우선 — POST /api/nyang/refill {type:'allin'} (잔고<=0 서버 검증 · 쿨다운 · 하루 상한) 후 +300만 냥 */
      if (nyToken()) {
        if (nyBusy.allin) return 0;
        nyBusy.allin = true;
        nyFetch('/nyang/refill', 'POST', { type: 'allin' }).then(function (j) {
          nyBusy.allin = false;
          if (!j) return;                                        /* 서버 무응답 → 아무것도 지급하지 않음(다음 클릭 재시도) */
          if (j.ok && j.granted) {
            nyApplyServerBalance(j);
            try { fire({ before: Math.max(0, num(j.balance_man) - num(j.amount_man)), after: num(j.balance_man), delta: num(j.amount_man), noSync: true }); } catch (eF) {}
            try { KP.toast(KP.t('vipInstantOk')); } catch (e2) {}
            try { if (window.KPReact && KPReact.show) KPReact.show('exToNyang', { D: 1, B: 0, A: num(j.balance_man), N: fmt(num(j.amount_man)) }); } catch (eR) {}
            try { if (KP.track) KP.track('vip_instant_topup', { units: num(j.amount_man), bal: num(j.balance_man), lang: KP.lang, server: true }); } catch (e3) {}
            return;
          }
          try {
            if (j.error && j.error.code === 'NYANG_ALLIN_COOLDOWN') KP.toast(KP.t('vipInstant') + ' · ' + String(Number(j.retry_after_sec) || 0) + 's');
            else if (j.error && (j.error.code === 'NYANG_ALLIN_DAILY_CAP' || j.error.code === 'NYANG_ALLIN_NOT_ELIGIBLE')) KP.toast(KP.t('vipCapReached'));
          } catch (e5) {}
        });
        return 0;
      }
      var o = load();
      var room = VIP_CAP - num(o.bal);
      if (room <= 0) { try { KP.toast(KP.t('vipCapReached')); } catch (e0) {} return 0; }
      var give = Math.min(VIP_INSTANT, room);
      var preI = Math.max(0, Math.round(num(o.bal)));
      o.bal = Math.max(0, Math.round(num(o.bal) + give));
      save(o); fire({ before: preI, after: o.bal, delta: o.bal - preI });
      try { KP.toast(KP.t('vipInstantOk')); } catch (e2) {}
      try { if (KP.track) KP.track('vip_instant_topup', { units: give, bal: o.bal, lang: KP.lang }); } catch (e3) {}
      return give;
    }
    function vipNextMs() {
      /* 다음 자정(현지 시간)까지 남은 ms */
      var now = Date.now(), d = new Date(now);
      var nx = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 0, 0, 0, 0).getTime();
      return Math.max(0, nx - now);
    }
    function vipShareLeftToday() {
      var o = load(), vs = o.vipShare;
      if (!vs || vs.d !== todayStr()) return VIP_SHARE_DAILY;
      return Math.max(0, VIP_SHARE_DAILY - (Number(vs.n) || 0));
    }
    function vipShareBonus() {
      if (appMode() || !isVip()) return 0;
      ensure();
      var o = load(), td = todayStr();
      var vs = (o.vipShare && o.vipShare.d === td) ? o.vipShare : { d: td, n: 0 };
      if ((Number(vs.n) || 0) >= VIP_SHARE_DAILY) { try { KP.toast(KP.t('vipShareLimit')); } catch (e0) {} return 0; }
      var room = VIP_CAP - num(o.bal);
      if (room <= 0) { try { KP.toast(KP.t('vipCapReached')); } catch (e) {} return 0; }
      var give = Math.min(VIP_SHARE, room);
      var preS = Math.max(0, Math.round(num(o.bal)));
      o.bal = Math.max(0, Math.round(num(o.bal) + give));
      vs.n = (Number(vs.n) || 0) + 1; o.vipShare = vs;
      save(o); fire({ before: preS, after: o.bal, delta: o.bal - preS });
      try { KP.toast(KP.t('vipShareDone', { n: fmt(give) })); } catch (e2) {}
      try { if (KP.track) KP.track('vip_share_bonus', { units: give, bal: o.bal, left: VIP_SHARE_DAILY - vs.n, lang: KP.lang }); } catch (e3) {}
      return give;
    }

    function fmt(n) {
      var v = Math.round(num(n));
      var f = CUR[KP.lang] || CUR.ko;
      try { return f(v); } catch (e) { return v.toLocaleString('en-US') + '만 냥'; }
    }
    function fmtShort(n) { return fmt(n); }

    function tickets() { return (KP.tickets && KP.tickets.total) ? KP.tickets.total() : 0; }
    function isVip() { if (appMode()) return false; try { return !!(window.KP.ads && KP.ads.isAdFree && KP.ads.isAdFree()); } catch (e) { return false; } }
    function subUrl() { if (appMode()) return '#'; try { return window.KORENART_SUBSCRIBE_URL || ('https://korenart.kr/store/' + (KP.lang || 'ko') + '/?subscribe=1'); } catch (e) { return 'https://korenart.kr/store/'; } }
    function storeUrl() {
      try { if (KP.tickets && KP.tickets.storeUrl) return KP.tickets.storeUrl(); } catch (e) {}
      return 'https://korenart.kr/store/' + (KP.lang || 'ko') + '/';
    }

    var _exchLock = 0;
    function exchangeTicket() {
      if (!KP.tickets) return false;
      if (Date.now() - _exchLock < 800) return false; /* 연타 방지 800ms */
      if (tickets() < 1) return false;
      _exchLock = Date.now();
      var bT = tickets();
      var spent = false;
      try {
        /* 2026-12-24 #71118 — 구독자도 원장에서 실제 1장 차감(예전 VIP spend=무차감 을 그대로 쓰면 무한 증식) */
        if (window.KPTicketLedger && KPTicketLedger.spend) { var rSp = KPTicketLedger.spend(1, { kind: 'exchange', silent: true, source: 'nyang_exchange' }); spent = !!(rSp && rSp.ok); }
        else spent = !!(KP.tickets.spend && KP.tickets.spend(1, { kind: 'exchange', silent: true, source: 'nyang_exchange' }));
      } catch (eS) { spent = false; }
      if (!spent) return false;
      add(PASS_UNITS, true);
      var aT = tickets();
      try { if (window.KPReact && KPReact.show) KPReact.show('exToNyang', { D: 1, B: bT, A: aT, N: fmt(PASS_UNITS) }); } catch (eR) {}
      try { if (KP.track) KP.track('nyang_exchange', { units: PASS_UNITS, bal: bal(), lang: KP.lang }); } catch (e) {}
      try { if (KP.tickets.refreshHeader) KP.tickets.refreshHeader(true); } catch (e2) {}
      return true;
    }

    /* ---------- KORENART-GAME-ECON-20261224 · 2026-12-24 #67473 확정 — 역방향 환전: 2,000만 냥 → 열람권 1장 (하루 1장) ---------- */
    function sellUsedToday() {
      var o = load(), s = o.sell;
      if (!s || s.d !== todayStr()) return 0;
      return Math.max(0, Math.round(num(s.n)));
    }
    function sellLeftToday() { return Math.max(0, SELL_DAILY_CAP - sellUsedToday()); }
    var _sellLock = 0;
    function exchangeToTicket() {
      if (appMode()) return false;
      ensure();
      if (isVip()) return false;                      /* VIP 는 열람권 없이 무제한 — 적립 없음 */
      if (Date.now() - _sellLock < 800) return false; /* 연타 방지 800ms */
      var o = load(), td = todayStr();
      if (num(o.bal) < SELL_UNITS) return false;
      var s = (o.sell && o.sell.d === td) ? o.sell : { d: td, n: 0 };
      if ((Number(s.n) || 0) >= SELL_DAILY_CAP) return false;
      _sellLock = Date.now();
      var bT = tickets(), bN = Math.max(0, Math.round(num(o.bal)));
      o.bal = Math.max(0, Math.round(num(o.bal) - SELL_UNITS));
      s.n = (Number(s.n) || 0) + 1; o.sell = s;
      save(o);
      try { if (KP.tickets && KP.tickets.add) KP.tickets.add(1, 'nyang_sell', { silent: true }); } catch (e1) {}
      var aN = Math.max(0, Math.round(num(o.bal))), aT = tickets();
      fire({ before: bN, after: aN, delta: aN - bN, silent: true });
      try { if (window.KPReact && KPReact.show) KPReact.show('exToTicket', { D: 1, B: bT, A: aT, N: fmt(SELL_UNITS) }); } catch (eR) {}
      try { if (KP.tickets && KP.tickets.refreshHeader) KP.tickets.refreshHeader(true); } catch (e2) {}
      try { if (KP.track) KP.track('nyang_sell_ticket', { units: SELL_UNITS, tickets: tickets(), bal: o.bal, lang: KP.lang }); } catch (e3) {}
      return true;
    }

    function refresh() {
      try {
        var v = bal();
        var els = document.querySelectorAll('[data-nyang-bal]');
        for (var i = 0; i < els.length; i++) els[i].textContent = KP.t('nyangBalance', { n: fmt(v) });
        var amt = document.querySelectorAll('[data-nyang-amt]');
        for (var j = 0; j < amt.length; j++) amt[j].textContent = fmt(v);
        var tks = document.querySelectorAll('[data-nyang-tickets]');
        for (var k = 0; k < tks.length; k++) tks[k].textContent = String(tickets());
      } catch (e) {}
    }
    var _lastBal = null;
    function fire(meta) {
      refresh();
      for (var i = 0; i < listeners.length; i++) { try { listeners[i](); } catch (e) {} }
      try {
        var after = Math.max(0, Math.round(num(load().bal)));
        var before = (meta && typeof meta.before === 'number') ? meta.before : (_lastBal == null ? after : _lastBal);
        _lastBal = after;
        var delta = after - before;
        if (delta !== 0) {
          document.dispatchEvent(new CustomEvent('kp:nyang-changed', { detail: { before: before, after: after, delta: delta, silent: !!(meta && meta.silent) } }));
          /* ::KP_NYANG_SERVER_V1:: 로컬 델타를 서버 D1 원장에도 기록 (로그인 + nyApplying 아님 + 서버가 준 리필은 noSync 로 제외) */
          if (!(meta && meta.noSync)) nyServerSync(delta);
        }
      } catch (eF) {}
    }
    function onChange(fn) { listeners.push(fn); }

    /* ---------- 2026-12-22 — 열람권 0장 펀널('다음 할 일' 한 단계) + 하던 게임 복귀 카드 + 자동 충전 ---------- */
    var K_RET = 'kp_nyang_return_game', K_NEED = 'kp_nyang_need_charge';
    function ssGet(k) { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } }
    function ssSet(k, v) { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} }
    function markNeedCharge() { ssSet(K_NEED, '1'); }
    function needCharge() { return ssGet(K_NEED) === '1'; }
    function normId(v) { return String(v || '').replace(/[^a-z0-9_]/gi, '').slice(0, 24); }
    /* 게임 카탈로그/허브 카드에서 { id, title(현지어), icon(이모지), img(썸네일) } 를 읽어 온다 */
    function gameMeta(id) {
      var gid = normId(id);
      var out = { id: gid, game: gid, title: gid, icon: '', img: '' };
      if (!gid) return out;
      try { var def = (KP.games && KP.games[gid]) || null; if (def && def.titleKey) out.title = KP.t(def.titleKey); } catch (e0) {}
      try {
        var card = document.querySelector('#hub-games-grid [data-game="' + gid + '"]');
        if (card) {
          var tEl = card.querySelector('.gcard__title');
          if (tEl && String(tEl.textContent || '').trim()) out.title = String(tEl.textContent || '').trim();
          var ico = card.querySelector('.gcard__ico');
          if (ico) {
            var im = ico.querySelector('img');
            if (im) { out.img = im.getAttribute('src') || ''; out.icon = ''; }
            else out.icon = String(ico.textContent || '').trim();
          }
        }
      } catch (e1) {}
      try { out.title = String(out.title || gid).replace(/\s*\([^)]*\)\s*$/, '').trim() || gid; } catch (e2) {}
      return out;
    }
    /* 세션에 { id, title, icon, img } JSON 저장 — 나중에 페이지가 바뀌어도 게임 id 로 다시 해석 가능 */
    function setReturnGame(id) {
      var gid = normId(id); if (!gid) return null;
      var meta = gameMeta(gid); meta.at = Date.now();
      ssSet(K_RET, JSON.stringify(meta));
      return meta;
    }
    function returnGameInfo() {
      var raw = ssGet(K_RET); if (!raw) return null;
      if (raw.charAt(0) === '{') {
        try {
          var o = JSON.parse(raw);
          if (o && (o.id || o.game)) {
            o.id = normId(o.id || o.game); o.game = o.id;
            if (!o.title || (!o.img && !o.icon)) { var m2 = gameMeta(o.id); if (!o.title) o.title = m2.title; if (!o.img) o.img = m2.img; if (!o.icon) o.icon = m2.icon; }
            return o;
          }
        } catch (e) {}
      }
      var gid = normId(raw); return gid ? gameMeta(gid) : null;
    }
    function returnGame() { var i = returnGameInfo(); return i ? i.id : ''; }

    /* 다음 할 일 한 단계만: ① 이메일 무료 등록 → ② 무료 AI/제휴 미션 → ③ 친구 초대·공유(무제한) */
    function funnelState() {
      try { if (KP.gate && KP.gate.ticketFunnel) return KP.gate.ticketFunnel(); } catch (e) {}
      var logged = false, mission = false;
      try { if (KP.gate && KP.gate.isRegistered && KP.gate.isRegistered()) logged = true; } catch (e1) {}
      try {
        var mc = JSON.parse(localStorage.getItem('korenart_member_v1') || 'null');
        if (mc && (mc.email || mc.member_id || mc.id)) logged = true;
        if (mc && (mc.play_all === true || mc.play_all === 1 || mc.play_all === '1' || mc.ai_done === true || mc.ai_done === 1)) mission = true;
      } catch (e2) {}
      try { if (KP.gate && KP.gate.isAi && KP.gate.isAi()) mission = true; if (KP.gate && KP.gate.aiDone && KP.gate.aiDone()) mission = true; } catch (e3) {}
      try { if (ls('knplay_ai_done_v1') === '1' || ls('knplay_ai_unlocked_v1') === '1') mission = true; } catch (e4) {}
      return { loggedIn: logged, missionDone: mission, step: !logged ? 1 : (!mission ? 2 : 3), offer: null };
    }
    function inviteLink() {
      var ref = 'friend';
      try { if (KP.duel && KP.duel.myRef) ref = KP.duel.myRef() || 'friend'; } catch (e) {}
      var base = location.origin + location.pathname.replace(/index\.html$/, '');
      return base + '?ref=' + encodeURIComponent(ref);
    }
    function funnelCard() {
      var host = KP.h('div', { class: 'nyfunnel', 'data-nyang-funnel': '1', role: 'region' });
      var lastSig = '', timer = null, built = false;
      function tt(k, fb) { try { if (window.KTlLoop && KTlLoop.t) { var v = KTlLoop.t(k); if (v && v !== k) return v; } } catch (e) {} return fb || ''; }
      function stripNum(s) { s = String(s || ''); var c = s.charCodeAt(0); return (c >= 0x2460 && c <= 0x2468) ? s.slice(1).trim() : s; }
      function shareLeft() { try { if (window.KTlLoop && KTlLoop.shareLeftToday) return KTlLoop.shareLeftToday(); } catch (e) {} return 2; }
      function sigOf(st) { return st.step + '|' + tickets() + '|' + shareLeft() + '|' + (isVip() ? 'v' : 'n') + '|' + (st.loggedIn ? 'L' : 'N') + (st.missionDone ? 'M' : 'm') + '|' + ((window.KPInstallReward && window.KPInstallReward.eligible && window.KPInstallReward.eligible()) ? 'I' : 'i'); }
      function doShareClick() {
        markNeedCharge();
        try {
          if (window.KTlLoop && KTlLoop.share) KTlLoop.share();
          else { var link = inviteLink(); KP.copyText(KP.t('tkFunnelShareText') + ' ' + link, function () { KP.toast(KP.t('tkFunnelCopyDone')); }); }
        } catch (e) {}
        try { build(); } catch (e2) {}
      }
      function build() {
        var st = funnelState(), tks = tickets();
        lastSig = sigOf(st);
        built = true;
        KP.clear(host);
        host.setAttribute('data-funnel-step', String(st.step));
        /* VIP(무광고 구독) 또는 열람권 보유 시 펀널 숨김 — 완료 항목 전면 숨김 순차 펀널 */
        if (isVip() || tks >= 1) { host.hidden = true; try { host.style.display = 'none'; } catch (e0) {} host.setAttribute('data-funnel-hidden', '1'); return; }
        host.hidden = false; try { host.style.display = ''; } catch (e1) {}
        host.removeAttribute('data-funnel-hidden');
        host.appendChild(KP.h('b', { class: 'nyfunnel__h', text: '🎫 ' + KP.t('tkFunnelHeading') }));
        /* ::KP_INSTALL_REWARD_20261223:: 3단계 퍼널 고정 순서 — ① 미완료 1회성 미션만 ② 친구 초대(상시·한도 명시) ③ 광고 없음 구독(통합 sub-modal) */
        host.appendChild(KP.h('div', { class: 'nyfunnel__step', 'data-kp-step': '1', text: tt('step1', '①') }));
        /* ① 이메일 등록(+1장) — 미등록일 때만 */
        if (!st.loggedIn) {
          host.appendChild(KP.h('div', { class: 'nyfunnel__title', text: stripNum(KP.t('tkFunnelEmailTitle')) }));
          host.appendChild(KP.h('p', { class: 'nyfunnel__sub', text: KP.t('tkFunnelEmailSub') }));
          var eb = KP.h('button', { class: 'btn btn--gold nyfunnel__btn', type: 'button', 'data-nyang-funnel-email': '1', text: KP.t('tkFunnelEmailBtn') });
          eb.addEventListener('click', function () {
            markNeedCharge();
            try { if (KP.gate && KP.gate.openEmailSignup) KP.gate.openEmailSignup(function () { setTimeout(function () { try { build(); refresh(); } catch (e) {} }, 80); }); } catch (e) {}
          });
          host.appendChild(eb);
        }
        /* ② 무료 미션(+5장) — 미완료일 때만 */
        if (!st.missionDone) {
          host.appendChild(KP.h('div', { class: 'nyfunnel__title', text: stripNum(KP.t('tkFunnelMissionTitle')) }));
          host.appendChild(KP.h('p', { class: 'nyfunnel__sub', text: KP.t('tkFunnelMissionSub') }));
          var offer = st.offer || { url: '#', partner: 'AI', id: 'ai' };
          var mb = KP.h('a', { class: 'btn ' + (st.loggedIn ? 'btn--gold' : 'btn--book') + ' nyfunnel__btn', 'data-nyang-funnel-mission': '1', href: offer.url || '#', target: '_blank', rel: 'sponsored noopener noreferrer' }, KP.t('tkFunnelMissionBtn', { partner: offer.partner || 'AI' }));
          mb.addEventListener('click', function () { markNeedCharge(); try { if (KP.gate && KP.gate.noteMissionClick) KP.gate.noteMissionClick(offer); } catch (e) {} });
          host.appendChild(mb);
        }
        /* ①-3 PWA 바탕화면 추가 3종 보상 CTA — 미완료일 때만 (수령 즉시 사라짐) */
        try { if (window.KPInstallReward && window.KPInstallReward.eligible && window.KPInstallReward.eligible()) { var ircN = window.KPInstallReward.cta('game'); if (ircN) host.appendChild(ircN); } } catch (eIrN) {}
        /* ② 친구 초대 — 상시 · 한도 명시: 전하기 +1장 · 하루 최대 2장 · 친구 이메일 인증 가입 +3장 */
        host.appendChild(KP.h('div', { class: 'nyfunnel__step', 'data-kp-step': '2', text: tt('step2', '②') }));
        host.appendChild(KP.h('div', { class: 'nyfunnel__title', text: tt('shareT', KP.t('tkFunnelShareTitle')) }));
        host.appendChild(KP.h('p', { class: 'nyfunnel__sub', text: tt('shareS', KP.t('tkFunnelShareSub')) }));
        var left = shareLeft();
        var cbtn = KP.h('button', { class: 'btn ' + ((st.loggedIn && st.missionDone) ? 'btn--gold' : 'btn--book') + ' nyfunnel__btn', type: 'button', 'data-nyang-funnel-copy': '1', disabled: left <= 0 ? true : null,
          text: left <= 0 ? tt('shareCap', KP.t('tkFunnelShareTitle')) : KP.t('tkFunnelCopy') });
        cbtn.addEventListener('click', doShareClick);
        host.appendChild(cbtn);
        /* ③ 광고 없음 구독 — 어디서든 똑같은 통합 sub-modal 팝업 */
        host.appendChild(KP.h('div', { class: 'nyfunnel__step', 'data-kp-step': '3', text: tt('step3', '③') }));
        try {
          var subb = KP.h('button', { class: 'btn btn--vip nyfunnel__btn', type: 'button', 'data-nyang-funnel-sub': '1' }, tt('subB', KP.t('vipGo')));
          subb.addEventListener('click', function () {
            try { if (KP.track) KP.track('sub_cta_click', { from: 'nyang_funnel', lang: KP.lang }); } catch (e0) {}
            if (window.KPSub && window.KPSub.open && window.KPSub.open()) return;
            location.href = subUrl();
          });
          host.appendChild(subb);
        } catch (eS) {}
      }
      build();
      timer = setInterval(function () {
        if (!document.body.contains(host)) { clearInterval(timer); timer = null; return; }
        var st = funnelState();
        var sig = sigOf(st);
        if (sig !== lastSig || !built) build();
      }, 800);
      return host;
    }

    /* 0냥 + 열람권 0→1 획득(또는 열람권 모아 페이지 복귀) → 교환 모달 자동 열기 (한 번) */
    var _lastTks = null, _autoTm = null;
    function minNeedForReturn() {
      var rg = returnGame(); var min = 5;
      try { if (rg && KP.room && KP.room.minStake) min = KP.room.minStake(rg) || 5; } catch (e) {}
      return min;
    }
    function autoOpenIfNeeded(isBoot) {
      try {
        if (appMode()) return;
        var tks = tickets(), b = bal();
        var prev = _lastTks; _lastTks = tks;
        if (exchEl) return;
        if (document.querySelector('[data-allin-modal]')) return;
        if (tks < 1) return;
        if (b >= minNeedForReturn()) return;
        if (isBoot) { if (!needCharge()) return; }
        else if (!(prev === 0 && tks >= 1)) return;
        ssSet(K_NEED, null);
        openExchange();
        try { if (KP.track) KP.track('nyang_auto_exchange_open', { tickets: tks, bal: b, lang: KP.lang }); } catch (e2) {}
      } catch (e) {}
    }
    function bootAuto() {
      setTimeout(function () { _lastTks = tickets(); autoOpenIfNeeded(true); }, 450);
      try { if (!_autoTm) _autoTm = setInterval(function () { autoOpenIfNeeded(false); }, 700); } catch (e) {}
    }

    /* ---------- 🎫 열람권 → 게임머니 교환 모달 (게임 안·로비 어디서든) ---------- */
    function closeExchange() { if (exchEl && exchEl.parentNode) exchEl.parentNode.removeChild(exchEl); exchEl = null; }
    function openExchange(gameArg) {
      if (appMode()) return;
      if (gameArg) { try { setReturnGame(gameArg); } catch (e0) {} }
      closeExchange();
      ensure();
      var tks = tickets();
      var box = KP.h('div', { class: 'roommodal roommodal--exchange', role: 'dialog', 'aria-modal': 'true', 'data-nyang-exchange-modal': '1' });
      box.appendChild(KP.h('button', { class: 'roommodal__x', type: 'button', 'aria-label': KP.t('bigClose'), onclick: closeExchange }, '✕'));
      box.appendChild(KP.h('h2', { class: 'roommodal__h', text: KP.t('nyangExchangeTitle') }));
      var balEl = KP.h('div', { class: 'roommodal__bal', 'data-nyang-exchange-bal': '1', text: KP.t('nyangBalance', { n: fmt(bal()) }) });
      box.appendChild(balEl);
      var tkLine = KP.h('div', { class: 'roommodal__tk', 'data-nyang-exchange-tk': '1', text: KP.t('nyangTicketCount', { n: tks }) });
      box.appendChild(tkLine);
      box.appendChild(KP.h('p', { class: 'roommodal__sub', text: KP.t('nyangExchangeNote') }));
      /* ::KP_INSTALL_REWARD_20261223:: 3단계 퍼널 ① PWA 바탕화면 추가 3종 보상 CTA (티켓 0장이면 funnelCard 안에 포함 · tks>=1 일 때만 단독) */
      try { if (tks >= 1 && window.KPInstallReward && KPInstallReward.cta) { var ircC = KPInstallReward.cta('game'); if (ircC) box.appendChild(ircC); } } catch (eIRC) {}
      var row = KP.h('div', { class: 'roommodal__btns' });
      /* 2026-12-22 — 열람권 0장 안내: 모달 뒤(z-index 99)에 가려 안 보이던 토스트와 별개로,
         교환 버튼 바로 아래에 눈에 띄는 경고 박스(role=alert)로도 반드시 보이게 한다. */
      var msgEl = KP.h('div', { class: 'roommodal__msg roommodal__err' + (tks < 1 ? ' is-on' : ''), role: 'alert', 'aria-live': 'assertive', 'data-nyang-exchange-msg': '1', text: tks < 1 ? '⚠️ ' + KP.t('nyangNoTicket') : '' });
      /* 하던 게임 복귀 미니카드 (세션 kp_nyang_return_game 에 게임 id/현지어 이름/아이콘이 있으면) — 잔고가 충분할 때만 초록 버튼으로 */
      var retInfo = returnGameInfo();
      var retBtn = null;
      if (retInfo && retInfo.id) {
        var rIco = KP.h('span', { class: 'nyret__ico', 'aria-hidden': 'true' });
        if (retInfo.img) rIco.appendChild(KP.h('img', { src: retInfo.img, alt: '', width: '34', height: '34' }));
        else rIco.textContent = retInfo.icon || '🎮';
        retBtn = KP.h('button', { class: 'nyret', type: 'button', 'data-nyang-return-game': '1', 'data-return-game-id': retInfo.id, 'data-return-game-title': retInfo.title }, [
          rIco,
          KP.h('span', { class: 'nyret__tx' }, [
            KP.h('span', { class: 'nyret__name', text: retInfo.title }),
            KP.h('span', { class: 'nyret__go', text: ' · ' + KP.t('nyangReturnGo') })
          ])
        ]);
        retBtn.addEventListener('click', function () {
          ssSet(K_RET, null); ssSet(K_NEED, null);
          closeExchange();
          try { if (KP.games && KP.games[retInfo.id] && KP.openGame) KP.openGame(retInfo.id); } catch (eG) {}
        });
      }
      function refreshRet() {
        if (!retBtn) return;
        var min = 5;
        try { if (KP.room && KP.room.minStake) min = KP.room.minStake(retInfo.id) || 5; } catch (eM) {}
        var ok = bal() >= min;
        retBtn.hidden = !ok; try { retBtn.style.display = ok ? '' : 'none'; } catch (eR) {}
        retBtn.setAttribute('data-ready', ok ? '1' : '0');
      }
      refreshRet();
      var exBtn = KP.h('button', { class: 'btn ' + (tks >= 1 ? 'btn--gold' : 'btn--ghost'), type: 'button', 'data-nyang-exchange': '1', 'data-has-ticket': tks >= 1 ? '1' : '0', onclick: function () {
        if (exBtn.getAttribute('data-kp-busy') === '1') return;
        try { exBtn.setAttribute('data-kp-busy', '1'); exBtn.disabled = true; setTimeout(function () { try { exBtn.removeAttribute('data-kp-busy'); exBtn.disabled = false; } catch (eBg) {} }, 800); } catch (eBg0) {}
        if (exchangeTicket()) {
          KP.toast(KP.t('nyangExchangeOk'));
          var n2 = tickets();
          balEl.textContent = KP.t('nyangBalance', { n: fmt(bal()) });
          tkLine.textContent = KP.t('nyangTicketCount', { n: n2 });
          msgEl.textContent = ''; msgEl.className = 'roommodal__msg roommodal__err';
          exBtn.className = 'btn ' + (n2 >= 1 ? 'btn--gold' : 'btn--ghost');
          exBtn.setAttribute('data-has-ticket', n2 >= 1 ? '1' : '0');
          refreshRet();
          refresh();
        } else {
          /* 열람권이 없을 때: 토스트(최상위 z-index) + 모달 안 경고 박스를 동시에 표시 */
          KP.toast(KP.t('nyangNoTicket'));
          msgEl.textContent = '⚠️ ' + KP.t('nyangNoTicket');
          msgEl.className = 'roommodal__msg roommodal__err is-on';
          try { msgEl.classList.remove('is-nope'); void msgEl.offsetWidth; msgEl.classList.add('is-nope'); } catch (eS) {}
          try { exBtn.setAttribute('data-nope', '1'); exBtn.setAttribute('aria-describedby', 'kp-nyx-msg'); } catch (eA) {}
          try { var tk2 = tickets(); tkLine.textContent = KP.t('nyangTicketCount', { n: tk2 }); } catch (eT) {}
        }
      } }, KP.t('nyangExchange'));
      row.appendChild(exBtn);
      try { msgEl.setAttribute('id', 'kp-nyx-msg'); } catch (eI) {}
      row.appendChild(msgEl);
      if (retBtn) row.appendChild(retBtn);
      row.appendChild(KP.h('a', { class: 'btn btn--book', href: storeUrl(), rel: 'noopener', 'data-nyang-books': '1', onclick: function () { markNeedCharge(); } }, KP.t('allInBooks')));
      /* ::KP_INSTALL_REWARD_20261223:: ② 친구 초대 · ③ 광고 없음 구독(통합 sub-modal) — tks>=1 일 때만 (0장이면 funnelCard 가 담당) */
      if (tks >= 1) {
        row.appendChild(KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-nyang-invite': '1', onclick: function () { try { if (window.KTlLoop && KTlLoop.share) KTlLoop.share(); } catch (e0) {} } }, (function () { try { if (window.KTlLoop && KTlLoop.t) { var sv = KTlLoop.t('shareT'); if (sv) return sv; } } catch (e) {} return '💌'; })()));
        row.appendChild(KP.h('button', { class: 'btn btn--vip', type: 'button', 'data-nyang-sub': '1', onclick: function () { try { if (KP.track) KP.track('sub_cta_click', { from: 'nyang_exchange', lang: KP.lang }); } catch (e1) {} if (window.KPSub && window.KPSub.open && window.KPSub.open()) return; location.href = subUrl(); } }, (function () { try { if (window.KTlLoop && KTlLoop.t) { var sv2 = KTlLoop.t('subB'); if (sv2) return sv2; } } catch (e) {} return KP.t('vipGo'); })()));
      }
      box.appendChild(row);
      /* ---------- 2026-12-24 #67473 — 역방향 환전: 2,000만 냥 → 열람권 1장 (하루 1장) ---------- */
      function sellBtnText() { return KP.t('nyangSell', { n: fmt(SELL_UNITS) }) + ' · ' + KP.t('nyangSellLeft', { n: sellLeftToday(), c: SELL_DAILY_CAP }); }
      var sellNoteEl = KP.h('p', { class: 'roommodal__sub', 'data-nyang-sell-note': '1', text: KP.t('nyangSellNote', { n: fmt(SELL_UNITS), u: fmt(PASS_UNITS), c: SELL_DAILY_CAP }) });
      var sellBtn = KP.h('button', { class: 'btn ' + (bal() >= SELL_UNITS && sellLeftToday() > 0 ? 'btn--gold' : 'btn--ghost'), type: 'button', 'data-nyang-sell': '1', 'data-sell-units': String(SELL_UNITS), 'data-sell-left': String(sellLeftToday()), onclick: function () {
        if (sellBtn.getAttribute('data-kp-busy') === '1') return;
        try { sellBtn.setAttribute('data-kp-busy', '1'); sellBtn.disabled = true; setTimeout(function () { try { sellBtn.removeAttribute('data-kp-busy'); sellBtn.disabled = false; } catch (eBg) {} }, 800); } catch (eBg0) {}
        if (exchangeToTicket()) {
          var n3 = tickets();
          KP.toast(KP.t('nyangSellOk', { n: fmt(SELL_UNITS) }));
          balEl.textContent = KP.t('nyangBalance', { n: fmt(bal()) });
          tkLine.textContent = KP.t('nyangTicketCount', { n: n3 });
          msgEl.textContent = ''; msgEl.className = 'roommodal__msg roommodal__err';
          exBtn.className = 'btn ' + (n3 >= 1 ? 'btn--gold' : 'btn--ghost');
          exBtn.setAttribute('data-has-ticket', n3 >= 1 ? '1' : '0');
          sellBtn.className = 'btn ' + (bal() >= SELL_UNITS && sellLeftToday() > 0 ? 'btn--gold' : 'btn--ghost');
          sellBtn.setAttribute('data-sell-left', String(sellLeftToday()));
          sellBtn.textContent = sellBtnText();
          refreshRet(); refresh();
        } else {
          var why = isVip() ? 'nyangSellVip' : (sellLeftToday() <= 0 ? 'nyangSellLimit' : 'nyangSellShort');
          KP.toast(KP.t(why, { n: fmt(SELL_UNITS), c: SELL_DAILY_CAP }));
          msgEl.textContent = '⚠️ ' + KP.t(why, { n: fmt(SELL_UNITS), c: SELL_DAILY_CAP });
          msgEl.className = 'roommodal__msg roommodal__err is-on';
        }
      } }, sellBtnText());
      box.appendChild(sellNoteEl);
      box.appendChild(sellBtn);
      /* 열람권 0장일 때만 보이는 '다음 할 일' 한 단계 카드 (① 이메일 → ② 미션 → ③ 초대·공유) */
      try { box.appendChild(funnelCard()); } catch (eF) {}
      box.appendChild(KP.h('button', { class: 'btn btn--ghost roommodal__close', type: 'button', onclick: closeExchange }, KP.t('bigClose')));
      exchEl = KP.h('div', { id: 'kp-nyang-exchange', class: 'roommodal-back' }, box);
      exchEl.addEventListener('click', function (e) { if (e.target === exchEl) closeExchange(); });
      document.body.appendChild(exchEl);
      try { if (KP.track) KP.track('nyang_exchange_open', { lang: KP.lang, tickets: tks }); } catch (e) {}
    }

    return { KEY: K_NYANG, STARTER: STARTER, PASS_UNITS: PASS_UNITS, DAILY_CHECKIN: DAILY_CHECKIN, VIP_REFILL: VIP_REFILL, VIP_PERIOD: VIP_PERIOD, VIP_CAP: VIP_CAP, VIP_INSTANT: VIP_INSTANT, VIP_SHARE: VIP_SHARE, VIP_SHARE_DAILY: VIP_SHARE_DAILY, mode: mode,
      dailyCheckin: dailyCheckin, vipRefill: vipRefill, vipInstantTopUp: vipInstantTopUp, vipNextMs: vipNextMs, vipShareBonus: vipShareBonus, vipShareLeftToday: vipShareLeftToday,
      load: load, ensure: ensure, bal: bal, setBal: setBal, add: add, sub: sub, fmt: fmt, fmtShort: fmtShort,
      tickets: tickets, isVip: isVip, subUrl: subUrl, storeUrl: storeUrl, exchangeTicket: exchangeTicket,
      SELL_UNITS: SELL_UNITS, SELL_DAILY_CAP: SELL_DAILY_CAP, sellUsedToday: sellUsedToday, sellLeftToday: sellLeftToday, exchangeToTicket: exchangeToTicket,
      refresh: refresh, onChange: onChange, openExchange: openExchange, closeExchange: closeExchange,
      funnelCard: funnelCard, funnelState: funnelState, markNeedCharge: markNeedCharge, needCharge: needCharge,
      setReturnGame: setReturnGame, returnGameInfo: returnGameInfo, returnGame: returnGame, gameMeta: gameMeta, __bootAuto: bootAuto,
      /* ::KP_NYANG_SERVER_V1:: 서버 D1 원장 연동 */ syncServer: nyServerBoot, serverSync: nyServerSync, serverFetch: nyFetch };
  })();
  /* 자동 충전 감시 시작 (DOM 준비 후) */
  function __tlBoot() {
    try { KP.nyang.__bootAuto && KP.nyang.__bootAuto(); } catch (e) {}
    try { KP.nyang.syncServer && KP.nyang.syncServer(); } catch (e0s) {}
    try { KP.nyang.dailyCheckin && KP.nyang.dailyCheckin(); } catch (e1) {}
    try { KP.nyang.vipRefill && KP.nyang.vipRefill(); } catch (e2) {}
    try { setInterval(function () { try { KP.nyang.vipRefill && KP.nyang.vipRefill(); } catch (e3) {} }, 30000); } catch (e4) {}
  }
  try {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', __tlBoot);
    else setTimeout(__tlBoot, 0);
  } catch (e) {}
})();
