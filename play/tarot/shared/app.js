/* =====================================================================
   별빛 타로 · 꿈해몽 — 7개국 공용 앱 로직 (2026-12-21)
   · 타로: 주제 1번 → 카드 5장 중 3장 클릭(3D 뒤집기 + 효과음) → 1페이지 리포트
   · 꿈해몽: 아이콘 36종 클릭/검색 → 길몽·주의몽 지수 + 3분야 리포트
   · 하단 1→2→3순위 로테이션 추천 카드 + 광고 슬롯(주황 테두리·틴트·AD 라벨)
   ===================================================================== */
(function () {
  'use strict';
  var doc = document, g = window;
  var LANG = doc.documentElement.getAttribute('data-lang') || 'ko';
  if (String(LANG).toLowerCase().indexOf('zh') === 0) LANG = 'zh';
  var I = (g.TAROT_I18N || {})[LANG] || {};
  var CARDS = ((g.TAROT_DATA || {})[LANG]) || {};
  var DREAMS = ((g.DREAM_DATA || {})[LANG]) || {};
  var TM = g.TAROT_META || {}, DM = g.DREAM_META || [];
  var TC = g.TarotCards || {};
  var CFG = g.TAROT_CONFIG || {};
  var TOPICS = ['general', 'money', 'love', 'health', 'work'];
  var CATS = ['wealth', 'health', 'love', 'mind', 'life'];
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }

  var T = I.tarot || {}, D = I.dream || {}, R = I.rec || {}, ADS = I.ads || {};
  var state = {
    tool: 'tarot', topic: null, hand: [], picked: [], tarotReport: null,
    dreamId: null, dreamCat: 'all', dreamQuery: '',
    sound: lsGet('td_sound', '1') !== '0',
    visit: parseInt(lsGet(('td_visit' + (LANG === 'ko' ? '' : '_' + LANG)), '0'), 10) || 0,
    reportSeq: 0
  };

  /* ============================ 효과음 (WebAudio 합성 · 외부 파일 0) ============================ */
  var actx = null;
  function ac() {
    try {
      if (!actx) { var AC = g.AudioContext || g.webkitAudioContext; if (!AC) return null; actx = new AC(); }
      if (actx.state === 'suspended') { try { actx.resume(); } catch (e) { } }
      return actx;
    } catch (e) { return null; }
  }
  function tone(freq, at, dur, type, vol) {
    var c = ac(); if (!c) return;
    try {
      var o = c.createOscillator(), gn = c.createGain(), t0 = c.currentTime + at;
      o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t0);
      gn.gain.setValueAtTime(0.0001, t0);
      gn.gain.exponentialRampToValueAtTime(vol || 0.1, t0 + 0.02);
      gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(gn); gn.connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.03);
    } catch (e) { }
  }
  function sfxFlip() { if (!state.sound) return; tone(587.33, 0, 0.14, 'triangle', 0.11); tone(880, 0.07, 0.2, 'sine', 0.08); }
  function sfxSelect() { if (!state.sound) return; tone(440, 0, 0.09, 'sine', 0.07); }
  function sfxDone() {
    if (!state.sound) return;
    [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone(f, i * 0.085, 0.3, 'sine', 0.09); });
    tone(1318.5, 0.36, 0.45, 'triangle', 0.05);
  }

  /* ============================ 날짜 · 공통 ============================ */
  function todayLabel() {
    try { return new Date().toLocaleDateString(I.dateLocale || undefined, { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' }); }
    catch (e) { return ''; }
  }
  function daySeed() {
    var d = new Date();
    return d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate();
  }
  function nextSeed(extra) {
    state.visit += 1; lsSet(('td_visit' + (LANG === 'ko' ? '' : '_' + LANG)), String(state.visit));
    return (state.visit * 5 + daySeed() + (extra || 0)) % 9973;
  }
  function fill(tpl, map) {
    return String(tpl || '').replace(/\{(\w+)\}/g, function (m, k) { return map && map[k] != null ? map[k] : m; });
  }

  /* ============================ 광고 슬롯 ============================ */
  function isProdHost() {
    var h = location.hostname || '';
    return /(^|\.)gameok\.net$/.test(h) || /(^|\.)korenart\.kr$/.test(h);
  }
  function isAdFree() {
    try {
      if (g.KNAdFree && g.KNAdFree.isAdFree()) return true;
      if (g.KP_AD_FREE === true) return true;
      if (lsGet('knplay_adfree_v1', '') === '1' || lsGet('korenart_adfree_v1', '') === '1') return true;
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
  }
  try {
    doc.addEventListener('km:member', function () { try { if (isAdFree()) $$('.ad-slot').forEach(collapseAdSlot); } catch (e) { } });
    g.addEventListener('storage', function (ev) { if (ev && /adfree|member|ad_free/i.test(ev.key || '') && isAdFree()) $$('.ad-slot').forEach(collapseAdSlot); });
  } catch (eL) { }
  function renderAdSlot(host) {
    if (!host || host.getAttribute('data-ad-ready') === '1') return;
    host.setAttribute('data-ad-ready', '1');
    /* 2026-12-24 (#70116) — 무광고 구독자·체험·미승인: 라벨·빈 박스도 만들지 않고 슬롯을 거둔다 */
    if (g.TAROT_NO_ADS || !CFG.adsense || !isProdHost() || isAdFree()) { collapseAdSlot(host); return; }
    host.innerHTML = '<span class="ad-label">' + esc((ADS.label || 'AD') + ' · ' + (ADS.note || '')) + '</span><div class="ad-slot__body"></div>';
    var body = $('.ad-slot__body', host);
    if (!body) return;
    host.style.display = '';
    host.setAttribute('data-mz-state', 'pending');
    var ins = doc.createElement('ins');
    ins.className = 'adsbygoogle';
    ins.style.display = 'block';
    /* 2026-12-23 P2-2 — flex(align-items:center) 안 빈 <ins>는 폭이 0으로 줄어 AdSense 'No slot size for availableWidth=0' 오류 → 폭 100% 명시 */
    ins.style.width = '100%';
    ins.style.minWidth = '1px';
    ins.setAttribute('data-ad-client', CFG.adsense.client);
    ins.setAttribute('data-ad-slot', CFG.adsense.slot);
    ins.setAttribute('data-ad-format', 'horizontal');
    ins.setAttribute('data-full-width-responsive', 'false');
    body.appendChild(ins);
    if (!doc.querySelector('script[data-td-ads="1"]')) {
      var s = doc.createElement('script'); s.async = true; s.setAttribute('data-td-ads', '1');
      s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(CFG.adsense.client);
      s.crossOrigin = 'anonymous'; doc.head.appendChild(s);
    }
    try { (g.adsbygoogle = g.adsbygoogle || []).push({}); } catch (e) { }
    /* 2026-12-24 (#70116) — 규칙 #34: unfilled 즉시 / 9초까지 안 채워지면 자리까지 접는다 */
    try {
      var moA = new MutationObserver(function () {
        var stA = ins.getAttribute('data-ad-status');
        if (stA === 'filled') { host.setAttribute('data-mz-state', 'filled'); try { moA.disconnect(); } catch (e0) { } }
        else if (stA === 'unfilled') { collapseAdSlot(host); try { moA.disconnect(); } catch (e1) { } }
      });
      moA.observe(ins, { attributes: true, attributeFilter: ['data-ad-status'] });
    } catch (eM) { }
    setTimeout(function () {
      var st = ins.getAttribute('data-ad-status');
      if (st === 'filled' || (ins.querySelector && ins.querySelector('iframe'))) host.setAttribute('data-mz-state', 'filled');
      else collapseAdSlot(host);
    }, 9000);
  }

  /* ============================ 도구 탭 ============================ */
  function switchTool(tool, opts) {
    opts = opts || {};
    state.tool = tool === 'dream' ? 'dream' : 'tarot';
    $$('.tool-panel').forEach(function (p) { p.hidden = (p.id !== state.tool); });
    $$('.tooltab').forEach(function (b) {
      var on = b.getAttribute('data-tool') === state.tool;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (opts.forceFlow) {
      if (state.tool === 'dream') showDreamFlow(); else resetTarot(false);
    }
    if (opts.scroll) {
      var tgt = $('#tab-' + state.tool);
      if (tgt && tgt.scrollIntoView) { try { tgt.scrollIntoView({ behavior: opts.instant ? 'auto' : 'smooth', block: 'start' }); } catch (e) { } }
    }
    if (state.tool === 'dream' && !state.dreamBuilt) buildDreamFlow();
  }

  /* =====================================================================
     타로 3장 뽑기
     ===================================================================== */
  function shuffled(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function topicBtnHtml(t) {
    return '<button type="button" class="topic-btn" data-topic="' + t.id + '">' +
      '<span class="topic-btn__ico" aria-hidden="true">' + t.icon + '</span>' +
      '<span class="topic-btn__tx"><b>' + esc(t.label) + '</b><small>' + esc(t.hint) + '</small></span></button>';
  }
  function renderTarotStep1() {
    var host = $('#tarot-flow'); if (!host) return;
    var html = '<section class="step-card" id="tarot-step1">' +
      '<div class="stepper" aria-hidden="true"><span class="stepper__i is-on">1</span><i></i><span class="stepper__i">2</span><i></i><span class="stepper__i">3</span></div>' +
      '<h2 class="step-title">' + esc(T.step1Title) + '</h2>' +
      '<p class="step-sub">' + esc(T.step1Sub) + '</p>' +
      '<div class="topics" role="group" aria-label="' + esc(T.step1Title) + '">' +
      (T.topics || []).map(topicBtnHtml).join('') + '</div></section>';
    host.innerHTML = html;
    $$('.topic-btn', host).forEach(function (b) {
      b.addEventListener('click', function () { sfxSelect(); selectTopic(b.getAttribute('data-topic')); });
    });
    var rep = $('#tarot-report'); if (rep) { rep.hidden = true; rep.innerHTML = ''; }
    host.hidden = false;
  }
  function selectTopic(topic) {
    if (TOPICS.indexOf(topic) === -1) topic = 'general';
    state.topic = topic;
    dealHand();
    renderTarotStep2();
  }
  function dealHand() {
    state.picked = [];
    var ids = shuffled(Object.keys(CARDS));
    state.hand = ids.slice(0, 5).map(function (id) { return { id: id, rev: Math.random() < 0.32 }; });
  }
  function renderTarotStep2() {
    var host = $('#tarot-flow'); if (!host) return;
    var t = (T.topics || []).filter(function (x) { return x.id === state.topic; })[0] || { label: '', icon: '' };
    var cardsHtml = state.hand.map(function (h, i) {
      var c = CARDS[h.id]; if (!c) return '';
      var idx = TM.order.indexOf(h.id);
      var front = TC.cardSvg(idx, { name: c.n, num: TM.num[idx], rev: h.rev, uid: 'h' + i + '_' + idx + (h.rev ? 'r' : 'u'), aria: c.n });
      var back = TC.cardBackSvg({ uid: 'h' + i });
      return '<button type="button" class="pickcard" data-idx="' + i + '" aria-label="' + esc(fill(T.cardSelectAria, { n: i + 1 })) + '" style="--rot:' + ((i - 2) * 4.5) + 'deg;--dy:' + (Math.abs(i - 2) * 7) + 'px">' +
        '<span class="pickcard__inner">' +
        '<span class="pickcard__face pickcard__back">' + back + '</span>' +
        '<span class="pickcard__face pickcard__front' + (h.rev ? ' is-rev' : '') + '">' + front + '</span>' +
        '</span></button>';
    }).join('');
    host.innerHTML = '<section class="step-card" id="tarot-step2">' +
      '<div class="stepper" aria-hidden="true"><span class="stepper__i is-done">1</span><i class="is-done"></i><span class="stepper__i is-on">2</span><i></i><span class="stepper__i">3</span></div>' +
      '<div class="step-head"><div><span class="topic-pill"><span aria-hidden="true">' + t.icon + '</span> ' + esc(t.label) + '</span>' +
      '<h2 class="step-title">' + esc(T.step2Title) + '</h2><p class="step-sub">' + esc(T.step2Sub) + '</p></div>' +
      '<div class="step-tools"><button type="button" class="soundbtn" id="sound-toggle" aria-pressed="' + (state.sound ? 'true' : 'false') + '">' + esc(state.sound ? T.soundOn : T.soundOff) + '</button></div></div>' +
      '<div class="pickbar"><span class="pickcount" id="pick-count">' + esc(fill(T.pickCount, { n: 0 })) + '</span>' +
      '<span class="picked-list" id="picked-list" aria-live="polite"></span>' +
      '<button type="button" class="ghostbtn" id="btn-reshuffle">' + esc(T.reshuffle) + '</button></div>' +
      '<div class="hand" id="hand" role="group" aria-label="' + esc(T.step2Title) + '">' + cardsHtml + '</div>' +
      '<div class="step-backrow"><button type="button" class="ghostbtn" id="btn-back-topic">' + esc(T.backToTopic) + '</button></div>' +
      '</section>';
    var soundBtn = $('#sound-toggle', host);
    if (soundBtn) soundBtn.addEventListener('click', function () {
      state.sound = !state.sound; lsSet('td_sound', state.sound ? '1' : '0');
      soundBtn.textContent = state.sound ? T.soundOn : T.soundOff;
      soundBtn.setAttribute('aria-pressed', state.sound ? 'true' : 'false');
      if (state.sound) sfxSelect();
    });
    var rs = $('#btn-reshuffle', host);
    if (rs) rs.addEventListener('click', function () { sfxSelect(); dealHand(); renderTarotStep2(); });
    var bt = $('#btn-back-topic', host);
    if (bt) bt.addEventListener('click', function () { renderTarotStep1(); });
    $$('.pickcard', host).forEach(function (btn) {
      btn.addEventListener('click', function () { pickCard(btn); });
    });
    var rep = $('#tarot-report'); if (rep) { rep.hidden = true; rep.innerHTML = ''; }
    host.hidden = false;
  }
  function pickCard(btn) {
    if (btn.classList.contains('is-flipped') || state.picked.length >= 3) return;
    var i = parseInt(btn.getAttribute('data-idx'), 10);
    var h = state.hand[i]; if (!h) return;
    var c = CARDS[h.id];
    btn.classList.add('is-flipped', 'is-picked');
    btn.setAttribute('aria-label', c.n + ' — ' + (h.rev ? T.reversed : T.upright));
    state.picked.push({ id: h.id, rev: h.rev, idx: i });
    sfxFlip();
    updatePickUI();
    if (state.picked.length === 3) {
      $$('.pickcard').forEach(function (b) { if (!b.classList.contains('is-picked')) { b.classList.add('is-off'); b.setAttribute('aria-disabled', 'true'); } });
      var pc = $('#pick-count'); if (pc) pc.textContent = fill(T.pickCount, { n: 3 }) + ' — ' + T.building;
      setTimeout(function () {
        buildTarotReport();
        sfxDone();
      }, 950);
    }
  }
  function updatePickUI() {
    var pc = $('#pick-count'); if (pc) pc.textContent = fill(T.pickCount, { n: state.picked.length });
    var pl = $('#picked-list'); if (!pl) return;
    pl.innerHTML = state.picked.map(function (p, i) {
      var c = CARDS[p.id];
      return '<span class="picked-chip">' + (i + 1) + ' · ' + esc(c.n) + ' (' + esc(p.rev ? T.reversed : T.upright) + ')</span>';
    }).join('');
  }

  /* ---------- 타로 리포트 계산 ---------- */
  function buildTarotReport() {
    var topic = state.topic || 'general';
    var picks = state.picked.slice(0, 3);
    var cards = picks.map(function (p) {
      var idx = TM.order.indexOf(p.id), c = CARDS[p.id], s = TM.scores[p.id];
      var up = !p.rev;
      var ov = up ? s[0] : s[1];
      var asp = [0, 1, 2, 3].map(function (k) { return up ? s[2 + k] : (100 - s[2 + k]); });
      return { id: p.id, rev: p.rev, up: up, idx: idx, c: c, ov: ov, asp: asp };
    });
    var wts = [0.30, 0.32, 0.38];
    var base = cards.reduce(function (a, c, i) { return a + c.ov * wts[i]; }, 0);
    var aspects = [0, 1, 2, 3].map(function (k) {
      return Math.round(cards.reduce(function (a, c, i) { return a + c.asp[k] * wts[i]; }, 0));
    });
    var ti = TOPICS.indexOf(topic);
    var overall = Math.round(base);
    if (ti > 0) overall = Math.round(0.55 * base + 0.45 * aspects[ti - 1]);
    overall = clamp(overall, 5, 98);
    aspects = aspects.map(function (v) { return clamp(v, 5, 98); });
    var band = overall >= 70 ? 'high' : overall >= 40 ? 'mid' : 'low';
    var topicDef = (T.topics || []).filter(function (x) { return x.id === topic; })[0] || { label: '', icon: '', verdicts: {} };
    var verdict = (topicDef.verdicts || {})[band] || '';
    var blunt = [];
    cards.forEach(function (c) { if (c.rev) { var s = c.c.tr[ti]; if (s && blunt.indexOf(s) === -1) blunt.push(s); } });
    (T.topicBlunt[topic] || []).forEach(function (s) { if (blunt.length < 3 && blunt.indexOf(s) === -1) blunt.push(s); });
    var c0 = cards[0].idx, c1 = cards[1].idx, c2 = cards[2].idx;
    var lucky = {
      colorIdx: (c0 + 2 * c1 + 3 * c2) % (I.luckyColors || []).length,
      hourIdx: (c0 * 2 + c1 + c2) % (I.luckyHours || []).length,
      num: (c0 * 3 + c1 * 5 + c2 * 7) % 9 + 1
    };
    var seed = nextSeed(c0 + c1 * 3 + c2 * 7 + ti * 11);
    state.tarotReport = {
      kind: 'tarot', topic: topic, topicDef: topicDef, cards: cards, overall: overall, aspects: aspects,
      band: band, verdict: verdict, blunt: blunt, avoid: (T.topicAvoid[topic] || []).slice(0, 3),
      dos: (T.topicDos[topic] || []).slice(0, 2), lucky: lucky, date: todayLabel(), seed: seed
    };
    renderTarotReport();
  }

  function gaugeSvg(score, band) {
    var col = band === 'high' ? '#1e7a5a' : band === 'mid' ? '#c77a16' : '#b4482f';
    var r = 58, c = 2 * Math.PI * r, dash = (c * score / 100).toFixed(1);
    return '<svg class="gauge__svg" viewBox="0 0 140 140" role="img" aria-label="' + esc(fill(T.scoreAria, { n: score })) + '">' +
      '<circle cx="70" cy="70" r="' + r + '" fill="none" stroke="#e7dcc4" stroke-width="13"/>' +
      '<circle cx="70" cy="70" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="13" stroke-linecap="round" stroke-dasharray="' + dash + ' ' + c.toFixed(1) + '" transform="rotate(-90 70 70)"/>' +
      '<text x="70" y="80" text-anchor="middle" class="gauge__num" font-size="42" font-weight="800" fill="#1c1730">' + score + '</text>' +
      '</svg>';
  }
  function abarHtml(label, val, on, key) {
    return '<div class="abar' + (on ? ' is-on' : '') + '" data-aspect="' + key + '">' +
      '<span class="abar__lb">' + esc(label) + '</span>' +
      '<span class="abar__track"><svg class="abar__svg" viewBox="0 0 300 16" preserveAspectRatio="none" aria-hidden="true">' +
      '<rect x="0" y="2" width="300" height="12" rx="6" fill="#ece2cc"/>' +
      '<rect class="abar__fill" x="0" y="2" width="' + (val * 3) + '" height="12" rx="6" fill="' + (on ? '#9e7b36' : '#3d3462') + '"/></svg></span>' +
      '<b class="abar__num">' + val + '</b></div>';
  }
  function spiderHtml(recs) {
    return '<section class="spider" aria-label="' + esc(R.sectionTitle) + '">' +
      '<h3 class="sec-h spider__h">' + esc(R.sectionTitle) + '</h3>' +
      '<p class="spider__sub">' + esc(R.sectionSub) + '</p>' +
      '<div class="spider-grid">' + recs.map(function (it, i) { return recCardHtml(it, i); }).join('') + '</div>' +
      
      '</section>';
  }
  function recCardHtml(it, i) {
    var subBtn = '';
    if (it.key === 'gameokEU') subBtn = '<button type="button" class="spider-card__sub" data-open-sub="1">' + esc(R.subscribeBtn) + '</button>';
    var rel = it.sponsored ? 'sponsored nofollow noopener' : 'noopener';
    var cta = (it.anchor ? '<a class="spider-card__cta" href="#' + esc(it.anchor) + '" data-anchor-link="' + esc(it.anchor) + '">' + esc(it.cta) + '</a>'
      : '<a class="spider-card__cta" href="' + esc(it.url) + '"' + (new URL(it.url||'/',location.href).origin===location.origin?'':' target="_blank"') + ' rel="' + rel + '">' + esc(it.cta) + '</a>');
    return '<article class="spider-card" data-rank="' + it.rank + '" data-key="' + esc(it.key) + '">' +
      '<div class="spider-card__top"><span class="ad-label">' + esc(R.adLabel) + '</span><span class="spider-card__rank">' + esc(R.rankLabels[it.rank - 1]) + '</span></div>' +
      '<h4 class="spider-card__title"><span class="spider-card__ico" aria-hidden="true">' + it.icon + '</span> ' + esc(it.title) + '</h4>' +
      '<p class="spider-card__desc">' + esc(it.desc) + '</p>' +
      '<div class="spider-card__row">' + cta + subBtn + '</div>' +
      '</article>';
  }
  function affiliateCardHtml() {
    var af = (R.pool || {}).affiliate; if (!af) return '';
    return '<aside class="affiliate-card" data-affiliate="ai-consult" aria-label="' + esc(R.affiliateLabel) + '">' +
      '<div class="spider-card__top"><span class="ad-label">' + esc(R.affiliateLabel) + '</span><span class="affiliate-card__tag">' + esc(af.tag || '') + '</span></div>' +
      '<h4 class="spider-card__title"><span class="spider-card__ico" aria-hidden="true">' + af.icon + '</span> ' + esc(af.title) + '</h4>' +
      '<p class="spider-card__desc">' + esc(af.desc) + '</p>' +
      '<p class="affiliate-card__note">' + esc(af.note) + '</p>' +
/* WAVE3-CONSULT (#68466) 자체 AI 정밀 상담 */
      '<a class="spider-card__cta" href="' + esc(af.url) + '" rel="noopener">' + esc(af.cta) + '</a>' +
      '</aside>';
  }

  function renderTarotReport() {
    var r = state.tarotReport; if (!r) return;
    var host = $('#tarot-report'); var flow = $('#tarot-flow');
    if (!host) return;
    var ti = TOPICS.indexOf(r.topic);
    var pos = T.positions, short = T.positionsShort;
    var topicIcon = r.topicDef.icon || '';
    var diag = r.cards.map(function (c, i) {
      return '<figure class="diag-card">' +
        '<div class="diag-card__art">' + TC.cardSvg(c.idx, { name: c.c.n, num: TM.num[c.idx], rev: c.rev, uid: 'd' + i + '_' + c.idx, aria: c.c.n + ' — ' + (c.up ? T.upright : T.reversed) }) + '</div>' +
        '<figcaption><span class="diag-card__pos">' + (i + 1) + '. ' + esc(pos[i]) + '</span>' +
        '<b class="diag-card__name">' + esc(c.c.n) + '</b>' +
        '<span class="ori-chip' + (c.rev ? ' is-rev' : '') + '">' + esc(c.up ? T.upright : T.reversed) + '</span></figcaption></figure>';
    }).join('');
    var aspLabels = T.aspectLabels || [];
    var aspKeys = ['money', 'health', 'love', 'work'];
    var aspectsHtml = aspLabels.map(function (lb, k) { return abarHtml(lb, r.aspects[k], ti === k + 1, aspKeys[k]); }).join('');
    var interp = r.cards.map(function (c, i) {
      var kw = (c.up ? c.c.ku : c.c.kr) || '';
      var core = c.up ? c.c.u : c.c.r;
      var take = c.up ? c.c.tu[ti] : c.c.tr[ti];
      var kws = kw.split('·').map(function (s) { return '<span class="kw">' + esc(s.trim()) + '</span>'; }).join('');
      return '<article class="interp-card" data-pos="' + (i + 1) + '">' +
        '<h4 class="interp-card__h"><span class="interp-card__no">' + (i + 1) + '</span><span class="interp-card__pos">' + esc(short[i]) + ' — ' + esc(c.c.n) + '</span><span class="ori-chip' + (c.rev ? ' is-rev' : '') + '">' + esc(c.up ? T.upright : T.reversed) + '</span></h4>' +
        '<div class="interp-card__kw">' + kws + '</div>' +
        '<p class="interp-card__body">' + esc(core) + '</p>' +
        '<p class="interp-card__take"><span aria-hidden="true">👉</span> ' + esc(take) + '</p>' +
        '</article>';
    }).join('');
    var col = (I.luckyColors || [])[r.lucky.colorIdx] || '';
    var hex = (TM.colorHex || [])[r.lucky.colorIdx] || '#D4A017';
    var hour = (I.luckyHours || [])[r.lucky.hourIdx] || '';
    var recs = buildRecommendations('tarot', r.topic, r.seed);
    host.innerHTML =
      '<header class="rep-head">' +
      '<div><span class="rep-kicker">' + topicIcon + ' ' + esc(T.reportKicker) + ' · ' + esc(r.date) + '</span>' +
      '<h2 class="rep-title">' + esc(fill(T.reportTitle, { topic: r.topicDef.label })) + '</h2></div>' +
      '<div class="rep-actions"><button type="button" class="ghostbtn" id="btn-redraw">' + esc(T.redraw) + '</button>' +
      '<button type="button" class="ghostbtn" data-print="1">' + esc(T.print) + '</button></div>' +
      '</header>' +
      '<section class="score-row">' +
      '<div class="gauge">' + gaugeSvg(r.overall, r.band) + '<div class="gauge__cap">' + esc(T.overallLabel) + '</div><span class="gauge__out">' + esc(T.overallOutOf || '/ 100') + '</span></div>' +
      '<div class="verdict-box"><span class="verdict-box__band">' + esc(T.bandLabel[r.band]) + '</span><p class="verdict-box__txt">' + esc(r.verdict) + '</p></div>' +
      '</section>' +
      '<section class="rep-sec"><h3 class="sec-h">' + esc(T.cardsDiagramTitle) + '</h3><div class="cards-diagram">' + diag + '</div></section>' +
      '<section class="rep-sec"><h3 class="sec-h">' + esc(T.aspectsTitle) + '</h3><div class="abars">' + aspectsHtml + '</div></section>' +
      '<section class="rep-sec"><h3 class="sec-h">' + esc(T.interpTitle) + '</h3><div class="interps">' + interp + '</div></section>' +
      '<section class="blunt-box"><h3 class="sec-h">⚠️ ' + esc(T.bluntTitle) + '</h3><ul>' + r.blunt.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul></section>' +
      '<section class="rep-sec"><h3 class="sec-h">' + esc(T.luckyTitle) + '</h3><div class="lucky-grid">' +
      '<div class="lucky-tile"><span class="lucky-tile__lb">' + esc(T.luckyColor) + '</span><span class="lucky-tile__v"><i class="swatch" style="background:' + hex + '"></i>' + esc(col) + '</span></div>' +
      '<div class="lucky-tile"><span class="lucky-tile__lb">' + esc(T.luckyTime) + '</span><span class="lucky-tile__v">🕒 ' + esc(hour) + '</span></div>' +
      '<div class="lucky-tile"><span class="lucky-tile__lb">' + esc(T.luckyNumber) + '</span><span class="lucky-tile__v">🔢 ' + r.lucky.num + '</span></div>' +
      '</div>' +
      '<div class="twocol">' +
      '<div class="listbox listbox--avoid"><h4>✕ ' + esc(T.avoidTitle) + '</h4><ul>' + r.avoid.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="listbox listbox--do"><h4>✓ ' + esc(T.doTitle) + '</h4><ul>' + r.dos.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></div>' +
      '</div></section>' +
      '<div class="ad-slot" id="ad-mid-tarot" data-ad="mid"></div>' +
      spiderHtml(recs) +
      (typeof g.TarotPartnerHtml === 'function' ? g.TarotPartnerHtml(LANG, 'tarot') : '') +
      '<p class="rep-disclaimer">' + esc(I.footer.disclaimer) + '</p>';
    host.hidden = false;
    if (flow) flow.hidden = true;
    $$('.ad-slot', host).forEach(renderAdSlot);
    bindDynamic(host);
    var red = $('#btn-redraw', host); if (red) red.addEventListener('click', function () { resetTarot(true); });
    try { host.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { }
    g.__tarotLastReport = r;
    try { if (window.KPG5 && KPG5.mountShare) KPG5.mountShare(host, { kind: 'tarot', topic: (r.topicDef && r.topicDef.name) || '' }); } catch (eS5) {}
  }
  function resetTarot(scroll) {
    state.picked = []; state.topic = null; state.tarotReport = null;
    renderTarotStep1();
    if (scroll) { var el = $('#tab-tarot'); if (el && el.scrollIntoView) { try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { } } }
  }

  /* =====================================================================
     꿈해몽 사전
     ===================================================================== */
  function norm(s) {
    try { s = String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) { s = String(s || '').toLowerCase(); }
    return s.replace(/\s+/g, ' ').trim();
  }
  function dreamObj(id) {
    var d = DREAMS[id]; if (!d) return null;
    var m = DM.filter(function (x) { return x.id === id; })[0] || { id: id, icon: '🌙', cat: 'life', related: [] };
    return Object.assign({}, m, d, { id: id, icon: m.icon, cat: m.cat, related: m.related || [] });
  }
  function allDreamIds() { return DM.map(function (x) { return x.id; }); }
  function matchesDream(id, q) {
    if (!q) return true;
    var d = DREAMS[id]; if (!d) return false;
    var hay = norm((d.n || '') + ' ' + (d.k || ''));
    var parts = q.split(' ').filter(Boolean);
    for (var i = 0; i < parts.length; i++) { if (hay.indexOf(parts[i]) === -1) return false; }
    return true;
  }
  function buildDreamFlow() {
    state.dreamBuilt = true;
    var host = $('#dream-flow'); if (!host) return;
    var catChips = '<button type="button" class="dream-chip is-on" data-cat="all">' + esc(D.cats.all) + '</button>' +
      CATS.map(function (c) { return '<button type="button" class="dream-chip" data-cat="' + c + '">' + esc(D.cats[c]) + '</button>'; }).join('');
    host.innerHTML = '<section class="step-card" id="dream-home">' +
      '<style-placeholder></style-placeholder>' +
      '<h2 class="step-title">' + esc(D.title) + '</h2>' +
      '<p class="step-sub">' + esc(D.sub) + '</p>' +
      '<div class="searchrow"><label class="srch-wrap"><span class="srch-ic" aria-hidden="true">🔍</span>' +
      '<input type="search" id="dream-search" class="srch" autocomplete="off" enterkeyhint="search" aria-label="' + esc(D.searchAria) + '" placeholder="' + esc(D.searchPh) + '"></label>' +
      '<button type="button" class="btn-primary srch-btn" id="dream-search-btn">' + esc(D.searchBtn) + '</button></div>' +
      '<div class="catchips" role="group" aria-label="' + esc(D.cats.all) + '">' + catChips + '</div>' +
      '<div class="dream-meta"><span id="dream-count" class="dream-count"></span><span class="dream-tip">💡 ' + esc(D.tapHint) + '</span></div>' +
      '<div class="dream-grid" id="dream-grid"></div>' +
      '<div class="dream-none" id="dream-none" hidden><p>' + esc(D.noResult) + '</p><div class="related-wrap" id="dream-none-chips"></div></div>' +
      '</section>';
    var st = $('.srch', host);
    st.addEventListener('input', function () { state.dreamQuery = st.value; renderDreamGrid(); });
    st.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); doDreamSearch(true); }
    });
    var sb = $('#dream-search-btn', host);
    sb.addEventListener('click', function () { doDreamSearch(true); });
    $$('.dream-chip', host).forEach(function (ch) {
      ch.addEventListener('click', function () {
        state.dreamCat = ch.getAttribute('data-cat');
        $$('.dream-chip', host).forEach(function (x) { x.classList.toggle('is-on', x === ch); });
        sfxSelect(); renderDreamGrid();
      });
    });
    renderDreamGrid();
  }
  function doDreamSearch(openFirst) {
    var st = $('#dream-search'); if (!st) return;
    state.dreamQuery = st.value;
    renderDreamGrid(true);
    var list = filteredDreamIds();
    if (openFirst && list.length > 0) openDream(list[0]);
  }
  function filteredDreamIds() {
    var q = norm(state.dreamQuery);
    return allDreamIds().filter(function (id) {
      var m = DM.filter(function (x) { return x.id === id; })[0];
      var d = DREAMS[id];
      if (!m || !d) return false;
      if (state.dreamCat !== 'all' && m.cat !== state.dreamCat) return false;
      return matchesDream(id, q);
    });
  }
  function dreamTileHtml(m) {
    var d = DREAMS[m.id]; if (!d) return '';
    return '<button type="button" class="dream-tile" data-id="' + m.id + '" data-cat="' + m.cat + '">' +
      '<span class="dream-tile__ic" aria-hidden="true">' + m.icon + '</span>' +
      '<span class="dream-tile__nm">' + esc(d.n) + '</span></button>';
  }
  function renderDreamGrid(keepNone) {
    var host = $('#dream-grid'); if (!host) return;
    var ids = filteredDreamIds();
    var byId = {}; DM.forEach(function (m) { byId[m.id] = m; });
    host.innerHTML = ids.map(function (id) { return dreamTileHtml(byId[id]); }).join('');
    $$('.dream-tile', host).forEach(function (b) { b.addEventListener('click', function () { sfxSelect(); openDream(b.getAttribute('data-id')); }); });
    var cnt = $('#dream-count'); if (cnt) cnt.textContent = fill(D.resultCount, { n: ids.length });
    var none = $('#dream-none');
    if (none) {
      none.hidden = ids.length !== 0;
      if (ids.length === 0) {
        var nc = $('#dream-none-chips');
        if (nc) {
          nc.innerHTML = ['pig', 'snake', 'water', 'teeth', 'money'].filter(function (id) { return DREAMS[id]; }).map(function (id) {
            var m = byId[id]; var d = DREAMS[id];
            return '<button type="button" class="related-chip" data-dream-link="' + id + '"><span aria-hidden="true">' + m.icon + '</span> ' + esc(d.n) + '</button>';
          }).join('');
          $$('[data-dream-link]', nc).forEach(function (b) { b.addEventListener('click', function () { openDream(b.getAttribute('data-dream-link')); }); });
        }
      }
    }
  }
  function showDreamFlow() {
    if (!state.dreamBuilt) buildDreamFlow();
    var rep = $('#dream-report'), flow = $('#dream-flow');
    if (rep) { rep.hidden = true; rep.innerHTML = ''; }
    if (flow) flow.hidden = false;
    state.dreamId = null;
  }
  function openDream(id) {
    var d = dreamObj(id); if (!d) return;
    state.dreamId = id;
    var host = $('#dream-report'), flow = $('#dream-flow');
    if (!host) return;
    var seed = nextSeed(d.luck + d.id.length * 13 + (d.cat || '').length * 7);
    var recs = buildRecommendations('dream', d.cat, seed);
    var tag = d.luck >= 68 ? { t: D.goodLabel, c: 'is-good' } : d.luck >= 45 ? { t: D.neutralLabel, c: 'is-mid' } : { t: D.cautionLabel, c: 'is-bad' };
    var gaugeCol = d.luck >= 68 ? '#1e7a5a' : d.luck >= 45 ? '#c77a16' : '#b4482f';
    var col = (I.luckyColors || [])[d.lc % (I.luckyColors || []).length] || '';
    var hex = (TM.colorHex || [])[d.lc % (TM.colorHex || []).length] || '#D4A017';
    var hour = (I.luckyHours || [])[d.lh % (I.luckyHours || []).length] || '';
    var num = (d.luck % 9) + 1;
    var aspects = [d.sc[0], d.sc[1], d.sc[2]];
    var rel = (d.related || []).filter(function (x) { return DREAMS[x]; }).slice(0, 4);
    host.innerHTML =
      '<header class="rep-head">' +
      '<div><span class="rep-kicker">🌙 ' + esc(D.reportKicker) + ' · ' + esc(todayLabel()) + '</span>' +
      '<h2 class="rep-title"><span class="rep-title__ic" aria-hidden="true">' + d.icon + '</span> ' + esc(d.n) + '</h2></div>' +
      '<div class="rep-actions"><button type="button" class="ghostbtn" id="btn-dream-back">' + esc(D.back) + '</button>' +
      '<button type="button" class="ghostbtn" data-print="1">' + esc(D.print) + '</button></div>' +
      '</header>' +
      '<section class="dream-gauge">' +
      '<div class="dream-gauge__top"><span class="dream-gauge__lb">' + esc(D.gaugeTitle) + '</span><span class="tagpill ' + tag.c + '">' + esc(tag.t) + '</span></div>' +
      '<div class="meter-wrap"><svg class="meter__svg" viewBox="0 0 320 44" role="img" aria-label="' + esc(D.gaugeTitle + ' ' + d.luck + ' / 100') + '">' +
      '<defs><linearGradient id="mg_' + d.id + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b4482f"/><stop offset=".5" stop-color="#d4a017"/><stop offset="1" stop-color="#1e7a5a"/></linearGradient></defs>' +
      '<rect x="10" y="14" width="300" height="16" rx="8" fill="#ece2cc"/>' +
      '<rect x="10" y="14" width="300" height="16" rx="8" fill="url(#mg_' + d.id + ')" opacity=".35"/>' +
      '<rect class="meter__fill" x="10" y="14" width="' + (300 * d.luck / 100).toFixed(1) + '" height="16" rx="8" fill="' + gaugeCol + '"/>' +
      '<circle class="meter__pin" cx="' + (10 + 300 * d.luck / 100).toFixed(1) + '" cy="22" r="10" fill="#fff" stroke="' + gaugeCol + '" stroke-width="4"/>' +
      '</svg><div class="meter-labels"><span>' + esc(D.cautionLabel) + '</span><span>' + esc(D.goodLabel) + '</span></div></div>' +
      '<div class="dream-gauge__num"><b class="luck-num">' + d.luck + '</b><span>' + esc(D.scoreOutOf || '/ 100') + '</span></div>' +
      '</section>' +
      '<section class="rep-sec"><h3 class="sec-h">' + esc(D.aspectTitle) + '</h3><div class="abars">' +
      abarHtml(D.aspects[0], aspects[0], true, 'wealth') + abarHtml(D.aspects[1], aspects[1], true, 'health') + abarHtml(D.aspects[2], aspects[2], true, 'relation') +
      '</div></section>' +
      '<section class="rep-sec summary-box"><h3 class="sec-h">' + esc(D.summaryTitle) + '</h3><p>' + esc(d.s) + '</p></section>' +
      '<section class="rep-sec"><div class="dgrid">' +
      '<div class="dcell"><h4>💰 ' + esc(D.wealthTitle) + '</h4><p>' + esc(d.w) + '</p></div>' +
      '<div class="dcell"><h4>🫀 ' + esc(D.healthTitle) + '</h4><p>' + esc(d.h) + '</p></div>' +
      '<div class="dcell"><h4>🤝 ' + esc(D.relationTitle) + '</h4><p>' + esc(d.r) + '</p></div>' +
      '</div></section>' +
      '<section class="blunt-box"><h3 class="sec-h">⚠️ ' + esc(D.bluntTitle) + '</h3><p class="blunt-line">' + esc(d.b) + '</p></section>' +
      '<div class="twocol">' +
      '<div class="listbox listbox--do"><h4>✓ ' + esc(D.tipTitle) + '</h4><p>' + esc(d.tip) + '</p></div>' +
      '<div class="listbox listbox--avoid"><h4>⚠ ' + esc(D.warnTitle) + '</h4><p>' + esc(d.warn) + '</p></div>' +
      '</div>' +
      '<div class="lucky-grid lucky-grid--3">' +
      '<div class="lucky-tile"><span class="lucky-tile__lb">' + esc(D.luckyColor) + '</span><span class="lucky-tile__v"><i class="swatch" style="background:' + hex + '"></i>' + esc(col) + '</span></div>' +
      '<div class="lucky-tile"><span class="lucky-tile__lb">' + esc(D.luckyTime) + '</span><span class="lucky-tile__v">🕒 ' + esc(hour) + '</span></div>' +
      '<div class="lucky-tile"><span class="lucky-tile__lb">' + esc(D.luckyNumber) + '</span><span class="lucky-tile__v">🔢 ' + num + '</span></div>' +
      '</div>' +
      '<section class="rep-sec related-wrap"><h3 class="sec-h">' + esc(D.relatedTitle) + '</h3><div class="related-row">' +
      rel.map(function (rid) {
        var m = DM.filter(function (x) { return x.id === rid; })[0]; var dd = DREAMS[rid];
        return '<button type="button" class="related-chip" data-dream-link="' + rid + '"><span aria-hidden="true">' + m.icon + '</span> ' + esc(dd.n) + '</button>';
      }).join('') + '</div></section>' +
      '<div class="ad-slot" id="ad-mid-dream" data-ad="mid"></div>' +
      spiderHtml(recs) +
      (typeof g.TarotPartnerHtml === 'function' ? g.TarotPartnerHtml(LANG, 'dream') : '') +
      '<p class="rep-disclaimer">' + esc(I.footer.disclaimer) + '</p>';
    host.hidden = false;
    if (flow) flow.hidden = true;
    $$('.ad-slot', host).forEach(renderAdSlot);
    bindDynamic(host);
    var back = $('#btn-dream-back', host); if (back) back.addEventListener('click', function () { showDreamFlow(); var el = $('#dream-home'); if (el && el.scrollIntoView) { try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { } } });
    try { host.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { }
    g.__dreamLastReport = { id: d.id, luck: d.luck, cat: d.cat };
  }

  /* =====================================================================
     1 → 2 → 3 순위 로테이션 추천
     ===================================================================== */
  function poolItem(key) {
    return (R.pool || {})[key] || null;
  }
  function recUrl(key, item) {
    if (item.anchor) return '#' + item.anchor;
    if (item.url) return item.url;
    if (key === 'fortune') return I.links.fortune;
    if (key === 'gameok' || key === 'gameokEU' || key === 'randomGame') return I.links.gameok;
    if (item.slug) return fill(I.links.storeDetail, { slug: item.slug });
    return I.links.storeHome;
  }
  function buildItem(key, rank) {
    var it = poolItem(key); if (!it) return null;
    return {
      key: key, rank: rank, icon: it.icon, title: it.title, desc: it.desc, cta: it.cta,
      url: recUrl(key, it), anchor: it.anchor || '', sponsored: !!it.sponsored
    };
  }
  function pickUniq(pool, idx, used) {
    var n = pool.length;
    for (var i = 0; i < n; i++) {
      var c = pool[(idx + i) % n];
      if (!c || used[c]) continue;
      if (!poolItem(c)) continue;
      used[c] = 1; return c;
    }
    return null;
  }
  function buildRecommendations(kind, key, seed) {
    var hasFortune = !!I.links.fortune;
    var cross = kind === 'tarot' ? 'dream' : 'tarot';
    var used = {}, keys = [];
    var k1;
    if (kind === 'tarot') {
      if (hasFortune) k1 = (seed % 4 === 3) ? cross : 'fortune';
      else k1 = (seed % 5 === 4) ? cross : 'gameokEU';
    } else {
      if (hasFortune) k1 = (seed % 2 === 0) ? 'fortune' : 'tarot';
      else k1 = (seed % 3 === 2) ? 'tarot' : 'gameokEU';
    }
    if (poolItem(k1)) { keys.push(k1); used[k1] = 1; }
    var k2, k3;
    if (kind === 'tarot') {
      var r2 = ((I.pools.r2[key] || I.pools.r2.base || []).slice()).concat([cross]);
      k2 = pickUniq(r2, Math.floor(seed / 2), used);
      if (k2) { keys.push(k2); used[k2] = 1; }
      var r3 = (I.pools.r3[key] || I.pools.r3.general || []).concat([cross]);
      k3 = pickUniq(r3, Math.floor(seed / 4), used);
      if (k3) { keys.push(k3); used[k3] = 1; }
    } else {
      var r2d = (I.pools.dreamR2 || []).slice().concat([cross]);
      k2 = pickUniq(r2d, Math.floor(seed / 2), used);
      if (k2) { keys.push(k2); used[k2] = 1; }
      var r3d = ((I.pools.dreamR3 && (I.pools.dreamR3[key] || I.pools.dreamR3.life)) || ['randomGame']).concat([cross]);
      k3 = pickUniq(r3d, Math.floor(seed / 4), used);
      if (k3) { keys.push(k3); used[k3] = 1; }
    }
    return keys.map(function (k, i) { return buildItem(k, i + 1); }).filter(Boolean);
  }

  /* =====================================================================
     동적 요소 바인딩 (추천 카드 · 앵커 · 구독 버튼 · 인쇄)
     ===================================================================== */
  function bindDynamic(root) {
    $$('[data-print]', root).forEach(function (b) { b.addEventListener('click', function () { try { g.print(); } catch (e) { } }); });
    $$('[data-anchor-link]', root).forEach(function (a) {
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        var tool = a.getAttribute('data-anchor-link') === 'dream' ? 'dream' : 'tarot';
        switchTool(tool, { forceFlow: true, scroll: true });
      });
    });
    $$('[data-open-sub]', root).forEach(function (b) {
      b.addEventListener('click', function (ev) {
        ev.preventDefault();
        if (g.KORENART_SUB_MODAL && g.KORENART_SUB_MODAL.open) { try { g.KORENART_SUB_MODAL.open(); return; } catch (e) { } }
        var bar = doc.querySelector('.ksm-bar__btn'); if (bar) bar.click();
      });
    });
    $$('[data-dream-link]', root).forEach(function (b) {
      if (b.__bound) return; b.__bound = true;
      b.addEventListener('click', function () { openDream(b.getAttribute('data-dream-link')); });
    });
  }

  /* ============================ 초기화 ============================ */
  function init() {
    renderAdSlot($('#ad-top'));
    renderAdSlot($('#ad-bottom'));
    $$('.tooltab').forEach(function (b) {
      b.addEventListener('click', function () { sfxSelect(); switchTool(b.getAttribute('data-tool'), { forceFlow: false }); });
    });
    var tt = $('#toTop');
    if (tt) {
      tt.addEventListener('click', function () { try { g.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { } });
      g.addEventListener('scroll', function () { tt.classList.toggle('is-show', (g.scrollY || 0) > 640); }, { passive: true });
    }
    var foot = $('#foot-disc');
    if (foot && I.footer) foot.textContent = I.footer.disclaimer || '';
    renderTarotStep1();

    // langstrings for static shell (aria labels etc.)
    var tb = $('#tab-tarot'), db = $('#tab-dream');
    if (tb) tb.setAttribute('aria-label', (T.tabLabel || ''));
    if (db) db.setAttribute('aria-label', (D.tabLabel || ''));

    if ((location.hash || '') === '#dream') {
      if (!state.dreamBuilt) buildDreamFlow();
      switchTool('dream', { forceFlow: false, instant: true, scroll: true });
    }
    bindDynamic(doc);
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();

  g.TarotApp = {
    state: state, switchTool: switchTool, openDream: openDream, buildRecommendations: buildRecommendations
  };
})();
