/* KORENART PLAY — 한국 장기 (9×10 · 楚/漢 · 15급~1급 → 초단·고단 16단계 · 급수별 AI) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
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
    R: '차', H: '마', E: '상', A: '사', K: '초', C: '포', P: '병',
    r: '차', h: '마', e: '상', a: '사', k: '한', c: '포', p: '졸'
  };
  var DEPTH = [0, 1, 1, 2, 2, 2, 2, 3, 3];

  function initBoard() {
    var rows = [
      'rheakaehr', '.........', '.c.....c.', 'p.p.p.p.p', '.........',
      '.........', 'P.P.P.P.P', '.C.....C.', '.........', 'RHEAKAEHR'
    ];
    var bd = [];
    for (var r = 0; r < H; r++) for (var c = 0; c < W; c++) { var ch = rows[r][c]; bd.push(ch === '.' ? '' : ch); }
    return bd;
  }
  function sideOf(p) { return p ? (p === p.toUpperCase() ? 'p' : 'a') : ''; }
  function inPalace(r, c, side) { return c >= 3 && c <= 5 && (side === 'p' ? (r >= 7 && r <= 9) : (r >= 0 && r <= 2)); }
  function inOwnHalf(r, side) { return side === 'p' ? r >= 5 : r <= 4; }
  function crossedRiver(r, side) { return side === 'p' ? r <= 4 : r >= 5; }
  function isOwn(p, side) { return p && sideOf(p) === side; }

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
      } else if (t === 'H') {
        /* 한국 장기는 馬에 다리 막힘이 없다 */
        var hd = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
        for (var h = 0; h < 8; h++) push(r + hd[h][0], c + hd[h][1]);
      } else if (t === 'E') {
        var ed = [[-2, -3], [-2, 3], [2, -3], [2, 3], [-3, -2], [-3, 2], [3, -2], [3, 2]];
        for (var e = 0; e < 8; e++) {
          var dr = ed[e][0], dc = ed[e][1], rr2 = r + dr, cc2 = c + dc;
          if (rr2 < 0 || rr2 >= H || cc2 < 0 || cc2 >= W) continue;
          if (!inOwnHalf(rr2, side)) continue;               /* 象은 강을 넘지 못한다 */
          var sr = dr > 0 ? 1 : -1, sc = dc > 0 ? 1 : -1;
          var m1r = r + sr, m1c = c + sc;
          if (bd[m1r * W + m1c]) continue;
          var m2r = Math.abs(dr) === 2 ? r + sr : r + sr * 2;
          var m2c = Math.abs(dc) === 2 ? c + sc : c + sc * 2;
          if (bd[m2r * W + m2c]) continue;
          push(rr2, cc2);
        }
      } else if (t === 'A') {
        var ad = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
        for (var a = 0; a < 4; a++) {
          var ar = r + ad[a][0], ac = c + ad[a][1];
          if (inPalace(ar, ac, side)) push(ar, ac);
        }
      } else if (t === 'K') {
        var kd = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]];
        for (var k = 0; k < 8; k++) {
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
      } else if (t === 'P') {
        var fwd = side === 'p' ? -1 : 1;
        push(r + fwd, c);
        if (crossedRiver(r, side)) { push(r, c - 1); push(r, c + 1); }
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
    if (facingKings(bd)) return true;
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
      if (t === 'h' || t === 'r' || t === 'c') v += (4 - Math.abs(c - 4));
      if (t === 'e' || t === 'a') v += inPalace(r, c, sd) || inOwnHalf(r, sd) ? 2 : 0;
      s += sd === 'p' ? v : -v;
    }
    return s;
  }
  function search(bd, side, depth, alpha, beta) {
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
    var noise = lv <= 2 ? 22 : (lv <= 4 ? 10 : (lv <= 6 ? 4 : 0));
    var scored = ms.map(function (mv) {
      var sc = search(applyMove(bd, mv), 'p', depth - 1, -Infinity, Infinity);
      return { mv: mv, sc: sc + (rnd ? (rnd() - 0.5) * noise : 0) };
    });
    scored.sort(function (a, b) { return a.sc - b.sc; });
    if (lv <= 2) return scored[Math.min(scored.length - 1, Math.floor((rnd ? rnd() : 0) * Math.min(2, scored.length)))].mv;
    return scored[0].mv;
  }

  KP.logic = KP.logic || {};
  KP.logic.janggi = { initBoard: initBoard, genPseudo: genPseudo, legalMoves: legalMoves, applyMove: applyMove, inCheck: inCheck, evalBoard: evalBoard, aiMove: aiMove, STAGES: STAGES, W: W, H: H };

  KP.register('janggi', {
    titleKey: 'g_janggi',
    stages: STAGES,
    render: function (root, ctx) {
      var D = ctx.duel || null;
      var st = STAGES[ctx.stage], lv = st.lv;
      if (window.KP.room && KP.room.bigFor && KP.room.bigFor('janggi')) lv = 8;
      var mySide = D ? (D.seat === 1 ? 'p' : 'a') : 'p', applied = D ? (D.moves || []).length : 0;
      var stName = D ? KP.t('duelNote') : (KP.stageName('janggi', ctx.stage) || KP.t('lv' + lv));
      var rnd = KP.rng(6701 + ctx.stage * 53);
      var bd = initBoard(), turn = 'p', over = false, busy = false, sel = -1, myMoves = [];
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      var holder = KP.h('div');
      var board = KP.board({ cols: W, rows: H, cls: 'board--janggi', onCell: onCell });
      if (KP.art && KP.art.applyBoardBg) KP.art.applyBoardBg(board.el, 'janggi');
      for (var rr = 0; rr < H; rr++) for (var cc = 0; cc < W; cc++) {
        var cell = board.cells[rr][cc];
        cell.classList.add('jgcell');
        if (rr === 4 || rr === 5) cell.classList.add('jgcell--river');
      }
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status);
      root.appendChild(board.wrap);
      root.appendChild(ctrls);
      root.appendChild(holder);
      paint(); statusText();

      function paint() {
        for (var i = 0; i < W * H; i++) {
          var r = Math.floor(i / W), c = i % W, cell = board.cells[r][c], p = bd[i];
          KP.clear(cell);
          cell.classList.remove('is-sel', 'is-move', 'is-cap');
          if (p) cell.innerHTML = (KP.art && KP.art.janggiPiece) ? KP.art.janggiPiece(p, sideOf(p) === 'p' ? 'p' : 'a') : (GLYPH[p] || p);
        }
        if (sel >= 0) {
          var s = board.cells[Math.floor(sel / W)][sel % W]; if (s) s.classList.add('is-sel');
          for (var j = 0; j < myMoves.length; j++) {
            if (myMoves[j].from !== sel) continue;
            var tgt = myMoves[j].to, tc = board.cells[Math.floor(tgt / W)][tgt % W];
            tc.classList.add(bd[tgt] ? 'is-cap' : 'is-move');
          }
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
      function play(mv) {
        bd = applyMove(bd, mv); sel = -1; myMoves = [];
        if (KP.sfx) KP.sfx.play('piece');
        paint();
        if (D) {
          var o = other(mySide);
          if (inCheck(bd, o) && KP.act) KP.act.show('☝️', '장군!', { sfx: 'gogo', speak: '장군!' });
          var oppM = legalMoves(bd, o);
          if (!oppM.length || kingSq(bd, o) < 0) { duelFinish(mySide); return; }
          turn = o; statusText();
          D.send({ from: mv.from, to: mv.to }); applied++;
          return;
        }
        if (inCheck(bd, 'a') && KP.act) KP.act.show('☝️', '장군!', { sfx: 'gogo', speak: '장군!' });
        var opp = legalMoves(bd, 'a');
        if (!opp.length || kingSq(bd, 'a') < 0) { winGame(); return; }
        turn = 'a'; busy = true; statusText();
        setTimeout(function () {
          var ai = aiMove(bd, lv, rnd);
          busy = false;
          if (!ai) { winGame(); return; }
          bd = applyMove(bd, ai); paint();
          if (KP.sfx) KP.sfx.play('piece');
          if (inCheck(bd, 'p') && KP.act) KP.act.show('☝️', '장군!', { sfx: 'gogo', speak: '장군!' });
          var mine = legalMoves(bd, 'p');
          if (!mine.length || kingSq(bd, 'p') < 0) { loseGame(); return; }
          turn = 'p'; statusText();
        }, 220);
      }
      function winGame() {
        over = true; busy = false; statusText(KP.t('jgWin'));
        holder.appendChild(ctx.clearStage({ title: KP.t('jgWin'), sub: KP.t('jgWinSub', { lv: stName }), stars: '★★★' }));
      }
      function loseGame() {
        over = true; busy = false; statusText(KP.t('jgLoseTitle'));
        holder.appendChild(ctx.loseStage({ title: KP.t('jgLoseTitle'), sub: KP.t('jgLoseSub') }));
      }
      if (D) {
        (D.moves || []).forEach(function (it, i) {
          var mv = it.m; if (!mv) return;
          bd = applyMove(bd, { from: mv.from, to: mv.to });
        });
        applied = (D.moves || []).length;
        D.watch(function (moves) {
          if (over) return;
          while (applied < moves.length) {
            var mv = moves[applied].m; applied++;
            if (!mv) continue;
            bd = applyMove(bd, { from: mv.from, to: mv.to });
            if (KP.sfx) KP.sfx.play('piece');
            var pSide = applied % 2 === 0 ? 'p' : 'a';
            if (inCheck(bd, other(pSide)) && KP.act) KP.act.show('☝️', '장군!', { sfx: 'gogo', speak: '장군!' });
            var nm = legalMoves(bd, other(pSide));
            paint();
            if (!nm.length || kingSq(bd, other(pSide)) < 0) { sel = -1; myMoves = []; duelFinish(pSide); return; }
          }
          sel = -1; myMoves = [];
          turn = (applied % 2 === 0) ? 'p' : 'a';
          paint(); statusText();
        });
        turn = (applied % 2 === 0) ? 'p' : 'a';
        paint(); statusText();
      }
    }
  });
})();
