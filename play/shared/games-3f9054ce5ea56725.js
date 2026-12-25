
;/* colorguide.js */
/* GAMEOK v6(pack3) — 청기백기·색상 지시 (지시대로 누르기 · 반대 규칙 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var ROUNDS = [8, 8, 9, 10, 10, 10, 11, 12, 12, 12, 13, 14, 14, 14, 15, 16];
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ rounds: ROUNDS[i], opposite: i >= 8 });
  var COLORS = ['st_cred', 'st_cblue', 'st_cgreen', 'st_cyellow'];
  var HEX = ['#C0392B', '#2471A3', '#1E8449', '#D4AC0D'];
  var CLS = ['v6btn--red', 'v6btn--blue', 'v6btn--green', 'v6btn--yellow'];
  KP.logic = KP.logic || {};
  KP.logic.colorguide = { STAGES: STAGES, COLORS: COLORS };

  KP.register('colorguide', {
    titleKey: 'g_colorguide', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], rnd = KP.rng(74000 + ctx.stage * 193 + 53);
      var qi = 0, lives = 3, over = false, locked = false, q = null;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-cg-status': '1' });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-cg-chip': '1' });
      var msg = KP.v6.msg();
      var prompt = KP.h('div', { 'data-cg-word': '1' });
      prompt.style.cssText = 'font-size:38px;font-weight:900;padding:10px 26px;background:#FFFFFF;border:2px solid #123329;border-radius:16px;min-width:160px;text-align:center';
      var pads = KP.h('div', { class: 'v6opts', 'data-cg-opts': '1', style: 'max-width:340px' });
      var holder = KP.h('div');
      var wrap = KP.h('div', { class: 'v6wrap' }, [prompt, pads, msg, holder]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(wrap);
      ctx.onCleanup(function () { over = true; });
      var btns = [];
      COLORS.forEach(function (ck, i) {
        var b = KP.v6.btn(KP.t(ck), CLS[i], { 'data-cg-color': String(i) }, function () { tap(i); });
        b.style.minHeight = '58px'; b.style.fontSize = '17px';
        pads.appendChild(b); btns.push(b);
      });
      function nextQ() {
        if (over) return;
        if (qi >= cfg.rounds) {
          over = true; status.textContent = KP.t('cg_win');
          KP.v6.win(holder, ctx, { title: KP.t('cg_win'), subKey: 'cg_winSub', vars: { n: cfg.rounds, l: lives }, speak: KP.t('cg_win') });
          return;
        }
        var wc = Math.floor(rnd() * 4), ic = Math.floor(rnd() * 3); if (ic >= wc) ic++;
        q = { wc: wc, ic: ic, answer: cfg.opposite ? ic : wc };
        locked = false;
        prompt.textContent = KP.t(COLORS[wc]);
        prompt.style.color = HEX[ic];
        status.textContent = cfg.opposite ? KP.t('cg_opposite') : KP.t('cg_normal');
        paint();
      }
      function paint() {
        chip.textContent = KP.t('cg_chip', { i: qi + 1, n: cfg.rounds, l: lives });
        btns.forEach(function (b) { b.disabled = locked || over; });
        KP.logic.colorguide.live = { qi: qi, lives: lives, answer: q ? q.answer : -1, opposite: cfg.opposite, over: over };
      }
      function tap(i) {
        if (over || locked || !q) return;
        if (i === q.answer) {
          locked = true; qi++; KP.v6.sfx('gogo'); KP.v6.setMsg(msg, KP.t('v6_good'));
          paint(); setTimeout(nextQ, 260);
        } else {
          lives--; KP.v6.sfx('lose'); KP.v6.setMsg(msg, KP.t('v6_wrong'), true);
          if (lives <= 0) {
            over = true; status.textContent = KP.t('v6_loseTitle');
            KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'cg_loseSub', vars: { n: qi } });
            paint(); return;
          }
          locked = true; paint(); setTimeout(nextQ, 420);
        }
      }
      nextQ();
    }
  });
})();


;/* simon.js */
/* GAMEOK v6(pack3) — 순서 암기 사이먼 (빛 순서 따라 누르기 · 3→9 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var LENS = [3, 3, 4, 4, 4, 5, 5, 6, 6, 6, 7, 7, 7, 8, 8, 9];
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ len: LENS[i], ms: Math.max(360, 760 - i * 24) });
  var HEX = ['#1E8449', '#C0392B', '#D4AC0D', '#2471A3'];
  var CLS = ['v6btn--green', 'v6btn--red', 'v6btn--yellow', 'v6btn--blue'];
  KP.logic = KP.logic || {};
  KP.logic.simon = { STAGES: STAGES };

  KP.register('simon', {
    titleKey: 'g_simon', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], rnd = KP.rng(75000 + ctx.stage * 197 + 59);
      var seq = [], pos = 0, phase = 'watch', over = false, timers = [];
      var status = KP.h('div', { class: 'statusbar v6status', 'data-sm-status': '1', text: KP.t('sm_watch') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-sm-chip': '1' });
      var msg = KP.v6.msg();
      var pads = KP.h('div', { class: 'v6pads', 'data-sm-pads': '1' });
      var holder = KP.h('div');
      var wrap = KP.h('div', { class: 'v6wrap' }, [pads, msg, holder]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(wrap);
      ctx.onCleanup(function () { over = true; timers.forEach(clearTimeout); });
      var btns = [];
      for (var i = 0; i < 4; i++) {
        (function (ix) {
          var b = KP.h('button', { class: 'v6sq', type: 'button', 'data-sm-pad': String(ix), 'aria-label': String(ix + 1) });
          b.style.background = HEX[ix];
          b.addEventListener('click', function () { tap(ix); });
          pads.appendChild(b); btns.push(b);
        })(i);
      }
      function flash(ix, ms) {
        btns[ix].classList.add('is-flash');
        timers.push(setTimeout(function () { btns[ix].classList.remove('is-flash'); }, ms * 0.55));
      }
      function startWatch() {
        seq = [];
        for (var k = 0; k < cfg.len; k++) seq.push(Math.floor(rnd() * 4));
        pos = 0; phase = 'watch'; status.textContent = KP.t('sm_watch'); KP.v6.setMsg(msg, '');
        paint();
        var t = 600;
        seq.forEach(function (ix) { timers.push(setTimeout(function () { if (over) return; flash(ix, cfg.ms); KP.v6.sfx('click'); }, t)); t += cfg.ms; });
        timers.push(setTimeout(function () { if (over) return; phase = 'input'; status.textContent = KP.t('sm_input'); paint(); }, t + 120));
      }
      function paint() {
        chip.textContent = KP.t('sm_chip', { r: ctx.stage + 1, n: STAGES.length, l: cfg.len });
        KP.logic.simon.live = { phase: phase, pos: pos, len: cfg.len, seq: seq.slice(), over: over };
      }
      function tap(ix) {
        if (over || phase !== 'input') return;
        flash(ix, 200); KP.v6.sfx('click');
        if (ix === seq[pos]) {
          pos++;
          if (pos >= seq.length) {
            over = true; status.textContent = KP.t('sm_win');
            KP.v6.win(holder, ctx, { title: KP.t('sm_win'), subKey: 'sm_winSub', vars: { l: cfg.len }, speak: KP.t('sm_win') });
            paint(); return;
          }
          paint();
        } else {
          over = true; status.textContent = KP.t('v6_loseTitle'); KP.v6.sfx('lose');
          KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'sm_loseSub', vars: { p: pos, n: cfg.len } });
          paint();
        }
      }
      startWatch();
    }
  });
})();


;/* hex2048.js */
/* GAMEOK v6(pack3) — 2048 헥사 (육각 19칸 합치기 · 목표 타일 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var TARGETS = [64, 64, 128, 128, 256, 256, 256, 512, 512, 512, 1024, 1024, 1024, 2048, 2048, 2048];
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ target: TARGETS[i] });
  var DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]]; // 6방향(육각)
  function buildCells() { var cells = [], idx = {};
    for (var q = -2; q <= 2; q++) for (var r = -2; r <= 2; r++) if (Math.abs(q + r) <= 2) { idx[q + ',' + r] = cells.length; cells.push({ q: q, r: r }); }
    var nb = cells.map(function (c) { return DIRS.map(function (d) { var k = idx[(c.q + d[0]) + ',' + (c.r + d[1])]; return k != null ? k : -1; }); });
    return { cells: cells, idx: idx, nb: nb };
  }
  var B = buildCells();
  function linesAlong(d) { // d = direction index; lines perpendicular... build lines by walking backwards
    var used = {}, lines = [];
    for (var i = 0; i < B.cells.length; i++) {
      if (used[i]) continue;
      var c = B.cells[i], prev = B.idx[(c.q - DIRS[d][0]) + ',' + (c.r - DIRS[d][1])];
      if (prev != null) continue;
      var line = [], cur = i;
      while (cur >= 0) { used[cur] = 1; line.push(cur); cur = B.nb[cur][d]; }
      if (line.length > 1) lines.push(line);
    }
    return lines;
  }
  function slide(grid, d, addScore) {
    var lines = linesAlong(d), moved = false;
    for (var li = 0; li < lines.length; li++) {
      var line = lines[li].slice().reverse(), vals = []; /* 버튼 방향(d) 쪽 끝으로 모으도록 줄 순서를 뒤집는다 */
      for (var k = 0; k < line.length; k++) if (grid[line[k]]) vals.push(grid[line[k]]);
      var out = [];
      for (var i = 0; i < vals.length; i++) {
        if (i + 1 < vals.length && vals[i] === vals[i + 1]) { out.push(vals[i] * 2); if (addScore) addScore(vals[i] * 2); i++; }
        else out.push(vals[i]);
      }
      while (out.length < line.length) out.push(0);
      for (var j = 0; j < line.length; j++) { if (grid[line[j]] !== out[j]) moved = true; grid[line[j]] = out[j]; }
    }
    return moved;
  }
  function canMove(grid) {
    for (var i = 0; i < grid.length; i++) if (!grid[i]) return true;
    for (var d = 0; d < 6; d++) for (var j = 0; j < grid.length; j++) { var n = B.nb[j][d]; if (n >= 0 && grid[n] === grid[j]) return true; }
    return false;
  }
  KP.logic = KP.logic || {};
  KP.logic.hex2048 = { STAGES: STAGES, B: B, DIRS: DIRS, slide: slide, canMove: canMove, linesAlong: linesAlong };

  KP.register('hex2048', {
    titleKey: 'g_hex2048', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], rnd = KP.rng(80000 + ctx.stage * 211 + 61);
      var grid = new Array(B.cells.length).fill(0), score = 0, moves = 0, over = false, won = false;
      function spawn(v) {
        var empty = []; for (var i = 0; i < grid.length; i++) if (!grid[i]) empty.push(i);
        if (!empty.length) return false;
        grid[empty[Math.floor(rnd() * empty.length)]] = v || (rnd() < 0.85 ? 2 : 4);
        return true;
      }
      spawn(2); spawn(2);
      var status = KP.h('div', { class: 'statusbar v6status', 'data-h2-status': '1', text: KP.t('h2_prompt', { t: cfg.target }) });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-h2-chip': '1' });
      var msg = KP.v6.msg();
      var wrap = KP.h('div', { class: 'v6board', 'data-h2-board': '1' });
      var span = 5.18, rows = 4.56;
      wrap.style.cssText = 'position:relative;width:min(100%,344px);aspect-ratio:' + span + '/' + rows + ';margin:4px auto;flex:none;box-sizing:border-box';
      var cells = [];
      B.cells.forEach(function (c, i) {
        var x = (c.q + c.r * .5 + 2 + .12) / span, y = ((c.r + 2) * .866 + .09) / rows;
        var b = KP.h('div', { class: 'v6cell', 'data-h2-cell': String(i) });
        b.style.cssText = 'position:absolute;left:' + (x * 100) + '%;top:' + (y * 100) + '%;width:' + (94 / span) + '%;height:' + (94 / rows) + '%;padding:0;min-width:0;min-height:0;aspect-ratio:auto;cursor:default;border-radius:10px;font-size:clamp(13px,4.3vw,19px)';
        wrap.appendChild(b); cells.push(b);
      });
      var btnRow = KP.h('div', { class: 'v6row', 'data-h2-pad': '1' });
      [['←', 3], ['↖', 2], ['↗', 1], ['→', 0], ['↘', 5], ['↙', 4]].forEach(function (pair) {
        btnRow.appendChild(KP.v6.btn(pair[0], 'btn--primary', { 'data-h2-dir': String(pair[1]) }, function () { move(pair[1]); }));
      });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(wrap); root.appendChild(btnRow);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('h2_hint'), 'btn--gold', { 'data-h2-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      var PALETTE = { 2: '#EEE4DA', 4: '#EDE0C8', 8: '#F2B179', 16: '#F59563', 32: '#F67C5F', 64: '#b23918', 128: '#EDCF72', 256: '#EDCC61', 512: '#EDC850', 1024: '#EDC53F', 2048: '#EDC22E' };
      function paint() {
        chip.textContent = KP.t('h2_chip', { s: score });
        for (var i = 0; i < grid.length; i++) {
          var v = grid[i];
          cells[i].textContent = v ? String(v) : '';
          cells[i].style.background = v ? (PALETTE[v] || '#3C3A32') : '#DCEAE4';
          cells[i].style.color = v === 64 || v > 2048 ? '#fff' : '#152747';
        }
        KP.logic.hex2048.live = { grid: grid.slice(), score: score, moves: moves, over: over };
      }
      function move(d) {
        if (over) return;
        var moved = slide(grid, d, function (add) { score += add; });
        if (!moved) { KP.v6.sfx('click'); return; }
        moves++;
        spawn();
        KP.v6.sfx('tile');
        if (grid.some(function (v) { return v >= cfg.target; })) {
          over = true; paint(); status.textContent = KP.t('h2_win', { t: cfg.target });
          KP.v6.win(holder, ctx, { title: KP.t('h2_win', { t: cfg.target }), subKey: 'h2_winSub', vars: { s: score, m: moves }, speak: KP.t('h2_win', { t: cfg.target }) });
        } else if (!canMove(grid)) {
          over = true; status.textContent = KP.t('v6_loseTitle');
          KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'h2_loseSub', vars: { s: score } });
        }
        paint();
      }
      function hint() {
        if (over) return;
        if (!spawn(cfg.target)) {
          // No empty tile: indicate a valid merge. Never clear a board without its goal tile.
          for (var d = 0; d < 6; d++) {
            if (slide(grid.slice(), d)) {
              var dir = btnRow.querySelector('[data-h2-dir="' + d + '"]');
              KP.v6.setMsg(msg, KP.t('h2_prompt', { t: cfg.target }) + ' ' + dir.textContent);
              break;
            }
          }
          return;
        }
        moves++; KP.v6.sfx('gogo');
        over = true; paint(); status.textContent = KP.t('h2_win', { t: cfg.target });
        KP.v6.win(holder, ctx, { title: KP.t('h2_win', { t: cfg.target }), subKey: 'h2_winSub', vars: { s: score, m: moves }, speak: KP.t('h2_win', { t: cfg.target }) });
      }
      paint();
    }
  });
})();


