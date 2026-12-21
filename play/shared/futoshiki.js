/* GAMEOK v6(pack3) — 후토시키 (부등호 퍼즐 · 4×4→6×6 유일해 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.futoshiki) || []; }
  function validAll(P, vals) {
    var n = P.n;
    for (var r = 0; r < n; r++) { var s = {}; for (var c = 0; c < n; c++) { var v = vals[r * n + c]; if (!v) continue; if (s[v]) return false; s[v] = 1; } }
    for (var c2 = 0; c2 < n; c2++) { var s2 = {}; for (var r2 = 0; r2 < n; r2++) { var v2 = vals[r2 * n + c2]; if (!v2) continue; if (s2[v2]) return false; s2[v2] = 1; } }
    for (var k = 0; k < P.ineq.length; k++) { var a = P.ineq[k][0], b = P.ineq[k][1]; if (vals[a] && vals[b] && !(vals[a] < vals[b])) return false; }
    return true;
  }
  KP.logic = KP.logic || {};
  KP.logic.futoshiki = { STAGES: STAGES, puz: puz, validAll: validAll };

  KP.register('futoshiki', {
    titleKey: 'g_futoshiki', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var n = P.n, vals = P.givens.slice(), fixed = P.givens.map(function (v) { return !!v; }), sel = -1, solved = false;
      var rel = {};
      P.ineq.forEach(function (ab) {
        var a = ab[0], b = ab[1];
        if (Math.floor(a / n) === Math.floor(b / n)) {
          var left = a < b ? a : b, right = a < b ? b : a;
          rel['h' + left] = (left === a) ? '<' : '>';
        } else {
          var top = a < b ? a : b, bot = a < b ? b : a;
          rel['v' + top] = (top === a) ? '^' : 'v';
        }
      });
      var status = KP.h('div', { class: 'statusbar v6status', 'data-fu-status': '1', text: KP.t('fu_prompt', { s: n }) });
      var grid = KP.h('div', { class: 'v6grid', 'data-fu-grid': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(' + n + ',1fr);width:min(92vw,' + (n === 6 ? 360 : 320) + 'px);gap:6px';
      var cells = [];
      for (var i = 0; i < n * n; i++) {
        (function (idx) {
          var b = KP.h('button', { class: 'v6cell', type: 'button', 'data-fu-cell': String(idx) });
          if (rel['h' + idx]) b.appendChild(KP.h('span', { style: 'position:absolute;right:1px;top:50%;transform:translateY(-50%);font-size:11px;color:#CA6F1E', text: rel['h' + idx] }));
          if (rel['v' + idx]) b.appendChild(KP.h('span', { style: 'position:absolute;left:50%;bottom:0;transform:translateX(-50%);font-size:10px;color:#CA6F1E', text: rel['v' + idx] }));
          b.appendChild(KP.h('span', { text: '' }));
          b.addEventListener('click', function () { if (solved) return; sel = idx; KP.v6.sfx('click'); paint(); });
          grid.appendChild(b); cells.push(b);
        })(i);
      }
      var pad = KP.h('div', { class: 'v6row', 'data-fu-pad': '1' });
      for (var d = 1; d <= n; d++) (function (dd) { pad.appendChild(KP.v6.btn(String(dd), 'btn--ghost', { 'data-fu-num': String(dd) }, function () { input(dd); })); })(d);
      pad.appendChild(KP.v6.btn('⌫', 'btn--ghost', { 'data-fu-num': '0' }, function () { input(0); }));
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(grid); root.appendChild(pad);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--ghost', { 'data-kn-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { solved = true; });
      function paint() {
        for (var i = 0; i < n * n; i++) {
          cells[i].lastChild.textContent = vals[i] ? String(vals[i]) : '';
          cells[i].className = 'v6cell' + (i === sel ? ' is-sel' : '') + (fixed[i] ? ' is-given' : '') + (!validAll(P, vals) && vals[i] ? ' is-bad' : '');
        }
        KP.logic.futoshiki.live = { vals: vals.slice(), sel: sel, solved: solved };
      }
      function input(v) {
        if (solved) return;
        if (sel < 0) { KP.v6.toast(KP.t('fu_pick')); return; }
        if (fixed[sel]) return;
        vals[sel] = v; KP.v6.sfx('tile'); paint();
        if (vals.every(function (x) { return x > 0; }) && validAll(P, vals)) {
          solved = true; status.textContent = KP.t('fu_win');
          KP.v6.win(holder, ctx, { title: KP.t('fu_win'), subKey: 'fu_winSub', vars: { s: n }, speak: KP.t('fu_win') });
        }
      }
      function hint() {
        if (solved) return;
        for (var i = 0; i < n * n; i++) if (vals[i] !== P.sol[i]) { vals[i] = P.sol[i]; fixed[i] = true; sel = i; break; }
        KP.v6.sfx('gogo'); paint();
        if (vals.every(function (x) { return x > 0; }) && validAll(P, vals)) {
          solved = true; status.textContent = KP.t('fu_win');
          KP.v6.win(holder, ctx, { title: KP.t('fu_win'), subKey: 'fu_winSub', vars: { s: n }, speak: KP.t('fu_win') });
        }
      }
      paint();
    }
  });
})();
