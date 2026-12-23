/* KORENART PRESS · GAMEOK — 상단 3탭 네비게이션 (📚 책·웹툰 | 🎮 게임 | 🔮 사주·운세) 2026-12-22
   korenart.kr(.kptabs)과 완전히 같은 쌍둥이 디자인.
   · 게임 허브(/{lang}/) → 🎮 게임 탭 활성
   · /fortune/ · /tarot/ · /brain/ · /benefit/ → 🔮 사주·운세 탭 활성
   · 게임 허브 · 바이럴 도구 4종 · 타로 · 두뇌 나이 · 지원금 페이지 모두 최상단에 자동 삽입.
   · de/fr/es: korenart.kr/store/ 에 서유럽 스토어가 아직 없어 책·웹툰은 /store/en/ 로 연결(hreflang="en"),
     사주·운세(/fortune/)도 4개국만 있어 /fortune/en/ 로 연결. 게임 탭은 항상 해당 현지어 /{lang}/.
   · 앱 모드(GAMEOK_APP_MODE · Google Play TWA)에서는 삽입하지 않는다. */
(function () {
  'use strict';
  if (window.KP_TABS_MOUNTED) return;
  if (window.GAMEOK_APP_MODE === true) return;
  try { if (document.documentElement.getAttribute('data-app-mode') === 'store') return; } catch (e) {}

  var TABS = {
    ko: ['📚 책·웹툰', '🎮 게임', '🔮 사주·운세', '🛍 쇼핑'],
    en: ['📚 Books·Webtoons', '🎮 Games', '🔮 Astrology', '🛍 Shop'],
    ja: ['📚 本・ウェブトゥーン', '🎮 ゲーム', '🔮 占い・運勢', '🛍 ショッピング'],
    zh: ['📚 書籍・條漫', '🎮 遊戲', '🔮 命理・運勢', '🛍 購物'],
    de: ['📚 Bücher·Webtoons', '🎮 Spiele', '🔮 Astrologie', '🛍 Shopping'],
    fr: ['📚 Livres·Webtoons', '🎮 Jeux', '🔮 Thème astral', '🛍 Boutique'],
    es: ['📚 Libros·Webtoons', '🎮 Juegos', '🔮 Astrología', '🛍 Tienda']
  };
  var ARIA = {
    ko: ['책·웹툰 보기', '게임 놀이터', '사주·운세 보기', '🛍 쇼핑'],
    en: ['Books & webtoons', 'Games', 'Astrology & birth chart', '🛍 Shop'],
    ja: ['本・ウェブトゥーン', 'ゲーム', '占い・運勢', '🛍 ショッピング'],
    zh: ['書籍・條漫', '遊戲', '命理・運勢', '🛍 購物'],
    de: ['Bücher & Webtoons', 'Spiele', 'Astrologie', '🛍 Shopping'],
    fr: ['Livres & webtoons', 'Jeux', 'Thème astral', '🛍 Boutique'],
    es: ['Libros & webtoons', 'Juegos', 'Astrología', '🛍 Tienda']
  };
  var CSS = [
    /* 2026-12-22 (2차 지시): 뚜렷한 바깥 테두리 + 대비되는 트랙 배경 · 활성=코랄레드/흰 굵은 글씨 · 비활성=흰 바탕/진한 글씨+테두리 */
    '.kptabs{display:flex;justify-content:center;width:100%;box-sizing:border-box;padding:6px 8px 7px;background:#FFFDF7;border-bottom:1.5px solid #D9CFB6;font-family:inherit;position:relative;z-index:60}',
    '.kptabs__track{display:flex;align-items:stretch;justify-content:center;gap:5px;width:100%;max-width:720px;box-sizing:border-box;padding:4px;border:2px solid #0F3B35;border-radius:999px;background:#EFE7D2;box-shadow:inset 0 2px 4px rgba(15,59,53,.14), 0 2px 0 rgba(15,59,53,.12)}',
    '.kptabs *{box-sizing:border-box}',
    '.kptab{flex:0 1 auto;min-width:0;max-width:230px;display:inline-flex;align-items:center;justify-content:center;gap:4px;min-height:44px;padding:8px 9px;border-radius:999px;border:1.5px solid #B7AB8E;background:#FFFFFF;color:#14342B!important;font-size:clamp(13.2px,3.9vw,16.5px);font-weight:900;letter-spacing:-.02em;text-decoration:none!important;white-space:nowrap;width:auto;transition:background .15s,color .15s,border-color .15s,box-shadow .15s}',
    '.kptab:hover{background:#F7F2E4;border-color:#8E8366}',
    '.kptab--on,.kptab--on:hover{background:#e11d48;border-color:#B3123A;color:#FFFFFF!important;box-shadow:0 4px 12px -4px rgba(225,29,72,.8), inset 0 -2px 0 rgba(0,0,0,.18);font-weight:900}',
    '.kptab:focus-visible{outline:3px solid #FDA4AF;outline-offset:2px}',
    '@media (max-width:420px){.kptabs{padding:5px 6px 6px}.kptabs__track{gap:4px;padding:3px}.kptab{min-height:42px;padding:7px 6px}}'
  ].join('\n');

  function normLang(v) {
    v = String(v || '').toLowerCase().replace('_', '-');
    if (/^ko|^kr/.test(v)) return 'ko';
    if (/^ja|^jp/.test(v)) return 'ja';
    if (/^zh|^tw|^hk/.test(v)) return 'zh';
    if (/^en/.test(v)) return 'en';
    if (/^de/.test(v)) return 'de';
    if (/^fr/.test(v)) return 'fr';
    if (/^es/.test(v)) return 'es';
    return '';
  }
  function detectLang() {
    var d = document.documentElement || {};
    var l = normLang(d.getAttribute && (d.getAttribute('data-lang') || d.getAttribute('lang')));
    if (l) return l;
    var m = String(location.pathname || '').match(/\/(ko|en|ja|zh|de|fr|es)(?:\/|$)/);
    if (m) return m[1];
    return 'ko';
  }
  function isToolPath() {
    return /\/(fortune|tarot|brain|benefit)(\/|$)/.test(String(location.pathname || ''));
  }

  function mount() {
    try {
      if (document.querySelector('.kptabs')) { window.KP_TABS_MOUNTED = true; return; }
      var host = document.body;
      if (!host) return;
      var lg = detectLang();
      var lb = TABS[lg] || TABS.ko;
      var ar = ARIA[lg] || ARIA.ko;
      var s4 = (lg === 'ko' || lg === 'en' || lg === 'ja' || lg === 'zh') ? lg : 'en';
      /* 책·웹툰 스토어는 korenart.kr 전용(도메인 유지가 의도) — 게임·운세 탭은 현재 도메인 유지(gameok.net 이면 gameok.net 경로) */
      var isGk = /(^|\.)gameok\.net$/i.test(location.hostname || '');
      var booksHref = 'https://korenart.kr/store/' + s4 + '/';
      var gamesHref = location.origin + (isGk ? ('/' + lg + '/') : ('/play/' + lg + '/'));
      var fortuneHref = location.origin + (isGk ? ('/fortune/' + s4 + '/') : ('/play/fortune/' + s4 + '/'));
      var active = /^\/shop(\/|$)/.test(String(location.pathname || '')) ? 'shop' : (isToolPath() ? 'fortune' : 'games');

      if (!document.getElementById('kptabs-css')) {
        var st = document.createElement('style');
        st.id = 'kptabs-css';
        st.textContent = CSS;
        (document.head || document.documentElement).appendChild(st);
      }
      var nav = document.createElement('nav');
      nav.className = 'kptabs';
      nav.setAttribute('data-kp-tabs', '1');
      nav.setAttribute('aria-label', 'KORENART PRESS · GAMEOK');
      var track = document.createElement('div');
      track.className = 'kptabs__track';
      function add(key, href, label, aria, on, extra) {
        var a = document.createElement('a');
        a.className = 'kptab' + (on ? ' kptab--on' : '');
        a.setAttribute('data-kptab', key);
        a.href = href;
        a.textContent = label;
        a.setAttribute('aria-label', aria);
        if (on) a.setAttribute('aria-current', 'page');
        if (extra) for (var k in extra) a.setAttribute(k, extra[k]);
        track.appendChild(a);
      }
      add('books', booksHref, lb[0], ar[0], active === 'books', s4 !== lg ? { hreflang: 'en', title: 'English' } : null);
      add('games', gamesHref, lb[1], ar[1], active === 'games', null);
      add('fortune', fortuneHref, lb[2], ar[2], active === 'fortune', s4 !== lg ? { hreflang: 'en', title: 'English' } : null);
      var shopHref = 'https://korenart.kr/shop/' + lg + '/';
      add('shop', shopHref, lb[3], ar[3], active === 'shop', null);
      nav.appendChild(track);

      host.insertBefore(nav, host.firstChild);
      window.KP_TABS_MOUNTED = true;
    } catch (e) {}
  }

  /* sub-modal.js 가 DOMContentLoaded 에서 .ksm-bar 를 body 첫 자식으로 넣으므로, 그 뒤에 실행되게 DOMContentLoaded 에서 삽입 */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
  try { window.addEventListener('load', function () { if (!document.querySelector('.kptabs')) mount(); }); } catch (e2) {}
})();
