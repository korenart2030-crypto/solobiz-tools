/* KORENART PLAY — 오목/五目並べ/五子棋 (9×9 → 15×15, 입문·초급·중급·고수 AI) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGES = [
    { b: 9, lv: 0 }, { b: 9, lv: 1 }, { b: 13, lv: 1 },
    { b: 13, lv: 2 }, { b: 15, lv: 2 }, { b: 15, lv: 3 }
  ];
  var DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];

  function inB(b, r, c) { return r >= 0 && r < b && c >= 0 && c < b; }

  function winLine(bd, b, r, c, p) {
    for (var d = 0; d < 4; d++) {
      var dr = DIRS[d][0], dc = DIRS[d][1];
      var cells = [[r, c]];
      var rr, cc, s;
      for (s = 1; s < 5; s++) { rr = r + dr * s; cc = c + dc * s; if (inB(b, rr, cc) && bd[rr * b + cc] === p) cells.push([rr, cc]); else break; }
      for (s = 1; s < 5; s++) { rr = r - dr * s; cc = c - dc * s; if (inB(b, rr, cc) && bd[rr * b + cc] === p) cells.unshift([rr, cc]); else break; }
      if (cells.length >= 5) return cells.slice(0, 5 + (cells.length - 5));
    }
    return null;
  }

  function pat(cnt, open) {
    if (cnt >= 5) return 1000000;
    if (cnt === 4) return open === 2 ? 100000 : (open === 1 ? 12000 : 0);
    if (cnt === 3) return open === 2 ? 9000 : (open === 1 ? 900 : 0);
    if (cnt === 2) return open === 2 ? 500 : (open === 1 ? 90 : 0);
    if (cnt === 1) return open === 2 ? 30 : (open === 1 ? 8 : 0);
    return 0;
  }

  function pointScore(bd, b, r, c, p) {
    var total = 0;
    for (var d = 0; d < 4; d++) {
      var dr = DIRS[d][0], dc = DIRS[d][1];
      var cnt = 1, open = 0, rr, cc;
      rr = r + dr; cc = c + dc;
      while (inB(b, rr, cc) && bd[rr * b + cc] === p) { cnt++; rr += dr; cc += dc; }
      if (inB(b, rr, cc) && bd[rr * b + cc] === 0) open++;
      rr = r - dr; cc = c - dc;
      while (inB(b, rr, cc) && bd[rr * b + cc] === p) { cnt++; rr -= dr; cc -= dc; }
      if (inB(b, rr, cc) && bd[rr * b + cc] === 0) open++;
      total += pat(cnt, open);
    }
    return total;
  }

  function candidates(bd, b) {
    var out = [], any = false, i;
    for (i = 0; i < b * b; i++) if (bd[i]) { any = true; break; }
    if (!any) return [[(b >> 1), (b >> 1)]];
    for (var r = 0; r < b; r++) for (var c = 0; c < b; c++) {
      if (bd[r * b + c]) continue;
      var near = false;
      for (var dr = -2; dr <= 2 && !near; dr++) for (var dc = -2; dc <= 2; dc++) {
        var rr = r + dr, cc = c + dc;
        if (inB(b, rr, cc) && bd[rr * b + cc]) { near = true; break; }
      }
      if (near) out.push([r, c]);
    }
    return out;
  }

  function bestReply(bd, b, p) {
    var cs = candidates(bd, b), best = 0;
    for (var i = 0; i < cs.length; i++) {
      var s = pointScore(bd, b, cs[i][0], cs[i][1], p) + 0.55 * pointScore(bd, b, cs[i][0], cs[i][1], 3 - p);
      if (s > best) best = s;
    }
    return best;
  }

  function aiMove(bd, b, lv, rnd) {
    var cs = candidates(bd, b);
    if (!cs.length) return null;
    if (cs.length === 1) return cs[0];
    var scored = cs.map(function (p) {
      return { r: p[0], c: p[1], atk: pointScore(bd, b, p[0], p[1], 2), def: pointScore(bd, b, p[0], p[1], 1) };
    });
    var win = null, block = null, i;
    for (i = 0; i < scored.length; i++) {
      if (!win && scored[i].atk >= 1000000) win = scored[i];
      if (!block && scored[i].def >= 1000000) block = scored[i];
    }
    if (win) return [win.r, win.c];
    if (block) {
      if (lv > 0 || rnd() < 0.45) return [block.r, block.c];
    }
    var wDef = lv === 0 ? 0.35 : (lv === 1 ? 0.75 : (lv === 2 ? 0.95 : 1.0));
    var noiseMax = lv === 0 ? 5 : (lv === 1 ? 3 : (lv === 2 ? 1 : 0));
    var randProb = lv === 0 ? 0.28 : (lv === 1 ? 0.12 : 0);
    for (i = 0; i < scored.length; i++) scored[i].s = scored[i].atk + wDef * scored[i].def;
    scored.sort(function (a, c) { return c.s - a.s; });
    if (lv === 3) {
      var top = scored.slice(0, 8), bestNet = -Infinity, bestMv = top[0];
      for (i = 0; i < top.length; i++) {
        var x = top[i];
        bd[x.r * b + x.c] = 2;
        var reply = bestReply(bd, b, 1);
        bd[x.r * b + x.c] = 0;
        var net = x.atk + 0.9 * x.def - 0.8 * reply;
        if (net > bestNet) { bestNet = net; bestMv = x; }
      }
      return [bestMv.r, bestMv.c];
    }
    if (randProb && rnd() < randProb) {
      var q = cs[Math.floor(rnd() * cs.length)];
      return [q[0], q[1]];
    }
    var k = Math.min(noiseMax, scored.length - 1);
    var pick = scored[Math.floor(rnd() * (k + 1))];
    return [pick.r, pick.c];
  }

  KP.logic = KP.logic || {};
  KP.logic.gomoku = { winLine: winLine, pointScore: pointScore, aiMove: aiMove, candidates: candidates, STAGES: STAGES };

  KP.register('gomoku', {
    titleKey: 'g_gomoku',
    stages: STAGES,
    levelKeys: ['lv0', 'lv1', 'lv2', 'lv3'],
    levelStages: [0, 1, 3, 5],
    render: function (root, ctx) {
      var st = STAGES[ctx.stage], b = st.b, lv = st.lv;
      var rnd = KP.rng(9001 + ctx.stage * 131);
      var bd = new Array(b * b); for (var z = 0; z < b * b; z++) bd[z] = 0;
      var turn = 1, over = false, busy = false, history = [], lastCell = null;

      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      var holder = KP.h('div');
      var board = KP.board({ cols: b, onCell: onCell });
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-undo': '1', onclick: undo, text: KP.t('undo') }),
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status);
      root.appendChild(board.wrap);
      root.appendChild(ctrls);
      root.appendChild(holder);

      function updateStatus(extra) {
        var s;
        if (over) s = extra || '';
        else if (turn === 1) s = KP.t('gomokuTurn', { n: b, lv: KP.t('lv' + lv) });
        else s = KP.t('aiThinking');
        status.textContent = s;
      }
      updateStatus();

      function markLast(r, c) {
        if (lastCell) lastCell.classList.remove('is-last');
        lastCell = board.cells[r][c];
        lastCell.classList.add('is-last');
      }
      function place(r, c, p) {
        bd[r * b + c] = p;
        var cell = board.cells[r][c];
        KP.clear(cell);
        cell.appendChild(KP.h('span', { class: 'stone ' + (p === 1 ? 'stone--b' : 'stone--w') }));
        history.push([r, c]);
        markLast(r, c);
      }
      function onCell(r, c) {
        if (over || busy || turn !== 1 || bd[r * b + c]) return;
        place(r, c, 1);
        var line = winLine(bd, b, r, c, 1);
        if (line) { finish(1, line); return; }
        if (history.length >= b * b) { finish(0, null); return; }
        turn = 2; busy = true; updateStatus();
        setTimeout(function () { aiTurn(); }, 240);
      }
      function aiTurn() {
        if (over) return;
        var mv = aiMove(bd, b, lv, rnd);
        busy = false;
        if (!mv) { finish(0, null); return; }
        place(mv[0], mv[1], 2);
        var line = winLine(bd, b, mv[0], mv[1], 2);
        if (line) { finish(2, line); return; }
        if (history.length >= b * b) { finish(0, null); return; }
        turn = 1; updateStatus();
      }
      function undo() {
        if (over || busy || !history.length) return;
        var n = Math.min(2, history.length);
        for (var i = 0; i < n; i++) {
          var m = history.pop();
          bd[m[0] * b + m[1]] = 0;
          KP.clear(board.cells[m[0]][m[1]]);
        }
        if (lastCell) lastCell.classList.remove('is-last');
        lastCell = null;
        if (history.length) { var lm = history[history.length - 1]; markLast(lm[0], lm[1]); }
        turn = 1;
        updateStatus();
      }
      function finish(winner, line) {
        over = true; busy = false;
        if (line) line.forEach(function (p) { board.cells[p[0]][p[1]].classList.add('is-win'); });
        if (winner === 1) {
          updateStatus(KP.t('gomokuWin'));
          var panel = ctx.clearStage({
            title: KP.t('gomokuWin'),
            sub: KP.t('gomokuWinSub', { n: b, lv: KP.t('lv' + lv) }),
            stars: '★★★'
          });
          holder.appendChild(panel);
        } else {
          updateStatus(winner === 2 ? KP.t('loseTitle') : '');
          holder.appendChild(KP.h('div', { class: 'result' }, [
            KP.h('h3', { text: winner === 2 ? KP.t('loseTitle') : KP.t('drawTitle') }),
            KP.h('p', { text: KP.t('gomokuLoseSub') }),
            KP.h('div', { class: 'ctrls' }, [
              KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-kn-again': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
            ])
          ]));
        }
      }
    }
  });
})();
