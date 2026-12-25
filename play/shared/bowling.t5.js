/* GAMEOK v6(pack3) — 볼링 (스핀·파워 조절 · AI 대결 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var FRAMES = [3, 3, 3, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 6, 6, 6];
  var AI_LV = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ frames: FRAMES[i], lv: AI_LV[i] });
  function pinsFor(aim, spin, power, lv, rnd) {
    // aim: 0 left,1 center,2 right ; spin: 0 left,1 straight,2 right ; power: 0 soft,1 full
    /* 급수(lv)가 높을수록 미세하게 더 정확한 투구 */
    var sk = Math.min(0.09, Math.max(0, (lv || 0)) * 0.012);
    /* 완벽 조합(가운데·스트레이트·힘껏): 초급 단계(lv<=4)는 10핀 확정,
       최고난이도 단계(lv>=5)는 미세한 타이밍 편차로 10핀이 확정되지 않는다(정답만 찍어 100% 승리 방지) */
    if (aim === 1 && spin === 1 && power === 1) {
      if ((lv || 0) <= 4) return 10;
      return rnd() < (0.30 + (lv || 0) * 0.03) ? 10 : 9;
    }
    if (aim === spin && power === 1) return 8 + Math.floor(Math.min(0.999, rnd() + sk) * 2);
    if (power === 1) return 5 + Math.floor(Math.min(0.999, rnd() + sk) * 3);
    return 3 + Math.floor(Math.min(0.999, rnd() + sk * 0.5) * 4);
  }
  KP.logic = KP.logic || {};
  KP.logic.bowling = { STAGES: STAGES, pinsFor: pinsFor };

  KP.register('bowling', {
    titleKey: 'g_bowling', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], lv = cfg.lv, rnd = KP.rng(((Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0) + ctx.stage * 229 + 73);
      var frame = 0, me = 0, ai = 0, aim = 1, spin = 1, power = 1, over = false, locked = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-bw-status': '1', text: KP.t('bw_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-bw-chip': '1' });
      var msg = KP.v6.msg();
      var pinsBox = KP.h('div', { 'data-bw-pins': '1' });
      pinsBox.setAttribute('aria-hidden', 'true');
      pinsBox.textContent = '● '.repeat(10);
      var pinOrder = [9,7,8,5,4,6,1,2,0,3], drop, impact;
      function setThrowing(on) {
        var lane = root.querySelector('.rt-bowl-lane');
        if (lane) lane.classList.toggle('bw-rolling', on);
      }
      status.setAttribute('aria-live', 'polite');
      var aimRow = KP.h('div', { class: 'v6row', 'data-bw-aims': '1' });
      var spinRow = KP.h('div', { class: 'v6row', 'data-bw-spins': '1' });
      var powRow = KP.h('div', { class: 'v6row', 'data-bw-pows': '1' });
      [0, 1, 2].forEach(function (a) { aimRow.appendChild(KP.v6.btn(KP.t(a === 0 ? 'bw_left' : (a === 1 ? 'bw_center' : 'bw_right')), 'btn--ghost', { 'data-bw-aim': String(a) }, function () { aim = a; KP.v6.sfx('click'); paint(); })); });
      [0, 1, 2].forEach(function (s) { spinRow.appendChild(KP.v6.btn(KP.t(s === 0 ? 'bw_spinL' : (s === 1 ? 'bw_spinS' : 'bw_spinR')), 'btn--ghost', { 'data-bw-spin': String(s) }, function () { spin = s; KP.v6.sfx('click'); paint(); })); });
      [0, 1].forEach(function (p) { powRow.appendChild(KP.v6.btn(KP.t(p === 0 ? 'bw_soft' : 'bw_full'), 'btn--ghost', { 'data-bw-power': String(p) }, function () { power = p; KP.v6.sfx('click'); paint(); })); });
      var rollBtn = KP.v6.btn(KP.t('bw_roll'), 'btn--primary', { 'data-bw-roll': '1' }, roll);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip);
      root.appendChild(KP.h('div', { class: 'v6note', 'data-bw-rule': '1', text: ({ ko: "간단 규칙 — 프레임별 쓰러뜨린 핀 합산 (스트라이크·스페어 보너스 투구 없음)", en: "Add up the pins knocked down in each frame. No bonus throws for strikes or spares.", ja: "各フレームで倒したピンの合計で競います。ストライク・スペアのボーナス投球はありません。", zh: "各局擊倒的球瓶數相加，全倒或補中不加投。", de: "Alle umgeworfenen Pins zählen. Bei Strike und Spare gibt es keine Bonuswürfe.", fr: "Additionnez les quilles renversées à chaque manche. Aucun lancer bonus après un strike ou un spare.", es: "Suma los bolos derribados en cada ronda. No hay lanzamientos extra por pleno o semipleno." }[KP.lang || 'ko']) }));
      root.appendChild(pinsBox);
      root.appendChild(KP.h('div', { class: 'v6note', text: KP.t('bw_aimLabel') })); root.appendChild(aimRow);
      root.appendChild(KP.h('div', { class: 'v6note', text: KP.t('bw_spinLabel') })); root.appendChild(spinRow);
      root.appendChild(KP.h('div', { class: 'v6note', text: KP.t('bw_powLabel') })); root.appendChild(powRow);
      root.appendChild(KP.h('div', { class: 'v6row' }, [rollBtn, KP.v6.btn(KP.t('bw_hint'), 'btn--gold', { 'data-bw-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(msg); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; clearTimeout(drop); clearTimeout(impact); });

      function paint() {
        chip.textContent = KP.t('bw_chip', { f: Math.min(frame + (locked ? 0 : 1), cfg.frames), n: cfg.frames, s: me });
        root.querySelectorAll('[data-bw-aim],[data-bw-spin],[data-bw-power],[data-bw-roll],[data-bw-hint]').forEach(function (b) {
          b.disabled = locked || over;
        });
        pinsBox.style.setProperty('--aim', (aim - 1) * 28 - 42 + 'px');
        var lane = root.querySelector('.rt-bowl-lane');
        if (lane) {
          lane.style.setProperty('--aim', pinsBox.style.getPropertyValue('--aim'));
          lane.style.setProperty('--spin', (spin - 1) * 16 - 42 + 'px');
        }
        var ab = aimRow.children, sb = spinRow.children, pb = powRow.children, i;
        for (i = 0; i < 3; i++) { ab[i].className = 'btn ' + (i === aim ? 'btn--primary' : 'btn--ghost'); sb[i].className = 'btn ' + (i === spin ? 'btn--primary' : 'btn--ghost'); }
        for (i = 0; i < 2; i++) pb[i].className = 'btn ' + (i === power ? 'btn--primary' : 'btn--ghost');
        [aimRow, spinRow, powRow].forEach(function (row) {
          Array.prototype.forEach.call(row.children, function (b) { b.setAttribute('aria-pressed', b.classList.contains('btn--primary')); });
        });
        KP.logic.bowling.live = { frame: frame, me: me, ai: ai, over: over };
      }
      function roll() {
        if (over || locked) return;
        locked = true; KP.v6.setMsg(msg, ''); KP.v6.sfx('click');
        var got = pinsFor(aim, spin, power, lv, rnd);
        /* AI 실력 상향: 최고난이도(lv8)는 9~10핀(AI 최대 10핀), 저난이도는 5~10핀 */
        var aiGot = 5 + Math.floor(lv * 0.5) + Math.floor(rnd() * (lv >= 8 ? 2 : 3)); if (aiGot > 10) aiGot = 10;
        frame++;
        var pins = root.querySelectorAll('.bw-pin');
        pins.forEach(function (p) { p.classList.remove('bw-down'); });
        setThrowing(true);
        paint();
        impact = setTimeout(function () {
          if (over) return;
          me += got; ai += aiGot;
          pinsBox.textContent = '● '.repeat(10 - got) + '· '.repeat(got);
          for (var j = 0; j < got && j < pins.length; j++) pins[pinOrder[j]].classList.add('bw-down');
          KP.v6.sfx('tile');
          status.textContent = KP.t('bw_result', { me: got, ai: aiGot });
          paint();
        }, 330);
        drop = setTimeout(function () {
          if (over) return;
          setThrowing(false);
          if (frame >= cfg.frames) { finish(); return; }
          locked = false;
          paint();
        }, 720);
      }
      function hint() {
        if (over || locked) return;
        /* 가이드만 표시 — 추천 조합을 강조하고 투구는 사용자가 누른다 */
        aim = 1; spin = 1; power = 1; KP.v6.sfx('gogo'); paint();
        KP.v6.setMsg(msg, '💡 ' + KP.t('bw_center') + ' · ' + KP.t('bw_spinS') + ' · ' + KP.t('bw_full') + ' → ' + KP.t('bw_roll'));
      }
      function finish() {
        if (over) return;
        over = true; paint();
        if (me > ai) { status.textContent = KP.t('bw_win'); KP.v6.win(holder, ctx, { title: KP.t('bw_win'), subKey: 'bw_winSub', vars: { s: me, ai: ai }, speak: KP.t('bw_win') }); }
        else if (me === ai) { status.textContent = KP.t('drawTitle'); holder.appendChild(ctx.draw({ title: KP.t('drawTitle'), sub: KP.t('v6_draw') })); }
        else { status.textContent = KP.t('v6_loseTitle'); KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'bw_loseSub', vars: { s: me, ai: ai } }); }
      }
      paint();
    }
  });
})();
