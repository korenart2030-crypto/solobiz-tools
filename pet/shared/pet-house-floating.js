/* pet-house-floating.js — Wave 13 (#72242 · #72257 · #72265 · #72273 · #72281)
 *  우상단 스크롤 고정 쌍둥이 캡슐 [동그라미 개집 + 원형 링 게이지(건강=초록·행복=오렌지)] [0장]
 *  · 본문 가로 인플로우 바(.kpe-wrap / .kpw-inflow)는 CSS로 0px 폐기 (pet-house-floating.css)
 *  · 페이지 맨 위(헤더 보임): 헤더의 0장과 중복 0 → 개집 원형만, 헤더 바로 아래(top = 헤더 bottom + 6px)에 고정
 *  · 스크롤로 헤더가 올라가면: top: 8px; right: 10px 로 붙고 [개집][0장] 쌍둥이 노출
 *  · 개집 톡 → 왼쪽으로 펼쳐지는 플로팅 패널(이름/단계 · 건강% · 행복% · 0/5 스탬프 · 7일 SVG 그래프 · [밥 주기] · [반려친구 방] · ×)
 *  · window.korenPet.getHouseAnchorRect() — 스크롤 위치 무관, 지금 화면의 개집 원형 좌표(viewport)
 *  · 7개국 단일 현지어: KP_I18N(pet/shared/i18n/{lang}.js) 우선 + 자체 폴백 표
 *  · 전부 try/catch — 실패해도 페이지 동작 영향 0.
 */
