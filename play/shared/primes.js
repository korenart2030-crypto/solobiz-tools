/* GAMEOK v6(pack3) — 소수 찾기 (4×4 → 7×7 · 합성수 함정 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var SIZES = [4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 7, 7];
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ s: SIZES[i] });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.primes) || []; }
  function isPrime(v) { if (v < 2) return false; if (v % 2 === 0) return v === 2; for (var d = 3; d * d <= v; d += 2) if (v % d === 0) return false; return true; }
  KP.logic = KP.logic || {};
  KP.logic.primes = { STAGES: STAGES, puz: puz, isPrime: isPrime };

  KP.register('primes', {
    titleKey: 'g_primes', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var s = P.s, total = P.prime.reduce(function (a, b) { return a + b; }, 0);
      var found = {}, lives = 3, over = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-pr-status': '1', text: KP.t('prm_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-pr-chip': '1' });
      var msg = KP.v6.msg();
      var grid = KP.h('div', { class: 'v6grid', 'data-pr-grid': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(' + s + ',1fr);width:min(92vw,' + (s <= 5 ? 320 : (s === 6 ? 348 : 360)) + 'px)';
      var cells = [];
      for (var i = 0; i < s * s; i++) {
        (function (idx) {
          var b = KP.h('button', { class: 'v6cell', type: 'button', 'data-pr-cell': String(idx), text: String(P.nums[idx]) });
          b.addEventListener('click', function () { tap(idx); });
          grid.appendChild(b); cells.push(b);
        })(i);
      }
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(grid);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--ghost', { 'data-kn-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function countFound() { var c = 0; for (var k in found) if (found[k] === 1) c++; return c; }
      function paint() {
        chip.textContent = KP.t('prm_chip', { f: countFound(), t: total, l: lives });
        for (var i = 0; i < s * s; i++) {
          cells[i].className = 'v6cell' + (found[i] === 1 ? ' is-done' : '') + (found[i] === 2 ? ' is-bad' : '');
          cells[i].textContent = found[i] === 2 ? '✗' : (found[i] ? '✓' : String(P.nums[i]));
        }
        KP.logic.primes.live = { found: countFound(), lives: lives, over: over };
      }
      function tap(idx) {
        if (over || found[idx]) return;
        if (P.prime[idx]) {
          found[idx] = 1; KP.v6.sfx('gogo');
          if (countFound() === total) {
            over = true; paint(); status.textContent = KP.t('prm_win');
            KP.v6.win(holder, ctx, { title: KP.t('prm_win'), subKey: 'prm_winSub', vars: { t: total }, speak: KP.t('prm_win') });
            return;
          }
        } else {
          found[idx] = 2; lives--; KP.v6.sfx('lose');
          if (lives <= 0) {
            over = true; paint(); status.textContent = KP.t('prm_loseTitle');
            KP.v6.lose(holder, ctx, { title: KP.t('prm_loseTitle'), subKey: 'prm_loseSub', vars: { f: countFound(), t: total } });
            return;
          }
        }
        paint();
      }
      function hint() {
        if (over) return;
        for (var i = 0; i < s * s; i++) if (P.prime[i] && !found[i]) { found[i] = 1; break; }
        KP.v6.sfx('gogo');
        if (countFound() === total) {
          over = true; paint(); status.textContent = KP.t('prm_win');
          KP.v6.win(holder, ctx, { title: KP.t('prm_win'), subKey: 'prm_winSub', vars: { t: total }, speak: KP.t('prm_win') });
          return;
        }
        paint();
      }
      paint();
    }
  });
})();
