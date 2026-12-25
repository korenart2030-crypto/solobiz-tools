/* GAMEOK 4탄 — 논그램 / 네모네모 로직 (5×5 → 10×10 · 자체 도트 그림 · 유일해 검증 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  var PATTERNS = [
    /* 5×5 */
    ['..#..', '..#..', '#####', '..#..', '..#..'],                 /* 십자가 */
    ['.#.#.', '#####', '#####', '.###.', '..#..'],                 /* 하트 */
    ['..#..', '.###.', '#####', '.#.#.', '.#.#.'],                 /* 집 */
    ['..#..', '.###.', '#####', '..#..', '..#..'],                 /* 나무 */
    /* 7×7 */
    ['...#...', '..###..', '.#####.', '###.###', '...#...', '...#...', '...#...'],     /* 화살표 */
    ['..###..', '.#####.', '#######', '###.###', '.#####.', '..###..', '...#...'],     /* 물고기 */
    ['...#...', '..###..', '.#####.', '###.###', '.#####.', '..###..', '...#...'],     /* 다이아몬드 */
    ['.##.##.', '#######', '#######', '#######', '.#####.', '..###..', '...#...'],     /* 큰 하트 */
    /* 8×8 */
    ['..####..', '.#....#.', '#.#..#.#', '#......#', '#.#..#.#', '#..##..#', '.#....#.', '..####..'], /* 웃는 얼굴 */
    ['...##...', '..####..', '########', '.######.', '..####..', '..####..', '.##..##.', '.#....#.'], /* 별 */
    ['...##...', '..####..', '.##..##.', '########', '...##...', '...##...', '..####..', '.######.'], /* 소나무 */
    ['...##...', '..####..', '.######.', '########', '...#....', '..###...', '.#.#.#..', '.#...#..'], /* 집·굴뚝 */
    /* 10×10 */
    ['..##..##..', '..##..##..', '.########.', '##########', '##########', '##########', '.########.', '..######..', '...####...', '....##....'], /* 하트 */
    ['.#......#.', '##......##', '#.#....#.#', '#..####..#', '#........#', '#.#....#.#', '#..####..#', '#........#', '.#......#.', '..######..'], /* 고양이 */
    ['....##....', '..######..', '.###..###.', '####..####', '.###..###.', '..######..', '....##....', '....##....', '...####...', '..######..'], /* 꽃 */
    ['....##....', '...####...', '...####...', '..######..', '..##..##..', '.########.', '..######..', '.##.##.##.', '.#..##..#.', '#..####..#']  /* 우주선 */
  ];
  var STAGES = PATTERNS.map(function (p) { return { n: p.length }; });

  function lineClue(str) {
    var out = [], c = 0;
    for (var i = 0; i < str.length; i++) {
      if (str[i] === '#') c++;
      else if (c) { out.push(c); c = 0; }
    }
    if (c) out.push(c);
    return out;
  }
  function cluesOf(stage) {
    var p = PATTERNS[stage], n = p.length, rows = [], cols = [];
    for (var r = 0; r < n; r++) rows.push(lineClue(p[r]));
    for (var c = 0; c < n; c++) { var s = ''; for (var r2 = 0; r2 < n; r2++) s += p[r2][c]; cols.push(lineClue(s)); }
    return { rows: rows, cols: cols, n: n };
  }
  /* 유일해 검증용: 줄 패턴 DFS (해법 수 상한 limit) */
  function patternsFor(clue, n) {
    var res = [];
    function rec(pos, ci, cur) {
      if (ci === clue.length) { res.push(cur + new Array(n - pos + 1).join('.')); return; }
      var blk = clue[ci];
      for (var st = pos; st <= n - blk; st++) {
        var nxt = cur + new Array(st - pos + 1).join('.') + new Array(blk + 1).join('#');
        if (ci < clue.length - 1) { if (st + blk < n) rec(st + blk + 1, ci + 1, nxt + '.'); }
        else rec(st + blk, ci + 1, nxt);
      }
    }
    if (!clue.length) return [new Array(n + 1).join('.')];
    rec(0, 0, '');
    return res;
  }
  function countSolutions(stage, limit) {
    limit = limit || 2;
    var cl = cluesOf(stage), n = cl.n;
    var rowPats = cl.rows.map(function (c) { return patternsFor(c, n); });
    var colPats = cl.cols.map(function (c) { return patternsFor(c, n); });
    var grid = [], count = 0, nodes = 0;
    function okPrefix(c, pref) {
      for (var i = 0; i < colPats[c].length; i++) if (colPats[c][i].lastIndexOf(pref, 0) === 0) return true;
      return false;
    }
    function dfs(r) {
      if (count >= limit || nodes++ > 500000) return;
      if (r === n) { count++; return; }
      for (var k = 0; k < rowPats[r].length; k++) {
        var pat = rowPats[r], ok = true;
        for (var c = 0; c < n; c++) {
          var pref = '';
          for (var rr = 0; rr < r; rr++) pref += grid[rr][c];
          pref += pat[k][c];
          if (!okPrefix(c, pref)) { ok = false; break; }
        }
        if (ok) { grid.push(pat[k]); dfs(r + 1); grid.pop(); if (count >= limit) return; }
      }
    }
    dfs(0);
    return count;
  }

  KP.logic = KP.logic || {};
  KP.logic.nonogram = { STAGES: STAGES, PATTERNS: PATTERNS, cluesOf: cluesOf, countSolutions: countSolutions, solution: function (st) { return PATTERNS[st]; } };

  KP.register('nonogram', {
    titleKey: 'g_nonogram',
    stages: STAGES,
    render: function (root, ctx) {
      var stage = ctx.stage, pat = PATTERNS[stage], n = pat.length;
      var cl = cluesOf(stage);
      var mark = false, over = false;
      var state = [];
      for (var i = 0; i < n * n; i++) state.push(0);
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite', text: KP.t('ng_status', { n: n }) });
      var modeBtn = KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-ng-mode': '1', onclick: function () { mark = !mark; modeBtn.textContent = mark ? KP.t('ng_mark') : KP.t('ng_fill'); modeBtn.classList.toggle('is-on', mark); } }, KP.t('ng_fill'));
      var gridEl = KP.h('div', { class: 'nggrid' });
      gridEl.style.width = 'min(100%, ' + (n * 46 + 64) + 'px)';
      gridEl.style.boxSizing = 'border-box';
      gridEl.style.gridTemplateColumns = 'max-content repeat(' + n + ', minmax(0, 1fr))';
      gridEl.appendChild(KP.h('div', { class: 'ngcorner' }));
      for (var c0 = 0; c0 < n; c0++) {
        gridEl.appendChild(KP.h('div', { class: 'ngclue ngclue--col' }, cl.cols[c0].map(function (v) { return KP.h('b', { text: String(v) }); })));
      }
      var cells = [];
      for (var r = 0; r < n; r++) {
        var rc = KP.h('div', { class: 'ngclue ngclue--row' }, cl.rows[r].map(function (v) { return KP.h('b', { text: String(v) }); }));
        rc.style.gridColumn = '1';
        gridEl.appendChild(rc);
        for (var c = 0; c < n; c++) {
          var b = KP.h('button', { class: 'ngcell', type: 'button', 'data-idx': String(r * n + c) });
          b.style.width = '100%'; b.style.height = 'auto'; b.style.aspectRatio = '1';
          b.setAttribute('aria-label', (r + 1) + ' × ' + (c + 1));
          b.addEventListener('click', (function (ii) { return function () { onCell(ii); }; })(r * n + c));
          gridEl.appendChild(b); cells.push(b);
        }
      }
      var ctrls = KP.h('div', { class: 'ctrls' }, [modeBtn, KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })]);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(gridEl); root.appendChild(ctrls); root.appendChild(holder);

      function blocksMet(str, clue) {
        var out = [], c = 0;
        for (var k = 0; k < str.length; k++) { if (str[k] === '1') c++; else if (c) { out.push(c); c = 0; } }
        if (c) out.push(c);
        if (out.length !== clue.length) return false;
        for (var j = 0; j < out.length; j++) if (out[j] !== clue[j]) return false;
        return true;
      }
      function solvedNow() {
        for (var r = 0; r < n; r++) { var s = ''; for (var c = 0; c < n; c++) s += state[r * n + c] === 1 ? '1' : '0'; if (!blocksMet(s, cl.rows[r])) return false; }
        for (var c2 = 0; c2 < n; c2++) { var s2 = ''; for (var r2 = 0; r2 < n; r2++) s2 += state[r2 * n + c2] === 1 ? '1' : '0'; if (!blocksMet(s2, cl.cols[c2])) return false; }
        return true;
      }
      function paint() {
        for (var q = 0; q < n * n; q++) {
          var el = cells[q];
          el.className = 'ngcell' + (state[q] === 1 ? ' is-fill' : '') + (state[q] === 2 ? ' is-x' : '');
          el.textContent = state[q] === 2 ? '✕' : '';
        }
      }
      function onCell(idx) {
        if (over) return;
        if (mark) state[idx] = state[idx] === 2 ? 0 : 2;
        else state[idx] = state[idx] === 1 ? 0 : 1;
        if (KP.sfx) KP.sfx.play('click');
        paint();
        if (solvedNow()) {
          over = true;
          status.textContent = KP.t('ng_win');
          if (KP.sfx) KP.sfx.play('win');
          holder.appendChild(ctx.clearStage({ title: KP.t('ng_win'), sub: KP.t('ng_winSub', { n: n }), stars: '★★★' }));
        }
      }
      paint();
    }
  });
})();