(function (global) {
  'use strict';
  if (global.__kphFloatLoaded) return;
  global.__kphFloatLoaded = true;

  var core = global.korenPetCore || null;
  var scriptEl = document.currentScript || (function () {
    var ss = document.getElementsByTagName('script');
    for (var i = ss.length - 1; i >= 0; i--) if (/pet-house-floating\.js(\?|$)/.test(ss[i].src || '')) return ss[i];
    return null;
  })();
  function attr(n, d) { var v = scriptEl && scriptEl.getAttribute(n); return v || d; }
  var LANGS = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];
  function detectLang() {
    try {
      var m = String(location.pathname || '').match(/\/(ko|en|ja|zh|de|fr|es)(?:\/|\.|$)/i);
      if (m) return m[1].toLowerCase();
      var h = String(document.documentElement.getAttribute('lang') || document.documentElement.getAttribute('data-lang') || '').toLowerCase();
      if (LANGS.indexOf(h) >= 0) return h;
    } catch (e) {}
    return attr('data-lang', 'ko');
  }
  var LANG = detectLang();

  // Tapping the greeting must never activate a link or button behind it.
  document.addEventListener('click', function (event) {
    var intro = document.getElementById('kpb-intro');
    if (!intro || !intro.contains(event.target) || !event.target.closest ||
        !event.target.closest('.kpb-intro__petwrap,.kpb-intro__bubble')) return;
    var close = intro.querySelector('.kpb-intro__x');
    if (!close) return;
    event.preventDefault();
    event.stopPropagation();
    close.click();
  }, true);

  // Community pages do not load the store or game header.
  if (/^\/community\/(ko|en|zh|ja|de|es|fr)\/(?:index\.html)?$/.test(location.pathname)) {
    function loadGreeting() {
      if (global.korenPetBubble || document.querySelector('#kpb-js,script[src*="/pet-event-bubble.js"]')) return;
      var sheet = document.createElement('link');
      sheet.rel = 'stylesheet'; sheet.id = 'kpb-css';
      sheet.href = '/pet/shared/pet-event-bubble.css?v=20261225p1';
      sheet.onload = function () {
        if (global.korenPetBubble || document.getElementById('kpb-js')) return;
        var intro = document.createElement('script');
        intro.id = 'kpb-js';
        intro.src = '/pet/shared/pet-event-bubble.js?v=20261225w6';
        document.head.appendChild(intro);
      };
      document.head.appendChild(sheet);
    }
    if (document.readyState === 'complete') loadGreeting();
    else global.addEventListener('load', loadGreeting, {once:true});
  }


  /* 폴백 문구(7개국). 가능한 한 KP_I18N 의 기존 키(stage.*, wd.gauge.*, pet.feedBtn, host.adoptGo, host.close…)를 먼저 쓴다. */
  var FB = {
    ko: { health: '건강', happy: '행복', stamp: '스탬프', room: '반려친구 방', feed: '밥 주기', fed: '오늘 밥 주기 완료', week: '최근 7일', guestTitle: '아직 반려친구가 없어요', guestMsg: '데려가서 함께 키워 주세요!', visit: '데려오기 →', open: '반려친구 상태 보기', close: '닫기', noPet: '반려친구', cal: '칼로리' },
    en: { health: 'Health', happy: 'Happiness', stamp: 'Stamps', room: 'My companion’s room', feed: 'Feed', fed: 'Already fed today', week: 'Last 7 days', guestTitle: 'No companion yet', guestMsg: 'Take one home and grow together!', visit: 'Bring one home →', open: 'See companion status', close: 'Close', noPet: 'Companion' },
    ja: { health: '健康', happy: '幸福', stamp: 'スタンプ', room: '相棒の部屋', feed: 'ごはんをあげる', fed: '今日のごはんは済み', week: '直近7日', guestTitle: 'まだ相棒がいません', guestMsg: 'おうちに連れて帰って育ててくださいね！', visit: '連れて帰る →', open: '相棒の状態を見る', close: '閉じる', noPet: '相棒' },
    zh: { health: '健康', happy: '幸福', stamp: '印章', room: '毛小孩的房間', feed: '餵飯', fed: '今天已餵過', week: '最近7天', guestTitle: '還沒有毛小孩', guestMsg: '帶我回家一起養我吧！', visit: '帶我回家 →', open: '查看毛小孩狀態', close: '關閉', noPet: '毛小孩' },
    de: { health: 'Gesundheit', happy: 'Glück', stamp: 'Stempel', room: 'Zimmer des Freundes', feed: 'Füttern', fed: 'Heute schon gefüttert', week: 'Letzte 7 Tage', guestTitle: 'Noch kein Begleiter', guestMsg: 'Nimm eins mit und zieh es groß!', visit: 'Mitnehmen →', open: 'Status des Begleiters', close: 'Schließen', noPet: 'Begleiter' },
    fr: { health: 'Santé', happy: 'Bonheur', stamp: 'Tampons', room: 'Chambre du compagnon', feed: 'Nourrir', fed: 'Déjà nourri aujourd’hui', week: '7 derniers jours', guestTitle: 'Pas encore de compagnon', guestMsg: 'Adopte-moi et prends soin de moi !', visit: 'Adopter →', open: 'Voir l’état du compagnon', close: 'Fermer', noPet: 'Compagnon' },
    es: { health: 'Salud', happy: 'Felicidad', stamp: 'Sellos', room: 'Sala del compañero', feed: 'Dar de comer', fed: 'Ya comió hoy', week: 'Últimos 7 días', guestTitle: 'Aún no tienes compañero', guestMsg: '¡Llévalo a casa y cuídalo!', visit: 'Llevar a casa →', open: 'Ver estado del compañero', close: 'Cerrar', noPet: 'Compañero' }
  };
  function fb(k) { return (FB[LANG] || FB.ko)[k] || FB.ko[k] || k; }
  function t(key, fallback) {
    try { var p = global.KP_I18N || {}; if (typeof p[key] === 'string' && p[key]) return p[key]; } catch (e) {}
    return fallback || '';
  }
  function T(key, fbKey) { return t(key, fb(fbKey || key)); }

  function petAssetsBase() {
    var a = attr('data-assets', '/pet/assets/pet/');
    if (a.charAt(a.length - 1) !== '/') a += '/';
    return a;
  }
  var ASSETS = petAssetsBase();
  var ROOM = attr('data-room', '/pet/' + LANG + '/');

  var root, elHouse, elImg, elTicket, elPanel, elX, elPImg, elName, elStage, elBodyBar, elBodyVal, elMindBar, elMindVal,
      elDots, elCount, elChart, elFeed, elRoom, elGuest, elGuestT, elGuestM, elVisit, elHead;
  var open = false;
  var built = false;
  var stateCache = null;
  var rafPending = false;
  var lastTop = -1;
  var lastMode = '';

  var SVG_NS = 'http://www.w3.org/2000/svg';

/* companion-motion-v2 */

  // Keep the original portraits when present. Missing portraits get a local fallback.
  function substitutePortrait(img) {
    if (!img || !img.matches || !img.matches('.kphf-img,.kphf-pimg,.kpb-avatar__img,.kpb-intro__pet')) return;
    var box = img.parentElement;
    if (!box) return;
    var api = global.korenPetBubble;
    if (img.hasAttribute('data-kpb-anim') && api && api.avatar) {
      img.removeAttribute('data-kpb-anim');
      box.classList.remove('is-anim');
      img.classList.remove('kpb-intro__pet--anim');
      img.src = api.avatar('happy').url;
      return;
    }
    var cat = /kitten|calico|russianblue|ragdoll/.test(img.src);
    var old = box.querySelector('.kp-companion');
    if (old) old.remove();
    var fallback=document.createElement('span');
    fallback.className='kp-companion';
    fallback.textContent=cat?'🐱':'🐶';
    fallback.setAttribute('aria-hidden','true');
    img.style.display='none';
    box.appendChild(fallback);
  }
  function wagWhenAwake(face) {
    var hour=new Date().getHours();
    var holder=elImg.parentElement;
    var photo=holder.querySelector('.kp-wag');
    var media=face.match(/(?:head_)?([a-z]+_(?:kid|baby|young|adult))_happy[.]webp$/);
    if(!media || hour<8 || hour>=22 || document.hidden ||
       document.body.matches('.playing,.detail-open') ||
       global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if(photo) photo.remove();
      return;
    }
    var src=ASSETS.replace(/pet\/$/,'anim/')+media[1]+'_wag.webp';
    if(photo && photo.getAttribute('src')===src) return;
    if(photo) photo.remove();
    photo=document.createElement('img');
    photo.className='kp-wag'; photo.alt=''; photo.setAttribute('aria-hidden','true');
    photo.onload=function(){photo.classList.add('is-ready');};
    photo.src=src;
    holder.appendChild(photo);
  }
  function portraitLoaded(ev) {
    var img=ev.target;
    if (!img || !img.matches || !img.matches('.kphf-img,.kphf-pimg,.kpb-avatar__img,.kpb-intro__pet')) return;
    img.style.removeProperty('display');
    var fallback=img.parentElement && img.parentElement.querySelector('.kp-companion');
    if (fallback) fallback.remove();
  }
  document.addEventListener('error',function(ev){substitutePortrait(ev.target);},true);
  document.addEventListener('load',portraitLoaded,true);
  document.querySelectorAll('.kpb-avatar__img,.kpb-intro__pet').forEach(function(img){
    if (img.complete && img.src && !img.naturalWidth) substitutePortrait(img);
  });
  // A silent nod stays inside the corner capsule. No new reader overlays or reward requests.
  var lastGreeting=0;
  function greet(kind) {
    if (!elHouse || document.hidden || Date.now()-lastGreeting<4500 ||
        document.body.matches('.playing,.detail-open') || !elHouse.getClientRects().length) return;
    if (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    lastGreeting=Date.now();
    elHouse.setAttribute('data-greet',kind);
    setTimeout(function(){elHouse.removeAttribute('data-greet');},1250);
  }
  document.addEventListener('click',function(ev) {
    if (!ev.target.closest) return;
    var path=location.pathname;
    if (ev.target.closest('.kphf-house,.kphf-feed')) greet('touch');
    else if (/^\/read\//.test(path) && ev.target.closest('button,a[href^="#p"],[data-page]')) greet('read');
    else if (/^\/shop\//.test(path) && ev.target.closest('button,summary,a[href^="#"]')) greet('shop');
    else if (/^\/play\/(fortune|tarot)\//.test(path) && ev.target.closest('button,[role="tab"],select,input[type=radio]')) greet('fortune');
    else if (/^\/store\//.test(path) && ev.target.closest('[data-cat],button[aria-pressed]')) greet('shelf');
  },true);
  document.addEventListener('change',function(ev){
    if (location.pathname.indexOf('/play/fortune/')===0 && ev.target.matches('select,input[type=radio]')) greet('fortune');
  });
  if (/^\/read\//.test(location.pathname)) {
    global.addEventListener('hashchange',function(){greet('read');});
    global.addEventListener('scroll',function(){
      if (global.scrollY > 80 && !lastGreeting) greet('read');
    },{passive:true,once:false});
  }

  function build() {
    if (built || !document.body) return;
    built = true;
    root = document.createElement('div');
    root.id = 'kphFloat';
    root.className = 'kphf';
    root.setAttribute('data-kphf', '1');
    root.setAttribute('data-open', '0');
    root.setAttribute('data-kphf-mode', 'top');
    root.innerHTML =
      '<div class="kphf-cap">' +
        '<button type="button" class="kphf-house" aria-haspopup="dialog" aria-expanded="false">' +
          '<svg class="kphf-ring" viewBox="0 0 36 36" aria-hidden="true">' +
            '<circle class="kphf-ring__bg" cx="18" cy="18" r="16.2"></circle>' +
            '<circle class="kphf-ring__body" cx="18" cy="18" r="16.2" pathLength="100"></circle>' +
            '<circle class="kphf-ring__bg2" cx="18" cy="18" r="13.1"></circle>' +
            '<circle class="kphf-ring__mind" cx="18" cy="18" r="13.1" pathLength="100"></circle>' +
          '</svg>' +
          '<span class="kphf-face"><img class="kphf-img" alt="" decoding="async"></span>' +
        '</button>' +
        '<button type="button" class="kphf-ticket" data-mpf="tickets" data-ticket-count="1" aria-label="0">0</button>' +
      '</div>' +
      '<div class="kphf-panel" role="dialog" aria-modal="false" hidden>' +
        '<button type="button" class="kphf-x" aria-label="Close">×</button>' +
        '<div class="kphf-head">' +
          '<span class="kphf-pface"><img class="kphf-pimg" alt="" decoding="async"></span>' +
          '<span class="kphf-who"><b class="kphf-name"></b><small class="kphf-stage"></small></span>' +
        '</div>' +
        '<div class="kphf-g kphf-g--body"><span class="kphf-gl"></span><span class="kphf-track"><i class="kphf-bar"></i></span><b class="kphf-gv">0%</b></div>' +
        '<div class="kphf-g kphf-g--mind"><span class="kphf-gl"></span><span class="kphf-track"><i class="kphf-bar"></i></span><b class="kphf-gv">0%</b></div>' +
        '<div class="kphf-stamps"><span class="kphf-sl"></span><span class="kphf-dots"><i></i><i></i><i></i><i></i><i></i></span><b class="kphf-count">0/5</b></div>' +
        '<div class="kphf-chartbox"><span class="kphf-chartt"></span><svg class="kphf-chart" viewBox="0 0 268 64" preserveAspectRatio="none" aria-hidden="true"></svg></div>' +
        '<div class="kphf-acts">' +
          '<button type="button" class="kphf-feed"></button>' +
          '<a class="kphf-room" href="' + ROOM + '"></a>' +
        '</div>' +
        '<div class="kphf-guest" hidden>' +
          '<b class="kphf-guestt"></b><p class="kphf-guestm"></p>' +
          '<a class="kphf-visit" href="' + ROOM + '"></a>' +
        '</div>' +
      '</div>';
    document.body.appendChild(root);

    elHouse = root.querySelector('.kphf-house');
    elImg = root.querySelector('.kphf-img');
    elTicket = root.querySelector('.kphf-ticket');
    elPanel = root.querySelector('.kphf-panel');
    elX = root.querySelector('.kphf-x');
    elPImg = root.querySelector('.kphf-pimg');
    elHead = root.querySelector('.kphf-head');
    elName = root.querySelector('.kphf-name');
    elStage = root.querySelector('.kphf-stage');
    elBodyBar = root.querySelector('.kphf-g--body .kphf-bar');
    elBodyVal = root.querySelector('.kphf-g--body .kphf-gv');
    elMindBar = root.querySelector('.kphf-g--mind .kphf-bar');
    elMindVal = root.querySelector('.kphf-g--mind .kphf-gv');
    elDots = root.querySelectorAll('.kphf-dots i');
    elCount = root.querySelector('.kphf-count');
    elChart = root.querySelector('.kphf-chart');
    elFeed = root.querySelector('.kphf-feed');
    elRoom = root.querySelector('.kphf-room');
    elGuest = root.querySelector('.kphf-guest');
    elGuestT = root.querySelector('.kphf-guestt');
    elGuestM = root.querySelector('.kphf-guestm');
    elVisit = root.querySelector('.kphf-visit');

    root.querySelector('.kphf-g--body .kphf-gl').textContent = T('wd.gauge.health', 'health');
    root.querySelector('.kphf-g--mind .kphf-gl').textContent = T('wd.gauge.happiness', 'happy');
    root.querySelector('.kphf-sl').textContent = fb('stamp');
    root.querySelector('.kphf-chartt').textContent = fb('week');
    elFeed.textContent = T('pet.feedBtn', 'feed');
    elRoom.textContent = fb('room');
    elX.setAttribute('aria-label', fb('close'));
    elX.title = fb('close');
    elHouse.setAttribute('aria-label', fb('open'));
    elHouse.title = fb('open');

    elHouse.addEventListener('click', function (ev) {
      ev.preventDefault(); ev.stopPropagation();
      setOpen(!open);
    });
    elX.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); setOpen(false); });
    elFeed.addEventListener('click', function (ev) { ev.preventDefault(); doFeed(); });
    elTicket.addEventListener('click', function (ev) {
      /* data-mpf="tickets" + data-ktl-badge 없음 → ticket-loop 이 캡처 리스너로 KTL 모달을 연다.
         확인용 폴백: KTL 이 없으면 헤더 원본 N장 버튼을 누르고, #mpf 도 없으면 회원(내 정보) 페이지로 이동. */
      try {
        if (global.KTlLoop && typeof global.KTlLoop.openModal === 'function') { ev.preventDefault(); ev.stopPropagation(); global.KTlLoop.openModal(); return; }
        var hb = document.querySelector('#mpf .mpf-ubtn--ticket');
        if (hb) { ev.preventDefault(); ev.stopPropagation(); hb.click(); return; }
        ev.preventDefault(); ev.stopPropagation();
        location.href = '/store/member/' + (LANG === 'ko' ? '' : LANG + '/');
      } catch (e) {}
    });
    document.addEventListener('click', function (ev) {
      if (!open) return;
      try { if (root && ev.target && !root.contains(ev.target)) setOpen(false); } catch (e) {}
    }, true);
    document.addEventListener('keydown', function (ev) { if (open && (ev.key === 'Escape' || ev.key === 'Esc')) setOpen(false); });

    layout();
    render();
    try { global.addEventListener('scroll', onScroll, { passive: true }); global.addEventListener('resize', onScroll); } catch (e1) {}
    try { global.addEventListener('korenpet:state', render); global.addEventListener('storage', render); document.addEventListener('km:member', render); } catch (e2) {}
    try { global.addEventListener('load', layout); } catch (e3) {}
    setInterval(function () { if (document.visibilityState !== 'hidden') { render(); syncTicket(); layout(); } }, 1200);
    /* #73300 — 메뉴·드롭다운 토글(클릭) 직후 재배치: 열린 메뉴 아래로 캡슐이 내려간다 */
    try {
      document.addEventListener('click', function () { setTimeout(layout, 60); setTimeout(layout, 320); }, true);
    } catch (e4) {}
  }

  function onScroll() {
    if (rafPending) return;
    rafPending = true;
    var go = function () { rafPending = false; layout(); };
    if (global.requestAnimationFrame) global.requestAnimationFrame(go); else setTimeout(go, 60);
  }

  /* #73300 — 상단 헤더·우상단 메뉴 버튼 실측 bottom + 8px 아래에 캡슐 배치.
     세로 순서: 상단 메뉴 → 8px → [개집+원형게이지] → 6px → [0장].
     페이지의 실제 헤더(#mpf·.topbar·.mz-progress·.pagetop·.kpa-header·header 등)와
     캡슐 열 안에 들어오는 우측 버튼·열린 드롭다운(언어 메뉴·목차 등)의 bottom 을 모두 훑어
     가장 아래 경계 + 8px 를 쓴다. 모두 화면 밖으로 스크롤되면 top:8px (scroll 모드). */
  function layout() {
    try {
      if (!root) return;
      var vw = global.innerWidth || document.documentElement.clientWidth || 390;
      var vh = global.innerHeight || document.documentElement.clientHeight || 844;
      var colL = vw - 10 - 54;      /* 캡슐 열: right:10 · 폭 40(개집)~42(0장) */
      var colR = vw - 10;
      var best = 0;
      function isStickyOrFixed(el) {
        var n = el;
        for (var t = 0; t < 5 && n && n !== document.body && n !== document.documentElement; t++) {
          try { var pp = global.getComputedStyle(n).position; if (pp === 'sticky' || pp === 'fixed' || pp === '-webkit-sticky') return true; } catch (e3) {}
          n = n.parentElement;
        }
        return false;
      }
      function consider(el) {
        if (!el || el === root || (root.contains && root.contains(el))) return;
        var r = el.getBoundingClientRect();
        if (!r || r.width < 1 || r.height < 1) return;
        if (r.bottom <= 0 || r.top > vh * 0.6) return;
        if (r.height > 220 || r.height > vh * 0.6) return;   /* 큰 히어로 배너는 헤더가 아니다 */
        if (r.right < colL + 2 || r.left > colR - 2) return;   /* 캡슐 열과 가로로 겹치지 않으면 무관 */
        try { if (typeof el.checkVisibility === 'function' && !el.checkVisibility()) return; } catch (e0v) {}   /* 닫힌 <details> 내부 등 비가시 요소 제외 */
        var cs; try { cs = global.getComputedStyle(el); } catch (e1) { return; }
        if (cs.visibility === 'hidden' || cs.display === 'none' || cs.pointerEvents === 'none' || parseFloat(cs.opacity || '1') === 0) return;
        if (r.bottom > best) best = r.bottom;
      }
      /* ① 상단 헤더·고정 바 */
      var HSEL = ['#mpf', '.topbar', '.reader-hd', '.reader-hd__bar', '.kpa-header', '.kpa-hdr', '.km-nav', '.km-banner',
                  '.mz-progress', '.pagetop', '.cm-top', '.sh-top', '.sh-hd', '.sitehead', '.site-header', '.top-nav', '.topnav', '.crumbs', '.breadcrumb', '.pd-crumbs', '.pd__crumbs',
                  'header:not(.hero)'];
      for (var i = 0; i < HSEL.length; i++) {
        var ns = document.querySelectorAll(HSEL[i]);
        for (var j = 0; j < ns.length; j++) consider(ns[j]);
      }
      /* ② 상단 200px 안에서 캡슐 열에 걸리는 우측 메뉴·버튼 */
      var bs = document.querySelectorAll('#mpf button, #mpf a, .topbar button, .topbar a, .reader-hd button, .reader-hd a, .kpa-header button, .kpa-header a, .mz-progress button, .mz-progress a, .pagetop button, .pagetop a, .cm-top button, .cm-top a, .sh-top button, .sh-top a, #menu, .tbtn, [data-mpf="lang-more"], [data-mpf="langm-btn"], #maintabs .mtabs__toggle, .hubcats__toggle, .cm-lang summary');
      for (var k = 0; k < bs.length; k++) {
        var rr = bs[k].getBoundingClientRect();
        if (rr && rr.bottom > 0 && rr.top < 200) consider(bs[k]);
      }
      /* ②-b 우상단 고정·스티키 메뉴 버튼 — 캡슐 열 상단 0~200px 지점에 실제로 걸리는 클릭 요소
             (예: store/ko 분류 토글 .mtabs__toggle · 독자 상단 버튼 등) */
      try {
        if (document.elementsFromPoint) {
          for (var yy = 2; yy <= 200; yy += 12) {
            var stack = document.elementsFromPoint(colR - 16, yy) || [];
            for (var q = 0; q < stack.length; q++) {
              var se = stack[q];
              if (!se || se === root || (root.contains && root.contains(se))) continue;
              if (se.matches && se.matches('button, a, [role="button"], summary, select, details, label')) {
                if (isStickyOrFixed(se)) consider(se);
              } else if (se.matches && se.matches('header, .topbar, .mz-progress, .pagetop, .kpa-header, #mpf, .cm-top, .reader-hd, .km-nav, .sitehead, .topnav, #maintabs')) {
                consider(se);
              }
            }
          }
        }
      } catch (e2) {}
      /* ③ 열려 있는 드롭다운·메뉴 패널 (언어 메뉴·목차 등) — 열리면 그 아래로 내려간다 */
      var ms = document.querySelectorAll('.mpf-lang__menu:not([hidden]), #mpf-lang-menu:not([hidden]), .mpf-langm__menu:not([hidden]), #mpf-langm-menu:not([hidden]), #toc.open, .toc.open, [role="menu"]:not([hidden]), .dropdown.open, .is-open[role="menu"]');
      for (var m = 0; m < ms.length; m++) consider(ms[m]);

      var top = Math.round(best > 8 ? best + 8 : 8);
      var mode = best > 8 ? 'top' : 'scroll';
      if (mode !== lastMode) { root.setAttribute('data-kphf-mode', mode); lastMode = mode; }
      if (top !== lastTop) {
        root.style.setProperty('--kphf-top', top + 'px');
        lastTop = top;
      }
      if (open && elPanel && !elPanel.hidden) positionPanel(top);
      var modalOn = kpModalOpen();
      var avoidOn = !modalOn && kpSpotAtCapsule(top);
      try {
        var mv = modalOn ? '1' : '0', av = avoidOn ? '1' : '0';
        if (root.getAttribute('data-kphf-modal') !== mv) root.setAttribute('data-kphf-modal', mv);
        if (root.getAttribute('data-kphf-avoid') !== av) root.setAttribute('data-kphf-avoid', av);
        if (modalOn && open) setOpen(false);
      } catch (eM) {}
    } catch (e) {}
  }

  /* ── Wave 15.4 (#74622) — 게임 결과·승패 모달 / 구독 카드(.kp-spot) 위에서는 캡슐 숨김 ── */
  function kpModalOpen() {
    try {
      var ns = document.querySelectorAll('.result.result--modal, .roommodal-back, .kp-spot-ov, .mz-gate.on');
      for (var i = 0; i < ns.length; i++) {
        if (ns[i].getClientRects && ns[i].getClientRects().length) return true;
      }
    } catch (e) {}
    return false;
  }
  function kpSpotAtCapsule(top) {
    try {
      var vw = global.innerWidth || document.documentElement.clientWidth || 390;
      var colL = vw - 56, colR = vw - 4;
      var ns = document.querySelectorAll('.kp-spot, .kp-spot__disc');
      for (var i = 0; i < ns.length; i++) {
        var r = ns[i].getBoundingClientRect();
        if (r.width < 1 || r.height < 1) continue;
        if (r.bottom < top - 2 || r.top > top + 106) continue;
        if (r.right < colL || r.left > colR) continue;
        return true;
      }
    } catch (e) {}
    return false;
  }

  function positionPanel(top) {
    try {
      var h = 102;
      try { var c = root && root.querySelector('.kphf-cap'); if (c) { var cr = c.getBoundingClientRect(); if (cr.height > 0) h = cr.height; } } catch (e0) {}
      elPanel.style.top = Math.round((top || 8) + h + 8) + 'px';
    } catch (e) {}
  }

  function setOpen(v) {
    open = !!v;
    if (!root) return;
    root.setAttribute('data-open', open ? '1' : '0');
    elHouse.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      positionPanel(parseInt(root.style.getPropertyValue('--kphf-top') || '8', 10) || 8);
      elPanel.hidden = false;
      elPanel.setAttribute('aria-label',fb('room'));
      render();
      try { elPanel.classList.remove('is-in'); void elPanel.offsetWidth; elPanel.classList.add('is-in'); } catch (e) {}
    } else {
      try { elPanel.classList.remove('is-in'); } catch (e) {}
      if(elPanel.contains(document.activeElement)) elHouse.focus({preventScroll:true});
      elPanel.hidden = true;
    }
  }

  function imgPrefix(s) {
    try { if (core && core.imgPrefix) return core.imgPrefix(s); } catch (e) {}
    var b = s && s.breed;
    return ({ maltipoo: 'puppy', shiba: 'shiba', retriever: 'retriever', frenchie: 'frenchie', british: 'kitten', russianblue: 'russianblue', calico: 'calico', ragdoll: 'ragdoll' })[b] || (s && s.kind === 'kitten' ? 'kitten' : 'puppy');
  }
  function stageKey(s) {
    try {
      var now = core.nowOf(s);
      if (core.currentStage) return core.currentStage(s, now).key || 'baby';
    } catch (e) {}
    return (s && s.highestStage) || 'baby';
  }

  function render() {
    try {
      if (!root || !built) return;
      var s = null;
      try { s = core ? core.load() : null; } catch (e) {}
      stateCache = s;
      var hasPet = !!(s && s.kind);
      var stg = hasPet ? stageKey(s) : 'baby';
      var hungry = false;
      try { hungry = hasPet && core.isHungry(s, core.nowOf(s)); } catch (e2) {}
      var emo = hungry ? 'hungry' : 'happy';
      var face = ASSETS + 'head_' + (hasPet ? imgPrefix(s) : 'puppy') + '_' + stg + '_' + (hasPet ? emo : 'happy') + '.webp';
      if (!hasPet) face=face.replace('head_puppy_baby_','puppy_baby_');
      if (elImg.getAttribute('src') !== face) elImg.setAttribute('src', face);
      elImg.alt = hasPet ? t('pet.alt', fb('noPet')).replace('{name}', s.name || '') : fb('noPet');
      if (elPImg.getAttribute('src') !== face) elPImg.setAttribute('src', face);
      elPImg.alt = elImg.alt;
      wagWhenAwake(face);

      var body = hasPet ? Math.max(0, Math.min(100, Math.round(+s.body || 0))) : 0;
      var mind = hasPet ? Math.max(0, Math.min(100, Math.round(+s.mind || 0))) : 0;
      setRing(body, mind);

      if (hasPet) {
        elName.textContent = s.name || fb('noPet');
        var stgT = t('stage.' + stg, '');
        elStage.textContent = stgT ? (stgT + (s.breed ? ' · ' + breedLabel(s) : '')) : (s.breed ? breedLabel(s) : '');
        elHead.hidden = false; elHead.style.display = '';
        elGuest.hidden = true; elGuest.style.display = 'none';
        elFeed.style.display = ''; elRoom.style.display = '';
        root.classList.remove('is-guest');
      } else {
        elName.textContent = fb('guestTitle');
        elStage.textContent = '';
        elHead.style.display = 'flex';
        elGuest.hidden = false; elGuest.style.display = 'block';
        elGuestT.textContent = fb('guestTitle');
        elGuestM.textContent = fb('guestMsg');
        elVisit.textContent = T('host.adoptGo', 'visit');
        elFeed.style.display = 'none'; elRoom.style.display = 'none';
        root.classList.add('is-guest');
      }

      elBodyBar.style.width = body + '%';
      elBodyVal.textContent = body + '%';
      elMindBar.style.width = mind + '%';
      elMindVal.textContent = mind + '%';

      var goal = 5, sc = hasPet ? Math.max(0, Math.min(goal, s.stampCount || 0)) : 0;
      elCount.textContent = sc + '/' + goal;
      for (var i = 0; i < elDots.length; i++) elDots[i].classList.toggle('on', i < sc);
      drawChart(hasPet ? s : null, body, mind);

      /* 지금 밥 줄 수 있는지 (오늘 이미 줬으면 완료 표시) */
      var fedToday = false;
      try { fedToday = hasPet && !core.isHungry(s, core.nowOf(s)); } catch (e3) {}
      elFeed.textContent = fedToday ? fb('fed') : T('pet.feedBtn', 'feed');
      elFeed.classList.toggle('is-done', !!fedToday);
      elFeed.setAttribute('aria-disabled', fedToday ? 'true' : 'false');

      /* 12월 25일 등 날짜 변화 반영: 60초마다 자동 render 는 상위 setInterval 에서 */
      /* 헤더 0장 복제 버튼 표시: data-kphf-mode 로 CSS 처리 */
      syncTicket();
    } catch (e4) {}
  }
  function breedLabel(s) {
    try {
      var b = core.BREEDS && core.BREEDS[s.breed || ''];
      return b && b.kind === 'kitten' ? t('pet.kindLabelKitten', '') : t('pet.kindLabelPuppy', '');
    } catch (e) { return ''; }
  }
  function setRing(body, mind) {
    try {
      var rb = root.querySelector('.kphf-ring__body'), rm = root.querySelector('.kphf-ring__mind');
      if (rb) rb.style.strokeDashoffset = String(100 - body);
      if (rm) rm.style.strokeDashoffset = String(100 - mind);
    } catch (e) {}
  }

  /* 7일 SVG 미니 그래프 — history { 'YYYY-MM-DD': [body, mind] } 최근 7개 (+오늘 현재값) */
  function drawChart(s, body, mind) {
    try {
      var W = 268, H = 64, padX = 8, padY = 7;
      var hist = (s && s.history) || {};
      var keys = Object.keys(hist).sort();
      var today = '';
      try { today = core.todayKey(core.nowOf(s || {})); } catch (e) {}
      if (today && keys.indexOf(today) < 0) {
        if (s) hist[today] = [body, mind];
        keys = Object.keys(hist).sort();
      }
      keys = keys.slice(-7);
      var n = keys.length;
      var svg = '';
      [0, 50, 100].forEach(function (v) {
        var y = (H - padY) - (v / 100) * (H - padY * 2);
        svg += '<line class="kphf-grid" x1="' + padX + '" y1="' + y.toFixed(1) + '" x2="' + (W - padX) + '" y2="' + y.toFixed(1) + '"></line>';
      });
      if (!n || !s) {
        elChart.innerHTML = svg;
        return;
      }
      var pb = [], pm = [], dots = '';
      for (var i = 0; i < n; i++) {
        var v = hist[keys[i]] || [0, 0];
        var x = n === 1 ? W / 2 : padX + i * (W - padX * 2) / (n - 1);
        var yb = (H - padY) - (Math.max(0, Math.min(100, +v[0] || 0)) / 100) * (H - padY * 2);
        var ym = (H - padY) - (Math.max(0, Math.min(100, +v[1] || 0)) / 100) * (H - padY * 2);
        pb.push(x.toFixed(1) + ',' + yb.toFixed(1));
        pm.push(x.toFixed(1) + ',' + ym.toFixed(1));
        dots += '<circle class="kphf-dot kphf-dot--body" cx="' + x.toFixed(1) + '" cy="' + yb.toFixed(1) + '" r="2.6"></circle>';
        dots += '<circle class="kphf-dot kphf-dot--mind" cx="' + x.toFixed(1) + '" cy="' + ym.toFixed(1) + '" r="2.6"></circle>';
      }
      svg += '<polyline class="kphf-line kphf-line--body" points="' + pb.join(' ') + '"></polyline>';
      svg += '<polyline class="kphf-line kphf-line--mind" points="' + pm.join(' ') + '"></polyline>';
      svg += dots;
      elChart.innerHTML = svg;
      elChart.setAttribute('data-days', String(n));
    } catch (e) {}
  }

  /* ══════════ WAVE15.5 (#75631 · #75641) — #mpf 없는 서브 페이지의 열람권 잔액 ══════════
     vault·read·pet·community·shop·tool 등 #mpf 헤더가 없는 980개 페이지에서 캡슐 [N장] 이
     DOM(#mpf .mpf-ubtn--ticket)만 읽다 실패해 하드코딩 0 을 찍던 버그를 영구히 막는다.
     우선순위: 단일 원장 KPTicketLedger.total() → KTlLoop.total() → localStorage 회원 캐시 + 보너스
              + 로그인 토큰이 있으면 /api/member action=me 실잔액을 1회 받아 반영(최댓값). */
  var TK_K = { tk: 'knplay_tickets_v1', pb: 'korenart_pickle_bonus_v1', wc: 'korenart_welcome_credit_v1', m: 'korenart_member_v1', token: 'korenart_member_token_v1' };
  var tkApi = { n: null, vip: false, busy: false, tried: false };
  function tkJson(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function tkNum(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function tkLocalTotal() {
    var pb = tkJson(TK_K.pb), t = tkJson(TK_K.tk), m = tkJson(TK_K.m), w = tkJson(TK_K.wc);
    var base = 0;
    var pbOk = false, pbRem = 0;
    if (pb != null) {
      if (typeof pb === 'number') { pbOk = true; pbRem = tkNum(pb); }
      else if (typeof pb === 'object') {
        var exp = !!(pb.at && (Date.now() - tkNum(pb.at)) > 30 * 24 * 3600 * 1000);
        if (!exp) { pbOk = true; pbRem = tkNum(pb.remaining); }
      }
    }
    if (pbOk) base = pbRem;
    else if (t && typeof t === 'object') base = tkNum(t.count);
    var welcome = 0;
    if (w && typeof w === 'object' && !w.used && !(w.at && (Date.now() - tkNum(w.at)) > 90 * 24 * 3600 * 1000)) welcome = tkNum(w.n);
    var mfree = (m && typeof m === 'object') ? tkNum(m.free_credits) : 0;
    return Math.max(0, Math.round(base + welcome + mfree));
  }
  function tkIsVip() {
    var vip = false;
    try {
      var st = (global.KorenartMember && global.KorenartMember.getState) ? global.KorenartMember.getState() : null;
      var m = st && st.member;
      if (m) vip = !!(m.ad_free === true || (m.ad_free !== false && m.ad_free_until && Date.parse(m.ad_free_until) > Date.now()));
    } catch (e0) {}
    if (!vip) {
      var c = tkJson(TK_K.m);
      if (c) vip = !!(c.ad_free === true || (c.ad_free !== false && c.ad_free_until && Date.parse(c.ad_free_until) > Date.now()));
    }
    if (!vip) { try { if (global.KTlLoop && typeof global.KTlLoop.isVip === 'function') vip = !!global.KTlLoop.isVip(); } catch (e1) {} }
    return vip;
  }
  function tkFetchMember() {
    try {
      var tok = ''; try { tok = localStorage.getItem(TK_K.token) || ''; } catch (e0) {}
      if (!tok) { tkApi.tried = true; return; }
      var base = String(global.KORENART_MEMBER_API_URL || 'https://korenart-reviews-api.korenart2030.workers.dev/api/member');
      tkApi.busy = true; tkApi.tried = true;
      fetch(base, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'me', token: tok }) })
        .then(function (r) { return r.json().catch(function () { return null; }); })
        .then(function (j) {
          tkApi.busy = false;
          var m = (j && j.ok === true && j.data && j.data.member) ? j.data.member : null;
          if (!m) return;
          tkApi.n = Math.max(0, Math.round(tkNum(m.free_credits)));
          tkApi.vip = !!(m.ad_free === true || (m.ad_free !== false && m.ad_free_until && Date.parse(m.ad_free_until) > Date.now()));
          try { localStorage.setItem(TK_K.m, JSON.stringify(m)); } catch (e1) {}
          try { document.dispatchEvent(new CustomEvent('km:member')); } catch (e2) {}
        }).catch(function () { tkApi.busy = false; });
    } catch (e) { tkApi.busy = false; }
  }
  function tkBalance() {
    var vip = tkIsVip(), n = null;
    try { if (global.KPTicketLedger && typeof global.KPTicketLedger.total === 'function') n = Math.max(0, Math.round(tkNum(global.KPTicketLedger.total()))); } catch (e1) {}
    if (n == null) { try { if (global.KTlLoop && typeof global.KTlLoop.total === 'function') n = Math.max(0, Math.round(tkNum(global.KTlLoop.total()))); } catch (e2) {} }
    if (n == null) { try { if (global.KPTicketLedger && typeof global.KPTicketLedger.localTotal === 'function') n = Math.max(0, Math.round(tkNum(global.KPTicketLedger.localTotal()))); } catch (e3) {} }
    if (n == null) n = tkLocalTotal();
    if (tkApi.n != null) { n = Math.max(n, tkApi.n); if (tkApi.vip) vip = true; }
    else if (!tkApi.busy && !tkApi.tried) tkFetchMember();
    return { n: n, vip: vip };
  }
  function tkLabel(n, vip) {
    if (vip) return ({ ko: 'VIP 무제한', ja: 'VIP 無制限', zh: 'VIP 無限', de: 'VIP Unbegrenzt', fr: 'VIP Illimité', es: 'VIP Ilimitado' }[LANG] || 'VIP Unlimited');
    var suf = ({ ko: '장', ja: '枚', zh: '張' }[LANG] || '');
    return String(n) + suf;
  }

  function syncTicket() {
    try {
      if (!elTicket) return;
      var hb = document.querySelector('#mpf .mpf-ubtn--ticket, #mpf [data-mpf="tickets"]');
      if (hb) {
        var txt = (hb.textContent || '').trim();
        if (txt && elTicket.textContent !== txt) elTicket.textContent = txt;
        var vip = hb.classList.contains('is-vip');
        elTicket.classList.toggle('is-vip', vip);
        elTicket.setAttribute('aria-label', hb.getAttribute('aria-label') || txt);
        elTicket.setAttribute('data-ticket-n', hb.getAttribute('data-ticket-n') || '');
        return;
      }
      /* #mpf 없음 → 실제 잔액으로 표시 (0장 오표시 0건) */
      var info = tkBalance();
      var label = tkLabel(info.n, info.vip);
      if (elTicket.textContent !== label) elTicket.textContent = label;
      elTicket.classList.toggle('is-vip', !!info.vip);
      elTicket.setAttribute('aria-label', label);
      elTicket.setAttribute('data-ticket-n', String(info.n));
    } catch (e) {}
  }

  function doFeed() {
    try {
      if (!core) return;
      var s = core.load();
      if (!s || !s.kind) return;
      var res = core.feed(s);
      if (res && res.ok) {
        try { if (global.korenPetBubble && typeof global.korenPetBubble.say === 'function') global.korenPetBubble.say((res.full && res.full.full) ? 'pet_full' : 'pet_feed'); } catch (e1) {}
        try {
          global.dispatchEvent(new CustomEvent('korenpet:react', { detail: { event: 'pet_feed', result: res, ms: 1500 } }));
        } catch (e2) {}
        try { if (core.toast && res.full && res.full.full) core.toast(core.fullToast(s.name || ''), 1800); } catch (e3) {}
        render();
      } else if (res && res.reason === 'already') {
        try { if (core.toast) core.toast(T('pet.bubbleFedIdle', 'fed'), 1500); } catch (e4) {}
        render();
      }
    } catch (e) {}
  }

  /* ---- 공개 API ---- */
  function getHouseAnchorEl() { return elHouse || null; }
  function getHouseAnchorRect() {
    try {
      var el = getHouseAnchorEl();
      if (!el) return null;
      var r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
    } catch (e) { return null; }
  }

  function boot() {
    if (built) return;
    build();
    /* pet-core 가 이미 window.korenPet 을 만들었으므로 그 객체에 getHouseAnchorRect 를 얹는다 */
    try {
      if (!global.korenPet) global.korenPet = {};
      global.korenPet.getHouseAnchorRect = getHouseAnchorRect;
      global.korenPet.getHouseAnchorEl = getHouseAnchorEl;
    } catch (e) {}
    try { global.addEventListener('korenpet:state', function () { try { if (global.korenPet) { global.korenPet.getHouseAnchorRect = getHouseAnchorRect; global.korenPet.getHouseAnchorEl = getHouseAnchorEl; } } catch (eA) {} }); } catch (eB) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  /* script defer 실행 시점에 pet-core 가 뒤에 로드될 수도 있어 한 번 더 */
  setTimeout(boot, 300);
  setTimeout(function () { try { if (global.korenPet) { global.korenPet.getHouseAnchorRect = getHouseAnchorRect; global.korenPet.getHouseAnchorEl = getHouseAnchorEl; } } catch (e) {} layout(); render(); }, 900);

  global.korenPetHouse = {
    version: 'wave14-1-73300',
    lang: LANG,
    open: function () { setOpen(true); },
    close: function () { setOpen(false); },
    toggle: function () { setOpen(!open); },
    isOpen: function () { return !!open; },
    refresh: render,
    layout: layout,
    getHouseAnchorRect: getHouseAnchorRect,
    getHouseAnchorEl: getHouseAnchorEl,
    getState: function () { return stateCache; }
  };
})(window);


