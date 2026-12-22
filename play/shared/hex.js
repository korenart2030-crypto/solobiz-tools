/* GAMEOK 5탄(pack2) — 헥스 (육각형 판 · 빨강 좌우 연결 vs 흰색 상하 연결 · AI 턴제 전략 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = [
    { n: 7, lv: 0 }, { n: 7, lv: 0 }, { n: 7, lv: 1 }, { n: 7, lv: 1 },
    { n: 9, lv: 1 }, { n: 9, lv: 2 }, { n: 9, lv: 2 }, { n: 9, lv: 3 }, { n: 9, lv: 3 }, { n: 9, lv: 4 },
    { n: 11, lv: 4 }, { n: 11, lv: 5 }, { n: 11, lv: 5 }, { n: 11, lv: 6 }, { n: 11, lv: 6 }, { n: 11, lv: 7 }
  ];
  function neighbors(r, c, n) {
    var out = [];
    if (r % 2 === 0) {
      out = [[r - 1, c - 1], [r - 1, c], [r, c - 1], [r, c + 1], [r + 1, c - 1], [r + 1, c]];
    } else {
      out = [[r - 1, c], [r - 1, c + 1], [r, c - 1], [r, c + 1], [r + 1, c], [r + 1, c + 1]];
    }
    return out.filter(function (p) { return p[0] >= 0 && p[0] < n && p[1] >= 0 && p[1] < n; });
  }
  function winner(bd, n) {
    function conn(p, leftRight) {
      var seen = {}, stack = [];
      for (var i = 0; i < n; i++) {
        var r0 = leftRight ? i : 0, c0 = leftRight ? 0 : i;
        if (bd[r0 * n + c0] === p) { seen[r0 * n + c0] = 1; stack.push([r0, c0]); }
      }
      while (stack.length) {
        var cur = stack.pop(), r = cur[0], c = cur[1];
        if (leftRight ? c === n - 1 : r === n - 1) return true;
        var nb = neighbors(r, c, n);
        for (var k = 0; k < nb.length; k++) {
          var rr = nb[k][0], cc = nb[k][1], idx = rr * n + cc;
          if (!seen[idx] && bd[idx] === p) { seen[idx] = 1; stack.push([rr, cc]); }
        }
      }
      return false;
    }
    if (conn(1, true)) return 1;
    if (conn(2, false)) return 2;
    return 0;
  }
  /* 0-1 BFS 최단 경로: 자기 돌 0, 빈 칸 1, 상대 돌 막힘 */
  function sideDist(bd, n, p) {
    var INF = 1e9, dist = new Array(n * n);
    for (var i = 0; i < n * n; i++) dist[i] = INF;
    var dq = [];
    function push(cell, cost, front) { if (cost < dist[cell]) { dist[cell] = cost; if (front) dq.unshift([cell, cost]); else dq.push([cell, cost]); } }
    for (var k = 0; k < n; k++) {
      var r0 = p === 1 ? k : 0, c0 = p === 1 ? 0 : k, idx0 = r0 * n + c0;
      if (bd[idx0] === 3 - p) continue;
      push(idx0, bd[idx0] === p ? 0 : 1, true);
    }
    var guard = 0;
    while (dq.length && guard++ < 20000) {
      var cur = dq.shift(), idx = cur[0], d = cur[1];
      if (d > dist[idx]) continue;
      var r = Math.floor(idx / n), c = idx % n;
      if ((p === 1 && c === n - 1) || (p === 2 && r === n - 1)) return d;
      var nb = neighbors(r, c, n);
      for (var j = 0; j < nb.length; j++) {
        var rr = nb[j][0], cc = nb[j][1], ni = rr * n + cc, v = bd[ni];
        if (v === 3 - p) continue;
        push(ni, d + (v === p ? 0 : 1), v === p);
      }
    }
    return INF;
  }
  function bestMove(bd, n, lv, rnd) {
    var rr = rnd || Math.random;
    var legal = [];
    for (var i = 0; i < n * n; i++) if (!bd[i]) legal.push(i);
    if (!legal.length) return -1;
    if (lv === 0 && rr() < 0.45) return legal[Math.floor(rr() * legal.length)];
    var scored = legal.map(function (idx) {
      var nb = bd.slice(); nb[idx] = 2;
      var d2 = sideDist(nb, n, 2), d1 = sideDist(nb, n, 1);
      return { idx: idx, sc: (d1 - d2) + (rr() - 0.5) * (lv <= 2 ? 1.6 : 0.4) };
    });
    scored.sort(function (a, b) { return b.sc - a.sc; });
    var k = lv <= 1 ? 3 : (lv <= 3 ? 2 : 1);
    /* 골든 밸런스: 초고수(lv>=6)도 30% 확률로 2순위 수 고려 */
    if (k === 1 && lv >= 6 && rr() < 0.30) k = 2;
    return scored[Math.min(scored.length - 1, Math.floor(rr() * k))].idx;
  }
  KP.logic = KP.logic || {};
  KP.logic.hex = { STAGES: STAGES, neighbors: neighbors, winner: winner, sideDist: sideDist, bestMove: bestMove };

  KP.register('hex', {
    titleKey: 'g_hex',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], n = cfg.n;
      var bd = new Array(n * n); for (var z = 0; z < n * n; z++) bd[z] = 0;
      var rnd = KP.rng(31400 + ctx.stage * 71);
      var turn = 1, over = false, busy = false, moves = 0;
      var status = KP.h('div', { class: 'statusbar', 'data-hx-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-hx-chip': '1' });
      var wrap = KP.h('div', { class: 'hxwrap' });
      var board = KP.h('div', { class: 'hxboard', 'data-hx-board': '1' });
      var W = n + 0.5, H = (n - 1) * 0.866 + 1.1547;
      board.style.aspectRatio = String((W) + ' / ' + (H.toFixed(3)));
      var cells = [];
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
        var b = KP.h('button', { class: 'hxcell', type: 'button', 'data-hx-cell': String(r * n + c), 'data-r': String(r), 'data-c': String(c), 'aria-label': KP.t('hx_cellAria', { r: r + 1, c: c + 1 }) });
        b.style.left = ((c + (r % 2 ? 0.5 : 0)) / W * 100).toFixed(3) + '%';
        b.style.top = (r * 0.866 / H * 100).toFixed(3) + '%';
        b.style.width = (1 / W * 100).toFixed(3) + '%';
        b.style.height = (1.1547 / H * 100).toFixed(3) + '%';
        b.addEventListener('click', (function (ix) { return function () { onCell(ix); }; })(r * n + c));
        board.appendChild(b); cells.push(b);
      }
      wrap.appendChild(board);
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(wrap); root.appendChild(ctrls); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() {
        for (var i = 0; i < n * n; i++) {
          cells[i].classList.toggle('is-red', bd[i] === 1);
          cells[i].classList.toggle('is-white', bd[i] === 2);
          cells[i].disabled = over || !!bd[i];
        }
        chip.textContent = KP.t('hx_chip', { n: n, m: moves });
        if (!over) status.textContent = busy ? KP.t('aiThinking') : KP.t('hx_status', { n: n });
        KP.logic.hex.live = { bd: bd, n: n, turn: turn, over: over, moves: moves };
      }
      function onCell(idx) {
        if (over || busy || turn !== 1 || bd[idx]) return;
        bd[idx] = 1; moves++;
        if (KP.sfx) KP.sfx.play('stone');
        var w = winner(bd, n);
        if (w === 1) { finish(1); return; }
        if (moves >= n * n) { finish(0); return; }
        turn = 2; busy = true; paint();
        setTimeout(function () {
          if (over) return;
          var ai = bestMove(bd, n, cfg.lv, rnd);
          if (ai >= 0) { bd[ai] = 2; moves++; if (KP.sfx) KP.sfx.play('stone'); }
          var w2 = winner(bd, n);
          busy = false;
          if (w2 === 2) { finish(2); return; }
          if (moves >= n * n) { finish(0); return; }
          turn = 1; paint();
        }, 220);
      }
      function finish(w) {
        over = true; busy = false; paint();
        if (w === 1) {
          status.textContent = KP.t('hx_win');
          if (KP.act && KP.act.show) KP.act.show('⬡', KP.t('hx_win'), { sfx: 'win', speak: KP.t('hx_winSpeak') });
          holder.appendChild(ctx.clearStage({ title: KP.t('hx_win'), sub: KP.t('hx_winSub', { n: n, m: moves }), stars: '★★★' }));
        } else if (w === 2) {
          status.textContent = KP.t('loseTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('hx_loseSub', { n: n }) }));
        } else {
          status.textContent = KP.t('drawTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('drawTitle'), sub: KP.t('hx_drawSub') }));
        }
      }
      paint();
    }
  });
})();
