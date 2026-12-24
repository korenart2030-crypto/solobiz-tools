/* pet-host.js — Wave 10 호스트 페이지(store/play/fortune/consult/shop 35페이지) 통합 보조
 *   #71276 / #71291 / #71307 / #71335 / #71336 / #71446
 *
 *   ① .kpe-wrap (4탭 파란 바 바로 아래 전용 인플로우 행) 안에 인사 카드를 만든다.
 *        · 미입양/비로그인 : 아기 강아지 얼굴(실제 WebP) + 7개국 단일 현지어 인사 + [데려오기 →] + [무료 로그인] + ×
 *        · 로그인 상태    : 로그인 유도 문구·[무료 로그인] 링크 자동 숨김 (guestHiIn)
 *        · × 닫기         : 이 페이지를 보는 동안만 작은 '반려친구' 알약 칩으로 접힘(새로고침/복귀 시 다시 인사)
 *   ② 입양 후 : #korenPetWidget 을 .kpe-wrap 안으로 옮겨 인플로우(kpw-inflow, position:relative)로 고정한다.
 *        · position:fixed 도킹 폐지 — 스크롤/리사이즈로 위치를 다시 계산하지 않는다 (#71446) → 깜빡임 0
 *        · 비로그인일 때만 '무료 로그인으로 저장' 조용한 링크(위젯이 표시) — 로그인 회원에게는 절대 노출 0
 *   전부 try/catch — 실패해도 페이지 동작에 영향 0.
 */
