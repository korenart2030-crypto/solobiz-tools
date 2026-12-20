/* KORENART PLAY — 입문 바둑/入門囲碁 (9×9 · 13×13, 급수별 AI, 중국식 계가) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGES = [
    { b: 9, lv: 0 }, { b: 9, lv: 1 }, { b: 13, lv: 1 },
    { b: 9, lv: 2 }, { b: 13, lv: 2 }, { b: 13, lv: 3 }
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
    var mid = (b - 1) / 2;
    if (!any) {
      if (b === 9) return [[4, 4], [2, 2], [2, 6], [6, 2], [6, 6]];
      return [[6, 6], [3, 3], [3, 9], [9, 3], [9, 9]];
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
  function scoreFor(bd, b, r, c, moveNum, p) {
    var res = simulate(bd, b, r, c, p);
    if (!res) return null;
    var s = res.captured * 18 + (res.captured ? 6 : 0);
    var adjOwn = 0, adjOpp = 0, nb = neighbors(b, r, c), k;
    var saveBonus = 0, atariBonus = 0, oppAtari = 0;
    var opp = 3 - p;
    for (k = 0; k < nb.length; k++) {
      var v = bd[nb[k][0] * b + nb[k][1]];
      if (v === p) adjOwn++;
      else if (v === opp) {
        adjOpp++;
        var g1 = group(bd, b, nb[k][0], nb[k][1]);
        if (g1.libCount === 1) atariBonus += 10 + g1.stones.length * 2;
        else if (g1.libCount === 2) oppAtari += 4;
      }
    }
    s += adjOwn * 2.2 + adjOpp * 1.6;
    for (k = 0; k < nb.length; k++) {
      if (bd[nb[k][0] * b + nb[k][1]] === p) {
        var g2 = group(bd, b, nb[k][0], nb[k][1]);
        if (g2.libCount === 1) {
          if (res.ownLibs >= 2) saveBonus += 12 + g2.stones.length * 3;
          else if (res.captured) saveBonus += 4;
        }
      }
    }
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
  function aiMove(bd, b, lv, rnd, hashTwoAgo, moveNum, prevPass) {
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
    if (lv === 0) {
      var n0 = Math.min(list.length, 5 + Math.floor(rnd() * 5));
      var p0 = list[Math.floor(rnd() * n0)];
      return { r: p0.r, c: p0.c };
    }
    if (lv === 1) {
      var n1 = Math.min(list.length, 2 + Math.floor(rnd() * 3));
      var p1 = list[Math.floor(rnd() * n1)];
      return { r: p1.r, c: p1.c };
    }
    if (lv === 2) {
      var n2 = Math.min(list.length, 1 + Math.floor(rnd() * 2));
      var p2 = list[Math.floor(rnd() * n2)];
      return { r: p2.r, c: p2.c };
    }
    var top = list.slice(0, 4), bestNet = -Infinity, pick = top[0];
    for (var t = 0; t < top.length; t++) {
      var cand = top[t];
      var threat = oppThreat(cand.nb, b);
      var net = cand.score - threat * 0.75;
      if (net > bestNet) { bestNet = net; pick = cand; }
    }
    return { r: pick.r, c: pick.c };
  }

  function areaScore(bd, b) {
    var seen = new Array(b * b), black = 0, white = 0, i;
    for (i = 0; i < b * b; i++) seen[i] = 0;
    for (i = 0; i < b * b; i++) { if (bd[i] === 1) black++; else if (bd[i] === 2) white++; }
    for (var r = 0; r < b; r++) for (var c = 0; c < b; c++) {
      var idx = r * b + c;
      if (bd[idx] !== 0 || seen[idx]) continue;
      var stack = [[r, c]], region = [], touch1 = false, touch2 = false;
      seen[idx] = 1;
      while (stack.length) {
        var cur = stack.pop(); region.push(cur);
        var nb = neighbors(b, cur[0], cur[1]);
        for (var k = 0; k < nb.length; k++) {
          var rr = nb[k][0], cc = nb[k][1], v = bd[rr * b + cc];
          if (v === 0 && !seen[rr * b + cc]) { seen[rr * b + cc] = 1; stack.push([rr, cc]); }
          else if (v === 1) touch1 = true;
          else if (v === 2) touch2 = true;
        }
      }
      if (touch1 && !touch2) black += region.length;
      else if (touch2 && !touch1) white += region.length;
    }
    return { black: black, white: white };
  }

  KP.logic = KP.logic || {};
  KP.logic.go = { group: group, simulate: simulate, areaScore: areaScore, aiMove: aiMove, isOwnEye: isOwnEye };

  KP.register('go', {
    titleKey: 'g_go',
    stages: STAGES,
    levelKeys: ['lv0', 'lv1', 'lv2', 'lv3'],
    levelStages: [0, 1, 3, 5],
    render: function (root, ctx) {
      var st = STAGES[ctx.stage], b = st.b, lv = st.lv;
      var komi = b === 9 ? 5.5 : 6.5;
      var rnd = KP.rng(7103 + ctx.stage * 97);
      var bd = []; for (var z = 0; z < b * b; z++) bd.push(0);
      var turn = 1, over = false, busy = false, moveNum = 0, passes = 0;
      var hashes = [hashOf(bd)];
      var snaps = [];

      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      var holder = KP.h('div');
      var board = KP.board({ cols: b, onCell: onCell });
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-pass': '1', onclick: humanPass, text: KP.t('goPass') }),
        KP.h('button', { class: 'btn btn--gold', type: 'button', 'data-kn-score': '1', onclick: endGame, text: KP.t('goScoreBtn') }),
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-undo': '1', onclick: undo, text: KP.t('undo') }),
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status);
      root.appendChild(board.wrap);
      root.appendChild(ctrls);
      root.appendChild(holder);
      paint();
      updateStatus();

      function paint() {
        for (var r = 0; r < b; r++) for (var c = 0; c < b; c++) {
          var cell = board.cells[r][c], v = bd[r * b + c];
          KP.clear(cell);
          if (v === 1) cell.appendChild(KP.h('span', { class: 'stone stone--b' }));
          else if (v === 2) cell.appendChild(KP.h('span', { class: 'stone stone--w' }));
        }
      }
      function updateStatus(extra) {
        if (over) { status.textContent = extra || ''; return; }
        if (turn === 1) status.textContent = KP.t('goTurn', { n: b, lv: KP.t('lv' + lv) });
        else status.textContent = KP.t('aiThinking');
      }
      function snap() {
        snaps.push({ bd: bd.slice(), hashes: hashes.slice(), moveNum: moveNum, passes: passes });
        if (snaps.length > 60) snaps.shift();
      }
      function doMove(r, c, p) {
        var sim = simulate(bd, b, r, c, p);
        if (!sim) return false;
        bd = sim.nb; hashes.push(sim.hash); moveNum++; passes = 0;
        paint();
        return true;
      }
      function onCell(r, c) {
        if (over || busy || turn !== 1 || bd[r * b + c]) return;
        var sim = simulate(bd, b, r, c, 1);
        if (!sim || (hashes.length >= 2 && sim.hash === hashes[hashes.length - 2])) { ctx.toast(KP.t('goIllegal')); return; }
        snap();
        doMove(r, c, 1);
        turn = 2; busy = true; updateStatus();
        setTimeout(aiTurn, 220);
      }
      function humanPass() {
        if (over || busy || turn !== 1) return;
        snap();
        passes++; turn = 2; busy = true; updateStatus();
        if (passes >= 2) { endGame(); return; }
        setTimeout(aiTurn, 180);
      }
      function aiTurn() {
        if (over) return;
        var mv = aiMove(bd, b, lv, rnd, hashes[hashes.length - 2] || null, moveNum, passes > 0);
        busy = false;
        if (mv.pass) {
          passes++;
          if (passes >= 2) { endGame(); return; }
          turn = 1; updateStatus(KP.t('goAiPassed')); return;
        }
        doMove(mv.r, mv.c, 2);
        turn = 1; updateStatus();
      }
      function undo() {
        if (busy || over || !snaps.length) return;
        var s = snaps.pop();
        bd = s.bd; hashes = s.hashes; moveNum = s.moveNum; passes = s.passes;
        turn = 1; paint(); updateStatus();
      }
      function endGame() {
        if (over) return;
        over = true; busy = false;
        var sc = areaScore(bd, b), w = sc.white + komi;
        var iWin = sc.black > w;
        var scoreTxt = KP.t('goScoreLine', { b: sc.black, w: w.toFixed(1), k: komi });
        if (iWin) {
          updateStatus(KP.t('goWin'));
          holder.appendChild(ctx.clearStage({ title: KP.t('goWin'), sub: scoreTxt, stars: '★★★' }));
        } else {
          updateStatus(KP.t('loseTitle'));
          holder.appendChild(KP.h('div', { class: 'result' }, [
            KP.h('h3', { text: KP.t('loseTitle') }),
            KP.h('p', { text: scoreTxt }),
            KP.h('div', { class: 'ctrls' }, KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-kn-again': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') }))
          ]));
        }
      }
    }
  });
})();
