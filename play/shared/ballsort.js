/* GAMEOK 5탄(pack2) — 컬러 볼 소트 (시험관 색깔 공 정렬 · 3통 → 10통 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = [
    { colors: 2, cap: 4 }, { colors: 3, cap: 4 }, { colors: 3, cap: 4 }, { colors: 4, cap: 4 },
    { colors: 4, cap: 4 }, { colors: 5, cap: 4 }, { colors: 5, cap: 4 }, { colors: 6, cap: 4 },
    { colors: 6, cap: 4 }, { colors: 6, cap: 4 }, { colors: 7, cap: 4 }, { colors: 7, cap: 4 },
    { colors: 7, cap: 4 }, { colors: 8, cap: 4 }, { colors: 8, cap: 4 }, { colors: 8, cap: 4 }
  ];
  var PALETTE = ['#E0492B', '#1E6FD9', '#0B8A52', '#D9A400', '#8A3FD1', '#E2701B', '#0E9AA7', '#D9488F'];
  function data() { return (KP.data && KP.data.ballSort && KP.data.ballSort.stages) || []; }
  function clone(tubes) { return tubes.map(function (t) { return t.slice(); }); }
  function topRun(t) { if (!t.length) return 0; var c = t[t.length - 1], n = 1; for (var i = t.length - 2; i >= 0 && t[i] === c; i--) n++; return n; }
  function canPour(tubes, from, to, cap) {
    if (from === to) return 0;
    var s = tubes[from], d = tubes[to];
    if (!s.length || d.length >= cap) return 0;
    if (d.length && d[d.length - 1] !== s[s.length - 1]) return 0;
    return Math.min(topRun(s), cap - d.length);
  }
  function pour(tubes, from, to, cap) {
    var n = canPour(tubes, from, to, cap);
    if (!n) return 0;
    for (var i = 0; i < n; i++) d_push(tubes, to, s_pop(tubes, from));
    return n;
  }
  function s_pop(tubes, i) { return tubes[i].pop(); }
  function d_push(tubes, i, v) { tubes[i].push(v); }
  function isSolved(tubes) {
    for (var i = 0; i < tubes.length; i++) {
      var t = tubes[i]; if (!t.length) continue;
      for (var j = 1; j < t.length; j++) if (t[j] !== t[0]) return false;
    }
    return true;
  }
  KP.logic = KP.logic || {};
  KP.logic.ballsort = { STAGES: STAGES, PALETTE: PALETTE, data: data, clone: clone, topRun: topRun, canPour: canPour, pour: pour, isSolved: isSolved };

  KP.register('ballsort', {
    titleKey: 'g_ballsort',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], cap = cfg.cap;
      var sd = data()[ctx.stage];
      var start = sd ? clone(sd.tubes) : null;
      if (!start) {
        start = [];
        for (var k = 0; k < cfg.colors; k++) { var t = []; for (var j = 0; j < cap; j++) t.push(k); start.push(t); }
        start.push([], []);
      }
      var tubes = clone(start), sel = -1, moves = 0, over = false, undoStack = [];
      var status = KP.h('div', { class: 'statusbar', 'data-bs-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-bs-chip': '1' });
      var row = KP.h('div', { class: 'bsrow', 'data-bs-row': '1' });
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-bs-undo': '1', onclick: function () { undo(); }, text: KP.t('undo') }),
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(row); root.appendChild(ctrls); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() {
        chip.textContent = KP.t('bs_chip', { c: cfg.colors, m: moves });
        if (!over) status.textContent = sel < 0 ? KP.t('bs_status', { n: tubes.length }) : KP.t('bs_selected');
        KP.clear(row);
        tubes.forEach(function (t, i) {
          var btn = KP.h('button', { class: 'bstube' + (i === sel ? ' is-sel' : ''), type: 'button', 'data-bs-tube': String(i), 'aria-label': KP.t('bs_tubeAria', { n: i + 1, c: t.length }) });
          var inner = KP.h('div', { class: 'bstube__in' });
          for (var b = 0; b < cap; b++) {
            var li = cap - 1 - b;
            var ball = KP.h('span', { class: 'bsball' + (li < t.length ? '' : ' bsball--empty') });
            if (li < t.length) ball.style.background = PALETTE[t[li] % PALETTE.length];
            inner.appendChild(ball);
          }
          btn.appendChild(inner);
          btn.addEventListener('click', (function (ix) { return function () { tap(ix); }; })(i));
          row.appendChild(btn);
        });
        KP.logic.ballsort.live = { tubes: tubes, moves: moves, over: over };
      }
      function tap(i) {
        if (over) return;
        if (sel < 0) {
          if (!tubes[i].length) return;
          sel = i; if (KP.sfx) KP.sfx.play('click'); paint(); return;
        }
        if (sel === i) { sel = -1; paint(); return; }
        var snap = clone(tubes), from = sel, to = i;
        var n = pour(tubes, from, to, cap);
        if (!n) {
          if (KP.sfx) KP.sfx.play('bad');
          var el = row.querySelector('[data-bs-tube="' + i + '"]');
          if (el) { el.classList.add('is-shake'); }
          sel = -1; paint(); return;
        }
        undoStack.push(snap); moves++; sel = -1;
        if (KP.sfx) KP.sfx.play('tile');
        if (isSolved(tubes)) { win(); return; }
        paint();
      }
      function undo() {
        if (over || !undoStack.length) return;
        tubes = undoStack.pop(); sel = -1; if (KP.sfx) KP.sfx.play('flip'); paint();
      }
      function win() {
        if (over) return;
        over = true;
        if (KP.sfx) KP.sfx.play('win');
        status.textContent = KP.t('bs_win');
        if (KP.act && KP.act.show) KP.act.show('🔮', KP.t('bs_win'), { sfx: 'win', speak: KP.t('bs_winSpeak') });
        holder.appendChild(ctx.clearStage({ title: KP.t('bs_win'), sub: KP.t('bs_winSub', { m: moves, c: cfg.colors }), stars: '★★★' }));
        paint();
      }
      paint();
    }
  });
})();
