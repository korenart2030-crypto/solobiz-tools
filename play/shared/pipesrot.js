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
