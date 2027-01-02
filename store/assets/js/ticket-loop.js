(function(w,d){
  'use strict';
  if(w.KPTicketPet)return;
  var labels={
    ko:["웹에서 전권 무료 보기",'충전','잔고'],
    en:["Read the full book free online",'Added','Balance'],
    ja:["ウェブで全編無料で読む",'チャージ','残高'],
    zh:["線上免費閱讀全書",'已儲值','餘額'],
    de:["Online kostenlos lesen",'Aufgeladen','Guthaben'],
    fr:["Lire tout le livre gratuitement en ligne",'Crédit','Solde'],
    es:["Leer el libro completo gratis en línea",'Recarga','Saldo']
  };
  var active=null;
  function visible(n){return !!(n&&n.isConnected&&n.getClientRects().length&&!n.closest('[hidden]'));}
  function target(){
    var modal=d.querySelector('[data-nyang-exchange-modal],#ktl-modal .ktl-box');
    if(visible(modal)){
      var trigger=modal.querySelector('[data-nyang-exchange],[data-ktl-ex]');
      if(trigger)return [trigger.parentNode,trigger.nextElementSibling];
      return [modal,modal.lastElementChild];
    }
    var game=d.getElementById('gameview');
    if(visible(game))return [game,d.getElementById('gv-stagebar')||game.firstElementChild];
    var hub=d.getElementById('hub');
    if(visible(hub)){
      var hit=d.elementFromPoint(Math.floor(w.innerWidth/2),Math.floor(w.innerHeight*.4));
      while(hit&&hit.parentNode!==hub)hit=hit.parentElement;
      return [hub,hit||hub.firstElementChild];
    }
    return null;
  }
  function decorate(){
    if(d.getElementById('kp-ticket-pet-style'))return;
    var style=d.createElement('style');
    style.id='kp-ticket-pet-style';
    style.textContent=[
      '#kp-ticket-pet{position:static;display:flex;flex:0 0 auto;grid-column:1/-1;align-items:center;gap:10px;box-sizing:border-box;width:100%;max-width:560px;min-width:0;margin:8px auto;padding:10px 12px;border:1px solid #71b8a3;border-radius:16px;background:#effcf6;color:#134735;font:500 16px/1.5 system-ui,sans-serif;text-align:start;overflow-wrap:anywhere;scroll-margin-block:20vh 10vh}',
      '#kp-ticket-pet img{display:block;flex:none;width:clamp(38px,12vw,58px);height:auto;aspect-ratio:1;object-fit:cover;border-radius:50%}',
      '#kp-ticket-pet strong,#kp-ticket-pet span{display:block;color:inherit;font-size:inherit;line-height:inherit}',
      '#kp-ticket-pet div{position:relative;min-width:0;flex:1;border-radius:12px;background:white;padding:7px 10px}',
      '#kp-ticket-pet img+div::before{content:"";position:absolute;left:-5px;top:50%;width:11px;height:11px;background:white;transform:rotate(45deg)}',
      'html.kp-ticket-ack .kpb-toast,html.kp-ticket-ack .kpb-intro,html.kp-ticket-ack .kphf-panel,html.kp-ticket-ack #toast[data-toast-tone="nyang"],html.kp-ticket-ack #kp-react-toast{display:none!important}'
    ].join('');
    d.head.appendChild(style);
  }
  w.KPTicketPet=function(info){
    if(!info||!d.body||Number(info.before)-Number(info.after)!==1||info.credit==null||info.balance==null)return false;
    if(active)active();
    decorate();
    var lang=String((w.KP||{}).lang||d.documentElement.lang||'ko').toLowerCase().split('-')[0];
    var t=labels[lang]||labels.en;
    var item=d.createElement('div'),img=d.createElement('img'),copy=d.createElement('div');
    item.id='kp-ticket-pet';
    item.setAttribute('role','status');
    item.setAttribute('aria-live','polite');
    item.setAttribute('aria-atomic','true');
    var src='/pet/assets/pet/head_puppy_baby_excited.webp';
    try{src=w.korenPetBubble.avatar('excited').url||src;}catch(e){}
    img.alt='';
    img.onerror=function(){img.remove();};
    img.src=src;
    item.append(img,copy);
    var until=0,timer=0,container=null,disposed=false;
    function finish(){
      if(disposed)return;
      disposed=true;
      if(visible(img)&&w.korenPetBubble&&w.korenPetBubble.returnHome)w.korenPetBubble.returnHome(img);
      clearInterval(timer);
      item.remove();
      d.documentElement.classList.remove('kp-ticket-ack');
      active=null;
    }
    function attach(){
      if(disposed)return;
      if(until&&Date.now()>=until)return finish();
      if(visible(item)&&container===item.parentElement)return;
      var location=target();
      if(!location){if(!until)finish();return;}
      container=location[0];
      var next=location[1];
      container.insertBefore(item,next&&next.parentElement===container?next:null);
      d.documentElement.classList.add('kp-ticket-ack');
      if(!until){
        until=Date.now()+6800;
        [t[0]+' ('+info.before+' → '+info.after+')',t[1]+' +'+String(info.credit).replace(/^\+/,'') ,t[2]+' '+info.balance].forEach(function(line,i){
          var el=d.createElement(i?'span':'strong');
          el.textContent=line;copy.appendChild(el);
        });
      }
      var rect=item.getBoundingClientRect();
      if(rect.top<0||rect.bottom>w.innerHeight||item.closest('[role="dialog"]'))item.scrollIntoView({behavior:'instant',block:'nearest'});
    }
    active=finish;
    timer=setInterval(attach,250);
    Promise.resolve().then(attach);
    return true;
  };
  w.KPTicketPet.dismiss=function(){if(active)active();};
})(window,document);
/* ============================================================
   KORENART PRESS · GAMEOK — 🎫 무료 기존 잔액 Ticket Loop (7개국) 2026-12-23
   ------------------------------------------------------------
   · 무료 기존 잔액의 뜻 = 광고는 그대로 포함, 책·웹툰의 20%·30% 잠금 이후를 끝까지 여는 티켓.
     (무광고 = 단권 구매 · 월/연 구독(VIP) 전용)
   · 상단 헤더 🎫 N장 상시 배지 (body.playing 게임 플레이 중에만 숨김) · VIP 는 👑 VIP 무제한

   · 탭 → 기존 잔액 현황 / 무료 받기(완료 항목 숨김 순차 펀널) / 🎫 1장 → 게임머니 교환 모달
   · 획득 순간: 7개국 문화 맞춤 축하 퍼레이드 + 차임 + 배지 바운스 (VIP 는 생략, ~2.5초 자동 닫힘 / 1탭 닫기)
   · 전체 동선: 획득 → 배지 증가 → 게임머니 → 올인 → [🎫 1장 → 게임 머니 교환] → 재도전
   ============================================================ */
