
;/* gomoku.t5.js */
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


;/* go.t5.js */
/* KORENART PLAY — 바둑 (18급~1급 → 아마 1단~5단 · 22단계 · 전 단계 정식 19×19 판 · 몬테카를로 수읽기 · 자동 계가/승리 축하) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  /* 2026-12-22 Wave 2 — 피아 방향성 콜아웃(나=아래 · 상대/AI=위) */
  function vc(who, key, extra, opts) { try { if (KP.voice && KP.voice.game) return KP.voice.game(who, key, extra, opts); } catch (e) {} return false; }
  /* 22단계: 18급~아마 5단 — 초급부터 최고난도까지 모두 정식 19×19 바둑판에서 대국 */
  var STAGES = [
    { b: 19, lv: 0, ro: 0, ms: 0 }, { b: 19, lv: 0, ro: 0, ms: 0 }, { b: 19, lv: 1, ro: 0, ms: 0 },
    { b: 19, lv: 1, ro: 0, ms: 0 }, { b: 19, lv: 1, ro: 0, ms: 0 }, { b: 19, lv: 2, ro: 0, ms: 0 }, { b: 19, lv: 2, ro: 0, ms: 0 },
    { b: 19, lv: 3, ro: 2, ms: 0 }, { b: 19, lv: 3, ro: 4, ms: 0 }, { b: 19, lv: 4, ro: 6, ms: 0 },
    { b: 19, lv: 4, ro: 8, ms: 0 }, { b: 19, lv: 5, ro: 10, ms: 0 }, { b: 19, lv: 5, ro: 12, ms: 0 },
    { b: 19, lv: 6, ro: 10, ms: 0 }, { b: 19, lv: 6, ro: 12, ms: 0 },
    { b: 19, lv: 7, ro: 18, ms: 90 }, { b: 19, lv: 7, ro: 22, ms: 110 },
    { b: 19, lv: 8, ro: 26, ms: 140 }, { b: 19, lv: 8, ro: 30, ms: 160 },
    { b: 19, lv: 9, ro: 34, ms: 180 }, { b: 19, lv: 9, ro: 40, ms: 200 },
    { b: 19, lv: 8, ro: 46, ms: 230 }
  ];

  function neighbors(b, r, c) {
    var o = [];
    if (r > 0) o.push([r - 1, c]);
    if (r < b - 1) o.push([r + 1, c]);
    if (c > 0) o.push([r, c - 1]);
    if (c < b - 1) o.push([r, c + 1]);
    return o;
  }
  function group(bd, b, r, c) {
    var p = bd[r * b + c]; if (!p) return null;
    var seen = {}, stack = [[r, c]], stones = [], libs = {}, libCount = 0;
    seen[r * b + c] = 1;
    while (stack.length) {
      var cur = stack.pop(); stones.push(cur);
      var nb = neighbors(b, cur[0], cur[1]);
      for (var i = 0; i < nb.length; i++) {
        var rr = nb[i][0], cc = nb[i][1], v = bd[rr * b + cc];
        if (v === 0) { var k = rr * b + cc; if (!libs[k]) { libs[k] = 1; libCount++; } }
        else if (v === p && !seen[rr * b + cc]) { seen[rr * b + cc] = 1; stack.push([rr, cc]); }
      }
    }
    return { stones: stones, libs: libs, libCount: libCount, color: p };
  }
  function hashOf(bd) {
    var s = '';
    for (var i = 0; i < bd.length; i++) s += bd[i] ? bd[i] : '.';
    return s;
  }
  function simulate(bd, b, r, c, p) {
    if (!Number.isInteger(r) || !Number.isInteger(c) || (p !== 1 && p !== 2) || r < 0 || c < 0 || r >= b || c >= b) return null;
    if (bd[r * b + c]) return null;
    var nb = bd.slice();
    nb[r * b + c] = p;
    var opp = 3 - p, captured = 0, capStones = [];
    var adj = neighbors(b, r, c);
    for (var i = 0; i < adj.length; i++) {
      var rr = adj[i][0], cc = adj[i][1];
      if (nb[rr * b + cc] === opp) {
        var g = group(nb, b, rr, cc);
        if (g.libCount === 0) {
          for (var j = 0; j < g.stones.length; j++) {
            var s = g.stones[j]; nb[s[0] * b + s[1]] = 0; captured++; capStones.push(s);
          }
        }
      }
    }
    var own = group(nb, b, r, c);
    if (own.libCount === 0) return null;
    return { nb: nb, captured: captured, capStones: capStones, ownLibs: own.libCount, ownSize: own.stones.length, hash: hashOf(nb) };
  }
  function candidatePoints(bd, b) {
    var out = [], any = false, i;
    for (i = 0; i < b * b; i++) if (bd[i]) { any = true; break; }
    if (!any) {
      if (b === 19) return [[3, 3], [3, 15], [15, 3], [15, 15], [3, 9], [9, 3], [9, 15], [15, 9], [9, 9], [5, 5], [5, 13], [13, 5], [13, 13], [7, 7], [7, 11], [11, 7], [11, 11]];
      if (b === 5) return [[2, 2], [1, 1], [1, 3], [3, 1], [3, 3]];
      if (b === 9) return [[4, 4], [2, 2], [2, 6], [6, 2], [6, 6], [2, 4], [4, 2], [6, 4], [4, 6]];
      return [[3, 3], [3, b - 4], [b - 4, 3], [b - 4, b - 4], [3, (b - 1) >> 1], [(b - 1) >> 1, 3], [(b - 1) >> 1, b - 4], [b - 4, (b - 1) >> 1], [(b - 1) >> 1, (b - 1) >> 1]];
    }
    for (var r = 0; r < b; r++) for (var c = 0; c < b; c++) {
      if (bd[r * b + c]) continue;
      var near = false;
      for (var dr = -2; dr <= 2 && !near; dr++) for (var dc = -2; dc <= 2; dc++) {
        var rr = r + dr, cc = c + dc;
        if (rr >= 0 && rr < b && cc >= 0 && cc < b && bd[rr * b + cc]) { near = true; break; }
      }
      if (near) out.push([r, c]);
    }
    return out;
  }
  function isOwnEye(bd, b, r, c, p) {
    var nb = neighbors(b, r, c);
    for (var i = 0; i < nb.length; i++) if (bd[nb[i][0] * b + nb[i][1]] !== p) return false;
    var diagMiss = 0, diagTotal = 0;
    for (var dr = -1; dr <= 1; dr += 2) for (var dc = -1; dc <= 1; dc += 2) {
      var rr = r + dr, cc = c + dc;
      if (rr < 0 || rr >= b || cc < 0 || cc >= b) continue;
      diagTotal++;
      if (bd[rr * b + cc] !== p) diagMiss++;
    }
    return diagMiss <= 1;
  }
  /* 정석(귀 3-3·3-4·4-4)·사활(단수 구제/포위)·끝내기(경계 다메) 패턴 점수 */
  function cornerPatternScore(b, r, c, moveNum) {
    if (moveNum >= 14) return 0;
    var e1 = Math.min(r, b - 1 - r), e2 = Math.min(c, b - 1 - c);
    if (e1 < 2 || e2 < 2) return -4;
    if (e1 <= 4 && e2 <= 4) return 9;           /* 3-3 · 3-4 · 4-4 정석 자리 */
    if ((e1 <= 4 && e2 > 4 && e2 <= 6) || (e2 <= 4 && e1 > 4 && e1 <= 6)) return 3; /* 변 화점 */
    return 0;
  }
  function scoreFor(bd, b, r, c, moveNum, p) {
    var res = simulate(bd, b, r, c, p);
    if (!res) return null;
    var s = res.captured * 18 + (res.captured ? 6 : 0);
    var adjOwn = 0, adjOpp = 0, nb = neighbors(b, r, c), k;
    var saveBonus = 0, atariBonus = 0, oppAtari = 0, connectBonus = 0;
    var opp = 3 - p;
    for (k = 0; k < nb.length; k++) {
      var v = bd[nb[k][0] * b + nb[k][1]];
      if (v === p) {
        adjOwn++;
        var g2 = group(bd, b, nb[k][0], nb[k][1]);
        if (g2.libCount === 1) {
          if (res.ownLibs >= 2) saveBonus += 12 + g2.stones.length * 3;   /* 단수 구제(사활) */
          else if (res.captured) saveBonus += 4;
        }
        if (g2.libCount === 2 && res.ownLibs >= 3) connectBonus += 2;      /* 연결 */
      } else if (v === opp) {
        adjOpp++;
        var g1 = group(bd, b, nb[k][0], nb[k][1]);
        if (g1.libCount === 1) atariBonus += 10 + g1.stones.length * 2;    /* 상대 단수 포착 */
        else if (g1.libCount === 2) oppAtari += 4;
      }
    }
    s += adjOwn * 2.2 + adjOpp * 1.6 + connectBonus;
    s += saveBonus + atariBonus + oppAtari;
    if (res.ownLibs === 1 && res.captured === 0) s -= 25;
    if (isOwnEye(bd, b, r, c, p) && res.captured === 0) s -= 60;
    var edge = Math.min(r, c, b - 1 - r, b - 1 - c);
    if (moveNum < 14) { if (edge === 0) s -= 10; else if (edge === 1) s -= 3; }
    else if (edge === 0) s -= 2;
    if (moveNum < 8) {
      var dc2 = Math.abs(r - (b - 1) / 2) + Math.abs(c - (b - 1) / 2);
      s += Math.max(0, b - dc2) * 0.6;
    }
    s += cornerPatternScore(b, r, c, moveNum);
    /* 끝내기: 중·후반에는 상대 돌과 맞닿은 경계(다메·삭감)를 우선 */
    if (moveNum > b * b * 0.45 && adjOwn > 0 && adjOpp > 0) s += 5;
    if (moveNum > b * b * 0.7 && adjOwn > 0 && adjOpp === 0 && res.captured === 0) s -= 3;
    res.score = s;
    res.r = r; res.c = c;
    return res;
  }
  function oppThreat(bd2, b) {
    var cs = candidatePoints(bd2, b), worst = 0;
    for (var i = 0; i < cs.length; i++) {
      var res = simulate(bd2, b, cs[i][0], cs[i][1], 1);
      if (!res) continue;
      var v = res.captured * 18 + (isOwnEye(bd2, b, cs[i][0], cs[i][1], 1) ? 0 : 2);
      if (v > worst) worst = v;
    }
    return worst;
  }
  /* 몬테카를로 플레이아웃: 고속 휴리스틱 정책으로 끝까지 두어 승패를 셈 (AI = 백(2), 덤 포함) */
  function playout(bd, b, komi, rnd, maxMoves) {
    var nb = bd.slice(), turn = 1, passes = 0, capB = 0, capW = 0;
    for (var m = 0; m < maxMoves; m++) {
      var cs = candidatePoints(nb, b);
      if (!cs.length) break;
      var played = false;
      for (var t = 0; t < 7 && cs.length; t++) {
        var pick = cs[Math.floor(rnd() * cs.length)];
        var rr = pick[0], cc = pick[1];
        if (isOwnEye(nb, b, rr, cc, turn)) continue;
        var sim = simulate(nb, b, rr, cc, turn);
        if (!sim) continue;
        /* 상대의 즉시 잡힘(단수)은 가급적 피함 */
        if (sim.ownLibs === 1 && sim.captured === 0 && rnd() < 0.8) continue;
        if (turn === 1) capB += sim.captured; else capW += sim.captured;
        nb = sim.nb; turn = 3 - turn; passes = 0; played = true;
        break;
      }
      if (!played) { passes++; if (passes >= 2) break; turn = 3 - turn; }
    }
    /* 최종 계가와 같은 기준(한국식 집+사석, 덤 포함)으로 승패 판정 */
    var sc = koreanScore(nb, b, capB, capW, komi);
    return sc.white > sc.black;   /* white = AI(2) 승리 여부 */
  }
  function aiMove(bd, b, lv, rnd, hashTwoAgo, moveNum, prevPass, stageCfg) {
    var ro = (stageCfg && stageCfg.ro) || 0;
    var ms = (stageCfg && stageCfg.ms) || 0;
    var cs = candidatePoints(bd, b);
    var list = [];
    for (var i = 0; i < cs.length; i++) {
      var r = cs[i][0], c = cs[i][1];
      var res = scoreFor(bd, b, r, c, moveNum, 2);
      if (!res) continue;
      if (hashTwoAgo && res.hash === hashTwoAgo) continue;
      list.push(res);
    }
    if (!list.length) return { pass: true };
    list.sort(function (a, c2) { return c2.score - a.score; });
    var best = list[0];
    if (best.score < -15 && lv >= 1) return { pass: true };
    if (best.score < -40) return { pass: true };
    /* 깊은 수읽기(2수 앞 상대 위협) — 고급 이상 */
    if (lv >= 5) {
      var topK = Math.min(list.length, lv >= 10 ? 8 : (lv >= 8 ? 6 : 4)), bestNet = -Infinity, pick5 = best;
      for (var t = 0; t < topK; t++) {
        var cand = list[t];
        var threat = oppThreat(cand.nb, b);
        var net = cand.score - threat * (lv >= 8 ? 0.9 : 0.75);
        if (net > bestNet) { bestNet = net; pick5 = cand; }
      }
      best = pick5;
      list = [best].concat(list.filter(function (x) { return x !== best; }));
    }
    /* 몬테카를로 수읽기: 상위 후보에 롤아웃을 나눠 승률을 반영 (단계별 ro·시간 상한) */
    if (ro > 0) {
      var k = Math.min(list.length, lv >= 10 ? 5 : (lv >= 8 ? 3 : 2));
      var per = Math.max(1, Math.round(ro / k));
      var komi = 6.5; /* 한국식 덤 6.5집 */
      var t0 = Date.now();
      var mBest = list[0], mBestV = -Infinity;
      for (var ci = 0; ci < k; ci++) {
        var cd = list[ci], wins = 0, played = 0;
        for (var q = 0; q < per; q++) {
          if (ms > 0 && q > 0 && (Date.now() - t0) > ms) break;
          if (playout(cd.nb, b, komi, rnd, 22 + b)) wins++;
          played++;
        }
        var rate = played ? wins / played : 0.5;
        var val = cd.score + 55 * (rate - 0.5);
        if (val > mBestV) { mBestV = val; mBest = cd; }
      }
      best = mBest;
      return { r: best.r, c: best.c };
    }
    /* 저단계 AI: 같은 후보의 r·c를 한 쌍으로 골라야 한다(이전 버그: r과 c를 서로 다른 후보에서 뽑아 AI가 못 두던 문제 수정) */
    if (lv === 0) {
      var n0 = Math.min(list.length, 5 + Math.floor(rnd() * 5));
      var p0 = list[Math.floor(rnd() * n0)];
      return { r: p0.r, c: p0.c };
    } else if (lv === 1) {
      var n1 = Math.min(list.length, 2 + Math.floor(rnd() * 3));
      var p1 = list[Math.floor(rnd() * n1)];
      return { r: p1.r, c: p1.c };
    } else if (lv === 2) {
      var n2 = Math.min(list.length, 1 + Math.floor(rnd() * 2));
      var p2 = list[Math.floor(rnd() * n2)];
      return { r: p2.r, c: p2.c };
    } else if (lv <= 4) {
      var n3 = Math.min(list.length, 1 + Math.floor(rnd() * 2));
      var p3 = list[Math.floor(rnd() * n3)];
      return { r: p3.r, c: p3.c };
    }
    return { r: best.r, c: best.c };
  }

  function areaScore(bd, b) {
    var t = territoryScore(bd, b), black = t.blackTerr, white = t.whiteTerr;
    for (var i = 0; i < bd.length; i++) {
      if (bd[i] === 1) black++;
      else if (bd[i] === 2) white++;
    }
    return { black: black, white: white };
  }

  function territoryScore(bd, b) {
    var seen = new Array(b * b), blackT = 0, whiteT = 0, i;
    for (i = 0; i < b * b; i++) seen[i] = 0;
    for (i = 0; i < b * b; i++) {
      if (bd[i] !== 0 || seen[i]) continue;
      var stack = [[Math.floor(i / b), i % b]], region = 0, touch1 = false, touch2 = false, edges = 0;
      seen[i] = 1;
      while (stack.length) {
        var cur = stack.pop(); region++;
        if (cur[0] === 0) edges |= 1;
        if (cur[0] === b - 1) edges |= 2;
        if (cur[1] === 0) edges |= 4;
        if (cur[1] === b - 1) edges |= 8;
        var nb = neighbors(b, cur[0], cur[1]);
        for (var k = 0; k < nb.length; k++) {
          var rr = nb[k][0], cc = nb[k][1], v = bd[rr * b + cc];
          if (v === 0 && !seen[rr * b + cc]) { seen[rr * b + cc] = 1; stack.push([rr, cc]); }
          else if (v === 1) touch1 = true;
          else if (v === 2) touch2 = true;
        }
      }
      // Empty space extending to all four edges is still open.
      if (edges === 15) continue;
      if (touch1 && !touch2) blackT += region;
      else if (touch2 && !touch1) whiteT += region;
    }
    return { blackTerr: blackT, whiteTerr: whiteT };
  }
  /* 한국식 최종 점수 = 집 + 사석(따낸 돌) [+ 덤은 백에] */
  function koreanScore(bd, b, capByBlack, capByWhite, komi) {
    var t = territoryScore(bd, b);
    return { black: t.blackTerr + (capByBlack || 0), white: t.whiteTerr + (capByWhite || 0) + (komi || 0), blackTerr: t.blackTerr, whiteTerr: t.whiteTerr, capBlack: capByBlack || 0, capWhite: capByWhite || 0 };
  }
  KP.logic = KP.logic || {};
  KP.logic.go = { group: group, simulate: simulate, areaScore: areaScore, territoryScore: territoryScore, koreanScore: koreanScore, aiMove: aiMove, isOwnEye: isOwnEye, scoreFor: scoreFor, playout: playout, STAGES: STAGES };

  KP.register('go', {
    titleKey: 'g_go',
    stages: STAGES,
    render: function (root, ctx) {
      var D = ctx.duel || null;
      var st = STAGES[ctx.stage] || STAGES[0], b = 19, lv = st.lv;
      var big = !!(window.KP.room && KP.room.bigFor && KP.room.bigFor('go'));
      if (big) { lv = 9; st = Object.assign({}, st, { lv: 9, ro: Math.max(st.ro || 0, 18), ms: Math.max(st.ms || 0, 120) }); }
      var mySeat = D ? D.seat : 1, applied = 0;
      var komi = 6.5; /* 한국식 덤 6.5집 */
      var rnd = KP.rng(7103 + ctx.stage * 97);
      var bd = []; for (var z = 0; z < b * b; z++) bd.push(0);
      var turn = 1, over = false, busy = false, moveNum = 0, passes = 0, capB = 0, capW = 0;
      var hashes = [hashOf(bd)];
      var snaps = [];
      var stName = D ? KP.t('duelNote') : (KP.stageLabel('go', ctx.stage) || KP.t('lv' + lv));
      var stopped = false, timers = new Set();
      var info = {
        ko: ['계가 미리보기', '현재 집과 따낸 돌을 셌어요. 양쪽이 연속으로 차례를 넘기면 승패가 결정됩니다.'],
        en: ['Score estimate', 'This estimate counts territory and captures. Two consecutive passes end the game.'],
        ja: ['地の目安', '現在の地と取った石を数えました。双方が続けてパスすると終局です。'],
        zh: ['預估分數', '目前按地與提子計分。雙方連續停一手後即終局。'],
        de: ['Punktestand', 'Die Schätzung zählt Gebiet und Gefangene. Zwei Pässe in Folge beenden die Partie.'],
        fr: ['Score estimé', 'Le calcul inclut le territoire et les captures. Deux passes consécutives terminent la partie.'],
        es: ['Estimar puntos', 'Se cuentan el territorio y las capturas. Dos pases consecutivos terminan la partida.']
      }[KP.lang] || ['Score estimate', 'Two consecutive passes end the game.'];

      var status = KP.h('div', { class: 'statusbar go-status', 'aria-live': 'polite', 'data-go-status': '1' });
      var holder = KP.h('div', { class: 'go-holder' });
      var board = KP.intersectBoard({ cols: b, cls: 'board--go', onCell: onCell, pad: (b >= 19 ? 3.0 : (b >= 13 ? 4.5 : 6.5)), cellScale: (b >= 19 ? 1.22 : 0.95) });
      var zoomBtn = KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-zoom': '1', onclick: toggleZoom, text: '🔍 ' + ((KP.u && KP.u('goZoom')) || '') });
      var ctrls = KP.h('div', { class: 'ctrls go-ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-pass': '1', onclick: humanPass, text: KP.t('goPass') }),
        KP.h('button', { class: 'btn btn--gold', type: 'button', 'data-kn-score': '1', onclick: previewScore, text: info[0] }),
        zoomBtn,
        D ? null : KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-undo': '1', onclick: undo, text: KP.t('undo') }),
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { if (!stopped) { stop(); ctx.restart(); } }, text: KP.t('again') })
      ].filter(Boolean));
      var strip = KP.h('div', { class: 'go-strip', 'data-go-strip': '1' });
      var passBtn = ctrls.querySelector('[data-kn-pass]');
      var scoreBtn = ctrls.querySelector('[data-kn-score]');
      var undoBtn = ctrls.querySelector('[data-kn-undo]');
      var estimate = KP.h('p', {class:'v5hint',role:'status'});
      estimate.hidden = true;
      holder.appendChild(estimate);
      if (ctx.onCleanup) ctx.onCleanup(stop);
      function stop() {
        stopped = true;
        timers.forEach(function (timer) { clearTimeout(timer); });
        timers.clear();
      }
      function later(fn, ms) {
        var timer = setTimeout(function () {
          timers.delete(timer);
          if (!stopped) fn();
        }, ms);
        timers.add(timer);
      }
      root.appendChild(status);
      root.appendChild(strip);
      root.appendChild(board.wrap);
      root.appendChild(ctrls);
      root.appendChild(holder);
      paint();
      updateStatus();
      updateStrip();

      function updateStrip() {
        var sb = 0, sw = 0;
        for (var i = 0; i < bd.length; i++) { if (bd[i] === 1) sb++; else if (bd[i] === 2) sw++; }
        KP.clear(strip);
        strip.appendChild(KP.h('span', { class: 'go-chip go-chip--b', text: '● ' + sb }));
        strip.appendChild(KP.h('span', { class: 'go-chip go-chip--w', text: '○ ' + sw }));
        strip.appendChild(KP.h('span', { class: 'go-chip go-chip--n', text: (moveNum + 1) + ' ' + ((KP.u && KP.u('goMoveUnit')) || '') }));
        /* 2026-12-22 — 따낸 돌(사석) 표시: 내가 따낸 흰 돌 · 상대가 따낸 검은 돌 */
        var CAPL = { ko: '따낸 돌', en: 'Captured', ja: '取った石', zh: '提子', de: 'Gefangen', fr: 'Capturés', es: 'Capturadas' }[KP.lang] || 'Captured';
        strip.appendChild(KP.h('span', { class: 'go-chip go-chip--cap', 'data-go-cap': '1', text: CAPL + ' ●' + capB + ' ○' + capW }));
        strip.appendChild(KP.h('span', { class: 'go-chip go-chip--k', text: '19×19 · ' + stName }));
      }
      function toggleZoom() {
        var on = board.wrap.classList.toggle('is-zoomed');
        zoomBtn.textContent = (on ? '🔍− ' : '🔍 + ') + ((KP.u && KP.u('goZoom')) || '');
        zoomBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      function paint() {
        for (var r = 0; r < b; r++) for (var c = 0; c < b; c++) {
          var cell = board.cells[r][c], v = bd[r * b + c];
          KP.clear(cell);
          if (v === 1) cell.appendChild(KP.h('span', { class: 'stone stone--b' }));
          else if (v === 2) cell.appendChild(KP.h('span', { class: 'stone stone--w' }));
        }
        updateStrip();
      }
      function canPlay() { return !stopped && !over && !busy && turn === mySeat; }
      function bothPlayed() {
        return (capW > 0 || bd.indexOf(1) >= 0) && (capB > 0 || bd.indexOf(2) >= 0);
      }
      function scoreLine(sc) {
        if (D) return '● ' + sc.black + ' · ○ ' + sc.white.toFixed(1) + ' (' + sc.whiteTerr + ' + ' + sc.capWhite + ' + ' + komi + ')';
        return KP.t('goScoreLine', { b: sc.black, w: sc.white.toFixed(1), k: komi });
      }
      function previewScore() {
        if (!canPlay() || !bothPlayed()) return;
        estimate.textContent = scoreLine(koreanScore(bd, b, capB, capW, komi)) + ' · ' + info[1];
        estimate.hidden = false;
      }
      function setEnabled(button, enabled) {
        button.disabled = !enabled;
        button.style.opacity = enabled ? '' : '0.58';
      }
      function updateStatus(extra) {
        estimate.hidden = true;
        setEnabled(passBtn, canPlay());
        setEnabled(scoreBtn, canPlay() && bothPlayed());
        if (undoBtn) setEnabled(undoBtn, canPlay() && snaps.length > 0);
        board.el.setAttribute('aria-busy', busy ? 'true' : 'false');
        if (extra) { status.textContent = extra; return; }
        if (over || stopped) return;
        if (D) { status.textContent = (turn === mySeat) ? KP.t('duelMyTurn') : KP.t('duelOppTurn'); return; }
        status.textContent = turn === 1 ? KP.t('goTurn', { n: b, lv: stName }) : KP.t('aiThinking');
      }
      function snap() {
        snaps.push({ bd: bd.slice(), hashes: hashes.slice(), moveNum: moveNum, passes: passes, capB: capB, capW: capW });
        if (snaps.length > 60) snaps.shift();
      }
      function whoOf(p) { return D ? (p === mySeat ? 'me' : 'opp') : (p === 1 ? 'me' : 'opp'); }
      function doMove(r, c, p) {
        var sim = simulate(bd, b, r, c, p);
        if (!sim) return false;
        if (hashes.indexOf(sim.hash) >= 0) return false; /* 패(ko)·장생 반복 금지(위치 슈퍼코: 흑·백 모두) */
        if (!D && p === 1) snap();
        bd = sim.nb; hashes.push(sim.hash); moveNum++; passes = 0;
        if (p === 1) capB += sim.captured; else capW += sim.captured;
        try { if (KP.sfx) KP.sfx.play('stone'); } catch (_) {}
        paint();
        var pc = board.cells[r][c]; if (pc) { pc.classList.remove('is-placed'); void pc.offsetWidth; pc.classList.add('is-placed'); }
        /* 따낸 돌이 사라지는 모션 */
        if (sim.captured && sim.capStones && sim.capStones.length) {
          for (var gi = 0; gi < sim.capStones.length; gi++) {
            var cs = sim.capStones[gi], cc = board.cells[cs[0]][cs[1]];
            if (cc) { var gs = KP.h('span', { class: 'stone is-captured stone--' + (p === 1 ? 'w' : 'b'), 'aria-hidden': 'true' }); cc.appendChild(gs); }
          }
          try { if (KP.sfx) KP.sfx.play('capture'); } catch (e) {}
          /* 2026-12-22 따냄! — 판 반짝임 + 현지어 배지 + 흔들림 */
          try {
            var CAPTXT = { ko: '따냄!', en: 'Captured!', ja: '取った!', zh: '提子!', de: 'Gefangen!', fr: 'Capturé !', es: '¡Capturado!' };
            var capN = sim.capStones.length;
            vc(whoOf(p), 'capture', capN > 1 ? ' ×' + capN : '', { clip: 'japatta', ko: true, text: (CAPTXT[(window.KP && KP.lang) || 'ko'] || CAPTXT.ko), ms: 1350 });
            var gb = board.el || document.querySelector('.board--go');
            if (gb) { gb.classList.remove('is-capflash'); void gb.offsetWidth; gb.classList.add('is-capflash'); later(function () { try { gb.classList.remove('is-capflash'); } catch (e) {} }, 620); }
          } catch (e) {}
          later(function () { try { var g = board.el.querySelectorAll('.stone.is-captured'); for (var k = 0; k < g.length; k++) if (g[k].parentNode) g[k].parentNode.removeChild(g[k]); } catch (e) {} }, 380);
        }
        return true;
      }
      function onCell(r, c) {
        if (!canPlay()) return;
        if (!doMove(r, c, mySeat)) {
          ctx.toast(KP.t('goIllegal'));
          return;
        }
        if (D) {
          turn = 3 - mySeat;
          applied++;
          updateStatus();
          D.send({ r:r, c:c });
        } else queueAi();
      }
      function queueAi() {
        turn = 2;
        busy = true;
        updateStatus();
        later(aiTurn, 700);
      }
      function humanPass() {
        if (!canPlay()) return;
        if (!D) snap();
        passes++;
        turn = 3 - mySeat;
        if (D) { applied++; D.send({ pass:1 }); }
        if (passes === 2) { finish(); return; }
        vc('me', 'pass', '', { ms:1200 });
        if (D) updateStatus();
        else queueAi();
      }
      function aiTurn() {
        if (stopped || over || turn !== 2 || !busy) return;
        var mv;
        try { mv = aiMove(bd, b, lv, rnd, hashes[hashes.length - 2] || null, moveNum, passes > 0, st); }
        catch (_) { mv = null; }
        var passed = !!(mv && mv.pass === true);
        var played = !passed && !!mv && doMove(mv.r, mv.c, 2);
        if (!passed && !played) {
          // A failed search is not a pass. Try a legal response on the full board.
          for (var i = 0; i < bd.length && !played; i++) {
            if (bd[i]) continue;
            var r = Math.floor(i / b), c = i % b;
            if (!isOwnEye(bd, b, r, c, 2)) played = doMove(r, c, 2);
          }
        }
        busy = false;
        turn = 1;
        if (!played) {
          passes++;
          if (passes === 2) { finish(); return; }
          vc('opp', 'pass', '', { ms:1200 });
          updateStatus(KP.t('goAiPassed'));
        } else updateStatus();
      }
      function undo() {
        if (D || !canPlay() || !snaps.length) return;
        var s = snaps.pop();
        bd = s.bd; hashes = s.hashes; moveNum = s.moveNum; passes = s.passes; capB = s.capB; capW = s.capW;
        turn = 1;
        paint();
        updateStatus();
      }
      function addGuideBtn(box) {
        try {
          var guide = KP.guideBookLink && KP.guideBookLink('go', 'gd-guidebook--result');
          if (guide && box) box.insertBefore(guide, box.querySelector('.ctrls') || null);
        } catch (_) {}
      }
      function finish() {
        if (stopped || over || passes !== 2) return;
        over = true; busy = false; turn = 0;
        var sc = koreanScore(bd, b, capB, capW, komi);
        var winner = !moveNum || sc.black === sc.white ? 0 : sc.black > sc.white ? 1 : 2;
        var result = !winner ? 'draw' : winner === mySeat ? 'win' : 'loss';
        var title = result === 'draw' ? KP.t('drawTitle') : result === 'win' ? KP.t('goWin') : KP.t('loseTitle');
        var sub = moveNum ? scoreLine(sc) : '';
        updateStatus(title);
        if (D) {
          if (sub) holder.appendChild(KP.h('p', { class:'v5hint', text:sub }));
          D.finish(result, {});
          return;
        }
        var box;
        if (result === 'draw') box = ctx.draw({ title:title, sub:sub });
        else {
          if (result === 'win') box = ctx.clearStage({title:title, sub:sub, stars:'★★★'});
          else box = ctx.loseStage({title:title, sub:sub});
          try { if (KP.sfx) KP.sfx.play(result === 'win' ? 'win' : 'lose'); } catch (_) {}
          vc('me', result === 'win' ? 'win' : 'lose', '', { ms:1500 });
        }
        if (box) { addGuideBtn(box); holder.appendChild(box); }
      }
      if (D) {
        function replay(moves) {
          if (stopped || over || !Array.isArray(moves)) return;
          while (applied < moves.length) {
            var item = moves[applied];
            var m = item && item.m;
            var seat = applied % 2 + 1;
            if (!m || m.score || (item.by && item.by !== (seat === 1 ? 'host' : 'guest'))) return;
            if (m.pass === 1 || m.pass === true) passes++;
            else if (!doMove(m.r, m.c, seat)) return;
            applied++;
            turn = 3 - seat;
            if (passes === 2) { finish(); return; }
          }
          updateStatus();
        }
        replay(D.moves || []);
        if (!over) D.watch(replay);
      }
    }
  });
})();


