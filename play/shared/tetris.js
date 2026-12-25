/* GAMEOK 5탄(pack2) — 클래식 테트리스 (10×16 · 낙하형 라인 클리어 · 15단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var COLS = 10, ROWS = 16;
  var SHAPES = {
    I: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
    O: [[1, 1], [1, 1]],
    T: [[0, 1, 0], [1, 1, 1], [0, 0, 0]],
    S: [[0, 1, 1], [1, 1, 0], [0, 0, 0]],
    Z: [[1, 1, 0], [0, 1, 1], [0, 0, 0]],
    J: [[1, 0, 0], [1, 1, 1], [0, 0, 0]],
    L: [[0, 0, 1], [1, 1, 1], [0, 0, 0]]
  };
  var COLORS = { I: '#1FA3C9', O: '#D9A400', T: '#8A3FD1', S: '#0B8A52', Z: '#E0492B', J: '#1E6FD9', L: '#E2701B' };
  var KEYS = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];
  var STAGES = [
    { lines: 2, drop: 1100 }, { lines: 3, drop: 1000 }, { lines: 4, drop: 950 }, { lines: 5, drop: 900 },
    { lines: 6, drop: 800 }, { lines: 7, drop: 750 }, { lines: 8, drop: 700 }, { lines: 9, drop: 650 }, { lines: 10, drop: 600 }, { lines: 11, drop: 560 },
    { lines: 12, drop: 520 }, { lines: 13, drop: 480 }, { lines: 14, drop: 450 }, { lines: 15, drop: 420 }, { lines: 16, drop: 400 }
  ];
  function emptyGrid() { var g = []; for (var r = 0; r < ROWS; r++) { g.push([]); for (var c = 0; c < COLS; c++) g[r].push(0); } return g; }
  function rotate(m) {
    var n = m.length, out = [];
    for (var r = 0; r < n; r++) { out.push([]); for (var c = 0; c < n; c++) out[r].push(m[n - 1 - c][r]); }
    return out;
  }
  function collide(grid, m, r0, c0) {
    for (var r = 0; r < m.length; r++) for (var c = 0; c < m[r].length; c++) {
      if (!m[r][c]) continue;
      var rr = r0 + r, cc = c0 + c;
      if (cc < 0 || cc >= COLS || rr >= ROWS) return true;
      if (rr >= 0 && grid[rr][cc]) return true;
    }
    return false;
  }
  function lock(grid, m, r0, c0, color) {
    for (var r = 0; r < m.length; r++) for (var c = 0; c < m[r].length; c++) if (m[r][c]) {
      var rr = r0 + r, cc = c0 + c;
      if (rr >= 0 && rr < ROWS && cc >= 0 && cc < COLS) grid[rr][cc] = color;
    }
  }
  function clearLines(grid) {
    var cleared = 0;
    for (var r = ROWS - 1; r >= 0; r--) {
      var full = true;
      for (var c = 0; c < COLS; c++) if (!grid[r][c]) { full = false; break; }
      if (full) {
        grid.splice(r, 1); grid.unshift(new Array(COLS).fill(0)); cleared++; r++;
      }
    }
    return cleared;
  }
  function newPiece(type) {
    var m = SHAPES[type].map(function (row) { return row.slice(); });
    return { type: type, m: m, r: 0, c: Math.floor((COLS - m.length) / 2), color: type };
  }
  KP.logic = KP.logic || {};
  KP.logic.tetris = { COLS: COLS, ROWS: ROWS, SHAPES: SHAPES, COLORS: COLORS, KEYS: KEYS, STAGES: STAGES, emptyGrid: emptyGrid, rotate: rotate, collide: collide, lock: lock, clearLines: clearLines, newPiece: newPiece };

  KP.register('tetris', {
    titleKey: 'g_tetris',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage];
      var grid = emptyGrid(), cur = null, clearedLines = 0, over = false, dropIv = 0, bag = [];
      var status = KP.h('div', { class: 'statusbar', 'data-tt-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-tt-chip': '1' });
      var cv = KP.h('canvas', { class: 'ttcanvas', 'data-tt-canvas': '1', width: String(COLS * 22), height: String(ROWS * 22), 'aria-label': KP.t('tt_aria') });
      var c2d = cv.getContext('2d');
      var pad = KP.h('div', { class: 'ttpad' }, [
        KP.h('button', { class: 'btn btn--ghost ttbtn', type: 'button', 'data-tt-left': '1', onclick: function () { move(-1); }, 'aria-label': KP.t('tt_left') }, '◀'),
        KP.h('button', { class: 'btn btn--ghost ttbtn', type: 'button', 'data-tt-rot': '1', onclick: function () { rot(); }, 'aria-label': KP.t('tt_rot') }, '🔄'),
        KP.h('button', { class: 'btn btn--ghost ttbtn', type: 'button', 'data-tt-right': '1', onclick: function () { move(1); }, 'aria-label': KP.t('tt_right') }, '▶'),
        KP.h('button', { class: 'btn btn--primary ttbtn ttbtn--drop', type: 'button', 'data-tt-drop': '1', onclick: function () { hardDrop(); }, 'aria-label': KP.t('tt_drop') }, '⏬ ' + KP.t('tt_drop'))
      ]);
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(cv); root.appendChild(pad); root.appendChild(ctrls); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; clearInterval(dropIv); try { document.removeEventListener('keydown', onKey); } catch (e) {} });

      function nextFromBag() {
        if (!bag.length) { bag = KP.shuffle(KEYS.slice(), Math.random); }
        return newPiece(bag.pop());
      }
      function live() { KP.logic.tetris.live = { grid: grid, cur: cur, lines: clearedLines, over: over, cfg: cfg }; }
      function paint() {
        c2d.fillStyle = '#0F1714'; c2d.fillRect(0, 0, cv.width, cv.height);
        for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) {
          var v = grid[r][c];
          c2d.strokeStyle = 'rgba(255,255,255,.06)'; c2d.strokeRect(c * 22, r * 22, 22, 22);
          if (v) { c2d.fillStyle = COLORS[v] || '#888'; c2d.fillRect(c * 22 + 1, r * 22 + 1, 20, 20); }
        }
        if (cur) {
          c2d.fillStyle = COLORS[cur.type] || '#888';
          for (var r2 = 0; r2 < cur.m.length; r2++) for (var c3 = 0; c3 < cur.m[r2].length; c3++) if (cur.m[r2][c3]) {
            var rr = cur.r + r2, cc = cur.c + c3;
            if (rr >= 0) c2d.fillRect(cc * 22 + 1, rr * 22 + 1, 20, 20);
          }
        }
        chip.textContent = KP.t('tt_chip', { l: clearedLines, t: cfg.lines });
        if (!over) status.textContent = KP.t('tt_status', { l: clearedLines, t: cfg.lines });
      }
      function spawn() {
        cur = nextFromBag();
        if (collide(grid, cur.m, cur.r, cur.c)) { lose(); return; }
        live(); paint();
      }
      function move(d) {
        if (over || !cur) return;
        if (!collide(grid, cur.m, cur.r, cur.c + d)) { cur.c += d; if (KP.sfx) KP.sfx.play('click'); live(); paint(); }
      }
      function rot() {
        if (over || !cur) return;
        var m2 = rotate(cur.m);
        var kicks = [0, -1, 1, -2, 2];
        for (var i = 0; i < kicks.length; i++) {
          if (!collide(grid, m2, cur.r, cur.c + kicks[i])) { cur.m = m2; cur.c += kicks[i]; if (KP.sfx) KP.sfx.play('flip'); live(); paint(); return; }
        }
      }
      function stepDown() {
        if (over || !cur) return;
        if (!collide(grid, cur.m, cur.r + 1, cur.c)) { cur.r++; live(); paint(); return; }
        settle();
      }
      function hardDrop() {
        if (over || !cur) return;
        while (!collide(grid, cur.m, cur.r + 1, cur.c)) cur.r++;
        if (KP.sfx) KP.sfx.play('piece');
        settle();
      }
      function settle() {
        lock(grid, cur.m, cur.r, cur.c, cur.type);
        var n = clearLines(grid);
        if (n > 0) {
          clearedLines += n;
          if (KP.sfx) KP.sfx.play('gogo');
        }
        cur = null;
        if (clearedLines >= cfg.lines) { win(); return; }
        spawn();
      }
      function win() {
        if (over) return;
        over = true; clearInterval(dropIv); live(); paint();
        status.textContent = KP.t('tt_win');
        if (KP.act && KP.act.show) KP.act.show('🟦', KP.t('tt_win'), { sfx: 'win', speak: KP.t('tt_winSpeak') });
        holder.appendChild(ctx.clearStage({ title: KP.t('tt_win'), sub: KP.t('tt_winSub', { l: clearedLines, t: cfg.lines }), stars: '★★★' }));
      }
      function lose() {
        if (over) return;
        over = true; clearInterval(dropIv); live(); paint();
        status.textContent = KP.t('tt_loseTitle');
        holder.appendChild(ctx.loseStage({ title: KP.t('tt_loseTitle'), sub: KP.t('tt_loseSub', { l: clearedLines, t: cfg.lines }) }));
      }
      function onKey(ev) {
        if (over || ev.defaultPrevented || ev.isComposing || ev.ctrlKey || ev.altKey || ev.metaKey) return;
        var el = ev.target;
        if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
        if (KP.anyModalOpen && KP.anyModalOpen()) return;
        if (document.body.classList.contains('playing') === false) return;
        if (ev.key === 'ArrowLeft') { ev.preventDefault(); move(-1); }
        else if (ev.key === 'ArrowRight') { ev.preventDefault(); move(1); }
        else if (ev.key === 'ArrowUp') { ev.preventDefault(); rot(); }
        else if (ev.key === 'ArrowDown' || ev.key === ' ') { ev.preventDefault(); hardDrop(); }
      }
      try { document.addEventListener('keydown', onKey); } catch (e) {}
      spawn();
      dropIv = setInterval(function () { if (!document.hidden) stepDown(); }, cfg.drop);
    }
  });
})();
