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
  function newRound(seed) {
    var deck = KP.shuffle(makeDeck(), KP.rng((seed || 1) >>> 0));
    return {
      pHand: deck.slice(0, 8), aHand: deck.slice(8, 16), field: deck.slice(16, 24), stock: deck.slice(24),
      pGot: [], aGot: [], turn: 'p', over: false, koikoi: 0, log: []
    };
  }
  function aiChoosePlay(st) {
    var hand = st.aHand, bestI = 0, bestGain = -1;
    for (var i = 0; i < hand.length; i++) {
      var fi = pickFieldMatch(st.field, hand[i]);
      var gain = fi >= 0 ? (rank(st.field[fi]) * 10 + rank(hand[i])) : -1;
      if (gain > bestGain) { bestGain = gain; bestI = i; }
    }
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

  /* ---------- 札の自前SVG ---------- */
  var MONTH_BG = [
    ['#2E7D5B', '#1D5A40'], ['#C44A6B', '#952E4D'], ['#F288A8', '#D9587E'], ['#8367C7', '#5D45A0'],
    ['#5C7FE0', '#3F5DB8'], ['#E0567F', '#B33561'], ['#D96A93', '#AE446E'], ['#B39A4E', '#8A7434'],
    ['#E0B02E', '#B98A1B'], ['#D9603B', '#A83F21'], ['#4D8F96', '#316A71'], ['#9B5FC0', '#703E95']
  ];
  function motif(m, kind) {
    var s = '';
    if (m === 1) {
      s += '<rect x="44" y="80" width="12" height="42" rx="3" fill="#6B4226"/><polygon points="50,34 22,66 78,66" fill="#165C3E"/><polygon points="50,52 18,86 82,86" fill="#1B6E4A"/><polygon points="50,68 14,104 86,104" fill="#23805A"/>';
      if (kind === 'gwang') s += '<circle cx="62" cy="52" r="10" fill="#FFF7E0"/><path d="M54 50 q8 -14 16 0 q-8 5 -16 0z" fill="#E4483C"/>';
    } else if (m === 2) {
      s += '<path d="M22 92 Q46 66 76 54" fill="none" stroke="#5A3A28" stroke-width="6" stroke-linecap="round"/><circle cx="34" cy="76" r="9" fill="#FFD1E0"/><circle cx="52" cy="66" r="10" fill="#FFB6CE"/><circle cx="70" cy="54" r="9" fill="#FFD1E0"/><circle cx="58" cy="84" r="8" fill="#FF8FB4"/>';
      if (kind === 'tane') s += '<ellipse cx="28" cy="56" rx="9" ry="6" fill="#FFF3C4"/><circle cx="24" cy="52" r="2.8" fill="#3A2A1A"/>';
    } else if (m === 3) {
      s += '<g fill="#FFD9E6"><circle cx="50" cy="46" r="13"/><circle cx="32" cy="66" r="11"/><circle cx="68" cy="66" r="11"/><circle cx="42" cy="86" r="10"/><circle cx="62" cy="88" r="10"/></g><g fill="#FF8FB6"><circle cx="50" cy="46" r="6"/><circle cx="32" cy="66" r="5"/><circle cx="68" cy="66" r="5"/></g>';
      if (kind === 'gwang') s += '<rect x="14" y="26" width="72" height="18" rx="4" fill="#2D2D3A"/><rect x="18" y="30" width="64" height="4" fill="#F6C343"/>';
    } else if (m === 4) {
      s += '<path d="M20 34 Q50 42 80 34" fill="none" stroke="#2E6B3E" stroke-width="5"/><g fill="#C9A6F2"><ellipse cx="34" cy="56" rx="8" ry="13"/><ellipse cx="34" cy="76" rx="6" ry="10"/><ellipse cx="66" cy="52" rx="8" ry="13"/><ellipse cx="66" cy="72" rx="6" ry="10"/></g>';
      if (kind === 'tane') s += '<path d="M44 92 q10 -10 22 -4 q-10 10 -22 4z" fill="#3B3B4D"/><circle cx="62" cy="89" r="2.5" fill="#F6C343"/>';
    } else if (m === 5) {
      s += '<path d="M40 110 Q36 76 44 46 M52 110 Q56 78 50 50 M62 108 Q68 82 74 62" fill="none" stroke="#2E6B3E" stroke-width="5" stroke-linecap="round"/><g fill="#8E7CF0"><ellipse cx="44" cy="42" rx="7" ry="11"/><ellipse cx="50" cy="46" rx="15" ry="6" transform="rotate(-18 50 46)"/></g>';
      if (kind === 'tane') s += '<path d="M28 96 h14 v6 h10 v6 h14" fill="none" stroke="#C97B2C" stroke-width="5" stroke-linejoin="round"/>';
    } else if (m === 6) {
      s += '<g fill="#FF8BA8"><circle cx="50" cy="52" r="14"/><circle cx="34" cy="66" r="14"/><circle cx="66" cy="66" r="14"/><circle cx="42" cy="82" r="13"/><circle cx="62" cy="82" r="13"/></g><circle cx="50" cy="68" r="11" fill="#F6D743"/>';
      if (kind === 'tane') s += '<path d="M24 52 q-8 -10 4 -14 q10 6 6 16z" fill="#3FA7D6"/><path d="M30 52 q8 -10 -4 -14 q-10 6 -6 16z" fill="#2E86B8"/>';
    } else if (m === 7) {
      s += '<path d="M50 112 Q44 80 50 44 M36 108 Q30 84 26 62 M64 108 Q70 84 74 62" fill="none" stroke="#346B3A" stroke-width="4" stroke-linecap="round"/><g fill="#FF7DA8"><circle cx="48" cy="46" r="8"/><circle cx="28" cy="58" r="7"/><circle cx="72" cy="58" r="7"/></g>';
      if (kind === 'tane') s += '<ellipse cx="50" cy="86" rx="16" ry="10" fill="#7A5233"/><circle cx="36" cy="84" r="3" fill="#3A2A1A"/><path d="M34 88 l-5 5 M42 93 v6 M58 93 v6 M66 88 l5 5" stroke="#7A5233" stroke-width="4" stroke-linecap="round"/>';
    } else if (m === 8) {
      s += '<path d="M20 110 Q32 74 24 46 M40 110 Q44 78 40 52 M60 110 Q64 78 68 48 M78 110 Q74 80 80 56" fill="none" stroke="#E8D9A0" stroke-width="5" stroke-linecap="round"/>';
      if (kind === 'gwang') s += '<circle cx="58" cy="44" r="20" fill="#FFE27A"/><circle cx="58" cy="44" r="26" fill="rgba(255,255,255,.16)"/>';
      if (kind === 'tane') s += '<path d="M34 40 q6 -6 12 0 q6 -6 12 0 M52 32 q5 -5 10 0 q5 -5 10 0" fill="none" stroke="#3B3B4D" stroke-width="3" stroke-linecap="round"/>';
    } else if (m === 9) {
      s += '<g fill="#FFF0A8"><circle cx="50" cy="46" r="12"/><circle cx="36" cy="60" r="12"/><circle cx="64" cy="60" r="12"/><circle cx="40" cy="82" r="12"/><circle cx="60" cy="82" r="12"/></g><circle cx="50" cy="66" r="10" fill="#F0B429"/>';
      if (kind === 'tane') s += '<ellipse cx="50" cy="66" rx="10" ry="5" fill="#E4483C"/><rect x="46" y="72" width="8" height="4" fill="#E4483C"/>';
    } else if (m === 10) {
      s += '<g fill="#F28C28"><polygon points="50,34 58,50 74,44 64,58 80,66 60,68 58,88 50,70 40,88 40,68 20,66 36,58 26,44 42,50"/></g><rect x="49" y="84" width="4" height="22" fill="#7A4A2A"/>';
      if (kind === 'tane') s += '<ellipse cx="50" cy="82" rx="13" ry="9" fill="#8A5A35"/><circle cx="38" cy="80" r="2.8" fill="#2A1A0A"/><path d="M36 86 l-4 8 M46 91 v8 M56 91 v8 M64 86 l4 8" stroke="#8A5A35" stroke-width="4" stroke-linecap="round"/>';
    } else if (m === 11) {
      s += '<path d="M26 24 Q40 50 30 112 M44 22 Q52 56 46 108 M62 26 Q66 58 68 104 M78 30 Q76 62 82 96" fill="none" stroke="#5C7F6B" stroke-width="4" stroke-linecap="round"/>';
      if (kind === 'gwang') s += '<path d="M26 78 Q50 48 74 78 Z" fill="#E8DCC0" stroke="#5A4A33" stroke-width="3"/><rect x="48" y="78" width="4" height="26" fill="#5A4A33"/><circle cx="50" cy="70" r="7" fill="#F2C4A6"/>';
      if (kind === 'tane') s += '<path d="M40 56 q12 -10 24 -2 q-4 8 -14 8 q4 7 -2 12 q-4 -8 -8 -18z" fill="#2D2D3A"/>';
      if (kind === 'kasu') s += '<path d="M68 96 l-6 12 h12 z" fill="#8A7F6A"/>';
    } else {
      s += '<path d="M50 112 Q46 74 50 36" fill="none" stroke="#5A3A28" stroke-width="6" stroke-linecap="round"/><g fill="#D6A8F0"><ellipse cx="36" cy="46" rx="9" ry="12"/><ellipse cx="64" cy="46" rx="9" ry="12"/><ellipse cx="50" cy="62" rx="9" ry="12"/></g><g fill="#2E7D4F"><ellipse cx="28" cy="72" rx="14" ry="7" transform="rotate(-24 28 72)"/><ellipse cx="72" cy="72" rx="14" ry="7" transform="rotate(24 72 72)"/></g>';
      if (kind === 'gwang') s += '<path d="M58 28 q16 0 20 14 q-12 -6 -20 -2z" fill="#F6C343"/><circle cx="64" cy="34" r="3" fill="#E4483C"/>';
    }
    return s;
  }
  function svgFor(c) {
    var bg = MONTH_BG[c.m - 1], gid = 'hnb' + c.id;
    var mo = (UI.months && UI.months[c.m - 1]) || '';
    var s = '<svg viewBox="0 0 100 150" class="hnsvg" aria-hidden="true" preserveAspectRatio="xMidYMid meet">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + bg[0] + '"/><stop offset="1" stop-color="' + bg[1] + '"/></linearGradient></defs>' +
      '<rect x="1.5" y="1.5" width="97" height="147" rx="10" fill="url(#' + gid + ')" stroke="rgba(255,255,255,.55)" stroke-width="2"/>' + motif(c.m, c.kind) +
      '<rect x="5" y="5" width="30" height="24" rx="8" fill="rgba(15,20,20,.72)"/>' +
      '<text x="20" y="24" text-anchor="middle" font-size="17" font-weight="900" fill="#FFF7E0">' + mo + '</text>';
    if (c.kind === 'gwang') {
      s += '<circle cx="74" cy="36" r="19" fill="#F6C343" stroke="#FFF7E0" stroke-width="3"/><text x="74" y="43" text-anchor="middle" font-size="17" font-weight="900" fill="#5A3600">' + (UI.kindNames.gwang || '光') + '</text>';
    } else if (c.kind === 'tane') {
      s += '<rect x="58" y="8" width="36" height="20" rx="10" fill="#D64545" stroke="#FFF7E0" stroke-width="2"/><text x="76" y="23" text-anchor="middle" font-size="13" font-weight="900" fill="#FFF7E0">' + (UI.kindNames.tane || '種') + '</text>';
    } else if (c.kind === 'tanzaku') {
      var col = c.tk === 'aka' ? '#C83737' : (c.tk === 'ao' ? '#2E5FA3' : '#3B7A57');
      var tn = (UI.tanzakuNames && UI.tanzakuNames[c.tk]) || '';
      s += '<rect x="0" y="104" width="100" height="30" fill="' + col + '"/><text x="50" y="125" text-anchor="middle" font-size="14" font-weight="900" fill="#FFF7E0">' + tn + '</text>';
    } else {
      s += '<circle cx="82" cy="130" r="11" fill="rgba(255,247,224,.92)"/><text x="82" y="135" text-anchor="middle" font-size="12" font-weight="900" fill="#4A4A4A">' + (UI.kindNames.kasu || 'カス') + '</text>';
    }
    return s + '</svg>';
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

  var STAGE_COUNT = 5;
  var STAGES = []; for (var i = 0; i < STAGE_COUNT; i++) STAGES.push({ n: i });

  KP.register('hanafuda', {
    titleKey: 'g_hanafuda',
    stages: STAGES,
    render: function (root, ctx) {
      var seed = 8300 + ctx.stage * 137;
      var st = newRound(seed);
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
        if (yakuOf(st.pGot).total > 0) { awaiting = true; paint(); return; }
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
          var stop = (ay.total >= 7) || (st.koikoi >= 2) || (left <= 1);
          if (stop) {
            aiBusy = false; st.log.push(L('aiShobu'));
            finishRound({ draw: false, settle: settle(st, 'a') });
            return;
          }
          st.koikoi++; st.log.push(L('aiKoikoi'));
        }
        if (!st.pHand.length && !st.aHand.length) { aiBusy = false; finishRound({ draw: true }); return; }
        aiBusy = false; st.turn = 'p'; paint();
      }
      function doKoikoi() {
        if (!alive || !awaiting) return;
        awaiting = false; st.koikoi++; st.log.push(L('btnKoikoi'));
        paint(); advanceToAi();
      }
      function doShobu() {
        if (!alive || !awaiting) return;
        awaiting = false;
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
          slot.appendChild(KP.h('div', { class: 'result', 'data-hn-result': 'draw' }, [
            KP.h('h3', { text: L('drawTitle') }),
            KP.h('p', { text: L('drawSub') }),
            KP.h('div', { class: 'ctrls' }, [
              KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-hn-again': '1', onclick: function () { ctx.restart(); } }, KP.t('again')),
              (ctx.stage < STAGE_COUNT - 1) ? KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-next': '1', onclick: function () { ctx.setStage(ctx.stage + 1); } }, KP.t('nextRound')) : null
            ])
          ]));
          if (KP.pwa && KP.pwa.onRoundComplete) { try { KP.pwa.onRoundComplete(); } catch (e) {} }
          return;
        }
        var res = res0.settle, win = res.winner === 'p';
        if (win) {
          var cleared = ctx.clearStage({ title: L('winTitle'), sub: Lf('winSub', { score: res.score }) });
          cleared.insertBefore(yakuListEl(res), cleared.querySelector('.ctrls'));
          slot.appendChild(cleared);
        } else {
          var box = KP.h('div', { class: 'result', 'data-hn-result': 'lose', 'data-hn-score-final': String(res.score) }, [
            KP.h('h3', { text: L('loseTitle') }),
            KP.h('p', { text: Lf('loseSub', { score: res.score }) }),
            yakuListEl(res),
            KP.h('div', { class: 'ctrls' }, [
              KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-hn-again': '1', onclick: function () { ctx.restart(); } }, KP.t('again')),
              (ctx.stage < STAGE_COUNT - 1) ? KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-next': '1', onclick: function () { ctx.setStage(ctx.stage + 1); } }, KP.t('nextRound')) : null
            ])
          ]);
          slot.appendChild(box);
          if (KP.pwa && KP.pwa.onRoundComplete) { try { KP.pwa.onRoundComplete(); } catch (e) {} }
        }
      }
      paint();
      KP.track('hanafuda_start', { stage: ctx.stage + 1 });
    }
  });
})();
