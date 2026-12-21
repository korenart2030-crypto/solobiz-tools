/* GAMEOK v6(pack3) — 초성·첫글자 퀴즈 (4개국 어휘 · 3문제/단계 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function data() { return (KP.data && KP.data.v6banks && KP.data.v6banks.chosung) || { stages: [] }; }
  KP.logic = KP.logic || {};
  KP.logic.chosung = { STAGES: STAGES, data: data };

  KP.register('chosung', {
    titleKey: 'g_chosung', stages: STAGES,
    render: function (root, ctx) {
      var S = data().stages[ctx.stage]; if (!S) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var qs = S.qs, qi = 0, locked = false, over = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-cs-status': '1', text: KP.t('cs_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-cs-chip': '1' });
      var msg = KP.v6.msg();
      var qBox = KP.h('div', { class: 'v6chip', 'data-cs-q': '1', style: 'font-size:26px;padding:12px 20px' });
      var hBox = KP.h('div', { class: 'v6note', 'data-cs-hint': '1' });
      var opts = KP.h('div', { class: 'v6opts', 'data-cs-opts': '1' });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(qBox); root.appendChild(hBox); root.appendChild(opts); root.appendChild(msg); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });
      function paint() {
        var q = qs[qi];
        chip.textContent = KP.t('cs_chip', { i: qi + 1, n: qs.length });
        qBox.textContent = q.q;
        hBox.textContent = '💡 ' + q.h;
        opts.innerHTML = '';
        q.opts.forEach(function (o, i) {
          var b = KP.h('button', { class: 'v6opt', type: 'button', 'data-cs-opt': String(i), text: o });
          b.addEventListener('click', function () { pick(i, b); });
          opts.appendChild(b);
        });
        KP.logic.chosung.live = { qi: qi, a: q.a, solved: over };
      }
      function pick(i, btn) {
        if (over || locked) return;
        var q = qs[qi];
        if (i === q.a) {
          locked = true; btn.classList.add('is-ok'); KP.v6.sfx('gogo'); KP.v6.setMsg(msg, KP.t('v6_good'));
          if (qi + 1 < qs.length) { qi++; setTimeout(function () { if (over) return; locked = false; KP.v6.setMsg(msg, ''); paint(); }, 560); }
          else { over = true; status.textContent = KP.t('cs_win'); KP.v6.win(holder, ctx, { title: KP.t('cs_win'), subKey: 'cs_winSub', vars: { n: qs.length }, speak: KP.t('cs_win') }); }
        } else { btn.classList.add('is-bad'); KP.v6.sfx('click'); KP.v6.setMsg(msg, KP.t('v6_wrong'), true); }
      }
      paint();
    }
  });
})();