(function () {
  'use strict';
  if (window.KTlLoop) return;
  var LANGS = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];
  var tokenKey = 'korenart_member_token_v1';
  function accountToken() { try { return localStorage.getItem(tokenKey) || ''; } catch (_) { return ''; } }
  function kpLoginOk() { return !!accountToken(); }
  function kpTicketLoginPrompt() {
    closeModal();
    var frame = window.KORENART_MASTER_FRAME;
    if (frame && frame.openAuth) return frame.openAuth('login');
    var member = window.KorenartMember;
    if (member && member.openFind) return member.openFind({from:'ticket'});
    if (member && member.openModal) return member.openModal('find');
    location.href = '/store/member/' + (LANG === 'ko' ? '' : LANG + '/');
  }

  function normLang(v) {
    v = String(v || '').toLowerCase().replace(/_/g, '-');
    if (/^(ko|kr)/.test(v)) return 'ko';
    if (/^(ja|jp)/.test(v)) return 'ja';
    if (/^(zh|tw|hk|mo|cn)/.test(v)) return 'zh';
    if (/^de/.test(v)) return 'de';
    if (/^fr/.test(v)) return 'fr';
    if (/^es/.test(v)) return 'es';
    if (/^en/.test(v)) return 'en';
    return '';
  }
  /* 2026-12-23 u1 — 언어 고정: URL 경로 언어가 항상 1순위, 다음 <html lang>. ?lang·저장값은 경로에 언어가 없을 때만. */
  function detectLang() {
    var p = String(location.pathname || '');
    var m = p.match(/\/(ko|en|ja|zh|de|fr|es)(?:\/|\.|$)/i);
    if (m) return normLang(m[1]);
    try { var h = normLang(document.documentElement.getAttribute('lang') || document.documentElement.getAttribute('data-lang')); if (h) return h; } catch (e2) {}
    try {
      var q = normLang(new URLSearchParams(location.search).get('lang'));
      if (q) return q;
    } catch (e) {}
    try { var st = localStorage.getItem('knplay_lang_v1'); if (normLang(st)) return normLang(st); } catch (e1) {}
    return 'ko';
  }
  var LANG = detectLang();

  /* ===== ::KP_INSTALL_REWARD_20261223:: 24시간 광고 없음 체험 — 유료 구독(ad_free)과 완전히 분리된 전용 저장소 =====
     · 키 korenart_adfree_trial_v1 = {until:ms, at:ms, src}
       유료 구독 키(korenart_adfree_v1 · knplay_adfree_v1 · member.ad_free / ad_free_until)는 절대 읽거나 쓰지 않는다.
     · 화면에는 html/body.kp-adfree-trial 클래스 + 단일 CSS 숨김만 적용한다 (광고·제휴·미션 DOM 노드를 지우지 않는다).
     · 만료: 로드 · visibilitychange · focus · pageshow + 종료 시각에 맞춘 setTimeout
             → 즉시 클래스 제거 + 키 삭제 → 이 세션에서 켜져 있었다면 1회 새로고침으로 정상 화면 100% 복원. */
  var KP_TRIAL_KEY = ('korenart_adfree_trial_v1' + (LANG === 'ko' ? '' : '_' + LANG));
  var KP_TRIAL_CLS = 'kp-adfree-trial';
  window.KPAdTrial = (function () {
    var KEY = KP_TRIAL_KEY, CLS = KP_TRIAL_CLS, RELOAD_KEY = ('korenart_adfree_trial_reload_v1' + (LANG === 'ko' ? '' : '_' + LANG));
    var DAY = 24 * 60 * 60 * 1000;
    var timer = null, bound = false, wasOn = false, pendingReload = false;
    function now() { return Date.now(); }
    function read() {
      try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); return (o && typeof o === 'object') ? o : null; } catch (e) { return null; }
    }
    function endAt() {
      var o = read(); if (!o) return 0;
      var u = Number(o.until) || 0, a = Number(o.at) || 0;
      if (!(u > 0)) return 0;
      if (a > 0 && a + DAY < u) u = a + DAY;      /* 시계를 되돌려도 체험이 24시간을 넘기지 못한다 */
      return u;
    }
    function until() { return endAt(); }
    function left() { var r = endAt() - now(); return r > 0 ? r : 0; }
    function active() { return endAt() > now(); }
    function apply() {
      if (/^\/shop(\/|$)/.test(location.pathname)) { try { if (document.documentElement) document.documentElement.classList.remove(CLS); if (document.body) document.body.classList.remove(CLS); } catch (eS0) {} return false; }  /* WAVE14: /shop/ 은 24h 체험 광고 숨김 제외 (#72754) */
      var on = active();
      if (on) wasOn = true;
      try { if (document.documentElement) document.documentElement.classList.toggle(CLS, on); } catch (e) {}
      try { if (document.body) document.body.classList.toggle(CLS, on); } catch (e2) {}
      return on;
    }
    function set(ms, src) {
      var u = Number(ms) || 0;
      if (!(u > now())) return 0;
      if (u > endAt()) {
        try { localStorage.setItem(KEY, JSON.stringify({ until: u, at: now(), src: src || 'pwa_install' })); } catch (e) {}
      }
      apply(); watch();
      return endAt();
    }
    function clear() { try { localStorage.removeItem(KEY); } catch (e) {} apply(); }
    function reloadOnce() {
      var last = 0; try { last = parseInt(sessionStorage.getItem(RELOAD_KEY) || '0', 10) || 0; } catch (e) {}
      if (now() - last < 15000) return;           /* 새로고침 루프 방지 */
      try { sessionStorage.setItem(RELOAD_KEY, String(now())); } catch (e2) {}
      pendingReload = false;
      try { location.reload(); } catch (e3) {}
    }
    function expire() {
      if (timer) { clearTimeout(timer); timer = null; }
      if (read()) clear();                        /* 만료 즉시: 클래스 제거 + 키 삭제 */
      try { document.dispatchEvent(new CustomEvent('kp:adfree-trial-end')); } catch (e) {}
      if (!wasOn) return;                         /* 처음부터 정상 모드였으면 새로고침 불필요 */
      wasOn = false;
      if (document.visibilityState === 'hidden') { pendingReload = true; return; }
      reloadOnce();
    }
    function schedule() {
      if (timer) { clearTimeout(timer); timer = null; }
      var r = left();
      if (r <= 0) { expire(); return; }
      timer = setTimeout(function () { timer = null; check(); }, Math.min(r + 40, 2147483000));
    }
    function check() {
      if (!read()) { apply(); return; }
      if (active()) { apply(); schedule(); return; }
      expire();
    }
    function onBack() {
      if (document.visibilityState === 'hidden') return;
      if (pendingReload) { reloadOnce(); return; }
      check();
    }
    function watch() {
      if (!bound) {
        bound = true;
        try { document.addEventListener('visibilitychange', onBack); } catch (e) {}
        try { window.addEventListener('focus', onBack); } catch (e1) {}
        try { window.addEventListener('pageshow', function () { check(); }); } catch (e2) {}
        try { window.addEventListener('storage', function (ev) { if (ev && ev.key === KEY) check(); }); } catch (e3) {}
      }
      schedule();
    }
    try {
      apply(); watch();
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { apply(); });
    } catch (e0) {}
    return { KEY: KEY, CLS: CLS, active: active, until: until, left: left, set: set, clear: clear, apply: apply, check: check };
  })();

  /* 24시간 체험 동안 숨기는 대상 — Wave 15(2026-12-24): '배너 광고만 0'.
     제휴 카드(.mz-aff/.affslot/.affbox)·미션·이메일 등록·피클 배너는 유지한다(수익·유입 보존).
     유료 구독자(ad_free===true)는 기존 html.mz-adfree CSS 가 광고·제휴·미션까지 0% 숨긴다. */
  var KP_TRIAL_HIDE = [
    /* Wave 15.4 (#74649 · #75412) — 체험(kp-adfree-trial)은 AdSense 배너(.adsbygoogle 등)만 숨기고
       제휴·소장·구독 폴백 카드(.mz-adslot / [data-mz-preview-ad] / [data-mz-free-ad] 안)는 유지한다 */
    '[data-mz-ad]', '.mz-ad', '.mz-topstrip', '[data-mz-top]', '.mz-freead', '.mz-midblock', '.mz-trialnote',
    '.ad-slot', '.ad-box', '.adbox', '.adsbygoogle', '.adlbl', '.ad-label', '.ad-ph', '.ad-slot-inner', '[data-kp-ad]'
  ];
  function kpTrialCss() {
    if (document.getElementById('kp-trial-css')) return;
    try {
      var rules = [], i;
      for (i = 0; i < KP_TRIAL_HIDE.length; i++) rules.push('html.kp-adfree-trial ' + KP_TRIAL_HIDE[i]);
      var st = document.createElement('style');
      st.id = 'kp-trial-css';
      st.textContent = rules.join(',') + '{display:none !important}';
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  }
  try { kpTrialCss(); } catch (eT0) {}

  /* ===== ::KP_INSTALL_REWARD_20261223:: 바탕화면(PWA) 추가 1회 보상 3종 + 부족 모달 CTA =====
     · 보상: 무료 기존 잔액 +3장 · 게임머니 +3000단위(ko "3,000만 냥" …) · 24시간 광고 없음 체험
     · The server verifies each account and installation.
     · 이미 설치 앱(standalone) · 앱 모드 · 유료 VIP · 이미 받음 → CTA 자동 숨김 */
  window.KPInstallReward = (function () {
    /* 2026-12-24 #67298 — 설치 보상은 '실제 설치'가 확인될 때만: standalone 표시창 · iOS navigator.standalone · appinstalled 이벤트 */
    var evInstalled = false, installAcceptAt = 0;
    try { window.addEventListener('appinstalled', function () { evInstalled = true; try { if (typeof window.__kpOnAppInstalled === 'function') window.__kpOnAppInstalled(); } catch (eAI) {} }); } catch (eAI0) {}
    function isTrulyInstalled() {
      try { if (window.matchMedia) { if (window.matchMedia('(display-mode: standalone)').matches) return true; if (window.matchMedia('(display-mode: fullscreen)').matches) return true; if (window.matchMedia('(display-mode: minimal-ui)').matches) return true; if (window.matchMedia('(display-mode: window-controls-overlay)').matches) return true; } } catch (e1) {}
      try { if (navigator.standalone === true) return true; } catch (e2) {}
      if (evInstalled || window.__kpAppInstalledEv === true) return true;
      /* 설치 프롬프트에서 '설치'를 방금 수락한 직후(30초)는 허용 (브라우저가 appinstalled 를 곧 보낸다) */
      if (window.__kpInstallAcceptedAt && (Date.now() - Number(window.__kpInstallAcceptedAt)) < 30000) return true;
      if (installAcceptAt && (Date.now() - installAcceptAt) < 30000) return true;
      return false;
    }
    var claimedFor = -1;
    var K_DEVICE = 'korenart_device_id_v1';
    var K_MEMBER = 'korenart_member_v1';
    var API = 'https://korenart-reviews-api.korenart2030.workers.dev/api/member';
    var TICKETS = 3, NYANG = 3000, DAY = 86400000;
    var IR = {
      ko: {
        ctaTitle: '📲 바탕화면에 추가하면 바로 드려요',
        ctaBtn: '📲 바탕화면에 추가하고 3가지 받기',
        l1: "웹에서 전권 무료 보기", l2: '🪙 게임머니 +{M}', l3: "무료 저장",
        guideTitle: '📲 바탕화면에 추가하는 방법 (3단계)',
        g0: '먼저 Chrome 브라우저로 열어 주세요', g0a: '인앱 브라우저라면 ⋮ → 다른 브라우저로 열기', g0i: 'iPhone은 Safari로 열어 주세요',
        g1: '① 오른쪽 위 ⋮ 메뉴 누르기', g2: '② 홈 화면에 추가 / 앱 설치 누르기', g3: '③ 추가 누르면 끝!',
        g1i: '① 아래 □↑(공유) 버튼 누르기', g2i: '② 홈 화면에 추가 누르기', g3i: '③ 추가 누르면 끝!',
        goChrome: '🌐 크롬으로 열어 바로 설치하기',
        gDone: '✅ 추가했어요 — 보상 받기', notInstalled: '아직 일반 브라우저 화면이에요! 바탕화면에 추가한 아이콘으로 앱을 열고 무료 로그인(이메일)하면 보상이 자동 지급돼요!', later: '나중에', close: '닫기',
        okToast: "무료",
        rwTitle: '🎁 바탕화면 추가 보상이 도착했어요!',
        rwSub: '세 가지 혜택이 지금 바로 적용됐어요.',
        rwNote: '🚫 배너 광고 없음 맛보기는 지금부터 24시간 뒤 자동으로 끝납니다. 제휴 추천 카드는 계속 보여요. (유료 구독과는 별개예요)',
        multiNote: "무료",
        alreadyTitle: '✅ 이미 보상을 받으셨어요', alreadySub: '바탕화면 추가 보상은 기기·계정당 1회예요.', ok: '확인',
        inappTitle: '이미 설치하셨다면 바탕화면 아이콘으로 열어 주세요!',
        inappSub: '지금 창은 카카오톡·네이버 같은 앱 안이라 설치 여부를 알 수 없어요. 크롬으로 열어 설치하거나, 이미 설치하셨다면 바탕화면 아이콘으로 열어 주세요.',
        guideBtn: '설치 방법 보기'
      },
      en: {
        ctaTitle: '📲 Add to your home screen — get all three right now',
        ctaBtn: '📲 Add to Home Screen & claim 3 rewards',
        l1: "Read the full book free online", l2: '🪙 Game money +{M}', l3: "Save for free",
        guideTitle: '📲 How to add to your home screen (3 steps)',
        g0: 'First, open this page in Chrome', g0a: 'In an in-app browser: ⋮ → Open in browser', g0i: 'On iPhone, open this page in Safari',
        g1: '① Tap the ⋮ menu (top right)', g2: '② Tap “Add to Home screen” / “Install app”', g3: '③ Tap “Add” — done!',
        g1i: '① Tap □↑ (Share) at the bottom', g2i: '② Tap “Add to Home Screen”', g3i: '③ Tap “Add” — done!',
        goChrome: '🌐 Open in Chrome to install now',
        gDone: '✅ I added it — claim reward', notInstalled: 'You are still in the regular browser! Open the app from the icon on your home screen and the reward is granted automatically!', later: 'Later', close: 'Close',
        okToast: "Free",
        rwTitle: '🎁 Your home screen reward has arrived!',
        rwSub: 'All three benefits are active right now.',
        rwNote: '🚫 The no-banner-ad period ends automatically 24 hours from now. Affiliate picks stay visible. (Separate from a paid subscription.)',
        multiNote: "Free",
        alreadyTitle: '✅ Reward already received', alreadySub: 'The home screen reward is once per device/account.', ok: 'OK',
        inappTitle: 'If you already installed it, open it from your Home screen icon!',
        inappSub: 'This window is inside an app like KakaoTalk or Naver, so we can’t check whether it is installed. Open in Chrome to install, or use the Home screen icon if it is already installed.',
        guideBtn: 'See install steps'
      },
      ja: {
        ctaTitle: '📲 ホーム画面に追加すると3つをもらえます',
        ctaBtn: '📲 ホーム画面に追加して3つ受け取る',
        l1: "ウェブで全編無料で読む", l2: '🪙 ゲームマネー +{M}', l3: "無料で保存",
        guideTitle: '📲 ホーム画面に追加する方法（3ステップ）',
        g0: 'まず Chrome ブラウザで開いてください', g0a: 'アプリ内ブラウザの場合は ⋮ →「他のブラウザで開く」', g0i: 'iPhone は Safari で開いてください',
        g1: '① 右上の ⋮ メニューを押す', g2: '②「ホーム画面に追加」／「アプリをインストール」を押す', g3: '③「追加」を押せば完了！',
        g1i: '① 画面下の □↑（共有）を押す', g2i: '②「ホーム画面に追加」を押す', g3i: '③「追加」を押せば完了！',
        goChrome: '🌐 Chromeで開いてすぐインストール',
        gDone: '✅ 追加しました — 報酬を受け取る', notInstalled: 'まだ通常のブラウザ画面です！ホーム画面に追加したアイコンからアプリを開くと報酬が自動で付与されます！', later: 'あとで', close: '閉じる',
        okToast: "無料",
        rwTitle: '🎁 ホーム画面追加の特典が届きました！',
        rwSub: '3つの特典が今すぐ適用されました。',
        rwNote: '🚫 バナー広告なしは今から24時間後に自動で終了します。提携おすすめカードは引き続き表示されます（有料サブスクとは別です）。',
        multiNote: "無料",
        alreadyTitle: '✅ 特典は受け取り済みです', alreadySub: 'ホーム画面追加の特典は端末・アカウントごとに1回です。', ok: 'OK',
        inappTitle: 'すでにインストール済みの方は、ホーム画面のアイコンから開いてください！',
        inappSub: 'この画面はカカオトーク・Naver などのアプリ内ブラウザのため、インストール済みか確認できません。Chrome で開いてインストールするか、インストール済みならホーム画面のアイコンから開いてください。',
        guideBtn: 'インストール方法を見る'
      },
      zh: {
        ctaTitle: '📲 加到主畫面，馬上送 3 項獎勵',
        ctaBtn: '📲 加到主畫面並領取 3 項獎勵',
        l1: "線上免費閱讀全書", l2: '🪙 遊戲金幣 +{M}', l3: "免費儲存",
        guideTitle: '📲 如何加到主畫面（3 步驟）',
        g0: '請先用 Chrome 瀏覽器開啟', g0a: '在 App 內建瀏覽器時：⋮ →「在其他瀏覽器開啟」', g0i: 'iPhone 請用 Safari 開啟',
        g1: '① 點右上角 ⋮ 選單', g2: '② 點「加到主畫面」／「安裝應用程式」', g3: '③ 點「新增」即完成！',
        g1i: '① 點下方 □↑（分享）', g2i: '② 點「加到主畫面」', g3i: '③ 點「新增」即完成！',
        goChrome: '🌐 用 Chrome 開啟立即安裝',
        gDone: '✅ 已加入 — 領取獎勵', notInstalled: '您還在一般瀏覽器畫面中！請從主畫面新增的圖示開啟 App，獎勵會自動發放！', later: '稍後', close: '關閉',
        okToast: "免費",
        rwTitle: '🎁 主畫面獎勵已送達！',
        rwSub: '三項好禮已立即生效。',
        rwNote: '🚫 無橫幅廣告將在 24 小時後自動結束，聯盟推薦卡片仍會顯示（與付費訂閱無關）。',
        multiNote: "免費",
        alreadyTitle: '✅ 已領取過獎勵', alreadySub: '主畫面獎勵每個裝置／帳號僅限 1 次。', ok: '確定',
        inappTitle: '如果您已經安裝過，請從主畫面的圖示開啟！',
        inappSub: '目前的視窗位於 KakaoTalk、Naver 等 App 內建瀏覽器，無法確認是否已安裝。請用 Chrome 開啟安裝，或已安裝時從主畫面圖示開啟。',
        guideBtn: '查看安裝方法'
      },
      de: {
        ctaTitle: '📲 Zum Startbildschirm hinzufügen – sofort 3 Prämien',
        ctaBtn: '📲 Zum Startbildschirm hinzufügen & 3 Prämien holen',
        l1: "Online kostenlos lesen", l2: '🪙 Spielgeld +{M}', l3: "Kostenlos speichern",
        guideTitle: '📲 So fügst du zum Startbildschirm hinzu (3 Schritte)',
        g0: 'Bitte zuerst in Chrome öffnen', g0a: 'Im In-App-Browser: ⋮ → Im Browser öffnen', g0i: 'Auf dem iPhone in Safari öffnen',
        g1: '① Oben rechts ⋮ antippen', g2: '② „Zum Startbildschirm hinzufügen“ / „App installieren“ antippen', g3: '③ „Hinzufügen“ antippen – fertig!',
        g1i: '① Unten auf □↑ (Teilen) tippen', g2i: '② „Zum Startbildschirm hinzufügen“ tippen', g3i: '③ „Hinzufügen“ antippen – fertig!',
        goChrome: '🌐 In Chrome öffnen und sofort installieren',
        gDone: '✅ Hinzugefügt — Prämie holen', notInstalled: 'Sie sind noch im normalen Browser! Öffnen Sie die App über das Symbol auf dem Startbildschirm – die Prämie wird automatisch gutgeschrieben!', later: 'Später', close: 'Schließen',
        okToast: "Gratis",
        rwTitle: '🎁 Deine Startbildschirm-Prämie ist da!',
        rwSub: 'Alle drei Vorteile sind sofort aktiv.',
        rwNote: '🚫 Ohne Bannerwerbung endet automatisch nach 24 Stunden. Partner-Empfehlungen bleiben sichtbar (unabhängig vom Abo).',
        multiNote: "Gratis",
        alreadyTitle: '✅ Prämie bereits erhalten', alreadySub: 'Die Startbildschirm-Prämie gilt einmal pro Gerät/Konto.', ok: 'OK',
        inappTitle: 'Wenn Sie die App schon installiert haben, öffnen Sie sie über das Symbol auf dem Startbildschirm!',
        inappSub: 'Dieses Fenster läuft im In-App-Browser von KakaoTalk oder Naver – wir können nicht prüfen, ob die App installiert ist. In Chrome öffnen zum Installieren oder das Symbol auf dem Startbildschirm verwenden.',
        guideBtn: 'Installationsschritte anzeigen'
      },
      fr: {
        ctaTitle: '📲 Ajoutez à l’écran d’accueil — 3 récompenses tout de suite',
        ctaBtn: '📲 Ajouter à l’écran d’accueil et recevoir les 3',
        l1: "Lire tout le livre gratuitement en ligne", l2: '🪙 Monnaie de jeu +{M}', l3: "Enregistrer gratuitement",
        guideTitle: '📲 Comment ajouter à l’écran d’accueil (3 étapes)',
        g0: 'Ouvrez d’abord cette page dans Chrome', g0a: 'Dans un navigateur intégré : ⋮ → Ouvrir dans le navigateur', g0i: 'Sur iPhone, ouvrez cette page dans Safari',
        g1: '① Touchez le menu ⋮ (en haut à droite)', g2: '② Touchez « Ajouter à l’écran d’accueil » / « Installer l’application »', g3: '③ Touchez « Ajouter » — terminé !',
        g1i: '① Touchez □↑ (Partager) en bas', g2i: '② Touchez « Sur l’écran d’accueil »', g3i: '③ Touchez « Ajouter » — terminé !',
        goChrome: '🌐 Ouvrir dans Chrome pour installer',
        gDone: '✅ C’est ajouté — réclamer', notInstalled: 'Vous êtes encore dans le navigateur normal ! Ouvrez l’application par l’icône de l’écran d’accueil : la récompense sera attribuée automatiquement !', later: 'Plus tard', close: 'Fermer',
        okToast: "Gratuit",
        rwTitle: '🎁 Votre récompense écran d’accueil est arrivée !',
        rwSub: 'Les trois avantages sont actifs tout de suite.',
        rwNote: '🚫 La période sans bannière pub se termine automatiquement après 24 h. Les sélections partenaires restent visibles (indépendante de l’abonnement).',
        multiNote: "Gratuit",
        alreadyTitle: '✅ Récompense déjà reçue', alreadySub: 'La récompense écran d’accueil est valable une fois par appareil/compte.', ok: 'OK',
        inappTitle: 'Si vous l’avez déjà installée, ouvrez-la depuis l’icône de l’écran d’accueil !',
        inappSub: 'Cette fenêtre est dans le navigateur intégré de KakaoTalk ou Naver : impossible de savoir si l’app est installée. Ouvrez dans Chrome pour installer, ou utilisez l’icône de l’écran d’accueil.',
        guideBtn: 'Voir les étapes d’installation'
      },
      es: {
        ctaTitle: '📲 Añádelo a tu pantalla de inicio y llévate las 3',
        ctaBtn: '📲 Añadir a pantalla de inicio y recibir las 3',
        l1: "Leer el libro completo gratis en línea", l2: '🪙 Moneda de juego +{M}', l3: "Guardar gratis",
        guideTitle: '📲 Cómo añadir a la pantalla de inicio (3 pasos)',
        g0: 'Primero abra esta página en Chrome', g0a: 'En un navegador integrado: ⋮ → Abrir en el navegador', g0i: 'En iPhone, abra esta página en Safari',
        g1: '① Pulse el menú ⋮ (arriba a la derecha)', g2: '② Pulse «Añadir a pantalla de inicio» / «Instalar aplicación»', g3: '③ Pulse «Añadir» — ¡listo!',
        g1i: '① Pulse □↑ (Compartir) abajo', g2i: '② Pulse «Añadir a pantalla de inicio»', g3i: '③ Pulse «Añadir» — ¡listo!',
        goChrome: '🌐 Abrir en Chrome e instalar ya',
        gDone: '✅ Ya lo añadí — recibir premio', notInstalled: '¡Todavía está en el navegador normal! Abra la app desde el icono de la pantalla de inicio y la recompensa se otorgará automáticamente!', later: 'Más tarde', close: 'Cerrar',
        okToast: "Gratis",
        rwTitle: '🎁 ¡Tu recompensa de pantalla de inicio ha llegado!',
        rwSub: 'Las tres ventajas ya están activas.',
        rwNote: '🚫 El periodo sin anuncios de banner termina automáticamente en 24 h. Las selecciones de socios siguen visibles (independiente de la suscripción).',
        multiNote: "Gratis",
        alreadyTitle: '✅ Recompensa ya recibida', alreadySub: 'La recompensa de pantalla de inicio es una vez por dispositivo/cuenta.', ok: 'OK',
        inappTitle: 'Si ya la ha instalado, ábrala desde el icono de la pantalla de inicio.',
        inappSub: 'Esta ventana está en el navegador integrado de KakaoTalk o Naver, así que no podemos comprobar si está instalada. Abra en Chrome para instalar o use el icono de la pantalla de inicio.',
        guideBtn: 'Ver pasos de instalación'
      }
    };
    function L() { return IR[LANG] || IR.ko; }
    function jget(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
    function claimed() { return hasSession() && (claimedFor === generation || memberDone()); }
    function memberDone() {
      var m = jget(K_MEMBER);
      return !!(hasSession() && confirmed && m && (m.install_rewarded === true || m.install_reward_at));
    }
    function standalone() {
      try {
        var mq = window.matchMedia;
        if (mq) {
          if (mq('(display-mode: standalone)').matches) return true;
          if (mq('(display-mode: fullscreen)').matches) return true;
          if (mq('(display-mode: minimal-ui)').matches) return true;
          if (mq('(display-mode: window-controls-overlay)').matches) return true;
        }
      } catch (e) {}
      try { if (navigator.standalone === true) return true; } catch (e2) {}
      return false;
    }
    function appMode() {
      try { if (window.GAMEOK_APP_MODE === true || document.documentElement.getAttribute('data-app-mode') === 'store') return true; } catch (e) {}
      try { if (/(?:[?&])app=1(?:&|$)/.test(location.search || '')) return true; } catch (e2) {}
      return false;
    }
    function eligible() {
      if (claimed() || memberDone()) return false;
      if (standalone() || appMode()) return false;
      try { if (isVip()) return false; } catch (e) {}
      return true;
    }
    /* 2026-12-24 #69197 — 자동 지급 전용 가드.
       eligible()는 'CTA를 보여 줄지'(일반 브라우저 탭에서만) 판단이라 standalone()/appMode()면 false가 된다.
       설치된 앱(standalone)으로 열었을 때 자동 지급이 영영 안 되던 자기모순을 고치려면
       자동 지급은 '실제 설치 환경(isTrulyInstalled)' + '1회 가드(claimed/memberDone/VIP)' 로만 판단해야 한다.
       (app=1 쿼리만 붙은 일반 브라우저 탭은 isTrulyInstalled()가 false라서 지급되지 않는다) */
    function canInstallGrant() {
      if (claimed() || memberDone()) return false;
      try { if (isVip()) return false; } catch (e) {}
      return true;
    }
    function device() {
      var v = ''; try { v = localStorage.getItem(K_DEVICE) || ''; } catch (e) {}
      if (!v) {
        v = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
        try { localStorage.setItem(K_DEVICE, v); } catch (e2) {}
      }
      return v;
    }
    function token() { return accountToken(); }
    /* 게임머니 표기 — nyang.js CUR 과 같은 공식 (내부 단위 1 = 1만 냥) */
    function nyangFmt(v) {
      try { if (window.KP && KP.nyang && KP.nyang.fmt) return KP.nyang.fmt(v); } catch (e) {}
      try {
        if (LANG === 'ko') return v.toLocaleString('en-US') + '만 냥';
        if (LANG === 'en') return (Math.round(v / 100 * 100) / 100) + 'M Coins';
        if (LANG === 'ja') return v.toLocaleString('en-US') + '万両';
        if (LANG === 'zh') return v.toLocaleString('en-US') + '萬金幣';
        var c = v * 10000;
        if (c >= 1000000) {
          if (LANG === 'de') return (Math.round(c / 10000) / 100).toLocaleString('de-DE') + ' Mio. Münzen';
          if (LANG === 'fr') return (Math.round(c / 10000) / 100).toLocaleString('fr-FR') + ' M Pièces';
          if (LANG === 'es') return (Math.round(c / 10000) / 100).toLocaleString('es-ES') + ' M Monedas';
        }
        return String(c);
      } catch (e2) { return String(v); }
    }
    function fill(s) { return String(s == null ? '' : s).replace(/\{N\}/g, String(TICKETS)).replace(/\{M\}/g, nyangFmt(NYANG)); }
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

    var promptEv = null;
    try { window.addEventListener('beforeinstallprompt', function (e) { try { e.preventDefault(); } catch (e0) {} promptEv = e; }); } catch (e) {}
    try { window.addEventListener('appinstalled', function () { promptEv = null; grant('install'); }); } catch (e1) {}

    function syncInstallMoney(version) {
      var payload = {delta:NYANG, client_id:'install-reward-v1'};
      function post() {
        if (!validSession(version)) return Promise.resolve(null);
        return request('nyang/sync',payload);
      }
      return post().then(function (r) {
        if (!r && validSession(version)) return post();
        return r;
      }).then(function (r) {
        if (!validSession(version) || !r || !validBalance(r.balance_man) ||
            !validBalance(r.applied_delta) || r.applied_delta > NYANG ||
            !(r.applied === true || r.already === true || (r.applied_delta === 0 && r.capped === true))) return null;
        var old = kpNyangUnitsNow(), amount = r.balance_man;
        var wallet = window.KP && window.KP.nyang;
        if (wallet && typeof wallet.afterExchange === 'function') {
          wallet.afterExchange(old,amount,r);
        } else {
          var money = jget(K_NAV) || {};
          Object.assign(money,{init:true,bal:amount,at:Date.now(),v:2,mig:2});
          jset(K_NAV,money);
          document.dispatchEvent(new CustomEvent('kp:nyang-changed',{detail:{before:old,after:amount,delta:amount-old,silent:true,noSync:true}}));
        }
        return r.applied_delta;
      }).catch(function () { return null; });
    }
    var installStatus = {
      ko:['설치해 주셔서 고마워요!','게임머니 입금 확인 중…','게임머니 지급 한도에 도달했어요.','게임머니 입금을 확인하지 못했어요. 잔고를 확인해 주세요.'],
      en:['Thanks for installing!','Checking your game coins…','Game coin limit reached.','Could not confirm the deposit. Check your coin balance.'],
      ja:['インストールありがとうございます！','ゲームマネーの入金を確認中…','ゲームマネーの付与上限に達しました。','入金を確認できませんでした。残高をご確認ください。'],
      zh:['感謝安裝！','正在確認遊戲金幣入帳…','已達遊戲金幣發放上限。','未能確認入帳，請查看金幣餘額。'],
      de:['Danke für die Installation!','Gutschrift wird geprüft…','Das Limit für Spielgeld ist erreicht.','Gutschrift nicht bestätigt. Bitte prüfe dein Guthaben.'],
      fr:['Merci pour votre installation !','Vérification du crédit de pièces…','Plafond de pièces atteint.','Crédit non confirmé. Vérifiez votre solde de pièces.'],
      es:['¡Gracias por instalar la aplicación!','Comprobando el abono de monedas…','Has alcanzado el límite de monedas.','No se pudo confirmar el abono. Revisa tu saldo de monedas.']
    }[LANG];

    function androidInApp() {
      try { var ua = navigator.userAgent || ''; return /android/i.test(ua) && /NAVER|KAKAOTALK|Instagram|FBAN|FBAV|Line\//i.test(ua); } catch (e) { return false; }
    }
    function chromeIntent() {
      return 'intent://' + location.host + location.pathname + (location.search || '') + '#Intent;scheme=https;package=com.android.chrome;end';
    }
    function cta(kind) {
      if (!eligible()) return null;
      var T = L();
      var box = el('div', 'kp-ircta');
      box.setAttribute('data-kp-ircta', kind || 'book');
      box.setAttribute('role', 'note');
      /* 2026-12-24 Wave 7 — Android 인앱 브라우저(카톡·네이버·라인·FB·인스타)는 Chrome 과 저장소가 분리돼
         설치 여부를 알 수 없다. 이미 설치한 분께는 바탕화면 아이콘으로 열라고 안내하고,
         [크롬으로 열기] 인텐트 버튼으로 바로 분기한다(일반 Chrome CTA 는 그대로). */
      if (androidInApp()) {
        box.setAttribute('data-kp-ircta-inapp', '1');
        box.appendChild(el('b', 'kp-ircta__h', T.inappTitle || T.ctaTitle));
        box.appendChild(el('p', 'kp-ircta__sub', T.inappSub || ''));
        var ul0 = el('ul', 'kp-ircta__l');
        [T.l1, T.l2, T.l3].forEach(function (s) { ul0.appendChild(el('li', 'kp-ircta__i', fill(s))); });
        box.appendChild(ul0);
        var ch = el('a', 'kp-ircta__btn kp-ircta__btn--chrome', T.goChrome || '🌐 크롬으로 열기');
        ch.href = chromeIntent();
        ch.setAttribute('rel', 'noopener');
        ch.setAttribute('data-kp-ircta-chrome', '1');
        box.appendChild(ch);
        var gb = el('button', 'kp-ircta__more', T.guideBtn || T.later || '');
        gb.type = 'button'; gb.setAttribute('data-kp-ircta-guide', '1');
        gb.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); openGuide(kind || 'book'); });
        box.appendChild(gb);
        return box;
      }
      box.appendChild(el('b', 'kp-ircta__h', T.ctaTitle));
      var ul = el('ul', 'kp-ircta__l');
      [T.l1, T.l2, T.l3].forEach(function (s) { ul.appendChild(el('li', 'kp-ircta__i', fill(s))); });
      box.appendChild(ul);
      var b = el('button', 'kp-ircta__btn', T.ctaBtn); b.type = 'button'; b.setAttribute('data-kp-ircta-btn', '1');
      b.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); start(kind || 'book'); });
      box.appendChild(b);
      return box;
    }

    var guideEl = null, rwEl = null;
    function closeGuide() { if (guideEl && guideEl.parentNode) guideEl.parentNode.removeChild(guideEl); guideEl = null; }
    var rwTimer = 0, rwFocus = null;
    function closeReward() {
      if (rwTimer) { clearTimeout(rwTimer); rwTimer = 0; }
      if (!rwEl) return;
      var old = rwEl, prior = rwFocus;
      rwEl = null; rwFocus = null;
      document.removeEventListener('keydown', rewardKey, true);
      var restore = old.contains(document.activeElement);
      var pet = old.querySelector('.kpb-avatar');
    if (pet && window.korenPetBubble && window.korenPetBubble.returnHome) window.korenPetBubble.returnHome(pet);
    old.remove();
      if (restore && prior && prior.isConnected) {
        try { prior.focus({preventScroll:true}); } catch (_) {}
      }
    }
    function rewardKey(ev) {
      if (ev.key === 'Escape') {
        ev.preventDefault(); ev.stopPropagation(); closeReward();
      } else if (ev.key === 'Tab' && rwEl) {
        var buttons = rwEl.querySelectorAll('button');
        ev.preventDefault();
        buttons[document.activeElement === buttons[0] ? buttons.length - 1 : 0].focus();
      }
    }
    window.addEventListener('pagehide', closeReward);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) closeReward();
    });

    function openGuide(kind) {
      closeGuide();
      var T = L();
      var ua = navigator.userAgent || '';
      var isIos = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      var isAndroidInApp = androidInApp();
      var back = el('div', 'kp-irguide-back'); back.id = 'kp-irguide';
      back.setAttribute('role', 'dialog'); back.setAttribute('aria-modal', 'true');
      back.addEventListener('click', function (ev) { if (ev.target === back) closeGuide(); });
      var box = el('div', 'kp-irguide');
      var x = el('button', 'kp-irguide__x', '✕'); x.type = 'button'; x.setAttribute('aria-label', T.close);
      x.addEventListener('click', closeGuide); box.appendChild(x);
      box.appendChild(el('h3', 'kp-irguide__h', T.guideTitle));
      var z0 = el('p', 'kp-irguide__zero');
      z0.appendChild(el('b', '', isIos ? T.g0i : T.g0));
      if (isAndroidInApp) z0.appendChild(el('small', '', T.g0a));
      box.appendChild(z0);
      /* 2026-12-24 — 안드로이드 인앱(네이버·카톡·라인·FB·인스타): [🌐 크롬으로 열기] 1탭 버튼을 맨 위에 두고, 3단계 수동 안내는 그대로 아래에 둔다 */
      if (isAndroidInApp) {
        var ib = el('a', 'kp-irguide__alt kp-irguide__chrome', T.goChrome || '🌐 크롬으로 열기');
        ib.href = chromeIntent();
        ib.setAttribute('data-kp-irguide-chrome', '1'); box.appendChild(ib);
      }
      var ol = el('ol', 'kp-irguide__steps');
      var li1 = el('li', 'kp-irguide__s'); li1.appendChild(el('span', 'kp-irguide__n', '1')); li1.appendChild(el('span', 'kp-irguide__t', isIos ? T.g1i : T.g1)); ol.appendChild(li1);
      var li2 = el('li', 'kp-irguide__s'); li2.appendChild(el('span', 'kp-irguide__n', '2')); li2.appendChild(el('span', 'kp-irguide__t', isIos ? T.g2i : T.g2)); ol.appendChild(li2);
      var li3 = el('li', 'kp-irguide__s'); li3.appendChild(el('span', 'kp-irguide__n', '3')); li3.appendChild(el('span', 'kp-irguide__t', isIos ? T.g3i : T.g3)); ol.appendChild(li3);
      box.appendChild(ol);
      var rw = el('ul', 'kp-ircta__l');
      [T.l1, T.l2, T.l3].forEach(function (s) { rw.appendChild(el('li', 'kp-ircta__i', fill(s))); });
      box.appendChild(rw);
      box.appendChild(el('p', 'kp-irguide__hint', T.multiNote || ''));
      /* 2026-12-24 #67298 — '추가했어요'를 눌러도 실제 standalone/appinstalled 가 확인되지 않으면 지급하지 않고 1줄 안내 */
      var notiEl = el('p', 'kp-irguide__note'); notiEl.setAttribute('data-kp-irguide-note', '1'); notiEl.hidden = true;
      var ok = el('button', 'kp-ircta__btn', T.gDone); ok.type = 'button'; ok.setAttribute('data-kp-irguide-done', '1');
      ok.addEventListener('click', function () {
        if (!isTrulyInstalled()) {
          notiEl.textContent = T.notInstalled || '아직 일반 브라우저 화면이에요! 바탕화면에 추가한 아이콘으로 앱을 열고 무료 로그인(이메일)하면 보상이 자동 지급돼요!';
          notiEl.hidden = false;
          try { notiEl.classList.remove('is-pop'); void notiEl.offsetWidth; notiEl.classList.add('is-pop'); } catch (eN) {}
          try { if (window.KP && KP.track) KP.track('install_reward_not_installed_tap', { kind: kind || '' }); } catch (eT2) {}
          try { if (window.KP && KP.toast) KP.toast(T.notInstalled || ''); } catch (eT3) {}
          return;
        }
        closeGuide(); grant(kind);
      });
      box.appendChild(ok);
      box.appendChild(notiEl);
      var later = el('button', 'kp-irguide__later', T.later); later.type = 'button'; later.addEventListener('click', closeGuide); box.appendChild(later);
      back.appendChild(box);
      document.body.appendChild(back);
      guideEl = back;
      try { if (window.KP && KP.track) KP.track('install_reward_guide_open', { kind: kind || '' }); } catch (e) {}
    }

    function showReward(already,credit) {
      closeReward(); closeGuide();
      var T = L();
      var back = el('div', 'kp-irguide-back'); back.id = 'kp-irreward';
      back.setAttribute('role', 'dialog'); back.setAttribute('aria-modal', 'true');
      var box = el('div', 'kp-irrw');
      var x = el('button', 'kp-irguide__x', '✕'); x.type = 'button'; x.setAttribute('aria-label', T.close);
      x.addEventListener('click', closeReward); box.appendChild(x);
      var title = el('h3', 'kp-irrw__h', already ? T.alreadyTitle : T.rwTitle);
      title.id = 'kp-irrw-title';
      back.setAttribute('aria-labelledby',title.id);
      box.appendChild(title);
      if (already) {
        box.appendChild(el('p', 'kp-irrw__sub', T.alreadySub));
      } else {
        var hello = el('div','kp-irrw__sub',credit ? installStatus[0] : T.rwSub);
        box.appendChild(hello);
        try {
          if (window.korenPetBubble) window.korenPetBubble.inline(hello,'ticket_add',credit ? installStatus[0] : T.rwSub);
        } catch (_) { hello.textContent = credit ? installStatus[0] : T.rwSub; }
        var ul = el('ul', 'kp-irrw__l');
        [T.l1, credit ? installStatus[1] : T.l2, T.l3].forEach(function (s) { ul.appendChild(el('li', 'kp-irrw__i', fill(s))); });
        if (credit) {
          var line = ul.children[1];
          line.setAttribute('aria-live','polite');
          credit.then(function (n) {
            if (rwEl !== back) return;
            line.textContent = n === null ? installStatus[3] : n === 0 ? installStatus[2] : T.l2.replace('{M}',kpNyangText(n));
            if (n === NYANG) (hello.querySelector('.kpb-text') || hello).textContent = T.rwSub;
          });
        }
        box.appendChild(ul);
        box.appendChild(el('p', 'kp-irrw__note', T.rwNote));
        box.appendChild(el('p', 'kp-irrw__hint', T.multiNote || ''));
      }
      var ok = el('button', 'kp-ircta__btn', T.ok); ok.type = 'button'; ok.setAttribute('data-kp-irrw-ok', '1');
      ok.addEventListener('click', closeReward); box.appendChild(ok);
      back.appendChild(box);
      document.body.appendChild(back);
      rwEl = back;
      rwFocus = document.activeElement;
      back.addEventListener('click', function (ev) {
        if (ev.target === back || ev.target.closest('.kpb-avatar')) closeReward();
      });
      document.addEventListener('keydown', rewardKey, true);
      // Keep this one clock running while the game pauses behind a dialog.
      function dismiss() { if (rwEl === back) closeReward(); }
      dismiss.__kpKeepAlive = true;
      rwTimer = setTimeout(dismiss, already ? 3800 : 7600);
      try { ok.focus({preventScroll:true}); } catch (_) {}
      try { document.dispatchEvent(new CustomEvent('kp:install-receipt')); } catch (_) {}
    }

    function dropCtas() {
      try {
        var ns = document.querySelectorAll('[data-kp-ircta]');
        for (var i = 0; i < ns.length; i++) if (ns[i].parentNode) ns[i].parentNode.removeChild(ns[i]);
      } catch (e) {}
    }

    function start(kind) {
      if (!eligible()) return;
      var dp = promptEv || ((window.__kpDeferredPrompt && window.__kpDeferredPrompt.prompt) ? window.__kpDeferredPrompt : null);
      if (dp) {
        promptEv = null; try { window.__kpDeferredPrompt = null; } catch (e0) {}
        try {
          dp.prompt();
          if (dp.userChoice && dp.userChoice.then) {
            dp.userChoice.then(function (ch) {
              if (ch && ch.outcome === 'accepted') { installAcceptAt = Date.now(); try { window.__kpInstallAcceptedAt = installAcceptAt; } catch (eA0) {} grant(kind); }
            }).catch(function () {});
          }
          return;
        } catch (e1) {}
      }
      openGuide(kind);
    }

    var granting = false;
    function grant(source, force) {
    if (!accountToken() || claimed() || granting) return false;
      /* 2026-12-24 #67298 — 일반 브라우저 탭에서는 절대 지급하지 않는다 (실제 설치 확인 시에만) */
      if (!force && !isTrulyInstalled()) {
        try { if (window.KP && KP.track) KP.track('install_reward_blocked_not_installed', { source: source || '' }); } catch (eB0) {}
        try { if (window.KP && KP.toast) KP.toast(L().notInstalled || ''); } catch (eB1) {}
        return false;
      }
      granting = true;
      var now = Date.now();
      var src = source || 'game';
      function finish(already, serverUntil) {
        granting = false;
        if (already) {
          claimedFor = generation;
          if (serverUntil && serverUntil > now) { try { KPAdTrial.set(serverUntil, 'pwa_install'); } catch (e2) {} }
          try { refreshBadges(false); } catch (e3) {}
          dropCtas();
          // A restored installation is not a new award. Leave the page unobstructed.
          closeGuide();
          try { document.dispatchEvent(new CustomEvent('kp:install-receipt')); } catch (_) {}
          return false;
        }
        var until = (serverUntil && serverUntil > now) ? serverUntil : (now + DAY);
        claimedFor = generation;
      reloadBalance(); changed();
        var credit = syncInstallMoney(version);
        try { KPAdTrial.set(until, 'pwa_install'); } catch (e6) {}
        try { if (window.KP && KP.track) KP.track('install_reward_granted', { tickets: TICKETS, nyang: NYANG, adfree_until: until, source: src }); } catch (e7) {}
        try { refreshBadges(true); } catch (e9) {}
        try { if (window.KP && KP.tickets && KP.tickets.refreshHeader) KP.tickets.refreshHeader(true); } catch (e10) {}
        try { if (window.KP && KP.refreshKeepBar) KP.refreshKeepBar(); } catch (e11) {}
        dropCtas();
        /* PR#103E · E-06 — 바탕화면 설치 +3장(#8) 최상단 축하 팝업 (기존 보상 카드 병행) */
        try { if (window.KP_CELEBRATE) window.KP_CELEBRATE.show({ kind: 'ticket', amount: TICKETS, source: 'install' }); } catch (eCelI) {}
        showReward(false,credit);
        return true;
      }
    var owner = accountToken();
    if (!owner) { granting = false; return false; }
    var version = generation;
    request('member',{action:'install_reward', device:device(),lang:LANG}).then(function (r) {
      if (!r || owner !== accountToken() || !validSession(version) || r.install_rewarded !== true || (!r.already && r.granted !== true)) { granting = false; return; }
      finish(!!r.already, Date.parse(r.trial_adfree_until || '') || 0);
    });
    return true;
    }

    /* 2026-12-24 #67298 — 설치된 앱(standalone)으로 열었으면 보상 자동 지급. appinstalled 이벤트 직후에도 같은 창고 */
    function autoGrantIfInstalled() {
      try { if (isTrulyInstalled() && canInstallGrant()) grant('app_installed', true); } catch (e) {}
    }
    try { window.__kpOnAppInstalled = autoGrantIfInstalled; } catch (eG) {}
    try { setTimeout(autoGrantIfInstalled, 900); } catch (eG2) {}
    return { eligible: eligible, claimed: claimed, cta: cta, grant: grant, start: start, openGuide: openGuide, showReward: showReward, dropCtas: dropCtas, isTrulyInstalled: isTrulyInstalled, canInstallGrant: canInstallGrant, TICKETS: TICKETS, NYANG: NYANG, ADFREE_MS: DAY };
  })();

  /* 로그인 회원 동기화 — 서버가 내려준 adfree_trial_until(체험 전용)만 체험 타이머에 반영한다. ad_free(유료)는 절대 건드리지 않는다. */
  function kpTrialFromMember() {
    try {
      var m = JSON.parse(localStorage.getItem('korenart_member_v1') || 'null');
      if (!m) return;
      var u = Date.parse(m.adfree_trial_until || '') || 0;
      if (u > Date.now()) window.KPAdTrial.set(u, 'server');
    } catch (e) {}
  }
  try {
    kpTrialFromMember();
    document.addEventListener('km:member', kpTrialFromMember);
    window.addEventListener('storage', function (ev) { if (ev && (ev.key === 'korenart_member_v1' || ev.key === 'korenart_member_token_v1')) kpTrialFromMember(); });
  } catch (eTM) {}

  /* CTA · 가이드 · 보상 카드 스타일 — KORENART 오렌지(#EA580C) 미션 스타일 */
  var KP_IR_CSS = '' +
    '.kp-ircta{margin:10px 0 4px;padding:11px 12px;border-radius:14px;border:2px solid #EA580C;background:linear-gradient(180deg,#FFF7F0,#FFE7D4);color:#7C2D12;font-family:inherit;box-sizing:border-box;text-align:center}' +
    '.kp-ircta__h{display:block;font-size:14.5px;font-weight:900;line-height:1.35;color:#9A3412;word-break:keep-all}' +
    '.kp-ircta__l{list-style:none;margin:7px 0 9px;padding:0;display:grid;gap:5px}' +
    '.kp-ircta__i{background:#fff;border:1.5px solid #FDBA74;border-radius:10px;padding:7px 9px;font-size:13.5px;font-weight:900;color:#7C2D12;line-height:1.3}' +
    '.kp-ircta__btn{display:flex;align-items:center;justify-content:center;width:100%;min-height:48px;padding:10px 12px;border:none;border-radius:12px;background:#EA580C;color:#fff;font-family:inherit;font-weight:900;font-size:15.5px;line-height:1.25;cursor:pointer;box-shadow:0 3px 0 #9A3412}' +
    '.kp-ircta__btn:active{transform:translateY(1px);box-shadow:0 2px 0 #9A3412}' +
    'a.kp-ircta__btn{text-decoration:none !important;box-sizing:border-box}' +
    '.kp-ircta__sub{margin:6px 0 0;font-size:12.5px;font-weight:700;line-height:1.45;color:#7C2D12;word-break:keep-all}' +
    '.kp-ircta__more{display:block;width:100%;margin-top:8px;min-height:38px;border:1.5px solid #E7C9B0;border-radius:10px;background:#fff;color:#7C5A3C;font-family:inherit;font-weight:900;font-size:13px;cursor:pointer}' +
    '.kp-irguide-back{position:fixed;inset:0;z-index:100400;background:rgba(12,10,8,.6);display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box}' +
    '.kp-irguide,.kp-irrw{position:relative;width:100%;max-width:400px;max-height:88vh;overflow:auto;background:#FFFDF8;border:2px solid #EA580C;border-radius:18px;padding:18px 16px 14px;box-shadow:0 18px 50px rgba(0,0,0,.4);color:#2B1405;font-family:inherit;text-align:center;box-sizing:border-box}' +
    '.kp-irguide__x{position:absolute;top:8px;right:8px;width:34px;height:34px;border-radius:50%;border:1.5px solid #E7C9B0;background:#fff;font-size:16px;font-weight:900;cursor:pointer;line-height:1;color:#7C2D12}' +
    '.kp-irguide__h,.kp-irrw__h{margin:0 26px 8px 0;font-size:18px;font-weight:900;line-height:1.35;color:#9A3412;text-align:left;word-break:keep-all}' +
    '.kp-irguide__steps{list-style:none;margin:6px 0 10px;padding:0;display:grid;gap:8px;text-align:left}' +
    '.kp-irguide__s{display:flex;align-items:flex-start;gap:9px;background:#FFF3E8;border:1.5px solid #FDBA74;border-radius:12px;padding:10px 11px}' +
    '.kp-irguide__zero{margin:0 0 8px;display:flex;flex-direction:column;gap:2px;background:#FFF0D0;border:1px solid #E7C27A;border-radius:10px;padding:7px 9px;font-size:13px;line-height:1.4;text-align:center}' +
    '.kp-irguide__zero b{font-weight:900;color:#7A4A00}' +
    '.kp-irguide__zero small{font-weight:700;font-size:11.5px;color:#8A6A2E}' +
    '.kp-irguide__n{flex:none;width:26px;height:26px;border-radius:50%;background:#EA580C;color:#fff;font-weight:900;font-size:14px;display:flex;align-items:center;justify-content:center}' +
    '.kp-irguide__t{font-size:14.5px;font-weight:800;line-height:1.45;color:#3B1A06;word-break:keep-all}' +
    '.kp-irguide__alt{display:block;margin:4px 0 8px;font-size:13.5px;font-weight:900;color:#C2410C;text-decoration:underline}' +
    '.kp-irguide__later{display:block;width:100%;margin-top:8px;min-height:40px;border:1.5px solid #E7C9B0;border-radius:10px;background:#fff;color:#7C5A3C;font-weight:900;font-size:13.5px;cursor:pointer}' +
    '#kp-irreward .kp-irrw{box-sizing:border-box;max-height:88dvh}#kp-irreward .kp-irguide__x{width:44px;height:44px;z-index:1}' +
    '#kp-irreward .kp-irrw__h{margin-right:40px;min-height:36px}#kp-irreward .kpb-inline{display:flex;align-items:center;flex-direction:row;gap:10px;margin:0}' +
    '#kp-irreward .kpb-avatar{pointer-events:auto;width:54px;height:54px;flex:none;cursor:pointer}#kp-irreward .kpb-bubble{min-width:0;overflow-wrap:anywhere}' +
    '#kp-irreward .kpb-text{font-size:15px;line-height:1.4}#kp-irreward .kp-ircta__btn{min-height:44px}' +
    '.kp-irrw__sub{margin:0 0 10px;font-size:13.5px;font-weight:700;line-height:1.5;color:#5B3A22;text-align:left}' +
    '.kp-irrw__l{list-style:none;margin:0 0 10px;padding:0;display:grid;gap:7px}' +
    '.kp-irrw__i{background:#FFF3E8;border:1.5px solid #FDBA74;border-radius:12px;padding:10px;font-size:15px;font-weight:900;color:#7C2D12}' +
    '.kp-irrw__note{margin:0 0 10px;font-size:12px;font-weight:700;line-height:1.45;color:#7C5A3C;text-align:left}' +
    '.kp-irguide__hint,.kp-irrw__hint{margin:0 0 10px;font-size:11.5px;font-weight:700;line-height:1.45;color:#6B4A2A;text-align:center}' +
    /* ::KP_INSTALL_REWARD_20261223:: 3단계 퍼널(① 1회성 미션 → ② 친구 초대 → ③ 구독) 스텝 헤더 */
    '.nyfunnel__step{font-size:13.5px;font-weight:900;color:#9A3412;background:#FFF3E8;border:1.5px solid #FDBA74;border-radius:10px;padding:6px 9px;line-height:1.35;margin-top:2px;word-break:keep-all}' +
    '.ktl-step{margin-top:4px}';

  /* ===== ::KP_INSTALL_REWARD_20261223:: 3단계 퍼널 공용 도우미 =====
     · 어디서든 "마지막 단계 = 어디서든 똑같은 통합 구독 팝업(sub-modal)" 으로 연결한다.
       (KORENART_SUB_MODAL.open() → sub_monthly.webp / sub_annual.webp · 7개국 혜택 팝업과 동일한 그 팝업)
     · sub-modal 스크립트가 없는 페이지(brain · fortune · talk)에서는 같은 주소로 이동한다. */
  function kpSubModalOpen() {
    try {
      if (window.KORENART_SUB_MODAL && typeof window.KORENART_SUB_MODAL.open === 'function') { window.KORENART_SUB_MODAL.open(); return true; }
    } catch (e) {}
    return false;
  }
  function kpSubUrl() {
    try { if (window.KP && KP.nyang && KP.nyang.subUrl) return KP.nyang.subUrl(); } catch (e) {}
    try { if (window.KORENART_SUBSCRIBE_URL) return window.KORENART_SUBSCRIBE_URL; } catch (e1) {}
    return 'https://korenart.kr/store/' + (LANG === 'ko' ? 'ko' : LANG) + '/?subscribe=1';
  }
  window.KPSub = { open: kpSubModalOpen, url: kpSubUrl };

  /* 1회성 미션이 완료되면 열린 모달에서도 즉시 그 줄을 지운다(이메일 · AI 미션 · PWA 바탕화면 추가) */
  function kpRowOf(el) { try { return (el.closest && el.closest('.ktl-row')) || el; } catch (e) { return el; } }
  function kpTicketFunnelSync(root) {
    if (!root) return;
    var iv = setInterval(function () {
      try {
        if (!document.body.contains(root)) { clearInterval(iv); return; }
        var logged = isLoggedIn(), mission = missionDone();
        if (logged) { var e = root.querySelector('[data-kp-m="email"]'); if (e) { var er = kpRowOf(e); if (er.parentNode) er.parentNode.removeChild(er); } }
        if (mission) { var a = root.querySelector('[data-kp-m="ai"]'); if (a) { var ar = kpRowOf(a); if (ar.parentNode) ar.parentNode.removeChild(ar); } }
        var ins = root.querySelector('[data-kp-m="install"]');
        if (ins) { var ok = false; try { ok = !!(window.KPInstallReward && window.KPInstallReward.eligible && window.KPInstallReward.eligible()); } catch (e0) {} if (!ok && ins.parentNode) ins.parentNode.removeChild(ins); }
        var s1 = root.querySelector('[data-kp-step="1"]');
        if (s1) {
          var left = s1.querySelectorAll('[data-kp-m]').length;
          var head = s1.querySelector('[data-kp-step1-head]');
          if (head) head.style.display = left ? '' : 'none';
          if (!left) { s1.style.display = 'none'; try { s1.setAttribute('data-kp-step-done', '1'); } catch (e2) {} }
        }
      } catch (e) {}
    }, 900);
  }

  /* ---------- 7개국 문구 ---------- */
  var TX = {
  "ko": {
    "close": "닫기",
    "shareCopied": "초대 링크를 복사했어요",
    "paradeTitle": "웹에서 전권 무료 보기",
    "paradeSub": "무료",
    "modalCount": "무료"
  },
  "en": {
    "close": "Close",
    "shareCopied": "Invite link copied",
    "paradeTitle": "Read the full book free online",
    "paradeSub": "Free",
    "modalCount": "Free"
  },
  "ja": {
    "close": "閉じる",
    "shareCopied": "招待リンクをコピーしました",
    "paradeTitle": "ウェブで全編無料で読む",
    "paradeSub": "無料",
    "modalCount": "無料"
  },
  "zh": {
    "close": "關閉",
    "shareCopied": "已複製邀請連結",
    "paradeTitle": "線上免費閱讀全書",
    "paradeSub": "免費",
    "modalCount": "免費"
  },
  "de": {
    "close": "Schließen",
    "shareCopied": "Einladungslink kopiert",
    "paradeTitle": "Online kostenlos lesen",
    "paradeSub": "Gratis",
    "modalCount": "Gratis"
  },
  "fr": {
    "close": "Fermer",
    "shareCopied": "Lien d’invitation copié",
    "paradeTitle": "Lire tout le livre gratuitement en ligne",
    "paradeSub": "Gratuit",
    "modalCount": "Gratuit"
  },
  "es": {
    "close": "Cerrar",
    "shareCopied": "Enlace de invitación copiado",
    "paradeTitle": "Leer el libro completo gratis en línea",
    "paradeSub": "Gratis",
    "modalCount": "Gratis"
  }
};
  function t(k, vars) {
    var d = TX[LANG] || TX.ko;
    var s = (d[k] != null) ? d[k] : (TX.ko[k] != null ? TX.ko[k] : k);
    if (vars) for (var x in vars) s = s.split('{' + x + '}').join(vars[x]);
    return s;
  }

  /* ---------- 공용 저장소 ---------- */
  var K_MEMBER = 'korenart_member_v1';
  var K_NAV = ('knplay_nyang_v2' + (LANG === 'ko' ? '' : '_' + LANG));
  var K_SELF_REF = 'korenart_my_ref_v1';
  var DAILY_SHARE_CAP = 0, SHARE_REWARD=0;

  var INVITE_REWARD = 3;
  var DAILY_GAME_CAP = 2;
  var EXCHANGE_UNITS = 1000;               /* nyang.js PASS_UNITS 과 동일 (1,000 = 1,000만 냥 = 10M Coins …) */

  var KP_RX = {
    ko: {
      book: "웹에서 전권 무료 보기",
      fortune: "내 것도 보고 가족 것도 보고 — AI 정밀 상담과 사주 A4 인쇄는 유료 이용 또는 구독으로 제공해요.",
      spend: "웹에서 전권 무료 보기",
      gain: "웹에서 전권 무료 보기",
      welcome: "로그인했습니다.",
      exToNyang: "게임머니(냥)는 게임 전용이에요. 매일 +300만 냥",
      exToTicket: "웹에서 전권 무료 보기",
      nyangPlus: '게임머니 +{N}이 들어왔어요 ({B} → {A})!',
      nyangMinus: '게임머니 -{N}이 빠져나갔어요 ({B} → {A}).'
    },
    en: {
      book: "Read the full book free online",
      fortune: "For you and your family — In-depth AI consultations and A4 birth chart prints require payment or a subscription.",
      spend: "Read the full book free online",
      gain: "Read the full book free online",
      welcome: "Signed in.",
      exToNyang: "Game coins are for games only. +3 million daily.",
      exToTicket: "Read the full book free online",
      nyangPlus: '+{N} of game money arrived ({B} → {A})!',
      nyangMinus: '-{N} of game money spent ({B} → {A}).'
    },
    ja: {
      book: "ウェブで全編無料で読む",
      fortune: "自分の分も家族の分も — AIの詳しい相談と四柱推命のA4印刷は、有料または定期購読で利用できます。",
      spend: "ウェブで全編無料で読む",
      gain: "ウェブで全編無料で読む",
      welcome: "ログインしました。",
      exToNyang: "ゲームマネーはゲーム専用です。毎日300万コイン追加。",
      exToTicket: "ウェブで全編無料で読む",
      nyangPlus: 'ゲームマネー +{N}が入りました（{B} → {A}）！',
      nyangMinus: 'ゲームマネー -{N}が減りました（{B} → {A}）。'
    },
    zh: {
      book: "線上免費閱讀全書",
      fortune: "自己的和家人的都能看 — AI 深度諮詢與八字命盤 A4 列印須付費或訂閱。",
      spend: "線上免費閱讀全書",
      gain: "線上免費閱讀全書",
      welcome: "已登入。",
      exToNyang: "遊戲幣僅供遊戲使用，每天增加 300 萬枚。",
      exToTicket: "線上免費閱讀全書",
      nyangPlus: '遊戲金幣 +{N} 已入帳（{B} → {A}）！',
      nyangMinus: '遊戲金幣 -{N} 已扣除（{B} → {A}）。'
    },
    de: {
      book: "Online kostenlos lesen",
      fortune: "Für dich und deine Familie — Für ausführliche KI-Beratungen und A4-Horoskopausdrucke brauchst du einen Einzelkauf oder ein Abo.",
      spend: "Online kostenlos lesen",
      gain: "Online kostenlos lesen",
      welcome: "Du bist angemeldet.",
      exToNyang: "Spielmünzen sind nur zum Spielen da. Täglich kommen 3 Millionen dazu.",
      exToTicket: "Online kostenlos lesen",
      nyangPlus: '+{N} Spielgeld erhalten ({B} → {A})!',
      nyangMinus: '-{N} Spielgeld abgezogen ({B} → {A}).'
    },
    fr: {
      book: "Lire tout le livre gratuitement en ligne",
      fortune: "Pour vous et votre famille — Les consultations approfondies par IA et l’impression A4 du thème natal sont payantes ou accessibles sur abonnement.",
      spend: "Lire tout le livre gratuitement en ligne",
      gain: "Lire tout le livre gratuitement en ligne",
      welcome: "Connexion réussie.",
      exToNyang: "Les pièces sont réservées aux jeux. Vous en recevez 3 millions par jour.",
      exToTicket: "Lire tout le livre gratuitement en ligne",
      nyangPlus: '+{N} de monnaie de jeu ajoutés ({B} → {A}) !',
      nyangMinus: '-{N} de monnaie de jeu déduits ({B} → {A}).'
    },
    es: {
      book: "Leer el libro completo gratis en línea",
      fortune: "Para ti y tu familia — Las consultas detalladas con IA y la impresión de la carta natal en A4 requieren pago o suscripción.",
      spend: "Leer el libro completo gratis en línea",
      gain: "Leer el libro completo gratis en línea",
      welcome: "Has iniciado sesión.",
      exToNyang: "Las monedas solo sirven para jugar. Recibes 3 millones al día.",
      exToTicket: "Leer el libro completo gratis en línea",
      nyangPlus: '¡+{N} de moneda de juego añadidos ({B} → {A})!',
      nyangMinus: '-{N} de moneda de juego descontados ({B} → {A}).'
    }
  };
  function kpNyangText(v) {
    v = Math.round(Number(v) || 0);
    try {
      if (LANG === 'ko') return v === 0 ? '0냥' : v.toLocaleString('en-US') + '만 냥';
      if (LANG === 'en') return v === 0 ? '0 Coins' : String(Math.round(v / 100 * 100) / 100) + 'M Coins';
      if (LANG === 'ja') return v === 0 ? '0両' : v.toLocaleString('en-US') + '万両';
      if (LANG === 'zh') return v === 0 ? '0金幣' : v.toLocaleString('en-US') + '萬金幣';
      var c = v * 10000;
      if (LANG === 'de') return c >= 1000000 ? (Math.round(c / 10000) / 100).toLocaleString('de-DE') + ' Mio. Münzen' : c.toLocaleString('de-DE') + ' Münzen';
      if (LANG === 'fr') return c >= 1000000 ? (Math.round(c / 10000) / 100).toLocaleString('fr-FR') + ' M Pièces' : c.toLocaleString('fr-FR') + ' Pièces';
      if (LANG === 'es') return c >= 1000000 ? (Math.round(c / 10000) / 100).toLocaleString('es-ES') + ' M Monedas' : c.toLocaleString('es-ES') + ' Monedas';
      return String(c);
    } catch (e) { return String(v); }
  }
  function kpNyangUnitsNow() {
    try { if (window.KP && KP.nyang && typeof KP.nyang.bal === 'function') return Math.max(0, Math.round(Number(KP.nyang.bal()) || 0)); } catch (e0) {}
    try { var o = jget(('knplay_nyang_v2' + (LANG === 'ko' ? '' : '_' + LANG))); return (o && typeof o === 'object') ? Math.max(0, Math.round(Number(o.bal) || 0)) : 0; } catch (e1) { return 0; }
  }
  var kpRxTimer = 0;
  function kpRxSound(kind) {
    try {
      var on = true;
      try { if (window.KP && KP.sfx && typeof KP.sfx.isEnabled === 'function') on = KP.sfx.isEnabled(); else on = (localStorage.getItem('knplay_sfx') !== '0'); } catch (e0) {}
      if (!on) return;
      try { if (window.KP && KP.sfx && typeof KP.sfx.play === 'function') { KP.sfx.play('chip'); return; } } catch (e1) {}
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      var ac = kpRxSound.ac || (kpRxSound.ac = new AC());
      if (ac.state === 'suspended') { try { ac.resume(); } catch (e2) {} }
      var t0 = ac.currentTime + 0.01;
      var freqs = (kind === 'gain' || kind === 'welcome' || kind === 'nyangPlus' || kind === 'exToTicket') ? [784, 1175] : (kind === 'book' || kind === 'fortune') ? [659, 988, 1319] : [660, 880];
      for (var i = 0; i < freqs.length; i++) {
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = 'triangle'; o.frequency.value = freqs[i];
        g.gain.setValueAtTime(0.0001, t0 + i * 0.065);
        g.gain.exponentialRampToValueAtTime(0.075, t0 + i * 0.065 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.065 + 0.17);
        o.connect(g); g.connect(ac.destination);
        o.start(t0 + i * 0.065); o.stop(t0 + i * 0.065 + 0.19);
      }
    } catch (e) {}
  }
  function kpRxVibrate() { try { if (typeof navigator === 'undefined' || !navigator.vibrate || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return; navigator.vibrate(25); } catch (e) {} }
  function kpPulseNyang() {
    try {
      var els = document.querySelectorAll('[data-nyang-amt],[data-nyang-bal],[data-nyang-chip],[data-nyang-bal-room]');
      for (var i = 0; i < els.length; i++) {
        var e = els[i];
        e.classList.remove('ktl-bump'); void e.offsetWidth; e.classList.add('ktl-bump');
        (function (el) { setTimeout(function () { try { el.classList.remove('ktl-bump'); } catch (er) {} }, 1100); })(e);
      }
    } catch (e) {}
  }
  function kpRxToast(text) {
    try {
      try { ensureCss(); } catch (e0) {}
      var el = document.getElementById('kp-react-toast');
      if (!el) {
        el = document.createElement('div'); el.id = 'kp-react-toast'; el.className = 'kp-react-toast';
        el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); el.setAttribute('data-kp-react', '1');
        document.body.appendChild(el);
      }
      el.textContent = text || '';
      el.hidden = false;
      try { el.classList.remove('kp-rx-pop'); void el.offsetWidth; el.classList.add('kp-rx-pop'); } catch (e1) {}
      clearTimeout(kpRxTimer);
      kpRxTimer = setTimeout(function () { try { el.hidden = true; } catch (e2) {} }, 2900);
    } catch (e) {}
  }
  var KP_ARM_TXT = window.KP_ARM_TXT = {"ko":{"btn":"웹에서 전권 무료 보기","bubble":"웹에서 전권 무료 보기"},"en":{"btn":"Read the full book free online","bubble":"Read the full book free online"},"ja":{"btn":"ウェブで全編無料で読む","bubble":"ウェブで全編無料で読む"},"zh":{"btn":"線上免費閱讀全書","bubble":"線上免費閱讀全書"},"de":{"btn":"Online kostenlos lesen","bubble":"Online kostenlos lesen"},"fr":{"btn":"Lire tout le livre gratuitement en ligne","bubble":"Lire tout le livre gratuitement en ligne"},"es":{"btn":"Leer el libro completo gratis en línea","bubble":"Leer el libro completo gratis en línea"}};
  var KP_DONE_TXT = window.KP_DONE_TXT = {"ko":{"toast":"웹에서 전권 무료 보기","bubble":"웹에서 전권 무료 보기"},"en":{"toast":"Read the full book free online","bubble":"Read the full book free online"},"ja":{"toast":"ウェブで全編無料で読む","bubble":"ウェブで全編無料で読む"},"zh":{"toast":"線上免費閱讀全書","bubble":"線上免費閱讀全書"},"de":{"toast":"Online kostenlos lesen","bubble":"Online kostenlos lesen"},"fr":{"toast":"Lire tout le livre gratuitement en ligne","bubble":"Lire tout le livre gratuitement en ligne"},"es":{"toast":"Leer el libro completo gratis en línea","bubble":"Leer el libro completo gratis en línea"}};
  window.KPReact = {
    show: function (kind, d) {
      try {
        d = d || {};
        var T = KP_RX[LANG] || KP_RX.ko;
        var tpl = T[kind] || '';
        if (!tpl) return '';
        var msg = String(tpl)
          .replace(/\{D\}/g, String(d.D == null ? (d.delta != null ? Math.abs(d.delta) : '') : d.D))
          .replace(/\{B\}/g, String(d.B == null ? (d.before == null ? '' : d.before) : d.B))
          .replace(/\{A\}/g, String(d.A == null ? (d.after == null ? '' : d.after) : d.A))
          .replace(/\{N\}/g, String(d.N == null ? '' : d.N));
        /* KPB_WAVE11 · 2026-12-24 Wave 11 #71518 — KPReact → 반려친구 말풍선 1줄 어댑터 (중복 토스트 0 · 게임 중 0) */
        var kpbEvt = ({ spend: 'ticket_spend', book: 'book_unlock', fortune: 'fortune_unlock', gain: 'ticket_add', welcome: 'signup_done', exToNyang: 'ticket_spend', exToTicket: 'ticket_add', nyangPlus: 'nyang_change', nyangMinus: 'nyang_change' })[kind] || 'ticket_add';
        if (window.korenPet && typeof window.korenPet.say === 'function') { try { window.korenPet.say(kpbEvt, msg); } catch (eKpb) { kpRxToast(msg); kpRxSound(kind); } }
        else { kpRxToast(msg); kpRxSound(kind); }
        kpRxVibrate();
        if (kind === 'nyangPlus' || kind === 'nyangMinus') kpPulseNyang(); else bumpBadges();
        return msg;
      } catch (e) { return ''; }
    },
    text: function (msg) { kpRxToast(msg); kpRxSound('info'); kpRxVibrate(); },
    cue: function (kind) { kpRxSound(kind || "book"); kpRxVibrate(); },
    nyang: kpNyangText
  };

  // The displayed balance is a session-scoped snapshot. Only the server changes it.
  var account = '', generation = 0, balance = 0, confirmed = false, readSeq = 0;
  var gameStatus = null, mutation = null, statusTask = null;
  var apiRoot = 'https://korenart-reviews-api.korenart2030.workers.dev/api/';
  function clientId() {
    var a = new Uint32Array(4);
    window.crypto.getRandomValues(a);
    return Array.from(a, function (x) { return x.toString(16).padStart(8,'0'); }).join('');
  }
  function hasSession() { return !!account && account === accountToken(); }
  function validBalance(value) { return Number.isSafeInteger(value) && value >= 0; }
  function total() { return hasSession() && confirmed ? balance : 0; }
  function publish(before, kind, silent) {
    var n = total();
    var detail = { total:n, before:before, after:n, delta:n-before, D:Math.abs(n-before), kind:kind || 'sync', silent:silent !== false };
    document.dispatchEvent(new CustomEvent('kp:tickets-changed', {detail:detail}));
    document.dispatchEvent(new CustomEvent('ktl:tickets', {detail:detail}));
    if (window.KP && KP.tickets && KP.tickets.refreshHeader) KP.tickets.refreshHeader(false);
    if (window.KORENART_MASTER_FRAME && KORENART_MASTER_FRAME.refresh) KORENART_MASTER_FRAME.refresh();
  }
  function changeSession() {
    var key = accountToken();
    if (account === key) return false;
    if (account || !key) {
      shopMarker = '';
      try { sessionStorage.removeItem(('kp_shop_tab' + (LANG === 'ko' ? '' : '_' + LANG))); sessionStorage.removeItem(('shop.visit.pending' + (LANG === 'ko' ? '' : '_' + LANG))); } catch (_) {}
    }
    account = key;
    generation++;
    readSeq++;
    statusTask = mutation = gameStatus = null;
    balance = 0;
    confirmed = false;
    sharePending = false;
    if (window.KPTicketPet && window.KPTicketPet.dismiss) window.KPTicketPet.dismiss();
    document.querySelectorAll('#kp-ticket-pet,#kp-ticket-flash,[data-ticket-grant]').forEach(function (el) { el.remove(); });
    document.documentElement.classList.remove('kp-ticket-ack');
    if (window.korenPetBubble && window.korenPetBubble.clear) window.korenPetBubble.clear();
    closeModal();
    publish(0);
    return true;
  }
  function validSession(version) { return version === generation && hasSession(); }
  function request(path, payload) {
    var tk = account, version = generation;
    if (!validSession(version)) return Promise.resolve(null);
    var opt = { method:payload ? 'POST' : 'GET', cache:'no-store', redirect:'error', headers:{ Authorization:'Bearer ' + tk } };
    if (payload) {
      opt.headers['Content-Type'] = 'application/json';
      opt.body = JSON.stringify(Object.assign({}, payload, path === 'member' ? {token:tk} : {}, {lang:LANG}));
    }
    var ctrl = new AbortController(), timer = setTimeout(function () { ctrl.abort(); }, 12000);
    opt.signal = ctrl.signal;
    if (path === 'nyang/sync') opt.keepalive = true;
    return fetch(apiRoot + path + (path.indexOf('?')<0?'?':'&')+'lang='+encodeURIComponent(LANG), opt).then(async function (r) {
      var j = await r.json().catch(function () { return null; });
      if (!validSession(version)) return null;
      var code = j && j.error && (j.error.code || j.error);
      if (r.status === 401 || /^(INVALID_TOKEN|TOKEN_EXPIRED|UNAUTHORIZED)$/.test(code)) {
        try {
          [tokenKey, 'knplay_token_v1', 'knplay_member_email_v1', 'korenart_member_v1'].forEach(function (k) { localStorage.removeItem(k); });
          document.cookie = tokenKey + '=; Path=/; Max-Age=0; SameSite=Lax';
        } catch (_) {}
        changeSession();
        if (window.KorenartMember && window.KorenartMember.clearSession) window.KorenartMember.clearSession();
        else document.dispatchEvent(new CustomEvent('km:member'));
        return null;
      }
      if (!r.ok || !j || j.ok !== true) {
        if (path === 'reward/ticket' && payload && payload.source === 'shop' && r.status === 409 && j) {
          return {ok:false,reason:code,retry_after_ms:Number(j.retry_after_ms)||0};
        }
        return null;
      }
      if (path !== 'member' && j.lang && j.lang !== LANG) return null;
      return path === 'member' ? j.data : j;
    }).catch(function () { return null; }).finally(function () { clearTimeout(timer); });
  }
  function refreshBalance() {
    changeSession();
    if (!hasSession()) return Promise.resolve(false);
    if (statusTask) return statusTask;
    var version = generation, seq = ++readSeq;
    statusTask = request('reward/status').then(function (result) {
      if (seq !== readSeq || !validSession(version)) return false;
      var before = total(), wasConfirmed = confirmed;
      if (!result || (result.lang && result.lang !== LANG) || !validBalance(result.free_credits)) return false;
      confirmed = true;
      balance = result.free_credits;
      gameStatus = result;
      publish(before);
      /* PR#103E · E-06 — 백그라운드 적립(#2 친구 초대 가입 +3장 등)도 최상단 축하 팝업.
         이미 다른 축하(ai_mission·newsletter 등)가 1.5초 안에 떴으면 중복 표시하지 않는다. */
      if (wasConfirmed && confirmed && balance > before && Date.now() - (window.__kpCelLastAt || 0) > 1500) {
        try { if (window.KP_CELEBRATE) KP_CELEBRATE.show({ kind: 'ticket', amount: balance - before, source: 'invite', before: before, after: balance }); } catch (eCel3) {}
      }
      return confirmed;
    }).finally(function () { if (seq === readSeq) statusTask = null; });
    return statusTask;
  }
  function invalidate() { ++readSeq; statusTask = null; }
  function reloadBalance() { invalidate(); return refreshBalance(); }
  function changed() {
    try { localStorage.setItem('kp_pass_refresh', clientId()); } catch (_) {}
  }
  function memberChanged() {
    if (changeSession() || !mutation) reloadBalance();
  }
  function rejectLocal() {
    if (!kpLoginOk()) kpTicketLoginPrompt();
    return { ok:false, reason:kpLoginOk() ? 'server_required' : 'login_required', before:total(), after:total(), delta:0 };
  }
  async function mutate(path, data, test, kind) {
    changeSession();
    if (!hasSession()) { kpTicketLoginPrompt(); return null; }
    if (mutation) return null;
    var id = {}, version = generation;
    mutation = id;
    invalidate();
    try {
      var reply = await request(path, data);
      if (!validSession(version)) return null;
      var n = reply && (reply.member ? reply.member.free_credits : reply.free_credits);
      if (!reply || !validBalance(n) || !test(reply)) { reloadBalance(); return null; }
      invalidate();
      var before = total();
      confirmed = true;
      balance = n;
      publish(before, kind, false);
      changed();
      return reply;
    } finally { if (mutation === id) mutation = null; }
  }
  var shopMessages = {"ko":"웹에서 전권 무료 보기","en":"Read the full book free online","ja":"ウェブで全編無料で読む","zh":"線上免費閱讀全書","de":"Online kostenlos lesen","fr":"Lire tout le livre gratuitement en ligne","es":"Leer el libro completo gratis en línea"};
  // This random tab reference is never an authentication credential.
  var shopMarker = '';
  function shopSession() {
    changeSession();
    if (!hasSession()) return '';
    if (!shopMarker) {
      try { shopMarker = sessionStorage.getItem(('kp_shop_tab' + (LANG === 'ko' ? '' : '_' + LANG))) || ''; } catch (_) {}
      if (!/^[0-9a-f]{32}$/.test(shopMarker)) {
        shopMarker = clientId();
        try { sessionStorage.setItem(('kp_shop_tab' + (LANG === 'ko' ? '' : '_' + LANG)),shopMarker); } catch (_) {}
      }
    }
    return shopMarker;
  }
  function shopToday() {
    return new Date(Date.now()+32400000).toISOString().slice(0,10);
  }
  function shopUsed() {
    return hasSession() && gameStatus && gameStatus.shop_daily_used===1 &&
      (!gameStatus.day_key || gameStatus.day_key===shopToday()) ? 1 : 0;
  }
  function shopRollover() {
    if (location.pathname.indexOf('/shop/')!==0) return;
    var at=86400000-((Date.now()+32400000)%86400000)+150;
    setTimeout(function rollover() {
      if (!document.hidden && hasSession()) {
        if (mutation) { setTimeout(rollover,1000); return; }
        reloadBalance();
      }
      shopRollover();
    },at);
  }
  shopRollover();
  async function shopVisit(phase, attempt) {
    changeSession();
    if (!hasSession()) return {ok:false,error:'LOGIN_REQUIRED'};
    if (phase !== 'daily' && phase !== 'start' && (phase !== 'claim' || !/^[a-f0-9]{32}$/.test(String(attempt)))) {
      return {ok:false,error:'INVALID_ATTEMPT'};
    }
    var data = {source:'shop',phase:phase,lang:LANG}, seq = generation;
    if (phase === 'claim') data.attempt = attempt;
    if (mutation) return {ok:false,error:'BUSY'};
    var id = {};
    mutation = id;
    invalidate();
    try {
      var result = await request('reward/ticket', data);
      if (!validSession(seq)) return {ok:false,error:'LOGIN_REQUIRED'};
      if (!result || result.ok !== true || !validBalance(result.free_credits)) {
        return {ok:false,error:result && result.reason || 'UNAVAILABLE',retry_after_ms:result && result.retry_after_ms};
      }
      var grant = (phase === 'daily' || phase === 'claim') && result.granted === true && result.credits === 1 && result.duplicate !== true;
      var already = result.already === true && result.shop_daily_used === 1;
      var started = phase === 'start' && result.started === true && /^[a-f0-9]{32}$/.test(result.attempt);
      if (!grant && !already && !started) return {ok:false,error:'UNCONFIRMED'};
      if (started) return {ok:true,attempt:result.attempt};
      var before = total();
      invalidate();
      confirmed = true;
      balance = result.free_credits;
      if (gameStatus) {
        if (result.day_key) gameStatus.day_key = result.day_key;
        gameStatus.shop_daily_used = 1;
        gameStatus.free_credits = balance;
      }
      publish(before,'shop',true);
      if (grant) {
        changed();
        var label = shopMessages[LANG] || shopMessages.en;
        if (!(window.korenPetBubble && window.korenPetBubble.say('shop_reward',label,null,{duration:4700}))) kpRxToast(label);
        /* PR#103E · E-06 — 출석 체크 +1장도 최상단 시청각 축하 팝업 */
        try { if (window.KP_CELEBRATE) window.KP_CELEBRATE.show({ kind: 'ticket', amount: 1, source: 'attendance', before: before, after: balance }); } catch (eCel4) {}
      }
      if (!gameStatus || (result.day_key && result.day_key!==shopToday())) reloadBalance();
      return {ok:true,granted:grant?1:0,already:already,balance:balance};
    } finally {
      if (mutation === id) mutation = null;
    }
  }

  function stageStart(game, stage) {
    changeSession();
    if (!hasSession()) return null;
    var start = {source:'game_stage',action:'start',game:game,stage:stage,client_id:clientId()};
    var version = generation;
    return request('reward/ticket', start).then(function (r) {
      if (!validSession(version) || !r || !r.started || !r.attempt_id) return null;
      return function () {
        if (!validSession(version)) return Promise.resolve(null);
        return mutate('reward/ticket', Object.assign({},start,{action:'complete',result:'win',attempt_id:r.attempt_id}),
          function (x) { return x.granted === true || x.already || x.capped || x.duplicate; }, 'gain');
      };
    });
  }
  async function petStamp() {
    changeSession();
    if (!hasSession()) return null;
    var r = await mutate('reward/ticket', {source:'pet_full',action:'stamp'}, function (j) {
      return validBalance(j.stamps) && j.stamps < 5;
    }, 'gain');
    if (r && gameStatus) {
      gameStatus.pet_stamps = r.stamps;
      gameStatus.pet_stamped_today = true;
    }
    return r;
  }
  function fortune(id, checkOnly) {
    changeSession();
    var data = {source:'fortune',client_id:id,action:checkOnly ? 'status' : 'unlock'};
    return checkOnly ? request('reward/ticket',data) :
      mutate('reward/ticket',data,function (x) { return x.unlocked === true; },'fortune');
  }
  window.KPTicketLedger = Object.freeze({
    total:total, memberFree:total, localTotal:function () { return 0; }, add:rejectLocal, spend:rejectLocal,
    raiseTo:total, repair:refreshBalance, refresh:reloadBalance, login:kpTicketLoginPrompt, authenticated:function () { return hasSession() && confirmed; },
    gameStatus:function () { return hasSession() && gameStatus ? Object.assign({},gameStatus,{free_credits:total()}) : null; },
    stageStart:stageStart, fortune:fortune, petStamp:petStamp
  });
  window.addEventListener('storage',function (ev) {
    if (!ev.key || ev.key === tokenKey || ev.key === 'kp_pass_refresh') reloadBalance();
  });
  window.addEventListener('pageshow',function (ev) { if (ev.persisted) reloadBalance(); });
  document.addEventListener('visibilitychange',function () { if (!document.hidden) refreshBalance(); });
  document.addEventListener('km:member', memberChanged);
  document.addEventListener('ksm:gift',reloadBalance);
  try {
    document.addEventListener('kp:tickets-changed', function (ev) {
      var d = (ev && ev.detail) || {};
      if (d.silent) return;
      var kind = d.kind || (d.delta >= 0 ? 'gain' : 'spend');
      /* PR#103E · E-06 — 기존 잔액 증가(이벤트 #4 반려친구 돌봄·#11 스테이지·#15 웰컴·#16 일반)는 최상단 축하 팝업 (차감은 기존 토스트 유지) */
      if ((d.delta || 0) > 0 && kind !== 'nyangPlus' && kind !== 'exToTicket') {
        try { if (window.KP_CELEBRATE && KP_CELEBRATE.show({ kind: 'ticket', amount: d.delta, source: kind === 'gain' ? 'ticket' : kind, before: d.before, after: d.after })) return; } catch (eCel) {}
      }
      window.KPReact.show(kind, d);
    });
    document.addEventListener('kp:nyang-changed', function (ev) {
      var d = (ev && ev.detail) || {};
      if (d.silent || !d.delta || document.body.matches('.playing,.detail-open') ||
          document.querySelector('#mpf-auth-ov,#km-overlay:not([hidden]),.result.result--modal:not([hidden]),.roommodal-back,#ktl-modal,.ksm-overlay:not([hidden])')) return;
      /* PR#103E · E-06 — 냥 보너스(#5 출석·7일·복귀·스테이지) 증가는 최상단 축하 팝업, 차감은 기존 토스트 */
      if (d.delta > 0) {
        try { if (window.KP_CELEBRATE && KP_CELEBRATE.show({ kind: 'nyang', unit: 'nyang', amount: d.delta, source: 'nyang_bonus', before: d.before, after: d.after })) return; } catch (eCel2) {}
      }
      window.KPReact.show(d.delta >= 0 ? 'nyangPlus' : 'nyangMinus', {
        delta: d.delta, D: Math.abs(d.delta),
        B: kpNyangText(d.before), A: kpNyangText(d.after), N: kpNyangText(Math.abs(d.delta))
      });
    });
  } catch (eRx) {}
  function kpGuardBtn(btn, fn, ms, after) {
    if (!btn) { try { fn(); } catch (e0) {} return; }
    if (btn.getAttribute('data-kp-busy') === '1') return;
    try { btn.setAttribute('data-kp-busy', '1'); if ('disabled' in btn) btn.disabled = true; } catch (e1) {}
    try { fn(); } catch (e2) {}
    setTimeout(function () {
      try { btn.removeAttribute('data-kp-busy'); if ('disabled' in btn) btn.disabled = false; } catch (e3) {}
      try { if (typeof after === 'function') after(); } catch (e4) {}
    }, ms || 800);
  }

  function ls(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function jget(k) { try { return JSON.parse(ls(k) || 'null'); } catch (e) { return null; } }
  function jset(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function today() {
    try {
      var d = new Date();
      return d.getFullYear() + '-' + (d.getMonth() + 1 < 10 ? '0' : '') + (d.getMonth() + 1) + '-' + (d.getDate() < 10 ? '0' : '') + d.getDate();
    } catch (e) { return ''; }
  }

  function member() { var m = jget(K_MEMBER); return (m && typeof m === 'object') ? m : null; }
  function isLoggedIn() { return kpLoginOk(); }
  function isVip() { return !!(hasSession() && confirmed && gameStatus && gameStatus.vip === true); }
  function missionDone() {
    try {
      if(hasSession()&&gameStatus&&gameStatus.pickle_bonus)return !!gameStatus.pickle_bonus.granted;


      if (window.KP && KP.gate && (KP.gate.aiDone && KP.gate.aiDone())) return true;
    } catch (e) {}
    return false;
  }
  function shareUsedToday() { return hasSession() && gameStatus ? Math.max(0, num(gameStatus.share_daily_used)) : 0; }
  function shareLeftToday(){return Infinity}


  function myRefCodes() {
    var out = [];
    try {
      var r = ls(K_SELF_REF); if (r) out.push(r.toUpperCase());
      var d = ls('knplay_myref_v1'); if (d) out.push(d.toUpperCase());
      var m = member();
      if (m) {
        if (m.referral_code) out.push(String(m.referral_code).toUpperCase());
        if (m.ref_code) out.push(String(m.ref_code).toUpperCase());
        if (m.referral_link) {
          var mm = String(m.referral_link).match(/[?&]ref=([A-Za-z0-9_-]+)/);
          if (mm) out.push(mm[1].toUpperCase());
        }
      }
    } catch (e) {}
    return out;
  }
  function isSelfRef(code) {
    code = String(code || '').trim().toUpperCase();
    if (!code) return false;
    return myRefCodes().indexOf(code) >= 0;
  }
  function rememberMyRef(code) {
    code = String(code || '').trim().toUpperCase();
    if (code && code !== 'FRIEND') { try { localStorage.setItem(K_SELF_REF, code); } catch (e) {} }
  }

  /* ---------- 배지 ---------- */
  var ZERO_BADGE = { ko: '무료', en: 'Free', ja: '無料', zh: '免費', de: 'Gratis', fr: 'Gratuit', es: 'Gratis' };
  function badgeText() { return ZERO_BADGE[LANG] || ZERO_BADGE.en; }
  /* 🎫 배지 부착 — 2026-12-23 사용자 수정:
     "🎫 N장 따라다니는 아이콘이 사라졌다 — 더보기 밑에 달기로 했잖아"
     · 상단바(.topbar .grp)가 있는 리더류: 그 안에 인라인 배지(기존).
     · 그 밖의 페이지(store·play·shop·community …): 떠다니는 .ktl-badge--float 를 딱 하나 만든다.
       master-frame 인라인 배지(#mpf [data-ktl-badge])가 화면에 보이는 동안은 float 를 숨겨(중복 0)
       그 배지가 스크롤로 화면 밖으로 나가면(rect.bottom <= 4) sticky '더보기' 바 바로 아래에 나타난다. */
  var floatSyncFn = null;
  /* 2026-12-24 — 사주·운세·AI 상담 페이지(로컬 /play/fortune/* · gameok /fortune/*): 상단 헤더 스트립(#mpf)에
     인라인 `N장` 배지가 있으므로 떠다니는 float 배지를 만들지 않는다(390px 본문 글자 겹침 0). */
  function isFortunePage() {
    try {
      var p = String(location.pathname || '');
      return /^\/(play\/)?fortune\//.test(p);
    } catch (e) { return false; }
  }
  /* 2026-12-24 v3 (#66736) — 쇼핑 페이지도 헤더 인라인 N장 배지만: 떠다니는 0장 배지(겹침) 금지 */
  function isShopPage() {
    try { return /^\/shop\//.test(String(location.pathname || '')); } catch (e) { return false; }
  }
  function injectReadBadge() {
    var grp = document.querySelector('.topbar .grp');
    if (grp) {
      if (grp.querySelector('[data-ktl-badge]')) return;
      var bi = makeBadge();
      bi.classList.add('ktl-badge--inline');
      grp.insertBefore(bi, grp.firstChild);
      return;
    }
    /* 2026-12-23 — 웹툰·동화형 리더(header.top .topin): 떠다니는 배지가 인쇄 버튼과 겹치던 결함 → 헤더 안 인라인 배지로 */
    var topin = document.querySelector('header.top .topin');
    if (topin) {
      if (topin.querySelector('[data-ktl-badge]')) return;
      var bi2 = makeBadge();
      bi2.classList.add('ktl-badge--inline');
      topin.appendChild(bi2);
      return;
    }
    if (isFortunePage()) return; /* 헤더 스트립 인라인 배지만 사용 */
    if (isShopPage()) return;   /* 쇼핑: 상단 헤더 인라인 배지만 */
    if (document.querySelector('.ktl-badge--float')) return;
    var b = makeBadge();
    b.classList.add('ktl-badge--float');
    document.body.appendChild(b);

    function syncFloat() {
      try {
        if (!b.parentNode) return;
        if (document.body.classList.contains('playing')) { b.classList.remove('is-on'); return; }
        /* 인라인 배지(master-frame #mpf 등)가 화면에 보이면 숨김(중복 0) */
        var els = document.querySelectorAll('[data-ktl-badge]:not(.ktl-badge--float)');
        var inlineShown = false;
        for (var i = 0; i < els.length; i++) {
          var r = els[i].getBoundingClientRect ? els[i].getBoundingClientRect() : null;
          if (r && r.width > 0 && r.height > 0 && r.bottom > 4) { inlineShown = true; break; }
        }
        if (inlineShown) b.classList.remove('is-on'); else b.classList.add('is-on');
      } catch (e) {}
    }
    floatSyncFn = syncFloat;
    syncFloat();
    var flRaf = 0;
    function onScroll() {
      if (flRaf) return;
      if (window.requestAnimationFrame) flRaf = window.requestAnimationFrame(function () { flRaf = 0; syncFloat(); });
      else { flRaf = setTimeout(function () { flRaf = 0; syncFloat(); }, 60); }
    }
    try { window.addEventListener('scroll', onScroll, { passive: true }); } catch (e1) {}
    try { window.addEventListener('resize', syncFloat); window.addEventListener('orientationchange', syncFloat); } catch (e2) {}
    try { setTimeout(syncFloat, 60); setTimeout(syncFloat, 350); setTimeout(syncFloat, 900); setTimeout(syncFloat, 1800); } catch (e3) {}

    try {
      var mo = new MutationObserver(function () { onScroll(); });
      mo.observe(document.documentElement, { childList: true, subtree: true });
      setTimeout(function () { try { mo.disconnect(); } catch (e) {} }, 8000);
    } catch (e4) {}
  }
  function makeBadge() {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'ktl-badge';
    b.setAttribute('data-ktl-badge', '1');
    b.setAttribute('data-mpf', 'tickets');
    b.setAttribute('aria-label', badgeText());
    b.textContent = badgeText();
    b.addEventListener('click', function (ev) { ev.preventDefault(); openModal(); });
    return b;
  }
  function bumpBadges() {
    try {
      var els = document.querySelectorAll('[data-ktl-badge],[data-ticket-count]');
      for (var i = 0; i < els.length; i++) {
        var e = els[i];
        e.classList.remove('is-bump', 'ktl-bump');
        void e.offsetWidth;
        e.classList.add('ktl-bump');
        (function (el) { setTimeout(function () { try { el.classList.remove('ktl-bump'); } catch (e) {} }, 1100); })(e);
      }
    } catch (e) {}
  }

  function refreshBadges(bump) {
    var vip = isVip(), n = total(), txt = badgeText(n);
    try {
      var els = document.querySelectorAll('[data-ktl-badge],[data-ticket-count]');
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        el.textContent = txt;
        el.classList.toggle('is-vip', vip);
        el.classList.remove('has-tickets');
        el.setAttribute('data-ticket-n', String(n));
        el.setAttribute('data-ticket-vip', vip ? '1' : '0');
        try { el.setAttribute('aria-label', txt); } catch (e2) {}
      }
      var kb = document.querySelectorAll('.ktl-badge');
      for (var j = 0; j < kb.length; j++) kb[j].textContent = txt;
    } catch (e) {}
    if (bump) bumpBadges();
    try { if (floatSyncFn) floatSyncFn(); } catch (eF) {}
    return txt;
  }

  /* ---------- 스타일 ---------- */
  function ensureCss() {
    if (document.getElementById('ktl-css')) return;
    var css = 'html:has(#ktl-modal) :is(.kpb-toast,.kpb-intro,.kphf-panel), html.kp-ticket-ack #ktl-modal .ktl-exnote{display:none!important}' +
      '.ktl-badge{font-family:inherit;font-weight:900;font-size:13px;line-height:1;border-radius:999px;border:1.5px solid #E2B64A;background:linear-gradient(180deg,#FFF7DF,#FBE7B0);color:#5A3A0B;padding:7px 10px;cursor:pointer;white-space:nowrap;box-shadow:0 1px 4px rgba(180,130,30,.25);position:relative;overflow:hidden}' +
      '.ktl-badge.is-vip{border-color:#7C3AED;background:linear-gradient(180deg,#F5EEFF,#E6D8FF);color:#3B1E7A}' +
      '.ktl-badge.has-tickets::after{content:"";position:absolute;top:0;left:-60%;width:45%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.85),transparent);animation:ktlShimmer 2.8s ease-in-out infinite;pointer-events:none}' +
      '.ktl-badge--inline{padding:4px 8px;font-size:12px;flex:none}' +
      '.topbar:has(.ktl-badge) .mz-homebtn{display:none!important}' +   /* 리더 상단바: 중복 홈 버튼 숨겨 390px 가로 넘침 0 유지 */
      '@media (max-width:430px){.ktl-badge--inline{padding:3px 6px;font-size:11.5px}}' +
      /* 2026-12-23 #10 — 🎫 배지는 sticky 헤더 + 분류 바 바로 아래에 붙어 빨간 '더보기' 버튼을 절대 가리지 않는다 */
      '.ktl-badge--float{position:fixed;top:calc(var(--hdr, 60px) + var(--catnav-h, 0px) + 6px);right:8px;z-index:65;font-size:12px;padding:6px 9px;display:none}' +
      '.ktl-badge--float.is-on{display:inline-flex}' +
      '.ktl-bump{animation:ktlBump .55s ease-out}' +
      '@keyframes ktlShimmer{0%{left:-60%}55%{left:120%}100%{left:120%}}' +
      '@keyframes ktlBump{0%{transform:scale(1)}35%{transform:scale(1.22)}70%{transform:scale(.96)}100%{transform:scale(1)}}' +
      'body.playing [data-ktl-badge],body.playing .ktl-badge{display:none!important}' +
      /* ticket modal */
      '#ktl-modal{background:rgba(12,24,40,.55)!important}#ktl-modal .ktl-box{background:#FFFDF7!important;border-radius:18px!important}#ktl-modal .ktl-x{display:grid!important;place-items:center;box-sizing:border-box!important;width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;padding:0!important;}#ktl-modal .ktl-h{color:#112e59!important;padding-right:48px;overflow-wrap:anywhere}' +
      '.ktl-back{position:fixed;inset:0;z-index:100200;background:rgba(10,16,14,.55);display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box}' +
      '.ktl-box{width:100%;max-width:420px;max-height:88vh;overflow:auto;background:#FFFDF6;border-radius:18px;padding:16px 16px 14px;box-shadow:0 18px 50px rgba(0,0,0,.35);position:relative;font-family:inherit;color:#1B1A16}' +
      '.ktl-x{position:absolute;top:8px;right:8px;width:36px;height:36px;border-radius:50%;border:1.5px solid #D9C99B;background:#fff;font-size:17px;font-weight:900;cursor:pointer;line-height:1}' +
      '.ktl-h{margin:0 22px 4px 0;font-size:19px;font-weight:900;line-height:1.3}' +
      '.ktl-count{font-size:22px;font-weight:900;color:#8A5A12;margin:2px 0 6px}' +
      '.ktl-def{margin:0 0 10px;font-size:12.5px;line-height:1.5;color:#5B574B;font-weight:600;word-break:keep-all}' +
      '.ktl-vipnote{margin:0 0 10px;padding:10px 12px;border-radius:12px;background:#F5EEFF;border:1.5px solid #C4A8F5;font-size:13.5px;font-weight:800;color:#3B1E7A;line-height:1.45}' +
      '.ktl-ex{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:50px;border-radius:13px;border:none;background:linear-gradient(180deg,#FFD875,#F0B63A);color:#2B1C00;font-weight:900;font-size:16px;cursor:pointer;margin:0 0 4px;padding:10px 12px;line-height:1.25}' +
      '.ktl-ex[disabled]{background:#EEE7D2;color:#8B8574;cursor:not-allowed}' +
      '.ktl-exnote{margin:0 0 10px;font-size:12px;color:#6B6558;font-weight:700;text-align:center}' +
      '.ktl-sect{font-size:12.5px;font-weight:900;color:#8A5A12;letter-spacing:.02em;margin:10px 0 6px}' +
      '.ktl-row{border:1.5px solid #E3D6B4;border-radius:13px;padding:10px 12px;margin:0 0 8px;background:#fff}' +
      '.ktl-row b{display:block;font-size:14.5px;font-weight:900;line-height:1.35;color:#1B1A16}' +
      '.ktl-row small{display:block;font-size:12px;line-height:1.45;color:#5B574B;font-weight:600;margin:3px 0 7px;word-break:keep-all}' +
      '.ktl-btn{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:8px 12px;border-radius:10px;border:none;background:#14342B;color:#fff;font-weight:900;font-size:13.5px;cursor:pointer;text-decoration:none;line-height:1.2}' +
      '.ktl-btn--gold{background:linear-gradient(180deg,#FFD875,#F0B63A);color:#2B1C00}' +
      '.ktl-btn--ghost{background:#fff;color:#14342B;border:1.5px solid #14342B}' +
      '.ktl-btn[disabled]{opacity:.55;cursor:not-allowed}' +
      '.ktl-cap{font-size:12px;font-weight:800;color:#8A5A12}' +
      /* parade */
      '.ktl-parade{position:fixed;inset:0;z-index:100300;display:flex;align-items:center;justify-content:center;pointer-events:auto;cursor:pointer;background:radial-gradient(circle at 50% 42%,rgba(255,236,170,.28),rgba(8,12,10,.42) 70%);animation:ktlFadeIn .22s ease-out;overflow:hidden}' +
      '.ktl-pcard{position:relative;z-index:2;text-align:center;padding:22px 24px;border-radius:22px;background:linear-gradient(180deg,#FFFDF3,#FFEFC2);border:2.5px solid #E2B64A;box-shadow:0 20px 60px rgba(120,80,0,.45);animation:ktlPop .5s cubic-bezier(.2,1.4,.4,1);max-width:86vw}' +
      '.ktl-pcard__ico{font-size:44px;line-height:1;display:block;margin-bottom:4px;animation:ktlWiggle .8s ease-in-out infinite alternate}' +
      '.ktl-pcard__t{display:block;font-size:20px;font-weight:900;color:#5A3A0B;line-height:1.3;word-break:keep-all}' +
      '.ktl-pcard__s{display:block;font-size:13.5px;font-weight:800;color:#7A5A1E;margin-top:5px}' +
      '.ktl-pc{position:absolute;top:-8%;width:10px;height:14px;border-radius:3px;opacity:.95;animation:ktlFall var(--d,2.1s) cubic-bezier(.25,.6,.4,1) forwards;animation-delay:var(--dl,0s);left:var(--x,50%)}' +
      '.ktl-pc--round{border-radius:50%;width:10px;height:10px}' +
      '.ktl-pc--star{width:14px;height:14px;clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)}' +
      '.ktl-pc--petal{width:11px;height:11px;border-radius:70% 0 70% 0}' +
      '.ktl-pc--spark{width:8px;height:8px;transform:rotate(45deg);border-radius:1px}' +
      '@keyframes ktlFall{0%{transform:translate3d(0,-10vh,0) rotate(0);opacity:1}100%{transform:translate3d(var(--dx,0px),108vh,0) rotate(var(--rot,540deg));opacity:.9}}' +
      '@keyframes ktlPop{0%{transform:scale(.55);opacity:0}100%{transform:scale(1);opacity:1}}' +
      '@keyframes ktlFadeIn{0%{opacity:0}100%{opacity:1}}' +
      '@keyframes ktlWiggle{0%{transform:rotate(-6deg) scale(1)}100%{transform:rotate(6deg) scale(1.08)}}' +
      '.kp-react-toast{position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:100500;max-width:min(92vw,520px);padding:11px 16px;border-radius:14px;background:linear-gradient(180deg,#FFF7DF,#FFE7B4);border:2px solid #E2B64A;color:#4A2E05;font-weight:800;font-size:14px;line-height:1.45;box-shadow:0 12px 34px rgba(0,0,0,.28);text-align:center;word-break:keep-all;pointer-events:none}' +
      '.kp-react-toast.kp-rx-pop{animation:kpRxPop .30s cubic-bezier(.2,1.5,.4,1)}' +
      '@keyframes kpRxPop{0%{transform:translate(-50%,-14px) scale(.92);opacity:0}100%{transform:translate(-50%,0) scale(1);opacity:1}}' +
      '[data-kp-busy="1"]{opacity:.55}' +
      '@media (prefers-reduced-motion: reduce){.kp-react-toast.kp-rx-pop{animation:none}.ktl-badge.has-tickets::after,.ktl-bump,.ktl-pcard,.ktl-pc,.ktl-pcard__ico{animation:none!important}.ktl-pc{display:none}}';
    var st = document.createElement('style');
    st.id = 'ktl-css'; st.textContent = css + KP_IR_CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---------- 문화 맞춤 축하 퍼레이드 ---------- */
  var CULTURE = {
    ko: { colors: ['#FFD34D', '#F5A623', '#FFEDB0', '#E4572E'], shapes: ['--round', '--round', '--petal'], ico: '🧧' },
    ja: { colors: ['#FFB7C5', '#FFD9E0', '#E6C24B', '#F7F1D0'], shapes: ['--petal', '--petal', '--spark'], ico: '🌸' },
    zh: { colors: ['#D7263D', '#F5B700', '#FFDD57', '#B5121B'], shapes: ['--round', '--spark', '--round'], ico: '🧨' },
    en: { colors: ['#FFD34D', '#FFE89A', '#F5A623', '#FFF3C4'], shapes: ['--star', '--star', '--round'], ico: '⭐' },
    de: { colors: ['#E6C24B', '#F3E3B0', '#C9A227', '#FFF6D8'], shapes: ['--spark', '--spark'], ico: '🥂' },
    fr: { colors: ['#E6C24B', '#1F2A5A', '#F7E7A6', '#4A5BA8'], shapes: ['--spark', '--star', '--spark'], ico: '✨' },
    es: { colors: ['#FFC43D', '#FF6B57', '#FFE8A3', '#F2542D'], shapes: ['--round', '--round', '--star'], ico: '🎉' }
  };
  function chime() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      var ac = chime.ac || (chime.ac = new AC());
      if (ac.state === 'suspended') { try { ac.resume(); } catch (e) {} }
      var notes = {
        ko: [784, 880, 1175], ja: [880, 1319], zh: [523, 659, 784, 1047],
        en: [659, 784, 1047], de: [784, 1047], fr: [523, 659, 784, 988], es: [784, 1047, 1175]
      }[LANG] || [784, 1047];
      var t0 = ac.currentTime + 0.02;
      for (var i = 0; i < notes.length; i++) {
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = (LANG === 'fr' || LANG === 'de' || LANG === 'ja') ? 'sine' : 'triangle';
        o.frequency.value = notes[i];
        g.gain.setValueAtTime(0.0001, t0 + i * 0.11);
        g.gain.exponentialRampToValueAtTime(0.14, t0 + i * 0.11 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.11 + 0.34);
        o.connect(g); g.connect(ac.destination);
        o.start(t0 + i * 0.11); o.stop(t0 + i * 0.11 + 0.36);
      }
    } catch (e) {}
  }
  var paradeTimer = null;
  function parade(n, source) {
    n = Math.round(num(n) || 0);
    if (n <= 0) return null;
    if (isVip()) return null;                       /* 구독(VIP) 회원은 획득 연출 미노출 */
    try {
      ensureCss();
      var old = document.getElementById('ktl-parade');
      if (old && old.parentNode) old.parentNode.removeChild(old);
      var cul = CULTURE[LANG] || CULTURE.ko;
      var ov = document.createElement('div');
      ov.id = 'ktl-parade';
      ov.className = 'ktl-parade';
      ov.setAttribute('data-ktl-parade', '1');
      ov.setAttribute('data-source', String(source || 'ticket'));
      ov.setAttribute('role', 'status');
      var card = document.createElement('div');
      card.className = 'ktl-pcard';
      var ico = document.createElement('span'); ico.className = 'ktl-pcard__ico'; ico.textContent = cul.ico; card.appendChild(ico);
      var tt = document.createElement('b'); tt.className = 'ktl-pcard__t'; tt.textContent = t('paradeTitle', { N: n }); card.appendChild(tt);
      var ss = document.createElement('span'); ss.className = 'ktl-pcard__s'; ss.textContent = t('paradeSub', { N: n }); card.appendChild(ss);
      ov.appendChild(card);
      var N = 30;
      for (var i = 0; i < N; i++) {
        var p = document.createElement('span');
        p.className = 'ktl-pc ktl-pc' + cul.shapes[i % cul.shapes.length];
        var col = cul.colors[i % cul.colors.length];
        p.style.background = col;
        p.style.setProperty('--x', (Math.random() * 96 + 2).toFixed(1) + '%');
        p.style.setProperty('--dx', (Math.round((Math.random() - .5) * 160)) + 'px');
        p.style.setProperty('--rot', (Math.round((Math.random() - .5) * 900)) + 'deg');
        p.style.setProperty('--d', (1.3 + Math.random() * 1.1).toFixed(2) + 's');
        p.style.setProperty('--dl', (Math.random() * .35).toFixed(2) + 's');
        ov.appendChild(p);
      }
      var dismiss = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); ov = null; };
      ov.addEventListener('click', dismiss);
      document.body.appendChild(ov);
      chime();
      refreshBadges(true);
      if (paradeTimer) clearTimeout(paradeTimer);
      paradeTimer = setTimeout(dismiss, 2500);
      try { if (window.KP && KP.track) KP.track('ticket_parade', { reward: n, source: source || '' }); } catch (e) {}
      return ov;
    } catch (e) { return null; }
  }

  /* ======================================================================
     2026-12-28 PR#103E · E-06 (#100034) — KP_CELEBRATE : 모든 보상 수령 시 최상단 시청각 축하 팝업 (절대규칙 #45)
     · z-index 2147483647 (게이트 99990 · 티켓 모달 100200 · #kp-irreward 100400 · 간식 kpsx 2147483646 위)
     · 반려친구 등장 + 컨페티 + 웹오디오 팡파레(음소거 존중) + 진동 + 0.7~0.9초 연타 잠금 + 12초 자동 닫힘
     · 7개국 단일 언어 · 1.5초 동일 source+amount 디바운스 · 차감(spend/book/fortune)은 호출하지 않음
     ====================================================================== */
  var KP_CEL_TXT = {
    ko: { t: "웹에서 전권 무료 보기", n: '🎉 {N} 받았습니다!', close: '닫기', aria: '보상 축하',
      src: { ai_mission: "무료", invite: "무료", attendance: '출석 체크 보상', pet_care: '반려친구 돌봄 보상', nyang_bonus: '게임머니 보너스', snack: '간식 보상', snack_attend7: '7일 개근 보상', install: '바탕화면 설치 보상', email: '이메일 등록 보상', reading: '독서 보상', stage: '게임 스테이지 보상', shop: '상점 방문 보상', newsletter: '뉴스레터 구독 보상', welcome: '가입 축하 보상', duel: '1:1 대결 완료 보상', ticket: "무료" } },
    en: { t: "Read the full book free online", n: '🎉 You got {N}!', close: 'Close', aria: 'Reward celebration',
      src: { ai_mission: "Free", invite: "Free", attendance: 'Daily check-in reward', pet_care: 'Pet care reward', nyang_bonus: 'Game coin bonus', snack: 'Treat reward', snack_attend7: '7-day streak reward', install: 'Home screen install reward', email: 'Email sign-up reward', reading: 'Reading reward', stage: 'Game stage reward', shop: 'Shop visit reward', newsletter: 'Newsletter reward', welcome: 'Welcome reward', duel: '1:1 duel reward', ticket: "Free" } },
    ja: { t: "ウェブで全編無料で読む", n: '🎉 {N} を受け取りました！', close: '閉じる', aria: '報酬のお祝い',
      src: { ai_mission: "無料", invite: "無料", attendance: '出席チェックのごほうび', pet_care: 'ペットのお世話のごほうび', nyang_bonus: 'ゲームマネーボーナス', snack: 'おやつのごほうび', snack_attend7: '7日間皆勤のごほうび', install: 'ホーム画面追加のごほうび', email: 'メール登録のごほうび', reading: '読書のごほうび', stage: 'ゲームステージのごほうび', shop: 'ショップ訪問のごほうび', newsletter: 'ニュースレター購読のごほうび', welcome: '登録お祝い', duel: '1:1対戦完了のごほうび', ticket: "無料" } },
    zh: { t: "線上免費閱讀全書", n: '🎉 已獲得 {N}！', close: '關閉', aria: '獎勵慶祝',
      src: { ai_mission: "免費", invite: "免費", attendance: '每日簽到獎勵', pet_care: '照顧寵物獎勵', nyang_bonus: '遊戲幣獎勵', snack: '點心獎勵', snack_attend7: '連續 7 日獎勵', install: '加到主畫面獎勵', email: '信箱註冊獎勵', reading: '閱讀獎勵', stage: '遊戲關卡獎勵', shop: '商店訪問獎勵', newsletter: '電子報訂閱獎勵', welcome: '註冊祝賀', duel: '1:1 對戰完成獎勵', ticket: "免費" } },
    de: { t: "Online kostenlos lesen", n: '🎉 {N} erhalten!', close: 'Schließen', aria: 'Belohnung',
      src: { ai_mission: "Gratis", invite: "Gratis", attendance: 'Täglicher Check-in', pet_care: 'Begleiter-Pflege', nyang_bonus: 'Spielmünzen-Bonus', snack: 'Leckerli-Belohnung', snack_attend7: '7-Tage-Serie', install: 'Startbildschirm-Bonus', email: 'E-Mail-Registrierung', reading: 'Lesebelohnung', stage: 'Spielstufen-Belohnung', shop: 'Shop-Besuch', newsletter: 'Newsletter-Bonus', welcome: 'Willkommensbonus', duel: '1:1-Duell-Belohnung', ticket: "Gratis" } },
    fr: { t: "Lire tout le livre gratuitement en ligne", n: '🎉 Vous avez reçu {N} !', close: 'Fermer', aria: 'Récompense',
      src: { ai_mission: "Gratuit", invite: "Gratuit", attendance: 'Check-in quotidien', pet_care: 'Soins du compagnon', nyang_bonus: 'Bonus de pièces', snack: 'Récompense friandise', snack_attend7: 'Série de 7 jours', install: 'Ajout à l’écran d’accueil', email: 'Inscription e-mail', reading: 'Récompense de lecture', stage: 'Récompense de niveau', shop: 'Visite boutique', newsletter: 'Abonnement newsletter', welcome: 'Bonus de bienvenue', duel: 'Récompense de duel 1:1', ticket: "Gratuit" } },
    es: { t: "Leer el libro completo gratis en línea", n: '🎉 ¡Has recibido {N}!', close: 'Cerrar', aria: 'Recompensa',
      src: { ai_mission: "Gratis", invite: "Gratis", attendance: 'Registro diario', pet_care: 'Cuidado de la mascota', nyang_bonus: 'Bono de monedas', snack: 'Recompensa de premio', snack_attend7: 'Racha de 7 días', install: 'Añadir a la pantalla de inicio', email: 'Registro de correo', reading: 'Recompensa de lectura', stage: 'Recompensa de nivel', shop: 'Visita a la tienda', newsletter: 'Suscripción al boletín', welcome: 'Bono de bienvenida', duel: 'Recompensa de duelo 1:1', ticket: "Gratis" } }
  };
  function kpCelebrateCss() {
    try {
      if (document.getElementById('kp-celebrate-css')) return;
      var st = document.createElement('style'); st.id = 'kp-celebrate-css';
      st.textContent =
        '#kp-celebrate{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box;background:radial-gradient(circle at 50% 42%,rgba(255,238,170,.42),rgba(8,12,10,.62) 72%);overflow:hidden;animation:kpCelFade .22s ease-out}' +
        '#kp-celebrate.is-lock{pointer-events:none}#kp-celebrate.is-lock #kp-celebrate__card{pointer-events:auto}' +
        '#kp-celebrate__card{position:relative;z-index:2;width:min(92vw,360px);box-sizing:border-box;text-align:center;padding:22px 18px 16px;border-radius:24px;background:linear-gradient(180deg,#FFFDF3,#FFEFC2);border:2.5px solid #E2B64A;box-shadow:0 22px 64px rgba(120,80,0,.5);animation:kpCelPop .5s cubic-bezier(.2,1.4,.4,1);font-family:inherit}' +
        '.kp-cel__pet{font-size:46px;line-height:1;margin:0 0 4px;animation:kpCelDance .5s ease-in-out infinite alternate}' +
        '.kp-cel__petimg{width:76px;height:76px;object-fit:contain;border-radius:50%;background:#fff;border:2px solid #E2B64A}' +
        '#kp-celebrate__ico{display:block;font-size:34px;line-height:1.1}' +
        '#kp-celebrate__title{display:block;margin:6px 0 2px;font-size:21px;font-weight:900;line-height:1.32;color:#5A3A0B;word-break:keep-all;overflow-wrap:anywhere}' +
        '#kp-celebrate__sub{display:block;font-size:14.5px;font-weight:800;color:#7A5A1E;line-height:1.4}' +
        '#kp-celebrate__bal{display:block;margin-top:6px;font-size:13px;font-weight:700;color:#8A6A24}' +
        '#kp-celebrate__close{display:inline-flex;align-items:center;justify-content:center;width:100%;min-height:46px;margin-top:12px;border:none;border-radius:13px;background:#14342B;color:#fff;font:inherit;font-size:15.5px;font-weight:900;cursor:pointer}' +
        '.kp-cel__c{position:absolute;top:-10%;width:10px;height:14px;border-radius:3px;opacity:.95;animation:kpCelFall var(--d,2.1s) cubic-bezier(.25,.6,.4,1) forwards;animation-delay:var(--dl,0s);left:var(--x,50%);z-index:1}' +
        '.kp-cel__c--round{border-radius:50%;width:10px;height:10px}' +
        '.kp-cel__c--star{width:14px;height:14px;clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)}' +
        '.kp-cel__c--petal{width:11px;height:11px;border-radius:70% 0 70% 0}' +
        '.kp-cel__c--spark{width:8px;height:8px;transform:rotate(45deg);border-radius:1px}' +
        '@keyframes kpCelFall{0%{transform:translate3d(0,-10vh,0) rotate(0);opacity:1}100%{transform:translate3d(var(--dx,0px),108vh,0) rotate(var(--rot,540deg));opacity:.9}}' +
        '@keyframes kpCelPop{0%{transform:scale(.55);opacity:0}100%{transform:scale(1);opacity:1}}' +
        '@keyframes kpCelFade{0%{opacity:0}100%{opacity:1}}' +
        '@keyframes kpCelDance{0%{transform:translateY(0) rotate(-5deg)}100%{transform:translateY(-7px) rotate(5deg)}}' +
        '@media (prefers-reduced-motion: reduce){#kp-celebrate__card,.kp-cel__pet{animation:none}.kp-cel__c{display:none}}';
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  }
  function kpCelSoundAllowed() {
    try {
      var raw = localStorage.getItem(('korenart_pet_state_v1' + (LANG === 'ko' ? '' : '_' + LANG)));
      if (raw) { var s = JSON.parse(raw); if (s && s.soundMuted) return false; }
      if (localStorage.getItem('knplay_sfx') === '0') return false;
      if (window.KP && window.KP.sfx && typeof window.KP.sfx.isEnabled === 'function' && !window.KP.sfx.isEnabled()) return false;
    } catch (e) {}
    return true;
  }
  var kpCelTimer = null, kpCelLastKey = '', kpCelLastAt = 0;
  function kpCelebrateHide() {
    clearTimeout(kpCelTimer); kpCelTimer = null;
    try { var ov = document.getElementById('kp-celebrate'); if (ov && ov.parentNode) ov.parentNode.removeChild(ov); } catch (e) {}
    try { var pb = document.querySelector('#petBox,.kpa-petbox'); if (pb) pb.classList.remove('kpsx-dance'); } catch (e2) {}
  }
  window.KP_CELEBRATE = {
    hide: kpCelebrateHide,
    show: function (o) {
      try {
        o = o || {};
        var now = Date.now();
        if (window.__kpCelSuppressUntil && now < window.__kpCelSuppressUntil) return null;
        var lg = (window.KP && window.KP.lang) || LANG || 'ko';
        var T = KP_CEL_TXT[lg] || KP_CEL_TXT.ko;
        var unit = o.unit === 'nyang' ? 'nyang' : 'ticket';
        var amount = Math.max(0, Math.round(num(o.amount) || 0));
        if (amount < 1) return null;
        var source = String(o.source || 'ticket');
        var key = source + '|' + unit + '|' + amount;
        if (key === kpCelLastKey && now - kpCelLastAt < 1500) return null;
        kpCelLastKey = key; kpCelLastAt = now;
        try { window.__kpCelLastAt = now; } catch (eT) {}
        ensureCss(); kpCelebrateCss();
        kpCelebrateHide();
        var reduced = false; try { reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (eR) {}
        var cul = CULTURE[lg] || CULTURE.ko;
        var ov = document.createElement('div'); ov.id = 'kp-celebrate'; ov.className = 'kp-cel';
        ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', T.aria);
        ov.setAttribute('data-kp-celebrate', '1'); ov.setAttribute('data-source', source); ov.setAttribute('data-kind', unit === 'nyang' ? 'nyang' : (o.kind || 'ticket'));
        var card = document.createElement('div'); card.id = 'kp-celebrate__card'; card.className = 'kp-cel__card';
        var pet = document.createElement('div'); pet.className = 'kp-cel__pet'; pet.setAttribute('aria-hidden', 'true');
        var img0 = document.querySelector('#kphFloat .kphf-pimg, #kphFloat .kphf-img, #petBox img, .kpa-petbox img, #kp-hf-pet img');
        if (img0 && img0.src) { var im = document.createElement('img'); im.src = img0.src; im.alt = ''; im.className = 'kp-cel__petimg'; pet.appendChild(im); }
        else pet.textContent = '🐶';
        card.appendChild(pet);
        var pb = document.querySelector('#petBox,.kpa-petbox');
        if (!reduced && pb) { try { pb.classList.add('kpsx-dance'); } catch (eD) {} }
        var ico = document.createElement('span'); ico.id = 'kp-celebrate__ico'; ico.setAttribute('aria-hidden', 'true'); ico.textContent = cul.ico || '🎉'; card.appendChild(ico);
        var tt = document.createElement('b'); tt.id = 'kp-celebrate__title';
        if (unit === 'nyang') tt.textContent = String(T.n).replace(/\{N\}/g, kpNyangText(amount));
        else tt.textContent = String(T.t).replace(/\{N\}/g, String(amount));
        card.appendChild(tt);
        var ss = document.createElement('small'); ss.id = 'kp-celebrate__sub'; ss.textContent = (T.src && T.src[source]) || T.src.ticket; card.appendChild(ss);
        if (unit === 'ticket' && o.after != null) { var bl = document.createElement('small'); bl.id = 'kp-celebrate__bal'; try { bl.textContent = t('modalCount', { N: o.after }); } catch (eB) {} card.appendChild(bl); }
        var close = document.createElement('button'); close.type = 'button'; close.id = 'kp-celebrate__close'; close.textContent = T.close; close.addEventListener('click', kpCelebrateHide); card.appendChild(close);
        ov.appendChild(card);
        var NC = reduced ? 0 : 34;
        for (var i = 0; i < NC; i++) {
          var p = document.createElement('span'); p.className = 'kp-cel__c kp-cel__c' + (cul.shapes[i % cul.shapes.length] || '--round');
          p.style.background = cul.colors[i % cul.colors.length] || '#FFD34D';
          p.style.setProperty('--x', (Math.random() * 96 + 2).toFixed(1) + '%');
          p.style.setProperty('--dx', (Math.round((Math.random() - .5) * 170)) + 'px');
          p.style.setProperty('--rot', (Math.round((Math.random() - .5) * 900)) + 'deg');
          p.style.setProperty('--d', (1.4 + Math.random() * 1.2).toFixed(2) + 's');
          p.style.setProperty('--dl', (Math.random() * .4).toFixed(2) + 's');
          ov.appendChild(p);
        }
        ov.classList.add('is-lock');
        setTimeout(function () { try { ov.classList.remove('is-lock'); } catch (eL) {} }, 800);   /* #45 — 0.7~0.9초 연타 잠금 */
        ov.addEventListener('click', function (ev) { if (ev.target === ov && !ov.classList.contains('is-lock')) kpCelebrateHide(); });
        document.body.appendChild(ov);
        if (kpCelSoundAllowed()) { try { chime(); } catch (eCh) {} }
        try { if (navigator.vibrate && !reduced) navigator.vibrate([60, 40, 60]); } catch (eVib) {}
        kpCelTimer = setTimeout(kpCelebrateHide, 12000);
        try { if (window.KP && KP.track) KP.track('reward_celebrate', { source: source, unit: unit, amount: amount }); } catch (eTr) {}
        return ov;
      } catch (eSh) { return null; }
    }
  };

  function spend() { rejectLocal(); return false; }
  function add() { rejectLocal(); return total(); }
  function inviteLink() {
    try {
      var m = member();
      if(m&&m.referral_code)return 'https://korenart.kr/play/'+LANG+'/?ref='+encodeURIComponent(m.referral_code); }catch(_){} return 'https://korenart.kr/play/'+LANG+'/';





  }
  function copyText(txt) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt).catch(function () {}); return true; }
    } catch (e) {}
    try {
      var ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e1) {} document.body.removeChild(ta);
      return true;
    } catch (e2) { return false; }
  }



  var sharePending = false;
  async function shareAction() {
    changeSession();

    if (sharePending) return false;
    var url = inviteLink();
    var version=generation;

    sharePending = true;
    try {

      var shared = false;
      try {
        if (navigator.share) { await navigator.share({title:'KORENART',url:url}); shared = true; }
        else if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(url); shared = true; }
      } catch (_) {}
      if(shared&&window.KP&&KP.toast)KP.toast(t('shareCopied'));else if(!shared&&!navigator.share)copyText(url);return shared;








    } finally { if (validSession(version)) { sharePending = false; refreshModal(); } }
  }
  function doShare(btn) { return shareAction(); }

  /* ---------- 기존 잔액 모달 (현황 · 무료 받기 순차 펀널 · 게임머니 교환) ---------- */
  var modalEl = null;
  function closeModal() { if (modalEl && modalEl.parentNode) modalEl.parentNode.removeChild(modalEl); modalEl = null; }
  function refreshModal() {}
  function openModal() {
    if (modalEl) return modalEl;
    var dialog = document.createElement('dialog');
    dialog.style.cssText = 'max-width:min(88vw,360px);padding:24px;border:0;border-radius:16px;text-align:center';
    var close = document.createElement('button');
    close.type = 'button';
    close.textContent = '×';
    close.setAttribute('aria-label', t('close') || '×');
    close.style.cssText = 'display:block;margin-left:auto;width:44px;height:44px';
    close.onclick = closeModal;
    var link = document.createElement('a');
    link.href = '/store/' + LANG + '/';
    link.textContent = {"ko": "전권 무료 보기", "en": "Read the full book free", "ja": "全編無料で読む", "zh": "免費閱讀全書", "de": "Ganzes Buch kostenlos lesen", "fr": "Lire le livre en entier gratuitement", "es": "Leer el libro completo gratis"}[LANG];
    dialog.append(close, link);
    dialog.oncancel = closeModal;
    document.body.appendChild(dialog);
    modalEl = dialog;
    dialog.showModal();
    return dialog;
  }

  /* ---------- 이벤트 / 동기화 ---------- */
  try {
    window.addEventListener('storage', function (ev) {
      if (!ev || !ev.key) return;
      if (ev.key === K_MEMBER || ev.key === K_NAV || ev.key === tokenKey) { refreshBadges(false); refreshModal(); }
    });
    document.addEventListener('km:member', function () { try { if (window.KPInstallReward && window.KPInstallReward.eligible && !window.KPInstallReward.eligible() && window.KPInstallReward.dropCtas) window.KPInstallReward.dropCtas(); } catch (eD) {} refreshBadges(false); refreshModal(); });
    document.addEventListener('kp:tickets-changed', function () { try { refreshBadges(false); refreshModal(); } catch (eTC) {} });
    document.addEventListener('click', function (e) {
      var tgt = e.target && e.target.closest ? e.target.closest('[data-mpf="tickets"]') : null;
      if (!tgt) return;
      if (document.getElementById('mpf') && tgt.getAttribute('data-ktl-badge') !== '1') {
        /* master-frame 배지도 KTlLoop 모달을 연다 */
        e.preventDefault(); openModal();
      }
    }, true);
  } catch (e) {}

  var booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    try {
      try { if (window.KPTicketLedger && KPTicketLedger.repair) KPTicketLedger.repair(); } catch (eRep) {}
      ensureCss();
      injectReadBadge();
      refreshBadges(false);
      setInterval(function () { refreshBadges(false); }, 2500);
    } catch (e) {}
  }
  /* 2026-12-23 #10 — defer 스크립트 실행 시점(readyState=interactive)에는 아직 master-frame 이 mount 되기 전이라
     플로팅 배지가 먼저 생기고 인라인 배지가 중복됐다. DOMContentLoaded(모든 defer 실행·mount 직후) 뒤로 미룬다. */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); });
  else setTimeout(boot, 0);

  function attend7(){
    changeSession();
    if(!hasSession())return Promise.resolve(null);
    return request('reward/status').then(function(r){return r && r.attend7 || null;}).catch(function(){return null;});
  }
  window.KTlLoop = {attend7:attend7,
    shopSession:shopSession,shopVisit:shopVisit,shopUsed:shopUsed,
    lang: LANG, t: t, TX: TX,
    total: total, badgeText: badgeText, refreshBadges: refreshBadges, bumpBadges: bumpBadges,
    add: add, spend: spend,
    isVip: isVip, isLoggedIn: isLoggedIn, missionDone: missionDone,
    shareUsedToday: shareUsedToday, shareLeftToday: shareLeftToday, DAILY_SHARE_CAP: DAILY_SHARE_CAP,
    SHARE_REWARD: SHARE_REWARD, INVITE_REWARD: INVITE_REWARD, DAILY_GAME_CAP: DAILY_GAME_CAP, EXCHANGE_UNITS: EXCHANGE_UNITS,
    isSelfRef: isSelfRef, rememberMyRef: rememberMyRef, myRefCodes: myRefCodes,
    parade: parade, openModal: openModal, closeModal: closeModal, refreshModal: refreshModal,
    inviteLink: inviteLink, share: shareAction
  };
})();
