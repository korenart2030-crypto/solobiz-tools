/* GAMEOK v6(pack3) — 순서 암기 사이먼 (빛 순서 따라 누르기 · 3→9 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var LENS = [3, 3, 4, 4, 4, 5, 5, 6, 6, 6, 7, 7, 7, 8, 8, 9];
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ len: LENS[i], ms: Math.max(360, 760 - i * 24) });
  var HEX = ['#1E8449', '#C0392B', '#D4AC0D', '#2471A3'];
  var CLS = ['v6btn--green', 'v6btn--red', 'v6btn--yellow', 'v6btn--blue'];
  KP.logic = KP.logic || {};
  KP.logic.simon = { STAGES: STAGES };

  KP.register('simon', {
    titleKey: 'g_simon', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], rnd = KP.rng(75000 + ctx.stage * 197 + 59);
      var seq = [], pos = 0, phase = 'watch', over = false, timers = [];
      var status = KP.h('div', { class: 'statusbar v6status', 'data-sm-status': '1', text: KP.t('sm_watch') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-sm-chip': '1' });
      var msg = KP.v6.msg();
      var pads = KP.h('div', { class: 'v6pads', 'data-sm-pads': '1' });
      var holder = KP.h('div');
      var wrap = KP.h('div', { class: 'v6wrap' }, [pads, msg, holder]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(wrap);
      ctx.onCleanup(function () { over = true; timers.forEach(clearTimeout); });
      var btns = [];
      for (var i = 0; i < 4; i++) {
        (function (ix) {
          var b = KP.h('button', { class: 'v6sq', type: 'button', 'data-sm-pad': String(ix), 'aria-label': String(ix + 1) });
          b.style.background = HEX[ix];
          b.addEventListener('click', function () { tap(ix); });
          pads.appendChild(b); btns.push(b);
        })(i);
      }
      function flash(ix, ms) {
        btns[ix].classList.add('is-flash');
        timers.push(setTimeout(function () { btns[ix].classList.remove('is-flash'); }, ms * 0.55));
      }
      function startWatch() {
        seq = [];
        for (var k = 0; k < cfg.len; k++) seq.push(Math.floor(rnd() * 4));
        pos = 0; phase = 'watch'; status.textContent = KP.t('sm_watch'); KP.v6.setMsg(msg, '');
        paint();
        var t = 600;
        seq.forEach(function (ix) { timers.push(setTimeout(function () { if (over) return; flash(ix, cfg.ms); KP.v6.sfx('click'); }, t)); t += cfg.ms; });
        timers.push(setTimeout(function () { if (over) return; phase = 'input'; status.textContent = KP.t('sm_input'); paint(); }, t + 120));
      }
      function paint() {
        chip.textContent = KP.t('sm_chip', { r: ctx.stage + 1, n: STAGES.length, l: cfg.len });
        KP.logic.simon.live = { phase: phase, pos: pos, len: cfg.len, seq: seq.slice(), over: over };
      }
      function tap(ix) {
        if (over || phase !== 'input') return;
        flash(ix, 200); KP.v6.sfx('click');
        if (ix === seq[pos]) {
          pos++;
          if (pos >= seq.length) {
            over = true; status.textContent = KP.t('sm_win');
            KP.v6.win(holder, ctx, { title: KP.t('sm_win'), subKey: 'sm_winSub', vars: { l: cfg.len }, speak: KP.t('sm_win') });
            paint(); return;
          }
          paint();
        } else {
          over = true; status.textContent = KP.t('v6_loseTitle'); KP.v6.sfx('lose');
          KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'sm_loseSub', vars: { p: pos, n: cfg.len } });
          paint();
        }
      }
      startWatch();
    }
  });
})();
