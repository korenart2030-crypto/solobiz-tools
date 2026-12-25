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