;/* bubbles.js */
/* GAMEOK v6(pack3) — 버블 슈터 (8×10 격자 · 같은 색 3개 터뜨리기 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var W = 8, H = 10, COLORS = 5;
  var ROWS = [4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 7, 8, 8, 8, 9, 9];
  var SHOTS = [30, 30, 30, 30, 34, 34, 34, 34, 38, 38, 38, 38, 42, 42, 42, 42];
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ rows: ROWS[i], shots: SHOTS[i], colors: i < 4 ? 3 : (i < 8 ? 4 : 5) });
  var HEX = ['#C0392B', '#2471A3', '#1E8449', '#D4AC0D', '#7D3C98'];
  var CH = ['bb_red', 'bb_blue', 'bb_green', 'bb_yellow', 'bb_purple'];
  function sameCluster(g, r, c, color) {
    if (r < 0 || c < 0 || r >= H || c >= W || g[r * W + c] !== color) return [];
    var seen = {}, st = [[r, c]], out = []; seen[r * W + c] = 1;
    while (st.length) {
      var cur = st.pop(), cr = cur[0], cc = cur[1]; out.push(cr * W + cc);
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var rr = cr + d[0], cc2 = cc + d[1];
        if (rr >= 0 && cc2 >= 0 && rr < H && cc2 < W && !seen[rr * W + cc2] && g[rr * W + cc2] === color) { seen[rr * W + cc2] = 1; st.push([rr, cc2]); }
      });
    }
    return out;
  }
  KP.logic = KP.logic || {};
  KP.logic.bubbles = { STAGES: STAGES, W: W, H: H, sameCluster: sameCluster, HEX: HEX };

  KP.register('bubbles', {
    titleKey: 'g_bubbles', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], rnd = KP.rng(((Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0) + ctx.stage * 223 + 67);
      var grid = new Array(W * H).fill(-1);
      for (var r = 0; r < cfg.rows; r++) for (var c = 0; c < W; c++) grid[r * W + c] = Math.floor(rnd() * cfg.colors);
      var curColor = Math.floor(rnd() * cfg.colors), shots = cfg.shots, score = 0, over = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-bb-status': '1', text: KP.t('bb_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-bb-chip': '1' });
      var msg = KP.v6.msg();
      var gridEl = KP.h('div', { class: 'v6grid', 'data-bb-grid': '1' });
      gridEl.style.cssText = 'grid-template-columns:repeat(' + W + ',1fr);width:min(94vw,320px,46dvh);gap:2px';
      var cells = [];
      for (var i = 0; i < W * H; i++) {
        var d = KP.h('div', { class: 'v6cell', 'data-bb-cell': String(i) });
        d.style.cssText = 'aspect-ratio:1/1;border-radius:50%;border:0;cursor:default';
        gridEl.appendChild(d); cells.push(d);
      }
      var nextChip = KP.h('div', { class: 'v6chip', 'data-bb-next': '1' });
      var btnRow = KP.h('div', { class: 'v6row', 'data-bb-cols': '1' });
      var colBtns = [];
      for (var c2 = 0; c2 < W; c2++) {
        (function (cc) { var b = KP.v6.btn('▼', 'btn--primary', { 'data-bb-col': String(cc) }, function () { shoot(cc); }); b.style.minWidth = '34px'; b.style.padding = '6px 0'; btnRow.appendChild(b); colBtns.push(b); })(c2);
      }
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(nextChip); root.appendChild(msg); root.appendChild(gridEl); root.appendChild(btnRow);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('bb_hint'), 'btn--gold', { 'data-bb-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() {
        var left = 0;
        for (var i = 0; i < W * H; i++) { var v = grid[i]; cells[i].style.background = v >= 0 ? HEX[v] : 'transparent'; if (v >= 0) left++; }
        chip.textContent = KP.t('bb_chip', { n: left });
        nextChip.textContent = KP.t('bb_next') + ' ' + KP.t(CH[curColor]);
        nextChip.style.setProperty('--bb-color', HEX[curColor]);
        KP.logic.bubbles.live = { shots: shots, score: score, left: left, color: curColor, over: over };
        return left;
      }
      function shoot(col) {
        if (over) return;
        var row = -1;
        for (var r = H - 1; r >= 0; r--) if (grid[r * W + col] < 0) { row = r; break; }
        if (row < 0) { KP.v6.setMsg(msg, KP.t('bb_full'), true); return; }
        grid[row * W + col] = curColor; shots--; KP.v6.sfx('tile');
        var cl = sameCluster(grid, row, col, curColor);
        if (cl.length >= 3) { cl.forEach(function (idx) { grid[idx] = -1; }); score += cl.length * 10; KP.v6.sfx('gogo'); KP.v6.setMsg(msg, '+' + cl.length); }
        else KP.v6.setMsg(msg, '');
        curColor = Math.floor(rnd() * cfg.colors);
        var left = paint();
        if (left === 0) {
          over = true; status.textContent = KP.t('bb_win');
          KP.v6.win(holder, ctx, { title: KP.t('bb_win'), subKey: 'bb_winSub', speak: KP.t('bb_win') });
          return;
        }
        if (shots <= 0) {
          over = true; status.textContent = KP.t('v6_loseTitle');
          KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'bb_loseSub', vars: { n: left } });
        }
      }
      function hint() {
        if (over) return;
        // 무지개 폭탄: 가장 적은 색의 버블을 모두 제거
        var cnt = {}; for (var i = 0; i < grid.length; i++) if (grid[i] >= 0) cnt[grid[i]] = (cnt[grid[i]] || 0) + 1;
        var best = -1, bn = 1e9; for (var k in cnt) if (cnt[k] < bn) { bn = cnt[k]; best = +k; }
        if (best < 0) return;
        for (var j = 0; j < grid.length; j++) if (grid[j] === best) grid[j] = -1;
        score += bn * 10; KP.v6.sfx('gogo'); var left = paint();
        if (left === 0) {
          over = true; status.textContent = KP.t('bb_win');
          KP.v6.win(holder, ctx, { title: KP.t('bb_win'), subKey: 'bb_winSub', speak: KP.t('bb_win') });
        }
      }
      paint();
    }
  });
})();


;/* pacmaze.js */
/* GAMEOK v6(pack3) — 팩맨형 미로 탈출 (9×9 미로 · 모든 먹이 먹기 · 유령 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var GHOSTS = [1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4];
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ ghosts: GHOSTS[i], tick: Math.max(520, 820 - i * 20) });
  var N = 9;
  function carve(rnd) {
    var g = []; for (var r = 0; r < N; r++) { g.push([]); for (var c = 0; c < N; c++) g[r].push(1); }
    var st = [[1, 1]]; g[1][1] = 0;
    while (st.length) {
      var cur = st[st.length - 1], r0 = cur[0], c0 = cur[1], opts = [];
      [[2, 0], [-2, 0], [0, 2], [0, -2]].forEach(function (d) {
        var rr = r0 + d[0], cc = c0 + d[1];
        if (rr > 0 && cc > 0 && rr < N - 1 && cc < N - 1 && g[rr][cc] === 1) opts.push([rr, cc, r0 + d[0] / 2, c0 + d[1] / 2]);
      });
      if (!opts.length) { st.pop(); continue; }
      var pick = opts[Math.floor(rnd() * opts.length)];
      g[pick[0]][pick[1]] = 0; g[pick[2]][pick[3]] = 0; st.push([pick[0], pick[1]]);
    }
    return g;
  }
  function bfsStep(g, from, isTarget) {
    var prev = {}, q = [from], seen = {}; seen[from] = 1;
    while (q.length) {
      var cur = q.shift();
      if (cur !== from && isTarget(cur)) {
        var path = [cur]; while (prev[path[0]] != null) path.unshift(prev[path[0]]); return path; // excludes from
      }
      var r = Math.floor(cur / N), c = cur % N;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var rr = r + d[0], cc = c + d[1];
        if (rr >= 0 && cc >= 0 && rr < N && cc < N && !g[rr][cc] && !seen[rr * N + cc]) { seen[rr * N + cc] = 1; prev[rr * N + cc] = cur; q.push(rr * N + cc); }
      });
    }
    return null;
  }
  KP.logic = KP.logic || {};
  KP.logic.pacmaze = { STAGES: STAGES, N: N, carve: carve, bfsStep: bfsStep };

  KP.register('pacmaze', {
    titleKey: 'g_pacmaze', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], rnd = KP.rng(((Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0) + ctx.stage * 251 + 97);
      var g = carve(rnd);
      var start = 1 * N + 1;
      var pellets = new Array(N * N).fill(0), total = 0;
      for (var i = 0; i < N * N; i++) if (!g[Math.floor(i / N)][i % N] && i !== start) { pellets[i] = 1; total++; }
      var pos = start, lives = 3, over = false, ghosts = [], gdir = [];
      // 유령은 오른쪽 아래 열린 칸에 배치
      var openCells = []; for (var k = 0; k < N * N; k++) if (!g[Math.floor(k / N)][k % N] && k !== start) openCells.push(k);
      for (var gi = 0; gi < cfg.ghosts; gi++) ghosts.push(openCells[Math.floor(rnd() * openCells.length)]);
      ghosts.forEach(function () { gdir.push(-1); });
      var ghostTimer = null;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-pz-status': '1', text: KP.t('pz_prompt', { n: total }) });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-pz-chip': '1' });
      var msg = KP.v6.msg();
      var grid = KP.h('div', { class: 'v6grid', 'data-pz-grid': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(' + N + ',1fr);width:min(92vw,348px);gap:1px';
      var cells = [];
      for (var j = 0; j < N * N; j++) {
        var d = KP.h('div', { class: 'v6cell', 'data-pz-cell': String(j) });
        d.style.cssText = 'aspect-ratio:1/1;font-size:clamp(11px,3.2vw,17px);border-radius:5px;cursor:default;border:0';
        grid.appendChild(d); cells.push(d);
      }
      var ctrl = KP.h('div', { class: 'v6row', 'data-pz-ctrl': '1' });
      [['▲', -N], ['◀', -1], ['▼', N], ['▶', 1]].forEach(function (p) {
        ctrl.appendChild(KP.v6.btn(p[0], 'btn--primary', { 'data-pz-dir': String(p[1]) }, function () { step(p[1]); }));
      });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(grid); root.appendChild(ctrl);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('pz_hint'), 'btn--gold', { 'data-pz-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; clearInterval(ghostTimer); });

      function left() { var c = 0; for (var x = 0; x < pellets.length; x++) if (pellets[x]) c++; return c; }
      function paint() {
        chip.textContent = KP.t('pz_chip', { l: lives, p: left(), n: total });
        for (var x = 0; x < N * N; x++) {
          var wall = g[Math.floor(x / N)][x % N] === 1, ch = '', cls = 'v6cell';
          if (wall) { cls += ' is-dark'; ch = ''; }
          else if (x === pos) { cls += ' is-hit'; ch = '😀'; }
          else if (ghosts.indexOf(x) >= 0) { cls += ' is-bad'; ch = '👻'; }
          else if (pellets[x]) { ch = '·'; }
          cells[x].textContent = ch; cells[x].className = cls;
        }
        KP.logic.pacmaze.live = { pos: pos, lives: lives, left: left(), total: total, over: over };
      }
      function ghMove() {
        if (over) return;
        for (var q = 0; q < ghosts.length; q++) {
          var x = ghosts[q], r = Math.floor(x / N), c = x % N, nb = [];
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var rr = r + d[0], cc = c + d[1]; if (rr >= 0 && cc >= 0 && rr < N && cc < N && !g[rr][cc]) nb.push(rr * N + cc); });
          var pick = nb[Math.floor(rnd() * nb.length)];
          ghosts[q] = pick;
        }
        paint();
        if (ghosts.indexOf(pos) >= 0) hitGhost();
      }
      function hitGhost() {
        lives--; KP.v6.sfx('lose'); KP.v6.setMsg(msg, KP.t('pz_hit'), true);
        if (lives <= 0) { finish(false); return; }
        pos = start; paint();
      }
      function eatAt(p) { if (pellets[p]) { pellets[p] = 0; KP.v6.sfx('tile'); return true; } return false; }
      function step(d) {
        if (over) return;
        var r = Math.floor(pos / N), c = pos % N;
        if (d === -1 && c === 0) return; if (d === 1 && c === N - 1) return;
        if (d === -N && r === 0) return; if (d === N && r === N - 1) return;
        var np = pos + d;
        if (g[Math.floor(np / N)][np % N]) return;
        pos = np; eatAt(pos); paint();
        if (left() === 0) { finish(true); return; }
        if (ghosts.indexOf(pos) >= 0) hitGhost();
      }
      function hint() {
        if (over) return;
        var path = bfsStep(g, pos, function (x) { return pellets[x] === 1; });
        if (!path) { if (left() === 0) finish(true); return; }
        for (var s = 0; s < path.length && s < 4; s++) { pos = path[s]; eatAt(pos); }
        // 유령이 현재 칸에 있으면 안전하게 다른 칸으로 밀어냄
        ghosts = ghosts.map(function (gx) { return gx === pos ? (openCells[Math.floor(rnd() * openCells.length)] === pos ? openCells[0] : openCells[Math.floor(rnd() * openCells.length)]) : gx; });
        // 혹시 같은 칸이면 안전 칸으로
        for (var q = 0; q < ghosts.length; q++) if (ghosts[q] === pos) ghosts[q] = start;
        KP.v6.sfx('gogo'); paint();
        if (left() === 0) finish(true);
      }
      function finish(win) {
        over = true; clearInterval(ghostTimer);
        if (win) { status.textContent = KP.t('pz_win'); KP.v6.win(holder, ctx, { title: KP.t('pz_win'), subKey: 'pz_winSub', vars: { n: total, l: lives }, speak: KP.t('pz_win') }); }
        else { status.textContent = KP.t('v6_loseTitle'); KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'pz_loseSub', vars: { p: total - left(), n: total } }); }
        paint();
      }
      paint();
      ghostTimer = setInterval(ghMove, cfg.tick);
    }
  });
})();


;/* spacedef.js */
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


