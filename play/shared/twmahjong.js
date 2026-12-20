/* GAMEOK — 1人 台灣16張麻將 (144張 · 你+AI三家 · 16張手牌 · 吃/碰/槓/胡(自摸/放槍) · 花牌補牌 · 台數計分) 2026-12-21
   · 繁體中文（臺灣用語）100% — 字串全部在 KP.data.twmahjong.ui。純分數，無金錢。 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var D = KP.data.twmahjong || { ui: {} };
  var UI = D.ui || {};
  function L(k) { return UI[k] != null ? UI[k] : k; }
  function Lf(k, vars) { var s = L(k); if (vars) for (var x in vars) s = s.split('{' + x + '}').join(vars[x]); return s; }

  /* ---------- 牌的編碼: 0-26 萬筒條(1-9), 27-33 東南西北中發白, 34-41 花 ---------- */
  function tileName(t) {
    if (t < 27) return ((t % 9) + 1) + (UI.suits[Math.floor(t / 9)] || '');
    if (t < 34) return UI.honors[t - 27] || '';
    return (UI.flowerWord || '花') + (UI.flowers[t - 34] || '');
  }
  function tileClass(t) { return t < 9 ? 'wan' : (t < 18 ? 'pin' : (t < 27 ? 'sou' : (t < 34 ? 'honor' : 'flower'))); }
  function isFlower(t) { return t >= 34; }

  function countsOf(hand) { var c = new Array(34); for (var i = 0; i < 34; i++) c[i] = 0; hand.forEach(function (t) { if (t < 34) c[t]++; }); return c; }
  function checkMelds(c, need) {
    if (need === 0) { for (var i = 0; i < 34; i++) if (c[i]) return false; return true; }
    var j = 0; while (j < 34 && c[j] === 0) j++;
    if (j >= 34) return false;
    if (c[j] >= 3) { c[j] -= 3; if (checkMelds(c, need - 1)) { c[j] += 3; return true; } c[j] += 3; }
    if (j < 27 && (j % 9) <= 6 && c[j + 1] > 0 && c[j + 2] > 0) {
      c[j]--; c[j + 1]--; c[j + 2]--;
      if (checkMelds(c, need - 1)) { c[j]++; c[j + 1]++; c[j + 2]++; return true; }
      c[j]++; c[j + 1]++; c[j + 2]++;
    }
    return false;
  }
  function isWinCounts(counts, need) {
    if (need < 0) return false;
    var total = 0; for (var i = 0; i < 34; i++) total += counts[i];
    if (total !== need * 3 + 2) return false;
    for (var p = 0; p < 34; p++) {
      if (counts[p] >= 2) {
        counts[p] -= 2;
        var ok = checkMelds(counts, need);
        counts[p] += 2;
        if (ok) return true;
      }
    }
    return false;
  }
  function canWinHand(hand, melds) {
    var c = countsOf(hand);
    return isWinCounts(c, 5 - (melds ? melds.length : 0));
  }
  function canWinWithTile(hand, melds, t) {
    if (t >= 34) return false;
    var c = countsOf(hand); c[t]++;
    return isWinCounts(c, 5 - (melds ? melds.length : 0));
  }
  function chiOptions(hand, t) {
    var out = [];
    if (t >= 27) return out;
    var r = t % 9, c = countsOf(hand);
    function has(x) { return c[x] > 0; }
    if (r >= 2 && has(t - 2) && has(t - 1)) out.push([t - 2, t - 1]);
    if (r >= 1 && r <= 7 && has(t - 1) && has(t + 1)) out.push([t - 1, t + 1]);
    if (r <= 6 && has(t + 1) && has(t + 2)) out.push([t + 1, t + 2]);
    return out;
  }

  /* ---------- 建立牌局 ---------- */
  var FLOWERS = [34, 35, 36, 37, 38, 39, 40, 41];
  function shufflePool(pool, seed) { return KP.shuffle(pool, KP.rng(seed >>> 0)); }
  function newPlayers() { var a = []; for (var i = 0; i < 4; i++) a.push({ hand: [], melds: [], discards: [], flowers: [] }); return a; }

  var PRACTICE = [
    { hand: [0, 0, 0, 1, 2, 3, 9, 9, 9, 18, 19, 20, 27, 27, 4, 4], wait: 4 },
    { hand: [9, 9, 9, 10, 11, 12, 18, 18, 18, 19, 20, 21, 28, 28, 22, 22], wait: 22 }
  ];

  function newRound(stage, seed) {
    var st = { players: newPlayers(), dealer: 1, turn: 1, phase: 'deal', wall: [], lastDiscard: null, claims: null,
      over: false, result: null, log: [], humanCanHu: false, ankan: null, drawn: null, practice: stage < 2, stage: stage };
    if (stage < 2) { /* 練習局: 接近聽牌開始 (無花牌) */
      var rig = PRACTICE[stage];
      var pool = [];
      for (var t = 0; t < 34; t++) for (var k = 0; k < 4; k++) pool.push(t);
      function take(x) { var idx = pool.indexOf(x); if (idx >= 0) pool.splice(idx, 1); }
      rig.hand.forEach(take); take(rig.wait);
      pool = shufflePool(pool, (seed || 1) >>> 0);
      st.players[0].hand = rig.hand.slice();
      /* 三家各16張 + 莊家多1張 */
      for (var p = 1; p < 4; p++) { for (var h = 0; h < 16; h++) st.players[p].hand.push(pool.shift()); }
      st.players[st.dealer].hand.push(pool.shift());
      st.wall = pool;
      st.wall.splice(2, 0, rig.wait);   /* 你的第一次摸牌 = 聽的那張 */
      st.players[0].hand.sort(function (a, b) { return a - b; });
      st.practiceWait = rig.wait;
      return st;
    }
    /* 正常局: 144張 (含花牌) */
    var wall = [];
    for (var tt = 0; tt < 34; tt++) for (var kk = 0; kk < 4; kk++) wall.push(tt);
    FLOWERS.forEach(function (f) { wall.push(f); });
    wall = shufflePool(wall, (seed || 1) >>> 0);
    st.dealer = [1, 1, 2, 3, 0][stage % 5];
    st.wall = wall;
    function drawNonFlower(pl) {
      var guard = 0;
      while (st.wall.length && guard++ < 400) {
        var x = st.wall.shift();
        if (isFlower(x)) { st.players[pl].flowers.push(x); continue; }
        return x;
      }
      return null;
    }
    for (var q = 0; q < 4; q++) {
      for (var n = 0; n < 16; n++) { var v = drawNonFlower(q); if (v != null) st.players[q].hand.push(v); }
      st.players[q].hand.sort(function (a, b) { return a - b; });
    }
    var extra = drawNonFlower(st.dealer); if (extra != null) st.players[st.dealer].hand.push(extra);
    st.players[st.dealer].hand.sort(function (a, b) { return a - b; });
    return st;
  }

  function drawFor(st, p) {
    var guard = 0;
    while (st.wall.length && guard++ < 400) {
      var t = st.wall.shift();
      if (isFlower(t)) {
        st.players[p].flowers.push(t);
        st.log.push({ k: 'flower', p: p, t: t });
        continue;
      }
      st.players[p].hand.push(t);
      st.players[p].hand.sort(function (a, b) { return a - b; });
      return t;
    }
    return null;
  }

  function aiChooseDiscard(hand) {
    var c = countsOf(hand), best = -1, bestScore = 1e9;
    for (var t = 0; t < 34; t++) {
      if (!c[t]) continue;
      var sc;
      if (t >= 27) sc = c[t] >= 2 ? 14 : 1;
      else {
        var r = t % 9; sc = c[t] * 8;
        if (r > 0 && c[t - 1]) sc += 4;
        if (r < 8 && c[t + 1]) sc += 4;
        if (r > 1 && c[t - 2]) sc += 2;
        if (r < 7 && c[t + 2]) sc += 2;
        if (r === 0 || r === 8) sc -= 2;
      }
      if (sc < bestScore) { bestScore = sc; best = t; }
    }
    return best;
  }

  function settle(st, winner, selfDraw, from) {
    var pl = st.players[winner];
    var closed = pl.melds.every(function (m) { return m.type === 'kan' && m.from === winner; });
    var lines = ['taiBase'];
    var tai = 1;
    if (selfDraw) { lines.push('taiSelf'); tai += 1; }
    if (closed) { lines.push('taiClosed'); tai += 1; }
    if (winner === st.dealer) { lines.push('taiDealer'); tai += 1; }
    if (pl.flowers.length) { lines.push('taiFlower'); tai += pl.flowers.length; }
    return { winner: winner, selfDraw: selfDraw, from: from, tai: tai, pts: tai * 10, lines: lines, closed: closed, flowerN: pl.flowers.length };
  }

  KP.logic = KP.logic || {};
  KP.logic.twmahjong = {
    tileName: tileName, countsOf: countsOf, checkMelds: checkMelds, isWinCounts: isWinCounts,
    canWinHand: canWinHand, canWinWithTile: canWinWithTile, chiOptions: chiOptions,
    newRound: newRound, drawFor: drawFor, aiChooseDiscard: aiChooseDiscard, settle: settle
  };

  /* ---------- 牌元素 ---------- */
  function tileEl(t, attrs, tag) {
    var el = document.createElement(tag || 'span');
    var nm = tileName(t);
    el.className = 'tmjtile tmjtile--' + tileClass(t);
    if (attrs) for (var k in attrs) el.setAttribute(k, attrs[k]);
    el.setAttribute('aria-label', nm);
    if (t < 27) {
      el.innerHTML = '<span class="tmjt__n">' + nm.slice(0, -1) + '</span><span class="tmjt__s">' + nm.slice(-1) + '</span>';
    } else if (t < 34) {
      el.innerHTML = '<span class="tmjt__h">' + nm + '</span>';
    } else {
      el.innerHTML = '<span class="tmjt__f">' + nm + '</span>';
    }
    return el;
  }

  var STAGE_COUNT = 5;
  var STAGES = []; for (var i = 0; i < STAGE_COUNT; i++) STAGES.push({ n: i });

  KP.register('twmahjong', {
    titleKey: 'g_twmahjong',
    stages: STAGES,
    render: function (root, ctx) {
      var seed = 9400 + ctx.stage * 131;
      var st = newRound(ctx.stage, seed);
      var alive = true, timer = 0;
      ctx.onCleanup(function () { alive = false; clearTimeout(timer); });
      function aliveOk() { return alive && !st.over; }

      var status = KP.h('div', { class: 'statusbar tmj__status', 'aria-live': 'polite', 'data-tmj-status': '1' });
      var aiRow = KP.h('div', { class: 'tmj__airow' });
      var center = KP.h('div', { class: 'tmj__center' });
      var meMelds = KP.h('div', { class: 'tmj__melds', 'data-tmj-melds': '1' });
      var handRow = KP.h('div', { class: 'tmj__hand', 'data-tmj-hand': '1' });
      var ctrl = KP.h('div', { class: 'tmj__ctrl' });
      var slot = KP.h('div', { class: 'tmj__slot' });
      var wrap = KP.h('div', { class: 'tmj' }, [aiRow, center, meMelds, handRow, status, ctrl, slot]);
      root.appendChild(wrap);

      function pName(p) {
        if (p === 0) return L('meName') + (st.dealer === 0 ? '（' + L('dealer') + '）' : '');
        var seat = UI.seats[(p - st.dealer + 4) % 4] || ('' + p);
        return seat + (st.dealer === p ? '（' + L('dealer') + '）' : '');
      }
      function log(k, vars) { st.log.push(Lf(k, vars)); if (st.log.length > 30) st.log.shift(); }

      /* ---------- 回合流程 ---------- */
      function begin() {
        /* 莊家先打(不摸), 或是你當莊 → 等你打 */
        if (st.dealer === 0) {
          st.turn = 0; st.phase = 'discard';
          st.humanCanHu = canWinHand(st.players[0].hand, st.players[0].melds);
          st.ankan = findAnkan(st.players[0].hand);
        } else {
          st.turn = st.dealer; st.phase = 'ai';
          paint();
          timer = setTimeout(function () { aiTurn(st.dealer, true); }, 320);
        }
      }
      function findAnkan(hand) {
        var c = countsOf(hand);
        for (var t = 0; t < 34; t++) if (c[t] === 4) return t;
        return null;
      }
      function aiTurn(p, firstDiscard) {
        if (!aliveOk()) return;
        st.turn = p; st.phase = 'ai';
        if (!firstDiscard) {
          var t = drawFor(st, p);
          flushFlowerLogs();
          if (t === null) { finishDraw(); return; }
          if (canWinHand(st.players[p].hand, st.players[p].melds)) {
            finishRound({ kind: 'win', settle: settle(st, p, true, null) });
            return;
          }
        }
        var d = aiChooseDiscard(st.players[p].hand);
        var idx = st.players[p].hand.indexOf(d);
        st.players[p].hand.splice(idx, 1);
        st.players[p].discards.push(d);
        log('aiDiscard', { name: pName(p), tile: tileName(d) });
        afterDiscard(p, d);
      }
      function flushFlowerLogs() {
        /* drawFor 안에서 쌓인 花牌 로그를 문장으로 */
        var rest = [];
        st.log.forEach(function (x) { if (typeof x === 'object' && x && x.k === 'flower') rest.push(x); });
        if (!rest.length) return;
        st.log = st.log.filter(function (x) { return !(typeof x === 'object' && x && x.k === 'flower'); });
        rest.forEach(function (e) { log('flower', { name: pName(e.p), f: tileName(e.t) }); });
      }
      function afterDiscard(fromP, d) {
        if (!aliveOk()) return;
        st.lastDiscard = { t: d, from: fromP };
        st.phase = 'wait';
        /* 1) 你可以胡 (放槍) */
        if (fromP !== 0 && canWinWithTile(st.players[0].hand, st.players[0].melds, d)) {
          st.claims = { hu: true, pon: false, kan: false, chi: [], from: fromP, t: d };
          st.phase = 'claim'; paint(); return;
        }
        /* 2) AI 胡 (放槍) */
        for (var step = 1; step <= 3; step++) {
          var q = (fromP + step) % 4;
          if (q === 0) continue;
          if (canWinWithTile(st.players[q].hand, st.players[q].melds, d)) {
            log('aiHu', { name: pName(q) });
            finishRound({ kind: 'win', settle: settle(st, q, false, fromP) });
            return;
          }
        }
        /* 3) 你可以碰/槓/吃 */
        if (fromP !== 0) {
          var c = countsOf(st.players[0].hand);
          var chi = (fromP === ((0 + 3) % 4)) ? chiOptions(st.players[0].hand, d) : [];  /* 只吃上家 */
          var pon = c[d] >= 2, kan = c[d] >= 3;
          if (pon || kan || chi.length) {
            st.claims = { hu: false, pon: pon, kan: kan, chi: chi, from: fromP, t: d };
            st.phase = 'claim'; paint(); return;
          }
        }
        nextTurn(fromP);
      }
      function nextTurn(fromP) {
        st.claims = null;
        var nx = (fromP + 1) % 4;
        st.turn = nx;
        if (nx === 0) {
          st.phase = 'draw';
          paint();
          timer = setTimeout(function () { humanDraw(); }, 240);
        } else {
          st.phase = 'ai';
          paint();
          timer = setTimeout(function () { aiTurn(nx, false); }, 300);
        }
      }
      function humanDraw() {
        if (!aliveOk()) return;
        st.turn = 0;
        var t = drawFor(st, 0);
        flushFlowerLogs();
        if (t === null) { finishDraw(); return; }
        st.drawn = t;
        log('youDraw', { tile: tileName(t) });
        st.humanCanHu = canWinHand(st.players[0].hand, st.players[0].melds);
        st.ankan = findAnkan(st.players[0].hand);
        st.phase = 'discard';
        paint();
      }
      function humanDiscard(idx) {
        if (!aliveOk() || st.phase !== 'discard' || st.turn !== 0) return;
        var hand = st.players[0].hand;
        if (idx < 0 || idx >= hand.length) return;
        var d = hand.splice(idx, 1)[0];
        st.players[0].discards.push(d);
        st.humanCanHu = false; st.drawn = null; st.ankan = null;
        log('youDiscard', { tile: tileName(d) });
        afterDiscard(0, d);
      }
      function claimChoice(kind) {
        if (!aliveOk() || st.phase !== 'claim' || !st.claims) return;
        var cl = st.claims, d = cl.t, hand = st.players[0].hand;
        if (kind === 'hu') {
          if (!cl.hu) return;
          finishRound({ kind: 'win', settle: settle(st, 0, false, cl.from) });
          return;
        }
        if (kind === 'skip') {
          st.claims = null;
          nextTurn(cl.from);
          return;
        }
        function removeN(t, n) { for (var i = 0; i < n; i++) { var k = hand.indexOf(t); if (k >= 0) hand.splice(k, 1); } }
        var disc = st.players[cl.from].discards;
        if (kind === 'pon' && cl.pon) {
          removeN(d, 2);
          st.players[0].melds.push({ type: 'pon', tiles: [d, d, d], from: cl.from });
          if (disc[disc.length - 1] === d) disc.pop();
          log('youPon', { tile: tileName(d) });
          st.claims = null; st.turn = 0; st.phase = 'discard'; st.humanCanHu = false; st.ankan = findAnkan(hand);
          paint(); return;
        }
        if (kind === 'kan' && cl.kan) {
          removeN(d, 3);
          st.players[0].melds.push({ type: 'kan', tiles: [d, d, d, d], from: cl.from });
          if (disc[disc.length - 1] === d) disc.pop();
          log('youKan', { tile: tileName(d) });
          st.claims = null; st.turn = 0;
          var rep = drawFor(st, 0); flushFlowerLogs();
          if (rep === null) { finishDraw(); return; }
          st.drawn = rep;
          st.humanCanHu = canWinHand(hand, st.players[0].melds);
          st.ankan = findAnkan(hand);
          st.phase = 'discard'; paint(); return;
        }
        if (kind === 'chi' && cl.chi.length) {
          var opt = cl.chi[0];
          removeN(opt[0], 1); removeN(opt[1], 1);
          var tiles = [d, opt[0], opt[1]].sort(function (a, b) { return a - b; });
          st.players[0].melds.push({ type: 'chi', tiles: tiles, from: cl.from });
          if (disc[disc.length - 1] === d) disc.pop();
          log('youChi', { tile: tileName(d), set: tiles.map(tileName).join(' ') });
          st.claims = null; st.turn = 0; st.phase = 'discard'; st.humanCanHu = false; st.ankan = findAnkan(hand);
          paint(); return;
        }
      }
      function doHuSelf() {
        if (!aliveOk() || !st.humanCanHu) return;
        finishRound({ kind: 'win', settle: settle(st, 0, true, null) });
      }
      function doAnkan() {
        if (!aliveOk() || st.phase !== 'discard' || st.turn !== 0 || st.ankan == null) return;
        var t = st.ankan, hand = st.players[0].hand;
        for (var i = 0; i < 4; i++) { var k = hand.indexOf(t); if (k >= 0) hand.splice(k, 1); }
        st.players[0].melds.push({ type: 'kan', tiles: [t, t, t, t], from: 0, concealed: true });
        log('youKan', { tile: tileName(t) });
        var rep = drawFor(st, 0); flushFlowerLogs();
        if (rep === null) { finishDraw(); return; }
        st.drawn = rep;
        st.humanCanHu = canWinHand(hand, st.players[0].melds);
        st.ankan = findAnkan(hand);
        st.phase = 'discard'; paint();
      }
      function finishDraw() {
        finishRound({ kind: 'draw' });
      }
      function finishRound(res) {
        if (st.over) return;
        st.over = true; clearTimeout(timer); st.result = res; st.claims = null;
        paint();
        KP.clear(slot);
        var win = res.kind === 'win' && res.settle.winner === 0;
        if (res.kind === 'draw') {
          slot.appendChild(KP.h('div', { class: 'result', 'data-tmj-result': 'draw' }, [
            KP.h('h3', { text: L('drawTitle') }), KP.h('p', { text: L('drawSub') }),
            KP.h('div', { class: 'ctrls' }, [
              KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-tmj-again': '1', onclick: function () { ctx.restart(); } }, KP.t('again')),
              (ctx.stage < STAGE_COUNT - 1) ? KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-next': '1', onclick: function () { ctx.setStage(ctx.stage + 1); } }, KP.t('nextRound')) : null
            ])
          ]));
          if (KP.pwa && KP.pwa.onRoundComplete) { try { KP.pwa.onRoundComplete(); } catch (e) {} }
          return;
        }
        var s = res.settle;
        var taiBox = KP.h('div', { class: 'tmj__tai', 'data-tmj-tai': String(s.tai) }, [
          KP.h('b', { text: Lf('taiTotal', { n: s.tai, pts: s.pts }) }),
          KP.h('div', { class: 'tmj__taitags' }, s.lines.map(function (k) {
            var txt = k === 'taiBase' ? L('taiBase') : k === 'taiSelf' ? L('taiSelf') : k === 'taiClosed' ? L('taiClosed') : k === 'taiDealer' ? L('taiDealer') : Lf('taiFlower', { n: s.flowerN });
            return KP.h('span', { class: 'tmj__taitag', text: txt });
          }))
        ]);
        if (win) {
          var winSub = s.selfDraw ? Lf('winSub', { tai: s.tai, pts: s.pts }) : Lf('winSubDiscard', { tai: s.tai, pts: s.pts, who: pName(s.from) });
          var cleared = ctx.clearStage({ title: L('winTitle'), sub: winSub });
          cleared.insertBefore(taiBox, cleared.querySelector('.ctrls'));
          slot.appendChild(cleared);
        } else {
          slot.appendChild(KP.h('div', { class: 'result', 'data-tmj-result': 'lose', 'data-tmj-tai': String(s.tai) }, [
            KP.h('h3', { text: L('loseTitle') }),
            KP.h('p', { text: Lf('loseSub', { name: pName(s.winner), tai: s.tai, pts: s.pts }) }),
            taiBox,
            KP.h('div', { class: 'ctrls' }, [
              KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-tmj-again': '1', onclick: function () { ctx.restart(); } }, KP.t('again')),
              (ctx.stage < STAGE_COUNT - 1) ? KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-next': '1', onclick: function () { ctx.setStage(ctx.stage + 1); } }, KP.t('nextRound')) : null
            ])
          ]));
          if (KP.pwa && KP.pwa.onRoundComplete) { try { KP.pwa.onRoundComplete(); } catch (e) {} }
        }
      }

      /* ---------- 畫面 ---------- */
      function meldEl(m) {
        var box = KP.h('span', { class: 'tmjmeld tmjmeld--' + m.type, 'data-tmj-meld': m.type });
        m.tiles.forEach(function (t) { box.appendChild(tileEl(t, null, 'span')); });
        return box;
      }
      function paint() {
        if (!alive) return;
        /* AI 三家 */
        KP.clear(aiRow);
        for (var p = 1; p < 4; p++) {
          var pl = st.players[p];
          var box = KP.h('div', { class: 'tmj__ai' + (st.turn === p && !st.over ? ' is-turn' : ''), 'data-tmj-ai': String(p) }, [
            KP.h('div', { class: 'tmj__ainame' }, [KP.h('b', { text: pName(p) }), KP.h('span', { class: 'tmj__aicount', text: ' ' + Lf('tileCount', { n: pl.hand.length }) })]),
            KP.h('div', { class: 'tmj__aimeld' }, pl.melds.length ? pl.melds.map(meldEl) : [KP.h('span', { class: 'tmj__aif', text: '花 ' + pl.flowers.length + ' · 捨 ' + pl.discards.length + (pl.discards.length ? ' · ' + tileName(pl.discards[pl.discards.length - 1]) : '') })]),
            KP.h('div', { class: 'tmj__aif' })
          ]);
          aiRow.appendChild(box);
        }
        /* 中央: 牌牆 + 剛打的牌 */
        KP.clear(center);
        center.appendChild(KP.h('span', { class: 'tmj__wall', 'data-tmj-wall': String(st.wall.length), text: Lf('wallLabel', { n: st.wall.length }) }));
        if (st.lastDiscard && !st.over) {
          center.appendChild(KP.h('span', { class: 'tmj__lastlbl', text: ' → ' }));
          center.appendChild(tileEl(st.lastDiscard.t, { 'data-tmj-last': '1' }, 'span'));
        }
        if (st.practice && !st.over) center.appendChild(KP.h('span', { class: 'tmj__practice', text: '練習局' }));

        /* 我的亮牌 + 花牌 */
        KP.clear(meMelds);
        st.players[0].melds.forEach(function (m) { meMelds.appendChild(meldEl(m)); });
        if (st.players[0].flowers.length) meMelds.appendChild(KP.h('span', { class: 'tmj__fl', text: '花: ' + st.players[0].flowers.map(tileName).join(' ') }));

        /* 手牌 */
        KP.clear(handRow);
        var hand = st.players[0].hand;
        hand.forEach(function (t, idx) {
          var b = tileEl(t, { 'data-tmj-tile': String(idx), 'data-tmj-type': String(t) }, 'button');
          b.type = 'button';
          b.disabled = st.over || !(st.turn === 0 && st.phase === 'discard');
          if (st.drawn != null && t === st.drawn && idx === hand.lastIndexOf(t)) b.classList.add('is-drawn');
          b.addEventListener('click', function () { humanDiscard(idx); });
          handRow.appendChild(b);
        });

        /* 狀態 */
        if (st.over) {
          status.textContent = st.result && st.result.kind === 'draw' ? L('drawTitle') : (st.result && st.result.settle.winner === 0 ? L('winTitle') : L('loseTitle'));
        } else if (st.phase === 'claim' && st.claims) {
          status.textContent = Lf('claimPrompt', { name: pName(st.claims.from), tile: tileName(st.claims.t) });
        } else if (st.turn === 0 && st.phase === 'discard') {
          status.textContent = L('myTurnDiscard');
        } else if (st.turn === 0) {
          status.textContent = L('myTurnDraw');
        } else {
          status.textContent = Lf('aiTurn', { name: pName(st.turn) });
        }

        /* 操作列 */
        KP.clear(ctrl);
        if (!st.over && st.turn === 0 && st.phase === 'discard') {
          if (st.humanCanHu) {
            var bh = KP.h('button', { class: 'btn btn--gold tmj__btn', type: 'button', 'data-tmj-hu': '1' }, L('btnHu'));
            bh.addEventListener('click', doHuSelf);
            ctrl.appendChild(bh);
          }
          if (st.ankan != null) {
            var ba = KP.h('button', { class: 'btn btn--ghost tmj__btn', type: 'button', 'data-tmj-ankan': '1' }, L('btnAnkan') + ' ' + tileName(st.ankan));
            ba.addEventListener('click', doAnkan);
            ctrl.appendChild(ba);
          }
        }
        if (!st.over && st.phase === 'claim' && st.claims) {
          var cl = st.claims;
          if (cl.hu) { var b1 = KP.h('button', { class: 'btn btn--gold tmj__btn', type: 'button', 'data-tmj-hu': '1' }, L('btnHu')); b1.addEventListener('click', function () { claimChoice('hu'); }); ctrl.appendChild(b1); }
          if (cl.kan) { var b2 = KP.h('button', { class: 'btn btn--primary tmj__btn', type: 'button', 'data-tmj-gang': '1' }, L('btnKan')); b2.addEventListener('click', function () { claimChoice('kan'); }); ctrl.appendChild(b2); }
          if (cl.pon) { var b3 = KP.h('button', { class: 'btn btn--primary tmj__btn', type: 'button', 'data-tmj-peng': '1' }, L('btnPon')); b3.addEventListener('click', function () { claimChoice('pon'); }); ctrl.appendChild(b3); }
          if (cl.chi.length) { var b4 = KP.h('button', { class: 'btn btn--primary tmj__btn', type: 'button', 'data-tmj-chi': '1' }, L('btnChi') + ' ' + cl.chi[0].map(tileName).join('')); b4.addEventListener('click', function () { claimChoice('chi'); }); ctrl.appendChild(b4); }
          var b5 = KP.h('button', { class: 'btn btn--ghost tmj__btn', type: 'button', 'data-tmj-skip': '1' }, L('btnSkip')); b5.addEventListener('click', function () { claimChoice('skip'); }); ctrl.appendChild(b5);
        }

        wrap.setAttribute('data-tmj-phase', st.over ? 'over' : st.phase);
        wrap.setAttribute('data-tmj-turn', st.over ? 'over' : (st.turn === 0 ? 'human' : 'ai'));
        wrap.setAttribute('data-tmj-wall', String(st.wall.length));
        wrap.setAttribute('data-tmj-hand', String(hand.length));
        wrap.setAttribute('data-tmj-over', st.over ? '1' : '0');
      }

      begin();
      paint();
      KP.track('twmahjong_start', { stage: ctx.stage + 1 });
    }
  });
})();
