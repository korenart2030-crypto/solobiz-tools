/* GAMEOK — 🔊 찰진 리액션 음성 + 피아(나/상대) 위치 배지 2026-12-22
   ------------------------------------------------------------------
   · shared/voice/ko/*.mp3 — 짧고 약 올리는 실제 목소리 클립 (speech CLI 생성 · 정규화)
   · KP.voice.say(name, opts)          : 클립만 재생 (음소거 토글 knplay_sfx 준수 · 실패 시 조용히 무시)
   · KP.voice.callout(name, who, opts) : 위치 배지 + 음성
        who = 'me'  → 화면 아래(플레이어 쪽) · 에메랄드/골드 테두리 · "나" 배지
        who = 'opp' → 화면 위(상대/AI 쪽)   · 코랄/레드 테두리   · "상대" 배지
        opts = { text, sub, ms, ko }
   · 음성 클립은 한국어(ko)만 — 다른 언어 페이지에서는 배지 글자만 현지어로 표시.
     (게임 용어 콜아웃은 opts.ko = true 로 한국어 페이지가 아니어도 클립 재생)
   · 서비스워커 CORE 에 mp3 는 넣지 않는다 — 첫 재생 때 브라우저가 받아 캐시. 파일 없음·차단·무음원이어도 오류 0. */
