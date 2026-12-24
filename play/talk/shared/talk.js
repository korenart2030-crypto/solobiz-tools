/* ============================================================
   GAMEOK · 1분 원어민 생활 회화 — 공용 컨트롤러 (언어 중립)
   · 모든 문구는 data.js(현지어)에서 읽는다. 이 파일에는 문구 하드코딩 0.
   · 문장 카드 4단: ① 원어 문장 ② 뜻·뉘앙스 ③ 상황 팁 ④ 원어민 음성(MP3 → speechSynthesis 폴백)
   · ↻ 다음 3문장 보기: 하루 제한 없음 · 사용자 클릭 때만 새 세트(자동 새로고침·자동 광고 갱신 0)
   · ♥ 찜: localStorage 보관 → 다음 이동 때 복습
   ============================================================ */
(function () {
  'use strict';
  var D = window.TALK_DATA;
  if (!D || !D.courses || !D.courses.length) return;
  var U = D.ui || {};
  var doc = document;

  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function fill(tpl, map) { return String(tpl || '').replace(/\{(\w+)\}/g, function (m, k) { return map && map[k] != null ? map[k] : m; }); }
  function jget(key, def) { try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function jset(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }

  var LS_FAV = 'talk_favs_v1__' + D.lang;
  var LS_SEEN = 'talk_seen_v1__' + D.lang;
  var LS_COURSE = 'talk_course_v1__' + D.lang;

  var favs = jget(LS_FAV, []);
  if (!Array.isArray(favs)) favs = [];
  var seen = jget(LS_SEEN, {});
  if (!seen || typeof seen !== 'object') seen = {};

  var byKey = {};
  D.courses.forEach(function (c) {
    c._all = [];
    c.situations.forEach(function (sit) {
      sit.sentences.forEach(function (s) {
        var it = { key: c.id + '|' + s.id, course: c, sit: sit, s: s };
        byKey[it.key] = it;
        c._all.push(it);
      });
    });
  });

  var state = {
    ci: 0, order: [], pos: 0, round: 0, batch: [],
    playingKey: null, auto: false, speed: 1, speechFallback: false, speechOn: false
  };

  /* ---------- 날짜 시드 셔플(매일 새 순서 · 같은 날 같은 순서) ---------- */
  function daySeed() { var d = new Date(); return d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate(); }
  function rng(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function seededOrder(n, seed) {
    var r = rng(seed), a = [], i, j, t;
    for (i = 0; i < n; i++) a.push(i);
    for (i = n - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function firstUnseenPos(c) {
    var sv = seen[c.id] || [];
    for (var p = 0; p < state.order.length; p++) {
      var sit = c.situations[state.order[p]];
      for (var k = 0; k < sit.sentences.length; k++) {
        if (sv.indexOf(sit.sentences[k].id) === -1) return p;
      }
    }
    return 0;
  }

  function readInitialCourse() {
    var q = '';
    try { q = new URLSearchParams(location.search).get('course') || ''; } catch (e) {}
    for (var i = 0; i < D.courses.length; i++) if (D.courses[i].id === q) return i;
    var st = '';
    try { st = localStorage.getItem(LS_COURSE) || ''; } catch (e2) {}
    for (var j = 0; j < D.courses.length; j++) if (D.courses[j].id === st) return j;
    return 0;
  }

  function initCourseData(ci) {
    var c = D.courses[ci];
    state.ci = ci;
    state.order = seededOrder(c.situations.length, daySeed() + ci * 97 + 7);
    state.round = 0;
    state.pos = firstUnseenPos(c);
  }

  /* ---------- 렌더 ---------- */
  function renderCourseTabs() {
    var host = $('#course-tabs'); if (!host) return;
    if (D.courses.length <= 1) {
      var c0 = D.courses[0];
      host.innerHTML = '<span class="course-badge">' + esc(U.courseLabel) + ' · ' + esc(c0.label) + ' <small>' + esc(c0.sub) + '</small></span>';
      return;
    }
    host.setAttribute('role', 'tablist');
    host.setAttribute('aria-label', U.courseAria || '');
    host.innerHTML = D.courses.map(function (c, i) {
      var on = i === state.ci;
      return '<button type="button" class="course-tab' + (on ? ' is-on' : '') + '" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" data-course="' + i + '">' +
        esc(c.label) + ' <small>' + esc(c.sub) + '</small></button>';
    }).join('');
  }

  function cardHtml(c, sit, s, idx) {
    var key = c.id + '|' + s.id;
    var on = favs.indexOf(key) !== -1;
    return '<article class="tcard" data-key="' + esc(key) + '">' +
      '<div class="tcard__top">' +
        (idx != null ? '<span class="tcard__no">' + idx + '</span>' : '') +
        '<span class="tcard__sit">' + esc(sit.icon + ' ' + sit.name) + '</span>' +
        '<button type="button" class="tcard__fav' + (on ? ' is-on' : '') + '" data-fav="' + esc(key) + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="' + esc(on ? U.favAriaOn : U.favAria) + '">' + esc(on ? U.favOn : U.fav) + '</button>' +
      '</div>' +
      '<div class="tcard__part">' +
        '<span class="tcard__lab">' + esc(U.part[0]) + '</span>' +
        '<p class="tcard__sent" lang="' + esc(c.code) + '">' + esc(s.t) + '</p>' +
      '</div>' +
      '<div class="tcard__part">' +
        '<span class="tcard__lab">' + esc(U.part[1]) + '</span>' +
        '<p class="tcard__mean">' + esc(s.m) + '</p>' +
      '</div>' +
      '<div class="tcard__part">' +
        '<span class="tcard__lab">' + esc(U.part[2]) + '</span>' +
        '<p class="tcard__tip">' + esc(s.c) + '</p>' +
      '</div>' +
      '<div class="tcard__part">' +
        '<span class="tcard__lab">' + esc(U.part[3]) + '</span>' +
        '<div class="tcard__audioRow">' +
          '<button type="button" class="btn-play" data-play="' + esc(key) + '" aria-label="' + esc(fill(U.listenAria, { t: s.t })) + '">' + esc(U.listen) + '</button>' +
          '<span class="tcard__eq" aria-hidden="true"><i></i><i></i><i></i></span>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function renderBatch() {
    var c = D.courses[state.ci];
    var sit = c.situations[state.order[state.pos]];
    state.batch = sit.sentences.map(function (s) { return c.id + '|' + s.id; });

    var sv = seen[c.id];
    if (!Array.isArray(sv)) sv = seen[c.id] = [];
    sit.sentences.forEach(function (s) { if (sv.indexOf(s.id) === -1) sv.push(s.id); });
    jset(LS_SEEN, seen);

    var sitEl = $('#stage-sit'); if (sitEl) sitEl.textContent = sit.icon + ' ' + sit.name;
    var progEl = $('#stage-prog');
    if (progEl) progEl.textContent = fill(U.progress, { seen: sv.length, total: c._all.length, set: state.pos + 1, sets: c.situations.length });
    var cardsEl = $('#talk-cards');
    if (cardsEl) cardsEl.innerHTML = sit.sentences.map(function (s, i) { return cardHtml(c, sit, s, i + 1); }).join('');
    updatePlayingUI();
    updateAutoBtn();
  }

  function nextBatch() {
    var c = D.courses[state.ci];
    var n = c.situations.length;
    var prev = state.order[state.pos];
    state.pos += 1;
    if (state.pos >= n) {
      state.round += 1;
      state.order = seededOrder(n, daySeed() + state.ci * 97 + 7 + state.round * 131);
      if (n > 1 && state.order[0] === prev) { var t = state.order[0]; state.order[0] = state.order[1]; state.order[1] = t; }
      state.pos = 0;
    }
    renderBatch();
  }

  function renderFavs() {
    var cnt = $('#fav-count'); if (cnt) cnt.textContent = fill(U.favCount, { n: favs.length });
    var list = $('#favs-list'); if (!list) return;
    if (!favs.length) { list.innerHTML = '<p class="favs-empty">' + esc(U.favEmpty) + '</p>'; return; }
    var html = '';
    favs.forEach(function (key) {
      var it = byKey[key]; if (!it) return;
      html += cardHtml(it.course, it.sit, it.s, null);
    });
    list.innerHTML = html || ('<p class="favs-empty">' + esc(U.favEmpty) + '</p>');
  }

  function toggleFav(key) {
    var i = favs.indexOf(key);
    if (i === -1) favs.push(key); else favs.splice(i, 1);
    jset(LS_FAV, favs);
    var on = favs.indexOf(key) !== -1;
    $$('[data-fav]').forEach(function (b) {
      if (b.getAttribute('data-fav') !== key) return;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', on ? U.favAriaOn : U.favAria);
      b.textContent = on ? U.favOn : U.fav;
    });
    renderFavs();
  }

  function switchCourse(i) {
    if (!D.courses[i] || i === state.ci) return;
    stopAll();
    try { localStorage.setItem(LS_COURSE, D.courses[i].id); } catch (e) {}
    initCourseData(i);
    renderCourseTabs();
    renderBatch();
    renderFavs();
  }

  /* ---------- 음성 엔진: MP3 우선 → 실패 시 브라우저 speechSynthesis ---------- */
  var audio = null, audioKey = null;

  function getAudio() {
    if (audio) return audio;
    audio = new Audio();
    audio.preload = 'none';
    audio.addEventListener('ended', function () {
      if (state.playingKey) advanceAfterEnd();
    });
    audio.addEventListener('error', function () {
      if (!state.playingKey || state.speechFallback) return;
      speechFallback(state.playingKey);
    });
    return audio;
  }

  function stopSpeech() {
    try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
    state.speechOn = false;
  }

  function playKey(key) {
    var it = byKey[key]; if (!it) return;
    stopSpeech();
    state.speechFallback = false;
    state.playingKey = key;
    updatePlayingUI();

    var a = getAudio();
    try { a.pause(); } catch (e0) {}
    if (audioKey !== key) {
      audioKey = key;
      a.src = it.s.a;
    }
    try { a.currentTime = 0; } catch (e1) {}
    try { a.playbackRate = state.speed; } catch (e2) {}
    var pr = null;
    try { pr = a.play(); } catch (e3) { speechFallback(key); return; }
    if (pr && typeof pr.catch === 'function') {
      pr.catch(function () { if (state.playingKey === key && !state.speechFallback) speechFallback(key); });
    }
  }

  function speechFallback(key) {
    var it = byKey[key]; if (!it) return;
    state.speechFallback = true;
    try { if (audio) audio.pause(); } catch (e0) {}
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') { advanceAfterEnd(); return; }
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(it.s.t);
      u.lang = it.c.code || 'en-US';
      u.rate = Math.max(0.5, Math.min(1.5, state.speed));
      var vs = window.speechSynthesis.getVoices() || [];
      var pre = String(it.c.code || 'en').slice(0, 2).toLowerCase();
      for (var i = 0; i < vs.length; i++) {
        if (String(vs[i].lang || '').toLowerCase().indexOf(pre) === 0) { u.voice = vs[i]; break; }
      }
      u.onend = function () { if (state.playingKey === key) advanceAfterEnd(); };
      u.onerror = function () { if (state.playingKey === key) stopAll(); };
      window.speechSynthesis.speak(u);
      state.speechOn = true;
    } catch (e) { advanceAfterEnd(); }
  }

  function advanceAfterEnd() {
    if (state.auto && state.batch.length) {
      var i = state.batch.indexOf(state.playingKey);
      if (i >= 0 && i < state.batch.length - 1) { playKey(state.batch[i + 1]); return; }
    }
    stopAll();
  }

  function stopAll() {
    state.auto = false;
    state.playingKey = null;
    state.speechFallback = false;
    try { if (audio) audio.pause(); } catch (e) {}
    stopSpeech();
    updatePlayingUI();
    updateAutoBtn();
  }

  function updatePlayingUI() {
    $$('.tcard').forEach(function (card) {
      card.classList.toggle('is-playing', !!state.playingKey && card.getAttribute('data-key') === state.playingKey);
    });
    $$('.btn-play').forEach(function (b) {
      b.classList.toggle('is-playing', !!state.playingKey && b.getAttribute('data-play') === state.playingKey);
    });
  }

  function updateAutoBtn() {
    var b = $('#btn-auto'); if (!b) return;
    b.classList.toggle('is-on', state.auto);
    b.setAttribute('aria-pressed', state.auto ? 'true' : 'false');
    b.textContent = state.auto ? U.autoStop : U.auto;
  }

  function toggleAuto() {
    if (state.auto) { stopAll(); return; }
    if (!state.batch.length) return;
    state.auto = true;
    updateAutoBtn();
    playKey(state.batch[0]);
  }

  function setSpeed(v) {
    state.speed = v;
    $$('.speed__btn').forEach(function (b) {
      var on = parseFloat(b.getAttribute('data-speed')) === v;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (audio) { try { audio.playbackRate = v; } catch (e) {} }
    if (state.playingKey && state.speechFallback) {
      var k = state.playingKey;
      playKey(k);
    }
  }

  /* ---------- 광고 슬롯 (AdSense 정책: 자동 갱신 0 · 사용자 클릭 때만 교체) ---------- */
  var ADS = D.ads || {};
  function isProdHost() { var h = location.hostname || ''; return /(^|\.)gameok\.net$/.test(h) || /(^|\.)korenart\.kr$/.test(h); }
  function isAdFree() {
    try {
      if (window.KNAdFree && window.KNAdFree.isAdFree()) return true;
      if (window.KP_AD_FREE === true) return true;
      if (localStorage.getItem('knplay_adfree_v1') === '1' || localStorage.getItem('korenart_adfree_v1') === '1') return true;
      /* 2026-12-24 (#70116) — 회원 무광고 구독(korenart_member_v1.ad_free / ad_free_until) 누락 구멍 수정 */
      var m = JSON.parse(localStorage.getItem('korenart_member_v1') || 'null');
      if (m) {
        if (m.ad_free === true) return true;
        if (m.ad_free_until) { var t = Date.parse(m.ad_free_until); if (isFinite(t) && t > Date.now()) return true; }
      }
      var u = JSON.parse(localStorage.getItem('korenart_user_v1') || 'null');
      if (u && (u.ad_free === true || u.adFree === true)) return true;
      if (window.KPAdTrial && window.KPAdTrial.active()) return true;
      if (doc.documentElement.classList.contains('kp-adfree-trial')) return true;
    } catch (e) { return false; }
    return false;
  }
  function collapseAdSlot(host) {
    if (!host) return;
    host.setAttribute('data-mz-state', 'collapsed');
    try { host.innerHTML = ''; } catch (e) { }
    host.style.display = 'none';
    var bx = host.closest ? host.closest('.adbox') : null;
    if (bx) bx.style.display = 'none';
  }
  try {
    doc.addEventListener('km:member', function () { try { if (isAdFree()) ['ad-top', 'ad-bottom'].forEach(function (id) { collapseAdSlot(doc.getElementById(id)); }); } catch (e) { } });
    window.addEventListener('storage', function (ev) { if (ev && /adfree|member|ad_free/i.test(ev.key || '') && isAdFree()) ['ad-top', 'ad-bottom'].forEach(function (id) { collapseAdSlot(doc.getElementById(id)); }); });
  } catch (eL) { }
  function renderAd(hostId) {
    var host = doc.getElementById(hostId); if (!host) return;
    host.innerHTML = '';
    /* 2026-12-24 (#70116) — 무광고 구독자·체험·미승인: '광고' 박스(.adbox)째 숨긴다(빈 자리·placeholder 0) */
    if (!isProdHost() || isAdFree() || !ADS.client) { collapseAdSlot(host); return; }
    var bx0 = host.closest ? host.closest('.adbox') : null; if (bx0) bx0.style.display = '';
    host.style.display = '';
    host.setAttribute('data-mz-state', 'pending');
    var ins = doc.createElement('ins');
    ins.className = 'adsbygoogle';
    ins.style.display = 'block';
    ins.style.width = '100%';
    ins.style.minWidth = '1px';
    ins.setAttribute('data-ad-client', ADS.client);
    ins.setAttribute('data-ad-slot', ADS.slot);
    ins.setAttribute('data-ad-format', 'horizontal');
    ins.setAttribute('data-full-width-responsive', 'false');
    host.appendChild(ins);
    if (!doc.querySelector('script[data-talk-ads="1"]')) {
      var s = doc.createElement('script');
      s.async = true;
      s.setAttribute('data-talk-ads', '1');
      s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(ADS.client);
      s.crossOrigin = 'anonymous';
      doc.head.appendChild(s);
    }
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
    /* 2026-12-24 (#70116) — 규칙 #34: unfilled 즉시 / 9초까지 안 채워지면 광고 박스까지 접는다 */
    try {
      var moA = new MutationObserver(function () {
        var stA = ins.getAttribute('data-ad-status');
        if (stA === 'filled') { host.setAttribute('data-mz-state', 'filled'); try { moA.disconnect(); } catch (e0) { } }
        else if (stA === 'unfilled') { collapseAdSlot(host); try { moA.disconnect(); } catch (e1) { } }
      });
      moA.observe(ins, { attributes: true, attributeFilter: ['data-ad-status'] });
    } catch (eM) {}
    setTimeout(function () {
      var st = ins.getAttribute('data-ad-status');
      if (st === 'filled' || (ins.querySelector && ins.querySelector('iframe'))) host.setAttribute('data-mz-state', 'filled');
      else collapseAdSlot(host);
    }, 9000);
  }

  /* 사용자가 직접 ↻ 다음 3문장 보기를 누른 때에만 하단 광고 자리를 새로 그린다(자동 타이머 없음) */
  function refreshAdOnUserSet() {
    if (!isProdHost() || isAdFree() || !ADS.client) return;
    renderAd('ad-bottom');
  }

  /* ---------- 서양 4개국 한자 0: 공용 마스터 프레임의 日本語·中文 링크 글자만 현지 라틴 표기로 ---------- */
  var LANG_SHORT = {
    en: { ja: 'Japanese', zh: 'Chinese (Trad.)' },
    de: { ja: 'Japanisch', zh: 'Chinesisch' },
    fr: { ja: 'Japonais', zh: 'Chinois' },
    es: { ja: 'Japonés', zh: 'Chino' }
  };
  function sanitizeLangLinks() {
    var m = LANG_SHORT[D.lang]; if (!m) return;
    $$('a[data-mpf-lang-btn="ja"]').forEach(function (a) { if (a.textContent !== m.ja) a.textContent = m.ja; });
    $$('a[data-mpf-lang-btn="zh"]').forEach(function (a) { if (a.textContent !== m.zh) a.textContent = m.zh; });
  }
  function fixLangHrefs() {
    $$('a[data-mpf-lang-btn]').forEach(function (a) {
      var t = a.getAttribute('data-mpf-lang-btn');
      if (!t) return;
      var want = '../' + t + '/';
      if (a.getAttribute('href') !== want) a.setAttribute('href', want);
    });
  }

  /* ---------- 이벤트 ---------- */
  function onNext() {
    stopAll();
    nextBatch();
    refreshAdOnUserSet();
    var stage = $('#talk-stage');
    if (stage && stage.scrollIntoView) { try { stage.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} }
  }

  function bindUi() {
    doc.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      var el;

      el = t.closest('[data-play]');
      if (el) {
        ev.preventDefault();
        var key = el.getAttribute('data-play');
        if (state.auto) { state.auto = false; updateAutoBtn(); }
        if (state.playingKey === key) { stopAll(); return; }
        playKey(key);
        return;
      }
      el = t.closest('[data-fav]');
      if (el) { ev.preventDefault(); toggleFav(el.getAttribute('data-fav')); return; }

      el = t.closest('.course-tab');
      if (el) { ev.preventDefault(); switchCourse(parseInt(el.getAttribute('data-course'), 10) || 0); return; }

      el = t.closest('.speed__btn');
      if (el) { ev.preventDefault(); setSpeed(parseFloat(el.getAttribute('data-speed')) === 0.8 ? 0.8 : 1); return; }

      if (t.closest('#btn-next')) { ev.preventDefault(); onNext(); return; }
      if (t.closest('#btn-auto')) { ev.preventDefault(); toggleAuto(); return; }

      if (t.closest('#favs-toggle')) {
        ev.preventDefault();
        var body = $('#favs-body'), btn = $('#favs-toggle');
        if (body) {
          var open = body.hidden;
          body.hidden = !open;
          if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        }
        return;
      }
      if (t.closest('#toTop')) { ev.preventDefault(); try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e2) { window.scrollTo(0, 0); } return; }
    });

    window.addEventListener('pagehide', function () { try { stopAll(); } catch (e) {} });
  }

  function init() {
    state.ci = readInitialCourse();
    initCourseData(state.ci);
    renderCourseTabs();
    renderBatch();
    renderFavs();
    bindUi();
    renderAd('ad-top');
    renderAd('ad-bottom');
    sanitizeLangLinks();
    fixLangHrefs();
    try {
      var mo = new MutationObserver(function () { sanitizeLangLinks(); fixLangHrefs(); });
      mo.observe(doc.body, { childList: true, subtree: true });
    } catch (e) {}
    setTimeout(function () { sanitizeLangLinks(); fixLangHrefs(); }, 600);
    setTimeout(function () { sanitizeLangLinks(); fixLangHrefs(); }, 1600);
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
