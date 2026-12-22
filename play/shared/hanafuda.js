/* GAMEOK v7 — 정통 花札 こいこい (48枚 · 手札8/場8/山24 · 五光・猪鹿蝶・赤短・青短・花見酒・月見酒・タネ・タン・カス · こいこい/勝負) 2026-12-21
   · 札は KP.hwatuArt の日本式正統SVG(松に鶴・梅に鶯・桜に幕・藤に不如帰・菖蒲に八橋・牡丹に蝶・萩に猪・芒に月/雁・菊に盃・紅葉に鹿・柳に小野道風/燕・桐に鳳凰)で描く。
   · 日本語のみ(KP.data.hanafuda.ui)。 */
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
      var defs = MONTH_DEFS[m - 1], kasuN = 0;
      for (var s = 0; s < 4; s++) {
        var kind = defs[s];
        var c = { id: id++, m: m, kind: kind, variant: s };
        if (kind === 'tanzaku') c.tk = TANZAKU_KIND[m] || 'normal';
        if (kind === 'kasu') c.variant = kasuN++;
        deck.push(c);
      }
    }
    return deck;
  }
  function cardName(c) {
    var cn = UI.cardNames && UI.cardNames[String(c.m)];
    if (!cn) return c.m + (UI.monthUnit || '') + ' ' + ((UI.kindNames || {})[c.kind] || c.kind);
    var n = cn[c.kind] || ((UI.kindNames || {})[c.kind] || c.kind);
    return c.m + (UI.monthUnit || '') + ' ' + n;
  }
  function rank(c) { return c.kind === 'gwang' ? 4 : (c.kind === 'tane' ? 3 : (c.kind === 'tanzaku' ? 2 : 1)); }
  function groupOf(c) { return c.kind === 'gwang' ? 'gwang' : (c.kind === 'tane' ? 'tane' : (c.kind === 'tanzaku' ? 'tanzaku' : 'kasu')); }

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
    var groups = { gwang: [], tane: [], tanzaku: [], kasu: [] };
    got.forEach(function (c) { groups[groupOf(c)].push(c); });
    return { list: list, total: total, groups: groups, nTane: nTane, nTan: nTan, nKasu: nKasu };
  }

  function findMatches(st, month) {
    var out = [];
    for (var i = 0; i < st.field.length; i++) if (st.field[i].m === month && !st.field[i].locked) out.push(i);
    return out;
  }
  function bestMatchIdx(st, month) {
    var idxs = findMatches(st, month), bi = -1, bv = -1;
    idxs.forEach(function (i) { if (rank(st.field[i]) > bv) { bv = rank(st.field[i]); bi = i; } });
    return bi;
  }
  function gotOf(st, who) { return who === 'p' ? st.pGot : st.aGot; }
  function takeFromField(st, who, card, chosenIdx) {
    var got = gotOf(st, who);
    var idx = (chosenIdx != null && chosenIdx >= 0 && chosenIdx < st.field.length && st.field[chosenIdx].m === card.m && !st.field[chosenIdx].locked) ? chosenIdx : bestMatchIdx(st, card.m);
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
      stage: stage || 0, seed: seed || 1, rnd: KP.rng(((seed || 1) + 6151) >>> 0), pGot: [], aGot: [],
      turn: 'p', over: false, koikoiP: 0, koikoiA: 0, log: []
    };
  }
  function aiChoosePlay(st) {
    var hand = st.aHand; if (!hand.length) return 0;
    var pNeed = {};
    st.pHand.forEach(function (c) { pNeed[c.m] = (pNeed[c.m] || 0) + 1; });
    var bestI = 0, bestS = -1e9;
    for (var i = 0; i < hand.length; i++) {
      var c = hand[i], mi = bestMatchIdx(st, c.m), s;
      if (mi >= 0) {
        s = rank(st.field[mi]) * 10 + rank(c) * 4;
        if (c.m === 9 && c.kind === 'tane') s += 8;   /* 菊に盃 */
        if (c.m === 6 && c.kind === 'tane') s += 3;
      } else {
        s = -rank(c) * 2;
        if (pNeed[c.m]) s -= 6;
      }
      var stg = st.stage || 0;
      s += Math.max(0, 0.45 - stg * 0.03) * (st.rnd() - 0.5) * 40;
      if (s > bestS) { bestS = s; bestI = i; }
    }
    return bestI;
  }
  function settle(st, winner, reason) {
    var got = gotOf(st, winner);
    var y = yakuOf(got);
    var kP = st.koikoiP || 0, kA = st.koikoiA || 0;
    var koikoiTotal = kP + kA;
    var mult = Math.min(8, Math.pow(2, koikoiTotal));
    var oppY = yakuOf(gotOf(st, winner === 'p' ? 'a' : 'p'));
    return { winner: winner, reason: reason || 'shobu', yaku: y, oppYaku: oppY, mult: mult, koikoiP: kP, koikoiA: kA, score: y.total * mult };
  }

  KP.logic = KP.logic || {};
  KP.logic.hanafuda = {
    makeDeck: makeDeck, newRound: newRound, yakuOf: yakuOf, settle: settle, findMatches: findMatches,
    takeFromField: takeFromField, aiChoosePlay: aiChoosePlay, cardName: cardName, rank: rank
  };

  /* ---------- 画面 ---------- */
  var STAGE_COUNT = 16;
  var STAGES = []; for (var i = 0; i < STAGE_COUNT; i++) STAGES.push({ n: i });

  KP.register('hanafuda', {
    titleKey: 'g_hanafuda',
    stages: STAGES,
    render: function (root, ctx) {
      if (ctx && ctx.duel) root.appendChild(KP.h('div', { class: 'statusbar', text: '1:1 対戦は準備中です — まずはAIとお楽しみください。' }));
      var big = !!(window.KP.room && KP.room.bigFor && KP.room.bigFor('hanafuda'));
      var stageNo = big ? 15 : (ctx.stage || 0);
      var seed = big ? (((Date.now() & 0x7fffffff) ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0) : (8300 + stageNo * 137);
      var st = newRound(seed, stageNo);
      var alive = true, timer = 0, phase = 'p_turn'; /* p_turn | modal_choice | modal_koikoi | a_turn | over */
      try { document.getElementById('gameview').classList.add('gv--hanafuda'); } catch (e) {}
      ctx.onCleanup(function () { alive = false; clearTimeout(timer); try { document.getElementById('gameview').classList.remove('gv--hanafuda'); } catch (e) {} });

      var scoreBar = KP.h('div', { class: 'hnd__scorebar', 'data-hn-score': '1' });
      var aiHead = KP.h('div', { class: 'hnd__aihead' });
      var aiGot = KP.h('div', { class: 'hnd__got hnd__got--ai', 'data-hn-aigot': '1' });
      var fieldHead = KP.h('div', { class: 'hnd__fieldhead' });
      var fieldEl = KP.h('div', { class: 'hnd__field', 'data-hn-field': '1' });
      var myGot = KP.h('div', { class: 'hnd__got hnd__got--me', 'data-hn-mygot': '1' });
      var status = KP.h('div', { class: 'hnd__status', 'aria-live': 'polite', 'data-hn-status': '1' });
      var handEl = KP.h('div', { class: 'hnd__hand', 'data-hn-handrow': '1' });
      var slot = KP.h('div', { class: 'hnd__slot', 'data-hn-slot': '1' });
      var modalHost = KP.h('div', { class: 'hnd__modalhost' });
      var wrap = KP.h('div', { class: 'hnd', 'data-hn': '1', 'data-hn-turn': 'p', 'data-hn-over': '0' }, [
        scoreBar, aiHead, aiGot,
        KP.h('div', { class: 'hnd__mid' }, [fieldHead, fieldEl]),
        myGot, status, handEl, slot
      ]);
      root.appendChild(wrap);
      root.appendChild(modalHost);

      function cardSvg(c) { return (KP.hwatuArt && KP.hwatuArt.svg) ? KP.hwatuArt.svg(c, { mode: 'ja', lang: 'ja' }) : ''; }
      function cardEl(c, cls, tag, attrs) {
        var el = document.createElement(tag || 'div');
        el.className = 'hncard ' + (cls || '');
        el.innerHTML = cardSvg(c);
        el.title = cardName(c);
        el.setAttribute('aria-label', cardName(c));
        el.setAttribute('data-hn-card', String(c.id));
        el.setAttribute('data-hn-month', String(c.m));
        el.setAttribute('data-hn-kind', c.kind);
        if (attrs) for (var k in attrs) el.setAttribute(k, attrs[k]);
        return el;
      }
      function miniEl(c) {
        var el = document.createElement('span');
        el.className = 'hnmini hnmini--' + groupOf(c);
        el.innerHTML = cardSvg(c);
        el.title = cardName(c);
        return el;
      }
      function setStatus(t) { status.textContent = t; st.log.push(t); }
      /* 2026-12-22 Wave 2 — 피아 방향성 콜아웃(나=아래 · 상대 AI=위). who 생략 시 'me' */
      function actShow(emoji, text, sfx, who) {
        try {
          if (KP.voice && KP.voice.game) { KP.voice.game(who === 'opp' ? 'opp' : 'me', '', '', { text: text, ms: 1450 }); return; }
        } catch (e) {}
        if (KP.act && KP.act.show) KP.act.show(emoji, text, { sfx: sfx || 'gogo', speak: text });
      }
      function vc(who, key, extra, opts) { try { if (KP.voice && KP.voice.game) return KP.voice.game(who, key, extra, opts); } catch (e) {} return false; }

      function gotZones(host, y, who) {
        KP.clear(host);
        var zones = [['gwang', '光', y.groups.gwang], ['tane', '種', y.groups.tane], ['tanzaku', '短', y.groups.tanzaku], ['kasu', 'カス', y.groups.kasu]];
        zones.forEach(function (z) {
          var box = KP.h('div', { class: 'hnzone hnzone--' + z[0], 'data-hn-zone': z[0] + '-' + who });
          box.appendChild(KP.h('span', { class: 'hnzone__lbl', text: z[1] + ' ' + z[2].length }));
          var cardsHost = KP.h('span', { class: 'hnzone__cards' });
          if (who === 'p') z[2].forEach(function (c) { cardsHost.appendChild(miniEl(c)); });
          else if (z[2].length) cardsHost.appendChild(KP.h('span', { class: 'hnzone__dots', text: z[2].map(function (c) { return c.m; }).join('・') }));
          box.appendChild(cardsHost);
          host.appendChild(box);
        });
      }
      function yakuText(y) {
        if (!y.list.length) return L('noYaku');
        return Lf('yakuNow', { list: y.list.map(function (x) { return x.name + ' ' + x.pts; }).join('・'), n: y.total });
      }

      function paint() {
        if (!alive) return;
        var py = yakuOf(st.pGot), ay = yakuOf(st.aGot);
        scoreBar.textContent = Lf('koikoiCount', { n: st.koikoiP + st.koikoiA, m: Math.min(8, Math.pow(2, st.koikoiP + st.koikoiA)) }) + ' · ' + Lf('myGotLabel', {}) + ': ' + py.total + '文 · AI: ' + ay.total + '文';
        scoreBar.setAttribute('data-hn-my-score', String(py.total));
        scoreBar.setAttribute('data-hn-ai-score', String(ay.total));
        KP.clear(aiHead);
        aiHead.appendChild(KP.h('b', { text: '🤖 ' + L('aiName') }));
        var backs = KP.h('span', { class: 'hnd__backs', 'data-hn-aibacks': String(st.aHand.length) });
        for (var i = 0; i < st.aHand.length; i++) backs.appendChild(KP.h('i', { class: 'hnback' }));
        aiHead.appendChild(backs);
        aiHead.appendChild(KP.h('span', { class: 'hnd__aiscore', text: yakuText(ay) }));
        gotZones(aiGot, ay, 'a');
        KP.clear(fieldHead);
        fieldHead.appendChild(KP.h('span', { text: '🎴 ' + Lf('fieldLabel', { n: st.field.length }) }));
        fieldHead.appendChild(KP.h('span', { class: 'hnd__stock', 'data-hn-stock': String(st.stock.length), text: '山 ' + st.stock.length + '枚' }));
        KP.clear(fieldEl);
        st.field.forEach(function (c, idx) { fieldEl.appendChild(cardEl(c, 'hncard--field', 'div', { 'data-hn-field-idx': String(idx) })); });
        if (!st.field.length) fieldEl.appendChild(KP.h('span', { class: 'hnd__empty', text: '—' }));
        gotZones(myGot, py, 'p');
        KP.clear(handEl);
        var canPlay = !st.over && phase === 'p_turn';
        st.pHand.forEach(function (c, idx) {
          var b = cardEl(c, 'hncard--hand', 'button', { 'data-hn-hand': String(idx), type: 'button' });
          b.disabled = !canPlay;
          b.addEventListener('click', function () { humanPlay(idx); });
          handEl.appendChild(b);
        });
        if (!st.pHand.length) handEl.appendChild(KP.h('span', { class: 'hnd__empty', text: '手札をすべて出しました' }));
        if (st.over) {
          var win = st.result && st.result.settle && st.result.settle.winner === 'p';
          status.textContent = st.result && st.result.draw ? L('drawTitle') : (win ? L('winTitle') : L('loseTitle'));
        } else if (phase === 'modal_choice') status.textContent = L('choiceTitle') || '同じ月の札が2枚あります — 取る札を選んでください';
        else if (phase === 'modal_koikoi') status.textContent = Lf('myChallenge', { n: py.total });
        else if (phase === 'p_turn') status.textContent = L('myTurn');
        else status.textContent = L('aiTurn');
        wrap.setAttribute('data-hn-turn', st.over ? 'over' : (phase === 'modal_koikoi' ? 'choice' : (phase === 'modal_choice' ? 'pick' : (phase === 'p_turn' ? 'p' : 'a'))));
        wrap.setAttribute('data-hn-over', st.over ? '1' : '0');
        wrap.setAttribute('data-hn-phand', String(st.pHand.length));
        wrap.setAttribute('data-hn-pgot', String(st.pGot.length));
      }

      function openChoiceModal(idxs, card, done) {
        KP.clear(modalHost);
        var box = KP.h('div', { class: 'hndmodal', 'data-hn-choice-modal': '1', role: 'dialog', 'aria-modal': 'true' });
        box.appendChild(KP.h('b', { class: 'hndmodal__title', text: '🎴 ' + (L('choiceTitle') || '同じ月の札が2枚あります — 取る札を選んでください') }));
        var row = KP.h('div', { class: 'hndmodal__cards' });
        idxs.forEach(function (fi) {
          var b = cardEl(st.field[fi], 'hncard--choice', 'button', { 'data-hn-choice': String(fi), type: 'button' });
          b.addEventListener('click', function () { KP.clear(modalHost); done(fi); });
          row.appendChild(b);
        });
        box.appendChild(row);
        box.appendChild(KP.h('span', { class: 'hndmodal__hint', text: '出した札: ' + cardName(card) }));
        modalHost.appendChild(box);
      }

      function openKoikoiModal(y) {
        KP.clear(modalHost);
        var box = KP.h('div', { class: 'hndmodal hndmodal--koi', 'data-hn-koikoi-modal': '1', role: 'dialog', 'aria-modal': 'true' });
        box.appendChild(KP.h('b', { class: 'hndmodal__title', text: '🎉 役ができました！ ' + y.total + '文' }));
        box.appendChild(KP.h('div', { class: 'hndmodal__sub', text: y.list.map(function (x) { return x.name + ' ' + x.pts + '文'; }).join('・') }));
        var row = KP.h('div', { class: 'hndmodal__btns' });
        var bK = KP.h('button', { class: 'btn btn--gold hndmodal__btn', type: 'button', 'data-hn-koikoi-btn': '1' }, L('btnKoikoi'));
        var bS = KP.h('button', { class: 'btn btn--primary hndmodal__btn', type: 'button', 'data-hn-shobu-btn': '1' }, L('btnShobu'));
        bK.addEventListener('click', doKoikoi);
        bS.addEventListener('click', doShobu);
        row.appendChild(bK); row.appendChild(bS);
        box.appendChild(row);
        modalHost.appendChild(box);
      }

      function humanPlay(idx) {
        if (!alive || st.over || phase !== 'p_turn') return;
        if (idx < 0 || idx >= st.pHand.length) return;
        var card = st.pHand.splice(idx, 1)[0];
        var matches = findMatches(st, card.m);
        st.log.push(Lf('youPlayed', { card: cardName(card) }));
        if (matches.length >= 2) {
          phase = 'modal_choice'; paint();
          openChoiceModal(matches, card, function (chosenIdx) { if (alive) applyPlayedCard('p', card, chosenIdx); });
          return;
        }
        applyPlayedCard('p', card, matches.length ? matches[0] : -1);
      }

      function applyPlayedCard(who, card, chosenIdx) {
        if (st.over) return;
        var r = takeFromField(st, who, card, chosenIdx);
        if (KP.sfx) KP.sfx.play('card');
        setStatus(Lf(who === 'p' ? 'youPlayed' : 'aiPlayed', { card: cardName(card) }) + ' → ' + (r.took ? Lf('took', { card: cardName(r.fieldCard) }) : Lf('toField', { card: cardName(card) })));
        if (st.stock.length) {
          var sc = st.stock.shift();
          var m2 = findMatches(st, sc.m);
          var r3 = takeFromField(st, who, sc, m2.length >= 2 ? bestMatchIdx(st, sc.m) : (m2.length ? m2[0] : -1));
          setStatus(Lf('drawCard', { card: cardName(sc) }) + ' → ' + (r3.took ? Lf('drawTook', { card: cardName(sc) }) : Lf('toField', { card: cardName(sc) })));
        }
        paint();
        afterTurn(who);
      }

      function afterTurn(who) {
        if (st.over) return;
        var y = yakuOf(gotOf(st, who));
        if (y.total > 0) {
          if (who === 'p') {
            phase = 'modal_koikoi'; paint(); openKoikoiModal(y);
            vc('me', 'yaku', '', { ms: 1450, text: y.total + '文 · ' + y.list.map(function (x) { return x.name + ' ' + x.pts + '文'; }).join('・') });
            return;
          } else {
            var left = st.aHand.length;
            var stg = st.stage || 0;
            var thr = stg < 4 ? 5 : (stg < 10 ? 6 : (stg < 14 ? 7 : 8));
            var stop = (y.total >= thr) || (st.koikoiA >= 2) || (left <= 1);
            if (stop) {
              setStatus(L('aiShobu'));
              actShow('🛑', '勝負!', 'stop', 'opp');
              finishRound({ draw: false, settle: settle(st, 'a', 'shobu') });
              return;
            }
            st.koikoiA++;
            setStatus(L('aiKoikoi'));
            actShow('🌊', 'こいこい!', 'gogo', 'opp');
          }
        }
        nextTurn(who);
      }

      function nextTurn(prev) {
        if (st.over) return;
        if (!st.pHand.length && !st.aHand.length) { finishRound(finishExhausted()); return; }
        if (prev === 'p') { phase = 'a_turn'; paint(); timer = setTimeout(aiTurn, 520); }
        else { phase = 'p_turn'; paint(); }
      }
      function aiTurn() {
        if (!alive || st.over || phase !== 'a_turn') return;
        var idx = aiChoosePlay(st);
        if (idx < 0 || idx >= st.aHand.length) idx = 0;
        var card = st.aHand.splice(idx, 1)[0];
        var matches = findMatches(st, card.m);
        applyPlayedCard('a', card, matches.length ? bestMatchIdx(st, card.m) : -1);
      }
      function doKoikoi() {
        if (!alive || st.over || phase !== 'modal_koikoi') return;
        st.koikoiP++;
        KP.clear(modalHost);
        setStatus(L('btnKoikoi'));
        actShow('🌊', 'こいこい!', 'gogo', 'me');
        paint(); nextTurn('p');
      }
      function doShobu() {
        if (!alive || st.over || phase !== 'modal_koikoi') return;
        KP.clear(modalHost);
        actShow('🛑', '勝負!', 'stop', 'me');
        finishRound({ draw: false, settle: settle(st, 'p', 'shobu') });
      }
      function finishExhausted() {
        var p = yakuOf(st.pGot), a = yakuOf(st.aGot);
        if (p.total === 0 && a.total === 0) return { draw: true };
        if (p.total === a.total) return { draw: true };
        var w = p.total > a.total ? 'p' : 'a';
        return { draw: false, settle: settle(st, w, 'exhausted') };
      }

      function yakuListEl(res) {
        var box = KP.h('div', { class: 'hn__yakulist', 'data-hn-yakulist': '1' });
        res.yaku.list.forEach(function (y) { box.appendChild(KP.h('span', { class: 'hn__yakuchip', text: y.name + ' ' + y.pts + '文' })); });
        box.appendChild(KP.h('div', { class: 'hn__yakusum', text: Lf('baseLine', { n: res.yaku.total }) + (res.mult > 1 ? ' · ' + Lf('multLine', { m: res.mult }) : '') + ' → ' + Lf('scoreTotal', { n: res.score }) }));
        return box;
      }

      function finishRound(res0) {
        if (st.over) return;
        st.over = true; phase = 'over'; clearTimeout(timer); st.result = res0 || {};
        KP.clear(modalHost); paint(); KP.clear(slot);
        if (res0.draw) {
          var dbox = ctx.loseStage({ title: L('drawTitle'), sub: L('drawSub') });
          dbox.setAttribute('data-hn-result', 'draw');
          slot.appendChild(dbox);
          vc('me', 'draw', '', { ms: 1400, text: L('drawTitle') });
          if (KP.pwa && KP.pwa.onRoundComplete) { try { KP.pwa.onRoundComplete(); } catch (e) {} }
          return;
        }
        var res = res0.settle, win = res.winner === 'p';
        if (win) {
          var cleared = ctx.clearStage({ title: L('winTitle'), sub: Lf('winSub', { score: res.score }), nyang: { score: res.score, mult: res.mult || 1 } });
          cleared.setAttribute('data-hn-result', 'win');
          cleared.setAttribute('data-hn-score-final', String(res.score));
          var ctrls = cleared.querySelector('.ctrls') || cleared.querySelector('.resultstats') || null;
          if (ctrls) cleared.insertBefore(yakuListEl(res), ctrls); else cleared.appendChild(yakuListEl(res));
          slot.appendChild(cleared);
          vc('me', 'win', '', { ms: 1500, sub: Lf('winSub', { score: res.score }) });
        } else {
          var box = ctx.loseStage({ title: L('loseTitle'), sub: Lf('loseSub', { score: res.score }), nyang: { score: res.score, mult: res.mult || 1 } });
          box.setAttribute('data-hn-result', 'lose'); box.setAttribute('data-hn-score-final', String(res.score));
          var ctrls2 = box.querySelector('.resultstats') || box.querySelector('.ctrls') || null;
          if (ctrls2) box.insertBefore(yakuListEl(res), ctrls2); else box.appendChild(yakuListEl(res));
          slot.appendChild(box);
          vc('opp', 'lose', '', { ms: 1500, sub: Lf('loseSub', { score: res.score }) });
          if (KP.pwa && KP.pwa.onRoundComplete) { try { KP.pwa.onRoundComplete(); } catch (e) {} }
        }
        paint();
        KP.logic.hanafuda.last = { over: true, result: res0 };
      }

      setStatus(L('myTurn'));
      paint();
      try { KP.track('hanafuda_start', { stage: ctx.stage + 1 }); } catch (e) {}
    }
  });
})();
