/* GAMEOK v6(pack3) — 도미노 합 퍼즐 (인접 두 칸 합 = 목표 · 4×4→6×8 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.dominoes) || []; }
  KP.logic = KP.logic || {};
  KP.logic.dominoes = { STAGES: STAGES, puz: puz };

  KP.register('dominoes', {
    titleKey: 'g_dominoes', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var w = P.w, h = P.h, target = P.target, total = w * h / 2;
      var cover = new Array(w * h).fill(-1), pairs = [], sel = -1, over = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-dm-status': '1', text: KP.t('dm_prompt', { t: target }) });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-dm-chip': '1' });
      var msg = KP.v6.msg();
      var grid = KP.h('div', { class: 'v6grid', 'data-dm-grid': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(' + w + ',1fr);width:min(94vw,' + (w <= 4 ? 300 : (w === 6 ? 360 : 372)) + 'px);gap:2px';
      var cells = [];
      for (var i = 0; i < w * h; i++) {
        (function (idx) {
          var b = KP.h('button', { class: 'v6cell', type: 'button', 'data-dm-cell': String(idx), text: String(P.grid[idx]) });
          b.addEventListener('click', function () { tap(idx); });
          grid.appendChild(b); cells.push(b);
        })(i);
      }
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(grid);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--ghost', { 'data-kn-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function adj(a, b) { var ra = Math.floor(a / w), ca = a % w, rb = Math.floor(b / w), cb = b % w; return Math.abs(ra - rb) + Math.abs(ca - cb) === 1; }
      function paint() {
        chip.textContent = KP.t('dm_chip', { p: pairs.length, n: total, t: target });
        for (var i = 0; i < w * h; i++) {
          cells[i].className = 'v6cell' + (cover[i] >= 0 ? (cover[i] % 2 ? ' is-done' : ' is-hit') : '') + (i === sel ? ' is-sel' : '');
        }
        KP.logic.dominoes.live = { pairs: pairs.length, sel: sel, over: over };
      }
      function tap(idx) {
        if (over) return;
        if (cover[idx] >= 0) { KP.v6.sfx('click'); return; }
        if (sel < 0) { sel = idx; KP.v6.sfx('click'); paint(); return; }
        if (sel === idx) { sel = -1; paint(); return; }
        if (adj(sel, idx) && P.grid[sel] + P.grid[idx] === target) {
          var id = pairs.length; cover[sel] = id * 2; cover[idx] = id * 2 + 1; pairs.push([sel, idx]);
          sel = -1; KP.v6.sfx('tile'); KP.v6.setMsg(msg, KP.t('v6_good')); paint();
          if (pairs.length === total) {
            over = true; status.textContent = KP.t('dm_win');
            KP.v6.win(holder, ctx, { title: KP.t('dm_win'), subKey: 'dm_winSub', vars: { n: total }, speak: KP.t('dm_win') });
          }
          return;
        }
        KP.v6.sfx('click'); KP.v6.setMsg(msg, KP.t('dm_bad', { t: target }), true);
        sel = idx; paint();
      }
      function hint() {
        if (over) return;
        for (var k = 0; k < P.sol.length; k++) {
          var a = P.sol[k][0], b = P.sol[k][1];
          if (cover[a] < 0 && cover[b] < 0) {
            var id = pairs.length; cover[a] = id * 2; cover[b] = id * 2 + 1; pairs.push([a, b]); sel = -1;
            KP.v6.sfx('gogo'); paint();
            if (pairs.length === total) {
              over = true; status.textContent = KP.t('dm_win');
              KP.v6.win(holder, ctx, { title: KP.t('dm_win'), subKey: 'dm_winSub', vars: { n: total }, speak: KP.t('dm_win') });
            }
            return;
          }
        }
      }
      paint();
    }
  });
})();