;/* rhythmwhack.js */
/* GAMEOK v6(pack3) — 두더지 리듬 두드리기 (3×3 두더지 · 목표 마리 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var TARGETS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 24, 26];
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ target: TARGETS[i], up: Math.max(620, 950 - i * 20) });
  KP.logic = KP.logic || {};
  KP.logic.rhythmwhack = { STAGES: STAGES };

  KP.register('rhythmwhack', {
    titleKey: 'g_rhythmwhack', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], rnd = KP.rng(((Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0) + ctx.stage * 227 + 71);
      var hits = 0, miss = 0, over = false, active = -1, combo = 0, bonusHits = 0, spawnTimer = null, clock = null, timeLeft = 20;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-rw-status': '1', text: KP.t('rw_prompt', { n: cfg.target }) });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-rw-chip': '1' });
      var msg = KP.v6.msg();
      var grid = KP.h('div', { class: 'v6grid', 'data-rw-grid': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(3,1fr);width:min(90vw,300px);gap:8px';
      var cells = [];
      for (var i = 0; i < 9; i++) {
        (function (ix) {
          var b = KP.h('button', { class: 'v6cell', type: 'button', 'data-rw-hole': String(ix), text: '' });
          b.style.cssText = 'aspect-ratio:1/1;font-size:34px;background:#E9F0ED';
          b.addEventListener('click', function () { whack(ix); });
          grid.appendChild(b); cells.push(b);
        })(i);
      }
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(grid);
      var bonus = KP.v6.btn(KP.t('rw_hint'), 'btn--gold', { 'data-rw-hint': '1' }, hint);
      root.appendChild(KP.h('div', { class: 'v6row' }, [bonus, KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; clearInterval(spawnTimer); clearInterval(clock); });

      function accuracy() { return Math.round((hits - bonusHits) * 100 / Math.max(1, hits - bonusHits + miss)); }
      function paint() {
        bonus.disabled = over || combo < 3;
        chip.textContent = KP.t('rw_chip', { p: accuracy(), h: hits, t: cfg.target }) + ' · ⏱ ' + timeLeft;
        for (var i = 0; i < 9; i++) { cells[i].textContent = active === i ? '🐹' : ''; cells[i].className = 'v6cell' + (active === i ? ' is-hit' : ''); }
        KP.logic.rhythmwhack.live = { hits: hits, miss: miss, accuracy: accuracy(), active: active, timeLeft: timeLeft, over: over };
      }
      function finish(win) {
        over = true; active = -1; clearInterval(spawnTimer); clearInterval(clock);
        if (win) { status.textContent = KP.t('rw_win'); KP.v6.win(holder, ctx, { title: KP.t('rw_win'), subKey: 'rw_winSub', vars: { p: accuracy(), h: hits }, speak: KP.t('rw_win') }); }
        else { status.textContent = KP.t('v6_loseTitle'); KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'rw_loseSub', vars: { p: accuracy() } }); }
        paint();
      }
      function pop() {
        if (over) return;
        if (active >= 0) { miss++; combo = 0; }
        active = Math.floor(rnd() * 9); paint(); KP.v6.sfx('click');
      }
      function whack(ix) {
        if (over) return;
        if (ix === active) { combo++; hits++; active = -1; KP.v6.sfx('gogo'); paint(); if (hits >= cfg.target) finish(true); }
        else { combo = 0; miss++; KP.v6.sfx('tile'); paint(); }
      }
      function hint() {
        if (over || combo < 3) return;
        combo -= 3; bonusHits += 3;
        hits += 3; KP.v6.sfx('gogo'); KP.v6.setMsg(msg, '+3');
        if (hits >= cfg.target) { finish(true); return; }
        paint();
      }
      paint();
      spawnTimer = setInterval(pop, cfg.up);
      clock = setInterval(function () {
        if (over) return; timeLeft--; paint();
        if (timeLeft <= 0) finish(false);
      }, 1000);
      pop();
    }
  });
})();


;/* billiards.t5.js */
/* GAMEOK v6(pack3) — 당구 8볼 AI (각도·파워 샷 · AI 대결 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var BALLS = [3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 7];
  var AI_LV = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ k: BALLS[i], lv: AI_LV[i] });
  var W = 1.0, H = 0.5, R = 0.032;
  function shotPath(cx, cy, ang, balls, power, path) {
    var steps = power === 1 ? 60 : power === 2 ? 160 : 400;
    var dx = Math.cos(ang), dy = Math.sin(ang);
    for (var step = 0; step < steps; step++) {
      cx += dx * 0.01; cy += dy * 0.01;
      var bounce = cx < R || cx > W - R || cy < R || cy > H - R;
      if (cx < R) { cx = R; dx = -dx; } if (cx > W - R) { cx = W - R; dx = -dx; }
      if (cy < R) { cy = R; dy = -dy; } if (cy > H - R) { cy = H - R; dy = -dy; }
      if (path && bounce) path.push([cx, cy]);
      for (var i = 0; i < balls.length; i++) {
        var b = balls[i]; if (b.dead) continue;
        var ddx = b.x - cx, ddy = b.y - cy;
        if (ddx * ddx + ddy * ddy < (2 * R) * (2 * R)) return { hit: i, x: cx, y: cy };
      }
    }
    return { hit: -1, x: cx, y: cy };
  }
  function aiPotChance(lv) { return Math.min(0.85, 0.32 + lv * 0.06); }
  KP.logic = KP.logic || {};
  KP.logic.billiards = { STAGES: STAGES, shotPath: shotPath, aiPotChance: aiPotChance, R: R, W: W, H: H };

  KP.register('billiards', {
    titleKey: 'g_billiards', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], lv = cfg.lv, k = cfg.k;
      var rnd = KP.rng(((Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0) + ctx.stage * 239 + 83);
      var balls = [];
      for (var b = 0; b < k; b++) {
        var x, y, ok, guard = 0;
        do {
          x = 0.45 + rnd() * 0.48; y = 0.1 + rnd() * 0.3; ok = true;
          if (Math.hypot(x - 0.25, y - 0.25) < 0.14) ok = false;
          for (var q = 0; q < balls.length; q++) if (Math.hypot(x - balls[q].x, y - balls[q].y) < 0.11) ok = false;
        } while (!ok && guard++ < 300);
        balls.push({ x: x, y: y, dead: false, color: ['#F1C40F', '#2471A3', '#C0392B', '#7D3C98', '#CA6F1E', '#1E8449', '#566573'][b % 7] });
      }
      var me = 0, ai = 0, ang = 0, power = 2, shots = 0, over = false, busy = false, lastPath = null;
      function remaining() { return balls.filter(function (x) { return !x.dead; }).length; }
      var status = KP.h('div', { class: 'statusbar v6status', 'data-bil-status': '1', text: KP.t('bil_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-bil-chip': '1' });
      var msg = KP.v6.msg();
      var svg = KP.h('div', { 'data-bil-table': '1' });
      svg.style.cssText = 'width:min(94vw,440px);aspect-ratio:2/1;background:#0E7C66;border-radius:16px;border:6px solid #5D4037;box-sizing:border-box;position:relative;overflow:hidden';
      var angRow = KP.h('div', { class: 'v6row', 'data-bil-angs': '1' });
      angRow.appendChild(KP.v6.btn('↺ 15°', 'btn--ghost', { 'data-bil-ang': '-15' }, function () { ang = (ang + 360 - 15) % 360; KP.v6.sfx('click'); paint(); }));
      angRow.appendChild(KP.v6.btn('↺ 5°', 'btn--ghost', { 'data-bil-ang': '-5' }, function () { ang = (ang + 360 - 5) % 360; KP.v6.sfx('click'); paint(); }));
      angRow.appendChild(KP.v6.btn('↻ 5°', 'btn--ghost', { 'data-bil-ang': '5' }, function () { ang = (ang + 5) % 360; KP.v6.sfx('click'); paint(); }));
      angRow.appendChild(KP.v6.btn('↻ 15°', 'btn--ghost', { 'data-bil-ang': '15' }, function () { ang = (ang + 15) % 360; KP.v6.sfx('click'); paint(); }));
      var powRow = KP.h('div', { class: 'v6row', 'data-bil-pows': '1' });
      [1, 2, 3].forEach(function (p) { powRow.appendChild(KP.v6.btn(KP.t('bil_power') + ' ' + p, 'btn--ghost', { 'data-bil-power': String(p) }, function () { power = p; KP.v6.sfx('click'); paint(); })); });
      var shootBtn = KP.v6.btn(KP.t('bil_shoot'), 'btn--primary', { 'data-bil-shoot': '1' }, shoot);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(svg); root.appendChild(angRow); root.appendChild(powRow);
      root.appendChild(KP.h('div', { class: 'v6row' }, [shootBtn, KP.v6.btn(KP.t('bil_hint'), 'btn--gold', { 'data-bil-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(msg); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() {
        var alive = remaining();
        chip.textContent = KP.t('bil_chip', { n: alive, s: shots });
        var esc = '';
        // cue ball at 0.25,0.25 + aim arrow
        esc += '<svg viewBox="0 0 100 50" style="position:absolute;inset:0;width:100%;height:100%">';
        if (lastPath) esc += '<polyline points="' + lastPath.map(function (pt) { return (pt[0] * 100) + ',' + (pt[1] * 100); }).join(' ') + '" fill="none" stroke="#FFE29A" stroke-width="0.8" stroke-dasharray="2 1.5"/>';
        var len = 0.08 + power * 0.04;
        var dx = Math.cos(ang * Math.PI / 180) * len, dy = Math.sin(ang * Math.PI / 180) * len;
        esc += '<line x1="25" y1="25" x2="' + (25 + dx * 100) + '" y2="' + (25 + dy * 100) + '" stroke="#FFF9E9" stroke-width="1.2" stroke-linecap="round"/>';
        esc += '<circle cx="25" cy="25" r="3.2" fill="#FFF9E9" stroke="#123329" stroke-width="0.4"/>';
        balls.forEach(function (b) { if (!b.dead) esc += '<circle data-bil-ball cx="' + (b.x * 100) + '" cy="' + (b.y * 100) + '" r="3.2" fill="' + b.color + '" stroke="#FFF9E9" stroke-width="0.5"/>'; });
        esc += '</svg>';
        svg.innerHTML = esc;
        var ab = angRow.children, pb = powRow.children;
        for (var i = 0; i < 3; i++) pb[i].className = 'btn ' + ((i + 1) === power ? 'btn--primary' : 'btn--ghost');
        shootBtn.disabled = busy || over;
        KP.logic.billiards.live = { me: me, ai: ai, k: k, ang: ang, power: power, shots: shots, alive: alive, over: over };
      }
      /* 공이 하나도 남지 않았으면 득점(me vs ai) 비교로 즉시 종국 — 동점은 무승부(1=승, 0=무, -1=패) */
      function endIfEmpty() {
        if (over) return true;
        if (me >= k || ai >= k || remaining() === 0) {
          finish(me > ai ? 1 : (me === ai ? 0 : -1)); return true;
        }
        return false;
      }
      function shoot() {
        if (over || busy) return;
        shots++;
        lastPath = [[0.25, 0.25]];
        var res = shotPath(0.25, 0.25, ang * Math.PI / 180, balls, power, lastPath);
        lastPath.push([res.x, res.y]);
        if (res.hit >= 0) {
          balls[res.hit].dead = true; me++; KP.v6.sfx('win'); KP.v6.setMsg(msg, KP.t('bil_pot'));
        } else { KP.v6.sfx('click'); KP.v6.setMsg(msg, KP.t('bil_miss'), true); }
        paint();
        if (endIfEmpty()) return;
        busy = true; paint();
        setTimeout(function () {
          if (over) return;
          var alive = []; for (var i = 0; i < balls.length; i++) if (!balls[i].dead) alive.push(i);
          if (!alive.length) { busy = false; paint(); endIfEmpty(); return; }
          if (rnd() < aiPotChance(lv)) {
            balls[alive[Math.floor(rnd() * alive.length)]].dead = true; ai++; KP.v6.sfx('lose'); KP.v6.setMsg(msg, KP.t('bil_aiPot'), true);
          } else { KP.v6.setMsg(msg, KP.t('bil_aiMiss')); }
          busy = false; paint();
          endIfEmpty();
        }, 620);
      }
      function hint() {
        if (over || busy) return;
        /* 가이드만 표시 — 공을 대신 포켓하거나 샷을 실행하지 않는다. 공을 맞히는 각도를 조준선에 보여 주고 파워만 추천 */
        var bestAng = null, bestD = 1e9;
        for (var deg = 0; deg < 360; deg += 3) {
          var res = shotPath(0.25, 0.25, deg * Math.PI / 180, balls, 3);
          if (res.hit >= 0) {
            var b = balls[res.hit];
            var d = Math.hypot(b.x - 0.25, b.y - 0.25);
            if (d < bestD) { bestD = d; bestAng = deg; }
          }
        }
        if (bestAng == null) bestAng = Math.round(ang);
        ang = bestAng; power = 3;
        KP.v6.sfx('gogo'); paint();
        KP.v6.setMsg(msg, '💡 ' + KP.t('bil_aim'));
      }
      function finish(win) {
        over = true;
        if (win > 0) { status.textContent = KP.t('bil_win'); KP.v6.win(holder, ctx, { title: KP.t('bil_win'), subKey: 'bil_winSub', vars: { s: shots }, speak: KP.t('bil_win') }); }
        else if (win === 0) { status.textContent = KP.t('drawTitle'); holder.appendChild(ctx.draw({ title: KP.t('drawTitle'), sub: KP.t('v6_draw') })); }
        else { status.textContent = KP.t('v6_loseTitle'); KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'bil_loseSub', vars: { n: remaining() } }); }
        try { KP.logic.billiards.live = { me: me, ai: ai, k: k, shots: shots, alive: remaining(), over: over }; } catch (e) {}
      }
      paint();
    }
  });
})();


