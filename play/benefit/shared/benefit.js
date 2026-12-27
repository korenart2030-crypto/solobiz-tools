/* ============================================================
   KORENART — 숨은 지원금·환급금 30초 자가진단 (7개국 공용 엔진)
   benefit.js · 2026-12-21
   · 이 파일에는 사용자에게 보여 주는 문구가 없다(전부 shared/data/{lang}.js 의 ui).
   · 개인정보 입력 0: 연령대·가구·주거/근로·체크 4단계 선택만 브라우저 메모리에 보관.
   · 이메일 폼은 명시 동의 체크(필수)일 때만 POST.
   ============================================================ */
(function () {
  'use strict';

  var D = window.BENEFIT_DATA;
  if (!D || !D.ui) return;
  var L = D.ui;
  var CFG = window.BENEFIT_CONFIG || {};
  var CATS = D.cats || {};
  var CAT_KEYS = Object.keys(CATS);

  var state = { step: 0, age: null, house: null, situ: null, checks: [], done: false };
  var result = null;

  var root = document.getElementById('bc-app') || document.body;

  function $(sel, el) { return (el || document).querySelector(sel); }
  function $all(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function tpl(s, map) {
    return String(s == null ? '' : s).replace(/\{(\w+)\}/g, function (m, k) {
      return (map && map[k] != null) ? String(map[k]) : m;
    });
  }
  function optLabel(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].label;
    return '';
  }

  /* ── 정적 문구 채우기 ─────────────────────── */
  function localizeStatic() {
    $all('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (typeof L[k] === 'string') el.textContent = L[k];
    });
    $all('[data-i18n-aria]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-aria');
      if (typeof L[k] === 'string') el.setAttribute('aria-label', L[k]);
    });
    document.documentElement.setAttribute('lang', D.lang);
    document.documentElement.setAttribute('translate', 'no');
  }

  /* ── 점수 계산 ────────────────────────────── */
  function evaluate(profile) {
    var out = [];
    (D.programs || []).forEach(function (p) {
      if (p.ages && p.ages.indexOf(profile.age) < 0) return;
      if (p.house && p.house.indexOf(profile.house) < 0) return;
      if (p.situ && p.situ.indexOf(profile.situ) < 0) return;
      var mc = (p.checks || []).filter(function (c) { return profile.checks.indexOf(c) >= 0; });
      if (p.require && !p.require.some(function (c) { return profile.checks.indexOf(c) >= 0; })) return;
      var score = 48 + (p.weight || 0);
      if (p.ages) score += 8;
      if (p.house) score += 10;
      if (p.situ) score += 10;
      score += Math.min(36, mc.length * 12);
      if (score > 98) score = 98;
      out.push({ p: p, score: score, matchedChecks: mc });
    });
    out.sort(function (a, b) { return b.score - a.score || String(a.p.id).localeCompare(String(b.p.id)); });
    var gauges = {};
    CAT_KEYS.forEach(function (k) { gauges[k] = { count: 0, pct: 0 }; });
    out.forEach(function (m) {
      var g = gauges[m.p.cat];
      if (!g) return;
      g.count += 1;
      if (m.score > g.pct) g.pct = m.score;
    });
    return { profile: profile, matched: out, gauges: gauges };
  }

  function compute(profile) { return evaluate(profile); }

  /* ── 진행 표시 ────────────────────────────── */
  function progressHtml() {
    var names = L.stepNames || [];
    var bars = '', labels = '';
    for (var i = 0; i < 4; i++) {
      var cls = i < state.step ? 'done' : (i === state.step ? 'on' : '');
      bars += '<li class="' + cls + '"><div class="step-bar"></div></li>';
      labels += '<span class="' + cls + '">' + esc(names[i] || '') + '</span>';
    }
    return '<ol class="steps" aria-hidden="true">' + bars + '</ol>' +
      '<div class="step-labels" aria-hidden="true">' + labels + '</div>';
  }

  function optHtml(kind, o, pressed) {
    var sub = o.sub ? '<span class="opt-s">' + esc(o.sub) + '</span>' : '';
    return '<button type="button" class="opt" data-kind="' + kind + '" data-id="' + esc(o.id) + '" aria-pressed="' + (pressed ? 'true' : 'false') + '">' +
      '<span class="opt-ic" aria-hidden="true">' + esc(o.icon || '') + '</span>' +
      '<span class="opt-body"><span class="opt-l">' + esc(o.label) + '</span>' + sub + '</span>' +
      '</button>';
  }

  /* ── 마법사 렌더 ──────────────────────────── */
  function renderWizard() {
    var wiz = document.getElementById('wizard');
    if (!wiz) return;
    var s = state.step;
    var html = '';
    html += '<div class="wz-top"><span class="wz-stepword">' + esc(L.stepWord) + ' ' + (s + 1) + ' / 4</span>';
    html += '<button type="button" class="wz-back-top" id="wzBackTop"' + (s === 0 ? ' hidden' : '') + '>' + esc(L.prev) + '</button></div>';
    html += progressHtml();
    html += '<h2 class="wz-title" id="wzTitle">' + esc(L.stepTitles[s]) + '</h2>';
    html += '<p class="wz-sub">' + esc(L.stepSubs[s]) + '</p>';

    if (s === 0) {
      html += '<div class="opts" role="group" aria-labelledby="wzTitle">';
      L.ageOptions.forEach(function (o) { html += optHtml('age', o, state.age === o.id); });
      html += '</div>';
    } else if (s === 1) {
      html += '<div class="opts" role="group" aria-labelledby="wzTitle">';
      L.houseOptions.forEach(function (o) { html += optHtml('house', o, state.house === o.id); });
      html += '</div>';
    } else if (s === 2) {
      html += '<div class="opts" role="group" aria-labelledby="wzTitle">';
      L.situOptions.forEach(function (o) { html += optHtml('situ', o, state.situ === o.id); });
      html += '</div>';
    } else {
      html += '<div class="opts opts-check" role="group" aria-labelledby="wzTitle">';
      L.checkOptions.forEach(function (o) { html += optHtml('check', o, state.checks.indexOf(o.id) >= 0); });
      html += '</div>';
    }

    html += '<div class="wz-nav">';
    html += '<button type="button" class="btn-ghost" id="wzPrev"' + (s === 0 ? ' hidden style="display:none"' : '') + '>' + esc(L.prev) + '</button>';
    if (s === 3) {
      html += '<a href="#" class="btn-ghost wz-skip" id="wzSkip">' + esc(L.skipChecks) + '</a>';
      html += '<button type="button" class="btn-primary wz-next" id="wzNext">' + esc(L.nextResult) + '</button>';
    }
    html += '</div>';
    if (s < 3) html += '<p class="wz-hint">' + esc(L.wzHint) + '</p>';

    wiz.innerHTML = html;
  }

  /* ── 게이지 SVG ───────────────────────────── */
  function gaugeSvg(res) {
    var W = 400, rowH = 58, top = 8;
    var rows = CAT_KEYS.map(function (k) {
      var c = CATS[k], g = res.gauges[k] || { count: 0, pct: 0 };
      var right = g.count > 0 ? tpl(L.gaugeCountTpl, { n: g.count }) + ' · ' + g.pct + '%' : L.gaugeZero;
      return { icon: c.icon, name: c.name, pct: g.count > 0 ? g.pct : 0, right: right };
    });
    var H = top + rowH * rows.length + 6;
    var out = [];
    out.push('<svg class="gauge-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(L.gaugeAria) + '" xmlns="http://www.w3.org/2000/svg">');
    out.push('<defs><linearGradient id="bcGaugeGrad" x1="0" y1="0" x2="1" y2="0">' +
      '<stop offset="0%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#d97706"/></linearGradient></defs>');
    rows.forEach(function (r, i) {
      var y = top + i * rowH;
      out.push('<text x="6" y="' + (y + 16) + '" font-size="15.5" font-weight="800" fill="#12332c">' + esc(r.icon + ' ' + r.name) + '</text>');
      out.push('<text x="394" y="' + (y + 16) + '" font-size="12.5" font-weight="700" fill="#8a6a45" text-anchor="end">' + esc(r.right) + '</text>');
      out.push('<rect x="6" y="' + (y + 24) + '" width="388" height="14" rx="7" fill="#efe6d7"/>');
      if (r.pct > 0) {
        var w = Math.max(16, Math.round(388 * r.pct / 100));
        out.push('<rect class="gauge-fill" x="6" y="' + (y + 24) + '" width="' + w + '" height="14" rx="7" fill="url(#bcGaugeGrad)"/>');
      }
    });
    out.push('</svg>');
    return out.join('');
  }

  /* ── 카드 조각 ────────────────────────────── */
  function urgency(score) {
    if (score >= 74) return { cls: 'high', label: L.urgencyHigh };
    if (score >= 60) return { cls: 'mid', label: L.urgencyMid };
    return { cls: 'low', label: L.urgencyLow };
  }
  function whyChips(m, profile) {
    var chips = [];
    chips.push(optLabel(L.ageOptions, profile.age));
    chips.push(optLabel(L.houseOptions, profile.house));
    chips.push(optLabel(L.situOptions, profile.situ));
    m.matchedChecks.forEach(function (c) { chips.push(optLabel(L.checkOptions, c)); });
    var html = '<ul class="why-row"><li class="why-lab">' + esc(L.whyTitle) + '</li>';
    chips.forEach(function (c) { if (c) html += '<li class="why-chip">' + esc(c) + '</li>'; });
    html += '</ul>';
    return html;
  }
  function topCardHtml(m, idx, profile) {
    var p = m.p, u = urgency(m.score);
    var cat = CATS[p.cat] || { name: '', icon: '' };
    return '<article class="pcard ' + (idx === 0 ? 'top1' : '') + '" data-pid="' + esc(p.id) + '">' +
      '<div class="pc-head"><span class="rank" aria-hidden="true">' + (idx + 1) + '</span>' +
      '<div class="pc-titles"><span class="pc-cat">' + esc(cat.icon + ' ' + cat.name) + '</span>' +
      '<h4 class="pc-name">' + esc(p.name) + '</h4></div>' +
      '<span class="u-chip ' + u.cls + '">' + esc(u.label) + '</span></div>' +
      '<p class="pc-amount">' + esc(p.amount) + '</p>' +
      '<p class="pc-desc">' + esc(p.desc) + '</p>' +
      '<div class="crit-box"><b>' + esc(L.critTitle) + '</b>' + esc(p.crit) + '</div>' +
      whyChips(m, profile) +
      '<a class="pd-link" href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(L.officialLink) + ' ↗</a>' +
      '</article>';
  }

  function checklistHtml(res, profile) {
    var names = [0, 1, 2].map(function (i) { return res.matched[i] ? res.matched[i].p : null; });
    var items = '';
    (L.steps3 || []).forEach(function (tplStr, i) {
      var p = names[i] || names[names.length - 1];
      var usesProgram = tplStr.indexOf('{p}') >= 0;
      var text = tpl(tplStr, { p: p ? p.name : '' });
      var link = (p && usesProgram) ? ' <a href="' + esc(p.url) + '" target="_blank" rel="noopener" data-link="' + esc(p.url) + '">' + esc(L.stepLink) + ' ↗</a>' : '';
      items += '<li><label class="chk-item"><input type="checkbox" data-chk="' + i + '">' +
        '<span class="chk-box" aria-hidden="true"></span>' +
        '<span class="chk-tx">' + esc(text) + link + '</span></label></li>';
    });
    return '<section class="rep-card" id="repChecklist">' +
      '<h3 class="sec-h">✅ ' + esc(L.stepsTitle) + '</h3><p class="sec-sub">' + esc(L.stepsSub) + '</p>' +
      '<ul class="chk-list">' + items + '</ul></section>';
  }

  function allListHtml(res) {
    var html = '';
    CAT_KEYS.forEach(function (k) {
      var rows = res.matched.filter(function (m) { return m.p.cat === k; });
      if (!rows.length) return;
      var c = CATS[k];
      html += '<div class="all-cat"><h4>' + esc(c.icon + ' ' + c.name + ' · ' + tpl(L.gaugeCountTpl, { n: rows.length })) + '</h4>';
      rows.forEach(function (m) {
        var p = m.p, u = urgency(m.score);
        html += '<div class="all-item">' +
          '<div class="ai-body"><div class="ai-name">' + esc(p.name) + '</div>' +
          '<div class="ai-amt">' + esc(p.amount) + '</div>' +
          '<div class="ai-desc">' + esc(p.desc) + '</div>' +
          '<div class="ai-crit">' + esc(L.critTitle) + ' ' + esc(p.crit) + '</div>' +
          '<a class="ai-link" href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(L.officialLink) + ' ↗</a></div>' +
          '<div class="ai-side"><span class="u-chip ' + u.cls + '">' + esc(u.label) + '</span></div>' +
          '</div>';
      });
      html += '</div>';
    });
    return html;
  }

  /* 거미줄 1-2-3순위 순서 — 열 때마다 세션/로컬 카운터로 회전 (2026-12-22 P2-2 교정: 순서 고정 해소) */
  function spiderRotation(n) {
    var rot = 0;
    try { rot = parseInt(localStorage.getItem('benefit_spider_rot_v1') || '0', 10) || 0; } catch (e) { rot = 0; }
    try { localStorage.setItem('benefit_spider_rot_v1', String((rot + 1) % n)); } catch (e) {}
    return ((rot % n) + n) % n;
  }
  function spiderHtml() {
    var cards = D.spider || [];
    var rot = cards.length > 1 ? spiderRotation(cards.length) : 0;
    var html = '<section class="ad-box" id="repSpider" data-rot="' + rot + '" aria-label="' + esc(L.spiderLabel + ' ' + L.spiderTitle) + '">' +
      '<span class="ad-label">' + esc(L.spiderLabel) + '</span>' +
      '<h3 class="sp-title">' + esc(L.spiderTitle) + '</h3>' +
      '<p class="sp-sub">' + esc(L.spiderSub) + '</p>' +
      '<div class="spider-grid">';
    cards.forEach(function (c, pos) {
      var ci = (pos + rot) % cards.length;
      var card = cards[ci];
      html += '<a class="sp-card" href="' + esc(card.url) + '" target="_blank" rel="noopener" data-rank="' + (pos + 1) + '" data-key="' + esc(card.url) + '">' +
        '<span class="sp-rank">' + esc(tpl(L.spiderRank, { n: pos + 1 })) + '</span>' +
        '<span class="sp-name">' + esc(card.title) + '</span>' +
        '<span class="sp-desc">' + esc(card.desc) + '</span>' +
        '<span class="sp-go">' + esc(L.spiderGo) + ' →</span></a>';
    });
    html += '</div></section>';
    return html;
  }

  function emailHtml() {
    return '<section class="rep-email" id="repEmail">' +
      '<h3 class="sec-h">📩 ' + esc(L.emailTitle) + '</h3>' +
      '<p class="sec-sub">' + esc(L.emailSub) + '</p>' +
      '<form class="email-form" id="emailForm" novalidate>' +
      '<div class="em-field"><label class="em-lab" for="emEmail">' + esc(L.emailLabel) + '</label>' +
      '<input class="em-input" id="emEmail" name="email" type="email" inputmode="email" autocomplete="email" placeholder="' + esc(L.emailPlaceholder) + '" required></div>' +
      '<label class="em-consent" for="emConsent"><input id="emConsent" name="consent" type="checkbox" value="1" required><span>' + esc(L.consentLabel) + '</span></label>' +
      '<button type="submit" class="btn-primary em-btn" id="emBtn">' + esc(L.emailBtn) + '</button>' +
      '<p class="em-msg" id="emMsg" role="status" aria-live="polite"></p>' +
      '<p class="em-fine">' + esc(L.emailFine) + '</p>' +
      '</form></section>';
  }

  /* ── 리포트 렌더 ──────────────────────────── */
  function buildReportHtml(res) {
    var p = res.profile;
    var n = res.matched.length;
    var profChips = '';
    [[optLabel(L.ageOptions, p.age)], [optLabel(L.houseOptions, p.house)], [optLabel(L.situOptions, p.situ)]]
      .forEach(function (a) { profChips += '<li>' + esc(a[0]) + '</li>'; });
    p.checks.forEach(function (c) {
      profChips += '<li class="ck">' + esc(optLabel(L.checkOptions, c)) + '</li>';
    });

    var html = '';
    html += '<div class="rep-head"><span class="rep-badge">' + esc(L.resultBadge) + '</span>' +
      '<h2>' + esc(L.resultTitle) + '</h2>' +
      '<ul class="prof-chips" aria-label="' + esc(L.profileAria) + '">' + profChips + '</ul></div>';

    html += '<div class="missed-card" id="repSummary">' +
      '<div class="missed-num"><b id="repCount" data-n="' + n + '">' + n + '</b><small>' + esc(L.missedUnit) + '</small></div>' +
      '<div class="missed-txt"><strong>' + esc(L.missedLabel) + '</strong><p>' + esc(L.missedSub) + '</p></div>' +
      '</div>';

    html += '<section class="rep-card" id="repGauge">' +
      '<h3 class="sec-h">📊 ' + esc(L.gaugeTitle) + '</h3>' +
      '<p class="sec-sub">' + esc(L.gaugeSub) + '</p>' +
      '<div class="gauge-wrap">' + gaugeSvg(res) + '</div></section>';

    if (n > 0) {
      html += '<section class="rep-card" id="repTop3">' +
        '<h3 class="sec-h">🎯 ' + esc(L.top3Title) + '</h3>' +
        '<p class="sec-sub">' + esc(L.top3Sub) + '</p>';
      res.matched.slice(0, 3).forEach(function (m, i) { html += topCardHtml(m, i, p); });
      html += '</section>';
    } else {
      html += '<section class="rep-card"><p class="sec-sub">' + esc(L.noMatch) + '</p></section>';
    }

    html += checklistHtml(res, p);

    /* 2026-12-24 (#70116) — 규칙 #34: AdSense 미연결 상태의 빈 광고 자리(placeholder)는 기본 숨김 */
    html += '<section class="ad-slot" id="repAd" data-mz-state="collapsed" hidden aria-label="' + esc(L.adLabel) + '">' +
      '<span class="ad-label">' + esc(L.adLabel) + '</span>' +
      '<div class="ad-slot-inner">' + esc(L.adSlotText) + '</div></section>';

    html += '<section class="rep-card" id="repAll">' +
      '<h3 class="sec-h">📋 ' + esc(L.allTitle) + '</h3>' +
      '<p class="sec-sub">' + esc(L.allSub) + '</p>' + allListHtml(res) + '</section>';

    html += emailHtml();

    html += '<section class="rep-disc" id="repDisc"><b>' + esc(L.discTitle) + '</b> ' + esc(L.discBody) + '</section>';

    html += spiderHtml();

    html += '<div class="rep-actions">' +
      '<button type="button" class="btn-ghost" id="repRestart">↻ ' + esc(L.restart) + '</button>' +
      '<a class="btn-primary" href="#check" id="repAgain">' + esc(L.ctaAgain) + '</a></div>';

    return html;
  }

  function showReport() {
    var wiz = document.getElementById('wizard');
    var rep = document.getElementById('report');
    if (!wiz || !rep) return;
    result = evaluate({ age: state.age, house: state.house, situ: state.situ, checks: state.checks.slice() });
    state.done = true;
    rep.innerHTML = buildReportHtml(result);
    rep.hidden = false;
    wiz.hidden = true;
    bindReport(rep);
    try { if (window.KPG5 && KPG5.mountShare) KPG5.mountShare(rep, { kind: 'benefit', n: result.matched.length }); } catch (eS5) {}
    try { rep.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { rep.scrollIntoView(); }
    var h = document.getElementById('wzTitle') || rep;
    if (h && h.focus) { try { h.focus({ preventScroll: true }); } catch (e2) {} }
  }

  /* ── 리포트 내부 동작 ─────────────────────── */
  function bindReport(rep) {
    var again = document.getElementById('repAgain');
    if (again) again.addEventListener('click', function (ev) {
      ev.preventDefault();
      restart();
    });
    var restartBtn = document.getElementById('repRestart');
    if (restartBtn) restartBtn.addEventListener('click', restart);

    var form = document.getElementById('emailForm');
    if (form) form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      submitEmail(form);
    });
  }

  function submitEmail(form) {
    var emailEl = document.getElementById('emEmail');
    var consentEl = document.getElementById('emConsent');
    var btn = document.getElementById('emBtn');
    var msg = document.getElementById('emMsg');
    var email = (emailEl && emailEl.value || '').trim();
    var re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!re.test(email) || email.length > 254) {
      setMsg(msg, L.emailInvalid, 'err'); if (emailEl) emailEl.focus(); return;
    }
    if (!consentEl || !consentEl.checked) {
      setMsg(msg, L.consentRequired, 'err'); if (consentEl) consentEl.focus(); return;
    }
    var payload = {
      email: email,
      lang: D.lang,
      consent: true,
      consent_version: CFG.consentVersion || '2026-12-21',
      source: CFG.source || 'benefit-check-7lang',
      age_band: state.age,
      household: state.house,
      situation: state.situ,
      checks: state.checks.slice()
    };
    var api = CFG.apiUrl || '';
    if (!api) { setMsg(msg, L.emailError, 'err'); return; }
    if (btn) { btn.disabled = true; btn.textContent = L.emailSending; }
    setMsg(msg, '', '');
    fetch(api, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) {
      return r.json().catch(function () { return { ok: r.ok }; }).then(function (j) { return { ok: r.ok && j && j.ok !== false, body: j }; });
    }).then(function (out) {
      if (!out.ok) throw new Error('bad_response');
      window.__benefitEmailState = 'ok';
      var box = document.createElement('div');
      box.className = 'em-done'; box.id = 'emDone'; box.setAttribute('role', 'status');
      box.innerHTML = '<b>✅ ' + esc(L.emailSuccess) + '</b><span>' + esc(L.emailSuccessSub) + '</span>';
      form.replaceWith(box);
    }).catch(function () {
      window.__benefitEmailState = 'error';
      setMsg(msg, L.emailError, 'err');
      if (btn) { btn.disabled = false; btn.textContent = L.emailBtn; }
    });
  }
  function setMsg(el, text, cls) {
    if (!el) return;
    el.textContent = text;
    el.className = 'em-msg' + (cls ? ' ' + cls : '');
  }

  /* ── 커버리지(사전 안내) ──────────────────── */
  function renderCoverage() {
    var sec = document.getElementById('coverage');
    if (!sec) return;
    var html = '<h2 class="sec-h">🔎 ' + esc(L.coverageTitle) + '</h2>' +
      '<p class="sec-sub">' + esc(L.coverageSub) + '</p><div class="cov-grid">';
    CAT_KEYS.forEach(function (k) {
      var c = CATS[k];
      var list = (D.programs || []).filter(function (p) { return p.cat === k; });
      if (!list.length) return;
      html += '<div class="cov-cat"><h3>' + esc(c.icon + ' ' + c.name) + '</h3><ul class="cov-list">';
      list.forEach(function (p) {
        html += '<li><b>' + esc(p.name) + '</b><span>' + esc(p.amount) + '</span></li>';
      });
      html += '</ul></div>';
    });
    html += '</div>';
    if (D.portal && D.portal.url) {
      html += '<div class="portal-strip"><div><strong>' + esc(L.portalTitle) + '</strong><p>' + esc(L.portalSub) + '</p></div>' +
        '<a class="btn-ghost" href="' + esc(D.portal.url) + '" target="_blank" rel="noopener">' + esc(D.portal.name) + ' ↗</a></div>';
    }
    var tail = '<p class="sec-sub" style="margin-top:12px">' + esc(L.coverageNote) + '</p>';
    sec.innerHTML = html + tail;
  }

  /* ── 이벤트 ───────────────────────────────── */
  function onWizardClick(ev) {
    var opt = ev.target.closest ? ev.target.closest('.opt') : null;
    if (opt) {
      var kind = opt.getAttribute('data-kind');
      var id = opt.getAttribute('data-id');
      if (kind === 'age') {
        state.age = id; markSelected(opt); setTimeout(function () { state.step = 1; renderWizard(); scrollWizardTop(); }, 160);
      } else if (kind === 'house') {
        state.house = id; markSelected(opt); setTimeout(function () { state.step = 2; renderWizard(); scrollWizardTop(); }, 160);
      } else if (kind === 'situ') {
        state.situ = id; markSelected(opt); setTimeout(function () { state.step = 3; renderWizard(); scrollWizardTop(); }, 160);
      } else if (kind === 'check') {
        var i = state.checks.indexOf(id);
        if (i >= 0) state.checks.splice(i, 1); else state.checks.push(id);
        opt.setAttribute('aria-pressed', i >= 0 ? 'false' : 'true');
      }
      return;
    }
    if (ev.target.closest && ev.target.closest('#wzPrev, #wzBackTop')) {
      if (state.step > 0) { state.step -= 1; renderWizard(); scrollWizardTop(); }
      return;
    }
    if (ev.target.closest && ev.target.closest('#wzSkip')) {
      ev.preventDefault(); state.checks = []; showReport();
      return;
    }
    if (ev.target.closest && ev.target.closest('#wzNext')) {
      showReport();
    }
  }
  function markSelected(opt) {
    $all('.opt', opt.parentNode).forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    opt.setAttribute('aria-pressed', 'true');
  }
  function scrollWizardTop() {
    var sec = document.getElementById('check');
    if (!sec) return;
    var y = sec.getBoundingClientRect().top + window.pageYOffset - 44;
    try { window.scrollTo({ top: y, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, y); }
  }
  function restart() {
    state = { step: 0, age: null, house: null, situ: null, checks: [], done: false };
    result = null;
    var rep = document.getElementById('report');
    var wiz = document.getElementById('wizard');
    if (rep) { rep.hidden = true; rep.innerHTML = ''; }
    if (wiz) wiz.hidden = false;
    renderWizard();
    var sec = document.getElementById('check');
    if (sec) { try { sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { sec.scrollIntoView(); } }
  }

  /* ── 초기화 ───────────────────────────────── */
  function init() {
    localizeStatic();
    renderWizard();
    renderCoverage();
    var wiz = document.getElementById('wizard');
    if (wiz) wiz.addEventListener('click', onWizardClick);
    var toTop = document.getElementById('toTop');
    if (toTop) {
      toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
      window.addEventListener('scroll', function () {
        if (window.pageYOffset > 620) toTop.classList.add('show'); else toTop.classList.remove('show');
      }, { passive: true });
    }
    var cta = document.querySelector('.hero-cta');
    if (cta) cta.addEventListener('click', function (ev) {
      ev.preventDefault();
      scrollWizardTop();
      var tt = document.getElementById('wzTitle');
      if (tt) setTimeout(function () { try { tt.focus({ preventScroll: true }); } catch (e) {} }, 250);
    });
    var wizTitle = document.getElementById('wzTitle');
    if (wizTitle) wizTitle.setAttribute('tabindex', '-1');
    window.__benefit = {
      compute: compute,
      evaluate: evaluate,
      getState: function () { return { step: state.step, age: state.age, house: state.house, situ: state.situ, checks: state.checks.slice(), done: state.done }; },
      getResult: function () {
        if (!result) return null;
        return {
          count: result.matched.length,
          ids: result.matched.map(function (m) { return m.p.id; }),
          scores: result.matched.map(function (m) { return m.score; }),
          gauges: result.gauges
        };
      },
      open: function () { state.step = 0; renderWizard(); }
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
