/* GAMEOK 5탄(pack2) — 스파이더 솔리테어 (1~2무늬 · 10열 · K→A 완성 세트 제거 · 15단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var SUITS = ['\u2660', '\u2665', '\u2666', '\u2663'];
  var RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  function isRed(c) { return c.s === 1 || c.s === 2; }
  function cardName(c) { return RANKS[c.r] + ' of ' + ['Spades', 'Hearts', 'Diamonds', 'Clubs'][c.s]; }
  var STAGE_SEEDS = [8101, 8102, 8103, 8104, 8105, 8106, 8107, 8108, 8201, 8202, 8203, 8204, 8205, 8206, 8207, 8208];
  var STAGES = [];
  for (var i = 0; i < 15; i++) STAGES.push({ n: i, suits: i < 8 ? 1 : 2, seed: STAGE_SEEDS[i] });
  function makeDeal(seed, suits) {
    var deck = [], copies = suits === 1 ? 8 : 4;
    for (var s = 0; s < suits; s++) for (var cp = 0; cp < copies; cp++) for (var r = 0; r < 13; r++) deck.push({ s: s, r: r, up: false });
    KP.shuffle(deck, KP.rng((seed || 1) >>> 0));
    var cols = [], idx = 0;
    for (var col = 0; col < 10; col++) {
      var n = col < 4 ? 6 : 5, pile = [];
      for (var k = 0; k < n; k++) { var c = deck[idx++]; c.up = (k === n - 1); pile.push(c); }
      cols.push(pile);
    }
    var stock = deck.slice(idx).map(function (c2) { return { s: c2.s, r: c2.r, up: false }; });
    return { cols: cols, stock: stock, completed: 0, moves: 0, suits: suits, deals: Math.floor(stock.length / 10) };
  }
  function clone(st) {
    return { cols: st.cols.map(function (p) { return p.map(function (c) { return { s: c.s, r: c.r, up: c.up }; }); }),
      stock: st.stock.map(function (c) { return { s: c.s, r: c.r, up: false }; }), completed: st.completed, moves: st.moves, suits: st.suits, deals: st.deals };
  }
  function validRun(st, col, idx) {
    var p = st.cols[col]; if (idx < 0 || idx >= p.length) return false;
    for (var i = idx; i < p.length; i++) {
      if (!p[i].up) return false;
      if (i > idx) { if (p[i].s !== p[i - 1].s) return false; if (p[i].r !== p[i - 1].r - 1) return false; }
    }
    return true;
  }
  function canDrop(st, c, col) {
    var p = st.cols[col];
    if (!p.length) return true;
    var top = p[p.length - 1];
    return top.up && top.r === c.r + 1;
  }
  function checkComplete(st) {
    var n = 0;
    for (var col = 0; col < 10; col++) {
      var p = st.cols[col];
      if (p.length < 13) continue;
      var ok = true, base = p.length - 13;
      for (var i = 0; i < 13; i++) {
        if (!p[base + i].up || p[base + i].r !== 12 - i || p[base + i].s !== p[base].s) { ok = false; break; }
      }
      if (ok) {
        p.splice(base, 13); st.completed++; n++;
        if (p.length && !p[p.length - 1].up) p[p.length - 1].up = true;
      }
    }
    return n;
  }
  function moveRun(st, fromCol, idx, toCol) {
    if (fromCol === toCol || !validRun(st, fromCol, idx)) return false;
    var p = st.cols[fromCol], run = p.slice(idx);
    if (!canDrop(st, run[0], toCol)) return false;
    /* 빈 열로는 통째 이동도 허용(정통 스파이더 편의) */
    st.cols[fromCol] = p.slice(0, idx);
    if (st.cols[fromCol].length && !st.cols[fromCol][st.cols[fromCol].length - 1].up) st.cols[fromCol][st.cols[fromCol].length - 1].up = true;
    for (var i = 0; i < run.length; i++) st.cols[toCol].push(run[i]);
    st.moves++;
    var got = checkComplete(st);
    return { ok: true, completed: got };
  }
  function dealStock(st) {
    if (!st.stock.length) return { ok: false, why: 'nostock' };
    for (var c = 0; c < 10; c++) if (!st.cols[c].length) return { ok: false, why: 'emptycol' };
    for (var i = 0; i < 10; i++) { var card = st.stock.pop(); card.up = true; st.cols[i].push(card); }
    st.moves++; st.deals = Math.floor(st.stock.length / 10);
    var got = checkComplete(st);
    return { ok: true, completed: got };
  }
  function isWin(st) { return st.completed >= 8; }
  KP.logic = KP.logic || {};
  KP.logic.spider = { STAGES: STAGES, STAGE_SEEDS: STAGE_SEEDS, makeDeal: makeDeal, clone: clone, validRun: validRun, canDrop: canDrop, checkComplete: checkComplete, moveRun: moveRun, dealStock: dealStock, isWin: isWin, cardName: cardName, isRed: isRed };

  function cardEl(c, attrs, cls) {
    var el = KP.h('button', Object.assign({ type: 'button', class: 'solcard ' + (c.up ? 'solcard--up ' + (isRed(c) ? 'solcard--red' : 'solcard--black') : 'solcard--back') + (cls ? ' ' + cls : '') }, attrs || {}));
    if (c.up) {
      el.innerHTML = (KP.art && KP.art.playingCard) ? KP.art.playingCard(c.r, c.s) : (RANKS[c.r] + SUITS[c.s]);
      el.setAttribute('aria-label', cardName(c));
    } else {
      el.innerHTML = (KP.art && KP.art.cardBack) ? KP.art.cardBack() : '';
      el.setAttribute('aria-label', KP.t('sp_back'));
    }
    return el;
  }

  KP.register('spider', {
    titleKey: 'g_spider',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage];
      var st = makeDeal(cfg.seed, cfg.suits), sel = null, over = false, hist = [], dealAnim = true;
      var status = KP.h('div', { class: 'statusbar', 'data-sp-status': '1', 'aria-live': 'polite' });
      var bar = KP.h('div', { class: 'sp-top' });
      var chip = KP.h('div', { class: 'v5chip', 'data-sp-chip': '1' });
      var stockBtn = KP.h('button', { class: 'btn btn--primary sp-stock', type: 'button', 'data-sp-stock': '1', onclick: function () { deal(); } });
      bar.appendChild(chip); bar.appendChild(stockBtn);
      var tab = KP.h('div', { class: 'sp-tab', 'data-sp-tab': '1' });
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-sp-undo': '1', onclick: function () { undo(); }, text: KP.t('undo') }),
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(bar); root.appendChild(tab); root.appendChild(ctrls); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() {
        chip.textContent = KP.t('sp_chip', { c: st.completed, d: Math.floor(st.stock.length / 10), m: st.moves, s: cfg.suits });
        stockBtn.textContent = '🂠 ' + KP.t('sp_dealBtn', { n: Math.floor(st.stock.length / 10) });
        stockBtn.disabled = over || !st.stock.length;
        if (!over) status.textContent = sel ? KP.t('sp_selected') : KP.t('sp_status', { s: cfg.suits });
        KP.clear(tab);
        for (var col = 0; col < 10; col++) {
          var pile = st.cols[col];
          var colEl = KP.h('div', { class: 'sp-col', 'data-sp-col': String(col) });
          if (!pile.length) colEl.appendChild(KP.h('span', { class: 'sp-col__empty', text: '＋' }));
          for (var k = 0; k < pile.length; k++) {
            var c = pile[k];
            var isSel = sel && sel.col === col && k >= sel.idx;
            var el = cardEl(c, { 'data-sp-card': col + '-' + k, 'data-sp-col': String(col), 'data-sp-idx': String(k) }, isSel ? 'is-sel' : '');
            if (!c.up) { el.disabled = true; el.tabIndex = -1; }
            if (k > 0) el.style.marginTop = '-72%';
            el.addEventListener('click', (function (cl, ix) { return function (ev) { ev.stopPropagation(); tapCard(cl, ix); }; })(col, k));
            colEl.appendChild(el);
          }
          colEl.addEventListener('click', (function (cl) { return function () { tapCol(cl); }; })(col));
          tab.appendChild(colEl);
        }
        if (dealAnim) {
          var dcs = root.querySelectorAll('.solcard');
          for (var dz = 0; dz < dcs.length; dz++) { dcs[dz].classList.add('is-deal'); dcs[dz].style.setProperty('--d', Math.min(dz, 16) * 24 + 'ms'); }
          dealAnim = false;
          if (KP.sfx) KP.sfx.play('shuffle');
        }
        KP.logic.spider.live = { st: st, sel: sel, over: over };
      }
      function after() {
        if (isWin(st)) {
          over = true;
          if (KP.sfx) KP.sfx.play('win');
          status.textContent = KP.t('sp_win');
          if (KP.act && KP.act.show) KP.act.show('🕷️', KP.t('sp_win'), { sfx: 'win', speak: KP.t('sp_winSpeak') });
          holder.appendChild(ctx.clearStage({ title: KP.t('sp_win'), sub: KP.t('sp_winSub', { m: st.moves }), stars: '★★★' }));
        } else if (checkComplete(st)) { /* handled in move */ }
        paint();
      }
      function tapCard(col, idx) {
        if (over) return;
        if (sel) {
          if (sel.col === col) { sel = null; paint(); return; }
          doMove(col);
          return;
        }
        if (!validRun(st, col, idx)) {
          if (KP.sfx) KP.sfx.play('bad');
          status.textContent = KP.t('sp_badRun');
          return;
        }
        sel = { col: col, idx: idx };
        if (KP.sfx) KP.sfx.play('click');
        paint();
      }
      function tapCol(col) {
        if (over || !sel) return;
        doMove(col);
      }
      function doMove(toCol) {
        var snap = JSON.stringify(st);
        var r = moveRun(st, sel.col, sel.idx, toCol);
        if (!r) { if (KP.sfx) KP.sfx.play('bad'); status.textContent = KP.t('sp_badMove'); return; }
        hist.push(snap); sel = null;
        if (KP.sfx) KP.sfx.play(r.completed ? 'gogo' : 'card');
        if (r.completed) KP.act.show('🕷️', KP.t('sp_setDone', { c: st.completed }), { sfx: 'gogo', speak: KP.t('sp_setDoneSpeak'), ms: 950 });
        after();
      }
      function deal() {
        if (over) return;
        var snap = JSON.stringify(st);
        var r = dealStock(st);
        if (!r.ok) {
          if (KP.sfx) KP.sfx.play('bad');
          status.textContent = r.why === 'emptycol' ? KP.t('sp_needFill') : KP.t('sp_noStock');
          return;
        }
        hist.push(snap); sel = null;
        if (KP.sfx) KP.sfx.play('card');
        if (r.completed) KP.act.show('🕷️', KP.t('sp_setDone', { c: st.completed }), { sfx: 'gogo', speak: KP.t('sp_setDoneSpeak'), ms: 950 });
        after();
      }
      function undo() {
        if (over || !hist.length) return;
        var o = JSON.parse(hist.pop());
        st.cols = o.cols; st.stock = o.stock; st.completed = o.completed; st.moves = o.moves; st.deals = o.deals; sel = null;
        if (KP.sfx) KP.sfx.play('flip');
        paint();
      }
      paint();
    }
  });
})();
