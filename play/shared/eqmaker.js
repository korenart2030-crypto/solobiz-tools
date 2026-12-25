/* GAMEOK v6(pack3) — 수식 만들기 (연산 넣어 목표 숫자 만들기 · 3문제/단계 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.eqmaker) || []; }
  function evalOps(nums, ops) {
    // Keep fractions exact across products and quotients.
    var sumN = 0, sumD = 1, n = nums[0], d = 1;
    for (var i = 0; i < ops.length; i++) {
      var op = ops[i], v = nums[i + 1];
      if (op === '*') n *= v;
      else if (op === '/') {
        if (v === 0) return { val: NaN };
        d *= v;
      } else if (op === '+' || op === '-') {
        sumN = sumN * d + n * sumD; sumD *= d;
        n = op === '+' ? v : -v; d = 1;
      } else return { val: NaN };
    }
    return { val: (sumN * d + n * sumD) / (sumD * d) };
  }
  var SYM = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  var ORDER = ['+', '-', '*', '/'];
  KP.logic = KP.logic || {};
  KP.logic.eqmaker = { STAGES: STAGES, puz: puz, evalOps: evalOps };

  KP.register('eqmaker', {
    titleKey: 'g_eqmaker', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var qNo = 0, over = false, locked = false, ops = [], nums = [];
      var status = KP.h('div', { class: 'statusbar v6status', 'data-eq-status': '1' });
      var msg = KP.v6.msg();
      var row = KP.h('div', { class: 'v6row', 'data-eq-row': '1' });
      var checkBtn = KP.v6.btn(KP.t('eq_check'), 'btn--primary', { 'data-eq-check': '1' }, function () { checkEq(); });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(row); root.appendChild(KP.h('div', { class: 'v6row' }, [checkBtn, KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(msg); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });
      function load() {
        locked = false; checkBtn.disabled = false;
        var pz = P.puzzles[qNo];
        nums = pz.nums.slice(); ops = new Array(nums.length - 1).fill('+');
        status.textContent = KP.t('eq_prompt', { t: pz.target });
        KP.v6.setMsg(msg, '');
        paint();
      }
      function paint() {
        row.innerHTML = '';
        nums.forEach(function (n, i) {
          row.appendChild(KP.h('div', { class: 'v6chip', 'data-eq-num': String(i), text: String(n), style: 'font-size:19px;min-width:40px;justify-content:center' }));
          if (i < nums.length - 1) {
            (function (ix) {
              var b = KP.v6.btn(SYM[ops[ix]], 'btn--gold', { 'data-eq-slot': String(ix) }, function () {
                if (over || locked) return; ops[ix] = ORDER[(ORDER.indexOf(ops[ix]) + 1) % 4]; KP.v6.sfx('click'); paint();
              });
              b.style.minWidth = '44px'; b.style.fontSize = '19px';
              row.appendChild(b);
            })(i);
          }
        });
        KP.logic.eqmaker.live = { nums: nums.slice(), ops: ops.slice(), qNo: qNo, solved: over };
      }
      function checkEq() {
        if (over || locked) return;
        var pz = P.puzzles[qNo];
        var r = evalOps(nums, ops);
        if (r.val === pz.target) {
          locked = true; checkBtn.disabled = true;
          KP.v6.sfx('win'); KP.v6.setMsg(msg, KP.t('v6_good'));
          if (qNo + 1 < P.puzzles.length) { setTimeout(function () { if (!over) { qNo++; load(); } }, 650); }
          else { over = true; KP.v6.win(holder, ctx, { title: KP.t('eq_win'), subKey: 'eq_winSub', vars: { t: pz.target }, speak: KP.t('eq_win') }); }
        } else { KP.v6.sfx('click'); KP.v6.setMsg(msg, KP.t('eq_bad', { t: pz.target }), true); }
      }
      load();
    }
  });
})();
