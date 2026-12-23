/* GAMEOK 4탄 — 하노이의 탑 (원판 3 → 8개 · 최소 이동 도전 · 12단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  var DISKS = [3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
  var STAGES = DISKS.map(function (n, i) {
    var mn = Math.pow(2, n) - 1;
    var lim = mn + (i % 2 === 1 ? Math.max(1, Math.floor(mn * 0.05)) : Math.max(3, Math.floor(mn * 0.25)));
    return { n: n, min: mn, lim: lim };
  });
  function solution(n, from, to, via, out) {
    out = out || []; from = from == null ? 0 : from; to = to == null ? 2 : to; via = via == null ? 1 : via;
    if (n <= 0) return out;
    solution(n - 1, from, via, to, out);
    out.push([from, to]);
    solution(n - 1, via, to, from, out);
    return out;
  }
  function init(n) {
    var p = [[], [], []];
    for (var k = n; k >= 1; k--) p[0].push(k); /* top = 마지막 원소 */
    return p;
  }
  KP.logic = KP.logic || {};
  KP.logic.hanoi = { STAGES: STAGES, solution: solution, init: init };

  KP.register('hanoi', {
    titleKey: 'g_hanoi',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], n = cfg.n;
      var pegs = init(n), moves = 0, sel = -1, over = false;
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      var board = KP.h('div', { class: 'hnpegs' });
      var pegEls = [];
      for (var p = 0; p < 3; p++) {
        var pe = KP.h('button', { class: 'hnpeg', type: 'button', 'data-peg': String(p) });
        pe.addEventListener('click', (function (pp) { return function () { onPeg(pp); }; })(p));
        board.appendChild(pe); pegEls.push(pe);
      }
      var ctrls = KP.h('div', { class: 'ctrls' }, [KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })]);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(board); root.appendChild(ctrls); root.appendChild(holder);

      function paint() {
        for (var pi = 0; pi < 3; pi++) {
          var pe = pegEls[pi]; KP.clear(pe);
          pe.classList.toggle('is-sel', sel === pi);
          var col = KP.h('div', { class: 'hndisks' });
          /* KORENART-GAME-BUGFIX-20261224 P0-1 — .hndisks 가 column-reverse 라 DOM 순서는 작은 원판부터(맨 아래→위).
             역순 루프 + column-reverse 이중 반전으로 큰 원판이 맨 위에 그려지던 것 → 정방향 루프. */
          for (var k = 0; k < pegs[pi].length; k++) {
            var d = pegs[pi][k];
            col.appendChild(KP.h('span', { class: 'hndisk hndisk--' + d, style: 'width:' + Math.round(30 + (d / n) * 66) + '%', text: '' }));
          }
          pe.appendChild(col);
          pe.appendChild(KP.h('span', { class: 'hnbase' }));
        }
        status.textContent = KP.t('hn_status', { n: n, min: cfg.min, left: Math.max(0, cfg.lim - moves) }) + ' · ' + KP.t('hn_moves', { m: moves, lim: cfg.lim });
      }
      function onPeg(p) {
        if (over) return;
        if (sel < 0) {
          if (!pegs[p].length) return;
          sel = p; if (KP.sfx) KP.sfx.play('click'); paint(); return;
        }
        if (sel === p) { sel = -1; paint(); return; }
        var from = sel, mv = pegs[from][pegs[from].length - 1];
        var dst = pegs[p][pegs[p].length - 1];
        if (dst && dst < mv) { ctx.toast(KP.t('hn_bad')); if (KP.sfx) KP.sfx.play('bad'); sel = -1; paint(); return; }
        pegs[p].push(pegs[from].pop());
        moves++; sel = -1;
        if (KP.sfx) KP.sfx.play('piece');
        paint();
        if (pegs[2].length === n) {
          over = true;
          status.textContent = KP.t('hn_win');
          if (KP.sfx) KP.sfx.play('win');
          holder.appendChild(ctx.clearStage({ title: KP.t('hn_win'), sub: KP.t('hn_winSub', { n: n, m: moves, min: cfg.min }), stars: moves <= cfg.min ? '★★★' : '★★☆' }));
          return;
        }
        if (moves >= cfg.lim) {
          over = true;
          status.textContent = KP.t('loseTitle');
          if (KP.sfx) KP.sfx.play('lose');
          holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('hn_loseSub', { min: cfg.min }) }));
        }
      }
      paint();
    }
  });
})();
