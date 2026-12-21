/* GAMEOK v6(pack3) — 지뢰찾기 헥사 (육각 격자 · 첫 클릭 안전 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var RAD = [3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 6];
  var MINES = [4, 5, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20];
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ r: RAD[i], m: MINES[i] });
  var DIRS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
  function buildBoard(R) {
    var cells = [], idx = {};
    for (var q = -R; q <= R; q++) for (var r = -R; r <= R; r++) { if (Math.abs(q + r) <= R) { idx[q + ',' + r] = cells.length; cells.push({ q: q, r: r }); } }
    var nb = cells.map(function (c) { return DIRS.map(function (d) { var k = idx[(c.q + d[0]) + ',' + (c.r + d[1])]; return k != null ? k : -1; }).filter(function (x) { return x >= 0; }); });
    return { cells: cells, nb: nb };
  }
  KP.logic = KP.logic || {};
  KP.logic.hexmines = { STAGES: STAGES, DIRS: DIRS, buildBoard: buildBoard };

  KP.register('hexmines', {
    titleKey: 'g_hexmines', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], R = cfg.r, M = cfg.m;
      var B = buildBoard(R), N = B.cells.length;
      var rnd = KP.rng(((Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0) + ctx.stage * 179 + 41);
      var mine = new Array(N).fill(0), safeLeft = N - M;
      var mines = []; while (mines.length < M) { var p = Math.floor(rnd() * N); if (mines.indexOf(p) < 0) mines.push(p); }
      mines.forEach(function (p) { mine[p] = 1; });
      var adjCache = null;
      function adjCounts() {
        if (adjCache) return adjCache;
        var a = new Array(N).fill(0);
        for (var i = 0; i < N; i++) if (mine[i]) B.nb[i].forEach(function (j) { a[j]++; });
        return (adjCache = a);
      }
      var revealed = new Array(N).fill(0), flag = new Array(N).fill(0);
      var first = true, flagMode = false, over = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-hmx-status': '1', text: KP.t('hmx_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-hmx-chip': '1' });
      var msg = KP.v6.msg();
      var wrap = KP.h('div', { class: 'v6board', 'data-hmx-board': '1' });
      var W = 344, size = W / (2 * R + 2.2);
      wrap.style.cssText = 'position:relative;width:' + W + 'px;height:' + Math.round(size * (1.732 * R + 2.2)) + 'px;margin:0 auto;max-width:96vw';
      var cells = [];
      B.cells.forEach(function (c, i) {
        var x = (c.q + c.r * 0.5 + R + 0.1) * size, y = (c.r * 0.866 + R * 0.866 + 0.1) * size;
        var b = KP.h('button', { type: 'button', class: 'v6cell', 'data-hmx-cell': String(i) });
        b.style.cssText = 'position:absolute;left:' + x.toFixed(1) + 'px;top:' + y.toFixed(1) + 'px;width:' + (size * 0.92).toFixed(1) + 'px;height:' + (size * 0.92).toFixed(1) + 'px;aspect-ratio:auto;border-radius:50%;font-size:' + (size * 0.42).toFixed(0) + 'px';
        b.addEventListener('click', function () { tap(i); });
        wrap.appendChild(b); cells.push(b);
      });
      var flagBtn = KP.v6.btn(KP.t('hmx_flag'), 'btn--ghost', { 'data-hmx-flag': '1' }, function () { flagMode = !flagMode; flagBtn.className = 'btn ' + (flagMode ? 'btn--primary' : 'btn--ghost'); KP.v6.sfx('click'); });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(wrap);
      root.appendChild(KP.h('div', { class: 'v6row' }, [flagBtn, KP.v6.btn(KP.t('v6_hint'), 'btn--gold', { 'data-hmx-hint': '1' }, function () {
        if (over) return;
        for (var i = 0; i < N; i++) {
          if (!revealed[i] && !mine[i]) { revealSafe(i); KP.v6.sfx('gogo'); paint(); break; }
        }
        if (safeLeft <= 0) {
          over = true; status.textContent = KP.t('hmx_win');
          KP.v6.win(holder, ctx, { title: KP.t('hmx_win'), subKey: 'hmx_winSub', vars: { m: M }, speak: KP.t('hmx_win') });
        } else paint();
      }), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function revealSafe(idx) {
        var st = [idx], a = adjCounts();
        while (st.length) {
          var x = st.pop(); if (revealed[x] || flag[x] || mine[x]) continue;
          revealed[x] = 1; safeLeft--;
          if (a[x] === 0) B.nb[x].forEach(function (j) { if (!revealed[j] && !mine[j] && !flag[j]) st.push(j); });
        }
      }
      function paint() {
        chip.textContent = KP.t('hmx_chip', { m: M, n: safeLeft });
        var a = adjCounts();
        for (var i = 0; i < N; i++) {
          var b = cells[i];
          if (revealed[i]) { b.textContent = a[i] ? String(a[i]) : ''; b.className = 'v6cell is-miss'; if (mine[i]) b.className = 'v6cell is-bad'; }
          else if (flag[i]) { b.textContent = '🚩'; b.className = 'v6cell is-hit'; }
          else if (over && mine[i]) { b.textContent = '💣'; b.className = 'v6cell is-bad'; }
          else { b.textContent = ''; b.className = 'v6cell' + (flagMode ? ' is-sel' : ''); }
        }
        KP.logic.hexmines.live = { safeLeft: safeLeft, over: over };
      }
      function tap(idx) {
        if (over || revealed[idx]) return;
        if (flagMode) { flag[idx] = flag[idx] ? 0 : 1; KP.v6.sfx('click'); paint(); return; }
        if (flag[idx]) return;
        if (first) {
          first = false;
          if (mine[idx]) {
            // 첫 클릭은 항상 안전: 다른 빈 칸으로 지뢰 이동
            var cands = []; for (var i = 0; i < N; i++) if (!mine[i] && i !== idx) cands.push(i);
            var to = cands[Math.floor(rnd() * cands.length)];
            mine[idx] = 0; mine[to] = 1; adjCache = null;
          }
        }
        if (mine[idx]) {
          over = true; revealed[idx] = 1; KP.v6.sfx('lose'); status.textContent = KP.t('hmx_mineTitle'); paint();
          KP.v6.lose(holder, ctx, { title: KP.t('hmx_mineTitle'), subKey: 'hmx_loseSub', vars: { n: N - M - safeLeft } });
          return;
        }
        revealSafe(idx); KP.v6.sfx('tile'); paint();
        if (safeLeft <= 0) {
          over = true; status.textContent = KP.t('hmx_win');
          KP.v6.win(holder, ctx, { title: KP.t('hmx_win'), subKey: 'hmx_winSub', vars: { m: M }, speak: KP.t('hmx_win') });
        }
      }
      paint();
    }
  });
})();
