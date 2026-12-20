/* GAMEOK 5탄(pack2) — 야추 주사위 (5주사위 × 3회 굴리기 · 12족보 AI 대결 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var CATS = ['ones', 'twos', 'threes', 'fours', 'fives', 'sixes', 'fourKind', 'fullHouse', 'smallStraight', 'largeStraight', 'yacht', 'chance'];
  var STAGES = [
    { lv: 0 }, { lv: 0 }, { lv: 1 }, { lv: 1 }, { lv: 1 }, { lv: 2 }, { lv: 2 }, { lv: 3 },
    { lv: 3 }, { lv: 4 }, { lv: 4 }, { lv: 5 }, { lv: 5 }, { lv: 6 }, { lv: 6 }, { lv: 7 }
  ];
  var PIPS = ['\u2680', '\u2681', '\u2682', '\u2683', '\u2684', '\u2685'];
  function counts(dice) { var c = [0, 0, 0, 0, 0, 0, 0]; dice.forEach(function (d) { c[d]++; }); return c; }
  function scoreCat(dice, cat) {
    var c = counts(dice), sum = dice.reduce(function (a, b) { return a + b; }, 0), i;
    if (cat === 'chance') return sum;
    if (cat === 'yacht') { for (i = 1; i <= 6; i++) if (c[i] === 5) return 50; return 0; }
    if (cat === 'fourKind') { for (i = 1; i <= 6; i++) if (c[i] >= 4) return sum; return 0; }
    if (cat === 'fullHouse') { var has3 = false, has2 = false; for (i = 1; i <= 6; i++) { if (c[i] === 3) has3 = true; if (c[i] === 2) has2 = true; } return has3 && has2 ? 25 : 0; }
    if (cat === 'smallStraight') {
      if ((c[1] && c[2] && c[3] && c[4]) || (c[2] && c[3] && c[4] && c[5]) || (c[3] && c[4] && c[5] && c[6])) return 15;
      return 0;
    }
    if (cat === 'largeStraight') {
      if ((c[1] && c[2] && c[3] && c[4] && c[5]) || (c[2] && c[3] && c[4] && c[5] && c[6])) return 30;
      return 0;
    }
    var face = { ones: 1, twos: 2, threes: 3, fours: 4, fives: 5, sixes: 6 }[cat];
    return face ? c[face] * face : 0;
  }
  function roll(n, rnd) { var a = []; for (var i = 0; i < n; i++) a.push(1 + Math.floor(rnd() * 6)); return a; }
  /* AI: 남은 족보 중 최고 점수 족보 선택 (lv 낮을수록 실수/무작위) */
  function aiChooseCat(dice, used, lv, rnd) {
    var avail = CATS.filter(function (c) { return !used[c]; });
    if (!avail.length) return null;
    var scored = avail.map(function (c) { return { c: c, s: scoreCat(dice, c) }; });
    scored.sort(function (a, b) { return b.s - a.s; });
    var err = [0.55, 0.42, 0.30, 0.20, 0.14, 0.08, 0.04, 0][Math.min(7, Math.max(0, lv))];
    if (rnd() < err) return scored[Math.floor(rnd() * scored.length)].c;
    return scored[0].c;
  }
  function aiKeeps(dice, lv, rnd) {
    /* 간단 전략: 가장 많은 눈(best) 또는 연속 무리(straight) 유지 */
    if (lv <= 1 && rnd() < 0.5) return dice.map(function () { return false; });
    var c = counts(dice), best = 1, bn = -1;
    for (var i = 1; i <= 6; i++) if (c[i] > bn) { bn = c[i]; best = i; }
    var keep = dice.map(function (d) { return d === best; });
    /* large/small straight 목표가 되면 연속 숫자 우선 */
    var uniq = {}; dice.forEach(function (d) { uniq[d] = 1; });
    var consec = 0, bestc = 0;
    for (var v = 1; v <= 6; v++) { if (uniq[v]) { consec++; if (consec > bestc) bestc = consec; } else consec = 0; }
    if (bestc >= 4) return dice.map(function (d) { return !!uniq[d]; });
    return keep;
  }
  function aiPlayRound(lv, used, rnd) {
    var d = roll(5, rnd), r;
    for (r = 0; r < 2; r++) {
      var kp = aiKeeps(d, lv, rnd);
      d = d.map(function (v, i) { return kp[i] ? v : 1 + Math.floor(rnd() * 6); });
    }
    var cat = aiChooseCat(d, used, lv, rnd);
    return { dice: d, cat: cat, score: cat ? scoreCat(d, cat) : 0 };
  }
  KP.logic = KP.logic || {};
  KP.logic.yacht = { STAGES: STAGES, CATS: CATS, PIPS: PIPS, counts: counts, scoreCat: scoreCat, roll: roll, aiChooseCat: aiChooseCat, aiKeeps: aiKeeps, aiPlayRound: aiPlayRound };

  KP.register('yacht', {
    titleKey: 'g_yacht',
    stages: STAGES,
    render: function (root, ctx) {
      var lv = (window.KP.room && KP.room.bigFor && KP.room.bigFor('yacht')) ? 7 : STAGES[ctx.stage].lv;
      var rnd = KP.rng(52300 + ctx.stage * 97 + 11);
      var round = 0, dice = [0, 0, 0, 0, 0], keep = [false, false, false, false, false], rollsLeft = 3;
      var used = {}, myScore = {}, aiScore = {}, myTotal = 0, aiTotal = 0, phase = 'roll', over = false;
      var status = KP.h('div', { class: 'statusbar', 'data-yc-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-yc-chip': '1' });
      var diceRow = KP.h('div', { class: 'ycdice', 'data-yc-dice': '1' });
      var rollBtn = KP.h('button', { class: 'btn btn--primary ycroll', type: 'button', 'data-yc-roll': '1', onclick: function () { doRoll(); } });
      var table = KP.h('div', { class: 'yctable', 'data-yc-table': '1' });
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(diceRow); root.appendChild(rollBtn); root.appendChild(table); root.appendChild(ctrls); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() {
        chip.textContent = KP.t('yc_chip', { r: Math.min(round + 1, 12), me: myTotal, ai: aiTotal });
        if (!over) status.textContent = phase === 'roll' ? KP.t('yc_statusRoll', { n: rollsLeft }) : (phase === 'pick' ? KP.t('yc_statusPick') : KP.t('yc_statusAi'));
        KP.clear(diceRow);
        dice.forEach(function (v, i) {
          var b = KP.h('button', { class: 'ycdie' + (keep[i] ? ' is-keep' : ''), type: 'button', 'data-yc-die': String(i), 'aria-label': KP.t('yc_dieAria', { n: i + 1, v: v || '?' }) }, v ? PIPS[v - 1] : '•');
          b.disabled = phase !== 'roll' || !v;
          b.addEventListener('click', function () { if (phase === 'roll' && v) { keep[i] = !keep[i]; if (KP.sfx) KP.sfx.play('click'); paint(); } });
          diceRow.appendChild(b);
        });
        rollBtn.textContent = phase === 'roll' ? KP.t('yc_rollBtn', { n: rollsLeft }) : KP.t('yc_rollDone');
        rollBtn.disabled = over || phase !== 'roll';
        KP.clear(table);
        CATS.forEach(function (c) {
          var row = KP.h('div', { class: 'ycrow' + (used[c] ? ' is-used' : '') });
          var label = KP.h('span', { class: 'ycrow__l', text: KP.t('yc_c_' + c) });
          var mine = KP.h('span', { class: 'ycrow__me', 'data-yc-me': c, text: myScore[c] != null ? String(myScore[c]) : '—' });
          var ai = KP.h('span', { class: 'ycrow__ai', 'data-yc-ai': c, text: aiScore[c] != null ? String(aiScore[c]) : '—' });
          row.appendChild(label); row.appendChild(mine); row.appendChild(ai);
          if (!used[c] && phase === 'pick' && !over) {
            row.classList.add('is-pick');
            row.addEventListener('click', function () { pick(c); });
            var btn = KP.h('button', { class: 'btn btn--ghost ycrow__btn', type: 'button', 'data-yc-cat': c }, KP.t('yc_pickBtn', { s: scoreCat(dice, c) }));
            btn.addEventListener('click', function (ev) { ev.stopPropagation(); pick(c); });
            row.appendChild(btn);
          }
          table.appendChild(row);
        });
        KP.logic.yacht.live = { round: round, dice: dice, keep: keep, rollsLeft: rollsLeft, phase: phase, used: used, myScore: myScore, aiScore: aiScore, myTotal: myTotal, aiTotal: aiTotal, over: over };
      }
      function doRoll() {
        if (over || phase !== 'roll' || rollsLeft <= 0) return;
        for (var i = 0; i < 5; i++) if (rollsLeft === 3 || !keep[i]) dice[i] = 1 + Math.floor(Math.random() * 6);
        rollsLeft--;
        if (KP.sfx) KP.sfx.play('shuffle');
        if (rollsLeft === 0) phase = 'pick';
        paint();
      }
      function pick(cat) {
        if (over || phase !== 'pick' || used[cat]) return;
        var s = scoreCat(dice, cat);
        used[cat] = 1; myScore[cat] = s; myTotal += s;
        if (KP.sfx) KP.sfx.play('gogo');
        phase = 'ai'; paint();
        setTimeout(function () {
          if (over) return;
          var aiUsed = {}; CATS.forEach(function (c) { if (aiScore[c] != null) aiUsed[c] = 1; });
          var r = aiPlayRound(lv, aiUsed, rnd);
          if (r.cat) { aiScore[r.cat] = r.score; aiTotal += r.score; }
          round++;
          if (round >= 12) { finish(); return; }
          dice = [0, 0, 0, 0, 0]; keep = [false, false, false, false, false]; rollsLeft = 3; phase = 'roll';
          paint();
        }, 420);
      }
      function finish() {
        over = true; phase = 'done'; paint();
        if (myTotal > aiTotal) {
          status.textContent = KP.t('yc_win');
          if (KP.act && KP.act.show) KP.act.show('🎲', KP.t('yc_win'), { sfx: 'win', speak: KP.t('yc_winSpeak') });
          holder.appendChild(ctx.clearStage({ title: KP.t('yc_win'), sub: KP.t('yc_winSub', { me: myTotal, ai: aiTotal }), stars: '★★★' }));
        } else if (myTotal === aiTotal) {
          status.textContent = KP.t('drawTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('drawTitle'), sub: KP.t('yc_drawSub', { me: myTotal, ai: aiTotal }) }));
        } else {
          status.textContent = KP.t('loseTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('yc_loseSub', { me: myTotal, ai: aiTotal }) }));
        }
      }
      paint();
    }
  });
})();
