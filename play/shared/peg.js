/* GAMEOK 4탄 — 페그 솔리테어 (십자 21칸 → 십자 33칸 → 다이아몬드 41칸 · 해법 보장 · 12단계) 2026-12-21
   시작 배치는 '한 알에서 거꾸로 점프'로 만들어 언제나 1알까지 풀 수 있음을 보장한다. */
(function () {
  'use strict';
  var KP = window.KP;
  var BOARDS = {
    plus: { name: 'pg_boardPlus', dim: 5, cells: [] },
    cross: { name: 'pg_boardCross', dim: 7, cells: [] },
    diamond: { name: 'pg_boardDiamond', dim: 9, cells: [] }
  };
  for (var r = 0; r < 5; r++) for (var c = 0; c < 5; c++) if (!((r === 0 || r === 4) && (c === 0 || c === 4))) BOARDS.plus.cells.push([r, c]);
  for (var r2 = 0; r2 < 7; r2++) for (var c2 = 0; c2 < 7; c2++) if (!((r2 < 2 || r2 > 4) && (c2 < 2 || c2 > 4))) BOARDS.cross.cells.push([r2, c2]);
  for (var r3 = 0; r3 < 9; r3++) for (var c3 = 0; c3 < 9; c3++) if (Math.abs(r3 - 4) + Math.abs(c3 - 4) <= 4) BOARDS.diamond.cells.push([r3, c3]);
  var STAGES = [
    { b: 'plus', k: 8 }, { b: 'plus', k: 10 }, { b: 'plus', k: 12 },
    { b: 'cross', k: 12 }, { b: 'cross', k: 15 }, { b: 'cross', k: 18 },
    { b: 'diamond', k: 14 }, { b: 'diamond', k: 18 }, { b: 'diamond', k: 22 },
    { b: 'diamond', k: 20 }, { b: 'diamond', k: 24 }, { b: 'diamond', k: 28 }
  ];
  var DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  function holeInfo(board) {
    var b = BOARDS[board], map = {}, idx = 0;
    b.cells.forEach(function (rc) { map[rc[0] + ',' + rc[1]] = idx++; });
    return { dim: b.dim, cells: b.cells, map: map, n: b.cells.length };
  }
  function make(stage, seed) {
    var cfg = STAGES[stage] || STAGES[0];
    var hi = holeInfo(cfg.b), n = hi.n, k = cfg.k;
    var center = hi.map[(hi.dim >> 1) + ',' + (hi.dim >> 1)];
    var baseSeed = seed || (28600 + stage * 43);
    for (var att = 0; att < 400; att++) {
      var rnd = KP.rng(baseSeed + att * 131);
      var pegs = new Array(n); for (var i = 0; i < n; i++) pegs[i] = false;
      pegs[center] = true;
      var count = 1, revMoves = [], ok = true, guard = 0;
      while (count < k && guard++ < 4000) {
        var cand = [];
        for (var p = 0; p < n; p++) {
          if (!pegs[p]) continue;
          var pr = hi.cells[p][0], pc = hi.cells[p][1];
          for (var d = 0; d < 4; d++) {
            var br = pr + DIRS[d][0], bc = pc + DIRS[d][1], ar = pr + 2 * DIRS[d][0], ac = pc + 2 * DIRS[d][1];
            var bi = hi.map[br + ',' + bc], ai = hi.map[ar + ',' + ac];
            if (bi === undefined || ai === undefined) continue;
            if (pegs[bi] || pegs[ai]) continue;
            cand.push([ai, bi, p]); /* 되돌리기: p에 있던 알을 ai로 옮기고 bi에 알을 새로 놓는다 */
          }
        }
        if (!cand.length) { ok = false; break; }
        var mv = cand[Math.floor(rnd() * cand.length)];
        pegs[mv[2]] = false; pegs[mv[1]] = true; pegs[mv[0]] = true; /* 거꾸로: ai에 알, bi에 알 → forward: ai에서 bi를 넘어 p로 */
        revMoves.push([mv[0], mv[1], mv[2]]);
        count++;
      }
      if (ok && count === k) {
        return { board: cfg.b, dim: hi.dim, cells: hi.cells, map: hi.map, n: n, start: pegs, goal: 1, solution: revMoves.slice().reverse() };
      }
    }
    /* 최후 fallback: 3알 기본형 (center + 상단 이웃) */
    var rnd2 = KP.rng(baseSeed);
    var pegs2 = new Array(n); for (var j = 0; j < n; j++) pegs2[j] = false;
    pegs2[center] = true;
    var rev = [], cnt = 1;
    while (cnt < k) {
      var moved = false;
      for (var p2 = 0; p2 < n && !moved; p2++) {
        if (!pegs2[p2]) continue;
        var pr2 = hi.cells[p2][0], pc2 = hi.cells[p2][1];
        for (var d2 = 0; d2 < 4 && !moved; d2++) {
          var br2 = pr2 + DIRS[d2][0], bc2 = pc2 + DIRS[d2][1], ar2 = pr2 + 2 * DIRS[d2][0], ac2 = pc2 + 2 * DIRS[d2][1];
          var bi2 = hi.map[br2 + ',' + bc2], ai2 = hi.map[ar2 + ',' + ac2];
          if (bi2 === undefined || ai2 === undefined || pegs2[bi2] || pegs2[ai2]) continue;
          pegs2[p2] = false; pegs2[bi2] = true; pegs2[ai2] = true; rev.push([ai2, bi2, p2]); cnt++; moved = true;
        }
      }
      if (!moved) break;
    }
    return { board: cfg.b, dim: hi.dim, cells: hi.cells, map: hi.map, n: n, start: pegs2, goal: 1, solution: rev.reverse() };
  }
  function legalMoves(st, pegs) {
    var out = [];
    for (var p = 0; p < st.n; p++) {
      if (!pegs[p]) continue;
      var pr = st.cells[p][0], pc = st.cells[p][1];
      for (var d = 0; d < 4; d++) {
        var br = pr + DIRS[d][0], bc = pc + DIRS[d][1], ar = pr + 2 * DIRS[d][0], ac = pc + 2 * DIRS[d][1];
        var bi = st.map[br + ',' + bc], ai = st.map[ar + ',' + ac];
        if (bi === undefined || ai === undefined) continue;
        if (pegs[bi] && !pegs[ai]) out.push({ from: p, over: bi, to: ai });
      }
    }
    return out;
  }
  KP.logic = KP.logic || {};
  KP.logic.peg = { BOARDS: BOARDS, STAGES: STAGES, make: make, legalMoves: legalMoves };

  KP.register('peg', {
    titleKey: 'g_peg',
    stages: STAGES,
    render: function (root, ctx) {
      var st = make(ctx.stage, 28600 + ctx.stage * 43);
      var pegs = st.start.slice(), sel = -1, slides = 0, over = false;
      KP.logic.peg.live = st;
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      var gridEl = KP.h('div', { class: 'peggrid peggrid--' + st.dim });
      gridEl.style.gridTemplateColumns = 'repeat(' + st.dim + ', 1fr)';
      var cells = {};
      st.cells.forEach(function (rc, idx) {
        var b = KP.h('button', { class: 'pegcell', type: 'button', 'data-hole': String(idx), 'aria-label': String(idx + 1) });
        b.style.gridRow = String(rc[0] + 1); b.style.gridColumn = String(rc[1] + 1);
        b.addEventListener('click', function () { onHole(idx); });
        gridEl.appendChild(b); cells[idx] = b;
      });
      var ctrls = KP.h('div', { class: 'ctrls' }, [KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })]);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(gridEl); root.appendChild(ctrls); root.appendChild(holder);

      function left() { var c = 0; for (var i = 0; i < pegs.length; i++) if (pegs[i]) c++; return c; }
      function paint() {
        for (var i = 0; i < st.n; i++) {
          var el = cells[i];
          el.className = 'pegcell' + (pegs[i] ? ' is-peg' : ' is-empty') + (sel === i ? ' is-sel' : '');
        }
        status.textContent = KP.t('pg_status', { b: KP.t(KP.logic.peg.STAGES[ctx.stage].b === 'plus' ? 'pg_boardPlus' : (KP.logic.peg.STAGES[ctx.stage].b === 'cross' ? 'pg_boardCross' : 'pg_boardDiamond')), n: left() });
      }
      function onHole(idx) {
        if (over) return;
        if (pegs[idx]) { sel = sel === idx ? -1 : idx; if (KP.sfx) KP.sfx.play('click'); paint(); return; }
        if (sel < 0) return;
        var mv = null, ms = legalMoves(st, pegs);
        for (var i = 0; i < ms.length; i++) if (ms[i].from === sel && ms[i].to === idx) { mv = ms[i]; break; }
        if (!mv) { ctx.toast(KP.t('pg_bad')); if (KP.sfx) KP.sfx.play('bad'); sel = -1; paint(); return; }
        pegs[mv.from] = false; pegs[mv.over] = false; pegs[mv.to] = true;
        slides++; sel = -1;
        if (KP.sfx) KP.sfx.play('jump');
        paint();
        if (left() === 1) {
          over = true;
          status.textContent = KP.t('pg_win');
          if (KP.sfx) KP.sfx.play('win');
          holder.appendChild(ctx.clearStage({ title: KP.t('pg_win'), sub: KP.t('pg_winSub', { m: slides }), stars: '★★★' }));
        } else if (!legalMoves(st, pegs).length) {
          over = true;
          status.textContent = KP.t('loseTitle');
          if (KP.sfx) KP.sfx.play('lose');
          holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('pg_loseSub', { n: left() }) }));
        }
      }
      paint();
    }
  });
})();