;/* janggi.t5.js */
/* KORENART PLAY — 한국 장기 (9×10 · 楚/漢 · 15급~1급 → 초단·고단 16단계 · 급수별 AI) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  /* 2026-12-25 RB-P3-02 — AI 응수 setTimeout 가드: 세션 토큰 + 나가기(onCleanup) 시 전 타이머 해제 (유령 응수 0) */
  var __kpSess = 0;
  var W = 9, H = 10;
  /* 초급 15급~12급 · 중급 10급~5급 · 고급 4급~1급 · 최고난도 초단·고단 */
  var STAGES = [
    { lv: 0 }, { lv: 0 }, { lv: 1 }, { lv: 1 },
    { lv: 2 }, { lv: 2 }, { lv: 3 }, { lv: 3 }, { lv: 4 }, { lv: 4 },
    { lv: 5 }, { lv: 5 }, { lv: 6 }, { lv: 6 },
    { lv: 7 }, { lv: 8 }
  ];
  var VAL = { r: 90, c: 45, h: 45, e: 40, a: 20, k: 1000, p: 15 };
  /* 한국어 페이지 순도(한자 0) 규칙에 따라 기물 이름은 한글 표기 */
  var GLYPH = {
    R: '차', H: '마', E: '상', A: '사', K: '초', C: '포', P: '졸',
    r: '차', h: '마', e: '상', a: '사', k: '한', c: '포', p: '병'
  };
  var DEPTH = [0, 1, 1, 2, 2, 2, 2, 3, 3];   /* 골든 밸런스: 최고 난이도 과도한 수읽기 완화 */
  var SEARCH_DEADLINE = 0;

  function initBoard() {
    var rows = [
      'rheakaehr', '.........', '.c.....c.', 'p.p.p.p.p', '.........',
      '.........', 'P.P.P.P.P', '.C.....C.', '.........', 'RHEAKAEHR'
    ];
    var bd = [];
    for (var r = 0; r < H; r++) for (var c = 0; c < W; c++) { var ch = rows[r][c]; bd.push(ch === '.' ? '' : ch); }
    return bd;
  }
  /* 2027-01-01 Wave 14 (#123640) — 빅장: 양쪽에 궁(장군)만 남아 더 이상 잡을 수 없는 상태 */
  function onlyKings(bd) {
    var n = 0;
    for (var i = 0; i < bd.length; i++) {
      var p = bd[i]; if (!p) continue;
      if (p !== 'K' && p !== 'k') return false;
      n++;
    }
    return n === 2;
  }
  var BIGJANG_SUB = {
    ko: '빅장 — 양쪽에 장군만 남아 더 이상 잡을 수 없어요',
    en: 'Bigjang — only the two kings remain, so no piece can be captured',
    ja: '大將同士のみが残り、取れる駒がないため引き分けです',
    zh: '只剩兩邊的將，已無法再吃子，和棋',
    de: 'Nur noch die beiden Generäle stehen – nichts mehr zu schlagen, Remis',
    fr: 'Il ne reste que les deux généraux – plus rien à capturer, nulle',
    es: 'Solo quedan los dos generales – ya no se puede capturar nada, tablas'
  };
  function sideOf(p) { return p ? (p === p.toUpperCase() ? 'p' : 'a') : ''; }
  function inPalace(r, c, side) { return c >= 3 && c <= 5 && (side === 'p' ? (r >= 7 && r <= 9) : (r >= 0 && r <= 2)); }
  function inOwnHalf(r, side) { return side === 'p' ? r >= 5 : r <= 4; }
  function crossedRiver(r, side) { return side === 'p' ? r <= 4 : r >= 5; }
  function isOwn(p, side) { return p && sideOf(p) === side; }
  function otherSide(side) { return side === 'p' ? 'a' : 'p'; }
  /* 궁성 대각선(X) 위의 점인지 — 네 모서리와 중앙만 대각선으로 움직일 수 있다(변의 가운데는 대각선 없음) */
  function onPalaceX(r, c) {
    if (c < 3 || c > 5) return false;
    if (r >= 0 && r <= 2) return (r === 1) === (c === 4);
    if (r >= 7 && r <= 9) return (r === 8) === (c === 4);
    return false;
  }
  /* 지금 점이 어느 궁성 안인지 — 위(0~2행, 한)·아래(7~9행, 초) */
  function palaceOf(r, c) {
    if (c < 3 || c > 5) return '';
    if (r >= 0 && r <= 2) return 'a';
    if (r >= 7 && r <= 9) return 'p';
    return '';
  }

  function genPseudo(bd, side) {
    var out = [];
    for (var i = 0; i < W * H; i++) {
      var p = bd[i]; if (!p || sideOf(p) !== side) continue;
      var r = Math.floor(i / W), c = i % W, t = p.toUpperCase();
      var push = function (rr, cc) {
        if (rr < 0 || rr >= H || cc < 0 || cc >= W) return;
        var q = bd[rr * W + cc];
        if (!q || sideOf(q) !== side) out.push({ from: i, to: rr * W + cc });
      };
      var pal = palaceOf(r, c), dg = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
      if (t === 'R') {
        var rd = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        for (var d = 0; d < 4; d++) {
          var rr = r + rd[d][0], cc = c + rd[d][1];
          while (rr >= 0 && rr < H && cc >= 0 && cc < W) {
            var q = bd[rr * W + cc];
            if (!q) out.push({ from: i, to: rr * W + cc });
            else { if (sideOf(q) !== side) out.push({ from: i, to: rr * W + cc }); break; }
            rr += rd[d][0]; cc += rd[d][1];
          }
        }
        /* 한국 장기 車: 궁성 안에서는 대각선(X) 선을 따라서도 달린다(자기·상대 궁성 모두) */
        if (pal && onPalaceX(r, c)) {
          for (var d1 = 0; d1 < 4; d1++) {
            var r1 = r + dg[d1][0], c1 = c + dg[d1][1];
            while (palaceOf(r1, c1) === pal) {
              var q1 = bd[r1 * W + c1];
              if (!q1) out.push({ from: i, to: r1 * W + c1 });
              else { if (sideOf(q1) !== side) out.push({ from: i, to: r1 * W + c1 }); break; }
              r1 += dg[d1][0]; c1 += dg[d1][1];
            }
          }
        }
      } else if (t === 'H') {
        /* 한국 장기 馬: 곧게 한 칸(멱) → 대각선 한 칸. 멱이 막히면 그 방향으로는 못 간다 */
        var hd = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
        for (var h = 0; h < 8; h++) {
          var hr = r + hd[h][0], hc = c + hd[h][1];
          if (hr < 0 || hr >= H || hc < 0 || hc >= W) continue;
          var legR = r + (Math.abs(hd[h][0]) === 2 ? (hd[h][0] > 0 ? 1 : -1) : 0);
          var legC = c + (Math.abs(hd[h][1]) === 2 ? (hd[h][1] > 0 ? 1 : -1) : 0);
          if (bd[legR * W + legC]) continue;      /* 멱 막힘 */
          push(hr, hc);
        }
      } else if (t === 'E') {
        /* 한국 장기 象: 곧게 한 칸 → 같은 방향 대각선 두 칸. 지나는 두 점이 모두 비어야 한다. 강 없음(판 어디든) */
        var ed = [[-2, -3], [-2, 3], [2, -3], [2, 3], [-3, -2], [-3, 2], [3, -2], [3, 2]];
        for (var e = 0; e < 8; e++) {
          var dr = ed[e][0], dc = ed[e][1], rr2 = r + dr, cc2 = c + dc;
          if (rr2 < 0 || rr2 >= H || cc2 < 0 || cc2 >= W) continue;
          var sr = dr > 0 ? 1 : -1, sc = dc > 0 ? 1 : -1;
          var m1r, m1c, m2r, m2c;
          if (Math.abs(dr) === 3) { m1r = r + sr; m1c = c; m2r = r + 2 * sr; m2c = c + sc; }
          else { m1r = r; m1c = c + sc; m2r = r + sr; m2c = c + 2 * sc; }
          if (bd[m1r * W + m1c] || bd[m2r * W + m2c]) continue;   /* 멱 막힘 */
          push(rr2, cc2);
        }
      } else if (t === 'A' || t === 'K') {
        /* 궁·사: 궁성 선을 따라 가로·세로 한 칸 + (궁성 대각선 위의 점에서는) 대각선 한 칸 */
        var kd = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        if (onPalaceX(r, c)) kd = kd.concat(dg);
        for (var k = 0; k < kd.length; k++) {
          var kr = r + kd[k][0], kc = c + kd[k][1];
          if (inPalace(kr, kc, side)) push(kr, kc);
        }
      } else if (t === 'C') {
        /* 包: 정확히 한 개의 기물(포 제외)을 넘어서만 이동·포획. 다른 包는 넘지도 잡지도 못한다 */
        var cd = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        for (var c4 = 0; c4 < 4; c4++) {
          var cr = r + cd[c4][0], cc4 = c + cd[c4][1], screen = null;
          while (cr >= 0 && cr < H && cc4 >= 0 && cc4 < W) {
            var q4 = bd[cr * W + cc4];
            if (q4) { screen = q4; break; }
            cr += cd[c4][0]; cc4 += cd[c4][1];
          }
          if (!screen || screen.toUpperCase() === 'C') continue;
          cr += cd[c4][0]; cc4 += cd[c4][1];
          while (cr >= 0 && cr < H && cc4 >= 0 && cc4 < W) {
            var q5 = bd[cr * W + cc4];
            if (!q5) out.push({ from: i, to: cr * W + cc4 });
            else { if (sideOf(q5) !== side && q5.toUpperCase() !== 'C') out.push({ from: i, to: cr * W + cc4 }); break; }
            cr += cd[c4][0]; cc4 += cd[c4][1];
          }
        }
        /* 包의 궁성 대각선: 궁성 대각선 위에 다리(기물 하나)가 있으면 대각선으로도 넘어간다 */
        if (pal && onPalaceX(r, c)) {
          for (var d2 = 0; d2 < 4; d2++) {
            var r2 = r + dg[d2][0], c2 = c + dg[d2][1], scr2 = null;
            while (palaceOf(r2, c2) === pal) {
              var q6 = bd[r2 * W + c2];
              if (q6) { scr2 = q6; break; }
              r2 += dg[d2][0]; c2 += dg[d2][1];
            }
            if (!scr2 || scr2.toUpperCase() === 'C') continue;
            r2 += dg[d2][0]; c2 += dg[d2][1];
            while (palaceOf(r2, c2) === pal) {
              var q7 = bd[r2 * W + c2];
              if (!q7) out.push({ from: i, to: r2 * W + c2 });
              else { if (sideOf(q7) !== side && q7.toUpperCase() !== 'C') out.push({ from: i, to: r2 * W + c2 }); break; }
              r2 += dg[d2][0]; c2 += dg[d2][1];
            }
          }
        }
      } else if (t === 'P') {
        /* 졸·병: 처음부터 항상 앞 1칸 + 왼쪽 1칸 + 오른쪽 1칸(뒤로는 못 감). 상대 궁성 안에서는 대각선 전진 1칸도 가능 */
        var fwd = side === 'p' ? -1 : 1;
        push(r + fwd, c);
        push(r, c - 1); push(r, c + 1);
        if (inPalace(r, c, otherSide(side)) && onPalaceX(r, c)) {
          for (var p2 = 0; p2 < 4; p2++) {
            if (dg[p2][0] !== fwd) continue;      /* 대각선으로도 뒤로는 못 간다 */
            var pr = r + dg[p2][0], pc = c + dg[p2][1];
            if (inPalace(pr, pc, otherSide(side))) push(pr, pc);
          }
        }
      }
    }
    return out;
  }
  function applyMove(bd, mv) {
    var nb = bd.slice();
    nb[mv.to] = nb[mv.from]; nb[mv.from] = '';
    return nb;
  }
  function kingSq(bd, side) {
    var k = side === 'p' ? 'K' : 'k';
    for (var i = 0; i < W * H; i++) if (bd[i] === k) return i;
    return -1;
  }
  function facingKings(bd) {
    var pk = -1, ak = -1;
    for (var i = 0; i < W * H; i++) { if (bd[i] === 'K') pk = i; if (bd[i] === 'k') ak = i; }
    if (pk < 0 || ak < 0) return false;
    if (pk % W !== ak % W) return false;
    var c = pk % W, r1 = Math.floor(pk / W), r2 = Math.floor(ak / W);
    for (var r = Math.min(r1, r2) + 1; r < Math.max(r1, r2); r++) if (bd[r * W + c]) return false;
    return true;
  }
  function inCheck(bd, side) {
    var ks = kingSq(bd, side);
    if (ks < 0) return true;
    /* 2026-12-23 #63109 — 한국 장기의 빅장(궁끼리 마주보기)은 장군이 아니다(궁끼리 서로 잡을 수 없다).
       facingKings 를 장군으로 보면 그 세로줄을 열는 합법 수가 전부 막힌다 → 제외. */
    var opp = side === 'p' ? 'a' : 'p';
    var ps = genPseudo(bd, opp);
    for (var i = 0; i < ps.length; i++) if (ps[i].to === ks) return true;
    return false;
  }
  function legalMoves(bd, side) {
    var ps = genPseudo(bd, side), out = [];
    for (var i = 0; i < ps.length; i++) {
      var nb = applyMove(bd, ps[i]);
      if (!inCheck(nb, side)) out.push(ps[i]);
    }
    return out;
  }
  function evalBoard(bd) {
    var s = 0;
    for (var i = 0; i < W * H; i++) {
      var p = bd[i]; if (!p) continue;
      var t = p.toLowerCase(), sd = sideOf(p), r = Math.floor(i / W), c = i % W;
      var v = VAL[t];
      if (t === 'p') { v += crossedRiver(r, sd) ? 9 : 0; v += sd === 'p' ? (6 - r) : (r - 3); }
      if (t === 'p' && inPalace(r, c, otherSide(sd))) v += 12;
      if (t === 'h' || t === 'r' || t === 'c') v += (4 - Math.abs(c - 4));
      if (t === 'e' || t === 'a') v += inPalace(r, c, sd) || inOwnHalf(r, sd) ? 2 : 0;
      s += sd === 'p' ? v : -v;
    }
    return s;
  }
  function search(bd, side, depth, alpha, beta) {
    if (SEARCH_DEADLINE && Date.now() > SEARCH_DEADLINE) return evalBoard(bd);
    var ms = legalMoves(bd, side);
    if (!ms.length) return side === 'p' ? (-90000 - depth) : (90000 + depth);
    if (depth <= 0) return evalBoard(bd);
    ms.sort(function (a, b) {
      var ca = bd[a.to] ? VAL[bd[a.to].toLowerCase()] : 0, cb = bd[b.to] ? VAL[bd[b.to].toLowerCase()] : 0;
      return cb - ca;
    });
    var i, sc;
    if (side === 'p') {
      var best = -Infinity;
      for (i = 0; i < ms.length; i++) {
        sc = search(applyMove(bd, ms[i]), 'a', depth - 1, alpha, beta);
        if (sc > best) best = sc;
        if (best > alpha) alpha = best;
        if (alpha >= beta) break;
      }
      return best;
    }
    var best2 = Infinity;
    for (i = 0; i < ms.length; i++) {
      sc = search(applyMove(bd, ms[i]), 'p', depth - 1, alpha, beta);
      if (sc < best2) best2 = sc;
      if (best2 < beta) beta = best2;
      if (alpha >= beta) break;
    }
    return best2;
  }
  function aiMove(bd, lv, rnd) {
    var ms = legalMoves(bd, 'a');
    if (!ms.length) return null;
    if (lv <= 0) {
      if (rnd && rnd() < 0.35) return ms[Math.floor(rnd() * ms.length)];
      /* 1수 보기(입문): 가장 좋아 보이는 수 */
      var scored0 = ms.map(function (mv) {
        var nb = applyMove(bd, mv);
        return { mv: mv, sc: search(nb, 'p', 0, -Infinity, Infinity) + (rnd ? (rnd() - 0.5) * 30 : 0) };
      });
      scored0.sort(function (a, b) { return a.sc - b.sc; });
      return scored0[Math.min(scored0.length - 1, Math.floor((rnd ? rnd() : 0) * Math.min(3, scored0.length)))].mv;
    }
    var depth = DEPTH[Math.min(DEPTH.length - 1, lv)];
    var noise = lv <= 2 ? 20 : (lv <= 4 ? 10 : (lv <= 6 ? 5 : 6));
    /* 반복 심화 + 시간 상한(최고난이도도 오래 멈추지 않게) — 완료된 깊이의 최선수 유지 */
    var budget = lv >= 7 ? 1100 : (lv >= 5 ? 400 : 0);
    var t0 = Date.now();
    var order = ms.slice(), bestMv = order[0];
    for (var d = 1; d <= depth; d++) {
      var scored = [], aborted = false;
      for (var i = 0; i < order.length; i++) {
        if (budget && Date.now() - t0 > budget) { aborted = true; break; }
        var mv = order[i];
        SEARCH_DEADLINE = budget ? (t0 + budget) : 0;
        var sc = search(applyMove(bd, mv), 'p', d - 1, -Infinity, Infinity);
        SEARCH_DEADLINE = 0;
        scored.push({ mv: mv, sc: sc + (rnd ? (rnd() - 0.5) * noise : 0) });
      }
      if (!scored.length || scored.length < order.length) break;
      scored.sort(function (a, b) { return a.sc - b.sc; });
      order = scored.map(function (x) { return x.mv; });
      bestMv = order[0];
      if (lv <= 2 || d >= depth) break;
    }
    if (lv <= 2) return order[Math.min(order.length - 1, Math.floor((rnd ? rnd() : 0) * Math.min(2, order.length)))];
    return bestMv;
  }

  KP.logic = KP.logic || {};
  KP.logic.janggi = { initBoard: initBoard, genPseudo: genPseudo, legalMoves: legalMoves, applyMove: applyMove, inCheck: inCheck, evalBoard: evalBoard, aiMove: aiMove, onlyKings: onlyKings, STAGES: STAGES, W: W, H: H };

  /* ---------- 장기판: 9줄×10줄 교차점 + 초/한 궁성 사선 X + 팔각 나무 장기알 ---------- */
  var JX0 = 100, JY0 = 100, JSTEP_X = 87.5, JSTEP_Y = 88.8889; /* viewBox 900×1000 */
  function janggiBoardSvg() {
    var s = '<svg viewBox="0 0 900 1000" class="jgboard__svg" preserveAspectRatio="xMidYMid meet" aria-hidden="true">';
    s += '<defs><linearGradient id="jgwood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F1D6A0"/><stop offset=".5" stop-color="#E7C385"/><stop offset="1" stop-color="#D6AB68"/></linearGradient></defs>';
    s += '<rect x="0" y="0" width="900" height="1000" rx="26" fill="url(#jgwood)"/>';
    s += '<g stroke="#C99A55" stroke-width="3" opacity=".55" fill="none">' +
      '<path d="M0 150 Q260 120 520 160 T900 140"/><path d="M0 360 Q300 330 560 370 T900 350"/>' +
      '<path d="M0 590 Q240 560 520 600 T900 580"/><path d="M0 800 Q320 770 600 810 T900 790"/>' +
      '<path d="M40 0 Q20 300 50 600 T30 1000" opacity=".5"/><path d="M860 0 Q880 260 850 560 T870 1000" opacity=".5"/></g>';
    /* 바깥 테두리 */
    s += '<rect x="66" y="66" width="768" height="868" rx="8" fill="none" stroke="#7A4E1E" stroke-width="7"/>';
    s += '<rect x="80" y="80" width="740" height="840" rx="4" fill="none" stroke="#9A6A2E" stroke-width="2.5"/>';
    /* 세로선 9줄 */
    s += '<g stroke="#5E3D16" stroke-linecap="square">';
    for (var c = 0; c < 9; c++) {
      var x = JX0 + c * JSTEP_X;
      s += '<line x1="' + x + '" y1="' + JY0 + '" x2="' + x + '" y2="' + (JY0 + 9 * JSTEP_Y) + '" stroke-width="' + ((c === 0 || c === 8) ? 5.5 : 3.6) + '"/>';
    }
    for (var r = 0; r < 10; r++) {
      var y = JY0 + r * JSTEP_Y;
      s += '<line x1="' + JX0 + '" y1="' + y + '" x2="' + (JX0 + 8 * JSTEP_X) + '" y2="' + y + '" stroke-width="' + ((r === 0 || r === 9) ? 5.5 : 3.6) + '"/>';
    }
    s += '</g>';
    /* 궁성 사선 X (위: 0~2행, 아래: 7~9행, 3~5열) */
    var p = function (cc, rr) { return (JX0 + cc * JSTEP_X) + ',' + (JY0 + rr * JSTEP_Y); };
    s += '<g stroke="#8A3A16" stroke-width="4" opacity=".85">' +
      '<line x1="' + (JX0 + 3 * JSTEP_X) + '" y1="' + (JY0 + 0 * JSTEP_Y) + '" x2="' + (JX0 + 5 * JSTEP_X) + '" y2="' + (JY0 + 2 * JSTEP_Y) + '"/>' +
      '<line x1="' + (JX0 + 5 * JSTEP_X) + '" y1="' + (JY0 + 0 * JSTEP_Y) + '" x2="' + (JX0 + 3 * JSTEP_X) + '" y2="' + (JY0 + 2 * JSTEP_Y) + '"/>' +
      '<line x1="' + (JX0 + 3 * JSTEP_X) + '" y1="' + (JY0 + 7 * JSTEP_Y) + '" x2="' + (JX0 + 5 * JSTEP_X) + '" y2="' + (JY0 + 9 * JSTEP_Y) + '"/>' +
      '<line x1="' + (JX0 + 5 * JSTEP_X) + '" y1="' + (JY0 + 7 * JSTEP_Y) + '" x2="' + (JX0 + 3 * JSTEP_X) + '" y2="' + (JY0 + 9 * JSTEP_Y) + '"/></g>';
    /* 초(楚)·한(漢) 표시 */
    s += '<text x="846" y="150" font-size="42" font-weight="900" fill="#9A2A18" opacity=".8" style="font-family:\'Batang\',\'Noto Serif KR\',serif">漢</text>';
    s += '<text x="846" y="900" font-size="42" font-weight="900" fill="#7A4E1E" opacity=".8" style="font-family:\'Batang\',\'Noto Serif KR\',serif">楚</text>';
    s += '</svg>';
    return s;
  }

  KP.register('janggi', {
    titleKey: 'g_janggi',
    stages: STAGES,
    render: function (root, ctx) {
      /* 2026-12-25 RB-P3-02 — 이 판의 세션 토큰. onCleanup 이 타이머 전부 해제 + 세션 무효화 */
      var __sess = ++__kpSess, __alive = true, __tids = [];
      function __t(fn, ms) { var id = setTimeout(function () { if (!__alive || __sess !== __kpSess) return; fn(); }, ms); __tids.push(id); return id; }
      if (ctx.onCleanup) ctx.onCleanup(function () { __alive = false; for (var i = 0; i < __tids.length; i++) clearTimeout(__tids[i]); __tids.length = 0; });
      var D = ctx.duel || null;
      var st = STAGES[ctx.stage], lv = st.lv;
      if (window.KP.room && KP.room.bigFor && KP.room.bigFor('janggi')) lv = 8;
      var mySide = D ? (D.seat === 1 ? 'p' : 'a') : 'p', applied = D ? (D.moves || []).length : 0;
      var stName = D ? KP.t('duelNote') : (KP.stageName('janggi', ctx.stage) || KP.t('lv' + lv));
      var rnd = KP.rng(6701 + ctx.stage * 53);
      var bd = initBoard(), turn = 'p', over = false, busy = false, sel = -1, myMoves = [], lastFrom = -1, lastTo = -1;
      /* 무승부: 같은 국면 3회 반복(repetition) 또는 120수 연속 캡처 없음 */
      var posCount = {}, quietMoves = 0;
      function posKey() { return bd.join(',') + '|' + turn; }
      posCount[posKey()] = 1;
      function notePos(captured) {
        if (onlyKings(bd)) { drawGame(BIGJANG_SUB[KP.lang] || BIGJANG_SUB.en); return true; }
        quietMoves = captured ? 0 : quietMoves + 1;
        var k = posKey();
        posCount[k] = (posCount[k] || 0) + 1;
        if (posCount[k] >= 3 || quietMoves >= 120) { drawGame(); return true; }
        return false;
      }
      function addGuideBtn(box) {
        try {
          var g = (KP.guideBookLink && KP.guideBookLink('janggi', 'gd-guidebook--result'));
          if (!g || !box) return;
          var cs = box.querySelector('.ctrls') || null;
          if (cs) box.insertBefore(g, cs); else box.appendChild(g);
        } catch (e) {}
      }
      function drawGame(msg) {
        over = true; busy = false;
        if (D) { statusText(KP.t('duelDraw')); paint(); D.finish('draw', {}); return; }
        statusText(KP.t('drawTitle'));
        var dbox = ctx.draw({ title: KP.t('drawTitle'), sub: msg || KP.t('v6_draw') });
        addGuideBtn(dbox);
        holder.appendChild(dbox);
      }
      var capMine = [], capOpp = [];   /* 내가 잡은 상대 기물(아래 트레이) · 상대가 잡은 내 기물(위 트레이) */
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite', 'data-jg-status': '1' });
      var holder = KP.h('div');
      var boardEl = KP.h('div', { class: 'jgboard', 'data-jg-board': '1', role: 'grid', 'aria-label': '장기판 9줄 × 10줄 교차점' });
      boardEl.innerHTML = janggiBoardSvg();
      var pts = [];
      for (var r0 = 0; r0 < H; r0++) {
        var row = [];
        for (var c0 = 0; c0 < W; c0++) {
          var sq0 = r0 * W + c0;
          var b = KP.h('button', { type: 'button', class: 'jgpt', 'data-r': String(r0), 'data-c': String(c0), 'data-jg-sq': String(sq0),
            'data-jg-x': (JX0 + c0 * JSTEP_X).toFixed(1), 'data-jg-y': (JY0 + r0 * JSTEP_Y).toFixed(1),
            'aria-label': (r0 + 1) + '행 ' + (c0 + 1) + '열 교차점' });
          b.style.left = ((JX0 + c0 * JSTEP_X) / 900 * 100).toFixed(4) + '%';
          b.style.top = ((JY0 + r0 * JSTEP_Y) / 1000 * 100).toFixed(4) + '%';
          b.addEventListener('click', (function (rr, cc) { return function () { onCell(rr, cc); }; })(r0, c0));
          boardEl.appendChild(b);
          row.push(b);
        }
        pts.push(row);
      }
      var boardWrap = KP.h('div', { class: 'boardwrap jgwrap' }, [boardEl]);
      /* 2026-12-22 — 사석(획득 기물) 트레이: 위 = 상대가 잡은 내 기물 · 아래 = 내가 잡은 상대 기물 */
      var TRAY_LB = {
        ko: ['🤖 상대가 잡음', '🙋 내가 잡음'], en: ['🤖 Captured by AI', '🙋 Captured by you'],
        ja: ['🤖 相手が取った駒', '🙋 自分が取った駒'], zh: ['🤖 對手吃掉', '🙋 我吃掉'],
        de: ['🤖 Vom Gegner geschlagen', '🙋 Von dir geschlagen'], fr: ['🤖 Pris par l’adversaire', '🙋 Pris par vous'],
        es: ['🤖 Comidas por la IA', '🙋 Comidas por ti']
      }[KP.lang] || ['🤖 Captured by AI', '🙋 Captured by you'];
      var trayOpp = KP.h('div', { class: 'jgtray jgtray--opp', 'data-jg-tray': 'opp', 'aria-label': TRAY_LB[0] });
      var trayMine = KP.h('div', { class: 'jgtray jgtray--mine', 'data-jg-tray': 'mine', 'aria-label': TRAY_LB[1] });
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status);
      root.appendChild(trayOpp);
      root.appendChild(boardWrap);
      root.appendChild(trayMine);
      root.appendChild(ctrls);
      root.appendChild(holder);
      function paintTrays() {
        function fill(tray, arr, lb) {
          KP.clear(tray);
          tray.appendChild(KP.h('span', { class: 'jgtray__lb', text: lb }));
          var show = arr.slice(-11);
          show.forEach(function (pp) {
            tray.appendChild(KP.h('span', { class: 'jgcap jgcap--' + (sideOf(pp) === 'p' ? 'p' : 'a'), text: GLYPH[pp] || pp }));
          });
          if (arr.length > 11) tray.appendChild(KP.h('span', { class: 'jgcap jgcap--more', text: '+' + (arr.length - 11) }));
          if (!arr.length) tray.appendChild(KP.h('span', { class: 'jgtray__empty', text: '—' }));
        }
        fill(trayOpp, capOpp, TRAY_LB[0]); fill(trayMine, capMine, TRAY_LB[1]);
      }
      /* 잡힌 기물: 공중으로 살짝 뜨며(scale+그림자) 잡은 쪽 트레이로 날아가 쌓인다 */
      function capFx(to, html, piece) {
        try {
          var cell = pts[Math.floor(to / W)][to % W]; if (!cell) return;
          var who = sideOf(piece) === 'a' ? 'mine' : 'opp';
          var tray = who === 'mine' ? trayMine : trayOpp;
          cell.classList.remove('is-capflash'); void cell.offsetWidth; cell.classList.add('is-capflash');
          __t(function () { try { cell.classList.remove('is-capflash'); } catch (e0) {} }, 520);
          var r = cell.getBoundingClientRect(), tr = tray.getBoundingClientRect();
          var g = document.createElement('div');
          g.className = 'jgcapfly'; g.setAttribute('aria-hidden', 'true');
          g.style.left = r.left + 'px'; g.style.top = r.top + 'px'; g.style.width = r.width + 'px'; g.style.height = r.height + 'px';
          g.innerHTML = html || '';
          var tx = (tr.left + tr.width / 2) - (r.left + r.width / 2);
          var ty = (tr.top + tr.height / 2) - (r.top + r.height / 2);
          g.style.setProperty('--tx', Math.round(tx) + 'px');
          g.style.setProperty('--ty', Math.round(ty) + 'px');
          document.body.appendChild(g);
          __t(function () {
            if (g.parentNode) g.parentNode.removeChild(g);
            if (who === 'mine') capMine.push(piece); else capOpp.push(piece);
            paintTrays();
            var lastCap = (who === 'mine' ? trayMine : trayOpp).querySelectorAll('.jgcap');
            var el = lastCap[lastCap.length - 1]; if (el) { el.classList.add('is-new'); __t(function () { try { el.classList.remove('is-new'); } catch (e1) {} }, 420); }
          }, 520);
        } catch (e) {}
      }
      paint(); paintTrays(); statusText();

      function paint() {
        for (var i = 0; i < W * H; i++) {
          var r = Math.floor(i / W), c = i % W, cell = pts[r][c], p = bd[i];
          KP.clear(cell);
          cell.className = 'jgpt';
          if (p) cell.innerHTML = (KP.art && KP.art.janggiPiece) ? KP.art.janggiPiece(p, sideOf(p) === 'p' ? 'p' : 'a') : (GLYPH[p] || p);
          if (i === lastTo) cell.classList.add('is-lastto');
          if (i === lastFrom) cell.classList.add('is-lastfrom');
        }
        if (sel >= 0) {
          var s = pts[Math.floor(sel / W)][sel % W]; if (s) s.classList.add('is-sel');
          for (var j = 0; j < myMoves.length; j++) {
            if (myMoves[j].from !== sel) continue;
            var tgt = myMoves[j].to, tc = pts[Math.floor(tgt / W)][tgt % W];
            tc.classList.add(bd[tgt] ? 'is-cap' : 'is-move');
          }
        } else if (!over && !busy && (D ? turn === mySide : turn === 'p')) {
          /* 2026-12-23 — 골드 힌트: 내 차례에 움직일 수 있는 기물에 골드 링 */
          try {
            var lmJ = legalMoves(bd, turn), seenJ = {};
            for (var jj = 0; jj < lmJ.length; jj++) {
              var fqJ = lmJ[jj].from;
              if (!seenJ[fqJ]) { seenJ[fqJ] = 1; pts[Math.floor(fqJ / W)][fqJ % W].classList.add('is-pickable'); }
            }
          } catch (ePKJ) {}
        }
      }
      function other(s) { return s === 'p' ? 'a' : 'p'; }
      function statusText(extra) {
        if (over) { status.textContent = extra || ''; return; }
        if (D) {
          if (turn === mySide) status.textContent = KP.t('duelMyTurn') + (inCheck(bd, mySide) ? ' · ' + KP.t('jgCheck') : '');
          else status.textContent = KP.t('duelOppTurn');
          return;
        }
        if (turn === 'p') {
          status.textContent = KP.t('jgTurn', { lv: stName }) + (inCheck(bd, 'p') ? ' · ' + KP.t('jgCheck') : '');
        } else status.textContent = KP.t('aiThinking');
      }
      function onCell(r, c) {
        if (over || busy) return;
        var side = D ? mySide : 'p';
        if (turn !== side) return;
        var sq = r * W + c, p = bd[sq];
        if (sel >= 0) {
          for (var i = 0; i < myMoves.length; i++) {
            if (myMoves[i].from === sel && myMoves[i].to === sq) { play(myMoves[i]); return; }
          }
        }
        if (isOwn(p, side)) {
          var all = legalMoves(bd, side);
          var fromThis = all.filter(function (m) { return m.from === sq; });
          if (!fromThis.length) { sel = -1; myMoves = []; ctx.toast(KP.t('jgIllegal')); }
          else { sel = sq; myMoves = all; }
          paint();
        } else { sel = -1; myMoves = []; paint(); }
      }
      function duelFinish(winner) {
        over = true; busy = false;
        statusText(winner === mySide ? KP.t('duelYouWin') : KP.t('duelYouLose'));
        D.finish(winner === mySide ? 'win' : 'loss', {});
      }
      /* 장군! / 멍군! / 외통수! — 2026-12-22 찰진 한국어 음성 + 피아 위치 배지(나=아래·상대=위) */
      var JV_KEY = { jcheck: 'janggun', jmungun: 'meonggun', jouitongsu: 'oetongsu' };
      function jvoice(kind, emoji, text, side) {
        var vk = JV_KEY[kind] || '';
        var who = (side === 'opp') ? 'opp' : 'me';
        var voiced = false;
        try { if (KP.voice && KP.voice.callout && vk) voiced = KP.voice.callout(vk, who, { text: text, ms: 1450, ko: true }); } catch (eV) {}
        if (!voiced) {
          try { if (KP.sfx && KP.sfx.speakClip) KP.sfx.speakClip(kind); } catch (e) {}
          if (KP.act) KP.act.show(emoji, text, { sfx: kind === 'jcheck' ? 'check' : 'click' });
        }
        /* 2026-12-22 장군·멍군·외통수 — 판 전체가 붉게 번쩍이며 흔들리는 시각 강조 */
        try {
          var jb = root.querySelector('.jgboard') || document.querySelector('.jgboard');
          if (jb) {
            jb.classList.remove('is-jcheck'); void jb.offsetWidth; jb.classList.add('is-jcheck');
            __t(function () { try { jb.classList.remove('is-jcheck'); } catch (e) {} }, 1200);
          }
        } catch (e) {}
      }
      function fly(ms) { try { if (ms && ms.from != null) KP.flyMove(pts[Math.floor(ms.to / W)][ms.to % W], Math.floor(ms.from / W), ms.from % W, Math.floor(ms.to / W), ms.to % W); } catch (e) {} }
      function play(mv) {
        var wasCheckMe = inCheck(bd, turn);   /* 이번 수 전에 내가 장군을 받고 있었는지 */
        var capP = bd[mv.to] || '', capPhtml = '';
        if (capP) { var cc0 = pts[Math.floor(mv.to / W)][mv.to % W]; capPhtml = cc0 ? cc0.innerHTML : ''; }
        bd = applyMove(bd, mv); lastFrom = mv.from; lastTo = mv.to; sel = -1; myMoves = [];
        turn = other(turn);
        if (KP.sfx) KP.sfx.play(capP ? 'capture' : 'piece');
        paint(); fly(mv);
        if (capP) capFx(mv.to, capPhtml, capP);
        if (D) {
          D.send({ from: mv.from, to: mv.to }); applied++;
          if (inCheck(bd, turn)) jvoice('jcheck', '☝️', '장군!', 'me');
          else if (wasCheckMe) jvoice('jmungun', '🛡️', '멍군!', 'me');
          if (kingSq(bd, turn) < 0 || !legalMoves(bd, turn).length) { jvoice('jouitongsu', '👑', '외통수!', 'me'); duelFinish(mySide); return; }
          if (notePos(!!capP)) return;
          statusText();
          return;
        }
        if (inCheck(bd, 'a')) jvoice('jcheck', '☝️', '장군!', 'me');
        else if (wasCheckMe) jvoice('jmungun', '🛡️', '멍군!', 'me');
        var opp = legalMoves(bd, 'a');
        if (!opp.length || kingSq(bd, 'a') < 0) { winGame(); return; }
        if (notePos(!!capP)) return;   /* 반복 3회·120수 무진전 → 무승부 */
        busy = true; statusText();
        __t(function () {
          var wasCheckA = inCheck(bd, 'a');   /* AI가 장군을 피하는 수인지 */
          var ai = aiMove(bd, lv, rnd);
          busy = false;
          if (!ai) { winGame(); return; }
          var capA = bd[ai.to] || '', capAhtml = '';
          if (capA) { var cca = pts[Math.floor(ai.to / W)][ai.to % W]; capAhtml = cca ? cca.innerHTML : ''; }
          bd = applyMove(bd, ai); lastFrom = ai.from; lastTo = ai.to;
          turn = 'p';
          if (KP.sfx) KP.sfx.play(capA ? 'capture' : 'piece');
          paint(); fly(ai);
          if (capA) capFx(ai.to, capAhtml, capA);
          if (inCheck(bd, 'p')) jvoice('jcheck', '☝️', '장군!', 'opp');
          else if (wasCheckA) jvoice('jmungun', '🛡️', '멍군!', 'opp');
          var mine = legalMoves(bd, 'p');
          if (!mine.length || kingSq(bd, 'p') < 0) { loseGame(); return; }
          if (notePos(!!capA)) return;   /* 반복 3회·120수 무진전 → 무승부 */
          statusText();
        }, 700);
      }
      function winGame() {
        over = true; busy = false; statusText(KP.t('jgWin'));
        jvoice('jouitongsu', '👑', '외통수!', 'me');
        var wbox = ctx.clearStage({ title: KP.t('jgWin'), sub: KP.t('jgWinSub', { lv: stName }), stars: '★★★' });
        addGuideBtn(wbox);
        holder.appendChild(wbox);
      }
      function loseGame() {
        over = true; busy = false; statusText(KP.t('jgLoseTitle'));
        jvoice('jouitongsu', '😵', '외통수!', 'opp');
        var lbox = ctx.loseStage({ title: KP.t('jgLoseTitle'), sub: KP.t('jgLoseSub') });
        addGuideBtn(lbox);
        holder.appendChild(lbox);
      }
      function replayMove(mv, animate) {
        if (!mv || !legalMoves(bd, turn).some(function (m) { return m.from === mv.from && m.to === mv.to; })) return;
        var mover = turn, cap = bd[mv.to], cell = pts[Math.floor(mv.to / W)][mv.to % W];
        var capHtml = cap && cell ? cell.innerHTML : '';
        bd = applyMove(bd, mv); lastFrom = mv.from; lastTo = mv.to;
        turn = other(mover); sel = -1; myMoves = [];
        if (animate) {
          if (KP.sfx) KP.sfx.play(cap ? 'capture' : 'piece');
          fly(mv);
          if (cap) capFx(mv.to, capHtml, cap);
          if (inCheck(bd, turn)) jvoice('jcheck', '☝️', '장군!', mover === mySide ? 'me' : 'opp');
          paint();
        } else if (cap) {
          (mover === mySide ? capMine : capOpp).push(cap);
        }
        if (kingSq(bd, turn) < 0 || !legalMoves(bd, turn).length) { paint(); duelFinish(mover); return; }
        notePos(!!cap);
      }
      if (D) {
        (D.moves || []).forEach(function (it) { if (!over) replayMove(it.m, false); });
        if (over) return;
        applied = (D.moves || []).length;
        D.watch(function (moves) {
          if (over) return;
          while (applied < moves.length) {
            replayMove(moves[applied++].m, true);
            if (over) return;
          }
          paint(); statusText();
        });
        paint(); statusText();
      }
    }
  });
})();


