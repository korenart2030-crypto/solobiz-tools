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
