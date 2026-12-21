/* GAMEOK+ PWA — 서비스워커 등록 + 비방해 설치 유도(2판 완료 결과 화면 · 4판 쿨다운) + 설치 즉시 보상 + iOS 3단계 그림 가이드 2026-12-21
   + 2026-12-22 홈화면 설치 앱(standalone) 메인 첫 화면 뒤로가기 종료 확인 모달(4개국 ko/en/ja/zh) */
(function () {
  'use strict';
  var KP = window.KP;
  if (!KP) return;
  var K_CNT = 'knplay_rounds_v1', K_COOLDOWN = 'knplay_install_cooldown_v1', K_INSTALLED = 'knplay_installed_v1';
  var K_REWARD = 'knplay_install_reward_v1', K_BOOKVIEW = 'knplay_bookviews_v1', K_BOOKOFFER = 'knplay_book_offer_v1';
  var K_PICKLE = 'korenart_pickle_bonus_v1';          /* korenart.kr 스토어와 공용: {remaining, at} (30일 보존) */
  var K_PASS = 'knplay_allgames_pass_v1';             /* KP.gate 와 공용: {left, at} — 전 게임 N판 프리패스 */
  var COOLDOWN_ROUNDS = 4;                            /* '나중에' 닫기 후 4판 동안 다시 띄우지 않음 */
  var deferred = null, modal = null, rewardModal = null, shownThisSession = false;
  var ua = navigator.userAgent || '';
  var isIos = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isStandalone = false;
  try { isStandalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; } catch (e) {}

  function ls(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function setLs(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function jget(k) { try { return JSON.parse(ls(k) || 'null'); } catch (e) { return null; } }
  function jset(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }

  /* ---------- 서비스 워커 등록 (../sw.js, scope ../) ---------- */
  try {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        try { navigator.serviceWorker.register('../sw.js', { scope: '../', updateViaCache: 'none' }).then(function (reg) { try { reg.update(); } catch (e1) {} }).catch(function () {}); } catch (e) {}
      });
    }
  } catch (e) {}

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    showTopInstallBtn();
  });
  window.addEventListener('appinstalled', function () {
    deferred = null;
    setLs(K_INSTALLED, '1');
    KP.track('pwa_installed', {});
    closeModal();
    showTopInstallBtn();
    grantInstallReward();
  });

  function alreadyInstalled() { try { if (window.GAMEOK_APP_MODE === true || document.documentElement.getAttribute('data-app-mode') === 'store') return true; } catch (e) {} return isStandalone || ls(K_INSTALLED) === '1'; }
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
    b.hidden = alreadyInstalled() || !deferred;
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
      '<text x="165" y="45" text-anchor="middle" font-size="15" font-weight="800" fill="var(--muted)">korenart.kr/play</text>' +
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
    shownThisSession = true;
    var branch = branchOverride || (deferred ? 'prompt' : (isIos ? 'ios' : 'fallback'));
    var box = KP.h('div', { class: 'gate__box pmodal__box', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pwa-modal-title' });
    box.appendChild(KP.h('button', { class: 'gate__x', type: 'button', 'aria-label': KP.t('gateClose'), onclick: dismiss }, '✕'));
    if (branch === 'book') {
      box.appendChild(KP.h('h2', { class: 'gate__h', id: 'pwa-modal-title', text: KP.t('bookBannerTitle') }));
      box.appendChild(KP.h('p', { class: 'gate__sub', text: KP.t('bookBannerSub') }));
    } else {
      box.appendChild(KP.h('h2', { class: 'gate__h', id: 'pwa-modal-title', text: KP.t('installTitle') }));
      box.appendChild(KP.h('p', { class: 'gate__sub', text: KP.t('installSub') }));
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
              if (ch && ch.outcome === 'accepted') { setLs(K_INSTALLED, '1'); closeModal(); grantInstallReward('book'); }
              else dismiss();
            });
          } catch (e) { closeModal(); }
        } else if (isIos) { openModal('ios'); }
        else { openModal('fallback'); }
      });
      box.appendChild(bbtn);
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
    var o = jget(K_PICKLE) || { remaining: 0, at: Date.now() };
    if (typeof o === 'number') o = { remaining: o, at: Date.now() };
    var cur = (o && typeof o.remaining === 'number') ? o.remaining : 0;
    if (o && o.at && (Date.now() - Number(o.at)) > 30 * 24 * 60 * 60 * 1000) cur = 0;   /* 만료된 옛 보너스는 0부터 */
    jset(K_PICKLE, { remaining: Math.max(0, cur) + n, at: Date.now() });
  }
  function grantInstallReward(source) {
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

  /* ============================================================
     2026-12-22 — 홈화면 설치 앱(PWA standalone)·iOS 홈화면 앱 뒤로가기 종료 확인 모달 (4개국)
     · 일반 브라우저에서는 전혀 동작하지 않는다 (display-mode: standalone || navigator.standalone === true 일 때만).
     · 허브(메인 첫 화면)에서 뒤로가기 → "앱을 종료하시겠습니까?" + [취소] / [종료]
     · 게임뷰·급수(상세) 화면·모달(관문·설치·보상)이 열려 있을 때 → 종료 확인 없이 그 화면만 닫는다.
     ============================================================ */
  var EXIT_TXT = {
    ko: { title: '앱을 종료하시겠습니까?', cancel: '취소', exit: '종료' },
    en: { title: 'Exit the app?', cancel: 'Cancel', exit: 'Exit' },
    ja: { title: 'アプリを終了しますか？', cancel: 'キャンセル', exit: '終了' },
    zh: { title: '確定要退出應用程式嗎？', cancel: '取消', exit: '退出' }
  };
  var exitModal = null, exitLeaving = false;

  function exitTxt() { return EXIT_TXT[KP.lang] || EXIT_TXT.ko; }

  function isMainFirstScreen() {
    try {
      if (document.body.classList.contains('playing')) return false;
      if (document.body.classList.contains('detail-open')) return false;
      if (document.body.classList.contains('gate-open')) return false;
      var gv = document.getElementById('gameview'); if (gv && !gv.hidden) return false;
      if (document.querySelector('.gate, .pmodal, #kp-gate, #kp-install, #kp-install-reward')) return false;
      var hub = document.getElementById('hub'); if (hub && hub.hidden) return false;
      return true;
    } catch (e) { return true; }
  }

  function armExitGuard() {
    if (!isStandalone) return;
    try {
      if (!(history.state && history.state.__kpExitGuard)) history.pushState({ __kpExitGuard: 1 }, '', location.href);
    } catch (e) {}
  }

  function closeExitModal() {
    if (exitModal && exitModal.parentNode) exitModal.parentNode.removeChild(exitModal);
    exitModal = null;
    try { if (!document.querySelector('.gate')) document.body.classList.remove('gate-open'); } catch (e) {}
  }

  function cancelExit() {
    closeExitModal();
    armExitGuard();
  }

  function confirmExit() {
    exitLeaving = true;
    closeExitModal();
    try { window.close(); } catch (e) {}
    try { history.back(); } catch (e) {}
  }

  function showExitModal() {
    if (exitModal) return;
    var T = exitTxt();
    var cancelBtn = KP.h('button', { class: 'btn btn--ghost kp-exit__cancel', type: 'button', 'data-kp-exit-cancel': '1', onclick: cancelExit, style: 'flex:1 1 0;min-height:50px;font-size:16px' }, T.cancel);
    var okBtn = KP.h('button', { class: 'btn btn--primary kp-exit__ok', type: 'button', 'data-kp-exit-ok': '1', onclick: confirmExit, style: 'flex:1 1 0;min-height:50px;font-size:16px' }, T.exit);
    var row = KP.h('div', { class: 'kp-exit__row', 'data-kp-exit-row': '1', style: 'display:flex;gap:8px;margin-top:12px' }, [cancelBtn, okBtn]);
    var box = KP.h('div', { class: 'gate__box pmodal__box', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'kp-exit-title', 'data-kp-exit': '1' }, [
      KP.h('h2', { class: 'gate__h', id: 'kp-exit-title', text: T.title }), row
    ]);
    exitModal = KP.h('div', { id: 'kp-exit-confirm', class: 'gate pmodal', 'data-kp-exit-modal': '1' }, box);
    exitModal.addEventListener('click', function (e) { if (e.target === exitModal) cancelExit(); });
    document.body.appendChild(exitModal);
    try { document.body.classList.add('gate-open'); } catch (e) {}
    try { cancelBtn.focus(); } catch (e) {}
    KP.track('pwa_exit_confirm_view', {});
  }

  /* 뒤로가기 시 열려 있는 모달·게임뷰·급수 화면만 닫기 (허브로 복귀) */
  function closeOpenScreenOnBack() {
    try {
      var gates = document.querySelectorAll('.gate, #kp-gate, #kp-install, #kp-install-reward, .pmodal');
      for (var i = gates.length - 1; i >= 0; i--) {
        var g = gates[i];
        var x = g.querySelector('.gate__later, .gate__x, [data-kn-install-later], [data-kn-reward-close]');
        if (x) { try { x.click(); return; } catch (e) {} }
        if (g.parentNode) { g.parentNode.removeChild(g); try { document.body.classList.remove('gate-open'); } catch (e2) {} return; }
      }
      var gv = document.getElementById('gameview');
      if ((gv && !gv.hidden) || document.body.classList.contains('playing')) {
        if (typeof KP.exitGame === 'function') { try { KP.exitGame(); return; } catch (e3) {} }
      }
      var gd = document.getElementById('gamedetail');
      if (document.body.classList.contains('detail-open') || (gd && !gd.hidden)) { if (typeof KP.showHub === 'function') { try { KP.showHub(); return; } catch (e4) {} } }
    } catch (e) {}
  }

  if (isStandalone) {
    /* 허브 첫 화면일 때만 가드 history 엔트리를 둔다 — 뒤로가기 1회는 종료 확인 모달로 소비 */
    armExitGuard();
    window.addEventListener('popstate', function () {
      if (exitLeaving) {
        /* [종료] 후 2번째 뒤로가기 — 가드 엔트리 밖(앱 종료)으로 실제 이탈 */
        try { history.back(); } catch (e) {}
        return;
      }
      if (!isMainFirstScreen()) { closeOpenScreenOnBack(); armExitGuard(); return; }
      showExitModal();
      armExitGuard();
    });
    window.addEventListener('pageshow', function (ev) { try { if (ev && ev.persisted) armExitGuard(); } catch (e) {} });
  }

  KP.pwa = {
    onRoundComplete: onRoundComplete, bookView: bookView, openModal: openModal, closeModal: closeModal,
    eligible: eligible, isIos: isIos, isStandalone: function () { return isStandalone; }, hasPrompt: function () { return !!deferred; },
    grantInstallReward: grantInstallReward, rounds: rounds,
    showExitConfirm: showExitModal, closeExitConfirm: closeExitModal, isExitConfirmOpen: function () { return !!exitModal; }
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
