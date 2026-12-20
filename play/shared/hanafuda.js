/* GAMEOK — 花札 こいこい (48枚 · 8枚ずつ/場8枚/山24枚 · 五光・猪鹿蝶・赤短・青短・花見酒・月見酒 · こいこい/勝負) 2026-12-21
   · 著作権0%: このファイルの自前SVGベクターで札を描く。日本語のみ(KP.data.hanafuda.ui)。 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var D = KP.data.hanafuda || { ui: {} };
  var UI = D.ui || {};
  function L(k) { return UI[k] != null ? UI[k] : k; }
  function Lf(k, vars) { var s = L(k); if (vars) for (var x in vars) s = s.split('{' + x + '}').join(vars[x]); return s; }

  var MONTH_DEFS = [
    ['gwang', 'tanzaku', 'kasu', 'kasu'],   /* 1 松 */
    ['tane', 'tanzaku', 'kasu', 'kasu'],    /* 2 梅 */
    ['gwang', 'tanzaku', 'kasu', 'kasu'],   /* 3 桜 */
    ['tane', 'tanzaku', 'kasu', 'kasu'],    /* 4 藤 */
    ['tane', 'tanzaku', 'kasu', 'kasu'],    /* 5 菖蒲 */
    ['tane', 'tanzaku', 'kasu', 'kasu'],    /* 6 牡丹 */
    ['tane', 'tanzaku', 'kasu', 'kasu'],    /* 7 萩 */
    ['gwang', 'tane', 'kasu', 'kasu'],      /* 8 芒 */
    ['tane', 'tanzaku', 'kasu', 'kasu'],    /* 9 菊 */
    ['tane', 'tanzaku', 'kasu', 'kasu'],    /* 10 紅葉 */
    ['gwang', 'tane', 'tanzaku', 'kasu'],   /* 11 柳 */
    ['gwang', 'kasu', 'kasu', 'kasu']       /* 12 桐 */
  ];
  var TANZAKU_KIND = { 1: 'aka', 2: 'aka', 3: 'aka', 4: 'normal', 5: 'normal', 6: 'ao', 7: 'normal', 9: 'ao', 10: 'ao', 11: 'normal' };

  function makeDeck() {
    var deck = [], id = 0;
    for (var m = 1; m <= 12; m++) {
      var defs = MONTH_DEFS[m - 1];
      for (var s = 0; s < 4; s++) {
        var kind = defs[s];
        var c = { id: id++, m: m, kind: kind };
        if (kind === 'tanzaku') c.tk = TANZAKU_KIND[m];
        deck.push(c);
      }
    }
    return deck;
  }
  function cardName(c) {
    var cn = UI.cardNames && UI.cardNames[String(c.m)];
    if (!cn) return c.m + (UI.monthUnit || '') + ' ' + (UI.kindNames[c.kind] || c.kind);
    var n = cn[c.kind] || (UI.kindNames[c.kind] || c.kind);
    return c.m + (UI.monthUnit || '') + ' ' + n;
  }
  function rank(c) { return c.kind === 'gwang' ? 4 : (c.kind === 'tane' ? 3 : (c.kind === 'tanzaku' ? 2 : 1)); }

  /* ---------- 役の計算 ---------- */
  function yakuOf(got) {
    var has = {};
    got.forEach(function (c) { has[c.m + '-' + c.kind] = c; });
    var nG = got.filter(function (c) { return c.kind === 'gwang'; }).length;
    var hasRain = !!has['11-gwang'];
    var list = [];
    function add(k, pts) { list.push({ key: k, name: L(k), pts: pts }); }
    if (nG === 5) add('yakuGoko', 10);
    else if (nG === 4) add(hasRain ? 'yakuAme' : 'yakuShiko', hasRain ? 7 : 8);
    else if (nG === 3 && !hasRain) add('yakuSanko', 5);
    if (has['7-tane'] && has['10-tane'] && has['6-tane']) add('yakuIno', 5);
    var cup = !!has['9-tane'];
    if (has['3-gwang'] && cup) add('yakuHanami', 5);
    if (has['8-gwang'] && cup) add('yakuTsukimi', 5);
    if (has['1-tanzaku'] && has['2-tanzaku'] && has['3-tanzaku']) add('yakuAkatan', 5);
    if (has['6-tanzaku'] && has['9-tanzaku'] && has['10-tanzaku']) add('yakuAotan', 5);
    var nTane = got.filter(function (c) { return c.kind === 'tane'; }).length;
    if (nTane >= 5) add('yakuTane', nTane - 4);
    var nTan = got.filter(function (c) { return c.kind === 'tanzaku'; }).length;
    if (nTan >= 5) add('yakuTan', nTan - 4);
    var nKasu = got.filter(function (c) { return c.kind === 'kasu'; }).length;
    if (nKasu >= 10) add('yakuKasu', nKasu - 9);
    var total = 0; list.forEach(function (y) { total += y.pts; });
    return { list: list, total: total };
  }

  function pickFieldMatch(field, card) {
    var i = -1, best = -1;
    for (var k = 0; k < field.length; k++) {
      if (field[k].m === card.m && rank(field[k]) > best) { best = rank(field[k]); i = k; }
    }
    return i;
  }
  function resolveCard(st, who, card) {
    var idx = pickFieldMatch(st.field, card);
    var got = who === 'p' ? st.pGot : st.aGot;
    if (idx >= 0) {
      var fc = st.field.splice(idx, 1)[0];
      got.push(fc); got.push(card);
      return { took: true, fieldCard: fc };
    }
    st.field.push(card);
    return { took: false };
  }
  function newRound(seed, stage) {
    var deck = KP.shuffle(makeDeck(), KP.rng((seed || 1) >>> 0));
    return {
      pHand: deck.slice(0, 8), aHand: deck.slice(8, 16), field: deck.slice(16, 24), stock: deck.slice(24),
      stage: stage || 0, seed: seed || 1, rnd: KP.rng(((seed || 1) + 6151) >>> 0), pGot: [], aGot: [], turn: 'p', over: false, koikoi: 0, log: []
    };
  }
  function aiChoosePlay(st) {
    var hand = st.aHand, bestI = 0, bestGain = -1;
    for (var i = 0; i < hand.length; i++) {
      var fi = pickFieldMatch(st.field, hand[i]);
      var gain = fi >= 0 ? (rank(st.field[fi]) * 10 + rank(hand[i])) : -1;
      if (gain > bestGain) { bestGain = gain; bestI = i; }
    }
    /* 단계별 AI 실력: 낮은 단계는 가끔 엉뚱한 패를 내고, 높은 단계는 항상 최선수 */
    var stg = (st.stage != null) ? st.stage : 0;
    var blunder = Math.max(0, 0.5 - stg * 0.036);
    if (blunder > 0 && st.rnd && st.rnd() < blunder) return Math.min(hand.length - 1, Math.floor(st.rnd() * hand.length));
    if (bestGain > 0) return bestI;
    var lowI = 0, lowR = 99;
    for (var j = 0; j < hand.length; j++) { if (rank(hand[j]) < lowR) { lowR = rank(hand[j]); lowI = j; } }
    return lowI;
  }
  function takeTurnCore(st, who, handIdx) {
    var evs = [];
    var hand = who === 'p' ? st.pHand : st.aHand;
    if (hand.length) {
      var idx = who === 'p' ? handIdx : aiChoosePlay(st);
      if (idx == null || idx < 0 || idx >= hand.length) idx = 0;
      var card = hand.splice(idx, 1)[0];
      var r = resolveCard(st, who, card);
      evs.push({ t: 'play', who: who, card: card, took: r.took, fieldCard: r.fieldCard || null });
    }
    if (st.stock.length) {
      var sc = st.stock.shift();
      var r2 = resolveCard(st, who, sc);
      evs.push({ t: 'draw', who: who, card: sc, took: r2.took, fieldCard: r2.fieldCard || null });
    }
    return evs;
  }
  function settle(st, winner) {
    var got = winner === 'p' ? st.pGot : st.aGot;
    var y = yakuOf(got);
    var mult = Math.pow(2, Math.min(3, st.koikoi || 0));
    return { winner: winner, yaku: y, mult: mult, score: y.total * mult };
  }

  KP.logic = KP.logic || {};
  KP.logic.hanafuda = {
    makeDeck: makeDeck, newRound: newRound, yakuOf: yakuOf, settle: settle, resolveCard: resolveCard,
    takeTurnCore: takeTurnCore, aiChoosePlay: aiChoosePlay, cardName: cardName
  };

  /* ---------- 札の自前SVG（KP.art.wafuCard 정통 48장 도안） ---------- */
  function svgFor(c) {
    if (KP.art && KP.art.wafuCard) return KP.art.wafuCard(c, { mode: 'ja', ui: UI });
    return '';
  }
  function cardEl(c, extra, tag) {
    var el = document.createElement(tag || 'div');
    el.className = 'hncard hncard--' + c.kind + ' hncard--m' + c.m + (extra ? ' ' + extra : '');
    el.setAttribute('data-hn-card', String(c.id));
    el.setAttribute('data-hn-month', String(c.m));
    el.setAttribute('aria-label', cardName(c));
    el.title = cardName(c);
    el.innerHTML = svgFor(c);
    return el;
  }
  function gotSummary(cards) {
    var g = 0, t = 0, s = 0, k = 0;
    cards.forEach(function (c) { if (c.kind === 'gwang') g++; else if (c.kind === 'tane') t++; else if (c.kind === 'tanzaku') s++; else k++; });
    return g + '/' + t + '/' + s + '/' + k;
  }

  var STAGE_COUNT = 16;
  var STAGES = []; for (var i = 0; i < STAGE_COUNT; i++) STAGES.push({ n: i });

  KP.register('hanafuda', {
    titleKey: 'g_hanafuda',
    stages: STAGES,
    render: function (root, ctx) {
      var big = !!(window.KP.room && KP.room.bigFor && KP.room.bigFor('hanafuda'));
      var seed = big ? (((Date.now() & 0x7fffffff) ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0) : (8300 + ctx.stage * 137);
      var st = newRound(seed, big ? 15 : ctx.stage);
      var alive = true, timer = 0, awaiting = false, aiBusy = false;
      ctx.onCleanup(function () { alive = false; clearTimeout(timer); });

      var status = KP.h('div', { class: 'statusbar hn__status', 'aria-live': 'polite', 'data-hn-status': '1' });
      var scoreLine = KP.h('div', { class: 'hn__score', 'data-hn-score': '1' });
      var aiRow = KP.h('div', { class: 'hn__row hn__row--ai' });
      var fieldRow = KP.h('div', { class: 'hn__field', 'data-hn-field': '1' });
      var meHead = KP.h('div', { class: 'hn__rowhead' });
      var handRow = KP.h('div', { class: 'hn__hand', 'data-hn-handrow': '1' });
      var ctrl = KP.h('div', { class: 'hn__ctrl' });
      var slot = KP.h('div', { class: 'hn__slot' });
      var wrap = KP.h('div', { class: 'hn' }, [scoreLine, status, aiRow, fieldRow, meHead, handRow, ctrl, slot]);
      root.appendChild(wrap);

      function yakuText(y) {
        if (!y.list.length) return L('noYaku');
        return Lf('yakuNow', { list: y.list.map(function (x) { return x.name + ' ' + x.pts; }).join('・'), n: y.total });
      }
      function dump(evs) {
        evs.forEach(function (e) {
          if (e.t === 'play') {
            st.log.push(e.who === 'p' ? Lf('youPlayed', { card: cardName(e.card) }) : Lf('aiPlayed', { card: cardName(e.card) }));
            if (KP.sfx) KP.sfx.play('card');
            st.log.push(e.took ? Lf('took', { card: cardName(e.fieldCard || e.card) }) : Lf('toField', { card: cardName(e.card) }));
          } else if (e.t === 'draw') {
            st.log.push(Lf('drawCard', { card: cardName(e.card) }));
            if (e.took) st.log.push(Lf('drawTook', { card: cardName(e.card) }));
          }
        });
      }
      function paint() {
        if (!alive) return;
        var py = yakuOf(st.pGot), ay = yakuOf(st.aGot);
        scoreLine.textContent = Lf('koikoiCount', { n: st.koikoi, m: Math.pow(2, Math.min(3, st.koikoi)) }) + ' · ' + Lf('myGotLabel', {}) + ': 光' + gotSummary(st.pGot).split('/')[0] + ' 種' + gotSummary(st.pGot).split('/')[1] + ' 短' + gotSummary(st.pGot).split('/')[2] + ' カス' + gotSummary(st.pGot).split('/')[3];
        KP.clear(aiRow);
        aiRow.appendChild(KP.h('div', { class: 'hn__who' }, [KP.h('b', { text: L('aiName') }), KP.h('span', { text: ' · ' + Lf('aiHandLabel', { n: st.aHand.length }) + ' · ' + Lf('yakuNow', { list: ay.list.length ? ay.list.map(function (x) { return x.name; }).join('・') : '—', n: ay.total }) })]));
        var backs = KP.h('div', { class: 'hn__backs' });
        for (var i = 0; i < st.aHand.length; i++) backs.appendChild(KP.h('span', { class: 'hnback' }));
        aiRow.appendChild(backs);
        KP.clear(fieldRow);
        st.field.forEach(function (c) { fieldRow.appendChild(cardEl(c, 'hncard--field')); });
        KP.clear(meHead);
        meHead.appendChild(KP.h('b', { text: L('meName') }));
        meHead.appendChild(KP.h('span', { text: ' · ' + Lf('myHandLabel', { n: st.pHand.length }) + ' · ' + yakuText(py) }));
        KP.clear(handRow);
        st.pHand.forEach(function (c, idx) {
          var b = cardEl(c, 'hncard--hand', 'button');
          b.type = 'button';
          b.setAttribute('data-hn-hand', String(idx));
          b.disabled = st.over || st.turn !== 'p' || awaiting || aiBusy;
          b.addEventListener('click', function () { humanPlay(idx); });
          handRow.appendChild(b);
        });
        KP.clear(ctrl);
        if (awaiting && !st.over) {
          var bK = KP.h('button', { class: 'btn btn--ghost hn__btn', type: 'button', 'data-hn-koikoi': '1' }, L('btnKoikoi'));
          var bS = KP.h('button', { class: 'btn btn--primary hn__btn', type: 'button', 'data-hn-shobu': '1' }, L('btnShobu'));
          bK.addEventListener('click', doKoikoi); bS.addEventListener('click', doShobu);
          ctrl.appendChild(bK); ctrl.appendChild(bS);
        }
        if (st.over) status.textContent = (st.result && st.result.draw) ? L('drawTitle') : (st.result && st.result.settle && st.result.settle.winner === 'p' ? L('winTitle') : L('loseTitle'));
        else if (awaiting) status.textContent = Lf('myChallenge', { n: yakuOf(st.pGot).total });
        else if (st.turn === 'p') status.textContent = L('myTurn');
        else status.textContent = aiBusy ? L('aiTurn') : (st.log[st.log.length - 1] || L('aiTurn'));
        wrap.setAttribute('data-hn-turn', st.over ? 'over' : (awaiting ? 'choice' : st.turn));
        wrap.setAttribute('data-hn-over', st.over ? '1' : '0');
      }

      function humanPlay(idx) {
        if (!alive || st.over || st.turn !== 'p' || awaiting || aiBusy) return;
        if (idx < 0 || idx >= st.pHand.length) return;
        var evs = takeTurnCore(st, 'p', idx);
        dump(evs);
        var py0 = yakuOf(st.pGot);
        if (py0.total > 0) {
          awaiting = true;
          var topY = py0.list[py0.list.length - 1];
          if (topY && KP.act && KP.act.show) KP.act.show('🎴', topY.name, { sfx: 'gogo', speak: topY.name, num: py0.total, sub: py0.list.map(function (x) { return x.name; }).join('・') });
          paint(); return;
        }
        advanceToAi();
      }
      function advanceToAi() {
        if (!st.pHand.length && !st.aHand.length) { finishRound({ draw: true }); return; }
        st.turn = 'a'; aiBusy = true; paint();
        timer = setTimeout(aiTurn, 360);
      }
      function aiTurn() {
        if (!alive || st.over) return;
        var evs = takeTurnCore(st, 'a');
        dump(evs);
        var ay = yakuOf(st.aGot);
        if (ay.total > 0) {
          var left = st.aHand.length;
          var sg = big ? 15 : (ctx.stage || 0);
          var thr = sg < 4 ? 5 : (sg < 10 ? 6 : (sg < 14 ? 7 : 8));
          var stop = (ay.total >= thr) || (st.koikoi >= 2) || (left <= 1);
          if (stop) {
            aiBusy = false; st.log.push(L('aiShobu'));
            if (KP.act && KP.act.show) KP.act.show('🛑', '勝負!', { sfx: 'stop', speak: '勝負!' });
            finishRound({ draw: false, settle: settle(st, 'a') });
            return;
          }
          st.koikoi++; st.log.push(L('aiKoikoi'));
          if (KP.act && KP.act.show) KP.act.show('🌊', 'こいこい!', { sfx: 'gogo', speak: 'こいこい!' });
        }
        if (!st.pHand.length && !st.aHand.length) { aiBusy = false; finishRound({ draw: true }); return; }
        aiBusy = false; st.turn = 'p'; paint();
      }
      function doKoikoi() {
        if (!alive || !awaiting) return;
        awaiting = false; st.koikoi++; st.log.push(L('btnKoikoi'));
        if (KP.act && KP.act.show) KP.act.show('🌊', 'こいこい!', { sfx: 'gogo', speak: 'こいこい!', num: st.koikoi, sub: '×' + Math.pow(2, Math.min(3, st.koikoi)) });
        paint(); advanceToAi();
      }
      function doShobu() {
        if (!alive || !awaiting) return;
        awaiting = false;
        if (KP.act && KP.act.show) KP.act.show('🛑', '勝負!', { sfx: 'stop', speak: '勝負!' });
        finishRound({ draw: false, settle: settle(st, 'p') });
      }
      function yakuListEl(settleRes) {
        var box = KP.h('div', { class: 'hn__yakulist', 'data-hn-yakulist': '1' });
        settleRes.yaku.list.forEach(function (y) { box.appendChild(KP.h('span', { class: 'hn__yakuchip', text: y.name + ' ' + y.pts + '文' })); });
        box.appendChild(KP.h('div', { class: 'hn__yakusum', text: Lf('baseLine', { n: settleRes.yaku.total }) + (settleRes.mult > 1 ? ' · ' + Lf('multLine', { m: settleRes.mult }) : '') + ' → ' + Lf('scoreTotal', { n: settleRes.score }) }));
        return box;
      }
      function finishRound(res0) {
        if (st.over) return;
        st.over = true; aiBusy = false; awaiting = false; clearTimeout(timer); st.result = res0 || {};
        paint(); KP.clear(slot);
        if (res0.draw) {
          var dbox = ctx.loseStage({ title: L('drawTitle'), sub: L('drawSub') });
          dbox.setAttribute('data-hn-result', 'draw');
          slot.appendChild(dbox);
          if (KP.pwa && KP.pwa.onRoundComplete) { try { KP.pwa.onRoundComplete(); } catch (e) {} }
          return;
        }
        var res = res0.settle, win = res.winner === 'p';
        if (win) {
          var cleared = ctx.clearStage({ title: L('winTitle'), sub: Lf('winSub', { score: res.score }), nyang: { score: res.score, mult: res.mult || 1 } });
          cleared.insertBefore(yakuListEl(res), cleared.querySelector('.ctrls'));
          slot.appendChild(cleared);
        } else {
          var box = ctx.loseStage({ title: L('loseTitle'), sub: Lf('loseSub', { score: res.score }), nyang: { score: res.score, mult: res.mult || 1 } });
          box.setAttribute('data-hn-result', 'lose'); box.setAttribute('data-hn-score-final', String(res.score));
          box.insertBefore(yakuListEl(res), box.querySelector('.resultstats'));
          slot.appendChild(box);
          if (KP.pwa && KP.pwa.onRoundComplete) { try { KP.pwa.onRoundComplete(); } catch (e) {} }
        }
      }
      paint();
      KP.track('hanafuda_start', { stage: ctx.stage + 1 });
    }
  });
})();