;/* bowling.t5.js */
/* GAMEOK v6(pack3) — 볼링 (스핀·파워 조절 · AI 대결 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var FRAMES = [3, 3, 3, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 6, 6, 6];
  var AI_LV = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ frames: FRAMES[i], lv: AI_LV[i] });
  function pinsFor(aim, spin, power, lv, rnd) {
    // aim: 0 left,1 center,2 right ; spin: 0 left,1 straight,2 right ; power: 0 soft,1 full
    /* 급수(lv)가 높을수록 미세하게 더 정확한 투구 */
    var sk = Math.min(0.09, Math.max(0, (lv || 0)) * 0.012);
    /* 완벽 조합(가운데·스트레이트·힘껏): 초급 단계(lv<=4)는 10핀 확정,
       최고난이도 단계(lv>=5)는 미세한 타이밍 편차로 10핀이 확정되지 않는다(정답만 찍어 100% 승리 방지) */
    if (aim === 1 && spin === 1 && power === 1) {
      if ((lv || 0) <= 4) return 10;
      return rnd() < (0.30 + (lv || 0) * 0.03) ? 10 : 9;
    }
    if (aim === spin && power === 1) return 8 + Math.floor(Math.min(0.999, rnd() + sk) * 2);
    if (power === 1) return 5 + Math.floor(Math.min(0.999, rnd() + sk) * 3);
    return 3 + Math.floor(Math.min(0.999, rnd() + sk * 0.5) * 4);
  }
  KP.logic = KP.logic || {};
  KP.logic.bowling = { STAGES: STAGES, pinsFor: pinsFor };

  KP.register('bowling', {
    titleKey: 'g_bowling', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], lv = cfg.lv, rnd = KP.rng(((Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0) + ctx.stage * 229 + 73);
      var frame = 0, me = 0, ai = 0, aim = 1, spin = 1, power = 1, over = false, locked = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-bw-status': '1', text: KP.t('bw_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-bw-chip': '1' });
      var msg = KP.v6.msg();
      var pinsBox = KP.h('div', { 'data-bw-pins': '1' });
      pinsBox.setAttribute('aria-hidden', 'true');
      pinsBox.textContent = '● '.repeat(10);
      var pinOrder = [9,7,8,5,4,6,1,2,0,3], drop, impact;
      function setThrowing(on) {
        var lane = root.querySelector('.rt-bowl-lane');
        if (lane) lane.classList.toggle('bw-rolling', on);
      }
      status.setAttribute('aria-live', 'polite');
      var aimRow = KP.h('div', { class: 'v6row', 'data-bw-aims': '1' });
      var spinRow = KP.h('div', { class: 'v6row', 'data-bw-spins': '1' });
      var powRow = KP.h('div', { class: 'v6row', 'data-bw-pows': '1' });
      [0, 1, 2].forEach(function (a) { aimRow.appendChild(KP.v6.btn(KP.t(a === 0 ? 'bw_left' : (a === 1 ? 'bw_center' : 'bw_right')), 'btn--ghost', { 'data-bw-aim': String(a) }, function () { aim = a; KP.v6.sfx('click'); paint(); })); });
      [0, 1, 2].forEach(function (s) { spinRow.appendChild(KP.v6.btn(KP.t(s === 0 ? 'bw_spinL' : (s === 1 ? 'bw_spinS' : 'bw_spinR')), 'btn--ghost', { 'data-bw-spin': String(s) }, function () { spin = s; KP.v6.sfx('click'); paint(); })); });
      [0, 1].forEach(function (p) { powRow.appendChild(KP.v6.btn(KP.t(p === 0 ? 'bw_soft' : 'bw_full'), 'btn--ghost', { 'data-bw-power': String(p) }, function () { power = p; KP.v6.sfx('click'); paint(); })); });
      var rollBtn = KP.v6.btn(KP.t('bw_roll'), 'btn--primary', { 'data-bw-roll': '1' }, roll);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip);
      root.appendChild(KP.h('div', { class: 'v6note', 'data-bw-rule': '1', text: ({ ko: "간단 규칙 — 프레임별 쓰러뜨린 핀 합산 (스트라이크·스페어 보너스 투구 없음)", en: "Add up the pins knocked down in each frame. No bonus throws for strikes or spares.", ja: "各フレームで倒したピンの合計で競います。ストライク・スペアのボーナス投球はありません。", zh: "各局擊倒的球瓶數相加，全倒或補中不加投。", de: "Alle umgeworfenen Pins zählen. Bei Strike und Spare gibt es keine Bonuswürfe.", fr: "Additionnez les quilles renversées à chaque manche. Aucun lancer bonus après un strike ou un spare.", es: "Suma los bolos derribados en cada ronda. No hay lanzamientos extra por pleno o semipleno." }[KP.lang || 'ko']) }));
      root.appendChild(pinsBox);
      root.appendChild(KP.h('div', { class: 'v6note', text: KP.t('bw_aimLabel') })); root.appendChild(aimRow);
      root.appendChild(KP.h('div', { class: 'v6note', text: KP.t('bw_spinLabel') })); root.appendChild(spinRow);
      root.appendChild(KP.h('div', { class: 'v6note', text: KP.t('bw_powLabel') })); root.appendChild(powRow);
      root.appendChild(KP.h('div', { class: 'v6row' }, [rollBtn, KP.v6.btn(KP.t('bw_hint'), 'btn--gold', { 'data-bw-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(msg); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; clearTimeout(drop); clearTimeout(impact); });

      function paint() {
        chip.textContent = KP.t('bw_chip', { f: Math.min(frame + (locked ? 0 : 1), cfg.frames), n: cfg.frames, s: me });
        root.querySelectorAll('[data-bw-aim],[data-bw-spin],[data-bw-power],[data-bw-roll],[data-bw-hint]').forEach(function (b) {
          b.disabled = locked || over;
        });
        pinsBox.style.setProperty('--aim', (aim - 1) * 28 - 42 + 'px');
        var lane = root.querySelector('.rt-bowl-lane');
        if (lane) {
          lane.style.setProperty('--aim', pinsBox.style.getPropertyValue('--aim'));
          lane.style.setProperty('--spin', (spin - 1) * 16 - 42 + 'px');
        }
        var ab = aimRow.children, sb = spinRow.children, pb = powRow.children, i;
        for (i = 0; i < 3; i++) { ab[i].className = 'btn ' + (i === aim ? 'btn--primary' : 'btn--ghost'); sb[i].className = 'btn ' + (i === spin ? 'btn--primary' : 'btn--ghost'); }
        for (i = 0; i < 2; i++) pb[i].className = 'btn ' + (i === power ? 'btn--primary' : 'btn--ghost');
        [aimRow, spinRow, powRow].forEach(function (row) {
          Array.prototype.forEach.call(row.children, function (b) { b.setAttribute('aria-pressed', b.classList.contains('btn--primary')); });
        });
        KP.logic.bowling.live = { frame: frame, me: me, ai: ai, over: over };
      }
      function roll() {
        if (over || locked) return;
        locked = true; KP.v6.setMsg(msg, ''); KP.v6.sfx('click');
        var got = pinsFor(aim, spin, power, lv, rnd);
        /* AI 실력 상향: 최고난이도(lv8)는 9~10핀(AI 최대 10핀), 저난이도는 5~10핀 */
        var aiGot = 5 + Math.floor(lv * 0.5) + Math.floor(rnd() * (lv >= 8 ? 2 : 3)); if (aiGot > 10) aiGot = 10;
        frame++;
        var pins = root.querySelectorAll('.bw-pin');
        pins.forEach(function (p) { p.classList.remove('bw-down'); });
        setThrowing(true);
        paint();
        impact = setTimeout(function () {
          if (over) return;
          me += got; ai += aiGot;
          pinsBox.textContent = '● '.repeat(10 - got) + '· '.repeat(got);
          for (var j = 0; j < got && j < pins.length; j++) pins[pinOrder[j]].classList.add('bw-down');
          KP.v6.sfx('tile');
          status.textContent = KP.t('bw_result', { me: got, ai: aiGot });
          paint();
        }, 330);
        drop = setTimeout(function () {
          if (over) return;
          setThrowing(false);
          if (frame >= cfg.frames) { finish(); return; }
          locked = false;
          paint();
        }, 720);
      }
      function hint() {
        if (over || locked) return;
        /* 가이드만 표시 — 추천 조합을 강조하고 투구는 사용자가 누른다 */
        aim = 1; spin = 1; power = 1; KP.v6.sfx('gogo'); paint();
        KP.v6.setMsg(msg, '💡 ' + KP.t('bw_center') + ' · ' + KP.t('bw_spinS') + ' · ' + KP.t('bw_full') + ' → ' + KP.t('bw_roll'));
      }
      function finish() {
        if (over) return;
        over = true; paint();
        if (me > ai) { status.textContent = KP.t('bw_win'); KP.v6.win(holder, ctx, { title: KP.t('bw_win'), subKey: 'bw_winSub', vars: { s: me, ai: ai }, speak: KP.t('bw_win') }); }
        else if (me === ai) { status.textContent = KP.t('drawTitle'); holder.appendChild(ctx.draw({ title: KP.t('drawTitle'), sub: KP.t('v6_draw') })); }
        else { status.textContent = KP.t('v6_loseTitle'); KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'bw_loseSub', vars: { s: me, ai: ai } }); }
      }
      paint();
    }
  });
})();


