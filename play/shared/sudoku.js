/* KORENART PLAY — 스도쿠/数独/數獨 (4×4 → 6×6 → 9×9, 단계별 · 유일해 보장) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGES = [
    { s: 4, br: 2, bc: 2, rm: 6 }, { s: 4, br: 2, bc: 2, rm: 7 }, { s: 4, br: 2, bc: 2, rm: 8 }, { s: 4, br: 2, bc: 2, rm: 9 },
    { s: 6, br: 2, bc: 3, rm: 12 }, { s: 6, br: 2, bc: 3, rm: 14 }, { s: 6, br: 2, bc: 3, rm: 16 }, { s: 6, br: 2, bc: 3, rm: 17 }, { s: 6, br: 2, bc: 3, rm: 18 }, { s: 6, br: 2, bc: 3, rm: 19 },
    { s: 9, br: 3, bc: 3, rm: 40 }, { s: 9, br: 3, bc: 3, rm: 44 }, { s: 9, br: 3, bc: 3, rm: 48 }, { s: 9, br: 3, bc: 3, rm: 51 },
    { s: 9, br: 3, bc: 3, rm: 53 }, { s: 9, br: 3, bc: 3, rm: 55 }, { s: 9, br: 3, bc: 3, rm: 57 },
    { s: 9, br: 3, bc: 3, rm: 64, seed: 7923 }, { s: 9, br: 3, bc: 3, rm: 64, seed: 7220 }, { s: 9, br: 3, bc: 3, rm: 64, seed: 7627 }
  ];

  function candMask(g, s, br, bc, idx) {
    var r = Math.floor(idx / s), c = idx % s, used = 0, i;
    for (i = 0; i < s; i++) { if (g[r * s + i]) used |= 1 << g[r * s + i]; if (g[i * s + c]) used |= 1 << g[i * s + c]; }
    var r0 = Math.floor(r / br) * br, c0 = Math.floor(c / bc) * bc;
    for (var rr = r0; rr < r0 + br; rr++) for (var cc = c0; cc < c0 + bc; cc++) if (g[rr * s + cc]) used |= 1 << g[rr * s + cc];
    var mask = 0;
    for (var d = 1; d <= s; d++) if (!(used & (1 << d))) mask |= 1 << d;
    return mask;
  }
  function countSolutions(g, s, br, bc, limit) {
    var best = -1, bestMask = 0, bestCount = 99, i;
    for (i = 0; i < s * s; i++) {
      if (g[i]) continue;
      var m = candMask(g, s, br, bc, i);
      var cnt = 0, mm = m; while (mm) { if (mm & 1) cnt++; mm >>= 1; }
      if (cnt === 0) return 0;
      if (cnt < bestCount) { bestCount = cnt; best = i; bestMask = m; if (cnt === 1) break; }
    }
    if (best < 0) return 1;
    var total = 0;
    for (var d = 1; d <= s; d++) {
      if (!(bestMask & (1 << d))) continue;
      g[best] = d;
      total += countSolutions(g, s, br, bc, limit - total);
      g[best] = 0;
      if (total >= limit) break;
    }
    return total;
  }
  function fillGrid(s, br, bc, rnd) {
    var g = new Array(s * s); for (var i = 0; i < s * s; i++) g[i] = 0;
    (function rec() {
      var best = -1, bestMask = 0, bestCount = 99;
      for (var i2 = 0; i2 < s * s; i2++) {
        if (g[i2]) continue;
        var m = candMask(g, s, br, bc, i2), cnt = 0, mm = m; while (mm) { if (mm & 1) cnt++; mm >>= 1; }
        if (cnt === 0) return false;
        if (cnt < bestCount) { bestCount = cnt; best = i2; bestMask = m; }
      }
      if (best < 0) return true;
      var digits = [];
      for (var d = 1; d <= s; d++) if (bestMask & (1 << d)) digits.push(d);
      KP.shuffle(digits, rnd);
      for (var k = 0; k < digits.length; k++) {
        g[best] = digits[k];
        if (rec()) return true;
        g[best] = 0;
      }
      return false;
    })();
    return g;
  }
  function makePuzzle(stage, seed) {
    var cfg = STAGES[stage], s = cfg.s, br = cfg.br, bc = cfg.bc;
    var rnd = KP.rng(seed || (3100 + stage * 211));
    var sol = fillGrid(s, br, bc, rnd);
    var puzzle = sol.slice();
    var order = []; for (var i = 0; i < s * s; i++) order.push(i);
    KP.shuffle(order, rnd);
    var removed = 0;
    for (var k = 0; k < order.length && removed < cfg.rm; k++) {
      var idx = order[k], v = puzzle[idx];
      if (!v) continue;
      puzzle[idx] = 0;
      if (countSolutions(puzzle.slice(), s, br, bc, 2) === 1) removed++;
      else puzzle[idx] = v;
    }
    return { puzzle: puzzle, sol: sol, removed: removed };
  }

  KP.logic = KP.logic || {};
  KP.logic.sudoku = { makePuzzle: makePuzzle, countSolutions: countSolutions, candMask: candMask, STAGES: STAGES };

  KP.register('sudoku', {
    titleKey: 'g_sudoku',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], s = cfg.s, br = cfg.br, bc = cfg.bc;
      var gen = makePuzzle(ctx.stage, cfg.seed);
      var puzzle = gen.puzzle, sol = gen.sol;
      var val = puzzle.slice();
      var given = puzzle.map(function (v) { return !!v; });
      var fixed = puzzle.map(function (v) { return !!v; });
      var sel = -1, solved = false, combo = 0, prevCorrect = false, prevIdx = -1;
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite', text: KP.t('sudPrompt', { s: s }) });
      var gridEl = KP.h('div', { class: 'sudgrid' });
      gridEl.style.gridTemplateColumns = 'repeat(' + s + ', 1fr)';
      gridEl.style.gridTemplateRows = 'repeat(' + s + ', 1fr)';
      var cells = [];
      for (var r = 0; r < s; r++) for (var c = 0; c < s; c++) {
        var idx = r * s + c;
        var cls = 'sudcell';
        if ((c + 1) % bc === 0 && c !== s - 1) cls += ' br';
        if ((r + 1) % br === 0 && r !== s - 1) cls += ' bb';
        if (c === s - 1) cls += ' br-last';
        if (r === s - 1) cls += ' bb-last';
        var b = KP.h('button', { class: cls, type: 'button', 'data-idx': String(idx) }, '');
        b.style.setProperty('--i', String(idx));
        b.addEventListener('click', (function (ii) { return function () { onCell(ii); }; })(idx));
        gridEl.appendChild(b); cells.push(b);
      }
      var numRow = KP.h('div', { class: 'numrow' });
      for (var d = 1; d <= s; d++) {
        (function (dd) {
          numRow.appendChild(KP.h('button', { class: 'numbtn', type: 'button', 'data-num': String(dd), onclick: function () { input(dd); } }, '' + dd));
        })(d);
      }
      numRow.appendChild(KP.h('button', { class: 'numbtn numbtn--erase', type: 'button', 'data-num': '0', onclick: function () { input(0); } }, KP.t('erase')));
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-hint': '1', onclick: hint }, KP.t('hint')),
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); } }, KP.t('again'))
      ]);
      var holder = KP.h('div');
      root.appendChild(status);
      root.appendChild(gridEl);
      root.appendChild(numRow);
      root.appendChild(ctrls);
      root.appendChild(holder);
      paint();

      function conflicts() {
        var bad = {};
        for (var i = 0; i < s * s; i++) { if (!val[i]) continue; }
        for (var i2 = 0; i2 < s * s; i2++) {
          if (!val[i2]) continue;
          var r2 = Math.floor(i2 / s), c2 = i2 % s, v = val[i2];
          for (var j = i2 + 1; j < s * s; j++) {
            if (val[j] !== v) continue;
            var r3 = Math.floor(j / s), c3 = j % s;
            var sameBox = Math.floor(r2 / br) === Math.floor(r3 / br) && Math.floor(c2 / bc) === Math.floor(c3 / bc);
            if (r2 === r3 || c2 === c3 || sameBox) { bad[i2] = 1; bad[j] = 1; }
          }
        }
        return bad;
      }
      function paint() {
        var bad = conflicts();
        var selVal = (sel >= 0) ? val[sel] : 0;
        var sr = sel >= 0 ? Math.floor(sel / s) : -1, sc = sel >= 0 ? sel % s : -1;
        for (var i = 0; i < s * s; i++) {
          var b = cells[i];
          b.textContent = val[i] ? ('' + val[i]) : '';
          b.classList.toggle('is-given', given[i] || fixed[i]);
          b.classList.toggle('is-sel', i === sel);
          b.classList.toggle('is-bad', !!bad[i]);
          var r = Math.floor(i / s), c = i % s;
          var sameBox = sel >= 0 && Math.floor(r / br) === Math.floor(sr / br) && Math.floor(c / bc) === Math.floor(sc / bc);
          b.classList.toggle('is-peer', sel >= 0 && i !== sel && (r === sr || c === sc || sameBox));
          b.classList.toggle('is-same', selVal > 0 && i !== sel && val[i] === selVal);
          if (!given[i] && !fixed[i]) {
            b.classList.toggle('is-correct', !!val[i] && val[i] === sol[i]);
            b.classList.toggle('is-wrong', !!val[i] && val[i] !== sol[i]);
          } else { b.classList.remove('is-wrong', 'is-correct'); b.classList.toggle('is-hint', fixed[i] && !given[i]); }
        }
      }
      function onCell(idx) {
        if (solved) return;
        if (KP.sfx) KP.sfx.play('click');
        sel = idx; paint();
      }
      function input(d) {
        if (solved) return;
        if (sel < 0 || given[sel] || fixed[sel]) { status.textContent = KP.t('sudPick'); if (KP.sfx) KP.sfx.play('bad'); return; }
        if (KP.sfx) KP.sfx.play('key');
        val[sel] = d;
        var b = cells[sel];
        b.classList.remove('is-pop'); void b.offsetWidth; if (d) b.classList.add('is-pop');
        if (d === 0) { combo = 0; prevCorrect = false; if (KP.sfx) KP.sfx.play('paper'); }
        else if (d === sol[sel]) {
          combo = (prevCorrect && prevIdx !== sel) ? combo + 1 : 1;
          prevIdx = sel; prevCorrect = true;
          if (KP.sfx) KP.sfx.play(combo >= 2 ? 'combo' : 'ok');
          if (combo >= 2 && KP.act && KP.act.show) KP.act.show('🔥', '×' + combo, { ms: 800 });
        } else {
          combo = 0; prevCorrect = false; prevIdx = sel;
          if (KP.sfx) KP.sfx.play('bad');
        }
        paint();
        checkDone();
      }
      function checkDone() {
        for (var i = 0; i < s * s; i++) if (!val[i] || val[i] !== sol[i]) return;
        solved = true;
        status.textContent = KP.t('sudSolved');
        gridEl.classList.add('is-solved');
        KP.track('puzzle_solved', { game_id: 'sudoku', stage: ctx.stage + 1 });
        holder.appendChild(ctx.clearStage({ title: KP.t('sudSolved'), sub: KP.t('sudSolvedSub', { s: s }), stars: '★★★' }));
      }
      function hint() {
        if (solved) return;
        var target = (sel >= 0 && !given[sel] && !fixed[sel] && val[sel] !== sol[sel]) ? sel : -1;
        if (target < 0) { for (var i = 0; i < s * s; i++) if (val[i] !== sol[i]) { target = i; break; } }
        if (target < 0) return;
        if (KP.sfx) KP.sfx.play('ok');
        val[target] = sol[target];
        fixed[target] = true;
        sel = target;
        var hb = cells[target]; if (hb) { hb.classList.remove('is-pop'); void hb.offsetWidth; hb.classList.add('is-pop', 'is-hint'); }
        paint(); checkDone();
      }
    }
  });
})();
