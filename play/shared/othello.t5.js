/* GAMEOK 4탄 — 오델로 / 리버시 (6×6 → 8×8 · AI 깊이 1~4 + 코너 가중치 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  /* 2026-12-25 RB-P3-02 — AI 응수 setTimeout 가드: 세션 토큰 + 나가기(onCleanup) 시 전 타이머 해제 (유령 응수 0) */
  var __kpSess = 0;
  /* 2026-12-22 Wave 2 — 피아 방향성 콜아웃(나=아래 · 상대/AI=위) */
  function vc(who, key, extra, opts) { try { if (KP.voice && KP.voice.game) return KP.voice.game(who, key, extra, opts); } catch (e) {} return false; }
  var STAGES = [
    { b: 6, d: 1, err: 0.58, cor: 0.55 }, { b: 6, d: 1, err: 0.50, cor: 0.7 }, { b: 6, d: 1, err: 0.35, cor: 0.9 }, { b: 6, d: 1, err: 0.20, cor: 1.0 },
    { b: 8, d: 1, err: 0.35, cor: 0.6 }, { b: 8, d: 1, err: 0.25, cor: 0.8 }, { b: 8, d: 2, err: 0.15, cor: 0.8 }, { b: 8, d: 2, err: 0.10, cor: 1.0 },
    { b: 8, d: 2, err: 0.08, cor: 1.0 }, { b: 8, d: 2, err: 0.05, cor: 1.1 }, { b: 8, d: 2, err: 0.02, cor: 1.2 }, { b: 8, d: 2, err: 0.05, cor: 1.15 },
    { b: 8, d: 2, err: 0.06, cor: 1.1 }, { b: 8, d: 2, err: 0.05, cor: 1.15 }, { b: 8, d: 3, err: 0.04, cor: 1.2 }, { b: 8, d: 3, err: 0.03, cor: 1.25 }
  ];
  var DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  function init(stage) {
    var b = STAGES[stage].b;
    var g = new Array(b * b); for (var i = 0; i < b * b; i++) g[i] = 0;
    var h = b >> 1;
    g[(h - 1) * b + (h - 1)] = 1; g[h * b + h] = 1;
    g[(h - 1) * b + h] = 2; g[h * b + (h - 1)] = 2;
    return { b: b, g: g };
  }
  function flips(st, r, c, p) {
    var b = st.b; if (r < 0 || r >= b || c < 0 || c >= b || st.g[r * b + c]) return [];
    var out = [], o = 3 - p;
    for (var d = 0; d < 8; d++) {
      var dr = DIRS[d][0], dc = DIRS[d][1], rr = r + dr, cc = c + dc, line = [];
      while (rr >= 0 && rr < b && cc >= 0 && cc < b && st.g[rr * b + cc] === o) { line.push(rr * b + cc); rr += dr; cc += dc; }
      if (line.length && rr >= 0 && rr < b && cc >= 0 && cc < b && st.g[rr * b + cc] === p) out = out.concat(line);
    }
    return out;
  }
  function legal(st, p) {
    var out = [], b = st.b;
    for (var r = 0; r < b; r++) for (var c = 0; c < b; c++) if (!st.g[r * b + c] && flips(st, r, c, p).length) out.push({ r: r, c: c });
    return out;
  }
  function apply(st, r, c, p) {
    var f = flips(st, r, c, p); if (!f.length) return false;
    st.g[r * st.b + c] = p;
    for (var i = 0; i < f.length; i++) st.g[f[i]] = p;
    return true;
  }
  function count(st) { var b = 0, w = 0; for (var i = 0; i < st.g.length; i++) { if (st.g[i] === 1) b++; else if (st.g[i] === 2) w++; } return { b: b, w: w }; }
  function clone(st) { return { b: st.b, g: st.g.slice() }; }
  /* 위치 가중치 (모서리=큰 값, 모서리 옆=음수) */
  function weight(b, r, c) {
    if ((r === 0 || r === b - 1) && (c === 0 || c === b - 1)) return 120;
    var edge = (r === 0 || r === b - 1 || c === 0 || c === b - 1);
    var nearCorner = ((r <= 1 && c <= 1) || (r <= 1 && c >= b - 2) || (r >= b - 2 && c <= 1) || (r >= b - 2 && c >= b - 2)) && !((r === 0 || r === b - 1) && (c === 0 || c === b - 1));
    if (nearCorner) return -28;
    if (edge) return 16;
    return 2;
  }
  function evaluate(st, p, cor) {
    var b = st.b, g = st.g, my = 0, opp = 0, pos = 0, empties = 0;
    for (var r = 0; r < b; r++) for (var c = 0; c < b; c++) {
      var v = g[r * b + c]; if (!v) { empties++; continue; }
      if (v === p) { my++; pos += weight(b, r, c) * cor; } else { opp++; pos -= weight(b, r, c) * cor; }
    }
    var myMob = legal(st, p).length, opMob = legal(st, 3 - p).length;
    /* 끝내기 국면에서는 돌 수(확정돌) 비중을 올리고, 중반에는 기동력·코너를 본다 */
    if (empties <= 12) return pos + (my - opp) * 5.0 + (myMob - opMob) * 2;
    return pos + (my - opp) * 1.6 + (myMob - opMob) * 6;
  }
  var NODES = 0, BUDGET = 140000;
  function search(st, p, depth, alpha, beta, turn, cor) {
    NODES++;
    var moves = legal(st, turn);
    if (depth <= 0 || (!moves.length && NODES > 0 && depth <= 0)) return evaluate(st, p, cor);
    if (!moves.length) {
      if (!legal(st, 3 - turn).length) return evaluate(st, p, cor);
      return search(st, p, depth - 1, alpha, beta, 3 - turn, cor);
    }
    if (NODES > BUDGET) return evaluate(st, p, cor);
    if (turn === p) {
      var best = -Infinity;
      for (var i = 0; i < moves.length; i++) {
        var t = clone(st); apply(t, moves[i].r, moves[i].c, turn);
        var v = search(t, p, depth - 1, alpha, beta, 3 - turn, cor);
        if (v > best) best = v;
        if (v > alpha) alpha = v;
        if (alpha >= beta) break;
      }
      return best;
    }
    var worst = Infinity;
    for (var j = 0; j < moves.length; j++) {
      var t2 = clone(st); apply(t2, moves[j].r, moves[j].c, turn);
      var v2 = search(t2, p, depth - 1, alpha, beta, 3 - turn, cor);
      if (v2 < worst) worst = v2;
      if (v2 < beta) beta = v2;
      if (alpha >= beta) break;
    }
    return worst;
  }
  function aiMove(st, p, stage, rnd) {
    var cfg = STAGES[stage];
    var moves = legal(st, p);
    if (!moves.length) return null;
    var rr = rnd || Math.random;
    if (cfg.err > 0 && rr() < cfg.err) return moves[Math.floor(rr() * moves.length)];
    NODES = 0; BUDGET = cfg.d >= 5 ? 400000 : (cfg.d >= 4 ? 200000 : 140000);
    var best = moves[0], bestV = -Infinity;
    for (var i = 0; i < moves.length; i++) {
      var t = clone(st); apply(t, moves[i].r, moves[i].c, p);
      var v = search(t, p, cfg.d - 1, -Infinity, Infinity, 3 - p, cfg.cor);
      
      v = v *(1 + (rr() - 0.5) * 0.03);
      if (v > bestV) { bestV = v; best = moves[i]; }
    }
    return best;
  }

  KP.logic = KP.logic || {};
  KP.logic.othello = { STAGES: STAGES, init: init, flips: flips, legal: legal, apply: apply, count: count, aiMove: aiMove, evaluate: evaluate, weight: function (b, r, c) { return weight(b, r, c); } };

  KP.register('othello', {
    titleKey: 'g_othello',
    stages: STAGES,
    render: function (root, ctx) {
      /* 2026-12-25 RB-P3-02 — 이 판의 세션 토큰. onCleanup 이 타이머 전부 해제 + 세션 무효화 */
      var __sess = ++__kpSess, __alive = true, __tids = [];
      function __t(fn, ms) { var id = setTimeout(function () { if (!__alive || __sess !== __kpSess) return; fn(); }, ms); __tids.push(id); return id; }
      if (ctx.onCleanup) ctx.onCleanup(function () { __alive = false; for (var i = 0; i < __tids.length; i++) clearTimeout(__tids[i]); __tids.length = 0; });
      var D = ctx.duel || null;
      var big = !!(window.KP.room && KP.room.bigFor && KP.room.bigFor('othello'));
      var sIdx = big ? 15 : ctx.stage, cfg = STAGES[sIdx], b = cfg.b;
      var st = init(sIdx);
      var rnd = KP.rng(5100 + ctx.stage * 173);
      var over = false, busy = false, moved = 0;
      var mySeat = D ? D.seat : 1, applied = D ? (D.moves || []).length : 0, turn = D ? 1 : 1;
      var lvName = D ? KP.t('duelNote') : (KP.stageLabel('othello', ctx.stage) || '');
      KP.logic.othello.live = st;
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      var scoreEl = KP.h('div', { class: 'othscore', 'data-oth-score': '1' });
      var holder = KP.h('div');
      var board = KP.board({ cols: b, rows: b, cls: 'board--othello', onCell: onCell });
      for (var r = 0; r < b; r++) for (var c = 0; c < b; c++) board.cells[r][c].classList.add('othcell');
      root.appendChild(status); root.appendChild(scoreEl); root.appendChild(board.wrap); root.appendChild(ctrlsRow()); root.appendChild(holder);

      function ctrlsRow() {
        return KP.h('div', { class: 'ctrls' }, [
          KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
        ]);
      }
      function paint() {
        var lg = legal(st, D ? mySeat : 1);
        for (var i = 0; i < b * b; i++) {
          var cell = board.cells[Math.floor(i / b)][i % b], v = st.g[i];
          KP.clear(cell);
          cell.classList.remove('is-move', 'is-sel');
          if (v === 1 || v === 2) cell.appendChild(KP.h('span', { class: 'stone ' + (v === 1 ? 'stone--b' : 'stone--w') }));
        }
        if (!over && !busy && (!D || turn === mySeat)) {
          for (var k = 0; k < lg.length; k++) board.cells[lg[k].r][lg[k].c].classList.add('is-move');
        }
        var cn = count(st);
        scoreEl.textContent = KP.t('oth_score', { b: cn.b, w: cn.w });
        if (!over) status.textContent = D ? (turn === mySeat ? KP.t('duelMyTurn') : KP.t('duelOppTurn')) : (busy ? KP.t('aiThinking') : KP.t('oth_status', { b: b, lv: lvName }));
      }
      function duelNextTurn() {
        if (over || !__alive) return;
        busy = false;
        if (!legal(st, turn).length) {
          if (!legal(st, 3 - turn).length) { duelEnd(); return; }
          if (turn === mySeat) {
            turn = 3 - turn;
            applied++;
            D.send({ pass: 1 });
            ctx.toast(KP.t('oth_pass'));
          }
        }
        paint();
      }
      function duelEnd() {
        var cn = count(st);
        var winner = cn.b > cn.w ? 1 : (cn.w > cn.b ? 2 : 0);
        over = true; busy = false;
        status.textContent = winner === mySeat ? KP.t('duelYouWin') : (winner === 0 ? KP.t('duelDraw') : KP.t('duelYouLose'));
        paint();
        vc(winner === 0 ? 'me' : (winner === mySeat ? 'me' : 'opp'), winner === 0 ? 'draw' : (winner === mySeat ? 'win' : 'lose'), '', { ms: 1450, sub: cn.b + ' : ' + cn.w });
        D.finish(winner === 0 ? 'draw' : (winner === mySeat ? 'win' : 'loss'), {});
      }
      function onCell(r, c) {
        if (over || busy) return;
        if (D) {
          if (turn !== mySeat || !flips(st, r, c, mySeat).length) return;
          var nfD = flips(st, r, c, mySeat).length;
          apply(st, r, c, mySeat); moved++; if (KP.sfx) KP.sfx.play('stone');
          vc('me', 'flip', nfD > 1 ? ' ×' + nfD : '', { ms: 1200 });
          turn = 3 - mySeat; applied++;
          D.send({ r: r, c: c });
          duelNextTurn();
          return;
        }
        var nf1 = flips(st, r, c, 1).length;
        if (!nf1) return;
        apply(st, r, c, 1); moved++; if (KP.sfx) KP.sfx.play('stone');
        vc('me', 'flip', nf1 > 1 ? ' ×' + nf1 : '', { ms: 1200 });
        paint();
        afterMove(2);
      }
      function afterMove(next) {
        if (over) return;
        var nm = legal(st, next);
        if (!nm.length) {
          var om = legal(st, 3 - next);
          if (!om.length) { finish(); return; }
          if (next === 2) { ctx.toast(KP.t('oth_pass')); vc('opp', 'pass', '', { ms: 1200 }); afterMove(1); __t(paint, 30); return; }
          ctx.toast(KP.t('oth_pass')); vc('me', 'pass', '', { ms: 1200 }); busy = true; paint(); __t(function () { aiTurn(); }, 700); return;
        }
        if (next === 2) { busy = true; paint(); __t(aiTurn, 700); }
        else { busy = false; paint(); }
      }
      function aiTurn() {
        if (over) return;
        var mv = aiMove(st, 2, sIdx, rnd);
        busy = false;
        if (!mv) { afterMove(1); return; }
        var nf2 = flips(st, mv.r, mv.c, 2).length;
        apply(st, mv.r, mv.c, 2);
        if (KP.sfx) KP.sfx.play('stone');
        vc('opp', 'flip', nf2 > 1 ? ' ×' + nf2 : '', { ms: 1200 });
        paint();
        afterMove(1);
      }
      function finish() {
        over = true; busy = false;
        var cn = count(st); paint();
        if (cn.b > cn.w) {
          status.textContent = KP.t('oth_win');
          holder.appendChild(ctx.clearStage({ title: KP.t('oth_win'), sub: KP.t('oth_winSub', { b: cn.b, w: cn.w, lv: lvName }), stars: '★★★' }));
          vc('me', 'win', '', { ms: 1500, sub: cn.b + ' : ' + cn.w });
        } else if (cn.b === cn.w) {
          status.textContent = KP.t('oth_drawTitle');
          holder.appendChild(ctx.draw({ title: KP.t('oth_drawTitle'), sub: KP.t('oth_drawSub', { b: cn.b, w: cn.w }) }));
          vc('me', 'draw', '', { ms: 1400, sub: cn.b + ' : ' + cn.w });
        } else {
          status.textContent = KP.t('loseTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('oth_loseSub', { b: cn.b, w: cn.w }) }));
          vc('opp', 'lose', '', { ms: 1500, sub: cn.b + ' : ' + cn.w });
        }
      }
      if (D) {
        function replay(moves, sound) {
          if (over || !__alive) return;
          while (applied < moves.length) {
            var mv = moves[applied] && moves[applied].m;
            if (!mv) return;
            if (mv.pass === 1) {
              if (legal(st, turn).length || !legal(st, 3 - turn).length) return;
              if (sound) ctx.toast(KP.t('oth_pass'));
            } else {
              if (!Number.isInteger(mv.r) || !Number.isInteger(mv.c)) return;
              var n = flips(st, mv.r, mv.c, turn).length;
              if (!n || !apply(st, mv.r, mv.c, turn)) return;
              moved++;
              if (sound) {
                if (KP.sfx) KP.sfx.play('stone');
                vc(turn === mySeat ? 'me' : 'opp', 'flip', ' ×' + n, { ms: 1200 });
              }
            }
            applied++;
            turn = 3 - turn;
          }
          duelNextTurn();
        }
        applied = 0;
        replay(D.moves || [], false);
        if (!over) D.watch(function (moves) { replay(moves, true); });
      }
      paint();
    }
  });
})();
