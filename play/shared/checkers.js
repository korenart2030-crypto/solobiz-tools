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
      for (var d = 0; d < 4; d++) {
        var mr = r + ALL4[d][0], mc = c + ALL4[d][1], tr = r + 2 * ALL4[d][0], tc = c + 2 * ALL4[d][1];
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
      function notePos(mv) {
        var promoted = false;
        for (var i = 0; i < 64; i++) { if (Math.abs(mv.board[i]) === 2 && Math.abs(bd[i]) !== 2) promoted = true; }
        quiet = (mv.caps.length || promoted) ? 0 : quiet + 1;
        var k = posKey(); posCount[k] = (posCount[k] || 0) + 1;
        if (quiet >= 80) { drawGame('40수 무진전 · 40-move rule'); return true; }
        if (posCount[k] >= 3) { drawGame('3회 반복 · threefold repetition'); return true; }
        return false;
      }
      function drawGame(msg) {
        over = true; busy = false;
        if (D) { statusText(KP.t('duelDraw')); D.finish('draw', {}); return; }
        status.textContent = KP.t('drawTitle');
        holder.appendChild(ctx.loseStage({ title: KP.t('drawTitle'), sub: msg || KP.t('drawTitle') }));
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
        var k0 = kingCount(bd);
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
        if (notePos(mv)) { if (D) D.send({ from: mv.from, to: mv.to }), applied++; return; }
        if (D) {
          var oth = -mySide;
          if (!genMoves(bd, oth).length) { duelFinish(mySide); return; }
          side = oth; statusText();
          D.send({ from: mv.from, to: mv.to }); applied++;
          return;
        }
        var opp = genMoves(bd, -1);
        if (!opp.length) { winGame(); return; }
        side = -1; busy = true; statusText();
        __t(function () {
          var ai = aiMove(bd, lv, rnd);
          busy = false;
          if (!ai) { winGame(); return; }
          var capsA = (ai.caps || []).map(function (ci) { return { sq: ci, sign: Math.sign(bd[ci] || 0) }; });
          var k1 = kingCount(bd);
          bd = ai.board; lastMv = ai; paint(); fly(ai);
          if (capsA.length) vc('opp', 'lost', capsA.length > 1 ? ' ×' + capsA.length : '', { clip: 'japatta', ko: true, ms: 1300 });
          if (kingCount(bd) > k1) vc('opp', 'king', '', { ms: 1300 });
          if (capsA.length && trays) capsA.forEach(function (cc) {
            try {
              var cel = board.cells[cc.sq >> 3][cc.sq & 7];
              trays.fly(cel, '<span class="checker ' + (cc.sign > 0 ? 'checker--r' : 'checker--b') + '"></span>', cc.sign < 0 ? 'mine' : 'opp', 'chk');
            } catch (ec) {}
          });
          if (notePos(ai)) return;
          var mine = genMoves(bd, 1);
          if (!mine.length) { loseGame(); return; }
          side = 1; statusText(); paint();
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
        (D.moves || []).forEach(function (it, i) {
          var m = it.m; if (!m) return;
          var sd = i % 2 === 0 ? 1 : -1, mv = findMove(bd, sd, m);
          if (mv) bd = mv.board;
        });
        applied = (D.moves || []).length;
        side = (applied % 2 === 0) ? 1 : -1;
        D.watch(function (moves) {
          if (over) return;
          while (applied < moves.length) {
            var m = moves[applied].m; applied++;
            if (!m) continue;
            var sd = applied % 2 === 1 ? 1 : -1, mv = findMove(bd, sd, m);
            if (mv) { var kcD = kingCount(bd); bd = mv.board; lastMv = mv; if (KP.sfx) KP.sfx.play('piece'); if (mv.caps && mv.caps.length) vc(sd === mySide ? 'me' : 'opp', sd === mySide ? 'capture' : 'lost', mv.caps.length > 1 ? ' ×' + mv.caps.length : '', { clip: 'japatta', ko: true, ms: 1300 }); if (kingCount(bd) > kcD) vc(sd === mySide ? 'me' : 'opp', 'king', '', { ms: 1300 }); }
            paint(); fly(mv);
            var oth = -sd;
            if (!genMoves(bd, oth).length) { sel = -1; myMoves = []; duelFinish(sd); return; }
          }
          sel = -1; myMoves = [];
          side = (applied % 2 === 0) ? 1 : -1;
          paint(); statusText();
        });
        sel = -1; myMoves = [];
        paint(); statusText();
      }
    }
  });
})();
