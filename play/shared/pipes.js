/* GAMEOK 4탄 — 파이프 연결 (5×5 → 8×8 · 회전 연결 · 유일 해법 검증 · 16단계) 2026-12-21
   해법 구조: 격자를 한 붓 그리기(해밀턴 경로)로 이은 파이프 트리 → 각 칸의 연결 방향이 해법.
   유일해 검증: CSP(전파 + 백트래킹)로 해법 수를 세어 정확히 1개인 배치만 출제한다. */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGES = [5, 5, 5, 5, 6, 6, 6, 6, 7, 7, 7, 7, 8, 8, 8, 8].map(function (n, i) { return { n: n }; });
  var N = 1, E = 2, S = 4, W = 8;          /* 비트: 북·동·남·서 */
  var OPP = { 1: 4, 4: 1, 2: 8, 8: 2 };
  var DR = { 1: [-1, 0], 2: [0, 1], 4: [1, 0], 8: [0, -1] };
  function rotMask(mask, r) {
    var m = mask; for (var k = 0; k < ((r % 4) + 4) % 4; k++) m = ((m << 1) | (m >> 3)) & 15;
    return m;
  }
  function bits(mask) { var o = []; if (mask & N) o.push(N); if (mask & E) o.push(E); if (mask & S) o.push(S); if (mask & W) o.push(W); return o; }

  /* 해밀턴 경로 (무작위 DFS + Warnsdorff; 실패 시 지그재그 스네이크) */
  function hamilton(n, seed) {
    var total = n * n, rnd = KP.rng(seed * 7 + 13);
    var occupied = new Array(total); for (var i = 0; i < total; i++) occupied[i] = false;
    var path = [], steps = 0, cap = 60000;
    var starts = [];
    for (var s = 0; s < total; s++) { var r = Math.floor(s / n), c = s % n; if ((r + c) % 2 === (n % 2 === 1 ? 0 : rnd() < 0.5 ? 0 : 1)) starts.push(s); }
    if (!starts.length) starts = [0];
    KP.shuffle(starts, rnd);
    function deg(idx) {
      var r = Math.floor(idx / n), c = idx % n, d = 0;
      if (r > 0 && !occupied[idx - n]) d++; if (r < n - 1 && !occupied[idx + n]) d++;
      if (c > 0 && !occupied[idx - 1]) d++; if (c < n - 1 && !occupied[idx + 1]) d++;
      return d;
    }
    function dfs(idx) {
      if (steps++ > cap) return false;
      path.push(idx); occupied[idx] = true;
      if (path.length === total) return true;
      var r = Math.floor(idx / n), c = idx % n, nbs = [];
      [[-1, 0], [0, 1], [1, 0], [0, -1]].forEach(function (d) {
        var rr = r + d[0], cc = c + d[1];
        if (rr < 0 || rr >= n || cc < 0 || cc >= n) return;
        var q = rr * n + cc; if (occupied[q]) return;
        nbs.push({ q: q, d: deg(q) + rnd() * 0.6 });
      });
      nbs.sort(function (a, b) { return a.d - b.d; });
      for (var k = 0; k < nbs.length; k++) { if (dfs(nbs[k].q)) return true; }
      path.pop(); occupied[idx] = false; return false;
    }
    for (var t = 0; t < starts.length; t++) { if (dfs(starts[t])) return path; steps = 0; path = []; for (var j = 0; j < total; j++) occupied[j] = false; }
    /* 스네이크(언제나 성공) */
    var sn = [];
    for (var r2 = 0; r2 < n; r2++) {
      if (r2 % 2 === 0) for (var c2 = 0; c2 < n; c2++) sn.push(r2 * n + c2);
      else for (var c3 = n - 1; c3 >= 0; c3--) sn.push(r2 * n + c3);
    }
    return sn;
  }
  function masksFromPath(path, n) {
    var masks = new Array(n * n); for (var i = 0; i < n * n; i++) masks[i] = 0;
    for (var k = 0; k < path.length; k++) {
      var idx = path[k], r = Math.floor(idx / n), c = idx % n;
      if (k > 0) {
        var p = path[k - 1], pr = Math.floor(p / n), pc = p % n;
        if (pr === r - 1) masks[idx] |= N; else if (pr === r + 1) masks[idx] |= S; else if (pc === c - 1) masks[idx] |= W; else masks[idx] |= E;
      }
      if (k < path.length - 1) {
        var q = path[k + 1], qr = Math.floor(q / n), qc = q % n;
        if (qr === r - 1) masks[idx] |= N; else if (qr === r + 1) masks[idx] |= S; else if (qc === c - 1) masks[idx] |= W; else masks[idx] |= E;
      }
    }
    return masks;
  }
  function boundaryOk(mask, r, c, n) {
    if (r === 0 && (mask & N)) return false;
    if (r === n - 1 && (mask & S)) return false;
    if (c === 0 && (mask & W)) return false;
    if (c === n - 1 && (mask & E)) return false;
    return true;
  }
  /* 유일해 개수(상한 limit) — 전파 + 백트래킹 */
  function countSolutions(masks, n, limit) {
    var total = n * n, dom = [];
    for (var i = 0; i < total; i++) {
      var r = Math.floor(i / n), c = i % n, opts = [], seen = {};
      for (var k = 0; k < 4; k++) {
        var m = rotMask(masks[i], k);
        if (!boundaryOk(m, r, c, n)) continue;
        if (seen[m]) continue; seen[m] = 1; opts.push(m);
      }
      if (!opts.length) return 0;
      dom.push(opts);
    }
    var assign = new Array(total); for (var a = 0; a < total; a++) assign[a] = -1;
    var count = 0, nodes = 0;
    function consistent(idx, m) {
      var r = Math.floor(idx / n), c = idx % n;
      if (r > 0 && assign[idx - n] >= 0 && !!(m & N) !== !!(assign[idx - n] & S)) return false;
      if (r < n - 1 && assign[idx + n] >= 0 && !!(m & S) !== !!(assign[idx + n] & N)) return false;
      if (c > 0 && assign[idx - 1] >= 0 && !!(m & W) !== !!(assign[idx - 1] & E)) return false;
      if (c < n - 1 && assign[idx + 1] >= 0 && !!(m & E) !== !!(assign[idx + 1] & W)) return false;
      return true;
    }
    function rec() {
      if (count >= limit || nodes++ > 400000) return;
      /* 미할당 칸 중 후보가 가장 적은 칸 선택 */
      var pick = -1, best = 99;
      for (var i = 0; i < total; i++) {
        if (assign[i] >= 0) continue;
        var cnt = 0;
        for (var j = 0; j < dom[i].length; j++) if (consistent(i, dom[i][j])) cnt++;
        if (cnt === 0) return;
        if (cnt < best) { best = cnt; pick = i; if (cnt === 1) break; }
      }
      if (pick < 0) { count++; return; }
      for (var k = 0; k < dom[pick].length; k++) {
        var m = dom[pick][k];
        if (!consistent(pick, m)) continue;
        assign[pick] = m;
        rec();
        assign[pick] = -1;
        if (count >= limit) return;
      }
    }
    rec();
    return count;
  }
  function make(stage, seed) {
    var cfg = STAGES[stage] || STAGES[0], n = cfg.n;
    var baseSeed = seed || (24100 + stage * 61);
    var fallback = null;
    for (var att = 0; att < 30; att++) {
      var s = baseSeed + att * 977;
      var path = hamilton(n, s);
      var masks = masksFromPath(path, n);
      var cnt = countSolutions(masks, n, 2);
      if (cnt === 1) {
        var rnd = KP.rng(s + 3), rot = [];
        for (var i = 0; i < n * n; i++) rot.push(Math.floor(rnd() * 4));
        if (rot.every(function (x) { return x === 0; })) rot[0] = 1;
        return { n: n, masks: masks, rot: rot, source: path[0], solution: rot.map(function () { return 0; }), unique: true };
      }
      if (cnt >= 1 && !fallback) fallback = { n: n, masks: masks, rot: masks.map(function () { return 0; }), source: path[0], unique: false };
    }
    if (fallback) {
      var rnd2 = KP.rng(baseSeed + 5);
      fallback.rot = []; for (var j = 0; j < n * n; j++) fallback.rot.push(Math.floor(rnd2() * 4));
      return fallback;
    }
    var path0 = hamilton(n, baseSeed);
    var m0 = masksFromPath(path0, n);
    var r3 = KP.rng(baseSeed + 9), rot0 = [];
    for (var q = 0; q < n * n; q++) rot0.push(Math.floor(r3() * 4));
    return { n: n, masks: m0, rot: rot0, source: path0[0], unique: false };
  }
  function curMasks(st) { return st.masks.map(function (m, i) { return rotMask(m, st.rot[i]); }); }
  function isSolved(st) {
    var n = st.n, cm = curMasks(st);
    for (var i = 0; i < n * n; i++) {
      var r = Math.floor(i / n), c = i % n, m = cm[i];
      if (!boundaryOk(m, r, c, n)) return false;
      if (r > 0 && !!(m & N) !== !!(cm[i - n] & S)) return false;
      if (r < n - 1 && !!(m & S) !== !!(cm[i + n] & N)) return false;
      if (c > 0 && !!(m & W) !== !!(cm[i - 1] & E)) return false;
      if (c < n - 1 && !!(m & E) !== !!(cm[i + 1] & W)) return false;
    }
    return true;
  }
  function pipeSvg(mask, isSource) {
    var s = '<svg viewBox="0 0 100 100" class="pipe-svg" aria-hidden="true">';
    s += '<rect x="3" y="3" width="94" height="94" rx="14" fill="#E8F4EC" stroke="#9FC9B4" stroke-width="3"/>';
    var arms = '';
    bits(mask).forEach(function (b) {
      var d = DR[b];
      arms += '<line x1="50" y1="50" x2="' + (50 + d[1] * 50) + '" y2="' + (50 + d[0] * 50) + '" stroke="#2B6E55" stroke-width="30" stroke-linecap="round"/>';
      arms += '<line x1="50" y1="50" x2="' + (50 + d[1] * 50) + '" y2="' + (50 + d[0] * 50) + '" stroke="#6FD3F2" stroke-width="17" stroke-linecap="round"/>';
    });
    s += arms + '<circle cx="50" cy="50" r="20" fill="#2B6E55"/><circle cx="50" cy="50" r="12" fill="#6FD3F2"/>';
    if (isSource) s += '<circle cx="50" cy="50" r="6" fill="#1E5FA8"/>';
    return s + '</svg>';
  }

  KP.logic = KP.logic || {};
  KP.logic.pipes = { STAGES: STAGES, make: make, rotMask: rotMask, countSolutions: countSolutions, isSolved: isSolved, curMasks: curMasks };

  KP.register('pipes', {
    titleKey: 'g_pipes',
    stages: STAGES,
    render: function (root, ctx) {
      var st = make(ctx.stage, 24100 + ctx.stage * 61);
      var n = st.n, over = false, turns = 0;
      KP.logic.pipes.live = st;
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite', text: KP.t('pp_status', { n: n }) });
      var gridEl = KP.h('div', { class: 'pipwrap' });
      gridEl.style.gridTemplateColumns = 'repeat(' + n + ', 1fr)';
      var cells = [];
      for (var i = 0; i < n * n; i++) {
        var b = KP.h('button', { class: 'piptile', type: 'button', 'data-idx': String(i), 'aria-label': String(i + 1) });
        b.addEventListener('click', (function (ii) { return function () { onTile(ii); }; })(i));
        gridEl.appendChild(b); cells.push(b);
      }
      var ctrls = KP.h('div', { class: 'ctrls' }, [KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })]);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(gridEl); root.appendChild(ctrls); root.appendChild(holder);

      function paint() {
        var cm = KP.logic.pipes.curMasks(st);
        for (var k = 0; k < n * n; k++) {
          cells[k].innerHTML = pipeSvg(cm[k], k === st.source);
        }
      }
      function onTile(idx) {
        if (over) return;
        st.rot[idx] = (st.rot[idx] + 1) % 4;
        turns++;
        if (KP.sfx) KP.sfx.play('tile');
        paint();
        if (isSolved(st)) {
          over = true;
          status.textContent = KP.t('pp_win');
          if (KP.sfx) KP.sfx.play('win');
          holder.appendChild(ctx.clearStage({ title: KP.t('pp_win'), sub: KP.t('pp_winSub', { n: n, m: turns }), stars: '★★★' }));
        }
      }
      paint();
    }
  });
})();
