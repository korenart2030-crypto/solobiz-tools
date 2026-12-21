/* GAMEOK v6(pack3) — 누리카베 (5×5→7×7 유일해 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.nurikabe) || []; }
  function check(P, st) {
    var n = P.n, i;
    for (i = 0; i < n * n; i++) if (!st[i]) return false;
    // islands: connected size == clue, one clue each
    var seen = {};
    for (i = 0; i < n * n; i++) {
      if (st[i] !== 1 || seen[i]) continue;
      var stack = [i], cells = 0, clues = 0; seen[i] = 1;
      while (stack.length) {
        var x = stack.pop(); cells++;
        if (P.clues[x]) clues = P.clues[x];
        var xr = Math.floor(x / n), xc = x % n;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
          var rr = xr + d[0], cc = xc + d[1];
          if (rr >= 0 && cc >= 0 && rr < n && cc < n) { var j = rr * n + cc; if (st[j] === 1 && !seen[j]) { seen[j] = 1; stack.push(j); } }
        });
      }
      if (!clues || cells !== clues) return false;
    }
    // every clue cell is island
    for (i = 0; i < n * n; i++) if (P.clues[i] && st[i] !== 1) return false;
    // no 2x2 water & water connected
    for (var r = 0; r < n - 1; r++) for (var c = 0; c < n - 1; c++) {
      if (st[r * n + c] === 2 && st[r * n + c + 1] === 2 && st[(r + 1) * n + c] === 2 && st[(r + 1) * n + c + 1] === 2) return false;
    }
    var first = -1; for (i = 0; i < n * n; i++) if (st[i] === 2) { first = i; break; }
    if (first < 0) return false;
    var ws = { }; ws[first] = 1; var wst = [first], wcnt = 0, total = 0;
    for (i = 0; i < n * n; i++) if (st[i] === 2) total++;
    while (wst.length) {
      var y = wst.pop(); wcnt++; var yr = Math.floor(y / n), yc = y % n;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var rr2 = yr + d[0], cc2 = yc + d[1];
        if (rr2 >= 0 && cc2 >= 0 && rr2 < n && cc2 < n) { var j2 = rr2 * n + cc2; if (st[j2] === 2 && !ws[j2]) { ws[j2] = 1; wst.push(j2); } }
      });
    }
    return wcnt === total;
  }
  KP.logic = KP.logic || {};
  KP.logic.nurikabe = { STAGES: STAGES, puz: puz, check: check };

  KP.register('nurikabe', {
    titleKey: 'g_nurikabe', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var n = P.n, st = new Array(n * n).fill(0), over = false;
      for (var i = 0; i < n * n; i++) if (P.clues[i]) st[i] = 1;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-nk-status': '1', text: KP.t('nk_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-nk-chip': '1' });
      var msg = KP.v6.msg();
      var grid = KP.h('div', { class: 'v6grid', 'data-nk-grid': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(' + n + ',1fr);width:min(92vw,' + (n === 7 ? 356 : 336) + 'px)';
      var cells = [];
      for (var k = 0; k < n * n; k++) {
        (function (idx) {
          var b = KP.h('button', { class: 'v6cell', type: 'button', 'data-nk-cell': String(idx) });
          if (P.clues[idx]) { b.appendChild(KP.h('b', { text: String(P.clues[idx]) })); b.appendChild(KP.h('span', { text: '' })); }
          else b.appendChild(KP.h('span', { text: '' }));
          b.addEventListener('click', function () {
            if (over || P.clues[idx]) return;
            st[idx] = (st[idx] + 1) % 3; KP.v6.sfx('tile'); paint();
          });
          grid.appendChild(b); cells.push(b);
        })(k);
      }
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(grid);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--ghost', { 'data-kn-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });
      function paint() {
        var ic = 0, wc = 0;
        for (var i = 0; i < n * n; i++) {
          var v = st[i];
          if (v === 1) ic++; if (v === 2) wc++;
          cells[i].className = 'v6cell' + (v === 1 ? ' is-done' : (v === 2 ? ' is-dark' : ''));
          if (P.clues[i]) cells[i].children[1].textContent = '';
          else cells[i].firstChild.textContent = v === 1 ? '🏝' : (v === 2 ? '' : '');
        }
        chip.textContent = KP.t('nk_chip', { i: ic, w: wc });
        KP.logic.nurikabe.live = { st: st.slice(), solved: over };
        if (!over && check(P, st)) {
          over = true; status.textContent = KP.t('nk_win');
          KP.v6.win(holder, ctx, { title: KP.t('nk_win'), subKey: 'nk_winSub', vars: { s: n }, speak: KP.t('nk_win') });
        }
      }
      function hint() {
        if (over) return;
        for (var i = 0; i < n * n; i++) {
          var want = P.sol[i] > 0 ? 1 : 2;
          if (st[i] !== want) { st[i] = want; KP.v6.sfx('gogo'); paint(); return; }
        }
      }
      paint();
    }
  });
})();