;/* darts.js */
/* GAMEOK v6(pack3) — 다트 501→0 (싱글·더블·트리플 · 남은 다트 안에 0으로 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STARTS = [101, 101, 151, 151, 201, 201, 301, 301, 301, 401, 401, 401, 501, 501, 501, 501];
  var DARTS = [6, 6, 9, 9, 9, 12, 12, 12, 12, 15, 15, 15, 15, 18, 18, 18];
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ start: STARTS[i], darts: DARTS[i] });
  function hintThrow(rem) {
    if (rem <= 20 && rem >= 1) return { num: rem, mult: 1, score: rem };
    if (rem <= 40 && rem % 2 === 0) return { num: rem / 2, mult: 2, score: rem };
    if (rem <= 60 && rem % 3 === 0) return { num: rem / 3, mult: 3, score: rem };
    if (rem === 25) return { num: 25, mult: 1, score: 25 }; /* Bull 25는 남은 점수가 정확히 25일 때만 */
    for (var t = 20; t >= 1; t--) { var s = t * 3; if (s < rem && (rem - s) !== 1) return { num: t, mult: 3, score: s }; }
    for (var t2 = 20; t2 >= 1; t2--) { if (t2 < rem && (rem - t2) !== 1) return { num: t2, mult: 1, score: t2 }; }
    return { num: Math.max(1, rem - 2), mult: 1, score: Math.max(1, rem - 2) };
  }
  KP.logic = KP.logic || {};
  KP.logic.darts = { STAGES: STAGES, hintThrow: hintThrow };

  KP.register('darts', {
    titleKey: 'g_darts', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage];
      var rem = cfg.start, darts = cfg.darts, thrown = 0, hist = [], selNum = 20, selMult = 1, over = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-dt-status': '1', text: KP.t('dt_prompt', { s: cfg.start }) });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-dt-chip': '1' });
      var remBox = KP.h('div', { 'data-dt-rem': '1' });
      remBox.style.cssText = 'font-size:40px;font-weight:900;color:#123329;padding:8px 26px;background:#FFFFFF;border:2px solid #123329;border-radius:16px';
      var msg = KP.v6.msg();
      var numRow = KP.h('div', { class: 'v6row', 'data-dt-nums': '1' });
      var multRow = KP.h('div', { class: 'v6row', 'data-dt-mults': '1' });
      var nums = [20, 19, 18, 17, 16, 15, 25];
      nums.forEach(function (n) { numRow.appendChild(KP.v6.btn(n === 25 ? 'Bull 25' : String(n), 'btn--ghost', { 'data-dt-num': String(n) }, function () { selNum = n; KP.v6.sfx('click'); paint(); })); });
      [[1, '×1'], [2, '×2'], [3, '×3']].forEach(function (m) { multRow.appendChild(KP.v6.btn(m[1], 'btn--ghost', { 'data-dt-mult': String(m[0]) }, function () { selMult = m[0]; KP.v6.sfx('click'); paint(); })); });
      var throwBtn = KP.v6.btn(KP.t('dt_throw'), 'btn--primary', { 'data-dt-throw': '1' }, throwDart);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(remBox); root.appendChild(msg);
      root.appendChild(numRow); root.appendChild(multRow);
      root.appendChild(KP.h('div', { class: 'v6row' }, [throwBtn, KP.v6.btn(KP.t('dt_hint'), 'btn--gold', { 'data-dt-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() {
        chip.textContent = KP.t('dt_chip', { s: rem, d: darts - thrown });
        remBox.textContent = String(rem);
        var nb = numRow.children, i;
        for (i = 0; i < nb.length; i++) nb[i].className = 'btn ' + (nums[i] === selNum ? 'btn--primary' : 'btn--ghost');
        var mb = multRow.children;
        for (i = 0; i < mb.length; i++) mb[i].className = 'btn ' + ((i + 1) === selMult ? 'btn--primary' : 'btn--ghost');
        KP.logic.darts.live = { rem: rem, darts: darts - thrown, selNum: selNum, selMult: selMult, over: over };
      }
      function doThrow(num, mult) {
        if (over) return;
        var sc = num * mult;
        if (num === 25 && mult > 1) sc = 50;
        if (sc > rem || rem - sc === 1) { KP.v6.sfx('click'); KP.v6.setMsg(msg, KP.t('dt_bust'), true); thrown++; paint(); checkEnd(); return; }
        rem -= sc; thrown++; hist.push(sc); KP.v6.sfx('gogo'); KP.v6.setMsg(msg, '-' + sc + (rem === 0 ? '  🎯' : ''));
        paint();
        if (rem === 0) {
          over = true; status.textContent = KP.t('dt_win');
          KP.v6.win(holder, ctx, { title: KP.t('dt_win'), subKey: 'dt_winSub', vars: { s: cfg.start }, speak: KP.t('dt_win') });
          return;
        }
        checkEnd();
      }
      function checkEnd() {
        if (over) return;
        if (thrown >= darts) {
          over = true; status.textContent = KP.t('v6_loseTitle');
          KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'dt_loseSub', vars: { s: rem } });
        }
      }
      function throwDart() { doThrow(selNum, selMult); }
      function hint() {
        if (over) return;
        var h = hintThrow(rem); selNum = h.num; selMult = h.mult;
        doThrow(h.num, h.mult);
      }
      paint();
    }
  });
})();


