/* GAMEOK v6(pack3) — 만칼라 (씨앗 나눔 · 한 번 더 · AI 미니맥스 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var PITS = [4, 4, 4, 4, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6];
  var AI_LV = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
  var STAGES = [];
  for (var i = 0; i < 16; i++) STAGES.push({ p: PITS[i], lv: AI_LV[i], stones: i < 4 ? 3 : 4 });

  function init(P, stones) { var me = [], ai = []; for (var i = 0; i < P; i++) { me.push(stones); ai.push(stones); } return { P: P, me: me, ai: ai, sm: 0, sa: 0, turn: 'me' }; }
  function clone(s) { return { P: s.P, me: s.me.slice(), ai: s.ai.slice(), sm: s.sm, sa: s.sa, turn: s.turn }; }
  /* sow: returns extraTurn(bool), captured count */
  function sow(st, side, pit) {
    var P = st.P, bins = [];
    for (var i = 0; i < P; i++) bins.push({ t: side, i: i });
    bins.push({ t: side === 'me' ? 'sm' : 'sa' });
    for (var j = 0; j < P; j++) bins.push({ t: side === 'me' ? 'ai' : 'me', i: j });
    bins.push({ t: side === 'me' ? 'sa' : 'sm' });
    var arr = side === 'me' ? st.me : st.ai;
    var stones = arr[pit]; if (stones <= 0) return { extra: false, cap: 0 };
    arr[pit] = 0;
    var pos = pit; var last = -1; var cap = 0;
    var skipIdx = bins.length - 1; // 상대 진영 저장고(항상 마지막 칸)는 건너뜀
    var myStoreIdx = side === 'me' ? P : null;
    var firstLand = true;
    while (stones > 0) {
      pos = (pos + 1) % bins.length;
      if (pos === skipIdx) continue;
      // skip opponent store for side 'ai' handled by skipIdx; for 'me' myStoreIdx is P (not skip)
      var b = bins[pos];
      if (b.t === 'sm') st.sm++; else if (b.t === 'sa') st.sa++; else if (b.t === 'me') st.me[b.i]++; else st.ai[b.i]++;
      stones--; last = pos;
    }
    var lb = bins[last];
    var extra = (side === 'me' && lb.t === 'sm') || (side === 'ai' && lb.t === 'sa');
    // capture: last in own pit that was empty before landing (and not the starting pit)
    if (!extra && lb.t === side && lb.i !== pit) {
      var ownArr = side === 'me' ? st.me : st.ai;
      var oppArr = side === 'me' ? st.ai : st.me;
      if (ownArr[lb.i] === 1) {
        var oppI = P - 1 - lb.i;
        var take = 1 + oppArr[oppI];
        oppArr[oppI] = 0; ownArr[lb.i] = 0;
        if (side === 'me') st.sm += take; else st.sa += take;
        cap = take;
      }
    }
    return { extra: extra, cap: cap, last: lb };
  }
  function over(st) {
    var meEmpty = st.me.every(function (v) { return v === 0; });
    var aiEmpty = st.ai.every(function (v) { return v === 0; });
    return meEmpty || aiEmpty;
  }
  function sweep(st) {
    for (var i = 0; i < st.P; i++) { st.sm += st.me[i]; st.me[i] = 0; st.sa += st.ai[i]; st.ai[i] = 0; }
  }
  function evalState(st) { return (st.sm - st.sa) * 10 + st.me.reduce(function (a, v) { return a + v; }, 0) * 0.4 - st.ai.reduce(function (a, v) { return a + v; }, 0) * 0.4; }
  function bestMove(st, side, depth, alpha, beta, nodes) {
    if (nodes.n > 24000) return { pit: -1, val: evalState(st) };
    nodes.n++;
    var arr = side === 'me' ? st.me : st.ai;
    var moves = []; for (var i = 0; i < st.P; i++) if (arr[i] > 0) moves.push(i);
    if (!moves.length) { return { pit: -1, val: evalState(st) }; }
    if (depth <= 0) {
      // greedy: pick move with best immediate heuristic
      var best = moves[0], bv = -1e9;
      for (var k = 0; k < moves.length; k++) {
        var t = clone(st); var r = sow(t, side, moves[k]);
        var v = (side === 'me' ? 1 : -1) * evalState(t) + (r.extra ? 5 : 0) + r.cap * 3;
        if (v > bv) { bv = v; best = moves[k]; }
      }
      return { pit: best, val: bv };
    }
    var maximizing = side === 'me';
    var bestPit = moves[0], bestVal = maximizing ? -1e12 : 1e12;
    for (var m = 0; m < moves.length; m++) {
      var c = clone(st); var rr = sow(c, side, moves[m]);
      var val;
      if (over(c)) { sweep(c); val = evalState(c); }
      else if (rr.extra) val = bestMove(c, side, depth - 1, alpha, beta, nodes).val;
      else val = bestMove(c, side === 'me' ? 'ai' : 'me', depth - 1, alpha, beta, nodes).val;
      if (maximizing) { if (val > bestVal) { bestVal = val; bestPit = moves[m]; } if (bestVal > alpha) alpha = bestVal; }
      else { if (val < bestVal) { bestVal = val; bestPit = moves[m]; } if (bestVal < beta) beta = bestVal; }
      if (beta <= alpha) break;
    }
    return { pit: bestPit, val: bestVal };
  }
  KP.logic = KP.logic || {};
  KP.logic.mancala = { STAGES: STAGES, init: init, clone: clone, sow: sow, over: over, sweep: sweep, evalState: evalState, bestMove: bestMove };

  KP.register('mancala', {
    titleKey: 'g_mancala', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage];
      var rnd = KP.rng(66000 + ctx.stage * 157 + 23);
      var st = init(cfg.p, cfg.stones);
      var P = cfg.p, over_ = false, busy = false, hintPit = -1;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-mc-status': '1', text: KP.t('mc_status') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-mc-chip': '1' });
      var msg = KP.v6.msg();
      var board = KP.h('div', { class: 'v6wrap' });
      var aiRow = KP.h('div', { class: 'v6hand', 'data-mc-ai': '1' });
      var midRow = KP.h('div', { class: 'v6row', 'data-mc-mid': '1' });
      var meRow = KP.h('div', { class: 'v6hand', 'data-mc-me': '1' });
      var holder = KP.h('div');
      board.appendChild(aiRow); board.appendChild(midRow); board.appendChild(meRow);
      var hintBtn = KP.v6.btn(KP.t('v6_hint'), 'btn--gold', { 'data-mc-hint': '1' }, function () {
        if (over_ || busy || st.turn !== 'me') return;
        /* 가이드만 표시 — 추천 밭을 반짝 강조하고 씨앗은 사용자가 고른다 */
        var nodes = { n: 0 };
        var mv = bestMove(st, 'me', 4, -1e12, 1e12, nodes).pit;
        if (mv < 0 || st.me[mv] <= 0) { for (var k = 0; k < P; k++) if (st.me[k] > 0) { mv = k; break; } }
        if (mv >= 0) { hintPit = mv; KP.v6.sfx('gogo'); paint(); KP.v6.setMsg(msg, '💡 ' + KP.t('v6_hint')); }
      });
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(board); root.appendChild(KP.h('div', { class: 'v6row' }, [hintBtn, KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })])); root.appendChild(holder);
      ctx.onCleanup(function () { over_ = true; });

      function pitBtn(side, i) {
        var v = side === 'me' ? st.me[i] : st.ai[i];
        var b = KP.h('button', { class: 'v6cell' + (side === 'me' && i === hintPit ? ' is-hint' : ''), type: 'button', 'data-mc-pit': side + i, 'aria-label': side + ' ' + i },
          [KP.h('b', { text: String(v) }), KP.h('small', { text: side === 'me' ? '▲' : '▼' })]);
        b.style.width = '48px'; b.style.height = '48px'; b.style.aspectRatio = 'auto'; b.style.fontSize = '18px';
        b.disabled = side !== 'me' || !v || busy || over_ || st.turn !== 'me';
        if (!b.disabled) b.addEventListener('click', function () { playerMove(i); });
        return b;
      }
      function paint() {
        chip.textContent = KP.t('mc_chip', { me: st.sm, ai: st.sa });
        aiRow.innerHTML = ''; meRow.innerHTML = ''; midRow.innerHTML = '';
        midRow.appendChild(KP.h('div', { class: 'v6chip', 'data-mc-store': 'ai', text: '▼ ' + st.sa }));
        midRow.appendChild(KP.h('div', { class: 'v6chip', 'data-mc-store': 'me', text: '▲ ' + st.sm }));
        // AI pits displayed reversed so the board mirrors
        for (var i = P - 1; i >= 0; i--) aiRow.appendChild(pitBtn('ai', i));
        for (var j = 0; j < P; j++) meRow.appendChild(pitBtn('me', j));
        hintBtn.disabled = busy || over_;
        status.textContent = busy ? KP.t('v6_aiTurn') : KP.t('mc_status');
      }
      function playerMove(i) {
        if (over_ || busy || st.turn !== 'me' || st.me[i] <= 0) return;
        hintPit = -1;
        var r = sow(st, 'me', i);
        KP.v6.sfx('tile');
        if (r.extra) KP.v6.setMsg(msg, KP.t('mc_extra'));
        else if (r.cap) KP.v6.setMsg(msg, '+' + r.cap);
        else KP.v6.setMsg(msg, '');
        paint();
        if (checkEnd()) return;
        if (r.extra) { st.turn = 'me'; status.textContent = KP.t('mc_status'); paint(); return; }
        st.turn = 'ai'; busy = true; paint();
        setTimeout(aiMove, 700);
      }
      function aiMove() {
        if (over_) return;
        var lv = cfg.lv;
        var depth = lv <= 2 ? 0 : (lv <= 4 ? 2 : (lv <= 6 ? 3 : 4));   /* 골든 밸런스 */
        var nodes = { n: 0 };
        var pick = -1;
        if (lv <= 2 && Math.random() < 0.35) {
          var opts = []; for (var i = 0; i < P; i++) if (st.ai[i] > 0) opts.push(i);
          pick = opts.length ? opts[Math.floor(rnd() * opts.length)] : -1;
        } else {
          pick = bestMove(st, 'ai', depth, -1e12, 1e12, nodes).pit;
          if (pick < 0 || st.ai[pick] <= 0) { for (var k = 0; k < P; k++) if (st.ai[k] > 0) { pick = k; break; } }
        }
        if (pick < 0) { busy = false; st.turn = 'me'; paint(); return; }
        var r = sow(st, 'ai', pick);
        KP.v6.sfx('tile'); paint();
        if (checkEnd()) return;
        if (r.extra) { setTimeout(aiMove, 700); return; }
        st.turn = 'me'; busy = false; paint();
      }
      function checkEnd() {
        if (!over(st)) return false;
        sweep(st); paint();
        finish(); return true;
      }
      function finish() {
        over_ = true;
        busy = false;
        hintBtn.disabled = true;
        if (st.sm === st.sa) {
          status.textContent = KP.t('drawTitle');
          holder.appendChild(ctx.draw({ title: KP.t('drawTitle'), sub: KP.t('mc_drawSub', { me: st.sm, ai: st.sa }) }));
        } else if (st.sm > st.sa) {
          status.textContent = KP.t('mc_win');
          KP.v6.win(holder, ctx, { title: KP.t('mc_win'), subKey: 'mc_winSub', vars: { me: st.sm, ai: st.sa }, speak: KP.t('mc_win') });
        } else {
          status.textContent = KP.t('v6_loseTitle');
          KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'mc_loseSub', vars: { me: st.sm, ai: st.sa } });
        }
        KP.logic.mancala.live = { me: st.sm, ai: st.sa };
      }
      paint();
    }
  });
})();
