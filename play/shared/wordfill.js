/* GAMEOK v6(pack3) — 문장 빈칸 완성 (문맥에 맞는 낱말 고르기 · 2문제/단계 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function data() { return (KP.data && KP.data.v6banks && KP.data.v6banks.wordfill) || { stages: [] }; }
  KP.logic = KP.logic || {};
  KP.logic.wordfill = { STAGES: STAGES, data: data };

  KP.register('wordfill', {
    titleKey: 'g_wordfill', stages: STAGES,
    render: function (root, ctx) {
      var S = data().stages[ctx.stage]; if (!S) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var qs = S.qs, qi = 0, locked = false, over = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-wf-status': '1', text: KP.t('wf_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-wf-chip': '1' });
      var msg = KP.v6.msg();
      var qBox = KP.h('div', { class: 'v6chip', 'data-wf-q': '1', style: 'font-size:17px;padding:13px 16px;line-height:1.5;text-align:center;max-width:480px' });
      var opts = KP.h('div', { class: 'v6opts', 'data-wf-opts': '1' });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(qBox); root.appendChild(opts); root.appendChild(msg); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });
      function paint() {
        var q = qs[qi];
        chip.textContent = KP.t('wf_chip', { i: qi + 1, n: qs.length });
        qBox.textContent = q.s;
        opts.innerHTML = '';
        q.opts.forEach(function (o, i) {
          var b = KP.h('button', { class: 'v6opt', type: 'button', 'data-wf-opt': String(i), text: o });
          b.addEventListener('click', function () { pick(i, b); });
          opts.appendChild(b);
        });
        KP.logic.wordfill.live = { qi: qi, a: q.a, solved: over };
      }
      function pick(i, btn) {
        if (over || locked) return;
        var q = qs[qi];
        if (i === q.a) {
          locked = true; btn.classList.add('is-ok'); KP.v6.sfx('gogo'); KP.v6.setMsg(msg, KP.t('v6_good'));
          if (qi + 1 < qs.length) { qi++; setTimeout(function () { if (over) return; locked = false; KP.v6.setMsg(msg, ''); paint(); }, 560); }
          else { over = true; status.textContent = KP.t('wf_win'); KP.v6.win(holder, ctx, { title: KP.t('wf_win'), subKey: 'wf_winSub', vars: { n: qs.length }, speak: KP.t('wf_win') }); }
        } else { btn.classList.add('is-bad'); KP.v6.sfx('click'); KP.v6.setMsg(msg, KP.t('v6_wrong'), true); }
      }
      paint();
    }
  });
})();
