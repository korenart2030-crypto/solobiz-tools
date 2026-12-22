/* GAMEOK v6(pack3) — 리버시X (6×6 변형 오델로 · AI · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  /* 2026-12-22 Wave 2 — 피아 방향성 콜아웃(나=아래 · 상대/AI=위) */
  function vc(who, key, extra, opts) { try { if (KP.voice && KP.voice.game) return KP.voice.game(who, key, extra, opts); } catch (e) {} return false; }
  var AI_LV = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
  var STAGES = [];
  for (var i = 0; i < 16; i++) STAGES.push({ n: 6, lv: AI_LV[i] });
  var N = 6;
  var D = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  function newBoard() { var b = new Array(N * N).fill(0); b[2 * N + 2] = 1; b[2 * N + 3] = 2; b[3 * N + 2] = 2; b[3 * N + 3] = 1; return b; }
  function flips(b, p, idx) {
    var r = Math.floor(idx / N), c = idx % N; if (b[idx] !== 0) return [];
    var out = [];
    for (var d = 0; d < 8; d++) {
      var rr = r + D[d][0], cc = c + D[d][1], line = [];
      while (rr >= 0 && cc >= 0 && rr < N && cc < N && b[rr * N + cc] === 3 - p) { line.push(rr * N + cc); rr += D[d][0]; cc += D[d][1]; }
      if (line.length && rr >= 0 && cc >= 0 && rr < N && cc < N && b[rr * N + cc] === p) out = out.concat(line);
    }
    return out;
  }
  function legal(b, p) { var out = []; for (var i = 0; i < N * N; i++) if (flips(b, p, i).length) out.push(i); return out; }
  function apply(b, p, idx) { var n = b.slice(); var f = flips(n, p, idx); n[idx] = p; f.forEach(function (x) { n[x] = p; }); return n; }
  function score(b, p) { var c = 0; for (var i = 0; i < b.length; i++) if (b[i] === p) c++; return c; }
  var W = []; for (var i = 0; i < N * N; i++) { var r = Math.floor(i / N), c = i % N; W.push((r === 0 || r === N - 1) && (c === 0 || c === N - 1) ? 8 : ((r === 0 || r === N - 1 || c === 0 || c === N - 1) ? 3 : 1)); }
  function minimax(b, p, depth, alpha, beta) {
    var ms = legal(b, p);
    if (!ms.length) {
      if (!legal(b, 3 - p).length) return score(b, p) - score(b, 3 - p);
      return -minimax(b, 3 - p, depth, -beta, -alpha);
    }
    if (depth <= 0) {
      var s = 0; for (var i = 0; i < b.length; i++) s += (b[i] === p ? 1 : (b[i] === 3 - p ? -1 : 0)) * W[i];
      return s;
    }
    var best = -1e9;
    ms.sort(function (a, c) { return W[c] - W[a]; });
    for (var k = 0; k < ms.length; k++) {
      var nb = apply(b, p, ms[k]);
      var v = -minimax(nb, 3 - p, depth - 1, -beta, -alpha);
      if (v > best) best = v;
      if (best > alpha) alpha = best;
      if (beta <= alpha) break;
    }
    return best;
  }
  function aiPick(b, p, lv) {
    var ms = legal(b, p); if (!ms.length) return -1;
    var depth = lv <= 1 ? 0 : (lv <= 3 ? 1 : (lv <= 5 ? 2 : 3));   /* 골든 밸런스: 초고수도 3수(기존 5수) */
    var best = ms[0], bv = -1e9;
    var order = ms.slice(); if (lv <= 3) order.sort(function () { return Math.random() - 0.5; });
    for (var k = 0; k < order.length; k++) {
      var nb = apply(b, p, order[k]);
      var v = -minimax(nb, 3 - p, depth, -1e9, 1e9) + (lv <= 2 ? Math.random() * 4 : (lv <= 5 ? Math.random() * 1.5 : Math.random() * 0.8));
      if (v > bv) { bv = v; best = order[k]; }
    }
    return best;
  }
  KP.logic = KP.logic || {};
  KP.logic.reversix = { STAGES: STAGES, N: N, newBoard: newBoard, flips: flips, legal: legal, apply: apply, aiPick: aiPick, score: score };

  KP.register('reversix', {
    titleKey: 'g_reversix', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], lv = cfg.lv;
      var b = newBoard();
      var over = false, busy = false, passShown = false, hintCell = -1;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-rx-status': '1', text: KP.t('rx_turn') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-rx-chip': '1' });
      var msg = KP.v6.msg();
      var grid = KP.h('div', { class: 'v6grid', 'data-rx-board': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(6,1fr);width:min(92vw,360px)';
      var cells = [];
      for (var i = 0; i < N * N; i++) {
        (function (idx) {
          var cell = KP.h('button', { class: 'v6cell', type: 'button', 'data-rx-cell': String(idx), 'aria-label': (Math.floor(idx / N) + 1) + ',' + (idx % N + 1) });
          cell.addEventListener('click', function () { click(idx); });
          grid.appendChild(cell); cells.push(cell);
        })(i);
      }
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(grid);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--gold', { 'data-rx-hint': '1' }, function () {
        if (over || busy || passShown) return;
        /* 가이드만 표시 — 추천 수를 미리 두지 않고 칸만 반짝 강조한다 */
        var pick = aiPick(b, 1, 8);
        if (pick >= 0) { hintCell = pick; KP.v6.sfx('gogo'); paint(); }
      }), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() {
        chip.textContent = KP.t('rx_chip', { b: score(b, 1), w: score(b, 2) });
        var legalMe = legal(b, 1);
        for (var i = 0; i < N * N; i++) {
          var v = b[i];
          var isHint = (i === hintCell && v === 0 && legalMe.indexOf(i) >= 0);
          cells[i].textContent = v === 1 ? '⚫' : (v === 2 ? '⚪' : (isHint ? '★' : (legalMe.indexOf(i) >= 0 && !busy && !over && !passShown ? '·' : '')));
          cells[i].className = 'v6cell' + (v === 1 ? ' is-dark' : (v === 2 ? ' is-done' : '')) + (legalMe.indexOf(i) >= 0 && !busy && !over && !passShown && v === 0 ? ' is-hit' : '') + (isHint && !busy && !over && !passShown ? ' is-hint' : '');
        }
      }
      function click(idx) {
        if (over || busy || passShown) return;
        var nf = flips(b, 1, idx).length;
        if (b[idx] !== 0 || !nf) { KP.v6.sfx('click'); return; }
        hintCell = -1;
        b = apply(b, 1, idx); KP.v6.sfx('stone'); paint();
        vc('me', 'flip', nf > 1 ? ' ×' + nf : '', { ms: 1200 });
        if (legal(b, 2).length) { busy = true; status.textContent = KP.t('rx_aiTurn'); setTimeout(aiFn, 380); }
        else if (legal(b, 1).length) { KP.v6.setMsg(msg, KP.t('oth_pass') || ''); vc('opp', 'pass', '', { ms: 1200 }); paint(); }
        else finish();
      }
      function aiFn() {
        if (over) return;
        var pick = aiPick(b, 2, lv);
        var nf2 = pick >= 0 ? flips(b, 2, pick).length : 0;
        if (pick >= 0) { b = apply(b, 2, pick); KP.v6.sfx('stone'); }
        paint();
        if (nf2 > 0) vc('opp', 'flip', nf2 > 1 ? ' ×' + nf2 : '', { ms: 1200 });
        busy = false;
        stepTurn();
      }
      /* 플레이어가 둘 수 없으면 패스 공지 후 AI가 둘 수 있는 만큼 연속으로 둔다(패스 1회로 끝내지 않는다) */
      function stepTurn() {
        if (over) return;
        if (legal(b, 1).length) { status.textContent = KP.t('rx_turn'); paint(); return; }
        if (legal(b, 2).length) {
          passShown = true; status.textContent = KP.t('rx_aiTurn'); vc('me', 'pass', '', { ms: 1200 }); paint();
          setTimeout(function () {
            if (over) return;
            var p2 = aiPick(b, 2, lv);
            var nfP = p2 >= 0 ? flips(b, 2, p2).length : 0;
            if (p2 >= 0) b = apply(b, 2, p2);
            passShown = false; paint();
            if (nfP > 0) vc('opp', 'flip', nfP > 1 ? ' ×' + nfP : '', { ms: 1200 });
            stepTurn();
          }, 500);
          return;
        }
        finish();
      }
      function finish() {
        over = true;
        var sb = score(b, 1), sw = score(b, 2);
        if (sb > sw) {
          status.textContent = KP.t('rx_win');
          KP.v6.win(holder, ctx, { title: KP.t('rx_win'), subKey: 'rx_winSub', vars: { b: sb, w: sw }, speak: KP.t('rx_win') });
          vc('me', 'win', '', { ms: 1500, sub: KP.t('rx_chip', { b: sb, w: sw }) });
        } else if (sb === sw) {
          status.textContent = KP.t('drawTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('drawTitle'), sub: KP.t('v6_draw') }));
          vc('me', 'draw', '', { ms: 1400, sub: KP.t('rx_chip', { b: sb, w: sw }) });
        } else {
          status.textContent = KP.t('v6_loseTitle');
          KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'rx_loseSub', vars: { b: sb, w: sw } });
          vc('opp', 'lose', '', { ms: 1500, sub: KP.t('rx_chip', { b: sb, w: sw }) });
        }
        KP.logic.reversix.live = { b: sb, w: sw, win: sb > sw };
      }
      paint();
    }
  });
})();
