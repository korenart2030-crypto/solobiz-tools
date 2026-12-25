/* GAMEOK v6(pack3) — 나인멘스모리스 (배치·이동·날기 · 3×3 줄 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var AI_LV = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
  var STAGES = [];
  for (var i = 0; i < 16; i++) STAGES.push({ lv: AI_LV[i] });
  var POS = [[0, 0], [0, 3], [0, 6], [1, 1], [1, 3], [1, 5], [2, 2], [2, 3], [2, 4], [3, 0], [3, 1], [3, 2], [3, 4], [3, 5], [3, 6], [4, 2], [4, 3], [4, 4], [5, 1], [5, 3], [5, 5], [6, 0], [6, 3], [6, 6]];
  var ADJ = [[1, 9], [0, 2, 4], [1, 14], [4, 10], [1, 3, 5, 7], [4, 13], [7, 11], [4, 6, 8], [7, 12], [0, 10, 21],
    [3, 9, 11, 18], [6, 10, 15], [8, 13, 17], [5, 12, 14, 20], [2, 13, 23], [11, 16], [15, 17, 19], [12, 16, 20], [10, 19], [16, 18, 20, 22], [13, 17, 19], [9, 22], [19, 21, 23], [14, 22]];
  var MILLS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11], [12, 13, 14], [15, 16, 17], [18, 19, 20], [21, 22, 23],
    [0, 9, 21], [3, 10, 18], [6, 11, 15], [1, 4, 7], [16, 19, 22], [8, 12, 17], [5, 13, 20], [2, 14, 23]];
  function newState() { return { b: new Array(24).fill(0), placed: [0, 0], on: [0, 0], turn: 1, phase: 'place', sel: -1, remove: 0 }; } // 1 = me(black), 2 = ai(white)
  function millsOf(b, p) { var out = []; for (var i = 0; i < MILLS.length; i++) { var m = MILLS[i]; if (b[m[0]] === p && b[m[1]] === p && b[m[2]] === p) out.push(m); } return out; }
  function inMill(b, p, idx) { for (var i = 0; i < MILLS.length; i++) { var m = MILLS[i]; if (m.indexOf(idx) >= 0 && b[m[0]] === p && b[m[1]] === p && b[m[2]] === p) return true; } return false; }
  function countOn(b, p) { var c = 0; for (var i = 0; i < 24; i++) if (b[i] === p) c++; return c; }
  function canRemove(b, me, idx) {
    var p = me === 1 ? 2 : 1;
    if (b[idx] !== p) return false;
    if (!inMill(b, p, idx)) return true;
    // can remove from mill only if all opponent pieces are in mills
    for (var i = 0; i < 24; i++) if (b[i] === p && !inMill(b, p, i)) return false;
    return true;
  }
  function hasMove(s, p) {
    if (s.phase === 'place') {
      if (s.placed[p - 1] < 9) { for (var i = 0; i < 24; i++) if (s.b[i] === 0) return true; }
      return false;
    }
    var flying = countOn(s.b, p) <= 3;
    for (var k = 0; k < 24; k++) {
      if (s.b[k] !== p) continue;
      if (flying) { for (var j = 0; j < 24; j++) if (s.b[j] === 0) return true; }
      else for (var a = 0; a < ADJ[k].length; a++) if (s.b[ADJ[k][a]] === 0) return true;
    }
    return false;
  }
  function evalBoard(s, p) {
    var opp = p === 1 ? 2 : 1;
    var sc = (countOn(s.b, p) - countOn(s.b, opp)) * 12;
    var mm = 0, om = 0;
    for (var i = 0; i < MILLS.length; i++) {
      var m = MILLS[i], c1 = 0, c2 = 0;
      for (var k = 0; k < 3; k++) { if (s.b[m[k]] === p) c1++; else if (s.b[m[k]] === opp) c2++; }
      if (c1 === 3) mm++; else if (c1 === 2 && c2 === 0) sc += 4;
      if (c2 === 3) om++; else if (c2 === 2 && c1 === 0) sc -= 4;
    }
    var mob = 0, omob = 0;
    for (var t = 0; t < 24; t++) {
      if (s.b[t] === p) for (var a = 0; a < ADJ[t].length; a++) if (s.b[ADJ[t][a]] === 0) mob++;
      if (s.b[t] === opp) for (var a2 = 0; a2 < ADJ[t].length; a2++) if (s.b[ADJ[t][a2]] === 0) omob++;
    }
    return sc + mm * 18 - om * 18 + (mob - omob) * 1.2;
  }
  function legalMoves(s, p) {
    var out = [];
    if (s.phase === 'place') {
      if (s.placed[p - 1] >= 9) return out;
      for (var i = 0; i < 24; i++) if (s.b[i] === 0) out.push({ from: -1, to: i });
      return out;
    }
    var flying = countOn(s.b, p) <= 3;
    for (var k = 0; k < 24; k++) {
      if (s.b[k] !== p) continue;
      if (flying) { for (var j = 0; j < 24; j++) if (s.b[j] === 0) out.push({ from: k, to: j }); }
      else for (var a = 0; a < ADJ[k].length; a++) if (s.b[ADJ[k][a]] === 0) out.push({ from: k, to: ADJ[k][a] });
    }
    return out;
  }
  function applyMove(s, p, mv) {
    var n = { b: s.b.slice(), placed: s.placed.slice(), on: s.on.slice(), turn: s.turn, phase: s.phase, sel: -1, remove: 0 };
    if (mv.from < 0) { n.b[mv.to] = p; n.placed[p - 1]++; n.on[p - 1]++; }
    else { n.b[mv.from] = 0; n.b[mv.to] = p; }
    var formed = inMill(n.b, p, mv.to);
    if (n.phase === 'place' && n.placed[0] === 9 && n.placed[1] === 9) { n.phase = 'move'; }
    return { st: n, formed: formed };
  }
  function aiBestRemove(s, p) {
    var opp = p === 1 ? 2 : 1, best = -1, bv = -1e9;
    for (var i = 0; i < 24; i++) {
      if (!canRemove(s.b, p, i)) continue;
      var t = { b: s.b.slice() }; t.b[i] = 0;
      var v = evalBoard({ b: t.b, placed: s.placed, on: s.on }, p);
      if (v > bv) { bv = v; best = i; }
    }
    return best;
  }
  /* 전체 수읽기 미니맥스(알파-베타) — 밀 형성·더블밀·제거를 포함, 상대 최선 응수까지 본다 */
  function searchBest(s, p, depth, alpha, beta) {
    var opp = p === 1 ? 2 : 1;
    var ms = legalMoves(s, p);
    if (!ms.length) return { score: s.phase === 'place' ? 0 : -100000 - depth };
    if (depth <= 0) return { score: evalBoard(s, p) };
    var scored = [];
    for (var i = 0; i < ms.length; i++) {
      var res = applyMove(s, p, ms[i]);
      var st2 = res.st, formed = res.formed;
      if (formed) {
        var rm = aiBestRemove(st2, p);
        if (rm >= 0) {
          st2 = { b: st2.b.slice(), placed: st2.placed.slice(), on: st2.on.slice(), turn: st2.turn, phase: st2.phase, sel: -1, remove: 0 };
          st2.b[rm] = 0;
        }
      }
      scored.push({ st: st2, formed: formed });
    }
    scored.sort(function (a, b) { return (b.formed ? 1 : 0) - (a.formed ? 1 : 0); });
    var best = -1e9;
    for (var k = 0; k < scored.length; k++) {
      var v = -searchBest(scored[k].st, opp, depth - 1, -beta, -alpha).score;
      if (v > best) best = v;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;
    }
    return { score: best };
  }
  function aiChoose(s, p, lv) {
    var moves = legalMoves(s, p);
    if (!moves.length) return null;
    if (lv >= 5) {
      var depth = lv <= 6 ? 2 : (lv <= 7 ? 2 : 3);   /* 골든 밸런스 */
      var opp = p === 1 ? 2 : 1;
      var bestMv = moves[0], bestVal = -1e9, alpha = -1e9, beta = 1e9;
      /* 1수순 평가로 정렬한 뒤 전체 수읽기 */
      var order = moves.map(function (mv) {
        var res = applyMove(s, p, mv), st2 = res.st;
        if (res.formed) { var rm = aiBestRemove(st2, p); if (rm >= 0) st2.b[rm] = 0; }
        return { mv: mv, st: st2, val: evalBoard(st2, p) };
      });
      order.sort(function (a, b) { return b.val - a.val; });
      for (var i = 0; i < order.length; i++) {
        var v = -searchBest(order[i].st, opp, depth - 1, -beta, -alpha).score;
        
        v += (Math.random() - 0.5) * 1.6;   /* 골든 밸런스: 변동폭 확대 */
        if (v > bestVal) { bestVal = v; bestMv = order[i].mv; }
        if (bestVal > alpha) alpha = bestVal;
      }
      return bestMv;
    }
    var scored = moves.map(function (mv) {
      var res = applyMove(s, p, mv), st2 = res.st, val;
      if (res.formed) {
        var rm = aiBestRemove(st2, p);
        if (rm >= 0) st2.b[rm] = 0;
        val = evalBoard(st2, p) + 12;
      } else val = evalBoard(st2, p);
      return { mv: mv, val: val };
    });
    scored.sort(function (a, b) { return b.val - a.val; });
    var noise = lv <= 2 ? 0.75 : (lv <= 4 ? 0.4 : 0.15);
    if (lv <= 2 && Math.random() < 0.45) return scored[Math.floor(Math.random() * scored.length)].mv;
    if (Math.random() < noise) return scored[Math.min(scored.length - 1, 1 + Math.floor(Math.random() * 2))].mv;
    return scored[0].mv;
  }
  KP.logic = KP.logic || {};
  KP.logic.morris9 = { STAGES: STAGES, POS: POS, ADJ: ADJ, MILLS: MILLS, newState: newState, millsOf: millsOf, inMill: inMill, canRemove: canRemove,
    hasMove: hasMove, legalMoves: legalMoves, applyMove: applyMove, evalBoard: evalBoard, aiChoose: aiChoose, aiBestRemove: aiBestRemove, countOn: countOn };

  KP.register('morris9', {
    titleKey: 'g_morris9', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], lv = cfg.lv;
      var S = newState();
      var over = false, busy = false;
      var hintMv = null, hintRm = -1;
      /* 무승부: 같은 국면 3회 반복 */
      var posCount = {};
      function posKey() { return S.b.join(',') + '|' + S.phase + '|' + S.turn + '|' + S.on[0] + ',' + S.on[1]; }
      posCount[posKey()] = 1;
      function notePos() { var k = posKey(); posCount[k] = (posCount[k] || 0) + 1; return posCount[k] >= 3; }
      function drawGame() {
        over = true; busy = false;
        status.textContent = KP.t('drawTitle');
        holder.appendChild(ctx.draw({ title: KP.t('drawTitle'), sub: KP.t('v6_draw') }));
        KP.logic.morris9.live = { win: false, draw: true };
      }
      var status = KP.h('div', { class: 'statusbar v6status', 'data-mr-status': '1' });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-mr-chip': '1' });
      var msg = KP.v6.msg();
      var grid = KP.h('div', { class: 'v6grid', 'data-mr-board': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(7,1fr);width:min(94vw,400px);gap:2px;padding:5px';
      var cells = [];
      for (var i = 0; i < 49; i++) {
        var r = Math.floor(i / 7), c = i % 7, pi = -1;
        for (var k = 0; k < 24; k++) if (POS[k][0] === r && POS[k][1] === c) { pi = k; break; }
        var cell = KP.h('button', { class: 'v6cell' + (pi < 0 ? ' is-off' : ''), type: 'button', 'data-mr-pt': pi >= 0 ? String(pi) : '', 'aria-label': pi >= 0 ? (pi + 1) + '' : '' });
        if (pi < 0) { cell.disabled = true; cell.tabIndex = -1; cell.setAttribute('aria-hidden', 'true'); }
        if (pi >= 0) cell.addEventListener('click', (function (idx) { return function () { click(idx); }; })(pi));
        grid.appendChild(cell); cells.push(cell);
      }
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(grid);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--gold', { 'data-mr-hint': '1' }, function () { hintMove(); }), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function hintMove() {
        if (over || busy) return;
        /* 가이드만 표시 — 추천 수를 대신 두거나 상대 말을 대신 지우지 않는다 */
        if (S.remove) {
          var rm = aiBestRemove(S, 1);
          if (rm >= 0) { hintRm = rm; KP.v6.sfx('gogo'); paint(); KP.v6.setMsg(msg, '💡 ' + KP.t('mr_formed')); }
          return;
        }
        var mv = aiChoose(S, 1, 8);
        if (!mv) { if (S.phase === 'move') finish(false); return; }
        hintMv = mv; KP.v6.sfx('gogo'); paint(); KP.v6.setMsg(msg, '💡 ' + KP.t('v6_hint'));
      }

      function phaseName() { return KP.t(S.phase === 'place' ? 'mr_phase1' : (KP.logic.morris9.countOn(S.b, 1) <= 3 || KP.logic.morris9.countOn(S.b, 2) <= 3 ? 'mr_phase3' : 'mr_phase2')); }
      function paint() {
        chip.textContent = KP.t('mr_chip', { me: S.on[0], ai: S.on[1], p: S.placed[0] });
        var ptxt = S.remove ? KP.t('mr_formed') : KP.t('mr_status', { phase: phaseName() });
        status.textContent = busy ? KP.t('v6_aiTurn') : ptxt;
        var actions = !busy && !over && !S.remove ? legalMoves(S, 1) : [];
        for (var i = 0; i < 49; i++) {
          var pi = -1; var rr = Math.floor(i / 7), cc = i % 7;
          for (var k = 0; k < 24; k++) if (POS[k][0] === rr && POS[k][1] === cc) { pi = k; break; }
          if (pi < 0) { cells[i].disabled = true; continue; }
          var v = S.b[pi];
          var isHint = (pi === hintRm) || (hintMv && (hintMv.to === pi || hintMv.from === pi));
          cells[i].textContent = v === 1 ? '⚫' : (v === 2 ? '⚪' : (isHint ? '★' : ''));
          var canSelect = actions.some(function (m) { return m.from === pi; });
          var canLand = S.remove ? !busy && !over && canRemove(S.b, 1, pi) :
            actions.some(function (m) { return m.from === S.sel && m.to === pi; });
          cells[i].disabled = !(canSelect || canLand || pi === S.sel);
          cells[i].className = 'v6cell' + (v === 1 ? ' is-dark' : '') + (S.sel === pi ? ' is-sel' : '') +
            (canLand ? (S.phase === 'place' && !S.remove ? ' is-move' : ' is-hit') : '') +
            (canSelect ? ' is-pickable' : '') + (isHint ? ' is-hint' : '');
        }
      }
      function finish(win, reason) {
        over = true;
        if (win) { status.textContent = KP.t('mr_win'); KP.v6.win(holder, ctx, { title: KP.t('mr_win'), subKey: 'mr_winSub', vars: { lv: 'AI ' + lv }, speak: KP.t('mr_win') }); }
        else { status.textContent = KP.t('v6_loseTitle'); KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'mr_loseSub' }); }
        KP.logic.morris9.live = { win: !!win };
      }
      function checkEnd(next) {
        if (S.phase !== 'move') return false;
        if (KP.logic.morris9.countOn(S.b, 1) < 3) { finish(false); return true; }
        if (KP.logic.morris9.countOn(S.b, 2) < 3) { finish(true); return true; }
        if (!hasMove(S, next)) { finish(next === 2); return true; }
        return false;
      }
      function click(pi) {
        if (over || busy) return;
        hintMv = null; hintRm = -1;
        if (S.remove) {
          if (!canRemove(S.b, 1, pi)) { KP.v6.setMsg(msg, KP.t('v6_wrong'), true); return; }
          S.b[pi] = 0; S.on[1]--; S.remove = 0; KP.v6.sfx('piece');
          paint(); afterMeAction(); return;
        }
        if (S.b[pi] === 2) { KP.v6.setMsg(msg, KP.t('v6_wrong'), true); return; }
        if (S.phase === 'place') {
          if (S.b[pi] !== 0) return;
          var res = applyMove(S, 1, { from: -1, to: pi });
          S = res.st; KP.v6.sfx('piece');
          if (res.formed) { S.remove = 1; KP.v6.sfx('gogo'); paint(); return; }
          paint(); afterMeAction(); return;
        }
        // move phase
        if (S.sel < 0) {
          if (S.b[pi] !== 1) return;
          S.sel = pi; KP.v6.sfx('click'); paint();
          status.textContent = KP.t('mr_to'); return;
        }
        if (S.sel === pi) { S.sel = -1; paint(); return; }
        if (S.b[pi] !== 0) { if (S.b[pi] === 1) { S.sel = pi; paint(); } return; }
        var flying = KP.logic.morris9.countOn(S.b, 1) <= 3;
        var ok = flying || ADJ[S.sel].indexOf(pi) >= 0;
        if (!ok) { KP.v6.setMsg(msg, KP.t('mr_to'), true); return; }
        var from = S.sel; S.sel = -1;
        var res2 = applyMove(S, 1, { from: from, to: pi });
        S = res2.st; KP.v6.sfx('piece');
        if (res2.formed) { S.remove = 1; KP.v6.sfx('gogo'); paint(); return; }
        paint(); afterMeAction();
      }
      function afterMeAction() {
        if (S.remove) return;
        S.turn = 2;
        if (checkEnd(S.turn)) return;
        if (S.phase === 'move' && notePos()) { drawGame(); return; }
        busy = true; paint();
        setTimeout(aiTurn, 700);
      }
      function aiTurn() {
        if (over) return;
        var mv = aiChoose(S, 2, lv);
        if (!mv) { busy = false; finish(true); return; }
        var res = applyMove(S, 2, mv);
        S = res.st; KP.v6.sfx('piece');
        if (res.formed) {
          var rm = aiBestRemove(S, 2);
          if (rm >= 0) { S.b[rm] = 0; S.on[0]--; KP.v6.setMsg(msg, KP.t('mr_aiRemoved'), true); }
        }
        paint();
        S.turn = 1;
        if (checkEnd(S.turn)) return;
        if (S.phase === 'move' && notePos()) { drawGame(); return; }
        busy = false; paint();
      }
      paint();
    }
  });
})();
