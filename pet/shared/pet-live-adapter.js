/* pet-live-adapter.js — Wave 9 내 반려친구 ↔ korenart.kr 실서비스 어댑터 (2026-12-24)
 * ---------------------------------------------------------------------------
 * pet-core.js 의 stub 두 곳을 실제 사이트 전역 객체·localStorage 에 연결한다.
 *   · window.KorenartTickets.add(n)          ← 5회 완충 무료 열람권 1장 (pet-core grantTicketToState)
 *   · window.KorenartGameWallet.add(nyang)   ← 밥 +50만 냥 / 완충 +200만 냥 (pet-core awardGameMoneyToState)
 * 사이트에는 같은 이름의 전역 객체가 없다(실측: grep KorenartTickets/KorenartGameWallet = 0건) →
 * 이 파일이 브리지 객체를 '정의'하고, 아래의 실제 저장소에 반영한다.
 *
 * 실측한 실제 구조 (sites/store-repo, 2026-12-24):
 *   [열람권]
 *     · play/shared/core.js  KP.tickets : KEY 'knplay_tickets_v1' {count, granted, cleared, daily{d,n}}
 *                                          + 공용함 'korenart_pickle_bonus_v1' {remaining, at} (30일 만료)
 *                                          KP.tickets.add(n, tag)
 *     · store/play ticket-loop.js  KTlLoop.add(n, source) — 같은 두 키에 기록(total/badge/parade)
 *     · VIP(무광고 구독)는 적립하지 않는다 (isVip() → true).
 *   [게임머니(냥)]
 *     · play/shared/nyang.js  KP.nyang.add(units) — KEY 'knplay_nyang_v2' {bal, init, at, v:2, ...}
 *     · 내부 단위 1 = 1만 냥(10,000).  밥 50만 냥 = 50 units, 완충 200만 냥 = 200 units.
 *   [회원 / 구독]
 *     · 'korenart_member_v1' (JSON: email, free_credits, ad_free, ad_free_until, interests …)
 *     · 'korenart_member_token_v1' · 'knplay_member_email_v1'
 *     · VIP 판정식은 ticket-loop.js isVip() 와 동일하게 맞춘다.
 *
 * 안전 원칙:
 *   · 기존 지갑/열람권을 절대 깨뜨리지 않는다 — 실제 API가 있으면 그 API로만 쓴다.
 *   · 게임머니 지갑 키가 아직 없는 첫 방문자는 pending 키('korenart_pet_gm_pending_v1', 냥 단위)에
 *     모아 두었다가, 지갑(KP.nyang 또는 knplay_nyang_v2)이 생기는 순간 자동 합산(flush)한다.
 *   · 모든 동작은 try/catch. 로드 실패해도 페이지 동작에 영향 0.
 *   · 중복 로드 시 1회만 초기화(window.KorenartPetAdapter.version 확인).
 */
