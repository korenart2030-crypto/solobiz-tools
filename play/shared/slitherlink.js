/* GAMEOK v6(pack3) — 슬리더링크 (단일 고리 · 5×5→7×7 유일해 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.slitherlink) || []; }
  function cluesOf(n, H, V) {
    var out = [];
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) { var k = 0; if (H[r][c]) k++; if (H[r + 1][c]) k++; if (V[r][c]) k++; if (V[r][c + 1]) k++; out.push(k); }
    return out;
  }
  function loopOk(n, H, V) {
    var deg = {};
    function bump(k) { deg[k] = (deg[k] || 0) + 1; }
    for (var r = 0; r <= n; r++) for (var c = 0; c < n; c++) if (H[r][c]) { bump(r + ',' + c); bump(r + ',' + (c + 1)); }
    for (var r2 = 0; r2 < n; r2++) for (var c2 = 0; c2 <= n; c2++) if (V[r2][c2]) { bump(r2 + ',' + c2); bump((r2 + 1) + ',' + c2); }
    var keys = Object.keys(deg);
    if (!keys.length) return false;
    for (var i = 0; i < keys.length; i++) if (deg[keys[i]] !== 2) return false;
    var seen = {}; var st = [keys[0]]; seen[keys[0]] = 1;
    while (st.length) {
      var parts = st.pop().split(','), r3 = +parts[0], c3 = +parts[1];
      var nb = [];
      if (c3 < n && H[r3][c3]) nb.push(r3 + ',' + (c3 + 1));
      if (c3 > 0 && H[r3][c3 - 1]) nb.push(r3 + ',' + (c3 - 1));
      if (r3 < n && V[r3][c3]) nb.push((r3 + 1) + ',' + c3);
      if (r3 > 0 && V[r3 - 1][c3]) nb.push((r3 - 1) + ',' + c3);
      nb.forEach(function (k) { if (!seen[k]) { seen[k] = 1; st.push(k); } });
    }
    return Object.keys(seen).length === keys.length;
  }
  function solved(P, H, V) {
    var cl = cluesOf(P.n, H, V);
    for (var i = 0; i < cl.length; i++) if (P.clues[i] >= 0 && cl[i] !== P.clues[i]) return false;
    return loopOk(P.n, H, V);
  }
  KP.logic = KP.logic || {};
  KP.logic.slitherlink = { STAGES: STAGES, puz: puz, cluesOf: cluesOf, loopOk: loopOk, solved: solved };

  KP.register('slitherlink', {
    titleKey: 'g_slitherlink', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var n = P.n, over = false;
      var H = [], V = [];
      for (var r = 0; r <= n; r++) { H.push(new Array(n).fill(0)); }
      for (var r2 = 0; r2 < n; r2++) { V.push(new Array(n + 1).fill(0)); }
      var status = KP.h('div', { class: 'statusbar v6status', 'data-sl-status': '1', text: KP.t('sln_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-sl-chip': '1' });
      var msg = KP.v6.msg();
      var grid = KP.h('div', { class: 'v6grid', 'data-sl-grid': '1' });
      var dim = 2 * n + 1, px = n <= 5 ? 320 : (n === 6 ? 350 : 366);
      grid.style.cssText = 'grid-template-columns:repeat(' + dim + ',minmax(0,1fr));width:min(92vw,' + px + 'px);box-sizing:border-box;gap:0;padding:6px;background:#FFFFFF';
      var hEls = {}, vEls = {};
      for (var rr = 0; rr < dim; rr++) for (var cc = 0; cc < dim; cc++) {
        if (rr % 2 === 0 && cc % 2 === 0) {
          var dot = KP.h('div', { class: 'sl-dot' }); dot.style.cssText = 'display:flex;align-items:center;justify-content:center;aspect-ratio:1/1;min-width:0;min-height:0;font-size:10px;color:#123329;overflow:hidden'; dot.textContent = '●'; grid.appendChild(dot);
        } else if (rr % 2 === 0 && cc % 2 === 1) {
          var r3 = rr / 2, c3 = (cc - 1) / 2;
          (function (r4, c4) {
            var b = KP.h('button', { type: 'button', class: 'sl-h', 'data-sl-h': r4 + ',' + c4 });
            b.style.cssText = 'border:0;padding:0;background:transparent;cursor:pointer;min-width:0;min-height:0;width:100%;height:100%;display:flex;align-items:center;justify-content:center';
            b.appendChild(KP.h('span', { style: 'display:block;width:100%;height:clamp(3px,4px,6px);border-radius:3px;background:#D5E3DD' }));
            b.addEventListener('click', function () { if (over) return; H[r4][c4] = H[r4][c4] ? 0 : 1; KP.v6.sfx('click'); paint(); });
            grid.appendChild(b); hEls[r4 + ',' + c4] = b;
          })(r3, c3);
        } else if (rr % 2 === 1 && cc % 2 === 0) {
          var r5 = (rr - 1) / 2, c5 = cc / 2;
          (function (r4, c4) {
            var b = KP.h('button', { type: 'button', class: 'sl-v', 'data-sl-v': r4 + ',' + c4 });
            b.style.cssText = 'border:0;padding:0;background:transparent;cursor:pointer;min-width:0;min-height:0;width:100%;height:100%;display:flex;align-items:center;justify-content:center';
            b.appendChild(KP.h('span', { style: 'display:block;height:100%;width:clamp(3px,4px,6px);border-radius:3px;background:#D5E3DD' }));
            b.addEventListener('click', function () { if (over) return; V[r4][c4] = V[r4][c4] ? 0 : 1; KP.v6.sfx('click'); paint(); });
            grid.appendChild(b); vEls[r4 + ',' + c4] = b;
          })(r5, c5);
        } else {
          var r6 = (rr - 1) / 2, c6 = (cc - 1) / 2, clue = P.clues[r6 * n + c6];
          var cd = KP.h('div', { class: 'sl-clue', 'data-sl-clue': String(r6 * n + c6), text: clue >= 0 ? String(clue) : '' });
          cd.style.cssText = 'display:flex;align-items:center;justify-content:center;aspect-ratio:1/1;min-width:0;min-height:0;font-weight:900;font-size:clamp(12px,3.6vw,20px);color:#123329;background:#F2F8F5;border-radius:6px';
          grid.appendChild(cd);
        }
      }
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(grid);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--ghost', { 'data-kn-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });
      function paint() {
        var cnt = 0;
        for (var k in hEls) { var parts = k.split(','), on = H[+parts[0]][+parts[1]]; hEls[k].firstChild.style.background = on ? '#0E7C66' : '#D5E3DD'; if (on) cnt++; }
        for (var k2 in vEls) { var p2 = k2.split(','), on2 = V[+p2[0]][+p2[1]]; vEls[k2].firstChild.style.background = on2 ? '#0E7C66' : '#D5E3DD'; if (on2) cnt++; }
        chip.textContent = KP.t('sln_chip', { e: cnt });
        KP.logic.slitherlink.live = { H: H.map(function (x) { return x.slice(); }), V: V.map(function (x) { return x.slice(); }), solved: over };
        if (!over && solved(P, H, V)) {
          over = true; status.textContent = KP.t('sln_win');
          KP.v6.win(holder, ctx, { title: KP.t('sln_win'), subKey: 'sln_winSub', vars: { s: n }, speak: KP.t('sln_win') });
        }
      }
      function hint() {
        if (over) return;
        // find a cell whose surrounding edges don't match solution & apply solution edges for it
        for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
          if (H[r][c] !== P.solH[r][c] || H[r + 1][c] !== P.solH[r + 1][c] || V[r][c] !== P.solV[r][c] || V[r][c + 1] !== P.solV[r][c + 1]) {
            H[r][c] = P.solH[r][c]; H[r + 1][c] = P.solH[r + 1][c]; V[r][c] = P.solV[r][c]; V[r][c + 1] = P.solV[r][c + 1];
            KP.v6.sfx('gogo'); paint(); return;
          }
        }
      }
      paint();
    }
  });
})();
