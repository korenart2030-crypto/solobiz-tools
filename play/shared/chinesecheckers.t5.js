/* GAMEOK v6(pack3) — 차이니즈체커 (육각 별판 121칸 · 점프 이동 · AI · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var AI_LV = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
  var STAGES = [];
  for (var i = 0; i < 16; i++) STAGES.push({ lv: AI_LV[i] });
  var DIRS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]]; /* 60° 간격 순서 */
  function key(q, r) { return q + ',' + r; }
  function buildBoard() {
    /* 육각별 121칸: 중심 육각(반지름 4, 61칸) + 각 변에 붙은 6개 삼각 캠프(각 10칸) — 큐브 좌표로 정확히 생성 */
    var cells = [], index = {};
    function addCube(x, y) { var q = x, r = y, k = key(q, r); if (index[k] == null) { index[k] = cells.length; cells.push({ q: q, r: r }); } }
    for (var x = -4; x <= 4; x++) for (var y = -4; y <= 4; y++) { var z = -x - y; if (Math.abs(z) <= 4) addCube(x, y); }
    var corners = [];
    for (var a = 0; a < 3; a++) for (var sg = -1; sg <= 1; sg += 2) {
      var camp = [];
      for (var u = 1; u <= 4; u++) for (var v = 1; v <= 4; v++) {
        var kk = u + v; if (kk < 5 || kk > 8) continue;
        var co = [0, 0, 0]; co[a] = sg * kk;
        var others = [0, 1, 2].filter(function (w) { return w !== a; });
        co[others[0]] = -sg * u; co[others[1]] = -sg * v;
        addCube(co[0], co[1]); camp.push(key(co[0], co[1]));
      }
      corners.push(camp);
    }
    corners = corners.map(function (c) { return c.map(function (k) { return index[k]; }); });
    return { cells: cells, index: index, corners: corners };
  }
  var B = buildBoard();
  var NB = B.cells.map(function (c) { return DIRS.map(function (d) { var k = key(c.q + d[0], c.r + d[1]); return B.index[k] != null ? B.index[k] : -1; }); });
  function hexDist(a, b) { var dq = a.q - b.q, dr = a.r - b.r; return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2; }
  function newState() {
    var b = new Array(B.cells.length).fill(0); // 1 me (bottom camp = corners[4]??), 2 ai
    // bottom camp: pick corner with max r
    var camps = B.corners.map(function (c, i) { var sr = 0; c.forEach(function (x) { sr += B.cells[x].r; }); return { i: i, sr: sr }; });
    camps.sort(function (a, b) { return b.sr - a.sr; });
    var myCamp = B.corners[camps[0].i], aiCamp = B.corners[camps[camps.length - 1].i];
    myCamp.forEach(function (x) { b[x] = 1; }); aiCamp.forEach(function (x) { b[x] = 2; });
    return { b: b, myCamp: myCamp, aiCamp: aiCamp, turn: 1 };
  }
  function reachable(b, from) {
    var seen = {}; var out = [];
    // jumps BFS
    var q = [from]; seen[from] = 2;
    while (q.length) {
      var cur = q.shift();
      for (var d = 0; d < 6; d++) {
        var mid = NB[cur][d]; if (mid < 0) continue;
        var land = NB[mid][d]; if (land < 0) continue; /* 점프는 같은 직선 방향으로 착지 */
        if (b[mid] !== 0 && b[land] === 0 && !seen[land]) { seen[land] = 1; out.push(land); q.push(land); }
      }
    }
    // single steps
    for (var s = 0; s < 6; s++) { var n = NB[from][s]; if (n >= 0 && b[n] === 0 && !seen[n]) { seen[n] = 1; out.push(n); } }
    return out;
  }
  function evalFor(st, side) {
    /* side 관점: 내 말이 골인 캠프에 가까울수록 +, 상대 말이 멀수록 +(방해) */
    var bb = st.b, goalMe = side === 2 ? st.myCamp : st.aiCamp, goalOpp = side === 2 ? st.aiCamp : st.myCamp;
    var ds = 0, doo = 0, i, k;
    for (i = 0; i < bb.length; i++) {
      if (bb[i] === side) {
        var bd = 99;
        for (k = 0; k < goalMe.length; k++) { var d = hexDist(B.cells[i], B.cells[goalMe[k]]); if (d < bd) bd = d; }
        ds += bd;
      } else if (bb[i] === 3 - side) {
        var bd2 = 99;
        for (k = 0; k < goalOpp.length; k++) { var d2 = hexDist(B.cells[i], B.cells[goalOpp[k]]); if (d2 < bd2) bd2 = d2; }
        doo += bd2;
      }
    }
    return doo * 0.8 - ds;
  }
  function orderedMoves(st, side, limit) {
    var b = st.b, out = [];
    for (var i = 0; i < b.length; i++) {
      if (b[i] !== side) continue;
      var rs = reachable(b, i);
      for (var k = 0; k < rs.length; k++) {
        var mv = { from: i, to: rs[k] };
        b[i] = 0; b[mv.to] = side; mv.s = evalFor(st, side); b[mv.to] = 0; b[i] = side;
        out.push(mv);
      }
    }
    out.sort(function (a, c) { return c.s - a.s; });
    if (limit && out.length > limit) out.length = limit;
    return out;
  }
  function searchCC(st, side, depth, alpha, beta, side0) {
    var ms = orderedMoves(st, side, depth >= 2 ? 12 : 0);
    if (!ms.length || depth <= 0) return evalFor(st, side0);
    var maximizing = (side === side0);
    var best = maximizing ? -1e9 : 1e9;
    for (var i = 0; i < ms.length; i++) {
      var mv = ms[i], b = st.b;
      var oldFrom = b[mv.from];
      b[mv.from] = 0; b[mv.to] = side;
      var v = searchCC(st, 3 - side, depth - 1, alpha, beta, side0);
      b[mv.from] = oldFrom; b[mv.to] = 0;
      if (maximizing) { if (v > best) best = v; if (best > alpha) alpha = best; }
      else { if (v < best) best = v; if (best < beta) beta = best; }
      if (alpha >= beta) break;
    }
    return best;
  }
  function aiMove(st, lv, rnd, side) {
    side = side || 2;
    var rndf = rnd || function () { return 0.5; };
    /* 2~3수 미니맥스(차단·점프 체인 포함) + 시드 rnd 노이즈(고난도는 0) */
    var depth = lv <= 2 ? 1 : (lv <= 5 ? 1 : 2);   /* 골든 밸런스: 초고수 3수→2수 */
    var cands = orderedMoves(st, side, depth >= 3 ? 14 : 0);
    if (!cands.length) return null;
    var best = null, bestVal = -1e9, b = st.b;
    for (var ci = 0; ci < cands.length; ci++) {
      var m = cands[ci];
      b[m.from] = 0; b[m.to] = side;
      var v = (depth <= 1) ? evalFor(st, side) : searchCC(st, 3 - side, depth - 1, -1e9, 1e9, side);
      b[m.to] = 0; b[m.from] = side;
      var noise = lv <= 2 ? rndf() * 3 : (lv <= 4 ? rndf() * 1.2 : (lv <= 6 ? rndf() * 0.5 : rndf() * 0.5));
      v += noise;
      if (v > bestVal) { bestVal = v; best = m; }
    }
    return best;
  }
  function inCamp(st, side) { /* side의 말이 반대편 골인 캠프를 모두 채웠는지 */
    var camp = side === 'me' ? st.aiCamp : st.myCamp, p = side === 'me' ? 1 : 2;
    for (var i = 0; i < camp.length; i++) if (st.b[camp[i]] !== p) return false;
    return true;
  }
  KP.logic = KP.logic || {};
  KP.logic.chinesecheckers = { STAGES: STAGES, B: B, NB: NB, DIRS: DIRS, newState: newState, reachable: reachable, aiMove: aiMove, hexDist: hexDist, inCamp: inCamp, evalFor: evalFor };

  KP.register('chinesecheckers', {
    titleKey: 'g_chinesecheckers', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], lv = cfg.lv;
      var rnd = KP.rng(68000 + ctx.stage * 167 + 31);
      var S = newState();
      var over = false, busy = false, sel = -1, moves = 0, hintTo = -1;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-cc-status': '1' });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-cc-chip': '1' });
      var msg = KP.v6.msg();
      var W = 340;
      var xs = B.cells.map(function (c) { return c.q + c.r * 0.5; }), ys = B.cells.map(function (c) { return c.r * 0.866; });
      var minx = Math.min.apply(null, xs), maxx = Math.max.apply(null, xs), miny = Math.min.apply(null, ys), maxy = Math.max.apply(null, ys);
      var size = Math.min((W - 8) / (maxx - minx + 1.15), 380 / (maxy - miny + 1.35));
      var board = KP.h('div', { class: 'v6board', 'data-cc-board': '1' });
      board.style.cssText = 'position:relative;width:' + Math.round(W) + 'px;height:' + Math.round(340) + 'px;margin:0 auto;max-width:96vw';
      var cells = [];
      B.cells.forEach(function (c, i) {
        var x = (c.q + c.r * 0.5 - minx + 0.1) * size, y = (c.r * 0.866 - miny + 0.1) * size;
        var b = KP.h('button', { class: 'v6cell', type: 'button', 'data-cc-cell': String(i) });
        b.style.cssText = 'position:absolute;left:' + x.toFixed(1) + 'px;top:' + y.toFixed(1) + 'px;width:' + (size * 0.94).toFixed(1) + 'px;height:' + (size * 0.94).toFixed(1) + 'px;aspect-ratio:auto;border-radius:50%;font-size:' + (size * 0.5).toFixed(0) + 'px';
        b.addEventListener('click', (function (ix) { return function () { click(ix); }; })(i));
        board.appendChild(b); cells.push(b);
      });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(board);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--gold', { 'data-cc-hint': '1' }, function () {
        if (over || busy) return;
        /* 가이드만 표시 — 추천 이동(출발→도착)을 강조하고 이동은 사용자가 한다 */
        var mv = aiMove(S, 8, rnd, 1);
        if (mv) { hintTo = mv.to; sel = mv.from; KP.v6.sfx('gogo'); paint(); KP.v6.setMsg(msg, '💡 ' + KP.t('v6_hint')); }
      }), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() {
        var home = 0;
        for (var k = 0; k < S.aiCamp.length; k++) if (S.b[S.aiCamp[k]] === 1) home++;
        chip.textContent = KP.t('cc_chip', { m: moves, h: home, t: S.aiCamp.length });
        status.textContent = busy ? KP.t('v6_aiTurn') : KP.t('cc_status');
        var hi = {};
        if (sel >= 0) reachable(S.b, sel).forEach(function (x) { hi[x] = 1; });
        for (var i = 0; i < S.b.length; i++) {
          var v = S.b[i];
          cells[i].textContent = v === 1 ? '●' : (v === 2 ? '○' : '');
          cells[i].className = 'v6cell' + (v === 1 ? ' is-done' : (v === 2 ? ' is-dark' : '')) + (i === sel ? ' is-sel' : '') + (hi[i] ? ' is-hit' : '') + (i === hintTo ? ' is-hint' : '');
        }
      }
      function click(i) {
        if (over || busy) return;
        hintTo = -1;
        if (sel >= 0 && i !== sel && S.b[i] === 0 && reachable(S.b, sel).indexOf(i) >= 0) {
          S.b[sel] = 0; S.b[i] = 1; sel = -1; moves++; KP.v6.sfx('piece'); paint();
          if (inCamp(S, 'me')) { finish(true); return; }
          busy = true; paint(); setTimeout(aiFn, 680); return;
        }
        if (S.b[i] === 1) { sel = (sel === i ? -1 : i); KP.v6.sfx('click'); paint(); return; }
        sel = -1; paint();
      }
      function aiFn() {
        if (over) return;
        var mv = aiMove(S, lv, rnd);
        if (mv) { S.b[mv.from] = 0; S.b[mv.to] = 2; KP.v6.sfx('piece'); }
        paint();
        if (inCamp(S, 'ai')) { finish(false); return; }
        busy = false; paint();
      }
      function finish(win) {
        over = true;
        if (win) { status.textContent = KP.t('cc_win'); KP.v6.win(holder, ctx, { title: KP.t('cc_win'), subKey: 'cc_winSub', vars: { lv: 'AI ' + lv }, speak: KP.t('cc_win') }); }
        else { status.textContent = KP.t('v6_loseTitle'); KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'cc_loseSub' }); }
        KP.logic.chinesecheckers.live = { win: !!win, moves: moves };
      }
      paint();
    }
  });
})();
