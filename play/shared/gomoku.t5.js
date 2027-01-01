/* KORENART PLAY — 오목/五目並べ/五子棋 (9×9 → 15×15, 입문·초급·중급·고수 AI) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  /* 2026-12-25 RB-P3-02 — AI 응수 setTimeout 가드: 세션 토큰 + 나가기(onCleanup) 시 전 타이머 해제 (유령 응수 0) */
  var __kpSess = 0;
  /* 2026-12-22 Wave 2 — 피아 방향성 콜아웃(나=아래 · 상대/AI=위) */
  function vc(who, key, extra, opts) { try { if (KP.voice && KP.voice.game) return KP.voice.game(who, key, extra, opts); } catch (e) {} return false; }
  /* 한 수 더 두면 바로 이기는 자리가 있는지(즉시 5목 위협) */
  function hasImmediateWin(bd0, bb, p) {
    for (var i = 0; i < bb * bb; i++) {
      if (bd0[i]) continue;
      var rr = Math.floor(i / bb), cc = i % bb;
      bd0[i] = p; var w = winLine(bd0, bb, rr, cc, p); bd0[i] = 0;
      if (w) return [rr, cc];
    }
    return null;
  }
  /* 16단계: 초급(입문~초수) · 중급(중수~달인) · 고급(고수~귀곡) · 최고난도(명인·국수) */
  var STAGES = [
    { b: 9, lv: 0 }, { b: 9, lv: 1 }, { b: 9, lv: 1 }, { b: 9, lv: 2 },
    { b: 9, lv: 2 }, { b: 9, lv: 3 }, { b: 13, lv: 3 }, { b: 13, lv: 4 }, { b: 13, lv: 4 }, { b: 13, lv: 5 },
    { b: 13, lv: 5 }, { b: 13, lv: 6 }, { b: 15, lv: 6 }, { b: 15, lv: 7 }, { b: 15, lv: 7 }, { b: 15, lv: 8 }
  ];
  var LEVEL = [
    { wd: 0.35, noise: 5, rp: 0.25, block: 0.6, ply: 0, top: 1 },
    { wd: 0.70, noise: 3, rp: 0.10, block: 1, ply: 0, top: 1 },
    { wd: 0.88, noise: 2, rp: 0.04, block: 1, ply: 0, top: 1 },
    { wd: 0.95, noise: 1, rp: 0, block: 1, ply: 0, top: 1 },
    { wd: 1.00, noise: 1.0, rp: 0, block: 1, ply: 1, top: 6 },
    { wd: 1.04, noise: 1.0, rp: 0, block: 1, ply: 2, top: 8 },
    { wd: 1.08, noise: 0.9, rp: 0, block: 1, ply: 2, top: 8 },
    { wd: 1.10, noise: 0.9, rp: 0, block: 1, ply: 2, top: 10 },
    { wd: 1.12, noise: 0.85, rp: 0, block: 1, ply: 2, top: 10 }
  ];
  var DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];

  /* 2027-01-01 Wave 14 (#123618) — 조기 무승부: 모든 가로·세로·대각 need칸 창을 훑어
     "흑+빈칸"만 가능한 창 0개 AND "백+빈칸"만 가능한 창 0개면 빈칸이 남아 있어도 즉시 무승부 (자유룰) */
  function hasWinWindow(board, size, p, need) {
    need = need || 5;
    var opp = p === 1 ? 2 : 1;
    for (var d = 0; d < 4; d++) {
      var dr = DIRS[d][0], dc = DIRS[d][1];
      for (var r = 0; r < size; r++) for (var c = 0; c < size; c++) {
        var er = r + dr * (need - 1), ec = c + dc * (need - 1);
        if (er < 0 || er >= size || ec < 0 || ec >= size) continue;
        var blocked = false;
        for (var k = 0; k < need; k++) if (board[(r + dr * k) * size + (c + dc * k)] === opp) { blocked = true; break; }
        if (!blocked) return true;
      }
    }
    return false;
  }
  function isDeadBoard(board, size, need) {
    need = need || 5;
    return !hasWinWindow(board, size, 1, need) && !hasWinWindow(board, size, 2, need);
  }
  var DEAD_DRAW_SUB = {
    ko: '더 이상 5개를 이을 자리가 없어요 — 무승부로 끝나요',
    en: 'No spot can make five in a row anymore — the game ends in a draw',
    ja: 'もう五つ並べられる場所がないため、引き分けです',
    zh: '已經沒有可以連成五子的位置，這局和棋',
    de: 'Nirgends sind noch fünf in einer Reihe möglich – Remis',
    fr: 'Plus aucune case ne permet d’aligner cinq – match nul',
    es: 'Ya no hay ninguna casilla para alinear cinco – empate'
  };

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

  function bestThreat(bd, b, p) {
    var cs = candidates(bd, b), best = null, bestS = -1;
    for (var i = 0; i < cs.length; i++) {
      var s = pointScore(bd, b, cs[i][0], cs[i][1], p) + 0.6 * pointScore(bd, b, cs[i][0], cs[i][1], 3 - p);
      if (s > bestS) { bestS = s; best = cs[i]; }
    }
    return { r: best ? best[0] : -1, c: best ? best[1] : -1, score: Math.max(0, bestS) };
  }

  function aiMove(bd, b, lv, rnd) {
    var cs = candidates(bd, b);
    if (!cs.length) return null;
    if (cs.length === 1) return cs[0];
    var cfg = LEVEL[Math.min(LEVEL.length - 1, Math.max(0, lv))];
    var scored = cs.map(function (p) {
      return { r: p[0], c: p[1], atk: pointScore(bd, b, p[0], p[1], 2), def: pointScore(bd, b, p[0], p[1], 1) };
    });
    var win = null, block = null, i;
    for (i = 0; i < scored.length; i++) {
      if (!win && scored[i].atk >= 1000000) win = scored[i];
      if (!block && scored[i].def >= 1000000) block = scored[i];
    }
    if (win) return [win.r, win.c];
    if (block && rnd() < cfg.block) return [block.r, block.c];
    for (i = 0; i < scored.length; i++) scored[i].s = scored[i].atk + cfg.wd * scored[i].def + (rnd() - 0.5) * cfg.noise;
    scored.sort(function (a, c) { return c.s - a.s; });
    if (cfg.rp && rnd() < cfg.rp) {
      var q = cs[Math.floor(rnd() * cs.length)];
      return [q[0], q[1]];
    }
    if (cfg.ply >= 2) {
      var top = scored.slice(0, cfg.top), bestNet = -Infinity, bestMv = top[0];
      for (i = 0; i < top.length; i++) {
        var x = top[i], idx = x.r * b + x.c;
        bd[idx] = 2;
        var oppBest = bestThreat(bd, b, 1);
        var net = x.atk + 0.95 * x.def - 0.85 * oppBest.score;
        if (cfg.ply >= 3 && oppBest.r >= 0) {
          var oi = oppBest.r * b + oppBest.c;
          bd[oi] = 1;
          var followMv = bestThreat(bd, b, 2);
          var follow = followMv.score;
          net += 0.58 * follow;
          /* 최고난이도(ply 4): 내 후속수 뒤 상대의 재반격 위협까지 반영 */
          if (cfg.ply >= 4 && followMv.r >= 0) {
            var fi = followMv.r * b + followMv.c;
            bd[fi] = 2;
            var opp2 = bestThreat(bd, b, 1);
            net -= 0.34 * opp2.score;
            bd[fi] = 0;
          }
          bd[oi] = 0;
        }
        bd[idx] = 0;
        if (net > bestNet) { bestNet = net; bestMv = x; }
      }
      return [bestMv.r, bestMv.c];
    }
    var k = Math.min(cfg.noise > 0 ? Math.max(1, Math.round(cfg.noise)) : 0, scored.length - 1);
    var pick = scored[Math.floor(rnd() * (k + 1))];
    return [pick.r, pick.c];
  }

  KP.logic = KP.logic || {};
  KP.logic.gomoku = { winLine: winLine, pointScore: pointScore, aiMove: aiMove, candidates: candidates, bestThreat: bestThreat, hasWinWindow: hasWinWindow, isDeadBoard: isDeadBoard, STAGES: STAGES, LEVEL: LEVEL };

  KP.register('gomoku', {
    titleKey: 'g_gomoku',
    stages: STAGES,
    render: function (root, ctx) {
      /* 2026-12-25 RB-P3-02 — 이 판의 세션 토큰. onCleanup 이 타이머 전부 해제 + 세션 무효화 */
      var __sess = ++__kpSess, __alive = true, __tids = [];
      function __t(fn, ms) { var id = setTimeout(function () { if (!__alive || __sess !== __kpSess) return; fn(); }, ms); __tids.push(id); return id; }
      if (ctx.onCleanup) ctx.onCleanup(function () { __alive = false; for (var i = 0; i < __tids.length; i++) clearTimeout(__tids[i]); __tids.length = 0; });
      var D = ctx.duel || null;
      var st = STAGES[ctx.stage], b = st.b, lv = st.lv;
      if (window.KP.room && KP.room.bigFor && KP.room.bigFor('gomoku')) lv = 8;   /* 🔥 고수 큰판 = 최고수 AI */
      var mySeat = D ? D.seat : 1, applied = 0;
      var stName = D ? KP.t('duelNote') : (KP.stageLabel('gomoku', ctx.stage) || KP.t('lv' + lv));
      var rnd = KP.rng(9001 + ctx.stage * 131);
      var bd = new Array(b * b); for (var z = 0; z < b * b; z++) bd[z] = 0;
      var turn = 1, over = false, busy = false, history = [], lastCell = null;

      function deadDrawMsg() { return DEAD_DRAW_SUB[KP.lang] || DEAD_DRAW_SUB.en; }
      var status = KP.h('div', { class: 'statusbar', 'data-gomoku-status': '1', 'aria-live': 'polite' });
      var holder = KP.h('div');
      var board = KP.intersectBoard({ cols: b, cls: 'board--gomoku', onCell: onCell, pad: (b >= 13 ? 4.5 : 6.5) });
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        D ? null : KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-undo': '1', onclick: undo, text: KP.t('undo') }),
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ].filter(Boolean));
      root.appendChild(status);
      root.appendChild(board.wrap);
      root.appendChild(ctrls);
      root.appendChild(holder);

      function updateStatus(extra) {
        var s;
        if (over) s = extra || '';
        else if (D) s = (turn === mySeat) ? KP.t('duelMyTurn') : KP.t('duelOppTurn');
        else if (turn === 1) s = KP.t('gomokuTurn', { n: b, lv: stName });
        else s = KP.t('aiThinking');
        status.textContent = s;
        refreshPickable();
      }
      /* 2026-12-23 — 골드 힌트: 내 차례에 둘 수 있는 빈 교차점(이미 놓인 돌 근처)을 골드로 은은하게 표시 */
      function refreshPickable() {
        try {
          var show = !over && !busy && (D ? turn === mySeat : turn === 1);
          var marks = {};
          if (show) {
            if (!history.length) {
              var mid = Math.floor((b - 1) / 2);
              marks[mid * b + mid] = 1;
            } else {
              for (var r = 0; r < b; r++) for (var c = 0; c < b; c++) {
                if (bd[r * b + c]) continue;
                var near = false;
                for (var dr = -1; dr <= 1 && !near; dr++) for (var dc = -1; dc <= 1 && !near; dc++) {
                  var rr = r + dr, cc = c + dc;
                  if (rr < 0 || rr >= b || cc < 0 || cc >= b || (!dr && !dc)) continue;
                  if (bd[rr * b + cc]) near = true;
                }
                if (near) marks[r * b + c] = 1;
              }
            }
          }
          /* 2026-12-23 UX audit — 오목은 모든 빈 칸이 합법수라 돌 주변 수십 곳이 골드로 깜빡이던 문제(바둑과 같은 유형)
             → is-pickable 표시를 하지 않는다 */
          for (var r2 = 0; r2 < b; r2++) for (var c2 = 0; c2 < b; c2++) {
            var cel = board.cells[r2][c2];
            if (cel) cel.classList.remove('is-pickable');
          }
        } catch (ePK) {}
      }
      function markLast(r, c) {
        if (lastCell) lastCell.classList.remove('is-last');
        lastCell = board.cells[r][c];
        lastCell.classList.add('is-last');
      }
      function place(r, c, p, quiet) {
        bd[r * b + c] = p;
        var cell = board.cells[r][c];
        KP.clear(cell);
        cell.appendChild(KP.h('span', { class: 'stone stone--' + (p === 1 ? 'b' : 'w') + ' is-drop' }));
        cell.classList.remove('is-placed'); void cell.offsetWidth; cell.classList.add('is-placed');
        (function (cl) { __t(function () { try { cl.classList.remove('is-placed'); } catch (e) {} }, 620); })(cell);
        history.push([r, c]);
        markLast(r, c);
        if (!quiet && KP.sfx) KP.sfx.play('stone');
      }
      function duelFinish(winner) {
        over = true; busy = false;
        updateStatus(winner === mySeat ? KP.t('duelYouWin') : (winner === 0 ? KP.t('duelDraw') : KP.t('duelYouLose')));
        vc(winner === 0 ? 'me' : (winner === mySeat ? 'me' : 'opp'), winner === 0 ? 'draw' : (winner === mySeat ? 'win' : 'lose'), '', { ms: 1450 });
        if (D) D.finish(winner === 0 ? 'draw' : (winner === mySeat ? 'win' : 'loss'), {});
      }
      function onCell(r, c) {
        if (over || busy) return;
        if (D) {
          if (turn !== mySeat || bd[r * b + c]) return;
          place(r, c, mySeat);
          D.send([r, c]); applied++;
          var line = winLine(bd, b, r, c, mySeat);
          if (line) { line.forEach(function (p) { board.cells[p[0]][p[1]].classList.add('is-win'); }); duelFinish(mySeat); return; }
          if (history.length >= b * b) { duelFinish(0); return; }
          if (isDeadBoard(bd, b, 5)) { duelFinish(0); return; }
          turn = 3 - mySeat; updateStatus();
          return;
        }
        if (turn !== 1 || bd[r * b + c]) return;
        place(r, c, 1);
        var line2 = winLine(bd, b, r, c, 1);
        if (line2) { finish(1, line2); return; }
        if (history.length >= b * b) { finish(0, null); return; }
        if (isDeadBoard(bd, b, 5)) { finish(0, null, true); return; }
        if (hasImmediateWin(bd, b, 1)) vc('me', 'oneaway', '', { ms: 1300 });
        turn = 2; busy = true; updateStatus();
        __t(function () { aiTurn(); }, 700);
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
        if (isDeadBoard(bd, b, 5)) { finish(0, null, true); return; }
        if (hasImmediateWin(bd, b, 2)) vc('opp', 'threat', '', { ms: 1350 });
        turn = 1; updateStatus();
      }
      function undo() {
        if (D || over || busy || !history.length) return;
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
      function finish(winner, line, dead) {
        over = true; busy = false;
        if (line) line.forEach(function (p) { board.cells[p[0]][p[1]].classList.add('is-win'); });
        if (winner === 1) {
          updateStatus(KP.t('gomokuWin'));
          var panel = ctx.clearStage({
            title: KP.t('gomokuWin'),
            sub: KP.t('gomokuWinSub', { n: b, lv: stName }),
            stars: '★★★'
          });
          holder.appendChild(panel);
          vc('me', 'win', '', { ms: 1500 });
        } else {
          updateStatus(winner === 2 ? KP.t('loseTitle') : '');
          holder.appendChild(winner === 2 ? ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('gomokuLoseSub') }) : ctx.draw({ title: KP.t('drawTitle'), sub: dead ? deadDrawMsg() : undefined }));
          vc(winner === 2 ? 'opp' : 'me', winner === 2 ? 'lose' : 'draw', '', { ms: 1500 });
        }
      }
      /* 1:1 친선 대결: 기존 수 재생 + 상대 수 수신 */
      if (D) {
        function replay(moves, quiet) {
          if (over || !Array.isArray(moves)) return;
          while (applied < moves.length) {
            var entry = moves[applied], mv = entry && entry.m, p = applied % 2 + 1;
            if (!Array.isArray(mv) || mv.length !== 2 || !Number.isInteger(mv[0]) || !Number.isInteger(mv[1]) ||
                !inB(b, mv[0], mv[1]) || bd[mv[0] * b + mv[1]] !== 0 ||
                (entry.by && entry.by !== (p === 1 ? 'host' : 'guest'))) return;
            place(mv[0], mv[1], p, quiet);
            applied++; turn = 3 - p;
            var line = winLine(bd, b, mv[0], mv[1], p);
            if (line) { line.forEach(function (q) { board.cells[q[0]][q[1]].classList.add('is-win'); }); duelFinish(p); return; }
            if (history.length >= b * b) { duelFinish(0); return; }
            if (isDeadBoard(bd, b, 5)) { duelFinish(0); return; }
            if (!quiet && hasImmediateWin(bd, b, p)) vc(p === mySeat ? 'me' : 'opp', p === mySeat ? 'oneaway' : 'threat', '', { ms: 1300 });
          }
          updateStatus();
        }
        replay(D.moves || [], true);
        if (over) return;
        D.watch(function (moves) { replay(moves, false); });
      }
      updateStatus();
    }
  });
})();
