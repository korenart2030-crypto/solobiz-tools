/* pet-mini-widget.js — embeddable top-corner mini companion widget (staging prototype)
 * #69790 embed API / #69839 gauges / #69905 house-on-100% / #69918 toast+glow / #69965 mobile pop card.
 * Embed:
 *   <link rel="stylesheet" href="/play/pet/shared/pet-mini-widget.css">
 *   <script src="/play/pet/shared/pet-mini-widget.js" data-lang="ko" data-room="/play/pet/ko/"></script>
 * Strings come from the host page's single-language window.KP_I18N (or window.KORENPET_WIDGET_TEXT).
 * Public API: window.korenPet.react(event) | wake() | sleep() | refresh()
 */
(function (global) {
  'use strict';
  var core = global.korenPetCore;
  if (!core || global.__kpWidgetLoaded) return;
  global.__kpWidgetLoaded = true;

  var scriptEl = document.currentScript || (function () {
    var ss = document.getElementsByTagName('script');
    for (var i = ss.length - 1; i >= 0; i--) if (/pet-mini-widget\.js/.test(ss[i].src || '')) return ss[i];
    return null;
  })();

  function attr(name, def) { var v = scriptEl && scriptEl.getAttribute(name); return v || def; }
  var LANG = attr('data-lang', document.documentElement.getAttribute('data-lang') || 'ko');
  var ROOM = attr('data-room', '/play/pet/' + LANG + '/');
  var ASSETS = attr('data-assets', null);
  if (!ASSETS) { try { ASSETS = new URL('../assets/pet/', scriptEl.src).href; } catch (e) { ASSETS = '../assets/pet/'; } }
  if (ASSETS.charAt(ASSETS.length - 1) !== '/') ASSETS += '/';
  var HIDE_KEY = 'korenart_pet_widget_hidden_v1';
  var POP_MS = 1500;

  function t(key) {
    var o = global.KORENPET_WIDGET_TEXT || {};
    if (typeof o[key] === 'string') return o[key];
    return core.t(key);
  }

  var SVG_PUPPY = '<svg viewBox="0 0 64 64" aria-hidden="true">' +
    '<path d="M5 31 L32 8 L59 31" fill="none" stroke="#EA580C" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<rect x="12" y="28" width="40" height="29" rx="5" fill="#FFFFFF" stroke="#10368B" stroke-width="3"/>' +
    '<path d="M25 57 V41 a7 7 0 0 1 14 0 V57 Z" fill="#10368B"/>' +
    '<circle cx="32" cy="24" r="3.4" fill="#EE990B"/>' +
    '<circle cx="26" cy="49" r="2" fill="#EE990B"/><circle cx="38" cy="49" r="2" fill="#EE990B"/></svg>';
  var SVG_KITTEN = '<svg viewBox="0 0 64 64" aria-hidden="true">' +
    '<path d="M7 31 L17 9 L26 21 L38 21 L47 9 L57 31 Z" fill="#10368B" stroke="#10368B" stroke-width="3" stroke-linejoin="round"/>' +
    '<rect x="12" y="28" width="40" height="29" rx="6" fill="#FFF8EE" stroke="#10368B" stroke-width="3"/>' +
    '<path d="M26 57 V43 a6 6 0 0 1 12 0 V57 Z" fill="#EA580C"/>' +
    '<circle cx="32" cy="38" r="2.6" fill="#EE990B"/></svg>';

  var root, elFace, elImg, elZzz, elBubble, elHide, elShow,
      elGaugeWide, elGaugeMini, gVals, gBars, mTxtB, mTxtM, mBarB, mBarM, elPop, elPopImg, elPopText, elPopTitle,
      elStampDots, elStampCounts, elInlineHi, elInlineGo, elInlineSave;

  /* #71336 — 인플로우 바(입양 후) 안 '무료 로그인으로 저장' 조용한 링크 (로그인 회원에게는 절대 노출 0) */
  function inlineLoginHref() {
    var ok = true; try { ok = !/gameok\.net$/i.test(global.location.hostname || ''); } catch (e) {}
    return (ok ? '' : 'https://korenart.kr') + '/store/member/' + (LANG === 'ko' ? '' : LANG + '/');
  }
  function syncInlineLogin() {
    try {
      if (!elInlineSave) return;
      var logged = false;
      try { if (global.KorenartPetAdapter && typeof global.KorenartPetAdapter.isLoggedIn === 'function') logged = !!global.KorenartPetAdapter.isLoggedIn(); } catch (e0) {}
      if (!logged) {
        try {
          var ls = global.localStorage;
          if (ls.getItem('korenart_member_token_v1') || ls.getItem('knplay_member_email_v1')) logged = true;
          else { var m = JSON.parse(ls.getItem('korenart_member_v1') || 'null'); if (m && (m.email || m.member_id || m.id)) logged = true; }
        } catch (e1) {}
      }
      elInlineSave.hidden = logged;
    } catch (e2) {}
  }

  var hidden = false;
  try { hidden = global.localStorage.getItem(HIDE_KEY) === '1'; } catch (e) {}

  var lastTouch = Date.now();
  var forceSleep = false;
  var reaction = null;            // { event, until }
  var bubbleText = '', bubbleUntil = 0;
  var popUntil = 0, popEmo = 'happy', popTextKey = '';
  var lastState = '';
  var fullToastShown = false;
  var dispBody = null, dispMind = null, animId = null;

  function build() {
    root = document.createElement('div');
    root.id = 'korenPetWidget';
    root.className = 'kpw';
    root.setAttribute('role', 'region');
    root.innerHTML =
      '<button class="kpw-face" type="button">' +
        '<img class="kpw-img" alt="">' +
        '<span class="kpw-zzz" aria-hidden="true">Zzz</span>' +
        '<span class="kpw-house kpw-house-puppy">' + SVG_PUPPY + '</span>' +
        '<span class="kpw-house kpw-house-kitten">' + SVG_KITTEN + '</span>' +
      '</button>' +
      '<div class="kpw-inline">' +
        '<span class="kpw-hi"></span>' +
        '<a class="kpw-go" href="' + ROOM + '"></a>' +
        '<a class="kpw-save" href="#" hidden></a>' +
      '</div>' +
      '<div class="kpw-side">' +
        '<div class="kpw-gauges">' +
          '<div class="kpw-g kpw-g-body"><span class="kpw-g-dot"></span><span class="kpw-g-name"></span><span class="kpw-g-track"><i></i></span><span class="kpw-g-val">0%</span></div>' +
          '<div class="kpw-g kpw-g-mind"><span class="kpw-g-dot"></span><span class="kpw-g-name"></span><span class="kpw-g-track"><i></i></span><span class="kpw-g-val">0%</span></div>' +
          '<div class="kpw-stamp"><span class="kpw-stamp-dots"><i></i><i></i><i></i><i></i><i></i></span><b class="kpw-stamp-count">0/5</b></div>' +
        '</div>' +
        '<div class="kpw-gauge-mini">' +
          '<span class="kpw-mini-txt"><i class="dot b"></i><span class="kpw-mini-bname"></span> <b class="b kpw-mini-bval">0%</b> · <i class="dot m"></i><span class="kpw-mname"></span> <b class="m kpw-mini-mval">0%</b></span>' +
          '<span class="kpw-mini-track"><i class="fb"></i><i class="fm"></i></span>' +
          '<span class="kpw-stamp kpw-stamp--mini"><span class="kpw-stamp-dots"><i></i><i></i><i></i><i></i><i></i></span><b class="kpw-stamp-count">0/5</b></span>' +
        '</div>' +
        '<button class="kpw-hide" type="button">×</button>' +
      '</div>' +
      '<button class="kpw-showtab" type="button">🐾</button>' +
      '<div class="kpw-bubble" role="status" aria-live="polite"></div>' +
      '<div class="kpw-popcard" aria-hidden="true">' +
        '<div class="kpw-popface"><img class="kpw-popimg" alt=""><span class="kpw-hearts"><i>♥</i><i>♥</i><i>♥</i></span></div>' +
        '<div class="kpw-poptext"></div>' +
      '</div>';
    document.body.appendChild(root);

    elFace = root.querySelector('.kpw-face');
    elImg = root.querySelector('.kpw-img');
    elBubble = root.querySelector('.kpw-bubble');
    elHide = root.querySelector('.kpw-hide');
    elShow = root.querySelector('.kpw-showtab');
    elGaugeWide = root.querySelector('.kpw-gauges');
    elGaugeMini = root.querySelector('.kpw-gauge-mini');
    elInlineHi = root.querySelector('.kpw-hi');
    elInlineGo = root.querySelector('.kpw-go');
    elInlineSave = root.querySelector('.kpw-save');
    if (elInlineHi) elInlineHi.textContent = t('host.welcome');
    if (elInlineGo) { elInlineGo.textContent = t('host.visit'); elInlineGo.setAttribute('href', ROOM); }
    if (elInlineSave) {
      elInlineSave.textContent = t('host.saveLogin');
      elInlineSave.setAttribute('href', inlineLoginHref());
      elInlineSave.addEventListener('click', function (ev) {
        var b = document.querySelector('#mpf [data-mpf="login"]');
        if (b) { try { ev.preventDefault(); b.click(); } catch (e) {} }
      });
    }
    elPop = root.querySelector('.kpw-popcard');
    elPopImg = root.querySelector('.kpw-popimg');
    elPopText = root.querySelector('.kpw-poptext');
    var gB = root.querySelector('.kpw-g-body'), gM = root.querySelector('.kpw-g-mind');
    gB.querySelector('.kpw-g-name').textContent = t('wd.gauge.health');
    gM.querySelector('.kpw-g-name').textContent = t('wd.gauge.happiness');
    root.querySelector('.kpw-mini-bname').textContent = t('wd.gauge.health');
    root.querySelector('.kpw-mname').textContent = t('wd.gauge.happiness');
    gVals = { body: gB.querySelector('.kpw-g-val'), mind: gM.querySelector('.kpw-g-val') };
    gBars = { body: gB.querySelector('.kpw-g-track i'), mind: gM.querySelector('.kpw-g-track i') };
    mTxtB = root.querySelector('.kpw-mini-bval'); mTxtM = root.querySelector('.kpw-mini-mval');
    mBarB = root.querySelector('.kpw-mini-track .fb'); mBarM = root.querySelector('.kpw-mini-track .fm');
    elStampDots = root.querySelectorAll('.kpw-stamp-dots');
    elStampCounts = root.querySelectorAll('.kpw-stamp-count');

    elFace.addEventListener('click', function () { location.href = ROOM; });
    elHide.addEventListener('click', function (e) { e.stopPropagation(); setHidden(true); });
    elShow.addEventListener('click', function () { setHidden(false); });
    root.addEventListener('pointerdown', function () { touch(); });
  }

  function setHidden(h) {
    hidden = !!h;
    try { global.localStorage.setItem(HIDE_KEY, hidden ? '1' : '0'); } catch (e) {}
    root.classList.toggle('kpw-hidden', hidden);
  }
  function touch() {
    lastTouch = Date.now();
    if (forceSleep) { forceSleep = false; bubble(t('w.greet'), 2600); }
  }

  function bubble(text, ms) {
    bubbleText = text || '';
    bubbleUntil = Date.now() + (ms || 2200);
    elBubble.textContent = bubbleText;
    elBubble.classList.toggle('show', !!bubbleText);
  }

  function computeState(s, now) {
    if (!s || !s.kind) return null;
    if (core.isFull(s)) return 'house';
    if (reaction && Date.now() < reaction.until) return 'reaction';
    if (core.isNight(now)) return 'sleep';
    var stage = core.currentStage(s, now);
    if (stage.key === 'baby' && (forceSleep || (Date.now() - lastTouch > core.SLEEP_IDLE_MS))) return 'sleep';
    if (core.isHungry(s, now)) return 'hungry';
    return 'happy';
  }

  var curStage = 'baby';
  function headFile(s, emo) {
    return ASSETS + 'head_' + core.imgPrefix(s) + '_' + curStage + '_' + emo + '.webp';
  }

  function pulseGauges() {
    [elGaugeWide, elGaugeMini].forEach(function (g) {
      if (!g) return;
      g.classList.remove('kpw-glow');
      void g.offsetWidth;
      g.classList.add('kpw-glow');
      if (!g.querySelector('.kpw-spark')) {
        var s1 = document.createElement('span'); s1.className = 'kpw-spark'; s1.textContent = '✦';
        var s2 = document.createElement('span'); s2.className = 'kpw-spark s2'; s2.textContent = '✦';
        g.appendChild(s1); g.appendChild(s2);
        setTimeout(function () { if (s1.parentNode) s1.parentNode.removeChild(s1); if (s2.parentNode) s2.parentNode.removeChild(s2); }, 1000);
      }
      setTimeout(function () { g.classList.remove('kpw-glow'); }, 950);
    });
  }

  function setGaugeTargets(body, mind, animate) {
    body = Math.max(0, Math.min(100, Math.round(body)));
    mind = Math.max(0, Math.min(100, Math.round(mind)));
    if (dispBody === null || !animate) { dispBody = body; dispMind = mind; applyGaugeNumbers(); return; }
    if (Math.round(dispBody) === body && Math.round(dispMind) === mind) return;
    var b0 = dispBody, m0 = dispMind, t0 = null, dur = 700;
    if (animId) cancelAnimationFrame(animId);
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      dispBody = b0 + (body - b0) * e;
      dispMind = m0 + (mind - m0) * e;
      applyGaugeNumbers();
      if (p < 1) animId = requestAnimationFrame(step);
      else { dispBody = body; dispMind = mind; applyGaugeNumbers(); }
    }
    animId = requestAnimationFrame(step);
  }
  function applyGaugeNumbers() {
    var b = Math.round(dispBody), m = Math.round(dispMind);
    gVals.body.textContent = b + '%';
    gVals.mind.textContent = m + '%';
    gBars.body.style.width = b + '%';
    gBars.mind.style.width = m + '%';
    mTxtB.textContent = b + '%';
    mTxtM.textContent = m + '%';
    mBarB.style.width = b + '%';
    mBarM.style.width = m + '%';
  }

  function showPop(s) {
    curStage = core.currentStage(s, core.nowOf(s)).key;
    elPopImg.setAttribute('src', headFile(s, popEmo));
    elPopText.textContent = t(popTextKey);
    root.classList.add('kpw-pop');
  }

  function render() {
    var s = core.load();
    if (!root) return;
    if (!s || !s.kind) { root.style.display = 'none'; return; }
    root.style.display = '';
    root.classList.toggle('kpw-hidden', hidden);
    var now = core.nowOf(s);
    var st = computeState(s, now);
    curStage = core.currentStage(s, now).key;
    root.setAttribute('data-lang', LANG);
    root.setAttribute('data-kind', s.kind);
    root.setAttribute('data-state', st);
    var nightNow = core.isNight(now);
    root.setAttribute('data-night', nightNow ? '1' : '0');
    var name = s.name || '';

    // image
    var emo = 'happy';
    if (reaction && Date.now() < reaction.until) {
      emo = core.REACTION_FACE[reaction.event] || 'happy';
      root.setAttribute('data-reaction', reaction.event);
    } else {
      if (st === 'hungry') emo = 'hungry';
      root.removeAttribute('data-reaction');
    }
    var src = headFile(s, emo);
    if (elImg.getAttribute('src') !== src) elImg.setAttribute('src', src);
    elImg.setAttribute('alt', t('pet.alt').replace('{name}', name));
    elFace.setAttribute('aria-label', t('wd.openRoom'));
    elFace.setAttribute('title', t('wd.openRoom'));
    elHide.setAttribute('aria-label', t('wd.hide'));
    elHide.setAttribute('title', t('wd.hide'));
    elShow.setAttribute('aria-label', t('wd.show'));
    elShow.setAttribute('title', t('wd.show'));

    // pop card lifetime
    if (Date.now() < popUntil) {
      if (!root.classList.contains('kpw-pop')) root.classList.add('kpw-pop');
      if (elPopImg.getAttribute('src') !== headFile(s, popEmo)) elPopImg.setAttribute('src', headFile(s, popEmo));
      elPopText.textContent = t(popTextKey);
    } else if (root.classList.contains('kpw-pop')) {
      root.classList.remove('kpw-pop');
    }

    // state transitions
    if (st !== lastState) {
      if (st === 'house' && lastState && lastState !== 'house') bubble(t('w.house'), 4200);
      else if (st === 'sleep' && nightNow) bubble(t('night.greet'), 4200);
      else if (st === 'sleep') bubble(t('w.sleep'), 600000);
      else if (st === 'hungry' && Date.now() > bubbleUntil) bubble(t('w.hungry'), 3200);
      else if (st === 'happy' && lastState === 'sleep') bubble(t('w.greet'), 2200);
      lastState = st;
    }
    if (Date.now() > bubbleUntil && elBubble.classList.contains('show')) elBubble.classList.remove('show');

    setGaugeTargets(s.body, s.mind, true);
    applyStamps(s);
    syncInlineLogin();
  }

  function applyStamps(s) {
    var goal = core.STAMP_GOAL || 5;
    var sc = Math.max(0, Math.min(goal, (s && s.stampCount) || 0));
    for (var c = 0; c < elStampCounts.length; c++) elStampCounts[c].textContent = sc + '/' + goal;
    for (var d = 0; d < elStampDots.length; d++) {
      var dots = elStampDots[d].querySelectorAll('i');
      for (var i = 0; i < dots.length; i++) dots[i].classList.toggle('on', i < sc);
      elStampDots[d].parentNode.classList.toggle('is-goal', sc >= goal);
    }
  }

  function announceFull(res) {
    if (!res || !res.full || !res.full.full) return;
    var s2 = core.load();
    core.toast(core.fullToast(s2 ? s2.name || '' : ''), 1700);
    if (!res.full.already && res.full.ticket) {
      setTimeout(function () { core.toast(core.ticketToast(), 2400); }, 1800);
    }
  }

  /* ---- events ---- */
  global.addEventListener('korenpet:react', function (e) {
    var d = e.detail || {};
    if (!d.event) return;
    var s = core.load(); if (!s || !s.kind) return;
    var ms = d.ms || POP_MS;
    var nightNow = core.isNight(core.nowOf(s));
    if (nightNow) {
      // quiet night mode: no pop, no noise — just a soft text bubble + gauge glow + toast
      bubble(t('w.' + d.event), ms);
      touch();
      pulseGauges();
      announceFull(d.result);
      render();
      return;
    }
    reaction = { event: d.event, until: Date.now() + ms };
    popEmo = core.REACTION_FACE[d.event] || 'excited';
    popTextKey = 'w.' + d.event;
    popUntil = Date.now() + POP_MS;
    bubble(core.isFull(s) ? t('w.house') : t(popTextKey), core.isFull(s) ? 4200 : ms + 1400);
    touch();
    pulseGauges();
    showPop(s);
    render();
    // #70453 — no numeric reward text; only a sparkle toast when 100% is reached (and the ticket at 5/5)
    announceFull(d.result);
    setTimeout(function () {
      if (reaction && Date.now() >= reaction.until) reaction = null;
      if (Date.now() >= popUntil) root.classList.remove('kpw-pop');
      render();
    }, ms + 60);
  });

  global.addEventListener('korenpet:wake', function () {
    forceSleep = false; lastTouch = Date.now(); reaction = null;
    var s = core.load();
    if (s && core.isNight(core.nowOf(s))) bubble(t('night.greet'), 3200);
    else bubble(t('w.greet'), 2800);
    render();
  });
  global.addEventListener('korenpet:sleep', function () { forceSleep = true; render(); });
  global.addEventListener('korenpet:state', function () { render(); });

  document.addEventListener('pointerdown', function () { touch(); render(); }, true);
  document.addEventListener('keydown', function () { touch(); render(); }, true);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { touch(); render(); } });

  var accSec = 0;
  setInterval(function () {
    if (document.visibilityState !== 'visible') return;
    accSec += 5;
    if (accSec >= 5) { accSec = 0; try { core.addActiveSeconds(5); } catch (e) {} }
  }, 5000);
  setInterval(function () { render(); }, 500);

  function init() {
    if (document.body) { build(); render(); }
    else document.addEventListener('DOMContentLoaded', function () { build(); render(); });
  }
  init();

  global.korenPetWidget = {
    version: '1.0.0-staging',
    refresh: render,
    getState: function () { return root ? root.getAttribute('data-state') : null; },
    isPopping: function () { return root ? root.classList.contains('kpw-pop') : false; },
    setHidden: setHidden
  };
})(window);