(function (global) {
  'use strict';
  if (global.KorenartPetAdapter && global.KorenartPetAdapter.version) return;

  var VERSION = 'wave9-1';
  var K_TK = 'knplay_tickets_v1';
  var K_SHARED = 'korenart_pickle_bonus_v1';
  var K_NYANG = 'knplay_nyang_v2';
  var K_MEMBER = 'korenart_member_v1';
  var K_TOKEN = 'korenart_member_token_v1';
  var K_EMAIL = 'knplay_member_email_v1';
  var K_GM_PENDING = 'korenart_pet_gm_pending_v1';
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
      if (jget('korenart_consult_session_v1')) return true;   /* AI 정밀 인생 상담 세션 보유 */
      var m = member();
      if (m && Object.prototype.toString.call(m.interests) === '[object Array]' && m.interests.indexOf('fortune') >= 0) return true;
      if (ls('fortune_spider_rot_v1')) return true;           /* 사주 리포트를 한 번이라도 본 기기 */
    } catch (e) {}
    return false;
  }

  /* ---------------- 열람권 ---------------- */
  function sharedInfo() {
    var o = jget(K_SHARED);
    if (o === null) return { remaining: 0, raw: null, valid: false };
    if (typeof o === 'number') return { remaining: Math.max(0, o), raw: o, valid: true };
    var cur = num(o && o.remaining);
    var valid = !(o && o.at && (Date.now() - num(o.at)) > 30 * 24 * 60 * 60 * 1000);
    if (!valid) cur = 0;
    return { remaining: Math.max(0, cur), raw: o, valid: valid };
  }
  function tkLoad() {
    var o = jget(K_TK);
    if (!o || typeof o !== 'object') o = { count: 0, granted: {}, cleared: {} };
    if (!o.granted) o.granted = {};
    if (!o.cleared) o.cleared = {};
    if (typeof o.count !== 'number' || !isFinite(o.count) || o.count < 0) o.count = 0;
    if (!o.daily || typeof o.daily !== 'object') o.daily = { d: todayKey(), n: 0 };
    if (o.daily.d !== todayKey()) o.daily = { d: todayKey(), n: 0 };
    return o;
  }
  function ticketTotal() {
    try { if (global.KTlLoop && typeof global.KTlLoop.total === 'function') return Math.max(0, Math.round(num(global.KTlLoop.total()))); } catch (e) {}
    try { if (global.KP && global.KP.tickets && typeof global.KP.tickets.total === 'function') return Math.max(0, Math.round(num(global.KP.tickets.total()))); } catch (e1) {}
    var tk = tkLoad();
    return Math.max(0, Math.round(Math.max(num(tk.count), sharedInfo().remaining)));
  }
  /* 실제 API 가 없을 때(pet 방 페이지 등)만: KP.tickets.add 와 같은 두 키에 직접 반영 */
  function directTicketAdd(n, tag) {
    try { if (global.KPTicketLedger && global.KPTicketLedger.add) { var rL = global.KPTicketLedger.add(n, { kind: 'gain', source: tag || TAG_TICKET }); if (rL && rL.ok) return ticketTotal(); } } catch (eL) {}
    var tk = tkLoad();
    var si = sharedInfo();
    /* 단일 원장과 같은 규칙: 두 미러가 다르면 remaining 이 진실(구버그로 count 가 크면 count 를 낮춘다) */
    var base = (si.raw !== null && si.valid) ? si.remaining : (jget(K_TK) ? num(tk.count) : 0);
    var next = base + n;
    tk.count = next;
    jset(K_TK, tk);
    if ((si.raw !== null && si.valid) || next > 0) {
      var o = (si.raw && typeof si.raw === 'object') ? si.raw : {};
      o.remaining = next; o.at = Date.now(); if (!o.granted) o.granted = true;
      jset(K_SHARED, o);
    }
    return ticketTotal();
  }
  function addTicket(n, tag) {
    n = Math.round(num(n) || 0);
    if (n <= 0) return ticketTotal();
    try { if (isVip()) return ticketTotal(); } catch (e0) {}   /* VIP = 무제한(적립 없음) — 실 API 와 동일 */
    try {
      if (global.KTlLoop && typeof global.KTlLoop.add === 'function') {
        global.KTlLoop.add(n, tag || TAG_TICKET);
        return ticketTotal();
      }
    } catch (e1) {}
    try {
      if (global.KP && global.KP.tickets && typeof global.KP.tickets.add === 'function') {
        global.KP.tickets.add(n, tag || TAG_TICKET);
        return ticketTotal();
      }
    } catch (e2) {}
    return directTicketAdd(n, tag);
  }

  /* ---------------- 게임머니(냥) ---------------- */
  function pendingNyang() { return Math.max(0, Math.round(num(ls(K_GM_PENDING)))); }
  function setPendingNyang(v) { if (v > 0) lset(K_GM_PENDING, String(Math.round(v))); else { try { global.localStorage.removeItem(K_GM_PENDING); } catch (e) {} } }
  function nyangBalUnits() {
    var o = jget(K_NYANG);
    if (o && typeof o === 'object' && typeof o.bal === 'number' && isFinite(o.bal)) return Math.max(0, Math.round(o.bal));
    return null;
  }
  /* 실제 API 가 없을 때만: KP.nyang.add 와 같은 키('knplay_nyang_v2')를 직접 갱신. 키가 없으면 null(→ pending). */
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
  try { global.addEventListener('storage', function (ev) { if (ev && (ev.key === K_MEMBER || ev.key === K_TOKEN || ev.key === K_NYANG || ev.key === K_TK || ev.key === K_SHARED || ev.key === K_EMAIL || ev.key === K_GM_PENDING)) tick(); }); } catch (e1) {}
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
    keys: { tickets: K_TK, shared: K_SHARED, nyang: K_NYANG, member: K_MEMBER, token: K_TOKEN, email: K_EMAIL, gmPending: K_GM_PENDING },
    unitNyang: UNIT_NYANG
  };
})(window);
