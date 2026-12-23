/* GAMEOK 4탄 — 기억력 카드 짝맞추기 (4×3 → 6×6 · 제한 턴 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGES = [
    { c: 4, r: 3, t: 12 }, { c: 4, r: 3, t: 11 }, { c: 4, r: 4, t: 16 }, { c: 4, r: 4, t: 14 },
    { c: 5, r: 4, t: 18 }, { c: 5, r: 4, t: 16 }, { c: 6, r: 4, t: 20 }, { c: 6, r: 4, t: 18 },
    { c: 5, r: 6, t: 23 }, { c: 5, r: 6, t: 21 }, { c: 6, r: 6, t: 28 }, { c: 6, r: 6, t: 26 },
    { c: 6, r: 6, t: 25 }, { c: 6, r: 6, t: 24 }, { c: 6, r: 6, t: 23 }, { c: 6, r: 6, t: 22 }
  ];
  var SYMBOLS = ['🍎', '🍇', '🍋', '🍒', '🌼', '⭐', '🍀', '🌙', '🍄', '🔔', '🐟', '🦋', '🐞', '🌻', '🍉', '🍊', '🥕', '🎈'];
  function make(stage, seed) {
    var cfg = STAGES[stage], n = cfg.c * cfg.r, pairs = n / 2;
    var rnd = KP.rng(seed || (11900 + stage * 67));
    var arr = [];
    for (var i = 0; i < pairs; i++) { arr.push(i); arr.push(i); }
    KP.shuffle(arr, rnd);
    return arr;
  }
  KP.logic = KP.logic || {};
  KP.logic.memory = { STAGES: STAGES, SYMBOLS: SYMBOLS, make: make, pairsOf: function (stage) { return STAGES[stage].c * STAGES[stage].r / 2; } };

  KP.register('memory', {
    titleKey: 'g_memory',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], cols = cfg.c, rows = cfg.r, total = cols * rows, pairs = total / 2;
      var layout = make(ctx.stage, 11900 + ctx.stage * 67);
      var matched = new Array(total), flipped = [], turns = cfg.t, lock = false, over = false, started = 0;
      for (var i = 0; i < total; i++) matched[i] = false;
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      /* 타임어택 스피드 모드: 짝 수에 비례한 제한 시간(35초~65초) */
      var raceSec = Math.round(20 + pairs * 2.5);
      var rt = KP.raceTimer({ seconds: raceSec, onTimeout: function () {
        if (over) return;
        over = true; lock = true;
        status.textContent = KP.t('timeUpTitle');
        if (KP.sfx) KP.sfx.play('lose');
        if (KP.act) KP.act.show('⏰', KP.t('timeUpTitle'), { sfx: 'timeup', speak: KP.t('timeUpTitle') });
        holder.appendChild(ctx.loseStage({ title: KP.t('timeUpTitle'), sub: KP.t('mem_timeSub', { p: leftPairs() }) }));
      } });
      ctx.onCleanup(function () { rt.stop(); });
      var gridEl = KP.h('div', { class: 'memgrid memgrid--' + cols });
      gridEl.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
      gridEl.style.maxWidth = (cols * 74) + 'px';
      var cells = [];
      for (var k = 0; k < total; k++) {
        var b = KP.h('button', { class: 'memcard', type: 'button', 'data-idx': String(k), 'aria-label': String(k + 1) });
        b.innerHTML = '<span class="memcard__in"><span class="memcard__back">❀</span><span class="memcard__face">' + SYMBOLS[layout[k]] + '</span></span>';
        b.addEventListener('click', (function (ii) { return function () { onCard(ii); }; })(k));
        gridEl.appendChild(b); cells.push(b);
      }
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(rt.el); root.appendChild(gridEl); root.appendChild(ctrls); root.appendChild(holder);

      function leftPairs() { var m = 0; for (var i = 0; i < total; i++) if (matched[i]) m++; return pairs - m / 2; }
      function paint() {
        for (var i = 0; i < total; i++) {
          cells[i].classList.toggle('is-open', flipped.indexOf(i) >= 0 || matched[i]);
          cells[i].classList.toggle('is-matched', matched[i]);
        }
        status.textContent = KP.t('mem_status', { w: cols, h: rows, t: turns, p: leftPairs() });
      }
      function onCard(idx) {
        if (over || lock || matched[idx] || flipped.indexOf(idx) >= 0) return;
        flipped.push(idx); started++;
        if (KP.sfx) KP.sfx.play('flip');
        paint();
        if (flipped.length < 2) return;
        turns--;
        var a = flipped[0], b = flipped[1];
        if (layout[a] === layout[b]) {
          matched[a] = matched[b] = true; flipped = [];
          if (KP.sfx) KP.sfx.play('tile');
          paint();
          if (leftPairs() === 0) {
            over = true; rt.stop();
            status.textContent = KP.t('mem_win');
            holder.appendChild(ctx.clearStage({ title: KP.t('mem_win'), sub: KP.t('mem_winSub', { t: Math.max(0, turns), m: cfg.t - Math.max(0, turns) }), stars: '★★★' }));
            return;
          }
          if (turns <= 0) { over = true; rt.stop(); status.textContent = KP.t('loseTitle'); holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('mem_loseSub', { k: pairs - leftPairs() }) })); }
        } else {
          lock = true;
          try { rt.pause(); } catch (eP0) {} /* 2026-12-23: 짝 불일치 620ms 잠금 동안 제한시간 정지 */
          setTimeout(function () {
            try { rt.resume(); } catch (eR0) {}
            flipped = []; lock = false; paint();
            if (turns <= 0 && leftPairs() > 0) {
              over = true; try { rt.stop(); } catch (eS0) {}
              status.textContent = KP.t('loseTitle');
              holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('mem_loseSub', { k: pairs - leftPairs() }) }));
            }
          }, 620);
        }
      }
      paint();
    }
  });
})();
