/* GAMEOK — 1인 AI 무료 맞고 (한국 화투 48장 · 2인 맞고 10장/8장/20장 · 고/스톱 · 흔들기·폭탄·고도리·피박) 2026-12-21
   · 저작권 0%: 모든 화투패는 이 파일의 자체 SVG 벡터로 그린다. 돈·환전 없음(순수 점수).
   · 문구는 KP.data.hwatu.ui (한국어) 에서만 온다. */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var D = KP.data.hwatu || { ui: {} };
  var UI = D.ui || {};
  function L(k) { return UI[k] != null ? UI[k] : k; }
  function Lf(k, vars) {
    var s = L(k); if (vars) for (var x in vars) s = s.split('{' + x + '}').join(vars[x]); return s;
  }

  /* ---------- 48장 구성 (2인 맞고: 손 10 + 손 10 + 바닥 8 + 더미 20) ---------- */
  var MONTH_DEFS = [
    ['gwang', 'ttang', 'pi', 'pi'],   /* 1 송학 */
    ['yeol', 'ttang', 'pi', 'pi'],    /* 2 매조 */
    ['gwang', 'ttang', 'pi', 'pi'],   /* 3 벚꽃 */
    ['yeol', 'ttang', 'pi', 'pi'],    /* 4 등나무 */
    ['yeol', 'ttang', 'pi', 'pi'],    /* 5 난초 */
    ['yeol', 'ttang', 'pi', 'pi'],    /* 6 모란 */
    ['yeol', 'ttang', 'pi', 'pi'],    /* 7 홍싸리 */
    ['gwang', 'yeol', 'pi', 'pi'],    /* 8 공산 */
    ['yeol', 'ttang', 'pi', 'pi'],    /* 9 국화 */
    ['yeol', 'ttang', 'pi', 'pi'],    /* 10 단풍 */
    ['gwang', 'pi', 'pi', 'pi'],      /* 11 오동 */
    ['gwang', 'yeol', 'ttang', 'doublepi'] /* 12 비 */
  ];
  var TTANG_COLOR = { 1: 'hong', 2: 'hong', 3: 'hong', 4: 'cho', 5: 'cho', 6: 'cheong', 7: 'cho', 9: 'cheong', 10: 'cheong', 12: 'bi' };
  var GODORI_MONTHS = [2, 4, 8];

  function makeDeck() {
    var deck = [], id = 0;
    for (var m = 1; m <= 12; m++) {
      var defs = MONTH_DEFS[m - 1];
      for (var s = 0; s < 4; s++) {
        var kind = defs[s];
        var c = { id: id++, m: m, kind: kind };
        if (kind === 'ttang') c.tc = TTANG_COLOR[m];
        if (kind === 'yeol' && GODORI_MONTHS.indexOf(m) >= 0) c.godori = true;
        deck.push(c);
      }
    }
    return deck;
  }
  function value(c) { return c.kind === 'gwang' ? 20 : (c.kind === 'yeol' ? 10 : (c.kind === 'ttang' ? 5 : (c.kind === 'doublepi' ? 2 : 1))); }
  function cardLabel(c) {
    var months = UI.months || [];
    var mn = months[c.m - 1] || '';
    var kind = c.kind === 'ttang' ? (UI.ttangNames[c.tc] || '') : (UI.kindNames[c.kind] || '');
    return c.m + (UI.monthUnit || '') + ' ' + mn + ' ' + kind;
  }
  function countByMonth(hand) {
    var o = {}; hand.forEach(function (c) { o[c.m] = (o[c.m] || 0) + 1; }); return o;
  }

  /* ---------- 점수 계산 ---------- */
  function scoreOf(got) {
    var g = 0, y = 0, t = 0, pi = 0, rain = false, hasG = {}, hasT = {};
    var hong = 0, cheong = 0, cho = 0, godoriN = 0;
    got.forEach(function (c) {
      if (c.kind === 'gwang') { g++; if (c.m === 12) rain = true; }
      else if (c.kind === 'yeol') { y++; if (c.godori) godoriN++; }
      else if (c.kind === 'ttang') { t++; hasT[c.m] = 1; }
      else if (c.kind === 'doublepi') pi += 2;
      else pi += 1;
    });
    var gwangScore = 0;
    if (g === 5) gwangScore = 5; else if (g === 4) gwangScore = 4; else if (g === 3) gwangScore = rain ? 2 : 3;
    var godori = godoriN >= 3 ? 5 : 0;
    var yeolScore = y >= 5 ? y - 4 : 0;
    if (hasT[1] && hasT[2] && hasT[3]) hong = 3;
    if (hasT[6] && hasT[9] && hasT[10]) cheong = 3;
    if (hasT[4] && hasT[5] && hasT[7]) cho = 3;
    var ttangScore = t >= 5 ? t - 4 : 0;
    var piScore = pi >= 10 ? pi - 9 : 0;
    var total = gwangScore + godori + yeolScore + hong + cheong + cho + ttangScore + piScore;
    return { gwang: g, gwangScore: gwangScore, yeol: y, yeolScore: yeolScore, godori: godori, godoriN: godoriN,
      ttang: t, hong: hong, cheong: cheong, cho: cho, ttangScore: ttangScore, pi: pi, piScore: piScore, total: total };
  }

  function settle(st, winner, reason) {
    var wGot = winner === 'p' ? st.pGot : st.aGot, lGot = winner === 'p' ? st.aGot : st.pGot;
    var w = scoreOf(wGot), l = scoreOf(lGot);
    var go = st.goCount;
    var bonus = go <= 2 ? go : 0;
    var mult = go >= 3 ? Math.pow(2, go - 2) : 1;
    var flags = [];
    if (st.hundeul && st.hundeul[winner]) { mult *= 2; flags.push('hundeulMult'); }
    if (st.bomb && st.bomb[winner]) { mult *= 2; flags.push('bombMult'); }
    if (w.gwang > 0 && l.gwang === 0) { mult *= 2; flags.push('gwangbak'); }
    if (l.pi <= 5) { mult *= 2; flags.push('pibak'); }
    var score = Math.round((w.total + bonus) * mult);
    return { winner: winner, reason: reason, score: score, base: w, lose: l, bonus: bonus, mult: mult, flags: flags, go: go };
  }

  /* ---------- 라운드 ---------- */
  function detectSpecial(st, who) {
    var hand = who === 'p' ? st.pHand : st.aHand;
    var got = who === 'p' ? st.pGot : st.aGot;
    var cnt = countByMonth(hand);
    var marks = Object.keys(cnt).map(Number).sort(function (a, b) { return a - b; });
    marks.forEach(function (m) {
      if (cnt[m] === 4) {
        /* 폭탄: 4장 공개 → 모두 가져오고 ×2 */
        var keep = [];
        hand.forEach(function (c) { if (c.m === m) got.push(c); else keep.push(c); });
        if (who === 'p') st.pHand = keep; else st.aHand = keep;
        st.bomb[who] = true; st.events.push({ t: 'bomb', who: who, month: m });
      } else if (cnt[m] === 3) {
        st.decl[who].push(m); st.events.push({ t: 'shake', who: who, month: m });
      }
    });
  }

  function newRound(seed) {
    var deck = KP.shuffle(makeDeck(), KP.rng((seed || 1) >>> 0));
    var st = {
      pHand: deck.slice(0, 10), aHand: deck.slice(10, 20), field: deck.slice(20, 28), stock: deck.slice(28),
      pGot: [], aGot: [], turn: 'p', over: false, goCount: 0, goBy: [],
      decl: { p: [], a: [] }, hundeul: { p: false, a: false }, bomb: { p: false, a: false },
      events: [], log: []
    };
    detectSpecial(st, 'p'); detectSpecial(st, 'a');
    return st;
  }

  function pickFieldMatch(field, card) {
    var i = -1, best = -1;
    for (var k = 0; k < field.length; k++) {
      if (field[k].m === card.m && value(field[k]) > best) { best = value(field[k]); i = k; }
    }
    return i;
  }
  /* 카드 1장 처리: 같은 달 바닥 패 있으면 가져오고 없으면 바닥에 둔다 */
  function resolveCard(st, who, card) {
    var field = st.field, got = who === 'p' ? st.pGot : st.aGot;
    var idx = pickFieldMatch(field, card);
    if (idx >= 0) {
      var fc = field.splice(idx, 1)[0];
      got.push(fc); got.push(card);
      var have4 = got.filter(function (c) { return c.m === card.m; }).length >= 4;
      if (have4 && st.decl[who].indexOf(card.m) >= 0 && !st.hundeul[who]) {
        st.hundeul[who] = true;
        st.events.push({ t: 'shakeHit', who: who, month: card.m });
      }
      return { took: true, fieldCard: fc };
    }
    field.push(card);
    return { took: false };
  }

  function cardValueScore(c) { return value(c); }
  function aiChoosePlay(st) {
    var hand = st.aHand; if (!hand.length) return -1;
    var bestI = -1, bestGain = -1;
    for (var i = 0; i < hand.length; i++) {
      var c = hand[i];
      var fi = pickFieldMatch(st.field, c);
      var gain = fi >= 0 ? (value(st.field[fi]) + value(c)) : -1;
      /* 같은 달이 바닥에 2장이면 1장만 가져가므로 이득을 낮게 */
      if (fi >= 0 && st.field.filter(function (f) { return f.m === c.m; }).length > 1) gain = value(c) + 1;
      if (gain > bestGain) { bestGain = gain; bestI = i; }
    }
    if (bestGain > 0) return bestI;
    /* 매칭 없음 → 가장 값어치 낮은 패 (같은 달 2장·흔들기 있는 달은 피한다) */
    var cnt = countByMonth(hand), lowI = 0, lowV = 999;
    for (var j = 0; j < hand.length; j++) {
      var cc = hand[j];
      var v = cardValueScore(cc) + (cnt[cc.m] > 1 ? 12 : 0) + (st.decl.a.indexOf(cc.m) >= 0 ? 20 : 0);
      if (v < lowV) { lowV = v; lowI = j; }
    }
    return lowI;
  }

  /* 한 사람의 차례 처리 (손패 1장 → 더미 1장). 이벤트 배열 반환 */
  function takeTurnCore(st, who) {
    var evs = [];
    var hand = who === 'p' ? st.pHand : st.aHand;
    if (hand.length) {
      var idx = who === 'a' ? aiChoosePlay(st) : st.pendingHandIdx;
      if (idx == null || idx < 0 || idx >= hand.length) idx = 0;
      var card = hand.splice(idx, 1)[0];
      var r = resolveCard(st, who, card);
      evs.push({ t: 'play', who: who, card: card, took: r.took, fieldCard: r.fieldCard || null });
    }
    var tookMonth = null;
    if (evs.length && evs[0].took) tookMonth = evs[0].card.m;
    if (st.stock.length) {
      var sc = st.stock.shift();
      var r2 = resolveCard(st, who, sc);
      var ppeok = (!r2.took && tookMonth != null && sc.m === tookMonth && !st.field.some(function (f) { return f.m === sc.m; }));
      evs.push({ t: 'draw', who: who, card: sc, took: r2.took, fieldCard: r2.fieldCard || null, ppeok: ppeok });
    }
    return evs;
  }

  function finishExhausted(st) {
    var p = scoreOf(st.pGot), a = scoreOf(st.aGot);
    if (p.total === 0 && a.total === 0) return { draw: true };
    if (p.total === a.total) return { draw: true };
    var w = p.total > a.total ? 'p' : 'a';
    return { draw: false, settle: settle(st, w, 'exhausted') };
  }

  KP.logic = KP.logic || {};
  KP.logic.hwatu = {
    makeDeck: makeDeck, newRound: newRound, scoreOf: scoreOf, settle: settle, resolveCard: resolveCard,
    takeTurnCore: takeTurnCore, aiChoosePlay: aiChoosePlay, finishExhausted: finishExhausted,
    cardLabel: cardLabel, value: value
  };

  /* ============================ SVG 화투패 (자체 벡터) ============================ */
  var MONTH_BG = [
    ['#2E7D5B', '#1D5A40'], ['#C44A6B', '#952E4D'], ['#F288A8', '#D9587E'], ['#8367C7', '#5D45A0'],
    ['#5C7FE0', '#3F5DB8'], ['#E0567F', '#B33561'], ['#D96A93', '#AE446E'], ['#B39A4E', '#8A7434'],
    ['#E0B02E', '#B98A1B'], ['#D9603B', '#A83F21'], ['#9B5FC0', '#703E95'], ['#4D8F96', '#316A71']
  ];
  function motifSvg(m, kind) {
    var s = '';
    if (m === 1) { /* 송학: 소나무 */
      s += '<rect x="44" y="78" width="12" height="44" rx="3" fill="#6B4226"/>' +
        '<polygon points="50,34 22,66 78,66" fill="#165C3E"/><polygon points="50,52 18,86 82,86" fill="#1B6E4A"/>' +
        '<polygon points="50,68 14,104 86,104" fill="#23805A"/>';
      if (kind === 'gwang') s += '<circle cx="64" cy="54" r="10" fill="#FFF7E0"/><path d="M56 52 q8 -14 16 0 q-8 5 -16 0z" fill="#E4483C"/>';
    } else if (m === 2) { /* 매조: 매화 */
      s += '<path d="M22 92 Q46 66 76 54" fill="none" stroke="#5A3A28" stroke-width="6" stroke-linecap="round"/>' +
        '<circle cx="34" cy="76" r="9" fill="#FFD1E0"/><circle cx="52" cy="66" r="10" fill="#FFB6CE"/>' +
        '<circle cx="70" cy="54" r="9" fill="#FFD1E0"/><circle cx="58" cy="84" r="8" fill="#FF8FB4"/>' +
        '<circle cx="42" cy="60" r="7" fill="#FFE4EC"/>';
      if (kind === 'yeol') s += '<ellipse cx="26" cy="52" rx="8" ry="5" fill="#FFF3C4"/><circle cx="22" cy="49" r="2.6" fill="#3A2A1A"/>';
    } else if (m === 3) { /* 벚꽃 */
      s += '<g fill="#FFD9E6"><circle cx="50" cy="46" r="13"/><circle cx="32" cy="66" r="11"/><circle cx="68" cy="66" r="11"/>' +
        '<circle cx="42" cy="86" r="10"/><circle cx="62" cy="88" r="10"/></g>' +
        '<g fill="#FF8FB6"><circle cx="50" cy="46" r="6"/><circle cx="32" cy="66" r="5"/><circle cx="68" cy="66" r="5"/>' +
        '<circle cx="42" cy="86" r="4.5"/><circle cx="62" cy="88" r="4.5"/></g>';
      if (kind === 'gwang') s += '<rect x="16" y="26" width="68" height="16" rx="4" fill="#2D2D3A"/><rect x="20" y="30" width="60" height="4" fill="#F6C343"/>';
    } else if (m === 4) { /* 등나무 */
      s += '<path d="M20 34 Q50 42 80 34" fill="none" stroke="#2E6B3E" stroke-width="5"/>' +
        '<g fill="#C9A6F2"><ellipse cx="34" cy="52" rx="8" ry="12"/><ellipse cx="34" cy="70" rx="7" ry="11"/><ellipse cx="34" cy="86" rx="6" ry="9"/>' +
        '<ellipse cx="66" cy="48" rx="8" ry="12"/><ellipse cx="66" cy="66" rx="7" ry="11"/><ellipse cx="66" cy="82" rx="6" ry="9"/></g>';
      if (kind === 'yeol') s += '<path d="M44 90 q10 -10 22 -4 q-10 10 -22 4z" fill="#3B3B4D"/><circle cx="62" cy="87" r="2.5" fill="#F6C343"/>';
    } else if (m === 5) { /* 난초 */
      s += '<path d="M40 110 Q36 76 44 46 M52 110 Q56 78 50 50 M62 108 Q68 82 74 62" fill="none" stroke="#2E6B3E" stroke-width="5" stroke-linecap="round"/>' +
        '<g fill="#8E7CF0"><ellipse cx="44" cy="42" rx="7" ry="11"/><ellipse cx="50" cy="46" rx="15" ry="6" transform="rotate(-18 50 46)"/></g>' +
        '<circle cx="48" cy="44" r="3.5" fill="#F6D743"/>';
    } else if (m === 6) { /* 모란 */
      s += '<g fill="#FF8BA8"><circle cx="50" cy="52" r="14"/><circle cx="34" cy="66" r="14"/><circle cx="66" cy="66" r="14"/>' +
        '<circle cx="42" cy="82" r="13"/><circle cx="62" cy="82" r="13"/></g><circle cx="50" cy="68" r="11" fill="#F6D743"/>' +
        '<circle cx="50" cy="68" r="5" fill="#C53457"/>';
      if (kind === 'yeol') s += '<path d="M24 52 q-8 -10 4 -14 q10 6 6 16z" fill="#3FA7D6"/><path d="M30 52 q8 -10 -4 -14 q-10 6 -6 16z" fill="#2E86B8"/>';
    } else if (m === 7) { /* 홍싸리 */
      s += '<path d="M50 112 Q44 80 50 44 M36 108 Q30 84 26 62 M64 108 Q70 84 74 62" fill="none" stroke="#346B3A" stroke-width="4" stroke-linecap="round"/>' +
        '<g fill="#FF7DA8"><circle cx="48" cy="46" r="8"/><circle cx="28" cy="58" r="7"/><circle cx="72" cy="58" r="7"/><circle cx="42" cy="68" r="6"/><circle cx="58" cy="70" r="6"/></g>';
    } else if (m === 8) { /* 공산: 억새와 달 */
      s += '<path d="M20 110 Q32 74 24 46 M40 110 Q44 78 40 52 M60 110 Q64 78 68 48 M78 110 Q74 80 80 56" fill="none" stroke="#E8D9A0" stroke-width="5" stroke-linecap="round"/>';
      if (kind === 'gwang') s += '<circle cx="58" cy="44" r="20" fill="#FFE27A"/><circle cx="58" cy="44" r="26" fill="rgba(255,255,255,.16)"/>';
      if (kind === 'yeol') s += '<path d="M34 40 q6 -6 12 0 q6 -6 12 0 M52 32 q5 -5 10 0 q5 -5 10 0" fill="none" stroke="#3B3B4D" stroke-width="3" stroke-linecap="round"/>';
    } else if (m === 9) { /* 국화 */
      s += '<g fill="#FFF0A8"><circle cx="50" cy="46" r="12"/><circle cx="36" cy="60" r="12"/><circle cx="64" cy="60" r="12"/><circle cx="40" cy="82" r="12"/><circle cx="60" cy="82" r="12"/></g>' +
        '<circle cx="50" cy="66" r="10" fill="#F0B429"/>';
      if (kind === 'yeol') s += '<ellipse cx="50" cy="66" rx="10" ry="5" fill="#E4483C"/><rect x="46" y="72" width="8" height="4" fill="#E4483C"/>';
    } else if (m === 10) { /* 단풍 */
      s += '<g fill="#F28C28"><polygon points="50,34 58,50 74,44 64,58 80,66 60,68 58,88 50,70 40,88 40,68 20,66 36,58 26,44 42,50"/>' +
        '<polygon points="26,42 32,52 24,58 20,50" fill="#E25822"/><polygon points="76,88 70,78 78,72 82,82" fill="#E25822"/></g>' +
        '<rect x="49" y="84" width="4" height="22" fill="#7A4A2A"/>';
    } else if (m === 11) { /* 오동 */
      s += '<path d="M50 110 Q46 74 50 36" fill="none" stroke="#5A3A28" stroke-width="6" stroke-linecap="round"/>' +
        '<g fill="#D6A8F0"><ellipse cx="36" cy="46" rx="9" ry="12"/><ellipse cx="64" cy="46" rx="9" ry="12"/><ellipse cx="50" cy="62" rx="9" ry="12"/></g>' +
        '<g fill="#2E7D4F"><ellipse cx="28" cy="72" rx="14" ry="7" transform="rotate(-24 28 72)"/><ellipse cx="72" cy="72" rx="14" ry="7" transform="rotate(24 72 72)"/></g>';
      if (kind === 'gwang') s += '<path d="M58 28 q16 0 20 14 q-12 -6 -20 -2z" fill="#F6C343"/><circle cx="64" cy="34" r="3" fill="#E4483C"/>';
    } else { /* 12월 비: 버드나무와 비 */
      s += '<path d="M26 24 Q40 50 30 112 M44 22 Q52 56 46 108 M62 26 Q66 58 68 104 M78 30 Q76 62 82 96" fill="none" stroke="#5C7F6B" stroke-width="4" stroke-linecap="round"/>' +
        '<g stroke="#BDE4F2" stroke-width="3" stroke-linecap="round"><line x1="20" y1="40" x2="16" y2="54"/><line x1="36" y1="58" x2="32" y2="72"/><line x1="54" y1="44" x2="50" y2="58"/><line x1="72" y1="62" x2="68" y2="76"/><line x1="88" y1="46" x2="84" y2="60"/></g>';
      if (kind === 'gwang') s += '<path d="M26 78 Q50 48 74 78 Z" fill="#E8DCC0" stroke="#5A4A33" stroke-width="3"/><rect x="48" y="78" width="4" height="26" fill="#5A4A33"/><circle cx="50" cy="70" r="7" fill="#F2C4A6"/>';
      if (kind === 'yeol') s += '<path d="M40 56 q12 -10 24 -2 q-4 8 -14 8 q4 7 -2 12 q-4 -8 -8 -18z" fill="#2D2D3A"/>';
      if (kind === 'doublepi') s += '<rect x="10" y="46" width="80" height="62" rx="8" fill="rgba(20,20,28,.55)"/>';
    }
    return s;
  }
  function svgFor(c) {
    var bg = MONTH_BG[c.m - 1];
    var gid = 'hwb' + c.id;
    var s = '<svg viewBox="0 0 100 150" class="hwsvg" aria-hidden="true" preserveAspectRatio="xMidYMid meet">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + bg[0] + '"/><stop offset="1" stop-color="' + bg[1] + '"/></linearGradient></defs>' +
      '<rect x="1.5" y="1.5" width="97" height="147" rx="10" fill="url(#' + gid + ')" stroke="rgba(255,255,255,.55)" stroke-width="2"/>' +
      '<rect x="4" y="4" width="92" height="142" rx="8" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="1"/>' +
      motifSvg(c.m, c.kind);
    /* 월 표시 (왼쪽 위) */
    s += '<rect x="5" y="5" width="34" height="22" rx="8" fill="rgba(15,20,20,.72)"/>' +
      '<text x="22" y="21" text-anchor="middle" font-size="14" font-weight="900" fill="#FFF7E0">' + c.m + (UI.monthUnit || '') + '</text>';
    if (c.kind === 'gwang') {
      s += '<circle cx="72" cy="36" r="20" fill="#F6C343" stroke="#FFF7E0" stroke-width="3"/>' +
        '<circle cx="72" cy="36" r="15" fill="none" stroke="#B8860B" stroke-width="1.5"/>' +
        '<text x="72" y="42" text-anchor="middle" font-size="15" font-weight="900" fill="#5A3600">' + (UI.kindNames.gwang || '광') + '</text>';
    } else if (c.kind === 'yeol') {
      s += '<rect x="58" y="8" width="36" height="20" rx="10" fill="#D64545" stroke="#FFF7E0" stroke-width="2"/>' +
        '<text x="76" y="23" text-anchor="middle" font-size="13" font-weight="900" fill="#FFF7E0">' + (UI.kindNames.yeol || '열끗') + '</text>';
    } else if (c.kind === 'ttang') {
      var tc = { hong: '#C83737', cho: '#237A4B', cheong: '#2E5FA3', bi: '#4A6B7A' }[c.tc] || '#555';
      s += '<rect x="0" y="104" width="100" height="30" fill="' + tc + '"/>' +
        '<text x="50" y="125" text-anchor="middle" font-size="14" font-weight="900" fill="#FFF7E0">' + (UI.ttangNames[c.tc] || '') + '</text>';
    } else {
      var label = c.kind === 'doublepi' ? (UI.kindNames.doublepi || '쌍피') : (UI.kindNames.pi || '피');
      s += '<circle cx="82" cy="130" r="11" fill="rgba(255,247,224,.92)"/><text x="82" y="135" text-anchor="middle" font-size="12" font-weight="900" fill="#B42318">' + label + '</text>';
    }
    s += '</svg>';
    return s;
  }

  function cardEl(c, extraCls, tag) {
    var el = document.createElement(tag || 'div');
    el.className = 'hwcard hwcard--' + c.kind + ' hwcard--m' + c.m + (extraCls ? ' ' + extraCls : '');
    el.setAttribute('data-hw-card', String(c.id));
    el.setAttribute('data-hw-month', String(c.m));
    el.setAttribute('aria-label', cardLabel(c));
    el.title = cardLabel(c);
    el.innerHTML = svgFor(c);
    return el;
  }

  function miniChip(c) {
    var el = document.createElement('span');
    el.className = 'hwmini hwmini--' + c.kind;
    el.textContent = c.m + (UI.monthUnit || '');
    el.title = cardLabel(c);
    return el;
  }

  /* ============================ 화면 ============================ */
  var STAGE_COUNT = 5;
  var STAGES = []; for (var i = 0; i < STAGE_COUNT; i++) STAGES.push({ n: i });

  KP.register('hwatu', {
    titleKey: 'g_hwatu',
    stages: STAGES,
    render: function (root, ctx) {
      var seed = 7100 + ctx.stage * 97;
      var st = newRound(seed);
      var alive = true, timer = 0, awaiting = false, aiBusy = false;
      ctx.onCleanup(function () { alive = false; clearTimeout(timer); });

      var status = KP.h('div', { class: 'statusbar hw__status', 'aria-live': 'polite', 'data-hw-status': '1' });
      var scoreLine = KP.h('div', { class: 'hw__score', 'data-hw-score': '1' });
      var aiRow = KP.h('div', { class: 'hw__row hw__row--ai' });
      var fieldRow = KP.h('div', { class: 'hw__field', 'data-hw-field': '1' });
      var meHead = KP.h('div', { class: 'hw__rowhead' });
      var handRow = KP.h('div', { class: 'hw__hand', 'data-hw-handrow': '1' });
      var gotRow = KP.h('div', { class: 'hw__gotrow' });
      var ctrl = KP.h('div', { class: 'hw__ctrl' });
      var slot = KP.h('div', { class: 'hw__slot' });
      var wrap = KP.h('div', { class: 'hw' }, [scoreLine, status, aiRow, fieldRow, meHead, handRow, gotRow, ctrl, slot]);
      root.appendChild(wrap);

      function logLine(txt) { st.log.push(txt); }

      function dumpEvents(evs) {
        evs.forEach(function (e) {
          if (e.t === 'bomb') logLine(Lf('bomb', { month: e.month + (UI.monthUnit || '') }));
          else if (e.t === 'shake') logLine(Lf('shake', { month: e.month + (UI.monthUnit || '') }));
          else if (e.t === 'shakeHit') logLine(Lf('shakeHit', { month: e.month + (UI.monthUnit || '') }));
          else if (e.t === 'play') {
            logLine(e.who === 'p' ? Lf('youPlayed', { card: cardLabel(e.card) }) : Lf('aiPlayed', { card: cardLabel(e.card) }));
            if (e.took) logLine(Lf('took', { card: cardLabel(e.fieldCard || e.card) }));
            else logLine(Lf('toField', { card: cardLabel(e.card) }));
          } else if (e.t === 'draw') {
            logLine(Lf('drawCard', { card: cardLabel(e.card) }));
            if (e.took) logLine(Lf('drawTook', { card: cardLabel(e.card) }));
            else if (e.ppeok) logLine(L('ppeok'));
          }
        });
      }

      function paint() {
        if (!alive) return;
        var p = scoreOf(st.pGot), a = scoreOf(st.aGot);
        scoreLine.textContent = Lf('scoreShot', { p: p.total, a: a.total, n: 7 }) + (st.goCount ? ' · ' + L('go') + ' ' + st.goCount : '');
        /* AI */
        KP.clear(aiRow);
        var aiInfo = KP.h('div', { class: 'hw__who' }, [KP.h('b', { text: L('aiName') }), KP.h('span', { text: ' ' + Lf('aiHandLabel', { n: st.aHand.length }) })]);
        aiRow.appendChild(aiInfo);
        var backs = KP.h('div', { class: 'hw__backs' });
        for (var i = 0; i < st.aHand.length; i++) backs.appendChild(KP.h('span', { class: 'hwback' }));
        aiRow.appendChild(backs);
        var agot = KP.h('div', { class: 'hw__got' });
        st.aGot.forEach(function (c) { agot.appendChild(miniChip(c)); });
        aiRow.appendChild(agot);
        /* 바닥 */
        KP.clear(fieldRow);
        st.field.forEach(function (c) { fieldRow.appendChild(cardEl(c, 'hwcard--field')); });
        if (!st.field.length) fieldRow.appendChild(KP.h('span', { class: 'hw__empty', text: L('nothing') }));
        /* 내 손패 */
        KP.clear(meHead);
        meHead.appendChild(KP.h('b', { text: L('meName') }));
        meHead.appendChild(KP.h('span', { text: ' · ' + Lf('myHandLabel', { n: st.pHand.length }) }));
        KP.clear(handRow);
        st.pHand.forEach(function (c, idx) {
          var b = cardEl(c, 'hwcard--hand', 'button');
          b.type = 'button';
          b.setAttribute('data-hw-hand', String(idx));
          b.disabled = st.over || st.turn !== 'p' || awaiting || aiBusy;
          b.addEventListener('click', function () { humanPlay(idx); });
          handRow.appendChild(b);
        });
        /* 내가 모은 패 */
        KP.clear(gotRow);
        gotRow.appendChild(KP.h('span', { class: 'hw__gotlabel', text: L('myGotLabel') + ' (' + p.total + '):' }));
        st.pGot.forEach(function (c) { gotRow.appendChild(miniChip(c)); });
        /* 상태 */
        if (st.over) {
          status.textContent = (st.result && st.result.draw) ? L('drawTitle') : (st.result && st.result.settle && st.result.settle.winner === 'p' ? L('winTitle') : L('loseTitle'));
        } else if (awaiting) {
          status.textContent = Lf('myChallenge', { n: p.total });
        } else if (st.turn === 'p') {
          status.textContent = L('myTurn');
        } else {
          status.textContent = aiBusy ? L('aiTurn') : (st.log[st.log.length - 1] || L('aiTurn'));
        }
        /* 고/스톱 버튼 */
        KP.clear(ctrl);
        if (st.turn === 'p' && !st.pHand.length && st.stock.length && !awaiting && !aiBusy && !st.over) {
          var bDraw = KP.h('button', { class: 'btn btn--primary hw__btn', type: 'button', 'data-hw-draw': '1' }, L('btnDraw'));
          bDraw.addEventListener('click', humanDraw);
          ctrl.appendChild(bDraw);
        }
        if (awaiting && !st.over) {
          var bGo = KP.h('button', { class: 'btn btn--ghost hw__btn', type: 'button', 'data-hw-go': '1' }, L('btnGo'));
          var bStop = KP.h('button', { class: 'btn btn--primary hw__btn', type: 'button', 'data-hw-stop': '1' }, L('btnStop'));
          bGo.addEventListener('click', doGo); bStop.addEventListener('click', doStop);
          ctrl.appendChild(bGo); ctrl.appendChild(bStop);
        }
        /* 최근 로그 한 줄 */
        var lastLog = status.textContent;
        wrap.setAttribute('data-hw-turn', st.over ? 'over' : (awaiting ? 'choice' : st.turn));
        wrap.setAttribute('data-hw-over', st.over ? '1' : '0');
        return lastLog;
      }

      function humanPlay(idx) {
        if (!alive || st.over || st.turn !== 'p' || awaiting || aiBusy) return;
        if (idx < 0 || idx >= st.pHand.length) return;
        st.pendingHandIdx = idx;
        var evs = takeTurnCore(st, 'p');
        dumpEvents(evs);
        if (scoreOf(st.pGot).total >= 7) {
          awaiting = true;
          paint();
          return;
        }
        advanceAfterHuman();
      }
      function humanDraw() {
        if (!alive || st.over || st.turn !== 'p' || awaiting || aiBusy || st.pHand.length) return;
        var evs = takeTurnCore(st, 'p');
        dumpEvents(evs);
        if (scoreOf(st.pGot).total >= 7) { awaiting = true; paint(); return; }
        advanceAfterHuman();
      }
      function advanceAfterHuman() {
        if (!st.pHand.length && !st.stock.length) { finishRound(finishExhausted(st)); return; }
        st.turn = 'a'; aiBusy = true; paint();
        timer = setTimeout(aiTurn, 380);
      }
      function aiTurn() {
        if (!alive || st.over) return;
        var evs = takeTurnCore(st, 'a');
        dumpEvents(evs);
        var as = scoreOf(st.aGot).total;
        if (as >= 7) {
          var remaining = st.pHand.length + st.stock.length;
          var shouldStop = (as >= 10) || (st.goCount >= 2) || (remaining <= 4);
          if (shouldStop) {
            aiBusy = false;
            logLine(L('aiStop'));
            finishRound({ draw: false, settle: settle(st, 'a', 'stop') });
            return;
          }
          st.goCount++; st.goBy.push('a'); logLine(L('aiGo'));
        }
        if (!st.aHand.length && !st.stock.length) { aiBusy = false; finishRound(finishExhausted(st)); return; }
        aiBusy = false; st.turn = 'p'; paint();
      }
      function doGo() {
        if (!alive || !awaiting) return;
        awaiting = false; st.goCount++; st.goBy.push('p'); logLine(L('btnGo'));
        paint(); advanceAfterHuman();
      }
      function doStop() {
        if (!alive || !awaiting) return;
        awaiting = false;
        finishRound({ draw: false, settle: settle(st, 'p', 'stop') });
      }

      function breakdownHtml(res) {
        var w = res.base, l = res.lose;
        function lines(s, isWin) {
          var out = [];
          if (s.gwangScore) out.push(L('scoreGwang') + ' ' + s.gwang + L('gwangUnit') + ' ' + s.gwangScore);
          if (s.godori) out.push(L('scoreGodori') + ' +' + s.godori);
          if (s.yeolScore) out.push(L('scoreYeol') + ' ' + s.yeol + L('yeolUnit') + ' +' + s.yeolScore);
          if (s.hong) out.push(L('scoreHong') + ' +' + s.hong);
          if (s.cheong) out.push(L('scoreCheong') + ' +' + s.cheong);
          if (s.cho) out.push(L('scoreCho') + ' +' + s.cho);
          if (s.ttangScore) out.push(L('scoreTtang') + ' ' + s.ttang + L('ttangUnit') + ' +' + s.ttangScore);
          if (s.piScore) out.push(L('scorePi') + ' ' + s.pi + L('piUnit') + ' +' + s.piScore);
          if (!out.length) out.push(L('nothing'));
          return out.join(' · ');
        }
        var bd = KP.h('div', { class: 'hw__bd', 'data-hw-breakdown': '1' });
        bd.appendChild(KP.h('div', { class: 'hw__bdrow' }, [KP.h('b', { text: L('myResultLabel') + ' ' }), KP.h('span', { text: lines(res.winner === 'p' ? w : l, res.winner === 'p') + ' → ' + (res.winner === 'p' ? w.total : l.total) + '점' })]));
        bd.appendChild(KP.h('div', { class: 'hw__bdrow' }, [KP.h('b', { text: L('aiResultLabel') + ' ' }), KP.h('span', { text: lines(res.winner === 'p' ? l : w, res.winner === 'a') + ' → ' + (res.winner === 'p' ? l.total : w.total) + '점' })]));
        var extras = [];
        if (res.bonus) extras.push(L('goBonus') + ' +' + res.bonus);
        res.flags.forEach(function (f) { extras.push(L(f)); });
        if (res.mult > 1) extras.push(L('mult') + ' ×' + res.mult);
        bd.appendChild(KP.h('div', { class: 'hw__bdrow hw__bdrow--mult', text: extras.length ? extras.join(' · ') + ' → ' + Lf('totalScore', { n: res.score }) : Lf('totalScore', { n: res.score }) }));
        return bd;
      }

      function finishRound(res0) {
        if (st.over) return;
        st.over = true; aiBusy = false; awaiting = false; clearTimeout(timer);
        st.result = res0 || {};
        paint();
        KP.clear(slot);
        if (res0.draw) {
          slot.appendChild(KP.h('div', { class: 'result', 'data-hw-result': 'draw' }, [
            KP.h('h3', { text: L('drawTitle') }),
            KP.h('p', { text: L('drawSub') }),
            KP.h('div', { class: 'ctrls' }, [
              KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-hw-again': '1', onclick: function () { ctx.restart(); } }, KP.t('again')),
              (ctx.stage < STAGE_COUNT - 1) ? KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-next': '1', onclick: function () { ctx.setStage(ctx.stage + 1); } }, KP.t('nextRound')) : null
            ])
          ]));
          if (KP.pwa && KP.pwa.onRoundComplete) { try { KP.pwa.onRoundComplete(); } catch (e) {} }
          return;
        }
        var res = res0.settle;
        var win = res.winner === 'p';
        if (win) {
          var cleared = ctx.clearStage({ title: L('winTitle'), sub: Lf('winSub', { score: res.score }) });
          cleared.setAttribute('data-hw-result', 'win');
          cleared.setAttribute('data-hw-score-final', String(res.score));
          /* clearStage 결과 상자에 점수 내역을 합쳐 보여준다 */
          cleared.insertBefore(breakdownHtml(res), cleared.querySelector('.ctrls'));
          slot.appendChild(cleared);
        } else {
          var box = KP.h('div', { class: 'result', 'data-hw-result': 'lose', 'data-hw-score-final': String(res.score) }, [
            KP.h('h3', { text: L('loseTitle') }),
            KP.h('p', { text: Lf('loseSub', { score: res.score }) }),
            breakdownHtml(res)
          ]);
          box.appendChild(KP.h('div', { class: 'ctrls' }, [
            KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-hw-again': '1', onclick: function () { ctx.restart(); } }, KP.t('again')),
            (ctx.stage < STAGE_COUNT - 1) ? KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-next': '1', onclick: function () { ctx.setStage(ctx.stage + 1); } }, KP.t('nextRound')) : null
          ]));
          slot.appendChild(box);
          if (KP.pwa && KP.pwa.onRoundComplete) { try { KP.pwa.onRoundComplete(); } catch (e) {} }
        }
      }

      /* 시작 이벤트(흔들기·폭탄) 로그 */
      dumpEvents(st.events.splice(0, st.events.length));
      paint();
      KP.track('hwatu_start', { stage: ctx.stage + 1 });
    }
  });
})();
