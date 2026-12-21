/* GAMEOK v6(pack3) — 타워 디펜스 라이트 (8×7 · 35칸 길 · 웨이브 방어 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var WAVES = [2, 2, 3, 3, 3, 4, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6];
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ waves: WAVES[i], hp: 26 + i * 9, speed: 0.55 + i * 0.012 });
  var COLS = 8, ROWS = 7;
  function buildPath() {
    var p = [];
    for (var c = 0; c < COLS; c++) p.push([0, c]);
    p.push([1, COLS - 1]);
    for (var c2 = COLS - 1; c2 >= 0; c2--) p.push([2, c2]);
    p.push([3, 0]);
    for (var c3 = 0; c3 < COLS; c3++) p.push([4, c3]);
    p.push([5, COLS - 1]);
    for (var c4 = COLS - 1; c4 >= 0; c4--) p.push([6, c4]);
    return p;
  }
  var PATH = buildPath();
  var PATH_SET = {}; PATH.forEach(function (rc) { PATH_SET[rc[0] * COLS + rc[1]] = 1; });
  var COST = 30, RANGE = 2.3, DMG = 14;
  KP.logic = KP.logic || {};
  KP.logic.towerdef = { STAGES: STAGES, PATH: PATH, COLS: COLS, ROWS: ROWS, COST: COST, RANGE: RANGE };

  KP.register('towerdef', {
    titleKey: 'g_towerdef', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], rnd = KP.rng(((Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0) + ctx.stage * 257 + 101);
      var gold = 90, lives = 5, waveIdx = 0, waveActive = false, over = false, enemies = [], towers = [];
      var tickId = null, sinceSpawn = 0, toSpawn = 0, spawnGap = 0;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-td-status': '1', text: KP.t('td_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-td-chip': '1' });
      var msg = KP.v6.msg();
      var grid = KP.h('div', { class: 'v6grid', 'data-td-grid': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(' + COLS + ',1fr);width:min(94vw,360px);gap:2px';
      var cells = [];
      for (var i = 0; i < COLS * ROWS; i++) {
        (function (idx) {
          var b = KP.h('button', { type: 'button', class: 'v6cell', 'data-td-cell': String(idx) });
          b.style.cssText = 'aspect-ratio:1/1;font-size:14px';
          b.addEventListener('click', function () { tap(idx); });
          grid.appendChild(b); cells.push(b);
        })(i);
      }
      var startBtn = KP.v6.btn(KP.t('td_start'), 'btn--gold', { 'data-td-start': '1' }, startWave);
      var boltBtn = KP.v6.btn(KP.t('td_bolt'), 'btn--ghost', { 'data-td-hint': '1' }, bolt);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(grid);
      root.appendChild(KP.v6.btn(KP.t('v6_hint'), 'btn--ghost', { 'data-td-hint': '1' }, bolt));
      root.appendChild(KP.h('div', { class: 'v6row' }, [startBtn, KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; clearInterval(tickId); });

      function paint() {
        chip.textContent = KP.t('td_chip', { g: gold, l: lives, w: waveIdx, n: cfg.waves });
        var towerSet = {}; towers.forEach(function (t) { towerSet[t.r * COLS + t.c] = 1; });
        var enemySet = {}; enemies.forEach(function (e) { var idx = PATH[Math.min(PATH.length - 1, Math.floor(e.d))][0] * COLS + PATH[Math.min(PATH.length - 1, Math.floor(e.d))][1]; enemySet[idx] = (enemySet[idx] || 0) + 1; });
        for (var i = 0; i < cells.length; i++) {
          var ch = '', cls = 'v6cell';
          if (PATH_SET[i]) { cls += ' is-hit'; ch = enemySet[i] ? '👾' : '·'; }
          else if (towerSet[i]) { cls += ' is-dark'; ch = '🏹'; }
          else { cls += ' is-done'; ch = ''; }
          cells[i].textContent = ch; cells[i].className = cls;
        }
        startBtn.disabled = waveActive || over;
        KP.logic.towerdef.live = { gold: gold, lives: lives, waveIdx: waveIdx, enemies: enemies.length, waveActive: waveActive, towers: towers.length, over: over };
      }
      function tap(idx) {
        if (over) return;
        var r = Math.floor(idx / COLS), c = idx % COLS;
        if (PATH_SET[idx]) { KP.v6.toast(KP.t('td_noBuild')); return; }
        if (towers.some(function (t) { return t.r === r && t.c === c; })) return;
        if (gold < COST) { KP.v6.toast(KP.t('td_noGold')); return; }
        gold -= COST; towers.push({ r: r, c: c, cd: 0 }); KP.v6.sfx('piece'); paint();
      }
      function startWave() {
        if (over || waveActive || waveIdx >= cfg.waves) return;
        waveActive = true; toSpawn = 4 + waveIdx; spawnGap = 5; sinceSpawn = 0; enemies = [];
        KP.v6.sfx('card'); KP.v6.setMsg(msg, KP.t('td_wave', { w: waveIdx + 1, n: cfg.waves })); paint();
      }
      function tick() {
        if (over) return;
        if (!waveActive) { paint(); return; }
        if (toSpawn > 0) { sinceSpawn++; if (sinceSpawn >= spawnGap) { sinceSpawn = 0; toSpawn--; enemies.push({ d: 0, hp: cfg.hp + waveIdx * 8, max: cfg.hp + waveIdx * 8 }); } }
        // move
        for (var i = enemies.length - 1; i >= 0; i--) {
          var e = enemies[i]; e.d += cfg.speed;
          if (e.d >= PATH.length - 1) { enemies.splice(i, 1); lives--; KP.v6.sfx('lose'); KP.v6.setMsg(msg, KP.t('td_breach'), true); if (lives <= 0) { finish(false); return; } }
        }
        // tower fire
        towers.forEach(function (t) {
          t.cd--;
          if (t.cd > 0) return;
          var best = -1, bd = 1e9;
          for (var k = 0; k < enemies.length; k++) {
            var p = PATH[Math.min(PATH.length - 1, Math.floor(enemies[k].d))];
            var dist = Math.hypot(p[0] - t.r, p[1] - t.c);
            if (dist <= RANGE && dist < bd) { bd = dist; best = k; }
          }
          if (best >= 0) { enemies[best].hp -= DMG; t.cd = 2; if (enemies[best].hp <= 0) { enemies.splice(best, 1); gold += 14; } }
        });
        if (toSpawn <= 0 && enemies.length === 0) {
          waveActive = false; waveIdx++; KP.v6.sfx('win');
          if (waveIdx >= cfg.waves) { finish(true); return; }
          KP.v6.setMsg(msg, KP.t('td_clear', { w: waveIdx, n: cfg.waves }));
        }
        paint();
      }
      function bolt() {
        if (over) return;
        if (!waveActive) { if (waveIdx < cfg.waves) startWave(); else return; }
        toSpawn = 0; var n = enemies.length;
        gold += n * 14; enemies = [];
        KP.v6.sfx('gogo'); KP.v6.setMsg(msg, KP.t('td_boltMsg', { n: n }));
        waveActive = false; waveIdx++;
        if (waveIdx >= cfg.waves) { finish(true); return; }
        KP.v6.setMsg(msg, KP.t('td_clear', { w: waveIdx, n: cfg.waves }));
        paint();
      }
      function finish(win) {
        over = true; clearInterval(tickId);
        if (win) { status.textContent = KP.t('td_win'); KP.v6.win(holder, ctx, { title: KP.t('td_win'), subKey: 'td_winSub', vars: { w: cfg.waves, l: lives }, speak: KP.t('td_win') }); }
        else { status.textContent = KP.t('v6_loseTitle'); KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'td_loseSub', vars: { w: waveIdx } }); }
        paint();
      }
      paint();
      tickId = setInterval(tick, 250);
    }
  });
})();
