(function(w,d){
  'use strict';
  if(w.KPTicketPet)return;
  var labels={
    ko:['열람권 1장을 썼어요!','충전','잔고'],
    en:['1 reading pass used','Added','Balance'],
    ja:['閲覧券を1枚使用','チャージ','残高'],
    zh:['已使用 1 張閱讀券','已儲值','餘額'],
    de:['1 Lesepass verwendet','Aufgeladen','Guthaben'],
    fr:['1 pass de lecture utilisé','Crédit','Solde'],
    es:['1 pase de lectura usado','Recarga','Saldo']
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
      '#kp-ticket-pet div{min-width:0;flex:1}',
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
      disposed=true;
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
})(window,document);
/* ============================================================
   KORENART PRESS · GAMEOK — 🎫 무료 열람권 Ticket Loop (7개국) 2026-12-23
   ------------------------------------------------------------
   · 무료 열람권의 뜻 = 광고는 그대로 포함, 책·웹툰의 20%·30% 잠금 이후를 끝까지 여는 티켓.
     (무광고 = 단권 구매 · 월/연 구독(VIP) 전용)
   · 상단 헤더 🎫 N장 상시 배지 (body.playing 게임 플레이 중에만 숨김) · VIP 는 👑 VIP 무제한
   · 획득: 이메일 +1 · 미션 +5 · 링크 전하기 +1 (하루 최대 2장) · 친구가 이메일 등록(가입 완료) +3 · 게임 단계 첫 클리어 +1 (하루 최대 2장)
   · 탭 → 열람권 현황 / 무료 받기(완료 항목 숨김 순차 펀널) / 🎫 1장 → 게임머니 교환 모달
   · 획득 순간: 7개국 문화 맞춤 축하 퍼레이드 + 차임 + 배지 바운스 (VIP 는 생략, ~2.5초 자동 닫힘 / 1탭 닫기)
   · 전체 동선: 획득 → 배지 증가 → 게임머니 → 올인 → [🎫 1장 → 게임 머니 교환] → 재도전
   ============================================================ */
(function () {
  'use strict';
  if (window.KTlLoop) return;
  var LANGS = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];
  /* WAVE14-LOGIN-GATE (#72811): 열람권 적립·사용은 무료 이메일 로그인 회원만 (미리보기/게임/사주 무료는 비로그인 유지) */
  function kpLoginOk() { try { if (window.KorenartMember && KorenartMember.getState && KorenartMember.getState().loggedIn) return true; } catch (e) {} var t = ''; try { t = localStorage.getItem('korenart_member_token_v1') || localStorage.getItem('knplay_member_email_v1') || localStorage.getItem('knplay_token_v1') || ''; } catch (e2) {} return !!t; }
  function kpTicketLoginPrompt() { try { if (window.KorenartMember && typeof KorenartMember.openSignup === 'function') { KorenartMember.openSignup({ from: 'ticket_login_gate' }); return; } } catch (e) {} try { if (window.KorenartMember && typeof KorenartMember.openModal === 'function') { KorenartMember.openModal('signup', { from: 'ticket_login_gate' }); return; } } catch (e2) {} }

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
  var KP_TRIAL_KEY = 'korenart_adfree_trial_v1';
  var KP_TRIAL_CLS = 'kp-adfree-trial';
  window.KPAdTrial = (function () {
    var KEY = KP_TRIAL_KEY, CLS = KP_TRIAL_CLS, RELOAD_KEY = 'korenart_adfree_trial_reload_v1';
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
     · 보상: 무료 열람권 +3장 · 게임머니 +3000단위(ko "3,000만 냥" …) · 24시간 광고 없음 체험
     · 1회 한정: localStorage(knplay_install_reward_v1.claimed) + 로그인 회원은 Worker D1(members.install_reward_at) 계정 1회 가드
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
    var K_REWARD = 'knplay_install_reward_v1';
    var K_DEVICE = 'korenart_device_id_v1';
    var K_MEMBER = 'korenart_member_v1';
    var API = 'https://korenart-reviews-api.korenart2030.workers.dev/api/member';
    var TICKETS = 3, NYANG = 3000, DAY = 86400000;
    var IR = {
      ko: {
        ctaTitle: '📲 바탕화면에 추가하면 바로 드려요',
        ctaBtn: '📲 바탕화면에 추가하고 3가지 받기',
        l1: '🎫 무료 열람권 +{N}장', l2: '🪙 게임머니 +{M}', l3: '🚫 24시간 배너 광고 없음',
        guideTitle: '📲 바탕화면에 추가하는 방법 (3단계)',
        g0: '먼저 Chrome 브라우저로 열어 주세요', g0a: '인앱 브라우저라면 ⋮ → 다른 브라우저로 열기', g0i: 'iPhone은 Safari로 열어 주세요',
        g1: '① 오른쪽 위 ⋮ 메뉴 누르기', g2: '② 홈 화면에 추가 / 앱 설치 누르기', g3: '③ 추가 누르면 끝!',
        g1i: '① 아래 □↑(공유) 버튼 누르기', g2i: '② 홈 화면에 추가 누르기', g3i: '③ 추가 누르면 끝!',
        goChrome: '🌐 크롬으로 열어 바로 설치하기',
        gDone: '✅ 추가했어요 — 보상 받기', notInstalled: '아직 일반 브라우저 화면이에요! 바탕화면에 추가한 아이콘으로 앱을 열고 무료 로그인(이메일)하면 보상이 자동 지급돼요!', later: '나중에', close: '닫기',
        okToast: '🎁 바탕화면 추가 보상 도착! 🎫 무료 열람권 +{N}장 · 🪙 +{M} · 🚫 24시간 배너 광고 없음',
        rwTitle: '🎁 바탕화면 추가 보상이 도착했어요!',
        rwSub: '세 가지 혜택이 지금 바로 적용됐어요.',
        rwNote: '🚫 배너 광고 없음 맛보기는 지금부터 24시간 뒤 자동으로 끝납니다. 제휴 추천 카드는 계속 보여요. (유료 구독과는 별개예요)',
        multiNote: '다른 브라우저에서 설치·열어도 로그인만 하면 보상·열람권이 계정으로 합쳐집니다.',
        alreadyTitle: '✅ 이미 보상을 받으셨어요', alreadySub: '바탕화면 추가 보상은 기기·계정당 1회예요.', ok: '확인',
        inappTitle: '이미 설치하셨다면 바탕화면 아이콘으로 열어 주세요!',
        inappSub: '지금 창은 카카오톡·네이버 같은 앱 안이라 설치 여부를 알 수 없어요. 크롬으로 열어 설치하거나, 이미 설치하셨다면 바탕화면 아이콘으로 열어 주세요.',
        guideBtn: '설치 방법 보기'
      },
      en: {
        ctaTitle: '📲 Add to your home screen — get all three right now',
        ctaBtn: '📲 Add to Home Screen & claim 3 rewards',
        l1: '🎫 {N} free book passes', l2: '🪙 Game money +{M}', l3: '🚫 24h no banner ads',
        guideTitle: '📲 How to add to your home screen (3 steps)',
        g0: 'First, open this page in Chrome', g0a: 'In an in-app browser: ⋮ → Open in browser', g0i: 'On iPhone, open this page in Safari',
        g1: '① Tap the ⋮ menu (top right)', g2: '② Tap “Add to Home screen” / “Install app”', g3: '③ Tap “Add” — done!',
        g1i: '① Tap □↑ (Share) at the bottom', g2i: '② Tap “Add to Home Screen”', g3i: '③ Tap “Add” — done!',
        goChrome: '🌐 Open in Chrome to install now',
        gDone: '✅ I added it — claim reward', notInstalled: 'You are still in the regular browser! Open the app from the icon on your home screen and the reward is granted automatically!', later: 'Later', close: 'Close',
        okToast: '🎁 Home screen reward unlocked! 🎫 +{N} free book passes · 🪙 +{M} · 🚫 24h no banner ads',
        rwTitle: '🎁 Your home screen reward has arrived!',
        rwSub: 'All three benefits are active right now.',
        rwNote: '🚫 The no-banner-ad period ends automatically 24 hours from now. Affiliate picks stay visible. (Separate from a paid subscription.)',
        multiNote: 'Installed or opened in another browser? Just sign in and your rewards and passes merge into your account.',
        alreadyTitle: '✅ Reward already received', alreadySub: 'The home screen reward is once per device/account.', ok: 'OK',
        inappTitle: 'If you already installed it, open it from your Home screen icon!',
        inappSub: 'This window is inside an app like KakaoTalk or Naver, so we can’t check whether it is installed. Open in Chrome to install, or use the Home screen icon if it is already installed.',
        guideBtn: 'See install steps'
      },
      ja: {
        ctaTitle: '📲 ホーム画面に追加すると3つをもらえます',
        ctaBtn: '📲 ホーム画面に追加して3つ受け取る',
        l1: '🎫 無料閲覧券 +{N}枚', l2: '🪙 ゲームマネー +{M}', l3: '🚫 24時間 バナー広告なし',
        guideTitle: '📲 ホーム画面に追加する方法（3ステップ）',
        g0: 'まず Chrome ブラウザで開いてください', g0a: 'アプリ内ブラウザの場合は ⋮ →「他のブラウザで開く」', g0i: 'iPhone は Safari で開いてください',
        g1: '① 右上の ⋮ メニューを押す', g2: '②「ホーム画面に追加」／「アプリをインストール」を押す', g3: '③「追加」を押せば完了！',
        g1i: '① 画面下の □↑（共有）を押す', g2i: '②「ホーム画面に追加」を押す', g3i: '③「追加」を押せば完了！',
        goChrome: '🌐 Chromeで開いてすぐインストール',
        gDone: '✅ 追加しました — 報酬を受け取る', notInstalled: 'まだ通常のブラウザ画面です！ホーム画面に追加したアイコンからアプリを開くと報酬が自動で付与されます！', later: 'あとで', close: '閉じる',
        okToast: '🎁 ホーム画面追加の特典が届きました！🎫 無料閲覧券 +{N}枚 · 🪙 +{M} · 🚫 24時間 バナー広告なし',
        rwTitle: '🎁 ホーム画面追加の特典が届きました！',
        rwSub: '3つの特典が今すぐ適用されました。',
        rwNote: '🚫 バナー広告なしは今から24時間後に自動で終了します。提携おすすめカードは引き続き表示されます（有料サブスクとは別です）。',
        multiNote: '別のブラウザでインストール・開いても、ログインすれば特典・閲覧券はアカウントにまとめられます。',
        alreadyTitle: '✅ 特典は受け取り済みです', alreadySub: 'ホーム画面追加の特典は端末・アカウントごとに1回です。', ok: 'OK',
        inappTitle: 'すでにインストール済みの方は、ホーム画面のアイコンから開いてください！',
        inappSub: 'この画面はカカオトーク・Naver などのアプリ内ブラウザのため、インストール済みか確認できません。Chrome で開いてインストールするか、インストール済みならホーム画面のアイコンから開いてください。',
        guideBtn: 'インストール方法を見る'
      },
      zh: {
        ctaTitle: '📲 加到主畫面，馬上送 3 項獎勵',
        ctaBtn: '📲 加到主畫面並領取 3 項獎勵',
        l1: '🎫 免費閱覽券 +{N} 張', l2: '🪙 遊戲金幣 +{M}', l3: '🚫 24 小時無橫幅廣告',
        guideTitle: '📲 如何加到主畫面（3 步驟）',
        g0: '請先用 Chrome 瀏覽器開啟', g0a: '在 App 內建瀏覽器時：⋮ →「在其他瀏覽器開啟」', g0i: 'iPhone 請用 Safari 開啟',
        g1: '① 點右上角 ⋮ 選單', g2: '② 點「加到主畫面」／「安裝應用程式」', g3: '③ 點「新增」即完成！',
        g1i: '① 點下方 □↑（分享）', g2i: '② 點「加到主畫面」', g3i: '③ 點「新增」即完成！',
        goChrome: '🌐 用 Chrome 開啟立即安裝',
        gDone: '✅ 已加入 — 領取獎勵', notInstalled: '您還在一般瀏覽器畫面中！請從主畫面新增的圖示開啟 App，獎勵會自動發放！', later: '稍後', close: '關閉',
        okToast: '🎁 主畫面獎勵已解鎖！🎫 免費閱覽券 +{N} 張 · 🪙 +{M} · 🚫 24 小時無橫幅廣告',
        rwTitle: '🎁 主畫面獎勵已送達！',
        rwSub: '三項好禮已立即生效。',
        rwNote: '🚫 無橫幅廣告將在 24 小時後自動結束，聯盟推薦卡片仍會顯示（與付費訂閱無關）。',
        multiNote: '在其他瀏覽器安裝或開啟也一樣，只要登入，獎勵與閱覽券就會合併到您的帳號。',
        alreadyTitle: '✅ 已領取過獎勵', alreadySub: '主畫面獎勵每個裝置／帳號僅限 1 次。', ok: '確定',
        inappTitle: '如果您已經安裝過，請從主畫面的圖示開啟！',
        inappSub: '目前的視窗位於 KakaoTalk、Naver 等 App 內建瀏覽器，無法確認是否已安裝。請用 Chrome 開啟安裝，或已安裝時從主畫面圖示開啟。',
        guideBtn: '查看安裝方法'
      },
      de: {
        ctaTitle: '📲 Zum Startbildschirm hinzufügen – sofort 3 Prämien',
        ctaBtn: '📲 Zum Startbildschirm hinzufügen & 3 Prämien holen',
        l1: '🎫 {N} Gratis-Lesepässe', l2: '🪙 Spielgeld +{M}', l3: '🚫 24 Std. ohne Bannerwerbung',
        guideTitle: '📲 So fügst du zum Startbildschirm hinzu (3 Schritte)',
        g0: 'Bitte zuerst in Chrome öffnen', g0a: 'Im In-App-Browser: ⋮ → Im Browser öffnen', g0i: 'Auf dem iPhone in Safari öffnen',
        g1: '① Oben rechts ⋮ antippen', g2: '② „Zum Startbildschirm hinzufügen“ / „App installieren“ antippen', g3: '③ „Hinzufügen“ antippen – fertig!',
        g1i: '① Unten auf □↑ (Teilen) tippen', g2i: '② „Zum Startbildschirm hinzufügen“ tippen', g3i: '③ „Hinzufügen“ antippen – fertig!',
        goChrome: '🌐 In Chrome öffnen und sofort installieren',
        gDone: '✅ Hinzugefügt — Prämie holen', notInstalled: 'Sie sind noch im normalen Browser! Öffnen Sie die App über das Symbol auf dem Startbildschirm – die Prämie wird automatisch gutgeschrieben!', later: 'Später', close: 'Schließen',
        okToast: '🎁 Startbildschirm-Prämie freigeschaltet! 🎫 +{N} Gratis-Lesepässe · 🪙 +{M} · 🚫 24 Std. ohne Bannerwerbung',
        rwTitle: '🎁 Deine Startbildschirm-Prämie ist da!',
        rwSub: 'Alle drei Vorteile sind sofort aktiv.',
        rwNote: '🚫 Ohne Bannerwerbung endet automatisch nach 24 Stunden. Partner-Empfehlungen bleiben sichtbar (unabhängig vom Abo).',
        multiNote: 'Auch in einem anderen Browser installiert oder geöffnet? Einfach anmelden – Prämien und Pässe werden im Konto zusammengeführt.',
        alreadyTitle: '✅ Prämie bereits erhalten', alreadySub: 'Die Startbildschirm-Prämie gilt einmal pro Gerät/Konto.', ok: 'OK',
        inappTitle: 'Wenn Sie die App schon installiert haben, öffnen Sie sie über das Symbol auf dem Startbildschirm!',
        inappSub: 'Dieses Fenster läuft im In-App-Browser von KakaoTalk oder Naver – wir können nicht prüfen, ob die App installiert ist. In Chrome öffnen zum Installieren oder das Symbol auf dem Startbildschirm verwenden.',
        guideBtn: 'Installationsschritte anzeigen'
      },
      fr: {
        ctaTitle: '📲 Ajoutez à l’écran d’accueil — 3 récompenses tout de suite',
        ctaBtn: '📲 Ajouter à l’écran d’accueil et recevoir les 3',
        l1: '🎫 {N} passes de lecture offerts', l2: '🪙 Monnaie de jeu +{M}', l3: '🚫 24 h sans bannière pub',
        guideTitle: '📲 Comment ajouter à l’écran d’accueil (3 étapes)',
        g0: 'Ouvrez d’abord cette page dans Chrome', g0a: 'Dans un navigateur intégré : ⋮ → Ouvrir dans le navigateur', g0i: 'Sur iPhone, ouvrez cette page dans Safari',
        g1: '① Touchez le menu ⋮ (en haut à droite)', g2: '② Touchez « Ajouter à l’écran d’accueil » / « Installer l’application »', g3: '③ Touchez « Ajouter » — terminé !',
        g1i: '① Touchez □↑ (Partager) en bas', g2i: '② Touchez « Sur l’écran d’accueil »', g3i: '③ Touchez « Ajouter » — terminé !',
        goChrome: '🌐 Ouvrir dans Chrome pour installer',
        gDone: '✅ C’est ajouté — réclamer', notInstalled: 'Vous êtes encore dans le navigateur normal ! Ouvrez l’application par l’icône de l’écran d’accueil : la récompense sera attribuée automatiquement !', later: 'Plus tard', close: 'Fermer',
        okToast: '🎁 Récompense écran d’accueil débloquée ! 🎫 +{N} passes de lecture · 🪙 +{M} · 🚫 24 h sans bannière pub',
        rwTitle: '🎁 Votre récompense écran d’accueil est arrivée !',
        rwSub: 'Les trois avantages sont actifs tout de suite.',
        rwNote: '🚫 La période sans bannière pub se termine automatiquement après 24 h. Les sélections partenaires restent visibles (indépendante de l’abonnement).',
        multiNote: 'Installée ou ouverte dans un autre navigateur ? Connectez-vous : récompenses et pass sont réunis dans votre compte.',
        alreadyTitle: '✅ Récompense déjà reçue', alreadySub: 'La récompense écran d’accueil est valable une fois par appareil/compte.', ok: 'OK',
        inappTitle: 'Si vous l’avez déjà installée, ouvrez-la depuis l’icône de l’écran d’accueil !',
        inappSub: 'Cette fenêtre est dans le navigateur intégré de KakaoTalk ou Naver : impossible de savoir si l’app est installée. Ouvrez dans Chrome pour installer, ou utilisez l’icône de l’écran d’accueil.',
        guideBtn: 'Voir les étapes d’installation'
      },
      es: {
        ctaTitle: '📲 Añádelo a tu pantalla de inicio y llévate las 3',
        ctaBtn: '📲 Añadir a pantalla de inicio y recibir las 3',
        l1: '🎫 {N} pases de lectura gratis', l2: '🪙 Moneda de juego +{M}', l3: '🚫 24 h sin banner publicitario',
        guideTitle: '📲 Cómo añadir a la pantalla de inicio (3 pasos)',
        g0: 'Primero abra esta página en Chrome', g0a: 'En un navegador integrado: ⋮ → Abrir en el navegador', g0i: 'En iPhone, abra esta página en Safari',
        g1: '① Pulse el menú ⋮ (arriba a la derecha)', g2: '② Pulse «Añadir a pantalla de inicio» / «Instalar aplicación»', g3: '③ Pulse «Añadir» — ¡listo!',
        g1i: '① Pulse □↑ (Compartir) abajo', g2i: '② Pulse «Añadir a pantalla de inicio»', g3i: '③ Pulse «Añadir» — ¡listo!',
        goChrome: '🌐 Abrir en Chrome e instalar ya',
        gDone: '✅ Ya lo añadí — recibir premio', notInstalled: '¡Todavía está en el navegador normal! Abra la app desde el icono de la pantalla de inicio y la recompensa se otorgará automáticamente!', later: 'Más tarde', close: 'Cerrar',
        okToast: '🎁 ¡Recompensa de pantalla de inicio desbloqueada! 🎫 +{N} pases de lectura · 🪙 +{M} · 🚫 24 h sin banner publicitario',
        rwTitle: '🎁 ¡Tu recompensa de pantalla de inicio ha llegado!',
        rwSub: 'Las tres ventajas ya están activas.',
        rwNote: '🚫 El periodo sin anuncios de banner termina automáticamente en 24 h. Las selecciones de socios siguen visibles (independiente de la suscripción).',
        multiNote: '¿Instalada o abierta en otro navegador? Inicia sesión y tus premios y pases se unen a tu cuenta.',
        alreadyTitle: '✅ Recompensa ya recibida', alreadySub: 'La recompensa de pantalla de inicio es una vez por dispositivo/cuenta.', ok: 'OK',
        inappTitle: 'Si ya la ha instalado, ábrala desde el icono de la pantalla de inicio.',
        inappSub: 'Esta ventana está en el navegador integrado de KakaoTalk o Naver, así que no podemos comprobar si está instalada. Abra en Chrome para instalar o use el icono de la pantalla de inicio.',
        guideBtn: 'Ver pasos de instalación'
      }
    };
    function L() { return IR[LANG] || IR.ko; }
    function jget(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
    function claimed() { var o = jget(K_REWARD); return !!(o && o.claimed); }
    function memberDone() {
      var m = jget(K_MEMBER);
      return !!(m && (m.install_rewarded === true || m.install_reward_at));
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
    function token() {
      try { var t = localStorage.getItem('korenart_member_token_v1') || localStorage.getItem('knplay_token_v1') || ''; if (t) return t; } catch (e) {}
      try { if (window.KP && KP.gate && KP.gate.token) return KP.gate.token() || ''; } catch (e2) {}
      return '';
    }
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

    function nyangAdd(units) {
      try { if (window.KP && KP.nyang && KP.nyang.add && KP.nyang.ensure) { KP.nyang.ensure(); KP.nyang.add(units); try { KP.nyang.refresh(); } catch (e) {} return; } } catch (e0) {}
      try {
        var o = JSON.parse(localStorage.getItem('knplay_nyang_v2') || 'null');
        if (!o || typeof o !== 'object') o = { bal: 0, init: false, v: 2 };
        var beforeN = (o.init === true) ? Math.max(0, Math.round(Number(o.bal) || 0)) : 1000;
        if (o.init !== true) o.bal = 1000;   /* 첫 방문 스타터 1,000만 냥 — KP.nyang.ensure 와 같은 규칙 */
        o.init = true; o.v = 2; o.at = Date.now();
        o.bal = Math.max(0, Math.round((Number(o.bal) || 0) + units));
        localStorage.setItem('knplay_nyang_v2', JSON.stringify(o));
        try { document.dispatchEvent(new CustomEvent('kp:nyang-changed', { detail: { before: beforeN, after: o.bal, delta: o.bal - beforeN } })); } catch (eN) {}
      } catch (e1) {}
    }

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
    function closeReward() { if (rwEl && rwEl.parentNode) rwEl.parentNode.removeChild(rwEl); rwEl = null; }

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

    function showReward(already) {
      closeReward(); closeGuide();
      var T = L();
      var back = el('div', 'kp-irguide-back'); back.id = 'kp-irreward';
      back.setAttribute('role', 'dialog'); back.setAttribute('aria-modal', 'true');
      var box = el('div', 'kp-irrw');
      var x = el('button', 'kp-irguide__x', '✕'); x.type = 'button'; x.setAttribute('aria-label', T.close);
      x.addEventListener('click', closeReward); box.appendChild(x);
      box.appendChild(el('h3', 'kp-irrw__h', already ? T.alreadyTitle : T.rwTitle));
      if (already) {
        box.appendChild(el('p', 'kp-irrw__sub', T.alreadySub));
      } else {
        box.appendChild(el('p', 'kp-irrw__sub', T.rwSub));
        var ul = el('ul', 'kp-irrw__l');
        [T.l1, T.l2, T.l3].forEach(function (s) { ul.appendChild(el('li', 'kp-irrw__i', fill(s))); });
        box.appendChild(ul);
        box.appendChild(el('p', 'kp-irrw__note', T.rwNote));
        box.appendChild(el('p', 'kp-irrw__hint', T.multiNote || ''));
      }
      var ok = el('button', 'kp-ircta__btn', T.ok); ok.type = 'button'; ok.setAttribute('data-kp-irrw-ok', '1');
      ok.addEventListener('click', closeReward); box.appendChild(ok);
      back.appendChild(box);
      document.body.appendChild(back);
      rwEl = back;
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
      if (claimed() || granting) return false;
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
          try { localStorage.setItem(K_REWARD, JSON.stringify({ v: 2, claimed: true, at: now, already: true, source: src })); } catch (e) {}
          if (serverUntil && serverUntil > now) { try { KPAdTrial.set(serverUntil, 'pwa_install'); } catch (e2) {} }
          try { refreshBadges(false); } catch (e3) {}
          dropCtas();
          showReward(true);
          return false;
        }
        var until = (serverUntil && serverUntil > now) ? serverUntil : (now + DAY);
        var rec = { v: 2, claimed: true, at: now, tickets: TICKETS, nyang: NYANG, adfree_until: until, source: src };
        try { localStorage.setItem(K_REWARD, JSON.stringify(rec)); } catch (e) {}
        try { add(TICKETS, 'install'); } catch (e4) {}
        try { nyangAdd(NYANG); } catch (e5) {}
        try { KPAdTrial.set(until, 'pwa_install'); } catch (e6) {}
        try { if (window.KP && KP.track) KP.track('install_reward_granted', { tickets: TICKETS, nyang: NYANG, adfree_until: until, source: src }); } catch (e7) {}
        try { if (window.KP && KP.toast) KP.toast(fill(L().okToast)); } catch (e8) {}
        try { refreshBadges(true); } catch (e9) {}
        try { if (window.KP && KP.tickets && KP.tickets.refreshHeader) KP.tickets.refreshHeader(true); } catch (e10) {}
        try { if (window.KP && KP.refreshKeepBar) KP.refreshKeepBar(); } catch (e11) {}
        dropCtas();
        showReward(false);
        return true;
      }
      var tk = token();
      if (tk) {
        var body = JSON.stringify({ action: 'install_reward', token: tk, device: device(), lang: LANG });
        var done = false;
        function go(already, su) { if (done) return; done = true; finish(already, su); }
        try {
          var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
          if (ctrl) setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 4500);
          fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body, signal: ctrl ? ctrl.signal : undefined })
            .then(function (r) { return r.text(); })
            .then(function (txt) {
              var j = null; try { j = JSON.parse(txt); } catch (e) {}
              if (j && j.ok === true && j.data) {
                var su = Date.parse(j.data.trial_adfree_until || '') || 0;
                /* 2026-12-24 Wave 7 — D1 동기화: Worker 가 계정 1회 보상(members.install_reward_at)을 확인·기록하면
                   이 브라우저의 member 캐시에도 install_rewarded=true 를 남겨 다른 기기·브라우저에서도 CTA 가 즉시 사라진다. */
                try {
                  if (j.data.install_rewarded !== false) {
                    var mm = jget(K_MEMBER);
                    if (mm && typeof mm === 'object' && mm.install_rewarded !== true) {
                      mm.install_rewarded = true;
                      try { localStorage.setItem(K_MEMBER, JSON.stringify(mm)); } catch (eM1) {}
                    }
                  }
                } catch (eM2) {}
                go(!!j.data.already, su);
              } else { go(false, 0); }
            }).catch(function () { go(false, 0); });
        } catch (eF) { go(false, 0); }
        return true;
      }
      return finish(false, 0);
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
    ko: {
      badge: '🎫 {N}장', vip: '👑 VIP 무제한',
      modalTitle: '🎫 무료 열람권', modalCount: '지금 {N}장 보유',
      def: '무료 열람권 = 광고는 그대로 포함, 책·웹툰의 20%·30% 잠금 이후를 끝까지 100% 여는 티켓. (무광고는 단권 구매·구독 전용)',
      exchange: '🎫 1장 → 게임머니 교환', exchangeNote: '열람권 1장 = 게임머니 1,000 ({U})', exchangeOk: '🎫 열람권 1장 → 게임머니 +{U} 충전 완료!', exchangeNone: '교환할 열람권이 없어요. 아래 무료 받기로 1장 받으세요.',
      earnTitle: '무료로 받기', step1: '① 무료 미션 — 한 번만 하면 끝', step2: '② 친구 초대 — 상시 (전하기 +1장 · 하루 최대 2장 · 친구 이메일 인증 가입 +3장)', step3: '③ 광고 없이 전체 구독', emailT: '📩 이메일 등록 — +1장', emailS: '이메일 한 줄로 바로 1장이 지급됩니다.', emailB: '📩 이메일 등록하기',
      missionT: '🎁 무료 미션 — 무료 회원 가입 후 +5장', missionS: '미션 한 번 하면 원하는 책 5권이 열람권으로 지급됩니다.', missionB: '🎁 미션 하러 가기',
      shareT: '💌 전하기 +1장 · 친구 가입 시 +3장', shareS: '링크 전하기는 하루 최대 2장(+1장/회) · 초대받은 친구가 이메일 등록(가입 완료)하면 +3장을 더 드려요.', shareB: '💌 내 초대 링크 복사',
      shareCap: '오늘 전하기 보상 2/2장 완료 — 내일 다시 받을 수 있어요', shareCopied: '💌 초대 링크를 복사했어요 — 친구에게 보내면 +1장!',
      subT: '👑 무광고 구독 — 광고 0 · 잠금 없이 전부', subS: '광고를 100% 없애고 모든 책·웹툰을 열람권 없이 끝까지 봅니다.', subB: '✨ 무광고 구독 보기',
      vipNote: '👑 VIP 무제한 — 열람권 적립·사용 없이 모든 책을 광고 없이 끝까지 봅니다.', quietShare: '💌 친구에게 나눠 주기',
      close: '닫기', paradeTitle: '짠! 🎫 무료 열람권 +{N}장 획득!', paradeSub: '무료 열람권 +{N}장을 획득하셨습니다!', paradeVip: '',
      unit: '1,000만 냥'
    },
    en: {
      badge: '🎫 {N}', vip: '👑 VIP Unlimited',
      modalTitle: '🎫 Free Book Pass', modalCount: 'You have {N} now',
      def: 'A free book pass keeps the ads and opens the book or webtoon all the way past the 20%·30% preview lock. (Ad-free is only for single purchases and subscriptions.)',
      exchange: '🎫 1 pass → exchange for game money', exchangeNote: '1 pass = 1,000 game money ({U})', exchangeOk: '🎫 1 pass → +{U} game money added!', exchangeNone: 'No pass to exchange. Get 1 free below.',
      earnTitle: 'Get more free', step1: '① Free missions — just once', step2: '② Invite friends — always (Share +1 pass · max 2 a day · +3 when a friend verifies email)', step3: '③ Ad-free subscription', emailT: '📩 Enter email — +1 pass', emailS: 'One email line and +1 pass is added right away.', emailB: '📩 Enter my email',
      missionT: '🎁 Free mission — sign up free and return for +5 passes', missionS: 'One quick mission adds 5 passes for any books you want.', missionB: '🎁 Go to mission',
      shareT: '💌 Share +1 · +3 when a friend signs up', shareS: 'Sharing your link gives +1 pass, up to 2 a day. When your invited friend completes email sign-up, you get +3 more.', shareB: '💌 Copy my invite link',
      shareCap: "Today's share reward 2/2 done — you can get it again tomorrow", shareCopied: '💌 Invite link copied — send it to a friend for +1 pass!',
      subT: '👑 Ad-free subscription — 0 ads · everything open', subS: 'Removes 100% of ads and opens every book & webtoon to the end without passes.', subB: '✨ See ad-free plans',
      vipNote: '👑 VIP Unlimited — read every book to the end, ad-free, with no passes.', quietShare: '💌 Share with a friend',
      close: 'Close', paradeTitle: 'Ta-da! 🎫 +{N} Free Book Pass!', paradeSub: 'You received {N} free book pass(es)!',
      unit: '10M Coins'
    },
    ja: {
      badge: '🎫 {N}枚', vip: '👑 VIP 無制限',
      modalTitle: '🎫 無料閲覧券', modalCount: '現在 {N}枚',
      def: '無料閲覧券 = 広告はそのまま、本・ウェブトゥーンの20%・30%ロック以降を最後まで100%開くチケット。（広告なしは単冊購入・サブスク限定）',
      exchange: '🎫 1枚 → ゲームマネーに交換', exchangeNote: '閲覧券1枚 = ゲームマネー 1,000（{U}）', exchangeOk: '🎫 閲覧券1枚 → ゲームマネー +{U} チャージ完了！', exchangeNone: '交換できる閲覧券がありません。下の無料受取から1枚どうぞ。',
      earnTitle: '無料でもらう', step1: '① 無料ミッション — 一度だけ', step2: '② 友だち招待 — いつでも（共有 +1枚 · 1日最大2枚 · 友だちがメール認証登録で +3枚）', step3: '③ 広告なしの全体サブスク', emailT: '📩 メール登録 — +1枚', emailS: 'メール1行ですぐに1枚付与されます。', emailB: '📩 メール登録する',
      missionT: '🎁 無料ミッション — 無料会員登録して戻ると +5枚', missionS: 'ミッション1回で好きな本5冊分の閲覧券が付与されます。', missionB: '🎁 ミッションへ',
      shareT: '💌 共有 +1枚 · 友だち登録で +3枚', shareS: 'リンク共有は1日最大2枚（1回+1枚）· 招待された友だちがメール登録（登録完了）すると+3枚。', shareB: '💌 招待リンクをコピー',
      shareCap: '本日の共有報酬 2/2枚 完了 — 明日また受け取れます', shareCopied: '💌 招待リンクをコピーしました — 友だちに送ると+1枚！',
      subT: '👑 広告なしサブスク — 広告0・全部オープン', subS: '広告を100%消して、すべての本・ウェブトゥーンを閲覧券なしで最後まで。', subB: '✨ 広告なしプランを見る',
      vipNote: '👑 VIP 無制限 — 閲覧券なしで、すべての本を広告なしで最後まで読めます。', quietShare: '💌 友だちにシェア',
      close: '閉じる', paradeTitle: 'じゃーん！🎫 無料閲覧券 +{N}枚ゲット！', paradeSub: '無料閲覧券 +{N}枚を獲得しました！',
      unit: '1,000万両'
    },
    zh: {
      badge: '🎫 {N}張', vip: '👑 VIP 無限',
      modalTitle: '🎫 免費閱覽券', modalCount: '目前 {N} 張',
      def: '免費閱覽券 = 廣告照常包含，可把書籍・條漫的 20%·30% 鎖定之後一路開到 100% 的票券。（無廣告僅限單冊購買・訂閱）',
      exchange: '🎫 1張 → 兌換遊戲金幣', exchangeNote: '閱覽券 1 張 = 遊戲金幣 1,000（{U}）', exchangeOk: '🎫 閱覽券 1 張 → 遊戲金幣 +{U} 已儲值！', exchangeNone: '沒有可兌換的閱覽券，請從下方免費領取 1 張。',
      earnTitle: '免費領取', step1: '① 免費任務 — 只需一次', step2: '② 邀請好友 — 隨時（分享 +1 張 · 每天最多 2 張 · 好友信箱驗證註冊 +3 張）', step3: '③ 無廣告全站訂閱', emailT: '📩 填寫信箱 — +1 張', emailS: '填一行信箱，立刻贈送 1 張。', emailB: '📩 填寫信箱',
      missionT: '🎁 免費任務 — 免費註冊後回來 +5 張', missionS: '完成一次任務，立刻贈送可看 5 本書的閱覽券。', missionB: '🎁 前往任務',
      shareT: '💌 分享 +1 張 · 好友註冊 +3 張', shareS: '分享連結每天最多 2 張（每次 +1 張）· 受邀好友完成信箱註冊（註冊完成）再送 +3 張。', shareB: '💌 複製我的邀請連結',
      shareCap: '今日分享獎勵 2/2 張已完成 — 明天可再領', shareCopied: '💌 已複製邀請連結 — 傳給好友 +1 張！',
      subT: '👑 無廣告訂閱 — 0 廣告・全部解鎖', subS: '移除 100% 廣告，所有書籍・條漫不用閱覽券就能看到最後。', subB: '✨ 查看無廣告方案',
      vipNote: '👑 VIP 無限 — 不需閱覽券，所有書籍無廣告看到最後。', quietShare: '💌 分享給好友',
      close: '關閉', paradeTitle: '鏘！🎫 免費閱覽券 +{N} 張到手！', paradeSub: '獲得免費閱覽券 +{N} 張！',
      unit: '1,000萬金幣'
    },
    de: {
      badge: '🎫 {N}', vip: '👑 VIP Unbegrenzt',
      modalTitle: '🎫 Gratis-Lesepass', modalCount: 'Jetzt {N}',
      def: 'Ein Gratis-Lesepass behält die Werbung und öffnet Buch oder Webtoon über die 20 %·30 %-Sperre hinaus bis zum Ende. (Werbefrei gilt nur für Einzelkauf & Abo.)',
      exchange: '🎫 1 Pass → in Spielgeld tauschen', exchangeNote: '1 Pass = 1.000 Spielgeld ({U})', exchangeOk: '🎫 1 Pass → +{U} Spielgeld gutgeschrieben!', exchangeNone: 'Kein Pass zum Tauschen. Hol dir unten einen gratis.',
      earnTitle: 'Gratis dazugewinnen', step1: '① Gratis-Missionen — nur einmal', step2: '② Freunde einladen — jederzeit (Teilen +1 Pass · max. 2 pro Tag · +3 wenn ein Freund die E-Mail bestätigt)', step3: '③ Werbefreies Abo', emailT: '📩 E-Mail eintragen — +1 Pass', emailS: 'Eine E-Mail-Zeile und +1 Pass wird sofort gutgeschrieben.', emailB: '📩 E-Mail eintragen',
      missionT: '🎁 Gratis-Mission — kostenlos registrieren und zurückkehren: +5 Pässe', missionS: 'Eine kurze Mission bringt 5 Pässe für beliebige Bücher.', missionB: '🎁 Zur Mission',
      shareT: '💌 Teilen +1 · +3 bei Anmeldung eines Freundes', shareS: 'Link teilen bringt +1 Pass, max. 2 pro Tag. Meldet sich der eingeladene Freund mit E-Mail an, gibt es +3 dazu.', shareB: '💌 Einladungslink kopieren',
      shareCap: 'Heutige Teilen-Belohnung 2/2 erledigt — morgen wieder verfügbar', shareCopied: '💌 Einladungslink kopiert — an einen Freund senden für +1 Pass!',
      subT: '👑 Werbefreies Abo — 0 Werbung · alles offen', subS: 'Entfernt 100 % der Werbung und öffnet jedes Buch & Webtoon ohne Pässe bis zum Ende.', subB: '✨ Werbefreie Tarife ansehen',
      vipNote: '👑 VIP Unbegrenzt — jedes Buch bis zum Ende lesen, werbefrei, ohne Pässe.', quietShare: '💌 Mit einem Freund teilen',
      close: 'Schließen', paradeTitle: 'Ta-da! 🎫 +{N} Gratis-Lesepass!', paradeSub: 'Du hast {N} Gratis-Lesepass erhalten!',
      unit: '10 Mio. Münzen'
    },
    fr: {
      badge: '🎫 {N}', vip: '👑 VIP Illimité',
      modalTitle: '🎫 Passe de lecture offert', modalCount: 'Vous en avez {N}',
      def: "Un passe de lecture gratuit garde la publicité et ouvre le livre ou le webtoon jusqu'au bout, au-delà du verrou de 20 %·30 %. (Sans pub : achat à l'unité ou abonnement uniquement.)",
      exchange: '🎫 1 passe → échanger contre de la monnaie de jeu', exchangeNote: '1 passe = 1 000 de monnaie de jeu ({U})', exchangeOk: '🎫 1 passe → +{U} de monnaie de jeu ajoutés !', exchangeNone: "Aucun passe à échanger. Prenez-en un gratuitement ci-dessous.",
      earnTitle: 'En gagner gratuitement', step1: '① Missions gratuites — une seule fois', step2: '② Inviter des amis — toujours (Partager +1 passe · max. 2 par jour · +3 quand un ami valide son e-mail)', step3: '③ Abonnement sans publicité', emailT: '📩 Saisir l’e-mail — +1 passe', emailS: 'Une ligne d’e-mail et +1 passe est ajouté tout de suite.', emailB: '📩 Saisir mon e-mail',
      missionT: '🎁 Mission gratuite — inscription gratuite puis retour : +5 passes', missionS: 'Une mission rapide ajoute 5 passes pour les livres de votre choix.', missionB: '🎁 Aller à la mission',
      shareT: '💌 Partager +1 · +3 quand un ami s’inscrit', shareS: 'Partager le lien donne +1 passe, max. 2 par jour. Quand l’ami invité complète son inscription par e-mail, vous gagnez +3 de plus.', shareB: '💌 Copier mon lien d’invitation',
      shareCap: 'Récompense de partage du jour 2/2 — de retour demain', shareCopied: '💌 Lien d’invitation copié — envoyez-le à un ami pour +1 passe !',
      subT: '👑 Abonnement sans pub — 0 pub · tout est ouvert', subS: 'Supprime 100 % de la publicité et ouvre chaque livre & webtoon sans passes.', subB: '✨ Voir les offres sans pub',
      vipNote: '👑 VIP Illimité — lisez chaque livre jusqu’au bout, sans pub, sans passe.', quietShare: '💌 Partager avec un ami',
      close: 'Fermer', paradeTitle: 'Ta-dam ! 🎫 +{N} passe de lecture offert !', paradeSub: 'Vous avez reçu {N} passe(s) de lecture gratuit !',
      unit: '10 M Pièces'
    },
    es: {
      badge: '🎫 {N}', vip: '👑 VIP Ilimitado',
      modalTitle: '🎫 Pase de lectura gratis', modalCount: 'Tienes {N} ahora',
      def: 'Un pase de lectura gratis mantiene los anuncios y abre el libro o webtoon hasta el final, más allá del bloqueo de 20 %·30 %. (Sin anuncios es solo para compra individual y suscripción.)',
      exchange: '🎫 1 pase → cambiar por moneda de juego', exchangeNote: '1 pase = 1.000 de moneda de juego ({U})', exchangeOk: '🎫 1 pase → ¡+{U} de moneda de juego añadidos!', exchangeNone: 'No hay pase para cambiar. Consigue uno gratis abajo.',
      earnTitle: 'Conseguir más gratis', step1: '① Misiones gratis — solo una vez', step2: '② Invitar amigos — siempre (Compartir +1 pase · máx. 2 al día · +3 cuando un amigo verifica su correo)', step3: '③ Suscripción sin anuncios', emailT: '📩 Escribe tu correo — +1 pase', emailS: 'Una línea de correo y +1 pase se añade al instante.', emailB: '📩 Escribir mi correo',
      missionT: '🎁 Misión gratis — registro gratis y vuelta: +5 pases', missionS: 'Una misión rápida añade 5 pases para los libros que quieras.', missionB: '🎁 Ir a la misión',
      shareT: '💌 Compartir +1 · +3 cuando tu amigo se registra', shareS: 'Compartir tu enlace da +1 pase, máximo 2 al día. Cuando tu amigo invitado completa el registro por correo, ganas +3 más.', shareB: '💌 Copiar mi enlace de invitación',
      shareCap: 'Recompensa de hoy 2/2 lista — vuelve mañana', shareCopied: '💌 Enlace de invitación copiado: ¡envíaselo a un amigo y +1 pase!',
      subT: '👑 Suscripción sin anuncios — 0 anuncios · todo abierto', subS: 'Elimina el 100 % de los anuncios y abre cada libro y webtoon sin pases.', subB: '✨ Ver planes sin anuncios',
      vipNote: '👑 VIP Ilimitado — lee cada libro hasta el final, sin anuncios y sin pases.', quietShare: '💌 Compartir con un amigo',
      close: 'Cerrar', paradeTitle: '¡Tachán! 🎫 ¡+{N} pase de lectura gratis!', paradeSub: '¡Has recibido {N} pase(s) de lectura gratis!',
      unit: '10 M Monedas'
    }
  };
  function t(k, vars) {
    var d = TX[LANG] || TX.ko;
    var s = (d[k] != null) ? d[k] : (TX.ko[k] != null ? TX.ko[k] : k);
    if (vars) for (var x in vars) s = s.split('{' + x + '}').join(vars[x]);
    return s;
  }

  /* ---------- 공용 저장소 ---------- */
  var K_TK = 'knplay_tickets_v1';          /* play/core.js 와 같은 열람권함 {count, granted, cleared} */
  var K_SHARED = 'korenart_pickle_bonus_v1';/* korenart.kr 스토어와 공용 열람권함 {remaining, at} */
  var K_MEMBER = 'korenart_member_v1';
  var K_NAV = 'knplay_nyang_v2';
  var K_SHARE_DAY = 'ktl_share_day_v1';
  var K_SELF_REF = 'korenart_my_ref_v1';
  var K_WELCOME = 'korenart_welcome_credit_v1';
  var DAILY_SHARE_CAP = 2;
  var SHARE_REWARD = 1;
  var INVITE_REWARD = 3;
  var DAILY_GAME_CAP = 2;
  var EXCHANGE_UNITS = 1000;               /* nyang.js PASS_UNITS 과 동일 (1,000 = 1,000만 냥 = 10M Coins …) */

  /* ===== ::KP_TICKET_LEDGER_20261224:: 단일 열람권 원장 + 공통 리액션(토스트·소리·진동·배지 펄스) =====
     · 진실(원장) = base. knplay_tickets_v1.count 와 korenart_pickle_bonus_v1.remaining 를 항상 같은 base 로 미러링.
       → 책 전체 보기·사주 3장·게임 보상·공유·친구초대·반려친구 완충·교환·PWA 보상 어느 경로든 두 키가 함께 움직인다.
     · 추가 버킷: korenart_welcome_credit_v1(가입 즉시 +1) · korenart_member_v1.free_credits(로그인 회원 서버 잔액)
     · total = base + welcomeLeft + memberFree  (기존 Math.max(count, remaining) 합산 폐지 → "2장 썼는데 4장 그대로" 원인 제거)
     · 마이그레이션: 두 미러가 다르면 korenart_pickle_bonus_v1.remaining 이 진실(지급·차감 모두 이 키를 거쳤다).
       구버그 pickleBonusUse 는 이 키만 -1 했으므로 count > remaining 이면 count 를 remaining 에 맞춘다 → 거짓 증가 0.
     · 가감 직후 kp:tickets-changed → 토스트 "전 → 후" + 효과음(음소거 존중) + 진동(25ms) + 배지 펄스. */
  var KP_RX = {
    ko: {
      book: '열람권 {D}장이 차감됐어요 ({B}장 → {A}장). 전체 보기가 열렸습니다. 즐거운 시간 되세요!',
      fortune: '열람권 {D}장이 차감됐어요 ({B}장 → {A}장). 풀이가 열렸습니다!',
      spend: '열람권 {D}장을 사용했어요 ({B}장 → {A}장). 남은 열람권은 {A}장이에요.',
      gain: '열람권 {D}장을 받았어요 ({B}장 → {A}장)! 지금 바로 이용해 보세요.',
      welcome: '가입 축하 열람권 {D}장을 받았어요 ({B}장 → {A}장)! 지금 바로 이용해 보세요.',
      exToNyang: '열람권 {D}장을 바꿨어요 ({B}장 → {A}장). 게임머니 +{N}이 들어왔습니다!',
      exToTicket: '게임머니 {N}을 바꿨어요. 열람권 +{D}장 ({B}장 → {A}장)!',
      nyangPlus: '게임머니 +{N}이 들어왔어요 ({B} → {A})!',
      nyangMinus: '게임머니 -{N}이 빠져나갔어요 ({B} → {A}).'
    },
    en: {
      book: '{D} book pass used ({B} → {A}). The full book is now open — enjoy your reading!',
      fortune: '{D} passes used ({B} → {A}). Your full reading is now open!',
      spend: '{D} pass used ({B} → {A}). You have {A} pass(es) left.',
      gain: 'You received {D} free book pass(es) ({B} → {A})! Enjoy them right away.',
      welcome: 'Welcome gift: {D} free book pass received ({B} → {A})! Enjoy it right away.',
      exToNyang: 'Exchanged {D} pass ({B} → {A}). +{N} of game money has arrived!',
      exToTicket: 'Exchanged {N} of game money. +{D} book pass(es) ({B} → {A})!',
      nyangPlus: '+{N} of game money arrived ({B} → {A})!',
      nyangMinus: '-{N} of game money spent ({B} → {A}).'
    },
    ja: {
      book: '閲覧券{D}枚を使用しました（{B}枚 → {A}枚）。全文が開きました。どうぞお楽しみください！',
      fortune: '閲覧券{D}枚を使用しました（{B}枚 → {A}枚）。鑑定結果が開きました！',
      spend: '閲覧券{D}枚を使用しました（{B}枚 → {A}枚）。残りは{A}枚です。',
      gain: '閲覧券{D}枚を受け取りました（{B}枚 → {A}枚）！さっそくご利用ください。',
      welcome: '登録おめでとうございます！閲覧券{D}枚を受け取りました（{B}枚 → {A}枚）。',
      exToNyang: '閲覧券{D}枚を交換しました（{B}枚 → {A}枚）。ゲームマネー +{N}が入りました！',
      exToTicket: 'ゲームマネー{N}を交換しました。閲覧券 +{D}枚（{B}枚 → {A}枚）！',
      nyangPlus: 'ゲームマネー +{N}が入りました（{B} → {A}）！',
      nyangMinus: 'ゲームマネー -{N}が減りました（{B} → {A}）。'
    },
    zh: {
      book: '已使用 {D} 張閱覽券（{B} 張 → {A} 張）。全書已解鎖，祝您閱讀愉快！',
      fortune: '已使用 {D} 張閱覽券（{B} 張 → {A} 張）。完整解讀已開啟！',
      spend: '已使用 {D} 張閱覽券（{B} 張 → {A} 張）。還剩 {A} 張。',
      gain: '獲得 {D} 張免費閱覽券（{B} 張 → {A} 張）！馬上就能使用。',
      welcome: '註冊完成！已獲得 {D} 張免費閱覽券（{B} 張 → {A} 張）。',
      exToNyang: '已兌換 {D} 張閱覽券（{B} 張 → {A} 張）。遊戲金幣 +{N} 已入帳！',
      exToTicket: '已兌換 {N} 遊戲金幣。閱覽券 +{D} 張（{B} 張 → {A} 張）！',
      nyangPlus: '遊戲金幣 +{N} 已入帳（{B} → {A}）！',
      nyangMinus: '遊戲金幣 -{N} 已扣除（{B} → {A}）。'
    },
    de: {
      book: '{D} Lesepass eingelöst ({B} → {A}). Das ganze Buch ist jetzt offen – viel Freude beim Lesen!',
      fortune: '{D} Lesepässe eingelöst ({B} → {A}). Die vollständige Deutung ist jetzt offen!',
      spend: '{D} Lesepass eingelöst ({B} → {A}). Dir bleiben noch {A} Pässe.',
      gain: 'Du hast {D} Gratis-Lesepass erhalten ({B} → {A})! Viel Spaß damit.',
      welcome: 'Willkommen! {D} Gratis-Lesepass erhalten ({B} → {A})!',
      exToNyang: '{D} Lesepass umgetauscht ({B} → {A}). +{N} Spielgeld ist dazugekommen!',
      exToTicket: '{N} Spielgeld umgetauscht. +{D} Lesepass ({B} → {A})!',
      nyangPlus: '+{N} Spielgeld erhalten ({B} → {A})!',
      nyangMinus: '-{N} Spielgeld abgezogen ({B} → {A}).'
    },
    fr: {
      book: '{D} passe utilisé ({B} → {A}). Le livre complet est ouvert, bonne lecture !',
      fortune: '{D} passes utilisés ({B} → {A}). La lecture complète est ouverte !',
      spend: '{D} passe utilisé ({B} → {A}). Il vous reste {A} passes.',
      gain: 'Vous avez reçu {D} passe(s) de lecture offert(s) ({B} → {A}) ! Profitez-en tout de suite.',
      welcome: 'Bienvenue ! {D} passe(s) de lecture offert(s) ({B} → {A}) !',
      exToNyang: '{D} passe(s) échangé(s) ({B} → {A}). +{N} de monnaie de jeu ajoutés !',
      exToTicket: '{N} de monnaie de jeu échangés. +{D} passe(s) ({B} → {A}) !',
      nyangPlus: '+{N} de monnaie de jeu ajoutés ({B} → {A}) !',
      nyangMinus: '-{N} de monnaie de jeu déduits ({B} → {A}).'
    },
    es: {
      book: 'Se usó {D} pase ({B} → {A}). El libro completo ya está abierto, ¡disfruta tu lectura!',
      fortune: 'Se usaron {D} pases ({B} → {A}). ¡La lectura completa ya está abierta!',
      spend: 'Se usó {D} pase ({B} → {A}). Te quedan {A} pases.',
      gain: '¡Recibiste {D} pase(s) de lectura gratis ({B} → {A})! Disfrútalos ahora mismo.',
      welcome: '¡Bienvenido! Recibiste {D} pase(s) de lectura gratis ({B} → {A})!',
      exToNyang: 'Cambiaste {D} pase(s) ({B} → {A}). ¡+{N} de moneda de juego añadidos!',
      exToTicket: 'Cambiaste {N} de moneda de juego. ¡+{D} pase(s) ({B} → {A})!',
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
    try { var o = jget('knplay_nyang_v2'); return (o && typeof o === 'object') ? Math.max(0, Math.round(Number(o.bal) || 0)) : 0; } catch (e1) { return 0; }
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
  window.KPReact = {
    show: function (kind, d) {
      try {
        d = d || {};
        var T = KP_RX[LANG] || KP_RX.ko;
        var tpl = T[kind] || T.spend || '';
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
    nyang: kpNyangText
  };

  window.KPTicketLedger = (function () {
    var K_TK_ = 'knplay_tickets_v1', K_PB_ = 'korenart_pickle_bonus_v1', K_W_ = 'korenart_welcome_credit_v1', K_M_ = 'korenart_member_v1';
    var TTL_PB = 30 * 24 * 60 * 60 * 1000, TTL_W = 90 * 24 * 60 * 60 * 1000;
    function jg(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
    function num_(v) { var n = Number(v); return isFinite(n) ? n : 0; }
    function safeN(v) { v = Math.round(num_(v)); return v < 0 ? 0 : v; }
    function readPb() {
      var o = jg(K_PB_);
      if (o == null) return { exists: false, valid: false, remaining: 0, obj: null };
      if (typeof o === 'number') return { exists: true, valid: true, remaining: safeN(o), obj: null };
      if (typeof o !== 'object') return { exists: false, valid: false, remaining: 0, obj: null };
      var expired = !!(o.at && (Date.now() - num_(o.at)) > TTL_PB);
      return { exists: true, valid: !expired, remaining: expired ? 0 : safeN(o.remaining), obj: o, expired: expired };
    }
    function readTk() {
      var o = jg(K_TK_);
      if (!o || typeof o !== 'object') return { exists: false, count: 0, obj: null };
      return { exists: true, count: safeN(o.count), obj: o };
    }
    function welcomeLeft() {
      var o = jg(K_W_);
      if (!o || typeof o !== 'object' || o.used) return 0;
      if (o.at && (Date.now() - num_(o.at)) > TTL_W) return 0;
      return safeN(o.n);
    }
    function memberFree() {
      var m = jg(K_M_);
      if (!m || typeof m !== 'object') return 0;
      return safeN(m.free_credits);
    }
    function baseOf(pb, tk) {
      if (pb.exists && pb.valid) {
        var savedAt = tk.obj && num_(tk.obj.at);
        var mirrorAt = pb.obj && Math.max(num_(pb.obj.at),num_(pb.obj.used_at));
        if (tk.exists && savedAt && mirrorAt && savedAt > mirrorAt) return tk.count;
        return pb.remaining;
      }
      if (tk.exists) return tk.count;
      return 0;
    }
    function syncTo(base, pb, tk) {
      pb = pb || readPb(); tk = tk || readTk();
      var now = Date.now();
      if (!tk.exists || tk.count !== base) {
        var t = (tk.obj && typeof tk.obj === 'object') ? tk.obj : {};
        if (!t.granted || typeof t.granted !== 'object') t.granted = {};
        if (!t.cleared || typeof t.cleared !== 'object') t.cleared = {};
        if (!t.daily || typeof t.daily !== 'object') t.daily = { d: today(), n: 0 };
        t.count = base; t.at = now;
        try { localStorage.setItem(K_TK_, JSON.stringify(t)); } catch (e) {}
      }
      if (pb.exists || base > 0) {
        var p = (pb.obj && typeof pb.obj === 'object') ? pb.obj : {};
        if (typeof p.total !== 'number') p.total = base;
        if (p.total < base) p.total = base;
        p.remaining = base;
        if (!p.granted) p.granted = true;
        p.at = now;
        try { localStorage.setItem(K_PB_, JSON.stringify(p)); } catch (e2) {}
      }
    }
    function emit(detail) {
      try { var d = detail || {}; d.total = total(); document.dispatchEvent(new CustomEvent('kp:tickets-changed', { detail: d })); } catch (e) {}
      try { document.dispatchEvent(new CustomEvent('ktl:tickets', { detail: detail || {} })); } catch (e2) {}
      try { refreshBadges(!!(detail && detail.delta)); } catch (e3) {}
    }
    function base() { return baseOf(readPb(), readTk()); }
    function localTotal() { return Math.max(0, Math.round(base() + welcomeLeft())); }
    function total() { return Math.max(0, Math.round(base() + welcomeLeft() + memberFree())); }
    function add(n, opts) {
      opts = opts || {};
      n = Math.round(num_(n)); if (n <= 0) return { ok: true, before: total(), after: total(), delta: 0 };
      if (!kpLoginOk() && !deviceReward(opts.source,n)) { kpTicketLoginPrompt(); return { ok: false, before: total(), after: total(), delta: 0, reason: 'login_required' }; }
      var before = total(), pb = readPb(), tk = readTk(), b0 = baseOf(pb, tk);
      syncTo(b0 + n, pb, tk);
      var after = total();
      emit({ delta: n, before: before, after: after, D: n, kind: opts.kind || 'gain', source: opts.source || '', slug: opts.slug || '', silent: !!opts.silent });
      return { ok: true, before: before, after: after, delta: n, base: b0 + n };
    }
    function spend(n, opts) {
      opts = opts || {};
      n = Math.round(num_(n)); if (n <= 0) return { ok: true, before: total(), after: total(), delta: 0 };
      if (!kpLoginOk()) { kpTicketLoginPrompt(); return { ok: false, before: total(), after: total(), delta: 0, reason: 'login_required' }; }  /* WAVE14-LOGIN-GATE */
      var before = total(), pb = readPb(), tk = readTk(), b0 = baseOf(pb, tk), wl = welcomeLeft(), mf = (opts.allowMember === false) ? 0 : memberFree();
      if (b0 + wl + mf < n) return { ok: false, before: before, after: before, delta: 0, reason: 'insufficient' };
      var left = n;
      var dBase = Math.min(left, b0); left -= dBase;
      var dW = Math.min(left, wl); left -= dW;
      var dM = Math.min(left, mf); left -= dM;
      if (left > 0) return { ok: false, before: before, after: before, delta: 0, reason: 'insufficient' };
      if (dBase > 0 || b0 > 0) syncTo(b0 - dBase, pb, tk);
      if (dW > 0) {
        var w = jg(K_W_) || {}; w.n = Math.max(0, safeN(w.n) - dW);
        if (w.n <= 0) { w.n = 0; w.used = 1; }
        w.spent_at = Date.now(); if (opts.slug) w.slug = opts.slug;
        try { localStorage.setItem(K_W_, JSON.stringify(w)); } catch (e) {}
      }
      if (dM > 0) {
        var m = jg(K_M_);
        if (m && typeof m === 'object') { m.free_credits = Math.max(0, safeN(m.free_credits) - dM); try { localStorage.setItem(K_M_, JSON.stringify(m)); } catch (e2) {} }
      }
      var after = total();
      emit({ delta: -n, before: before, after: after, D: n, kind: opts.kind || 'spend', source: opts.source || '', slug: opts.slug || '', silent: !!opts.silent, fromWelcome: dW, fromMember: dM });
      try { if (dM > 0) document.dispatchEvent(new CustomEvent('km:member', { detail: {} })); } catch (e3) {}
      return { ok: true, before: before, after: after, delta: -n, base: b0 - dBase, fromWelcome: dW, fromMember: dM };
    }
    function raiseTo(n, opts) {
      opts = opts || {};
      n = Math.round(num_(n)); if (n <= 0) return total();
      if (!kpLoginOk()) { kpTicketLoginPrompt(); return total(); }  /* WAVE14-LOGIN-GATE */
      var before = total(), pb = readPb(), tk = readTk(), b0 = baseOf(pb, tk);
      if (b0 >= n) return before;
      syncTo(n, pb, tk);
      var after = total();
      emit({ delta: after - before, before: before, after: after, D: after - before, kind: opts.kind || 'gain', source: opts.source || '', silent: !!opts.silent });
      return after;
    }
    function repair() {
      var pb = readPb(), tk = readTk(), b = baseOf(pb, tk);
      var need = false;
      if (!tk.exists && (pb.exists || b > 0)) need = true;
      else if (tk.exists && tk.count !== b) need = true;
      else if (pb.exists && (!pb.valid || pb.remaining !== b)) need = true;
      else if (!pb.exists && b > 0) need = true;
      if (!need) return false;
      syncTo(b, pb, tk);
      emit({ delta: 0, before: b, after: total(), D: 0, kind: 'repair', silent: true });
      return true;
    }
    return { KEYS: { tk: K_TK_, pb: K_PB_, welcome: K_W_, member: K_M_ }, base: base, localTotal: localTotal, total: total,
      add: add, spend: spend, raiseTo: raiseTo, repair: repair, readPb: readPb, readTk: readTk, welcomeLeft: welcomeLeft, memberFree: memberFree };
  })();
  try {
    document.addEventListener('kp:tickets-changed', function (ev) {
      var d = (ev && ev.detail) || {};
      if (d.silent) return;
      var kind = d.kind || (d.delta >= 0 ? 'gain' : 'spend');
      window.KPReact.show(kind, d);
    });
    document.addEventListener('kp:nyang-changed', function (ev) {
      var d = (ev && ev.detail) || {};
      if (d.silent || !d.delta) return;
      window.KPReact.show(d.delta >= 0 ? 'nyangPlus' : 'nyangMinus', {
        delta: d.delta, D: Math.abs(d.delta),
        B: kpNyangText(d.before), A: kpNyangText(d.after), N: kpNyangText(Math.abs(d.delta))
      });
    });
  } catch (eRx) {}
  function kpFlushPendingReaction() {
    try {
      var raw = null; try { raw = sessionStorage.getItem('kp_reaction_pending_v1'); } catch (e0) {}
      if (!raw) return;
      try { sessionStorage.removeItem('kp_reaction_pending_v1'); } catch (e1) {}
      var d = JSON.parse(raw); if (!d || !d.kind) return;
      setTimeout(function () { try { window.KPReact.show(d.kind, d); } catch (e2) {} }, 350);
    } catch (e) {}
  }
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

  function loadTk() {
    var o = jget(K_TK);
    if (!o || typeof o !== 'object') o = { count: 0, granted: {}, cleared: {} };
    if (!o.granted) o.granted = {};
    if (!o.cleared) o.cleared = {};
    if (!o.count) o.count = 0;
    return o;
  }
  function saveTk(o) { jset(K_TK, o); }
  function sharedRemaining() {
    try {
      var o = jget(K_SHARED);
      if (o == null) return 0;
      if (typeof o === 'number') return o;
      var cur = Number(o.remaining) || 0;
      if (o.at && (Date.now() - Number(o.at)) > 30 * 24 * 60 * 60 * 1000) cur = 0;
      return Math.max(0, cur);
    } catch (e) { return 0; }
  }
  function setShared(v) { jset(K_SHARED, { remaining: Math.max(0, v), at: Date.now() }); }
  function member() { var m = jget(K_MEMBER); return (m && typeof m === 'object') ? m : null; }
  function welcomeLeft() {
    try {
      var wc = jget(K_WELCOME);
      if (wc && !wc.used && !(wc.at && (Date.now() - num(wc.at)) > 90 * 24 * 3600 * 1000)) return Math.max(0, num(wc.n));
    } catch (e) {}
    return 0;
  }
  /* 상단 헤더·master-frame 과 같은 계산식 — 단일 원장(KPTicketLedger)이 유일한 값 */
  function total() {
    try { if (window.KPTicketLedger && typeof KPTicketLedger.total === 'function') return Math.max(0, Math.round(num(KPTicketLedger.total()))); } catch (eL) {}
    var tk = loadTk();
    var m = member();
    var credits = m ? Math.max(0, num(m.free_credits)) : 0;
    credits += sharedRemaining() + welcomeLeft();
    credits = Math.max(credits, num(tk.count), sharedRemaining());
    try { if (window.KP && window.KP.tickets && typeof window.KP.tickets.total === 'function') credits = Math.max(credits, num(window.KP.tickets.total())); } catch (e) {}
    return Math.max(0, Math.round(credits));
  }
  function isLoggedIn() {
    if (ls('korenart_member_token_v1') || ls('knplay_member_email_v1') || ls('knplay_token_v1')) return true;
    var m = member(); if (m && (m.email || m.member_id || m.id)) return true;
    try { if (window.KorenartMember && KorenartMember.getState && KorenartMember.getState().loggedIn) return true; } catch (e) {}
    try { if (window.KP && KP.gate && KP.gate.isRegistered && KP.gate.isRegistered()) return true; } catch (e1) {}
    return false;
  }
  function isVip() {
    try {
      if (window.KP && KP.ads && typeof KP.ads.isAdFree === 'function' && KP.ads.isAdFree()) return true;
    } catch (e0) {}
    try {
      if (ls('korenart_adfree_v1') === '1' || ls('knplay_adfree_v1') === '1') return true;
      if (window.KP_AD_FREE === true) return true;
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
  function missionDone() {
    try {
      if (ls('knplay_ai_done_v1') === '1' || ls('knplay_ai_unlocked_v1') === '1') return true;
      if (ls('korenart_pickle_bonus_v1')) return true;
      var m = member();
      if (m && (m.play_all === true || m.play_all === 1 || m.play_all === '1' || m.ai_done === true || m.ai_done === 1)) return true;
      if (window.KP && KP.gate && (KP.gate.aiDone && KP.gate.aiDone())) return true;
    } catch (e) {}
    return false;
  }
  function shareDay() {
    var o = jget(K_SHARE_DAY);
    if (!o || typeof o !== 'object') o = { d: today(), n: 0 };
    if (o.d !== today()) o = { d: today(), n: 0 };
    return o;
  }
  function shareUsedToday() { return Math.max(0, num(shareDay().n)); }
  function shareLeftToday() { return Math.max(0, DAILY_SHARE_CAP - shareUsedToday()); }
  function markShareUsed() { var o = shareDay(); o.n = Math.min(DAILY_SHARE_CAP, num(o.n) + 1); jset(K_SHARE_DAY, o); }

  /* 자기 추천(셀프 초대) 방지 — 같은 기기에서 내 초대 코드로 들어온 경우 무시 */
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
  function badgeText(n) {
    n = (n == null) ? total() : n;
    var s = isVip() ? t('vip') : t('badge', { N: n });
    /* 2026-12-23 — 열람권 배지 앞 이모지(🎫/👑) 제거: 오렌지 알약에 흰 굵은 글씨만 */
    return String(s == null ? '' : s).replace(/^[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]+\s*/u, '');
  }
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
    /* master-frame 이 늦게 #mpf 인라인 배지를 심는 경우를 잡는 감시(8초 후 해제 — 이후엔 2.5초 refreshBadges 가 동기화) */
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

  /* 2026-12-24 #67442 — 비로그인 상태에서 열람권이 1장 이상이면 「로그인해 두세요 — 영구 보관」 1줄 안내 + [로그인] */
  var GUEST_NOTE = {
    ko: ['🔒 모은 열람권을 안전하게 지키려면 로그인해 두세요 — 영구 보관됩니다.', '로그인'],
    en: ['🔒 Log in to keep your passes safe — they are stored permanently.', 'Log in'],
    ja: ['🔒 集めた閲覧券を安全に守るにはログインしてください — 永久に保存されます。', 'ログイン'],
    zh: ['🔒 想安全保存已累積的閱覽券，請先登入 — 永久保存。', '登入'],
    de: ['🔒 Melden Sie sich an, um Ihre Lesepässe sicher zu behalten — sie bleiben dauerhaft gespeichert.', 'Anmelden'],
    fr: ['🔒 Connectez-vous pour garder vos passes en sécurité — ils sont conservés définitivement.', 'Se connecter'],
    es: ['🔒 Inicie sesión para guardar sus pases con seguridad: se conservan de forma permanente.', 'Iniciar sesión']
  };
  var guestNoteEl = null;
  function ensureGuestNote() {
    try {
      if (guestNoteEl && guestNoteEl.parentNode) return guestNoteEl;
      var mpf = document.getElementById('mpf');
      var hdr = document.querySelector('header');
      if (!mpf && !hdr && !document.body) return null;
      var el = document.createElement('div');
      el.className = 'ktl-guest-note'; el.id = 'ktl-guest-note'; el.setAttribute('data-ktl-guest-note', '1'); el.hidden = true;
      el.innerHTML = '<span class="ktl-guest-note__t" data-ktl-guest-note-t="1"></span><button type="button" class="ktl-guest-note__btn" data-ktl-guest-login="1"></button>';
      el.querySelector('[data-ktl-guest-login]').addEventListener('click', function () {
        try { if (window.KORENART_MASTER_FRAME && typeof window.KORENART_MASTER_FRAME.openAuth === 'function') { window.KORENART_MASTER_FRAME.openAuth('login'); return; } } catch (e0) {}
        try { if (window.KP && KP.gate && KP.gate.openEmailKeep) { KP.gate.openEmailKeep(); return; } } catch (e1) {}
        try { location.href = 'https://korenart.kr/store/member/' + (LANG === 'ko' ? '' : LANG + '/') + '?open=login'; } catch (e2) {}
      });
      /* 2026-12-24 #71381/#71394 — <header> 안(가로 flex)에 절대 넣지 않는다. 헤더 '밖' 정상 블록 흐름(바로 아래)에 가로 바 */
      if (mpf && mpf.parentNode) mpf.parentNode.insertBefore(el, mpf.nextSibling);
      else if (hdr && hdr.parentNode) {
        hdr.parentNode.insertBefore(el, hdr.nextSibling);
        /* 리더 상단바처럼 position:fixed 헤더는 흐름에서 빠져 있어 안내 바가 그 밑에 가린다 → 헤더 높이만큼 띄운다 */
        try {
          var hp = (window.getComputedStyle ? getComputedStyle(hdr).position : 'static');
          if (hp === 'fixed' || hp === 'absolute') {
            var hh = Math.round(hdr.getBoundingClientRect().height || 0);
            if (hh > 0) el.style.marginTop = hh + 'px';
          }
        } catch (eHP) {}
      }
      else document.body.insertBefore(el, document.body.firstChild);
      guestNoteEl = el;
      return el;
    } catch (e) { return null; }
  }
  function updateGuestNote() {
    try {
      var el = guestNoteEl || ensureGuestNote();
      if (!el) return;
      var show = !isLoggedIn() && total() >= 1;
      el.hidden = !show;
      if (!show) return;
      var lg = String((window.KP && KP.lang) || LANG || 'ko');
      var row = GUEST_NOTE[lg] || GUEST_NOTE.en;
      var te = el.querySelector('[data-ktl-guest-note-t]'), be = el.querySelector('[data-ktl-guest-login]');
      if (te && te.textContent !== row[0]) te.textContent = row[0];
      if (be && be.textContent !== row[1]) be.textContent = row[1];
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
        el.classList.toggle('has-tickets', !vip && n >= 1);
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
      '@media (prefers-reduced-motion: reduce){.kp-react-toast.kp-rx-pop{animation:none}.ktl-badge.has-tickets::after,.ktl-bump,.ktl-pcard,.ktl-pc,.ktl-pcard__ico{animation:none!important}.ktl-pc{display:none}}' +
      /* 2026-12-24 #71381/#71394 — 비로그인 열람권 1장+ 1줄 안내: 헤더 밖 가로 바(세로 기둥 0 · 우측 노란 배지 화면 안) */
      '.ktl-guest-note{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:nowrap;width:100%;max-width:1120px;margin:0 auto;box-sizing:border-box;padding:8px 12px;background:#EEF3FB;border:1.5px solid #B7C8EE;border-radius:12px;text-align:left}' +
      '.ktl-guest-note[hidden]{display:none!important}' +
      '.ktl-guest-note__t{min-width:0;font-size:13.5px;font-weight:800;color:#10368B;line-height:1.4;word-break:keep-all;overflow-wrap:anywhere}' +
      '.ktl-guest-note__btn{flex:0 0 auto;flex-shrink:0;white-space:nowrap;min-height:36px;padding:6px 14px;border:0;border-radius:999px;background:#10368B;color:#fff;font-size:13.5px;font-weight:900;cursor:pointer;font-family:inherit}' +
      '@media (max-width:600px){.ktl-guest-note{margin:0 auto;padding:7px 10px}.ktl-guest-note__t{font-size:12.5px}}';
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

  /* ---------- 게임머니 교환 (nyang.js 와 같은 저장소) ---------- */
  function nyangAdd(units) {
    try {
      if (window.KP && KP.nyang && KP.nyang.add && KP.nyang.ensure) { KP.nyang.ensure(); KP.nyang.add(units); try { KP.nyang.refresh(); } catch (e) {} return true; }
    } catch (e0) {}
    try {
      var o = jget(K_NAV);
      if (!o || typeof o !== 'object') o = { bal: 0, init: false, v: 2 };
      var beforeN = (o.init === true) ? Math.max(0, Math.round(num(o.bal))) : 1000;
      if (o.init !== true) o.bal = 1000;   /* 첫 방문 스타터 1,000만 냥 — KP.nyang.ensure 와 같은 규칙 */
      o.init = true; o.v = 2; o.at = Date.now();
      o.bal = Math.max(0, Math.round(num(o.bal) + units));
      jset(K_NAV, o);
      try { document.dispatchEvent(new CustomEvent('kp:nyang-changed', { detail: { before: beforeN, after: o.bal, delta: o.bal - beforeN } })); } catch (eN) {}
      return true;
    } catch (e1) { return false; }
  }
  function spend(n, opts) {
    n = Math.round(num(n) || 0); if (n <= 0) return true;
    if (!kpLoginOk()) { kpTicketLoginPrompt(); return false; }  /* WAVE14-LOGIN-GATE */
    if (isVip()) return true;
    if (window.KPTicketLedger && KPTicketLedger.spend) {
      var res = null;
      try { res = KPTicketLedger.spend(n, opts || {}); } catch (eL) {}
      if (res && res.ok) { try { refreshBadges(true); } catch (e1) {} return true; }
      return false;
    }
    var tk = loadTk(), sh = sharedRemaining();
    var cur = Math.max(num(tk.count), sh);
    if (cur < n) return false;
    tk.count = Math.max(0, num(tk.count) - n); saveTk(tk);
    setShared(Math.max(0, sh - n));
    refreshBadges(true);
    try { document.dispatchEvent(new CustomEvent('ktl:tickets', { detail: { total: total(), delta: -n } })); } catch (e2) {}
    return true;
  }
  function deviceReward(source,n) {
    return ((source==='game_stage'||source==='share')&&n===1)||
      (source==='install'&&n===3);
  }
  function add(n, source) {
    n = Math.round(num(n) || 0); if (n <= 0) return total();
    if (!kpLoginOk() && !deviceReward(source,n)) { kpTicketLoginPrompt(); return total(); }
    /* 2026-12-24 #71118 — 구독자(VIP)도 획득 경로는 유지: 조용히 적립(연출·유도 0건) */
    var okLedger = false;
    try { if (window.KPTicketLedger && KPTicketLedger.add) { var rA = KPTicketLedger.add(n, { source: source || 'ktl', kind: 'gain', silent: isVip() }); okLedger = !!(rA && rA.ok); } } catch (eL) {}
    if (!okLedger) {
      var tk = loadTk();
      tk.count = num(tk.count) + n; saveTk(tk);
      setShared(sharedRemaining() + n);
      try { document.dispatchEvent(new CustomEvent('ktl:tickets', { detail: { total: total(), delta: n, source: source || '' } })); } catch (e) {}
    }
    refreshBadges(true);
    parade(n, source);
    try { if (window.KP && KP.track) KP.track('ticket_grant', { source: source || 'ktl', reward: n, total: total() }); } catch (e2) {}
    return total();
  }
  var ktlExchangeLock = 0, exchangeProblem = '';
  var exchangeWords = {
    ko:['이 열람권은 로그인한 뒤 사용할 수 있어요.','저장하지 못했어요. 잔고와 열람권을 확인하고 다시 시도해 주세요.','열람권 1장으로 1,000만 냥 충전','열람권 1장을 사용했어요.'],
    en:['Sign in to use this account pass.','Unable to save. Check your balance and passes, then try again.','Use 1 pass for 10M Coins','You used 1 pass.'],
    ja:['この閲覧券はログイン後に使えます。','保存できませんでした。残高と閲覧券を確認してから再度お試しください。','閲覧券1枚で1,000万両をチャージ','閲覧券を1枚使いました。'],
    zh:['請登入後再使用帳戶中的閱讀券。','無法儲存。請確認餘額與閱讀券後再試。','用 1 張閱讀券兌換 1,000 萬金幣','已使用 1 張閱讀券。'],
    de:['Melde dich an, um diesen Lesepass zu nutzen.','Speichern fehlgeschlagen. Prüfe dein Guthaben und deine Lesepässe.','1 Lesepass für 10 Mio. Münzen','Du hast 1 Lesepass verwendet.'],
    fr:['Connectez-vous pour utiliser ce pass.','Échec de l’enregistrement. Vérifiez votre solde et vos pass.','1 pass contre 10 M de pièces','Vous avez utilisé 1 pass.'],
    es:['Inicia sesión para usar este pase.','No se pudo guardar. Revisa tu saldo y tus pases.','Cambia 1 pase por 10 millones de monedas','Has usado 1 pase.']
  }[LANG] || [];
  function exchangeError(){
    return exchangeProblem||t('exchangeNone');
  }
  function feedbackFailure(){
    var button=document.activeElement;
    var root=button&&button.closest('.roommodal,.allinbox,.ktl-box');
    if(!root)root=document.querySelector('.roommodal--allin,.allinbox,.ktl-box,.roommodal');
    if(!root)return;
    var n=root.querySelector('[data-ktl-exnote],[data-kp-ex-error],[data-nyang-exchange-msg]');
    if(!n){
      n=document.createElement('p');n.setAttribute('data-kp-ex-error','');
      n.style.cssText='color:#9a3412;background:#fff7ed;padding:10px;margin:8px 0;border-radius:10px;line-height:1.55;font-size:15px';
      if(button&&root.contains(button))button.after(n);else root.appendChild(n);
    }
    n.hidden=false;n.setAttribute('role','alert');n.textContent=exchangeError();
  }
  function exchangeTicket() {
    if (Date.now()-ktlExchangeLock<900) return false;
    exchangeProblem='';
    var ledger=window.KPTicketLedger, before=total(), local=ledger&&ledger.localTotal();
    if(!ledger||before<1){feedbackFailure();return false;}
    if(!local&&!ls('korenart_member_token_v1')&&!ls('knplay_token_v1')){
      exchangeProblem=exchangeWords[0];feedbackFailure();return false;
    }
    ktlExchangeLock=Date.now();
    var wallet=window.KP&&window.KP.nyang;
    if(wallet&&wallet.ensure)wallet.ensure();
    var account=!!ls('korenart_member_token_v1'), replaced=[],after,oldBalance,newBalance;
    function write(key,obj){
      var raw=JSON.stringify(obj),prior=localStorage.getItem(key);
      localStorage.setItem(key,raw);
      replaced.push([key,prior,raw]);
      if(localStorage.getItem(key)!==raw)throw Error('write');
    }
    try{
      var now=Date.now(),keys=ledger.KEYS;
      var money=jget(K_NAV);
      if(!money||typeof money!=='object'){
        var legacy=jget('knplay_nyang_v1');
        var initial=legacy&&legacy.init&&num(legacy.bal)!==500?Math.max(0,num(legacy.bal)):1000;
        money={init:true,v:2,mig:2,bal:initial,starterDay:today()};
      }
      oldBalance=Math.max(0,Math.round(num(money.bal)));
      newBalance=oldBalance+EXCHANGE_UNITS;
      if(ledger.base()>0){
        var tk=ledger.readTk().obj||{},pb=ledger.readPb().obj||{},remaining=ledger.base()-1;
        tk.count=remaining;tk.at=now;
        if(!tk.granted)tk.granted={};if(!tk.cleared)tk.cleared={};
        if(!tk.daily)tk.daily={d:today(),n:0};
        pb.remaining=remaining;pb.at=now;pb.total=Math.max(remaining+1,num(pb.total));pb.granted=true;
        write(keys.tk,tk);write(keys.pb,pb);
      }else if(ledger.welcomeLeft()>0){
        var gift=jget(keys.welcome);
        gift.n=ledger.welcomeLeft()-1;gift.used=gift.n===0?1:0;gift.spent_at=now;
        write(keys.welcome,gift);
      }else{
        if(!account||!kpLoginOk())throw Error('session');
        var member=jget(keys.member);
        if(!member||ledger.memberFree()<1)throw Error('balance');
        member.free_credits=ledger.memberFree()-1;
        write(keys.member,member);
      }
      money.bal=newBalance;money.at=now;money.init=true;money.v=2;money.mig=2;
      if(!account)money.deviceExchange=true;
      write(K_NAV,money);
      after=total();
      if(after!==before-1||kpNyangUnitsNow()!==newBalance)throw Error('mismatch');
    }catch(e){
      replaced.reverse().forEach(function(x){
        try{if(localStorage.getItem(x[0])===x[2]){
          if(x[1]===null)localStorage.removeItem(x[0]);else localStorage.setItem(x[0],x[1]);
        }}catch(ignore){}
      });
      exchangeProblem=exchangeWords[1];feedbackFailure();return false;
    }
    document.querySelectorAll('[data-kp-ex-error]').forEach(function(el){el.remove();});
    if(modalEl)modalEl.setAttribute('data-kp-used','1');
    var detail={delta:-1,before:before,after:after,total:after,D:1,kind:'exchange',silent:true};
    function emit(name,data){document.dispatchEvent(new CustomEvent(name,{detail:data}));}
    emit('kp:tickets-changed',detail);emit('ktl:tickets',detail);
    if(wallet&&wallet.afterExchange)wallet.afterExchange(oldBalance,newBalance,account);
    else emit('kp:nyang-changed',{before:oldBalance,after:newBalance,delta:EXCHANGE_UNITS,silent:true});
    emit('ktl:exchange',{units:EXCHANGE_UNITS,before:before,after:after,nyangBefore:oldBalance,nyangAfter:newBalance});
    try{refreshBadges(true);refreshModal();if(window.KP&&KP.tickets)KP.tickets.refreshHeader(true);}catch(e){}
    try{window.KPTicketPet({before:before,after:after,credit:kpNyangText(EXCHANGE_UNITS),balance:kpNyangText(newBalance)});}catch(e){kpRxToast(exchangeWords[3]);}
    if (window.kpPetVoice) window.kpPetVoice('ticket_spend');
    else kpRxSound('gain');
    kpRxVibrate();
    return true;
  }
  window.KPGameExchange={run:exchangeTicket,error:exchangeError};

  function inviteLink() {
    try {
      var m = member();
      if (m && m.referral_link) return m.referral_link;
      var r = ls('knplay_myref_v1') || ls(K_SELF_REF);
      if (r) return location.origin + location.pathname.replace(/index\.html$/, '') + '?ref=' + encodeURIComponent(r);
      if (window.KP && KP.duel && KP.duel.myRef) return location.origin + location.pathname.replace(/index\.html$/, '') + '?ref=' + encodeURIComponent(KP.duel.myRef());
    } catch (e) {}
    return location.origin + '/?ref=friend';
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
  /* 2026-12-24 #67267 — 버튼 탭만으로 +1장이 찍히던 익스플로잇 수정:
     · navigator.share: 공유가 '성공(resolve)' 했을 때만 지급 (취소 AbortError → 지급 없음)
     · 공유 시트가 없는 브라우저: 링크 복사 후 최소 5초 기다렸다가, 가능하면 클립보드에 링크가 그대로 있는지 확인 후 지급 */
  var sharePending = false;
  function shareAwardNow() {
    sharePending = false;
    if (shareLeftToday() <= 0) { if (modalEl) refreshModal(); return false; }
    markShareUsed();
    add(SHARE_REWARD, 'share');
    try { if (window.KP && KP.toast) KP.toast(t('shareCopied')); } catch (e) {}
    if (modalEl) refreshModal();
    return true;
  }
  function shareAction() {
    if (isVip()) { copyText(inviteLink()); return false; }
    if (shareLeftToday() <= 0) { if (modalEl) refreshModal(); return false; }
    if (sharePending) return false;
    var url = inviteLink();
    if (navigator.share) {
      sharePending = true;
      try {
        navigator.share({ title: 'KORENART · GAMEOK', text: 'KORENART · GAMEOK — 무료 전자책·게임', url: url }).then(function () {
          shareAwardNow();           /* 실제 공유 성공 후에만 +1장 */
        }).catch(function () {
          sharePending = false;      /* 취소·실패: 지급하지 않는다 */
        });
        return true;
      } catch (eS) { sharePending = false; }
    }
    /* 폴백: 복사 + 최소 5초 대기 + (가능하면) 클립보드 확인 후 지급 */
    copyText(url);
    try { if (window.KP && KP.toast) KP.toast(t('shareCopied')); } catch (e0) {}
    sharePending = true;
    setTimeout(function () {
      try {
        if (navigator.clipboard && navigator.clipboard.readText) {
          navigator.clipboard.readText().then(function (txt) {
            if (String(txt || '').trim() === url) shareAwardNow(); else sharePending = false;
          }).catch(function () { shareAwardNow(); });   /* 권한 없음 → 5초 경과로 간주 */
        } else shareAwardNow();
      } catch (eC) { shareAwardNow(); }
    }, 5000);
    return true;
  }
  function doShare(btn) { return shareAction(); }

  /* ---------- 열람권 모달 (현황 · 무료 받기 순차 펀널 · 게임머니 교환) ---------- */
  var modalEl = null;
  function closeModal() { if (modalEl && modalEl.parentNode) modalEl.parentNode.removeChild(modalEl); modalEl = null; }
  function row(iconTitle, sub, btnLabel, onClick, btnAttrs, btnHref) {
    var r = document.createElement('div'); r.className = 'ktl-row';
    var b = document.createElement('b'); b.textContent = iconTitle; r.appendChild(b);
    var s = document.createElement('small'); s.textContent = sub; r.appendChild(s);
    var btn;
    if (btnHref) { btn = document.createElement('a'); btn.href = btnHref; /* 2026-12-23 #5 — 내부 링크(회원·구독)는 같은 창에서 이동해 앱 창 중첩 방지 */ }
    else { btn = document.createElement('button'); btn.type = 'button'; }
    btn.className = 'ktl-btn ktl-btn--gold' + (btnHref ? '' : '');
    btn.textContent = btnLabel;
    if (onClick) btn.addEventListener('click', onClick);
    if (btnAttrs) for (var k in btnAttrs) btn.setAttribute(k, btnAttrs[k]);
    r.appendChild(btn);
    return r;
  }
  function missionHref() {
    var a = document.querySelector('[data-km-ai-mission] a[href]');
    if (a && a.href) return a.href;
    var prop = document.querySelector('#km-ai-mission a[href], .km-aimis a[href]');
    if (prop && prop.href) return prop.href;
    return 'https://korenart.kr/store/member/' + (LANG === 'ko' ? '' : LANG + '/');
  }
  function refreshModal() {
    if (!modalEl) return;
    var n = total(), vip = isVip();
    var c = modalEl.querySelector('[data-ktl-count]'); if (c) c.textContent = t('modalCount', { N: n });
    var ex = modalEl.querySelector('[data-ktl-ex]');
    if (ex) {
      ex.hidden = (n < 1 && vip);   /* #71118 구독자도 열람권이 있으면 조용히 교환 가능 */
      ex.disabled = (n < 1);
      ex.setAttribute('data-has-ticket', n >= 1 ? '1' : '0');
    }
    var exn = modalEl.querySelector('[data-ktl-exnote]'); if (exn) exn.textContent = exchangeProblem || (n < 1 && !vip ? (modalEl.hasAttribute('data-kp-used') ? exchangeWords[3] : t('exchangeNone')) : exchangeWords[2]);
    var sh = modalEl.querySelector('[data-ktl-share]');
    if (sh) {
      var left = shareLeftToday();
      sh.disabled = left <= 0;
      sh.textContent = left <= 0 ? t('shareCap') : (vip ? t('quietShare') : t('shareB'));
      if (vip) { sh.className = 'ktl-btn ktl-btn--ghost'; sh.disabled = false; }
    }
    var cap = modalEl.querySelector('[data-ktl-sharecap]');
    if (cap) cap.textContent = shareLeftToday() <= 0 ? t('shareCap') : '';
    refreshBadges(false);
  }
  function openModal() {
    exchangeProblem='';
    ensureCss();
    closeModal();
    var vip = isVip(), logged = isLoggedIn(), mission = missionDone(), n = total();
    var back = document.createElement('div'); back.className = 'ktl-back'; back.id = 'ktl-modal';
    back.setAttribute('data-ktl-modal', '1');
    back.addEventListener('click', function (e) { if (e.target === back) closeModal(); });
    var box = document.createElement('div'); box.className = 'ktl-box'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    box.appendChild((function () { var x = document.createElement('button'); x.type = 'button'; x.className = 'ktl-x'; x.setAttribute('aria-label', t('close')); x.textContent = '✕'; x.addEventListener('click', closeModal); return x; })());
    var h = document.createElement('h2'); h.className = 'ktl-h'; h.textContent = t('modalTitle'); box.appendChild(h);
    var cnt = document.createElement('div'); cnt.className = 'ktl-count'; cnt.setAttribute('data-ktl-count', '1'); cnt.textContent = vip ? t('vip') : t('modalCount', { N: n }); box.appendChild(cnt);
    var def = document.createElement('p'); def.className = 'ktl-def'; def.textContent = t('def'); box.appendChild(def);

    if (vip) {
      var vn = document.createElement('div'); vn.className = 'ktl-vipnote'; vn.setAttribute('data-ktl-vipnote', '1'); vn.textContent = t('vipNote'); box.appendChild(vn);
      /* 2026-12-24 #71118 — 구독자도 모은 열람권을 조용히 게임머니로 바꿀 수 있다 */
      var exv = document.createElement('button'); exv.type = 'button'; exv.className = 'ktl-ex'; exv.setAttribute('data-ktl-ex', '1');
      exv.textContent = exchangeWords[2]||t('exchange'); exv.disabled = n < 1;
      exv.addEventListener('click', function () { kpGuardBtn(exv, function () { if (exchangeTicket()) { refreshModal(); } }, 800, function () { try { refreshModal(); } catch (e3) {} }); });
      box.appendChild(exv);
    } else {
      /* 🎫 1장 → 게임머니 교환 */
      var ex = document.createElement('button'); ex.type = 'button'; ex.className = 'ktl-ex'; ex.setAttribute('data-ktl-ex', '1');
      ex.textContent = exchangeWords[2]||t('exchange'); ex.disabled = n < 1;
      ex.addEventListener('click', function () {
        kpGuardBtn(ex, function () {
          if (exchangeTicket()) { refreshModal(); }
        }, 800, function () { try { refreshModal(); } catch (e3) {} });
      });
      box.appendChild(ex);
      var exn = document.createElement('p'); exn.className = 'ktl-exnote'; exn.setAttribute('data-ktl-exnote', '1'); exn.textContent = n < 1 ? t('exchangeNone') : exchangeWords[2]; box.appendChild(exn);
    }

    /* ::KP_INSTALL_REWARD_20261223:: 3단계 퍼널 고정 순서 (7개국)
       ① 미완료 1회성 미션만 (이메일 등록 · AI 미션 · 바탕화면 추가 3종 보상) — 완료 즉시 자동 숨김
       ② 친구 초대 (상시 · 전하기 +1장 · 하루 최대 2장 · 친구 이메일 인증 가입 +3장)
       ③ 광고 없음 구독 (어디서든 똑같은 통합 sub-modal 팝업) */
    if (!vip) {
      var step1 = document.createElement('div'); step1.className = 'ktl-step'; step1.setAttribute('data-kp-step', '1');
      var s1h = document.createElement('div'); s1h.className = 'ktl-sect'; s1h.setAttribute('data-kp-step1-head', '1'); s1h.textContent = t('step1'); step1.appendChild(s1h);
      if (!logged) {
        step1.appendChild(row(t('emailT'), t('emailS'), t('emailB'), function () {
          closeModal();
          try {
            if (window.KorenartMember && KorenartMember.openSignup) { KorenartMember.openSignup({ lang: LANG }); return; }
            if (window.KP && KP.gate && KP.gate.openEmailSignup) { KP.gate.openEmailSignup(); return; }
          } catch (e) {}
          location.href = 'https://korenart.kr/store/member/' + (LANG === 'ko' ? '' : LANG + '/');
        }, { 'data-ktl-email': '1', 'data-kp-m': 'email' }));
      }
      if (!mission) {
        step1.appendChild(row(t('missionT'), t('missionS'), t('missionB'), null, { 'data-ktl-mission': '1', 'data-kp-m': 'ai' }, missionHref()));
      }
      try {
        if (window.KPInstallReward && window.KPInstallReward.eligible && window.KPInstallReward.eligible()) {
          var ircSt = window.KPInstallReward.cta('book');
          if (ircSt) { ircSt.setAttribute('data-kp-m', 'install'); step1.appendChild(ircSt); }
        }
      } catch (eIr1) {}
      box.appendChild(step1);

      var shRow = document.createElement('div'); shRow.className = 'ktl-row ktl-step'; shRow.setAttribute('data-kp-step', '2');
      var s2h = document.createElement('div'); s2h.className = 'ktl-sect'; s2h.textContent = t('step2'); shRow.appendChild(s2h);
      var sb = document.createElement('b'); sb.textContent = t('shareT'); shRow.appendChild(sb);
      var ss = document.createElement('small'); ss.textContent = t('shareS'); shRow.appendChild(ss);
      var shBtn = document.createElement('button'); shBtn.type = 'button'; shBtn.className = 'ktl-btn ktl-btn--gold'; shBtn.setAttribute('data-ktl-share', '1');
      shBtn.textContent = shareLeftToday() <= 0 ? t('shareCap') : t('shareB');
      shBtn.disabled = shareLeftToday() <= 0;
      shBtn.addEventListener('click', function () {
        doShare(shBtn); try { if (window.KorenartMember && KorenartMember.fillReferralBlocks) KorenartMember.fillReferralBlocks(); } catch (e1) {}
      });
      shRow.appendChild(shBtn);
      var cap = document.createElement('div'); cap.className = 'ktl-cap'; cap.setAttribute('data-ktl-sharecap', '1'); cap.textContent = shareLeftToday() <= 0 ? t('shareCap') : ''; shRow.appendChild(cap);
      box.appendChild(shRow);

      var s3h = document.createElement('div'); s3h.className = 'ktl-sect'; s3h.setAttribute('data-kp-step', '3'); s3h.textContent = t('step3'); box.appendChild(s3h);
      var subRow = row(t('subT'), t('subS'), t('subB'), function () {
        try { if (window.KP && KP.track) KP.track('sub_cta_click', { from: 'ticket_modal', lang: LANG }); } catch (e0) {}
        if (typeof kpSubModalOpen === 'function' && kpSubModalOpen()) return;
        location.href = kpSubUrl();
      }, { 'data-ktl-sub': '1' });
      subRow.setAttribute('data-kp-step', '3');
      box.appendChild(subRow);
      try { kpTicketFunnelSync(back); } catch (eSync) {}
    } else {
      /* VIP(무광고 구독자) — 조용한 초대 공유 버튼만 */
      var shRowV = document.createElement('div'); shRowV.className = 'ktl-row';
      var shBtnV = document.createElement('button'); shBtnV.type = 'button'; shBtnV.className = 'ktl-btn ktl-btn--ghost'; shBtnV.setAttribute('data-ktl-share', '1');
      shBtnV.textContent = t('quietShare');
      shBtnV.addEventListener('click', function () { copyText(inviteLink()); try { if (window.KP && KP.toast) KP.toast(t('shareCopied')); } catch (e) {} });
      shRowV.appendChild(shBtnV);
      box.appendChild(shRowV);
    }
    box.appendChild((function () { var cl = document.createElement('button'); cl.type = 'button'; cl.className = 'ktl-btn ktl-btn--ghost'; cl.style.cssText = 'width:100%;margin-top:6px'; cl.textContent = t('close'); cl.addEventListener('click', closeModal); return cl; })());
    back.appendChild(box);
    document.body.appendChild(back);
    modalEl = back;
    try { if (window.KP && KP.track) KP.track('ticket_modal_open', { lang: LANG, vip: vip, total: n }); } catch (e) {}
    return back;
  }

  /* ---------- 이벤트 / 동기화 ---------- */
  try {
    window.addEventListener('storage', function (ev) {
      if (!ev || !ev.key) return;
      if (ev.key === K_TK || ev.key === K_SHARED || ev.key === K_MEMBER || ev.key === K_NAV || ev.key === K_WELCOME) { refreshBadges(false); refreshModal(); }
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
      try { kpFlushPendingReaction(); } catch (ePR) {}
      ensureCss();
      injectReadBadge();
      refreshBadges(false);
      setInterval(function () { refreshBadges(false); }, 2500);
      /* 2026-12-24 #67442 — 비로그인 + 열람권 ≥ 1 이면 로그인 보관 안내 (로그인하면 자동 숨김) */
      try { updateGuestNote(); setInterval(updateGuestNote, 2500); } catch (eGN) {}
    } catch (e) {}
  }
  /* 2026-12-23 #10 — defer 스크립트 실행 시점(readyState=interactive)에는 아직 master-frame 이 mount 되기 전이라
     플로팅 배지가 먼저 생기고 인라인 배지가 중복됐다. DOMContentLoaded(모든 defer 실행·mount 직후) 뒤로 미룬다. */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); });
  else if (document.readyState === 'interactive') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); });
  else setTimeout(boot, 0);

  window.KTlLoop = {
    lang: LANG, t: t, TX: TX,
    total: total, badgeText: badgeText, refreshBadges: refreshBadges, bumpBadges: bumpBadges,
    add: add, spend: spend, exchangeTicket: exchangeTicket,
    isVip: isVip, isLoggedIn: isLoggedIn, missionDone: missionDone,
    shareUsedToday: shareUsedToday, shareLeftToday: shareLeftToday, DAILY_SHARE_CAP: DAILY_SHARE_CAP,
    SHARE_REWARD: SHARE_REWARD, INVITE_REWARD: INVITE_REWARD, DAILY_GAME_CAP: DAILY_GAME_CAP, EXCHANGE_UNITS: EXCHANGE_UNITS,
    isSelfRef: isSelfRef, rememberMyRef: rememberMyRef, myRefCodes: myRefCodes,
    parade: parade, openModal: openModal, closeModal: closeModal, refreshModal: refreshModal,
    inviteLink: inviteLink, share: shareAction
  };
})();
