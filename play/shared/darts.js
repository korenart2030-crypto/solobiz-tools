/* GAMEOK v6(pack3) — 다트 501→0 (싱글·더블·트리플 · 남은 다트 안에 0으로 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STARTS = [101, 101, 151, 151, 201, 201, 301, 301, 301, 401, 401, 401, 501, 501, 501, 501];
  var DARTS = [6, 6, 9, 9, 9, 12, 12, 12, 12, 15, 15, 15, 15, 18, 18, 18];
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ start: STARTS[i], darts: DARTS[i] });
  function hintThrow(rem) {
    if (rem <= 20 && rem >= 1) return { num: rem, mult: 1, score: rem };
    if (rem <= 40 && rem % 2 === 0) return { num: rem / 2, mult: 2, score: rem };
    if (rem <= 60 && rem % 3 === 0) return { num: rem / 3, mult: 3, score: rem };
    if (rem === 25) return { num: 25, mult: 1, score: 25 }; /* Bull 25는 남은 점수가 정확히 25일 때만 */
    for (var t = 20; t >= 1; t--) { var s = t * 3; if (s < rem && (rem - s) !== 1) return { num: t, mult: 3, score: s }; }
    for (var t2 = 20; t2 >= 1; t2--) { if (t2 < rem && (rem - t2) !== 1) return { num: t2, mult: 1, score: t2 }; }
    return { num: Math.max(1, rem - 2), mult: 1, score: Math.max(1, rem - 2) };
  }
  KP.logic = KP.logic || {};
  KP.logic.darts = { STAGES: STAGES, hintThrow: hintThrow };

  KP.register('darts', {
    titleKey: 'g_darts', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage];
      var rem = cfg.start, darts = cfg.darts, thrown = 0, hist = [], selNum = 20, selMult = 1, over = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-dt-status': '1', text: KP.t('dt_prompt', { s: cfg.start }) });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-dt-chip': '1' });
      var remBox = KP.h('div', { 'data-dt-rem': '1' });
      remBox.style.cssText = 'font-size:40px;font-weight:900;color:#123329;padding:8px 26px;background:#FFFFFF;border:2px solid #123329;border-radius:16px';
      var msg = KP.v6.msg();
      var numRow = KP.h('div', { class: 'v6row', 'data-dt-nums': '1' });
      var multRow = KP.h('div', { class: 'v6row', 'data-dt-mults': '1' });
      var nums = [20, 19, 18, 17, 16, 15, 25];
      nums.forEach(function (n) { numRow.appendChild(KP.v6.btn(n === 25 ? 'Bull 25' : String(n), 'btn--ghost', { 'data-dt-num': String(n) }, function () { selNum = n; KP.v6.sfx('click'); paint(); })); });
      [[1, '×1'], [2, '×2'], [3, '×3']].forEach(function (m) { multRow.appendChild(KP.v6.btn(m[1], 'btn--ghost', { 'data-dt-mult': String(m[0]) }, function () { selMult = m[0]; KP.v6.sfx('click'); paint(); })); });
      var throwBtn = KP.v6.btn(KP.t('dt_throw'), 'btn--primary', { 'data-dt-throw': '1' }, throwDart);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(remBox); root.appendChild(msg);
      root.appendChild(numRow); root.appendChild(multRow);
      root.appendChild(KP.h('div', { class: 'v6row' }, [throwBtn, KP.v6.btn(KP.t('dt_hint'), 'btn--gold', { 'data-dt-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() {
        chip.textContent = KP.t('dt_chip', { s: rem, d: darts - thrown });
        remBox.textContent = String(rem);
        var nb = numRow.children, i;
        for (i = 0; i < nb.length; i++) nb[i].className = 'btn ' + (nums[i] === selNum ? 'btn--primary' : 'btn--ghost');
        var mb = multRow.children;
        for (i = 0; i < mb.length; i++) mb[i].className = 'btn ' + ((i + 1) === selMult ? 'btn--primary' : 'btn--ghost');
        KP.logic.darts.live = { rem: rem, darts: darts - thrown, selNum: selNum, selMult: selMult, over: over };
      }
      function doThrow(num, mult) {
        if (over) return;
        var sc = num * mult;
        if (num === 25 && mult > 1) sc = 50;
        if (sc > rem || rem - sc === 1) { KP.v6.sfx('click'); KP.v6.setMsg(msg, KP.t('dt_bust'), true); thrown++; paint(); checkEnd(); return; }
        rem -= sc; thrown++; hist.push(sc); KP.v6.sfx('gogo'); KP.v6.setMsg(msg, '-' + sc + (rem === 0 ? '  🎯' : ''));
        paint();
        if (rem === 0) {
          over = true; status.textContent = KP.t('dt_win');
          KP.v6.win(holder, ctx, { title: KP.t('dt_win'), subKey: 'dt_winSub', vars: { s: cfg.start }, speak: KP.t('dt_win') });
          return;
        }
        checkEnd();
      }
      function checkEnd() {
        if (over) return;
        if (thrown >= darts) {
          over = true; status.textContent = KP.t('v6_loseTitle');
          KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'dt_loseSub', vars: { s: rem } });
        }
      }
      function throwDart() { doThrow(selNum, selMult); }
      function hint() {
        if (over) return;
        var h = hintThrow(rem); selNum = h.num; selMult = h.mult;
        doThrow(h.num, h.mult);
      }
      paint();
    }
  });
})();
