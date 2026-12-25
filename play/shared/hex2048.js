/* GAMEOK v6(pack3) — 2048 헥사 (육각 19칸 합치기 · 목표 타일 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var TARGETS = [64, 64, 128, 128, 256, 256, 256, 512, 512, 512, 1024, 1024, 1024, 2048, 2048, 2048];
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ target: TARGETS[i] });
  var DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]]; // 6방향(육각)
  function buildCells() { var cells = [], idx = {};
    for (var q = -2; q <= 2; q++) for (var r = -2; r <= 2; r++) if (Math.abs(q + r) <= 2) { idx[q + ',' + r] = cells.length; cells.push({ q: q, r: r }); }
    var nb = cells.map(function (c) { return DIRS.map(function (d) { var k = idx[(c.q + d[0]) + ',' + (c.r + d[1])]; return k != null ? k : -1; }); });
    return { cells: cells, idx: idx, nb: nb };
  }
  var B = buildCells();
  function linesAlong(d) { // d = direction index; lines perpendicular... build lines by walking backwards
    var used = {}, lines = [];
    for (var i = 0; i < B.cells.length; i++) {
      if (used[i]) continue;
      var c = B.cells[i], prev = B.idx[(c.q - DIRS[d][0]) + ',' + (c.r - DIRS[d][1])];
      if (prev != null) continue;
      var line = [], cur = i;
      while (cur >= 0) { used[cur] = 1; line.push(cur); cur = B.nb[cur][d]; }
      if (line.length > 1) lines.push(line);
    }
    return lines;
  }
  function slide(grid, d, addScore) {
    var lines = linesAlong(d), moved = false;
    for (var li = 0; li < lines.length; li++) {
      var line = lines[li].slice().reverse(), vals = []; /* 버튼 방향(d) 쪽 끝으로 모으도록 줄 순서를 뒤집는다 */
      for (var k = 0; k < line.length; k++) if (grid[line[k]]) vals.push(grid[line[k]]);
      var out = [];
      for (var i = 0; i < vals.length; i++) {
        if (i + 1 < vals.length && vals[i] === vals[i + 1]) { out.push(vals[i] * 2); if (addScore) addScore(vals[i] * 2); i++; }
        else out.push(vals[i]);
      }
      while (out.length < line.length) out.push(0);
      for (var j = 0; j < line.length; j++) { if (grid[line[j]] !== out[j]) moved = true; grid[line[j]] = out[j]; }
    }
    return moved;
  }
  function canMove(grid) {
    for (var i = 0; i < grid.length; i++) if (!grid[i]) return true;
    for (var d = 0; d < 6; d++) for (var j = 0; j < grid.length; j++) { var n = B.nb[j][d]; if (n >= 0 && grid[n] === grid[j]) return true; }
    return false;
  }
  KP.logic = KP.logic || {};
  KP.logic.hex2048 = { STAGES: STAGES, B: B, DIRS: DIRS, slide: slide, canMove: canMove, linesAlong: linesAlong };

  KP.register('hex2048', {
    titleKey: 'g_hex2048', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], rnd = KP.rng(80000 + ctx.stage * 211 + 61);
      var grid = new Array(B.cells.length).fill(0), score = 0, moves = 0, over = false, won = false;
      function spawn(v) {
        var empty = []; for (var i = 0; i < grid.length; i++) if (!grid[i]) empty.push(i);
        if (!empty.length) return false;
        grid[empty[Math.floor(rnd() * empty.length)]] = v || (rnd() < 0.85 ? 2 : 4);
        return true;
      }
      spawn(2); spawn(2);
      var status = KP.h('div', { class: 'statusbar v6status', 'data-h2-status': '1', text: KP.t('h2_prompt', { t: cfg.target }) });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-h2-chip': '1' });
      var msg = KP.v6.msg();
      var wrap = KP.h('div', { class: 'v6board', 'data-h2-board': '1' });
      var span = 5.18, rows = 4.56;
      wrap.style.cssText = 'position:relative;width:min(100%,344px);aspect-ratio:' + span + '/' + rows + ';margin:4px auto;flex:none;box-sizing:border-box';
      var cells = [];
      B.cells.forEach(function (c, i) {
        var x = (c.q + c.r * .5 + 2 + .12) / span, y = ((c.r + 2) * .866 + .09) / rows;
        var b = KP.h('div', { class: 'v6cell', 'data-h2-cell': String(i) });
        b.style.cssText = 'position:absolute;left:' + (x * 100) + '%;top:' + (y * 100) + '%;width:' + (94 / span) + '%;height:' + (94 / rows) + '%;padding:0;min-width:0;min-height:0;aspect-ratio:auto;cursor:default;border-radius:10px;font-size:clamp(13px,4.3vw,19px)';
        wrap.appendChild(b); cells.push(b);
      });
      var btnRow = KP.h('div', { class: 'v6row', 'data-h2-pad': '1' });
      [['←', 3], ['↖', 2], ['↗', 1], ['→', 0], ['↘', 5], ['↙', 4]].forEach(function (pair) {
        btnRow.appendChild(KP.v6.btn(pair[0], 'btn--primary', { 'data-h2-dir': String(pair[1]) }, function () { move(pair[1]); }));
      });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(wrap); root.appendChild(btnRow);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('h2_hint'), 'btn--gold', { 'data-h2-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      var PALETTE = { 2: '#EEE4DA', 4: '#EDE0C8', 8: '#F2B179', 16: '#F59563', 32: '#F67C5F', 64: '#b23918', 128: '#EDCF72', 256: '#EDCC61', 512: '#EDC850', 1024: '#EDC53F', 2048: '#EDC22E' };
      function paint() {
        chip.textContent = KP.t('h2_chip', { s: score });
        for (var i = 0; i < grid.length; i++) {
          var v = grid[i];
          cells[i].textContent = v ? String(v) : '';
          cells[i].style.background = v ? (PALETTE[v] || '#3C3A32') : '#DCEAE4';
          cells[i].style.color = v === 64 || v > 2048 ? '#fff' : '#152747';
        }
        KP.logic.hex2048.live = { grid: grid.slice(), score: score, moves: moves, over: over };
      }
      function move(d) {
        if (over) return;
        var moved = slide(grid, d, function (add) { score += add; });
        if (!moved) { KP.v6.sfx('click'); return; }
        moves++;
        spawn();
        KP.v6.sfx('tile');
        if (grid.some(function (v) { return v >= cfg.target; })) {
          over = true; paint(); status.textContent = KP.t('h2_win', { t: cfg.target });
          KP.v6.win(holder, ctx, { title: KP.t('h2_win', { t: cfg.target }), subKey: 'h2_winSub', vars: { s: score, m: moves }, speak: KP.t('h2_win', { t: cfg.target }) });
        } else if (!canMove(grid)) {
          over = true; status.textContent = KP.t('v6_loseTitle');
          KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'h2_loseSub', vars: { s: score } });
        }
        paint();
      }
      function hint() {
        if (over) return;
        if (!spawn(cfg.target)) {
          // No empty tile: indicate a valid merge. Never clear a board without its goal tile.
          for (var d = 0; d < 6; d++) {
            if (slide(grid.slice(), d)) {
              var dir = btnRow.querySelector('[data-h2-dir="' + d + '"]');
              KP.v6.setMsg(msg, KP.t('h2_prompt', { t: cfg.target }) + ' ' + dir.textContent);
              break;
            }
          }
          return;
        }
        moves++; KP.v6.sfx('gogo');
        over = true; paint(); status.textContent = KP.t('h2_win', { t: cfg.target });
        KP.v6.win(holder, ctx, { title: KP.t('h2_win', { t: cfg.target }), subKey: 'h2_winSub', vars: { s: score, m: moves }, speak: KP.t('h2_win', { t: cfg.target }) });
      }
      paint();
    }
  });
})();
