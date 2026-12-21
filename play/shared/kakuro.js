/* GAMEOK v6(pack3) — 카쿠로 (가로세로 합 · 4×4→7×7 유일해 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.kakuro) || []; }
  function runCheck(P, vals) {
    var w = P.w, h = P.h, cells = P.cells;
    for (var r = 0; r < h; r++) for (var c = 0; c < w; c++) {
      var idx = r * w + c; if (cells[idx].w) continue;
      if (c === 0 || cells[idx - 1].w) {
        var sum = 0, seen = {};
        for (var cc = c; cc < w && !cells[r * w + cc].w; cc++) { var v = vals[r * w + cc]; if (v) { if (seen[v]) return false; seen[v] = 1; sum += v; } }
        var hint = cells[idx - 1] ? cells[idx - 1].rh : 0;
        if (hint && sum > hint) return false;
      }
      if (r === 0 || cells[idx - w].w) {
        var sum2 = 0, seen2 = {};
        for (var rr = r; rr < h && !cells[rr * w + c].w; rr++) { var v2 = vals[rr * w + c]; if (v2) { if (seen2[v2]) return false; seen2[v2] = 1; sum2 += v2; } }
        var hint2 = cells[idx - w] ? cells[idx - w].dh : 0;
        if (hint2 && sum2 > hint2) return false;
      }
    }
    return true;
  }
  function complete(P, vals) {
    var w = P.w, h = P.h, cells = P.cells;
    for (var i = 0; i < cells.length; i++) if (!cells[i].w && !vals[i]) return false;
    for (var r = 0; r < h; r++) {
      var c = 0;
      while (c < w) {
        if (cells[r * w + c].w) { c++; continue; }
        var st = c; while (c < w && !cells[r * w + c].w) c++;
        var sum = 0, seen = {};
        for (var k = st; k < c; k++) { var v = vals[r * w + k]; if (seen[v]) return false; seen[v] = 1; sum += v; }
        if (sum !== cells[r * w + st - 1].rh) return false;
      }
    }
    for (var cc = 0; cc < w; cc++) {
      var r0 = 0;
      while (r0 < h) {
        if (cells[r0 * w + cc].w) { r0++; continue; }
        var s0 = r0; while (r0 < h && !cells[r0 * w + cc].w) r0++;
        var sum2 = 0, seen2 = {};
        for (var q = s0; q < r0; q++) { var v2 = vals[q * w + cc]; if (seen2[v2]) return false; seen2[v2] = 1; sum2 += v2; }
        if (sum2 !== cells[(s0 - 1) * w + cc].dh) return false;
      }
    }
    return true;
  }
  KP.logic = KP.logic || {};
  KP.logic.kakuro = { STAGES: STAGES, puz: puz, runCheck: runCheck, complete: complete };

  KP.register('kakuro', {
    titleKey: 'g_kakuro', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var w = P.w, h = P.h;
      var vals = new Array(w * h).fill(0), sel = -1, solved = false;
      var fixed = P.givens.slice();
      for (var gi = 0; gi < w * h; gi++) if (fixed[gi]) vals[gi] = fixed[gi];
      var status = KP.h('div', { class: 'statusbar v6status', 'data-kr-status': '1', text: KP.t('kr_prompt') });
      var grid = KP.h('div', { class: 'v6grid', 'data-kr-grid': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(' + w + ',1fr);width:min(92vw,' + (w <= 5 ? 300 : (w === 6 ? 340 : 372)) + 'px)';
      var cells = [];
      for (var i = 0; i < w * h; i++) {
        var d = P.cells[i];
        if (d.w) {
          var wall = KP.h('div', { class: 'v6cell is-dark', 'data-kr-wall': String(i) });
          wall.style.aspectRatio = '1/1'; wall.style.fontSize = '10px'; wall.style.flexDirection = 'column'; wall.style.gap = '1px';
          if (d.rh) wall.appendChild(KP.h('span', { class: 'v6cell__corner', text: '→' + d.rh }));
          if (d.dh) wall.appendChild(KP.h('span', { text: '↓' + d.dh }));
          grid.appendChild(wall); cells.push(wall);
        } else {
          (function (idx) {
            var b = KP.h('button', { class: 'v6cell', type: 'button', 'data-kr-cell': String(idx) });
            b.addEventListener('click', function () { if (solved) return; sel = idx; KP.v6.sfx('click'); paint(); });
            grid.appendChild(b); cells.push(b);
          })(i);
        }
      }
      var pad = KP.h('div', { class: 'v6row', 'data-kr-pad': '1' });
      for (var dd = 1; dd <= 9; dd++) (function (dnum) { pad.appendChild(KP.v6.btn(String(dnum), 'btn--ghost', { 'data-kr-num': String(dnum) }, function () { input(dnum); })); })(dd);
      pad.appendChild(KP.v6.btn('⌫', 'btn--ghost', { 'data-kr-num': '0' }, function () { input(0); }));
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(grid); root.appendChild(pad);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--ghost', { 'data-kn-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { solved = true; });
      function paint() {
        for (var i = 0; i < w * h; i++) {
          if (P.cells[i].w) continue;
          var b = cells[i];
          b.textContent = vals[i] ? String(vals[i]) : '';
          b.className = 'v6cell' + (i === sel ? ' is-sel' : '') + (fixed[i] ? ' is-given' : '');
        }
        KP.logic.kakuro.live = { vals: vals.slice(), sel: sel, solved: solved };
      }
      function input(v) {
        if (solved) return;
        if (sel < 0 || P.cells[sel].w) { KP.v6.toast(KP.t('kr_pick')); return; }
        if (fixed[sel]) return;
        vals[sel] = v; KP.v6.sfx('tile'); paint();
        if (complete(P, vals)) {
          solved = true; status.textContent = KP.t('kr_win');
          KP.v6.win(holder, ctx, { title: KP.t('kr_win'), subKey: 'kr_winSub', vars: { s: w }, speak: KP.t('kr_win') });
        }
      }
      function hint() {
        if (solved) return;
        for (var i = 0; i < w * h; i++) if (!P.cells[i].w && vals[i] !== P.sol[i]) { vals[i] = P.sol[i]; fixed[i] = P.sol[i]; sel = i; break; }
        KP.v6.sfx('gogo'); paint();
        if (complete(P, vals)) {
          solved = true; status.textContent = KP.t('kr_win');
          KP.v6.win(holder, ctx, { title: KP.t('kr_win'), subKey: 'kr_winSub', vars: { s: w }, speak: KP.t('kr_win') });
        }
      }
      paint();
    }
  });
})();