(function (global) {
  'use strict';
  if (global.__kpPetHost) return;
  global.__kpPetHost = true;

  var FACE = '/pet/assets/pet/head_puppy_baby_happy.webp';
  var LANGS = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];
  var tmr = null;
  var built = false;
  var closedGuest = false;   /* 이 페이지를 보는 동안만 접힘 (저장하지 않음 → 새로고침·재방문 시 다시 인사) */
  var K = 'https://korenart.kr';

  function t(key, fb) {
    try { var p = global.KP_I18N || {}; if (typeof p[key] === 'string' && p[key]) return p[key]; } catch (e) {}
    return fb || '';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function onKorenart() {
    try { return !/gameok\.net$/i.test(global.location.hostname || ''); } catch (e) { return true; }
  }
  function absKorenart(path) { return onKorenart() ? path : (K + path); }
  function langOf(href) {
    var m = String(href || '').match(/\/pet\/(ko|en|ja|zh|de|fr|es)(?:\/|$)/);
    if (m) return m[1];
    try {
      var d = String(document.documentElement.getAttribute('data-lang') || document.documentElement.getAttribute('lang') || '').toLowerCase();
      if (LANGS.indexOf(d) >= 0) return d;
    } catch (e) {}
    return 'ko';
  }
  function memberUrl(lang) { return absKorenart('/store/member/' + (lang === 'ko' ? '' : lang + '/')); }
  function isLoggedIn() {
    try { if (global.KorenartPetAdapter && typeof global.KorenartPetAdapter.isLoggedIn === 'function') return !!global.KorenartPetAdapter.isLoggedIn(); } catch (e) {}
    try {
      var ls = global.localStorage;
      if (ls.getItem('korenart_member_token_v1') || ls.getItem('knplay_member_email_v1')) return true;
      var m = JSON.parse(ls.getItem('korenart_member_v1') || 'null');
      if (m && (m.email || m.member_id || m.id)) return true;
    } catch (e2) {}
    return false;
  }
  function petState() {
    try { return (global.korenPetCore && typeof global.korenPetCore.load === 'function') ? global.korenPetCore.load() : null; } catch (e) { return null; }
  }

  /* ---------------- ① 미입양 인사 카드 (1회 생성) ---------------- */
  function buildGuest(wrap) {
    if (built) return;
    var old = wrap.querySelector('#pet-entry') || wrap.querySelector('a');
    var href = (old && old.getAttribute('href')) || absKorenart('/pet/' + langOf() + '/');
    var lang = langOf(href);
    var loginHref = memberUrl(lang);
    wrap.innerHTML =
      '<div class="kpe-card" data-kpe-card="1">' +
        '<img class="kpe-face" src="' + FACE + '" alt="" width="46" height="46" loading="lazy" decoding="async">' +
        '<p class="kpe-hi" data-kpe-hi="1"></p>' +
        '<div class="kpe-acts">' +
          '<a id="pet-entry" class="kpe kpe-go" data-kpe-go="1" href="' + esc(href) + '"></a>' +
          '<a class="kpe-login" data-kpe-login="1" href="' + esc(loginHref) + '" rel="noopener"></a>' +
        '</div>' +
        '<button type="button" class="kpe-x" data-kpe-x="1" aria-label="' + esc(t('host.close', '닫기')) + '" title="' + esc(t('host.close', '닫기')) + '">×</button>' +
      '</div>' +
      '<a class="kpe kpe-pill" data-kpe-pill="1" href="' + esc(href) + '" hidden>' +
        '<img class="kpe-pill-face" src="' + FACE + '" alt="" width="22" height="22" loading="lazy" decoding="async">' +
        '<span data-kpe-pill-t="1"></span>' +
      '</a>';
    built = true;
    /* [무료 로그인] — #mpf 로그인 팝업을 제자리에서 연다(없으면 회원 페이지로 이동) */
    var lg = wrap.querySelector('[data-kpe-login]');
    if (lg) lg.addEventListener('click', function (ev) {
      var b = document.querySelector('#mpf [data-mpf="login"]');
      if (b) { try { ev.preventDefault(); b.click(); } catch (e) {} }
    });
    var x = wrap.querySelector('[data-kpe-x]');
    if (x) x.addEventListener('click', function (ev) {
      try { ev.preventDefault(); } catch (e) {}
      closedGuest = true;
      sync();
    });
  }

  /* ---------------- ② 입양 후 : 위젯을 .kpe-wrap 안 인플로우로 ---------------- */
  function placeWidget(wrap, hasPet) {
    var w = document.getElementById('korenPetWidget');
    if (!w) return;
    if (hasPet) {
      if (w.parentNode !== wrap) { try { wrap.appendChild(w); } catch (e) {} }
      if (!w.classList.contains('kpw-inflow')) w.classList.add('kpw-inflow');
      /* fixed 도킹 때 붙였을 수 있는 인라인 좌표 제거 (남아 있으면 !important 가 덮지만 상태를 깨끗하게) */
      if (w.style.top || w.style.right || w.style.bottom || w.style.left) {
        w.style.top = ''; w.style.right = ''; w.style.bottom = ''; w.style.left = '';
      }
      w.removeAttribute('data-pet-dock');
    } else if (w.parentNode === wrap) {
      w.classList.remove('kpw-inflow');
    }
  }

  function sync() {
    try {
      var wrap = document.querySelector('[data-kpet-wrap]');
      if (!wrap) return;
      if (!built) buildGuest(wrap);
      var s = petState();
      var hasPet = !!(s && s.kind);
      var logged = isLoggedIn();
      wrap.setAttribute('data-kpe-state', hasPet ? 'pet' : 'guest');

      var card = wrap.querySelector('[data-kpe-card]');
      var pill = wrap.querySelector('[data-kpe-pill]');
      var hi = wrap.querySelector('[data-kpe-hi]');
      var go = wrap.querySelector('[data-kpe-go]');
      var lg = wrap.querySelector('[data-kpe-login]');
      var pillT = wrap.querySelector('[data-kpe-pill-t]');
      var hiT = hasPet ? '' : t(logged ? 'host.guestHiIn' : 'host.guestHi');
      if (hi && hi.textContent !== hiT) hi.textContent = hiT;
      var goT = t('host.adoptGo', '→');
      if (go && go.textContent !== goT) go.textContent = goT;
      if (pillT && pillT.textContent !== t('host.pill', '')) pillT.textContent = t('host.pill', '');
      if (lg) {
        var lgT = t('host.freeLogin', '');
        if (lg.textContent !== lgT) lg.textContent = lgT;
        lg.hidden = logged;   /* 로그인 상태면 로그인 유도 자동 숨김 */
      }
      if (card) card.hidden = !!closedGuest;
      if (pill) pill.hidden = !closedGuest;
      if (wrap.classList) wrap.classList.toggle('kpe-closed', !!closedGuest);

      placeWidget(wrap, hasPet);
    } catch (e) {}
  }

  /* dock(): 인플로우 고정 — 위치(top/left) 재계산 0. 호환용으로 이름만 남긴다 (#71446). */
  function dock() { return null; }

  function refresh() { sync(); }

  function schedule() {
    if (tmr) clearTimeout(tmr);
    tmr = setTimeout(function () { tmr = null; refresh(); }, 120);
  }

  var booted = false;
  function boot() {
    if (booted) return; booted = true;
    refresh();
    var ts = [200, 600, 1200, 2000, 3200, 5000];
    for (var i = 0; i < ts.length; i++) { try { setTimeout(refresh, ts[i]); } catch (e) {} }
    /* #71446 — scroll 리스너 없음(위젯이 스크롤마다 움직이지 않는다). resize 도 위치 계산 없이 상태만 맞춘다. */
    try {
      if (global.MutationObserver && document.body) {
        var mo = new global.MutationObserver(function () { schedule(); });
        mo.observe(document.body, { childList: true, subtree: true });
      }
    } catch (eM) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  try { global.addEventListener('resize', schedule); } catch (e1) {}
  try { global.addEventListener('korenpet:state', schedule); } catch (e2) {}
  try { global.addEventListener('storage', schedule); } catch (e4) {}
  try { global.addEventListener('load', schedule); } catch (e5) {}
  try { document.addEventListener('km:member', schedule); } catch (e6) {}
  try { document.addEventListener('korenart:member', schedule); } catch (e7) {}

  global.korenPetHost = {
    version: 'wave10-1',
    dock: dock,
    syncEntry: sync,
    refresh: refresh,
    isClosed: function () { return !!closedGuest; },
    lastDock: function () { return 'inflow'; }
  };
})(window);
