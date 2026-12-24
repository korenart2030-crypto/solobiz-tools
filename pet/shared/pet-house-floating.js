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
         확인용 폴백: KTL 이 없으면 헤더 원본 0장 버튼을 눌러 준다. */
      try {
        if (global.KTlLoop && typeof global.KTlLoop.openModal === 'function') { ev.preventDefault(); ev.stopPropagation(); global.KTlLoop.openModal(); return; }
        var hb = document.querySelector('#mpf .mpf-ubtn--ticket');
        if (hb) { ev.preventDefault(); ev.stopPropagation(); hb.click(); }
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
    setInterval(function () { if (document.visibilityState !== 'hidden') { render(); syncTicket(); } }, 1200);
  }

  function onScroll() {
    if (rafPending) return;
    rafPending = true;
    var go = function () { rafPending = false; layout(); };
    if (global.requestAnimationFrame) global.requestAnimationFrame(go); else setTimeout(go, 60);
  }

  /* 헤더(#mpf) 가 화면에 보이는 동안: 개집 원형만 헤더 바로 아래(top = header.bottom + 6px), 0장 복제 숨김
     헤더가 스크롤로 올라가면: top:8px; right:10px 고정 + [개집][0장] 쌍둥이 노출 */
  function layout() {
    try {
      if (!root) return;
      var mpf = document.getElementById('mpf');
      var mb = mpf ? mpf.getBoundingClientRect().bottom : 0;
      var mode, top;
      if (mb > 8) { mode = 'top'; top = Math.round(mb + 6); }
      else { mode = 'scroll'; top = 8; }
      if (mode !== lastMode) { root.setAttribute('data-kphf-mode', mode); lastMode = mode; }
      if (top !== lastTop) {
        root.style.setProperty('--kphf-top', top + 'px');
        lastTop = top;
      }
      if (open && elPanel && !elPanel.hidden) positionPanel(top);
    } catch (e) {}
  }
  function positionPanel(top) {
    try { elPanel.style.top = Math.round((top || 8) + 38) + 'px'; } catch (e) {}
  }

  function setOpen(v) {
    open = !!v;
    if (!root) return;
    root.setAttribute('data-open', open ? '1' : '0');
    elHouse.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      positionPanel(parseInt(root.style.getPropertyValue('--kphf-top') || '8', 10) || 8);
      elPanel.hidden = false;
      render();
      try { elPanel.classList.remove('is-in'); void elPanel.offsetWidth; elPanel.classList.add('is-in'); } catch (e) {}
    } else {
      try { elPanel.classList.remove('is-in'); } catch (e) {}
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
      if (elImg.getAttribute('src') !== face) elImg.setAttribute('src', face);
      elImg.alt = hasPet ? t('pet.alt', fb('noPet')).replace('{name}', s.name || '') : fb('noPet');
      if (elPImg.getAttribute('src') !== face) elPImg.setAttribute('src', face);
      elPImg.alt = elImg.alt;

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

  function syncTicket() {
    try {
      if (!elTicket) return;
      var hb = document.querySelector('#mpf .mpf-ubtn--ticket, #mpf [data-mpf="tickets"]');
      if (!hb) return;
      var txt = (hb.textContent || '').trim();
      if (txt && elTicket.textContent !== txt) elTicket.textContent = txt;
      var vip = hb.classList.contains('is-vip');
      elTicket.classList.toggle('is-vip', vip);
      elTicket.setAttribute('aria-label', hb.getAttribute('aria-label') || txt);
      elTicket.setAttribute('data-ticket-n', hb.getAttribute('data-ticket-n') || '');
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
    version: 'wave13-1',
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
