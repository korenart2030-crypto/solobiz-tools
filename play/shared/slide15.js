/* GAMEOK 4탄 — 슬라이딩 15퍼즐 (3×3 → 4×4 → 5×5 · 해법 가능 시드 보장 · 15단계) 2026-12-21
   풀이 상태에서 합법 이동만으로 섞기 때문에 모든 배치는 언제나 풀이 가능합니다. */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGES = [
    { n: 3, m: 8 }, { n: 3, m: 14 }, { n: 3, m: 22 }, { n: 3, m: 32 }, { n: 3, m: 48 },
    { n: 4, m: 30 }, { n: 4, m: 50 }, { n: 4, m: 80 }, { n: 4, m: 120 }, { n: 4, m: 160 },
    { n: 4, m: 220 }, { n: 4, m: 300 }, { n: 4, m: 400 },
    { n: 5, m: 220 }, { n: 5, m: 420 }
  ];
  function neighbors(i, n) {
    var r = Math.floor(i / n), c = i % n, o = [];
    if (r > 0) o.push(i - n); if (r < n - 1) o.push(i + n);
    if (c > 0) o.push(i - 1); if (c < n - 1) o.push(i + 1);
    return o;
  }
  function solvedArr(n) { var a = []; for (var i = 1; i < n * n; i++) a.push(i); a.push(0); return a; }
  function isSolved(a) { var n = Math.round(Math.sqrt(a.length)); for (var i = 0; i < n * n - 1; i++) if (a[i] !== i + 1) return false; return a[n * n - 1] === 0; }
  function applyMove(a, idx, n) {
    var z = a.indexOf(0);
    if (neighbors(z, n).indexOf(idx) < 0) return false;
    a[z] = a[idx]; a[idx] = 0; return true;
  }
  function make(stage, seed) {
    var cfg = STAGES[stage] || STAGES[0], n = cfg.n;
    var rnd = KP.rng(seed || (19600 + stage * 53));
    var a = solvedArr(n), z = a.length - 1, prev = -1;
    for (var k = 0; k < cfg.m; k++) {
      var nb = neighbors(z, n).filter(function (x) { return x !== prev; });
      var pick = nb[Math.floor(rnd() * nb.length)];
      prev = z; a[z] = a[pick]; a[pick] = 0; z = pick;
    }
    if (isSolved(a)) { /* 우연히 풀린 상태면 한 번 더 */ var p2 = neighbors(z, n)[0]; a[z] = a[p2]; a[p2] = 0; }
    return a;
  }
  /* 3×3 BFS 최단 풀이 (테스트·힌트용) */
  function solveBFS(a0, n) {
    if (n > 3) return null;
    var key = function (a) { return a.join(','); };
    var start = key(a0), goalKey = key(solvedArr(n));
    if (start === goalKey) return [];
    var q = [a0.slice()], prevMap = {}; prevMap[start] = null;
    var head = 0, nodes = 0;
    while (head < q.length && nodes++ < 400000) {
      var cur = q[head++], ck = key(cur), z = cur.indexOf(0);
      if (ck === goalKey) break;
      var nb = neighbors(z, n);
      for (var i = 0; i < nb.length; i++) {
        var nxt = cur.slice(); nxt[z] = nxt[nb[i]]; nxt[nb[i]] = 0;
        var nk = key(nxt);
        if (prevMap[nk] === undefined) { prevMap[nk] = { from: ck, tile: nb[i] }; q.push(nxt); }
      }
    }
    var out = [], k2 = goalKey;
    if (prevMap[k2] === undefined) return null;
    while (prevMap[k2]) { out.unshift(prevMap[k2].tile); k2 = prevMap[k2].from; }
    return out;
  }
  KP.logic = KP.logic || {};
  KP.logic.slide15 = { STAGES: STAGES, make: make, neighbors: neighbors, applyMove: applyMove, isSolved: isSolved, solvedArr: solvedArr, solveBFS: solveBFS };

  KP.register('slide15', {
    titleKey: 'g_slide15',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], n = cfg.n;
      var a = make(ctx.stage, 19600 + ctx.stage * 53);
      var moves = 0, over = false;
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      var gridEl = KP.h('div', { class: 'slgrid slgrid--' + n });
      gridEl.style.gridTemplateColumns = 'repeat(' + n + ', 1fr)';
      var cells = [];
      for (var i = 0; i < n * n; i++) {
        var b = KP.h('button', { class: 'slcell', type: 'button', 'data-idx': String(i) });
        b.addEventListener('click', (function (ii) { return function () { onCell(ii); }; })(i));
        gridEl.appendChild(b); cells.push(b);
      }
      var ctrls = KP.h('div', { class: 'ctrls' }, [KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })]);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(gridEl); root.appendChild(ctrls); root.appendChild(holder);

      function paint() {
        for (var k = 0; k < n * n; k++) {
          var v = a[k], el = cells[k];
          el.textContent = v ? String(v) : '';
          el.classList.toggle('is-blank', !v);
          el.classList.toggle('is-ok', v === k + 1);
        }
        status.textContent = KP.t('sl_status', { n: n }) + ' · ' + KP.t('sl_moves', { n: moves });
      }
      function onCell(idx) {
        if (over) return;
        if (!applyMove(a, idx, n)) return;
        moves++;
        if (KP.sfx) KP.sfx.play('tile');
        paint();
        if (isSolved(a)) {
          over = true;
          status.textContent = KP.t('sl_win');
          if (KP.sfx) KP.sfx.play('win');
          holder.appendChild(ctx.clearStage({ title: KP.t('sl_win'), sub: KP.t('sl_winSub', { n: moves }), stars: '★★★' }));
        }
      }
      paint();
    }
  });
})();
