/* GAMEOK 5탄(pack2) — 순간 기억 숫자·패턴 (Flash Memory Grid · 1.5초 보여준 뒤 순서대로 누르기 · 타임어택 15단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = [
    { g: 3, n: 3, rounds: 3, show: 1500, sec: 30 }, { g: 3, n: 3, rounds: 4, show: 1500, sec: 34 },
    { g: 3, n: 4, rounds: 4, show: 1500, sec: 36 }, { g: 3, n: 4, rounds: 4, show: 1400, sec: 36 },
    { g: 4, n: 5, rounds: 4, show: 1500, sec: 40 }, { g: 4, n: 5, rounds: 5, show: 1400, sec: 44 },
    { g: 4, n: 6, rounds: 5, show: 1400, sec: 44 }, { g: 4, n: 6, rounds: 5, show: 1300, sec: 46 },
    { g: 4, n: 7, rounds: 5, show: 1300, sec: 48 }, { g: 4, n: 7, rounds: 6, show: 1300, sec: 50 },
    { g: 5, n: 5, rounds: 5, show: 1400, sec: 46 }, { g: 5, n: 6, rounds: 5, show: 1300, sec: 48 },
    { g: 5, n: 7, rounds: 6, show: 1300, sec: 54 }, { g: 5, n: 8, rounds: 6, show: 1200, sec: 58 },
    { g: 5, n: 8, rounds: 7, show: 1200, sec: 62 }
  ];
  function makeRound(seed, stage) {
    var cfg = STAGES[stage], rnd = KP.rng(((seed || 1) >>> 0) + 37);
    var n = cfg.g * cfg.g, idx = [];
    for (var i = 0; i < n; i++) idx.push(i);
    KP.shuffle(idx, rnd);
    return { g: cfg.g, seq: idx.slice(0, cfg.n) };
  }
  KP.logic = KP.logic || {};
  KP.logic.flashmem = { STAGES: STAGES, makeRound: makeRound };

  KP.register('flashmem', {
    titleKey: 'g_flashmem',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage];
      var round = 0, pos = 0, misses = 0, over = false, phase = 'show', cur = null, showT = 0, nextT = 0;
      var status = KP.h('div', { class: 'statusbar', 'data-fm-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-fm-chip': '1' });
      var barHost = KP.h('div', { class: 'v5barhost' });
      var grid = KP.h('div', { class: 'fmgrid', 'data-fm-grid': '1' });
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(barHost); root.appendChild(grid); root.appendChild(ctrls); root.appendChild(holder);
      var timer = KP.raceTimer({
        seconds: cfg.sec,
        onTimeout: function () {
          if (over) return; over = true; clearTimeout(showT); clearTimeout(nextT);
          status.textContent = KP.t('timeUpTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('timeUpTitle'), sub: KP.t('fm_timeSub', { r: round, t: cfg.rounds }) }));
        }
      });
      barHost.appendChild(timer.el);
      ctx.onCleanup(function () { over = true; clearTimeout(showT); clearTimeout(nextT); try { timer.stop(); } catch (e) {} });

      function startRound() {
        if (over) return;
        try { timer.pause(); } catch (eP0) {} /* 2026-12-23: 숫자 제시(show) 동안 제한시간 정지 */
        cur = makeRound(6600 + ctx.stage * 53 + round * 19 + misses * 7, ctx.stage);
        KP.logic.flashmem.live = { seq: cur.seq, round: round, pos: 0, phase: 'show', cfg: cfg };
        pos = 0; phase = 'show';
        var n = cur.g * cur.g;
        grid.style.gridTemplateColumns = 'repeat(' + cur.g + ', 1fr)';
        grid.setAttribute('data-fm-size', String(cur.g));
        KP.clear(grid); var cells = [];
        for (var i = 0; i < n; i++) {
          var b = KP.h('button', { class: 'fmcell', type: 'button', 'data-fm-cell': String(i), 'aria-label': KP.t('fm_cellAria', { n: i + 1 }) });
          b.addEventListener('click', (function (ix) { return function () { pick(ix); }; })(i));
          grid.appendChild(b); cells.push(b);
        }
        var seq = cur.seq;
        for (var k = 0; k < seq.length; k++) {
          cells[seq[k]].textContent = String(k + 1);
          cells[seq[k]].classList.add('is-show');
        }
        if (KP.sfx) KP.sfx.play('click');
        paint('show');
        showT = setTimeout(function () {
          if (over) return;
          for (var j = 0; j < seq.length; j++) { cells[seq[j]].classList.remove('is-show'); cells[seq[j]].textContent = ''; }
          phase = 'input'; KP.logic.flashmem.live.phase = 'input';
          try { timer.resume(); } catch (eR0) {}
          paint('input');
        }, cfg.show);
      }
      function paint(ph) {
        chip.textContent = KP.t('fm_chip', { r: Math.min(round + 1, cfg.rounds), t: cfg.rounds, n: cfg.n });
        if (over) return;
        if (ph === 'show') status.textContent = KP.t('fm_show', { n: cfg.n });
        else if (ph === 'input') status.textContent = KP.t('fm_input', { k: pos + 1, n: cfg.n });
        else if (ph === 'reveal') status.textContent = KP.t('fm_wrongReveal');
        if (ph === 'input') grid.setAttribute('data-fm-phase', 'input'); else grid.setAttribute('data-fm-phase', ph || 'show');
      }
      function pick(ix) {
        if (over || phase !== 'input' || !cur) return;
        if (ix === cur.seq[pos]) {
          pos++;
          var cell = grid.querySelector('[data-fm-cell="' + ix + '"]');
          if (cell) { cell.classList.add('is-ok'); cell.textContent = '✓'; }
          if (KP.sfx) KP.sfx.play('tile');
          if (pos >= cur.seq.length) {
            round++;
            if (KP.sfx) KP.sfx.play('gogo');
            if (round >= cfg.rounds) { win(); return; }
            paint('input'); status.textContent = KP.t('fm_roundOk');
            try { timer.pause(); } catch (eP1) {} /* 다음 패턴 전환 380ms 동안 정지 */
            setTimeout(function () { if (!over) startRound(); }, 380);
            phase = 'wait';
            KP.logic.flashmem.live.phase = 'wait';
          } else paint('input');
        } else {
          misses++;
          if (KP.sfx) KP.sfx.play('bad');
          phase = 'reveal'; KP.logic.flashmem.live.phase = 'reveal';
          var seq = cur.seq;
          for (var k = 0; k < seq.length; k++) {
            var c2 = grid.querySelector('[data-fm-cell="' + seq[k] + '"]');
            if (c2) { c2.classList.add('is-show'); c2.textContent = String(k + 1); }
          }
          paint('reveal');
          try { timer.pause(); } catch (eP2) {} /* 정답 공개 1000ms 동안 정지 */
          nextT = setTimeout(function () { if (!over) startRound(); }, 1000);
        }
      }
      function win() {
        if (over) return;
        over = true; timer.stop(); clearTimeout(showT); clearTimeout(nextT);
        status.textContent = KP.t('fm_win');
        if (KP.act && KP.act.show) KP.act.show('🧠', KP.t('fm_win'), { sfx: 'win', speak: KP.t('fm_winSpeak') });
        holder.appendChild(ctx.clearStage({ title: KP.t('fm_win'), sub: KP.t('fm_winSub', { t: cfg.rounds, m: misses }), stars: '★★★' }));
      }
      startRound();
    }
  });
})();
