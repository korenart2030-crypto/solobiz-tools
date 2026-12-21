/* GAMEOK v6(pack3) — 고전어·사자성어 짝맞추기 (4~8쌍 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function data() { return (KP.data && KP.data.v6banks && KP.data.v6banks.idiommatch) || { stages: [] }; }
  KP.logic = KP.logic || {};
  KP.logic.idiommatch = { STAGES: STAGES, data: data };

  KP.register('idiommatch', {
    titleKey: 'g_idiommatch', stages: STAGES,
    render: function (root, ctx) {
      var S = data().stages[ctx.stage]; if (!S) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var left = S.left, right = S.right.slice();
      // deterministic shuffle right column
      var rnd = KP.rng(72000 + ctx.stage * 181 + 43);
      for (var i = right.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = right[i]; right[i] = right[j]; right[j] = t; }
      var matched = {}, selL = -1, selR = -1, over = false, wrong = 0;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-im-status': '1', text: KP.t('im_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-im-chip': '1' });
      var msg = KP.v6.msg();
      var lBox = KP.h('div', { class: 'v6opts', 'data-im-left': '1', style: 'grid-template-columns:1fr;max-width:440px' });
      var rBox = KP.h('div', { class: 'v6opts', 'data-im-right': '1', style: 'grid-template-columns:1fr;max-width:440px' });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg);
      root.appendChild(KP.h('div', { class: 'v6row', style: 'align-items:flex-start;gap:8px;flex-wrap:nowrap' }, [lBox, rBox]));
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });
      function paint() {
        var m = 0; for (var k in matched) if (matched[k]) m++;
        chip.textContent = KP.t('im_chip', { f: m, n: left.length });
        lBox.innerHTML = ''; rBox.innerHTML = '';
        left.forEach(function (x, ix) {
          var b = KP.h('button', { class: 'v6opt' + (matched[x.k] ? ' is-ok' : (selL === ix ? ' is-on' : '')), type: 'button', 'data-im-l': String(ix), text: x.t });
          b.addEventListener('click', function () { if (over || matched[x.k]) return; selL = ix; KP.v6.sfx('click'); tryMatch(); paint(); });
          lBox.appendChild(b);
        });
        right.forEach(function (x, ix) {
          var b = KP.h('button', { class: 'v6opt' + (matched[x.k] ? ' is-ok' : (selR === ix ? ' is-on' : '')), type: 'button', 'data-im-r': String(ix), text: x.t });
          b.addEventListener('click', function () { if (over || matched[x.k]) return; selR = ix; KP.v6.sfx('click'); tryMatch(); paint(); });
          rBox.appendChild(b);
        });
        KP.logic.idiommatch.live = { matched: Object.keys(matched).length, over: over };
      }
      function tryMatch() {
        if (selL < 0 || selR < 0) return;
        var kl = left[selL].k, kr = right[selR].k;
        if (kl === kr) {
          matched[kl] = 1; selL = -1; selR = -1; KP.v6.sfx('gogo'); KP.v6.setMsg(msg, KP.t('v6_good'));
          var m = 0; for (var k in matched) if (matched[k]) m++;
          if (m === left.length) {
            over = true; status.textContent = KP.t('im_win');
            KP.v6.win(holder, ctx, { title: KP.t('im_win'), subKey: 'im_winSub', vars: { n: left.length, w: wrong }, speak: KP.t('im_win') });
          }
        } else { wrong++; selL = -1; selR = -1; KP.v6.sfx('click'); KP.v6.setMsg(msg, KP.t('v6_wrong'), true); }
      }
      paint();
    }
  });
})();