;/* chess.t5.js */
/* KORENART PLAY — Chess (급수별 AI · 체크·체크메이트·캐슬링·프로모션) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  /* 2026-12-25 RB-P3-02 — AI 응수 setTimeout 가드: 세션 토큰 + 나가기(onCleanup) 시 전 타이머 해제 (유령 응수 0) */
  var __kpSess = 0;
  /* 2026-12-22 Wave 2 — 피아 방향성 콜아웃(나=아래 · 상대/AI=위) */
  function vc(who, key, extra, opts) { try { if (KP.voice && KP.voice.game) return KP.voice.game(who, key, extra, opts); } catch (e) {} return false; }
  /* 16단계: 600 Beginner ~ 2200 Grandmaster (초급 600~900 · 중급 1000~1500 · 고급 1600~1900 · 최고난도 2000~2200) */
  var STAGES = [600, 700, 800, 900, 1000, 1100, 1200, 1300, 1400, 1500, 1600, 1700, 1800, 1900, 2000, 2200].map(function (r, i) {
    return { rating: r, lv: [0, 0, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 5, 5, 6, 7][i] };
  });
  var LV_CFG = [
    { rand: 0.42, depth: 1, noise: 58, pick: 3 },
    { rand: 0.10, depth: 1, noise: 40, pick: 2 },
    { rand: 0, depth: 1, noise: 30, pick: 2 },
    { rand: 0, depth: 1, noise: 18, pick: 1 },
    { rand: 0, depth: 2, noise: 10, pick: 1 },
    { rand: 0, depth: 2, noise: 10, pick: 1 },
    { rand: 0, depth: 3, noise: 14, pick: 1 },
    { rand: 0, depth: 3, noise: 10, pick: 1 }
  ];
  var SEARCH_DEADLINE = 0;
  var N_DIRS = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  var B_DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  var R_DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  var K_DIRS = B_DIRS.concat(R_DIRS);
  var PVAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  var GLYPH = { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙', k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };

  /* 2026-12-23 (#16) — 승격 선택 버튼 라벨 7개국 현지어 (기존 한국어 하드코딩 제거) */
  var PROMO_LABELS = {
    ko: { Q: '♕ 퀸', R: '♖ 룩', B: '♗ 비숍', N: '♘ 나이트' },
    en: { Q: '♕ Queen', R: '♖ Rook', B: '♗ Bishop', N: '♘ Knight' },
    ja: { Q: '♕ クイーン', R: '♖ ルーク', B: '♗ ビショップ', N: '♘ ナイト' },
    zh: { Q: '♕ 皇后', R: '♖ 城堡', B: '♗ 主教', N: '♘ 騎士' },
    de: { Q: '♕ Dame', R: '♖ Turm', B: '♗ Läufer', N: '♘ Springer' },
    fr: { Q: '♕ Dame', R: '♖ Tour', B: '♗ Fou', N: '♘ Cavalier' },
    es: { Q: '♕ Dama', R: '♖ Torre', B: '♗ Alfil', N: '♘ Caballo' }
  };
  function promoLabel(code) {
    var L = PROMO_LABELS[KP.lang] || PROMO_LABELS.ko;
    return L[code] || code;
  }
  /* 2026-12-23 (#16) — 무승부 사유 7개국 현지어 */
  var DRAW_MSG = {
    ko: { mat: '기물 부족 무승부', m50: '50수 규칙 무승부', rep: '3회 반복 무승부' },
    en: { mat: 'Insufficient material — draw', m50: '50-move rule — draw', rep: 'Threefold repetition — draw' },
    ja: { mat: '駒不足による引き分け', m50: '50手ルールによる引き分け', rep: '同一局面3回で引き分け' },
    zh: { mat: '子力不足，和棋', m50: '50回合規則，和棋', rep: '三次重複，和棋' },
    de: { mat: 'Unzureichendes Material – Remis', m50: '50-Züge-Regel – Remis', rep: 'Dreifache Stellungswiederholung – Remis' },
    fr: { mat: 'Matériel insuffisant – nulle', m50: 'Règle des 50 coups – nulle', rep: 'Triple répétition – nulle' },
    es: { mat: 'Material insuficiente – tablas', m50: 'Regla de los 50 movimientos – tablas', rep: 'Triple repetición – tablas' }
  };
  function drawMsg(k) {
    var D = DRAW_MSG[KP.lang] || DRAW_MSG.ko;
    return D[k] || DRAW_MSG.ko[k];
  }

  function isW(p) { return p && p === p.toUpperCase(); }
  function colorOf(p) { return p ? (isW(p) ? 'w' : 'b') : null; }
  function idx(r, c) { return r * 8 + c; }

  function initialPos() {
    var rows = ['rnbqkbnr', 'pppppppp', '........', '........', '........', '........', 'PPPPPPPP', 'RNBQKBNR'];
    var bd = [];
    for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) { var ch = rows[r][c]; bd.push(ch === '.' ? '' : ch); }
    return { board: bd, turn: 'w', castle: 'KQkq', ep: -1 };
  }

  function isAttacked(bd, sq, by) {
    var r = sq >> 3, c = sq & 7, i, rr, cc, p;
    if (by === 'w') {
      if (r + 1 < 8) for (var dc = -1; dc <= 1; dc += 2) { cc = c + dc; if (cc >= 0 && cc < 8 && bd[(r + 1) * 8 + cc] === 'P') return true; }
    } else {
      if (r - 1 >= 0) for (var dc2 = -1; dc2 <= 1; dc2 += 2) { cc = c + dc2; if (cc >= 0 && cc < 8 && bd[(r - 1) * 8 + cc] === 'p') return true; }
    }
    for (i = 0; i < 8; i++) {
      rr = r + N_DIRS[i][0]; cc = c + N_DIRS[i][1];
      if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue;
      p = bd[rr * 8 + cc];
      if (p && ((by === 'w' && p === 'N') || (by === 'b' && p === 'n'))) return true;
    }
    for (i = 0; i < 8; i++) {
      rr = r + K_DIRS[i][0]; cc = c + K_DIRS[i][1];
      if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue;
      p = bd[rr * 8 + cc];
      if (p && ((by === 'w' && p === 'K') || (by === 'b' && p === 'k'))) return true;
    }
    for (var d = 0; d < 8; d++) {
      var dir = d < 4 ? B_DIRS[d] : R_DIRS[d - 4];
      rr = r + dir[0]; cc = c + dir[1];
      while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
        p = bd[rr * 8 + cc];
        if (p) {
          if (colorOf(p) === by) {
            var t = p.toLowerCase();
            if (d < 4 && (t === 'b' || t === 'q')) return true;
            if (d >= 4 && (t === 'r' || t === 'q')) return true;
          }
          break;
        }
        rr += dir[0]; cc += dir[1];
      }
    }
    return false;
  }
  function kingSq(bd, color) {
    var k = color === 'w' ? 'K' : 'k';
    for (var i = 0; i < 64; i++) if (bd[i] === k) return i;
    return -1;
  }
  function inCheck(bd, color) {
    var ks = kingSq(bd, color);
    if (ks < 0) return false;
    return isAttacked(bd, ks, color === 'w' ? 'b' : 'w');
  }
  function addPawn(out, from, to, piece, promo) {
    if (promo) {
      var ps = ['Q', 'R', 'B', 'N'];
      for (var i = 0; i < ps.length; i++) out.push({ from: from, to: to, piece: piece, promo: ps[i] });
    } else out.push({ from: from, to: to, piece: piece });
  }
  function genPseudo(pos, color) {
    var bd = pos.board, moves = [];
    for (var sq = 0; sq < 64; sq++) {
      var p = bd[sq];
      if (!p || colorOf(p) !== color) continue;
      var r = sq >> 3, c = sq & 7, t = p.toUpperCase();
      if (t === 'P') {
        var dir = color === 'w' ? -1 : 1;
        var startRow = color === 'w' ? 6 : 1, lastRow = color === 'w' ? 0 : 7;
        var r1 = r + dir;
        if (r1 >= 0 && r1 < 8 && !bd[r1 * 8 + c]) {
          addPawn(moves, sq, r1 * 8 + c, p, r1 === lastRow);
          if (r === startRow && !bd[(r + 2 * dir) * 8 + c]) moves.push({ from: sq, to: (r + 2 * dir) * 8 + c, piece: p, dbl: true });
        }
        if (r1 >= 0 && r1 < 8) for (var dc = -1; dc <= 1; dc += 2) {
          var cc = c + dc; if (cc < 0 || cc > 7) continue;
          var tsq = r1 * 8 + cc, tp = bd[tsq];
          if (tp && colorOf(tp) !== color) addPawn(moves, sq, tsq, p, r1 === lastRow);
          else if (!tp && pos.ep === tsq && r === (color === 'w' ? 3 : 4) &&
            bd[r * 8 + cc] === (color === 'w' ? 'p' : 'P')) moves.push({ from: sq, to: tsq, piece: p, ep: true });
        }
      } else if (t === 'N') {
        for (var i = 0; i < 8; i++) {
          var rr = r + N_DIRS[i][0], cc2 = c + N_DIRS[i][1];
          if (rr < 0 || rr > 7 || cc2 < 0 || cc2 > 7) continue;
          var ts = rr * 8 + cc2, tp2 = bd[ts];
          if (!tp2 || colorOf(tp2) !== color) moves.push({ from: sq, to: ts, piece: p });
        }
      } else if (t === 'K') {
        for (var k = 0; k < 8; k++) {
          var rr2 = r + K_DIRS[k][0], cc3 = c + K_DIRS[k][1];
          if (rr2 < 0 || rr2 > 7 || cc3 < 0 || cc3 > 7) continue;
          var ts2 = rr2 * 8 + cc3, tp3 = bd[ts2];
          if (!tp3 || colorOf(tp3) !== color) moves.push({ from: sq, to: ts2, piece: p });
        }
        var hr = color === 'w' ? 7 : 0, opp = color === 'w' ? 'b' : 'w';
        if (r === hr && c === 4 && !isAttacked(bd, sq, opp)) {
          var rights = pos.castle || '';
          var rk = color === 'w' ? 'K' : 'k', rq = color === 'w' ? 'Q' : 'q';
          var rookK = color === 'w' ? 'R' : 'r';
          if (rights.indexOf(rk) >= 0 && bd[hr * 8 + 5] === '' && bd[hr * 8 + 6] === '' && bd[hr * 8 + 7] === rookK &&
            !isAttacked(bd, hr * 8 + 5, opp) && !isAttacked(bd, hr * 8 + 6, opp)) {
            moves.push({ from: sq, to: hr * 8 + 6, piece: p, castle: 'K' });
          }
          if (rights.indexOf(rq) >= 0 && bd[hr * 8 + 1] === '' && bd[hr * 8 + 2] === '' && bd[hr * 8 + 3] === '' && bd[hr * 8 + 0] === rookK &&
            !isAttacked(bd, hr * 8 + 3, opp) && !isAttacked(bd, hr * 8 + 2, opp)) {
            moves.push({ from: sq, to: hr * 8 + 2, piece: p, castle: 'Q' });
          }
        }
      } else {
        var dirs = t === 'B' ? B_DIRS : (t === 'R' ? R_DIRS : K_DIRS);
        for (var d = 0; d < dirs.length; d++) {
          var dr = dirs[d][0], dc4 = dirs[d][1];
          var rr3 = r + dr, cc5 = c + dc4;
          while (rr3 >= 0 && rr3 < 8 && cc5 >= 0 && cc5 < 8) {
            var ts3 = rr3 * 8 + cc5, tp4 = bd[ts3];
            if (!tp4) moves.push({ from: sq, to: ts3, piece: p });
            else { if (colorOf(tp4) !== color) moves.push({ from: sq, to: ts3, piece: p }); break; }
            rr3 += dr; cc5 += dc4;
          }
        }
      }
    }
    return moves;
  }
  function applyMove(pos, mv) {
    var bd = pos.board.slice();
    var color = colorOf(mv.piece);
    bd[mv.from] = '';
    if (mv.ep) { var capSq = color === 'w' ? mv.to + 8 : mv.to - 8; bd[capSq] = ''; }
    bd[mv.to] = mv.promo ? (color === 'w' ? mv.promo : mv.promo.toLowerCase()) : mv.piece;
    var castle = pos.castle || '';
    if (mv.piece === 'K') { castle = castle.replace('K', '').replace('Q', ''); }
    if (mv.piece === 'k') { castle = castle.replace('k', '').replace('q', ''); }
    if (mv.from === 63 || mv.to === 63) castle = castle.replace('K', '');
    if (mv.from === 56 || mv.to === 56) castle = castle.replace('Q', '');
    if (mv.from === 7 || mv.to === 7) castle = castle.replace('k', '');
    if (mv.from === 0 || mv.to === 0) castle = castle.replace('q', '');
    if (mv.castle === 'K') { var rr = color === 'w' ? 7 : 0; bd[rr * 8 + 5] = bd[rr * 8 + 7]; bd[rr * 8 + 7] = ''; }
    if (mv.castle === 'Q') { var rr2 = color === 'w' ? 7 : 0; bd[rr2 * 8 + 3] = bd[rr2 * 8 + 0]; bd[rr2 * 8 + 0] = ''; }
    var ep = -1;
    if (mv.dbl) ep = (mv.from + mv.to) / 2;
    return { board: bd, turn: color === 'w' ? 'b' : 'w', castle: castle, ep: ep };
  }
  function legalMoves(pos) {
    var color = pos.turn, out = [], ps = genPseudo(pos, color);
    for (var i = 0; i < ps.length; i++) {
      var np = applyMove(pos, ps[i]);
      if (!inCheck(np.board, color)) out.push(ps[i]);
    }
    return out;
  }
  function evalPos(pos) {
    var s = 0, bd = pos.board;
    for (var i = 0; i < 64; i++) {
      var p = bd[i]; if (!p) continue;
      var t = p.toLowerCase(), v = PVAL[t], r = i >> 3, c = i & 7;
      var center = 3.5 - (Math.abs(c - 3.5) + Math.abs(r - 3.5)) / 2;
      if (t === 'n' || t === 'b') v += center * 8;
      if (t === 'p') v += (isW(p) ? (6 - r) : (r - 1)) * 6 + center * 2;
      s += isW(p) ? v : -v;
    }
    return s;
  }
  function capVal(mv, pos) {
    var c = pos.board[mv.to];
    return (c ? PVAL[c.toLowerCase()] : 0) + (mv.promo ? 800 : 0);
  }
  function search(pos, depth, alpha, beta) {
    if (SEARCH_DEADLINE && Date.now() > SEARCH_DEADLINE) return evalPos(pos);
    var moves = legalMoves(pos);
    if (!moves.length) {
      if (inCheck(pos.board, pos.turn)) return pos.turn === 'w' ? (-90000 - depth) : (90000 + depth);
      return 0;
    }
    if (depth <= 0) return evalPos(pos);
    moves.sort(function (a, b) { return capVal(b, pos) - capVal(a, pos); });
    var i, np, sc;
    if (pos.turn === 'w') {
      var best = -Infinity;
      for (i = 0; i < moves.length; i++) {
        np = applyMove(pos, moves[i]);
        sc = search(np, depth - 1, alpha, beta);
        if (sc > best) best = sc;
        if (best > alpha) alpha = best;
        if (alpha >= beta) break;
      }
      return best;
    }
    var best2 = Infinity;
    for (i = 0; i < moves.length; i++) {
      np = applyMove(pos, moves[i]);
      sc = search(np, depth - 1, alpha, beta);
      if (sc < best2) best2 = sc;
      if (best2 < beta) beta = best2;
      if (alpha >= beta) break;
    }
    return best2;
  }
  function aiMove(pos, lv, rnd) {
    var moves = legalMoves(pos);
    if (!moves.length) return null;
    var cfg = LV_CFG[Math.min(LV_CFG.length - 1, Math.max(0, lv))];
    if (cfg.rand && rnd() < cfg.rand) return moves[Math.floor(rnd() * moves.length)];
    var depth = cfg.depth;
    /* 반복 심화 + 시간 상한 — 최고난이도(깊이 5)도 멈추지 않고, 완료된 깊이의 최선수 유지 */
    var budget = depth >= 4 ? 1200 : (depth >= 3 ? 500 : 0);
    var t0 = Date.now();
    var order = moves.slice(), bestMv = order[0];
    for (var d = 1; d <= depth; d++) {
      var scored = [], aborted = false;
      for (var i = 0; i < order.length; i++) {
        if (budget && Date.now() - t0 > budget) { aborted = true; break; }
        var mv = order[i];
        var np = applyMove(pos, mv);
        SEARCH_DEADLINE = budget ? (t0 + budget) : 0;
        var sc = search(np, d - 1, -Infinity, Infinity); /* white-perspective; AI is black → minimize */
        SEARCH_DEADLINE = 0;
        scored.push({ mv: mv, sc: sc + (rnd() - 0.5) * cfg.noise });
      }
      if (!scored.length || scored.length < order.length) break;
      scored.sort(function (a, b) { return a.sc - b.sc; });
      order = scored.map(function (x) { return x.mv; });
      bestMv = order[0];
      if (cfg.pick > 1 || d >= depth) break;
    }
    if (cfg.pick > 1) return order[Math.min(order.length - 1, Math.floor(rnd() * cfg.pick))];
    return bestMv;
  }
  function sqName(sq) { return 'abcdefgh'[sq & 7] + (8 - (sq >> 3)); }

  /* 무승부 규칙 도우미: 반복 국면 키 · 기물 부족 */
  function positionKey(pos, moves) {
    // Keep empty squares and castling rights. A pinned pawn cannot capture en passant.
    var ep = -1;
    if (pos.ep >= 0 && (moves || legalMoves(pos)).some(function (m) { return m.ep; })) ep = pos.ep;
    return pos.board.join(',') + '|' + pos.turn + '|' + (pos.castle || '') + '|' + ep;
  }
  function insufficientMaterial(bd) {
    var pieces = [];
    for (var i = 0; i < 64; i++) { var p = bd[i]; if (!p) continue; var t = p.toLowerCase(); if (t === 'k') continue; pieces.push({ t: t, sq: i }); }
    if (!pieces.length) return true; /* K vs K */
    if (pieces.length === 1 && (pieces[0].t === 'b' || pieces[0].t === 'n')) return true; /* K+minor vs K */
    if (pieces.length === 2 && pieces[0].t === 'b' && pieces[1].t === 'b') {
      var c0 = ((pieces[0].sq >> 3) + (pieces[0].sq & 7)) % 2, c1 = ((pieces[1].sq >> 3) + (pieces[1].sq & 7)) % 2;
      return c0 === c1; /* 같은 색 비숍만 남음 */
    }
    return false;
  }
  KP.logic = KP.logic || {};
  KP.logic.chess = { initialPos: initialPos, legalMoves: legalMoves, applyMove: applyMove, inCheck: inCheck, genPseudo: genPseudo, isAttacked: isAttacked, evalPos: evalPos, aiMove: aiMove, sqName: sqName, positionKey: positionKey, insufficientMaterial: insufficientMaterial, STAGES: STAGES, LV_CFG: LV_CFG };

  KP.register('chess', {
    titleKey: 'g_chess',
    stages: STAGES,
    render: function (root, ctx) {
      /* 2026-12-25 RB-P3-02 — 이 판의 세션 토큰. onCleanup 이 타이머 전부 해제 + 세션 무효화 */
      var __sess = ++__kpSess, __alive = true, __tids = [];
      function __t(fn, ms) { var id = setTimeout(function () { if (!__alive || __sess !== __kpSess) return; fn(); }, ms); __tids.push(id); return id; }
      if (ctx.onCleanup) ctx.onCleanup(function () { __alive = false; for (var i = 0; i < __tids.length; i++) clearTimeout(__tids[i]); __tids.length = 0; });
      var D = ctx.duel || null;
      var st = STAGES[ctx.stage], lv = st.lv;
      if (window.KP.room && KP.room.bigFor && KP.room.bigFor('chess')) lv = 7;
      var mySide = D ? (D.seat === 1 ? 'w' : 'b') : 'w', applied = D ? (D.moves || []).length : 0;
      var stName = D ? KP.t('duelNote') : (KP.stageName('chess', ctx.stage) || KP.t('lv' + lv));
      var rnd = KP.rng(3301 + ctx.stage * 53);
      var pos = initialPos();
      var over = false, busy = false, sel = -1, legal = [], lastMv = null;
      var snaps = [];
      var posCount = {}, halfMove = 0, historyKeys = []; posCount[positionKey(pos)] = 1;
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      var holder = KP.h('div');
      var board = KP.board({ cols: 8, rows: 8, cls: 'board--chess', onCell: onCell });
      for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) board.cells[r][c].classList.add((r + c) % 2 === 0 ? 'is-light' : 'is-dark');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        D ? null : KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-undo': '1', onclick: undo, text: KP.t('undo') }),
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ].filter(Boolean));
      var promoBox = KP.h('div', { class: 'controlrow', 'data-chess-promo-box': '1' });
      /* 2026-12-22 — 사석(획득 기물) 트레이: 위 = 상대(AI)가 잡은 내 기물 · 아래 = 내가 잡은 상대 기물 */
      var trays = KP.capTrays ? KP.capTrays() : null;
      root.appendChild(status);
      if (trays) root.appendChild(trays.opp);
      root.appendChild(board.wrap);
      if (trays) root.appendChild(trays.mine);
      root.appendChild(promoBox);
      root.appendChild(ctrls);
      root.appendChild(holder);
      paint(); statusText();
      /* 프로모션 기물 선택(Q/R/B/N) */
      function showPromoPicker(cands) {
        KP.clear(promoBox);
        [['Q', promoLabel('Q')], ['R', promoLabel('R')], ['B', promoLabel('B')], ['N', promoLabel('N')]].forEach(function (it) {
          var m = cands.filter(function (x) { return x.promo === it[0]; })[0];
          if (!m) return;
          var b = KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-chess-promo': it[0], 'aria-label': it[1], onclick: function () { KP.clear(promoBox); play(m); } }, it[1]);
          promoBox.appendChild(b);
        });
      }
      /* 매 수 뒤 무승부 판정: 50수 · 3회 반복 · 기물 부족 */
      function notePosition(mv, cap) {
        var replies = legalMoves(pos);
        if (!replies.length) {
          if (inCheck(pos.board, pos.turn)) endGame(pos.turn === 'b');
          else endDraw(KP.t('chessStalemate'));
          return true;
        }
        halfMove = (cap || /^[Pp]$/.test(mv.piece || '')) ? 0 : halfMove + 1;
        var k = positionKey(pos, replies); posCount[k] = (posCount[k] || 0) + 1;
        if (!D) historyKeys.push(k);
        if (insufficientMaterial(pos.board)) { endDraw(drawMsg('mat')); return true; }
        if (halfMove >= 100) { endDraw(drawMsg('m50')); return true; }
        if (posCount[k] >= 3) { endDraw(drawMsg('rep')); return true; }
        return false;
      }

      function paint() {
        for (var i = 0; i < 64; i++) {
          var cell = board.cells[i >> 3][i & 7];
          cell.classList.remove('is-sel', 'is-move', 'is-cap', 'is-check', 'is-lastfrom', 'is-lastto', 'is-pickable');
          var p = pos.board[i];
          KP.fx.setCell(cell, p ? ((KP.art && KP.art.chessPiece) ? KP.art.chessPiece(p) : GLYPH[p]) : '');
        }
        if (lastMv) {
          /* 2026-12-22 — AI·내 마지막 수: 출발 칸(주황 점선) · 도착 칸(금색 링)으로 뚜렷하게 */
          board.cells[lastMv.from >> 3][lastMv.from & 7].classList.add('is-lastfrom');
          board.cells[lastMv.to >> 3][lastMv.to & 7].classList.add('is-lastto');
        }
        if (sel >= 0) {
          board.cells[sel >> 3][sel & 7].classList.add('is-sel');
          for (var j = 0; j < legal.length; j++) {
            var t = legal[j].to, cc = board.cells[t >> 3][t & 7];
            if (pos.board[t] || legal[j].ep) cc.classList.add('is-cap'); else cc.classList.add('is-move');
          }
        } else if (!over && !busy && (D ? pos.turn === mySide : pos.turn === 'w')) {
          /* 2026-12-23 — 골드 힌트: 내 차례에 움직일 수 있는 기물에 골드 링 */
          try {
            var lm0 = legalMoves(pos), seen0 = {};
            for (var pj = 0; pj < lm0.length; pj++) {
              var fq = lm0[pj].from;
              if (!seen0[fq]) { seen0[fq] = 1; board.cells[fq >> 3][fq & 7].classList.add('is-pickable'); }
            }
          } catch (ePK) {}
        }
        var ks = kingSq(pos.board, pos.turn);
        if (ks >= 0 && inCheck(pos.board, pos.turn)) board.cells[ks >> 3][ks & 7].classList.add('is-check');
      }
      function statusText(extra) {
        if (over) { status.textContent = extra || ''; return; }
        var s = D ? (pos.turn === mySide ? KP.t('duelMyTurn') : KP.t('duelOppTurn')) : KP.t('chessTurn', { lv: stName });
        if (inCheck(pos.board, pos.turn)) s += ' · ' + KP.t('chessCheck');
        status.textContent = s;
      }
      function onCell(r, c) {
        if (over || busy) return;
        if (D ? pos.turn !== mySide : pos.turn !== 'w') return;
        var sq = r * 8 + c, p = pos.board[sq];
        if (sel >= 0) {
          var cands = legal.filter(function (m) { return m.to === sq; });
          if (cands.length > 1 && cands.some(function (m) { return m.promo; })) { showPromoPicker(cands); return; }
          if (cands.length) { play(cands[0]); return; }
        }
        if (p && (D ? colorOf(p) === mySide : isW(p))) {
          sel = sq;
          legal = legalMoves(pos).filter(function (m) { return m.from === sq; });
          paint();
        } else { sel = -1; legal = []; paint(); }
      }
      function capInfo(mv, bd) {
        var sq = -1;
        if (mv.ep) sq = colorOf(mv.piece) === 'w' ? mv.to + 8 : mv.to - 8;
        else if (bd[mv.to]) sq = mv.to;
        if (sq < 0) return null;
        var cell = board.cells[sq >> 3][sq & 7];
        return { sq: sq, html: cell ? cell.innerHTML : '' };
      }
      function afterMoveFx(mv, cap) {
        if (KP.sfx) KP.sfx.play(cap ? 'capture' : 'chessMove');
        if (cap && KP.fx && KP.fx.captureGhost) {
          var cc = board.cells[cap.sq >> 3][cap.sq & 7];
          if (cc) KP.fx.captureGhost(cc, cap.html, 'chess');
        }
        if (cap && trays) {
          /* 잡힌 기물이 공중으로 떠서 잡은 쪽 트레이로 날아가 쌓인다 */
          var cc2 = board.cells[cap.sq >> 3][cap.sq & 7];
          try { trays.fly(cc2, cap.html, colorOf(mv.piece) === mySide ? 'mine' : 'opp', 'chess'); } catch (eC) {}
        }
        paint();
        KP.flyMove(board.cells[mv.to >> 3][mv.to & 7], mv.from >> 3, mv.from & 7, mv.to >> 3, mv.to & 7);
      }
      function play(mv) {
        KP.clear(promoBox);
        if (!D) snaps.push({ pos: pos, lastMv: lastMv, halfMove: halfMove, count: historyKeys.length });
        var cap = capInfo(mv, pos.board);
        pos = applyMove(pos, mv);
        lastMv = mv; sel = -1; legal = [];
        afterMoveFx(mv, cap);
        if (cap) vc('me', 'capture', '', { clip: 'japatta', ko: true, ms: 1300 });
        if (D) { D.send({ from: mv.from, to: mv.to, promo: mv.promo || '' }); applied++; }
        if (notePosition(mv, cap)) return;
        if (inCheck(pos.board, pos.turn)) vc('me', 'check', '', { clip: 'janggun', ko: true, text: KP.t('chessCheck'), ms: 1450 });
        if (D) { statusText(); return; }
        busy = true; statusText(); status.textContent = KP.t('aiThinking');
        __t(function () {
          var ai = aiMove(pos, lv, rnd);
          busy = false;
          if (!ai) { endGame(false); return; }
          var capAi = capInfo(ai, pos.board);
          pos = applyMove(pos, ai); lastMv = ai;
          afterMoveFx(ai, capAi);
          if (capAi) vc('opp', 'lost', '', { clip: 'japatta', ko: true, ms: 1300 });
          if (notePosition(ai, capAi)) return;
          if (inCheck(pos.board, pos.turn)) vc('opp', 'check', '', { clip: 'janggun', ko: true, text: KP.t('chessCheck'), ms: 1450 });
          statusText();
        }, 700);
      }
      function undo() {
        if (D || busy || over || !snaps.length) return;
        KP.clear(promoBox);
        var s = snaps.pop();
        pos = s.pos; lastMv = s.lastMv; sel = -1; legal = [];
        while (historyKeys.length > s.count) {
          var key = historyKeys.pop();
          if (--posCount[key] === 0) delete posCount[key];
        }
        halfMove = s.halfMove;
        paint(); statusText();
      }
      function endGame(whiteWon) {
        over = true; busy = false;
        if (D) {
          var iWon = (mySide === 'w') === !!whiteWon;
          statusText(iWon ? KP.t('duelYouWin') : KP.t('duelYouLose'));
          paint(); vc(iWon ? 'me' : 'opp', 'mate', '', { ms: 1450 }); D.finish(iWon ? 'win' : 'loss', {}); return;
        }
        paint(); statusText(whiteWon ? KP.t('chessWin') : KP.t('loseTitle'));
        if (whiteWon) {
          holder.appendChild(ctx.clearStage({ title: KP.t('chessWin'), sub: KP.t('chessWinSub', { lv: stName }), stars: '★★★' }));
          vc('me', 'mate', '', { ms: 1500 });
        } else {
          holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('chessLoseSub') }));
          vc('opp', 'mate', '', { ms: 1500 });
        }
      }
      function endDraw(msg) {
        over = true; busy = false;
        if (D) { statusText(KP.t('duelDraw')); paint(); D.finish('draw', {}); return; }
        statusText(KP.t('drawTitle'));
        holder.appendChild(ctx.draw({ title: KP.t('drawTitle'), sub: msg }));
      }
      function recordedMove(m) {
        return legalMoves(pos).find(function (x) {
          return x.from === m.from && x.to === m.to && (!x.promo || x.promo === (m.promo || 'Q'));
        });
      }
      if (D) {
        (D.moves || []).forEach(function (it) {
          var m = it.m; if (!m || over) return;
          var mv = recordedMove(m); if (!mv) return;
          var captured = mv.ep || !!pos.board[mv.to];
          pos = applyMove(pos, mv); lastMv = mv;
          notePosition(mv, captured);
        });
        if (over) return;
        applied = (D.moves || []).length;
        D.watch(function (moves) {
          if (over) return;
          while (applied < moves.length) {
            var m = moves[applied].m; applied++;
            if (!m) continue;
            var mv = recordedMove(m);
            if (!mv) continue;
            var capD = capInfo(mv, pos.board);
            pos = applyMove(pos, mv); lastMv = mv;
            var myMv = colorOf(mv.piece) === mySide;
            if (capD) vc(myMv ? 'me' : 'opp', myMv ? 'capture' : 'lost', '', { clip: 'japatta', ko: true, ms: 1300 });
            if (capD && KP.fx && KP.fx.captureGhost) { var dc = board.cells[capD.sq >> 3][capD.sq & 7]; if (dc) KP.fx.captureGhost(dc, capD.html, 'chess'); }
            if (capD && trays) { var dc2 = board.cells[capD.sq >> 3][capD.sq & 7]; try { trays.fly(dc2, capD.html, colorOf(mv.piece) === mySide ? 'mine' : 'opp', 'chess'); } catch (eC2) {} }
            if (KP.sfx) KP.sfx.play(capD ? 'capture' : 'chessMove');
            paint();
            if (notePosition(mv, capD)) return;
            if (inCheck(pos.board, pos.turn)) vc(myMv ? 'me' : 'opp', 'check', '', { clip: 'janggun', ko: true, text: KP.t('chessCheck'), ms: 1450 });
          }
          sel = -1; legal = []; paint(); statusText();
        });
        sel = -1; legal = []; paint(); statusText();
      }
    }
  });
})();


