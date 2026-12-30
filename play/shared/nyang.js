











(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  function appMode() { try { return !!(KP.appMode || window.GAMEOK_APP_MODE === true); } catch (e) { return false; } }
  function ls(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function jget(k) { try { return JSON.parse(ls(k) || 'null'); } catch (e) { return null; } }
  function jset(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }

  var K_NYANG = ('knplay_nyang_v2' + (KP.lang === 'ko' ? '' : '_' + KP.lang)), K_OLD = ('knplay_nyang_v1' + (KP.lang === 'ko' ? '' : '_' + KP.lang));
  var STARTER = 1000;     /* 첫 방문 지급 = 1,000만 냥 (골든 이코노미 2026-12-23 유지) */
  var PASS_UNITS = 1000;  /* 열람권 1장 → 1,000만 냥 (유지) */
  var DAILY_CHECKIN = 300;      /* 하루 1회 출석 게임머니 +300 (무료 · 비결제) */
  var STREAK7_BONUS = 1000;     /* 7일 연속 출석 보너스 +1,000 (무료) */
  var COMEBACK_BONUS = 500;     /* 3일 이상 공백 후 복귀 보너스 +500 (무료) */
  var STAGE_PARTICIPATE = 300;  /* 스테이지 '플레이 완료' 참여 보상 +300 (하루 2회 · 승패 무관) */
  var VIP_PERIOD = 24 * 60 * 60 * 1000;
  var VIP_CAP = 50000;          /* 최대 보유 50,000단위(=5억 냥) */
  var EXCHANGE_DAILY_CAP = 3;   /* 무료 열람권 → 냥(1장=1,000만) 교환 하루 최대 3장 (PR#103 · 역방향 폐지) */
  function todayStr() { try { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1 < 10 ? '0' : '') + (d.getMonth() + 1) + '-' + (d.getDate() < 10 ? '0' : '') + d.getDate(); } catch (e) { return ''; } }

  /* 언어별 게임머니 표기 — ko 냥 · en Coins · ja 両 · zh 金幣 · de Münzen · fr Pièces · es Monedas */
  /* 2026-12-30 PR #103AB — 내부 단위 v = 만(10,000) 정수. 억·만 분리(ko/ja/zh) · K/M/B(en) · Mio./Mrd.(de) · M/Md(fr) · M/mil millones(es) */
  function curTrim(x) { return String(Math.round(x * 100) / 100); }
  function curDec(x, loc) {
    var r = Math.round(x * 100) / 100;
    try { return r.toLocaleString(loc, { maximumFractionDigits: 2 }); } catch (e) { return String(r).replace('.', ','); }
  }
  function curEast(v, bigCh, manCh, tail, space) {
    v = Math.round(Number(v) || 0);
    if (v === 0) return '0' + tail.replace(/^\s+/, '');
    var neg = v < 0, a = Math.abs(v), big = Math.floor(a / 10000), man = a % 10000, s = '';
    if (big) s += big.toLocaleString('en-US') + bigCh;
    if (man) s += (s && space ? ' ' : '') + man.toLocaleString('en-US') + manCh;
    return (neg ? '−' : '') + s + tail;
  }
  var CUR = {
    ko: function (v) { return curEast(v, '억', '만', ' 냥', true); },
    en: function (v) {
      v = Math.round(Number(v) || 0);
      if (v === 0) return '0 Coins';
      var neg = v < 0, c = Math.abs(v) * 10000, s;
      if (c >= 1e9) s = curTrim(c / 1e9) + 'B';
      else if (c >= 1e6) s = curTrim(c / 1e6) + 'M';
      else if (c >= 1e3) s = curTrim(c / 1e3) + 'K';
      else s = String(c);
      return (neg ? '−' : '') + s + ' Coins';
    },
    ja: function (v) { return curEast(v, '億', '万', '両', false); },
    zh: function (v) { return curEast(v, '億', '萬', '金幣', false); },
    de: function (v) {
      v = Math.round(Number(v) || 0);
      if (v === 0) return '0 Münzen';
      var neg = v < 0, c = Math.abs(v) * 10000, s;
      if (c >= 1e9) s = curDec(c / 1e9, 'de-DE') + ' Mrd.';
      else if (c >= 1e6) s = curDec(c / 1e6, 'de-DE') + ' Mio.';
      else s = c.toLocaleString('de-DE');
      return (neg ? '−' : '') + s + ' Münzen';
    },
    fr: function (v) {
      v = Math.round(Number(v) || 0);
      if (v === 0) return '0 Pièces';
      var neg = v < 0, c = Math.abs(v) * 10000, s;
      if (c >= 1e12) s = curDec(c / 1e12, 'fr-FR') + ' Bn';
      else if (c >= 1e9) s = curDec(c / 1e9, 'fr-FR') + ' Md';
      else if (c >= 1e6) s = curDec(c / 1e6, 'fr-FR') + ' M';
      else s = c.toLocaleString('fr-FR');
      return (neg ? '−' : '') + s + ' Pièces';
    },
    es: function (v) {
      v = Math.round(Number(v) || 0);
      if (v === 0) return '0 Monedas';
      var neg = v < 0, c = Math.abs(v) * 10000, s;
      if (c >= 1e9) s = curDec(c / 1e9, 'es-ES') + ' mil millones de';
      else if (c >= 1e6) s = curDec(c / 1e6, 'es-ES') + ' M';
      else s = c.toLocaleString('es-ES');
      return (neg ? '−' : '') + s + ' Monedas';
    }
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
      if (!o.init) { o.init = true; o.bal = STARTER; o.starterDay = todayStr(); save(o); refresh(); try { document.dispatchEvent(new CustomEvent('kp:nyang-changed', { detail: { before: 0, after: o.bal, delta: o.bal, source: 'starter', silent: true } })); } catch (eEn) {} try { window.kpStarterNotice=true; announceGrant(KP.t('nyangStarter', { n: fmt(STARTER), b: fmt(o.bal) }), 400, true); } catch (eT0) {} return { granted: true, bal: o.bal }; }
      return { granted: false, bal: o.bal };
    }
    function bal() { ensure(); return load().bal; }
    // Reserved stakes are already deducted from spendable funds. Include them
    // only in the displayed total, never in affordability or payout checks.
    function total() {
      var hold = KP.leaveGuard && KP.leaveGuard.escrow();
      return bal() + (hold ? num(hold.stake) : 0);
    }
    function setBal(n, silent) { var o = load(); var prev = Math.max(0, Math.round(num(o.bal))); o.init = true; o.bal = Math.max(0, Math.round(num(n))); save(o); fire({ before: prev, after: o.bal, delta: o.bal - prev, silent: !!silent }); return o.bal; }
    function add(n, silent) { return setBal(bal() + Math.round(num(n)), silent); }
    function sub(n, silent) { return setBal(bal() - Math.round(num(n)), silent); }




    var KP_NY_API = 'https://korenart-reviews-api.korenart2030.workers.dev/api';
    var nyApplying = false, nySeq = 0, nyAck = 0, nyBusy = { daily: false, allin: false };
    function nyToken() { try { return localStorage.getItem('korenart_member_token_v1') || ''; } catch (e) { return ''; } }
    // Keep the server's transaction order identical to the local wallet.
    // A response includes its own delta, but not later queued changes.
    var tail = Promise.resolve(), pending = new Map();
    function nyFetch(path, method, payload) {
      var owner = nyToken(), delta = path === '/nyang/sync' ? payload.delta : 0;
      if (!owner) return Promise.resolve(null);
      if (delta) pending.set(owner, (pending.get(owner) || 0) + delta);
      function send() {
        if (owner !== nyToken()) return null;
        return requestWallet(path, method, payload);
      }
      var job = tail.then(send).catch(function () { return null; }).then(function (reply) {
        if (delta) {
          var left = (pending.get(owner) || 0) - delta;
          if (left) pending.set(owner, left);
          else pending.delete(owner);
        }
        return reply;
      });
      tail = job;
      return job;
    }
    function requestWallet(path, method, payload) {
      var tk = nyToken();
      if (!tk) return Promise.resolve(null);
      var opt = { method: method || 'GET', cache: 'no-store', headers: { 'Authorization': 'Bearer ' + tk } };
      if (path === '/nyang/sync') opt.keepalive = true;
      if ((method || 'GET') === 'POST') { opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(Object.assign({ token: tk }, payload || {}, {lang:KP.lang})); }
      return fetch(KP_NY_API + path + (path.includes('?') ? '&' : '?') + 'lang=' + encodeURIComponent(KP.lang), opt)
        .then(function (r) { return r.json().catch(function () { return null; }); })
        .then(function (j) { return tk === nyToken() && j && (!j.lang || j.lang === KP.lang) ? j : null; })
        .catch(function () { return null; });
    }
    /* 서버 잔고(balance_man)를 로컬 bal 에 반영 — nyApplying 로 sync 재전송을 막는다(무한 왕복 방지) */
    function nyApplyServerBalance(j) {
      if (!j || typeof j.balance_man !== 'number') return false;
      var cur = Math.max(0, Math.round(num(load().bal)));
      var want = Math.max(0, Math.round(num(j.balance_man)) + (pending.get(nyToken()) || 0));
      if (cur === want) return false;
      nyApplying = true;
      try { setBal(want, true); } finally { nyApplying = false; }
      return true;
    }

    function nyServerSync(delta, extra) {
      if (nyApplying || appMode() || !delta || !nyToken()) return;
      var seq = ++nySeq;
      var cid = 'cl' + Date.now().toString(36) + '_' + seq + '_' + Math.random().toString(36).slice(2, 9);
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
      var seq = ++nySeq;
      nyFetch('/nyang/status', 'GET').then(function (j) {
        if (seq < nyAck || !j || !j.ok || typeof j.balance_man !== 'number') return;
        nyAck = seq;
        syncSellCount(j);
        nyApplyServerBalance(j);
      });
    }

    /* PR#103 — 무료 일일 보너스: 출석 +300 · 7일 연속 +1,000 · 3일 공백 복귀 +500 · 스테이지 참여 +300×2/일 (전원 무료) */

    var grantNotice = 0;
    document.addEventListener('kp:install-receipt', function () { grantNotice++; });
    function announceGrant(msg, delayMs, starter) {
      var notice = grantNotice;
      if (!msg) return;
      var owner=nyToken(),expiry=Date.now()+14000;
      function presentGrant() {
        if (notice !== grantNotice || document.getElementById('kp-irreward')) return;
        if (nyToken()!==owner || Date.now()>expiry || document.body.matches('.playing,.detail-open')) return;
        var pet=window.korenPetBubble || window.korenPet;
        if (document.hidden || document.querySelector('#mpf-auth-ov,#km-overlay:not([hidden]),.ksm-overlay:not([hidden]),#ktl-modal,.roommodal-back,.result.result--modal:not([hidden]),[role="dialog"][aria-modal="true"]:not([hidden]):not([aria-hidden="true"])') ||
            pet && pet.introActive && pet.introActive()) {
          setTimeout(presentGrant,550);
          return;
        }
        try { if (pet && pet.say && pet.say('nyang_change',msg,null,{duration:4800, starter:!!starter})===true) return; } catch (_) {}
        try { KP.toast(msg,{ms:4800,tone:'nyang'}); } catch (_) {}
      }
      presentGrant.__kpKeepAlive=true;
      if (delayMs) setTimeout(presentGrant,delayMs); else presentGrant();
    }
    function dailyCheckin() {
      if (appMode()) return 0;
      ensure();
      var o = load(), td = todayStr();
      if (o.lastDaily === td) return 0;
      /* 안티 루프홀: 첫 방문일(Day 1)에는 스타터 1,000만 냥만 — 출석 보너스는 Day 2부터 */
      if (o.starterDay === td) { o.lastDaily = td; save(o); return 0; }
      var prev = o.lastDaily || '', streak = 1, comeback = false;
      if (prev) {
        var gap = Math.round((new Date(td + 'T00:00:00').getTime() - new Date(prev + 'T00:00:00').getTime()) / 86400000);
        if (gap === 1) streak = Math.max(1, Math.round(num(o.streak))) + 1;
        else if (gap >= 3) { streak = 1; comeback = true; }
        else streak = Math.max(1, Math.round(num(o.streak)));
      }
      var seven = (streak % 7) === 0;
      var bonus = DAILY_CHECKIN + (seven ? STREAK7_BONUS : 0) + (comeback ? COMEBACK_BONUS : 0);
      o.lastDaily = td; o.streak = streak;
      if (nyToken()) {
        /* 로그인 회원: 서버 POST /api/nyang/bonus {type:'checkin'} 가 하루 1회 멱등 지급 (스트릭·복귀 판정도 서버) */
        if (nyBusy.bonus) { save(o); return 0; }
        nyBusy.bonus = true;
        var cid = 'ci' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
        save(o);
        nyFetch('/nyang/bonus', 'POST', { type: 'checkin', client_id: cid }).then(function (j) {
          nyBusy.bonus = false;
          if (!j || !j.ok) return;
          var o2 = load();
          if (j.streak) { o2.streak = num(j.streak); save(o2); }
          if (j.granted) { nyApplyServerBalance(j); try { announceGrant(KP.t('nyangDaily', { n: fmt(num(j.amount_man) || bonus), b: fmt(bal()) })); } catch (eG) {} }
          try { if (KP.track) KP.track('nyang_daily_checkin', { units: num(j.amount_man) || 0, streak: num(j.streak) || streak, comeback: !!j.comeback, bal: bal(), lang: KP.lang, server: true }); } catch (e2) {}
        });
        return 0;
      }
      var preD = Math.max(0, Math.round(num(o.bal)));
      o.bal = Math.max(0, Math.round(num(o.bal) + bonus));
      save(o); fire({ before: preD, after: o.bal, delta: o.bal - preD, silent: true });
      try { announceGrant(KP.t('nyangDaily', { n: fmt(bonus), b: fmt(o.bal) })); } catch (e) {}
      try { if (KP.track) KP.track('nyang_daily_checkin', { units: bonus, streak: streak, comeback: comeback, bal: o.bal, lang: KP.lang }); } catch (e2) {}
      return bonus;
    }
    /* PR#103 — 구독 전용 게임머니 자정 리필·올인 구제·나눠주기 폐지(유료→게임머니 0).
       호환용으로 이름만 남긴 no-op — 어디에서 호출해도 0을 돌려주고 잔고를 바꾸지 않는다. */
    function vipRefill() { return 0; }
    function vipInstantTopUp() { return 0; }
    function vipNextMs() { return 0; }
    function vipShareLeftToday() { return 0; }
    function vipShareBonus() { return 0; }
    function fmt(n) {
      var v = Math.round(num(n));
      var f = CUR[KP.lang] || CUR.ko;
      try { return f(v); } catch (e) { return v.toLocaleString('en-US') + '만 냥'; }
    }
    function fmtShort(n) { return fmt(n); }
    function fmtSigned(n) { var v = Math.round(num(n)); return v ? (v > 0 ? '+' : '−') + fmt(Math.abs(v)) : '±0'; }

    function tickets() { return (KP.tickets && KP.tickets.total) ? KP.tickets.total() : 0; }
    function isVip() { if (appMode()) return false; try { return !!(window.KP.ads && KP.ads.isAdFree && KP.ads.isAdFree()); } catch (e) { return false; } }
    function subUrl() { if (appMode()) return '#'; try { return window.KORENART_SUBSCRIBE_URL || ('https://korenart.kr/store/' + (KP.lang || 'ko') + '/?subscribe=1'); } catch (e) { return 'https://korenart.kr/store/'; } }
    function storeUrl() {
      try { if (KP.tickets && KP.tickets.storeUrl) return KP.tickets.storeUrl(); } catch (e) {}
      return 'https://korenart.kr/store/' + (KP.lang || 'ko') + '/';
    }

    function exchangeTicket() {
      return window.KPGameExchange ? window.KPGameExchange.run() : Promise.resolve(false);
    }
    var sellState;
    function syncSellCount(j) {
      sellState = {token: nyToken(), day: todayStr(), count: Math.max(0, Math.round(num(j.sell_daily_used))), nyang: Math.max(0, Math.round(num(j.nyang_daily_used)))};
    }
    function afterExchange(before, after, result) {
      nyAck = ++nySeq;
      syncSellCount(result);
      nyApplyServerBalance(result);
      refresh();
    }
    function exchangeUsedToday() {
      return sellState && sellState.token === nyToken() && sellState.day === todayStr() ? (Number(sellState.nyang) || 0) : 0;
    }
    function exchangeLeftToday() { return Math.max(0, EXCHANGE_DAILY_CAP - exchangeUsedToday()); }
    function sellUsedToday() { return 0; }
    function sellLeftToday() { return 0; }
    function exchangeToTicket() { return Promise.resolve(false); }   /* PR#103 — 역방향(냥→열람권) 교환 폐지 */
    /* PR#103 — 스테이지 '플레이 완료' 참여 보상(승패 무관) — 냥 +300 · 하루 2회 */
    function stagePlayLeftToday() { var o = load(), td = todayStr(), sp = (o.stagePlay && o.stagePlay.d === td) ? o.stagePlay : null; return Math.max(0, 2 - (sp ? (Number(sp.n) || 0) : 0)); }
    async function stagePlayBonus() {
      if (appMode()) return 0;
      ensure();
      var o = load(), td = todayStr();
      var sp = (o.stagePlay && o.stagePlay.d === td) ? o.stagePlay : { d: td, n: 0 };
      if ((Number(sp.n) || 0) >= 2) return 0;
      if (nyToken()) {
        var cid = 'sp' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
        var j = await nyFetch('/nyang/bonus', 'POST', { type: 'stage_play', client_id: cid });
        if (j && j.ok && j.granted) {
          o = load(); // The stake or settlement may have changed during the request.
          sp = o.stagePlay && o.stagePlay.d === td ? o.stagePlay : sp;
          sp.n = (Number(sp.n) || 0) + 1; o.stagePlay = sp; save(o);
          nyApplyServerBalance(j); refresh();
          return num(j.amount_man) || 0;
        }
        return 0;
      }
      var pre = Math.max(0, Math.round(num(o.bal)));
      o.bal = pre + STAGE_PARTICIPATE; sp.n = (Number(sp.n) || 0) + 1; o.stagePlay = sp; save(o);
      fire({ before: pre, after: o.bal, delta: STAGE_PARTICIPATE, silent: true });
      return STAGE_PARTICIPATE;
    }
    document.addEventListener('kp:tickets-changed', function () {
      var n = tickets();
      document.querySelectorAll('[data-nyang-exchange-tk]').forEach(function (el) {
        el.textContent = KP.t('nyangTicketCount', { n:n });
      });
      document.querySelectorAll('[data-nyang-exchange],[data-allin-ticket]').forEach(function (el) {
        el.setAttribute('data-has-ticket', n >= 1 ? '1' : '0');
      });
    });

    function refresh() {
      try {
        var v = total();
        document.querySelectorAll('[data-nyang-hero-bal]').forEach(function (el) {
          el.setAttribute('data-nyang-hero-bal', String(v));
          el.textContent = fmt(v);
          var box = el.closest('.result');
          if (box) box.__kpBal = v;
        });
        var els = document.querySelectorAll('[data-nyang-bal]');
        for (var i = 0; i < els.length; i++) els[i].textContent = KP.t('nyangBalance', { n: fmt(v) });
        var amt = document.querySelectorAll('[data-nyang-amt]');
        for (var j = 0; j < amt.length; j++) amt[j].textContent = fmt(v);
        var tks = document.querySelectorAll('[data-nyang-tickets]');
        for (var k = 0; k < tks.length; k++) tks[k].textContent = String(tickets());
        try { if (KP.refreshStageStakes) KP.refreshStageStakes(); } catch (eRS0) {}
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

          if (!(meta && meta.noSync)) nyServerSync(delta);
        }
      } catch (eF) {}
    }
    // Updates from another tab are notifications, not additional transactions.
    window.addEventListener('storage', function (e) {
      if (e.key === K_NYANG) fire({ noSync: true, silent: true });
    });
    function onChange(fn) { listeners.push(fn); }

    /* ---------- 2026-12-22 — 열람권 0장 펀널('다음 할 일' 한 단계) + 하던 게임 복귀 카드 + 자동 충전 ---------- */
    var K_RET = ('kp_nyang_return_game' + (KP.lang === 'ko' ? '' : '_' + KP.lang)), K_NEED = ('kp_nyang_need_charge' + (KP.lang === 'ko' ? '' : '_' + KP.lang));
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
      mission=!!(logged&&KP.gate.aiDone&&KP.gate.aiDone());






      return { loggedIn: logged, missionDone: mission, step: !logged ? 1 : (!mission ? 2 : 3), offer: null };
    }
    function inviteLink() {
      var m={};try{m=JSON.parse(localStorage.getItem('korenart_member_v1')||'{}')||{}}catch(_){}return 'https://korenart.kr/play/'+KP.lang+'/'+(KP.gate.isRegistered()&&m.referral_code?'?ref='+encodeURIComponent(m.referral_code):'');



    }
    function funnelCard() {
      var host = KP.h('div', { class: 'nyfunnel', 'data-nyang-funnel': '1', role: 'region' });
      var lastSig = '', timer = null, built = false;
      function tt(k, fb) { try { if (window.KTlLoop && KTlLoop.t) { var v = KTlLoop.t(k); if (v && v !== k) return v; } } catch (e) {} return fb || ''; }
      function stripNum(s) { s = String(s || ''); var c = s.charCodeAt(0); return (c >= 0x2460 && c <= 0x2468) ? s.slice(1).trim() : s; }
      function shareLeft(){return Infinity;}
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
          mb.addEventListener('click', function (e) { if (!KP.gate || !KP.gate.noteMissionClick || !KP.gate.noteMissionClick(offer)) { e.preventDefault(); return; } markNeedCharge(); });
          host.appendChild(mb);
        }
        /* ①-3 PWA 바탕화면 추가 3종 보상 CTA — 미완료일 때만 (수령 즉시 사라짐) */
        try { if (window.KPInstallReward && window.KPInstallReward.eligible && window.KPInstallReward.eligible()) { var ircN = window.KPInstallReward.cta('game'); if (ircN) host.appendChild(ircN); } } catch (eIrN) {}

        host.appendChild(KP.h('div', { class: 'nyfunnel__step', 'data-kp-step': '2', text: tt('step2', '②') }));
        host.appendChild(KP.h('div', { class: 'nyfunnel__title', text: tt('shareT', KP.t('tkFunnelShareTitle')) }));
        host.appendChild(KP.h('p', { class: 'nyfunnel__sub', text: tt('shareS', KP.t('tkFunnelShareSub')) }));
        var left = shareLeft();
        var cbtn = KP.h('button', { class: 'btn ' + ((st.loggedIn && st.missionDone) ? 'btn--gold' : 'btn--book') + ' nyfunnel__btn', type: 'button', 'data-nyang-funnel-copy': '1', disabled: left <= 0 ? true : null,
          text: left <= 0 ? tt('shareCap', KP.t('tkFunnelShareTitle')) : KP.t('tkFunnelCopy') });
        cbtn.addEventListener('click', doShareClick);
        host.appendChild(cbtn);
        /* PR#103 — 구독 CTA 는 1순위로 승격: 펀널 ③ 중복 구독 버튼 제거 (①② 이메일·미션·공유만) */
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
      var exBtn = KP.h('button', { class: 'btn ' + (tks >= 1 ? 'btn--gold' : 'btn--ghost'), type: 'button', 'data-nyang-exchange': '1', 'data-has-ticket': tks >= 1 ? '1' : '0', onclick: async function () {
        if (exBtn.getAttribute('data-kp-busy') === '1') return;
        try { exBtn.setAttribute('data-kp-busy', '1'); exBtn.disabled = true; setTimeout(function () { try { exBtn.removeAttribute('data-kp-busy'); exBtn.disabled = false; } catch (eBg) {} }, 800); } catch (eBg0) {}
        if (await exchangeTicket()) {
          if (!window.KPTicketPet && !(window.KPGameExchange && KPGameExchange.shown && KPGameExchange.shown('to_nyang'))) KP.toast(KP.t('nyangExchangeOk'));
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
          msgEl.textContent = window.KPGameExchange ? window.KPGameExchange.error() : KP.t('nyangNoTicket');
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
      /* PR#103 — 역방향 환전(냥→열람권) 폐지 → 비환금 '냥 상점' 입구로 교체 */
      box.appendChild(KP.h('p', { class: 'roommodal__sub', 'data-nyang-shop-note': '1', text: KP.t('nyangShopNote') }));
      box.appendChild(KP.h('button', { class: 'btn btn--gold', type: 'button', 'data-nyang-shop': '1', onclick: function () { try { if (KP.nyangShop && KP.nyangShop.open) KP.nyangShop.open(); } catch (eSh) {} } }, KP.t('nyangShopOpen')));
      /* 열람권 0장일 때만 보이는 '다음 할 일' 한 단계 카드 (① 이메일 → ② 미션 → ③ 초대·공유) */
      try { box.appendChild(funnelCard()); } catch (eF) {}
      box.appendChild(KP.h('button', { class: 'btn btn--ghost roommodal__close', type: 'button', onclick: closeExchange }, KP.t('bigClose')));
      exchEl = KP.h('div', { id: 'kp-nyang-exchange', class: 'roommodal-back' }, box);
      exchEl.addEventListener('click', function (e) { if (e.target === exchEl) closeExchange(); });
      document.body.appendChild(exchEl);
      try { if (KP.track) KP.track('nyang_exchange_open', { lang: KP.lang, tickets: tks }); } catch (e) {}
    }

    return { KEY: K_NYANG, STARTER: STARTER, PASS_UNITS: PASS_UNITS, DAILY_CHECKIN: DAILY_CHECKIN, STREAK7_BONUS: STREAK7_BONUS, COMEBACK_BONUS: COMEBACK_BONUS, STAGE_PARTICIPATE: STAGE_PARTICIPATE, EXCHANGE_DAILY_CAP: EXCHANGE_DAILY_CAP, VIP_PERIOD: VIP_PERIOD, VIP_CAP: VIP_CAP, mode: mode,
      dailyCheckin: dailyCheckin, vipRefill: vipRefill, vipInstantTopUp: vipInstantTopUp, vipNextMs: vipNextMs, vipShareBonus: vipShareBonus, vipShareLeftToday: vipShareLeftToday,
      load: load, ensure: ensure, bal: bal, total: total, setBal: setBal, add: add, sub: sub, fmt: fmt, fmtShort: fmtShort, fmtSigned: fmtSigned, applyServer: nyApplyServerBalance,
      tickets: tickets, isVip: isVip, subUrl: subUrl, storeUrl: storeUrl, exchangeTicket: exchangeTicket, afterExchange: afterExchange,
      exchangeUsedToday: exchangeUsedToday, exchangeLeftToday: exchangeLeftToday, sellUsedToday: sellUsedToday, sellLeftToday: sellLeftToday, exchangeToTicket: exchangeToTicket, stagePlayLeftToday: stagePlayLeftToday, stagePlayBonus: stagePlayBonus,
      refresh: refresh, onChange: onChange, openExchange: openExchange, closeExchange: closeExchange,
      funnelCard: funnelCard, funnelState: funnelState, markNeedCharge: markNeedCharge, needCharge: needCharge,
      setReturnGame: setReturnGame, returnGameInfo: returnGameInfo, returnGame: returnGame, gameMeta: gameMeta, __bootAuto: bootAuto,
       syncServer: nyServerBoot, serverSync: nyServerSync, serverFetch: nyFetch };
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