(function () {
  'use strict';
  var KP = window.KP = window.KP || {};

  var BASE = '';
  try { var cs = document.currentScript; if (cs && cs.src) BASE = cs.src.replace(/[^\/]*$/, ''); } catch (e) {}

  var CLIPS = {
    pibak: 1, gwangbak: 1, godori: 1, wongo: 1, tugo: 1, sseurigo: 1, stop: 1, jjok: 1, ppeok: 1, poktan: 1,
    cheongdan: 1, hongdan: 1, chodan: 1,
    janggun: 1, meonggun: 1, oetongsu: 1,
    do: 1, gae: 1, geol: 1, yut: 1, mo: 1, japatta: 1,
    win: 1, lose: 1, allin: 1
  };
  /* opts.text 가 없을 때 배지에 쓸 기본 문구 */
  var TEXT = {
    pibak: '피박!', gwangbak: '광박!', godori: '고도리!', wongo: '원고!', tugo: '투고!', sseurigo: '쓰리고!',
    stop: '스톱!', jjok: '쪽!', ppeok: '뻑!', poktan: '폭탄!', cheongdan: '청단!', hongdan: '홍단!', chodan: '초단!',
    janggun: '장군!', meonggun: '멍군!', oetongsu: '외통수!',
    do: '도!', gae: '개!', geol: '걸!', yut: '윷!', mo: '모!', japatta: '잡았다!',
    win: '승리!', lose: '패배', allin: '올인!'
  };
  var DOT = { ko: 'voice/ko/', en: 'voice/ko/', ja: 'voice/ko/', zh: 'voice/ko/', de: 'voice/ko/', fr: 'voice/ko/', es: 'voice/ko/' };

  var audioCache = {}, lastAudio = null, warmed = false;
  var badges = { me: null, opp: null }, badgeTimers = { me: 0, opp: 0 };

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function isEnabled() {
    try { if (KP.sfx && KP.sfx.isEnabled) return !!KP.sfx.isEnabled(); } catch (e) {}
    return lsGet('knplay_sfx') !== '0';
  }
  function clipUrl(name) {
    var d = DOT[(KP.lang || 'ko')] ? (KP.lang || 'ko') : 'ko';
    if (d !== 'ko') d = 'ko';   /* 1차: 한국어 클립만 제공 */
    if (BASE) return BASE + 'voice/' + d + '/' + name + '.mp3';
    return (window.KP_VOICE_BASE || '../shared/') + 'voice/' + d + '/' + name + '.mp3';
  }
  function audioFor(name) {
    if (!CLIPS[name]) return null;
    if (audioCache[name]) return audioCache[name];
    try {
      var a = new Audio();
      a.preload = 'auto';
      a.src = clipUrl(name);
      try { a.setAttribute('data-kp-voiceclip', name); } catch (e) {}
      audioCache[name] = a;
      return a;
    } catch (e) { return null; }
  }
  function warm() {
    if (warmed) return; warmed = true;
    try { for (var k in CLIPS) { if (CLIPS.hasOwnProperty(k)) audioFor(k); } } catch (e) {}
  }
  try {
    window.addEventListener('pointerdown', function () {
      warm();
      /* 첫 터치에서 짧게 '잠금 해제' — 이후 setTimeout 안에서도 클립이 재생되게 */
      try {
        var a = audioFor('do'); if (a) { var v = a.volume; a.volume = 0.01; var pr = a.play(); if (pr && pr.then) pr.then(function () { try { a.pause(); a.currentTime = 0; a.volume = 1; } catch (e) {} }).catch(function () { try { a.volume = 1; } catch (e2) {} }); else { a.volume = v; } }
      } catch (e) {}
    }, { passive: true, once: true });
  } catch (e) {}

  /* 음성 클립 재생 — 성공적으로 재생을 시도했으면 true. 음소거·미지원·실패 시 false (오류 없음) */
  function say(name, opts) {
    opts = opts || {};
    if (!CLIPS[name]) return false;
    if (!isEnabled()) return false;
    if ((KP.lang || 'ko') !== 'ko' && !opts.ko) return false;
    try {
      var a = audioFor(name); if (!a) return false;
      if (lastAudio && lastAudio !== a) { try { lastAudio.pause(); } catch (e0) {} }
      lastAudio = a;
      try { a.currentTime = 0; } catch (e1) {}
      a.volume = (opts.vol == null ? 0.96 : opts.vol);
      var p = a.play();
      if (p && p.catch) p.catch(function () { /* 자동재생 차단·파일 없음 → 조용히 무시 */ });
      return true;
    } catch (e) { return false; }
  }

  function whoLabel(who) {
    var key = (who === 'opp') ? 'calloutOpp' : 'calloutMe';
    try { var t = KP.t && KP.t(key); if (t && t !== key) return t; } catch (e) {}
    return (who === 'opp') ? '상대' : '나';
  }

  function clearBadge(side) {
    try { if (badgeTimers[side]) { clearTimeout(badgeTimers[side]); badgeTimers[side] = 0; } } catch (e) {}
    try { var el = badges[side]; if (el && el.parentNode) el.parentNode.removeChild(el); } catch (e2) {}
    badges[side] = null;
  }

  /* 위치 배지 — 나(me)는 아래쪽, 상대(opp)는 위쪽 고정. 같은 쪽의 새 배지는 이전 배지를 대체한다. */
  function showBadge(name, who, opts) {
    opts = opts || {};
    try {
      if (typeof document === 'undefined' || !document.body) return null;
      var side = (who === 'opp') ? 'opp' : 'me';
      clearBadge(side);
      var el = KP.h ? KP.h('div', {
        class: 'kp-callout kp-callout--' + side,
        'data-kp-callout': side,
        'data-kp-callout-key': name || '',
        role: 'status', 'aria-live': 'polite'
      }) : document.createElement('div');
      if (!KP.h) { el.className = 'kp-callout kp-callout--' + side; el.setAttribute('data-kp-callout', side); el.setAttribute('data-kp-callout-key', name || ''); }
      var whoEl = document.createElement('span');
      whoEl.className = 'kp-callout__who';
      whoEl.setAttribute('data-kp-callout-who', side);
      whoEl.textContent = whoLabel(side);
      var bodyEl = document.createElement('span');
      bodyEl.className = 'kp-callout__body';
      var txtEl = document.createElement('span');
      txtEl.className = 'kp-callout__txt';
      txtEl.setAttribute('data-kp-callout-txt', '1');
      txtEl.textContent = (opts.text != null ? opts.text : (TEXT[name] || name || ''));
      bodyEl.appendChild(txtEl);
      if (opts.sub) {
        var subEl = document.createElement('small');
        subEl.className = 'kp-callout__sub';
        subEl.textContent = opts.sub;
        bodyEl.appendChild(subEl);
      }
      el.appendChild(whoEl); el.appendChild(bodyEl);
      document.body.appendChild(el);
      badges[side] = el;
      var ms = Math.max(500, Math.min(4000, opts.ms == null ? 1400 : opts.ms));
      badgeTimers[side] = setTimeout(function () {
        try { el.classList.add('is-out'); } catch (e) {}
        badgeTimers[side] = setTimeout(function () { try { if (el.parentNode) el.parentNode.removeChild(el); } catch (e2) {} if (badges[side] === el) badges[side] = null; }, 220);
      }, Math.max(120, ms - 220));
      return el;
    } catch (e) { return null; }
  }

  /* 배지 + 음성. 반환값: 음성 클립을 실제로 재생 시도했으면 true */
  function callout(name, who, opts) {
    opts = opts || {};
    try { showBadge(name, who, opts); } catch (e) {}
    try { return say(name, opts); } catch (e2) { return false; }
  }

  function clearAll() { try { clearBadge('me'); clearBadge('opp'); } catch (e) {} }

  KP.voice = { CLIPS: CLIPS, say: say, callout: callout, showBadge: showBadge, clear: clearAll, isEnabled: isEnabled, whoLabel: whoLabel };
})();
