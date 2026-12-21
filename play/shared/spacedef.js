/* GAMEOK v6(pack3) — 스페이스 디펜스 (8열 자동 포격 · 웨이브 방어 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var WAVES = [2, 2, 3, 3, 3, 4, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6];
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ waves: WAVES[i], speed: 0.10 + i * 0.008 });
  var COLS = 8, ROWS = 7;
  KP.logic = KP.logic || {};
  KP.logic.spacedef = { STAGES: STAGES, COLS: COLS, ROWS: ROWS };

  KP.register('spacedef', {
    titleKey: 'g_spacedef', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], rnd = KP.rng(((Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0) + ctx.stage * 241 + 89);
      var pc = 3, lives = 5, waveIdx = 0, enemies = [], killed = 0, waveActive = false, over = false, fireCd = 0;
      var tickId = null, fireId = null;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-sd2-status': '1', text: KP.t('sd2_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-sd2-chip': '1' });
      var msg = KP.v6.msg();
      var grid = KP.h('div', { class: 'v6grid', 'data-sd2-grid': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(' + COLS + ',1fr);width:min(94vw,336px);gap:2px';
      var cells = [];
      for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) { var d = KP.h('div', { class: 'v6cell', 'data-sd2-cell': String(r * COLS + c) }); d.style.cssText = 'aspect-ratio:1/1;font-size:14px;border-radius:8px;cursor:default'; grid.appendChild(d); cells.push(d); }
      var ctrlRow = KP.h('div', { class: 'v6row', 'data-sd2-ctrl': '1' });
      ctrlRow.appendChild(KP.v6.btn('◀', 'btn--primary', { 'data-sd2-left': '1' }, function () { pc = Math.max(0, pc - 1); KP.v6.sfx('click'); paint(); }));
      ctrlRow.appendChild(KP.v6.btn('▶', 'btn--primary', { 'data-sd2-right': '1' }, function () { pc = Math.min(COLS - 1, pc + 1); KP.v6.sfx('click'); paint(); }));
      var startBtn = KP.v6.btn(KP.t('sd2_start'), 'btn--gold', { 'data-sd2-start': '1' }, function () { startWave(); });
      var bombBtn = KP.v6.btn(KP.t('sd2_bomb'), 'btn--ghost', { 'data-sd2-hint': '1' }, bomb);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(grid);
      root.appendChild(ctrlRow);
      root.appendChild(KP.h('div', { class: 'v6row' }, [startBtn, bombBtn, KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; clearInterval(tickId); clearInterval(fireId); });

      function paint() {
        chip.textContent = KP.t('sd2_chip', { n: enemies.length, l: lives });
        for (var i = 0; i < cells.length; i++) { cells[i].textContent = ''; cells[i].className = 'v6cell'; }
        var base = (ROWS - 1) * COLS + pc; cells[base].textContent = '🚀'; cells[base].className = 'v6cell is-done';
        enemies.forEach(function (e) { var rr = Math.floor(e.r); if (rr >= 0 && rr < ROWS) { var idx = rr * COLS + e.c; cells[idx].textContent = e.hp > 1 ? '👾' : '👾'; cells[idx].className = 'v6cell is-dark'; } });
        startBtn.disabled = waveActive || over;
        startBtn.style.opacity = waveActive ? 0.45 : 1;
        KP.logic.spacedef.live = { pc: pc, lives: lives, waveIdx: waveIdx, enemies: enemies.length, waveActive: waveActive, over: over };
        return enemies.length;
      }
      function startWave() {
        if (over || waveActive) return;
        if (waveIdx >= cfg.waves) return;
        waveActive = true;
        var n = 3 + waveIdx;
        enemies = [];
        for (var i = 0; i < n; i++) enemies.push({ c: Math.floor(rnd() * COLS), r: -0.8 - i * 1.1, hp: 1 });
        KP.v6.sfx('card'); KP.v6.setMsg(msg, KP.t('sd2_wave', { w: waveIdx + 1, n: cfg.waves }));
        paint();
      }
      function tick() {
        if (over || !waveActive) return;
        var arrived = false;
        enemies.forEach(function (e) { e.r += cfg.speed; if (e.r >= ROWS - 1.05) { arrived = true; e.dead = true; } });
        if (arrived) { lives--; KP.v6.sfx('lose'); KP.v6.setMsg(msg, KP.t('sd2_breach'), true); }
        enemies = enemies.filter(function (e) { return !e.dead; });
        if (lives <= 0) { finish(false); return; }
        if (!enemies.length) { waveDone(); return; }
        paint();
      }
      function fire() {
        if (over || !waveActive) return;
        // 현재 열에서 가장 아래(베이스에 가까운) 적 격추
        var best = -1;
        for (var i = 0; i < enemies.length; i++) if (enemies[i].c === pc && enemies[i].r >= -0.2 && (best < 0 || enemies[i].r > enemies[best].r)) best = i;
        if (best >= 0) { enemies.splice(best, 1); killed++; KP.v6.sfx('tile'); paint(); if (!enemies.length) waveDone(); }
      }
      function waveDone() {
        waveActive = false; waveIdx++;
        KP.v6.sfx('win');
        if (waveIdx >= cfg.waves) { finish(true); return; }
        KP.v6.setMsg(msg, KP.t('sd2_clear', { w: waveIdx, n: cfg.waves })); paint();
      }
      function bomb() {
        if (over) return;
        if (!waveActive) {
          // 대기 중이면 다음 웨이브를 시작해 즉시 정리
          if (waveIdx < cfg.waves) { startWave(); }
          else return;
        }
        killed += enemies.length; enemies = []; KP.v6.sfx('gogo'); KP.v6.setMsg(msg, KP.t('sd2_bombMsg')); waveDone();
      }
      function finish(win) {
        over = true; clearInterval(tickId); clearInterval(fireId);
        if (win) { status.textContent = KP.t('sd2_win'); KP.v6.win(holder, ctx, { title: KP.t('sd2_win'), subKey: 'sd2_winSub', vars: { n: killed }, speak: KP.t('sd2_win') }); }
        else { status.textContent = KP.t('v6_loseTitle'); KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'sd2_loseSub', vars: { n: enemies.length } }); }
        paint();
      }
      paint();
      tickId = setInterval(tick, 250);
      fireId = setInterval(fire, 300);
    }
  });
})();
