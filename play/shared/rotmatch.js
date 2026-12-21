/* GAMEOK v6(pack3) — 패턴 회전 퍼즐 (2×2 블록 회전 · 3×3→5×5 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.rotmatch) || []; }
  function rotate2(state, n, r, c) {
    var s = state.slice(), i = r * n + c, a = s[i], b = s[i + 1], d = s[i + n], e = s[i + n + 1];
    s[i] = d; s[i + 1] = a; s[i + n] = e; s[i + n + 1] = b; return s;
  }
  KP.logic = KP.logic || {};
  KP.logic.rotmatch = { STAGES: STAGES, puz: puz, rotate2: rotate2 };

  KP.register('rotmatch', {
    titleKey: 'g_rotmatch', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var n = P.n, state = P.start.slice(), moves = 0, over = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-rm-status': '1', text: KP.t('rm_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-rm-chip': '1' });
      var msg = KP.v6.msg();
      var grid = KP.h('div', { class: 'v6grid', 'data-rm-grid': '1' });
      var gs = n === 5 ? 352 : (n === 4 ? 330 : 306);
      grid.style.cssText = 'grid-template-columns:repeat(' + n + ',1fr);width:min(92vw,' + gs + 'px,46dvh)';
      var cells = [];
      for (var i = 0; i < n * n; i++) {
        (function (idx) {
          var b = KP.h('button', { type: 'button', class: 'v6cell', 'data-rm-cell': String(idx) });
          b.addEventListener('click', function () { tap(idx); });
          grid.appendChild(b); cells.push(b);
        })(i);
      }
      var tGrid = KP.h('div', { class: 'v6grid', 'data-rm-target': '1' });
      tGrid.style.cssText = 'grid-template-columns:repeat(' + n + ',1fr);width:' + (n === 5 ? 120 : (n === 4 ? 110 : 96)) + 'px;padding:4px;gap:2px';
      var tcells = [];
      for (var j = 0; j < n * n; j++) ((function (idx) { var d = KP.h('div', { class: 'v6cell', 'data-rm-tcell': String(idx) }); d.style.cssText = 'aspect-ratio:1/1;min-height:0;border-radius:4px;border:0;cursor:default'; tGrid.appendChild(d); tcells.push(d); })(j));
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg);
      root.appendChild(KP.h('div', { class: 'v6row', style: 'align-items:flex-start;gap:12px' }, [grid, KP.h('div', { style: 'display:flex;flex-direction:column;align-items:center;gap:4px' }, [KP.h('small', { text: KP.t('rm_target'), style: 'font-weight:900;color:#3F5D53' }), tGrid])]));
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() {
        for (var i = 0; i < n * n; i++) { cells[i].className = 'v6cell' + (state[i] ? ' is-done' : ''); cells[i].textContent = state[i] ? '◆' : ''; tcells[i].className = 'v6cell' + (P.target[i] ? ' is-hit' : ''); }
        chip.textContent = KP.t('rm_chip', { m: moves });
        KP.logic.rotmatch.live = { state: state.slice(), moves: moves, solved: over };
      }
      function tap(idx) {
        if (over) return;
        var r = Math.min(Math.floor(idx / n), n - 2), c = Math.min(idx % n, n - 2);
        state = rotate2(state, n, r, c); moves++; KP.v6.sfx('tile'); paint();
        if (state.every(function (v, k) { return v === P.target[k]; })) {
          over = true; status.textContent = KP.t('rm_win');
          KP.v6.win(holder, ctx, { title: KP.t('rm_win'), subKey: 'rm_winSub', vars: { m: moves }, speak: KP.t('rm_win') });
        }
      }
      paint();
    }
  });
})();