;/* checkers.js */
/* KORENART PLAY — Checkers (8×8, 캡처 필수·연속 점프·킹 승격) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  /* 2026-12-25 RB-P3-02 — AI 응수 setTimeout 가드: 세션 토큰 + 나가기(onCleanup) 시 전 타이머 해제 (유령 응수 0) */
  var __kpSess = 0;
  /* 2026-12-22 Wave 2 — 피아 방향성 콜아웃(나=아래 · 상대/AI=위) */
  function vc(who, key, extra, opts) { try { if (KP.voice && KP.voice.game) return KP.voice.game(who, key, extra, opts); } catch (e) {} return false; }
  /* 16단계: 초급(새싹~초수) · 중급 · 고급 · 최고난도(명인·국수) */
  var STAGES = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 8].map(function (lv, i) { return { lv: lv, n: i }; });
  var LV_CFG = [
    { rand: 0.28, depth: 1, noise: 100, pick: 2 },
    { rand: 0.15, depth: 1, noise: 70, pick: 2 },
    { rand: 0.05, depth: 2, noise: 40, pick: 2 },
    { rand: 0, depth: 2, noise: 20, pick: 1 },
    { rand: 0, depth: 3, noise: 12, pick: 1 },
    { rand: 0, depth: 3, noise: 6, pick: 1 },
    { rand: 0, depth: 3, noise: 14, pick: 1 },
    { rand: 0, depth: 3, noise: 18, pick: 1 },
    { rand: 0, depth: 3, noise: 14, pick: 1 }
  ];
  var ALL4 = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

  function initBoard() {
    var bd = new Array(64); for (var i = 0; i < 64; i++) bd[i] = 0;
    for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) {
      if ((r + c) % 2 !== 1) continue;
      if (r < 3) bd[r * 8 + c] = -1;
      else if (r > 4) bd[r * 8 + c] = 1;
    }
    return bd;
  }
  function capturesFrom(bd, sq, piece) {
    var out = [], start = sq;
    (function rec(b, s, p, caps, steps) {
      var found = false, r = s >> 3, c = s & 7;
      /* v103 P1-4 (WCDF 1.18): 일반 말(man)은 전방 대각선 캡처만 — 킹만 4방향 캡처 */
      var capDirs = Math.abs(p) === 2 ? ALL4 : (p === 1 ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1]]);
      for (var d = 0; d < capDirs.length; d++) {
        var mr = r + capDirs[d][0], mc = c + capDirs[d][1], tr = r + 2 * capDirs[d][0], tc = c + 2 * capDirs[d][1];
        if (tr < 0 || tr > 7 || tc < 0 || tc > 7) continue;
        var mid = b[mr * 8 + mc], land = b[tr * 8 + tc];
        if (!mid || Math.sign(mid) === Math.sign(p) || land !== 0) continue;
        found = true;
        var nb = b.slice(); nb[s] = 0; nb[mr * 8 + mc] = 0;
        var promoted = Math.abs(p) === 1 && ((p === 1 && tr === 0) || (p === -1 && tr === 7));
        var np = promoted ? p * 2 : p;
        nb[tr * 8 + tc] = np;
        /* 정통(영국/미국 체커): 승격 즉시 그 턴 종료 — 승격 후 연속 점프 불가 */
        if (promoted) out.push({ from: start, to: tr * 8 + tc, caps: caps.concat([mr * 8 + mc]), steps: steps.concat([tr * 8 + tc]), board: nb });
        else rec(nb, tr * 8 + tc, np, caps.concat([mr * 8 + mc]), steps.concat([tr * 8 + tc]));
      }
      if (!found && steps.length) out.push({ from: start, to: s, caps: caps, steps: steps, board: b });
    })(bd, sq, piece, [], []);
    return out;
  }
  function genMoves(bd, side) {
    var caps = [], simple = [], i, d;
    for (i = 0; i < 64; i++) {
      var p = bd[i]; if (!p || Math.sign(p) !== side) continue;
      var cs = capturesFrom(bd, i, p);
      for (d = 0; d < cs.length; d++) caps.push(cs[d]);
    }
    if (caps.length) return caps;
    for (i = 0; i < 64; i++) {
      var p2 = bd[i]; if (!p2 || Math.sign(p2) !== side) continue;
      var r = i >> 3, c = i & 7, isK = Math.abs(p2) === 2;
      var dirs = isK ? ALL4 : (side === 1 ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1]]);
      for (d = 0; d < dirs.length; d++) {
        var rr = r + dirs[d][0], cc = c + dirs[d][1];
        if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue;
        if (bd[rr * 8 + cc] !== 0) continue;
        var nb = bd.slice(); nb[i] = 0; var np = p2;
        if (Math.abs(p2) === 1 && ((p2 === 1 && rr === 0) || (p2 === -1 && rr === 7))) np = p2 * 2;
        nb[rr * 8 + cc] = np;
        simple.push({ from: i, to: rr * 8 + cc, caps: [], steps: [rr * 8 + cc], board: nb });
      }
    }
    return simple;
  }
  function evalBoard(bd) {
    var s = 0;
    for (var i = 0; i < 64; i++) {
      var p = bd[i]; if (!p) continue;
      var r = i >> 3, c = i & 7, mid = (c >= 2 && c <= 5) ? 4 : 0;
      if (p === 1) s += 100 + (6 - r) * 4 + mid;
      else if (p === 2) s += 180;
      else if (p === -1) s -= 100 + (r - 1) * 4 + mid;
      else if (p === -2) s -= 180;
    }
    return s;
  }
  function search(bd, side, depth, alpha, beta) {
    var moves = genMoves(bd, side);
    if (!moves.length) return side === 1 ? (-99999 - depth) : (99999 + depth);
    if (depth <= 0) return evalBoard(bd);
    moves.sort(function (a, b) { return b.caps.length - a.caps.length; });
    var i, sc;
    if (side === 1) {
      var best = -Infinity;
      for (i = 0; i < moves.length; i++) {
        sc = search(moves[i].board, -1, depth - 1, alpha, beta);
        if (sc > best) best = sc;
        if (best > alpha) alpha = best;
        if (alpha >= beta) break;
      }
      return best;
    }
    var best2 = Infinity;
    for (i = 0; i < moves.length; i++) {
      sc = search(moves[i].board, 1, depth - 1, alpha, beta);
      if (sc < best2) best2 = sc;
      if (best2 < beta) beta = best2;
      if (alpha >= beta) break;
    }
    return best2;
  }
  function aiMove(bd, lv, rnd) {
    var moves = genMoves(bd, -1);
    if (!moves.length) return null;
    var cfg = LV_CFG[Math.min(LV_CFG.length - 1, Math.max(0, lv))];
    if (cfg.rand && rnd() < cfg.rand) return moves[Math.floor(rnd() * moves.length)];
    var depth = cfg.depth;
    var scored = moves.map(function (mv) {
      var sc = search(mv.board, 1, depth - 1, -Infinity, Infinity); /* red-perspective; AI minimizes */
      return { mv: mv, sc: sc + (rnd() - 0.5) * cfg.noise };
    });
    scored.sort(function (a, b) { return a.sc - b.sc; });
    if (cfg.pick > 1) return scored[Math.min(scored.length - 1, Math.floor(rnd() * cfg.pick))].mv;
    return scored[0].mv;
  }

  KP.logic = KP.logic || {};
  KP.logic.checkers = { initBoard: initBoard, genMoves: genMoves, evalBoard: evalBoard, aiMove: aiMove, capturesFrom: capturesFrom, STAGES: STAGES };

  KP.register('checkers', {
    titleKey: 'g_checkers',
    stages: STAGES,
    render: function (root, ctx) {
      /* 2026-12-25 RB-P3-02 — 이 판의 세션 토큰. onCleanup 이 타이머 전부 해제 + 세션 무효화 */
      var __sess = ++__kpSess, __alive = true, __tids = [];
      function __t(fn, ms) { var id = setTimeout(function () { if (!__alive || __sess !== __kpSess) return; fn(); }, ms); __tids.push(id); return id; }
      if (ctx.onCleanup) ctx.onCleanup(function () { __alive = false; for (var i = 0; i < __tids.length; i++) clearTimeout(__tids[i]); __tids.length = 0; });
      var D = ctx.duel || null;
      var st = STAGES[ctx.stage], lv = st.lv;
      if (window.KP.room && KP.room.bigFor && KP.room.bigFor('checkers')) lv = 8;
      var mySide = D ? (D.seat === 1 ? 1 : -1) : 1, applied = D ? (D.moves || []).length : 0;
      var stName = D ? KP.t('duelNote') : (KP.stageName('checkers', ctx.stage) || KP.t('lv' + lv));
      var rnd = KP.rng(5501 + ctx.stage * 41);
      var bd = initBoard(), side = 1, over = false, busy = false, sel = -1, myMoves = [], lastMv = null;
      /* 무승부: 40수(80플라이) 연속 캡처·승격 없음 또는 3회 동일 국면 반복 */
      var posCount = {}, quiet = 0;
      function posKey() { return bd.join(',') + '|' + side; }
      posCount[posKey()] = 1;
      function kingCount(b) { var n = 0; for (var i = 0; i < 64; i++) if (Math.abs(b[i]) === 2) n++; return n; }
      function notePos(mv, wasKing) {
        quiet = (mv.caps.length || !wasKing) ? 0 : quiet + 1;
        var k = posKey(); posCount[k] = (posCount[k] || 0) + 1;
        if (quiet >= 80) { drawGame('40수 무진전 · 40-move rule'); return true; }
        if (posCount[k] >= 3) { drawGame('3회 반복 · threefold repetition'); return true; }
        return false;
      }
      function drawGame(msg) {
        over = true; busy = false;
        if (D) { statusText(KP.t('duelDraw')); D.finish('draw', {}); return; }
        status.textContent = KP.t('drawTitle');
        holder.appendChild(ctx.draw({ title: KP.t('drawTitle'), sub: msg || KP.t('drawTitle') }));
      }
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      var holder = KP.h('div');
      var board = KP.board({ cols: 8, rows: 8, cls: 'board--checkers', onCell: onCell });
      for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) board.cells[r][c].classList.add((r + c) % 2 === 0 ? 'is-light' : 'is-dark');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      /* 2026-12-22 — 사석(획득 기물) 트레이: 위 = 상대(검정)가 잡은 빨강 기물 · 아래 = 내가 잡은 검정 기물 */
      var trays = KP.capTrays ? KP.capTrays() : null;
      root.appendChild(status);
      if (trays) root.appendChild(trays.opp);
      root.appendChild(board.wrap);
      if (trays) root.appendChild(trays.mine);
      root.appendChild(ctrls);
      root.appendChild(holder);
      paint(); statusText();

      function paint() {
        for (var i = 0; i < 64; i++) {
          var cell = board.cells[i >> 3][i & 7];
          KP.clear(cell);
          cell.classList.remove('is-sel', 'is-move', 'is-cap', 'is-lastfrom', 'is-lastto', 'is-pickable');
          var p = bd[i];
          if (p) {
            var cls = 'checker ' + (p > 0 ? 'checker--r' : 'checker--b') + (Math.abs(p) === 2 ? ' checker--king' : '');
            cell.appendChild(KP.h('span', { class: cls }));
          }
        }
        if (lastMv) {
          /* 2026-12-22 — 마지막 수: 출발 칸(주황 점선) · 도착 칸(금색 링) */
          var lf = board.cells[lastMv.from >> 3][lastMv.from & 7], lt = board.cells[lastMv.to >> 3][lastMv.to & 7];
          if (lf) lf.classList.add('is-lastfrom'); if (lt) lt.classList.add('is-lastto');
        }
        if (sel >= 0) {
          var s = board.cells[sel >> 3][sel & 7];
          if (s) s.classList.add('is-sel');
          for (var j = 0; j < myMoves.length; j++) {
            if (myMoves[j].from !== sel) continue;
            var t = myMoves[j].to, cc = board.cells[t >> 3][t & 7];
            cc.classList.add(myMoves[j].caps.length ? 'is-cap' : 'is-move');
          }
        } else if (!over && !busy && (D ? side === mySide : side === 1)) {
          /* 2026-12-23 — 골드 힌트: 내 차례에 잡거나 움직일 수 있는 말에 골드 링 */
          try {
            var gm = genMoves(bd, side), seenC = {};
            for (var jc = 0; jc < gm.length; jc++) {
              var fqC = gm[jc].from;
              if (!seenC[fqC]) { seenC[fqC] = 1; board.cells[fqC >> 3][fqC & 7].classList.add('is-pickable'); }
            }
          } catch (ePKC) {}
        }
      }
      function statusText(extra) {
        if (over) { status.textContent = extra || ''; return; }
        if (D) status.textContent = side === mySide ? KP.t('duelMyTurn') : KP.t('duelOppTurn');
        else if (side === 1) status.textContent = KP.t('chkTurn', { lv: stName });
        else status.textContent = KP.t('aiThinking');
      }
      function onCell(r, c) {
        if (over || busy) return;
        var sd = D ? mySide : 1;
        if (side !== sd) return;
        var sq = r * 8 + c, p = bd[sq];
        if (sel >= 0) {
          for (var i = 0; i < myMoves.length; i++) {
            if (myMoves[i].from === sel && myMoves[i].to === sq) { play(myMoves[i]); return; }
          }
        }
        if (p && (p > 0 ? 1 : -1) === sd) {
          var all = genMoves(bd, sd);
          var fromThis = all.filter(function (m) { return m.from === sq; });
          if (!fromThis.length) {
            if (all.length && all[0].caps.length) { ctx.toast(KP.t('chkMustCapture')); vc('me', 'mustcap', '', { ms: 1350 }); }
            sel = -1; myMoves = [];
          } else { sel = sq; myMoves = all; }
          paint();
        } else { sel = -1; myMoves = []; paint(); }
      }
      function duelFinish(winnerSide) {
        over = true; busy = false;
        statusText(winnerSide === mySide ? KP.t('duelYouWin') : KP.t('duelYouLose'));
        vc(winnerSide === mySide ? 'me' : 'opp', winnerSide === mySide ? 'win' : 'lose', '', { ms: 1450 });
        D.finish(winnerSide === mySide ? 'win' : 'loss', {});
      }
      function fly(mv) { try { if (mv && mv.from != null) KP.flyMove(board.cells[mv.to >> 3][mv.to & 7], mv.from >> 3, mv.from & 7, mv.to >> 3, mv.to & 7); } catch (e) {} }
      function play(mv) {
        if (KP.sfx) KP.sfx.play('piece');
        var caps0 = (mv.caps || []).map(function (ci) { return { sq: ci, sign: Math.sign(bd[ci] || 0) }; });
        var k0 = kingCount(bd), wasKing = Math.abs(bd[mv.from]) === 2;
        side = -side;
        bd = mv.board; lastMv = mv; sel = -1; myMoves = [];
        paint(); fly(mv);
        if (caps0.length) vc('me', 'capture', caps0.length > 1 ? ' ×' + caps0.length : '', { clip: 'japatta', ko: true, ms: 1300 });
        if (kingCount(bd) > k0) vc('me', 'king', '', { ms: 1300 });
        if (caps0.length && trays) caps0.forEach(function (cc) {
          try {
            var cel = board.cells[cc.sq >> 3][cc.sq & 7];
            trays.fly(cel, '<span class="checker ' + (cc.sign > 0 ? 'checker--r' : 'checker--b') + '"></span>', cc.sign < 0 ? 'mine' : 'opp', 'chk');
          } catch (ec) {}
        });
        if (D) {
          applied++;
          D.send({ from: mv.from, to: mv.to });
          if (!genMoves(bd, side).length) { duelFinish(mySide); return; }
          if (!notePos(mv, wasKing)) statusText();
          return;
        }
        if (!genMoves(bd, side).length) { winGame(); return; }
        if (notePos(mv, wasKing)) return;
        busy = true; statusText();
        __t(function () {
          var ai = aiMove(bd, lv, rnd);
          busy = false;
          if (!ai) { winGame(); return; }
          var capsA = (ai.caps || []).map(function (ci) { return { sq: ci, sign: Math.sign(bd[ci] || 0) }; });
          var k1 = kingCount(bd), aiWasKing = Math.abs(bd[ai.from]) === 2;
          side = 1;
          bd = ai.board; lastMv = ai; paint(); fly(ai);
          if (capsA.length) vc('opp', 'lost', capsA.length > 1 ? ' ×' + capsA.length : '', { clip: 'japatta', ko: true, ms: 1300 });
          if (kingCount(bd) > k1) vc('opp', 'king', '', { ms: 1300 });
          if (capsA.length && trays) capsA.forEach(function (cc) {
            try {
              var cel = board.cells[cc.sq >> 3][cc.sq & 7];
              trays.fly(cel, '<span class="checker ' + (cc.sign > 0 ? 'checker--r' : 'checker--b') + '"></span>', cc.sign < 0 ? 'mine' : 'opp', 'chk');
            } catch (ec) {}
          });
          if (!genMoves(bd, side).length) { loseGame(); return; }
          if (notePos(ai, aiWasKing)) return;
          statusText(); paint();
        }, 700);
      }
      function winGame() {
        over = true; busy = false; statusText(KP.t('chkWin'));
        holder.appendChild(ctx.clearStage({ title: KP.t('chkWin'), sub: KP.t('chkWinSub', { lv: stName }), stars: '★★★' }));
        vc('me', 'win', '', { ms: 1500 });
      }
      function loseGame() {
        over = true; busy = false; statusText(KP.t('loseTitle'));
        holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('chkLoseSub') }));
        vc('opp', 'lose', '', { ms: 1500 });
      }
      if (D) {
        var findMove = function (b, sd, m) {
          var ms = genMoves(b, sd);
          for (var i = 0; i < ms.length; i++) if (ms[i].from === m.from && ms[i].to === m.to) return ms[i];
          return null;
        };
        function replay(moves) {
          if (over || !__alive) return;
          var remote = null;
          while (applied < moves.length) {
            var m = moves[applied] && moves[applied].m;
            var mv = m && findMove(bd, side, m);
            if (!mv) return;
            var who = side, wasKing = Math.abs(bd[mv.from]) === 2;
            applied++;
            bd = mv.board; lastMv = mv; remote = mv;
            side = -who;
            sel = -1; myMoves = [];
            if (!genMoves(bd, side).length) { paint(); duelFinish(who); return; }
            if (notePos(mv, wasKing)) { paint(); return; }
          }
          paint(); statusText();
          return remote;
        }
        applied = 0;
        replay(D.moves || []);
        if (!over) D.watch(function (moves) {
          var before = kingCount(bd), mv = replay(moves);
          if (!mv || over) return;
          if (KP.sfx) KP.sfx.play('piece');
          if (mv.caps.length) vc('opp', 'lost', mv.caps.length > 1 ? ' ×' + mv.caps.length : '', { clip: 'japatta', ko: true, ms: 1300 });
          if (kingCount(bd) > before) vc('opp', 'king', '', { ms: 1300 });
          fly(mv);
        });
      }
    }
  });
})();


