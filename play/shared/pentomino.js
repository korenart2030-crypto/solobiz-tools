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
