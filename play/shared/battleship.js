/* GAMEOK v6(pack3) — 배틀쉽 함대 격침 (6×6 → 10×10 · AI 함대 · 탄약 제한 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var SIZES = [6, 6, 6, 6, 8, 8, 8, 8, 9, 9, 9, 9, 10, 10, 10, 10];
  var SHIPS = [3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6];
  var AI_LV = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
  var STAGES = [];
  for (var i = 0; i < 16; i++) STAGES.push({ n: SIZES[i], k: SHIPS[i], lv: AI_LV[i] });
  function fleet(k) {
    return { 3: [3, 3, 2], 4: [4, 3, 3, 2], 5: [4, 3, 3, 2, 2], 6: [5, 4, 3, 3, 2, 2] }[k] || [2, 2];
  }
  function placeFleet(n, k, rnd) {
    var sizes = fleet(k), grid = new Array(n * n); for (var i = 0; i < n * n; i++) grid[i] = -1; // -1 empty, ship id otherwise
    var ships = [];
    for (var s = 0; s < sizes.length; s++) {
      var len = sizes[s], placed = false, guard = 0;
      while (!placed && guard++ < 500) {
        var horiz = rnd() < 0.5;
        var r = Math.floor(rnd() * n), c = Math.floor(rnd() * n);
        if (horiz ? c + len > n : r + len > n) continue;
        var ok = true;
        for (var j = 0; j < len; j++) {
          var rr = r + (horiz ? 0 : j), cc = c + (horiz ? j : 0);
          if (grid[rr * n + cc] !== -1) { ok = false; break; }
        }
        if (!ok) continue;
        var cells = [];
        for (var t = 0; t < len; t++) {
          var r2 = r + (horiz ? 0 : t), c2 = c + (horiz ? t : 0);
          grid[r2 * n + c2] = s; cells.push(r2 * n + c2);
        }
        ships.push({ cells: cells, hits: 0, len: len }); placed = true;
      }
      if (!placed) return null;
    }
    return { grid: grid, ships: ships };
  }
  KP.logic = KP.logic || {};
  KP.logic.battleship = { STAGES: STAGES, fleet: fleet, placeFleet: placeFleet };

  KP.register('battleship', {
    titleKey: 'g_battleship', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], n = cfg.n, k = cfg.k, lv = cfg.lv;
      var salt = (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0;
      var rnd = KP.rng(salt + ctx.stage * 151 + 19);
      var aiFleet = placeFleet(n, k, rnd), myFleet = placeFleet(n, k, rnd);
      var ammo = Math.floor(n * n * 0.72) + k * 4;
      var shots = 0, hits = 0, misses = 0, aiHits = 0, over = false;
      var aiState = new Array(n * n); for (var i = 0; i < n * n; i++) aiState[i] = 0; // 0 unknown,1 miss,2 hit
      var myState = new Array(n * n); for (var j = 0; j < n * n; j++) myState[j] = 0;
      var aiHunt = [];
      var status = KP.h('div', { class: 'statusbar v6status', 'data-bs-status': '1' });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-bs-chip': '1' });
      var msg = KP.v6.msg();
      var target = KP.h('div', { class: 'v6grid', 'data-bs-target': '1' });
      var own = KP.h('div', { class: 'v6grid', 'data-bs-own': '1' });
      var holder = KP.h('div');
      target.style.gridTemplateColumns = 'repeat(' + n + ', minmax(0, 1fr))';
      own.style.gridTemplateColumns = 'repeat(' + n + ', minmax(0, 1fr))';
      var sizeCss = 'width:min(94vw,' + (n <= 8 ? 420 : (n === 9 ? 440 : 460)) + 'px)';
      target.style.cssText = sizeCss; own.style.cssText = sizeCss;
      var tCells = [];
      for (var p = 0; p < n * n; p++) {
        (function (idx) {
          var b = KP.h('button', { class: 'v6cell', type: 'button', 'data-bs-cell': String(idx), 'aria-label': (Math.floor(idx / n) + 1) + ',' + (idx % n + 1) });
          b.addEventListener('click', function () { shoot(idx); });
          target.appendChild(b); tCells.push(b);
        })(p);
      }
      var oCells = [];
      for (var q = 0; q < n * n; q++) {
        var c0 = KP.h('div', { class: 'v6cell', 'data-bs-owncell': String(q) });
        own.appendChild(c0); oCells.push(c0);
      }
      var wrap = KP.h('div', { class: 'v6wrap' });
      wrap.appendChild(KP.h('div', { class: 'v6status', text: '🎯 ' + KP.t('v6_ai') }));
      wrap.appendChild(target);
      wrap.appendChild(KP.h('div', { class: 'v6status', text: '🛡️ ' + KP.t('v6_you') }));
      wrap.appendChild(own);
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(wrap); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function aliveShips(f) { var c = 0; for (var i = 0; i < f.ships.length; i++) if (f.ships[i].hits < f.ships[i].len) c++; return c; }
      function paint() {
        KP.logic.battleship.live = { n: n, grid: aiFleet.grid.slice(), over: over };
        status.textContent = KP.t('bt_status', { n: n, k: aliveShips(aiFleet) });
        chip.textContent = KP.t('bt_chip', { h: hits, m: misses, a: ammo });
        for (var i = 0; i < n * n; i++) {
          var s = aiState[i];
          tCells[i].textContent = s === 1 ? '·' : (s === 2 ? '💥' : '');
          tCells[i].className = 'v6cell' + (s === 1 ? ' is-miss' : (s === 2 ? ' is-hit' : ''));
          var ms = myState[i];
          var isShip = myFleet.grid[i] >= 0;
          oCells[i].textContent = ms === 2 ? '🔥' : (ms === 1 ? '·' : (isShip ? '🚢' : ''));
          oCells[i].className = 'v6cell' + (ms === 2 ? ' is-hit' : (ms === 1 ? ' is-miss' : (isShip ? ' is-done' : '')));
        }
      }
      var aiBusy = false; /* AI 사격 대기 동안 연속 입력 차단 */
      function shoot(idx) {
        if (over || aiBusy || aiState[idx] !== 0) return;
        ammo--; shots++;
        var sid = aiFleet.grid[idx];
        if (sid >= 0) {
          var ship = aiFleet.ships[sid]; ship.hits++;
          aiState[idx] = 2; hits++;
          if (ship.hits >= ship.len) { KP.v6.setMsg(msg, KP.t('bt_sink')); KP.v6.sfx('win'); }
          else { KP.v6.setMsg(msg, KP.t('bt_hit')); KP.v6.sfx('stone'); }
        } else { aiState[idx] = 1; misses++; KP.v6.setMsg(msg, KP.t('bt_miss')); KP.v6.sfx('click'); }
        paint();
        if (aliveShips(aiFleet) === 0) { finish(true); return; }
        if (ammo <= 0) { finish(false); return; }
        // AI shot
        aiBusy = true;
        setTimeout(function () { aiBusy = false; aiShoot(); }, 700);
      }
      function aiShoot() {
        if (over) return;
        var pick = -1;
        if (aiHunt.length && lv >= 3 && Math.random() < 0.55 + lv * 0.05) pick = aiHunt.shift();
        if (pick < 0 || myState[pick] !== 0) {
          var cands = [];
          for (var i = 0; i < n * n; i++) if (myState[i] === 0) cands.push(i);
          if (!cands.length) return;
          pick = cands[rndInt(cands.length)];
        }
        var sid = myFleet.grid[pick];
        if (sid >= 0) {
          aiHits++;
          myFleet.ships[sid].hits++; myState[pick] = 2;
          // push neighbors for hunting
          var r = Math.floor(pick / n), c = pick % n;
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
            var rr = r + d[0], cc = c + d[1];
            if (rr >= 0 && cc >= 0 && rr < n && cc < n && myState[rr * n + cc] === 0) aiHunt.push(rr * n + cc);
          });
        } else myState[pick] = 1;
        paint();
        if (aliveShips(myFleet) === 0) { finish(false, true); return; }
        if (ammo <= 0) { finish(false); return; }
      }
      function rndInt(m) { return Math.floor(rnd() * m); }
      function finish(win, aiWon) {
        over = true;
        if (win) {
          status.textContent = KP.t('bt_win');
          KP.v6.win(holder, ctx, { title: KP.t('bt_win'), subKey: 'bt_winSub', vars: { n: n, s: shots }, speak: KP.t('bt_win') });
        } else {
          status.textContent = KP.t('bt_loseTitle');
          KP.v6.lose(holder, ctx, { title: KP.t('bt_loseTitle'), subKey: 'bt_loseSub', vars: { k: aliveShips(aiFleet) } });
        }
        KP.logic.battleship.live = { win: !!win, shots: shots, over: true };
      }
      paint();
    }
  });
})();