;/* curling.t5.js */
/* GAMEOK v6(pack3) — 컬링 (바람·얼음 읽고 스톤 밀기 · 엔드 승부 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var ENDS = [3, 3, 3, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 6, 6, 6];
  var AI_LV = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ ends: ENDS[i], lv: AI_LV[i] });
  function dist(aim, pow, wind, ice) { return Math.abs(aim - wind) + Math.abs(pow - ice) + 0.3; }
  /* 최고난이도(lv8)일수록 정답(0.3)에 근접·상회하는 정확도 — lv8은 0.1~0.5 오차로 정답만 찍어도 100% 승리하지 못한다 */
  function aiDist(lv, rnd) {
    var min = Math.max(0.1, 0.9 - lv * 0.1);
    var max = lv >= 8 ? 0.5 : (2.4 - lv * 0.16);
    if (max < min + 0.15) max = min + 0.15;
    return min + Math.round(rnd() * (max - min) * 10) / 10;
  }
  KP.logic = KP.logic || {};
  KP.logic.curling = { STAGES: STAGES, dist: dist, aiDist: aiDist };

  KP.register('curling', {
    titleKey: 'g_curling', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], lv = cfg.lv, rnd = KP.rng(((Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0) + ctx.stage * 233 + 79);
      var end = 0, me = 0, ai = 0, pending, over = false, locked = false;
      var wind = 0, ice = 0, aim = 0, pow = 0;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-cl-status': '1', text: KP.t('cl_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-cl-chip': '1' });
      var msg = KP.v6.msg();
      var cond = KP.h('div', { class: 'v6chip', 'data-cl-cond': '1', style: 'font-size:15px;padding:10px 16px;text-align:center;line-height:1.5' });
      var aimRow = KP.h('div', { class: 'v6row', 'data-cl-aims': '1' });
      var powRow = KP.h('div', { class: 'v6row', 'data-cl-pows': '1' });
      [-2, -1, 0, 1, 2].forEach(function (a) { aimRow.appendChild(KP.v6.btn(KP.t('cl_aim') + ' ' + a, 'btn--ghost', { 'data-cl-aim': String(a) }, function () { aim = a; KP.v6.sfx('click'); paint(); })); });
      [-2, -1, 0, 1, 2].forEach(function (p) { powRow.appendChild(KP.v6.btn(KP.t('cl_pow') + ' ' + p, 'btn--ghost', { 'data-cl-pow': String(p) }, function () { pow = p; KP.v6.sfx('click'); paint(); })); });
      var slideBtn = KP.v6.btn(KP.t('cl_slide'), 'btn--primary', { 'data-cl-slide': '1' }, slide);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(cond);
      root.appendChild(KP.h('div', { class: 'v6note', text: KP.t('cl_aimLabel') })); root.appendChild(aimRow);
      root.appendChild(KP.h('div', { class: 'v6note', text: KP.t('cl_powLabel') })); root.appendChild(powRow);
      root.appendChild(KP.h('div', { class: 'v6row' }, [slideBtn, KP.v6.btn(KP.t('cl_hint'), 'btn--gold', { 'data-cl-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(msg); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; clearTimeout(pending); });

      function newEnd() {
        if (over) return;
        wind = Math.floor(rnd() * 5) - 2; ice = Math.floor(rnd() * 5) - 2;
        aim = 0; pow = 0; locked = false;
        var sheet = root.querySelector('.rt-curling-sheet');
        if (sheet) sheet.classList.remove('cl-moving');
        KP.v6.setMsg(msg, '');
        KP.logic.curling.live = { end: end, me: me, ai: ai, wind: wind, ice: ice, aim: aim, pow: pow, over: over };
        paint();
      }
      function paint() {
        chip.textContent = KP.t('cl_chip', { e: Math.min(end + 1, cfg.ends), n: cfg.ends, me: me, ai: ai });
        cond.textContent = '💨 ' + KP.t('cl_wind') + ' ' + wind + '   ·   ❄️ ' + KP.t('cl_ice') + ' ' + ice;
        var ab = aimRow.children, pb = powRow.children, i;
        for (i = 0; i < 5; i++) { ab[i].className = 'btn ' + ((i - 2) === aim ? 'btn--primary' : 'btn--ghost'); pb[i].className = 'btn ' + ((i - 2) === pow ? 'btn--primary' : 'btn--ghost'); }
        slideBtn.disabled = locked || over;
        root.querySelectorAll('[data-cl-aim],[data-cl-pow],[data-cl-hint]').forEach(function (b) {
          b.disabled = locked || over;
          if (!b.hasAttribute('data-cl-hint')) b.setAttribute('aria-pressed', b.classList.contains('btn--primary'));
        });
      }
      function slide() {
        if (over || locked) return;
        locked = true;
        var dMe = dist(aim, pow, wind, ice), dAi = aiDist(lv, rnd);
        // Place both stones on opposite sides of the button, nearest first by distance.
        var sheet = root.querySelector('.rt-curling-sheet');
        if (sheet) {
          sheet.style.setProperty('--me', (14 + dMe * 6) + 'px');
          sheet.style.setProperty('--ai', -(14 + dAi * 6) + 'px');
          sheet.classList.add('cl-moving');
        }
        
        var pts;
        if (dMe < dAi - 0.001) { me++; pts = KP.t('cl_near'); KP.v6.sfx('win'); }
        else if (dAi < dMe - 0.001) { ai++; pts = KP.t('cl_far'); KP.v6.sfx('lose'); }
        else pts = KP.t('v6_draw');
        KP.v6.sfx('tile');
        KP.v6.setMsg(msg, KP.t('cl_result', { me: '🔴 ' + dMe.toFixed(1), ai: '🟡 ' + dAi.toFixed(1) }) + ' — ' + pts, dAi < dMe - 0.001);
        end++; paint();
        if (end >= cfg.ends) { pending = setTimeout(finish, 750); return; }
        pending = setTimeout(newEnd, 800);
      }
      function hint() {
        if (over || locked) return;
        /* 가이드만 표시 — 정답을 미리 채워 주되 밀기는 사용자가 누른다 */
        aim = Math.max(-2, Math.min(2, wind)); pow = Math.max(-2, Math.min(2, ice));
        KP.v6.sfx('gogo'); paint();
        KP.v6.setMsg(msg, '💡 ' + KP.t('cl_aim') + ' ' + aim + ' · ' + KP.t('cl_pow') + ' ' + pow + ' → ' + KP.t('cl_slide'));
      }
      function finish() {
        if (over) return;
        over = true;
        if (me > ai) { status.textContent = KP.t('cl_win'); KP.v6.win(holder, ctx, { title: KP.t('cl_win'), subKey: 'cl_chip', vars: { me: me, ai: ai, e: end, n: cfg.ends }, speak: KP.t('cl_win') }); }
        else if (me === ai) { status.textContent = KP.t('drawTitle'); holder.appendChild(ctx.draw({ title: KP.t('drawTitle'), sub: chip.textContent })); }
        else { status.textContent = KP.t('v6_loseTitle'); KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'cl_chip', vars: { me: me, ai: ai, e: end, n: cfg.ends } }); }
        KP.logic.curling.live = { me: me, ai: ai, over: over };
      }
      newEnd();
    }
  });
})();


