/* GAMEOK v6(pack3) — 분수 저울 (분수 비교·등식 · 3문제/단계 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.fracscale) || []; }
  KP.logic = KP.logic || {};
  KP.logic.fracscale = { STAGES: STAGES, puz: puz };

  KP.register('fracscale', {
    titleKey: 'g_fracscale', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var qNo = 0, over = false, done = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-fs-status': '1', text: KP.t('fs_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-fs-chip': '1' });
      var msg = KP.v6.msg();
      var qBox = KP.h('div', { class: 'v6chip', 'data-fs-q': '1', style: 'font-size:24px;padding:12px 20px' });
      var optsBox = KP.h('div', { class: 'v6opts', 'data-fs-opts': '1' });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(qBox); root.appendChild(optsBox); root.appendChild(msg); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function fracTxt(f) { return f[0] + '/' + f[1]; }
      function paint() {
        var q = P.qs[qNo];
        chip.textContent = KP.t('fs_chip', { i: qNo + 1, n: P.qs.length });
        if (q.kind === 'cmp') qBox.textContent = KP.t('fs_cmp', { l: fracTxt(q.l), r: fracTxt(q.r) });
        else qBox.textContent = '? / ' + q.l[1] + ' = ' + fracTxt(q.r);
        optsBox.innerHTML = '';
        q.opts.forEach(function (o, i) {
          var b = KP.h('button', { class: 'v6opt', type: 'button', 'data-fs-opt': String(i), text: String(o) });
          b.addEventListener('click', function () { answer(i, b); });
          optsBox.appendChild(b);
        });
        KP.logic.fracscale.live = { qNo: qNo, solved: over };
      }
      function answer(i, btn) {
        if (over || done) return;
        var q = P.qs[qNo];
        if (i === q.a) {
          done = true; btn.classList.add('is-ok'); KP.v6.sfx('gogo'); KP.v6.setMsg(msg, KP.t('v6_good'));
          if (qNo + 1 < P.qs.length) { qNo++; setTimeout(function () { if (over) return; done = false; KP.v6.setMsg(msg, ''); paint(); }, 620); }
          else { over = true; status.textContent = KP.t('fs_win'); KP.v6.win(holder, ctx, { title: KP.t('fs_win'), subKey: 'fs_winSub', vars: { n: P.qs.length }, speak: KP.t('fs_win') }); }
        } else {
          btn.classList.add('is-bad'); KP.v6.sfx('click'); KP.v6.setMsg(msg, KP.t('v6_wrong'), true);
        }
      }
      paint();
    }
  });
})();
