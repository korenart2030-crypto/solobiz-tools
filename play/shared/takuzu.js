/* GAMEOK v6(pack3) — 바이너리 Takuzu (4×4 → 8×8 유일해 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.takuzu) || []; }
  function lineOk(v) { var n = v.length, h = n / 2, c1 = 0, c2 = 0; for (var i = 0; i < n; i++) { if (!v[i]) continue; if (v[i] === 1) c1++; else c2++; } if (c1 > h || c2 > h) return false; for (var k = 0; k < n - 2; k++) if (v[k] && v[k] === v[k + 1] && v[k] === v[k + 2]) return false; return true; }
  function validAll(P, vals) {
    var n = P.n, rows = [], cols = [];
    for (var r = 0; r < n; r++) {
      var row = vals.slice(r * n, r * n + n); if (!lineOk(row)) return false;
      if (row.every(function (x) { return x > 0; })) { if (row.filter(function (x) { return x === 1; }).length !== n / 2) return false; var key = row.join(''); if (rows.indexOf(key) >= 0) return false; rows.push(key); }
    }
    for (var c = 0; c < n; c++) {
      var col = []; for (var rr = 0; rr < n; rr++) col.push(vals[rr * n + c]);
      if (!lineOk(col)) return false;
      if (col.every(function (x) { return x > 0; })) { if (col.filter(function (x) { return x === 1; }).length !== n / 2) return false; var key2 = col.join(''); if (cols.indexOf(key2) >= 0) return false; cols.push(key2); }
    }
    return true;
  }
  KP.logic = KP.logic || {};
  KP.logic.takuzu = { STAGES: STAGES, puz: puz, validAll: validAll, lineOk: lineOk };

  KP.register('takuzu', {
    titleKey: 'g_takuzu', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var n = P.n, vals = P.givens.slice(), fixed = P.givens.map(function (v) { return v > 0; }), solved = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-tz-status': '1', text: KP.t('tz_prompt', { s: n }) });
      var grid = KP.h('div', { class: 'v6grid', 'data-tz-grid': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(' + n + ',1fr);width:min(92vw,' + (n === 8 ? 356 : 320) + 'px)';
      var cells = [];
      for (var i = 0; i < n * n; i++) {
        (function (idx) {
          var b = KP.h('button', { class: 'v6cell', type: 'button', 'data-tz-cell': String(idx), text: vals[idx] === 1 ? '0' : (vals[idx] === 2 ? '1' : '') });
          b.addEventListener('click', function () { cycle(idx); });
          grid.appendChild(b); cells.push(b);
        })(i);
      }
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(grid);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--ghost', { 'data-kn-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { solved = true; });
      function paint() {
        for (var i = 0; i < n * n; i++) {
          cells[i].textContent = vals[i] === 1 ? '0' : (vals[i] === 2 ? '1' : '');
          cells[i].className = 'v6cell' + (vals[i] ? ' is-sel' : '') + (fixed[i] ? ' is-given' : '');
        }
        KP.logic.takuzu.live = { vals: vals.slice(), solved: solved };
      }
      function cycle(idx) {
        if (solved || fixed[idx]) return;
        vals[idx] = (vals[idx] + 1) % 3; KP.v6.sfx('tile'); paint();
        if (validAll(P, vals) && vals.every(function (x) { return x > 0; })) {
          solved = true; status.textContent = KP.t('tz_win');
          KP.v6.win(holder, ctx, { title: KP.t('tz_win'), subKey: 'tz_winSub', vars: { s: n }, speak: KP.t('tz_win') });
        }
      }
      function hint() {
        if (solved) return;
        for (var i = 0; i < n * n; i++) if (vals[i] !== P.sol[i]) { vals[i] = P.sol[i]; fixed[i] = true; break; }
        KP.v6.sfx('gogo'); paint();
        if (validAll(P, vals) && vals.every(function (x) { return x > 0; })) {
          solved = true; status.textContent = KP.t('tz_win');
          KP.v6.win(holder, ctx, { title: KP.t('tz_win'), subKey: 'tz_winSub', vars: { s: n }, speak: KP.t('tz_win') });
        }
      }
      paint();
    }
  });
})();
