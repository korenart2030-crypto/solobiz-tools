/* ============================================================
   GAMEOK — 뒤로가기 종료 확인 가드 (PWA standalone · ?app=store 전용)
   exit-guard.js · 2026-12-22 · 7개 언어 ko/en/ja/zh/de/fr/es
   ------------------------------------------------------------
   · 일반 브라우저(standalone 아님 · app=store 아님)에서는 아무 것도 하지 않는다.
   · 설치 앱(PWA standalone) / 스토어 앱(?app=store)에서만 동작한다:
       - 게임뷰·모달·결과 화면 등이 열려 있으면 기존처럼 그것부터 닫는다.
       - 허브/운세/뇌나이/지원금/타로의 메인 첫 화면에서 뒤로가기를 누르면
         history.pushState + popstate 가드로 "앱을 종료하시겠습니까?" 확인 모달을 띄운다.
         [취소] → 가드 복원 후 앱에 머무름 · [종료] → 실제로 빠져나간다.
   ============================================================ */
(function () {
  'use strict';
  if (window.__gameokExitGuard) return;
  /* WAVE14-EXITGUARD-OFF (#73023): 네이티브 앱 출시 전까지 PWA 종료 확인 가드·모달 완전 no-op (뒤로가기 100% 순정) */
  try { window.__gameokExitGuard = { active: true, disabled: true, exitingNow: false, standalone: false, appStore: false, isGuardPushed: function () { return false; }, isActivated: function () { return false; }, depth: function () { return 0; }, hasGuardState: function () { return false; }, doc: function () { return ''; }, stackLen: function () { return 0; }, rearm: function () {}, onPageShow: function () {}, isModalOpen: function () { return false; }, isExiting: function () { return false; }, isExitNow: function () { return false; }, showModal: function () {}, hideModal: function () {}, cancel: function () {}, exit: function () {}, baseIdx: function () { return 0; }, curIdx: function () { return 0; }, exitNowStep: function () {} }; } catch (e) {}
  return;

  var standalone = false;
  try { standalone = !!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches); } catch (e) {}
  if (!standalone && window.navigator && window.navigator.standalone === true) standalone = true;
  var appStore = false;
  try { appStore = new URLSearchParams(location.search).get('app') === 'store'; } catch (e) {}
  var active = !!(standalone || appStore);
  if (!active) return;
  /* 2026-12-23 — 이 파일(exit-guard.js)을 유일한 뒤로가기 가드로 통일한다.
     · 같은 페이지에 sub-modal*.js 의 옛 종료 가드(kp-exit-guard)가 함께 살아 있으면
       뒤로가기 때 두 가드가 동시에 popstate 를 처리해 "앱을 종료하시겠습니까?" 모달이 번쩍이고 사라지는(깜빡임) 버그가 있었다.
     · exit-guard.js 가 먼저 실행되는 페이지(뒤에 defer 로 sub-modal 이 로드)에서도 옛 가드가 아예 켜지지 않도록
       이 플래그를 전역에 세운다. sub-modal 쪽은 이 플래그를 보고 자기 가드를 바로 끈다.
     · 반대 순서(옛 가드가 먼저 켜진 경우)도 disable() 로 끈다. */
  window.__GAMEOK_EXIT_GUARD_ACTIVE = true;
  function disableOldGuard() {
    try {
      if (window.__korenartExitGuard && typeof window.__korenartExitGuard.disable === 'function') {
        window.__korenartExitGuard.disable();
      }
    } catch (eDis) {}
  }
  disableOldGuard();
  try {
    document.addEventListener('DOMContentLoaded', disableOldGuard);
    window.addEventListener('load', disableOldGuard);
    window.addEventListener('pageshow', disableOldGuard);
  } catch (eDis2) {}

  var TXT = {
    ko: { title: '앱을 종료하시겠습니까?', cancel: '취소', exit: '종료' },
    en: { title: 'Exit the app?', cancel: 'Cancel', exit: 'Exit' },
    ja: { title: 'アプリを終了しますか？', cancel: 'キャンセル', exit: '終了' },
    zh: { title: '確定要退出應用程式嗎？', cancel: '取消', exit: '退出' },
    de: { title: 'App beenden?', cancel: 'Abbrechen', exit: 'Beenden' },
    fr: { title: "Quitter l'application ?", cancel: 'Annuler', exit: 'Quitter' },
    es: { title: '¿Salir de la aplicación?', cancel: 'Cancelar', exit: 'Salir' }
  };

  function detectLang() {
    var h = '';
    try { h = String(document.documentElement.getAttribute('lang') || '').toLowerCase(); } catch (e) {}
    if (h.indexOf('ko') === 0 || h.indexOf('kr') === 0) return 'ko';
    if (h.indexOf('ja') === 0 || h === 'jp') return 'ja';
    if (h.indexOf('zh') === 0 || h === 'tw') return 'zh';
    if (h.indexOf('de') === 0) return 'de';
    if (h.indexOf('fr') === 0) return 'fr';
    if (h.indexOf('es') === 0) return 'es';
    if (h.indexOf('en') === 0) return 'en';
    var m = '';
    try { m = String(location.pathname || '').match(/\/(ko|en|ja|zh|de|fr|es)(?:\/|$)/i); } catch (e) {}
    if (m) return m[1].toLowerCase();
    return 'en';
  }

  var lang = detectLang();
  var T = TXT[lang] || TXT.en;
  var S = {
    standalone: standalone,
    appStore: appStore,
    guard: false,
    activated: false,   /* 첫 사용자 제스처(포인터·터치·키) 이후 true */
    depth: 0,           /* 현재 문서에서 쌓인 가드 히스토리 엔트리 수 */
    exiting: false,
    modal: null,
    modalOpen: false,
    shownAt: 0,
    lastFocus: null
  };

  /* 2026-12-24 (#71153 P1) — 뒤로가기 종료 확인 '종료' 클릭 후에도 앱이 닫히지 않던 버그 수정.
     · doExit(): 클릭 핸들러 안에서 동기 처리 — window.close() 실패 시 kp_exit_now(5초 유효)를 남기고
       앱 세션 내 현재 가드 엔트리 인덱스(BASE_IDX + 1)만큼 동기 history.go(-totalBackSteps).
     · 로드·pageshow·popstate 최상단에서 kp_exit_now 가 유효하면 가드 pushState 금지 + 즉시 history.back() 이탈.
     · 앱 세션 안에서 현재 엔트리의 인덱스(첫 진입 화면 = 0)를 kp_cur_entry_idx_v1 로 추적한다. */
  var K_EXIT_NOW = 'kp_exit_now';
  var K_CUR_IDX = 'kp_cur_entry_idx_v1';
  var EXIT_NOW_MAX_MS = 5000;
  var BASE_IDX = 0;   /* 이 문서(엔트리)의 앱 세션 내 인덱스. 첫 진입 화면 = 0 */
  function exitNowTs() {
    try { var t = parseInt(sessionStorage.getItem(K_EXIT_NOW) || '0', 10); return isFinite(t) ? t : 0; } catch (e) { return 0; }
  }
  function isExitNow() {
    var t = exitNowTs();
    if (!t) return false;
    if (Date.now() - t > EXIT_NOW_MAX_MS) { try { sessionStorage.removeItem(K_EXIT_NOW); } catch (e) {} return false; }
    return true;
  }
  function clearExitNow() { try { sessionStorage.removeItem(K_EXIT_NOW); } catch (e) {} }
  function readCurIdx() {
    try { var v = parseInt(sessionStorage.getItem(K_CUR_IDX) || '', 10); return (isFinite(v) && v >= 0) ? v : 0; } catch (e) { return 0; }
  }
  function writeCurIdx(n) { try { sessionStorage.setItem(K_CUR_IDX, String(Math.max(0, n | 0))); } catch (e) {} }
  function stampBaseIdx(n) {
    try {
      var st = history.state;
      var o = (st && typeof st === 'object') ? Object.assign({}, st) : {};
      if (o.kBaseIdx === n) return;
      o.kBaseIdx = n;
      history.replaceState(o, '', location.href);
    } catch (e) {}
  }
  function stateIsGuard(st) { try { return !!(st && (st.gkExitGuard || st.pwaGuard)); } catch (e) { return false; } }

  /* kp_exit_now 가 살아 있으면(= 방금 '종료' 확인을 누른 직후) 어떤 가드도 세우지 않고 즉시 앱 밖으로 이탈한다 */
  function exitNowStep() {
    S.exiting = true;
    S.guard = false;
    try { if (S.modalOpen) hideModal(); } catch (e) {}
    try { history.back(); } catch (e) {}
  }
  if (isExitNow()) {
    try {
      window.__gameokExitGuard = {
        active: true, exitingNow: true, standalone: standalone, appStore: appStore, lang: lang, text: T,
        isGuardPushed: function () { return false; }, isActivated: function () { return false; }, depth: function () { return 0; },
        hasGuardState: function () { return false; }, doc: function () { return ''; }, stackLen: function () { return 0; },
        rearm: function () {}, onPageShow: function () {}, isModalOpen: function () { return false; },
        isExiting: function () { return true; }, isExitNow: isExitNow, showModal: function () {}, hideModal: function () {},
        cancel: function () {}, exit: function () {}, baseIdx: function () { return 0; }, curIdx: readCurIdx
      };
    } catch (e) {}
    try { window.addEventListener('pagehide', function () { clearExitNow(); }); } catch (e) {}
    if (!window.__gameokExitNowHandled) {
      window.__gameokExitNowHandled = true;
      try { history.back(); } catch (e) {}
    }
    return;
  }

  /* ---------- 문서 스택(같은 앱 안에서 몇 번째 페이지인지) ----------
     뒤로가기가 '앱 종료'인지 '이전 인앱 페이지로 돌아가기'인지 구분한다.
     · sub-modal*.js 의 옛 가드와 같은 저장소 키(korenart_app_stack_v1 · korenart_left_doc_v1)를 쓴다.
       (스토어 페이지는 exit-guard 를 로드하지 않으므로 그쪽은 옛 가드가 그대로 같은 스택을 관리) */
  var K_STACK = 'korenart_app_stack_v1';
  var K_LEFT = 'korenart_left_doc_v1';
  var DOC = 'g' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  function readStack() { try { var a = JSON.parse(sessionStorage.getItem(K_STACK) || '[]'); return Object.prototype.toString.call(a) === '[object Array]' ? a : []; } catch (e) { return []; } }
  function writeStack(a) { try { sessionStorage.setItem(K_STACK, JSON.stringify(a)); } catch (e) {} }
  function navType() { try { var e = performance.getEntriesByType && performance.getEntriesByType('navigation'); return (e && e[0] && e[0].type) || 'navigate'; } catch (e) { return 'navigate'; } }
  function syncStackForDoc() {
    var sk = readStack(), idx = -1;
    for (var i = 0; i < sk.length; i++) if (sk[i] && sk[i].doc === DOC) idx = i;
    if (idx >= 0) sk = sk.slice(0, idx + 1);
    else sk.push({ doc: DOC, url: location.pathname + location.search });
    writeStack(sk);
    return sk;
  }
  (function initDocStack() {
    try { sessionStorage.removeItem(K_LEFT); } catch (e) {}
    var st0 = null; try { st0 = history.state; } catch (e) {}
    if (st0 && st0.gkDoc) DOC = st0.gkDoc;
    var nt = navType();
    var url0 = location.pathname + location.search;
    /* 2026-12-24 (#71153) — 이 문서 엔트리의 앱 세션 내 인덱스(첫 진입 화면 = 0)를 먼저 확정한다 */
    var prevIdx0 = readCurIdx();
    var g0 = stateIsGuard(st0);
    if (g0) {
      if (typeof st0.kBaseIdx === 'number') BASE_IDX = st0.kBaseIdx;
      else if (typeof st0.kIdx === 'number') BASE_IDX = Math.max(0, st0.kIdx - 1);
      else if (nt === 'reload') BASE_IDX = Math.max(0, prevIdx0 - 1);
      else BASE_IDX = 0;
    } else if (nt === 'back_forward') {
      BASE_IDX = (st0 && typeof st0.kBaseIdx === 'number') ? st0.kBaseIdx : 0;
    } else if (nt === 'reload') {
      BASE_IDX = (st0 && typeof st0.kBaseIdx === 'number') ? st0.kBaseIdx : prevIdx0;
    } else {
      var sameRef0 = false; try { sameRef0 = !!document.referrer && document.referrer.indexOf(location.origin) === 0; } catch (e) {}
      var stkBefore0 = readStack();
      BASE_IDX = (stkBefore0.length > 0 && sameRef0) ? (prevIdx0 + 1) : 0;
    }
    writeCurIdx(g0 ? BASE_IDX + 1 : BASE_IDX);
    stampBaseIdx(BASE_IDX);
    if (nt === 'back_forward') {
      if (st0 && st0.gkDoc) { syncStackForDoc(); }
      else {
        /* 2026-12-23 — 뒤로 돌아온 도착: 같은 URL 항목이 스택에 이미 있으면 거기까지 자르고(중복 누적 방지),
           없으면(이전 페이지가 popstate 없이 문서째 되돌아간 경우) 마지막 항목을 현재 문서로 교체한다 */
        var sk = readStack(), hit = -1;
        for (var bi = sk.length - 1; bi >= 0; bi--) if (sk[bi] && sk[bi].url === url0) { hit = bi; break; }
        if (hit >= 0) { sk = sk.slice(0, hit + 1); sk[hit].doc = DOC; }
        else if (sk.length) sk[sk.length - 1] = { doc: DOC, url: url0 };
        else sk.push({ doc: DOC, url: url0 });
        writeStack(sk);
      }
    } else if (nt === 'reload') {
      if (!(st0 && st0.gkDoc)) {
        var rs = readStack();
        if (!rs.length) { rs.push({ doc: DOC, url: url0 }); writeStack(rs); }
      }
    } else {
      var s0 = readStack();
      var last0 = s0.length ? s0[s0.length - 1] : null;
      /* 2026-12-23 — 같은 URL 로 되돌아온 경우(뒤로가기 뒤 재로드 등) 스택에 같은 항목을 또 쌓지 않는다(중복 → 뒤로가기 1칸 소실) */
      if (last0 && last0.url === url0) { last0.doc = DOC; }
      else s0.push({ doc: DOC, url: url0 });
      writeStack(s0);
    }
  })();

  function injectCss() {
    if (document.getElementById('gk-exit-guard-css')) return;
    var st = document.createElement('style');
    st.id = 'gk-exit-guard-css';
    st.textContent = [
      '#gk-exit-guard{position:fixed;left:0;right:0;top:0;bottom:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(7,18,15,.66);-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR","Noto Sans JP","Noto Sans TC","Noto Sans SC",sans-serif}',
      '#gk-exit-guard[hidden]{display:none!important}',
      '#gk-exit-guard .gk-exit__box{box-sizing:border-box;width:100%;max-width:360px;background:#fffdf7;color:#13251f;border-radius:22px;padding:26px 20px 18px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.45);animation:gkExitIn .16s ease-out}',
      '#gk-exit-guard .gk-exit__ico{font-size:36px;line-height:1;margin-bottom:8px}',
      '#gk-exit-guard .gk-exit__title{margin:0 0 20px;font-size:23px;line-height:1.35;font-weight:800;letter-spacing:-.01em;word-break:keep-all}',
      '#gk-exit-guard .gk-exit__btns{display:flex;gap:10px}',
      '#gk-exit-guard .gk-exit__btn{flex:1 1 0;min-height:54px;border-radius:14px;border:2px solid transparent;font-size:20px;font-weight:800;cursor:pointer;font-family:inherit;-webkit-tap-highlight-color:transparent}',
      '#gk-exit-guard .gk-exit__btn:active{transform:scale(.98)}',
      '#gk-exit-guard .gk-exit__btn--cancel{background:#f1ece0;border-color:#d8d0bd;color:#2b3a34}',
      '#gk-exit-guard .gk-exit__btn--confirm{background:#10322b;border-color:#10322b;color:#fff}',
      '@keyframes gkExitIn{from{opacity:0;transform:translateY(8px) scale(.97)}to{opacity:1;transform:none}}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }

  function ensureModal() {
    if (S.modal && S.modal.parentNode) return S.modal;
    injectCss();
    var ov = document.createElement('div');
    ov.id = 'gk-exit-guard';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-labelledby', 'gk-exit-title');
    ov.setAttribute('data-gk-exit-modal', '1');
    ov.hidden = true;
    var box = document.createElement('div');
    box.className = 'gk-exit__box';
    var ico = document.createElement('div');
    ico.className = 'gk-exit__ico';
    ico.setAttribute('aria-hidden', 'true');
    ico.textContent = '⚠️';
    var h = document.createElement('h2');
    h.className = 'gk-exit__title';
    h.id = 'gk-exit-title';
    h.setAttribute('data-gk-exit-title', '1');
    h.textContent = T.title;
    var btns = document.createElement('div');
    btns.className = 'gk-exit__btns';
    var cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'gk-exit__btn gk-exit__btn--cancel';
    cancel.setAttribute('data-gk-exit', 'cancel');
    cancel.textContent = T.cancel;
    cancel.addEventListener('click', onCancel);
    var ok = document.createElement('button');
    ok.type = 'button';
    ok.className = 'gk-exit__btn gk-exit__btn--confirm';
    ok.setAttribute('data-gk-exit', 'confirm');
    ok.textContent = T.exit;
    ok.addEventListener('click', onConfirm);
    btns.appendChild(cancel);
    btns.appendChild(ok);
    box.appendChild(ico);
    box.appendChild(h);
    box.appendChild(btns);
    ov.appendChild(box);
    ov.addEventListener('click', function (ev) { if (ev.target === ov) onCancel(); });
    document.body.appendChild(ov);
    S.modal = ov;
    return ov;
  }

  function showModal() {
    var ov = ensureModal();
    if (ov.parentNode !== document.body) document.body.appendChild(ov);
    S.lastFocus = document.activeElement;
    ov.hidden = false;
    S.modalOpen = true;
    S.shownAt = Date.now();
    try { var c = ov.querySelector('[data-gk-exit="cancel"]'); if (c) c.focus({ preventScroll: true }); } catch (e) {}
    try { document.dispatchEvent(new CustomEvent('gkexit:open', { detail: { lang: lang } })); } catch (e) {}
  }

  function hideModal() {
    if (!S.modal) { S.modalOpen = false; return; }
    S.modal.hidden = true;
    S.modalOpen = false;
    try { if (S.lastFocus && S.lastFocus.focus) S.lastFocus.focus({ preventScroll: true }); } catch (e) {}
    try { document.dispatchEvent(new CustomEvent('gkexit:close')); } catch (e) {}
  }

  /* history.pushState 가드 — 같은 문서에 가드 엔트리를 두 겹 이상 쌓지 않는다 (중복 엔트리 → 뒤로가기 깜빡임 원인) */
  function pushGuard(force) {
    if (S.exiting) return false;
    if (isExitNow()) return false;
    if (S.guard && !force) return false;
    if (stateHasGuard()) { S.guard = true; if (!S.depth) S.depth = 1; writeCurIdx(BASE_IDX + 1); return false; }
    try {
      history.pushState({ gkExitGuard: 1, pwaGuard: 1, gkDoc: DOC, kBaseIdx: BASE_IDX, kIdx: BASE_IDX + 1, t: Date.now() }, '', location.href);
      S.guard = true;
      S.depth = (S.depth || 0) + 1;
      writeCurIdx(BASE_IDX + 1);
      return true;
    } catch (e) { return false; }
  }

  /* 현재 히스토리 엔트리에 가드 state가 살아 있는지 */
  function stateHasGuard() {
    try { var st = history.state; return !!(st && (st.gkExitGuard || st.pwaGuard)); } catch (e) { return false; }
  }

  /* 사용자 제스처(활성화) 시 가드 재무장
     — Android Chrome PWA(standalone)는 사용자 활성화(User Activation) 전에 쌓은 pushState 엔트리를
       뒤로가기에서 건너뛰고 앱을 바로 종료한다.
     — 첫 제스처(pointerdown/touchstart/keydown) 때 활성화된 가드 엔트리를 하나 더 밀어 넣고,
       이후에도 state가 사라졌거나 한 번 소비됐으면 즉시 다시 민다.
     — 다른 HTML 페이지(/tarot/·/fortune/ 등)에서 back으로 돌아온 뒤에도 pageshow에서 재무장한다. */
  function ensureGuardFromGesture() {
    if (S.exiting || isExitNow()) return;
    var has = stateHasGuard();
    if (!S.activated) {
      S.activated = true;
      S.guard = has;
      if (has) {
        /* 이미 가드 엔트리 위에 있다 — 새 엔트리를 또 쌓지 않고(깜빡임 원인) 지금 엔트리를 활성화된 가드로 교체만 한다 */
        try { history.replaceState({ gkExitGuard: 1, pwaGuard: 1, gkDoc: DOC, kBaseIdx: BASE_IDX, kIdx: BASE_IDX + 1, t: Date.now() }, '', location.href); } catch (e) {}
        writeCurIdx(BASE_IDX + 1);
      } else {
        pushGuard(true);
      }
      return;
    }
    if (!has || !S.guard) { S.guard = false; pushGuard(true); }
  }

  /* pageshow(bfcache 복귀 e.persisted 포함) — 다른 페이지에서 back으로 돌아온 직후 가드 살아 있게 */
  function onPageShow() {
    if (isExitNow()) { exitNowStep(); return; }
    if (S.exiting || S.modalOpen) return;
    try {
      if ((sessionStorage.getItem(K_LEFT) || '') === DOC) {
        sessionStorage.removeItem(K_LEFT);
        syncStackForDoc();            /* 다른 페이지에서 이 문서로 돌아온 도착 — 종료 의사가 아니다 */
      }
    } catch (e) {}
    if (!stateHasGuard()) { S.guard = false; writeCurIdx(BASE_IDX); pushGuard(true); }
    else { S.guard = true; writeCurIdx(BASE_IDX + 1); }
  }

  function onCancel() {
    hideModal();
    if (!stateHasGuard()) S.guard = false;   /* 소비됐으면 반드시 다시 민다 */
    pushGuard();
  }

  function onConfirm() {
    hideModal();
    doExit();
  }

  /* [종료] 실제로 빠져나가기 — 2026-12-24 (#71153 P1)
     이전: setTimeout(30) 뒤 history.go(-(depth+1)) → 가드 엔트리 1개 + 문서 1개만 세어,
           여러 페이지를 거쳐 온 뒤에는 앱 밖이 아니라 직전 내부 페이지로 돌아가 앱이 닫히지 않았다.
     이제: 클릭 핸들러 안에서 동기로 처리 — window.close() 시도 → 실패 시 kp_exit_now(5초) 설정 후
           앱 세션 내 현재 가드 엔트리 인덱스(BASE_IDX + 1)만큼 동기 history.go(-totalBackSteps) 로
           첫 진입 화면까지 되감는다. 그 화면의 popstate 가 플래그를 보고 가드 없이 history.back() 으로 앱 밖으로 이탈한다. */
  var exitSteps = 0;
  function scheduleExitStep() {
    if (exitSteps++ > 16) return;
    setTimeout(function () { try { history.back(); } catch (e) {} }, 30);
  }
  function doExit() {
    S.exiting = true;
    S.guard = false;
    var closed = false;
    try { window.close(); closed = !!window.closed; } catch (e) {}
    if (closed) { clearExitNow(); S.depth = 0; return; }
    try { sessionStorage.setItem(K_EXIT_NOW, String(Date.now())); } catch (e) {}
    var totalBackSteps = BASE_IDX + 1;
    S.depth = 0;
    try { history.go(-Math.max(1, totalBackSteps)); }
    catch (e) { try { history.back(); } catch (e2) {} }
  }

  function isVisible(el) {
    if (!el) return false;
    try { if (el.hidden) return false; } catch (e) {}
    try { if (el.getClientRects().length === 0) return false; } catch (e) {}
    return true;
  }

  function clickDialogClose(d) {
    var sel = '.gate__x, .gate__later, [data-close], .roommodal__x, .roommodal__close, .ksm-close, [data-ksm="close"], button[aria-label="Close"], button[aria-label="닫기"]';
    var btn = d.querySelector(sel);
    if (btn && isVisible(btn)) { btn.click(); return true; }
    return false;
  }

  /* 구독/결제 팝업(sub-modal) — 허브·서브앱 공용 */
  function handleKsmOverlay() {
    var ksm = document.querySelector('.ksm-overlay.ksm-open');
    if (!ksm) return false;
    try { if (window.KORENART_SUB_MODAL && window.KORENART_SUB_MODAL.close) window.KORENART_SUB_MODAL.close(); } catch (e) {}
    if (document.querySelector('.ksm-overlay.ksm-open')) {
      var kc = ksm.querySelector('[data-ksm="close"], .ksm-close');
      if (kc) kc.click(); else ksm.hidden = true;
    }
    return true;
  }

  /* 허브(게임 놀이터) — 열려 있는 게임뷰·모달·상세 화면부터 닫는다 */
  function handleHubUi() {
    var doc = document;
    /* ① 잠금/이메일 안내 모달 */
    var gate = doc.getElementById('kp-gate');
    if (gate) {
      try { if (window.KP.gate && KP.gate.finish) KP.gate.finish(false); } catch (e) {}
      if (doc.getElementById('kp-gate')) {
        var gb = gate.querySelector('.gate__later, .gate__x');
        if (gb) gb.click(); else if (gate.parentNode) gate.parentNode.removeChild(gate);
      }
      return true;
    }
    /* ② 앱 설치 / 설치 보상 모달 */
    var inst = doc.getElementById('kp-install');
    if (inst) {
      try { if (window.KP.pwa && KP.pwa.closeModal) KP.pwa.closeModal(); } catch (e) {}
      if (doc.getElementById('kp-install')) {
        var ib = inst.querySelector('.gate__later, .gate__x');
        if (ib) ib.click(); else if (inst.parentNode) inst.parentNode.removeChild(inst);
      }
      return true;
    }
    var rew = doc.getElementById('kp-install-reward');
    if (rew) {
      var rb = rew.querySelector('[data-kn-reward-close], .gate__x');
      if (rb) rb.click(); else if (rew.parentNode) rew.parentNode.removeChild(rew);
      return true;
    }
    /* ③ 큰판 / 올인 / 1:1 초대 참가 모달 */
    var room = doc.querySelector('#kp-room-modal, #kp-allin-modal, #kp-duel-join');
    if (room) {
      var rc = room.querySelector('.roommodal__close, .roommodal__x');
      if (rc) rc.click(); else if (room.parentNode) room.parentNode.removeChild(room);
      return true;
    }
    /* ④ 그 밖의 화면 대화상자(게임뷰 내부 제외) */
    var dlgs = doc.querySelectorAll('[role="dialog"][aria-modal="true"]');
    for (var i = 0; i < dlgs.length; i++) {
      var d = dlgs[i];
      if (d.id === 'gk-exit-guard') continue;
      if (d.closest && d.closest('#gameview')) continue;
      if (!isVisible(d)) continue;
      if (clickDialogClose(d)) return true;
    }
    /* ⑤ 게임뷰(게임·오늘의 1문제·퀴즈) → 닫기 (직전 급수 선택/허브로) */
    var gv = doc.getElementById('gameview');
    if (gv && !gv.hidden) {
      if (window.KP.exitGame) { KP.exitGame(); return true; }
      gv.hidden = true;
      return true;
    }
    /* ⑥ 급수 선택(상세) 화면 → 허브로 (본문 detail-open 클래스로 판정 — #gamedetail 은 첫 로드 때 hidden 속성이 없음) */
    var detailOpen = false;
    try { detailOpen = document.body.classList.contains('detail-open'); } catch (e) {}
    if (detailOpen) {
      if (window.KP.showHub) { KP.showHub(); return true; }
      var gdEl = doc.getElementById('gamedetail'); if (gdEl) gdEl.hidden = true;
      return true;
    }
    return false;
  }

  /* 바이럴 4종(운세·뇌나이·지원금·타로) — 결과/진행 화면부터 이전 화면으로 되돌린다 */
  function handleSubAppUi() {
    var doc = document;
    /* 운세(fortune): 결과 리포트 → 입력 첫 화면 */
    var frep = doc.getElementById('report');
    if (frep && !frep.hidden && doc.getElementById('fortune-form')) {
      frep.hidden = true;
      try { window.scrollTo(0, 0); } catch (e) {}
      return true;
    }
    /* 뇌나이(brain): 검사/결과 화면 → 시작(랜딩) 화면 */
    if (window.__brainAge && typeof window.__brainAge.toLanding === 'function') {
      var bstage = doc.getElementById('screen-stage');
      var brep = doc.getElementById('screen-report');
      if ((bstage && !bstage.hidden) || (brep && !brep.hidden)) {
        window.__brainAge.toLanding();
        try { window.scrollTo(0, 0); } catch (e) {}
        return true;
      }
    }
    /* 지원금(benefit): 결과 → 진단 처음 / 단계 → 이전 단계 */
    var wiz = doc.getElementById('wizard');
    if (wiz) {
      var breport = doc.getElementById('report');
      if (breport && !breport.hidden) {
        var rs = doc.getElementById('repRestart');
        if (rs) { rs.click(); return true; }
        breport.hidden = true;
        wiz.hidden = false;
        var wprev2 = doc.getElementById('wzPrev'); if (wprev2) wprev2.click();
        return true;
      }
      if (wiz && !wiz.hidden) {
        var prev = doc.getElementById('wzPrev');
        if (prev && !prev.hidden && prev.style.display !== 'none') { prev.click(); return true; }
      }
    }
    /* 타로(tarot): 리포트 → 주제 선택 / 카드 뽑기 → 주제 선택 / 꿈해몽 결과 → 꿈 목록 */
    var trep = doc.getElementById('tarot-report');
    if (trep && !trep.hidden) {
      var rd = doc.getElementById('btn-redraw');
      if (rd) { rd.click(); return true; }
    }
    var backTopic = doc.querySelector('#tarot-flow #btn-back-topic');
    if (backTopic && isVisible(backTopic)) { backTopic.click(); return true; }
    var drep = doc.getElementById('dream-report');
    if (drep && !drep.hidden) {
      var db = doc.getElementById('btn-dream-back');
      if (db) { db.click(); return true; }
    }
    return false;
  }

  function handleOpenUi() {
    if (handleKsmOverlay()) return true;
    if (document.getElementById('hub') && window.KP) return handleHubUi();
    return handleSubAppUi();
  }

  function onPopState() {
    if (isExitNow()) { exitNowStep(); return; }      /* 2026-12-24 (#71153) — '종료' 확인 직후: 가드를 다시 세우지 않고 즉시 이탈 */
    if (S.exiting) { scheduleExitStep(); return; }   /* 종료 진행 중: 가드 엔트리가 남아 있으면 계속 되감는다(reload 후 depth 불일치 대비) */
    /* 다른 페이지에서 back 으로 이 문서에 돌아온 도착 순간 — 종료 의사가 아니다 */
    var leftFlag = '';
    try { leftFlag = sessionStorage.getItem(K_LEFT) || ''; } catch (e) {}
    if (leftFlag === DOC) {
      try { sessionStorage.removeItem(K_LEFT); } catch (e) {}
      syncStackForDoc();
      S.guard = stateHasGuard();
      S.depth = S.guard ? 1 : 0;
      writeCurIdx(S.guard ? BASE_IDX + 1 : BASE_IDX);
      if (!stateHasGuard()) pushGuard(true);
      return;
    }
    S.guard = false;
    S.depth = 0;
    writeCurIdx(BASE_IDX);
    /* 확인 모달이 열려 있을 때 뒤로가기 → 취소(앱에 머무름)
       · 모달이 막 뜬 직후 350ms 안의 연속 popstate 는 같은 뒤로가기 버튼의 중복 이벤트로 보고 무시한다 (깜박임 방지) */
    if (S.modalOpen) {
      if (Date.now() - (S.shownAt || 0) < 350) { pushGuard(); return; }
      hideModal(); pushGuard(); return;
    }
    var handled = false;
    try { handled = handleOpenUi(); } catch (e) { handled = false; }
    if (handled) { pushGuard(); return; }
    /* 이전 인앱 페이지(문서)가 스택에 남아 있으면 → 앱 종료 모달 대신 그 화면으로 돌아간다 */
    var sk = syncStackForDoc();
    if (sk.length > 1) {
      sk.pop(); writeStack(sk);
      setTimeout(function () { try { history.back(); } catch (e) {} }, 10);
      return;
    }
    /* 메인 첫 화면 → 종료 확인 모달 + 가드 복원 (뒤로가기를 또 누르면 취소로 처리) */
    showModal();
    pushGuard();
  }

  try {
    document.documentElement.setAttribute('data-gk-exit-guard', standalone ? 'standalone' : 'app');
  } catch (e) {}

  try {
    window.addEventListener('pagehide', function () {
      try {
        if (S.exiting) clearExitNow();                 /* 앱 밖으로 빠져나가는 pagehide — 종료 플래그 자동 해제 */
        else sessionStorage.setItem(K_LEFT, DOC);
      } catch (e) {}
    });
  } catch (e) {}
  window.addEventListener('popstate', onPopState);
  window.addEventListener('pageshow', onPageShow);
  /* 첫 제스처·이후 제스처 모두 가드 재무장(포인터·터치·키·마우스) */
  try {
    ['pointerdown', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) {
      try { document.addEventListener(ev, ensureGuardFromGesture, { passive: true, capture: true }); }
      catch (e) { try { document.addEventListener(ev, ensureGuardFromGesture, true); } catch (e2) {} }
    });
  } catch (e) {}

  /* 노출(검증용) */
  window.__gameokExitGuard = {
    active: true,
    standalone: standalone,
    appStore: appStore,
    lang: lang,
    text: T,
    isGuardPushed: function () { return !!S.guard; },
    isActivated: function () { return !!S.activated; },
    depth: function () { return S.depth || 0; },
    hasGuardState: stateHasGuard,
    doc: function () { return DOC; },
    stackLen: function () { return readStack().length; },
    rearm: ensureGuardFromGesture,
    onPageShow: onPageShow,
    isModalOpen: function () { return !!S.modalOpen; },
    isExiting: function () { return !!S.exiting; },
    showModal: showModal,
    hideModal: hideModal,
    cancel: onCancel,
    exit: onConfirm,
    isExitNow: isExitNow,
    exitNowTs: exitNowTs,
    baseIdx: function () { return BASE_IDX; },
    curIdx: readCurIdx,
    exitNowStep: exitNowStep
  };

  pushGuard();
})();
