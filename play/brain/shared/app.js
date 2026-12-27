/* =====================================================================
   두뇌나이 연구소 — 7개국 1분 두뇌 나이 측정 (2026-12-21)
   · 매 실행마다 수학적 난수·조합·셔플로 새 문제 생성 (고정 세트 없음)
   · 1단계 순간 기억(3자리→5자리→위치 3곳) / 2단계 스트룹 색 판단(2+4) / 3단계 생활 계산(3문항)
   · 결과: 두뇌 나이·상위 %·3대 영역 SVG(레이더+막대)·직설 처방 3가지·공유·고급 도전·1-2-3순위 로테이션
   ===================================================================== */
(function () {
  'use strict';
  var T = window.BRAIN_I18N, CFG = window.BRAIN_CONFIG, LANG = T.lang;
  var doc = document, g = window;
  var FAST = !!g.BRAIN_FAST_REVEAL;                 // E2E 전용 단축 플래그(없으면 정상 속도)
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); };
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var rnd = function (n) { return Math.floor(Math.random() * n); };
  var randInt = function (a, b) { return a + rnd(b - a + 1); };
  var pick = function (a) { return a[rnd(a.length)]; };
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  var COLOR_KEYS = ['red', 'blue', 'green', 'yellow'];
  var COLOR_HEX = { red: '#D92D3A', blue: '#2563EB', green: '#178A4C', yellow: '#E6B400' };
  var MEM_TOTAL = 3 + 5 + 3; // 11

  /* ---------- 표기(통화·시간) ---------- */
  var INT_CUR = (LANG === 'ko' || LANG === 'ja' || LANG === 'zh');
  function money(v) {
    if (LANG === 'ko') return Math.round(v).toLocaleString('ko-KR') + '\uC6D0';
    if (LANG === 'ja') return Math.round(v).toLocaleString('ja-JP') + '\u5186';
    if (LANG === 'zh') return Math.round(v).toLocaleString('zh-TW') + '\u5143';
    if (LANG === 'en') return '$' + v.toFixed(2);
    return v.toFixed(2).replace('.', ',') + ' \u20AC';
  }
  function fmtTime(totalMin) {
    var h = Math.floor(totalMin / 60), m = totalMin % 60;
    if (LANG === 'ko') return h + '\uC2DC ' + m + '\uBD84';
    if (LANG === 'ja') return h + '\u6642' + m + '\u5206';
    if (LANG === 'zh') return h + '\u9EDE' + m + '\u5206';
    if (LANG === 'fr') return h + 'h' + pad2(m);
    return h + ':' + pad2(m);
  }
  function stepOf(v) {
    if (LANG === 'ko') return v < 1000 ? 100 : 500;
    if (LANG === 'ja') return 50;
    if (LANG === 'zh') return 10;
    if (LANG === 'en') return 0.25;
    return 0.50;
  }
  function r2(v) { return Math.round(v * 100) / 100; }
  function roundTo(v, step) { return r2(Math.round(v / step) * step); }

  /* ---------- 동적 문제 생성 : 1단계 ---------- */
  function randDigits(n) {
    var s = '';
    for (var i = 0; i < n; i++) s += String(i === 0 ? randInt(1, 9) : rnd(10));
    return s;
  }
  function genS1() {
    var d1 = randDigits(3), d2 = randDigits(5);
    var cells = shuffle([0, 1, 2, 3, 4, 5]).slice(0, 3);
    var shapes = shuffle(['circle', 'square', 'tri']);
    var posMap = {};
    cells.forEach(function (c, i) { posMap[c] = shapes[i]; });
    return {
      rounds: [
        { type: 'digits', answer: d1, showMs: FAST ? 300 : 3500 },
        { type: 'digits', answer: d2, showMs: FAST ? 400 : 4500 },
        { type: 'pos', answer: cells.slice(), posMap: posMap, showMs: FAST ? 350 : 4000 }
      ]
    };
  }

  /* ---------- 동적 문제 생성 : 2단계 (스트룹) ---------- */
  function genS2() {
    var trials = [];
    var warm = shuffle(COLOR_KEYS).slice(0, 2);
    warm.forEach(function (c) { trials.push({ type: 'warm', target: c, answer: c }); });
    var inks = shuffle(COLOR_KEYS);
    var stroops = [{ type: 'stroop', ink: inks[0], word: inks[0], answer: inks[0], congruent: true }];
    for (var i = 1; i < 4; i++) {
      var ink = inks[i];
      var others = COLOR_KEYS.filter(function (c) { return c !== ink; });
      stroops.push({ type: 'stroop', ink: ink, word: pick(others), answer: ink, congruent: false });
    }
    stroops = shuffle(stroops);
    return { trials: trials.concat(stroops) };
  }

  /* ---------- 동적 문제 생성 : 3단계 ---------- */
  function pricePool(kind) {
    var P = {
      ko: { mult: [500, 800, 1000, 1500, 2000], disc: [5000, 8000, 10000, 12000], chg: [2000, 3000, 4500, 6800], bill: [5000, 10000] },
      ja: { mult: [100, 150, 200, 250, 300], disc: [2000, 4000, 8000, 10000], chg: [500, 800, 1200, 2500], bill: [1000, 5000, 10000] },
      zh: { mult: [20, 30, 40, 50, 60], disc: [400, 800, 1200, 2000], chg: [120, 250, 360, 480], bill: [500, 1000] },
      en: { mult: [0.50, 0.75, 1.00, 1.25, 1.50], disc: [40, 60, 80, 120], chg: [3.40, 6.80, 7.20, 12.40], bill: [5, 10, 20] },
      de: { mult: [0.60, 0.80, 1.00, 1.20, 1.50], disc: [40, 60, 80, 120], chg: [3.40, 6.80, 7.20, 12.40], bill: [5, 10, 20] },
      fr: { mult: [0.60, 0.80, 1.00, 1.20, 1.50], disc: [40, 60, 80, 120], chg: [3.40, 6.80, 7.20, 12.40], bill: [5, 10, 20] },
      es: { mult: [0.60, 0.80, 1.00, 1.20, 1.50], disc: [40, 60, 80, 120], chg: [3.40, 6.80, 7.20, 12.40], bill: [5, 10, 20] }
    };
    return P[LANG][kind];
  }
  function fill(tpl, map) {
    return String(tpl).replace(/\{(\w+)\}/g, function (m, k) { return (k in map) ? map[k] : m; });
  }
  function buildOptions(ansVal, fmtFn, cands) {
    var texts = {}, out = [];
    texts[fmtFn(ansVal)] = ansVal;
    out.push(ansVal);
    var cs = shuffle(cands);
    for (var i = 0; i < cs.length && out.length < 4; i++) {
      var v = cs[i];
      if (v == null || !isFinite(v) || v <= 0) continue;
      if (Math.abs(v - ansVal) < (INT_CUR ? 0.001 : 0.005)) continue;
      var tx = fmtFn(v);
      if (texts.hasOwnProperty(tx)) continue;
      texts[tx] = v; out.push(v);
    }
    var order = shuffle(out);
    var opts = order.map(function (v) { return { val: v, text: fmtFn(v) }; });
    var ans = order.indexOf(ansVal);
    return { opts: opts, ans: ans };
  }
  function genS3() {
    var qs = [];
    var items = shuffle(T.s3.items);

    /* Q1 — 워밍업 : 단가 × 개수 */
    var p1 = pick(pricePool('mult')), n1 = randInt(2, 4);
    var a1 = r2(p1 * n1), st1 = stepOf(a1);
    var q1c = [a1 + st1, a1 - st1, a1 + 2 * st1, a1 - 2 * st1, roundTo(a1 * 1.1, st1), roundTo(a1 * 0.9, st1), r2(p1 + n1), r2(p1 * n1 + p1)];
    var o1 = buildOptions(a1, money, q1c);
    qs.push({
      kind: 0, type: 'mult', ansVal: a1,
      text: fill(T.s3.t.mult, { item: items[0], price: money(p1), n: n1 }),
      why: fill(T.s3.t.why_mult, { price: money(p1), n: n1, ans: money(a1) }),
      opts: o1.opts, ans: o1.ans
    });

    /* Q2 — 응용 : 할인 / 경과 시간 / 거스름돈 중 무작위 */
    var type2 = pick(['discount', 'time', 'change']);
    if (type2 === 'discount') {
      var pd = pick(pricePool('disc')), pct = pick([10, 20, 25, 50]);
      var off = r2(pd * pct / 100), a2 = r2(pd - off), std = stepOf(a2);
      var zhe = (100 - pct) / 10; zhe = (Math.round(zhe * 10) / 10);
      var q2c = [a2 + std, a2 - std, a2 + 2 * std, a2 - 2 * std, roundTo(a2 * 1.1, std), roundTo(a2 * 0.9, std), r2(pd - pct), r2(pd + off)];
      var o2 = buildOptions(a2, money, q2c);
      qs.push({
        kind: 1, type: 'discount', ansVal: a2, meta: { price: pd, pct: pct, off: off },
        text: fill(T.s3.t.discount, { item: items[1], price: money(pd), pct: pct, zhe: zhe }),
        why: fill(T.s3.t.why_discount, { price: money(pd), pct: pct, off: money(off), zhe: zhe, ans: money(a2) }),
        opts: o2.opts, ans: o2.ans
      });
    } else if (type2 === 'time') {
      var h0 = randInt(6, 9), m0 = pick([5, 10, 15, 20, 25, 30, 35]);
      var tr = pick([15, 20, 25, 30, 35, 40, 45, 50]);
      var startMin = h0 * 60 + m0, a2t = startMin + tr;
      var q2t = [a2t + 5, a2t - 5, a2t + 10, a2t - 10, a2t + 15, a2t - 15, a2t + 20, a2t - 20];
      var o2t = buildOptions(a2t, fmtTime, q2t);
      qs.push({
        kind: 1, type: 'time', ansVal: a2t, meta: { h0: h0, m0: m0, travel: tr },
        text: fill(T.s3.t.time, { start: fmtTime(startMin), mins: tr }),
        why: fill(T.s3.t.why_time, { start: fmtTime(startMin), mins: tr, ans: fmtTime(a2t) }),
        opts: o2t.opts, ans: o2t.ans
      });
    } else {
      var pc = pick(pricePool('chg'));
      var bills = pricePool('bill').filter(function (b) { return b > pc; });
      var bill = pick(bills);
      var a2c = r2(bill - pc), stc = stepOf(a2c);
      var q2cc = [a2c + stc, a2c - stc, a2c + 2 * stc, a2c - 2 * stc, roundTo(a2c * 1.1, stc), roundTo(a2c * 0.9, stc), r2(bill + pc), r2(pc)];
      var o2c = buildOptions(a2c, money, q2cc);
      qs.push({
        kind: 1, type: 'change', ansVal: a2c, meta: { price: pc, bill: bill },
        text: fill(T.s3.t.change, { item: items[2], price: money(pc), bill: money(bill) }),
        why: fill(T.s3.t.why_change, { bill: money(bill), price: money(pc), ans: money(a2c) }),
        opts: o2c.opts, ans: o2c.ans
      });
    }

    /* Q3 — 패턴 : 등차 / 증가하는 차 / 2배 / 감소 / 번갈아 더하기 중 무작위 */
    var pat = pick(['arith', 'incr', 'double', 'minus', 'alt']);
    var terms = [], a3, why3, stepInfo = null;
    if (pat === 'arith') {
      var s0 = randInt(1, 12), d = randInt(2, 12);
      for (var i = 0; i < 5; i++) terms.push(s0 + i * d);
      a3 = s0 + 5 * d; stepInfo = d;
      why3 = fill(T.s3.t.why_arith, { step: d, ans: a3 });
    } else if (pat === 'incr') {
      var s1 = randInt(1, 9);
      terms = [s1, s1 + 1, s1 + 3, s1 + 6, s1 + 10];
      a3 = s1 + 15; stepInfo = 5;
      why3 = fill(T.s3.t.why_incr, { ans: a3 });
    } else if (pat === 'double') {
      var s2 = randInt(1, 6);
      terms = [s2, s2 * 2, s2 * 4, s2 * 8];
      a3 = s2 * 16; stepInfo = s2 * 8;
      why3 = fill(T.s3.t.why_double, { ans: a3 });
    } else if (pat === 'minus') {
      var s3 = randInt(50, 99), dm = randInt(3, 8);
      for (var j = 0; j < 5; j++) terms.push(s3 - j * dm);
      a3 = s3 - 5 * dm; stepInfo = dm;
      why3 = fill(T.s3.t.why_minus, { step: dm, ans: a3 });
    } else {
      var s4 = randInt(1, 9), aa = randInt(2, 7), bv = randInt(3, 9); if (bv === aa) bv = aa + 1;
      terms = [s4, s4 + aa, s4 + aa + bv, s4 + 2 * aa + bv, s4 + 2 * aa + 2 * bv];
      a3 = s4 + 3 * aa + 2 * bv; stepInfo = aa;
      why3 = fill(T.s3.t.why_alt, { a: aa, b: bv, ans: a3 });
    }
    var fmtNum = function (v) { return String(Math.round(v)); };
    var q3c = [a3 + 1, a3 - 1, a3 + 2, a3 - 2, a3 + 3, a3 - 3, a3 + stepInfo, a3 - stepInfo, a3 + 4, a3 - 4];
    var o3 = buildOptions(a3, fmtNum, q3c);
    var seqTxt = terms.join(', ') + ', ?';
    qs.push({
      kind: 2, type: 'pattern', pattern: pat, ansVal: a3, meta: { terms: terms, stepInfo: stepInfo },
      text: fill(T.s3.t.pattern, { seq: seqTxt }),
      why: why3,
      opts: o3.opts, ans: o3.ans
    });
    return qs;
  }

  /* ---------- 상태 ---------- */
  var state = {
    phase: 'landing',
    s1: null, s2: null, s3: null,
    rotation: 0,
    startedAt: null
  };
  var lastResult = null;
  var timer = null;
  function clearTimer() { if (timer) { clearTimeout(timer); timer = null; } }
  function later(fn, ms) { clearTimer(); timer = setTimeout(fn, ms); }

  /* ---------- 화면 전환 ---------- */
  function showScreen(name) {
    state.phase = name;
    try { document.body.setAttribute('data-phase', name); } catch (e) { }
    var l = $('#screen-landing'), s = $('#screen-stage'), r = $('#screen-report');
    if (l) l.hidden = (name !== 'landing');
    if (s) s.hidden = (name !== 'stage');
    if (r) r.hidden = (name !== 'report');
  }
  function stepbar(n) {
    var dots = '';
    for (var i = 1; i <= 3; i++) dots += '<span class="step-dot' + (i <= n ? ' is-on' : '') + '"></span>';
    return '<div class="stepbar"><span class="step-dots" aria-hidden="true">' + dots + '</span><span class="step-label">' + esc(T[X_STEP(n)].step) + '</span></div>';
  }
  function X_STEP(n) { return n === 1 ? 's1' : n === 2 ? 's2' : 's3'; }
  function stage() { return $('#stage-content'); }

  /* ================= 1단계 ================= */
  function startTest() {
    clearTimer();
    state.startedAt = Date.now();
    state.s1 = Object.assign(genS1(), { i: 0, sub: 'intro', input: '', scores: [] });
    state.s2 = null; state.s3 = null; lastResult = null;
    showScreen('stage');
    renderS1();
    window.scrollTo(0, 0);
  }
  function renderS1() {
    var s = state.s1, R = s.rounds[s.i];
    var host = stage();
    if (s.sub === 'intro') {
      host.innerHTML =
        '<div class="step-card card" id="s1-intro">' + stepbar(1) +
        '<div class="stage-head"><span class="stage-ico" aria-hidden="true">' + T.s1.ico + '</span><h2 class="stage-title">' + esc(T.s1.introTitle) + '</h2></div>' +
        '<p class="stage-desc">' + esc(T.s1.introDesc) + '</p>' +
        '<button type="button" class="btn btn--big btn--teal" id="btn-s1-ready">' + esc(T.s1.ready) + '</button></div>';
      $('#btn-s1-ready').addEventListener('click', function () { s.sub = 'display'; s.input = ''; renderS1(); });
      return;
    }
    if (s.sub === 'display') {
      var title = T.s1.roundTitle[s.i], sub = T.s1.roundSub[s.i];
      if (R.type === 'digits') {
        host.innerHTML =
          '<div class="step-card card" id="s1-display">' + stepbar(1) +
          '<span class="round-chip">' + esc(fill(T.s1.roundOf, { i: s.i + 1 })) + '</span>' +
          '<h2 class="stage-title">' + esc(title) + '</h2><p class="round-sub">' + esc(sub) + '</p>' +
          '<div class="stim-panel"><div class="stim-digits" id="stim-digits">' + R.answer.split('').join(' ') + '</div>' +
          '<div class="stim-watch">' + esc(T.s1.watching) + '</div>' +
          '<div class="stim-bar is-run" id="stim-bar"><i style="animation-duration:' + R.showMs + 'ms"></i></div></div></div>';
      } else {
        var cellsHtml = '';
        for (var c = 0; c < 6; c++) {
          var sh = R.posMap[c];
          cellsHtml += '<div class="cell is-show" data-cell="' + c + '">' + (sh ? '<span class="shape shape--' + sh + '" aria-hidden="true"></span>' : '') + '</div>';
        }
        host.innerHTML =
          '<div class="step-card card" id="s1-display">' + stepbar(1) +
          '<span class="round-chip">' + esc(fill(T.s1.roundOf, { i: s.i + 1 })) + '</span>' +
          '<h2 class="stage-title">' + esc(title) + '</h2><p class="round-sub">' + esc(sub) + '</p>' +
          '<div class="grid6" id="grid6">' + cellsHtml + '</div>' +
          '<div class="stim-bar is-run" id="stim-bar" style="margin:12px auto 0"><i style="animation-duration:' + R.showMs + 'ms"></i></div>' +
          '<p class="stim-watch" style="text-align:center;color:var(--muted)">' + esc(T.s1.watching) + '</p></div>';
      }
      later(function () { s.sub = 'input'; s.input = []; renderS1(); }, R.showMs);
      return;
    }
    if (s.sub === 'input') {
      if (R.type === 'digits') {
        var slots = '';
        for (var k = 0; k < R.answer.length; k++) {
          var ch = s.input[k] != null ? s.input[k] : '';
          slots += '<div class="slot' + (ch !== '' ? ' is-filled' : '') + '" data-slot="' + k + '">' + ch + '</div>';
        }
        var keys = '';
        for (var d = 1; d <= 9; d++) keys += '<button type="button" class="key" data-digit="' + d + '">' + d + '</button>';
        keys += '<button type="button" class="key" data-digit="0">0</button>';
        host.innerHTML =
          '<div class="step-card card" id="s1-input">' + stepbar(1) +
          '<span class="round-chip">' + esc(fill(T.s1.roundOf, { i: s.i + 1 })) + '</span>' +
          '<h2 class="stage-title">' + esc(T.s1.roundInputTitle[s.i]) + '</h2>' +
          '<div class="slots" id="slots">' + slots + '</div>' +
          '<div class="keypad" id="keypad">' + keys + '</div>' +
          '<div class="keypad-row"><button type="button" class="key key--fn" id="btn-del">' + esc(T.s1.del) + '</button>' +
          '<button type="button" class="key key--fn" id="btn-clear">' + esc(T.s1.clear) + '</button></div></div>';
        $$('#keypad .key').forEach(function (b) {
          b.addEventListener('click', function () {
            if (s.sub !== 'input' || s.input.length >= R.answer.length) return;
            s.input.push(b.getAttribute('data-digit'));
            if (s.input.length >= R.answer.length) { submitDigits(); } else { renderS1(); }
          });
        });
        $('#btn-del').addEventListener('click', function () { if (s.sub === 'input' && s.input.length) { s.input.pop(); renderS1(); } });
        $('#btn-clear').addEventListener('click', function () { if (s.sub === 'input') { s.input = []; renderS1(); } });
      } else {
        var gh = '';
        for (var c2 = 0; c2 < 6; c2++) {
          var idx = s.input.indexOf(c2);
          gh += '<div class="cell' + (idx >= 0 ? ' is-picked' : '') + '" data-cell="' + c2 + '">' + (idx >= 0 ? '<span class="pick-dot">' + (idx + 1) + '</span>' : '') + '</div>';
        }
        host.innerHTML =
          '<div class="step-card card" id="s1-input">' + stepbar(1) +
          '<span class="round-chip">' + esc(fill(T.s1.roundOf, { i: s.i + 1 })) + '</span>' +
          '<h2 class="stage-title">' + esc(T.s1.roundInputTitle[s.i]) + '</h2>' +
          '<div class="grid6" id="grid6">' + gh + '</div>' +
          '<div class="keypad-row"><button type="button" class="key key--fn" id="btn-clear">' + esc(T.s1.clear) + '</button></div></div>';
        $$('#grid6 .cell').forEach(function (cell) {
          cell.addEventListener('click', function () {
            if (s.sub !== 'input') return;
            var c3 = parseInt(cell.getAttribute('data-cell'), 10);
            var at = s.input.indexOf(c3);
            if (at >= 0) s.input.splice(at, 1);
            else if (s.input.length < 3) s.input.push(c3);
            if (s.input.length >= 3) { submitPos(); } else { renderS1(); }
          });
        });
        $('#btn-clear').addEventListener('click', function () { if (s.sub === 'input') { s.input = []; renderS1(); } });
      }
      return;
    }
    if (s.sub === 'feedback') {
      var sc = s.scores[s.scores.length - 1], ico, main;
      if (R.type === 'digits') {
        ico = sc.correct === sc.total ? '🎯' : '🧠';
        main = fill(T.s1.fbMem, { ans: sc.ans, mine: sc.mine || '—' });
      } else {
        ico = sc.correct === 3 ? '🎯' : '🧠';
        main = fill(T.s1.fbPos, { n: sc.correct });
      }
      host.innerHTML =
        '<div class="fb-card card" id="s1-feedback">' + stepbar(1) +
        '<div class="fb-ico" aria-hidden="true">' + ico + '</div>' +
        '<h2 class="fb-title">' + esc(T.s1.fbTitle[s.i]) + '</h2>' +
        '<p class="fb-main">' + esc(fill(T.s1.fbCorrect, { n: sc.correct })) + '</p>' +
        '<p class="fb-sub">' + esc(main) + '</p>' +
        '<button type="button" class="btn btn--big" id="btn-s1-next">' + esc(T.s1.next[s.i]) + '</button></div>';
      $('#btn-s1-next').addEventListener('click', function () {
        if (s.i < 2) { s.i += 1; s.sub = 'display'; s.input = []; renderS1(); window.scrollTo(0, 0); }
        else startS2();
      });
      return;
    }
  }
  function submitDigits() {
    var s = state.s1, R = s.rounds[s.i];
    var mine = s.input.join('');
    var correct = 0;
    for (var i = 0; i < R.answer.length; i++) if (mine[i] === R.answer[i]) correct++;
    s.scores.push({ correct: correct, total: R.answer.length, mine: mine, ans: R.answer });
    s.sub = 'feedback';
    renderS1();
  }
  function submitPos() {
    var s = state.s1, R = s.rounds[s.i];
    var correct = 0;
    s.input.forEach(function (c) { if (R.answer.indexOf(c) >= 0) correct++; });
    s.scores.push({ correct: correct, total: 3, mine: s.input.join(','), ans: R.answer.join(',') });
    s.sub = 'feedback';
    renderS1();
  }

  /* ================= 2단계 ================= */
  function startS2() {
    clearTimer();
    state.s2 = Object.assign(genS2(), { i: 0, results: [], sub: 'intro', locked: false, t0: 0 });
    showScreen('stage');
    renderS2();
    window.scrollTo(0, 0);
  }
  function renderS2() {
    var s = state.s2, host = stage();
    if (s.sub === 'intro') {
      host.innerHTML =
        '<div class="step-card card" id="s2-intro">' + stepbar(2) +
        '<div class="stage-head"><span class="stage-ico" aria-hidden="true">' + T.s2.ico + '</span><h2 class="stage-title">' + esc(T.s2.introTitle) + '</h2></div>' +
        '<p class="stage-desc">' + esc(T.s2.introDesc) + '</p>' +
        '<button type="button" class="btn btn--big btn--teal" id="btn-s2-ready">' + esc(T.s2.ready) + '</button></div>';
      $('#btn-s2-ready').addEventListener('click', function () { s.sub = 'trial'; s.i = 0; s.locked = false; renderS2(); });
      return;
    }
    if (s.sub === 'trial') {
      var tr = s.trials[s.i];
      var isWarm = tr.type === 'warm';
      var prompt = isWarm ? fill(T.s2.prompt, { c: T.s2.colors[tr.target] }) : T.s2.stroop;
      var stim = isWarm
        ? '<span style="color:' + COLOR_HEX[tr.target] + '">●</span>'
        : '<span style="color:' + COLOR_HEX[tr.ink] + '">' + esc(T.s2.colors[tr.word]) + '</span>';
      var btns = COLOR_KEYS.map(function (c) {
        return '<button type="button" class="cbtn cbtn--' + c + '" data-color="' + c + '">' + esc(T.s2.colors[c]) + '</button>';
      }).join('');
      host.innerHTML =
        '<div class="step-card card" id="s2-trial" data-trial="' + s.i + '">' + stepbar(2) +
        '<div class="rx-head"><span class="round-chip" style="margin:0">' + esc(isWarm ? T.s2.partWarm : T.s2.partStroop) + '</span>' +
        '<span class="rx-trial">' + esc(fill(T.s2.trialOf, { i: s.i + 1 })) + '</span></div>' +
        '<p class="rx-prompt" id="rx-prompt">' + esc(prompt) + '</p>' +
        '<div class="stim-word" id="stim-word">' + stim + '</div>' +
        '<div class="colorgrid" id="colorgrid">' + btns + '</div>' +
        '<div class="react-fb" id="react-fb" aria-live="polite"></div></div>';
      s.locked = false;
      s.t0 = performance.now();
      var t0 = s.t0;
      requestAnimationFrame(function () { t0 = performance.now(); s.t0 = t0; });
      $$('#colorgrid .cbtn').forEach(function (b) {
        b.addEventListener('click', function () {
          if (s.locked) return;
          s.locked = true;
          var choice = b.getAttribute('data-color');
          var rt = Math.max(1, Math.round(performance.now() - s.t0));
          var correct = (choice === tr.answer);
          s.results.push({ rt: rt, correct: correct, choice: choice, answer: tr.answer, type: tr.type });
          $$('#colorgrid .cbtn').forEach(function (x) {
            var cx = x.getAttribute('data-color');
            if (cx === tr.answer) x.classList.add('is-correct');
            else if (cx === choice) x.classList.add('is-wrong');
            else x.classList.add('is-dim');
            x.disabled = true;
          });
          var fb = $('#react-fb');
          fb.textContent = correct ? T.s2.good : T.s2.bad;
          fb.className = 'react-fb ' + (correct ? 'is-good' : 'is-bad');
          later(function () {
            if (s.i < s.trials.length - 1) { s.i += 1; s.locked = false; renderS2(); }
            else { s.sub = 'summary'; renderS2(); }
          }, FAST ? 70 : 650);
        });
      });
      return;
    }
    if (s.sub === 'summary') {
      var res = s.results;
      var acc = Math.round(res.filter(function (r) { return r.correct; }).length / res.length * 100);
      var av = avgReaction(res);
      host.innerHTML =
        '<div class="fb-card card" id="s2-summary">' + stepbar(2) +
        '<div class="fb-ico" aria-hidden="true">⚡</div>' +
        '<h2 class="fb-title">' + esc(T.s2.fbTitle) + '</h2>' +
        '<p class="fb-main">' + esc(fill(T.s2.fbLine, { acc: acc, ms: av })) + '</p>' +
        '<button type="button" class="btn btn--big" id="btn-s2-next">' + esc(T.s2.next) + '</button></div>';
      $('#btn-s2-next').addEventListener('click', startS3);
      return;
    }
  }
  function avgReaction(res) {
    if (!res || !res.length) return 0;
    var good = res.filter(function (r) { return r.correct; });
    var pool = good.length ? good : res;
    var sum = pool.reduce(function (a, r) { return a + r.rt; }, 0);
    return Math.round(sum / pool.length);
  }

  /* ================= 3단계 ================= */
  function startS3() {
    clearTimer();
    state.s3 = { qs: genS3(), i: 0, results: [], sub: 'intro', locked: false };
    showScreen('stage');
    renderS3();
    window.scrollTo(0, 0);
  }
  function renderS3() {
    var s = state.s3, host = stage();
    if (s.sub === 'intro') {
      host.innerHTML =
        '<div class="step-card card" id="s3-intro">' + stepbar(3) +
        '<div class="stage-head"><span class="stage-ico" aria-hidden="true">' + T.s3.ico + '</span><h2 class="stage-title">' + esc(T.s3.introTitle) + '</h2></div>' +
        '<p class="stage-desc">' + esc(T.s3.introDesc) + '</p>' +
        '<button type="button" class="btn btn--big btn--teal" id="btn-s3-ready">' + esc(T.s3.ready) + '</button></div>';
      $('#btn-s3-ready').addEventListener('click', function () { s.sub = 'q'; s.i = 0; s.locked = false; renderS3(); });
      return;
    }
    if (s.sub === 'q') {
      var q = s.qs[s.i];
      var opts = q.opts.map(function (o, i) {
        return '<button type="button" class="opt" data-opt="' + i + '">' + esc(o.text) + '</button>';
      }).join('');
      host.innerHTML =
        '<div class="step-card card" id="s3-q" data-q="' + s.i + '">' + stepbar(3) +
        '<div class="rx-head"><span class="qkind" style="margin:0">' + esc(T.s3.kinds[q.kind]) + '</span>' +
        '<span class="rx-trial">' + esc(fill(T.s3.qOf, { i: s.i + 1 })) + '</span></div>' +
        '<p class="qtext" id="qtext">' + esc(q.text) + '</p>' +
        '<div class="qopts" id="qopts">' + opts + '</div>' +
        '<div class="explain" id="explain" hidden></div>' +
        '<button type="button" class="btn btn--big" id="btn-q-next" hidden></button></div>';
      s.locked = false;
      $$('#qopts .opt').forEach(function (b) {
        b.addEventListener('click', function () {
          if (s.locked) return;
          s.locked = true;
          var choice = parseInt(b.getAttribute('data-opt'), 10);
          var correct = (choice === q.ans);
          s.results.push({ correct: correct, choice: choice });
          $$('#qopts .opt').forEach(function (x, i) {
            x.disabled = true;
            if (i === q.ans) x.classList.add('is-correct');
            else if (i === choice) x.classList.add('is-wrong');
            else x.classList.add('is-dim');
          });
          var ex = $('#explain');
          ex.hidden = false;
          ex.className = 'explain' + (correct ? '' : ' is-wrong');
          ex.innerHTML = '<b>' + esc(correct ? T.s3.correct : T.s3.wrong) + '</b> · ' + esc(T.s3.whyLabel) + ': ' + esc(q.why);
          var nb = $('#btn-q-next');
          nb.hidden = false;
          nb.textContent = s.i < 2 ? T.s3.next : T.s3.seeResult;
          nb.addEventListener('click', function () {
            if (s.i < 2) { s.i += 1; s.locked = false; renderS3(); window.scrollTo(0, 0); }
            else finish();
          });
        });
      });
      return;
    }
  }

  function finish() {
    clearTimer();
    lastResult = computeResult();
    renderReport();
    showScreen('report');
    try { window.scrollTo(0, 0); } catch (e) { }
  }

  /* ================= 결과 계산 ================= */
  function rtScore(avg) {
    if (avg <= 500) return 100;
    if (avg <= 1500) return Math.round(100 - (avg - 500) * 0.06);
    return Math.max(20, Math.round(40 - (avg - 1500) * 0.04));
  }
  function bandOf(score) { return score < 55 ? 'low' : score < 80 ? 'mid' : 'high'; }
  function computeResult() {
    var memCorrect = 0;
    state.s1.scores.forEach(function (r) { memCorrect += r.correct; });
    var memScore = Math.round(memCorrect / MEM_TOTAL * 100);
    var res = state.s2.results;
    var acc = res.length ? Math.round(res.filter(function (r) { return r.correct; }).length / res.length * 100) : 0;
    var avgRt = avgReaction(res);
    var reaScore = Math.max(0, Math.min(100, Math.round(0.6 * rtScore(avgRt) + 0.4 * acc)));
    var logCorrect = state.s3.results.filter(function (r) { return r.correct; }).length;
    var logScore = Math.round(logCorrect / 3 * 100);
    var total = Math.round(0.4 * memScore + 0.3 * reaScore + 0.3 * logScore);
    total = Math.max(0, Math.min(100, total));
    var brainAge = Math.max(20, Math.min(80, Math.round(20 + (100 - total) * 0.55)));
    var topPct = Math.max(2, Math.min(95, Math.round(2 + (100 - total) * 0.95)));
    var doms = [
      { key: 'memory', label: T.result.domains.memory, score: memScore },
      { key: 'speed', label: T.result.domains.speed, score: reaScore },
      { key: 'logic', label: T.result.domains.logic, score: logScore }
    ];
    var order = doms.slice().sort(function (a, b) { return a.score - b.score; });
    return {
      memCorrect: memCorrect, memScore: memScore, acc: acc, avgRt: avgRt, reaScore: reaScore,
      logCorrect: logCorrect, logScore: logScore, total: total, brainAge: brainAge, topPct: topPct,
      domains: doms, order: order, rotation: state.rotation
    };
  }
  function summaryKey(age) { return age <= 29 ? 'b20' : age <= 39 ? 'b30' : age <= 49 ? 'b40' : age <= 59 ? 'b50' : 'b60'; }

  /* ---------- SVG 그래프 ---------- */
  function radarSvg(doms) {
    var cx = 145, cy = 130, R = 86;
    function pt(deg, r) { var a = deg * Math.PI / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }
    var angles = [-90, 150, 30];
    var grid = '';
    [0.25, 0.5, 0.75, 1].forEach(function (f) {
      var p = angles.map(function (a) { return pt(a, R * f).map(function (v) { return v.toFixed(1); }).join(','); }).join(' ');
      grid += '<polygon points="' + p + '" fill="none" stroke="var(--line2)" stroke-width="1"' + (f === 1 ? ' opacity=".9"' : ' opacity=".55"') + '/>';
    });
    var axes = angles.map(function (a) { var p = pt(a, R); return '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '" stroke="var(--line2)" stroke-width="1" opacity=".7"/>'; }).join('');
    var dpts = doms.map(function (d, i) {
      var p = pt(angles[i], Math.max(4, R * d.score / 100));
      return [p[0], p[1]];
    });
    var poly = dpts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
    var dots = dpts.map(function (p) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="5" fill="var(--teal)" stroke="#fff" stroke-width="1.5"/>'; }).join('');
    var labs = [
      { x: cx, y: cy - R - 12, anchor: 'middle', t: doms[0].label },
      { x: cx - 86, y: cy + R * 0.5 + 30, anchor: 'middle', t: doms[1].label },
      { x: cx + 86, y: cy + R * 0.5 + 30, anchor: 'middle', t: doms[2].label }
    ].map(function (l) {
      return '<text x="' + l.x + '" y="' + l.y + '" text-anchor="' + l.anchor + '" class="rd-lab" font-size="13.5" font-weight="800" fill="var(--ink)">' + esc(l.t) + '</text>';
    }).join('');
    return '<svg viewBox="0 0 290 232" role="img" aria-label="' + esc(T.result.radarTitle) + '" xmlns="http://www.w3.org/2000/svg">' +
      grid + axes +
      '<polygon points="' + poly + '" fill="var(--teal)" fill-opacity=".28" stroke="var(--teal)" stroke-width="2.5" stroke-linejoin="round"/>' +
      dots + labs + '</svg>';
  }
  function barsSvg(doms) {
    var rows = '';
    doms.forEach(function (d, i) {
      var y = 10 + i * 52;
      var w = Math.max(3, Math.round(190 * d.score / 100));
      rows += '<text x="0" y="' + (y + 27) + '" font-size="14" font-weight="800" fill="var(--ink)">' + esc(d.label) + '</text>' +
        '<rect x="104" y="' + (y + 8) + '" width="190" height="26" rx="7" fill="var(--line2)" opacity=".38"/>' +
        '<rect x="104" y="' + (y + 8) + '" width="' + w + '" height="26" rx="7" fill="var(--teal)"/>' +
        '<text x="304" y="' + (y + 27) + '" font-size="15.5" font-weight="900" fill="var(--ink)">' + d.score + '</text>';
    });
    return '<svg viewBox="0 0 350 168" role="img" aria-label="' + esc(T.result.barsTitle) + '" xmlns="http://www.w3.org/2000/svg">' + rows + '</svg>';
  }

  /* ---------- 리포트 렌더 ---------- */
  function rxCard(dom, idx, balanced) {
    var band = bandOf(dom.score);
    var rx = T.result.rx[dom.key][band];
    var map = { mem: lastResult.memCorrect, ms: lastResult.avgRt, acc: lastResult.acc, log: lastResult.logCorrect };
    var cls = 'rx-card' + (!balanced && idx === 0 ? ' is-weak' : !balanced && idx === 2 ? ' is-strong' : '');
    var tag = balanced ? (idx === 1 ? T.result.midTag : T.result.balTag) : (idx === 0 ? T.result.weakTag : idx === 2 ? T.result.strongTag : T.result.midTag);
    return '<article class="' + cls + '" data-domain="' + dom.key + '" data-band="' + band + '">' +
      '<div class="rx-head"><span class="rx-num">' + esc(T.result.rxNum[idx]) + '</span>' +
      '<span class="rx-domain">' + esc(dom.label) + '</span><span class="rx-score">' + dom.score + '</span>' +
      '<span class="rx-tag">' + esc(tag) + '</span></div>' +
      '<h4 class="rx-title">' + esc(fill(rx.t, map)) + '</h4>' +
      '<div class="rx-block"><span class="rx-label">' + esc(T.result.measured) + '</span><p class="rx-text">' + esc(fill(rx.why, map)) + '</p></div>' +
      '<div class="rx-block"><span class="rx-label">' + esc(T.result.doToday) + '</span><p class="rx-text rx-text--do">' + esc(fill(rx.how, map)) + '</p></div>' +
      '</article>';
  }
  function shareText() {
    var r = lastResult;
    if (!r) return '';
    var url = CFG.siteBase + '/' + LANG + '/';
    return fill(T.share.text, { age: r.brainAge, top: r.topPct, m: r.memScore, s: r.reaScore, l: r.logScore, url: url });
  }
  function renderReport() {
    var r = lastResult;
    var rotKey = 'brainage_rot_v1';
    var rot = 0;
    try { rot = parseInt(localStorage.getItem(rotKey) || '0', 10) || 0; } catch (e) { rot = 0; }
    state.rotation = ((rot % 3) + 3) % 3;
    r.rotation = state.rotation;
    try { localStorage.setItem(rotKey, String((rot + 1) % 3)); } catch (e) { }
    try { localStorage.setItem('brainage_last_v1', JSON.stringify({ age: r.brainAge, top: r.topPct, t: Date.now() })); } catch (e) { }

    var L = CFG.links[LANG];
    var detail = '<span>' + esc(fill(T.result.detail.memory, { mem: r.memCorrect })) + '</span>' +
      '<span>' + esc(fill(T.result.detail.speed, { ms: r.avgRt, acc: r.acc })) + '</span>' +
      '<span>' + esc(fill(T.result.detail.logic, { log: r.logCorrect })) + '</span>';

    var rxBalanced = (r.order[2].score - r.order[0].score) <= 5;
    var rxHtml = r.order.map(function (d, i) { return rxCard(d, i, rxBalanced); }).join('');

    var cards = [
      { rank: 0, key: 'games', ico: T.rec.games.ico, name: T.rec.games.title, desc: T.rec.games.desc,
        links: [{ href: L.play, text: T.rec.games.cta, primary: true }, { href: L.book, text: T.rec.games.bookCta, primary: false }] },
      { rank: 1, key: 'fortune', ico: T.rec.fortune.ico, name: T.rec.fortune.title, desc: T.rec.fortune.desc,
        links: [{ href: L.fortune, text: T.rec.fortune.cta, primary: true }] },
      { rank: 2, key: 'money', ico: T.rec.money.ico, name: T.rec.money.title, desc: T.rec.money.desc,
        links: [{ href: L.money, text: T.rec.money.cta, primary: true }] }
    ];
    var orderIdx = [0, 1, 2].map(function (i) { return (i + state.rotation) % 3; });
    var recHtml = orderIdx.map(function (ci) {
      var c = cards[ci];
      var acts = c.links.map(function (l) {
        return '<a class="rec-cta' + (l.primary ? '' : ' rec-cta--ghost') + '" href="' + esc(l.href) + '" target="_blank" rel="noopener">' + esc(l.text) + '</a>';
      }).join('');
      return '<article class="rec-card" data-rank="' + (c.rank + 1) + '" data-key="' + c.key + '">' +
        '<span class="rec-rank">' + esc(T.rec.ranks[c.rank]) + '</span>' +
        '<div class="rec-head"><span class="rec-ico" aria-hidden="true">' + c.ico + '</span><h4 class="rec-name">' + esc(c.name) + '</h4></div>' +
        '<p class="rec-desc">' + esc(c.desc) + '</p><div class="rec-actions">' + acts + '</div></article>';
    }).join('');

    var sumKey = summaryKey(r.brainAge);
    var html =
      '<div class="result-card card" id="result-card">' +
      '<span class="result-kicker">' + esc(T.result.kicker) + '</span>' +
      '<h2 class="result-title">' + esc(T.result.title) + '</h2>' +
      '<div class="age-row"><span class="age-num" id="age-num">' + r.brainAge + '</span><span class="age-unit">' + esc(T.result.unit) + '</span></div>' +
      '<div class="top-chip" id="top-chip">' + esc(fill(T.result.topFmt, { p: r.topPct })) + '</div>' +
      '<p class="result-summary" id="result-summary">' + esc(T.result.summary[sumKey]) + '</p>' +
      '<p class="age-note">' + esc(T.result.ageNote) + '</p></div>' +

      '<section class="sec" id="sec-charts">' +
      '<h3 class="sec__h"><span class="dot"></span>' + esc(T.result.radarTitle) + '</h3>' +
      '<div class="charts">' +
      '<div class="chart-box chart-radar"><p class="chart-cap">' + esc(T.result.radarTitle) + '</p>' + radarSvg(r.domains) + '</div>' +
      '<div class="chart-box chart-bars"><p class="chart-cap">' + esc(T.result.barsTitle) + '</p>' + barsSvg(r.domains) + '</div>' +
      '</div><p class="detail-line" id="detail-line">' + detail + '</p></section>' +

      '<section class="sec" id="sec-rx">' +
      '<h3 class="sec__h"><span class="dot"></span>' + esc(T.result.rxTitle) + '</h3>' +
      '<p class="sec__sub">' + esc(T.result.rxSub) + '</p>' + rxHtml + '</section>' +

      '<section class="sec share-box" id="sec-share">' +
      '<h3 class="sec__h"><span class="dot"></span>' + esc(T.share.title) + '</h3>' +
      '<p class="share-lab">' + esc(T.share.previewLabel) + '</p>' +
      '<p class="share-preview" id="share-preview">' + esc(shareText()) + '</p>' +
      '<button type="button" class="btn btn--big btn--gold" id="btn-share" style="margin-top:12px">' + esc(T.share.btn) + '</button>' +
      '<p class="share-toast" id="share-toast" aria-live="polite"></p></section>' +

      '<div class="challenge-card" id="challenge-card">' +
      '<h3>' + esc(T.challenge.title) + '</h3><p>' + esc(T.challenge.desc) + '</p>' +
      '<a class="btn btn--big" href="' + esc(L.play) + '" rel="noopener" id="btn-challenge">' + esc(T.challenge.btn) + '</a>' +
      '<span class="ch-note">' + esc(T.challenge.note) + '</span></div>' +

      '<aside class="adbox" id="adbox-rec" aria-label="' + esc(T.rec.title) + '">' +
      '<span class="adbox__label" id="rec-label">' + esc(T.ad.recLabel) + '</span>' +
      '<h3 class="rec-title">' + esc(T.rec.title) + '</h3>' +
      '<div class="rec-list" id="rec-list">' + recHtml + '</div></aside>' +

      '<div class="actions-row"><button type="button" class="btn btn--ghost" id="btn-retake">' + esc(T.result.retake) + '</button></div>' +
      '<p class="med-note">' + esc(T.result.medNote) + '</p>';

    $('#report').innerHTML = html;
    $('#btn-share').addEventListener('click', doShare);
    $('#btn-retake').addEventListener('click', startTest);
    try { if (window.KPG5 && KPG5.mountShare) KPG5.mountShare($('#report'), { kind: 'brain', age: r.brainAge, top: r.topPct }); } catch (eS5) {}
  }

  /* ---------- 공유(복사) ---------- */
  function doShare() {
    var text = shareText();
    var toast = $('#share-toast'), btn = $('#btn-share');
    if (!toast || !btn) return;
    function ok() { toast.textContent = T.share.copied; btn.textContent = T.share.again; }
    function fail() { toast.textContent = T.share.failed; }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(ok, function () { legacyCopy(text) ? ok() : fail(); });
      } else {
        legacyCopy(text) ? ok() : fail();
      }
    } catch (e) { legacyCopy(text) ? ok() : fail(); }
  }
  function legacyCopy(text) {
    try {
      var ta = doc.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.left = '-9999px'; doc.body.appendChild(ta);
      ta.select(); ta.setSelectionRange(0, text.length);
      var done = doc.execCommand('copy'); doc.body.removeChild(ta); return !!done;
    } catch (e) { return false; }
  }

  /* ---------- 광고 ---------- */
  /* 2026-12-24 (#70116) — 무광고 판정: 회원 무광고 구독(korenart_member_v1.ad_free / ad_free_until)·24h 체험·앱 모드 포함 */
  function isAdFreeNow() {
    try {
      if (g.KNAdFree && g.KNAdFree.isAdFree()) return true;
      if (g.KP_AD_FREE === true) return true;
      if (localStorage.getItem('knplay_adfree_v1') === '1' || localStorage.getItem('korenart_adfree_v1') === '1') return true;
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
  function hideBrainAdBox() {
    var bx = $('#adbox-top'); if (bx) bx.style.display = 'none';
    var h = $('#ad-top'); if (h) { h.setAttribute('data-mz-state', 'collapsed'); h.style.display = 'none'; try { h.innerHTML = ''; } catch (e) { } }
  }
  try {
    doc.addEventListener('km:member', function () { try { if (isAdFreeNow()) hideBrainAdBox(); } catch (e) { } });
    g.addEventListener('storage', function (ev) { if (ev && /adfree|member|ad_free/i.test(ev.key || '') && isAdFreeNow()) hideBrainAdBox(); });
  } catch (eL) { }
  function renderAds() {
    var host = $('#ad-top');
    if (!host) return;
    /* 2026-12-24 (#70116) — 무광고 구독자·체험·미승인: '광고' 박스(#adbox-top)째 숨긴다(placeholder 0) */
    if (g.BRAIN_NO_ADS || isAdFreeNow()) { hideBrainAdBox(); return; }
    var ads = CFG.adsense || {};
    if (!ads.client || !ads.slot) { hideBrainAdBox(); return; }
    var bx0 = $('#adbox-top'); if (bx0) bx0.style.display = '';
    host.style.display = '';
    host.setAttribute('data-mz-state', 'pending');
    host.innerHTML = '<div class="adbox__ph" id="ad-ph">' + esc(T.ad.topPh) + '</div>' +
      '<ins class="adsbygoogle" style="display:block;width:100%" data-ad-client="' + esc(ads.client) + '" data-ad-slot="' + esc(ads.slot) + '" data-ad-format="horizontal" data-full-width-responsive="false"></ins>';
    if (!doc.querySelector('script[data-ba-ads="1"]')) {
      var s = doc.createElement('script'); s.async = true; s.setAttribute('data-ba-ads', '1');
      s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(ads.client);
      s.crossOrigin = 'anonymous'; doc.head.appendChild(s);
    }
    try { (g.adsbygoogle = g.adsbygoogle || []).push({}); } catch (e) { }
    /* 2026-12-24 (#70116) — 규칙 #34: unfilled 즉시 / 9초까지 안 채워지면 광고 박스까지 접는다 */
    var ins = host.querySelector('ins');
    try {
      if (ins) {
        var moA = new MutationObserver(function () {
          var stA = ins.getAttribute('data-ad-status');
          if (stA === 'filled') { host.setAttribute('data-mz-state', 'filled'); try { moA.disconnect(); } catch (e0) { } }
          else if (stA === 'unfilled') { hideBrainAdBox(); try { moA.disconnect(); } catch (e1) { } }
        });
        moA.observe(ins, { attributes: true, attributeFilter: ['data-ad-status'] });
      }
    } catch (eM) { }
    setTimeout(function () {
      var i2 = host.querySelector('ins');
      var ph = doc.getElementById('ad-ph');
      if (i2 && (i2.getAttribute('data-ad-status') === 'filled' || i2.offsetHeight > 12)) { host.setAttribute('data-mz-state', 'filled'); if (ph) ph.hidden = true; }
      else hideBrainAdBox();
    }, 9000);
  }

  /* ---------- 초기화 ---------- */
  function initChrome() {
    var btn = $('#btn-start');
    if (btn) btn.addEventListener('click', startTest);
    var tb = $('#themebtn');
    if (tb) {
      var saved = null; try { saved = localStorage.getItem('brainage_theme_v1'); } catch (e) { }
      if (saved === 'dark' || saved === 'light') doc.documentElement.setAttribute('data-theme', saved);
      tb.addEventListener('click', function () {
        var cur = doc.documentElement.getAttribute('data-theme');
        var isDark = cur ? cur === 'dark' : (g.matchMedia && g.matchMedia('(prefers-color-scheme: dark)').matches);
        var next = isDark ? 'light' : 'dark';
        doc.documentElement.setAttribute('data-theme', next);
        try { localStorage.setItem('brainage_theme_v1', next); } catch (e) { }
      });
    }
    var top = $('#toTop');
    if (top) top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  g.__brainAge = {
    get state() { return state; },
    get result() { return lastResult; },
    computeResult: computeResult,
    shareText: shareText,
    genS1: genS1, genS2: genS2, genS3: genS3,
    startTest: startTest,
    /* 뒤로가기 종료 확인 가드(exit-guard.js)용: 검사/결과 화면에서 시작 화면으로 되돌리기 */
    toLanding: function () { clearTimer(); showScreen('landing'); try { window.scrollTo(0, 0); } catch (e) { } },
    T: T, CFG: CFG, LANG: LANG, FAST: FAST
  };

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', function () { initChrome(); renderAds(); });
  else { initChrome(); renderAds(); }
})();