;/* shogi.t5.js */
/* KORENART PLAY — ミニ将棋(5×5) · 本将棋(9×9) (급수별 AI · 成り·持ち駒打ち) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  /* 2026-12-25 RB-P3-02 — AI 응수 setTimeout 가드: 세션 토큰 + 나가기(onCleanup) 시 전 타이머 해제 (유령 응수 0) */
  var __kpSess = 0;
  /* 2026-12-22 Wave 2 — 피아 방향성 콜아웃(나=아래 · 상대/AI=위) */
  function vc(who, key, extra, opts) { try { if (KP.voice && KP.voice.game) return KP.voice.game(who, key, extra, opts); } catch (e) {} return false; }
  /* 16단계: 초급 15급~12급(5×5) → 중급 10급~5급 · 고급 4급~1급 · 최고난도 초단·고단(9×9) */
  var STAGES = [
    { w: 5, h: 5, lv: 0 }, { w: 5, h: 5, lv: 0 }, { w: 5, h: 5, lv: 1 }, { w: 5, h: 5, lv: 1 },
    { w: 9, h: 9, lv: 2 }, { w: 9, h: 9, lv: 2 }, { w: 9, h: 9, lv: 3 }, { w: 9, h: 9, lv: 3 }, { w: 9, h: 9, lv: 4 }, { w: 9, h: 9, lv: 4 },
    { w: 9, h: 9, lv: 5 }, { w: 9, h: 9, lv: 5 }, { w: 9, h: 9, lv: 6 }, { w: 9, h: 9, lv: 6 },
    { w: 9, h: 9, lv: 7 }, { w: 9, h: 9, lv: 8 }
  ];
  var LV_CFG = [
    { rand: 0.36, depth: 1, noise: 16, pick: 3 },
    { rand: 0.15, depth: 1, noise: 10, pick: 2 },
    { rand: 0.05, depth: 1, noise: 8, pick: 2 },
    { rand: 0, depth: 1, noise: 5, pick: 2 },
    { rand: 0, depth: 2, noise: 2, pick: 1 },
    { rand: 0, depth: 2, noise: 9, pick: 1 },
    { rand: 0, depth: 2, noise: 10, pick: 1 },
    { rand: 0, depth: 3, noise: 10, pick: 1 },
    { rand: 0, depth: 3, noise: 8, pick: 1 }
  ];
  var SEARCH_DEADLINE = 0;
  var GLYPH = { 1: '歩', 2: '香', 3: '桂', 4: '銀', 5: '金', 6: '角', 7: '飛', 8: '玉', 9: 'と', 10: '杏', 11: '圭', 12: '全', 14: '馬', 15: '龍' };
  var VAL = { 1: 1, 2: 3, 3: 4, 4: 6, 5: 7, 6: 9, 7: 11, 8: 1000, 9: 6, 10: 6, 11: 6, 12: 6, 14: 13, 15: 15 };
  var BASE = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 1, 10: 2, 11: 3, 12: 4, 14: 6, 15: 7 };
  var PROMO = { 1: 9, 2: 10, 3: 11, 4: 12, 6: 14, 7: 15 };

  function initState(w, h) {
    var b = new Array(w * h); for (var i = 0; i < w * h; i++) b[i] = 0;
    if (w === 5) {
      /* 5×5 미니 장치: 양쪽 다 玉·金·飛·角·銀 + 歩 1개. 飛는 歩 뒤에 막혀 첫 수에 바로 잡히지 않게 배치 */
      var g0 = [4, 6, 7, 5, 8], s0 = [8, 5, 7, 6, 4];
      for (var c = 0; c < 5; c++) { b[0 * w + c] = -g0[c]; b[4 * w + c] = s0[c]; }
      b[1 * w + 2] = -1; b[3 * w + 2] = 1;
    } else {
      var back = [2, 3, 4, 5, 8, 5, 4, 3, 2];
      for (var c2 = 0; c2 < 9; c2++) { b[0 * w + c2] = -back[c2]; b[8 * w + c2] = back[c2]; }
      b[1 * w + 1] = -7; b[1 * w + 7] = -6;
      b[7 * w + 1] = 6; b[7 * w + 7] = 7;
      for (var c3 = 0; c3 < 9; c3++) { b[2 * w + c3] = -1; b[6 * w + c3] = 1; }
    }
    return { board: b, hands: { '1': {}, '-1': {} }, side: 1 };
  }
  function zoneRows(h) { return h === 5 ? 1 : 3; }
  function inZone(r, h, s) { var z = zoneRows(h); return s === 1 ? r < z : r >= h - z; }
  function movesFor(board, w, h, r, c, code) {
    var t = Math.abs(code), s = code > 0 ? 1 : -1, fwd = -s, out = [];
    function add(rr, cc) {
      if (rr < 0 || rr >= h || cc < 0 || cc >= w) return;
      var q = board[rr * w + cc];
      if (!q || (q > 0 ? 1 : -1) !== s) out.push(rr * w + cc);
    }
    function slide(dr, dc) {
      var rr = r + dr, cc = c + dc;
      while (rr >= 0 && rr < h && cc >= 0 && cc < w) {
        var q = board[rr * w + cc];
        if (!q) out.push(rr * w + cc);
        else { if ((q > 0 ? 1 : -1) !== s) out.push(rr * w + cc); break; }
        rr += dr; cc += dc;
      }
    }
    function gold() {
      add(r + fwd, c - 1); add(r + fwd, c); add(r + fwd, c + 1);
      add(r, c - 1); add(r, c + 1); add(r - fwd, c);
    }
    if (t === 1) add(r + fwd, c);
    else if (t === 2) { for (var k = 1; ; k++) { var rr = r + fwd * k; if (rr < 0 || rr >= h) break; var q = board[rr * w + c]; if (!q) out.push(rr * w + c); else { if ((q > 0 ? 1 : -1) !== s) out.push(rr * w + c); break; } } }
    else if (t === 3) { add(r + 2 * fwd, c - 1); add(r + 2 * fwd, c + 1); }
    else if (t === 4) { add(r + fwd, c - 1); add(r + fwd, c); add(r + fwd, c + 1); add(r - fwd, c - 1); add(r - fwd, c + 1); }
    else if (t === 5) gold();
    else if (t === 6) { slide(-1, -1); slide(-1, 1); slide(1, -1); slide(1, 1); }
    else if (t === 7) { slide(-1, 0); slide(1, 0); slide(0, -1); slide(0, 1); }
    else if (t === 8) { add(r - 1, c - 1); add(r - 1, c); add(r - 1, c + 1); add(r, c - 1); add(r, c + 1); add(r + 1, c - 1); add(r + 1, c); add(r + 1, c + 1); }
    else if (t === 9 || t === 10 || t === 11 || t === 12) gold();
    else if (t === 14) { slide(-1, -1); slide(-1, 1); slide(1, -1); slide(1, 1); add(r - 1, c); add(r + 1, c); add(r, c - 1); add(r, c + 1); }
    else if (t === 15) { slide(-1, 0); slide(1, 0); slide(0, -1); slide(0, 1); add(r - 1, c - 1); add(r - 1, c + 1); add(r + 1, c - 1); add(r + 1, c + 1); }
    return out;
  }
  function genMoves(state, w, h, side, includeDrop) {
    var b = state.board, out = [], r, c;
    for (var i = 0; i < w * h; i++) {
      var code = b[i]; if (!code || (code > 0 ? 1 : -1) !== side) continue;
      var t = Math.abs(code); r = Math.floor(i / w); c = i % w;
      var ts = movesFor(b, w, h, r, c, code);
      for (var j = 0; j < ts.length; j++) {
        var to = ts[j], tr = Math.floor(to / w);
        var forced = false;
        if (t === 1 || t === 2) forced = (side === 1 ? tr === 0 : tr === h - 1);
        if (t === 3) forced = (side === 1 ? tr <= 1 : tr >= h - 2);
        /* 2026-12-23 #63109 — 강제 승격 칸이면 승격존 밖(5×5 계마의 2행)이어도 반드시 승격 */
        var canPromo = !!PROMO[t] && (inZone(r, h, side) || inZone(tr, h, side) || forced);
        if (canPromo) {
          out.push({ from: i, to: to, promo: true });
          if (!forced) out.push({ from: i, to: to, promo: false });
        } else out.push({ from: i, to: to, promo: false });
      }
    }
    if (includeDrop) {
      var hand = state.hands[String(side)] || {};
      var need = Object.keys(hand).map(Number).filter(function (t) { return hand[t] > 0; });
      if (need.length) {
        var filePawn = {};
        for (var i2 = 0; i2 < w * h; i2++) {
          var cd = b[i2];
          if (cd === side * 1) { var cc = i2 % w; filePawn[cc] = 1; }
        }
        for (var i3 = 0; i3 < w * h; i3++) {
          if (b[i3]) continue;
          var rr = Math.floor(i3 / w), cc2 = i3 % w;
          for (var k = 0; k < need.length; k++) {
            var pt = need[k];
            if (pt === 1) { if (filePawn[cc2]) continue; if ((side === 1 && rr === 0) || (side === -1 && rr === h - 1)) continue; }
            if (pt === 2) { if ((side === 1 && rr === 0) || (side === -1 && rr === h - 1)) continue; }
            if (pt === 3) { if (side === 1 ? rr <= 1 : rr >= h - 2) continue; }
            out.push({ drop: pt, to: i3 });
          }
        }
      }
    }
    return out;
  }
  function applyMove(state, mv, w, h) {
    var b = state.board.slice();
    var hands = { '1': Object.assign({}, state.hands['1']), '-1': Object.assign({}, state.hands['-1']) };
    var s = state.side;
    if (mv.drop) {
      b[mv.to] = s * mv.drop;
      hands[String(s)][mv.drop]--;
    } else {
      var code = b[mv.from]; b[mv.from] = 0;
      var cap = b[mv.to];
      if (cap) { var bt = BASE[Math.abs(cap)]; hands[String(s)][bt] = (hands[String(s)][bt] || 0) + 1; }
      var t = Math.abs(code);
      if (mv.promo && PROMO[t]) t = PROMO[t];
      b[mv.to] = s * t;
    }
    return { board: b, hands: hands, side: -s };
  }
  function kingSq(board, side) {
    var k = side * 8;
    for (var i = 0; i < board.length; i++) if (board[i] === k) return i;
    return -1;
  }
  function isAttacked(state, w, h, sq, bySide) {
    var b = state.board, r = Math.floor(sq / w), c = sq % w;
    for (var i = 0; i < b.length; i++) {
      var code = b[i]; if (!code || (code > 0 ? 1 : -1) !== bySide) continue;
      var ts = movesFor(b, w, h, Math.floor(i / w), i % w, code);
      if (ts.indexOf(sq) >= 0) return true;
    }
    return false;
  }
  function inCheck(state, w, h, side) {
    var ks = kingSq(state.board, side);
    if (ks < 0) return false;
    return isAttacked(state, w, h, ks, -side);
  }
  function legalMoves(state, w, h, side) {
    var ms = genMoves(state, w, h, side, true), out = [];
    for (var i = 0; i < ms.length; i++) {
      var ns = applyMove(state, ms[i], w, h);
      if (inCheck(ns, w, h, side)) continue;
      /* 打ち歩詰め: 보를 떨어뜨려 상대를 즉시 체크메이트하는 수는 금지 */
      if (ms[i].drop === 1 && inCheck(ns, w, h, -side)) {
        var opp = genMoves(ns, w, h, -side, true), any = false;
        for (var j = 0; j < opp.length; j++) {
          var ns2 = applyMove(ns, opp[j], w, h);
          if (!inCheck(ns2, w, h, -side)) { any = true; break; }
        }
        if (!any) continue;
      }
      out.push(ms[i]);
    }
    return out;
  }
  /* 千日手: 같은 국면(판+持ち駒+차례) 반복 판정용 키 */
  function stateKey(state) {
    function hs(h) { h = h || {}; return Object.keys(h).filter(function (k) { return h[k] > 0; }).sort().map(function (k) { return k + 'x' + h[k]; }).join(','); }
    return state.board.join(',') + '|' + hs(state.hands['1']) + '|' + hs(state.hands['-1']) + '|' + state.side;
  }
  function evalState(state) {
    var s = 0, b = state.board;
    for (var i = 0; i < b.length; i++) {
      var code = b[i]; if (!code) continue;
      var v = VAL[Math.abs(code)];
      s += code > 0 ? v : -v;
    }
    var hs = state.hands['1'], hg = state.hands['-1'], k;
    for (k in hs) s += (VAL[k] || 0) * 0.9 * hs[k];
    for (k in hg) s -= (VAL[k] || 0) * 0.9 * hg[k];
    return s;
  }
  function hasKing(board, side) { return kingSq(board, side) >= 0; }
  function search(state, w, h, depth, alpha, beta) {
    if (SEARCH_DEADLINE && Date.now() > SEARCH_DEADLINE) return evalState(state);
    var side = state.side;
    if (!hasKing(state.board, side)) return side === 1 ? -90000 - depth : 90000 + depth;
    if (depth <= 0) return evalState(state);
    /* 합법수만 탐색(장군 방치·打ち歩詰め 금지) — 이전에는 비합법수 genMoves 를 써서 평가가 왜곡됨 */
    var ms = legalMoves(state, w, h, side);
    if (!ms.length) return side === 1 ? -90000 - depth : 90000 + depth;
    ms.sort(function (a, b) {
      var ca = a.drop ? 0 : (state.board[a.to] ? VAL[Math.abs(state.board[a.to])] : 0);
      var cb = b.drop ? 0 : (state.board[b.to] ? VAL[Math.abs(state.board[b.to])] : 0);
      return cb - ca;
    });
    var i, ns, sc;
    if (side === 1) {
      var best = -Infinity;
      for (i = 0; i < ms.length; i++) {
        ns = applyMove(state, ms[i], w, h);
        if (ns.board[ns.board.length - 1] === undefined) { /* noop */ }
        sc = search(ns, w, h, depth - 1, alpha, beta);
        if (sc > best) best = sc;
        if (best > alpha) alpha = best;
        if (alpha >= beta) break;
      }
      return best;
    }
    var best2 = Infinity;
    for (i = 0; i < ms.length; i++) {
      ns = applyMove(state, ms[i], w, h);
      sc = search(ns, w, h, depth - 1, alpha, beta);
      if (sc < best2) best2 = sc;
      if (best2 < beta) beta = best2;
      if (alpha >= beta) break;
    }
    return best2;
  }
  function aiMove(state, w, h, lv, rnd) {
    var ms = legalMoves(state, w, h, -1);
    if (!ms.length) return null;
    var cfg = LV_CFG[Math.min(LV_CFG.length - 1, Math.max(0, lv))];
    if (cfg.rand && rnd() < cfg.rand) return ms[Math.floor(rnd() * ms.length)];
    /* 최고난이도 탐색 깊이 상향(2 고정 캡 제거) — 반복 심화 + 시간 상한(초과 시 이전 완료 깊이의 최선수 유지) */
    var maxDepth = w === 5 ? Math.min(cfg.depth, 3) : cfg.depth;
    var budget = lv >= 8 ? 800 : (lv >= 6 ? 400 : 0);
    var t0 = Date.now();
    var order = ms.slice(), bestMv = order[0], prevOrder = order;
    for (var d = 1; d <= maxDepth; d++) {
      var scored = [], aborted = false;
      for (var i = 0; i < order.length; i++) {
        if (budget && Date.now() - t0 > budget) { aborted = true; break; }
        var mv = order[i];
        var ns = applyMove(state, mv, w, h);
        SEARCH_DEADLINE = budget ? (t0 + budget) : 0;
        var sc = search(ns, w, h, d - 1, -Infinity, Infinity); /* sente perspective → AI minimizes */
        SEARCH_DEADLINE = 0;
        scored.push({ mv: mv, sc: sc + (rnd() - 0.5) * cfg.noise });
      }
      if (!scored.length || scored.length < order.length) break; /* 시간 초과: 이전 깊이 결과 유지 */
      scored.sort(function (a, b) { return a.sc - b.sc; });
      order = scored.map(function (x) { return x.mv; });
      bestMv = order[0];
      if (cfg.pick > 1) { prevOrder = order; break; }
      prevOrder = order;
      if (d >= maxDepth) break;
    }
    if (cfg.pick > 1 && prevOrder.length) return prevOrder[Math.min(prevOrder.length - 1, Math.floor(rnd() * cfg.pick))];
    return bestMv;
  }

  KP.logic = KP.logic || {};
  KP.logic.shogi = { initState: initState, genMoves: genMoves, applyMove: applyMove, legalMoves: legalMoves, inCheck: inCheck, aiMove: aiMove, evalState: evalState, stateKey: stateKey, STAGES: STAGES };

  KP.register('shogi', {
    titleKey: 'g_shogi',
    stages: STAGES,
    render: function (root, ctx) {
      /* 2026-12-25 RB-P3-02 — 이 판의 세션 토큰. onCleanup 이 타이머 전부 해제 + 세션 무효화 */
      var __sess = ++__kpSess, __alive = true, __tids = [];
      function __t(fn, ms) { var id = setTimeout(function () { if (!__alive || __sess !== __kpSess) return; fn(); }, ms); __tids.push(id); return id; }
      if (ctx.onCleanup) ctx.onCleanup(function () { __alive = false; for (var i = 0; i < __tids.length; i++) clearTimeout(__tids[i]); __tids.length = 0; });
      var D = ctx.duel || null;
      var st = STAGES[ctx.stage], w = st.w, h = st.h, lv = st.lv;
      /* 2026-12-23 F03 — 5×5 初級ミニ将棋 / 9×9 標準将棋 구분 라벨 */
      var wLabel = (w === 5) ? KP.t('shogiMini') : KP.t('shogiStd');
      if (window.KP.room && KP.room.bigFor && KP.room.bigFor('shogi')) lv = 8;
      var mySide = D ? (D.seat === 1 ? 1 : -1) : 1, applied = 0;
      var stName = D ? KP.t('duelNote') : (KP.stageLabel('shogi', ctx.stage) || KP.t('lv' + lv));
      var rnd = KP.rng(8201 + ctx.stage * 59);
      var state = initState(w, h);
      var over = false, busy = false, sel = -1, selDrop = 0, legal = [], lastFrom = -1, lastTo = -1;
      var posCount = {}; posCount[stateKey(state)] = 1;
      function bumpRep() { var k = stateKey(state); posCount[k] = (posCount[k] || 0) + 1; return posCount[k] >= 4; } /* 千日手(4회 동일 국면) → 무승부 */
      function drawGame() { over = true; busy = false; status.textContent = KP.t('v6_draw'); if (D) { D.finish('draw', {}); return; } holder.appendChild(ctx.draw({ title: KP.t('v6_draw') })); }
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      var holder = KP.h('div');
      var handRow = KP.h('div', { class: 'selrow', id: 'shogi-hand' });
      var promoBox = KP.h('div', { class: 'controlrow' });
      var board = KP.board({ cols: w, rows: h, cls: 'board--shogi', onCell: onCell });
      if (KP.art && KP.art.applyBoardBg) KP.art.applyBoardBg(board.el, 'shogi');
      if (w === 5) board.el.classList.add('board--mini');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status);
      root.appendChild(handRow);
      root.appendChild(board.wrap);
      root.appendChild(promoBox);
      root.appendChild(ctrls);
      root.appendChild(holder);
      paint(); statusText();

      function paintHands() {
        KP.clear(handRow);
        var my = state.hands[String(mySide)], op = state.hands[String(-mySide)];
        var opTxt = Object.keys(op).filter(function (k) { return op[k] > 0; }).map(function (k) { return GLYPH[k] + '×' + op[k]; }).join(' ');
        handRow.appendChild(KP.h('span', { class: 'selrow__label', text: KP.t('shogiEnemyHand') + ' ' + (opTxt || '—') }));
        var mine = Object.keys(my).filter(function (k) { return my[k] > 0; });
        if (mine.length) {
          handRow.appendChild(KP.h('span', { class: 'selrow__label', text: KP.t('shogiMyHand') }));
          mine.forEach(function (k) {
            var b = KP.h('button', { class: 'chip' + (selDrop === Number(k) ? ' is-on' : ''), type: 'button', 'data-drop': k }, GLYPH[k] + '×' + my[k]);
            b.addEventListener('click', function () {
              if (over || busy || state.side !== mySide) return;
              KP.clear(promoBox);
              selDrop = (selDrop === Number(k)) ? 0 : Number(k); sel = -1;
              legal = selDrop ? legalMoves(state, w, h, mySide).filter(function (m) { return m.drop === selDrop; }) : [];
              paint();
            });
            handRow.appendChild(b);
          });
        }
      }
      function paint() {
        for (var i = 0; i < w * h; i++) {
          var cell = board.cells[Math.floor(i / w)][i % w];
          cell.classList.remove('is-sel', 'is-move', 'is-cap', 'is-last', 'is-lastfrom', 'is-lastto', 'is-pickable');
          var code = state.board[i];
          KP.fx.setCell(cell, code ? ((KP.art && KP.art.shogiPiece) ? KP.art.shogiPiece(GLYPH[Math.abs(code)], code < 0, Math.abs(code) >= 9) : GLYPH[Math.abs(code)]) : '');
        }
        if (lastTo >= 0) board.cells[Math.floor(lastTo / w)][lastTo % w].classList.add('is-last');
        if (lastFrom >= 0) board.cells[Math.floor(lastFrom / w)][lastFrom % w].classList.add('is-lastfrom');
        if (lastTo >= 0) board.cells[Math.floor(lastTo / w)][lastTo % w].classList.add('is-lastto');
        if (sel >= 0) board.cells[Math.floor(sel / w)][sel % w].classList.add('is-sel');
        for (var j = 0; j < legal.length; j++) {
          var to = legal[j].to, cc = board.cells[Math.floor(to / w)][to % w];
          if (state.board[to]) cc.classList.add('is-cap'); else cc.classList.add('is-move');
        }
        if (sel < 0 && !selDrop && !over && !busy && (D ? state.side === mySide : state.side === 1)) {
          /* 2026-12-23 — 골드 힌트: 내 차례에 움직일 수 있는 기물에 골드 링 (잡은 기물 손패 버튼에도) */
          try {
            var lmS = legalMoves(state, w, h, state.side), seenS = {};
            for (var js = 0; js < lmS.length; js++) {
              if (lmS[js].drop) continue;
              var fqS = lmS[js].from;
              if (fqS >= 0 && !seenS[fqS]) { seenS[fqS] = 1; board.cells[Math.floor(fqS / w)][fqS % w].classList.add('is-pickable'); }
            }
          } catch (ePKS) {}
        }
        paintHands();
      }
      function statusText(extra) {        if (over) { status.textContent = extra || ''; return; }
        if (D) {
          if (state.side === mySide) {
            status.textContent = KP.t('duelMyTurn') + (inCheck(state, w, h, mySide) ? ' · ' + KP.t('shogiCheck') : '');
          } else status.textContent = KP.t('duelOppTurn');
          return;
        }
        if (state.side === 1) {
          var s = KP.t('shogiTurn', { w: wLabel, lv: stName });
          if (inCheck(state, w, h, 1)) s += ' · ' + KP.t('shogiCheck');
          status.textContent = s;
        } else status.textContent = KP.t('aiThinking');
      }
      function onCell(r, c) {
        if (over || busy || state.side !== mySide) return;
        KP.clear(promoBox);
        var sq = r * w + c;
        if (selDrop) {
          for (var i = 0; i < legal.length; i++) if (legal[i].to === sq && legal[i].drop === selDrop) { play(legal[i]); return; }
          selDrop = 0; legal = []; paint(); return;
        }
        if (sel >= 0) {
          var cands = legal.filter(function (m) { return m.to === sq; });
          if (cands.length === 1) { play(cands[0]); return; }
          if (cands.length === 2) { askPromo(cands); return; }
        }
        var code = state.board[sq];
        if (code && (code > 0 ? 1 : -1) === mySide) {
          sel = sq;
          legal = legalMoves(state, w, h, mySide).filter(function (m) { return m.from === sq; });
          paint();
        } else { sel = -1; legal = []; paint(); }
      }
      function askPromo(cands) {
        KP.clear(promoBox);
        var pr = cands.filter(function (m) { return m.promo; })[0];
        var pl = cands.filter(function (m) { return !m.promo; })[0];
        promoBox.appendChild(KP.h('button', { class: 'btn btn--primary btn--sm', type: 'button', 'data-kn-promo': '1', onclick: function () { KP.clear(promoBox); play(pr); } }, KP.t('shogiPromote')));
        promoBox.appendChild(KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-nopromo': '1', onclick: function () { KP.clear(promoBox); play(pl); } }, KP.t('shogiNoPromote')));
      }
      function duelFinish(winner) {
        over = true; busy = false;
        statusText(winner === mySide ? KP.t('duelYouWin') : KP.t('duelYouLose'));
        vc(winner === mySide ? 'me' : 'opp', 'mate', '', { ms: 1450 });
        D.finish(winner === mySide ? 'win' : 'loss', {});
      }
      function fly(mv) { try { if (mv && mv.from != null) KP.flyMove(board.cells[Math.floor(mv.to / w)][mv.to % w], Math.floor(mv.from / w), mv.from % w, Math.floor(mv.to / w), mv.to % w); } catch (e) {} }
      function dropFx(mv) {
        try { if (mv && mv.drop) { var dc = board.cells[Math.floor(mv.to / w)][mv.to % w]; if (dc) { dc.classList.remove('is-drop'); void dc.offsetWidth; dc.classList.add('is-drop'); __t(function () { dc.classList.remove('is-drop'); }, 420); } } } catch (e) {}
      }
      function capFx(to, capHtml) {
        try { if (capHtml && KP.fx && KP.fx.captureGhost) { var cc = board.cells[Math.floor(to / w)][to % w]; if (cc) KP.fx.captureGhost(cc, capHtml, 'shogi'); } } catch (e) {}
      }
      function play(mv) {
        if (over || busy || state.side !== mySide || legal.indexOf(mv) < 0) return;
        KP.clear(promoBox);
        var capHtml = '';
        if (!mv.drop && state.board[mv.to]) { var cc0 = board.cells[Math.floor(mv.to / w)][mv.to % w]; capHtml = cc0 ? cc0.innerHTML : ''; }
        state = applyMove(state, mv, w, h);
        lastTo = mv.to; lastFrom = (mv.drop ? -1 : mv.from); sel = -1; selDrop = 0; legal = [];
        if (D) { D.send({ from: mv.from, to: mv.to, promo: mv.promo ? 1 : 0, drop: mv.drop || 0 }); applied++; }
        if (bumpRep()) { paint(); drawGame(); return; }
        if (KP.sfx) KP.sfx.play(capHtml ? 'capture' : 'piece');
        if (capHtml) vc('me', 'capture', '', { clip: 'japatta', ko: true, ms: 1300 });
        if (mv.promo) vc('me', 'promote', '', { ms: 1300 });
        if (D) {
          var opp = -mySide;
          if (inCheck(state, w, h, opp)) vc('me', 'check', '', { clip: 'janggun', ko: true, text: KP.t('shogiCheck'), ms: 1450 });
          paint(); capFx(mv.to, capHtml); fly(mv); dropFx(mv);
          if (!hasKing(state.board, opp) || !legalMoves(state, w, h, opp).length) { duelFinish(mySide); return; }
          statusText();
          return;
        }
        if (inCheck(state, w, h, -1)) vc('me', 'check', '', { clip: 'janggun', ko: true, text: KP.t('shogiCheck'), ms: 1450 });
        paint(); capFx(mv.to, capHtml); fly(mv); dropFx(mv);
        if (!hasKing(state.board, -1)) { winGame(); return; }
        var opLegal = legalMoves(state, w, h, -1);
        if (!opLegal.length) { winGame(); return; }
        busy = true; statusText();
        __t(function () {
          var ai = aiMove(state, w, h, lv, rnd);
          busy = false;
          if (!ai) { winGame(); return; }
          var capAi = '';
          if (!ai.drop && state.board[ai.to]) { var ca = board.cells[Math.floor(ai.to / w)][ai.to % w]; capAi = ca ? ca.innerHTML : ''; }
          state = applyMove(state, ai, w, h);
          lastTo = ai.to; lastFrom = (ai.drop ? -1 : ai.from);
          if (bumpRep()) { paint(); drawGame(); return; }
          if (KP.sfx) KP.sfx.play(capAi ? 'capture' : 'piece');
          if (capAi) vc('opp', 'lost', '', { clip: 'japatta', ko: true, ms: 1300 });
          if (ai.promo) vc('opp', 'promote', '', { ms: 1300 });
          if (inCheck(state, w, h, 1)) vc('opp', 'check', '', { clip: 'janggun', ko: true, text: KP.t('shogiCheck'), ms: 1450 });
          paint(); capFx(ai.to, capAi); fly(ai); dropFx(ai);
          if (!hasKing(state.board, 1)) { loseGame(); return; }
          if (!legalMoves(state, w, h, 1).length) { loseGame(); return; }
          statusText();
        }, 700);
      }
      function winGame() {
        over = true; busy = false; statusText(KP.t('shogiWin'));
        holder.appendChild(ctx.clearStage({ title: KP.t('shogiWin'), sub: KP.t('shogiWinSub', { w: wLabel, lv: stName }), stars: '★★★' }));
        vc('me', 'mate', '', { ms: 1500 });
      }
      function loseGame() {
        over = true; busy = false; statusText(KP.t('loseTitle'));
        holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('shogiLoseSub') }));
        vc('opp', 'mate', '', { ms: 1500 });
      }
      if (D) {
        function replay(moves, quiet) {
          if (over || !Array.isArray(moves)) return;
          while (applied < moves.length) {
            var entry = moves[applied], m = entry && entry.m, mover = state.side;
            if (!m || (entry.by && entry.by !== (mover === 1 ? 'host' : 'guest'))) return;
            var mv = legalMoves(state, w, h, mover).find(function (v) {
              return v.to === m.to && (m.drop ? v.drop === m.drop : !v.drop && v.from === m.from && !!v.promo === !!m.promo);
            });
            if (!mv) return;
            state = applyMove(state, mv, w, h); applied++;
            lastTo = mv.to; lastFrom = mv.drop ? -1 : mv.from;
            sel = -1; selDrop = 0; legal = []; KP.clear(promoBox);
            if (!quiet && KP.sfx) KP.sfx.play('piece');
            if (!quiet && inCheck(state, w, h, state.side)) vc(mover === mySide ? 'me' : 'opp', 'check', '', { clip: 'janggun', ko: true, text: KP.t('shogiCheck'), ms: 1450 });
            if (!hasKing(state.board, state.side) || !legalMoves(state, w, h, state.side).length) { paint(); duelFinish(mover); return; }
            if (bumpRep()) { paint(); drawGame(); return; }
          }
          paint(); statusText();
        }
        replay(D.moves || [], true);
        if (!over) D.watch(function (moves) { replay(moves, false); });
      }
    }
  });
})();


