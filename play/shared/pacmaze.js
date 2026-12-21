/* GAMEOK v6(pack3) — 팩맨형 미로 탈출 (9×9 미로 · 모든 먹이 먹기 · 유령 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var GHOSTS = [1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4];
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ ghosts: GHOSTS[i], tick: Math.max(520, 820 - i * 20) });
  var N = 9;
  function carve(rnd) {
    var g = []; for (var r = 0; r < N; r++) { g.push([]); for (var c = 0; c < N; c++) g[r].push(1); }
    var st = [[1, 1]]; g[1][1] = 0;
    while (st.length) {
      var cur = st[st.length - 1], r0 = cur[0], c0 = cur[1], opts = [];
      [[2, 0], [-2, 0], [0, 2], [0, -2]].forEach(function (d) {
        var rr = r0 + d[0], cc = c0 + d[1];
        if (rr > 0 && cc > 0 && rr < N - 1 && cc < N - 1 && g[rr][cc] === 1) opts.push([rr, cc, r0 + d[0] / 2, c0 + d[1] / 2]);
      });
      if (!opts.length) { st.pop(); continue; }
      var pick = opts[Math.floor(rnd() * opts.length)];
      g[pick[0]][pick[1]] = 0; g[pick[2]][pick[3]] = 0; st.push([pick[0], pick[1]]);
    }
    return g;
  }
  function bfsStep(g, from, isTarget) {
    var prev = {}, q = [from], seen = {}; seen[from] = 1;
    while (q.length) {
      var cur = q.shift();
      if (cur !== from && isTarget(cur)) {
        var path = [cur]; while (prev[path[0]] != null) path.unshift(prev[path[0]]); return path; // excludes from
      }
      var r = Math.floor(cur / N), c = cur % N;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var rr = r + d[0], cc = c + d[1];
        if (rr >= 0 && cc >= 0 && rr < N && cc < N && !g[rr][cc] && !seen[rr * N + cc]) { seen[rr * N + cc] = 1; prev[rr * N + cc] = cur; q.push(rr * N + cc); }
      });
    }
    return null;
  }
  KP.logic = KP.logic || {};
  KP.logic.pacmaze = { STAGES: STAGES, N: N, carve: carve, bfsStep: bfsStep };

  KP.register('pacmaze', {
    titleKey: 'g_pacmaze', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], rnd = KP.rng(((Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0) + ctx.stage * 251 + 97);
      var g = carve(rnd);
      var start = 1 * N + 1;
      var pellets = new Array(N * N).fill(0), total = 0;
      for (var i = 0; i < N * N; i++) if (!g[Math.floor(i / N)][i % N] && i !== start) { pellets[i] = 1; total++; }
      var pos = start, lives = 3, over = false, ghosts = [], gdir = [];
      // 유령은 오른쪽 아래 열린 칸에 배치
      var openCells = []; for (var k = 0; k < N * N; k++) if (!g[Math.floor(k / N)][k % N] && k !== start) openCells.push(k);
      for (var gi = 0; gi < cfg.ghosts; gi++) ghosts.push(openCells[Math.floor(rnd() * openCells.length)]);
      ghosts.forEach(function () { gdir.push(-1); });
      var ghostTimer = null;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-pz-status': '1', text: KP.t('pz_prompt', { n: total }) });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-pz-chip': '1' });
      var msg = KP.v6.msg();
      var grid = KP.h('div', { class: 'v6grid', 'data-pz-grid': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(' + N + ',1fr);width:min(92vw,348px);gap:1px';
      var cells = [];
      for (var j = 0; j < N * N; j++) {
        var d = KP.h('div', { class: 'v6cell', 'data-pz-cell': String(j) });
        d.style.cssText = 'aspect-ratio:1/1;font-size:clamp(11px,3.2vw,17px);border-radius:5px;cursor:default;border:0';
        grid.appendChild(d); cells.push(d);
      }
      var ctrl = KP.h('div', { class: 'v6row', 'data-pz-ctrl': '1' });
      [['▲', -N], ['◀', -1], ['▼', N], ['▶', 1]].forEach(function (p) {
        ctrl.appendChild(KP.v6.btn(p[0], 'btn--primary', { 'data-pz-dir': String(p[1]) }, function () { step(p[1]); }));
      });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(grid); root.appendChild(ctrl);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('pz_hint'), 'btn--gold', { 'data-pz-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; clearInterval(ghostTimer); });

      function left() { var c = 0; for (var x = 0; x < pellets.length; x++) if (pellets[x]) c++; return c; }
      function paint() {
        chip.textContent = KP.t('pz_chip', { l: lives, p: left(), n: total });
        for (var x = 0; x < N * N; x++) {
          var wall = g[Math.floor(x / N)][x % N] === 1, ch = '', cls = 'v6cell';
          if (wall) { cls += ' is-dark'; ch = ''; }
          else if (x === pos) { cls += ' is-hit'; ch = '😀'; }
          else if (ghosts.indexOf(x) >= 0) { cls += ' is-bad'; ch = '👻'; }
          else if (pellets[x]) { ch = '·'; }
          cells[x].textContent = ch; cells[x].className = cls;
        }
        KP.logic.pacmaze.live = { pos: pos, lives: lives, left: left(), total: total, over: over };
      }
      function ghMove() {
        if (over) return;
        for (var q = 0; q < ghosts.length; q++) {
          var x = ghosts[q], r = Math.floor(x / N), c = x % N, nb = [];
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var rr = r + d[0], cc = c + d[1]; if (rr >= 0 && cc >= 0 && rr < N && cc < N && !g[rr][cc]) nb.push(rr * N + cc); });
          var pick = nb[Math.floor(rnd() * nb.length)];
          ghosts[q] = pick;
        }
        paint();
        if (ghosts.indexOf(pos) >= 0) hitGhost();
      }
      function hitGhost() {
        lives--; KP.v6.sfx('lose'); KP.v6.setMsg(msg, KP.t('pz_hit'), true);
        if (lives <= 0) { finish(false); return; }
        pos = start; paint();
      }
      function eatAt(p) { if (pellets[p]) { pellets[p] = 0; KP.v6.sfx('tile'); return true; } return false; }
      function step(d) {
        if (over) return;
        var r = Math.floor(pos / N), c = pos % N;
        if (d === -1 && c === 0) return; if (d === 1 && c === N - 1) return;
        if (d === -N && r === 0) return; if (d === N && r === N - 1) return;
        var np = pos + d;
        if (g[Math.floor(np / N)][np % N]) return;
        pos = np; eatAt(pos); paint();
        if (left() === 0) { finish(true); return; }
        if (ghosts.indexOf(pos) >= 0) hitGhost();
      }
      function hint() {
        if (over) return;
        var path = bfsStep(g, pos, function (x) { return pellets[x] === 1; });
        if (!path) { if (left() === 0) finish(true); return; }
        for (var s = 0; s < path.length && s < 4; s++) { pos = path[s]; eatAt(pos); }
        // 유령이 현재 칸에 있으면 안전하게 다른 칸으로 밀어냄
        ghosts = ghosts.map(function (gx) { return gx === pos ? (openCells[Math.floor(rnd() * openCells.length)] === pos ? openCells[0] : openCells[Math.floor(rnd() * openCells.length)]) : gx; });
        // 혹시 같은 칸이면 안전 칸으로
        for (var q = 0; q < ghosts.length; q++) if (ghosts[q] === pos) ghosts[q] = start;
        KP.v6.sfx('gogo'); paint();
        if (left() === 0) finish(true);
      }
      function finish(win) {
        over = true; clearInterval(ghostTimer);
        if (win) { status.textContent = KP.t('pz_win'); KP.v6.win(holder, ctx, { title: KP.t('pz_win'), subKey: 'pz_winSub', vars: { n: total, l: lives }, speak: KP.t('pz_win') }); }
        else { status.textContent = KP.t('v6_loseTitle'); KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'pz_loseSub', vars: { p: total - left(), n: total } }); }
        paint();
      }
      paint();
      ghostTimer = setInterval(ghMove, cfg.tick);
    }
  });
})();
