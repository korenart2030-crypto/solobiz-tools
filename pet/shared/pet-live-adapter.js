/* Pet wallet bridge. Pass totals come from the authenticated account. */
(function (global) {
  'use strict';
  if (global.KorenartPetAdapter && global.KorenartPetAdapter.version) return;

  var VERSION = 'wave9-1';
  var K_NYANG = ('knplay_nyang_v2' + ((document.documentElement.lang || 'ko').slice(0,2).toLowerCase() === 'ko' ? '' : '_' + (document.documentElement.lang || 'ko').slice(0,2).toLowerCase()));
  var K_MEMBER = 'korenart_member_v1';
  var K_TOKEN = 'korenart_member_token_v1';
  var K_EMAIL = 'knplay_member_email_v1';
  var K_GM_PENDING = ('korenart_pet_gm_pending_v1' + ((document.documentElement.lang || 'ko').slice(0,2).toLowerCase() === 'ko' ? '' : '_' + (document.documentElement.lang || 'ko').slice(0,2).toLowerCase()));
  var UNIT_NYANG = 10000;   /* 게임머니 내부 단위 1 = 1만 냥 */
  var TAG_TICKET = 'pet_stamp';
  var flushing = false, syncing = false;

  function ls(k) { try { return global.localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function lset(k, v) { try { global.localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function jget(k) { try { return JSON.parse(ls(k) || 'null'); } catch (e) { return null; } }
  function jset(k, o) { return lset(k, JSON.stringify(o)); }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function todayKey() {
    try { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1 < 10 ? '0' : '') + (d.getMonth() + 1) + '-' + (d.getDate() < 10 ? '0' : '') + d.getDate(); }
    catch (e) { return ''; }
  }

  /* ---------------- 회원 / 구독 (실측 필드) ---------------- */
  function member() { var m = jget(K_MEMBER); return (m && typeof m === 'object') ? m : null; }
  function memberEmail() {
    var m = member();
    return String((m && m.email) || ls(K_EMAIL) || '').trim();
  }
  function isLoggedIn() {
    if (ls(K_TOKEN) || ls(K_EMAIL)) return true;
    var m = member(); if (m && (m.email || m.member_id || m.id)) return true;
    try { if (global.KorenartMember && global.KorenartMember.getState && global.KorenartMember.getState().loggedIn) return true; } catch (e) {}
    return false;
  }
  /* ticket-loop.js isVip() 와 같은 판정식 */
  function isVip() {
    try {
      if (global.KP && global.KP.ads && typeof global.KP.ads.isAdFree === 'function' && global.KP.ads.isAdFree()) return true;
      if (ls('korenart_adfree_v1') === '1' || ls('knplay_adfree_v1') === '1') return true;
      if (global.KP_AD_FREE === true) return true;
      var u = jget('korenart_user_v1'); if (u && (u.ad_free === true || u.adFree === true)) return true;
      var m = member();
      if (m) {
        if (m.ad_free === true) return true;
        if (m.ad_free === false) return false;
        if (m.ad_free_until) { var tt = Date.parse(m.ad_free_until); if (isFinite(tt) && tt > Date.now()) return true; }
      }
    } catch (e) {}
    return false;
  }
  function isFortuneUser() {
    try {
      var activeLang = (document.documentElement.lang || 'ko').slice(0,2).toLowerCase();
      var consult = jget('korenart_consult_session_v1_'+activeLang) || jget('korenart_consult_session_v1');
      if (consult && consult.lang === activeLang) return true;   /* AI 정밀 인생 상담 세션 보유 */
      var m = member();
      if (m && Object.prototype.toString.call(m.interests) === '[object Array]' && m.interests.indexOf('fortune') >= 0) return true;
      if (ls(('fortune_spider_rot_v1' + ((document.documentElement.lang || 'ko').slice(0,2).toLowerCase() === 'ko' ? '' : '_' + (document.documentElement.lang || 'ko').slice(0,2).toLowerCase())))) return true;           /* 사주 리포트를 한 번이라도 본 기기 */
    } catch (e) {}
    return false;
  }

  function ticketTotal() {
    return global.KPTicketLedger ? global.KPTicketLedger.total() : 0;
  }
  function addTicket() { return ticketTotal(); }

  /* ---------------- 게임머니(냥) ---------------- */
  function pendingNyang() { return Math.max(0, Math.round(num(ls(K_GM_PENDING)))); }
  function setPendingNyang(v) { if (v > 0) lset(K_GM_PENDING, String(Math.round(v))); else { try { global.localStorage.removeItem(K_GM_PENDING); } catch (e) {} } }
  function nyangBalUnits() {
    var o = jget(K_NYANG);
    if (o && typeof o === 'object' && typeof o.bal === 'number' && isFinite(o.bal)) return Math.max(0, Math.round(o.bal));
    return null;
  }
  /* 실제 API 가 없을 때만: KP.nyang.add 와 같은 키(('knplay_nyang_v2' + ((document.documentElement.lang || 'ko').slice(0,2).toLowerCase() === 'ko' ? '' : '_' + (document.documentElement.lang || 'ko').slice(0,2).toLowerCase())))를 직접 갱신. 키가 없으면 null(→ pending). */
  function directNyangAdd(units) {
    var o = jget(K_NYANG);
    if (!o || typeof o !== 'object' || typeof o.bal !== 'number' || !isFinite(o.bal)) return null;
    var before = Math.max(0, Math.round(o.bal));
    o.bal = Math.max(0, Math.round(o.bal + units));
    o.init = true; o.at = Date.now(); o.v = 2;
    jset(K_NYANG, o);
    try { document.dispatchEvent(new CustomEvent('kp:nyang-changed', { detail: { before: before, after: o.bal, delta: o.bal - before, source: 'pet' } })); } catch (e0) {}
    return o.bal;
  }
  /* nyang: 냥 단위 금액 (예: 500000 = 50만 냥). 반환: { ok, via, units, bal } */
  function addGameMoney(nyang) {
    var amount = Math.max(0, Math.round(num(nyang)));
    if (amount <= 0) return { ok: true, via: 'none', units: 0, bal: nyangBalUnits() };
    var units = Math.round(amount / UNIT_NYANG);
    if (units <= 0) units = 1;
    try {
      if (global.KP && global.KP.nyang && typeof global.KP.nyang.add === 'function') {
        global.KP.nyang.add(units);
        return { ok: true, via: 'KP.nyang', units: units, bal: nyangBalUnits() };
      }
    } catch (e1) {}
    var b = directNyangAdd(units);
    if (b !== null) return { ok: true, via: 'localStorage', units: units, bal: b };
    /* 지갑이 아직 없는 첫 방문자: pending 에 냥 단위로 모아 두었다가 지갑이 생기면 flush */
    setPendingNyang(pendingNyang() + amount);
    return { ok: true, via: 'pending', units: units, bal: null, pending: pendingNyang() };
  }
  function flushPending() {
    if (flushing) return 0;
    var p = pendingNyang();
    if (p <= 0) return 0;
    flushing = true;
    try {
      var units = Math.max(1, Math.round(p / UNIT_NYANG));
      var via = null;
      try {
        if (global.KP && global.KP.nyang && typeof global.KP.nyang.add === 'function') {
          global.KP.nyang.add(units); via = 'KP.nyang';
        }
      } catch (e1) {}
      if (!via) {
        var b = directNyangAdd(units);
        if (b !== null) via = 'localStorage';
      }
      if (via) {
        setPendingNyang(0);   /* 단위 반올림 나머지(<1만 냥)는 함께 정리 */
        try { global.dispatchEvent(new CustomEvent('korenpet:adapter:flush', { detail: { nyang: p, units: units, via: via } })); } catch (e2) {}
        return p;
      }
      return 0;
    } finally { flushing = false; }
  }

  /* ---------------- pet-core 상태 ↔ 회원/구독 동기화 ---------------- */
  function syncPetState() {
    if (syncing) return;
    var core = global.korenPetCore;
    if (!core || typeof core.load !== 'function') return;
    var s = null;
    try { s = core.load(); } catch (e) { return; }
    if (!s || !s.kind) return;   /* 아직 입양 전 — 상태 없음 */
    syncing = true;
    try {
      var changed = false;
      var reg = isLoggedIn();
      var em = memberEmail();
      var sub = isVip();
      var fu = isFortuneUser();
      if (s.subscribed !== sub) { s.subscribed = sub; changed = true; }
      if (reg && !s.registered) { s.registered = true; changed = true; }
      if (em && s.email !== em) { s.email = em; changed = true; }
      if (s.fortuneUser !== fu) { s.fortuneUser = fu; changed = true; }
      if (changed && typeof core.save === 'function') core.save(s);
    } catch (e3) {} finally { syncing = false; }
  }

  /* ---------------- 브리지 객체 정의 (사이트에 없던 이름) ---------------- */
  if (!global.KorenartTickets) {
    global.KorenartTickets = {
      source: 'pet-live-adapter',
      add: function (n, tag) { return addTicket(n, tag); },
      total: function () { return ticketTotal(); },
      isVip: function () { return isVip(); }
    };
  }
  if (!global.KorenartGameWallet) {
    global.KorenartGameWallet = {
      source: 'pet-live-adapter',
      add: function (nyang) { return addGameMoney(nyang); },
      balUnits: function () { return nyangBalUnits(); },
      pendingNyang: function () { return pendingNyang(); },
      flush: function () { return flushPending(); }
    };
  }

  /* ---------------- 부팅/동기화 이벤트 ---------------- */
  function tick() { try { flushPending(); } catch (e) {} try { syncPetState(); } catch (e1) {} }
  try { tick(); } catch (e0) {}
  try { global.addEventListener('storage', function (ev) { if (ev && (ev.key === K_MEMBER || ev.key === K_TOKEN || ev.key === K_NYANG || ev.key === K_EMAIL || ev.key === K_GM_PENDING)) tick(); }); } catch (e1) {}
  try { global.addEventListener('korenpet:state', function () { try { flushPending(); } catch (e) {} }); } catch (e2) {}
  try { document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(); }); } catch (e3) {}
  try { global.addEventListener('pageshow', tick); } catch (e4) {}
  try { setTimeout(tick, 1200); setTimeout(tick, 4000); } catch (e5) {}

  global.KorenartPetAdapter = {
    version: VERSION,
    ready: true,
    addTicket: addTicket,
    addGameMoney: addGameMoney,
    flushPending: flushPending,
    pendingNyang: pendingNyang,
    ticketTotal: ticketTotal,
    nyangBalUnits: nyangBalUnits,
    isVip: isVip,
    isLoggedIn: isLoggedIn,
    memberEmail: memberEmail,
    isFortuneUser: isFortuneUser,
    syncPetState: syncPetState,
    keys: { nyang: K_NYANG, member: K_MEMBER, token: K_TOKEN, email: K_EMAIL, gmPending: K_GM_PENDING },
    unitNyang: UNIT_NYANG
  };
})(window);
