/* GAMEOK 5탄(pack2) — 빙고 전략 5×5 (번호를 하나씩 불러 내 판·상대 판에 함께 표시 · AI 빙고 대결 · 15단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = [
    { lv: 0 }, { lv: 0 }, { lv: 1 }, { lv: 1 }, { lv: 2 }, { lv: 2 }, { lv: 3 }, { lv: 3 },
    { lv: 4 }, { lv: 4 }, { lv: 5 }, { lv: 5 }, { lv: 6 }, { lv: 7 }, { lv: 7 }
  ];
  function makeCards(rnd) {
    var a = [], b = [];
    for (var i = 1; i <= 25; i++) { a.push(i); b.push(i); }
    KP.shuffle(a, rnd); KP.shuffle(b, rnd);
    return { mine: a, ai: b };
  }
  function lineMasks() {
    var L = [];
    for (var r = 0; r < 5; r++) { var row = []; for (var c = 0; c < 5; c++) row.push(r * 5 + c); L.push({ cells: row }); }
    for (var c2 = 0; c2 < 5; c2++) { var col = []; for (var r2 = 0; r2 < 5; r2++) col.push(r2 * 5 + c2); L.push({ cells: col }); }
    var d1 = [], d2 = [];
    for (var k = 0; k < 5; k++) { d1.push(k * 5 + k); d2.push(k * 5 + (4 - k)); }
    L.push({ cells: d1 }); L.push({ cells: d2 });
    return L;
  }
  var LINES = lineMasks();
  function markedIdx(card, marked) { var out = []; for (var i = 0; i < 25; i++) if (marked[card[i]]) out.push(i); return out; }
  function hasLine(card, marked) {
    for (var li = 0; li < LINES.length; li++) {
      var cells = LINES[li].cells, ok = true;
      for (var k = 0; k < 5; k++) if (!marked[card[cells[k]]]) { ok = false; break; }
      if (ok) return LINES[li];
    }
    return null;
  }
  function lineCount(card, marked) {
    var n = 0;
    for (var li = 0; li < LINES.length; li++) {
      var ok = true;
      for (var k = 0; k < 5; k++) if (!marked[card[LINES[li].cells[k]]]) { ok = false; break; }
      if (ok) n++;
    }
    return n;
  }
  /* 한 수 앞(4칸 완성) 라인의 빈 번호 목록 */
  function winningNumbers(card, marked) {
    var out = {};
    for (var li = 0; li < LINES.length; li++) {
      var miss = null, cnt = 0;
      for (var k = 0; k < 5; k++) {
        var idx = LINES[li].cells[k], num = card[idx];
        if (!marked[num]) { cnt++; miss = num; }
      }
      if (cnt === 1) out[miss] = 1;
    }
    return Object.keys(out).map(Number);
  }
  function scoreNum(card, marked, num) {
    var mn = marked[num]; marked[num] = 1;
    var s = lineCount(card, marked) * 100;
    for (var li = 0; li < LINES.length; li++) {
      var cnt = 0, ok = true;
      for (var k = 0; k < 5; k++) {
        var idx = LINES[li].cells[k];
        if (marked[card[idx]]) cnt++; else ok = false;
      }
      if (cnt === 4) s += 12; else if (cnt === 3) s += 3; else if (cnt === 2) s += 1;
    }
    marked[num] = mn;
    return s;
  }
  function aiPick(cards, marked, lv, rnd) {
    var rr = rnd || Math.random;
    var avail = []; for (var n = 1; n <= 25; n++) if (!marked[n]) avail.push(n);
    if (!avail.length) return null;
    var win = winningNumbers(cards.ai, marked);
    if (win.length) return win[0]; /* 내가 이 번호를 부르면 내 빙고 완성 → 승리 */
    var risk = {}; winningNumbers(cards.mine, marked).forEach(function (x) { risk[x] = 1; });
    /* 상대 빙고를 완성시켜 주는 번호는 피한다 (상대가 1수 앞일 때) */
    var safe = avail.filter(function (x) { return !risk[x]; });
    if (!safe.length) return avail[0]; /* 피할 수 없음 */
    if (lv === 0 && rr() < 0.35) return safe[Math.floor(rr() * safe.length)];
    if (lv === 0) { var s0 = safe.slice(); s0.sort(function (a, b) { return scoreNum(cards.ai, marked, b) - scoreNum(cards.ai, marked, a); }); return s0[Math.floor(rr() * Math.min(3, s0.length))]; }
    var scored = safe.map(function (x) { return { x: x, s: scoreNum(cards.ai, marked, x) - scoreNum(cards.mine, marked, x) * 0.35 + (rr() - 0.5) * (lv <= 2 ? 12 : 0) }; });
    scored.sort(function (a, b) { return b.s - a.s; });
    var k = lv <= 1 ? 2 : 1;
    return scored[Math.min(scored.length - 1, Math.floor(rr() * k))].x;
  }
  KP.logic = KP.logic || {};
  KP.logic.bingo = { STAGES: STAGES, LINES: LINES, makeCards: makeCards, hasLine: hasLine, lineCount: lineCount, winningNumbers: winningNumbers, scoreNum: scoreNum, aiPick: aiPick };

  KP.register('bingo', {
    titleKey: 'g_bingo',
    stages: STAGES,
    render: function (root, ctx) {
      var lv = STAGES[ctx.stage].lv;
      var rnd = KP.rng(61900 + ctx.stage * 37 + 5);
      var cards = makeCards(rnd);
      var marked = {}, turn = 1, over = false, calls = 0;
      var status = KP.h('div', { class: 'statusbar', 'data-bg-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-bg-chip': '1' });
      var mineHost = KP.h('div', { class: 'bggrid', 'data-bg-mine': '1' });
      var aiLabel = KP.h('div', { class: 'bglabel', text: KP.t('bg_aiCard') });
      var aiHost = KP.h('div', { class: 'bggrid bggrid--ai', 'data-bg-ai': '1' });
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(KP.h('div', { class: 'bglabel', text: KP.t('bg_myCard') })); root.appendChild(mineHost);
      root.appendChild(aiLabel); root.appendChild(aiHost); root.appendChild(ctrls); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() {
        chip.textContent = KP.t('bg_chip', { c: calls, l: lineCount(cards.mine, marked), a: lineCount(cards.ai, marked) });
        if (!over && turn === 1) status.textContent = KP.t('bg_status');
        if (over) return;
        function fill(host, card, clickable) {
          KP.clear(host);
          for (var i = 0; i < 25; i++) {
            var num = card[i], isM = !!marked[num];
            var b = KP.h('button', { type: 'button', class: 'bgcell' + (isM ? ' is-marked' : ''), 'data-bg-num': String(num), 'data-bg-idx': String(i), 'aria-label': KP.t('bg_cellAria', { n: num }) }, String(num));
            if (clickable) {
              b.disabled = isM || over || turn !== 1;
              b.addEventListener('click', (function (nn) { return function () { playerPick(nn); }; })(num));
            } else b.disabled = true;
            host.appendChild(b);
          }
        }
        fill(mineHost, cards.mine, true);
        fill(aiHost, cards.ai, false);
        KP.logic.bingo.live = { cards: cards, marked: marked, turn: turn, over: over, calls: calls };
      }
      function playerPick(num) {
        if (over || turn !== 1 || marked[num]) return;
        marked[num] = 1; calls++;
        if (KP.sfx) KP.sfx.play('tile');
        var ml = hasLine(cards.mine, marked);
        if (ml) { markLine(mineHost, cards.mine, ml); finish('win'); return; }
        var al = hasLine(cards.ai, marked);
        if (al) { markLine(aiHost, cards.ai, al); finish('lose'); return; }
        turn = 2; paint();
        status.textContent = KP.t('aiThinking');
        setTimeout(function () {
          if (over) return;
          var pick = aiPick(cards, marked, lv, rnd);
          if (pick == null) { finish('draw'); return; }
          marked[pick] = 1; calls++;
          if (KP.sfx) KP.sfx.play('tile');
          var al2 = hasLine(cards.ai, marked);
          if (al2) { markLine(aiHost, cards.ai, al2); finish('lose'); return; }
          var ml2 = hasLine(cards.mine, marked);
          if (ml2) { markLine(mineHost, cards.mine, ml2); finish('win'); return; }
          turn = 1; paint();
        }, 700);
      }
      function markLine(host, card, line) {
        var set = {}; line.cells.forEach(function (ci) { set[card[ci]] = 1; });
        var els = host.querySelectorAll('.bgcell');
        for (var i = 0; i < els.length; i++) if (set[Number(els[i].getAttribute('data-bg-num'))]) els[i].classList.add('is-line');
      }
      function finish(w) {
        over = true; turn = 0; paint();
        if (w === 'win') {
          status.textContent = KP.t('bg_win');
          if (KP.act && KP.act.show) KP.act.show('🎯', KP.t('bg_win'), { sfx: 'win', speak: KP.t('bg_winSpeak') });
          holder.appendChild(ctx.clearStage({ title: KP.t('bg_win'), sub: KP.t('bg_winSub', { c: calls }), stars: '★★★' }));
        } else if (w === 'lose') {
          status.textContent = KP.t('loseTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('bg_loseSub', { c: calls }) }));
        } else {
          status.textContent = KP.t('drawTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('drawTitle'), sub: KP.t('bg_loseSub', { c: calls }) }));
        }
      }
      paint();
    }
  });
})();
