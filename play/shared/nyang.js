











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
  var DAILY_CHECKIN = 300;      /* 하루 1회 출석 게임머니 +300 (무료 · 비결제) */
  var STREAK7_BONUS = 1000;     /* 7일 연속 출석 보너스 +1,000 (무료) */
  var COMEBACK_BONUS = 500;     /* 3일 이상 공백 후 복귀 보너스 +500 (무료) */
  var STAGE_PARTICIPATE = 300;  /* 스테이지 '플레이 완료' 참여 보상 +300 (하루 2회 · 승패 무관) */
  var VIP_PERIOD = 24 * 60 * 60 * 1000;
  var VIP_CAP = 50000;          /* 최대 보유 50,000단위(=5억 냥) */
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

    function isVip() { if (appMode()) return false; try { return !!(window.KP.ads && KP.ads.isAdFree && KP.ads.isAdFree()); } catch (e) { return false; } }
    function subUrl() { if (appMode()) return '#'; try { return window.KORENART_SUBSCRIBE_URL || ('https://korenart.kr/store/' + (KP.lang || 'ko') + '/?subscribe=1'); } catch (e) { return 'https://korenart.kr/store/'; } }
    function storeUrl() {
      try { if (KP.tickets && KP.tickets.storeUrl) return KP.tickets.storeUrl(); } catch (e) {}
      return 'https://korenart.kr/store/' + (KP.lang || 'ko') + '/';
    }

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

    /* ---------- 2026-12-22 — 하던 게임 복귀 카드 ---------- */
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

    return { KEY: K_NYANG, STARTER: STARTER, DAILY_CHECKIN: DAILY_CHECKIN, STREAK7_BONUS: STREAK7_BONUS, COMEBACK_BONUS: COMEBACK_BONUS, STAGE_PARTICIPATE: STAGE_PARTICIPATE, VIP_PERIOD: VIP_PERIOD, VIP_CAP: VIP_CAP, mode: mode,
      dailyCheckin: dailyCheckin, vipRefill: vipRefill, vipInstantTopUp: vipInstantTopUp, vipNextMs: vipNextMs, vipShareBonus: vipShareBonus, vipShareLeftToday: vipShareLeftToday,
      load: load, ensure: ensure, bal: bal, total: total, setBal: setBal, add: add, sub: sub, fmt: fmt, fmtShort: fmtShort, fmtSigned: fmtSigned, applyServer: nyApplyServerBalance,
      isVip: isVip, subUrl: subUrl, storeUrl: storeUrl,
      stagePlayLeftToday: stagePlayLeftToday, stagePlayBonus: stagePlayBonus,
      refresh: refresh, onChange: onChange,
      markNeedCharge: markNeedCharge, needCharge: needCharge,
      setReturnGame: setReturnGame, returnGameInfo: returnGameInfo, returnGame: returnGame, gameMeta: gameMeta,
       syncServer: nyServerBoot, serverSync: nyServerSync, serverFetch: nyFetch };
  })();
  /* 자동 충전 감시 시작 (DOM 준비 후) */
  function __tlBoot() {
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
