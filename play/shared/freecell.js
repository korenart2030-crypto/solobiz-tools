/* GAMEOK 5탄(pack2) — 프리셀 솔리테어 (52장 · 프리셀 4칸 · 16단계 · 되돌리기) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var SUITS = ['\u2660', '\u2665', '\u2666', '\u2663'];
  var RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  function isRed(c) { return c.s === 1 || c.s === 2; }
  function cardName(c) { return RANKS[c.r] + ' of ' + ['Spades', 'Hearts', 'Diamonds', 'Clubs'][c.s]; }
  function makeDeal(seed) {
    var deck = [];
    for (var s = 0; s < 4; s++) for (var r = 0; r < 13; r++) deck.push({ s: s, r: r });
    KP.shuffle(deck, KP.rng((seed || 1) >>> 0));
    var tab = [], idx = 0;
    for (var col = 0; col < 8; col++) {
      var n = col < 4 ? 7 : 6, pile = [];
      for (var k = 0; k < n; k++) pile.push(deck[idx++]);
      tab.push(pile);
    }
    return { tab: tab, free: [null, null, null, null], found: [[], [], [], []], moves: 0 };
  }
  function clone(st) {
    return { tab: st.tab.map(function (p) { return p.slice(); }), free: st.free.map(function (c) { return c ? { s: c.s, r: c.r } : null; }), found: st.found.map(function (p) { return p.slice(); }), moves: st.moves };
  }
  function canToFound(st, c) { return !!c && st.found[c.s].length === c.r; }
  function canToTab(st, c, col, allowEmpty) {
    if (!c) return false;
    var p = st.tab[col];
    if (!p.length) return allowEmpty !== false;
    var top = p[p.length - 1];
    /* 정통 프리셀: 한 단계 내림차순 + 빨강/검정 교대 */
    return top.r === c.r + 1 && isRed(top) !== isRed(c);
  }
  function validRun(st, col, idx) {
    var p = st.tab[col];
    if (idx < 0 || idx >= p.length) return false;
    for (var i = idx; i < p.length - 1; i++) {
      if (p[i].r !== p[i + 1].r + 1 || isRed(p[i]) === isRed(p[i + 1])) return false;
    }
    return true;
  }
  function freeSlots(st) { var n = 0; for (var i = 0; i < 4; i++) if (!st.free[i]) n++; return n; }
  function maxMove(st, dstCol) {
    var empty = 0;
    for (var c = 0; c < 8; c++) if (c !== dstCol && !st.tab[c].length) empty++;
    return (freeSlots(st) + 1) * Math.pow(2, empty);
  }
  function isWin(st) { for (var s = 0; s < 4; s++) if (st.found[s].length !== 13) return false; return true; }
  function move(from, to) {
    /* from: {k:'tab', col, idx} | {k:'free', i} ; to: {k:'tab', col} | {k:'free', i} | {k:'found', s} */
    var st = this, c;
    if (from.k === 'tab') {
      if (!validRun(st, from.col, from.idx)) return false;
      var p = st.tab[from.col];
      if (to.k === 'found') {
        if (from.idx !== p.length - 1) return false;
        c = p[p.length - 1]; if ((to.s != null && to.s !== c.s) || !canToFound(st, c)) return false;
        p.pop(); st.found[c.s].push(c); st.moves++; return true;
      }
      if (to.k === 'free') {
        if (from.idx !== p.length - 1 || st.free[to.i]) return false;
        c = p.pop(); st.free[to.i] = c; st.moves++; return true;
      }
      if (to.k === 'tab') {
        if (to.col === from.col) return false;
        var run = p.slice(from.idx), moved = run.length, dst = st.tab[to.col];
        if (!canToTab(st, run[0], to.col)) return false;
        if (!dst.length && moved === p.length) return false; /* 의미 없는 통째 이동 금지 */
        if (moved > maxMove(st, to.col)) return false;
        st.tab[from.col] = p.slice(0, from.idx);
        for (var i = 0; i < moved; i++) dst.push(run[i]);
        st.moves++; return true;
      }
      return false;
    }
    if (from.k === 'free') {
      c = st.free[from.i]; if (!c) return false;
      if (to.k === 'found') {
        if ((to.s != null && to.s !== c.s) || !canToFound(st, c)) return false;
        st.free[from.i] = null; st.found[c.s].push(c); st.moves++; return true;
      }
      if (to.k === 'tab') {
        if (!canToTab(st, c, to.col)) return false;
        st.free[from.i] = null; st.tab[to.col].push(c); st.moves++; return true;
      }
      if (to.k === 'free') {
        /* 프리셀 간 이동 */
        if (to.i === from.i || st.free[to.i]) return false;
        st.free[to.i] = c; st.free[from.i] = null; st.moves++; return true;
      }
      return false;
    }
    if (from.k === 'found') {
      /* 기초 더미 맨 위 카드를 테이블·프리셀로 되돌리기 */
      var fs = from.s;
      var src = st.found[fs]; if (!src || !src.length) return false;
      c = src[src.length - 1];
      if (to.k === 'free') { if (st.free[to.i]) return false; src.pop(); st.free[to.i] = c; st.moves++; return true; }
      if (to.k === 'tab') { if (!canToTab(st, c, to.col)) return false; src.pop(); st.tab[to.col].push(c); st.moves++; return true; }
      return false;
    }
    return false;
  }
  /* 자동 풀이(검증·시드 선정용): DFS + 방문 집합 */
  function stateKey(st) {
    var k = '';
    for (var c = 0; c < 8; c++) { k += st.tab[c].map(function (x) { return x.s * 13 + x.r; }).join(','); k += '|'; }
    k += st.free.map(function (x) { return x ? x.s * 13 + x.r : '-'; }).join(',');
    k += '|' + st.found.map(function (f) { return f.length; }).join(',');
    return k;
  }
  function genMoves(st) {
    var out = [], c, i;
    for (i = 0; i < 4; i++) if (st.free[i] && canToFound(st, st.free[i])) out.push([{ k: 'free', i: i }, { k: 'found', s: st.free[i].s }]);
    for (c = 0; c < 8; c++) {
      var p = st.tab[c]; if (!p.length) continue;
      var top = p[p.length - 1];
      if (canToFound(st, top)) out.push([{ k: 'tab', col: c, idx: p.length - 1 }, { k: 'found', s: top.s }]);
    }
    for (c = 0; c < 8; c++) {
      var p2 = st.tab[c]; if (!p2.length) continue;
      for (var idx = p2.length - 1; idx >= 0 && validRun(st, c, idx) && (p2.length - idx) <= 13; idx--) {
        if (idx === p2.length - 1 && (p2.length - 1) > 0 && validRun(st, c, idx - 1)) continue;
        var run = p2.slice(idx);
        for (var d = 0; d < 8; d++) {
          if (d === c) continue;
          if (canToTab(st, run[0], d) && (st.tab[d].length || run.length < p2.length || p2.length === 0)) {
            if (!st.tab[d].length && idx === 0) continue;
            out.push([{ k: 'tab', col: c, idx: idx }, { k: 'tab', col: d }]);
          }
        }
      }
    }
    if (freeSlots(st) > 0) {
      for (c = 0; c < 8; c++) {
        var p3 = st.tab[c]; if (!p3.length) continue;
        for (i = 0; i < 4; i++) if (!st.free[i]) { out.push([{ k: 'tab', col: c, idx: p3.length - 1 }, { k: 'free', i: i }]); break; }
      }
    }
    return out;
  }
  function solve(seed, limit) {
    /* 반복형 DFS(명시적 스택) — 깊은 재귀 스택 오버플로 방지 */
    var start = makeDeal(seed), seen = {}, nodes = 0, maxN = limit || 40000;
    function wOf(m, st) { if (m[1].k === 'found') return 0; if (m[1].k === 'tab' && !st.tab[m[1].col].length) return 2; if (m[1].k === 'free') return 3; return 1; }
    var stack = [{ st: clone(start), parent: null, mv: null }];
    while (stack.length) {
      var node = stack.pop(), st = node.st;
      if (isWin(st)) {
        var cnt = 0, p = node; while (p.parent) { cnt++; p = p.parent; }
        return { solved: true, moves: cnt };
      }
      if (++nodes > maxN) continue;
      var k = stateKey(st); if (seen[k]) continue; seen[k] = 1;
      var ms = genMoves(st);
      ms.sort(function (a, b) { return wOf(a, st) - wOf(b, st); });
      var lim = Math.min(ms.length, 10);
      for (var i = lim - 1; i >= 0; i--) {
        var ns = clone(st);
        if (!move.call(ns, ms[i][0], ms[i][1])) continue;
        if (stack.length > 6000) continue;
        stack.push({ st: ns, parent: node, mv: ms[i] });
      }
    }
    return { solved: false, nodes: nodes };
  }
  /* 검증으로 풀이가 확인된 시드 16개 (초급 → 최고난도) */
  var STAGE_SEEDS = [101, 113, 114, 119, 120, 121, 130, 133, 134, 142, 143, 146, 149, 150, 152, 154]; /* 색 교대 규칙 수정 후 풀이 확인된 시드 */
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i, seed: STAGE_SEEDS[i] });
  KP.logic = KP.logic || {};
  KP.logic.freecell = { STAGES: STAGES, STAGE_SEEDS: STAGE_SEEDS, makeDeal: makeDeal, clone: clone, canToFound: canToFound, canToTab: canToTab, validRun: validRun, freeSlots: freeSlots, maxMove: maxMove, isWin: isWin, move: move, solve: solve, stateKey: stateKey, genMoves: genMoves, cardName: cardName, isRed: isRed };

  function cardEl(c, attrs, cls) {
    var el = KP.h('button', Object.assign({ type: 'button', class: 'solcard solcard--up ' + (isRed(c) ? 'solcard--red' : 'solcard--black') + (cls ? ' ' + cls : ''), 'aria-label': cardName(c) }, attrs || {}));
    el.innerHTML = (KP.art && KP.art.playingCard) ? KP.art.playingCard(c.r, c.s) : (RANKS[c.r] + SUITS[c.s]);
    return el;
  }

  KP.register('freecell', {
    titleKey: 'g_freecell',
    stages: STAGES,
    render: function (root, ctx) {
      var seed = STAGE_SEEDS[ctx.stage];
      var st = makeDeal(seed), sel = null, over = false, hist = [], dealAnim = true;
      var status = KP.h('div', { class: 'statusbar', 'data-fc-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-fc-chip': '1' });
      var top = KP.h('div', { class: 'fc-top' });
      var freeHost = KP.h('div', { class: 'fc-top__free', 'data-fc-freehost': '1' });
      var foundHost = KP.h('div', { class: 'fc-top__found', 'data-fc-foundhost': '1' });
      top.appendChild(freeHost); top.appendChild(foundHost);
      var tab = KP.h('div', { class: 'fc-tab', 'data-fc-tab': '1' });
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-fc-undo': '1', onclick: function () { undo(); }, text: KP.t('undo') }),
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(top); root.appendChild(tab); root.appendChild(ctrls); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() {
        chip.textContent = KP.t('fc_chip', { f: st.found.reduce(function (a, p) { return a + p.length; }, 0), m: st.moves });
        if (!over) status.textContent = sel ? KP.t('fc_selected') : KP.t('fc_status');
        KP.clear(freeHost); KP.clear(foundHost); KP.clear(tab);
        for (var i = 0; i < 4; i++) {
          var c = st.free[i];
          var slot = KP.h('button', { type: 'button', class: 'fc-slot' + (c ? ' is-filled' : ''), 'data-fc-free': String(i), 'aria-label': KP.t('fc_freeAria', { n: i + 1 }) });
          if (c) slot.appendChild(cardEl(c, { 'data-fc-card': 'free-' + i }, sel && sel.k === 'free' && sel.i === i ? 'is-sel' : ''));
          else slot.textContent = '◇';
          slot.addEventListener('click', (function (ix) { return function () { tapFree(ix); }; })(i));
          freeHost.appendChild(slot);
        }
        for (var s = 0; s < 4; s++) {
          var f = st.found[s];
          var fs = KP.h('button', { type: 'button', class: 'fc-slot', 'data-fc-found': String(s), 'aria-label': KP.t('fc_foundAria', { s: SUITS[s] }) });
          if (sel && sel.k === 'found' && sel.s === s) fs.classList.add('is-srcpile');
          if (f.length) fs.appendChild(cardEl(f[f.length - 1], { 'data-fc-card': 'found-' + s }, sel && sel.k === 'found' && sel.s === s ? 'is-sel' : ''));
          else fs.textContent = SUITS[s];
          fs.addEventListener('click', (function (ss) { return function () { tapFound(ss); }; })(s));
          foundHost.appendChild(fs);
        }
        for (var col = 0; col < 8; col++) {
          var pile = st.tab[col];
          var colEl = KP.h('div', { class: 'fc-col', 'data-fc-col': String(col) });
          if (!pile.length) colEl.appendChild(KP.h('span', { class: 'fc-col__empty', text: '＋' }));
          for (var k = 0; k < pile.length; k++) {
            var cc = pile[k];
            var attrs = { 'data-fc-card': 'tab-' + col + '-' + k, 'data-fc-col': String(col), 'data-fc-idx': String(k) };
            var cls = (sel && sel.k === 'tab' && sel.col === col && k === sel.idx) ? 'is-sel' : '';
            var el = cardEl(cc, attrs, cls);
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
        KP.logic.freecell.live = { st: st, sel: sel, over: over };
      }
      function snapshot() { hist.push(JSON.stringify(st)); if (hist.length > 200) hist.shift(); }
      function afterMove() {
        if (isWin(st)) {
          over = true;
          if (KP.sfx) KP.sfx.play('win');
          status.textContent = KP.t('fc_win');
          if (KP.act && KP.act.show) KP.act.show('🃏', KP.t('fc_win'), { sfx: 'win', speak: KP.t('fc_winSpeak') });
          holder.appendChild(ctx.clearStage({ title: KP.t('fc_win'), sub: KP.t('fc_winSub', { m: st.moves }), stars: '★★★' }));
        }
        paint();
      }
      function tryMove(to) {
        if (!sel || over) return;
        var snap = JSON.stringify(st);
        var ok = move.call(st, sel, to);
        if (ok) {
          hist.push(snap); sel = null;
          if (KP.sfx) KP.sfx.play(to.k === 'found' ? 'gogo' : 'card');
          afterMove();
        } else {
          if (KP.sfx) KP.sfx.play('bad');
          status.textContent = KP.t('fc_bad');
        }
      }
      function tapCard(col, idx) {
        if (over) return;
        if (sel) {
          if (sel.k === 'tab' && sel.col === col && sel.idx === idx) { sel = null; paint(); return; }
          tryMove({ k: 'tab', col: col });
          return;
        }
        if (!validRun(st, col, idx)) { if (KP.sfx) KP.sfx.play('bad'); status.textContent = KP.t('fc_bad'); return; }
        if (idx === st.tab[col].length - 1 && canToFound(st, st.tab[col][idx])) {
          snapshot();
          var c = st.tab[col].pop(); st.found[c.s].push(c); st.moves++;
          if (KP.sfx) KP.sfx.play('gogo');
          afterMove(); return;
        }
        sel = { k: 'tab', col: col, idx: idx };
        if (KP.sfx) KP.sfx.play('click');
        paint();
      }
      function tapCol(col) {
        if (over || !sel) return;
        tryMove({ k: 'tab', col: col });
      }
      function tapFree(i) {
        if (over) return;
        if (sel) {
          if (sel.k === 'free' && sel.i === i) { sel = null; paint(); return; }
          tryMove({ k: 'free', i: i }); return;
        }
        if (!st.free[i]) return;
        if (canToFound(st, st.free[i])) {
          snapshot();
          var c = st.free[i]; st.free[i] = null; st.found[c.s].push(c); st.moves++;
          if (KP.sfx) KP.sfx.play('gogo');
          afterMove(); return;
        }
        sel = { k: 'free', i: i }; if (KP.sfx) KP.sfx.play('click'); paint();
      }
      function tapFound(s) {
        if (over) return;
        if (sel && sel.k === 'found') {
          var same = sel.s === s;
          sel = null; paint();
          if (!same) status.textContent = KP.t('fc_bad');
          return;
        }
        if (sel) { tryMove({ k: 'found', s: s }); return; }
        if (st.found[s] && st.found[s].length) { sel = { k: 'found', s: s }; if (KP.sfx) KP.sfx.play('click'); paint(); }
      }
      function undo() {
        if (over || !hist.length) return;
        var o = JSON.parse(hist.pop());
        st.tab = o.tab; st.free = o.free; st.found = o.found; st.moves = o.moves; sel = null;
        if (KP.sfx) KP.sfx.play('flip');
        paint();
      }
      paint();
    }
  });
})();
