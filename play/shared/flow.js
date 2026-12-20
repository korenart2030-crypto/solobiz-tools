/* GAMEOK 4탄 — 컬러 플로우 / 넘버링크 (5×5 → 8×8 · 모든 칸 채우기 · 16단계) 2026-12-21
   해법 구조: 격자를 한 붓 그리기(해밀턴 경로)로 채운 뒤 k개 구간으로 잘라 각 색의 끈을 만든다.
   → 모든 칸을 정확히 채우는 해법이 언제나 존재한다. */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGES = [
    { n: 5, k: 3 }, { n: 5, k: 3 }, { n: 5, k: 4 }, { n: 5, k: 4 },
    { n: 6, k: 4 }, { n: 6, k: 4 }, { n: 6, k: 5 }, { n: 6, k: 5 },
    { n: 7, k: 5 }, { n: 7, k: 5 }, { n: 7, k: 5 }, { n: 7, k: 6 },
    { n: 8, k: 6 }, { n: 8, k: 6 }, { n: 8, k: 6 }, { n: 8, k: 6 }
  ];
  var COLORS = ['#E23B3B', '#2E7BE2', '#26A65B', '#F2A81D', '#9B4FD1', '#12A8B8'];
  function hamilton(n, seed) {
    var total = n * n, rnd = KP.rng(seed * 11 + 7);
    var occ = new Array(total); for (var i = 0; i < total; i++) occ[i] = false;
    var path = [], steps = 0, cap = 40000;
    function deg(idx) {
      var r = Math.floor(idx / n), c = idx % n, d = 0;
      if (r > 0 && !occ[idx - n]) d++; if (r < n - 1 && !occ[idx + n]) d++;
      if (c > 0 && !occ[idx - 1]) d++; if (c < n - 1 && !occ[idx + 1]) d++;
      return d;
    }
    function dfs(idx) {
      if (steps++ > cap) return false;
      path.push(idx); occ[idx] = true;
      if (path.length === total) return true;
      var r = Math.floor(idx / n), c = idx % n, nbs = [];
      [[-1, 0], [0, 1], [1, 0], [0, -1]].forEach(function (d) {
        var rr = r + d[0], cc = c + d[1];
        if (rr < 0 || rr >= n || cc < 0 || cc >= n) return;
        var q = rr * n + cc; if (occ[q]) return;
        nbs.push({ q: q, d: deg(q) + rnd() * 0.6 });
      });
      nbs.sort(function (a, b) { return a.d - b.d; });
      for (var k = 0; k < nbs.length; k++) if (dfs(nbs[k].q)) return true;
      path.pop(); occ[idx] = false; return false;
    }
    var starts = []; for (var s = 0; s < total; s++) starts.push(s);
    KP.shuffle(starts, rnd);
    for (var t = 0; t < Math.min(starts.length, 40); t++) { if (dfs(starts[t])) return path; steps = 0; path = []; for (var j = 0; j < total; j++) occ[j] = false; }
    var sn = [];
    for (var r2 = 0; r2 < n; r2++) { if (r2 % 2 === 0) for (var c2 = 0; c2 < n; c2++) sn.push(r2 * n + c2); else for (var c3 = n - 1; c3 >= 0; c3--) sn.push(r2 * n + c3); }
    return sn;
  }
  function make(stage, seed) {
    var cfg = STAGES[stage] || STAGES[0], n = cfg.n, k = cfg.k;
    var s = seed || (26300 + stage * 71);
    var rnd = KP.rng(s);
    var path = hamilton(n, s);
    /* k개 구간으로 자르기: 자르는 위치는 겹치지 않게, 각 구간 길이 ≥ 2 */
    var cuts = [];
    for (var c = 1; c < k; c++) cuts.push(c);
    /* 무작위로 자르되 최소 길이 보장: 각 구간 길이 ≥ 2 → 전체 n² ≥ 2k (항상 참) */
    var maxStart = n * n - 2 * (k - cuts.length);
    var lens = [], remaining = n * n;
    for (var i = 0; i < k - 1; i++) {
      var lo = 2, hi = remaining - 2 * (k - 1 - i);
      var len = lo + Math.floor(rnd() * (hi - lo + 1));
      lens.push(len); remaining -= len;
    }
    lens.push(remaining);
    var segs = [], pos = 0;
    for (var j = 0; j < k; j++) {
      var seg = path.slice(pos, pos + lens[j]); pos += lens[j];
      segs.push(seg);
    }
    return { n: n, k: k, segs: segs, colors: COLORS.slice(0, k) };
  }
  KP.logic = KP.logic || {};
  KP.logic.flow = { STAGES: STAGES, COLORS: COLORS, make: make };

  KP.register('flow', {
    titleKey: 'g_flow',
    stages: STAGES,
    render: function (root, ctx) {
      var pz = make(ctx.stage, 26300 + ctx.stage * 71);
      var n = pz.n, k = pz.k, total = n * n;
      var ends = pz.segs.map(function (seg) { return [seg[0], seg[seg.length - 1]]; });
      var paths = ends.map(function (e) { return [e[0]]; });
      var owner = new Array(total); for (var i = 0; i < total; i++) owner[i] = -1;
      ends.forEach(function (e, ci) { owner[e[0]] = ci; owner[e[1]] = ci; });
      var active = -1, over = false;
      KP.logic.flow.live = { n: n, k: k, ends: ends, paths: paths };

      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite', text: KP.t('fl_status', { n: n, k: k }) });
      var gridEl = KP.h('div', { class: 'flgrid' });
      gridEl.style.gridTemplateColumns = 'repeat(' + n + ', 1fr)';
      var cells = [];
      for (var q = 0; q < total; q++) {
        var b = KP.h('button', { class: 'flcell', type: 'button', 'data-idx': String(q), 'aria-label': String(q + 1) });
        b.addEventListener('click', (function (ii) { return function () { onCell(ii); }; })(q));
        gridEl.appendChild(b); cells.push(b);
      }
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-fl-reset': '1', onclick: resetActive, text: KP.t('fl_reset') }),
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(gridEl); root.appendChild(ctrls); root.appendChild(holder);

      function isEndpoint(idx) { for (var ci = 0; ci < k; ci++) if (ends[ci][0] === idx || ends[ci][1] === idx) return ci; return -1; }
      function rebuildOwner() {
        for (var i2 = 0; i2 < total; i2++) owner[i2] = -1;
        for (var ci = 0; ci < k; ci++) { ends[ci].forEach(function (e) { owner[e] = ci; }); paths[ci].forEach(function (c) { owner[c] = ci; }); }
      }
      function paint() {
        rebuildOwner();
        for (var i3 = 0; i3 < total; i3++) {
          var el = cells[i3], o = owner[i3], ep = isEndpoint(i3);
          el.className = 'flcell' + (o >= 0 ? ' fl--' + o : '') + (ep >= 0 ? ' is-end' : '') + (active === o && active >= 0 ? ' is-act' : '');
          el.innerHTML = ep >= 0 ? '<i class="fldot"></i>' : (o >= 0 ? '<i class="fldot fldot--sm"></i>' : '');
          if (o >= 0) el.style.setProperty('--fc', pz.colors[o]);
        }
        /* 연결 완성 확인 */
        var done = true, filled = 0;
        for (var ci = 0; ci < k; ci++) {
          var pp = paths[ci];
          if (pp.length < 2 || !((pp[0] === ends[ci][0] && pp[pp.length - 1] === ends[ci][1]) || (pp[0] === ends[ci][1] && pp[pp.length - 1] === ends[ci][0]))) done = false;
        }
        for (var c2 = 0; c2 < total; c2++) if (owner[c2] >= 0) filled++;
        return done && filled === total;
      }
      function adj(a, b) {
        var ra = Math.floor(a / n), ca = a % n, rb = Math.floor(b / n), cb = b % n;
        return Math.abs(ra - rb) + Math.abs(ca - cb) === 1;
      }
      function resetActive() {
        if (active >= 0) { paths[active] = [paths[active][0]]; paint(); }
      }
      function finishIfDone() {
        if (paint()) {
          over = true;
          status.textContent = KP.t('fl_win');
          if (KP.sfx) KP.sfx.play('win');
          holder.appendChild(ctx.clearStage({ title: KP.t('fl_win'), sub: KP.t('fl_winSub', { k: k }), stars: '★★★' }));
        }
      }
      function onCell(idx) {
        if (over) return;
        var ep = isEndpoint(idx);
        if (ep >= 0) {
          var cur0 = active >= 0 ? paths[active] : null;
          if (ep === active && cur0 && cur0.length >= 1 && idx !== cur0[0] && adj(idx, cur0[cur0.length - 1])) {
            /* 같은 색의 반대쪽 끝점에 닿으면 그 색이 완성된다 */
            cur0.push(idx);
            if (KP.sfx) KP.sfx.play('tile');
            finishIfDone();
            return;
          }
          /* 끝점을 누르면 그 색을 처음부터 다시 시작 */
          active = ep;
          paths[ep] = [idx];
          if (KP.sfx) KP.sfx.play('click');
          paint(); return;
        }
        if (active < 0) { ctx.toast(KP.t('fl_tap')); return; }
        var cur = paths[active], last = cur[cur.length - 1];
        if (idx === last) return;
        if (!adj(idx, last)) { if (KP.sfx) KP.sfx.play('click'); return; }
        /* 이미 활성 색 경로에 있으면 거기서 자르기 */
        var pos = cur.indexOf(idx);
        if (pos >= 0) { paths[active] = cur.slice(0, pos + 1); paint(); return; }
        /* 다른 색 경로에 있으면 그 색을 잘라내기 */
        var ownerColor = -1;
        for (var ci = 0; ci < k; ci++) if (paths[ci].indexOf(idx) >= 0) { ownerColor = ci; break; }
        if (ownerColor >= 0) {
          var cut = paths[ownerColor].indexOf(idx);
          paths[ownerColor] = paths[ownerColor].slice(0, cut);
          if (!paths[ownerColor].length) paths[ownerColor] = [ends[ownerColor][0]];
        }
        cur.push(idx);
        if (KP.sfx) KP.sfx.play('tile');
        finishIfDone();
      }
      paint();
    }
  });
})();
