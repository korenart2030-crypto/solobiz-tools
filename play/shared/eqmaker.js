/* GAMEOK v6(pack3) — 수식 만들기 (연산 넣어 목표 숫자 만들기 · 3문제/단계 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.eqmaker) || []; }
  function evalOps(nums, ops) {
    // standard precedence: * / first, then + -
    var vals = nums.slice(), ops2 = ops.slice();
    for (var i = 0; i < ops2.length;) {
      if (ops2[i] === '*') { vals.splice(i, 2, vals[i] * vals[i + 1]); ops2.splice(i, 1); }
      else if (ops2[i] === '/') { if (vals[i + 1] === 0 || vals[i] % vals[i + 1] !== 0) return { val: NaN }; vals.splice(i, 2, vals[i] / vals[i + 1]); ops2.splice(i, 1); }
      else i++;
    }
    var res = vals[0];
    for (var k = 0; k < ops2.length; k++) res = ops2[k] === '+' ? res + vals[k + 1] : res - vals[k + 1];
    return { val: res };
  }
  var SYM = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  var ORDER = ['+', '-', '*', '/'];
  KP.logic = KP.logic || {};
  KP.logic.eqmaker = { STAGES: STAGES, puz: puz, evalOps: evalOps };

  KP.register('eqmaker', {
    titleKey: 'g_eqmaker', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var qNo = 0, over = false, ops = [], nums = [];
      var status = KP.h('div', { class: 'statusbar v6status', 'data-eq-status': '1' });
      var msg = KP.v6.msg();
      var row = KP.h('div', { class: 'v6row', 'data-eq-row': '1' });
      var checkBtn = KP.v6.btn(KP.t('eq_check'), 'btn--primary', { 'data-eq-check': '1' }, function () { checkEq(); });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(row); root.appendChild(KP.h('div', { class: 'v6row' }, [checkBtn, KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(msg); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });
      function load() {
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
                if (over) return; ops[ix] = ORDER[(ORDER.indexOf(ops[ix]) + 1) % 4]; KP.v6.sfx('click'); paint();
              });
              b.style.minWidth = '44px'; b.style.fontSize = '19px';
              row.appendChild(b);
            })(i);
          }
        });
        KP.logic.eqmaker.live = { nums: nums.slice(), ops: ops.slice(), qNo: qNo, solved: over };
      }
      function checkEq() {
        if (over) return;
        var pz = P.puzzles[qNo];
        var r = evalOps(nums, ops);
        if (r.val === pz.target) {
          KP.v6.sfx('win'); KP.v6.setMsg(msg, KP.t('v6_good'));
          if (qNo + 1 < P.puzzles.length) { qNo++; setTimeout(function () { if (!over) load(); }, 650); }
          else { over = true; KP.v6.win(holder, ctx, { title: KP.t('eq_win'), subKey: 'eq_winSub', vars: { t: pz.target }, speak: KP.t('eq_win') }); }
        } else { KP.v6.sfx('click'); KP.v6.setMsg(msg, KP.t('eq_bad', { t: pz.target }), true); }
      }
      load();
    }
  });
})();