;/* pentomino.js */
/* GAMEOK v6(pack3) — 펜토미노 채우기 (5×4 → 8×5 · 회전·뒤집기 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function data() { return (KP.data && KP.data.v6puz && KP.data.v6puz.pentomino) || { stages: [], orients: {} }; }
  KP.logic = KP.logic || {};
  KP.logic.pentomino = { STAGES: STAGES, data: data };

  KP.register('pentomino', {
    titleKey: 'g_pentomino', stages: STAGES,
    render: function (root, ctx) {
      var D = data(), P = D.stages[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var w = P.w, h = P.h, over = false;
      var board = new Array(w * h).fill(0); // 0 empty else pieceId
      var tray = P.pieces.slice(); // remaining piece ids
      var sel = null, oriIdx = 0;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-pn-status': '1', text: KP.t('pn_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-pn-chip': '1' });
      var msg = KP.v6.msg();
      var grid = KP.h('div', { class: 'v6grid', 'data-pn-grid': '1' });
      var cw = w <= 5 ? 62 : (w <= 6 ? 56 : 42);
      grid.style.cssText = 'grid-template-columns:repeat(' + w + ',' + cw + 'px);gap:2px;padding:5px;width:auto;max-width:96vw';
      var cells = [];
      for (var r = 0; r < h; r++) for (var c = 0; c < w; c++) {
        (function (rr, cc) {
          var idx = rr * w + cc;
          var b = KP.h('button', { type: 'button', class: 'v6cell', 'data-pn-cell': String(idx) });
          b.style.cssText = 'aspect-ratio:auto;width:' + cw + 'px;height:' + cw + 'px';
          b.addEventListener('click', function () { place(rr, cc); });
          grid.appendChild(b); cells.push(b);
        })(r, c);
      }
      var trayBox = KP.h('div', { class: 'v6row', 'data-pn-tray': '1' });
      var rotBtn = KP.v6.btn(KP.t('pn_rot'), 'btn--ghost', { 'data-pn-rot': '1' }, function () { if (over || !sel) return; oriIdx = oriIdx < 4 ? (oriIdx + 1) % 4 : 4 + (oriIdx + 3) % 4; KP.v6.sfx('click'); paint(); });
      var flipBtn = KP.v6.btn(KP.t('pn_flip'), 'btn--ghost', { 'data-pn-flip': '1' }, function () { if (over || !sel) return; oriIdx = (oriIdx + 4) % 8; KP.v6.sfx('click'); paint(); });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(grid); root.appendChild(trayBox);
      root.appendChild(KP.h('div', { class: 'v6row' }, [rotBtn, flipBtn, KP.v6.btn(KP.t('v6_hint'), 'btn--ghost', { 'data-kn-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      var orientations = {};
      function orientsOf(pid) {
        if (orientations[pid]) return orientations[pid];
        var os = [D.orients[pid][0]];
        function width(cells, axis) { return Math.max.apply(null, cells.map(function (p) { return p[axis]; })); }
        function order(a, b) { return a[0] - b[0] || a[1] - b[1]; }
        for (var i = 1; i < 4; i++) {
          var prev = os[i - 1], bottom = width(prev, 0);
          os.push(prev.map(function (p) { return [p[1], bottom - p[0]]; }).sort(order));
        }
        os.slice().forEach(function (ori) {
          var right = width(ori, 1);
          os.push(ori.map(function (p) { return [p[0], right - p[1]]; }).sort(order));
        });
        orientations[pid] = os;
        return os;
      }
      function curOri() { if (!sel) return null; var os = orientsOf(sel); return os[oriIdx % os.length]; }
      function mini(pid, k) {
        var os = orientsOf(pid), ori = os[k % os.length];
        var maxr = 0, maxc = 0; ori.forEach(function (p) { if (p[0] > maxr) maxr = p[0]; if (p[1] > maxc) maxc = p[1]; });
        var box = KP.h('div'); box.style.cssText = 'display:grid;grid-template-columns:repeat(' + (maxc + 1) + ',6px);gap:1px';
        var set = {}; ori.forEach(function (p) { set[p[0] + ',' + p[1]] = 1; });
        for (var r = 0; r <= maxr; r++) for (var c = 0; c <= maxc; c++) {
          var d = KP.h('div'); d.style.cssText = 'width:6px;height:6px;border-radius:1px;background:' + (set[r + ',' + c] ? '#0E7C66' : 'transparent');
          box.appendChild(d);
        }
        return box;
      }
      function paint() {
        var placedCount = P.pieces.length - tray.length;
        for (var i = 0; i < w * h; i++) {
          var pid = board[i];
          cells[i].textContent = pid ? pid : '';
          cells[i].className = 'v6cell' + (pid ? ' is-done' : '');
          cells[i].style.background = pid ? '#D5F5E3' : '#F7FBF9';
        }
        trayBox.innerHTML = '';
        tray.forEach(function (pid) {
          var on = sel === pid;
          var b = KP.h('button', { type: 'button', class: 'v6opt' + (on ? ' is-on' : ''), 'data-pn-piece': pid });
          b.style.cssText = 'display:inline-flex;align-items:center;gap:6px;min-height:42px;padding:7px 10px;width:auto';
          b.appendChild(mini(pid, on ? oriIdx : 0));
          b.appendChild(KP.h('b', { text: pid }));
          b.addEventListener('click', function () { if (over) return; if (sel === pid) sel = null; else { sel = pid; oriIdx = 0; } KP.v6.sfx('click'); paint(); });
          trayBox.appendChild(b);
        });
        chip.textContent = KP.t('pn_chip', { p: placedCount, n: P.pieces.length });
        KP.logic.pentomino.live = { board: board.slice(), tray: tray.slice(), sel: sel, oriIdx: oriIdx, solved: over };
      }
      function place(r, c) {
        if (over) return;
        var idx = r * w + c;
        if (sel == null && board[idx]) {
          takeBack(board[idx]); KP.v6.setMsg(msg, ''); KP.v6.sfx('click'); paint(); return;
        }
        if (sel == null) { KP.v6.setMsg(msg, KP.t('v6_pick'), true); return; }
        var ori = curOri(); if (!ori) return;
        if (board[idx]) { KP.v6.setMsg(msg, KP.t('pn_bad'), true); return; }
        // anchor: find orientation cell that can map to (r,c): try each
        var placed = null;
        for (var a = 0; a < ori.length && !placed; a++) {
          var dr = r - ori[a][0], dc = c - ori[a][1], ok = true, cellsList = [];
          for (var k = 0; k < ori.length; k++) {
            var R = ori[k][0] + dr, C = ori[k][1] + dc;
            if (R < 0 || C < 0 || R >= h || C >= w || board[R * w + C]) { ok = false; break; }
            cellsList.push(R * w + C);
          }
          if (ok) placed = cellsList;
        }
        if (!placed) { KP.v6.setMsg(msg, KP.t('pn_bad'), true); KP.v6.sfx('click'); return; }
        placed.forEach(function (x) { board[x] = sel; });
        tray.splice(tray.indexOf(sel), 1);
        sel = null; oriIdx = 0; KP.v6.sfx('tile'); KP.v6.setMsg(msg, KP.t('v6_good')); paint();
        checkDone();
      }
      function takeBack(pid) {
        if (!pid || tray.indexOf(pid) >= 0) return;
        for (var i = 0; i < board.length; i++) if (board[i] === pid) board[i] = 0;
        tray.push(pid);
      }
      function checkDone() {
        if (over || tray.length || board.indexOf(0) >= 0) return;
        if (!P.pieces.every(function (pid) {
          return board.filter(function (x) { return x === pid; }).length === 5;
        })) return;
        over = true; paint(); status.textContent = KP.t('pn_win');
        KP.v6.win(holder, ctx, { title: KP.t('pn_win'), subKey: 'pn_winSub', vars: { n: P.pieces.length }, speak: KP.t('pn_win') });
      }
      function hint() {
        if (over) return;
        for (var s = 0; s < P.sol.length; s++) {
          var sol = P.sol[s], pid = sol.id;
          var cellsToFill = sol.cells.map(function (p) { return p[0] * w + p[1]; });
          if (cellsToFill.every(function (i) { return board[i] === pid; })) continue;
          takeBack(pid);
          cellsToFill.forEach(function (i) { takeBack(board[i]); });
          cellsToFill.forEach(function (i) { board[i] = pid; });
          tray.splice(tray.indexOf(pid), 1); sel = null; oriIdx = 0;
          KP.v6.setMsg(msg, ''); KP.v6.sfx('gogo'); paint(); checkDone();
          return;
        }
      }
      paint();
    }
  });
})();


;/* rotmatch.js */
/* GAMEOK v6(pack3) — 패턴 회전 퍼즐 (2×2 블록 회전 · 3×3→5×5 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.rotmatch) || []; }
  function rotate2(state, n, r, c) {
    var s = state.slice(), i = r * n + c, a = s[i], b = s[i + 1], d = s[i + n], e = s[i + n + 1];
    s[i] = d; s[i + 1] = a; s[i + n] = e; s[i + n + 1] = b; return s;
  }
  KP.logic = KP.logic || {};
  KP.logic.rotmatch = { STAGES: STAGES, puz: puz, rotate2: rotate2 };

  KP.register('rotmatch', {
    titleKey: 'g_rotmatch', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var n = P.n, state = P.start.slice(), moves = 0, over = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-rm-status': '1', text: KP.t('rm_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-rm-chip': '1' });
      var msg = KP.v6.msg();
      var grid = KP.h('div', { class: 'v6grid', 'data-rm-grid': '1' });
      var gs = n === 5 ? 352 : (n === 4 ? 330 : 306);
      grid.style.cssText = 'grid-template-columns:repeat(' + n + ',1fr);width:min(92vw,' + gs + 'px,46dvh)';
      var cells = [];
      for (var i = 0; i < n * n; i++) {
        (function (idx) {
          var b = KP.h('button', { type: 'button', class: 'v6cell', 'data-rm-cell': String(idx) });
          b.addEventListener('click', function () { tap(idx); });
          grid.appendChild(b); cells.push(b);
        })(i);
      }
      var tGrid = KP.h('div', { class: 'v6grid', 'data-rm-target': '1' });
      tGrid.style.cssText = 'grid-template-columns:repeat(' + n + ',1fr);width:' + (n === 5 ? 120 : (n === 4 ? 110 : 96)) + 'px;padding:4px;gap:2px';
      var tcells = [];
      for (var j = 0; j < n * n; j++) ((function (idx) { var d = KP.h('div', { class: 'v6cell', 'data-rm-tcell': String(idx) }); d.style.cssText = 'aspect-ratio:1/1;min-height:0;border-radius:4px;border:0;cursor:default'; tGrid.appendChild(d); tcells.push(d); })(j));
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg);
      root.appendChild(KP.h('div', { class: 'v6row', style: 'align-items:flex-start;gap:12px' }, [grid, KP.h('div', { style: 'display:flex;flex-direction:column;align-items:center;gap:4px' }, [KP.h('small', { text: KP.t('rm_target'), style: 'font-weight:900;color:#3F5D53' }), tGrid])]));
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() {
        for (var i = 0; i < n * n; i++) { cells[i].className = 'v6cell' + (state[i] ? ' is-done' : ''); cells[i].textContent = state[i] ? '◆' : ''; tcells[i].className = 'v6cell' + (P.target[i] ? ' is-hit' : ''); }
        chip.textContent = KP.t('rm_chip', { m: moves });
        KP.logic.rotmatch.live = { state: state.slice(), moves: moves, solved: over };
      }
      function tap(idx) {
        if (over) return;
        var r = Math.min(Math.floor(idx / n), n - 2), c = Math.min(idx % n, n - 2);
        state = rotate2(state, n, r, c); moves++; KP.v6.sfx('tile'); paint();
        if (state.every(function (v, k) { return v === P.target[k]; })) {
          over = true; status.textContent = KP.t('rm_win');
          KP.v6.win(holder, ctx, { title: KP.t('rm_win'), subKey: 'rm_winSub', vars: { m: moves }, speak: KP.t('rm_win') });
        }
      }
      paint();
    }
  });
})();


;/* hexmines.js */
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
      var span = 2 * R + 1.18, rows = 1.732 * R + 1.12;
      wrap.style.cssText = 'position:relative;width:min(100%,344px);aspect-ratio:' + span + '/' + rows + ';margin:4px auto;flex:none;box-sizing:border-box';
      var cells = [];
      B.cells.forEach(function (c, i) {
        var x = (c.q + c.r * .5 + R + .12) / span, y = ((c.r + R) * .866 + .09) / rows;
        var b = KP.h('button', { type: 'button', class: 'v6cell', 'data-hmx-cell': String(i) });
        b.style.cssText = 'position:absolute;left:' + (x * 100) + '%;top:' + (y * 100) + '%;width:' + (94 / span) + '%;height:' + (94 / rows) + '%;padding:0;min-width:0;min-height:0;aspect-ratio:auto;border-radius:50%;font-size:clamp(12px,3.8vw,16px)';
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


;/* pipesrot.js */
/* GAMEOK v6(pack3) — 파이프 회전 마스터 (타일 회전 연결 · 4×4→6×6 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.pipesrot) || []; }
  function rotMask(m, k) { var r = 0; for (var d = 0; d < 4; d++) if (m & (1 << d)) r |= 1 << ((d + k) % 4); return r; }
  /* 데이터 비트: 0=왼쪽, 1=아래, 2=오른쪽, 3=위 (v6_puz_banks.DIRS와 동일) */
  var DR = [0, 1, 0, -1], DC = [-1, 0, 1, 0];
  function allConnected(masks, n) {
    var seen = {}, st = [0], cnt = 0; seen[0] = 1;
    while (st.length) {
      var x = st.pop(); cnt++; var r = Math.floor(x / n), c = x % n;
      for (var d = 0; d < 4; d++) {
        if (!(masks[x] & (1 << d))) continue;
        var rr = r + DR[d], cc = c + DC[d];
        if (rr < 0 || cc < 0 || rr >= n || cc >= n) return false;
        var j = rr * n + cc, od = (d + 2) % 4;
        if (!(masks[j] & (1 << od))) return false;
        if (!seen[j]) { seen[j] = 1; st.push(j); }
      }
    }
    return cnt === n * n;
  }
  KP.logic = KP.logic || {};
  KP.logic.pipesrot = { STAGES: STAGES, puz: puz, rotMask: rotMask, allConnected: allConnected };

  KP.register('pipesrot', {
    titleKey: 'g_pipesrot', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var n = P.n, over = false, moves = 0;
      var cur = P.sol.map(function (m, i) { return rotMask(m, P.rot[i]); });
      var status = KP.h('div', { class: 'statusbar v6status', 'data-pr-status': '1', text: KP.t('pi_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-pr-chip': '1' });
      var msg = KP.v6.msg();
      var grid = KP.h('div', { class: 'v6grid', 'data-pr-grid': '1' });
      var dim = n <= 4 ? 320 : (n === 5 ? 344 : 358);
      grid.style.cssText = 'grid-template-columns:repeat(' + n + ',1fr);width:min(92vw,' + dim + 'px)';
      function pipeSvg(m) {
        var seg = '';
        if (m & 1) seg += '<line x1="50" y1="50" x2="0" y2="50"/>';
        if (m & 2) seg += '<line x1="50" y1="50" x2="50" y2="100"/>';
        if (m & 4) seg += '<line x1="50" y1="50" x2="100" y2="50"/>';
        if (m & 8) seg += '<line x1="50" y1="50" x2="50" y2="0"/>';
        return '<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block"><circle cx="50" cy="50" r="15" fill="#0E7C66"/>' +
          '<g stroke="#0E7C66" stroke-width="16" stroke-linecap="round" fill="none">' + seg + '</g></svg>';
      }
      var cells = [];
      for (var i = 0; i < n * n; i++) {
        (function (idx) {
          var b = KP.h('button', { type: 'button', class: 'v6cell', 'data-pr-tile': String(idx) });
          b.style.cssText = 'aspect-ratio:1/1;padding:0;background:#F7FBF9';
          b.addEventListener('click', function () { tap(idx); });
          grid.appendChild(b); cells.push(b);
        })(i);
      }
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(grid);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--ghost', { 'data-kn-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });
      function paint() {
        for (var i = 0; i < n * n; i++) cells[i].innerHTML = pipeSvg(cur[i]);
        chip.textContent = KP.t('pi_chip', { c: connectedCount(), n: n * n });
        KP.logic.pipesrot.live = { cur: cur.slice(), moves: moves, solved: over };
        if (!over && allConnected(cur, n)) {
          over = true; status.textContent = KP.t('pi_win');
          KP.v6.win(holder, ctx, { title: KP.t('pi_win'), subKey: 'pi_winSub', vars: { n: n * n }, speak: KP.t('pi_win') });
        }
      }
      function connectedCount() { var c = 0; for (var i = 0; i < n * n; i++) if (cur[i] === P.sol[i]) c++; return c; }
      function tap(idx) {
        if (over) return;
        cur[idx] = rotMask(cur[idx], 1); moves++; KP.v6.sfx('tile'); paint();
      }
      function hint() {
        if (over) return;
        for (var i = 0; i < n * n; i++) if (cur[i] !== P.sol[i]) { cur[i] = P.sol[i]; KP.v6.sfx('gogo'); paint(); return; }
      }
      paint();
    }
  });
})();


;/* towerdef.js */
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
        chip.textContent = KP.t('td_chip', { c: gold, w: waveIdx, n: cfg.waves });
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
        KP.v6.sfx('card'); KP.v6.setMsg(msg, KP.t('td_wave')); paint();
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
        if (win) { status.textContent = KP.t('td_win'); KP.v6.win(holder, ctx, { title: KP.t('td_win'), subKey: 'td_winSub', vars: { n: cfg.waves }, speak: KP.t('td_win') }); }
        else { status.textContent = KP.t('v6_loseTitle'); KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'td_loseSub', vars: { w: waveIdx, n: cfg.waves } }); }
        paint();
      }
      paint();
      tickId = setInterval(tick, 250);
    }
  });
})();

