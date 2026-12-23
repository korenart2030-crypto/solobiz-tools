/* GAMEOK 5탄(pack2) — 상식·생활 퀴즈 스피드 챌린지 (4개국 현지 문화·생활 상식 · 타임어택 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = [];
  for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function data() { return (KP.data && KP.data.trivia && KP.data.trivia.stages) || []; }
  KP.logic = KP.logic || {};
  KP.logic.trivia = { STAGES: STAGES, data: data };

  KP.register('trivia', {
    titleKey: 'g_trivia',
    stages: STAGES,
    render: function (root, ctx) {
      var st = data()[ctx.stage] || { qs: [], sec: 40 };
      var qs = st.qs, sec = st.sec || 40, qi = 0, right = 0, over = false, nextT = 0, locked = false;
      var status = KP.h('div', { class: 'statusbar', 'data-tv-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-tv-chip': '1' });
      var barHost = KP.h('div', { class: 'v5barhost' });
      var qbox = KP.h('div', { class: 'tvq', 'data-tv-q': '1', 'aria-live': 'polite' });
      var opts = KP.h('div', { class: 'tvopts', 'data-tv-opts': '1' });
      var expBox = KP.h('div', { class: 'tvexp', 'data-tv-exp': '1' });
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(barHost); root.appendChild(qbox); root.appendChild(opts); root.appendChild(expBox); root.appendChild(ctrls); root.appendChild(holder);
      var timer = KP.raceTimer({
        seconds: sec,
        onTimeout: function () {
          if (over) return; over = true; clearTimeout(nextT);
          status.textContent = KP.t('timeUpTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('timeUpTitle'), sub: KP.t('tv_timeSub', { r: right, n: qs.length }) }));
        }
      });
      barHost.appendChild(timer.el);
      ctx.onCleanup(function () { over = true; clearTimeout(nextT); try { timer.stop(); } catch (e) {} });

      function paint() {
        var q = qs[qi];
        locked = false;
        try { timer.resume(); } catch (eR0) {} /* 2026-12-23: 새 문제가 뜨면 제한시간 재개 */
        chip.textContent = KP.t('tv_chip', { i: qi + 1, n: qs.length, r: right });
        status.textContent = KP.t('tv_status', { i: qi + 1, n: qs.length });
        qbox.textContent = q.q;
        expBox.textContent = '';
        KP.clear(opts);
        q.opts.forEach(function (o, k) {
          var b = KP.h('button', { class: 'tvopt', type: 'button', 'data-tv-opt': String(k) }, o);
          b.addEventListener('click', function () { pick(k); });
          opts.appendChild(b);
        });
        KP.logic.trivia.live = { qi: qi, a: q.a, locked: false, right: right };
      }
      function pick(k) {
        if (over || locked) return;
        locked = true;
        try { timer.pause(); } catch (eP0) {} /* 2026-12-23: 정답 850ms 피드백 동안 제한시간 정지 */
        var q = qs[qi], aBtn = opts.querySelector('[data-tv-opt="' + q.a + '"]');
        KP.logic.trivia.live.locked = true;
        if (k === q.a) {
          right++;
          aBtn.classList.add('is-right');
          if (KP.sfx) KP.sfx.play('gogo');
        } else {
          aBtn.classList.add('is-right');
          var wBtn = opts.querySelector('[data-tv-opt="' + k + '"]');
          if (wBtn) wBtn.classList.add('is-wrong');
          if (KP.sfx) KP.sfx.play('bad');
        }
        expBox.textContent = (k === q.a ? '✅ ' : '💡 ') + (q.exp || '');
        nextT = setTimeout(function () {
          if (over) return;
          qi++;
          if (qi >= qs.length) { win(); return; }
          paint();
        }, 850);
      }
      function win() {
        if (over) return;
        over = true; timer.stop();
        status.textContent = KP.t('tv_win');
        if (KP.act && KP.act.show) KP.act.show('💡', KP.t('tv_win'), { sfx: 'win', speak: KP.t('tv_winSpeak') });
        holder.appendChild(ctx.clearStage({ title: KP.t('tv_win'), sub: KP.t('tv_winSub', { r: right, n: qs.length }), stars: '★★★' }));
      }
      paint();
    }
  });
})();
