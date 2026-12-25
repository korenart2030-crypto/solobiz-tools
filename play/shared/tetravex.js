/* GAMEOK v6(pack3) — 테트라벡스 (2×2 → 3×3 유일해 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.tetravex) || []; }
  function allMatch(P, placement) {
    var n = P.n, tiles = P.tiles;
    for (var pos = 0; pos < n * n; pos++) {
      if (placement[pos] == null || placement.indexOf(placement[pos]) !== pos || !tiles[placement[pos]]) return false;
      var r = Math.floor(pos / n), c = pos % n, t = tiles[placement[pos]].t;
      if (r > 0 && tiles[placement[pos - n]].t[2] !== t[0]) return false;
      if (c > 0 && tiles[placement[pos - 1]].t[1] !== t[3]) return false;
    }
    return true;
  }
  KP.logic = KP.logic || {};
  KP.logic.tetravex = { STAGES: STAGES, puz: puz, allMatch: allMatch };

  KP.register('tetravex', {
    titleKey: 'g_tetravex', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var n = P.n, over = false, sel = null;
      var placement = new Array(n * n).fill(null), inTray = {};
      P.tiles.forEach(function (t) { inTray[t.id] = 1; });
      var status = KP.h('div', { class: 'statusbar v6status', 'data-tx-status': '1', text: KP.t('tx_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-tx-chip': '1' });
      var msg = KP.v6.msg();
      var board = KP.h('div', { class: 'v6grid', 'data-tx-board': '1' });
      var cs = n === 3 ? 104 : 130;
      board.style.cssText = 'grid-template-columns:repeat(' + n + ',' + cs + 'px);width:auto;max-width:94vw;gap:4px';
      var tray = KP.h('div', { class: 'v6row', 'data-tx-tray': '1' });
      var holder = KP.h('div');

      function tileFace(t, small) {
        var box = KP.h('div');
        box.style.cssText = 'position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center';
        var sz = small ? '10px' : '13px';
        var st = 'position:absolute;font-weight:900;color:#123329;font-size:' + sz;
        box.appendChild(KP.h('span', { text: String(t[0]), style: st + ';top:1px;left:50%;transform:translateX(-50%)' }));
        box.appendChild(KP.h('span', { text: String(t[1]), style: st + ';right:4px;top:50%;transform:translateY(-50%)' }));
        box.appendChild(KP.h('span', { text: String(t[2]), style: st + ';bottom:1px;left:50%;transform:translateX(-50%)' }));
        box.appendChild(KP.h('span', { text: String(t[3]), style: st + ';left:4px;top:50%;transform:translateY(-50%)' }));
        return box;
      }
      var bCells = [];
      for (var i = 0; i < n * n; i++) {
        (function (pos) {
          var b = KP.h('button', { type: 'button', class: 'v6cell', 'data-tx-cell': String(pos) });
          b.style.cssText = 'aspect-ratio:auto;height:' + cs + 'px;position:relative;background:#F7FBF9';
          b.addEventListener('click', function () { cellClick(pos); });
          board.appendChild(b); bCells.push(b);
        })(i);
      }
      var tBtns = {};
      P.tiles.forEach(function (t) {
        var b = KP.h('button', { type: 'button', class: 'v6cell', 'data-tx-tile': String(t.id) });
        b.style.cssText = 'width:66px;height:66px;aspect-ratio:auto;background:#FFF9E9;border-color:#C9951F';
        b.appendChild(tileFace(t.t, true));
        b.addEventListener('click', function () { if (over || !inTray[t.id]) return; sel = (sel === t.id ? null : t.id); KP.v6.sfx('click'); paint(); });
        tray.appendChild(b); tBtns[t.id] = b;
      });
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(board); root.appendChild(tray);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--ghost', { 'data-kn-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() {
        var placed = 0;
        for (var pos = 0; pos < n * n; pos++) {
          var b = bCells[pos];
          b.innerHTML = '';
          var tid = placement[pos];
          if (tid != null) { b.appendChild(tileFace(P.tiles[tid].t, false)); b.style.background = '#E8F6EF'; placed++; }
          else b.style.background = '#F7FBF9';
          b.className = 'v6cell' + (placement[pos] != null ? ' is-done' : '');
        }
        for (var k in tBtns) tBtns[k].style.display = inTray[k] ? '' : 'none';
        chip.textContent = KP.t('tx_chip', { p: placed, n: n * n });
        KP.logic.tetravex.live = { placement: placement.slice(), solved: over };
      }
      function cellClick(pos) {
        if (over) return;
        if (placement[pos] != null) { // take back
          inTray[placement[pos]] = 1; placement[pos] = null; KP.v6.sfx('click'); paint(); return;
        }
        if (sel == null) { KP.v6.setMsg(msg, KP.t('v6_pick'), true); return; }
        placement[pos] = sel; inTray[sel] = 0; sel = null; KP.v6.sfx('tile'); paint();
        if (placement.every(function (x) { return x != null; })) {
          if (allMatch(P, placement)) {
            over = true; paint(); status.textContent = KP.t('tx_win');
            KP.v6.win(holder, ctx, { title: KP.t('tx_win'), subKey: 'tx_winSub', vars: { n: n * n }, speak: KP.t('tx_win') });
          } else {
            KP.v6.sfx('lose'); KP.v6.setMsg(msg, KP.t('tx_bad'), true);
          }
        }
      }
      function hint() {
        if (over) return;
        for (var pos = 0; pos < n * n; pos++) {
          var want = P.sol[pos];
          if (placement[pos] !== want) {
            var old = placement.indexOf(want);
            if (old >= 0) placement[old] = null;
            if (placement[pos] != null) inTray[placement[pos]] = 1;
            placement[pos] = want; inTray[want] = 0; sel = null;
            KP.v6.sfx('gogo'); paint();
            if (placement.every(function (x) { return x != null; }) && allMatch(P, placement)) {
              over = true; paint(); status.textContent = KP.t('tx_win');
              KP.v6.win(holder, ctx, { title: KP.t('tx_win'), subKey: 'tx_winSub', vars: { n: n * n }, speak: KP.t('tx_win') });
            }
            return;
          }
        }
      }
      paint();
    }
  });
})();