;/* xiangqi.t5.js */
/* KORENART PLAY — 象棋 (9×10, 단계별 AI · 장군·치사·비장 규칙) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  /* 2026-12-25 RB-P3-02 — AI 응수 setTimeout 가드: 세션 토큰 + 나가기(onCleanup) 시 전 타이머 해제 (유령 응수 0) */
  var __kpSess = 0;
  /* 2026-12-22 Wave 2 — 피아 방향성 콜아웃(나=아래 · 상대/AI=위) */
  function vc(who, key, extra, opts) { try { if (KP.voice && KP.voice.game) return KP.voice.game(who, key, extra, opts); } catch (e) {} return false; }
  /* 16단계: 초급(입문~초급) · 중급 · 고급 · 최고난도(명인·국수) */
  var STAGES = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 8].map(function (lv, i) { return { lv: lv, n: i }; });
  var LV_CFG = [
    { rand: 0.32, depth: 1, noise: 34, pick: 3 },
    { rand: 0.15, depth: 1, noise: 25, pick: 2 },
    { rand: 0.05, depth: 1, noise: 18, pick: 2 },
    { rand: 0, depth: 2, noise: 14, pick: 1 },
    { rand: 0, depth: 2, noise: 8, pick: 1 },
    { rand: 0, depth: 2, noise: 4, pick: 1 },
    { rand: 0, depth: 2, noise: 10, pick: 1 },
    { rand: 0, depth: 3, noise: 12, pick: 1 },
    { rand: 0, depth: 3, noise: 8, pick: 1 }
  ];
  var SEARCH_DEADLINE = 0;
  var W = 9, H = 10;
  var GLYPH = { K: '帥', A: '仕', E: '相', H: '馬', R: '車', C: '炮', P: '兵', k: '將', a: '士', e: '象', h: '馬', r: '車', c: '砲', p: '卒' };
  var XVAL = { k: 1000, r: 90, c: 45, h: 40, e: 20, a: 20, p: 10 };

  function initBoard() {
    var rows = [
      'rheakaehr'.split(''),
      '.........'.split(''),
      '.c.....c.'.split(''),
      'p.p.p.p.p'.split(''),
      '.........'.split(''),
      '.........'.split(''),
      'P.P.P.P.P'.split(''),
      '.C.....C.'.split(''),
      '.........'.split(''),
      'RHEAKAEHR'.split('')
    ];
    var bd = [];
    for (var r = 0; r < H; r++) for (var c = 0; c < W; c++) bd.push(rows[r][c] === '.' ? '' : rows[r][c]);
    return bd;
  }
  function sideOf(p) { return p ? (p === p.toUpperCase() ? 'r' : 'b') : null; }
  function inPalace(r, c, side) { return c >= 3 && c <= 5 && (side === 'r' ? (r >= 7 && r <= 9) : (r >= 0 && r <= 2)); }
  function genPseudo(bd, side) {
    var out = [];
    for (var i = 0; i < W * H; i++) {
      var p = bd[i]; if (!p || sideOf(p) !== side) continue;
      var r = Math.floor(i / W), c = i % W, t = p.toUpperCase();
      var push = function (rr, cc) {
        if (rr < 0 || rr >= H || cc < 0 || cc >= W) return;
        var q = bd[rr * W + cc];
        if (!q || sideOf(q) !== side) out.push({ from: i, to: rr * W + cc });
      };
      if (t === 'K') {
        var kd = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        for (var d = 0; d < 4; d++) {
          var rr = r + kd[d][0], cc = c + kd[d][1];
          if (inPalace(rr, cc, side)) push(rr, cc);
        }
        /* 비장(飛將): 같은 열에 사이에 아무것도 없으면 상대 장을 잡을 수 있음 */
        var dir = side === 'r' ? -1 : 1;
        for (var k = 1; ; k++) {
          var r2 = r + dir * k; if (r2 < 0 || r2 >= H) break;
          var q2 = bd[r2 * W + c];
          if (q2) { if (q2.toUpperCase() === 'K' && sideOf(q2) !== side) out.push({ from: i, to: r2 * W + c }); break; }
        }
      } else if (t === 'A') {
        var ad = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
        for (var d2 = 0; d2 < 4; d2++) {
          var rr2 = r + ad[d2][0], cc2 = c + ad[d2][1];
          if (inPalace(rr2, cc2, side)) push(rr2, cc2);
        }
      } else if (t === 'E') {
        var ed = [[-2, -2], [-2, 2], [2, -2], [2, 2]];
        for (var d3 = 0; d3 < 4; d3++) {
          var rr3 = r + ed[d3][0], cc3 = c + ed[d3][1];
          if (rr3 < 0 || rr3 >= H || cc3 < 0 || cc3 >= W) continue;
          if (side === 'r' && rr3 < 5) continue;
          if (side === 'b' && rr3 > 4) continue;
          if (bd[(r + ed[d3][0] / 2) * W + (c + ed[d3][1] / 2)]) continue;
          push(rr3, cc3);
        }
      } else if (t === 'H') {
        var hd = [[-2, -1], [-2, 1], [2, -1], [2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2]];
        for (var d4 = 0; d4 < 8; d4++) {
          var dr = hd[d4][0], dc = hd[d4][1], rr4 = r + dr, cc4 = c + dc;
          if (rr4 < 0 || rr4 >= H || cc4 < 0 || cc4 >= W) continue;
          var lr = r + (Math.abs(dr) === 2 ? dr / 2 : 0), lc = c + (Math.abs(dc) === 2 ? dc / 2 : 0);
          if (bd[lr * W + lc]) continue;
          push(rr4, cc4);
        }
      } else if (t === 'R') {
        var rd = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        for (var d5 = 0; d5 < 4; d5++) {
          var rr5 = r + rd[d5][0], cc5 = c + rd[d5][1];
          while (rr5 >= 0 && rr5 < H && cc5 >= 0 && cc5 < W) {
            var q5 = bd[rr5 * W + cc5];
            if (!q5) out.push({ from: i, to: rr5 * W + cc5 });
            else { if (sideOf(q5) !== side) out.push({ from: i, to: rr5 * W + cc5 }); break; }
            rr5 += rd[d5][0]; cc5 += rd[d5][1];
          }
        }
      } else if (t === 'C') {
        var cd = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        for (var d6 = 0; d6 < 4; d6++) {
          var rr6 = r + cd[d6][0], cc6 = c + cd[d6][1], jumped = false;
          while (rr6 >= 0 && rr6 < H && cc6 >= 0 && cc6 < W) {
            var q6 = bd[rr6 * W + cc6];
            if (!jumped) {
              if (!q6) out.push({ from: i, to: rr6 * W + cc6 });
              else jumped = true;
            } else if (q6) {
              if (sideOf(q6) !== side) out.push({ from: i, to: rr6 * W + cc6 });
              break;
            }
            rr6 += cd[d6][0]; cc6 += cd[d6][1];
          }
        }
      } else if (t === 'P') {
        var fwd = side === 'r' ? -1 : 1;
        push(r + fwd, c);
        var crossed = side === 'r' ? r <= 4 : r >= 5;
        if (crossed) { push(r, c - 1); push(r, c + 1); }
      }
    }
    return out;
  }
  function applyMove(bd, mv) {
    var nb = bd.slice();
    nb[mv.to] = nb[mv.from]; nb[mv.from] = '';
    return nb;
  }
  function kingSq(bd, side) {
    var k = side === 'r' ? 'K' : 'k';
    for (var i = 0; i < W * H; i++) if (bd[i] === k) return i;
    return -1;
  }
  function facingKings(bd) {
    var rk = -1, bk = -1;
    for (var i = 0; i < W * H; i++) { if (bd[i] === 'K') rk = i; if (bd[i] === 'k') bk = i; }
    if (rk < 0 || bk < 0) return false;
    if (rk % W !== bk % W) return false;
    var c = rk % W, r1 = Math.floor(rk / W), r2 = Math.floor(bk / W);
    for (var r = Math.min(r1, r2) + 1; r < Math.max(r1, r2); r++) if (bd[r * W + c]) return false;
    return true;
  }
  function inCheck(bd, side) {
    var ks = kingSq(bd, side);
    if (ks < 0) return false;
    if (facingKings(bd)) return true;
    var opp = side === 'r' ? 'b' : 'r';
    var ps = genPseudo(bd, opp);
    for (var i = 0; i < ps.length; i++) if (ps[i].to === ks) return true;
    return false;
  }
  function legalMoves(bd, side) {
    if (kingSq(bd, side) < 0) return [];
    var ps = genPseudo(bd, side), out = [];
    for (var i = 0; i < ps.length; i++) {
      var nb = applyMove(bd, ps[i]);
      if (!inCheck(nb, side)) out.push(ps[i]);
    }
    return out;
  }
  function evalBoard(bd) {
    var s = 0;
    for (var i = 0; i < W * H; i++) {
      var p = bd[i]; if (!p) continue;
      var t = p.toLowerCase(), v = XVAL[t], r = Math.floor(i / W), c = i % W;
      if (t === 'p') {
        var crossed = sideOf(p) === 'r' ? r <= 4 : r >= 5;
        v += crossed ? 8 : 0;
        v += sideOf(p) === 'r' ? (6 - r) : (r - 3);
      }
      if (t === 'h' || t === 'r' || t === 'c') v += (4 - Math.abs(c - 4));
      s += sideOf(p) === 'r' ? v : -v;
    }
    return s;
  }
  function search(bd, side, depth, alpha, beta) {
    if (SEARCH_DEADLINE && Date.now() > SEARCH_DEADLINE) return evalBoard(bd);
    var ms = legalMoves(bd, side);
    if (!ms.length) return side === 'r' ? (-90000 - depth) : (90000 + depth);
    if (depth <= 0) return evalBoard(bd);
    ms.sort(function (a, b) { var ca = bd[a.to] ? XVAL[bd[a.to].toLowerCase()] : 0, cb = bd[b.to] ? XVAL[bd[b.to].toLowerCase()] : 0; return cb - ca; });
    var i, sc;
    if (side === 'r') {
      var best = -Infinity;
      for (i = 0; i < ms.length; i++) {
        sc = search(applyMove(bd, ms[i]), 'b', depth - 1, alpha, beta);
        if (sc > best) best = sc;
        if (best > alpha) alpha = best;
        if (alpha >= beta) break;
      }
      return best;
    }
    var best2 = Infinity;
    for (i = 0; i < ms.length; i++) {
      sc = search(applyMove(bd, ms[i]), 'r', depth - 1, alpha, beta);
      if (sc < best2) best2 = sc;
      if (best2 < beta) beta = best2;
      if (alpha >= beta) break;
    }
    return best2;
  }
  function aiMove(bd, lv, rnd) {
    var ms = legalMoves(bd, 'b');
    if (!ms.length) return null;
    var cfg = LV_CFG[Math.min(LV_CFG.length - 1, Math.max(0, lv))];
    if (cfg.rand && rnd() < cfg.rand) return ms[Math.floor(rnd() * ms.length)];
    var depth = cfg.depth;
    /* 반복 심화 + 시간 상한 — 최고난이도(깊이 5)도 멈추지 않고, 완료된 깊이의 최선수 유지 */
    var budget = depth >= 4 ? 1200 : (depth >= 3 ? 500 : 0);
    var t0 = Date.now();
    var order = ms.slice(), bestMv = order[0];
    for (var d = 1; d <= depth; d++) {
      var scored = [], aborted = false;
      for (var i = 0; i < order.length; i++) {
        if (budget && Date.now() - t0 > budget) { aborted = true; break; }
        var mv = order[i];
        SEARCH_DEADLINE = budget ? (t0 + budget) : 0;
        var sc = search(applyMove(bd, mv), 'r', d - 1, -Infinity, Infinity);
        SEARCH_DEADLINE = 0;
        scored.push({ mv: mv, sc: sc + (rnd() - 0.5) * cfg.noise });
      }
      if (!scored.length || scored.length < order.length) break;
      scored.sort(function (a, b) { return a.sc - b.sc; });
      order = scored.map(function (x) { return x.mv; });
      bestMv = order[0];
      if (cfg.pick > 1 || d >= depth) break;
    }
    if (cfg.pick > 1) return order[Math.min(order.length - 1, Math.floor(rnd() * cfg.pick))];
    return bestMv;
  }

  KP.logic = KP.logic || {};
  KP.logic.xiangqi = { initBoard: initBoard, genPseudo: genPseudo, legalMoves: legalMoves, applyMove: applyMove, inCheck: inCheck, evalBoard: evalBoard, aiMove: aiMove, STAGES: STAGES };

  KP.register('xiangqi', {
    titleKey: 'g_xiangqi',
    stages: STAGES,
    render: function (root, ctx) {
      /* 2026-12-25 RB-P3-02 — 이 판의 세션 토큰. onCleanup 이 타이머 전부 해제 + 세션 무효화 */
      var __sess = ++__kpSess, __alive = true, __tids = [];
      function __t(fn, ms) { var id = setTimeout(function () { if (!__alive || __sess !== __kpSess) return; fn(); }, ms); __tids.push(id); return id; }
      if (ctx.onCleanup) ctx.onCleanup(function () { __alive = false; for (var i = 0; i < __tids.length; i++) clearTimeout(__tids[i]); __tids.length = 0; });
      var D = ctx.duel || null;
      var st = STAGES[ctx.stage], lv = st.lv;
      if (window.KP.room && KP.room.bigFor && KP.room.bigFor('xiangqi')) lv = 8;
      var mySide = D ? (D.seat === 1 ? 'r' : 'b') : 'r', applied = D ? (D.moves || []).length : 0;
      var stName = D ? KP.t('duelNote') : (KP.stageName('xiangqi', ctx.stage) || KP.t('lv' + lv));
      var rnd = KP.rng(6601 + ctx.stage * 37);
      var bd = initBoard(), side = 'r', over = false, busy = false, sel = -1, legal = [], lastMv = null;
      var snaps = [];
      /* 무승부: 3회 동일 국면(반복수·만년장) 또는 120수 연속 캡처 없음 */
      var posCount = {}, quiet = 0, historyKeys = [];
      function posKey() { return bd.join(',') + '|' + side; }
      posCount[posKey()] = 1;
      function notePos(captured) {
        quiet = captured ? 0 : quiet + 1;
        var k = posKey(); posCount[k] = (posCount[k] || 0) + 1;
        if (!D) historyKeys.push(k);
        if (posCount[k] >= 3) { drawGame('반복 국면 3회 · 3-fold repetition'); return true; }
        if (quiet >= 120) { drawGame('120수 무캡처 · no-progress draw'); return true; }
        return false;
      }
      function drawGame(msg) {
        over = true; busy = false;
        if (D) { statusText(KP.t('duelDraw')); paint(); D.finish('draw', {}); return; }
        status.textContent = KP.t('drawTitle');
        holder.appendChild(ctx.draw({ title: KP.t('drawTitle'), sub: msg || KP.t('drawTitle') }));
      }
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      var holder = KP.h('div');
      var board = KP.board({ cols: W, rows: H, cls: 'board--xiangqi', onCell: onCell });
      if (KP.art && KP.art.applyBoardBg) KP.art.applyBoardBg(board.el, 'xiangqi');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        D ? null : KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-undo': '1', onclick: undo, text: KP.t('undo') }),
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ].filter(Boolean));
      /* 2026-12-22 — 사석(획득 기물) 트레이: 위 = 상대(흑)가 잡은 홍 기물 · 아래 = 내가 잡은 흑 기물 */
      var trays = KP.capTrays ? KP.capTrays() : null;
      root.appendChild(status);
      if (trays) root.appendChild(trays.opp);
      root.appendChild(board.wrap);
      if (trays) root.appendChild(trays.mine);
      root.appendChild(ctrls);
      root.appendChild(holder);
      paint(); statusText();

      function paint() {
        for (var i = 0; i < W * H; i++) {
          var cell = board.cells[Math.floor(i / W)][i % W];
          cell.classList.remove('is-sel', 'is-move', 'is-cap', 'is-check', 'is-lastfrom', 'is-lastto', 'is-pickable');
          var p = bd[i];
          KP.fx.setCell(cell, p ? ((KP.art && KP.art.xiangqiPiece) ? KP.art.xiangqiPiece(GLYPH[p], sideOf(p) === 'r') : GLYPH[p]) : '');
        }
        if (lastMv) {
          /* 2026-12-22 — 마지막 수: 출발 칸(주황 점선) · 도착 칸(금색 링) 뚜렷하게 */
          board.cells[Math.floor(lastMv.from / W)][lastMv.from % W].classList.add('is-lastfrom');
          board.cells[Math.floor(lastMv.to / W)][lastMv.to % W].classList.add('is-lastto');
        }
        if (sel >= 0) {
          board.cells[Math.floor(sel / W)][sel % W].classList.add('is-sel');
          for (var j = 0; j < legal.length; j++) {
            var t = legal[j].to, cc = board.cells[Math.floor(t / W)][t % W];
            cc.classList.add(bd[t] ? 'is-cap' : 'is-move');
          }
        } else if (!over && !busy && (D ? side === mySide : side === 'r')) {
          /* 2026-12-23 — 골드 힌트: 내 차례에 움직일 수 있는 기물에 골드 링 */
          try {
            var lmX = legalMoves(bd, side), seenX = {};
            for (var jx = 0; jx < lmX.length; jx++) {
              var fqX = lmX[jx].from;
              if (!seenX[fqX]) { seenX[fqX] = 1; board.cells[Math.floor(fqX / W)][fqX % W].classList.add('is-pickable'); }
            }
          } catch (ePKX) {}
        }
        var ks = kingSq(bd, side);
        if (ks >= 0 && inCheck(bd, side)) board.cells[Math.floor(ks / W)][ks % W].classList.add('is-check');
      }
      function statusText(extra) {
        if (over) { status.textContent = extra || ''; return; }
        if (D) {
          if (side === mySide) status.textContent = KP.t('duelMyTurn') + (inCheck(bd, mySide) ? ' · ' + KP.t('xqCheck') : '');
          else status.textContent = KP.t('duelOppTurn');
          return;
        }
        if (side === 'r') {
          var s = KP.t('xqTurn', { lv: stName });
          if (inCheck(bd, 'r')) s += ' · ' + KP.t('xqCheck');
          status.textContent = s;
        } else status.textContent = KP.t('aiThinking');
      }
      function onCell(r, c) {
        if (over || busy) return;
        var sd = D ? mySide : 'r';
        if (side !== sd) return;
        var sq = r * W + c;
        if (sel >= 0) {
          for (var i = 0; i < legal.length; i++) if (legal[i].to === sq) { play(legal[i]); return; }
        }
        var p = bd[sq];
        if (p && sideOf(p) === sd) {
          sel = sq;
          legal = legalMoves(bd, sd).filter(function (m) { return m.from === sq; });
          paint();
        } else { sel = -1; legal = []; paint(); }
      }
      function duelFinish(winnerSide) {
        over = true; busy = false;
        statusText(winnerSide === mySide ? KP.t('duelYouWin') : KP.t('duelYouLose'));
        vc(winnerSide === mySide ? 'me' : 'opp', 'mate', '', { ms: 1450 });
        D.finish(winnerSide === mySide ? 'win' : 'loss', {});
      }
      function fly(mv) { try { if (mv && mv.from != null) KP.flyMove(board.cells[Math.floor(mv.to / W)][mv.to % W], Math.floor(mv.from / W), mv.from % W, Math.floor(mv.to / W), mv.to % W); } catch (e) {} }
      function capFx(to, capHtml, mover) {
        try { if (capHtml && KP.fx && KP.fx.captureGhost) { var cc = board.cells[Math.floor(to / W)][to % W]; if (cc) KP.fx.captureGhost(cc, capHtml, 'xiangqi'); } } catch (e) {}
        try { if (capHtml && trays) { var cc2 = board.cells[Math.floor(to / W)][to % W]; trays.fly(cc2, capHtml, mover === mySide ? 'mine' : 'opp', 'xiangqi'); } } catch (e2) {}
      }
      function play(mv) {
        if (!D) snaps.push({ bd: bd, lastMv: lastMv, quiet: quiet, count: historyKeys.length });
        var capHtml = '';
        if (bd[mv.to]) { var cc0 = board.cells[Math.floor(mv.to / W)][mv.to % W]; capHtml = cc0 ? cc0.innerHTML : ''; }
        var hadCap = !!bd[mv.to], mover = side;
        bd = applyMove(bd, mv); lastMv = mv; sel = -1; legal = [];
        side = mover === 'r' ? 'b' : 'r';
        if (KP.sfx) KP.sfx.play(capHtml ? 'capture' : 'piece');
        paint(); capFx(mv.to, capHtml, mover); fly(mv);
        if (hadCap) vc('me', 'capture', '', { clip: 'japatta', ko: true, ms: 1300 });
        if (D) { D.send({ from: mv.from, to: mv.to }); applied++; }
        if (inCheck(bd, side)) vc('me', 'check', '', { clip: 'janggun', ko: true, text: KP.t('xqCheck'), ms: 1450 });
        /* 중국식은 장군과 무관하게 상대가 둘 수 없으면 승리한다. */
        if (!legalMoves(bd, side).length) { if (D) duelFinish(mover); else winGame(); return; }
        if (notePos(hadCap)) return;
        if (D) {
          statusText();
          return;
        }
        busy = true; statusText();
        __t(function () {
          var ai = aiMove(bd, lv, rnd);
          busy = false;
          if (!ai) { winGame(); return; }
          var capAi = '';
          if (bd[ai.to]) { var ca = board.cells[Math.floor(ai.to / W)][ai.to % W]; capAi = ca ? ca.innerHTML : ''; }
          var aiCap = !!bd[ai.to];
          bd = applyMove(bd, ai); lastMv = ai;
          side = 'r';
          if (KP.sfx) KP.sfx.play(capAi ? 'capture' : 'piece');
          paint(); capFx(ai.to, capAi, 'b'); fly(ai);
          if (aiCap) vc('opp', 'lost', '', { clip: 'japatta', ko: true, ms: 1300 });
          if (inCheck(bd, 'r')) vc('opp', 'check', '', { clip: 'janggun', ko: true, text: KP.t('xqCheck'), ms: 1450 });
          var mine = legalMoves(bd, 'r');
          if (!mine.length) {
            /* AI가 둔 뒤 홍에게 합법수가 없으면 홍 패배(중국식은 스테일메이트도 패배) */
            loseGame();
            return;
          }
          if (notePos(aiCap)) return;
          statusText();
        }, 700);
      }
      function undo() {
        if (D || busy || over || !snaps.length) return;
        var s = snaps.pop(); bd = s.bd; lastMv = s.lastMv; sel = -1; legal = [];
        while (historyKeys.length > s.count) {
          var key = historyKeys.pop();
          if (--posCount[key] === 0) delete posCount[key];
        }
        side = 'r'; quiet = s.quiet; paint(); statusText();
      }
      function winGame() {
        over = true; busy = false; statusText(KP.t('xqWin'));
        holder.appendChild(ctx.clearStage({ title: KP.t('xqWin'), sub: KP.t('xqWinSub', { lv: stName }), stars: '★★★' }));
        vc('me', 'mate', '', { ms: 1500 });
      }
      function loseGame() {
        over = true; busy = false; statusText(KP.t('loseTitle'));
        holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('xqLoseSub') }));
        vc('opp', 'mate', '', { ms: 1500 });
      }
      function replayMove(m, animate) {
        if (!m || !legalMoves(bd, side).some(function (mv) { return mv.from === m.from && mv.to === m.to; })) return;
        var mover = side, captured = !!bd[m.to];
        bd = applyMove(bd, m); lastMv = { from: m.from, to: m.to };
        side = mover === 'r' ? 'b' : 'r'; sel = -1; legal = [];
        if (animate) {
          if (KP.sfx) KP.sfx.play(captured ? 'capture' : 'piece');
          if (inCheck(bd, side)) vc(mover === mySide ? 'me' : 'opp', 'check', '', { clip: 'janggun', ko: true, text: KP.t('xqCheck'), ms: 1450 });
          paint();
        }
        if (!legalMoves(bd, side).length) { paint(); duelFinish(mover); return; }
        notePos(captured);
      }
      if (D) {
        (D.moves || []).forEach(function (it) { if (!over) replayMove(it.m, false); });
        if (over) return;
        applied = (D.moves || []).length;
        D.watch(function (moves) {
          if (over) return;
          while (applied < moves.length) {
            replayMove(moves[applied++].m, true);
            if (over) return;
          }
          paint(); statusText();
        });
        paint(); statusText();
      }
    }
  });
})();