/* ═══════════ Wave 15.1 #73548 · W151-CACHE-REFRESH — 구버전 캐시 자동 정리 + 새 SW 인계 시 1회 자동 새로고침 ═══════════
   페이지를 여는 순간 localStorage.kp_app_ver ≠ 현재 버전이면:
     ① Cache Storage 구버전(새 CACHE w17 표식 이외) 전부 삭제
     ② 구버전 테스트 잔여 플래그(구 unlock 키) 1회 정리 (서버 실구독·실구매자 = member 계정에 권한 있으면 보존)
     ③ kp_app_ver = 현재 버전 기록
   · 로그인 토큰(korenart_member_token_v1)·반려친구·독서 진행·게임머니 등 localStorage 사용자 데이터는 절대 건드리지 않는다.
   · controllerchange(새 SW 인계) → sessionStorage 1회 가드로 자동 새로고침 1회 (무한 루프 0, 게임 대국 중이면 보류) */
(function (g) {
  'use strict';
  try {
    if (g.__kpW151CacheRefresh) return;
    g.__kpW151CacheRefresh = 1;
    var APP_VER = '20261225w6';
    var K_VER = 'kp_app_ver';
    var prev = '';
    try { prev = g.localStorage.getItem(K_VER) || ''; } catch (e0) {}
    function serverEntitled() {
      try {
        var m = null;
        try { var st = (g.KorenartMember && g.KorenartMember.getState) ? g.KorenartMember.getState() : null; m = st && st.member; } catch (e1) {}
        if (!m) { try { m = JSON.parse(g.localStorage.getItem('korenart_member_v1') || 'null'); } catch (e2) {} }
        if (!m) return false;
        if (m.ad_free === true) return true;
        if (m.ad_free !== false && m.ad_free_until && Date.parse(m.ad_free_until) > Date.now()) return true;
        if (m.owned_slugs && m.owned_slugs.length) return true;
        if (m.unlocked_slugs && m.unlocked_slugs.length) return true;
        return false;
      } catch (e) { return false; }
    }
    if (prev !== APP_VER) {
      try {
        if (g.caches && g.caches.keys) {
          g.caches.keys().then(function (keys) {
            for (var i = 0; i < keys.length; i++) {
              var k = String(keys[i]);
              if (k.indexOf('w21') < 0) { try { g.caches.delete(k); } catch (e3) {} }
            }
          }).catch(function () {});
        }
      } catch (e4) {}
      var UK0 = 'korenart_' + 'unlock' + '_v1';
      try { if (!serverEntitled() && g.localStorage.getItem(UK0) === '1') { g.localStorage.removeItem(UK0); } } catch (e5) {}
      try { g.localStorage.setItem(K_VER, APP_VER); } catch (e6) {}
    }
    if (g.navigator && 'serviceWorker' in g.navigator && g.navigator.serviceWorker.addEventListener) {
      /* Wave 15.4 (#75113) — 스크롤 중/열람 중 강제 새로고침 전면 금지: 보류 플래그만 단일 키(kp_sw_reload_pending)로 저장.
         core.t5.js 와 같은 키를 쓴다(2중 새로고침 0). 자동 location.reload() 는 여기서 하지 않는다. */
      g.navigator.serviceWorker.addEventListener('controllerchange', function () {
        try {
          g.sessionStorage.setItem('kp_sw_reload_pending', '1');
          try { g.sessionStorage.removeItem('kp_sw_reloaded_ver'); g.sessionStorage.removeItem('kp_sw_reloaded_at'); } catch (e7a) {}
        } catch (e7) {}
      });
    }
  } catch (e) {}
})(window);
