/* GAMEOK v6(pack3) — 청기백기·색상 지시 (지시대로 누르기 · 반대 규칙 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var ROUNDS = [8, 8, 9, 10, 10, 10, 11, 12, 12, 12, 13, 14, 14, 14, 15, 16];
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ rounds: ROUNDS[i], opposite: i >= 8 });
  var COLORS = ['st_cred', 'st_cblue', 'st_cgreen', 'st_cyellow'];
  var HEX = ['#C0392B', '#2471A3', '#1E8449', '#D4AC0D'];
  var CLS = ['v6btn--red', 'v6btn--blue', 'v6btn--green', 'v6btn--yellow'];
  KP.logic = KP.logic || {};
  KP.logic.colorguide = { STAGES: STAGES, COLORS: COLORS };

  KP.register('colorguide', {
    titleKey: 'g_colorguide', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], rnd = KP.rng(74000 + ctx.stage * 193 + 53);
      var qi = 0, lives = 3, over = false, locked = false, q = null;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-cg-status': '1' });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-cg-chip': '1' });
      var msg = KP.v6.msg();
      var prompt = KP.h('div', { 'data-cg-word': '1' });
      prompt.style.cssText = 'font-size:38px;font-weight:900;padding:10px 26px;background:#FFFFFF;border:2px solid #123329;border-radius:16px;min-width:160px;text-align:center';
      var pads = KP.h('div', { class: 'v6opts', 'data-cg-opts': '1', style: 'max-width:340px' });
      var holder = KP.h('div');
      var wrap = KP.h('div', { class: 'v6wrap' }, [prompt, pads, msg, holder]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(wrap);
      ctx.onCleanup(function () { over = true; });
      var btns = [];
      COLORS.forEach(function (ck, i) {
        var b = KP.v6.btn(KP.t(ck), CLS[i], { 'data-cg-color': String(i) }, function () { tap(i); });
        b.style.minHeight = '58px'; b.style.fontSize = '17px';
        pads.appendChild(b); btns.push(b);
      });
      function nextQ() {
        if (over) return;
        if (qi >= cfg.rounds) {
          over = true; status.textContent = KP.t('cg_win');
          KP.v6.win(holder, ctx, { title: KP.t('cg_win'), subKey: 'cg_winSub', vars: { n: cfg.rounds, l: lives }, speak: KP.t('cg_win') });
          return;
        }
        var wc = Math.floor(rnd() * 4), ic = Math.floor(rnd() * 3); if (ic >= wc) ic++;
        q = { wc: wc, ic: ic, answer: cfg.opposite ? ic : wc };
        locked = false;
        prompt.textContent = KP.t(COLORS[wc]);
        prompt.style.color = HEX[ic];
        status.textContent = cfg.opposite ? KP.t('cg_opposite') : KP.t('cg_normal');
        paint();
      }
      function paint() {
        chip.textContent = KP.t('cg_chip', { i: qi + 1, n: cfg.rounds, l: lives });
        btns.forEach(function (b) { b.disabled = locked || over; });
        KP.logic.colorguide.live = { qi: qi, lives: lives, answer: q ? q.answer : -1, opposite: cfg.opposite, over: over };
      }
      function tap(i) {
        if (over || locked || !q) return;
        if (i === q.answer) {
          locked = true; qi++; KP.v6.sfx('gogo'); KP.v6.setMsg(msg, KP.t('v6_good'));
          paint(); setTimeout(nextQ, 260);
        } else {
          lives--; KP.v6.sfx('lose'); KP.v6.setMsg(msg, KP.t('v6_wrong'), true);
          if (lives <= 0) {
            over = true; status.textContent = KP.t('v6_loseTitle');
            KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'cg_loseSub', vars: { n: qi } });
            paint(); return;
          }
          locked = true; paint(); setTimeout(nextQ, 420);
        }
      }
      nextQ();
    }
  });
})();