;/* mahjong.js */
/* KORENART PLAY — 1人台灣麻將聽牌練習 (16張手牌 · 5面子+1對子 · 16關) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGE_COUNT = 16;
  var STAGES = []; for (var i = 0; i < STAGE_COUNT; i++) STAGES.push({ n: i });
  var HONORS = ['東', '南', '西', '北', '中', '發', '白'];
  var SUITS = ['萬', '筒', '條'];

  function tileName(t) {
    if (t < 27) return ((t % 9) + 1) + SUITS[Math.floor(t / 9)];
    return HONORS[t - 27];
  }
  function tileSuitClass(t) { return t < 9 ? 'mj--wan' : (t < 18 ? 'mj--pin' : (t < 27 ? 'mj--sou' : 'mj--honor')); }

  function checkMelds(c, need) {
    if (need === 0) { for (var i = 0; i < 34; i++) if (c[i]) return false; return true; }
    var i = 0; while (i < 34 && c[i] === 0) i++;
    if (i >= 34) return false;
    if (c[i] >= 3) {
      c[i] -= 3;
      if (checkMelds(c, need - 1)) { c[i] += 3; return true; }
      c[i] += 3;
    }
    if (i < 27 && (i % 9) <= 6 && c[i + 1] > 0 && c[i + 2] > 0) {
      c[i]--; c[i + 1]--; c[i + 2]--;
      if (checkMelds(c, need - 1)) { c[i]++; c[i + 1]++; c[i + 2]++; return true; }
      c[i]++; c[i + 1]++; c[i + 2]++;
    }
    return false;
  }
  function isWin(counts) {
    for (var i = 0; i < 34; i++) {
      if (counts[i] >= 2) {
        counts[i] -= 2;
        var ok = checkMelds(counts, 5);
        counts[i] += 2;
        if (ok) return true;
      }
    }
    return false;
  }
  function findDecomp(counts) {
    for (var p = 0; p < 34; p++) {
      if (counts[p] < 2) continue;
      var c = counts.slice(); c[p] -= 2;
      var acc = [];
      if (findMelds(c, 5, acc)) return { pair: p, melds: acc };
    }
    return null;
  }
  function findMelds(c, need, acc) {
    if (need === 0) { for (var i = 0; i < 34; i++) if (c[i]) return false; return true; }
    var i = 0; while (i < 34 && c[i] === 0) i++;
    if (i >= 34) return false;
    if (c[i] >= 3) {
      c[i] -= 3; acc.push({ type: 'tri', tile: i });
      if (findMelds(c, need - 1, acc)) { c[i] += 3; return true; }
      c[i] += 3; acc.pop();
    }
    if (i < 27 && (i % 9) <= 6 && c[i + 1] > 0 && c[i + 2] > 0) {
      c[i]--; c[i + 1]--; c[i + 2]--; acc.push({ type: 'seq', tile: i });
      if (findMelds(c, need - 1, acc)) { c[i]++; c[i + 1]++; c[i + 2]++; return true; }
      c[i]++; c[i + 1]++; c[i + 2]++; acc.pop();
    }
    return false;
  }
  function winningTiles(hand) {
    var out = [];
    for (var t = 0; t < 34; t++) {
      if (hand[t] >= 4) continue;
      hand[t]++;
      if (isWin(hand.slice())) out.push(t);
      hand[t]--;
    }
    return out;
  }
  function makePuzzle(stage) {
    var rnd = KP.rng(4400 + stage * 173);
    var counts, attempts = 0;
    var best = null;
    for (var round = 0; round < (stage >= 6 ? 18 : 1); round++) {
    rnd = KP.rng(4400 + stage * 173 + round * 911);
    counts = null; attempts = 0;
    do {
      attempts++;
      counts = new Array(34); for (var i = 0; i < 34; i++) counts[i] = 0;
      var pairTile = Math.floor(rnd() * 34);
      counts[pairTile] += 2;
      var ok = true;
      for (var m = 0; m < 5; m++) {
        if (rnd() < 0.45) {
          var tt = Math.floor(rnd() * 34);
          if (counts[tt] + 3 > 4) { ok = false; break; }
          counts[tt] += 3;
        } else {
          var suit = Math.floor(rnd() * 3), start = Math.floor(rnd() * 7), base = suit * 9 + start;
          if (counts[base] >= 4 || counts[base + 1] >= 4 || counts[base + 2] >= 4) { ok = false; break; }
          counts[base]++; counts[base + 1]++; counts[base + 2]++;
        }
      }
      if (ok) { for (var k = 0; k < 34; k++) if (counts[k] > 4) ok = false; }
    } while (!ok && attempts < 400);
    /* 1장 떼어 16장 텐파이 만들기 */
    var cands = []; for (var t2 = 0; t2 < 34; t2++) if (counts[t2] > 0) cands.push(t2);
    var removed = cands[Math.floor(rnd() * cands.length)];
    counts[removed]--;
    var hand = counts;
    var wins = winningTiles(hand);
    if (wins.indexOf(removed) < 0) wins.push(removed);
    var answer = removed;
    /* 오답 3개: 승리 타일이 아닌 것 */
    var wrongs = [];
    var pool = [];
    for (var t3 = 0; t3 < 34; t3++) if (wins.indexOf(t3) < 0) pool.push(t3);
    if (stage >= 3) {
      var near = pool.filter(function (t) { return Math.floor(t / 9) === Math.floor(answer / 9); });
      if (near.length >= 3) pool = near;
    }
    while (wrongs.length < 3 && pool.length) {
      var pick = pool.splice(Math.floor(rnd() * pool.length), 1)[0];
      wrongs.push(pick);
    }
    var opts = [answer].concat(wrongs);
    KP.shuffle(opts, rnd);
    var full = hand.slice(); full[answer]++;
    var decomp = findDecomp(full.slice());
    var pz = { hand: hand, answer: answer, opts: opts, wins: wins, decomp: decomp };
    /* 높은 단계일수록 대기 패가 적은(어려운) 문제를 고른다 */
    if (!best || wins.length < best.wins.length) best = pz;
    }
    return best;
  }

  KP.logic = KP.logic || {};
  KP.logic.mahjong = { isWin: isWin, findDecomp: findDecomp, winningTiles: winningTiles, makePuzzle: makePuzzle, tileName: tileName };

  function tileEl(t, tag) {
    var el = KP.h(tag || 'span', { class: 'mjtile ' + tileSuitClass(t) });
    el.setAttribute('aria-label', tileName(t));
    if (KP.art && KP.art.mahjongFace) el.innerHTML = KP.art.mahjongFace(t);
    else el.textContent = tileName(t);
    return el;
  }

  KP.register('mahjong', {
    titleKey: 'g_mahjong',
    stages: STAGES,
    render: function (root, ctx) {
      var stage = ctx.stage;
      var pz = makePuzzle(stage);
      var over = false;
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite', text: KP.t('mjPrompt') });
      var wrap = KP.h('div', { class: 'mjwrap' });
      var handEl = KP.h('div', { class: 'mjhand', 'aria-label': KP.t('mjHandLabel') });
      var sortedHand = [];
      pz.hand.forEach(function (n, t) { for (var i = 0; i < n; i++) sortedHand.push(t); });
      sortedHand.forEach(function (t) { handEl.appendChild(tileEl(t)); });
      var hintBox = KP.h('div', { style: 'font-size:14.5px;font-weight:800;color:var(--muted);min-height:22px' });
      var optsEl = KP.h('div', { class: 'mjopts' });
      pz.opts.forEach(function (t) {
        var b = KP.h('button', { class: 'mjopt', type: 'button', 'data-mjtile': String(t) }, tileEl(t));
        b.addEventListener('click', function () { choose(t, b); });
        optsEl.appendChild(b);
      });
      var ctrl = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-hint': '1', onclick: function () { hintBox.textContent = KP.t('mjHint', { s: pz.answer < 27 ? SUITS[Math.floor(pz.answer / 9)] : KP.t('mjHonor') }); } }, KP.t('hint')),
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); } }, KP.t('again'))
      ]);
      var holder = KP.h('div');
      wrap.appendChild(handEl);
      wrap.appendChild(optsEl);
      wrap.appendChild(hintBox);
      wrap.appendChild(ctrl);
      wrap.appendChild(holder);
      root.appendChild(status);
      root.appendChild(wrap);

      function choose(t, btn) {
        if (over) return;
        over = true;
        var ok = t === pz.answer;
        var all = optsEl.querySelectorAll('.mjopt');
        for (var i = 0; i < all.length; i++) {
          all[i].disabled = true;
          var tv = Number(all[i].getAttribute('data-mjtile'));
          if (tv === pz.answer) all[i].classList.add('is-right');
          else if (all[i] === btn) all[i].classList.add('is-wrong');
        }
        var d = pz.decomp;
        var setsBox = KP.h('div', { class: 'mjsets' });
        if (d) {
          d.melds.forEach(function (m) {
            var txt = m.type === 'tri' ? (tileName(m.tile) + ' ' + tileName(m.tile) + ' ' + tileName(m.tile)) :
              (tileName(m.tile) + ' ' + tileName(m.tile + 1) + ' ' + tileName(m.tile + 2));
            setsBox.appendChild(KP.h('span', { class: 'mjset', text: txt }));
          });
          setsBox.appendChild(KP.h('span', { class: 'mjset', text: tileName(d.pair) + ' ' + tileName(d.pair) }));
        }
        var expl = KP.h('div', { class: 'exps' }, [
          KP.h('b', { text: KP.t('mjAnswerIs', { t: tileName(pz.answer) }) }),
          KP.h('span', { text: d ? KP.t('mjExplain') : '' })
        ]);
        wrap.appendChild(expl);
        wrap.appendChild(setsBox);
        if (ok) {
          status.textContent = KP.t('mjCorrect');
          holder.appendChild(ctx.clearStage({ title: KP.t('mjCorrect'), sub: KP.t('mjCorrectSub', { t: tileName(pz.answer) }), stars: '★★★' }));
        } else {
          status.textContent = KP.t('qWrong');
          holder.appendChild(ctx.loseStage({ title: KP.t('qWrong'), sub: KP.t('mjCorrectSub', { t: tileName(pz.answer) }) }));
        }
      }
    }
  });
})();


