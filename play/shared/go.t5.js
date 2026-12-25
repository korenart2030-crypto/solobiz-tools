/* KORENART PLAY — 바둑 (18급~1급 → 아마 1단~5단 · 22단계 · 전 단계 정식 19×19 판 · 몬테카를로 수읽기 · 자동 계가/승리 축하) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  /* 2026-12-22 Wave 2 — 피아 방향성 콜아웃(나=아래 · 상대/AI=위) */
  function vc(who, key, extra, opts) { try { if (KP.voice && KP.voice.game) return KP.voice.game(who, key, extra, opts); } catch (e) {} return false; }
  /* 22단계: 18급~아마 5단 — 초급부터 최고난도까지 모두 정식 19×19 바둑판에서 대국 */
  var STAGES = [
    { b: 19, lv: 0, ro: 0, ms: 0 }, { b: 19, lv: 0, ro: 0, ms: 0 }, { b: 19, lv: 1, ro: 0, ms: 0 },
    { b: 19, lv: 1, ro: 0, ms: 0 }, { b: 19, lv: 1, ro: 0, ms: 0 }, { b: 19, lv: 2, ro: 0, ms: 0 }, { b: 19, lv: 2, ro: 0, ms: 0 },
    { b: 19, lv: 3, ro: 2, ms: 0 }, { b: 19, lv: 3, ro: 4, ms: 0 }, { b: 19, lv: 4, ro: 6, ms: 0 },
    { b: 19, lv: 4, ro: 8, ms: 0 }, { b: 19, lv: 5, ro: 10, ms: 0 }, { b: 19, lv: 5, ro: 12, ms: 0 },
    { b: 19, lv: 6, ro: 10, ms: 0 }, { b: 19, lv: 6, ro: 12, ms: 0 },
    { b: 19, lv: 7, ro: 18, ms: 90 }, { b: 19, lv: 7, ro: 22, ms: 110 },
    { b: 19, lv: 8, ro: 26, ms: 140 }, { b: 19, lv: 8, ro: 30, ms: 160 },
    { b: 19, lv: 9, ro: 34, ms: 180 }, { b: 19, lv: 9, ro: 40, ms: 200 },
    { b: 19, lv: 8, ro: 46, ms: 230 }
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
    if (!Number.isInteger(r) || !Number.isInteger(c) || (p !== 1 && p !== 2) || r < 0 || c < 0 || r >= b || c >= b) return null;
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
      if (b === 19) return [[3, 3], [3, 15], [15, 3], [15, 15], [3, 9], [9, 3], [9, 15], [15, 9], [9, 9], [5, 5], [5, 13], [13, 5], [13, 13], [7, 7], [7, 11], [11, 7], [11, 11]];
      if (b === 5) return [[2, 2], [1, 1], [1, 3], [3, 1], [3, 3]];
      if (b === 9) return [[4, 4], [2, 2], [2, 6], [6, 2], [6, 6], [2, 4], [4, 2], [6, 4], [4, 6]];
      return [[3, 3], [3, b - 4], [b - 4, 3], [b - 4, b - 4], [3, (b - 1) >> 1], [(b - 1) >> 1, 3], [(b - 1) >> 1, b - 4], [b - 4, (b - 1) >> 1], [(b - 1) >> 1, (b - 1) >> 1]];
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
    if (moveNum >= 14) return 0;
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
    var nb = bd.slice(), turn = 1, passes = 0, capB = 0, capW = 0;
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
        if (turn === 1) capB += sim.captured; else capW += sim.captured;
        nb = sim.nb; turn = 3 - turn; passes = 0; played = true;
        break;
      }
      if (!played) { passes++; if (passes >= 2) break; turn = 3 - turn; }
    }
    /* 최종 계가와 같은 기준(한국식 집+사석, 덤 포함)으로 승패 판정 */
    var sc = koreanScore(nb, b, capB, capW, komi);
    return sc.white > sc.black;   /* white = AI(2) 승리 여부 */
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
      var topK = Math.min(list.length, lv >= 10 ? 8 : (lv >= 8 ? 6 : 4)), bestNet = -Infinity, pick5 = best;
      for (var t = 0; t < topK; t++) {
        var cand = list[t];
        var threat = oppThreat(cand.nb, b);
        var net = cand.score - threat * (lv >= 8 ? 0.9 : 0.75);
        if (net > bestNet) { bestNet = net; pick5 = cand; }
      }
      best = pick5;
      list = [best].concat(list.filter(function (x) { return x !== best; }));
    }
    /* 몬테카를로 수읽기: 상위 후보에 롤아웃을 나눠 승률을 반영 (단계별 ro·시간 상한) */
    if (ro > 0) {
      var k = Math.min(list.length, lv >= 10 ? 5 : (lv >= 8 ? 3 : 2));
      var per = Math.max(1, Math.round(ro / k));
      var komi = 6.5; /* 한국식 덤 6.5집 */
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
      return { r: best.r, c: best.c };
    }
    /* 저단계 AI: 같은 후보의 r·c를 한 쌍으로 골라야 한다(이전 버그: r과 c를 서로 다른 후보에서 뽑아 AI가 못 두던 문제 수정) */
    if (lv === 0) {
      var n0 = Math.min(list.length, 5 + Math.floor(rnd() * 5));
      var p0 = list[Math.floor(rnd() * n0)];
      return { r: p0.r, c: p0.c };
    } else if (lv === 1) {
      var n1 = Math.min(list.length, 2 + Math.floor(rnd() * 3));
      var p1 = list[Math.floor(rnd() * n1)];
      return { r: p1.r, c: p1.c };
    } else if (lv === 2) {
      var n2 = Math.min(list.length, 1 + Math.floor(rnd() * 2));
      var p2 = list[Math.floor(rnd() * n2)];
      return { r: p2.r, c: p2.c };
    } else if (lv <= 4) {
      var n3 = Math.min(list.length, 1 + Math.floor(rnd() * 2));
      var p3 = list[Math.floor(rnd() * n3)];
      return { r: p3.r, c: p3.c };
    }
    return { r: best.r, c: best.c };
  }

  function areaScore(bd, b) {
    var t = territoryScore(bd, b), black = t.blackTerr, white = t.whiteTerr;
    for (var i = 0; i < bd.length; i++) {
      if (bd[i] === 1) black++;
      else if (bd[i] === 2) white++;
    }
    return { black: black, white: white };
  }

  function territoryScore(bd, b) {
    var seen = new Array(b * b), blackT = 0, whiteT = 0, i;
    for (i = 0; i < b * b; i++) seen[i] = 0;
    for (i = 0; i < b * b; i++) {
      if (bd[i] !== 0 || seen[i]) continue;
      var stack = [[Math.floor(i / b), i % b]], region = 0, touch1 = false, touch2 = false, edges = 0;
      seen[i] = 1;
      while (stack.length) {
        var cur = stack.pop(); region++;
        if (cur[0] === 0) edges |= 1;
        if (cur[0] === b - 1) edges |= 2;
        if (cur[1] === 0) edges |= 4;
        if (cur[1] === b - 1) edges |= 8;
        var nb = neighbors(b, cur[0], cur[1]);
        for (var k = 0; k < nb.length; k++) {
          var rr = nb[k][0], cc = nb[k][1], v = bd[rr * b + cc];
          if (v === 0 && !seen[rr * b + cc]) { seen[rr * b + cc] = 1; stack.push([rr, cc]); }
          else if (v === 1) touch1 = true;
          else if (v === 2) touch2 = true;
        }
      }
      // Empty space extending to all four edges is still open.
      if (edges === 15) continue;
      if (touch1 && !touch2) blackT += region;
      else if (touch2 && !touch1) whiteT += region;
    }
    return { blackTerr: blackT, whiteTerr: whiteT };
  }
  /* 한국식 최종 점수 = 집 + 사석(따낸 돌) [+ 덤은 백에] */
  function koreanScore(bd, b, capByBlack, capByWhite, komi) {
    var t = territoryScore(bd, b);
    return { black: t.blackTerr + (capByBlack || 0), white: t.whiteTerr + (capByWhite || 0) + (komi || 0), blackTerr: t.blackTerr, whiteTerr: t.whiteTerr, capBlack: capByBlack || 0, capWhite: capByWhite || 0 };
  }
  KP.logic = KP.logic || {};
  KP.logic.go = { group: group, simulate: simulate, areaScore: areaScore, territoryScore: territoryScore, koreanScore: koreanScore, aiMove: aiMove, isOwnEye: isOwnEye, scoreFor: scoreFor, playout: playout, STAGES: STAGES };

  KP.register('go', {
    titleKey: 'g_go',
    stages: STAGES,
    render: function (root, ctx) {
      var D = ctx.duel || null;
      var st = STAGES[ctx.stage] || STAGES[0], b = 19, lv = st.lv;
      var big = !!(window.KP.room && KP.room.bigFor && KP.room.bigFor('go'));
      if (big) { lv = 9; st = Object.assign({}, st, { lv: 9, ro: Math.max(st.ro || 0, 18), ms: Math.max(st.ms || 0, 120) }); }
      var mySeat = D ? D.seat : 1, applied = 0;
      var komi = 6.5; /* 한국식 덤 6.5집 */
      var rnd = KP.rng(7103 + ctx.stage * 97);
      var bd = []; for (var z = 0; z < b * b; z++) bd.push(0);
      var turn = 1, over = false, busy = false, moveNum = 0, passes = 0, capB = 0, capW = 0;
      var hashes = [hashOf(bd)];
      var snaps = [];
      var stName = D ? KP.t('duelNote') : (KP.stageLabel('go', ctx.stage) || KP.t('lv' + lv));
      var stopped = false, timers = new Set();
      var info = {
        ko: ['계가 미리보기', '현재 집과 따낸 돌을 셌어요. 양쪽이 연속으로 차례를 넘기면 승패가 결정됩니다.'],
        en: ['Score estimate', 'This estimate counts territory and captures. Two consecutive passes end the game.'],
        ja: ['地の目安', '現在の地と取った石を数えました。双方が続けてパスすると終局です。'],
        zh: ['預估分數', '目前按地與提子計分。雙方連續停一手後即終局。'],
        de: ['Punktestand', 'Die Schätzung zählt Gebiet und Gefangene. Zwei Pässe in Folge beenden die Partie.'],
        fr: ['Score estimé', 'Le calcul inclut le territoire et les captures. Deux passes consécutives terminent la partie.'],
        es: ['Estimar puntos', 'Se cuentan el territorio y las capturas. Dos pases consecutivos terminan la partida.']
      }[KP.lang] || ['Score estimate', 'Two consecutive passes end the game.'];

      var status = KP.h('div', { class: 'statusbar go-status', 'aria-live': 'polite', 'data-go-status': '1' });
      var holder = KP.h('div', { class: 'go-holder' });
      var board = KP.intersectBoard({ cols: b, cls: 'board--go', onCell: onCell, pad: (b >= 19 ? 3.0 : (b >= 13 ? 4.5 : 6.5)), cellScale: (b >= 19 ? 1.22 : 0.95) });
      var zoomBtn = KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-zoom': '1', onclick: toggleZoom, text: '🔍 ' + ((KP.u && KP.u('goZoom')) || '') });
      var ctrls = KP.h('div', { class: 'ctrls go-ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-pass': '1', onclick: humanPass, text: KP.t('goPass') }),
        KP.h('button', { class: 'btn btn--gold', type: 'button', 'data-kn-score': '1', onclick: previewScore, text: info[0] }),
        zoomBtn,
        D ? null : KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-undo': '1', onclick: undo, text: KP.t('undo') }),
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { if (!stopped) { stop(); ctx.restart(); } }, text: KP.t('again') })
      ].filter(Boolean));
      var strip = KP.h('div', { class: 'go-strip', 'data-go-strip': '1' });
      var passBtn = ctrls.querySelector('[data-kn-pass]');
      var scoreBtn = ctrls.querySelector('[data-kn-score]');
      var undoBtn = ctrls.querySelector('[data-kn-undo]');
      var estimate = KP.h('p', {class:'v5hint',role:'status'});
      estimate.hidden = true;
      holder.appendChild(estimate);
      if (ctx.onCleanup) ctx.onCleanup(stop);
      function stop() {
        stopped = true;
        timers.forEach(function (timer) { clearTimeout(timer); });
        timers.clear();
      }
      function later(fn, ms) {
        var timer = setTimeout(function () {
          timers.delete(timer);
          if (!stopped) fn();
        }, ms);
        timers.add(timer);
      }
      root.appendChild(status);
      root.appendChild(strip);
      root.appendChild(board.wrap);
      root.appendChild(ctrls);
      root.appendChild(holder);
      paint();
      updateStatus();
      updateStrip();

      function updateStrip() {
        var sb = 0, sw = 0;
        for (var i = 0; i < bd.length; i++) { if (bd[i] === 1) sb++; else if (bd[i] === 2) sw++; }
        KP.clear(strip);
        strip.appendChild(KP.h('span', { class: 'go-chip go-chip--b', text: '● ' + sb }));
        strip.appendChild(KP.h('span', { class: 'go-chip go-chip--w', text: '○ ' + sw }));
        strip.appendChild(KP.h('span', { class: 'go-chip go-chip--n', text: (moveNum + 1) + ' ' + ((KP.u && KP.u('goMoveUnit')) || '') }));
        /* 2026-12-22 — 따낸 돌(사석) 표시: 내가 따낸 흰 돌 · 상대가 따낸 검은 돌 */
        var CAPL = { ko: '따낸 돌', en: 'Captured', ja: '取った石', zh: '提子', de: 'Gefangen', fr: 'Capturés', es: 'Capturadas' }[KP.lang] || 'Captured';
        strip.appendChild(KP.h('span', { class: 'go-chip go-chip--cap', 'data-go-cap': '1', text: CAPL + ' ●' + capB + ' ○' + capW }));
        strip.appendChild(KP.h('span', { class: 'go-chip go-chip--k', text: '19×19 · ' + stName }));
      }
      function toggleZoom() {
        var on = board.wrap.classList.toggle('is-zoomed');
        zoomBtn.textContent = (on ? '🔍− ' : '🔍 + ') + ((KP.u && KP.u('goZoom')) || '');
        zoomBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      function paint() {
        for (var r = 0; r < b; r++) for (var c = 0; c < b; c++) {
          var cell = board.cells[r][c], v = bd[r * b + c];
          KP.clear(cell);
          if (v === 1) cell.appendChild(KP.h('span', { class: 'stone stone--b' }));
          else if (v === 2) cell.appendChild(KP.h('span', { class: 'stone stone--w' }));
        }
        updateStrip();
      }
      function canPlay() { return !stopped && !over && !busy && turn === mySeat; }
      function bothPlayed() {
        return (capW > 0 || bd.indexOf(1) >= 0) && (capB > 0 || bd.indexOf(2) >= 0);
      }
      function scoreLine(sc) {
        if (D) return '● ' + sc.black + ' · ○ ' + sc.white.toFixed(1) + ' (' + sc.whiteTerr + ' + ' + sc.capWhite + ' + ' + komi + ')';
        return KP.t('goScoreLine', { b: sc.black, w: sc.white.toFixed(1), k: komi });
      }
      function previewScore() {
        if (!canPlay() || !bothPlayed()) return;
        estimate.textContent = scoreLine(koreanScore(bd, b, capB, capW, komi)) + ' · ' + info[1];
        estimate.hidden = false;
      }
      function setEnabled(button, enabled) {
        button.disabled = !enabled;
        button.style.opacity = enabled ? '' : '0.58';
      }
      function updateStatus(extra) {
        estimate.hidden = true;
        setEnabled(passBtn, canPlay());
        setEnabled(scoreBtn, canPlay() && bothPlayed());
        if (undoBtn) setEnabled(undoBtn, canPlay() && snaps.length > 0);
        board.el.setAttribute('aria-busy', busy ? 'true' : 'false');
        if (extra) { status.textContent = extra; return; }
        if (over || stopped) return;
        if (D) { status.textContent = (turn === mySeat) ? KP.t('duelMyTurn') : KP.t('duelOppTurn'); return; }
        status.textContent = turn === 1 ? KP.t('goTurn', { n: b, lv: stName }) : KP.t('aiThinking');
      }
      function snap() {
        snaps.push({ bd: bd.slice(), hashes: hashes.slice(), moveNum: moveNum, passes: passes, capB: capB, capW: capW });
        if (snaps.length > 60) snaps.shift();
      }
      function whoOf(p) { return D ? (p === mySeat ? 'me' : 'opp') : (p === 1 ? 'me' : 'opp'); }
      function doMove(r, c, p) {
        var sim = simulate(bd, b, r, c, p);
        if (!sim) return false;
        if (hashes.indexOf(sim.hash) >= 0) return false; /* 패(ko)·장생 반복 금지(위치 슈퍼코: 흑·백 모두) */
        if (!D && p === 1) snap();
        bd = sim.nb; hashes.push(sim.hash); moveNum++; passes = 0;
        if (p === 1) capB += sim.captured; else capW += sim.captured;
        try { if (KP.sfx) KP.sfx.play('stone'); } catch (_) {}
        paint();
        var pc = board.cells[r][c]; if (pc) { pc.classList.remove('is-placed'); void pc.offsetWidth; pc.classList.add('is-placed'); }
        /* 따낸 돌이 사라지는 모션 */
        if (sim.captured && sim.capStones && sim.capStones.length) {
          for (var gi = 0; gi < sim.capStones.length; gi++) {
            var cs = sim.capStones[gi], cc = board.cells[cs[0]][cs[1]];
            if (cc) { var gs = KP.h('span', { class: 'stone is-captured stone--' + (p === 1 ? 'w' : 'b'), 'aria-hidden': 'true' }); cc.appendChild(gs); }
          }
          try { if (KP.sfx) KP.sfx.play('capture'); } catch (e) {}
          /* 2026-12-22 따냄! — 판 반짝임 + 현지어 배지 + 흔들림 */
          try {
            var CAPTXT = { ko: '따냄!', en: 'Captured!', ja: '取った!', zh: '提子!', de: 'Gefangen!', fr: 'Capturé !', es: '¡Capturado!' };
            var capN = sim.capStones.length;
            vc(whoOf(p), 'capture', capN > 1 ? ' ×' + capN : '', { clip: 'japatta', ko: true, text: (CAPTXT[(window.KP && KP.lang) || 'ko'] || CAPTXT.ko), ms: 1350 });
            var gb = board.el || document.querySelector('.board--go');
            if (gb) { gb.classList.remove('is-capflash'); void gb.offsetWidth; gb.classList.add('is-capflash'); later(function () { try { gb.classList.remove('is-capflash'); } catch (e) {} }, 620); }
          } catch (e) {}
          later(function () { try { var g = board.el.querySelectorAll('.stone.is-captured'); for (var k = 0; k < g.length; k++) if (g[k].parentNode) g[k].parentNode.removeChild(g[k]); } catch (e) {} }, 380);
        }
        return true;
      }
      function onCell(r, c) {
        if (!canPlay()) return;
        if (!doMove(r, c, mySeat)) {
          ctx.toast(KP.t('goIllegal'));
          return;
        }
        if (D) {
          turn = 3 - mySeat;
          applied++;
          updateStatus();
          D.send({ r:r, c:c });
        } else queueAi();
      }
      function queueAi() {
        turn = 2;
        busy = true;
        updateStatus();
        later(aiTurn, 700);
      }
      function humanPass() {
        if (!canPlay()) return;
        if (!D) snap();
        passes++;
        turn = 3 - mySeat;
        if (D) { applied++; D.send({ pass:1 }); }
        if (passes === 2) { finish(); return; }
        vc('me', 'pass', '', { ms:1200 });
        if (D) updateStatus();
        else queueAi();
      }
      function aiTurn() {
        if (stopped || over || turn !== 2 || !busy) return;
        var mv;
        try { mv = aiMove(bd, b, lv, rnd, hashes[hashes.length - 2] || null, moveNum, passes > 0, st); }
        catch (_) { mv = null; }
        var passed = !!(mv && mv.pass === true);
        var played = !passed && !!mv && doMove(mv.r, mv.c, 2);
        if (!passed && !played) {
          // A failed search is not a pass. Try a legal response on the full board.
          for (var i = 0; i < bd.length && !played; i++) {
            if (bd[i]) continue;
            var r = Math.floor(i / b), c = i % b;
            if (!isOwnEye(bd, b, r, c, 2)) played = doMove(r, c, 2);
          }
        }
        busy = false;
        turn = 1;
        if (!played) {
          passes++;
          if (passes === 2) { finish(); return; }
          vc('opp', 'pass', '', { ms:1200 });
          updateStatus(KP.t('goAiPassed'));
        } else updateStatus();
      }
      function undo() {
        if (D || !canPlay() || !snaps.length) return;
        var s = snaps.pop();
        bd = s.bd; hashes = s.hashes; moveNum = s.moveNum; passes = s.passes; capB = s.capB; capW = s.capW;
        turn = 1;
        paint();
        updateStatus();
      }
      function addGuideBtn(box) {
        try {
          var guide = KP.guideBookLink && KP.guideBookLink('go', 'gd-guidebook--result');
          if (guide && box) box.insertBefore(guide, box.querySelector('.ctrls') || null);
        } catch (_) {}
      }
      function finish() {
        if (stopped || over || passes !== 2) return;
        over = true; busy = false; turn = 0;
        var sc = koreanScore(bd, b, capB, capW, komi);
        var winner = !moveNum || sc.black === sc.white ? 0 : sc.black > sc.white ? 1 : 2;
        var result = !winner ? 'draw' : winner === mySeat ? 'win' : 'loss';
        var title = result === 'draw' ? KP.t('drawTitle') : result === 'win' ? KP.t('goWin') : KP.t('loseTitle');
        var sub = moveNum ? scoreLine(sc) : '';
        updateStatus(title);
        if (D) {
          if (sub) holder.appendChild(KP.h('p', { class:'v5hint', text:sub }));
          D.finish(result, {});
          return;
        }
        var box;
        if (result === 'draw') box = ctx.draw({ title:title, sub:sub });
        else {
          if (result === 'win') box = ctx.clearStage({title:title, sub:sub, stars:'★★★'});
          else box = ctx.loseStage({title:title, sub:sub});
          try { if (KP.sfx) KP.sfx.play(result === 'win' ? 'win' : 'lose'); } catch (_) {}
          vc('me', result === 'win' ? 'win' : 'lose', '', { ms:1500 });
        }
        if (box) { addGuideBtn(box); holder.appendChild(box); }
      }
      if (D) {
        function replay(moves) {
          if (stopped || over || !Array.isArray(moves)) return;
          while (applied < moves.length) {
            var item = moves[applied];
            var m = item && item.m;
            var seat = applied % 2 + 1;
            if (!m || m.score || (item.by && item.by !== (seat === 1 ? 'host' : 'guest'))) return;
            if (m.pass === 1 || m.pass === true) passes++;
            else if (!doMove(m.r, m.c, seat)) return;
            applied++;
            turn = 3 - seat;
            if (passes === 2) { finish(); return; }
          }
          updateStatus();
        }
        replay(D.moves || []);
        if (!over) D.watch(replay);
      }
    }
  });
})();
