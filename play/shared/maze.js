/* GAMEOK 5탄(pack2) — 미로 탈출 + 열쇠 찾기 (Maze Runner · 7×7 → 15×15 · BFS 최단경로 보장 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = [
    { n: 7, k: 1 }, { n: 7, k: 1 }, { n: 7, k: 1 }, { n: 7, k: 1 },
    { n: 9, k: 1 }, { n: 9, k: 1 }, { n: 9, k: 1 }, { n: 9, k: 1 }, { n: 9, k: 1 }, { n: 9, k: 1 },
    { n: 11, k: 1 }, { n: 11, k: 1 }, { n: 11, k: 2 }, { n: 11, k: 2 }, { n: 13, k: 2 }, { n: 15, k: 2 }
  ];
  var DIRS = { N: [-1, 0], E: [0, 1], S: [1, 0], W: [0, -1] };
  var OPP = { N: 'S', S: 'N', E: 'W', W: 'E' };
  function gen(n, seed) {
    var rnd = KP.rng((seed || 1) >>> 0);
    var cells = [];
    for (var i = 0; i < n * n; i++) cells.push({ N: 1, E: 1, S: 1, W: 1 });
    var vis = new Array(n * n), stack = [[0, 0]];
    vis[0] = 1;
    while (stack.length) {
      var cur = stack[stack.length - 1], r = cur[0], c = cur[1];
      var nb = [];
      for (var dk in DIRS) {
        var dr = DIRS[dk][0], dc = DIRS[dk][1], rr = r + dr, cc = c + dc;
        if (rr >= 0 && rr < n && cc >= 0 && cc < n && !vis[rr * n + cc]) nb.push([dk, rr, cc]);
      }
      if (!nb.length) { stack.pop(); continue; }
      var pick = nb[Math.floor(rnd() * nb.length)];
      var dir = pick[0], r2 = pick[1], c2 = pick[2];
      cells[r * n + c][dir] = 0;
      cells[r2 * n + c2][OPP[dir]] = 0;
      vis[r2 * n + c2] = 1; stack.push([r2, c2]);
    }
    return cells;
  }
  function bfs(cells, n, start, blocked) {
    var dist = new Array(n * n); for (var i = 0; i < n * n; i++) dist[i] = -1;
    var q = [start]; dist[start] = 0;
    for (var qi = 0; qi < q.length; qi++) {
      var idx = q[qi], r = Math.floor(idx / n), c = idx % n;
      for (var dk in DIRS) {
        if (cells[idx][dk]) continue;
        var rr = r + DIRS[dk][0], cc = c + DIRS[dk][1], ni = rr * n + cc;
        if (rr < 0 || rr >= n || cc < 0 || cc >= n) continue;
        if (ni !== blocked && dist[ni] < 0) { dist[ni] = dist[idx] + 1; q.push(ni); }
      }
    }
    return dist;
  }
  function placeKeys(cells, n, k, seed) {
    var rnd = KP.rng((seed || 1) >>> 0);
    var dist = bfs(cells, n, 0), cands = [];
    for (var i = 1; i < n * n - 1; i++) if (dist[i] >= 3) cands.push(i);
    KP.shuffle(cands, rnd);
    var beforeUnlock = bfs(cells, n, 0, n * n - 1);
    cands = cands.filter(function (cell) { return beforeUnlock[cell] >= 0; });
    return cands.slice(0, Math.min(k, cands.length));
  }
  function canMove(cells, n, pos, dir) {
    var r = Math.floor(pos / n), c = pos % n;
    if (cells[pos][dir]) return false;
    var rr = r + DIRS[dir][0], cc = c + DIRS[dir][1];
    return rr >= 0 && rr < n && cc >= 0 && cc < n;
  }
  KP.logic = KP.logic || {};
  KP.logic.maze = { STAGES: STAGES, DIRS: DIRS, OPP: OPP, gen: gen, bfs: bfs, placeKeys: placeKeys, canMove: canMove };

  KP.register('maze', {
    titleKey: 'g_maze',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], n = cfg.n, seed = 39000 + ctx.stage * 173 + 7;
      var cells = gen(n, seed), keys = placeKeys(cells, n, cfg.k, seed + 99);
      var pos = 0, keysLeft = keys.length, moves = 0, over = false;
      var status = KP.h('div', { class: 'statusbar', 'data-mz-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-mz-chip': '1' });
      var grid = KP.h('div', { class: 'mzgrid', 'data-mz-grid': '1' });
      grid.style.gridTemplateColumns = 'repeat(' + n + ', 1fr)';
      var cellEls = [];
      for (var i = 0; i < n * n; i++) {
        var el = KP.h('div', { class: 'mzcell', 'data-mz-cell': String(i) });
        grid.appendChild(el); cellEls.push(el);
      }
      var pad = KP.h('div', { class: 'mzpad' }, [
        KP.h('button', { class: 'btn btn--ghost mzbtn', type: 'button', 'data-mz-dir': 'N', onclick: function () { step('N'); }, 'aria-label': KP.t('mz_up') }, '⬆'),
        KP.h('button', { class: 'btn btn--ghost mzbtn', type: 'button', 'data-mz-dir': 'W', onclick: function () { step('W'); }, 'aria-label': KP.t('mz_left') }, '⬅'),
        KP.h('button', { class: 'btn btn--ghost mzbtn', type: 'button', 'data-mz-dir': 'S', onclick: function () { step('S'); }, 'aria-label': KP.t('mz_down') }, '⬇'),
        KP.h('button', { class: 'btn btn--ghost mzbtn', type: 'button', 'data-mz-dir': 'E', onclick: function () { step('E'); }, 'aria-label': KP.t('mz_right') }, '➡')
      ]);
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(grid); root.appendChild(pad); root.appendChild(ctrls); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; try { document.removeEventListener('keydown', onKey); } catch (e) {} });

      function paint() {
        chip.textContent = KP.t('mz_chip', { k: keysLeft, m: moves });
        if (!over) status.textContent = KP.t('mz_status', { k: keysLeft, n: n });
        for (var i = 0; i < n * n; i++) {
          var c = cells[i], e = cellEls[i];
          e.className = 'mzcell' + (c.N ? ' w-n' : '') + (c.E ? ' w-e' : '') + (c.S ? ' w-s' : '') + (c.W ? ' w-w' : '');
          var txt = '';
          if (keys.indexOf(i) >= 0) txt = '🔑';
          if (i === n * n - 1) txt = keysLeft > 0 ? '🚪' : '🏁';
          if (i === pos) txt = '🧭';
          e.textContent = txt;
          e.classList.toggle('is-key', keys.indexOf(i) >= 0);
          e.classList.toggle('is-exit', i === n * n - 1);
          e.classList.toggle('is-door-locked', i === n * n - 1 && keysLeft > 0);
          e.classList.toggle('is-here', i === pos);
        }
        KP.logic.maze.live = { pos: pos, keys: keys.slice(), keysLeft: keysLeft, n: n, moves: moves, cells: cells, over: over };
      }
      function step(dir) {
        if (over) return;
        if (!canMove(cells, n, pos, dir)) { if (KP.sfx) KP.sfx.play('bad'); return; }
        var rr = Math.floor(pos / n) + DIRS[dir][0], cc = (pos % n) + DIRS[dir][1], ni = rr * n + cc;
        if (ni === n * n - 1 && keysLeft > 0) {
          if (KP.sfx) KP.sfx.play('bad');
          status.textContent = KP.t('mz_locked');
          KP.toast(KP.t('mz_locked'));
          return;
        }
        pos = ni; moves++;
        if (KP.sfx) KP.sfx.play('click');
        var ki = keys.indexOf(pos);
        if (ki >= 0) {
          keys.splice(ki, 1); keysLeft--;
          if (KP.sfx) KP.sfx.play('gogo');
          if (keysLeft > 0) status.textContent = KP.t('mz_keyGot', { k: keysLeft });
          else { status.textContent = KP.t('mz_doorOpen'); KP.act.show('🔑', KP.t('mz_doorOpen'), { sfx: 'stop', speak: KP.t('mz_doorOpenSpeak'), ms: 900 }); }
        }
        if (pos === n * n - 1 && keysLeft === 0) { win(); return; }
        paint();
      }
      function win() {
        over = true;
        if (KP.sfx) KP.sfx.play('win');
        status.textContent = KP.t('mz_win');
        if (KP.act && KP.act.show) KP.act.show('🧭', KP.t('mz_win'), { sfx: 'win', speak: KP.t('mz_winSpeak') });
        holder.appendChild(ctx.clearStage({ title: KP.t('mz_win'), sub: KP.t('mz_winSub', { n: n, m: moves }), stars: '★★★' }));
        paint();
      }
      function onKey(ev) {
        if (!document.body.classList.contains('playing')) return;
        var map = { ArrowUp: 'N', ArrowDown: 'S', ArrowLeft: 'W', ArrowRight: 'E' };
        if (map[ev.key]) { ev.preventDefault(); step(map[ev.key]); }
      }
      try { document.addEventListener('keydown', onKey); } catch (e) {}
      paint();
    }
  });
})();
