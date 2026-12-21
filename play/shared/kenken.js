/* GAMEOK v6(pack3) — 켄켄 KenKen (4×4 → 6×6 · 유일해 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { var a = (KP.data && KP.data.v6puz && KP.data.v6puz.kenken) || []; return a; }
  function cageOk(cg, vals) {
    var v = cg.cells.map(function (c) { return vals[c]; });
    if (v.some(function (x) { return !x; })) return null;
    if (cg.op === '=') return v[0] === cg.val;
    if (cg.op === '+') return v.reduce(function (a, b) { return a + b; }, 0) === cg.val;
    if (cg.op === '*') return v.reduce(function (a, b) { return a * b; }, 1) === cg.val;
    if (cg.op === '-') return Math.abs(v[0] - v[1]) === cg.val;
    if (cg.op === '/') return Math.max(v[0], v[1]) === Math.min(v[0], v[1]) * cg.val;
    return true;
  }
  function conflicts(n, vals) {
    var bad = {};
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
      var i = r * n + c; if (!vals[i]) continue;
      for (var k = 0; k < n; k++) {
        if (k !== c && vals[r * n + k] === vals[i]) { bad[i] = 1; bad[r * n + k] = 1; }
        if (k !== r && vals[k * n + c] === vals[i]) { bad[i] = 1; bad[k * n + c] = 1; }
      }
    }
    return bad;
  }
  KP.logic = KP.logic || {};
  KP.logic.kenken = { STAGES: STAGES, puz: puz, cageOk: cageOk, conflicts: conflicts };

  KP.register('kenken', {
    titleKey: 'g_kenken', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var n = P.n, vals = new Array(n * n).fill(0), fixed = new Array(n * n).fill(false), sel = -1, solved = false;
      var cellCage = new Array(n * n).fill(-1), head = {};
      P.cages.forEach(function (cg, ci) { cg.cells.forEach(function (x) { cellCage[x] = ci; }); var m = Math.min.apply(null, cg.cells); head[m] = ci; });
      var status = KP.h('div', { class: 'statusbar v6status', 'data-kk-status': '1', text: KP.t('kk_prompt', { s: n }) });
      var grid = KP.h('div', { class: 'v6grid', 'data-kk-grid': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(' + n + ',1fr);width:min(92vw,' + (n === 6 ? 360 : 320) + 'px)';
      var cells = [], valEls = [];
      for (var i = 0; i < n * n; i++) {
        var b = KP.h('button', { class: 'v6cell', type: 'button', 'data-kk-cell': String(i) });
        if (head[i] != null) { var cg = P.cages[head[i]]; b.appendChild(KP.h('span', { class: 'v6cell__corner', text: cg.op === '=' ? String(cg.val) : (cg.val + cg.op) })); }
        var vs = KP.h('span', { text: '', style: 'font-size:inherit;font-weight:900;color:#123329' });
        b.appendChild(vs); valEls.push(vs);
        b.addEventListener('click', (function (ii) { return function () { if (solved) return; sel = ii; KP.v6.sfx('click'); paint(); }; })(i));
        grid.appendChild(b); cells.push(b);
      }
      var pad = KP.h('div', { class: 'v6row', 'data-kk-pad': '1' });
      for (var d = 1; d <= n; d++) (function (dd) {
        pad.appendChild(KP.v6.btn(String(dd), 'btn--ghost', { 'data-kk-num': String(dd) }, function () { input(dd); }));
      })(d);
      pad.appendChild(KP.v6.btn('⌫', 'btn--ghost', { 'data-kk-num': '0' }, function () { input(0); }));
      var hintBtn = KP.v6.btn(KP.t('v6_hint'), 'btn--ghost', { 'data-kn-hint': '1' }, function () { hint(); });
      var againBtn = KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(grid); root.appendChild(pad); root.appendChild(KP.h('div', { class: 'v6row' }, [hintBtn, againBtn])); root.appendChild(holder);
      ctx.onCleanup(function () { solved = true; });

      function paint() {
        var bad = conflicts(n, vals);
        for (var i = 0; i < n * n; i++) {
          var b = cells[i];
          valEls[i].textContent = vals[i] ? String(vals[i]) : '';
          b.className = 'v6cell' + (i === sel ? ' is-sel' : '') + (fixed[i] ? ' is-given' : '') + (bad[i] ? ' is-bad' : '');
        }
        KP.logic.kenken.live = { vals: vals.slice(), sel: sel, solved: solved };
      }
      function input(v) {
        if (solved) return;
        if (sel < 0) { KP.v6.toast(KP.t('kk_pick')); return; }
        if (fixed[sel]) return;
        vals[sel] = v; KP.v6.sfx('tile'); paint(); check();
      }
      function check() {
        if (vals.some(function (x) { return !x; })) return;
        var bad = conflicts(n, vals); if (Object.keys(bad).length) return;
        for (var ci = 0; ci < P.cages.length; ci++) if (cageOk(P.cages[ci], vals) !== true) return;
        solved = true;
        status.textContent = KP.t('kk_win');
        KP.v6.win(holder, ctx, { title: KP.t('kk_win'), subKey: 'kk_winSub', vars: { s: n }, speak: KP.t('kk_win') });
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
