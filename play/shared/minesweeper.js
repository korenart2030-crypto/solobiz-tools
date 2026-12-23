/* GAMEOK 4탄 — 지뢰찾기 (7×7 → 12×14 · 첫 클릭 안전 보장 · 16단계) 2026-12-21
   첫 클릭: 클릭한 칸과 주변 8칸(3×3)을 제외하고 지뢰를 배치한다 → 첫 클릭은 언제나 0(안전 개방). */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGES = [
    { c: 7, r: 7, m: 5 }, { c: 7, r: 7, m: 7 }, { c: 8, r: 8, m: 8 }, { c: 8, r: 8, m: 10 },
    { c: 9, r: 9, m: 10 }, { c: 9, r: 9, m: 12 }, { c: 10, r: 10, m: 14 }, { c: 10, r: 10, m: 16 },
    { c: 10, r: 12, m: 18 }, { c: 10, r: 12, m: 22 }, { c: 11, r: 12, m: 22 }, { c: 11, r: 12, m: 25 },
    { c: 12, r: 12, m: 26 }, { c: 12, r: 12, m: 30 }, { c: 12, r: 14, m: 32 }, { c: 12, r: 14, m: 38 }
  ];
  function gen(c, r, m, seed, firstIdx) {
    var n = c * r, mine = new Array(n); for (var i = 0; i < n; i++) mine[i] = false;
    var fr = Math.floor(firstIdx / c), fc = firstIdx % c;
    var cand = [];
    for (var rr = 0; rr < r; rr++) for (var cc = 0; cc < c; cc++) {
      if (Math.abs(rr - fr) <= 1 && Math.abs(cc - fc) <= 1) continue;
      cand.push(rr * c + cc);
    }
    var rnd = KP.rng(seed);
    KP.shuffle(cand, rnd);
    var placed = 0;
    for (var k = 0; k < cand.length && placed < m; k++) { mine[cand[k]] = true; placed++; }
    var adj = new Array(n);
    for (var i2 = 0; i2 < n; i2++) {
      var a = 0, r2 = Math.floor(i2 / c), c2 = i2 % c;
      for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        var r3 = r2 + dr, c3 = c2 + dc;
        if (r3 < 0 || r3 >= r || c3 < 0 || c3 >= c) continue;
        if (mine[r3 * c + c3]) a++;
      }
      adj[i2] = a;
    }
    return { mine: mine, adj: adj };
  }
  KP.logic = KP.logic || {};
  KP.logic.minesweeper = { STAGES: STAGES, gen: gen };

  KP.register('minesweeper', {
    titleKey: 'g_minesweeper',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], c = cfg.c, r = cfg.r, m = cfg.m, n = c * r;
      var seed = 13100 + ctx.stage * 211;
      var mine = null, adj = null, open = new Array(n), flag = new Array(n), started = false, over = false, opened = 0, flags = 0, flagMode = false, combo = 0;
      for (var i = 0; i < n; i++) { open[i] = false; flag[i] = false; }
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      var flagBtn = KP.h('button', { class: 'btn btn--ghost btn--sm msflagbtn', type: 'button', 'data-ms-flagbtn': '1', onclick: function () { flagMode = !flagMode; flagBtn.classList.toggle('is-on', flagMode); flagBtn.textContent = KP.t('ms_flag') + (flagMode ? ' ✓' : ''); paint(); } }, KP.t('ms_flag'));
      var gridEl = KP.h('div', { class: 'msgrid' });
      gridEl.style.gridTemplateColumns = 'repeat(' + c + ', 1fr)';
      var cells = [];
      for (var k = 0; k < n; k++) {
        var b = KP.h('button', { class: 'mscell', type: 'button', 'data-idx': String(k), 'aria-label': String(k + 1) });
        b.addEventListener('click', (function (ii) { return function () { onCell(ii); }; })(k));
        gridEl.appendChild(b); cells.push(b);
      }
      var ctrls = KP.h('div', { class: 'ctrls' }, [flagBtn, KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })]);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(gridEl); root.appendChild(ctrls); root.appendChild(holder);

      function paint() {
        for (var q = 0; q < n; q++) {
          var el = cells[q];
          el.className = 'mscell' + (open[q] ? ' is-open' : '') + (flag[q] ? ' is-flag' : '');
          if (open[q]) {
            if (mine && mine[q]) { el.classList.add('is-mine'); el.textContent = '💣'; }
            else if (adj && adj[q]) { el.classList.add('msn' + adj[q]); el.textContent = String(adj[q]); }
            else el.textContent = '';
          } else el.textContent = flag[q] ? '🚩' : '';
        }
        status.textContent = KP.t('ms_status', { m: m - flags, n: (r * c - m) - opened });
      }
      function flood(idx) {
        var st = [idx], newly = [];
        while (st.length) {
          var q = st.pop();
          if (open[q] || flag[q]) continue;
          open[q] = true; opened++; newly.push(q);
          if (adj[q] === 0) {
            var r2 = Math.floor(q / c), c2 = q % c;
            for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
              if (!dr && !dc) continue;
              var r3 = r2 + dr, c3 = c2 + dc;
              if (r3 < 0 || r3 >= r || c3 < 0 || c3 >= c) continue;
              var nq = r3 * c + c3;
              if (!open[nq] && !mine[nq]) st.push(nq);
            }
          }
        }
        return newly;
      }
      function onCell(idx) {
        if (over) return;
        if (flagMode) { if (!open[idx]) { if (!flag[idx] && flags >= m) return; /* 2026-12-23: 깃발은 지뢰 수(m)까지만 — 초과 설치 시 남은 지뢰 수 표시가 틀어지던 문제 */ flag[idx] = !flag[idx]; flags = Math.max(0, Math.min(m, flags + (flag[idx] ? 1 : -1))); if (KP.sfx) KP.sfx.play('click'); paint(); } return; }
        if (open[idx] || flag[idx]) return;
        if (!started) {
          started = true;
          var g = gen(c, r, m, seed, idx);
          mine = g.mine; adj = g.adj;
        }
        if (mine[idx]) {
          over = true;
          for (var q = 0; q < n; q++) if (mine[q]) open[q] = true;
          paint();
          cells[idx].classList.add('is-explode');
          gridEl.classList.remove('is-shake'); void gridEl.offsetWidth; gridEl.classList.add('is-shake');
          if (KP.sfx) KP.sfx.play('boom');
          status.textContent = KP.t('ms_mineTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('ms_mineTitle'), sub: KP.t('ms_loseSub', { n: opened }) }));
          return;
        }
        var newly = flood(idx);
        combo++;
        if (KP.sfx) KP.sfx.play(newly.length >= 3 ? 'slide' : 'pop');
        if (combo >= 3) { if (KP.sfx) KP.sfx.play('combo'); if (KP.act && KP.act.show) KP.act.show('🧹', '×' + combo, { ms: 750 }); }
        paint();
        /* 열림 파도 — paint 후에 클래스를 붙여야 지워지지 않는다 */
        for (var k = 0; k < newly.length; k++) {
          var cel = cells[newly[k]];
          cel.classList.remove('is-revealed'); void cel.offsetWidth;
          cel.style.setProperty('--d', Math.min(22, k) * 14 + 'ms');
          cel.classList.add('is-revealed');
        }
        if (opened >= n - m) {
          over = true;
          status.textContent = KP.t('ms_win');
          gridEl.classList.add('is-solved');
          if (KP.sfx) KP.sfx.play('win');
          holder.appendChild(ctx.clearStage({ title: KP.t('ms_win'), sub: KP.t('ms_winSub', { m: m, n: opened }), stars: '★★★' }));
        }
      }
      paint();
    }
  });
})();
