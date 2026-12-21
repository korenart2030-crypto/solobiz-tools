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
      var hits = 0, miss = 0, over = false, active = -1, timers = [], spawnTimer = null, upTimer = null, clock = null, timeLeft = 20;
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
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('rw_hint'), 'btn--gold', { 'data-rw-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; timers.forEach(clearTimeout); clearInterval(spawnTimer); clearInterval(clock); });

      function accuracy() { return Math.round(hits * 100 / Math.max(1, hits + miss)); }
      function paint() {
        chip.textContent = KP.t('rw_chip', { p: accuracy(), h: hits, t: cfg.target });
        for (var i = 0; i < 9; i++) { cells[i].textContent = active === i ? '🐹' : ''; cells[i].className = 'v6cell' + (active === i ? ' is-hit' : ''); }
        KP.logic.rhythmwhack.live = { hits: hits, miss: miss, accuracy: accuracy(), active: active, timeLeft: timeLeft, over: over };
      }
      function finish(win) {
        over = true; clearInterval(spawnTimer); clearInterval(clock);
        if (win) { status.textContent = KP.t('rw_win'); KP.v6.win(holder, ctx, { title: KP.t('rw_win'), subKey: 'rw_winSub', vars: { p: accuracy(), h: hits }, speak: KP.t('rw_win') }); }
        else { status.textContent = KP.t('v6_loseTitle'); KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'rw_loseSub', vars: { p: accuracy() } }); }
        paint();
      }
      function pop() {
        if (over) return;
        active = Math.floor(rnd() * 9); paint(); KP.v6.sfx('click');
        upTimer = setTimeout(function () { if (over) return; if (active >= 0) { miss++; active = -1; paint(); } }, cfg.up);
      }
      function whack(ix) {
        if (over) return;
        if (ix === active) { hits++; active = -1; KP.v6.sfx('gogo'); paint(); if (hits >= cfg.target) finish(true); }
        else { miss++; KP.v6.sfx('tile'); paint(); }
      }
      function hint() {
        if (over) return;
        hits += 3; KP.v6.sfx('gogo'); KP.v6.setMsg(msg, '+3');
        if (hits >= cfg.target) { finish(true); return; }
        paint();
      }
      paint();
      spawnTimer = setInterval(pop, 620);
      clock = setInterval(function () {
        if (over) return; timeLeft--; paint();
        if (timeLeft <= 0) finish(false);
      }, 1000);
      pop();
    }
  });
})();
