/* GAMEOK 4탄 — 사천성 (짝 맞추기 · 6×4 → 10×8 · 두 번 이하 꺾기 경로 검증 · 16단계) 2026-12-21
   타일은 정통 마작패 도안(KP.art.mahjongFace) — 萬·筒·索·字牌 16종 */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGES = [
    { w: 6, h: 4, k: 6 }, { w: 8, h: 4, k: 6 }, { w: 6, h: 6, k: 7 }, { w: 8, h: 6, k: 8 },
    { w: 8, h: 6, k: 8 }, { w: 10, h: 6, k: 9 }, { w: 8, h: 8, k: 10 }, { w: 10, h: 6, k: 10 },
    { w: 8, h: 8, k: 11 }, { w: 10, h: 6, k: 11 }, { w: 8, h: 8, k: 12 }, { w: 10, h: 8, k: 12 },
    { w: 10, h: 8, k: 13 }, { w: 10, h: 8, k: 14 }, { w: 10, h: 8, k: 15 }, { w: 10, h: 8, k: 16 }
  ];
  var KIND_POOL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 18, 19, 20, 27]; /* 마작패 인덱스 16종 */
  /* 내부 격자: (W+2)×(H+2) — 테두리 1칸은 빈 길. 값 0=빈칸, 1..16 = 패 종류 */
  function W2(w) { return w + 2; }
  function make(stage, seed) {
    var cfg = STAGES[stage], w = cfg.w, h = cfg.h, k = cfg.k;
    var rnd = KP.rng(seed || (8200 + stage * 149));
    var kinds = KIND_POOL.slice(0, k);
    var pairs = (w * h) / 2;
    var list = [];
    for (var i = 0; i < pairs; i++) { var t = kinds[i % k] + 1; list.push(t, t); }
    KP.shuffle(list, rnd);
    var gw = w + 2, gh = h + 2, g = new Array(gw * gh);
    for (var z = 0; z < g.length; z++) g[z] = 0;
    for (var r = 0; r < h; r++) for (var c = 0; c < w; c++) g[(r + 1) * gw + (c + 1)] = list[r * w + c];
    var st = { w: w, h: h, gw: gw, gh: gh, g: g, kinds: k };
    if (!findPair(st)) return make(stage, (seed || (8200 + stage * 149)) + 977);
    return st;
  }
  function at(st, r, c) { return st.g[r * st.gw + c]; }
  function canConnect(st, r1, c1, r2, c2) {
    /* 좌표는 격자(1..w/1..h). 패가 있는 칸만 0이 될 수 없음 */
    var gw = st.gw, gh = st.gh, g = st.g;
    if (r1 === r2 && c1 === c2) return null;
    if (g[r1 * gw + c1] !== g[r2 * gw + c2]) return null;
    var DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    /* BFS: 상태 (idx, dir) 최소 꺾음 수 */
    var best = new Array(gw * gh * 4); for (var i = 0; i < best.length; i++) best[i] = 9;
    var q = [];
    for (var d = 0; d < 4; d++) {
      var nr = r1 + DIRS[d][0], nc = c1 + DIRS[d][1];
      if (nr < 0 || nr >= gh || nc < 0 || nc >= gw) continue;
      var ni = nr * gw + nc;
      if (g[ni] !== 0 && !(nr === r2 && nc === c2)) continue;
      var k0 = ni * 4 + d; if (best[k0] > 0) { best[k0] = 0; q.push([nr, nc, d, 0]); }
    }
    var head = 0, found = -1;
    while (head < q.length) {
      var cur = q[head++];
      var r = cur[0], c = cur[1], dir = cur[2], turns = cur[3];
      if (r === r2 && c === c2) { if (found < 0 || turns < found) found = turns; continue; }
      if (turns > 2) continue;
      for (var d2 = 0; d2 < 4; d2++) {
        var nt = turns + (d2 === dir ? 0 : 1);
        if (nt > 2) continue;
        var rr = r + DIRS[d2][0], cc = c + DIRS[d2][1];
        if (rr < 0 || rr >= gh || cc < 0 || cc >= gw) continue;
        var ii = rr * gw + cc;
        if (g[ii] !== 0 && !(rr === r2 && cc === c2)) continue;
        var key = ii * 4 + d2;
        if (best[key] > nt) { best[key] = nt; q.push([rr, cc, d2, nt]); }
      }
    }
    return found >= 0 ? found : null;
  }
  function findPair(st) {
    var w = st.w, h = st.h, gw = st.gw, g = st.g, cells = {};
    for (var r = 1; r <= h; r++) for (var c = 1; c <= w; c++) {
      var t = g[r * gw + c]; if (!t) continue;
      if (!cells[t]) cells[t] = [];
      cells[t].push([r, c]);
    }
    for (var k in cells) {
      var a = cells[k];
      for (var i = 0; i < a.length; i++) for (var j = i + 1; j < a.length; j++) {
        if (canConnect(st, a[i][0], a[i][1], a[j][0], a[j][1]) != null) return [a[i], a[j]];
      }
    }
    return null;
  }
  function remaining(st) {
    var n = 0; for (var i = 0; i < st.g.length; i++) if (st.g[i]) n++;
    return n;
  }
  function reshuffle(st, rnd) {
    var w = st.w, h = st.h, gw = st.gw, g = st.g, vals = [];
    for (var r = 1; r <= h; r++) for (var c = 1; c <= w; c++) { var v = g[r * gw + c]; if (v) vals.push(v); }
    for (var tries = 0; tries < 40; tries++) {
      KP.shuffle(vals, rnd);
      var idx = 0;
      for (var r2 = 1; r2 <= h; r2++) for (var c2 = 1; c2 <= w; c2++) g[r2 * gw + c2] = vals[idx++] || 0;
      if (findPair(st)) return true;
    }
    return false;
  }

  KP.logic = KP.logic || {};
  KP.logic.connect2 = { STAGES: STAGES, KIND_POOL: KIND_POOL, make: make, canConnect: canConnect, findPair: findPair, reshuffle: reshuffle, remaining: remaining };

  KP.register('connect2', {
    titleKey: 'g_connect2',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], w = cfg.w, h = cfg.h;
      var rnd = KP.rng(8200 + ctx.stage * 149 + 1);
      var st = make(ctx.stage, 8200 + ctx.stage * 149);
      var sel = null, over = false, picks = 0;
      KP.logic.connect2.live = st;

      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      /* 타임어택: 후반 스테이지(9~16단계)에만 제한 시간 50초~85초 */
      var rt = null;
      if (ctx.stage >= 8) {
        rt = KP.raceTimer({ seconds: 50 + (ctx.stage - 8) * 5, onTimeout: function () {
          if (over) return;
          over = true; sel = null;
          status.textContent = KP.t('timeUpTitle');
          if (KP.sfx) KP.sfx.play('lose');
          if (KP.act) KP.act.show('⏰', KP.t('timeUpTitle'), { sfx: 'timeup', speak: KP.t('timeUpTitle') });
          holder.appendChild(ctx.loseStage({ title: KP.t('timeUpTitle'), sub: KP.t('c2_timeSub', { n: remaining(st) }) }));
        } });
        ctx.onCleanup(function () { if (rt) rt.stop(); });
      }
      var gridEl = KP.h('div', { class: 'c2grid' });
      gridEl.style.gridTemplateColumns = 'repeat(' + w + ', 1fr)';
      gridEl.style.aspectRatio = w + ' / ' + h;
      gridEl.style.width = 'min(96vw, 540px, calc((100dvh - 300px) * ' + (w / h).toFixed(3) + '))';
      var cells = [];
      for (var r = 0; r < h; r++) {
        var row = [];
        for (var c = 0; c < w; c++) {
          var b = KP.h('button', { class: 'c2tile', type: 'button', 'data-r': String(r), 'data-c': String(c), 'aria-label': (r + 1) + ',' + (c + 1) });
          b.addEventListener('click', (function (rr, cc) { return function () { onTile(rr, cc); }; })(r, c));
          gridEl.appendChild(b); row.push(b);
        }
        cells.push(row);
      }
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      var holder = KP.h('div');
      root.appendChild(status); if (rt) root.appendChild(rt.el); root.appendChild(gridEl); root.appendChild(ctrls); root.appendChild(holder);

      function paint() {
        var left = remaining(st) / 2;
        for (var r = 0; r < h; r++) for (var c = 0; c < w; c++) {
          var v = st.g[(r + 1) * st.gw + (c + 1)], el = cells[r][c];
          el.classList.toggle('is-gone', !v);
          el.classList.toggle('is-sel', !!(sel && sel[0] === r && sel[1] === c));
          if (v) {
            if (el.getAttribute('data-kind') !== String(v)) {
              el.setAttribute('data-kind', String(v));
              el.innerHTML = KP.art ? KP.art.mahjongFace(KIND_POOL[v - 1]) : String(v);
            }
          } else if (el.innerHTML) { el.innerHTML = ''; el.removeAttribute('data-kind'); }
        }
        status.textContent = KP.t('c2_status', { w: w, h: h, n: left });
      }
      function onTile(r, c) {
        if (over) return;
        var gr = r + 1, gc = c + 1, v = st.g[gr * st.gw + gc];
        if (!v) return;
        if (!sel) { sel = [r, c]; if (KP.sfx) KP.sfx.play('click'); paint(); return; }
        if (sel[0] === r && sel[1] === c) { sel = null; paint(); return; }
        var sv = st.g[(sel[0] + 1) * st.gw + (sel[1] + 1)];
        if (sv !== v) { sel = [r, c]; if (KP.sfx) KP.sfx.play('click'); paint(); return; }
        var turns = canConnect(st, sel[0] + 1, sel[1] + 1, gr, gc);
        if (turns == null) {
          ctx.toast(KP.t('c2_bad')); if (KP.sfx) KP.sfx.play('bad');
          sel = null; paint(); return;
        }
        st.g[(sel[0] + 1) * st.gw + (sel[1] + 1)] = 0;
        st.g[gr * st.gw + gc] = 0;
        sel = null; picks++;
        if (KP.sfx) KP.sfx.play('tile');
        paint();
        if (remaining(st) === 0) {
          over = true; if (rt) rt.stop();
          status.textContent = KP.t('c2_win');
          holder.appendChild(ctx.clearStage({ title: KP.t('c2_win'), sub: KP.t('c2_winSub', { m: picks }), stars: '★★★' }));
          return;
        }
        if (!findPair(st)) {
          reshuffle(st, rnd); ctx.toast(KP.t('c2_shuffle')); if (KP.sfx) KP.sfx.play('shuffle');
          paint();
        }
      }
      paint();
    }
  });
})();
