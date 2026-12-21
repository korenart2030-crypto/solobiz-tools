/* GAMEOK v6(pack3) — 24게임 (4개 숫자 사칙연산 · 3문제/단계 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.game24) || []; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function mk(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); return { n: n / g, d: d / g }; }
  function calc(a, b, op) {
    if (op === '+') return mk(a.n * b.d + b.n * a.d, a.d * b.d);
    if (op === '-') return mk(a.n * b.d - b.n * a.d, a.d * b.d);
    if (op === '*') return mk(a.n * b.n, a.d * b.d);
    if (op === '/') { if (b.n === 0) return null; return mk(a.n * b.d, a.d * b.n); }
    return null;
  }
  function solve(nums, limit) {
    var res = [];
    limit = limit || 1;
    function rec(items, steps) {
      if (res.length >= limit) return;
      if (items.length === 1) { if (items[0].n === 24 && items[0].d === 1) res.push(steps.slice()); return; }
      for (var i = 0; i < items.length; i++) for (var j = 0; j < items.length; j++) {
        if (i === j) continue;
        var ops = ['+', '-', '*', '/'];
        for (var o = 0; o < 4; o++) {
          var v = calc(items[i], items[j], ops[o]); if (!v) continue;
          if ((ops[o] === '+' || ops[o] === '*') && i > j) continue;
          var rest = []; for (var k = 0; k < items.length; k++) if (k !== i && k !== j) rest.push(items[k]);
          // new item appended at index i' = rest.length
          rest.push(v);
          rec(rest, steps.concat([{ a: i, b: j, op: ops[o], ni: rest.length - 1 }]));
          if (res.length >= limit) return;
        }
      }
    }
    rec(nums.map(function (v) { return mk(v, 1); }), []);
    return res[0] || null;
  }
  KP.logic = KP.logic || {};
  KP.logic.game24 = { STAGES: STAGES, puz: puz, solve: solve, calc: calc, mk: mk };

  KP.register('game24', {
    titleKey: 'g_game24', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var qNo = 0, over = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-g24-status': '1', text: KP.t('g24_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-g24-chip': '1' });
      var msg = KP.v6.msg();
      var numsRow = KP.h('div', { class: 'v6row', 'data-g24-nums': '1' });
      var opsRow = KP.h('div', { class: 'v6row', 'data-g24-ops': '1' });
      var holder = KP.h('div');
      var items = [], history = [], selA = -1, selOp = null, solvedNow = false;
      ['+', '-', '×', '÷'].forEach(function (sym) {
        var op = { '×': '*', '÷': '/' }[sym] || sym;
        opsRow.appendChild(KP.v6.btn(sym, 'btn--ghost', { 'data-g24-op': op }, function () { pickOp(op); }));
      });
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(numsRow); root.appendChild(opsRow);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('g24_undo'), 'btn--ghost', { 'data-g24-undo': '1' }, undo), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function loadPuzzle() {
        var pz = P.puzzles[qNo];
        items = pz.nums.map(function (v) { return mk(v, 1); });
        history = []; selA = -1; selOp = null; solvedNow = false;
        KP.v6.setMsg(msg, KP.t('g24_prompt'));
        paint();
      }
      function show(v) { return v.d === 1 ? String(v.n) : (v.n + '/' + v.d); }
      function paint() {
        chip.textContent = KP.t('g24_chip', { n: items.length });
        numsRow.innerHTML = '';
        items.forEach(function (v, i) {
          var b = KP.v6.btn(show(v), i === selA ? 'btn--gold' : 'btn--ghost', { 'data-g24-num': String(i) }, function () { pickNum(i); });
          b.style.fontSize = '20px'; b.style.minWidth = '56px';
          numsRow.appendChild(b);
        });
        KP.logic.game24.live = { items: items.map(function (v) { return { n: v.n, d: v.d }; }), selA: selA, selOp: selOp, qNo: qNo, solved: over };
      }
      function pickNum(i) {
        if (over || solvedNow) return;
        if (selA < 0) { selA = i; KP.v6.sfx('click'); paint(); return; }
        if (selOp == null) { selA = i; paint(); return; }
        if (i === selA) { selA = -1; paint(); return; }
        var v = calc(items[selA], items[i], selOp);
        if (!v) { KP.v6.setMsg(msg, KP.t('v6_wrong'), true); return; }
        history.push(items.slice());
        var next = [];
        for (var k = 0; k < items.length; k++) if (k !== selA && k !== i) next.push(items[k]);
        next.push(v);
        items = next; selA = -1; selOp = null; KP.v6.sfx('bounce'); paint();
        if (items.length === 1 && items[0].n === 24 && items[0].d === 1) {
          solvedNow = true; KP.v6.sfx('win');
          if (qNo + 1 < P.puzzles.length) {
            KP.v6.setMsg(msg, KP.t('v6_good'));
            setTimeout(function () { if (over) return; qNo++; loadPuzzle(); }, 700);
          } else {
            over = true;
            KP.v6.win(holder, ctx, { title: KP.t('g24_win'), subKey: 'g24_winSub', vars: { n: qNo + 1 }, speak: KP.t('g24_win') });
          }
        }
      }
      function pickOp(op) { if (over || solvedNow) return; if (selA < 0) { KP.v6.setMsg(msg, KP.t('g24_pickOp')); return; } selOp = op; KP.v6.sfx('click'); paint(); }
      function undo() { if (over || solvedNow) return; if (!history.length) return; items = history.pop(); selA = -1; selOp = null; KP.v6.sfx('click'); paint(); }
      loadPuzzle();
    }
  });
})();
