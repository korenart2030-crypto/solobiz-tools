/* GAMEOK+ PWA — 서비스워커 등록 + 비방해 설치 유도(2판 완료 결과 화면 · 4판 쿨다운) + 설치 즉시 보상 + iOS 3단계 그림 가이드 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  if (!KP) return;
  /* 2026-12-22 — 어디서 설치하든 korenart.kr 단일 도메인 통합 PWA(scope "/") 하나로: gameok.net 에서는 korenart.kr 설치 화면으로 보낸다 */
  var IS_GAMEOK_HOST = /(^|\.)gameok\.net$/i.test(location.hostname || '');
  var IS_KORENART_HOST = /(^|\.)korenart\.kr$/i.test(location.hostname || '');
  var K_CNT = 'knplay_rounds_v1', K_COOLDOWN = 'knplay_install_cooldown_v1', K_INSTALLED = 'knplay_installed_v1';
  var K_REWARD = 'knplay_install_reward_v1', K_BOOKVIEW = 'knplay_bookviews_v1', K_BOOKOFFER = 'knplay_book_offer_v1';
  var K_PICKLE = 'korenart_pickle_bonus_v1';          /* korenart.kr 스토어와 공용: {remaining, at} (30일 보존) */
  var K_PASS = 'knplay_allgames_pass_v1';             /* KP.gate 와 공용: {left, at} — 전 게임 N판 프리패스 */
  var COOLDOWN_ROUNDS = 4;                            /* '나중에' 닫기 후 4판 동안 다시 띄우지 않음 */
  var deferred = null, modal = null, rewardModal = null, shownThisSession = false;
  var ua = navigator.userAgent || '';
  var isIos = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  /* 2026-12-22: 인앱 브라우저(네이버 앱·카톡·삼성 등)는 beforeinstallprompt 가 없어 Chrome Intent 로 연결 */
  var isAndroid = /android/i.test(ua);
  var isNaverApp = /NAVER/i.test(ua);
  var isInApp = /NAVER|KAKAOTALK|Instagram|FBAN|FBAV|Line\//i.test(ua);
  var isAndroidChrome = isAndroid && /Chrome\//i.test(ua) && !isInApp && !/SamsungBrowser|Whale|EdgA|OPR\//i.test(ua);
  var I18N = {
    ko: { intentBtn: '📲 지금 바로 설치하기', naverGuide: '또는 오른쪽 아래 ≡ 메뉴 → ‘홈 화면에 추가’를 누르면 끝!' },
    en: { intentBtn: '📲 Install now', naverGuide: 'Or tap ≡ at the bottom right → “Add to Home screen”' },
    ja: { intentBtn: '📲 今すぐインストール', naverGuide: 'または右下の ≡ メニュー →「ホーム画面に追加」で完了！' },
    zh: { intentBtn: '📲 立即安裝', naverGuide: '或點右下角 ≡ 選單 →「加到主畫面」即可！' },
    de: { intentBtn: '📲 Jetzt installieren', naverGuide: 'Oder unten rechts ≡ Menü → „Zum Startbildschirm hinzufügen“' },
    fr: { intentBtn: '📲 Installer maintenant', naverGuide: 'Ou menu ≡ en bas à droite → « Ajouter à l’écran d’accueil »' },
    es: { intentBtn: '📲 Instalar ahora', naverGuide: 'O bien menú ≡ abajo a la derecha → «Añadir a pantalla de inicio»' }
  };
  function i18n() { return I18N[KP.lang || window.KP_LANG || 'ko'] || I18N.en; }
  var I18N_STEPS = {
    ko: ['오른쪽 위 ⋮ 메뉴 누르기', '‘홈 화면에 추가’ 또는 ‘앱 설치’ 누르기', '‘추가’를 누르면 끝!'],
    en: ['Tap the ⋮ menu (top right)', 'Tap “Add to Home screen” or “Install app”', 'Tap “Add” — done!'],
    ja: ['右上の ⋮ メニューを押す', '「ホーム画面に追加」または「アプリをインストール」を押す', '「追加」を押せば完了！'],
    zh: ['點右上角 ⋮ 選單', '點「加到主畫面」或「安裝應用程式」', '點「新增」即完成！'],
    de: ['Oben rechts auf ⋮ tippen', '„Zum Startbildschirm hinzufügen“ oder „App installieren“ tippen', '„Hinzufügen“ tippen – fertig!'],
    fr: ['Touchez le menu ⋮ (en haut à droite)', 'Touchez « Ajouter à l’écran d’accueil » ou « Installer l’application »', 'Touchez « Ajouter » — terminé !'],
    es: ['Pulse el menú ⋮ (arriba a la derecha)', 'Pulse «Añadir a pantalla de inicio» o «Instalar aplicación»', 'Pulse «Añadir» — ¡listo!']
  };
  var I18N_CHROME = {
    ko: '🌐 크롬으로 열기', en: '🌐 Open in Chrome', ja: '🌐 Chrome で開く', zh: '🌐 用 Chrome 開啟',
    de: '🌐 In Chrome öffnen', fr: '🌐 Ouvrir dans Chrome', es: '🌐 Abrir en Chrome'
  };
  function steps3() { return I18N_STEPS[KP.lang || window.KP_LANG || 'ko'] || I18N_STEPS.en; }
  function chromeBtnLabel() { return I18N_CHROME[KP.lang || window.KP_LANG || 'ko'] || I18N_CHROME.en; }

  /* 2026-12-23 — 게임 종료 PWA 설치 팝업에 1회 웰컴팩 보상 표시 (#63778 흐름 · 7개국 · 이미 받음/VIP/standalone 이면 숨김) */
  var IRT = {
    ko: { title: '바탕화면에 추가하고 보상 받기', pack: '🎁 바탕화면 추가 1회 웰컴팩', l1: '🎫 열람권 +3장', l2: '🪙 게임머니 +3,000만 냥', l3: '🚫 24시간 광고·제휴·홍보 0% (24시간 후 자동 복귀)' },
    en: { title: 'Add to Home Screen & get rewards', pack: '🎁 One-time Home Screen Welcome Pack', l1: '🎫 Book passes +3', l2: '🪙 Game money +30M Coins', l3: '🚫 24h with 0% ads, affiliate links & promos (auto-restores after 24h)' },
    ja: { title: 'ホーム画面に追加・特典を受け取る', pack: '🎁 ホーム画面追加 1回限定ウェルカムパック', l1: '🎫 閲覧券 +3枚', l2: '🪙 ゲームマネー +3,000万両', l3: '🚫 24時間 広告・提携・PR 0%（24時間後に自動で戻ります）' },
    zh: { title: '加到主畫面並領取獎勵', pack: '🎁 加入主畫面 限時 1 次迎新禮包', l1: '🎫 閱覽券 +3 張', l2: '🪙 遊戲金幣 +3,000萬金幣', l3: '🚫 24 小時 廣告・聯盟・推廣 0%（24 小時後自動恢復）' },
    de: { title: 'Zum Startbildschirm hinzufügen & Prämie holen', pack: '🎁 Einmaliges Startbildschirm-Willkommenspaket', l1: '🎫 Lesepässe +3', l2: '🪙 Spielgeld +30 Mio. Münzen', l3: '🚫 24 Std. 0 % Werbung, Partnerlinks & Promos (nach 24 Std. automatisch zurück)' },
    fr: { title: 'Ajouter à l’écran d’accueil et recevoir la récompense', pack: '🎁 Pack de bienvenue unique pour l’écran d’accueil', l1: '🎫 Passes de lecture +3', l2: '🪙 Monnaie de jeu +30 M Pièces', l3: '🚫 24 h : 0 % pub, liens partenaires et promotions (retour auto après 24 h)' },
    es: { title: 'Añadir a pantalla de inicio y recibir el premio', pack: '🎁 Paquete de bienvenida único por añadir a la pantalla de inicio', l1: '🎫 Pases de lectura +3', l2: '🪙 Moneda de juego +30 M Monedas', l3: '🚫 24 h: 0 % anuncios, afiliados y promociones (se restaura auto a las 24 h)' }
  };
  function irt() { return IRT[KP.lang || window.KP_LANG || 'ko'] || IRT.en; }

  function chromeIntentUrl() {
    /* 2026-12-24 — 기존 쿼리(?lang= 등)를 살리고 install=1 을 붙인 intent://<host><path><search> */
    var search = location.search || '';
    if (!/[?&]install=1/.test(search)) search = (search ? search + '&' : '?') + 'install=1';
    return 'intent://' + location.host + location.pathname + search + '#Intent;scheme=https;package=com.android.chrome;end';
  }
  function androidBranch() { return isAndroid && !isAndroidChrome; }   /* 네이버 앱·카톡·삼성인터넷 등 인앱 */
  /* ---------- 앱(standalone) 안인지 · 앱에서 넘어왔는지 — 이때는 설치 배너/모달을 절대 띄우지 않는다 ---------- */
  var K_FROMAPP = 'knplay_from_app_v1';   /* 한쪽 앱(standalone)에서 넘어온 표시(URL ?app=1 또는 링크에 자동 부착) */
  function mqStandalone() {
    try {
      var mq = window.matchMedia;
      if (!mq) return false;
      if (mq('(display-mode: standalone)').matches) return true;
      if (mq('(display-mode: fullscreen)').matches) return true;
      if (mq('(display-mode: minimal-ui)').matches) return true;
      if (mq('(display-mode: window-controls-overlay)').matches) return true;
    } catch (e) {}
    try { if (navigator.standalone === true) return true; } catch (e) {}
    return false;
  }
  function fromAppUrl() {
    try {
      if (/(?:[?&])(?:app=1|fromapp=1|appmode=1)(?:&|$)/.test(location.search || '')) return true;
      if (/(?:^|#|&)app=1(?:&|$)/.test(location.hash || '')) return true;
    } catch (e) {}
    return false;
  }
  function isAppContext() {
    if (mqStandalone()) return true;
    /* 앱에서 넘어온 표시는 이번 세션(탭)에만 유지 — 앱을 삭제한 뒤 일반 브라우저로 다시 오면 설치 안내가 다시 뜨도록 영구 저장하지 않는다 */
    if (fromAppUrl()) { try { sessionStorage.setItem(K_FROMAPP, '1'); } catch (e) {} return true; }
    try { if (window.GAMEOK_APP_MODE === true || document.documentElement.getAttribute('data-app-mode') === 'store') return true; } catch (e) {}
    try { if (sessionStorage.getItem(K_FROMAPP) === '1') return true; } catch (e) {}
    return false;
  }
  var isStandalone = isAppContext();
  /* standalone(앱) 창에서 다른 쪽 사이트(korenart.kr/play ↔ gameok.net) 링크로 넘어갈 때 ?app=1 을 붙여 준다 */
  function markOutboundAppLinks() {
    try {
      if (!mqStandalone()) return;
      var links = document.querySelectorAll('a[href]');
      for (var i = 0; i < links.length; i++) {
        var a = links[i], href = a.getAttribute('href') || '';
        if (!/^https?:\/\//i.test(href)) continue;
        var h = '', pu = '';
        try { var u = new URL(href, location.href); h = u.hostname; pu = u.pathname; } catch (e) { continue; }
        /* 다른 도메인(korenart.kr ↔ gameok.net) 또는 같은 도메인의 스토어(/store/…)로 이어질 때 */
        if (h === location.hostname && !/^\/store(\/|$)/.test(pu)) continue;
        if (!/(^|\.)(korenart\.kr|gameok\.net)$/i.test(h)) continue;
        if (/(?:[?&])(app=1|fromapp=1)(?:&|$)/.test(href)) continue;
        a.setAttribute('href', href + (href.indexOf('?') < 0 ? '?' : '&') + 'app=1');
      }
    } catch (e) {}
  }
  try { document.addEventListener('DOMContentLoaded', markOutboundAppLinks); } catch (e) {}
  try { setTimeout(markOutboundAppLinks, 1200); } catch (e) {}

  function ls(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function setLs(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function jget(k) { try { return JSON.parse(ls(k) || 'null'); } catch (e) { return null; } }
  function jset(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }

  /* ---------- 서비스 워커 등록 (../sw.js, scope ../) ---------- */
  try {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        try { navigator.serviceWorker.register('../sw.js?v=20261224w151', { scope: '../', updateViaCache: 'none' }).then(function (reg) { try { reg.update(); } catch (e1) {} }).catch(function () {}); } catch (e) {}
      });
    }
  } catch (e) {}

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    if (isAppContext()) { deferred = null; showTopInstallBtn(); return; }   /* 앱 안·앱에서 넘어온 경우 설치 유도 금지 */
    deferred = e;
    showTopInstallBtn();
    if (wantInstall) doInstallPromo();
  });
  window.addEventListener('appinstalled', function () {
    deferred = null;
    setLs(K_INSTALLED, '1');
    try { window.__kpAppInstalledEv = true; } catch (eAI0) {}
    KP.track('pwa_installed', {});
    closeModal();
    showTopInstallBtn();
    grantInstallReward();
  });

  /* 지금 이 창이 '설치된 앱(standalone)' 안인지 · 앱에서 넘어온 세션인지만 본다.
     localStorage 의 installed=1 플래그는 더 이상 설치 안내를 막지 않는다 —
     홈 화면에서 앱을 삭제하고 일반 브라우저로 다시 들어오면 설치 배너/모달이 다시 뜬다. */
  function alreadyInstalled() {
    if (isAppContext()) return true;
    try { if (window.GAMEOK_APP_MODE === true || document.documentElement.getAttribute('data-app-mode') === 'store') return true; } catch (e) {}
    return false;
  }
  function rounds() { return parseInt(ls(K_CNT) || '0', 10) || 0; }
  function eligible() {
    if (alreadyInstalled()) return false;
    if (shownThisSession) return false;
    var until = parseInt(ls(K_COOLDOWN) || '0', 10) || 0;   /* 이 판 수에 도달하면 다시 안내 (기본 0 → 2판째부터) */
    if (rounds() < until) return false;
    return true;
  }
  function showTopInstallBtn() {
    var b = document.getElementById('pwa-install-btn');
    if (!b) return;
    b.hidden = alreadyInstalled() || (!deferred && !wantInstall && !promoShown);
  }

  function escXml(v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /* 아이폰 Safari 어르신용 3단계 그림 가이드 (자체 SVG — 실제 하단바 □↑ 위치·공유 시트·右上 추가 버튼) */
  function iosGuide() {
    var share = escXml(KP.t('iosLabelShare')), addLbl = escXml(KP.t('iosLabelAdd')),
        topAdd = escXml(KP.t('iosLabelTopAdd')), cancel = escXml(KP.t('iosLabelCancel')), sheet = escXml(KP.t('iosSheetTitle'));
    var fig1 = '' +
      '<svg viewBox="0 0 330 150" class="iosfig" aria-hidden="true">' +
      '<rect x="6" y="8" width="318" height="134" rx="20" fill="var(--soft)" stroke="var(--line)" stroke-width="2.5"/>' +
      '<rect x="86" y="22" width="158" height="34" rx="17" fill="var(--panel)" stroke="var(--line)" stroke-width="2.5"/>' +
      '<text x="165" y="45" text-anchor="middle" font-size="15" font-weight="800" fill="var(--muted)">KORENART PRESS</text>' +
      '<path d="M34 108 l-14 0 l10 -10 M20 108 l10 10" fill="none" stroke="var(--muted)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M296 98 v20 M288 106 h16" fill="none" stroke="var(--muted)" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="165" cy="106" r="27" fill="#FFE9B0" stroke="#F0A928" stroke-width="4"/>' +
      '<path d="M165 92 v20 M155 100 l10 -10 l10 10 M154 114 h22 v10 h-22z" fill="none" stroke="#10322B" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<polygon points="318,106 270,84 270,128" fill="#D9480F"/>' +
      '<rect x="300" y="98" width="26" height="16" fill="#D9480F"/>' +
      '<text x="165" y="75" text-anchor="middle" font-size="15" font-weight="900" fill="#B23A1B">' + share + ' □↑</text>' +
      '</svg>';
    var fig2 = '' +
      '<svg viewBox="0 0 330 190" class="iosfig" aria-hidden="true">' +
      '<rect x="6" y="8" width="318" height="174" rx="20" fill="var(--panel)" stroke="var(--line)" stroke-width="2.5"/>' +
      '<text x="26" y="38" font-size="16" font-weight="900" fill="var(--muted)">' + sheet + '</text>' +
      '<rect x="22" y="52" width="286" height="36" rx="10" fill="var(--soft)"/>' +
      '<circle cx="44" cy="70" r="9" fill="var(--line)"/><rect x="62" y="64" width="120" height="12" rx="6" fill="var(--line)"/>' +
      '<rect x="22" y="98" width="286" height="54" rx="12" fill="#FFE9B0" stroke="#F0A928" stroke-width="4"/>' +
      '<text x="44" y="133" font-size="28" font-weight="900" fill="#10322B">＋</text>' +
      '<text x="70" y="133" font-size="21" font-weight="900" fill="#10322B">' + addLbl + '</text>' +
      '<polygon points="318,125 276,104 276,146" fill="#D9480F"/>' +
      '<rect x="302" y="117" width="24" height="16" fill="#D9480F"/>' +
      '</svg>';
    var fig3 = '' +
      '<svg viewBox="0 0 330 170" class="iosfig" aria-hidden="true">' +
      '<rect x="6" y="8" width="318" height="154" rx="20" fill="var(--panel)" stroke="var(--line)" stroke-width="2.5"/>' +
      '<text x="26" y="42" font-size="16" font-weight="900" fill="var(--muted)">' + cancel + '</text>' +
      '<rect x="196" y="20" width="112" height="46" rx="12" fill="#D9F5EA" stroke="#0E7C66" stroke-width="4"/>' +
      '<text x="252" y="52" text-anchor="middle" font-size="22" font-weight="900" fill="#0B5A45">' + topAdd + '</text>' +
      '<polygon points="252,80 232,116 272,116" fill="#D9480F"/>' +
      '<rect x="22" y="86" width="160" height="14" rx="7" fill="var(--line)"/>' +
      '<rect x="22" y="112" width="120" height="14" rx="7" fill="var(--line)"/>' +
      '</svg>';
    var steps = [[fig1, KP.t('iosStep1')], [fig2, KP.t('iosStep2')], [fig3, KP.t('iosStep3')]];
    var wrap = KP.h('div', { class: 'pwa-ios', 'data-pwa-branch': 'ios' });
    steps.forEach(function (st, i) {
      var fig = KP.h('div', { class: 'iosfig-wrap', html: st[0] });
      wrap.appendChild(KP.h('figure', { class: 'pwa-ios__step', 'data-ios-step': String(i + 1) }, [fig, KP.h('figcaption', { class: 'pwa-ios__cap', text: st[1] })]));
    });
    return wrap;
  }

  /* ---------- 설치 유도 모달 ---------- */
  function closeModal() {
    if (modal && modal.parentNode) modal.parentNode.removeChild(modal);
    modal = null;
    if (!rewardModal) { try { document.body.classList.remove('gate-open'); } catch (e) {} }
  }
  function dismiss() {
    setLs(K_COOLDOWN, String(rounds() + COOLDOWN_ROUNDS));   /* 4판 쿨다운 */
    shownThisSession = false;
    closeModal();
  }

  function openModal(branchOverride) {
    if (modal || alreadyInstalled()) return;
    /* gameok.net: gameok.net 앱 대신 korenart.kr 통합 앱 설치 화면으로 이동 (게임/사주 구분해 시작 화면 전달) */
    if (IS_GAMEOK_HOST && !isAppContext()) {
      var isFortunePg = /^\/(fortune|tarot|brain|benefit)(\/|$)/.test(location.pathname || '');
      try { location.href = 'https://korenart.kr/?install=1&start=' + (isFortunePg ? 'fortune' : 'game') + '&lang=' + encodeURIComponent(KP.lang || window.KP_LANG || 'ko'); } catch (e) {}
      return;
    }
    shownThisSession = true;
    var branch = branchOverride || (deferred ? 'prompt' : (isIos ? 'ios' : (androidBranch() ? 'android' : 'fallback')));
    var box = KP.h('div', { class: 'gate__box pmodal__box', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pwa-modal-title' });
    box.appendChild(KP.h('button', { class: 'gate__x', type: 'button', 'aria-label': KP.t('gateClose'), onclick: dismiss }, '✕'));
    if (branch === 'book') {
      box.appendChild(KP.h('h2', { class: 'gate__h', id: 'pwa-modal-title', text: KP.t('bookBannerTitle') }));
      box.appendChild(KP.h('p', { class: 'gate__sub', text: KP.t('bookBannerSub') }));
    } else {
      var irOk = false;
      try { irOk = !!(window.KPInstallReward && window.KPInstallReward.eligible && window.KPInstallReward.eligible()); } catch (eIr) {}
      box.appendChild(KP.h('h2', { class: 'gate__h', id: 'pwa-modal-title', text: irOk ? irt().title : KP.t('installTitle') }));
      box.appendChild(KP.h('p', { class: 'gate__sub', text: KP.t('installSub') }));
      if (irOk) {
        var Lw = irt();
        var wbox = KP.h('div', { class: 'pwa-welcome', 'data-pwa-welcome': '1' });
        wbox.appendChild(KP.h('div', { class: 'pwa-welcome__head', text: Lw.pack }));
        var wlist = KP.h('ul', { class: 'pwa-welcome__list' });
        [Lw.l1, Lw.l2, Lw.l3].forEach(function (tw) { wlist.appendChild(KP.h('li', { class: 'pwa-welcome__li', text: tw })); });
        wbox.appendChild(wlist);
        box.appendChild(wbox);
      }
    }
    box.appendChild(KP.h('div', { class: 'pwa-preview' }, [
      KP.h('img', { class: 'pwa-preview__icon', src: '../shared/icons/icon-192.png', width: '96', height: '96', alt: KP.t('appName') }),
      KP.h('div', { class: 'pwa-preview__name', text: KP.t('appName') })
    ]));
    box.appendChild(KP.h('div', { class: 'pwa-find', text: KP.t('installFind') }));
    if (branch === 'ios') {
      box.appendChild(iosGuide());
    } else if (branch === 'prompt') {
      var btn = KP.h('button', { class: 'btn btn--primary pwa-install-cta', type: 'button', 'data-kn-install': '1' }, '📲 ' + KP.t('installBtn'));
      btn.addEventListener('click', function () {
        var dp = deferred; deferred = null;
        KP.track('pwa_install_prompt', {});
        if (!dp) { closeModal(); return; }
        try {
          dp.prompt();
          if (dp.userChoice && dp.userChoice.then) dp.userChoice.then(function (ch) {
            if (ch && ch.outcome === 'accepted') {
              try { window.__kpInstallAcceptedAt = Date.now(); } catch (eAcc) {}
              setLs(K_INSTALLED, '1'); KP.track('pwa_installed', {}); closeModal(); showTopInstallBtn(); grantInstallReward();
            } else { dismiss(); }
          });
        } catch (e) { closeModal(); }
      });
      box.appendChild(btn);
    } else if (branch === 'book') {
      var bbtn = KP.h('button', { class: 'btn btn--primary pwa-install-cta', type: 'button', 'data-kn-install': '1' }, '📲 ' + KP.t('bookBannerBtn'));
      bbtn.addEventListener('click', function () {
        if (deferred) {
          var dp2 = deferred; deferred = null;
          try {
            dp2.prompt();
            dp2.userChoice.then(function (ch) {
              if (ch && ch.outcome === 'accepted') { try { window.__kpInstallAcceptedAt = Date.now(); } catch (eAcc2) {} setLs(K_INSTALLED, '1'); closeModal(); grantInstallReward('book'); }
              else dismiss();
            });
          } catch (e) { closeModal(); }
        } else if (isIos) { openModal('ios'); }
        else if (androidBranch()) { openModal('android'); }
        else { openModal('fallback'); }
      });
      box.appendChild(bbtn);
    } else if (branch === 'android') {
      /* 2026-12-22: 네이버 앱·카톡·삼성 등 인앱 → [크롬으로 열어 바로 설치] Intent 버튼 + 보조 안내 */
      var L = i18n();
      var ibtn = KP.h('button', { class: 'btn btn--primary pwa-install-cta', type: 'button', 'data-kn-install': '1', 'data-pwa-intent': '1' }, L.intentBtn);
      ibtn.addEventListener('click', function () {
        KP.track('pwa_install_intent_click', { guide: isNaverApp ? 'naver' : 'inapp' });
        try { location.href = chromeIntentUrl(); } catch (e) {}
      });
      box.appendChild(ibtn);
      var s3 = steps3();
      var ol3 = KP.h('ol', { class: 'pwa-steps', 'data-pwa-steps': '1' });
      [s3[0], s3[1], s3[2]].forEach(function (txt, i) {
        ol3.appendChild(KP.h('li', { class: 'pwa-steps__i' }, [KP.h('span', { class: 'pwa-steps__n', text: String(i + 1) }), KP.h('span', { text: txt })]));
      });
      box.appendChild(ol3);
      box.appendChild(KP.h('p', { class: 'pwa-fallback', 'data-pwa-branch': 'android-guide', 'data-pwa-guide': isNaverApp ? 'naver' : 'android', text: isNaverApp ? L.naverGuide : KP.t('installFallback') }));
    } else {
      box.appendChild(KP.h('p', { class: 'pwa-fallback', 'data-pwa-branch': 'fallback', text: KP.t('installFallback') }));
    }
    box.appendChild(KP.h('button', { class: 'btn btn--ghost gate__later', type: 'button', 'data-kn-install-later': '1', onclick: dismiss }, KP.t('installLater')));
    modal = KP.h('div', { id: 'kp-install', class: 'gate pmodal', 'data-pwa-branch': branch }, box);
    modal.addEventListener('click', function (e) { if (e.target === modal) dismiss(); });
    document.body.appendChild(modal);
    try { document.body.classList.add('gate-open'); } catch (e) {}
    KP.track('pwa_install_modal_view', { branch: branch });
  }

  /* ---------- 설치 즉시 보상 (게임: 전 게임 10판 프리패스 + 책 무료 열람권 2장 / 책: 열람권 3장) ---------- */
  function addBookTickets(n) {
    try { if (window.KPTicketLedger && KPTicketLedger.add) { KPTicketLedger.add(n, { kind: 'gain', source: 'install_legacy' }); return; } } catch (eL) {}
    var o = jget(K_PICKLE) || { remaining: 0, at: Date.now() };
    if (typeof o === 'number') o = { remaining: o, at: Date.now() };
    var cur = (o && typeof o.remaining === 'number') ? o.remaining : 0;
    if (o && o.at && (Date.now() - Number(o.at)) > 30 * 24 * 60 * 60 * 1000) cur = 0;   /* 만료된 옛 보너스는 0부터 */
    jset(K_PICKLE, { remaining: Math.max(0, cur) + n, at: Date.now() });
  }
  /* ::KP_INSTALL_REWARD_20261223:: 1회 보상 3종(열람권 +3 · 게임머니 3,000단위 · 24h 광고 없음) — 단일 구현은 ticket-loop.js 의 window.KPInstallReward */
  function grantInstallReward(source) {
    if (window.KPInstallReward && window.KPInstallReward.grant) { try { return window.KPInstallReward.grant(source || 'game'); } catch (eIR) {} }
    return false;
  }
  function grantInstallRewardLegacy(source) {
    var had = jget(K_REWARD);
    if (had && had.claimed) { showRewardCard(had, true); return; }
    var src = source || 'game';
    var rec = { claimed: true, at: Date.now(), pass: 10, tickets: (src === 'book' ? 3 : 2), source: src };   /* 책 설치 보상 = 열람권 3장 */
    rec.pass = (src === 'book') ? 0 : 10;
    jset(K_REWARD, rec);
    /* 프리패스: KP.gate 와 공용 */
    if (rec.pass > 0) {
      var p = jget(K_PASS) || { left: 0, at: Date.now() };
      jset(K_PASS, { left: Math.max(0, Number(p.left) || 0) + rec.pass, at: Date.now() });
    }
    /* 책 무료 열람권: korenart.kr 스토어 공용 키(korenart_pickle_bonus_v1)에 가산 */
    addBookTickets(rec.tickets);
    /* 회원 토큰 있으면 서버 DB에도 기록 */
    try {
      var tk = (KP.gate && KP.gate.token) ? KP.gate.token() : '';
      if (tk) fetch('https://korenart-reviews-api.korenart2030.workers.dev/api/member', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'play_unlock', token: tk, method: 'app_install', game_id: '', lang: KP.lang }) }).catch(function () {});
    } catch (e) {}
    KP.track('install_reward_granted', { pass: rec.pass, tickets: rec.tickets, source: rec.source });
    KP.toast(KP.t('installRewardToast'));
    try { if (KP.refreshKeepBar) KP.refreshKeepBar(); } catch (e) {}
    showRewardCard(rec, false);
  }
  function showRewardCard(rec, already) {
    if (rewardModal && rewardModal.parentNode) rewardModal.parentNode.removeChild(rewardModal);
    var box = KP.h('div', { class: 'gate__box pmodal__box', role: 'dialog', 'aria-modal': 'true' });
    box.appendChild(KP.h('button', { class: 'gate__x', type: 'button', 'aria-label': KP.t('installRewardClose'), onclick: closeReward }, '✕'));
    box.appendChild(KP.h('h2', { class: 'gate__h', text: KP.t('installRewardTitle') }));
    box.appendChild(KP.h('p', { class: 'gate__sub', text: KP.t('installRewardSub') }));
    box.appendChild(KP.h('ul', { class: 'pwa-rewards', 'data-pwa-rewards': '1' }, [
      KP.h('li', { class: 'pwa-rewards__item', text: KP.t('installRewardLine1') }),
      KP.h('li', { class: 'pwa-rewards__item', text: KP.t('installRewardLine2') })
    ]));
    box.appendChild(KP.h('p', { class: 'gate__fm', text: KP.t('freeMapNote') }));
    if (!(KP.gate && KP.gate.isRegistered())) {
      box.appendChild(KP.h('button', { class: 'btn btn--gold pwa-install-cta', type: 'button', 'data-kn-reward-keep': '1', onclick: function () { closeReward(); if (KP.gate) KP.gate.openEmailKeep(); } }, KP.t('installRewardKeep')));
      box.appendChild(KP.h('div', { class: 'pwa-find', text: KP.t('gateKeepHint') }));
    }
    box.appendChild(KP.h('button', { class: 'btn btn--ghost gate__later', type: 'button', 'data-kn-reward-close': '1', onclick: closeReward }, KP.t('installRewardClose')));
    rewardModal = KP.h('div', { id: 'kp-install-reward', class: 'gate pmodal', 'data-pwa-reward': already ? 'already' : 'new' }, box);
    document.body.appendChild(rewardModal);
    try { document.body.classList.add('gate-open'); } catch (e) {}
  }
  function closeReward() {
    if (rewardModal && rewardModal.parentNode) rewardModal.parentNode.removeChild(rewardModal);
    rewardModal = null;
    if (!modal) { try { document.body.classList.remove('gate-open'); } catch (e) {} }
  }

  /* ---------- ?install=1 (Chrome Intent 진입): 설치 배너/버튼 강조 + 자동으로 설치 안내 ---------- */
  var wantInstall = false, promoShown = false;
  function doInstallPromo() {
    if (promoShown || alreadyInstalled()) return;
    /* 2026-12-22 — korenart.kr(마스터 프레임이 있는 페이지)에서는 ?install=1 설치 모달을 마스터 프레임이 띄운다.
       여기서는 설치 모달을 띄우거나 URL 쿼리를 지우지 않는다(스크립트 로드 순서와 무관하게 호스트로 판단). */
    if (IS_KORENART_HOST || window.KORENART_MASTER_FRAME) { wantInstall = false; return; }
    promoShown = true; wantInstall = false;
    var b = document.getElementById('pwa-install-btn');
    if (b) { b.hidden = false; b.classList.add('pwa-install-glow'); }
    try { if (history.replaceState) history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
    if (!modal && !rewardModal) openModal(deferred ? 'prompt' : (isIos ? 'ios' : (androidBranch() ? 'android' : 'fallback')));
  }
  try { wantInstall = /(?:[?&])install=1(?:&|$)/.test(location.search || ''); } catch (e) {}
  if (IS_KORENART_HOST) wantInstall = false;   /* korenart.kr 의 ?install=1 은 마스터 프레임 설치 모달이 담당 */
  /* 2026-12-22 — korenart.kr(마스터 프레임이 있는 페이지)에서는 ?install=1 설치 모달을 마스터 프레임이 띄운다.
     여기서는 같은 URL 의 install=1 을 가로채지 않는다 (URL 쿼리 유지 · 중복 모달 방지). */
  if (wantInstall) {
    setTimeout(function () {
      if (window.KORENART_MASTER_FRAME) {
        wantInstall = false;
        try { var _hb2 = document.getElementById('pwa-install-btn'); if (_hb2) _hb2.hidden = true; } catch (e) {}
      }
    }, 0);
  }
  if (wantInstall && !alreadyInstalled()) {
    var _ib = document.getElementById('pwa-install-btn');
    if (_ib) { _ib.hidden = false; _ib.classList.add('pwa-install-glow'); }
    setTimeout(function () { if (wantInstall) doInstallPromo(); }, 1600);   /* beforeinstallprompt 가 늦게 와도 1.6s 안에 잡힘 */
  } else if (wantInstall) {
    try { var _hb = document.getElementById('pwa-install-btn'); if (_hb) _hb.hidden = true; } catch (e) {}
  }

  /* ---------- 트리거 ---------- */
  /* 게임 1판/스테이지/퀴즈 완료 직후 (core.js·quiz.js): 결과 화면에서만, 2판째부터 */
  function onRoundComplete() {
    var n = rounds() + 1;
    setLs(K_CNT, String(n));
    if (alreadyInstalled()) return;
    if (n < 2 || !eligible()) return;
    setTimeout(function () { if (eligible() && !document.getElementById('kp-gate') && !rewardModal) openModal(); }, 800);
  }
  /* 책(korenart.kr 스토어·리더) 연동 훅: 화면 열람 1회마다 호출 → 6번째에 부드러운 배너 1회 제안 */
  function bookView() {
    var v = (parseInt(ls(K_BOOKVIEW) || '0', 10) || 0) + 1;
    setLs(K_BOOKVIEW, String(v));
    if (alreadyInstalled() || modal || rewardModal) return;
    if (v !== 6) return;                                  /* 5~6화면 열람 시점 1회 */
    if (ls(K_BOOKOFFER) === '1') return;
    setLs(K_BOOKOFFER, '1');
    setTimeout(function () { if (!document.getElementById('kp-gate')) openModal('book'); }, 600);
  }

  KP.pwa = {
    onRoundComplete: onRoundComplete, bookView: bookView, openModal: openModal, closeModal: closeModal,
    eligible: eligible, isIos: isIos, isStandalone: function () { return mqStandalone(); }, isAppContext: isAppContext, hasPrompt: function () { return !!deferred; },
    branch: function () { return deferred ? 'prompt' : (isIos ? 'ios' : (androidBranch() ? 'android' : 'fallback')); }, intentUrl: chromeIntentUrl, isNaverApp: function () { return isNaverApp; }, isAndroid: function () { return isAndroid; },
    grantInstallReward: grantInstallReward, rounds: rounds
  };
  /* korenart.kr 스토어 페이지에서 호출할 공용 훅 (향후 연동) */
  window.GameokPWA = window.GameokPWA || {};
  window.GameokPWA.round = onRoundComplete;
  window.GameokPWA.bookView = bookView;
  window.GameokPWA.openInstall = openModal;
  window.GameokPWA.grantInstallReward = grantInstallReward;

  var t0 = setInterval(function () {
    var b = document.getElementById('pwa-install-btn');
    if (!b) return;
    clearInterval(t0);
    b.addEventListener('click', function () { openModal(); });
    showTopInstallBtn();
  }, 150);
  setTimeout(function () { clearInterval(t0); }, 4000);
})();
