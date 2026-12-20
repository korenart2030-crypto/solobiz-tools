/* GAMEOK 5탄(pack2) — 스도쿠 X (대각선 스도쿠 · 4×4 → 9×9 · 유일해 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = [];
  for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function data() { return (KP.data && KP.data.sudokuX && KP.data.sudokuX.stages) || []; }
  function isDiag(idx, s) { var r = Math.floor(idx / s), c = idx % s; return r === c || r + c === s - 1; }
  function conflicts(val, s, br, bc) {
    var bad = {};
    for (var i = 0; i < s * s; i++) {
      if (!val[i]) continue;
      var r = Math.floor(i / s), c = i % s;
      for (var j = i + 1; j < s * s; j++) {
        if (val[j] !== val[i]) continue;
        var r2 = Math.floor(j / s), c2 = j % s;
        var sameBox = Math.floor(r / br) === Math.floor(r2 / br) && Math.floor(c / bc) === Math.floor(c2 / bc);
        var sameDiag = isDiag(i, s) && isDiag(j, s) && ((r === c && r2 === c2) || (r + c === s - 1 && r2 + c2 === s - 1));
        if (r === r2 || c === c2 || sameBox || sameDiag) { bad[i] = 1; bad[j] = 1; }
      }
    }
    return bad;
  }
  KP.logic = KP.logic || {};
  KP.logic.sudokuX = { STAGES: STAGES, data: data, isDiag: isDiag, conflicts: conflicts };

  KP.register('sudokux', {
    titleKey: 'g_sudokux',
    stages: STAGES,
    render: function (root, ctx) {
      var sd = data()[ctx.stage];
      if (!sd) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var s = sd.s, br = sd.br, bc = sd.bc;
      var val = sd.puzzle.slice(), fixed = sd.puzzle.map(function (v) { return !!v; });
      var sel = -1, solved = false;
      var status = KP.h('div', { class: 'statusbar', 'data-sx-status': '1', 'aria-live': 'polite', text: KP.t('sx_prompt', { s: s }) });
      var gridEl = KP.h('div', { class: 'sudgrid sxgrid', 'data-sx-grid': '1' });
      gridEl.style.gridTemplateColumns = 'repeat(' + s + ', 1fr)';
      gridEl.style.gridTemplateRows = 'repeat(' + s + ', 1fr)';
      var cells = [];
      for (var r = 0; r < s; r++) for (var c = 0; c < s; c++) {
        var idx = r * s + c, cls = 'sudcell';
        if ((c + 1) % bc === 0 && c !== s - 1) cls += ' br';
        if ((r + 1) % br === 0 && r !== s - 1) cls += ' bb';
        if (c === s - 1) cls += ' br-last';
        if (r === s - 1) cls += ' bb-last';
        if (isDiag(idx, s)) cls += ' sx-diag';
        var b = KP.h('button', { class: cls, type: 'button', 'data-idx': String(idx) }, '');
        b.addEventListener('click', (function (ii) { return function () { onCell(ii); }; })(idx));
        gridEl.appendChild(b); cells.push(b);
      }
      var numRow = KP.h('div', { class: 'numrow' });
      for (var d = 1; d <= s; d++) {
        (function (dd) {
          numRow.appendChild(KP.h('button', { class: 'numbtn', type: 'button', 'data-num': String(dd), onclick: function () { input(dd); } }, '' + dd));
        })(d);
      }
      numRow.appendChild(KP.h('button', { class: 'numbtn numbtn--erase', type: 'button', 'data-num': '0', onclick: function () { input(0); } }, KP.t('erase')));
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-hint': '1', onclick: hint }, KP.t('hint')),
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); } }, KP.t('again'))
      ]);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(gridEl); root.appendChild(numRow); root.appendChild(ctrls); root.appendChild(holder);
      paint();

      function paint() {
        var bad = conflicts(val, s, br, bc);
        for (var i = 0; i < s * s; i++) {
          var b = cells[i];
          b.textContent = val[i] ? String(val[i]) : '';
          b.classList.toggle('is-given', fixed[i]);
          b.classList.toggle('is-sel', i === sel);
          b.classList.toggle('is-bad', !!bad[i]);
        }
        KP.logic.sudokuX.live = { val: val, sol: sd.sol, s: s, sel: sel, solved: solved };
      }
      function onCell(idx) { if (solved) return; sel = idx; if (KP.sfx) KP.sfx.play('click'); paint(); }
      function input(d) {
        if (solved) return;
        if (sel < 0 || fixed[sel]) { status.textContent = KP.t('sudPick'); return; }
        val[sel] = d; if (KP.sfx) KP.sfx.play('tile'); paint(); checkDone();
      }
      function checkDone() {
        for (var i = 0; i < s * s; i++) if (val[i] !== sd.sol[i]) return;
        solved = true;
        status.textContent = KP.t('sx_win');
        if (KP.sfx) KP.sfx.play('win');
        if (KP.act && KP.act.show) KP.act.show('✖️', KP.t('sx_win'), { sfx: 'win', speak: KP.t('sx_winSpeak') });
        holder.appendChild(ctx.clearStage({ title: KP.t('sx_win'), sub: KP.t('sx_winSub', { s: s }), stars: '★★★' }));
      }
      function hint() {
        if (solved) return;
        var target = (sel >= 0 && !fixed[sel] && val[sel] !== sd.sol[sel]) ? sel : -1;
        if (target < 0) { for (var i = 0; i < s * s; i++) if (val[i] !== sd.sol[i]) { target = i; break; } }
        if (target < 0) return;
        val[target] = sd.sol[target]; fixed[target] = true; sel = target;
        if (KP.sfx) KP.sfx.play('gogo');
        paint(); checkDone();
      }
    }
  });
})();