;/* crossword.js */
/* KORENART PLAY — 가로세로 낱말 퍼즐 / クロスワード / 成語填字 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;

  function derive(st) {
    var rows = st.grid, R = rows.length, C = rows[0].length;
    var entries = [], numMap = {}, num = 0, r, c;
    for (r = 0; r < R; r++) for (c = 0; c < C; c++) {
      if (rows[r][c] === '#') continue;
      var aS = (c === 0 || rows[r][c - 1] === '#') && (c + 1 < C && rows[r][c + 1] !== '#');
      var dS = (r === 0 || rows[r - 1][c] === '#') && (r + 1 < R && rows[r + 1][c] !== '#');
      if (aS || dS) { num++; numMap[r + ',' + c] = num; }
    }
    for (r = 0; r < R; r++) for (c = 0; c < C; c++) {
      if (rows[r][c] === '#') continue;
      var acrossStart = (c === 0 || rows[r][c - 1] === '#') && (c + 1 < C && rows[r][c + 1] !== '#');
      var downStart = (r === 0 || rows[r - 1][c] === '#') && (r + 1 < R && rows[r + 1][c] !== '#');
      if (acrossStart) {
        var cells = [], cc = c;
        while (cc < C && rows[r][cc] !== '#') { cells.push(r * C + cc); cc++; }
        entries.push({ dir: 'a', num: numMap[r + ',' + c], cells: cells, answer: cells.map(function (i) { return rows[Math.floor(i / C)][i % C]; }).join('') });
      }
      if (downStart) {
        var cells2 = [], rr = r;
        while (rr < R && rows[rr][c] !== '#') { cells2.push(rr * C + c); rr++; }
        entries.push({ dir: 'd', num: numMap[r + ',' + c], cells: cells2, answer: cells2.map(function (i) { return rows[Math.floor(i / C)][i % C]; }).join('') });
      }
    }
    return { R: R, C: C, entries: entries, numMap: numMap };
  }

  KP.logic = KP.logic || {};
  KP.logic.crossword = { derive: derive };

  KP.register('crossword', {
    titleKey: 'g_crossword',
    stages: KP.data.crossword ? KP.data.crossword.stages : [],
    render: function (root, ctx) {
      var st = KP.data.crossword.stages[ctx.stage];
      var info = derive(st);
      var R = info.R, C = info.C, entries = info.entries;
      if (!st.clues) st.clues = {};
      var letters = new Array(R * C); for (var z = 0; z < R * C; z++) letters[z] = '';
      var fixed = new Array(R * C); for (var z2 = 0; z2 < R * C; z2++) fixed[z2] = false;
      var cur = -1, curEntry = -1, solved = false, hintsUsed = 0;
      var combo = 0, prevCorrect = false;
      var expect = {};
      entries.forEach(function (e) { e.cells.forEach(function (ci, k) { expect[ci] = e.answer[k]; }); e._wasDone = false; });
      var rnd = KP.rng(1200 + ctx.stage * 71);
      var bankCache = {};

      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite', text: KP.t('cwIntro') });
      var wrap = KP.h('div', { class: 'cwwrap' });
      var gridEl = KP.h('div', { class: 'cwgrid' });
      gridEl.style.gridTemplateColumns = 'repeat(' + C + ', 1fr)';
      gridEl.style.gridTemplateRows = 'repeat(' + R + ', 1fr)';
      gridEl.style.aspectRatio = C + ' / ' + R;
      gridEl.style.width = 'min(94vw, 420px, calc((100dvh - 380px) * ' + (C / R).toFixed(3) + '))';
      var cells = [];
      for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
        var idx = r * C + c, ch = st.grid[r][c];
        if (ch === '#') {
          gridEl.appendChild(KP.h('div', { class: 'cwcell is-block' }));
          cells.push(null);
          continue;
        }
        var n = info.numMap[r + ',' + c];
        var b = KP.h('button', { class: 'cwcell', type: 'button', 'data-idx': String(idx), 'aria-label': (r + 1) + ',' + (c + 1) }, [
          n ? KP.h('span', { class: 'cwnum', text: '' + n }) : null,
          KP.h('span', { class: 'cwch' })
        ]);
        b.style.setProperty('--i', String(idx));
        b.addEventListener('click', (function (ii) { return function () { onCell(ii); }; })(idx));
        gridEl.appendChild(b);
        cells.push(b);
      }
      var clueBox = KP.h('div', { class: 'cwclue' });
      var bankEl = KP.h('div', { class: 'bank' });
      var clueList = KP.h('div', { class: 'cwclues' });
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-check': '1', onclick: function () { check(true); } }, KP.t('cwCheck')),
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-hint': '1', onclick: hint }, KP.t('hint')),
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); } }, KP.t('again'))
      ]);
      var holder = KP.h('div');
      wrap.appendChild(gridEl);
      wrap.appendChild(clueBox);
      wrap.appendChild(bankEl);
      wrap.appendChild(clueList);
      wrap.appendChild(ctrls);
      wrap.appendChild(holder);
      root.appendChild(status);
      root.appendChild(wrap);

      entries.forEach(function (e) {
        var chip = KP.h('button', { class: 'cwcluechip', type: 'button', 'data-entry': e.dir + e.num, onclick: function () { selectEntry(entries.indexOf(e)); } },
          (e.dir === 'a' ? KP.t('cwAcrossShort') : KP.t('cwDownShort')) + ' ' + e.num);
        e.chip = chip;
        clueList.appendChild(chip);
      });

      selectEntry(0);
      paint();

      function entryDone(e) {
        for (var i = 0; i < e.cells.length; i++) if (letters[e.cells[i]] !== e.answer[i]) return false;
        return true;
      }
      function selectEntry(ei) {
        if (ei < 0 || ei >= entries.length) return;
        curEntry = ei;
        var e = entries[ei];
        var target = -1;
        for (var i = 0; i < e.cells.length; i++) if (!letters[e.cells[i]]) { target = e.cells[i]; break; }
        if (target < 0) target = e.cells[0];
        cur = target;
        paint();
      }
      function onCell(idx) {
        if (solved) return;
        var inCur = curEntry >= 0 && entries[curEntry].cells.indexOf(idx) >= 0;
        if (inCur) {
          /* 같은 칸을 다시 누르면 가로/세로 전환 */
          if (idx === cur) {
            var alt = -1;
            for (var i = 0; i < entries.length; i++) {
              if (i !== curEntry && entries[i].cells.indexOf(idx) >= 0) { alt = i; break; }
            }
            if (alt >= 0) { curEntry = alt; cur = idx; paint(); return; }
          }
          cur = idx; paint(); return;
        }
        for (var j = 0; j < entries.length; j++) {
          if (entries[j].cells.indexOf(idx) >= 0) { curEntry = j; cur = idx; paint(); return; }
        }
      }
      function bankFor(e) {
        if (!bankCache[e.answer]) {
          var arr = e.answer.split('');
          KP.shuffle(arr, KP.rng(77 + e.answer.charCodeAt(0) * 13 + e.answer.length * 7));
          bankCache[e.answer] = arr;
        }
        return bankCache[e.answer];
      }
      function place(ch) {
        if (solved || curEntry < 0) return;
        var e = entries[curEntry];
        var target = -1;
        if (e.cells.indexOf(cur) >= 0 && !letters[cur] && !fixed[cur]) target = cur;
        if (target < 0) {
          var start = e.cells.indexOf(cur);
          for (var k = 1; k <= e.cells.length; k++) {
            var ci = e.cells[(start + k) % e.cells.length];
            if (!letters[ci] && !fixed[ci]) { target = ci; break; }
          }
        }
        if (target < 0) { status.textContent = KP.t('cwFullRow'); if (KP.sfx) KP.sfx.play('bad'); return; }
        var ok = ch === expect[target];
        letters[target] = ch;
        if (KP.sfx) KP.sfx.play('key');
        var tb = cells[target];
        if (tb) { tb.classList.remove('is-pop'); void tb.offsetWidth; tb.classList.add('is-pop'); }
        if (ok) {
          combo = (prevCorrect && target !== cur) ? combo + 1 : 1; prevCorrect = true;
          if (KP.sfx) KP.sfx.play(combo >= 2 ? 'combo' : 'ok');
          if (combo >= 2 && KP.act && KP.act.show) KP.act.show('✏️', '×' + combo, { ms: 800 });
        } else {
          combo = 0; prevCorrect = false;
          if (KP.sfx) KP.sfx.play('bad');
        }
        status.textContent = KP.t('cwPlaced');
        cur = target;
        paint();
        if (allFilled()) check(false);
      }
      function allFilled() {
        for (var i = 0; i < letters.length; i++) if (cells[i] && !letters[i]) return false;
        return true;
      }
      function paint() {
        for (var i = 0; i < cells.length; i++) {
          if (!cells[i]) continue;
          var b = cells[i];
          b.classList.remove('is-cur', 'is-word', 'is-bad', 'is-ok');
          b.querySelector('.cwch').textContent = letters[i] || '';
          if (i === cur) b.classList.add('is-cur');
          if (letters[i]) {
            b.classList.toggle('is-correct', letters[i] === expect[i]);
            b.classList.toggle('is-wrong', letters[i] !== expect[i]);
          } else b.classList.remove('is-correct', 'is-wrong');
        }
        if (curEntry >= 0) entries[curEntry].cells.forEach(function (ci) { if (cells[ci]) cells[ci].classList.add('is-word'); });
        entries.forEach(function (e) {
          var done = entryDone(e);
          if (done && e._wasDone === false) {
            if (KP.sfx) KP.sfx.play('ok');
            e.cells.forEach(function (ci) { if (cells[ci]) { cells[ci].classList.remove('is-wave'); void cells[ci].offsetWidth; cells[ci].classList.add('is-wave'); } });
          }
          e._wasDone = done;
          if (done) { e.cells.forEach(function (ci) { if (cells[ci]) cells[ci].classList.add('is-ok'); }); e.chip.classList.add('is-done'); }
          else e.chip.classList.remove('is-done');
          e.chip.classList.toggle('is-on', entries[curEntry] === e);
        });
        /* 현재 단서 */
        KP.clear(clueBox);
        if (curEntry >= 0) {
          var e2 = entries[curEntry];
          clueBox.appendChild(KP.h('small', { text: (e2.dir === 'a' ? KP.t('cwAcross') : KP.t('cwDown')) + ' ' + e2.num + ' · ' + KP.t('cwLen', { n: e2.answer.length }) }));
          clueBox.appendChild(KP.h('span', { text: st.clues[e2.answer] || '' }));
          /* 글자 은행 */
          KP.clear(bankEl);
          bankFor(e2).forEach(function (ch) {
            bankEl.appendChild(KP.h('button', { class: 'tile', type: 'button', 'data-tile': ch, onclick: function () { place(ch); } }, ch));
          });
        }
      }
      function check(manual) {
        if (solved) return;
        var allOk = true, anyWrong = false;
        entries.forEach(function (e) {
          var filled = e.cells.every(function (ci) { return !!letters[ci]; });
          var ok = entryDone(e);
          if (filled && !ok) {
            anyWrong = true;
            e.cells.forEach(function (ci) { if (cells[ci] && letters[ci] && letters[ci] !== e.answer[e.cells.indexOf(ci)]) cells[ci].classList.add('is-bad'); });
          }
          if (!ok) allOk = false;
        });
        if (allOk) {
          solved = true;
          status.textContent = KP.t('cwSolved');
          gridEl.classList.add('is-solved');
          KP.track('puzzle_solved', { game_id: 'crossword', stage: ctx.stage + 1, hints: hintsUsed });
          holder.appendChild(ctx.clearStage({ title: KP.t('cwSolved'), sub: KP.t('cwSolvedSub', { n: entries.length }), stars: hintsUsed === 0 ? '★★★' : '★★☆' }));
        } else if (manual) {
          status.textContent = KP.t('cwNotYet');
          if (anyWrong) KP.toast(KP.t('cwWrongToast'));
        }
      }
      function hint() {
        if (solved || curEntry < 0) return;
        var e = entries[curEntry];
        var empt = [];
        for (var i = 0; i < e.cells.length; i++) if (letters[e.cells[i]] !== e.answer[i] && !fixed[e.cells[i]]) empt.push(i);
        if (!empt.length) return;
        var pick = empt[Math.floor(rnd() * empt.length)];
        var ci = e.cells[pick];
        if (KP.sfx) KP.sfx.play('ok');
        letters[ci] = e.answer[pick];
        fixed[ci] = true;
        hintsUsed++;
        cur = ci;
        var hb = cells[ci]; if (hb) { hb.classList.remove('is-pop'); void hb.offsetWidth; hb.classList.add('is-pop'); }
        paint();
        if (allFilled()) check(false);
      }
    }
  });
})();

