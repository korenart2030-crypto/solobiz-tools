/* GAMEOK v6(pack3) — 버블 슈터 (8×10 격자 · 같은 색 3개 터뜨리기 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var W = 8, H = 10, COLORS = 5;
  var ROWS = [4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 7, 8, 8, 8, 9, 9];
  var SHOTS = [30, 30, 30, 30, 34, 34, 34, 34, 38, 38, 38, 38, 42, 42, 42, 42];
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ rows: ROWS[i], shots: SHOTS[i], colors: i < 4 ? 3 : (i < 8 ? 4 : 5) });
  var HEX = ['#C0392B', '#2471A3', '#1E8449', '#D4AC0D', '#7D3C98'];
  var CH = ['bub_red', 'bub_blue', 'bub_green', 'bub_yellow', 'bub_purple'];
  function sameCluster(g, r, c, color) {
    if (r < 0 || c < 0 || r >= H || c >= W || g[r * W + c] !== color) return [];
    var seen = {}, st = [[r, c]], out = []; seen[r * W + c] = 1;
    while (st.length) {
      var cur = st.pop(), cr = cur[0], cc = cur[1]; out.push(cr * W + cc);
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var rr = cr + d[0], cc2 = cc + d[1];
        if (rr >= 0 && cc2 >= 0 && rr < H && cc2 < W && !seen[rr * W + cc2] && g[rr * W + cc2] === color) { seen[rr * W + cc2] = 1; st.push([rr, cc2]); }
      });
    }
    return out;
  }
  KP.logic = KP.logic || {};
  KP.logic.bubbles = { STAGES: STAGES, W: W, H: H, sameCluster: sameCluster, HEX: HEX };

  KP.register('bubbles', {
    titleKey: 'g_bubbles', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], rnd = KP.rng(((Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0) + ctx.stage * 223 + 67);
      var grid = new Array(W * H).fill(-1);
      for (var r = 0; r < cfg.rows; r++) for (var c = 0; c < W; c++) grid[r * W + c] = Math.floor(rnd() * cfg.colors);
      var curColor = Math.floor(rnd() * cfg.colors), shots = cfg.shots, score = 0, over = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-bb-status': '1', text: KP.t('bb_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-bb-chip': '1' });
      var msg = KP.v6.msg();
      var gridEl = KP.h('div', { class: 'v6grid', 'data-bb-grid': '1' });
      gridEl.style.cssText = 'grid-template-columns:repeat(' + W + ',1fr);width:min(94vw,320px);gap:2px';
      var cells = [];
      for (var i = 0; i < W * H; i++) {
        var d = KP.h('div', { class: 'v6cell', 'data-bb-cell': String(i) });
        d.style.cssText = 'aspect-ratio:1/1;border-radius:50%;border:0;cursor:default';
        gridEl.appendChild(d); cells.push(d);
      }
      var nextChip = KP.h('div', { class: 'v6chip', 'data-bb-next': '1' });
      var btnRow = KP.h('div', { class: 'v6row', 'data-bb-cols': '1' });
      var colBtns = [];
      for (var c2 = 0; c2 < W; c2++) {
        (function (cc) { var b = KP.v6.btn('▼', 'btn--primary', { 'data-bb-col': String(cc) }, function () { shoot(cc); }); b.style.minWidth = '34px'; b.style.padding = '6px 0'; btnRow.appendChild(b); colBtns.push(b); })(c2);
      }
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(nextChip); root.appendChild(msg); root.appendChild(gridEl); root.appendChild(btnRow);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('bb_hint'), 'btn--gold', { 'data-bb-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() {
        var left = 0;
        for (var i = 0; i < W * H; i++) { var v = grid[i]; cells[i].style.background = v >= 0 ? HEX[v] : 'transparent'; if (v >= 0) left++; }
        chip.textContent = KP.t('bb_chip', { s: score, n: shots, l: left });
        nextChip.textContent = KP.t('bb_next') + ' ' + KP.t(CH[curColor]) + ' ●';
        nextChip.style.color = HEX[curColor];
        KP.logic.bubbles.live = { shots: shots, score: score, left: left, color: curColor, over: over };
        return left;
      }
      function shoot(col) {
        if (over) return;
        var row = -1;
        for (var r = H - 1; r >= 0; r--) if (grid[r * W + col] < 0) { row = r; break; }
        if (row < 0) { KP.v6.setMsg(msg, KP.t('bb_full'), true); return; }
        grid[row * W + col] = curColor; shots--; KP.v6.sfx('tile');
        var cl = sameCluster(grid, row, col, curColor);
        if (cl.length >= 3) { cl.forEach(function (idx) { grid[idx] = -1; }); score += cl.length * 10; KP.v6.sfx('gogo'); KP.v6.setMsg(msg, '+' + cl.length); }
        else KP.v6.setMsg(msg, '');
        curColor = Math.floor(rnd() * cfg.colors);
        var left = paint();
        if (left === 0) {
          over = true; status.textContent = KP.t('bb_win');
          KP.v6.win(holder, ctx, { title: KP.t('bb_win'), subKey: 'bb_winSub', vars: { s: score }, speak: KP.t('bb_win') });
          return;
        }
        if (shots <= 0) {
          over = true; status.textContent = KP.t('v6_loseTitle');
          KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'bb_loseSub', vars: { l: left, s: score } });
        }
      }
      function hint() {
        if (over) return;
        // 무지개 폭탄: 가장 적은 색의 버블을 모두 제거
        var cnt = {}; for (var i = 0; i < grid.length; i++) if (grid[i] >= 0) cnt[grid[i]] = (cnt[grid[i]] || 0) + 1;
        var best = -1, bn = 1e9; for (var k in cnt) if (cnt[k] < bn) { bn = cnt[k]; best = +k; }
        if (best < 0) return;
        for (var j = 0; j < grid.length; j++) if (grid[j] === best) grid[j] = -1;
        score += bn * 10; KP.v6.sfx('gogo'); var left = paint();
        if (left === 0) {
          over = true; status.textContent = KP.t('bb_win');
          KP.v6.win(holder, ctx, { title: KP.t('bb_win'), subKey: 'bb_winSub', vars: { s: score }, speak: KP.t('bb_win') });
        }
      }
      paint();
    }
  });
})();
