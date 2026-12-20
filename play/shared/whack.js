/* GAMEOK 5탄(pack2) — 두더지 잡기 아케이드 (3×3 → 4×4 · 타임어택 15단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = [
    { s: 3, t: 6, sec: 25, up: 1100, iv: 650, m: 1 }, { s: 3, t: 7, sec: 25, up: 1050, iv: 620, m: 1 },
    { s: 3, t: 8, sec: 28, up: 1000, iv: 600, m: 1 }, { s: 3, t: 9, sec: 28, up: 950, iv: 580, m: 1 },
    { s: 3, t: 10, sec: 30, up: 900, iv: 560, m: 1 }, { s: 4, t: 11, sec: 30, up: 880, iv: 540, m: 1 },
    { s: 4, t: 12, sec: 32, up: 840, iv: 520, m: 1 }, { s: 4, t: 13, sec: 32, up: 800, iv: 500, m: 2 },
    { s: 4, t: 14, sec: 34, up: 780, iv: 480, m: 2 }, { s: 4, t: 15, sec: 36, up: 740, iv: 460, m: 2 },
    { s: 4, t: 16, sec: 36, up: 700, iv: 450, m: 2 }, { s: 4, t: 18, sec: 38, up: 650, iv: 430, m: 2 },
    { s: 4, t: 20, sec: 40, up: 600, iv: 410, m: 2 }, { s: 4, t: 22, sec: 42, up: 520, iv: 390, m: 2 },
    { s: 4, t: 25, sec: 45, up: 460, iv: 360, m: 3 }
  ];
  function makeStage(stage, seed) {
    var c = STAGES[stage], rnd = KP.rng((seed || 1) >>> 0);
    var idx = Math.floor(rnd() * c.s * c.s);
    var star = rnd() < 0.22;
    return { idx: idx, star: star };
  }
  KP.logic = KP.logic || {};
  KP.logic.whack = { STAGES: STAGES, makeStage: makeStage };

  KP.register('whack', {
    titleKey: 'g_whack',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], n = cfg.s * cfg.s;
      var hits = 0, over = false, timers = [], spawnIv = 0, live = {};
      var status = KP.h('div', { class: 'statusbar', 'data-wk-status': '1', 'aria-live': 'polite' });
      var scoreChip = KP.h('div', { class: 'v5chip', 'data-wk-hits': '1' });
      var grid = KP.h('div', { class: 'wkboard', 'data-wk-board': '1' });
      grid.style.gridTemplateColumns = 'repeat(' + cfg.s + ', 1fr)';
      var cells = [];
      for (var i = 0; i < n; i++) {
        var b = KP.h('button', { class: 'wkcell', type: 'button', 'data-wk-cell': String(i), 'aria-label': KP.t('wk_holeAria', { n: i + 1 }) });
        b.addEventListener('click', (function (ix) { return function () { hit(ix); }; })(i));
        grid.appendChild(b); cells.push(b);
      }
      var holder = KP.h('div');
      var barHost = KP.h('div', { class: 'v5barhost' });
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(scoreChip); root.appendChild(barHost); root.appendChild(grid); root.appendChild(ctrls); root.appendChild(holder);

      var timer = KP.raceTimer({
        seconds: cfg.sec,
        onTimeout: function () {
          if (over) return;
          over = true; stopAll();
          status.textContent = KP.t('timeUpTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('timeUpTitle'), sub: KP.t('wk_timeSub', { h: hits, t: cfg.t }) }));
        }
      });
      barHost.appendChild(timer.el);
      ctx.onCleanup(function () { over = true; stopAll(); try { timer.stop(); } catch (e) {} });

      function stopAll() {
        if (spawnIv) { clearInterval(spawnIv); spawnIv = 0; }
        timers.forEach(function (t) { clearTimeout(t); }); timers = [];
        cells.forEach(function (c) { c.classList.remove('is-up', 'is-star'); c.textContent = ''; });
        live = {};
      }
      function paint() {
        scoreChip.textContent = KP.t('wk_goal', { h: hits, t: cfg.t });
        if (!over) status.textContent = KP.t('wk_status', { h: hits, t: cfg.t });
      }
      function spawn() {
        if (over) return;
        var free = [];
        for (var i = 0; i < n; i++) if (!live[i]) free.push(i);
        var want = Math.min(cfg.m - Object.keys(live).length, free.length);
        for (var k = 0; k < want; k++) {
          var pick = Math.floor(Math.random() * free.length);
          var idx = free.splice(pick, 1)[0];
          var star = Math.random() < 0.2;
          live[idx] = { star: star };
          cells[idx].classList.add('is-up');
          cells[idx].classList.toggle('is-star', star);
          cells[idx].textContent = star ? '⭐' : '🐹';
          timers.push(setTimeout((function (ii) {
            return function () {
              if (over || !live[ii]) return;
              delete live[ii];
              cells[ii].classList.remove('is-up', 'is-star'); cells[ii].textContent = '';
            };
          })(idx), cfg.up));
        }
      }
      function hit(ix) {
        if (over || !live[ix]) return;
        var wasStar = live[ix].star;
        delete live[ix];
        cells[ix].classList.remove('is-up', 'is-star'); cells[ix].textContent = '';
        hits += wasStar ? 2 : 1;
        if (KP.sfx) KP.sfx.play(wasStar ? 'gogo' : 'bounce');
        if (hits >= cfg.t) { win(); return; }
        paint();
        if (hits % 5 === 0) KP.act.show(wasStar ? '⭐' : '🐹', KP.t('wk_good'), { sfx: 'click', ms: 600 });
      }
      function win() {
        if (over) return;
        over = true; timer.stop(); stopAll();
        status.textContent = KP.t('wk_win');
        if (KP.act && KP.act.show) KP.act.show('🎉', KP.t('wk_win'), { sfx: 'win', speak: KP.t('wk_winSpeak'), ms: 1100 });
        holder.appendChild(ctx.clearStage({ title: KP.t('wk_win'), sub: KP.t('wk_winSub', { h: hits, t: cfg.t }), stars: '★★★' }));
      }
      paint();
      spawnIv = setInterval(spawn, cfg.iv);
      setTimeout(spawn, 260);
    }
  });
})();
