/* GAMEOK v6(pack3) — 부수·어원 퀴즈 (4개국 교양 어휘 · 3문제/단계 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function data() { return (KP.data && KP.data.v6banks && KP.data.v6banks.busu) || { stages: [], title: '' }; }
  KP.logic = KP.logic || {};
  KP.logic.busu = { STAGES: STAGES, data: data };

  KP.register('busu', {
    titleKey: 'g_busu', stages: STAGES,
    render: function (root, ctx) {
      var D = data(), S = D.stages[ctx.stage]; if (!S) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var qs = S.qs, qi = 0, locked = false, over = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-bu-status': '1', text: D.title || KP.t('bu_prompt', { q: '' }) });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-bu-chip': '1' });
      var msg = KP.v6.msg();
      var qBox = KP.h('div', { class: 'v6chip', 'data-bu-q': '1', style: 'font-size:30px;padding:12px 22px' });
      var opts = KP.h('div', { class: 'v6opts', 'data-bu-opts': '1' });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(qBox); root.appendChild(opts); root.appendChild(msg); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });
      function paint() {
        var q = qs[qi];
        chip.textContent = KP.t('bu_chip', { i: qi + 1, n: qs.length });
        qBox.textContent = KP.t('bu_prompt', { q: q.q });
        opts.innerHTML = '';
        q.opts.forEach(function (o, i) {
          var b = KP.h('button', { class: 'v6opt', type: 'button', 'data-bu-opt': String(i), text: o });
          b.addEventListener('click', function () { pick(i, b); });
          opts.appendChild(b);
        });
        KP.logic.busu.live = { qi: qi, a: q.a, solved: over };
      }
      function pick(i, btn) {
        if (over || locked) return;
        var q = qs[qi];
        if (i === q.a) {
          locked = true; btn.classList.add('is-ok'); KP.v6.sfx('gogo'); KP.v6.setMsg(msg, KP.t('v6_good'));
          if (qi + 1 < qs.length) { qi++; setTimeout(function () { if (over) return; locked = false; KP.v6.setMsg(msg, ''); paint(); }, 560); }
          else { over = true; status.textContent = KP.t('bu_win'); KP.v6.win(holder, ctx, { title: KP.t('bu_win'), subKey: 'bu_winSub', vars: { n: qs.length }, speak: KP.t('bu_win') }); }
        } else { btn.classList.add('is-bad'); KP.v6.sfx('click'); KP.v6.setMsg(msg, KP.t('v6_wrong'), true); }
      }
      paint();
    }
  });
})();
