/* GAMEOK 5탄(pack2) — 야추 주사위 (5주사위 × 3회 굴리기 · 12족보 AI 대결 · 16단계) 2026-12-21
   2026-12-21 polish — 상아빛 3D 입체 주사위 5개(CSS 3D 큐브 6면)가 컵에서 쏟아져 회전·충돌·착지하는 리얼 모션 + 컵 흔들기·다중 타격음 */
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
      if ((c[1] && c[2] && c[3] && c[4]) || (c[2] && c[3] && c[4] && c[5]) || (c[3] && c[4] && c[5] && c[6])) return 30;
      return 0;
    }
    if (cat === 'largeStraight') {
      if ((c[1] && c[2] && c[3] && c[4] && c[5]) || (c[2] && c[3] && c[4] && c[5] && c[6])) return 40;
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
    var err = [0.55, 0.42, 0.30, 0.20, 0.14, 0.08, 0.05, 0.03][Math.min(7, Math.max(0, lv))];   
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
  var UPPER = ['ones', 'twos', 'threes', 'fours', 'fives', 'sixes'];
  /* 상단 합계 63 이상이면 보너스 +35 */
  function upperSum(sc) { var t = 0; UPPER.forEach(function (k) { if (sc[k] != null) t += sc[k]; }); return t; }
  function upperBonus(sc) { return upperSum(sc) >= 63 ? 35 : 0; }
  KP.logic = KP.logic || {};
  KP.logic.yacht = { STAGES: STAGES, CATS: CATS, UPPER: UPPER, PIPS: PIPS, counts: counts, scoreCat: scoreCat, roll: roll, aiChooseCat: aiChooseCat, aiKeeps: aiKeeps, aiPlayRound: aiPlayRound, upperSum: upperSum, upperBonus: upperBonus };

  /* 가죽 주사위 컵 */
  function cupSvg() {
    return '<svg viewBox="0 0 80 76" class="yccup__svg" aria-hidden="true">' +
      '<defs><linearGradient id="ycCup" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7E421A"/><stop offset=".42" stop-color="#CB7E3C"/><stop offset=".78" stop-color="#8E4A1E"/><stop offset="1" stop-color="#4E260C"/></linearGradient></defs>' +
      '<ellipse cx="40" cy="67" rx="27" ry="6.5" fill="#000" opacity=".24"/>' +
      '<path d="M18 23 Q40 12 62 23 L56 62 Q40 70 24 62 Z" fill="url(#ycCup)" stroke="#3A1A06" stroke-width="2.6"/>' +
      '<ellipse cx="40" cy="23" rx="22" ry="7" fill="#E8B77A" stroke="#3A1A06" stroke-width="2.2"/>' +
      '<ellipse cx="40" cy="23" rx="16" ry="4.6" fill="#2E1404" opacity=".6"/>' +
      '<path d="M25 56 Q40 64 55 56" fill="none" stroke="#F3D9A6" stroke-width="2" stroke-dasharray="4 4" opacity=".8"/>' +
      '<path d="M26 29 Q24 44 28 57" fill="none" stroke="#FFD9A0" stroke-width="2.2" opacity=".55" stroke-linecap="round"/>' +
      '<circle cx="40" cy="42" r="7" fill="none" stroke="#F6C93A" stroke-width="1.7" opacity=".75"/>' +
      '<circle cx="40" cy="42" r="2.6" fill="#F6C93A" opacity=".75"/>' +
      '</svg>';
  }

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
      var cupEl = KP.h('div', { class: 'yccup', 'data-yc-cup': '1', 'aria-hidden': 'true', html: cupSvg() });
      var diceWrap = KP.h('div', { class: 'ycdicewrap' }, [cupEl, diceRow]);
      var rollBtn = KP.h('button', { class: 'btn btn--primary ycroll', type: 'button', 'data-yc-roll': '1', onclick: function () { doRoll(); } });
      var table = KP.h('div', { class: 'yctable', 'data-yc-table': '1' });
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(diceWrap); root.appendChild(rollBtn); root.appendChild(table); root.appendChild(ctrls); root.appendChild(holder);

      var alive = true, rolling = false, rollTimer = null;
      var rot = [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }];
      var dieEls = [], cubeEls = [];
      ctx.onCleanup(function () { alive = false; over = true; rolling = false; clearTimeout(rollTimer); });

      /* ---------- 상아 3D 주사위 5개 (한 번만 생성) ---------- */
      for (var di = 0; di < 5; di++) {
        (function (i) {
          var b = KP.h('button', { class: 'ycdie is-empty', type: 'button', 'data-yc-die': String(i), 'data-v': '0', 'aria-label': KP.t('yc_dieAria', { n: i + 1, v: '?' }) });
          b.innerHTML = '<span class="die3d">' + (KP.art && KP.art.dieCube ? KP.art.dieCube() : '') + '</span><span class="ycdie__shadow" aria-hidden="true"></span>';
          var cube = b.querySelector('.die3d__cube');
          cube.style.transform = 'rotateX(0deg) rotateY(0deg)';
          b.style.setProperty('--d', (i * 0.06) + 's');
          b.addEventListener('click', function () {
            if (phase === 'roll' && dice[i] && !rolling) { keep[i] = !keep[i]; if (KP.sfx) KP.sfx.play('click'); paint(); }
          });
          dieEls.push(b); cubeEls.push(cube);
          diceRow.appendChild(b);
        })(di);
      }

      function setRot(i, x, y) {
        rot[i].x = x; rot[i].y = y;
        try { cubeEls[i].style.transform = 'rotateX(' + x + 'deg) rotateY(' + y + 'deg)'; } catch (e) {}
      }
      function stopAnim(i) {
        try { var as = cubeEls[i].getAnimations ? cubeEls[i].getAnimations() : []; for (var k = 0; k < as.length; k++) as[k].cancel(); } catch (e) {}
      }

      function paint() {
        chip.textContent = KP.t('yc_chip', { r: Math.min(round + 1, 12), me: myTotal, ai: aiTotal });
        if (!over) status.textContent = phase === 'roll' ? KP.t('yc_statusRoll', { n: rollsLeft }) : (phase === 'pick' ? KP.t('yc_statusPick') : KP.t('yc_statusAi'));
        diceWrap.classList.toggle('is-rolling', rolling);
        diceWrap.setAttribute('data-yc-rolling', rolling ? '1' : '0');
        for (var i = 0; i < 5; i++) {
          var b = dieEls[i], v = dice[i];
          b.classList.toggle('is-keep', keep[i] && !rolling);
          b.classList.toggle('is-rolling', rolling && (rollsLeft === 3 || !keep[i]));
          b.classList.toggle('is-landed', !rolling && !!v);
          b.classList.toggle('is-empty', !v);
          b.classList.remove('is-bounce');
          b.disabled = phase !== 'roll' || !v || rolling;
          b.setAttribute('data-v', String(v));
          b.setAttribute('data-keep', keep[i] ? '1' : '0');
          b.setAttribute('aria-label', KP.t('yc_dieAria', { n: i + 1, v: v || '?' }));
          if (!rolling && v > 0 && KP.art && KP.art.dieRot) {
            var r = KP.art.dieRot(v);
            if (rot[i].x !== r[0] || rot[i].y !== r[1]) { stopAnim(i); setRot(i, r[0], r[1]); }
          }
        }
        rollBtn.textContent = rolling ? KP.t('yc_rollBtn', { n: rollsLeft + 1 }) : (phase === 'roll' ? KP.t('yc_rollBtn', { n: rollsLeft }) : KP.t('yc_rollDone'));
        rollBtn.disabled = over || phase !== 'roll' || rolling;
        KP.clear(table);
        CATS.forEach(function (c) {
          var row = KP.h('div', { class: 'ycrow' + (used[c] ? ' is-used' : '') });
          var label = KP.h('span', { class: 'ycrow__l', text: KP.t('yc_c_' + c) });
          var mine = KP.h('span', { class: 'ycrow__me', 'data-yc-me': c, text: myScore[c] != null ? String(myScore[c]) : '—' });
          var ai = KP.h('span', { class: 'ycrow__ai', 'data-yc-ai': c, text: aiScore[c] != null ? String(aiScore[c]) : '—' });
          row.appendChild(label); row.appendChild(mine); row.appendChild(ai);
          /* 조기 채점 허용: 굴리기가 남아 있어도(굴린 뒤라면) 아무 족보나 고를 수 있다 */
          if (!used[c] && !over && !rolling && dice[0] && (phase === 'pick' || phase === 'roll')) {
            row.classList.add('is-pick');
            row.addEventListener('click', function () { pick(c); });
            var btn = KP.h('button', { class: 'btn btn--ghost ycrow__btn', type: 'button', 'data-yc-cat': c }, KP.t('yc_pickBtn', { s: scoreCat(dice, c) }));
            btn.addEventListener('click', function (ev) { ev.stopPropagation(); pick(c); });
            row.appendChild(btn);
          }
          table.appendChild(row);
          if (c === 'sixes') {
            var bRow = KP.h('div', { class: 'ycrow ycrow--bonus' });
            bRow.appendChild(KP.h('span', { class: 'ycrow__l', text: '🎁 ' + ({ ko: "상단", en: "Upper section", ja: "上段", zh: "上半部", de: "Oberer Block", fr: "Section supérieure", es: "Sección superior" }[KP.lang || "ko"]) + ' ≥ 63 (+35)' }));
            bRow.appendChild(KP.h('span', { class: 'ycrow__me', 'data-yc-bonus': 'me', text: String(upperSum(myScore)) + (upperBonus(myScore) ? ' ✓+35' : '') }));
            bRow.appendChild(KP.h('span', { class: 'ycrow__ai', 'data-yc-bonus': 'ai', text: String(upperSum(aiScore)) + (upperBonus(aiScore) ? ' ✓+35' : '') }));
            table.appendChild(bRow);
          }
        });
        KP.logic.yacht.live = { round: round, dice: dice, keep: keep, rollsLeft: rollsLeft, phase: phase, used: used, myScore: myScore, aiScore: aiScore, myTotal: myTotal, aiTotal: aiTotal, over: over, rolling: rolling };
      }

      function doRoll() {
        if (over || phase !== 'roll' || rollsLeft <= 0 || rolling) return;
        rolling = true;
        rollBtn.disabled = true;
        var firstRoll = rollsLeft === 3;
        var idxs = [];
        for (var i = 0; i < 5; i++) if (firstRoll || !keep[i]) idxs.push(i);
        /* 최종 눈을 미리 정해 두고, 그 면이 앞을 향하는 3D 회전으로 착지시킨다 */
        var finals = {};
        for (var f = 0; f < idxs.length; f++) finals[idxs[f]] = 1 + Math.floor(rnd() * 6);
        if (KP.sfx && KP.sfx.play) KP.sfx.play('cup');
        cupEl.classList.remove('is-shake'); void cupEl.offsetWidth; cupEl.classList.add('is-shake');
        paint();
        for (var k = 0; k < idxs.length; k++) {
          (function (ii, kk) {
            var sx = rot[ii].x, sy = rot[ii].y;
            var base = (KP.art && KP.art.dieRot) ? KP.art.dieRot(finals[ii]) : [0, 0];
            var spinX = 2 + ((ii + kk) % 2), spinY = 2 + ((ii + 2) % 3);
            var ex = base[0] + 360 * spinX, ey = base[1] + 360 * spinY;
            var dx1 = (rnd() * 2 - 1) * 16, dx2 = (rnd() * 2 - 1) * 28;
            var lift = 24 + rnd() * 20;
            var ix = sx + (ex - sx) * 0.34 + 120, iy = sy + (ey - sy) * 0.34 + 150;
            stopAnim(ii);
            cubeEls[ii].style.transform = '';
            var frames = [
              { transform: 'translate3d(0,0,0) rotateX(' + sx + 'deg) rotateY(' + sy + 'deg)', offset: 0 },
              { transform: 'translate3d(' + dx1.toFixed(1) + 'px,' + (-lift).toFixed(1) + 'px,16px) rotateX(' + ix + 'deg) rotateY(' + iy + 'deg)', offset: 0.34 },
              { transform: 'translate3d(' + dx2.toFixed(1) + 'px,' + (-lift * 1.25).toFixed(1) + 'px,22px) rotateX(' + (sx + (ex - sx) * 0.62).toFixed(0) + 'deg) rotateY(' + (sy + (ey - sy) * 0.62).toFixed(0) + 'deg)', offset: 0.6 },
              { transform: 'translate3d(' + (dx2 * 0.45).toFixed(1) + 'px,4px,0) rotateX(' + (sx + (ex - sx) * 0.86).toFixed(0) + 'deg) rotateY(' + (sy + (ey - sy) * 0.86).toFixed(0) + 'deg)', offset: 0.82 },
              { transform: 'translate3d(' + (dx2 * 0.22).toFixed(1) + 'px,-9px,4px) rotateX(' + (ex - 10).toFixed(0) + 'deg) rotateY(' + (ey - 6).toFixed(0) + 'deg)', offset: 0.92 },
              { transform: 'translate3d(0,0,0) rotateX(' + ex + 'deg) rotateY(' + ey + 'deg)', offset: 1 }
            ];
            var dur = 600 + kk * 34;
            var anim = null;
            try { anim = cubeEls[ii].animate(frames, { duration: dur, delay: kk * 28, easing: 'cubic-bezier(.26,.58,.36,1)', fill: 'forwards' }); } catch (e) {}
            if (anim) anim.onfinish = function () { try { anim.cancel(); } catch (e1) {} try { cubeEls[ii].style.transform = 'rotateX(' + base[0] + 'deg) rotateY(' + base[1] + 'deg)'; } catch (e2) {} };
            /* 착지 타이밍에 맞춘 타격음 — 톡톡톡 */
            setTimeout(function () { if (alive && KP.sfx && KP.sfx.play) KP.sfx.play('diceLand'); }, dur + kk * 28 - 90);
          })(idxs[k], k);
        }
        var total = 660 + idxs.length * 32;
        rollTimer = setTimeout(function () {
          if (!alive || over) return;
          rolling = false;
          for (var i2 = 0; i2 < 5; i2++) if (firstRoll || !keep[i2]) dice[i2] = finals[i2];
          rollsLeft--;
          if (KP.sfx && KP.sfx.play) KP.sfx.play('dice');
          if (rollsLeft === 0) phase = 'pick';
          cupEl.classList.remove('is-shake');
          paint();
          /* 착지 반동 */
          var landed = diceRow.querySelectorAll('.ycdie.is-landed');
          for (var j = 0; j < landed.length; j++) landed[j].classList.add('is-bounce');
          setTimeout(function () { var bs2 = diceRow.querySelectorAll('.ycdie'); for (var q = 0; q < bs2.length; q++) bs2[q].classList.remove('is-bounce'); }, 520);
        }, total);
      }
      function pick(cat) {
        if (over || (phase !== 'pick' && phase !== 'roll') || used[cat] || rolling || !dice[0]) return;
        var s = scoreCat(dice, cat);
        var b0 = upperBonus(myScore);
        used[cat] = 1; myScore[cat] = s; myTotal += s + (upperBonus(myScore) - b0);
        if (upperBonus(myScore) > b0) { try { if (KP.act && KP.act.show) KP.act.show('🎁', ({ ko: "상단", en: "Upper section", ja: "上段", zh: "上半部", de: "Oberer Block", fr: "Section supérieure", es: "Sección superior" }[KP.lang || "ko"]) + ' +35!', { ms: 1100 }); } catch (e) {} }
        if (KP.sfx && KP.sfx.play) KP.sfx.play(s >= 20 ? 'gogo' : 'ok');
        if (s > 0 && KP.act && KP.act.show) KP.act.show('🎲', '+' + s, { ms: 800 });
        phase = 'ai'; paint();
        setTimeout(function () {
          if (over || !alive) return;
          var aiUsed = {}; CATS.forEach(function (c) { if (aiScore[c] != null) aiUsed[c] = 1; });
          var r = aiPlayRound(lv, aiUsed, rnd);
          if (r.cat) { var ab0 = upperBonus(aiScore); aiScore[r.cat] = r.score; aiTotal += r.score + (upperBonus(aiScore) - ab0); }
          round++;
          if (round >= 12) { finish(); return; }
          dice = [0, 0, 0, 0, 0]; keep = [false, false, false, false, false]; rollsLeft = 3; phase = 'roll';
          for (var z = 0; z < 5; z++) stopAnim(z);
          paint();
        }, 760);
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
