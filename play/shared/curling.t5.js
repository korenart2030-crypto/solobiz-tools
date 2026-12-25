/* GAMEOK v6(pack3) — 컬링 (바람·얼음 읽고 스톤 밀기 · 엔드 승부 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var ENDS = [3, 3, 3, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 6, 6, 6];
  var AI_LV = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ ends: ENDS[i], lv: AI_LV[i] });
  function dist(aim, pow, wind, ice) { return Math.abs(aim - wind) + Math.abs(pow - ice) + 0.3; }
  /* 최고난이도(lv8)일수록 정답(0.3)에 근접·상회하는 정확도 — lv8은 0.1~0.5 오차로 정답만 찍어도 100% 승리하지 못한다 */
  function aiDist(lv, rnd) {
    var min = Math.max(0.1, 0.9 - lv * 0.1);
    var max = lv >= 8 ? 0.5 : (2.4 - lv * 0.16);
    if (max < min + 0.15) max = min + 0.15;
    return min + Math.round(rnd() * (max - min) * 10) / 10;
  }
  KP.logic = KP.logic || {};
  KP.logic.curling = { STAGES: STAGES, dist: dist, aiDist: aiDist };

  KP.register('curling', {
    titleKey: 'g_curling', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], lv = cfg.lv, rnd = KP.rng(((Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0) + ctx.stage * 233 + 79);
      var end = 0, me = 0, ai = 0, pending, over = false, locked = false;
      var wind = 0, ice = 0, aim = 0, pow = 0;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-cl-status': '1', text: KP.t('cl_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-cl-chip': '1' });
      var msg = KP.v6.msg();
      var cond = KP.h('div', { class: 'v6chip', 'data-cl-cond': '1', style: 'font-size:15px;padding:10px 16px;text-align:center;line-height:1.5' });
      var aimRow = KP.h('div', { class: 'v6row', 'data-cl-aims': '1' });
      var powRow = KP.h('div', { class: 'v6row', 'data-cl-pows': '1' });
      [-2, -1, 0, 1, 2].forEach(function (a) { aimRow.appendChild(KP.v6.btn(KP.t('cl_aim') + ' ' + a, 'btn--ghost', { 'data-cl-aim': String(a) }, function () { aim = a; KP.v6.sfx('click'); paint(); })); });
      [-2, -1, 0, 1, 2].forEach(function (p) { powRow.appendChild(KP.v6.btn(KP.t('cl_pow') + ' ' + p, 'btn--ghost', { 'data-cl-pow': String(p) }, function () { pow = p; KP.v6.sfx('click'); paint(); })); });
      var slideBtn = KP.v6.btn(KP.t('cl_slide'), 'btn--primary', { 'data-cl-slide': '1' }, slide);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(cond);
      root.appendChild(KP.h('div', { class: 'v6note', text: KP.t('cl_aimLabel') })); root.appendChild(aimRow);
      root.appendChild(KP.h('div', { class: 'v6note', text: KP.t('cl_powLabel') })); root.appendChild(powRow);
      root.appendChild(KP.h('div', { class: 'v6row' }, [slideBtn, KP.v6.btn(KP.t('cl_hint'), 'btn--gold', { 'data-cl-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(msg); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; clearTimeout(pending); });

      function newEnd() {
        if (over) return;
        wind = Math.floor(rnd() * 5) - 2; ice = Math.floor(rnd() * 5) - 2;
        aim = 0; pow = 0; locked = false;
        var sheet = root.querySelector('.rt-curling-sheet');
        if (sheet) sheet.classList.remove('cl-moving');
        KP.v6.setMsg(msg, '');
        KP.logic.curling.live = { end: end, me: me, ai: ai, wind: wind, ice: ice, aim: aim, pow: pow, over: over };
        paint();
      }
      function paint() {
        chip.textContent = KP.t('cl_chip', { e: Math.min(end + 1, cfg.ends), n: cfg.ends, me: me, ai: ai });
        cond.textContent = '💨 ' + KP.t('cl_wind') + ' ' + wind + '   ·   ❄️ ' + KP.t('cl_ice') + ' ' + ice;
        var ab = aimRow.children, pb = powRow.children, i;
        for (i = 0; i < 5; i++) { ab[i].className = 'btn ' + ((i - 2) === aim ? 'btn--primary' : 'btn--ghost'); pb[i].className = 'btn ' + ((i - 2) === pow ? 'btn--primary' : 'btn--ghost'); }
        slideBtn.disabled = locked || over;
        root.querySelectorAll('[data-cl-aim],[data-cl-pow],[data-cl-hint]').forEach(function (b) {
          b.disabled = locked || over;
          if (!b.hasAttribute('data-cl-hint')) b.setAttribute('aria-pressed', b.classList.contains('btn--primary'));
        });
      }
      function slide() {
        if (over || locked) return;
        locked = true;
        var dMe = dist(aim, pow, wind, ice), dAi = aiDist(lv, rnd);
        // Place both stones on opposite sides of the button, nearest first by distance.
        var sheet = root.querySelector('.rt-curling-sheet');
        if (sheet) {
          sheet.style.setProperty('--me', (14 + dMe * 6) + 'px');
          sheet.style.setProperty('--ai', -(14 + dAi * 6) + 'px');
          sheet.classList.add('cl-moving');
        }
        
        var pts;
        if (dMe < dAi - 0.001) { me++; pts = KP.t('cl_near'); KP.v6.sfx('win'); }
        else if (dAi < dMe - 0.001) { ai++; pts = KP.t('cl_far'); KP.v6.sfx('lose'); }
        else pts = KP.t('v6_draw');
        KP.v6.sfx('tile');
        KP.v6.setMsg(msg, KP.t('cl_result', { me: '🔴 ' + dMe.toFixed(1), ai: '🟡 ' + dAi.toFixed(1) }) + ' — ' + pts, dAi < dMe - 0.001);
        end++; paint();
        if (end >= cfg.ends) { pending = setTimeout(finish, 750); return; }
        pending = setTimeout(newEnd, 800);
      }
      function hint() {
        if (over || locked) return;
        /* 가이드만 표시 — 정답을 미리 채워 주되 밀기는 사용자가 누른다 */
        aim = Math.max(-2, Math.min(2, wind)); pow = Math.max(-2, Math.min(2, ice));
        KP.v6.sfx('gogo'); paint();
        KP.v6.setMsg(msg, '💡 ' + KP.t('cl_aim') + ' ' + aim + ' · ' + KP.t('cl_pow') + ' ' + pow + ' → ' + KP.t('cl_slide'));
      }
      function finish() {
        if (over) return;
        over = true;
        if (me > ai) { status.textContent = KP.t('cl_win'); KP.v6.win(holder, ctx, { title: KP.t('cl_win'), subKey: 'cl_chip', vars: { me: me, ai: ai, e: end, n: cfg.ends }, speak: KP.t('cl_win') }); }
        else if (me === ai) { status.textContent = KP.t('drawTitle'); holder.appendChild(ctx.draw({ title: KP.t('drawTitle'), sub: chip.textContent })); }
        else { status.textContent = KP.t('v6_loseTitle'); KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'cl_chip', vars: { me: me, ai: ai, e: end, n: cfg.ends } }); }
        KP.logic.curling.live = { me: me, ai: ai, over: over };
      }
      newEnd();
    }
  });
})();
