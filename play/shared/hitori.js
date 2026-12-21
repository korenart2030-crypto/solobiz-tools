/* GAMEOK v6(pack3) — 히토리 (5×5→7×7 유일해 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.hitori) || []; }
  function isSolved(P, blk) {
    var n = P.n, g = P.grid;
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
      var i = r * n + c;
      if (blk[i]) {
        if ((c + 1 < n && blk[i + 1]) || (r + 1 < n && blk[i + n])) return false;
      } else {
        for (var cc = 0; cc < n; cc++) if (cc !== c && !blk[r * n + cc] && g[r * n + cc] === g[i]) return false;
        for (var rr = 0; rr < n; rr++) if (rr !== r && !blk[rr * n + c] && g[rr * n + c] === g[i]) return false;
      }
    }
    // white connected
    var first = -1; for (var k = 0; k < n * n; k++) if (!blk[k]) { first = k; break; }
    if (first < 0) return false;
    var seen = {}; seen[first] = 1; var st = [first], cnt = 0;
    while (st.length) {
      var x = st.pop(); cnt++; var xr = Math.floor(x / n), xc = x % n;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var rr2 = xr + d[0], cc2 = xc + d[1];
        if (rr2 >= 0 && cc2 >= 0 && rr2 < n && cc2 < n) { var j = rr2 * n + cc2; if (!blk[j] && !seen[j]) { seen[j] = 1; st.push(j); } }
      });
    }
    var whites = 0; for (var t = 0; t < n * n; t++) if (!blk[t]) whites++;
    return cnt === whites;
  }
  KP.logic = KP.logic || {};
  KP.logic.hitori = { STAGES: STAGES, puz: puz, isSolved: isSolved };

  KP.register('hitori', {
    titleKey: 'g_hitori', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var n = P.n, blk = new Array(n * n).fill(0), over = false, init = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-hi-status': '1', text: KP.t('hi_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-hi-chip': '1' });
      var msg = KP.v6.msg();
      var grid = KP.h('div', { class: 'v6grid', 'data-hi-grid': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(' + n + ',1fr);width:min(92vw,' + (n === 7 ? 356 : 336) + 'px)';
      var cells = [];
      for (var i = 0; i < n * n; i++) {
        (function (idx) {
          var b = KP.h('button', { class: 'v6cell', type: 'button', 'data-hi-cell': String(idx), text: String(P.grid[idx]) });
          b.addEventListener('click', function () { if (over) return; blk[idx] = blk[idx] ? 0 : 1; KP.v6.sfx('tile'); paint(); });
          grid.appendChild(b); cells.push(b);
        })(i);
      }
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(grid);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--ghost', { 'data-kn-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });
      function paint() {
        var cnt = 0;
        for (var i = 0; i < n * n; i++) { cells[i].className = 'v6cell' + (blk[i] ? ' is-dark' : ''); if (blk[i]) cnt++; }
        chip.textContent = KP.t('hi_chip', { b: cnt });
        KP.logic.hitori.live = { blk: blk.slice(), solved: over };
        if (!over && isSolved(P, blk)) {
          over = true; status.textContent = KP.t('hi_win');
          KP.v6.win(holder, ctx, { title: KP.t('hi_win'), subKey: 'hi_winSub', vars: { s: n }, speak: KP.t('hi_win') });
        }
      }
      function hint() {
        if (over) return;
        var sol = {}; P.black.forEach(function (x) { sol[x] = 1; });
        for (var i = 0; i < n * n; i++) if (!!blk[i] !== !!sol[i]) { blk[i] = sol[i] ? 1 : 0; KP.v6.sfx('gogo'); paint(); return; }
      }
      paint();
    }
  });
})();
