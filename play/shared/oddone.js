/* GAMEOK 5탄(pack2) — 다른 그림 1초 찾기 (Odd One Out · 4×4 → 7×7 · 타임어택 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = [
    { g: 4, rounds: 5, sec: 24, d: 22 }, { g: 4, rounds: 5, sec: 24, d: 19 }, { g: 4, rounds: 6, sec: 26, d: 17 }, { g: 4, rounds: 6, sec: 26, d: 15 },
    { g: 5, rounds: 6, sec: 28, d: 14 }, { g: 5, rounds: 7, sec: 30, d: 13 }, { g: 5, rounds: 7, sec: 30, d: 12 }, { g: 5, rounds: 8, sec: 32, d: 11 },
    { g: 6, rounds: 8, sec: 34, d: 10 }, { g: 6, rounds: 8, sec: 34, d: 9 }, { g: 6, rounds: 9, sec: 36, d: 9 }, { g: 6, rounds: 9, sec: 38, d: 8 },
    { g: 6, rounds: 10, sec: 40, d: 8 }, { g: 7, rounds: 10, sec: 42, d: 7 }, { g: 7, rounds: 11, sec: 44, d: 7 }, { g: 7, rounds: 12, sec: 46, d: 6 }
  ];
  function shapeSvg(shape, hue, light, rot, size) {
    var fill = 'hsl(' + Math.round(hue) + ',72%,' + Math.round(light) + '%)';
    var inner = '';
    if (shape === 0) inner = '<circle cx="50" cy="50" r="36"/>';
    else if (shape === 1) inner = '<rect x="16" y="16" width="68" height="68" rx="9"/>';
    else if (shape === 2) inner = '<polygon points="50,12 90,86 10,86"/>';
    else if (shape === 3) inner = '<polygon points="50,8 92,50 50,92 8,50"/>';
    else if (shape === 4) {
      var pts = [];
      for (var i = 0; i < 10; i++) {
        var r = i % 2 === 0 ? 42 : 18, a = -Math.PI / 2 + i * Math.PI / 5;
        pts.push((50 + r * Math.cos(a)).toFixed(1) + ',' + (50 + r * Math.sin(a)).toFixed(1));
      }
      inner = '<polygon points="' + pts.join(' ') + '"/>';
    } else inner = '<polygon points="50,8 88,29 88,71 50,92 12,71 12,29"/>';
    return '<svg viewBox="0 0 100 100" class="odsvg" aria-hidden="true"><g fill="' + fill + '" transform="rotate(' + rot.toFixed(1) + ' 50 50)">' + inner + '</g></svg>';
  }
  function makeRound(seed, stage) {
    var cfg = STAGES[stage], rnd = KP.rng(((seed || 1) >>> 0) + 71);
    var n = cfg.g * cfg.g, odd = Math.floor(rnd() * n);
    var shape = Math.floor(rnd() * 6), hue = Math.floor(rnd() * 360), light = 46 + Math.floor(rnd() * 12);
    var useRot = shape !== 0, sign = rnd() < 0.5 ? 1 : -1;
    var rotOdd = useRot ? sign * cfg.d * 1.4 : 0;
    var hueOdd = useRot ? hue + sign * cfg.d * 0.45 : hue + sign * cfg.d * 1.7;
    var lightOdd = useRot ? light + sign * cfg.d * 0.35 : light + sign * cfg.d * 0.8;
    var cells = [];
    for (var i = 0; i < n; i++) {
      if (i === odd) cells.push({ shape: shape, hue: hueOdd, light: lightOdd, rot: rotOdd });
      else cells.push({ shape: shape, hue: hue, light: light, rot: 0 });
    }
    return { g: cfg.g, odd: odd, shape: shape, cells: cells };
  }
  KP.logic = KP.logic || {};
  KP.logic.oddone = { STAGES: STAGES, makeRound: makeRound, shapeSvg: shapeSvg };

  KP.register('oddone', {
    titleKey: 'g_oddone',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage];
      var round = 0, wrong = 0, over = false, found = 0, cur = null, swapIv = 0;
      var status = KP.h('div', { class: 'statusbar', 'data-od-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-od-chip': '1' });
      var barHost = KP.h('div', { class: 'v5barhost' });
      var grid = KP.h('div', { class: 'odgrid', 'data-od-grid': '1' });
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(barHost); root.appendChild(grid); root.appendChild(ctrls); root.appendChild(holder);
      var timer = KP.raceTimer({
        seconds: cfg.sec,
        onTimeout: function () {
          if (over) return; over = true; clearInterval(swapIv);
          status.textContent = KP.t('timeUpTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('timeUpTitle'), sub: KP.t('od_timeSub', { f: found, t: cfg.rounds }) }));
        }
      });
      barHost.appendChild(timer.el);
      ctx.onCleanup(function () { over = true; clearInterval(swapIv); try { timer.stop(); } catch (e) {} });

      function nextRound() {
        cur = makeRound(4400 + ctx.stage * 131 + round * 17 + found * 7, ctx.stage);
        KP.logic.oddone.live = cur;
        var n = cur.g * cur.g;
        grid.style.gridTemplateColumns = 'repeat(' + cur.g + ', 1fr)';
        grid.setAttribute('data-od-size', String(cur.g));
        KP.clear(grid);
        for (var i = 0; i < n; i++) {
          var c = cur.cells[i];
          var b = KP.h('button', { class: 'odcell' + (i === cur.odd ? ' is-odd' : ''), type: 'button', 'data-od-cell': String(i), 'data-odd': i === cur.odd ? '1' : null, 'aria-label': KP.t('od_cellAria', { n: i + 1 }) });
          b.innerHTML = shapeSvg(c.shape, c.hue, c.light, c.rot);
          b.addEventListener('click', (function (ix) { return function () { pick(ix); }; })(i));
          grid.appendChild(b);
        }
        paint();
      }
      function paint() {
        chip.textContent = KP.t('od_chip', { r: Math.min(found + 1, cfg.rounds), t: cfg.rounds, g: cur ? cur.g : cfg.g });
        if (!over) status.textContent = KP.t('od_status', { g: cur ? cur.g : cfg.g });
      }
      function pick(ix) {
        if (over || !cur || cur.done) return;
        if (ix === cur.odd) {
          cur.done = true; found++;
          if (KP.sfx) KP.sfx.play('gogo');
          var el = grid.querySelector('[data-odd="1"]');
          if (el) el.classList.add('is-found');
          if (found >= cfg.rounds) { win(); return; }
          if (found % 3 === 0) KP.act.show('🔍', KP.t('od_good'), { sfx: 'gogo', ms: 650 });
          setTimeout(function () { if (!over) nextRound(); }, 260);
        } else {
          wrong++;
          if (KP.sfx) KP.sfx.play('bad');
          status.textContent = KP.t('od_wrong');
        }
      }
      function win() {
        if (over) return;
        over = true; timer.stop(); clearInterval(swapIv);
        status.textContent = KP.t('od_win');
        if (KP.act && KP.act.show) KP.act.show('🎯', KP.t('od_win'), { sfx: 'win', speak: KP.t('od_winSpeak') });
        holder.appendChild(ctx.clearStage({ title: KP.t('od_win'), sub: KP.t('od_winSub', { t: cfg.rounds, w: wrong }), stars: '★★★' }));
      }
      nextRound();
    }
  });
})();
