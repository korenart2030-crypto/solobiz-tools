/* GAMEOK 4탄 — 커넥트 4 (7×6 · 미니맥스 AI 15급~고단 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  /* 2026-12-25 RB-P3-02 — AI 응수 setTimeout 가드: 세션 토큰 + 나가기(onCleanup) 시 전 타이머 해제 (유령 응수 0) */
  var __kpSess = 0;
  /* 2026-12-22 Wave 2 — 피아 방향성 콜아웃(나=아래 · 상대/AI=위) */
  function vc(who, key, extra, opts) { try { if (KP.voice && KP.voice.game) return KP.voice.game(who, key, extra, opts); } catch (e) {} return false; }
  var STAGES = [
    { d: 1, err: 0.52 }, { d: 1, err: 0.42 }, { d: 1, err: 0.30 }, { d: 1, err: 0.15 },
    { d: 2, err: 0.30 }, { d: 2, err: 0.20 }, { d: 2, err: 0.10 }, { d: 2, err: 0.05 },
    { d: 3, err: 0.12 }, { d: 3, err: 0.06 }, { d: 3, err: 0.02 }, { d: 3, err: 0.04 },
    { d: 3, err: 0.04 }, { d: 3, err: 0.03 }, { d: 4, err: 0.03 }, { d: 4, err: 0.02 }
  ];
  var C = 7, R = 6;
  function init() { var g = new Array(C * R); for (var i = 0; i < C * R; i++) g[i] = 0; return { g: g }; }
  function dropRow(g, col) { for (var r = R - 1; r >= 0; r--) if (!g[r * C + col]) return r; return -1; }
  function drop(st, col, p) { var r = dropRow(st.g, col); if (r < 0) return false; st.g[r * C + col] = p; return { r: r, c: col }; }
  function winAt(g, p) {
    var dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
    for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
      if (g[r * C + c] !== p) continue;
      for (var d = 0; d < 4; d++) {
        var cells = [];
        for (var k = 0; k < 4; k++) {
          var rr = r + dirs[d][0] * k, cc = c + dirs[d][1] * k;
          if (rr < 0 || rr >= R || cc < 0 || cc >= C || g[rr * C + cc] !== p) { cells = null; break; }
          cells.push(rr * C + cc);
        }
        if (cells) return cells;
      }
    }
    return null;
  }
  function boardFull(g) { for (var c = 0; c < C; c++) if (!g[c]) return false; return true; }
  /* 2027-01-01 Wave 14 (#123640) — 조기 무승부: 모든 4칸 창이 양쪽 돌로 막혀 이길 수 있는 창이 0개면 즉시 무승부 */
  function isDeadBoard(g) {
    var dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
    for (var p = 1; p <= 2; p++) {
      var opp = 3 - p;
      for (var d = 0; d < 4; d++) for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
        var er = r + dirs[d][0] * 3, ec = c + dirs[d][1] * 3;
        if (er < 0 || er >= R || ec < 0 || ec >= C) continue;
        var blocked = false;
        for (var k = 0; k < 4; k++) if (g[(r + dirs[d][0] * k) * C + (c + dirs[d][1] * k)] === opp) { blocked = true; break; }
        if (!blocked) return false;
      }
    }
    return true;
  }
  var DEAD_DRAW_SUB = {
    ko: '더 이상 4개를 이을 자리가 없어요 — 무승부로 끝나요',
    en: 'No spot can connect four anymore — the game ends in a draw',
    ja: 'もう四つ並べられる場所がないため、引き分けです',
    zh: '已經沒有可以連成四子的位置，這局和棋',
    de: 'Nirgends sind noch vier in einer Reihe möglich – Remis',
    fr: 'Plus aucune case ne permet d’aligner quatre – match nul',
    es: 'Ya no hay ninguna casilla para alinear cuatro – empate'
  };
  function evalWin(g, p) {
    var score = 0, o = 3 - p;
    var win = [0, 0, 0, 0]; /* [3,2,1,0] of p, opp */
    for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
      if (c + 3 < C) score += windowScore(g, [r * C + c, r * C + c + 1, r * C + c + 2, r * C + c + 3], p, o);
      if (r + 3 < R) score += windowScore(g, [r * C + c, (r + 1) * C + c, (r + 2) * C + c, (r + 3) * C + c], p, o);
      if (r + 3 < R && c + 3 < C) score += windowScore(g, [r * C + c, (r + 1) * C + c + 1, (r + 2) * C + c + 2, (r + 3) * C + c + 3], p, o);
      if (r + 3 < R && c - 3 >= 0) score += windowScore(g, [r * C + c, (r + 1) * C + c - 1, (r + 2) * C + c - 2, (r + 3) * C + c - 3], p, o);
    }
    for (var cc = 0; cc < C; cc++) { if (g[(R - 1) * C + cc] === p) score += 4; else if (g[(R - 1) * C + cc] === o) score -= 4; }
    score += (g[3 * C + 3] === p ? 6 : 0) - (g[3 * C + 3] === o ? 6 : 0);
    return score;
  }
  function windowScore(g, idxs, p, o) {
    var mp = 0, mo = 0;
    for (var i = 0; i < 4; i++) { if (g[idxs[i]] === p) mp++; else if (g[idxs[i]] === o) mo++; }
    if (mp && mo) return 0;
    if (mp === 4) return 1000000;
    if (mp === 3) return 120;
    if (mp === 2) return 14;
    if (mp === 1) return 1;
    if (mo === 4) return -1000000;
    if (mo === 3) return -160;
    if (mo === 2) return -16;
    if (mo === 1) return -1;
    return 0;
  }
  var NODES = 0, LIMIT = 150000;
  function minimax(g, depth, alpha, beta, turn, p) {
    NODES++;
    var w = winAt(g, p); if (w) return 900000 + depth * 10;
    var w2 = winAt(g, 3 - p); if (w2) return -900000 - depth * 10;
    if (boardFull(g)) return 0;
    if (depth <= 0 || NODES > LIMIT) return evalWin(g, p);
    var cols = [3, 2, 4, 1, 5, 0, 6];
    if (turn === p) {
      var best = -Infinity;
      for (var i = 0; i < 7; i++) {
        var c = cols[i], r = dropRow(g, c); if (r < 0) continue;
        g[r * C + c] = p;
        var v = minimax(g, depth - 1, alpha, beta, 3 - p, p);
        g[r * C + c] = 0;
        if (v > best) best = v;
        if (best > alpha) alpha = best;
        if (alpha >= beta) break;
      }
      return best === -Infinity ? evalWin(g, p) : best;
    }
    var worst = Infinity;
    for (var j = 0; j < 7; j++) {
      var c2 = cols[j], r2 = dropRow(g, c2); if (r2 < 0) continue;
      g[r2 * C + c2] = 3 - p;
      var v2 = minimax(g, depth - 1, alpha, beta, p, p);
      g[r2 * C + c2] = 0;
      if (v2 < worst) worst = v2;
      if (worst < beta) beta = worst;
      if (alpha >= beta) break;
    }
    return worst === Infinity ? evalWin(g, p) : worst;
  }
  function aiMove(st, stage, rnd) {
    var cfg = STAGES[stage], g = st.g.slice();
    var legal = []; for (var c = 0; c < C; c++) if (dropRow(g, c) >= 0) legal.push(c);
    if (!legal.length) return -1;
    var rr = rnd || Math.random;
    if (cfg.err > 0 && rr() < cfg.err) return legal[Math.floor(rr() * legal.length)];
    NODES = 0; LIMIT = cfg.d >= 5 ? 90000 : 150000;
    var best = legal[0], bestV = -Infinity;
    for (var i = 0; i < legal.length; i++) {
      var col = legal[i], r = dropRow(g, col);
      g[r * C + col] = 2;
      var v = minimax(g, cfg.d - 1, -Infinity, Infinity, 1, 2);
      g[r * C + col] = 0;
      v += (3 - Math.abs(col - 3)) * 0.5;
      
      v += (rr() - 0.5) * 0.15;
      if (v > bestV) { bestV = v; best = col; }
    }
    return best;
  }

  KP.logic = KP.logic || {};
  KP.logic.connect4 = { STAGES: STAGES, COLS: C, ROWS: R, init: init, drop: drop, winAt: winAt, boardFull: boardFull, isDeadBoard: isDeadBoard, aiMove: aiMove, dropRow: dropRow };

  KP.register('connect4', {
    titleKey: 'g_connect4',
    stages: STAGES,
    render: function (root, ctx) {
      /* 2026-12-25 RB-P3-02 — 이 판의 세션 토큰. onCleanup 이 타이머 전부 해제 + 세션 무효화 */
      var __sess = ++__kpSess, __alive = true, __tids = [];
      function __t(fn, ms) { var id = setTimeout(function () { if (!__alive || __sess !== __kpSess) return; fn(); }, ms); __tids.push(id); return id; }
      if (ctx.onCleanup) ctx.onCleanup(function () { __alive = false; for (var i = 0; i < __tids.length; i++) clearTimeout(__tids[i]); __tids.length = 0; });
      var D = ctx.duel || null;
      var big = !!(window.KP.room && KP.room.bigFor && KP.room.bigFor('connect4'));
      var sIdx = big ? 15 : ctx.stage;
      var st = init();
      var rnd = KP.rng(17200 + ctx.stage * 41);
      var over = false, busy = false, turn = 1, mySeat = D ? D.seat : 1, applied = D ? (D.moves || []).length : 0;
      var lvName = D ? KP.t('duelNote') : (KP.stageLabel('connect4', ctx.stage) || '');
      KP.logic.connect4.live = st;
      function deadDrawMsg() { return DEAD_DRAW_SUB[KP.lang] || DEAD_DRAW_SUB.en; }
      var status = KP.h('div', { class: 'statusbar', 'data-c4-status': '1', 'aria-live': 'polite' });
      var gridEl = KP.h('div', { class: 'c4board' });
      gridEl.style.gridTemplateColumns = 'repeat(' + C + ', 1fr)';
      var cells = [];
      for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
        var b = KP.h('button', { class: 'c4cell', type: 'button', 'data-r': String(r), 'data-c': String(c), 'aria-label': 'col ' + (c + 1) });
        b.addEventListener('click', (function (cc) { return function () { onCol(cc); }; })(c));
        gridEl.appendChild(b); cells.push(b);
      }
      var ctrls = KP.h('div', { class: 'ctrls' }, [KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })]);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(gridEl); root.appendChild(ctrls); root.appendChild(holder);

      function paint() {
        for (var i = 0; i < C * R; i++) {
          var v = st.g[i], el = cells[i];
          el.innerHTML = v === 1 ? '<span class="c4disc c4disc--p"></span>' : (v === 2 ? '<span class="c4disc c4disc--a"></span>' : '');
        }
        if (!over) status.textContent = D ? (turn === mySeat ? KP.t('duelMyTurn') : KP.t('duelOppTurn')) : (busy ? KP.t('aiThinking') : KP.t('c4_status', { lv: lvName }));
      }
      function markWin(w) { w.forEach(function (i) { cells[i].classList.add('is-win'); }); }
      /* 한 수 더 두면 바로 이기는 열이 있는지(즉시 승리 위협) */
      function winBoard(g0, p) {
        for (var c = 0; c < C; c++) {
          var r = dropRow(g0, c); if (r < 0) continue;
          g0[r * C + c] = p; var w = winAt(g0, p); g0[r * C + c] = 0;
          if (w) return true;
        }
        return false;
      }
      function duelFinish(winner) {
        over = true; busy = false;
        status.textContent = winner === mySeat ? KP.t('duelYouWin') : (winner === 0 ? KP.t('duelDraw') : KP.t('duelYouLose'));
        paint();
        vc(winner === 0 ? 'me' : (winner === mySeat ? 'me' : 'opp'), winner === 0 ? 'draw' : (winner === mySeat ? 'win' : 'lose'), '', { ms: 1450 });
        D.finish(winner === 0 ? 'draw' : (winner === mySeat ? 'win' : 'loss'), {});
      }
      function onCol(c) {
        if (over || busy) return;
        if (D) {
          if (turn !== mySeat) return;
          var mv = drop(st, c, mySeat); if (!mv) return;
          if (KP.sfx) KP.sfx.play('stone');
          D.send({ c: c }); applied++;
          var w = winAt(st.g, mySeat);
          if (w) { markWin(w); duelFinish(mySeat); return; }
          if (boardFull(st.g)) { duelFinish(0); return; }
          if (isDeadBoard(st.g)) { duelFinish(0); return; }
          turn = 3 - mySeat; paint();
          return;
        }
        if (turn !== 1) return;
        var mv2 = drop(st, c, 1); if (!mv2) return;
        if (KP.sfx) KP.sfx.play('stone');
        paint();
        var w1 = winAt(st.g, 1);
        if (w1) { over = true; markWin(w1); status.textContent = KP.t('c4_win'); if (KP.sfx) KP.sfx.play('win'); holder.appendChild(ctx.clearStage({ title: KP.t('c4_win'), sub: KP.t('c4_winSub', { lv: lvName }), stars: '★★★' })); vc('me', 'win', '', { ms: 1500 }); return; }
        if (isDeadBoard(st.g)) { over = true; status.textContent = KP.t('c4_drawTitle'); holder.appendChild(ctx.draw({ title: KP.t('c4_drawTitle'), sub: deadDrawMsg() })); vc('me', 'draw', '', { ms: 1400 }); return; }
        if (winBoard(st.g, 1)) vc('me', 'oneaway', '', { ms: 1250 });
        turn = 2; busy = true; status.textContent = KP.t('aiThinking');
        __t(aiTurn, 700);
      }
      function aiTurn() {
        if (over) return;
        var col = aiMove(st, sIdx, rnd);
        if (col >= 0) { drop(st, col, 2); if (KP.sfx) KP.sfx.play('stone'); }
        turn = 1; busy = false; paint(); check();
      }
      function check() {
        var w1 = winAt(st.g, 1); if (w1) { over = true; markWin(w1); status.textContent = KP.t('c4_win'); if (KP.sfx) KP.sfx.play('win'); holder.appendChild(ctx.clearStage({ title: KP.t('c4_win'), sub: KP.t('c4_winSub', { lv: lvName }), stars: '★★★' })); vc('me', 'win', '', { ms: 1500 }); return; }
        var w2 = winAt(st.g, 2); if (w2) { over = true; markWin(w2); status.textContent = KP.t('loseTitle'); holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('c4_loseSub') })); vc('opp', 'lose', '', { ms: 1500 }); return; }
        if (boardFull(st.g)) { over = true; status.textContent = KP.t('c4_drawTitle'); holder.appendChild(ctx.draw({ title: KP.t('c4_drawTitle'), sub: KP.t('c4_drawSub') })); vc('me', 'draw', '', { ms: 1400 }); return; }
        if (isDeadBoard(st.g)) { over = true; status.textContent = KP.t('c4_drawTitle'); holder.appendChild(ctx.draw({ title: KP.t('c4_drawTitle'), sub: deadDrawMsg() })); vc('me', 'draw', '', { ms: 1400 }); return; }
        if (winBoard(st.g, 2)) vc('opp', 'threat', '', { ms: 1350 });
      }
      if (D) {
        function replay(moves, sound) {
          if (over || !__alive) return;
          while (applied < moves.length) {
            var mv = moves[applied] && moves[applied].m;
            if (!mv || !Number.isInteger(mv.c) || mv.c < 0 || mv.c >= C || !drop(st, mv.c, turn)) return;
            applied++;
            if (sound && KP.sfx) KP.sfx.play('stone');
            var w = winAt(st.g, turn);
            if (w) { markWin(w); duelFinish(turn); return; }
            if (boardFull(st.g)) { duelFinish(0); return; }
            if (isDeadBoard(st.g)) { duelFinish(0); return; }
            turn = 3 - turn;
          }
          paint();
        }
        applied = 0;
        replay(D.moves || [], false);
        if (!over) D.watch(function (moves) { replay(moves, true); });
      }
      paint();
    }
  });
})();
