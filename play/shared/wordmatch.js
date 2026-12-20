/* GAMEOK 5탄(pack2) — 단어·속담/성어 스피드 연결 (4개국 현지 어휘 · 타임어택 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = [];
  for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function data() { return (KP.data && KP.data.wordmatch && KP.data.wordmatch.stages) || []; }
  KP.logic = KP.logic || {};
  KP.logic.wordmatch = { STAGES: STAGES, data: data };

  KP.register('wordmatch', {
    titleKey: 'g_wordmatch',
    stages: STAGES,
    render: function (root, ctx) {
      var st = data()[ctx.stage] || { left: [], right: [], sec: 30 };
      var pairs = st.left.length, sec = st.sec || 30;
      var selL = -1, selR = -1, matched = 0, wrong = 0, over = false;
      var status = KP.h('div', { class: 'statusbar', 'data-wm-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-wm-chip': '1' });
      var barHost = KP.h('div', { class: 'v5barhost' });
      var cols = KP.h('div', { class: 'wmcols', 'data-wm-cols': '1' });
      var colL = KP.h('div', { class: 'wmcol' }), colR = KP.h('div', { class: 'wmcol' });
      cols.appendChild(colL); cols.appendChild(colR);
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(barHost); root.appendChild(cols); root.appendChild(ctrls); root.appendChild(holder);
      var timer = KP.raceTimer({
        seconds: sec,
        onTimeout: function () {
          if (over) return; over = true;
          status.textContent = KP.t('timeUpTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('timeUpTitle'), sub: KP.t('wm_timeSub', { m: matched, n: pairs }) }));
        }
      });
      barHost.appendChild(timer.el);
      ctx.onCleanup(function () { over = true; try { timer.stop(); } catch (e) {} });

      function paint() {
        chip.textContent = KP.t('wm_chip', { m: matched, n: pairs });
        if (!over) status.textContent = KP.t('wm_status', { n: pairs });
      }
      function clearSel() {
        selL = -1; selR = -1;
        for (var i = 0; i < colL.children.length; i++) colL.children[i].classList.remove('is-sel');
        for (var j = 0; j < colR.children.length; j++) colR.children[j].classList.remove('is-sel');
      }
      function tryMatch() {
        if (selL < 0 || selR < 0) return;
        var lk = parseInt(colL.children[selL].getAttribute('data-wm-k'), 10);
        var rk = parseInt(colR.children[selR].getAttribute('data-wm-k'), 10);
        if (lk === rk) {
          colL.children[selL].classList.add('is-matched'); colL.children[selL].disabled = true;
          colR.children[selR].classList.add('is-matched'); colR.children[selR].disabled = true;
          matched++;
          if (KP.sfx) KP.sfx.play('gogo');
          clearSel(); paint();
          if (matched >= pairs) win();
        } else {
          wrong++;
          if (KP.sfx) KP.sfx.play('bad');
          var b1 = colL.children[selL], b2 = colR.children[selR];
          b1.classList.add('is-shake'); b2.classList.add('is-shake');
          status.textContent = KP.t('wm_wrong');
          clearSel();
        }
      }
      st.left.forEach(function (it, i) {
        var b = KP.h('button', { class: 'wmbtn wmbtn--l', type: 'button', 'data-wm-l': String(i), 'data-wm-k': String(it.k) }, it.t);
        b.addEventListener('click', function () {
          if (over || b.disabled) return;
          if (selL === i) { clearSel(); return; }
          for (var k = 0; k < colL.children.length; k++) colL.children[k].classList.remove('is-sel');
          selL = i; b.classList.add('is-sel'); if (KP.sfx) KP.sfx.play('click');
          if (selR >= 0) tryMatch();
        });
        colL.appendChild(b);
      });
      st.right.forEach(function (it, i) {
        var b = KP.h('button', { class: 'wmbtn wmbtn--r', type: 'button', 'data-wm-r': String(i), 'data-wm-k': String(it.k) }, it.t);
        b.addEventListener('click', function () {
          if (over || b.disabled) return;
          if (selR === i) { clearSel(); return; }
          for (var k = 0; k < colR.children.length; k++) colR.children[k].classList.remove('is-sel');
          selR = i; b.classList.add('is-sel'); if (KP.sfx) KP.sfx.play('click');
          if (selL >= 0) tryMatch();
        });
        colR.appendChild(b);
      });
      function win() {
        if (over) return;
        over = true; timer.stop();
        status.textContent = KP.t('wm_win');
        if (KP.act && KP.act.show) KP.act.show('🔤', KP.t('wm_win'), { sfx: 'win', speak: KP.t('wm_winSpeak') });
        holder.appendChild(ctx.clearStage({ title: KP.t('wm_win'), sub: KP.t('wm_winSub', { n: pairs, w: wrong }), stars: '★★★' }));
      }
      paint();
    }
  });
})();
