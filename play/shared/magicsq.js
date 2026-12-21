/* GAMEOK v6(pack3) — 마방진 3×3→5×5 (모든 줄의 합이 같게 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.magicsq) || []; }
  function isMagic(P, vals) {
    var n = P.n, tot = n * n;
    if (vals.some(function (v) { return !v; })) return false;
    var seen = {};
    for (var i = 0; i < vals.length; i++) { if (vals[i] < 1 || vals[i] > tot || seen[vals[i]]) return false; seen[vals[i]] = 1; }
    for (var r = 0; r < n; r++) { var s = 0; for (var c = 0; c < n; c++) s += vals[r * n + c]; if (s !== P.magic) return false; }
    for (var c2 = 0; c2 < n; c2++) { var s2 = 0; for (var r2 = 0; r2 < n; r2++) s2 += vals[r2 * n + c2]; if (s2 !== P.magic) return false; }
    var d1 = 0, d2 = 0; for (var k = 0; k < n; k++) { d1 += vals[k * n + k]; d2 += vals[k * n + (n - 1 - k)]; }
    return d1 === P.magic && d2 === P.magic;
  }
  KP.logic = KP.logic || {};
  KP.logic.magicsq = { STAGES: STAGES, puz: puz, isMagic: isMagic };

  KP.register('magicsq', {
    titleKey: 'g_magicsq', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var n = P.n, tot = n * n, vals = P.givens.slice(), fixed = P.givens.map(function (v) { return !!v; }), sel = -1, solved = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-mq-status': '1', text: KP.t('mq_prompt', { s: n, m: P.magic }) });
      var grid = KP.h('div', { class: 'v6grid', 'data-mq-grid': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(' + n + ',1fr);width:min(92vw,' + (n === 5 ? 340 : (n === 4 ? 320 : 280)) + 'px)';
      var cells = [];
      for (var i = 0; i < n * n; i++) {
        (function (idx) {
          var b = KP.h('button', { class: 'v6cell', type: 'button', 'data-mq-cell': String(idx), text: vals[idx] ? String(vals[idx]) : '' });
          b.addEventListener('click', function () { if (solved) return; sel = idx; KP.v6.sfx('click'); paint(); });
          grid.appendChild(b); cells.push(b);
        })(i);
      }
      var pad = KP.h('div', { class: 'v6row', 'data-mq-pad': '1' });
      for (var d = 1; d <= tot; d++) (function (dd) { pad.appendChild(KP.v6.btn(String(dd), 'btn--ghost', { 'data-mq-num': String(dd) }, function () { input(dd); })); })(d);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(grid); root.appendChild(pad);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--ghost', { 'data-kn-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { solved = true; });
      function paint() {
        for (var i = 0; i < n * n; i++) { cells[i].textContent = vals[i] ? String(vals[i]) : ''; cells[i].className = 'v6cell' + (i === sel ? ' is-sel' : '') + (fixed[i] ? ' is-given' : ''); }
        KP.logic.magicsq.live = { vals: vals.slice(), sel: sel, solved: solved };
      }
      function check() {
        if (isMagic(P, vals)) {
          solved = true; status.textContent = KP.t('mq_win');
          KP.v6.win(holder, ctx, { title: KP.t('mq_win'), subKey: 'mq_winSub', vars: { s: n, m: P.magic }, speak: KP.t('mq_win') });
          return true;
        }
        return false;
      }
      function input(v) {
        if (solved) return;
        if (sel < 0 || fixed[sel]) { if (sel < 0) KP.v6.toast(KP.t('v6_tapCell')); return; }
        vals[sel] = v; KP.v6.sfx('tile'); paint(); check();
      }
      function hint() {
        if (solved) return;
        for (var i = 0; i < n * n; i++) if (vals[i] !== P.sol[i]) { vals[i] = P.sol[i]; fixed[i] = true; sel = i; break; }
        KP.v6.sfx('gogo'); paint(); check();
      }
      paint();
    }
  });
})();
