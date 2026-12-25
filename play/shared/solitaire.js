/* GAMEOK — Klondike Solitaire (52장 · 1장/3장 뽑기 · 큰 카드 · Undo · Hint · 자체 SVG/텍스트 카드) 2026-12-21
   · KP.data.solitaire.ui */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var D = KP.data.solitaire || { ui: {} };
  var UI = D.ui || {};
  function L(k) { return UI[k] != null ? UI[k] : k; }
  function Lf(k, vars) { var s = L(k); if (vars) for (var x in vars) s = s.split('{' + x + '}').join(vars[x]); return s; }

  var SUITS = ['\u2660', '\u2665', '\u2666', '\u2663'];
  var SUIT_NAMES = ['Spades', 'Hearts', 'Diamonds', 'Clubs'];
  var RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  function isRed(c) { return c.s === 1 || c.s === 2; }
  function cardText(c) { return RANKS[c.r] + SUITS[c.s]; }
  var korean = (KP.lang || window.KP_LANG || document.documentElement.lang).split('-')[0] === 'ko';
  var suitsKo = ['스페이드', '하트', '다이아몬드', '클로버'];
  var ranksKo = ['에이스', '2', '3', '4', '5', '6', '7', '8', '9', '10', '잭', '퀸', '킹'];
  function cardName(c) {
    if (korean) return suitsKo[c.s] + ' ' + ranksKo[c.r] + ' 카드';
    return RANKS[c.r] + ' of ' + SUIT_NAMES[c.s];
  }

  function makeDeal(seed, draw) {
    var deck = [];
    for (var s = 0; s < 4; s++) for (var r = 0; r < 13; r++) deck.push({ s: s, r: r, up: false });
    KP.shuffle(deck, KP.rng((seed || 1) >>> 0));
    var tab = [], idx = 0, i, j;
    for (i = 0; i < 7; i++) {
      var pile = [];
      for (j = 0; j <= i; j++) { var c = deck[idx++]; c.up = (j === i); pile.push(c); }
      tab.push(pile);
    }
    var stock = deck.slice(idx);
    stock.forEach(function (c2) { c2.up = false; });
    return { tab: tab, stock: stock, waste: [], found: [[], [], [], []], draw: draw || 1, moves: 0, hist: [] };
  }
  function snap(st) {
    return JSON.stringify({ tab: st.tab, stock: st.stock, waste: st.waste, found: st.found, draw: st.draw, moves: st.moves });
  }
  function restore(st, s) {
    var o = JSON.parse(s);
    st.tab = o.tab; st.stock = o.stock; st.waste = o.waste; st.found = o.found; st.draw = o.draw; st.moves = o.moves;
  }
  function pushHist(st) { st.hist.push(snap(st)); if (st.hist.length > 120) st.hist.shift(); }
  function canToFoundation(st, c) { return c && st.found[c.s].length === c.r; }
  function canToTab(st, c, pileIdx) {
    if (!c) return false;
    var p = st.tab[pileIdx];
    if (!p.length) return c.r === 12;
    var t = p[p.length - 1];
    return t.up && t.r === c.r + 1 && isRed(t) !== isRed(c);
  }
  function validRunFrom(st, pileIdx, cardIdx) {
    var p = st.tab[pileIdx];
    if (cardIdx < 0 || cardIdx >= p.length) return false;
    for (var i = cardIdx; i < p.length; i++) {
      if (!p[i].up) return false;
      if (i > cardIdx) {
        if (p[i].r !== p[i - 1].r - 1) return false;
        if (isRed(p[i]) === isRed(p[i - 1])) return false;
      }
    }
    return true;
  }
  function drawStock(st) {
    if (st.stock.length) {
      pushHist(st);
      var n = Math.min(st.draw, st.stock.length), k;
      for (k = 0; k < n; k++) { var c = st.stock.pop(); c.up = true; st.waste.push(c); }
      st.moves++;
      return { type: 'draw', n: n };
    }
    if (st.waste.length) {
      pushHist(st);
      var w = st.waste; st.waste = [];
      st.stock = w.reverse().map(function (c2) { return { s: c2.s, r: c2.r, up: false }; });
      st.moves++;
      return { type: 'recycle' };
    }
    return null;
  }
  function moveToFoundation(st, from) {
    var c;
    if (from.k === 'waste') c = st.waste[st.waste.length - 1];
    else c = st.tab[from.i][st.tab[from.i].length - 1];
    if (!c || !canToFoundation(st, c)) return false;
    pushHist(st);
    if (from.k === 'waste') st.waste.pop(); else { st.tab[from.i].pop(); var p = st.tab[from.i]; if (p.length) p[p.length - 1].up = true; }
    c.up = true; st.found[c.s].push(c); st.moves++;
    return true;
  }
  function moveRun(st, fromPile, cardIdx, toPile) {
    if (fromPile === toPile) return false;
    if (!validRunFrom(st, fromPile, cardIdx)) return false;
    var c = st.tab[fromPile][cardIdx];
    if (!canToTab(st, c, toPile)) return false;
    pushHist(st);
    var moving = st.tab[fromPile].splice(cardIdx);
    moving.forEach(function (x) { x.up = true; st.tab[toPile].push(x); });
    var p = st.tab[fromPile];
    if (p.length) p[p.length - 1].up = true;
    st.moves++;
    return true;
  }
  function isWin(st) { return st.found[0].length === 13 && st.found[1].length === 13 && st.found[2].length === 13 && st.found[3].length === 13; }
  function homeCount(st) { return st.found[0].length + st.found[1].length + st.found[2].length + st.found[3].length; }
  function allFaceUp(st) {
    for (var i = 0; i < 7; i++) for (var j = 0; j < st.tab[i].length; j++) if (!st.tab[i][j].up) return false;
    return true;
  }
  function findHint(st) {
    var i, j;
    /* 1) foundation moves (tableau tops first, then waste) */
    for (i = 0; i < 7; i++) {
      var p = st.tab[i]; if (!p.length) continue;
      var t = p[p.length - 1];
      if (t.up && canToFoundation(st, t)) return { type: 'foundation', from: { k: 'tab', i: i }, to: { k: 'found', s: t.s }, card: t };
    }
    if (st.waste.length) {
      var w = st.waste[st.waste.length - 1];
      if (canToFoundation(st, w)) return { type: 'foundation', from: { k: 'waste' }, to: { k: 'found', s: w.s }, card: w };
    }
    /* 2) reveal moves: tab → tab that uncover a face-down card */
    var best = null, fallback = null;
    for (i = 0; i < 7; i++) {
      var pi = st.tab[i];
      for (j = 0; j < pi.length; j++) {
        if (!pi[j].up) continue;
        if (!validRunFrom(st, i, j)) continue;
        var card = pi[j];
        var reveals = j > 0 && !pi[j - 1].up;
        for (var d = 0; d < 7; d++) {
          if (d === i) continue;
          if (!canToTab(st, card, d)) continue;
          var emptyDest = st.tab[d].length === 0;
          if (emptyDest && j === 0) continue;            /* moving whole pile to empty column: pointless */
          var cand = { type: 'tableau', from: { k: 'tab', i: i, idx: j }, to: { k: 'tab', i: d }, card: card };
          if (reveals) { if (!best) best = cand; }
          else if (!emptyDest && !fallback) fallback = cand;
        }
      }
    }
    if (best) return best;
    /* 3) waste → tableau (top waste card) */
    if (st.waste.length) {
      var wt = st.waste[st.waste.length - 1];
      for (var dd = 0; dd < 7; dd++) {
        if (canToTab(st, wt, dd)) return { type: 'tableau', from: { k: 'waste' }, to: { k: 'tab', i: dd }, card: wt };
      }
    }
    /* 4) stock */
    if (st.stock.length) return { type: 'draw' };
    if (st.waste.length) return { type: 'recycle' };
    if (fallback) return fallback;
    return null;
  }
  function hasAnyMove(st) {
    if (isWin(st)) return false;
    if (st.stock.length || st.waste.length) return true;
    for (var i = 0; i < 7; i++) {
      var p = st.tab[i]; if (!p.length) continue;
      var t = p[p.length - 1];
      if (t.up && canToFoundation(st, t)) return true;
      for (var j = 0; j < p.length; j++) if (p[j].up && validRunFrom(st, i, j)) {
        var c = p[j];
        for (var d = 0; d < 7; d++) { if (d !== i && canToTab(st, c, d) && !(st.tab[d].length === 0 && j === 0)) return true; }
      }
    }
    return false;
  }
  /* 모든 후보 수(우선순위 순) — 탐욕 풀이·검증용 */
  function allCandidates(st) {
    var out = [], i, j, d;
    for (i = 0; i < 7; i++) {
      var p = st.tab[i]; if (!p.length) continue;
      var t = p[p.length - 1];
      if (t.up && canToFoundation(st, t)) out.push({ type: 'foundation', from: { k: 'tab', i: i }, to: { k: 'found', s: t.s }, card: t });
    }
    if (st.waste.length) {
      var w = st.waste[st.waste.length - 1];
      if (canToFoundation(st, w)) out.push({ type: 'foundation', from: { k: 'waste' }, to: { k: 'found', s: w.s }, card: w });
    }
    /* reveal moves: uncover a face-down card */
    for (i = 0; i < 7; i++) {
      var pi = st.tab[i];
      for (j = 1; j < pi.length; j++) {
        if (pi[j - 1].up || !pi[j].up) continue;
        if (!validRunFrom(st, i, j)) continue;
        for (d = 0; d < 7; d++) {
          if (d !== i && canToTab(st, pi[j], d)) out.push({ type: 'tableau', from: { k: 'tab', i: i, idx: j }, to: { k: 'tab', i: d }, card: pi[j] });
        }
      }
    }
    /* waste -> tableau */
    if (st.waste.length) {
      var wt = st.waste[st.waste.length - 1];
      for (d = 0; d < 7; d++) if (canToTab(st, wt, d)) out.push({ type: 'tableau', from: { k: 'waste' }, to: { k: 'tab', i: d }, card: wt });
    }
    if (st.stock.length) out.push({ type: 'draw' });
    else if (st.waste.length) out.push({ type: 'recycle' });
    /* 다른 열로 옮기기(뒷면을 드러내지 않지만 빈 열이 아닌 곳으로) */
    for (i = 0; i < 7; i++) {
      var pj = st.tab[i];
      for (j = 0; j < pj.length; j++) {
        if (!pj[j].up || !validRunFrom(st, i, j)) continue;
        for (d = 0; d < 7; d++) {
          if (d === i || st.tab[d].length === 0) continue;
          if (canToTab(st, pj[j], d)) out.push({ type: 'tableau', from: { k: 'tab', i: i, idx: j }, to: { k: 'tab', i: d }, card: pj[j] });
        }
      }
    }
    return out;
  }
  function applyCandidate(st, h) {
    if (h.type === 'foundation') return moveToFoundation(st, h.from);
    if (h.type === 'draw' || h.type === 'recycle') { drawStock(st); return true; }
    if (h.type === 'tableau') {
      if (h.from.k === 'waste') {
        pushHist(st); var c = st.waste.pop(); c.up = true; st.tab[h.to.i].push(c); st.moves++; return true;
      }
      return moveRun(st, h.from.i, h.from.idx, h.to.i);
    }
    return false;
  }
  /* 결정적 탐욕 풀이(로직 검증용) — 같은 규칙 함수만 사용, 같은 상태 반복은 건너뛴다 */
  function greedyStep(st, seen) {
    var cands = allCandidates(st);
    for (var i = 0; i < cands.length; i++) {
      var h = cands[i];
      var before = snap(st);
      applyCandidate(st, h);
      var key = snap(st);
      if (seen && seen[key]) { restore(st, before); continue; }
      if (seen) seen[key] = 1;
      return h;
    }
    return null;
  }
  function greedyPlay(seed, draw, maxSteps) {
    var st = makeDeal(seed, draw);
    var seen = {}; seen[snap(st)] = 1;
    var limit = maxSteps || 600;
    for (var n = 0; n < limit; n++) {
      if (isWin(st)) return { win: true, moves: st.moves, steps: n };
      if (!hasAnyMove(st)) return { win: false, moves: st.moves, steps: n, home: homeCount(st) };
      if (!greedyStep(st, seen)) return { win: false, moves: st.moves, steps: n, home: homeCount(st) };
    }
    return { win: isWin(st), moves: st.moves, steps: limit, home: homeCount(st) };
  }
  /* UI 자동 검증용: 승리까지의 수 순서(직렬화 가능한 계획) */
  function greedyPlan(seed, draw, maxSteps) {
    var st = makeDeal(seed, draw);
    var seen = {}; seen[snap(st)] = 1;
    var plan = [];
    var limit = maxSteps || 600;
    for (var n = 0; n < limit; n++) {
      if (isWin(st)) break;
      var h = greedyStep(st, seen);
      if (!h) break;
      plan.push({ type: h.type, from: h.from || null, to: h.to || null });
    }
    return { win: isWin(st), steps: plan.length, plan: plan };
  }

  KP.logic = KP.logic || {};
  KP.logic.solitaire = {
    makeDeal: makeDeal, drawStock: drawStock, moveToFoundation: moveToFoundation, moveRun: moveRun,
    canToFoundation: canToFoundation, canToTab: canToTab, validRunFrom: validRunFrom, findHint: findHint,
    hasAnyMove: hasAnyMove, isWin: isWin, homeCount: homeCount, allFaceUp: allFaceUp,
    allCandidates: allCandidates, applyCandidate: applyCandidate,
    greedyStep: greedyStep, greedyPlay: greedyPlay, greedyPlan: greedyPlan, snap: snap, restore: restore, cardName: cardName
  };

  /* ---------- card element ---------- */
  function cardEl(c, attrs, tag) {
    var el = document.createElement(tag || 'div');
    el.className = 'solcard ' + (c.up ? 'solcard--up ' + (isRed(c) ? 'solcard--red' : 'solcard--black') : 'solcard--back');
    if (attrs) for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (c.up) {
      if (KP.art && KP.art.playingCard) el.innerHTML = KP.art.playingCard(c.r, c.s);
      else el.innerHTML = '<span class="solcard__r">' + RANKS[c.r] + '</span><span class="solcard__s" aria-hidden="true">' + SUITS[c.s] + '</span>';
      el.setAttribute('aria-label', cardName(c));
    } else {
      if (KP.art && KP.art.cardBack) el.innerHTML = KP.art.cardBack();
      el.setAttribute('aria-label', korean ? '뒷면 카드' : 'Face-down card');
    }
    return el;
  }

  var STAGE_COUNT = 16;
  var STAGES = []; for (var i = 0; i < STAGE_COUNT; i++) STAGES.push({ n: i });
  var STAGE_SEEDS = [5001, 5077, 5027, 5009, 5023, 5123, 5129, 5063, 5197, 5433, 5125, 5505, 5475, 5021, 5333, 5059];

  KP.register('solitaire', {
    titleKey: 'g_solitaire',
    stages: STAGES,
    render: function (root, ctx) {
      var seed = STAGE_SEEDS[Math.min(ctx.stage, STAGE_SEEDS.length - 1)];      /* 검증된 탐욕 승리 시드 (1~8판 draw1 / 9~16판 draw3) */
      var st = makeDeal(seed, ctx.stage < 8 ? 1 : 3);
      var sel = null, hint = null, over = false, alive = true, dealAnim = true;
      ctx.onCleanup(function () { alive = false; });

      var bar = KP.h('div', { class: 'sol__bar' });
      var topRow = KP.h('div', { class: 'sol__top' });
      var tabRow = KP.h('div', { class: 'sol__tab', 'data-sol-tab': '1' });
      var status = KP.h('div', { class: 'statusbar sol__status', 'aria-live': 'polite', 'data-sol-status': '1' });
      var slot = KP.h('div', { class: 'sol__slot' });
      var wrap = KP.h('div', { class: 'sol' }, [bar, topRow, tabRow, status, slot]);
      root.appendChild(wrap);

      function setStatus(txt) { status.textContent = txt; }

      function clearHint() { hint = null; }
      function doUndo() {
        if (over) return;
        if (!st.hist.length) { setStatus(L('noUndo')); return; }
        var s = st.hist.pop(); restore(st, s); sel = null; clearHint(); setStatus(L('statusStart')); paint();
      }
      function checkEnd() {
        if (isWin(st)) { finish(true); return true; }
        if (!hasAnyMove(st)) { finish(false); return true; }
        return false;
      }
      function finish(win) {
        if (over) return; over = true; sel = null; clearHint(); paint();
        KP.clear(slot);
        if (win) {
          var cleared = ctx.clearStage({ title: L('winTitle'), sub: Lf('winSub', { moves: st.moves }) });
          slot.appendChild(cleared);
          KP.track('solitaire_win', { stage: ctx.stage + 1, moves: st.moves });
        } else {
          var lbox = ctx.loseStage({ title: L('loseTitle'), sub: L('loseSub') });
          lbox.setAttribute('data-sol-result', 'lose');
          slot.appendChild(lbox);
          if (KP.pwa && KP.pwa.onRoundComplete) { try { KP.pwa.onRoundComplete(); } catch (e) {} }
        }
      }
      function onStock() {
        if (over) return;
        sel = null; clearHint();
        var r = drawStock(st);
        if (!r) { setStatus(L('hintInvalid')); paint(); return; }
        setStatus(r.type === 'recycle' ? L('recycled') : Lf('drewCard', { card: cardName(st.waste[st.waste.length - 1]) }));
        if (!checkEnd()) paint();
      }
      function onWaste() {
        if (over) return;
        clearHint();
        if (!st.waste.length) return;
        if (sel && sel.k === 'waste') {
          var w = st.waste[st.waste.length - 1];
          if (canToFoundation(st, w)) { if (moveToFoundation(st, { k: 'waste' })) { sel = null; setStatus(Lf('movedFoundation', { card: cardName(w) })); if (!checkEnd()) paint(); return; } }
          sel = null; paint(); return;
        }
        sel = { k: 'waste' }; paint();
      }
      function onFoundation(s) {
        if (over) return;
        clearHint();
        if (sel && sel.k === 'found') {
          var same = sel.s === s;
          sel = null; setStatus(same ? '' : L('hintInvalid')); paint(); return;
        }
        if (sel) {
          var src = sel.k === 'waste' ? st.waste[st.waste.length - 1] : st.tab[sel.i][st.tab[sel.i].length - 1];
          if (sel.k === 'tab' && sel.idx !== st.tab[sel.i].length - 1) { sel = null; paint(); return; }
          if (src && src.s === s && canToFoundation(st, src)) {
            var from = sel.k === 'waste' ? { k: 'waste' } : { k: 'tab', i: sel.i };
            if (moveToFoundation(st, from)) { sel = null; setStatus(Lf('movedFoundation', { card: cardName(src) })); if (!checkEnd()) paint(); return; }
          }
          sel = null; setStatus(L('hintInvalid')); paint(); return;
        }
        /* one-tap: send a matching free card home */
        for (var i = 0; i < 7; i++) {
          var p = st.tab[i]; if (!p.length) continue;
          var t = p[p.length - 1];
          if (t.up && t.s === s && canToFoundation(st, t)) { if (moveToFoundation(st, { k: 'tab', i: i })) { setStatus(Lf('movedFoundation', { card: cardName(t) })); if (!checkEnd()) paint(); return; } }
        }
        if (st.waste.length) {
          var w = st.waste[st.waste.length - 1];
          if (w.s === s && canToFoundation(st, w)) { if (moveToFoundation(st, { k: 'waste' })) { setStatus(Lf('movedFoundation', { card: cardName(w) })); if (!checkEnd()) paint(); return; } }
        }
        /* 기초 더미 맨 위 카드를 집어(arrive) 테이블로 되돌릴 수 있게 선택 */
        if (st.found[s].length) { sel = { k: 'found', s: s }; paint(); }
      }
      function moveFoundToTab(s, pileIdx) {
        var f = st.found[s]; if (!f.length) return false;
        var c = f[f.length - 1];
        if (!canToTab(st, c, pileIdx)) return false;
        pushHist(st); f.pop(); c.up = true; st.tab[pileIdx].push(c); st.moves++;
        return true;
      }
      function onTabCard(pileIdx, cardIdx) {
        if (over) return;
        clearHint();
        var p = st.tab[pileIdx];
        if (!p.length) { onTabPile(pileIdx); return; }
        var c = p[cardIdx];
        if (!c.up) { onTabPile(pileIdx); return; }
        if (!sel) {
          if (validRunFrom(st, pileIdx, cardIdx)) { sel = { k: 'tab', i: pileIdx, idx: cardIdx }; setStatus(''); paint(); }
          return;
        }
        if (sel.k === 'tab' && sel.i === pileIdx) {
          /* same pile clicked: try foundation if the top card is selected, else deselect */
          if (sel.idx === p.length - 1) {
            var t = p[p.length - 1];
            if (canToFoundation(st, t) && moveToFoundation(st, { k: 'tab', i: pileIdx })) { sel = null; setStatus(Lf('movedFoundation', { card: cardName(t) })); if (!checkEnd()) paint(); return; }
          }
          if (sel.idx !== cardIdx && validRunFrom(st, pileIdx, cardIdx)) { sel = { k: 'tab', i: pileIdx, idx: cardIdx }; paint(); }
          else { sel = null; paint(); }
          return;
        }
        /* move to clicked pile */
        if (sel.k === 'found') {
          if (moveFoundToTab(sel.s, pileIdx)) { sel = null; setStatus(Lf('movedTableau', { card: cardName(st.tab[pileIdx][st.tab[pileIdx].length - 1]) })); if (!checkEnd()) paint(); return; }
          sel = null; setStatus(L('hintInvalid')); paint(); return;
        }
        if (sel.k === 'waste') {
          var w = st.waste[st.waste.length - 1];
          if (w && canToTab(st, w, pileIdx)) {
            pushHist(st); st.waste.pop(); w.up = true; st.tab[pileIdx].push(w); st.moves++; sel = null;
            setStatus(Lf('movedTableau', { card: cardName(w) }));
            if (!checkEnd()) paint(); return;
          }
        } else if (sel.k === 'tab') {
          if (moveRun(st, sel.i, sel.idx, pileIdx)) {
            sel = null; setStatus(L('statusTurned'));
            if (!checkEnd()) paint(); return;
          }
        }
        /* invalid: switch selection to the clicked card if it starts a valid run */
        if (validRunFrom(st, pileIdx, cardIdx)) sel = { k: 'tab', i: pileIdx, idx: cardIdx };
        else sel = null;
        setStatus(L('hintInvalid'));
        paint();
      }
      function onTabPile(pileIdx) {
        if (over) return;
        if (!sel) return;
        if (sel.k === 'found') {
          if (moveFoundToTab(sel.s, pileIdx)) { sel = null; setStatus(L('statusTurned')); if (!checkEnd()) paint(); return; }
          sel = null; setStatus(L('hintInvalid')); paint(); return;
        }
        if (sel.k === 'waste') {
          var w = st.waste[st.waste.length - 1];
          if (w && canToTab(st, w, pileIdx)) {
            pushHist(st); st.waste.pop(); w.up = true; st.tab[pileIdx].push(w); st.moves++; sel = null;
            setStatus(Lf('movedTableau', { card: cardName(w) })); if (!checkEnd()) paint(); return;
          }
        } else if (sel.k === 'tab') {
          if (moveRun(st, sel.i, sel.idx, pileIdx)) {
            sel = null; setStatus(L('statusTurned')); if (!checkEnd()) paint(); return;
          }
        }
        sel = null; setStatus(L('hintInvalid')); paint();
      }
      function doHint() {
        if (over) return;
        var h = findHint(st);
        hint = h; sel = null;
        if (!h) { setStatus(L('hintInvalid')); paint(); return; }
        if (h.type === 'draw' || h.type === 'recycle') setStatus(h.type === 'draw' ? L('hintDraw') : L('hintRecycle'));
        else if (h.type === 'foundation') setStatus(Lf('hintFoundation', { card: cardName(h.card) }));
        else setStatus(Lf('hintTableau', { card: cardName(h.card) }));
        KP.track('solitaire_hint', { stage: ctx.stage + 1, type: h.type });
        paint();
      }
      function doAuto() {
        if (over) return;
        var n = 0;
        while (n < 400) {
          var h = findHint(st);
          if (!h) break;
          if (h.type === 'tableau') break;    /* auto only sends cards home / draws */
          if (h.type === 'foundation') moveToFoundation(st, h.from);
          else drawStock(st);
          n++;
          if (isWin(st)) break;
        }
        sel = null; clearHint();
        if (!checkEnd()) { setStatus(L('autoDone')); paint(); }
      }
      function doMode() {
        if (over) return;
        st.draw = st.draw === 1 ? 3 : 1; sel = null; clearHint(); paint();
      }

      function paint() {
        if (!alive) return;
        /* bar */
        KP.clear(bar);
        var modeBtn = KP.h('button', { class: 'btn btn--ghost btn--sm sol__mode', type: 'button', 'data-sol-mode': String(st.draw) }, Lf('drawLabel', { n: st.draw }) + (st.draw === 1 ? ' / 3' : ' / 1'));
        modeBtn.addEventListener('click', doMode);
        var undoBtn = KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-sol-undo': '1' }, L('undo'));
        undoBtn.addEventListener('click', doUndo);
        var hintBtn = KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-sol-hint': '1' }, L('hint'));
        hintBtn.addEventListener('click', doHint);
        var newBtn = KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-sol-new': '1' }, L('newDeal'));
        newBtn.addEventListener('click', function () { ctx.restart(); });
        bar.appendChild(modeBtn); bar.appendChild(undoBtn); bar.appendChild(hintBtn); bar.appendChild(newBtn);
        if (allFaceUp(st) && !isWin(st)) {
          var autoBtn = KP.h('button', { class: 'btn btn--gold btn--sm', type: 'button', 'data-sol-auto': '1' }, L('autoLabel'));
          autoBtn.addEventListener('click', doAuto);
          bar.appendChild(autoBtn);
        }
        bar.setAttribute('data-sol-moves', String(st.moves));
        bar.setAttribute('data-sol-home', String(homeCount(st)));

        /* 2026-12-23 — 어르신 눈높이: 지금 옮길 수 있는 카드(합법 이동)에 따뜻한 골드 테두리 힌트 (기본 ON) */
        var goldMv = {};
        if (!over) {
          if (st.waste.length) {
            var gw = st.waste[st.waste.length - 1], gok = canToFoundation(st, gw);
            if (!gok) for (var gt = 0; gt < 7 && !gok; gt++) if (canToTab(st, gw, gt)) gok = true;
            if (gok) goldMv['waste'] = 1;
          }
          for (var gti = 0; gti < 7; gti++) {
            var gp = st.tab[gti];
            if (!gp.length) continue;
            for (var gj = 0; gj < gp.length; gj++) {
              if (!gp[gj].up || !validRunFrom(st, gti, gj)) continue;
              var gc = gp[gj], gok2 = canToFoundation(st, gp[gp.length - 1]);
              if (!gok2) for (var gtj = 0; gtj < 7 && !gok2; gtj++) if (gtj !== gti && canToTab(st, gc, gtj)) gok2 = true;
              if (gok2) goldMv['t:' + gti + ':' + gj] = 1;
            }
          }
        }

        /* top row: stock, waste, 4 foundations */
        KP.clear(topRow);
        var stockBtn = KP.h('button', { class: 'solpile solpile--stock' + (hint && (hint.type === 'draw' || hint.type === 'recycle') ? ' is-hint' : ''), type: 'button', 'data-sol-stock': '1', 'aria-label': L('stockLabel') });
        if (hint && (hint.type === 'draw' || hint.type === 'recycle')) stockBtn.setAttribute('data-hint', '1');
        if (st.stock.length) { var sbk = KP.h('span', { class: 'solcard solcard--back' }); if (KP.art && KP.art.cardBack) sbk.innerHTML = KP.art.cardBack(); stockBtn.appendChild(sbk); }
        else stockBtn.appendChild(KP.h('span', { class: 'solpile__recycle', text: st.waste.length ? '↻' : '—' }));
        stockBtn.addEventListener('click', onStock);
        topRow.appendChild(stockBtn);
        var wasteBtn = KP.h('button', { class: 'solpile solpile--waste', type: 'button', 'data-sol-waste': '1', 'aria-label': L('wasteLabel') });
        if (st.waste.length) {
          var wc = st.waste[st.waste.length - 1];
          var wel = cardEl(wc, { 'data-sol-waste-card': '1' }, 'span');
          if (goldMv['waste']) { wel.classList.add('kp-gold-legal', 'kp-gold-legal--dim'); wel.setAttribute('data-sol-gold', '1'); }
          if (sel && sel.k === 'waste') wel.classList.add('is-sel');
          if (hint && hint.from && hint.from.k === 'waste') { wel.classList.add('is-hint'); wel.setAttribute('data-hint', '1'); wasteBtn.classList.add('is-hint'); }
          wasteBtn.appendChild(wel);
        }
        wasteBtn.addEventListener('click', onWaste);
        if (!st.waste.length) wasteBtn.disabled = false;
        topRow.appendChild(wasteBtn);
        for (var s = 0; s < 4; s++) {
          var f = KP.h('button', { class: 'solpile solpile--found' + (hint && hint.type === 'foundation' && hint.to.s === s ? ' is-hint' : ''), type: 'button', 'data-sol-found': String(s), 'aria-label': Lf('foundationLabel', { s: SUITS[s] }) }, KP.h('span', { class: 'solpile__suit', text: SUITS[s] }));
          if (hint && hint.type === 'foundation' && hint.to.s === s) f.setAttribute('data-hint', '1');
          if (!st.found[s].length) f.classList.add('is-empty');
          if (sel && sel.k === 'found' && sel.s === s) f.classList.add('is-srcpile');
          if (st.found[s].length) { var fc = st.found[s][st.found[s].length - 1]; f.appendChild(cardEl(fc, { 'data-sol-found-card': '1' }, 'span')); if (sel && sel.k === 'found' && sel.s === s) { f.classList.add('is-sel'); f.setAttribute('aria-pressed', 'true'); f.querySelector('[data-sol-found-card]').classList.add('is-sel'); } }
          else f.appendChild(KP.h('span', { class: 'solpile__suit solpile__suit--big', text: SUITS[s] }));
          f.addEventListener('click', (function (ss) { return function () { onFoundation(ss); }; })(s));
          topRow.appendChild(f);
        }

        /* tableau */
        KP.clear(tabRow);
        for (var i = 0; i < 7; i++) {
          var p = st.tab[i];
          var pileEl = KP.h('div', { class: 'solpile solpile--tab' + (sel && sel.k === 'tab' && sel.i === i ? ' is-srcpile' : '') + (hint && ((hint.from && hint.from.k === 'tab' && hint.from.i === i) || (hint.to && hint.to.k === 'tab' && hint.to.i === i)) ? ' is-hint' : ''), 'data-sol-pile': String(i), role: 'group', 'aria-label': L('tableauLabel') + ' ' + (i + 1) });
          if (!p.length) {
            var empty = KP.h('button', { class: 'solpile__empty', type: 'button', 'data-sol-empty': String(i), 'aria-label': L('emptyPile') + ' ' + (i + 1) }, 'K');
            empty.addEventListener('click', (function (ii) { return function () { onTabPile(ii); }; })(i));
            pileEl.appendChild(empty);
          }
          for (var j = 0; j < p.length; j++) {
            var c = p[j];
            if (c.up) {
              (function (pi, ci, card) {
                var isSel = sel && sel.k === 'tab' && sel.i === pi && ci >= sel.idx;
                var isH = false;
                if (hint && hint.from && hint.from.k === 'tab' && hint.from.i === pi) isH = (hint.from.idx != null) ? (ci === hint.from.idx) : (ci === p.length - 1);
                var btn = cardEl(card, { 'data-sol-pile': String(pi), 'data-sol-idx': String(ci), 'data-sol-card': card.s + '-' + card.r, tabindex: '0' }, 'button');
                btn.type = 'button';
                btn.style.zIndex = String(10 + j);
                if (isSel) btn.classList.add('is-sel');
                if (goldMv['t:' + pi + ':' + ci]) { btn.classList.add('kp-gold-legal', 'kp-gold-legal--dim'); btn.setAttribute('data-sol-gold', '1'); }
                if (isH) { btn.classList.add('is-hint'); btn.setAttribute('data-hint', '1'); }
                btn.addEventListener('click', function (ev) { ev.stopPropagation(); onTabCard(pi, ci); });
                pileEl.appendChild(btn);
              })(i, j, c);
            } else {
              var b = cardEl(c, null, 'div');
              b.style.zIndex = String(j);
              pileEl.appendChild(b);
            }
          }
          (function (pel, idx) {
            pel.addEventListener('click', function (ev) {
              if (ev.target === pel) onTabPile(Number(pel.getAttribute('data-sol-pile')));
            });
          })(pileEl, i);
          tabRow.appendChild(pileEl);
          /* 카드 높이는 열 너비에 따라 달라지므로 배치 직후 px로 겹침 위치를 계산한다 */
          var pw = pileEl.getBoundingClientRect().width || 48;
          var ch = pw * 7 / 5, off = Math.min(22, Math.max(13, pw * 0.28));
          var cardsEls = pileEl.querySelectorAll('.solcard');
          for (var ci = 0; ci < cardsEls.length; ci++) cardsEls[ci].style.top = Math.round(off * ci) + 'px';
          pileEl.style.minHeight = Math.round(ch + off * Math.max(0, cardsEls.length - 1)) + 'px';
        }
        if (hint && hint.to && hint.to.k === 'tab') {
          var dstEl = tabRow.querySelector('[data-sol-pile="' + hint.to.i + '"]');
          if (dstEl) { dstEl.classList.add('is-hint'); dstEl.setAttribute('data-hint', '1'); }
        }
        if (dealAnim) {
          var dcs = root.querySelectorAll('.solcard');
          for (var dz = 0; dz < dcs.length; dz++) { dcs[dz].classList.add('is-deal'); dcs[dz].style.setProperty('--d', Math.min(dz, 16) * 24 + 'ms'); }
          dealAnim = false;
          if (KP.sfx) KP.sfx.play('shuffle');
        }
        wrap.setAttribute('data-sol-over', over ? '1' : '0');
        wrap.setAttribute('data-sol-home', String(homeCount(st)));
        wrap.setAttribute('data-sol-moves', String(st.moves));
      }

      setStatus(L('statusStart'));
      paint();
      KP.track('solitaire_start', { stage: ctx.stage + 1, draw: st.draw });
    }
  });
})();
