/* GAMEOK 4탄 — 2048 숫자 합치기 (4×4 → 5×5 · 목표 512→1024→2048→4096 · 장애물 변형 · 15단계) 2026-12-21
   스와이프·방향 버튼·키보드 · 자체 창작 룰(공개 도메인 2048 규칙) · 외부 API 0 */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGES = [
    { b: 4, t: 512, obs: 0 }, { b: 4, t: 512, obs: 0 }, { b: 4, t: 512, obs: 0 }, { b: 4, t: 512, obs: 1 },
    { b: 4, t: 1024, obs: 0 }, { b: 4, t: 1024, obs: 0 }, { b: 4, t: 1024, obs: 1 }, { b: 4, t: 1024, obs: 2 },
    { b: 4, t: 2048, obs: 0 }, { b: 4, t: 2048, obs: 1 }, { b: 4, t: 2048, obs: 2 }, { b: 5, t: 2048, obs: 0 },
    { b: 5, t: 2048, obs: 2 }, { b: 4, t: 4096, obs: 2 }, { b: 5, t: 4096, obs: 4 }
  ];
  var DIRS = { 0: [-1, 0], 1: [0, 1], 2: [1, 0], 3: [0, -1] }; /* 0위 1오른쪽 2아래 3왼쪽 */
  var DIR_NAME = ['up', 'right', 'down', 'left'];

  function clone(st) { return { n: st.n, grid: st.grid.slice(), score: st.score, moves: st.moves }; }
  function emptyCells(g) { var o = []; for (var i = 0; i < g.length; i++) if (g[i] === 0) o.push(i); return o; }
  function addTile(st, rnd) {
    var e = emptyCells(st.grid); if (!e.length) { st.lastAdded = -1; return false; }
    var idx = e[Math.floor(rnd() * e.length)];
    st.grid[idx] = rnd() < 0.9 ? 2 : 4;
    st.lastAdded = idx;
    return true;
  }
  function init(stage, seed) {
    var cfg = STAGES[stage] || STAGES[0], n = cfg.b;
    var rnd = KP.rng(seed || (20480 + stage * 97));
    var grid = new Array(n * n); for (var i = 0; i < n * n; i++) grid[i] = 0;
    var st = { n: n, grid: grid, score: 0, moves: 0, target: cfg.t };
    /* 장애물: 중앙·모서리 피해서 결정적으로 배치 */
    var placed = 0, guard = 0;
    while (placed < cfg.obs && guard++ < 200) {
      var r = Math.floor(rnd() * n), c = Math.floor(rnd() * n);
      var idx = r * n + c;
      if (grid[idx] !== 0) continue;
      if (r >= 1 && r <= n - 2 && c >= 1 && c <= n - 2) continue; /* 중앙 2×2 비움 */
      if ((r === 0 || r === n - 1) && (c === 0 || c === n - 1)) continue; /* 모서리 비움 */
      grid[idx] = -1; placed++;
    }
    addTile(st, rnd); addTile(st, rnd);
    return st;
  }
  function slideLine(vals, outScore, onMerge) {
    /* vals: 숫자 배열(0 빈칸). 왼쪽으로 밀어 합치기 */
    var arr = vals.filter(function (v) { return v > 0; });
    var res = [], i = 0;
    while (i < arr.length) {
      if (i + 1 < arr.length && arr[i] === arr[i + 1]) { res.push(arr[i] * 2); outScore(vals, arr[i] * 2); if (onMerge) onMerge(res.length - 1, arr[i] * 2); i += 2; }
      else { res.push(arr[i]); i++; }
    }
    while (res.length < vals.length) res.push(0);
    return res;
  }
  function move(st, dir) {
    var n = st.n, g = st.grid, moved = false, gained = 0, merges = [];
    var ng = g.slice();
    var score = function (_, v) { gained += v; };
    for (var line = 0; line < n; line++) {
      var vals = [], pos = [], blocks = false;
      for (var k = 0; k < n; k++) {
        var r, c;
        if (dir === 3) { r = line; c = k; }
        else if (dir === 1) { r = line; c = n - 1 - k; }
        else if (dir === 0) { r = k; c = line; }
        else { r = n - 1 - k; c = line; }
        var idx = r * n + c;
        vals.push(g[idx] === -1 ? 0 : g[idx]);
      }
      /* 장애물은 이 줄을 나눠 처리: 장애물 위치별로 구간 분할 */
      var segStart = 0;
      for (var s = 0; s <= n; s++) {
        var r2, c2, isBlock = false;
        if (s < n) {
          if (dir === 3) { r2 = line; c2 = s; }
          else if (dir === 1) { r2 = line; c2 = n - 1 - s; }
          else if (dir === 0) { r2 = s; c2 = line; }
          else { r2 = n - 1 - s; c2 = line; }
          isBlock = g[r2 * n + c2] === -1;
        }
        if (isBlock || s === n) {
          var seg = vals.slice(segStart, s);
          var mergeQ = {};
          var merged = slideLine(seg, score, function (qi) { mergeQ[qi] = 1; });
          for (var q = 0; q < seg.length; q++) {
            var rr, cc;
            if (dir === 3) { rr = line; cc = segStart + q; }
            else if (dir === 1) { rr = line; cc = n - 1 - (segStart + q); }
            else if (dir === 0) { rr = segStart + q; cc = line; }
            else { rr = n - 1 - (segStart + q); cc = line; }
            ng[rr * n + cc] = merged[q];
            if (mergeQ[q]) merges.push(rr * n + cc);
          }
          segStart = s + 1;
        }
      }
    }
    for (var i = 0; i < ng.length; i++) if (ng[i] !== g[i]) { moved = true; break; }
    if (moved) { st.grid = ng; st.score += gained; st.moves++; st.lastMerged = merges; } else st.lastMerged = [];
    return moved;
  }
  function maxTile(g) { var m = 0; for (var i = 0; i < g.length; i++) if (g[i] > m) m = g[i]; return m; }
  function movesAvailable(st) {
    var t = clone(st);
    for (var d = 0; d < 4; d++) { if (move(t, d)) return true; }
    return false;
  }

  /* ---------- AI 제안 (테스트·힌트용): expectimax 2단계 + 스네이크 평가 ---------- */
  function evalGrid(g, n) {
    var sum = 0, empty = 0, maxv = 0, smooth = 0, mono = 0;
    for (var i = 0; i < n * n; i++) {
      var v = g[i]; if (v < 0) continue;
      if (v === 0) { empty++; continue; }
      var lg = Math.log(v) / Math.LN2; sum += lg; if (v > maxv) maxv = v;
    }
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
      var a = g[r * n + c]; if (a <= 0) continue;
      if (c + 1 < n) { var b = g[r * n + c + 1]; if (b > 0) smooth -= Math.abs(Math.log(a / b) / Math.LN2); if (a > b) mono++; else if (b > a) mono--; }
      if (r + 1 < n) { var d = g[(r + 1) * n + c]; if (d > 0) smooth -= Math.abs(Math.log(a / d) / Math.LN2); if (a > d) mono++; else if (d > a) mono--; }
    }
    /* 스네이크 가중: 큰 타일을 한쪽 구석·외곽으로 유도 */
    var snake = 0, w = 1;
    for (var rr = 0; rr < n; rr++) {
      var row = rr % 2 === 0 ? rr : n - 1 - rr;
      for (var k = 0; k < n; k++) {
        var cc = rr % 2 === 0 ? k : n - 1 - k;
        var val = g[row * n + cc] === -1 ? 0 : g[row * n + cc];
        snake += (val > 0 ? Math.log(val) / Math.LN2 : 0) * w;
        w *= 0.5;
      }
    }
    var corner = 0;
    var mx = maxv * 1.2;
    if (g[0] === maxv || g[n - 1] === maxv || g[(n - 1) * n] === maxv || g[n * n - 1] === maxv) corner = mx;
    return sum * 2.2 + empty * 2.6 + smooth * 2.4 + snake * 1.35 + corner - Math.abs(mono) * 0.8;
  }
  function chanceValue(st, depth, spawns) {
    var e = emptyCells(st.grid);
    if (!e.length) return evalGrid(st.grid, st.n);
    var total = 0, cnt = 0;
    var take = Math.min(e.length, spawns || 2);
    var step = Math.max(1, Math.floor(e.length / take));
    for (var i = 0; i < e.length && cnt < take; i += step) {
      var idx = e[i];
      var g2 = st.grid.slice(); g2[idx] = 2;
      var st2 = { n: st.n, grid: g2, score: st.score, moves: st.moves };
      total += bestAfter(st2, depth - 1) * 0.9;
      var g4 = st.grid.slice(); g4[idx] = 4;
      var st4 = { n: st.n, grid: g4, score: st.score, moves: st.moves };
      total += bestAfter(st4, depth - 1) * 0.1;
      cnt++;
    }
    return total / cnt;
  }
  function bestAfter(st, depth) {
    if (depth <= 0) return evalGrid(st.grid, st.n);
    var best = -Infinity;
    for (var d = 0; d < 4; d++) {
      var t = clone(st);
      if (!move(t, d)) continue;
      var v = depth <= 1 ? evalGrid(t.grid, t.n) : chanceValue(t, depth, 2);
      if (v > best) best = v;
    }
    return best === -Infinity ? -1e9 : best;
  }
  function suggest(st) {
    var best = -1, bestV = -Infinity;
    for (var d = 0; d < 4; d++) {
      var t = clone(st);
      if (!move(t, d)) continue;
      var v = chanceValue(t, 2, 2) + Math.random() * 0.001;
      if (v > bestV) { bestV = v; best = d; }
    }
    return best;
  }

  KP.logic = KP.logic || {};
  KP.logic.g2048 = { STAGES: STAGES, init: init, clone: clone, addTile: addTile, move: move, maxTile: maxTile, movesAvailable: movesAvailable, suggest: suggest, evalGrid: evalGrid, DIR_NAME: DIR_NAME };

  KP.register('g2048', {
    titleKey: 'g_2048',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], n = cfg.b, target = cfg.t;
      var seed = 20480 + ctx.stage * 97;
      var rnd = KP.rng(seed);
      var st = init(ctx.stage, seed);
      var over = false, combo = 0;
      KP.logic.g2048.live = st;

      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite', text: KP.t('t2_status', { b: n, n: target }) });
      var scoreEl = KP.h('div', { class: 'g2score', 'data-g2-score': '1', text: KP.t('t2_score', { s: 0 }) });
      var gridEl = KP.h('div', { class: 'g2grid g2grid--' + n, 'data-g2-grid': '1' });
      gridEl.style.gridTemplateColumns = 'repeat(' + n + ', 1fr)';
      gridEl.style.gridTemplateRows = 'repeat(' + n + ', 1fr)';
      var cells = [];
      for (var i = 0; i < n * n; i++) {
        var b = KP.h('div', { class: 'g2cell', 'data-idx': String(i), 'data-r': String(Math.floor(i / n)), 'data-c': String(i % n) });
        gridEl.appendChild(b); cells.push(b);
      }
      var pads = KP.h('div', { class: 'g2pads', 'role': 'group' });
      [[0, '↑'], [3, '←'], [2, '↓'], [1, '→']].forEach(function (p) {
        pads.appendChild(KP.h('button', { class: 'g2dir', type: 'button', 'data-dir': DIR_NAME[p[0]], 'aria-label': DIR_NAME[p[0]], onclick: function () { doMove(p[0]); } }, p[1]));
      });
      var holder = KP.h('div');
      var wrap = KP.h('div', { class: 'g2' }, [status, scoreEl, gridEl, pads, holder]);
      root.appendChild(wrap);

      function paint() {
        for (var k = 0; k < n * n; k++) {
          var v = st.grid[k], el = cells[k];
          el.className = 'g2cell' + (v === -1 ? ' g2cell--block' : (v > 0 ? ' g2cell--v g2v--' + Math.min(12, Math.round(Math.log(v) / Math.LN2)) : ''));
          el.textContent = v > 0 ? String(v) : (v === -1 ? '▦' : '');
          el.setAttribute('data-v', String(v));
        }
        scoreEl.textContent = KP.t('t2_score', { s: st.score });
      }
      function doMove(dir) {
        if (over) return;
        var prevScore = st.score;
        var ok = move(st, dir);
        if (!ok) { if (KP.sfx) KP.sfx.play('click'); return; }
        var mergedIdx = (st.lastMerged || []).slice();
        addTile(st, rnd);
        var gained = st.score - prevScore;
        var newIdx = st.lastAdded;
        paint();
        for (var mk = 0; mk < mergedIdx.length; mk++) {
          var el2 = cells[mergedIdx[mk]];
          if (!el2) continue;
          el2.classList.remove('is-merged'); void el2.offsetWidth; el2.classList.add('is-merged');
        }
        if (newIdx != null && newIdx >= 0) { var el3 = cells[newIdx]; el3.classList.remove('is-new'); void el3.offsetWidth; el3.classList.add('is-new'); }
        try { gridEl.classList.remove('is-hit'); void gridEl.offsetWidth; gridEl.classList.add('is-hit'); } catch (e1) {}
        if (gained > 0) {
          combo++;
          var pop = KP.h('span', { class: 'g2pop', 'aria-hidden': 'true', text: '+' + gained });
          gridEl.appendChild(pop);
          setTimeout(function () { if (pop.parentNode) pop.parentNode.removeChild(pop); }, 700);
          if (KP.sfx) { KP.sfx.play('merge'); KP.sfx.play('bounce'); }
          if (combo >= 2) { if (KP.sfx) KP.sfx.play('combo'); if (KP.act && KP.act.show) KP.act.show('🔥', '×' + combo, { ms: 750 }); }
        } else {
          combo = 0;
          if (KP.sfx) KP.sfx.play('slide');
        }
        if (maxTile(st.grid) >= target) { finish(true); return; }
        if (!movesAvailable(st)) { finish(false); return; }
      }
      function finish(win) {
        over = true;
        if (win) {
          status.textContent = KP.t('t2_win', { n: target });
          gridEl.classList.add('is-win');
          holder.appendChild(ctx.clearStage({ title: KP.t('t2_win', { n: target }), sub: KP.t('t2_winSub', { s: st.score, m: st.moves }), stars: '★★★' }));
        } else {
          status.textContent = KP.t('t2_loseTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('t2_loseTitle'), sub: KP.t('t2_loseSub', { s: st.score }) }));
        }
      }
      /* 키보드 */
      function onKey(e) {
        if (over) return;
        var map = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 };
        if (map[e.key] != null) { e.preventDefault(); doMove(map[e.key]); }
      }
      document.addEventListener('keydown', onKey);
      /* 스와이프 */
      var tx = 0, ty = 0;
      gridEl.addEventListener('touchstart', function (e) { var t = e.touches[0]; tx = t.clientX; ty = t.clientY; }, { passive: true });
      gridEl.addEventListener('touchend', function (e) {
        var t = e.changedTouches[0]; var dx = t.clientX - tx, dy = t.clientY - ty;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
        doMove(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0));
      }, { passive: true });
      ctx.onCleanup(function () { document.removeEventListener('keydown', onKey); });
      paint();
    }
  });
})();
