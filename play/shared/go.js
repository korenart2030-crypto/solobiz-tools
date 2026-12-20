/* KORENART PLAY — 바둑 (18급~1급 → 아마 1단~5단 · 22단계 · 정석/사활/끝내기 패턴 + 몬테카를로 수읽기) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  /* 22단계: 초급 18급~12급(5×5·9×9) → 중급 10급~5급(9×9·13×13) → 고급 4급~1급(13×13·19×19) → 최고난도 아마 1단~5단(19×19) */
  var STAGES = [
    { b: 5, lv: 0, ro: 0, ms: 0 }, { b: 5, lv: 0, ro: 0, ms: 0 }, { b: 5, lv: 1, ro: 0, ms: 0 },
    { b: 9, lv: 1, ro: 0, ms: 0 }, { b: 9, lv: 1, ro: 0, ms: 0 }, { b: 9, lv: 2, ro: 0, ms: 0 }, { b: 9, lv: 2, ro: 0, ms: 0 },
    { b: 9, lv: 3, ro: 2, ms: 0 }, { b: 9, lv: 3, ro: 4, ms: 0 }, { b: 9, lv: 4, ro: 6, ms: 0 },
    { b: 13, lv: 4, ro: 8, ms: 0 }, { b: 13, lv: 5, ro: 10, ms: 0 }, { b: 13, lv: 5, ro: 12, ms: 0 },
    { b: 13, lv: 6, ro: 14, ms: 0 }, { b: 13, lv: 6, ro: 16, ms: 0 },
    { b: 19, lv: 7, ro: 20, ms: 100 }, { b: 19, lv: 7, ro: 24, ms: 120 },
    { b: 19, lv: 8, ro: 28, ms: 140 }, { b: 19, lv: 8, ro: 32, ms: 160 },
    { b: 19, lv: 9, ro: 38, ms: 180 }, { b: 19, lv: 9, ro: 44, ms: 200 },
    { b: 19, lv: 10, ro: 56, ms: 240 }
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
    if (!any) {
      if (b === 5) return [[2, 2], [1, 1], [1, 3], [3, 1], [3, 3]];
      if (b === 9) return [[4, 4], [2, 2], [2, 6], [6, 2], [6, 6], [2, 4], [4, 2], [6, 4], [4, 6]];
      return [[3, 3], [3, 15], [15, 3], [15, 15], [3, 9], [9, 3], [9, 15], [15, 9], [9, 9], [6, 6], [6, 12], [12, 6], [12, 12]];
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
    if (moveNum >= 12) return 0;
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
    var nb = bd.slice(), turn = 1, passes = 0, r;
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
        nb = sim.nb; turn = 3 - turn; passes = 0; played = true;
        break;
      }
      if (!played) { passes++; if (passes >= 2) break; turn = 3 - turn; }
    }
    var sc = areaScore(nb, b);
    return (sc.white + komi) > sc.black;   /* white = AI(2) 승리 여부 */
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
      var topK = Math.min(list.length, lv >= 8 ? 6 : 4), bestNet = -Infinity, pick5 = best;
      for (var t = 0; t < topK; t++) {
        var cand = list[t];
        var threat = lv >= 8 ? oppThreat(cand.nb, b) : oppThreat(cand.nb, b);
        var net = cand.score - threat * (lv >= 8 ? 0.9 : 0.75);
        if (net > bestNet) { bestNet = net; pick5 = cand; }
      }
      best = pick5;
      list = [best].concat(list.filter(function (x) { return x !== best; }));
    }
    /* 몬테카를로 수읽기: 상위 후보에 롤아웃을 나눠 승률을 반영 (단계별 ro·시간 상한) */
    if (ro > 0) {
      var k = Math.min(list.length, lv >= 8 ? 3 : 2);
      var per = Math.max(1, Math.round(ro / k));
      var komi = b === 9 ? 5.5 : (b === 13 ? 6.5 : 7.5);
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
    } else if (lv === 0) {
      var n0 = Math.min(list.length, 5 + Math.floor(rnd() * 5));
      return { r: list[Math.floor(rnd() * n0)].r, c: list[Math.floor(rnd() * n0)].c };
    } else if (lv === 1) {
      var n1 = Math.min(list.length, 2 + Math.floor(rnd() * 3));
      return { r: list[Math.floor(rnd() * n1)].r, c: list[Math.floor(rnd() * n1)].c };
    } else if (lv === 2) {
      var n2 = Math.min(list.length, 1 + Math.floor(rnd() * 2));
      return { r: list[Math.floor(rnd() * n2)].r, c: list[Math.floor(rnd() * n2)].c };
    } else if (lv <= 4) {
      var n3 = Math.min(list.length, 1 + Math.floor(rnd() * 2));
      return { r: list[Math.floor(rnd() * n3)].r, c: list[Math.floor(rnd() * n3)].c };
    }
    return { r: best.r, c: best.c };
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
  KP.logic.go = { group: group, simulate: simulate, areaScore: areaScore, aiMove: aiMove, isOwnEye: isOwnEye, scoreFor: scoreFor, playout: playout, STAGES: STAGES };

  KP.register('go', {
    titleKey: 'g_go',
    stages: STAGES,
    render: function (root, ctx) {
      var D = ctx.duel || null;
      var st = STAGES[ctx.stage], b = st.b, lv = st.lv;
      var big = !!(window.KP.room && KP.room.bigFor && KP.room.bigFor('go'));
      if (big) { lv = 9; st = Object.assign({}, st, { lv: 9, ro: Math.max(st.ro || 0, 18), ms: Math.max(st.ms || 0, 120) }); }
      var mySeat = D ? D.seat : 1, applied = D ? (D.moves || []).length : 0;
      var komi = b === 9 ? 5.5 : (b === 13 ? 6.5 : 7.5);
      var rnd = KP.rng(7103 + ctx.stage * 97);
      var bd = []; for (var z = 0; z < b * b; z++) bd.push(0);
      var turn = 1, over = false, busy = false, moveNum = 0, passes = 0;
      var hashes = [hashOf(bd)];
      var snaps = [];
      var stName = D ? KP.t('duelNote') : (KP.stageLabel('go', ctx.stage) || KP.t('lv' + lv));

      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      var holder = KP.h('div');
      var board = KP.intersectBoard({ cols: b, cls: 'board--go', onCell: onCell });
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-pass': '1', onclick: humanPass, text: KP.t('goPass') }),
        KP.h('button', { class: 'btn btn--gold', type: 'button', 'data-kn-score': '1', onclick: endGame, text: KP.t('goScoreBtn') }),
        D ? null : KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-undo': '1', onclick: undo, text: KP.t('undo') }),
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ].filter(Boolean));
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
        if (D) { status.textContent = (turn === mySeat) ? KP.t('duelMyTurn') : KP.t('duelOppTurn'); return; }
        if (turn === 1) status.textContent = KP.t('goTurn', { n: b, lv: stName });
        else status.textContent = KP.t('aiThinking');
      }
      function duelCount() {
        if (over) return;
        over = true; busy = false;
        var sc = areaScore(bd, b), w = sc.white + komi, winnerSeat = sc.black > w ? 1 : 2;
        var scoreTxt = KP.t('goScoreLine', { b: sc.black, w: w.toFixed(1), k: komi });
        status.textContent = winnerSeat === mySeat ? KP.t('goWin') : KP.t('loseTitle');
        D.finish(winnerSeat === mySeat ? 'win' : 'loss', {});
        var holder2 = holder;
        holder2.appendChild(KP.h('p', { class: 'v5hint', text: scoreTxt }));
      }
      function snap() {
        snaps.push({ bd: bd.slice(), hashes: hashes.slice(), moveNum: moveNum, passes: passes });
        if (snaps.length > 60) snaps.shift();
      }
      function doMove(r, c, p) {
        var sim = simulate(bd, b, r, c, p);
        if (!sim) return false;
        bd = sim.nb; hashes.push(sim.hash); moveNum++; passes = 0;
        if (KP.sfx) KP.sfx.play('stone');
        paint();
        return true;
      }
      function onCell(r, c) {
        if (over || busy) return;
        if (D ? (turn !== mySeat || bd[r * b + c]) : (turn !== 1 || bd[r * b + c])) return;
        var p = D ? mySeat : 1;
        var sim = simulate(bd, b, r, c, p);
        if (!sim || (hashes.length >= 2 && sim.hash === hashes[hashes.length - 2])) { ctx.toast(KP.t('goIllegal')); return; }
        if (D) {
          doMove(r, c, p);
          turn = 3 - p; updateStatus();
          D.send({ r: r, c: c }); applied++;
          return;
        }
        snap();
        doMove(r, c, 1);
        turn = 2; busy = true; updateStatus();
        setTimeout(aiTurn, 220);
      }
      function humanPass() {
        if (over || busy) return;
        if (D) {
          if (turn !== mySeat) return;
          passes++; turn = 3 - mySeat; updateStatus();
          D.send({ pass: 1 }); applied++;
          if (passes >= 2) duelCount();
          return;
        }
        if (turn !== 1) return;
        snap();
        passes++; turn = 2; busy = true; updateStatus();
        if (passes >= 2) { endGame(); return; }
        setTimeout(aiTurn, 180);
      }
      function aiTurn() {
        if (over) return;
        var mv = aiMove(bd, b, lv, rnd, hashes[hashes.length - 2] || null, moveNum, passes > 0, st);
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
        if (D) { var sc0 = areaScore(bd, b), w0 = sc0.white + komi, win0 = sc0.black > w0 ? 1 : 2;
          over = true; busy = false; status.textContent = win0 === mySeat ? KP.t('goWin') : KP.t('loseTitle');
          holder.appendChild(KP.h('p', { class: 'v5hint', text: KP.t('goScoreLine', { b: sc0.black, w: w0.toFixed(1), k: komi }) }));
          D.finish(win0 === mySeat ? 'win' : 'loss', {}); D.send({ score: 1 }); applied++; return; }
        over = true; busy = false;
        var sc = areaScore(bd, b), w = sc.white + komi;
        var iWin = sc.black > w;
        var scoreTxt = KP.t('goScoreLine', { b: sc.black, w: w.toFixed(1), k: komi });
        if (iWin) {
          updateStatus(KP.t('goWin'));
          holder.appendChild(ctx.clearStage({ title: KP.t('goWin'), sub: scoreTxt, stars: '★★★' }));
        } else {
          updateStatus(KP.t('loseTitle'));
          holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: scoreTxt }));
        }
      }
      if (D) {
        var applyDuelMove = function (m, seat) {
          if (over || !m) return;
          if (m.pass) { passes++; return; }
          if (m.score) { duelCountFrom(seat); return; }
          var sim = simulate(bd, b, m.r, m.c, seat);
          if (sim) { bd = sim.nb; hashes.push(sim.hash); moveNum++; passes = 0; paint(); if (KP.sfx) KP.sfx.play('stone'); }
        };
        var duelCountFrom = function () {
          if (over) return;
          over = true; busy = false;
          var sc = areaScore(bd, b), w = sc.white + komi, winnerSeat = sc.black > w ? 1 : 2;
          status.textContent = winnerSeat === mySeat ? KP.t('goWin') : KP.t('loseTitle');
          holder.appendChild(KP.h('p', { class: 'v5hint', text: KP.t('goScoreLine', { b: sc.black, w: w.toFixed(1), k: komi }) }));
          D.finish(winnerSeat === mySeat ? 'win' : 'loss', {});
        };
        (D.moves || []).forEach(function (it, i) {
          applyDuelMove(it.m, i % 2 === 0 ? 1 : 2);
        });
        applied = (D.moves || []).length;
        turn = (applied % 2 === 0) ? 1 : 2;
        D.watch(function (moves) {
          if (over) return;
          while (applied < moves.length) {
            var m = moves[applied].m; applied++;
            applyDuelMove(m, applied % 2 === 1 ? 1 : 2);
            if (over) return;
          }
          if (passes >= 2) { duelCountFrom(); return; }
          turn = (applied % 2 === 0) ? 1 : 2;
          paint(); updateStatus();
        });
        paint(); updateStatus();
      }
    }
  });
})();
