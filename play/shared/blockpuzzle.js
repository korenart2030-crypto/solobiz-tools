/* GAMEOK 4탄 — 블록 퍼즐 10×10 (목표 점수 · 줄 깨기 · 15단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGES = [
    { t: 120, bl: 0 }, { t: 180, bl: 0 }, { t: 240, bl: 0 }, { t: 300, bl: 0 },
    { t: 400, bl: 2 }, { t: 520, bl: 2 }, { t: 640, bl: 4 }, { t: 780, bl: 4 },
    { t: 920, bl: 6 }, { t: 1080, bl: 6 }, { t: 1240, bl: 8 }, { t: 1420, bl: 8 },
    { t: 1600, bl: 10 }, { t: 1800, bl: 12 }, { t: 2000, bl: 14 }
  ];
  var SHAPES = [
    [[0, 0]],
    [[0, 0], [0, 1]], [[0, 0], [1, 0]],
    [[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [2, 0]],
    [[0, 0], [0, 1], [0, 2], [0, 3]], [[0, 0], [1, 0], [2, 0], [3, 0]],
    [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]], [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]],
    [[0, 0], [0, 1], [1, 0], [1, 1]],
    [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]],
    [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]],
    [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1]],
    [[0, 0], [1, 0], [1, 1]], [[0, 1], [1, 0], [1, 1]],
    [[0, 0], [1, 0], [2, 0], [2, 1]], [[0, 1], [1, 1], [2, 0], [2, 1]],
    [[0, 1], [0, 2], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 1], [1, 2]],
    [[0, 0], [0, 1], [0, 2], [1, 1]], [[0, 1], [1, 0], [1, 1], [1, 2]]
  ];
  var W = 10, H = 10;
  function newGame(stage, seed) {
    var cfg = STAGES[stage] || STAGES[0];
    var rnd = KP.rng(seed || (15300 + stage * 89));
    var grid = new Array(W * H); for (var i = 0; i < W * H; i++) grid[i] = 0;
    var placed = 0, guard = 0;
    while (placed < cfg.bl && guard++ < 400) {
      var idx = Math.floor(rnd() * W * H);
      if (grid[idx]) continue;
      grid[idx] = 2; placed++;
    }
    var st = { grid: grid, tray: [], score: 0, lines: 0, target: cfg.t, rnd: rnd, over: false };
    refill(st);
    return st;
  }
  function refill(st) {
    for (var i = 0; i < 3; i++) st.tray[i] = Math.floor(st.rnd() * SHAPES.length);
  }
  function canPlace(grid, shape, r, c) {
    for (var i = 0; i < shape.length; i++) {
      var rr = r + shape[i][0], cc = c + shape[i][1];
      if (rr < 0 || rr >= H || cc < 0 || cc >= W) return false;
      if (grid[rr * W + cc] !== 0) return false;
    }
    return true;
  }
  function anyPlacement(st) {
    for (var t = 0; t < 3; t++) {
      if (st.tray[t] < 0) continue;
      var sh = SHAPES[st.tray[t]];
      for (var r = 0; r < H; r++) for (var c = 0; c < W; c++) if (canPlace(st.grid, sh, r, c)) return true;
    }
    return false;
  }
  function place(st, trayIdx, r, c) {
    var t = st.tray[trayIdx]; if (t < 0) return null;
    var sh = SHAPES[t]; if (!canPlace(st.grid, sh, r, c)) return null;
    for (var i = 0; i < sh.length; i++) st.grid[(r + sh[i][0]) * W + (c + sh[i][1])] = 1;
    st.score += sh.length;
    /* 줄 깨기 */
    var lines = 0;
    for (var rr = 0; rr < H; rr++) {
      var full = true;
      for (var cc = 0; cc < W; cc++) if (!st.grid[rr * W + cc]) { full = false; break; }
      if (full) { lines++; for (var cc2 = 0; cc2 < W; cc2++) st.grid[rr * W + cc2] = 0; }
    }
    for (var cc3 = 0; cc3 < W; cc3++) {
      var fullc = true;
      for (var rr2 = 0; rr2 < H; rr2++) if (!st.grid[rr2 * W + cc3]) { fullc = false; break; }
      if (fullc) { lines++; for (var rr3 = 0; rr3 < H; rr3++) st.grid[rr3 * W + cc3] = 0; }
    }
    if (lines) { st.score += 100 * lines + 50 * Math.max(0, lines - 1); st.lines += lines; }
    st.tray[trayIdx] = -1;
    var empty = true; for (var k = 0; k < 3; k++) if (st.tray[k] >= 0) empty = false;
    if (empty) refill(st);
    return { lines: lines, gained: sh.length };
  }
  /* 탐욕 제안(테스트·힌트): 즉시 점수 + 빈칸 회복 + 구석 유도 */
  function best(st) {
    var bestMv = null, bestV = -Infinity;
    for (var t = 0; t < 3; t++) {
      if (st.tray[t] < 0) continue;
      var sh = SHAPES[st.tray[t]];
      for (var r = 0; r < H; r++) for (var c = 0; c < W; c++) {
        if (!canPlace(st.grid, sh, r, c)) continue;
        var tmp = { grid: st.grid.slice(), tray: st.tray.slice(), score: st.score, lines: st.lines, target: st.target, rnd: st.rnd };
        var res = place(tmp, t, r, c);
        var lines = res.lines;
        /* 평가: 줄 수, 다음 배치 가능성, 벽 인접 */
        var empty = 0, adj = 0;
        for (var i = 0; i < W * H; i++) {
          if (tmp.grid[i] === 0) empty++;
          else {
            var rr = Math.floor(i / W), cc = i % W;
            if (rr === 0 || rr === H - 1 || cc === 0 || cc === W - 1) adj += 2;
            if (rr > 0 && tmp.grid[i - W]) adj++; if (rr < H - 1 && tmp.grid[i + W]) adj++;
            if (cc > 0 && tmp.grid[i - 1]) adj++; if (cc < W - 1 && tmp.grid[i + 1]) adj++;
          }
        }
        var trayOk = 0;
        for (var t2 = 0; t2 < 3; t2++) {
          if (t2 === t) continue;
          if (st.tray[t2] < 0) { trayOk += 20; continue; }
          var sh2 = SHAPES[st.tray[t2]], ok = false;
          for (var r2 = 0; r2 < H && !ok; r2++) for (var c2 = 0; c2 < W; c2++) if (canPlace(tmp.grid, sh2, r2, c2)) { ok = true; break; }
          if (!ok) trayOk -= 120;
        }
        var v = lines * 130 + adj * 0.8 + trayOk + (sh.length * 0.5) + empty * 0.3;
        if (v > bestV) { bestV = v; bestMv = { tray: t, r: r, c: c }; }
      }
    }
    return bestMv;
  }

  KP.logic = KP.logic || {};
  KP.logic.blockpuzzle = { STAGES: STAGES, SHAPES: SHAPES, W: W, H: H, newGame: newGame, place: place, canPlace: canPlace, anyPlacement: anyPlacement, best: best };

  KP.register('blockpuzzle', {
    titleKey: 'g_blockpuzzle',
    stages: STAGES,
    render: function (root, ctx) {
      var st = newGame(ctx.stage, 15300 + ctx.stage * 89);
      var sel = -1, over = false;
      KP.logic.blockpuzzle.live = st;
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      var gridEl = KP.h('div', { class: 'bpgrid' });
      var cells = [];
      for (var i = 0; i < W * H; i++) {
        var b = KP.h('button', { class: 'bpcell', type: 'button', 'data-idx': String(i) });
        b.addEventListener('click', (function (ii) { return function () { onCell(ii); }; })(i));
        gridEl.appendChild(b); cells.push(b);
      }
      var trayEl = KP.h('div', { class: 'bptray' });
      var ctrls = KP.h('div', { class: 'ctrls' }, [KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })]);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(gridEl); root.appendChild(trayEl); root.appendChild(ctrls); root.appendChild(holder);

      function pieceSvg(sh) {
        var maxR = 0, maxC = 0;
        sh.forEach(function (p) { if (p[0] > maxR) maxR = p[0]; if (p[1] > maxC) maxC = p[1]; });
        var s = '<svg viewBox="0 0 ' + (maxC + 1) + ' ' + (maxR + 1) + '" class="bppiece__svg" aria-hidden="true">';
        sh.forEach(function (p) { s += '<rect x="' + p[1] + '" y="' + p[0] + '" width="1" height="1" rx="0.16" fill="currentColor"/>'; });
        return s + '</svg>';
      }
      function paint() {
        var preview = {};
        if (sel >= 0 && st.tray[sel] >= 0) {
          var shp = SHAPES[st.tray[sel]];
          var hint = best(st);
          /* 선택한 조각이 놓일 수 있는 모든 자리를 미리보기로 */
          for (var rr = 0; rr < H; rr++) for (var cc = 0; cc < W; cc++) {
            if (canPlace(st.grid, shp, rr, cc)) shp.forEach(function (p) { preview[(rr + p[0]) * W + (cc + p[1])] = true; });
          }
        }
        for (var i = 0; i < W * H; i++) {
          var v = st.grid[i], el = cells[i];
          el.className = 'bpcell' + (v === 1 ? ' is-on' : (v === 2 ? ' is-blk' : '')) + (preview[i] ? ' is-ok' : '');
        }
        KP.clear(trayEl);
        for (var t = 0; t < 3; t++) {
          var ti = st.tray[t];
          var tb = KP.h('button', { class: 'bppiece' + (sel === t ? ' is-sel' : '') + (ti < 0 ? ' is-used' : ''), type: 'button', 'data-tray': String(t), 'aria-label': 'piece ' + (t + 1) });
          if (ti >= 0) tb.innerHTML = pieceSvg(SHAPES[ti]);
          tb.addEventListener('click', (function (tt) { return function () { if (over || st.tray[tt] < 0) return; sel = sel === tt ? -1 : tt; if (KP.sfx) KP.sfx.play('click'); paint(); }; })(t));
          trayEl.appendChild(tb);
        }
        status.textContent = KP.t('bp_status', { t: st.target, s: st.score });
      }
      function onCell(idx) {
        if (over) return;
        if (sel < 0) { ctx.toast(KP.t('bp_status', { t: st.target, s: st.score })); return; }
        var r = Math.floor(idx / W), c = idx % W;
        var res = place(st, sel, r, c);
        if (!res) { if (KP.sfx) KP.sfx.play('bad'); return; }
        if (KP.sfx) KP.sfx.play(res.lines ? 'win' : 'tile');
        sel = -1;
        paint();
        if (st.score >= st.target) {
          over = true; status.textContent = KP.t('bp_win');
          holder.appendChild(ctx.clearStage({ title: KP.t('bp_win'), sub: KP.t('bp_winSub', { s: st.score, l: st.lines }), stars: '★★★' }));
          return;
        }
        if (!anyPlacement(st)) {
          over = true; status.textContent = KP.t('loseTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('bp_loseSub', { s: st.score }) }));
        }
      }
      paint();
    }
  });
})();
