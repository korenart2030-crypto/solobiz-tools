/* GAMEOK 5탄(pack2) — 색깔 착시 스트룹 챌린지 (글자 뜻이 아닌 잉크 색 고르기 · 타임어택 15단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var COLORS = [
    { id: 'red', v: '#E0492B' }, { id: 'blue', v: '#1E6FD9' }, { id: 'green', v: '#0B8A52' },
    { id: 'yellow', v: '#D9A400' }, { id: 'purple', v: '#8A3FD1' }, { id: 'orange', v: '#E2701B' }
  ];
  var STAGES = [
    { q: 6, sec: 22, c: 3 }, { q: 7, sec: 24, c: 3 }, { q: 8, sec: 26, c: 3 }, { q: 9, sec: 28, c: 4 },
    { q: 10, sec: 30, c: 4 }, { q: 11, sec: 32, c: 4 }, { q: 12, sec: 34, c: 4 }, { q: 12, sec: 34, c: 5 },
    { q: 13, sec: 36, c: 5 }, { q: 13, sec: 36, c: 5 }, { q: 14, sec: 38, c: 5 }, { q: 14, sec: 38, c: 6 },
    { q: 15, sec: 40, c: 6 }, { q: 15, sec: 40, c: 6 }, { q: 16, sec: 42, c: 6 }
  ];
  function makeQ(seed, i, c) {
    var rnd = KP.rng(((seed || 1) >>> 0) + i * 977 + 13);
    var word = Math.floor(rnd() * c), ink = Math.floor(rnd() * (c - 1));
    if (ink >= word) ink++;
    return { word: word, ink: ink, opts: c };
  }
  function colorName(ci) { return KP.t('st_c' + COLORS[ci].id); }
  KP.logic = KP.logic || {};
  KP.logic.stroop = { STAGES: STAGES, COLORS: COLORS, makeQ: makeQ, colorName: colorName };

  KP.register('stroop', {
    titleKey: 'g_stroop',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage];
      var qi = 0, right = 0, wrong = 0, over = false;
      var status = KP.h('div', { class: 'statusbar', 'data-st-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-st-score': '1' });
      var barHost = KP.h('div', { class: 'v5barhost' });
      var word = KP.h('div', { class: 'stword', 'data-st-word': '1', 'aria-live': 'polite' });
      var opts = KP.h('div', { class: 'stopts', 'data-st-opts': '1' });
      var hint = KP.h('p', { class: 'v5hint', text: KP.t('st_hint') });
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(barHost); root.appendChild(word); root.appendChild(hint); root.appendChild(opts); root.appendChild(ctrls); root.appendChild(holder);
      var cur = makeQ(8800 + ctx.stage * 37, 0, cfg.c);
      KP.logic.stroop.live = { cur: cur, qi: qi, right: right };
      var timer = KP.raceTimer({
        seconds: cfg.sec,
        onTimeout: function () {
          if (over) return; over = true;
          status.textContent = KP.t('timeUpTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('timeUpTitle'), sub: KP.t('st_timeSub', { c: right, n: cfg.q }) }));
        }
      });
      barHost.appendChild(timer.el);
      ctx.onCleanup(function () { over = true; try { timer.stop(); } catch (e) {} });

      function paint() {
        chip.textContent = KP.t('st_score', { i: qi + 1, n: cfg.q, r: right });
        if (over) return;
        status.textContent = KP.t('st_status', { i: qi + 1, n: cfg.q });
        word.textContent = colorName(cur.word);
        word.style.color = COLORS[cur.ink].v;
        word.setAttribute('data-st-ink', COLORS[cur.ink].id);
        KP.clear(opts);
        for (var i = 0; i < cur.opts; i++) {
          var ci = i < COLORS.length ? i : 0;
          var b = KP.h('button', { class: 'stswatch', type: 'button', 'data-st-opt': String(i), 'aria-label': KP.t('st_pickAria', { c: colorName(ci) }) });
          b.style.background = COLORS[ci].v;
          b.addEventListener('click', (function (k) { return function () { pick(k); }; })(i));
          opts.appendChild(b);
        }
      }
      function pick(k) {
        if (over) return;
        if (k === cur.ink) {
          right++; qi++;
          if (KP.sfx) KP.sfx.play('gogo');
          if (qi >= cfg.q) { win(); return; }
          cur = makeQ(8800 + ctx.stage * 37, qi, cfg.c);
          KP.logic.stroop.live = { cur: cur, qi: qi, right: right };
          paint();
        } else {
          wrong++;
          if (KP.sfx) KP.sfx.play('bad');
          status.textContent = KP.t('st_wrong');
          word.classList.remove('is-shake'); void word.offsetWidth; word.classList.add('is-shake');
        }
      }
      function win() {
        if (over) return;
        over = true; timer.stop();
        status.textContent = KP.t('st_win');
        if (KP.act && KP.act.show) KP.act.show('🎨', KP.t('st_win'), { sfx: 'win', speak: KP.t('st_winSpeak') });
        holder.appendChild(ctx.clearStage({ title: KP.t('st_win'), sub: KP.t('st_winSub', { r: right, n: cfg.q, w: wrong }), stars: '★★★' }));
      }
      paint();
    }
  });
})();
