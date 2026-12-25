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
      var posCount = {}, quiet = 0;
      function posKey() { return bd.join('') + '|' + side; }
      posCount[posKey()] = 1;
      function notePos(captured) {
        quiet = captured ? 0 : quiet + 1;
        var k = posKey(); posCount[k] = (posCount[k] || 0) + 1;
        if (posCount[k] >= 3) { drawGame('반복 국면 3회 · 3-fold repetition'); return true; }
        if (quiet >= 120) { drawGame('120수 무캡처 · no-progress draw'); return true; }
        return false;
      }
      function drawGame(msg) {
        over = true; busy = false;
        if (D) { statusText(KP.t('duelDraw')); paint(); D.finish('draw', {}); return; }
        status.textContent = KP.t('drawTitle');
        holder.appendChild(ctx.loseStage({ title: KP.t('drawTitle'), sub: msg || KP.t('drawTitle') }));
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
        snaps.push({ bd: bd, lastMv: lastMv });
        var capHtml = '';
        if (bd[mv.to]) { var cc0 = board.cells[Math.floor(mv.to / W)][mv.to % W]; capHtml = cc0 ? cc0.innerHTML : ''; }
        var hadCap = !!bd[mv.to];
        bd = applyMove(bd, mv); lastMv = mv; sel = -1; legal = [];
        if (KP.sfx) KP.sfx.play(capHtml ? 'capture' : 'piece');
        paint(); capFx(mv.to, capHtml, side); fly(mv);
        if (hadCap) vc('me', 'capture', '', { clip: 'japatta', ko: true, ms: 1300 });
        if (notePos(hadCap)) { if (D) D.send({ from: mv.from, to: mv.to }), applied++; return; }
        if (D) {
          var oth = mySide === 'r' ? 'b' : 'r';
          if (inCheck(bd, oth)) vc('me', 'check', '', { clip: 'janggun', ko: true, text: KP.t('xqCheck'), ms: 1450 });
          if (!legalMoves(bd, oth).length) { duelFinish(mySide); return; }
          side = oth; statusText();
          D.send({ from: mv.from, to: mv.to }); applied++;
          return;
        }
        if (inCheck(bd, 'b')) vc('me', 'check', '', { clip: 'janggun', ko: true, text: KP.t('xqCheck'), ms: 1450 });
        /* 플레이어가 둔 뒤 흑 차례: 흑에게 합법수가 없으면 체크메이트·스테일메이트 모두 플레이어 승리 */
        if (!legalMoves(bd, 'b').length) { winGame(); return; }
        side = 'b'; busy = true; statusText();
        __t(function () {
          var ai = aiMove(bd, lv, rnd);
          busy = false;
          if (!ai) { winGame(); return; }
          var capAi = '';
          if (bd[ai.to]) { var ca = board.cells[Math.floor(ai.to / W)][ai.to % W]; capAi = ca ? ca.innerHTML : ''; }
          var aiCap = !!bd[ai.to];
          bd = applyMove(bd, ai); lastMv = ai;
          if (KP.sfx) KP.sfx.play(capAi ? 'capture' : 'piece');
          paint(); capFx(ai.to, capAi, 'b'); fly(ai);
          if (aiCap) vc('opp', 'lost', '', { clip: 'japatta', ko: true, ms: 1300 });
          if (notePos(aiCap)) return;
          if (inCheck(bd, 'r')) vc('opp', 'check', '', { clip: 'janggun', ko: true, text: KP.t('xqCheck'), ms: 1450 });
          var mine = legalMoves(bd, 'r');
          if (!mine.length) {
            /* AI가 둔 뒤 홍에게 합법수가 없으면 홍 패배(중국식은 스테일메이트도 패배) */
            loseGame();
            return;
          }
          side = 'r'; statusText(); paint();
        }, 700);
      }
      function undo() {
        if (D || busy || over || !snaps.length) return;
        var s = snaps.pop(); bd = s.bd; lastMv = s.lastMv; sel = -1; legal = [];
        side = 'r'; posCount = {}; posCount[posKey()] = 1; quiet = 0; paint(); statusText();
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
      if (D) {
        (D.moves || []).forEach(function (it) {
          var m = it.m; if (m) { bd = applyMove(bd, { from: m.from, to: m.to }); lastMv = { from: m.from, to: m.to }; }
        });
        applied = (D.moves || []).length;
        side = (applied % 2 === 0) ? 'r' : 'b';
        D.watch(function (moves) {
          if (over) return;
          while (applied < moves.length) {
            var m = moves[applied].m; applied++;
            if (!m) continue;
            bd = applyMove(bd, { from: m.from, to: m.to }); lastMv = { from: m.from, to: m.to };
            if (KP.sfx) KP.sfx.play('piece');
            var pSide = applied % 2 === 0 ? 'r' : 'b', oth = pSide === 'r' ? 'b' : 'r';
            if (inCheck(bd, oth)) vc(pSide === mySide ? 'me' : 'opp', 'check', '', { clip: 'janggun', ko: true, text: KP.t('xqCheck'), ms: 1450 });
            paint();
            if (!legalMoves(bd, oth).length) { sel = -1; legal = []; duelFinish(pSide); return; }
          }
          sel = -1; legal = [];
          side = (applied % 2 === 0) ? 'r' : 'b';
          paint(); statusText();
        });
        side = (applied % 2 === 0) ? 'r' : 'b';
        paint(); statusText();
      }
    }
  });
})();
