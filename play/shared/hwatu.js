/* GAMEOK v7 — 정통 1인 AI 맞고·고스톱 (한국 화투 48장 · 2인 10/10/8/20 · 고/스톱 모달 · 피박·광박·고도리·홍단·청단·초단)
   · 2026-12-21 v7: 초록 담요 바닥판 + 뒤집기 산더미 · 단계별(내 패 → 바닥 짝! → 더미 뒤집기 짝!) 연출 · 쪽/따닥/뻑/판쓸/폭탄/고도리/홍단/청단/초단/1고~6고 배너
   · 모든 화투패는 KP.hwatuArt 정통 SVG(전통 48장 도안)로 그린다. 돈·환전 없음(순수 점수).
   · 문구는 KP.data.hwatu.ui (한국어)에서만 온다. */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var D = KP.data.hwatu || { ui: {} };
  var UI = D.ui || {};
  function L(k) { return UI[k] != null ? UI[k] : k; }
  function Lf(k, vars) { var s = L(k); if (vars) for (var x in vars) s = s.split('{' + x + '}').join(vars[x]); return s; }

  /* ---------- 48장 구성 (한국 화투 정통 구성) ---------- */
  var MONTH_DEFS = [
    ['gwang', 'ttang', 'pi', 'pi'],   /* 1 송학 */
    ['yeol', 'ttang', 'pi', 'pi'],    /* 2 매조 */
    ['gwang', 'ttang', 'pi', 'pi'],   /* 3 벚꽃 */
    ['yeol', 'ttang', 'pi', 'pi'],    /* 4 흑싸리 */
    ['yeol', 'ttang', 'pi', 'pi'],    /* 5 난초 */
    ['yeol', 'ttang', 'pi', 'pi'],    /* 6 모란 */
    ['yeol', 'ttang', 'pi', 'pi'],    /* 7 홍싸리 */
    ['gwang', 'yeol', 'pi', 'pi'],    /* 8 공산 */
    ['yeol', 'ttang', 'pi', 'pi'],    /* 9 국진 */
    ['yeol', 'ttang', 'pi', 'pi'],    /* 10 단풍 */
    ['gwang', 'doublepi', 'pi', 'pi'],/* 11 오동 */
    ['gwang', 'yeol', 'ttang', 'doublepi'] /* 12 비 */
  ];
  var TTANG_COLOR = { 1: 'hong', 2: 'hong', 3: 'hong', 4: 'cho', 5: 'cho', 6: 'cheong', 7: 'cho', 9: 'cheong', 10: 'cheong', 12: 'bi' };
  var GODORI_MONTHS = [2, 4, 8];
  var TARGET = 7;

  function makeDeck() {
    var deck = [], id = 0;
    for (var m = 1; m <= 12; m++) {
      var defs = MONTH_DEFS[m - 1], piN = 0;
      for (var s = 0; s < 4; s++) {
        var kind = defs[s];
        var c = { id: id++, m: m, kind: kind, variant: s };
        if (kind === 'ttang') c.tc = TTANG_COLOR[m];
        if (kind === 'yeol' && GODORI_MONTHS.indexOf(m) >= 0) c.godori = true;
        if (kind === 'pi' || kind === 'doublepi') c.variant = piN++;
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

  /* ---------- 점수 계산 ---------- */
  function scoreOf(got) {
    var g = 0, y = 0, t = 0, pi = 0, rain = false, hasT = {}, hong = 0, cheong = 0, cho = 0, godoriN = 0;
    got.forEach(function (c) {
      if (c.kind === 'gwang') { g++; if (c.m === 12) rain = true; }
      else if (c.kind === 'yeol') { y++; if (c.godori) godoriN++; }
      else if (c.kind === 'ttang') { t++; hasT[c.m] = 1; }
      else if (c.kind === 'doublepi') pi += 2;
      else if (c.kind === 'pi') pi += 1;
    });
    var gwangScore = 0;
    if (g >= 5) gwangScore = 15; else if (g === 4) gwangScore = 4; else if (g === 3) gwangScore = rain ? 2 : 3;
    var godori = godoriN >= 3 ? 5 : 0;
    var yeolScore = y >= 5 ? y - 4 : 0;
    if (hasT[1] && hasT[2] && hasT[3]) hong = 3;
    if (hasT[6] && hasT[9] && hasT[10]) cheong = 3;
    if (hasT[4] && hasT[5] && hasT[7]) cho = 3;
    var ttangScore = t >= 5 ? t - 4 : 0;
    var piScore = pi >= 10 ? pi - 9 : 0;
    var total = gwangScore + godori + yeolScore + hong + cheong + cho + ttangScore + piScore;
    var groups = { gwang: [], yeol: [], ttang: [], pi: [] };
    var gOf = function (c) { return c.kind === 'gwang' ? 'gwang' : (c.kind === 'yeol' ? 'yeol' : (c.kind === 'ttang' ? 'ttang' : 'pi')); };
    got.forEach(function (c) { groups[gOf(c)].push(c); });
    return { gwang: g, gwangScore: gwangScore, yeol: y, yeolScore: yeolScore, godori: godori, godoriN: godoriN,
      ttang: t, hong: hong, cheong: cheong, cho: cho, ttangScore: ttangScore,
      pi: pi, piCards: groups.pi.length, piScore: piScore, total: total, groups: groups };
  }

  function settle(st, winner, reason) {
    var wGot = winner === 'p' ? st.pGot : st.aGot, lGot = winner === 'p' ? st.aGot : st.pGot;
    var w = scoreOf(wGot), l = scoreOf(lGot);
    var wGo = 0, lGo = 0;
    st.goBy.forEach(function (x) { if (x === winner) wGo++; else lGo++; });
    var mult = 1, flags = [];
    /* 정통 고(go): 1고 = +1점, 2고 = +2점, 3고부터 (점수+고수)×2, 4고 ×4, 5고 ×8 ... */
    var goAdd = 0, goMult = 1;
    if (wGo > 0) {
      if (wGo === 1) goAdd = 1;
      else if (wGo === 2) goAdd = 2;
      else { goAdd = wGo; goMult = Math.pow(2, wGo - 2); }
      flags.push('gomult');
    }
    /* 고박: 고를 불렀다가 진 사람 — 부른 횟수와 무관하게 ×2 */
    if (lGo > 0) { mult *= 2; flags.push('gobak'); }
    /* 광박: 승자가 광으로 득점(3광 이상) + 진 사람 광 0장 */
    if (w.gwangScore > 0 && l.gwang === 0) { mult *= 2; flags.push('gwangbak'); }
    /* 피박: 진 사람 피 7장 이하(2인 맞고) / 5장 이하(3인 고스톱) + 승자가 피로 득점(10장 이상) */
    var piThreshold = (st.players === 3) ? 5 : 7;
    if (l.pi <= piThreshold && w.piScore > 0) { mult *= 2; flags.push('pibak'); }
    /* 멍따: 한 사람이 열끗 7장 이상 모으면 ×2 */
    if (w.yeol >= 7) { mult *= 2; flags.push('meongtta'); }
    /* 흔들기: 선언자가 이기면 ×2, 상대가 선언한 달 4장을 모두 가져가면 흔들 잡기 ×2 */
    var wDecl = (st.decl && st.decl[winner]) || [], lDecl = (st.decl && st.decl[winner === 'p' ? 'a' : 'p']) || [];
    var cntMonth = {}; wGot.forEach(function (c) { cntMonth[c.m] = (cntMonth[c.m] || 0) + 1; });
    var hundeulWin = wDecl.length > 0;
    var hundeulSteal = lDecl.some(function (m) { return cntMonth[m] === 4; });
    if (hundeulWin) { mult *= 2; flags.push('hundeul'); }
    if (hundeulSteal) { mult *= 2; flags.push('hundeulHit'); }
    var wBombs = (st.bombs && st.bombs[winner]) || 0;
    if (wBombs > 0) { mult *= Math.pow(2, wBombs); flags.push('bombmult'); }
    var score = Math.round((w.total + goAdd) * goMult * mult);
    if (reason === 'chongtong') { flags.push('chongtong'); if (score < 30) score = 30; }
    return { winner: winner, reason: reason, score: score, base: w, lose: l, bonus: 0, bombCount: wBombs, mult: mult * goMult, flags: flags, wGo: wGo, lGo: lGo };
  }

  function newRound(seed, stage) {
    var deck = KP.shuffle(makeDeck(), KP.rng((seed || 1) >>> 0));
    return {
      stage: stage || 0, seed: seed || 1, rnd: KP.rng(((seed || 1) + 7919) >>> 0),
      pHand: deck.slice(0, 10), aHand: deck.slice(10, 20), field: deck.slice(20, 28), stock: deck.slice(28),
      pGot: [], aGot: [], turn: 'p', over: false, target: TARGET, goCount: 0, goBy: [], goP: 0, goA: 0, log: [],
      decl: { p: [], a: [] }, bombs: { p: 0, a: 0 }, ppeokBy: {}, ppeokN: { p: 0, a: 0 },
      /* 정통 고 규칙: 직전에 고를 부른 점수 — 다음 고는 이 점수 +1 이상일 때만 가능 */
      lastGo: { p: 0, a: 0 },
      /* 라운드마다 AI 전략 성향(다양한 전략 분기) — 고정된 한 가지 패턴 반복 방지 */
      aiStyle: ((seed || 1) % 5)
    };
  }
  function lockedMonthCount(st, m) { var n = 0; st.field.forEach(function (c) { if (c.locked && c.m === m) n++; }); return n; }
  function checkHundeul(st, who) {
    var counts={}, out=[];
    (who==='p'?st.pHand:st.aHand).forEach(function(c){counts[c.m]=(counts[c.m]||0)+1;});
    Object.keys(counts).forEach(function(k){
      var m=Number(k);
      if(counts[k]===3 && st.decl[who].indexOf(m)<0 &&
         !(who==='p' && st.skipped && st.skipped[m]) && !st.field.some(function(c){return c.m===m;})) out.push(m);
    });
    return out;
  }
  function detectDecl(st) {
    st.decl.a=st.decl.a.concat(checkHundeul(st,'a'));
    return st;
  }
  function declHit(st, who, month) {
    /* 흔들어 둔 달의 4번째 패를 누가 가져갔는지 */
    var decl = st.decl || { p: [], a: [] };
    var opp = who === 'p' ? 'a' : 'p';
    if (decl[who] && decl[who].indexOf(month) >= 0) return 'self';
    if (decl[opp] && decl[opp].indexOf(month) >= 0) return 'steal';
    return '';
  }
  function findMatches(st, month) {
    var out = [];
    for (var i = 0; i < st.field.length; i++) if (st.field[i].m === month && !st.field[i].locked) out.push(i);
    return out;
  }
  function bestMatchIdx(st, month) {
    var idxs = findMatches(st, month), bi = -1, bv = -1;
    idxs.forEach(function (i) { if (value(st.field[i]) > bv) { bv = value(st.field[i]); bi = i; } });
    return bi;
  }
  function gotOf(st, who) { return who === 'p' ? st.pGot : st.aGot; }
  function takeFromField(st, who, card, chosenIdx) {
    var got = gotOf(st, who);
    var matches = findMatches(st, card.m);
    if (matches.length === 3) {
      var taken = matches.map(function (i) { return st.field[i]; });
      for (var k = matches.length - 1; k >= 0; k--) st.field.splice(matches[k], 1);
      taken.forEach(function (fc) { got.push(fc); });
      got.push(card);
      return { took: true, fieldCard: taken[0], fieldCards: taken };
    }
    var idx = (chosenIdx != null && chosenIdx >= 0 && chosenIdx < st.field.length && st.field[chosenIdx].m === card.m && !st.field[chosenIdx].locked) ? chosenIdx : bestMatchIdx(st, card.m);
    if (idx >= 0) {
      var fc = st.field.splice(idx, 1)[0];
      got.push(fc); got.push(card);
      return { took: true, fieldCard: fc };
    }
    st.field.push(card);
    return { took: false };
  }
  



  var AI_STYLE_NAMES = ['balanced', 'greedy', 'gwang', 'yeol', 'pi'];
  function aiSetProgress(st, color) {
    /* AI가 이미 모은 띠 중 같은 단(홍단·청단·초단) 2장을 모았으면 그 색이 완성에 가깝다 */
    var need = {}, own = {};
    st.aGot.forEach(function (c) { if (c.kind === 'ttang' && c.tc) own[c.tc] = (own[c.tc] || 0) + 1; });
    if (color && own[color] === 2) need[color] = 3; /* 다음 한 장이 단 완성 */
    return need;
  }
  function aiCardScore(st, c, style) {
    var hand = st.aHand;
    var s = 0;
    /* 뻑으로 잠긴 달의 4번째 패 — 회수(자뻑 포함) 최우선 */
    if (lockedMonthCount(st, c.m) > 0) return 80 + value(c);
    var mi = bestMatchIdx(st, c.m);
    var sameInHand = 0;
    hand.forEach(function (h) { if (h.id !== c.id && h.m === c.m) sameInHand++; });
    if (mi >= 0) {
      var fc = st.field[mi];
      s = value(fc) + value(c) * 0.4;
      if (findMatches(st, c.m).length > 1) s += 2.5 + value(c) * 0.1;
      /* 쌍피·고득점 패 회수 가치 */
      if (fc.kind === 'doublepi' || c.kind === 'doublepi') s += 3.2;
      if (fc.kind === 'gwang' || c.kind === 'gwang') s += 2.2;
      /* 폭탄: 손에 같은 달 2장 더 + 바닥 1장 → 4장 완성 폭탄 */
      if (sameInHand >= 2) s += 14;
      if (c.godori) s += 6.5;
      /* 고도리 진행: 2·4·8월 열끗을 이미 1~2장 모았으면 가치 상승 */
      if (c.godori) {
        var ownG = 0; st.aGot.forEach(function (g) { if (g.godori) ownG++; });
        if (ownG >= 1) s += 3.5 + ownG * 1.5;
      }
      /* 띠 단 완성·진행 (홍단 1·2·3 / 청단 6·9·10 / 초단 4·5·7) */
      if (c.kind === 'ttang' && c.tc) {
        var col = c.tc, ownC = 0;
        st.aGot.forEach(function (g) { if (g.kind === 'ttang' && g.tc === col) ownC++; });
        s += 2 + ownC * (ownC >= 2 ? 4 : 1.5);
      }
      /* 열끗 5장·피 10장 임박 보너스 */
      if (c.kind === 'yeol') { var yOwn = 0; st.aGot.forEach(function (g) { if (g.kind === 'yeol') yOwn++; }); if (yOwn === 4) s += 3; }
      if (c.kind === 'pi' || c.kind === 'doublepi') { var pOwn = 0; st.aGot.forEach(function (g) { if (g.kind === 'pi') pOwn++; else if (g.kind === 'doublepi') pOwn += 2; }); if (pOwn >= 8) s += 2.5; }
    } else {
      /* 짝이 없어 바닥에 버려야 하는 패 — 소중한 패를 아끼고 피를 우선 버린다 */
      s = -value(c) * (c.kind === 'gwang' ? 0.9 : (c.kind === 'yeol' ? 0.55 : 0.28));
      if (c.godori) s -= 3;
      if (sameInHand >= 1) s -= 2; /* 같은 달을 손에 더 쥐고 있으면 버리기 아까움(뻑·폭탄 가능성) */
    }
    /* 라운드 성향(변칙 전략) */
    var stg = st.stage || 0;
    var styleW = [1, 1.08, 1.12, 1.05, 0.95][style || 0];
    if ((style === 2) && c.kind === 'gwang') s *= styleW;
    if ((style === 3) && c.kind === 'yeol') s *= styleW;
    if ((style === 4) && (c.kind === 'pi' || c.kind === 'doublepi')) s *= styleW;
    if ((style === 1) && mi >= 0) s *= 1.05;
    return s;
  }
  function aiChoosePlay(st) {
    var hand = st.aHand; if (!hand.length) return -1;
    var stg = Math.min(15, st.stage || 0);
    var style = (st.aiStyle != null ? st.aiStyle : ((st.seed || 1) % 5)) | 0;
    
    var amp = 0.18 + 0.32 * (1 - stg / 15);
    var scores = [];
    for (var i = 0; i < hand.length; i++) {
      var base = aiCardScore(st, hand[i], style);
      var noise = (st.rnd() - 0.5) * amp * 20;
      scores.push({ i: i, s: base + noise });
    }
    scores.sort(function (a, b) { return b.s - a.s; });
    
    var altP = 0.12 - 0.05 * (stg / 15);
    if (scores.length > 1 && st.rnd() < altP) {
      var gap = scores[0].s - scores[1].s;
      if (gap < 9) return scores[1].i;
    }
    return scores[0].i;
  }
  /* 고/스톱 위험-보상 판단: 점수가 낮을수록·패가 많을수록 고를 부르고, 고를 거듭할수록 신중해진다 */
  function aiGoChance(score, goA, remain, stageNo) {
    var base;
    if (score <= 8) base = 0.88;
    else if (score <= 10) base = 0.72;
    else if (score <= 12) base = 0.50;
    else if (score <= 14) base = 0.30;
    else base = 0.12;
    base *= Math.pow(0.82, goA || 0);            /* 1고 0.82x · 2고 0.67x · 3고 0.55x — 원고·투고·쓰리고가 자연스럽게 나온다 */
    if (remain <= 2) base *= 0.55; else if (remain <= 4) base *= 0.82;
    var lv = Math.min(8, 1 + Math.floor((stageNo || 0) / 2));
    base *= 0.86 + lv * 0.03;                    /* 고급일수록 조금 더 합리적으로 */
    return Math.max(0.06, Math.min(0.94, base));
  }
  function aiDecideGo(score, goA, remain, stageNo, rand01) {
    /* 반환: 'stop' = 스톱 · 'go' = 고 · 'wait' = 아직 고 불가(점수 상승 대기) */
    var last = (arguments.length > 5 && arguments[5] != null) ? arguments[5] : 0;
    if (score < last + 1) return 'wait';       /* 정통 고 규칙: 직전 고 점수 +1 이상이어야 다음 고 가능 */
    if (remain <= 0) return 'stop';
    var p = aiGoChance(score, goA, remain, stageNo);
    return (rand01 < p) ? 'go' : 'stop';
  }

  KP.logic = KP.logic || {};
  KP.logic.hwatu = {
    makeDeck: makeDeck, newRound: newRound, scoreOf: scoreOf, settle: settle, findMatches: findMatches,
    takeFromField: takeFromField, aiChoosePlay: aiChoosePlay, cardLabel: cardLabel, value: value, target: TARGET,
    detectDecl: detectDecl, checkHundeul: checkHundeul, lockedMonthCount: lockedMonthCount,
    aiCardScore: aiCardScore, aiGoChance: aiGoChance, aiDecideGo: aiDecideGo, AI_STYLE_NAMES: AI_STYLE_NAMES
  };

  var STAGE_COUNT = 16;
  var STAGES = []; for (var i = 0; i < STAGE_COUNT; i++) STAGES.push({ n: i });
  var AI_STEP_MS = 520, PLAYER_STEP_MS = 260;

  KP.register('hwatu', {
    titleKey: 'g_hwatu',
    stages: STAGES,
    render: function (root, ctx) {
      if (ctx && ctx.duel) root.appendChild(KP.h('div', { class: 'statusbar', text: '1:1 친선 대결은 준비 중이에요 — 혼자 AI와 먼저 즐겨 보세요!' }));
      var big = !!(window.KP.room && KP.room.bigFor && KP.room.bigFor('hwatu'));
      var stageNo = big ? 15 : (ctx.stage || 0);
      var seed = (((Date.now() & 0x7fffffff) ^ Math.floor(Math.random() * 0x7fffffff) ^ (stageNo * 2654435761)) >>> 0) || 1;
      var st = detectDecl(newRound(seed, stageNo));
      var alive = true, timer = 0, phase = 'p_turn'; /* p_turn | modal_choice | modal_gostop | busy | a_turn | over */
      var pendingChoice = null, prevFlags = {};
      var declarations = [], turnStart = 0;
      function declare(who, points, count, finalCard) {
        var action = count ? (GO_SPEAK[count] || count + '고') : (finalCard ? '마지막 패 · 스톱' : '스톱');
        var line = (who === 'a' ? 'AI ' : '나 ') + turnStart + '점 → ' + points + '점 · ' + action;
        declarations.push(line);
        st.log.push(line);
        return line;
      }
      function showHistory(box) {
        if (!declarations.length) return;
        var trace = KP.h('div', { 'data-mtg-declarations':'1' });
        trace.style.cssText='margin:6px 0;padding:7px 10px;border-radius:8px;background:#eaf3ff;color:#143769;font:700 15px/1.5 system-ui;text-align:left';
        declarations.forEach(function(line){trace.appendChild(KP.h('div',{text:line}));});
        box.appendChild(trace);
      }
      /* 뻑→finishEvents→afterTurnResolved→nextTurn 구간 멈춤 방지: 3초 busy 워치독 + try/catch */
      var busyAt = 0, busyWho = null, busyWatch = 0;
      function busyBeat(who) { if (who) busyWho = who; busyAt = Date.now(); }
      function busyDone() { busyAt = 0; busyWho = null; }
      function safeFn(fn, tag) {
        return function () {
          try { return fn.apply(this, arguments); }
          catch (eW) { try { st.log.push('err:' + (tag || '') + ':' + (eW && eW.message ? eW.message : eW)); } catch (eX) {} }
        };
      }

      try { document.getElementById('gameview').classList.add('gv--matgo'); } catch (e) {}
      ctx.onCleanup(function () {
        alive = false; clearTimeout(timer); clearInterval(busyWatch);
        try { clearTimeout(hintTimer); } catch (eHT) {}
        clearFly();
        try { document.getElementById('gameview').classList.remove('gv--matgo'); } catch (e) {}
      });
      /* 3초 busy 워치독 — 애니메이션·콜백이 어느 단계에서든 멈추면 턴을 안전 복구한다 */
      busyWatch = setInterval(function () {
        try {
          if (!alive || !busyAt) return;
          if (phase === 'busy' && (Date.now() - busyAt) > 3000) {
            busyAt = 0;
            var w = busyWho || 'a'; busyWho = null;
            try { clearFly(); } catch (eF) {}
            try { clearTimeout(timer); } catch (eT) {}
            try { st.log.push('watchdog-recover:' + w); } catch (eL) {}
            if (st.over) { phase = 'over'; return; }
            try { afterTurnResolved(w); }
            catch (eR) { try { phase = (w === 'a') ? 'p_turn' : 'a_turn'; paint(); } catch (eP) {} }
          }
        } catch (eI) {}
      }, 250);

      var scoreBar = KP.h('div', { class: 'mtg__scorebar', 'data-mtg-scorebar': '1' });
      var aiHead = KP.h('div', { class: 'mtg__aihead' });
      var aiGot = KP.h('div', { class: 'mtg__got mtg__got--ai', 'data-mtg-aigot': '1' });
      var stockEl = KP.h('div', { class: 'mtg__stock', 'data-mtg-stock': '20', role: 'button', 'aria-label': '뒤집기 더미' });
      var fieldHead = KP.h('div', { class: 'mtg__fieldhead' });
      var fieldEl = KP.h('div', { class: 'mtg__field', 'data-mtg-field': '1' });
      var fxEl = KP.h('div', { class: 'mtg__fx', 'data-mtg-fx': '1', 'aria-live': 'polite' });
      /* 2026-12-24 #67193 — 바닥 패를 먼저 누르면 뜨는 1줄 안내 (초록 매트 아래쪽에 겹침 표시) */
      var hintEl = KP.h('p', { class: 'mtg__hint', 'data-mtg-hint': '1', role: 'status', 'aria-live': 'polite' });
      hintEl.hidden = true;
      var tableEl = KP.h('div', { class: 'mtg__table' }, [
        KP.h('div', { class: 'mtg__tabletop' }, [fieldHead, stockEl]),
        fieldEl, fxEl, hintEl
      ]);
      var myGot = KP.h('div', { class: 'mtg__got mtg__got--me', 'data-mtg-mygot': '1' });
      var status = KP.h('div', { class: 'mtg__status', 'aria-live': 'polite', 'data-mtg-status': '1' });
      var handEl = KP.h('div', { class: 'mtg__hand', 'data-mtg-handrow': '1' });
      var ctrl = KP.h('div', { class: 'mtg__ctrl', 'data-mtg-ctrl': '1' });
      var slot = KP.h('div', { class: 'mtg__slot', 'data-mtg-slot': '1' });
      var modalHost = KP.h('div', { class: 'mtg__modalhost' });
      var wrap = KP.h('div', { class: 'mtg', 'data-mtg': '1', 'data-mtg-turn': 'p', 'data-mtg-over': '0' }, [
        scoreBar, aiHead, aiGot,
        tableEl,
        myGot, status, handEl, ctrl, slot
      ]);
      root.appendChild(wrap);
      root.appendChild(modalHost);
      /* 2026-12-24 P0 (#72141 · #72159) — 15초 초읽기 만료(autoAct)가 빈 손패에서 아무 일도 못 하고
         무한 반복되던 문제: core TURN_ADAPTERS.hwatu.act 가 손패가 비었으면 이 훅으로 턴을 넘긴다. */
      wrap.__hwSkipEmpty = function () {
        try {
          if (!alive || st.over) return false;
          if (phase === 'p_turn' && !st.pHand.length) { stockOnly('p'); return true; }
          if (phase === 'a_turn' && !st.aHand.length) { stockOnly('a'); return true; }
        } catch (eSE) {}
        return false;
      };

      /* 2026-12-24 #67193 — 손패를 고르기 전에 바닥(하이라이트 패)을 누르면
         조용히 초읽기만 되돌리던 문제 → 「아래 손패에서 같은 달 패를 먼저 눌러 주세요!」 1줄 안내 */
      var hintTimer = 0;
      function showHintPickFirst() {
        try {
          hintEl.textContent = UI.pickHandFirst || '아래 손패에서 같은 달 패를 먼저 눌러 주세요!';
          hintEl.hidden = false;
          hintEl.classList.remove('is-pop'); try { void hintEl.offsetWidth; } catch (eOF) {}
          hintEl.classList.add('is-pop');
          try { soundPlay('bad'); } catch (eS) {}
          if (hintTimer) clearTimeout(hintTimer);
          hintTimer = setTimeout(function () { try { hintEl.hidden = true; } catch (eH) {} }, 2200);
        } catch (e) {}
      }
      fieldEl.addEventListener('click', function (ev) {
        try {
          if (!alive || st.over) return;
          if (phase !== 'p_turn') return;
          var t = ev.target;
          if (!t || !t.closest) return;
          showHintPickFirst();
          try { ev.stopPropagation(); } catch (eP) {}
        } catch (e) {}
      });

      function cardSvg(c) { return (KP.hwatuArt && KP.hwatuArt.svg) ? KP.hwatuArt.svg(c, { mode: 'ko', lang: 'ko' }) : ''; }
      function cardEl(c, cls, tag, attrs) {
        var el = document.createElement(tag || 'div');
        el.className = 'mtgcard ' + (cls || '');
        el.innerHTML = cardSvg(c);
        el.title = cardLabel(c);
        el.setAttribute('aria-label', cardLabel(c));
        el.setAttribute('data-mtg-card', String(c.id));
        el.setAttribute('data-mtg-month', String(c.m));
        el.setAttribute('data-mtg-kind', c.kind);
        if (attrs) for (var k in attrs) el.setAttribute(k, attrs[k]);
        return el;
      }
      function miniEl(c) {
        var el = document.createElement('span');
        el.className = 'mtgmini';
        el.innerHTML = cardSvg(c);
        el.title = cardLabel(c);
        el.setAttribute('data-mtg-mini-month', String(c.m));
        el.setAttribute('data-mtg-mini-card', String(c.id));
        return el;
      }
      function logLine(txt) { st.log.push(txt); if (status) status.textContent = txt; }
      function actShow(emoji, text, sfxName, opts) {
        if (!KP.act || !KP.act.show) return;
        var key = (KP.sfx && KP.sfx.voiceKeyOf) ? KP.sfx.voiceKeyOf(text) : '';
        var o = { ms: (opts && opts.ms) || 900 };
        if (key) o.voice = key; else { o.sfx = sfxName || 'gogo'; o.speak = text; }
        if (opts) for (var k in opts) if (opts[k] != null) o[k] = opts[k];
        KP.act.show(emoji, text, o);
      }
      function fxShow(text, cls, sub) {
        KP.clear(fxEl);
        try { fxEl.classList.toggle('mtg__fx--corner', cls === 'is-pair'); } catch (e) {}
        var chip = KP.h('span', { class: 'mtgfx ' + (cls || '') + (sub ? ' mtgfx--big' : '') });
        if (sub) {
          chip.appendChild(KP.h('b', { class: 'mtgfx__title', text: text }));
          chip.appendChild(KP.h('small', { class: 'mtgfx__sub', text: sub }));
        } else chip.textContent = text;
        fxEl.appendChild(chip);
        setTimeout(function () { if (chip && chip.parentNode) chip.parentNode.removeChild(chip); }, sub ? 1150 : 1000);
      }

      function gotZonesHtml(host, s, who) {
        KP.clear(host);
        /* 2026-12-30 PR #103AE (#108898) — 좌(AI)·우(내) 먹은 패 구역 주인 딱지. 고스톱은 한국어 전용 게임 → 한국어 유지 */
        try {
          host.appendChild(KP.h('div', {
            class: 'mtg__owner mtg__owner--' + (who === 'a' ? 'ai' : 'me'),
            'data-mtg-owner': who === 'a' ? 'ai' : 'me',
            'aria-hidden': 'true',
            text: who === 'a' ? '🤖 AI 먹은 패' : '🙋 내 먹은 패'
          }));
        } catch (eOwn) {}
        var zones = [['gwang', L('gwangLabel') || '광', s.groups.gwang], ['yeol', L('yeolLabel') || '열끗', s.groups.yeol],
          ['ttang', L('ttangLabel') || '띠', s.groups.ttang], ['pi', L('piLabel') || '피', s.groups.pi]];
        zones.forEach(function (z) {
          var box = KP.h('div', { class: 'mtgzone mtgzone--' + z[0], 'data-mtg-zone': z[0] + '-' + who });
          var n = z[0] === 'pi' ? s.pi : z[2].length;
          box.appendChild(KP.h('span', { class: 'mtgzone__lbl', text: z[1] + ' ' + n }));
          var cardsHost = KP.h('span', { class: 'mtgzone__cards' });
          /* AI가 먹은 패도 내 구역과 똑같이 실제 미니 카드로 착착착 쌓아 보여준다 */
          z[2].forEach(function (c, i) {
            var mini = miniEl(c), last = z[2].length - 1;
            mini.style.setProperty('--step', String(i));
            mini.style.setProperty('--frac', String(last ? i / last : 0));
            mini.style.setProperty('--angle', (last ? (i / last - .5) * 7 : 0) + 'deg');
            cardsHost.appendChild(mini);
          });
          cardsHost.setAttribute('aria-label', z[1] + ' ' + z[2].length + '장');
          box.appendChild(cardsHost);
          host.appendChild(box);
        });
      }

      var slotOrder = [2, 8, 3, 9, 1, 7, 4, 10, 0, 6, 5, 11];
      var handLayout = (function () {
        var groups = [], byMonth = {};
        st.pHand.slice().sort(function (a, b) { return a.id - b.id; }).forEach(function (c) {
          if (!byMonth[c.m]) groups.push(byMonth[c.m] = []);
          byMonth[c.m].push(c);
        });
        var first = [], rest = [];
        function fit(index, room) {
          if (!room) return true;
          for (var i = index; i < groups.length; i++) {
            if (groups[i].length > room) continue;
            first.push(groups[i]);
            if (fit(i + 1, room - groups[i].length)) return true;
            first.pop();
          }
          return false;
        }
        if (!fit(0, 5)) {
          var cards = [].concat.apply([], groups);
          return cards.map(function (c) { return [c]; });
        }
        groups.forEach(function (g) { if (first.indexOf(g) < 0) rest.push(g); });
        return first.concat(rest);
      })();
      function monthTag(c, n, locked) {
        return KP.h('span', { class: 'mtg-mark', 'aria-hidden': 'true',
          text: c.m + '월' + (locked ? ' 뻑' : n > 1 ? ' ×' + n : '') });
      }
      function paint() {
        if (!alive) return;
        var p = scoreOf(st.pGot), a = scoreOf(st.aGot);
        scoreBar.textContent = '나 ' + p.total + '점 · AI ' + a.total + '점\n' + (st.goBy.length ? '나 ' + st.goP + '고 · AI ' + st.goA + '고' : st.target + '점부터 고/스톱');
        if(st.decl.p.length)scoreBar.textContent+=' · 나 🫨 흔들';
        if(st.decl.a.length)scoreBar.textContent+=' · AI 🫨 흔들';
        scoreBar.setAttribute('data-mtg-my-score', String(p.total));
        scoreBar.setAttribute('data-mtg-ai-score', String(a.total));
        /* AI (손패는 항상 뒷면) */
        KP.clear(aiHead);
        aiHead.appendChild(KP.h('b', { text: '🤖 ' + L('aiName') }));
        var backs = KP.h('span', { class: 'mtg__backs', 'data-mtg-aibacks': String(st.aHand.length) });
        for (var i = 0; i < st.aHand.length; i++) backs.appendChild(KP.h('i', { class: 'mtgback' }));
        aiHead.appendChild(backs);
        aiHead.appendChild(KP.h('span', { class: 'mtg__aiscore', text: 'AI ' + a.total + '점' }));
        gotZonesHtml(aiGot, a, 'a');
        /* 초록 담요 바닥판: 뒤집기 산더미 + 바닥 패 */
        KP.clear(fieldHead);
        fieldHead.appendChild(KP.h('span', { text: '🎴 바닥 ' + st.field.length + '장' }));
        KP.clear(stockEl);
        var nStack = Math.min(5, Math.max(0, st.stock.length));
        for (var s = 0; s < nStack; s++) stockEl.appendChild(KP.h('i', { class: 'mtgback mtgback--stack', style: 'left:' + (s * 2) + 'px;top:' + (-s * 2) + 'px' }));
        stockEl.appendChild(KP.h('span', { class: 'mtg__stockn', text: '뒤집기 ' + st.stock.length + '장' }));

        stockEl.setAttribute('data-mtg-stock', String(st.stock.length));
        stockEl.classList.toggle('is-empty', st.stock.length === 0);
        KP.clear(fieldEl);
        var hwTurn = !st.over && phase === 'p_turn';
        var handMonth = {}, fieldMonth = {}, groups = [], bySlot = {};
        st.pHand.forEach(function (c) { handMonth[c.m] = true; });
        st.field.forEach(function (c, idx) {
          if (!fieldMonth[c.m]) groups.push(fieldMonth[c.m] = []);
          fieldMonth[c.m].push({ c: c, idx: idx });
        });
        groups.forEach(function (g) {
          var sl = g[0].c._slot;
          if (sl != null && sl < 12 && !bySlot[sl]) bySlot[sl] = g;
        });
        groups.forEach(function (g) {
          var sl = g[0].c._slot;
          if (bySlot[sl] !== g) {
            var next = 0;
            do { sl = slotOrder[next++]; } while (bySlot[sl]);
            bySlot[sl] = g;
          }
          g.forEach(function (item) { item.c._slot = sl; });
        });
        for (var sl = 0; sl < 12; sl++) {
          var group = bySlot[sl];
          if (!group) {
            fieldEl.appendChild(KP.h('i', { class: 'mtgcard mtgcard--field mtgslot', 'aria-hidden': 'true', 'data-mtg-slot-empty': String(sl) }));
            continue;
          }
          var lead = group[0].c, hit = hwTurn && !!handMonth[lead.m];
          var pile = KP.h('div', { class: 'mtg-fan' + (lead.locked ? ' mtgpile' : ''), 'data-mtg-slot': String(sl), role: 'group',
            'aria-label': lead.m + '월 ' + group.length + '장' + (lead.locked ? ' 뻑' : '') });
          if (lead.locked) {
            pile.setAttribute('data-mtg-ppeok-stack', String(lead.m));
            pile.setAttribute('data-mtg-ppeok-n', String(group.length));
          }
          group.forEach(function (item, i) {
            var c = item.c, pos = group.length === 1 ? 0 : i / (group.length - 1) - .5;
            var node = cardEl(c, 'mtgcard--field' + (c.locked ? ' mtgcard--locked' : '') + (hit ? ' hw-match-hint' : ''), 'div',
              { 'data-mtg-field-idx': String(item.idx), 'data-mtg-slot': String(sl) });
            node.style.setProperty('--fan-shift', pos * (group.length > 2 ? 38 : 32) + '%');
            node.style.setProperty('--fan-turn', pos * 10 + 'deg');
            if (c.locked) node.setAttribute('data-mtg-locked-month', String(c.m));
            if (hit) node.setAttribute('data-hw-match-hint', '1');
            pile.appendChild(node);
          });
          if (hit || group.length > 1) pile.appendChild(monthTag(lead, group.length, lead.locked));
          fieldEl.appendChild(pile);
        }
        if (!st.field.length) fieldEl.appendChild(KP.h('span', { class: 'mtg__empty', text: L('nothing') }));
        /* 내 먹은 패 4구역 + 내 손패 10장 */
        gotZonesHtml(myGot, p, 'p');
        KP.clear(handEl);
        var canPlay = hwTurn;
        /* 2026-12-30 PR #103AE addendum — 손패가 비면 빈 그룹(스페이서)을 그리지 않고 안내 한 줄만 가운데 표시(1자씩 세로 꺾임 수리) */
        if (!st.pHand.length) {
          handEl.appendChild(KP.h('span', { class: 'mtg__empty', text: '손패를 모두 냈어요' }));
        } else handLayout.forEach(function (g) {
          var holder = KP.h('div', { class: 'mtg-hand-fan' });
          holder.style.gridColumn = 'span ' + g.length;
          handEl.appendChild(holder);
          g.forEach(function (c, i) {
            var idx = st.pHand.indexOf(c);
            if (idx < 0) { holder.appendChild(KP.h('i', { class: 'mtg-spacer', 'aria-hidden': 'true' })); return; }
            var selfHit = hwTurn && !!fieldMonth[c.m];
            var b = cardEl(c, 'mtgcard--hand' + (selfHit ? ' hw-match-self' : ''), 'button', { 'data-mtg-hand': String(idx), type: 'button' });
            b.disabled = !canPlay;
            var count = fieldMonth[c.m] ? fieldMonth[c.m].length : 0;
            var locked = count && fieldMonth[c.m][0].c.locked;
            b.style.setProperty('--fan-turn', (i - (g.length - 1) / 2) * 3 + 'deg');
            b.setAttribute('data-mtg-matches', String(count));
            b.setAttribute('aria-label', cardLabel(c) + (locked ? ', 뻑 회수' : count === 3 ? ', 세 장 모두 회수' : count === 2 ? ', 두 장 중 선택' : count ? ', 짝 있음' : ', 바닥에 놓기'));
            b.appendChild(monthTag(c, 1, false));
            b.addEventListener('click', function () { humanPlay(idx); });
            if (selfHit) {
              b.setAttribute('data-hw-match-self', '1');
              /* 선택·호버·포커스 시 짝이 되는 바닥패와 이 손패가 더 밝게 빛난다 */
              var strong = function (on) {
                try {
                  var list = fieldEl.querySelectorAll('.hw-match-hint[data-mtg-month="' + c.m + '"]');
                  for (var q = 0; q < list.length; q++) list[q].classList.toggle('is-match-strong', !!on);
                  b.classList.toggle('is-match-strong', !!on);
                } catch (e2) {}
              };
              b.addEventListener('pointerenter', function () { strong(true); });
              b.addEventListener('pointerleave', function () { strong(false); });
              b.addEventListener('focus', function () { strong(true); });
              b.addEventListener('blur', function () { strong(false); });
            }
            holder.appendChild(b);
          });
        });
        /* 상태 문구 */
        if (st.over) {
          var win = st.result && st.result.settle && st.result.settle.winner === 'p';
          status.textContent = st.result && st.result.draw ? L('drawTitle') : (win ? L('winTitle') : L('loseTitle'));
        } else if (phase === 'modal_choice') status.textContent = L('choiceTitle') || '같은 달 패가 2장이에요 — 가져올 패를 고르세요';
        else if (phase === 'modal_gostop') status.textContent = Lf('myChallenge', { n: p.total });
        else if (phase === 'p_turn') status.textContent = st.pHand.some(function (c) { return fieldMonth[c.m]; }) ?
          '내 차례 · 금색은 같은 달 패예요' : '내 차례 · 바닥에 내려놓을 패를 고르세요';
        else if (phase === 'a_turn') status.textContent = L('aiTurn');
        /* 2026-12-24 P0 (#72141 · #72159) 안전망 — 빈 손패로 내 차례가 표시되면 다음 틱에 즉시 턴을 넘긴다 */
        if (!st.over && phase === 'p_turn' && !st.pHand.length && alive) {
          timer = setTimeout(safeFn(function () { if (alive && !st.over && phase === 'p_turn' && !st.pHand.length) stockOnly('p'); }, 'emptyHandHeal'), 0);
        }
        wrap.setAttribute('data-mtg-turn', st.over ? 'over' : (phase === 'modal_gostop' ? 'choice' : (phase === 'modal_choice' ? 'pick' : (phase === 'p_turn' ? 'p' : (phase === 'a_turn' ? 'a' : 'busy')))));
        wrap.setAttribute('data-mtg-over', st.over ? '1' : '0');
        wrap.setAttribute('data-mtg-go', String(st.goBy.length));
        wrap.setAttribute('data-mtg-phand', String(st.pHand.length));
        wrap.setAttribute('data-mtg-pgot', String(st.pGot.length));
      }

      /* ---------- 같은 달 2장 선택 팝업 ---------- */
      function openChoiceModal(idxs, card, done, flipped) {
        KP.clear(modalHost);
        var chosen = false, title = card.m + '월 · 가져올 패를 고르세요';
        var box = KP.h('div', { class: 'mtgmodal', 'data-mtg-choice-modal': '1', 'data-mtg-origin': flipped ? 'stock' : 'hand',
          role: 'dialog', 'aria-modal': 'true', 'aria-label': title });
        box.appendChild(KP.h('b', { class: 'mtgmodal__title', text: title }));
        box.appendChild(KP.h('span', { class: 'mtgmodal__hint', text: (flipped ? '뒤집은 패 · ' : '내가 낸 패 · ') + cardLabel(card) }));
        var preview = cardEl(card, 'mtgcard--preview', 'div');
        box.appendChild(preview);
        var row = KP.h('div', { class: 'mtgmodal__cards' });
        idxs.forEach(function (fi, i) {
          var c = st.field[fi];
          var b = cardEl(c, 'mtgcard--choice', 'button', { 'data-mtg-choice': String(fi), type: 'button' });
          var kind = c.kind === 'ttang' ? UI.ttangNames[c.tc] : UI.kindNames[c.kind];
          b.setAttribute('aria-label', (i + 1) + '번 ' + cardLabel(c) + ' 가져오기');
          b.appendChild(KP.h('span', { class: 'mtg-choice-label', text: (i + 1) + ' · ' + kind }));
          b.addEventListener('click', function () {
            if (chosen || !alive || phase !== 'modal_choice') return;
            chosen = true;
            KP.clear(modalHost);
            done(fi);
          });
          row.appendChild(b);
        });
        box.appendChild(row);
        modalHost.appendChild(box);
        try { row.firstChild.focus({ preventScroll: true }); } catch (e) {}
      }

      /* ---------- 고 / 스톱 모달 ---------- */
      function openGoStopModal(pScore) {
        KP.clear(modalHost);
        var box = KP.h('div', { class: 'mtgmodal mtgmodal--go', 'data-mtg-gostop-modal': '1', role: 'dialog', 'aria-modal': 'true' });
        box.style.cssText='max-height:90dvh;overflow:auto;overscroll-behavior:contain';
        box.appendChild(KP.h('b', { class: 'mtgmodal__title', text: '🎉 ' + Lf('goModalTitle', { n: pScore.total }) }));
        box.appendChild(KP.h('div', {class:'mtgmodal__sub',text:st.pHand.length ? '고를 선택하면 지금보다 1점 이상 더 얻어야 다시 선택할 수 있어요. 스톱하면 지금 점수로 이겨요.' : '마지막 패예요. 스톱으로 승리를 확정하세요.'}));
        box.appendChild(KP.h('div', { class: 'mtgmodal__break', text: breakdownText(pScore) }));
        var row = KP.h('div', { class: 'mtgmodal__btns' });
        var nextGo = st.goBy.filter(function (x) { return x === 'p'; }).length + 1;
        var nextMult = nextGo <= 2 ? (pScore.total + nextGo) + '점' : '×' + Math.pow(2, nextGo - 2) + ' (' + ((pScore.total + nextGo) * Math.pow(2, nextGo - 2)) + '점)';
        var bGo = KP.h('button', { class: 'btn btn--gold mtgmodal__btn', type: 'button', 'data-mtg-go-btn': '1' }, (GO_SPEAK[nextGo] || nextGo + '고') + ' · 계속' + ' (' + nextMult + ')');
        var bStop = KP.h('button', { class: 'btn btn--primary mtgmodal__btn', type: 'button', 'data-mtg-stop-btn': '1' }, L('btnStop'));
        bGo.addEventListener('click', function () { doGo(); });
        bStop.addEventListener('click', function () { doStop(); });
        if (st.pHand.length) row.appendChild(bGo); row.appendChild(bStop);
        box.appendChild(row);
        modalHost.appendChild(box);
        (st.pHand.length ? bGo : bStop).focus({preventScroll:true});
      }

      /* ---------- 차례 진행 (사람 눈에 보이는 단계별 연출) ---------- */
      /* 2026-12-21 고도화: 패 겹침(짝! 딱! 소리) → 약 430ms 정지 → 먹은 구역으로 쓱쓱 쓸어가기
         · 사람 턴과 AI 턴 모두 동일. 뒤집기 패는 휙 뒤집히며 날아간다. */
      function pace(ms) { return KP.pieceTime ? KP.pieceTime(ms) : ms; }
      var flyHost = null;
      function getFlyHost() {
        if (!flyHost || !flyHost.parentNode) {
          flyHost = KP.h('div', { class: 'mtg__flyhost', 'data-mtg-flyhost': '1' });
          document.body.appendChild(flyHost);
        }
        return flyHost;
      }
      function clearFly() { if (flyHost) { try { flyHost.innerHTML = ''; } catch (e) {} } }
      function rectOf(el) {
        var r = el.getBoundingClientRect();
        if (el.matches('.mtgcard,.mtgmini')) {
          var w = parseFloat(getComputedStyle(el).width);
          if (w > 0) return centerRect(r, w, w * 168.2 / 103.2);
        }
        return { left: r.left, top: r.top, width: r.width, height: r.height };
      }
      function centerRect(r, w, h) { return { left: r.left + r.width / 2 - w / 2, top: r.top + r.height / 2 - h / 2, width: w, height: h }; }
      function cardSize() {
        var el = fieldEl.querySelector('.mtgcard') || handEl.querySelector('.mtgcard');
        if (el) { var r = rectOf(el); if (r.width > 10) return { w: r.width, h: r.height }; }
        return { w: 58, h: 87 };
      }
      function makeFlyCard(c, back, rect) {
        var el = document.createElement('div');
        el.className = 'mtgfly' + (back ? ' is-back' : '');
        el.setAttribute('data-mtg-fly', '1');
        el.setAttribute('data-mtg-fly-month', String(c.m));
        el.setAttribute('data-mtg-fly-card', String(c.id));
        el.style.width = rect.width + 'px';
        el.style.height = rect.height + 'px';
        el.innerHTML = '<div class="mtgfly__inner">' +
          '<div class="mtgfly__face mtgfly__face--front">' + cardSvg(c) + '</div>' +
          '<div class="mtgfly__face mtgfly__face--back">' + ((KP.hwatuArt && KP.hwatuArt.backSvg) ? KP.hwatuArt.backSvg() : '') + '</div>' +
          '</div>';
        el.style.transform = 'translate(' + rect.left + 'px,' + rect.top + 'px)';
        if (!pace(1) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) el.hidden = true;
        getFlyHost().appendChild(el);
        return el;
      }
      function stopAnim(el) {
        try { if (el.getAnimations) el.getAnimations().forEach(function (a) { try { a.cancel(); } catch (e) {} }); } catch (e) {}
      }
      function placeAt(el, rect, rot) {
        el.style.width = rect.width + 'px'; el.style.height = rect.height + 'px';
        el.style.transform = 'translate(' + rect.left + 'px,' + rect.top + 'px) rotate(' + (rot || 0) + 'deg)';
      }
      function animateFly(el, fromRect, toRect, dur, opts) {
        opts = opts || {};
        var w = fromRect.width, h = fromRect.height;
        var fcx = fromRect.left + w / 2, fcy = fromRect.top + h / 2;
        var tcx = toRect.left + toRect.width / 2, tcy = toRect.top + toRect.height / 2;
        var s = toRect.width / w;
        var arcX = opts.arcX == null ? 0 : opts.arcX, arcY = opts.arcY == null ? -22 : opts.arcY;
        var mx = (fcx + tcx) / 2 + arcX, my = (fcy + tcy) / 2 + arcY;
        var r0 = opts.r0 || 0, r1 = opts.r1 || 0;
        var frames = [
          { transform: 'translate(' + (fcx - w / 2) + 'px,' + (fcy - h / 2) + 'px) scale(1) rotate(' + r0 + 'deg)' },
          { transform: 'translate(' + (mx - w / 2) + 'px,' + (my - h / 2) + 'px) scale(' + ((1 + s) / 2 + 0.08) + ') rotate(' + ((r0 + r1) / 2) + 'deg)', offset: 0.55 },
          { transform: 'translate(' + (tcx - w / 2) + 'px,' + (tcy - h / 2) + 'px) scale(' + s + ') rotate(' + r1 + 'deg)' }
        ];
        if (el.hidden || !el.animate) { el.style.transform = 'translate(' + (tcx - w / 2) + 'px,' + (tcy - h / 2) + 'px) scale(' + s + ')'; return null; }
        return el.animate(frames, { duration: dur, easing: opts.easing || 'cubic-bezier(.42,0,.25,1)', fill: 'forwards' });
      }
      function nextFieldSlotRect(card) {
        /* 2026-12-22 — 빈 슬롯(플레이스홀더) 위치를 그대로 측정해 새 패가 들어갈 자리를 정확히 계산 */
        try {
          var empties = fieldEl.querySelectorAll('[data-mtg-slot-empty]'), first = null, position = 13;
          for (var ei = 0; ei < empties.length; ei++) {
            var slot = Number(empties[ei].getAttribute('data-mtg-slot-empty'));
            var rank = slotOrder.indexOf(slot);
            if (rank < position) { first = empties[ei]; position = rank; }
          }
          if (first && first.offsetWidth > 10) return rectOf(first);
        } catch (e0) {}
        var ghost = document.createElement('div');
        ghost.className = 'mtgcard mtgcard--field mtg__ghost';
        ghost.innerHTML = cardSvg(card);
        fieldEl.appendChild(ghost);
        var r = ghost.getBoundingClientRect();
        var out = { left: r.left, top: r.top, width: r.width, height: r.height };
        if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
        if (out.width < 10) { var fr = rectOf(fieldEl); var cs = cardSize(); out = centerRect(fr, cs.w, cs.h); }
        return out;
      }
      function groupKindOf(c) { return c.kind === 'gwang' ? 'gwang' : (c.kind === 'yeol' ? 'yeol' : (c.kind === 'ttang' ? 'ttang' : 'pi')); }
      function gotZoneRect(who, kind, incoming, card) {
        var host = who === 'p' ? myGot : aiGot;
        var z = host.querySelector('[data-mtg-zone="' + kind + '-' + who + '"] .mtgzone__cards') || host;
        var r = z.getBoundingClientRect(), h = r.height, w = h * 103.2 / 168.2;
        var items = gotOf(st, who).concat(incoming || []).filter(function (c) { return groupKindOf(c) === kind; });
        var i = card ? items.indexOf(card) : items.length - 1;
        var step = Math.min(Math.max(10, Math.min(17, window.innerHeight * .016)), (r.width - w) / Math.max(1, items.length - 1));
        return { left: r.left + Math.max(i, 0) * step, top: r.top, width: w, height: h };
      }
      function voiceSay(key, vol) {
        try { if (KP.sfx && KP.sfx.voice) return KP.sfx.voice(key, vol == null ? 0.95 : vol); } catch (e) {}
        return false;
      }
      function soundPlay(name) { try { if (KP.sfx && KP.sfx.play) KP.sfx.play(name); } catch (e) {} }

      /* ===== 2026-12-22 액션 이펙트: 쪽·폭탄·뻑·따닥·쓸·피박·광박 큰 배너 + 한 줄 뜻 + 폭탄 타격/피 이동 모션 ===== */
      /* 2026-12-23 — HW_VOICE 를 모듈 스코프로 올림: 뻑 회수(4번째 패) 경로가 beginTurn 중간에 early-return 하면
         local HW_VOICE 가 미할당인 채 finishEvents 가 실행돼 TypeError → 뻑 후 멈춤(프리즈)이 발생했음. */
      var HW_VOICE = { 'is-jjok': 'jjok', 'is-ppeok': 'ppeok', 'is-bomb': 'poktan', 'is-ttadak': 'ttadak', 'is-decl': 'hundeul', 'is-godori': 'godori', 'is-hong': 'hongdan', 'is-cheong': 'cheongdan', 'is-cho': 'chodan' };
      var FX_SUB = {
        'is-jjok': '쪽! 상대 피 1장 뺏기!',
        'is-bomb': '폭탄! 손 3장+바닥 1장 4장 완성 · 상대 피 1장 뺏기 + 2배!',
        'is-ppeok': '뻑! 같은 달 세 장이 바닥에 남아요',
        'is-collect': '네 번째 패로 뻑을 가져왔어요',
        'is-ttadak': '따닥! 같은 달 두 쌍 가져오기 · 상대 피 1장 뺏기!',
        'is-pansweep': '싹쓸이! 바닥 패 모두 가져오기 · 상대 피 1장 뺏기!',
        'is-pibak': '피박! 상대 피 7장 이하 → 점수 ×2!',
        'is-gwangbak': '광박! 상대 광 0장 → 점수 ×2!',
        'is-meongtta': '멍따! 열끗 7장 이상 → 점수 ×2!',
        'is-godori': '고도리! 2·4·8월 열끗 3장 +5점',
        'is-hong': '홍단! 1·2·3월 홍띠 3장 +3점',
        'is-cheong': '청단! 6·9·10월 청띠 3장 +3점',
        'is-cho': '초단! 4·5·7월 초띠 3장 +3점'
      };
      function stealOpponentPi(who) {
        var opp = who === 'p' ? 'a' : 'p';
        var oppGot = gotOf(st, opp);
        var i = -1, k;
        for (k = 0; k < oppGot.length; k++) { if (oppGot[k].kind === 'pi') { i = k; break; } }
        if (i < 0) { for (k = 0; k < oppGot.length; k++) { if (oppGot[k].kind === 'doublepi') { i = k; break; } } }
        if (i < 0) return null;
        var c = oppGot.splice(i, 1)[0];
        gotOf(st, who).push(c);
        return c;
      }
      function flyPiSteal(who, card) {
        try {
          if (!card) return;
          var fromWho = who === 'p' ? 'a' : 'p';
          var prev = wrap.querySelector('[data-mtg-mini-card="' + card.id + '"]');
          var fromRect = prev ? rectOf(prev) : gotZoneRect(fromWho, 'pi');
          if (prev) prev.style.visibility = 'hidden';
          var toRect = gotZoneRect(who, 'pi', [], card);
          var el = makeFlyCard(card, false, fromRect);
          el.classList.add('is-pi-steal');
          el.style.zIndex = '99992';
          animateFly(el, fromRect, toRect, pace(640), { arcY: -40, arcX: who === 'p' ? -20 : 20, r0: 0, r1: who === 'p' ? 10 : -10, easing: 'cubic-bezier(.42,0,.25,1)' });
          soundPlay('deal');
          setTimeout(function () { try { if (el && el.parentNode) el.parentNode.removeChild(el); } catch (e) {} }, pace(640) + 60);
        } catch (e) {}
      }
      function tableShake() { /* 2026-12-23 사용자 지적: 폭탄을 내도 판은 흔들리지 않는다 — 카드 액션으로만 보여준다 */ }
      /* 2026-12-23 사용자 지적 — 폭탄: 빨간 빈 상자 대신 진짜 카드 앞면 3장이 부채꼴로 내려찍히고 충격 버스트와 함께 머무는 연출 */
      var BOMB_BEAT = [0, 65, 130];   /* 2026-12-30 PR #103AE (#108830) — 카드 낙하·타격음 공통 박자(0·65·130ms) */
      function bombDropFx(card, who) {
        try {
          var t = wrap.querySelector('.mtg__table'); if (!t || !card) return;
          var host = KP.h('div', { class: 'mtgbombdrop', 'data-mtg-bombdrop': '1', 'aria-hidden': 'true' });
          var pool = [];
          try { pool = gotOf(st, who || 'p').filter(function (c) { return c.m === card.m; }); } catch (eP) { pool = []; }
          var three = pool.length >= 3 ? pool.slice(pool.length - 3) : [card, card, card];
          for (var i = 0; i < 3; i++) {
            var el = document.createElement('i');
            el.className = 'mtgbombcard' + (i === 2 ? ' is-last' : '');
            el.style.setProperty('--d', BOMB_BEAT[i] + 'ms');
            el.style.setProperty('--r', ((i - 1) * 13) + 'deg');
            el.style.setProperty('--bx', ((i - 1) * 21) + 'px');
            el.innerHTML = cardSvg(three[i] || card);
            host.appendChild(el);
          }
          host.appendChild(KP.h('b', { class: 'mtgbombkkang', 'data-mtg-kkang': '1', text: '깡!' }));
          t.appendChild(host);
          setTimeout(function () { try { if (host.parentNode) host.parentNode.removeChild(host); } catch (eR) {} }, 900);
          for (var j = 0; j < 3; j++) {
            (function (jj) {
              setTimeout(function () {
                if (!alive) return;
                soundPlay('slap');
                if (jj === 2) soundPlay('kkang');   /* 마지막 '깡!' 강타 */
              }, BOMB_BEAT[jj]);
            })(j);
          }
        } catch (e) {}
      }

      /* 2026-12-30 PR #103AE (#108830 · 송중화 님 "까-까-깡 하고서 한꺼번에 나가야 하는데") — 폭탄 3장 연타 직행.
         · 느린 1장 비행(animatePlayToMatch 1.72s: 580 비행+560 정지+580 담기)을 건너뛰고, 손에 같은 달 3장 + 바닥 1장이면
           곧바로 3장이 0·65·130ms 간격으로 바닥 패 위에 부채꼴로 내려찍힌다(낙하 .20s — play.css mtgBombSlam).
         · 타격음(slap)도 0·65·130ms 완전 동기화, 마지막 타격은 'kkang' 강타음 + 버스트 플래시 + '깡!' 글자로 강조.
         · 3타 착지 직후(150ms) 4장 회수·상대 피 1장 스틸(flyPiSteal)·폭탄 배너를 한 번에 처리하고 더미 뒤집기(afterStep1)로 직결.
         · 절대 규칙 유지: 판 전체 흔들림(.mtg__table.is-shake)은 계속 OFF — 카드 액션으로만 보여준다. */
      function bombSlamFast(who, card, fieldIdx, hand, srcEl, srcRect, onDone) {
        try {
          busyBeat(who);
          var t = wrap.querySelector('.mtg__table');
          var extra = [];
          for (var hi = hand.length - 1; hi >= 0 && extra.length < 2; hi--) if (hand[hi].m === card.m) extra.push(hand[hi]);
          var three = [card, extra[1] || card, extra[0] || card];
          /* 출발 패 숨김: 낸 패 + 손에 남은 같은 달 2장 */
          try { if (srcEl) srcEl.style.visibility = 'hidden'; } catch (eH0) {}
          try {
            var sameEls = handEl.querySelectorAll('[data-mtg-month="' + card.m + '"]');
            for (var q = 0; q < sameEls.length; q++) sameEls[q].style.visibility = 'hidden';
          } catch (eH1) {}
          var host = null;
          if (t) {
            host = KP.h('div', { class: 'mtgbombdrop', 'data-mtg-bombdrop': '1', 'aria-hidden': 'true' });
            /* 바닥 패 자리로 중심 이동 — 손에서 그 자리로 곧장 내려찍는다 */
            try {
              var fEl = fieldEl.querySelector('[data-mtg-field-idx="' + fieldIdx + '"]') || fieldEl;
              var tr = rectOf(t), fr = rectOf(fEl);
              host.style.setProperty('--atx', Math.round(fr.left + fr.width / 2 - (tr.left + tr.width / 2)) + 'px');
              host.style.setProperty('--aty', Math.round(fr.top + fr.height / 2 - (tr.top + tr.height / 2)) + 'px');
            } catch (ePos) {}
            for (var i = 0; i < 3; i++) {
              var el = document.createElement('i');
              el.className = 'mtgbombcard' + (i === 2 ? ' is-last' : '');
              el.style.setProperty('--d', BOMB_BEAT[i] + 'ms');
              el.style.setProperty('--r', ((i - 1) * 13) + 'deg');
              el.style.setProperty('--bx', ((i - 1) * 21) + 'px');
              el.innerHTML = cardSvg(three[i]);
              host.appendChild(el);
            }
            host.appendChild(KP.h('b', { class: 'mtgbombkkang', 'data-mtg-kkang': '1', text: '깡!' }));
            t.appendChild(host);
            setTimeout(function () { try { if (host && host.parentNode) host.parentNode.removeChild(host); } catch (eR) {} }, 900);
          }
          /* 타격음 0 · 65 · 130ms — 마지막 타격은 강타(깡!) */
          setTimeout(function () { if (alive) soundPlay('slap'); }, BOMB_BEAT[0]);
          setTimeout(function () { if (alive) soundPlay('slap'); }, BOMB_BEAT[1]);
          setTimeout(function () {
            if (!alive) return;
            soundPlay('slap');
            soundPlay('kkang');
          }, BOMB_BEAT[2]);
          /* 3타 착지 직후(150ms) 상태 반영 → 상대 피 1장 스틸 → 더미 뒤집기로 직결 */
          setTimeout(function () {
            if (!alive || st.over) { try { clearFly(); } catch (eC) {} return; }
            var moved = 0, g = gotOf(st, who);
            takeFromField(st, who, card, fieldIdx);
            for (var hk = hand.length - 1; hk >= 0 && moved < 2; hk--) {
              if (hand[hk].m === card.m) { g.push(hand.splice(hk, 1)[0]); moved++; }
            }
            st.bombs = st.bombs || { p: 0, a: 0 };
            st.bombs[who] = (st.bombs[who] || 0) + 1;
            var sc = stealOpponentPi(who);
            var dh = declHit(st, who, card.m);
            var title = '폭탄! ' + card.m + '월' + (dh === 'self' ? ' · 흔들 성공!' : (dh === 'steal' ? ' · 흔들 잡기!' : ''));
            try { paint(); } catch (eP) {}
            try { busyBeat(who); } catch (eB) {}
            /* 배너: 기존 폭탄 이벤트와 같은 음성 콜아웃 우선, 없으면 fxShow */
            var evSide = (who === 'p') ? 'me' : 'opp';
            var spoken = false;
            try {
              if (KP.voice && KP.voice.callout && KP.voice.CLIPS && KP.voice.CLIPS['poktan']) {
                KP.voice.callout('poktan', evSide, { text: title, sub: FX_SUB['is-bomb'] || '', ms: 1450, ko: true });
                spoken = true;
              } else if (KP.voice && KP.voice.showBadge) {
                KP.voice.showBadge('poktan', evSide, { text: title, sub: FX_SUB['is-bomb'] || '', ms: 1450, ko: true });
                voiceSay('poktan');
                spoken = true;
              } else if (KP.act && KP.act.show) { KP.act.show('💥', title, { voice: 'poktan', ms: 1150 }); spoken = true; }
            } catch (eV) {}
            if (!spoken) { try { fxShow(title, 'is-bomb', FX_SUB['is-bomb']); } catch (eF) {} }
            if (sc) setTimeout(function () { if (alive) flyPiSteal(who, sc); }, 170);
            try { onDone(); } catch (eD) { try { afterTurnResolved(who); } catch (eD2) {} }
          }, 150);
        } catch (e) {
          try { onDone(); } catch (e2) {}
        }
      }

      /* 낸 패(또는 뒤집은 패) → 바닥 같은 달 패 위로 겹침(딱! 짝!) → 정지 → 먹은 구역으로 쓱쓱 */
      function animatePlayToMatch(who, card, fieldIdx, sourceRect, sourceEl, opts, done) {
        var FLY_MS = pace(580);
        var SWEEP_MS = pace(580), PAIR_HOLD_MS = pace(560);
        var fieldCard = st.field[fieldIdx];
        var targetEl = fieldEl.querySelector('[data-mtg-field-idx="' + fieldIdx + '"]');
        var targetRect = targetEl ? rectOf(targetEl) : nextFieldSlotRect(fieldCard);
        if (sourceEl) sourceEl.style.visibility = 'hidden';
        if (targetEl) targetEl.style.visibility = 'hidden';
        var isStock = !!(opts && opts.flip);
        var elB = makeFlyCard(fieldCard, false, targetRect);
        placeAt(elB, targetRect, -3.5);
        var pairRect = { left: targetRect.left + targetRect.width * .24, top: targetRect.top, width: targetRect.width, height: targetRect.height };
        if (pairRect.left + pairRect.width >= window.innerWidth - 3) pairRect.left = targetRect.left - targetRect.width * .24;
        var elA = makeFlyCard(card, isStock, sourceRect);
        animateFly(elA, sourceRect, pairRect, FLY_MS, { r0: isStock ? -8 : 0, r1: 3.5, arcY: -22 });
        if (isStock) { soundPlay('deal'); setTimeout(function () { elA.classList.remove('is-back'); }, Math.round(FLY_MS * 0.3)); }
        setTimeout(function () {
          busyBeat(who);
          if (!alive) { clearFly(); return; }
          stopAnim(elA);
          placeAt(elA, pairRect, 3.5);
          elA.classList.add('is-pair-top');
          /* 묵직한 '딱!' 타격음 + 사람 목소리 '짝!' */
          soundPlay('slap');
          if (opts && opts.jjok) fxShow('쪽!', 'is-jjok', FX_SUB['is-jjok']);
          else { voiceSay('jjak'); fxShow('짝!', 'is-pair'); }
          /* 큰 가운데 팝업은 겹친 패를 가리므로 띄우지 않는다 — 겹친 두 패를 430ms 동안 눈으로 확인 */
          /* 약 430ms 동안 겹친 상태 유지 — '아, 이 패랑 맞았구나!' */
          setTimeout(function () {
            busyBeat(who);
            if (!alive) { clearFly(); return; }
            if (!isStock && st.stock.length && st.stock[0].m === card.m && findMatches(st, card.m).length === 1) {
              clearFly();
              takeFromField(st, who, card, fieldIdx);
              done(true);
              return;
            }
            var incoming = [fieldCard, card];
            var els = [elB, elA];
            els.forEach(function (el, i) {
              stopAnim(el); el.classList.remove('is-pair-top');
              el.classList.add('is-sweeping');
              var from = i ? pairRect : targetRect;
              var zr = gotZoneRect(who, groupKindOf(incoming[i]), incoming, incoming[i]);
              placeAt(el, from, i ? 3.5 : -3.5);
              animateFly(el, from, zr, SWEEP_MS + i * 55, {
                arcX: (who === 'p' ? -16 : 16) * (i ? 0.6 : 1), arcY: -30,
                r0: i ? 3.5 : -3.5, r1: 0,
                easing: 'cubic-bezier(.45,.05,.25,1)'
              });
            });
            /* 쓱쓱 — 합성 쓸개 소리 + 사람 목소리 '쓱쓱' */
            soundPlay('sweep');
            voiceSay('sseuksseuk', 0.72);
            setTimeout(function () {
              busyBeat(who);
              clearFly();
              if (!alive) return;
              takeFromField(st, who, card, fieldIdx);
              paint();
              done(true);
            }, SWEEP_MS + 80);
          }, PAIR_HOLD_MS);
        }, FLY_MS);
      }

      /* 짝 없이 바닥에 놓기 / 뒤집은 패가 새 자리로 */
      function animateDropToField(who, card, sourceRect, sourceEl, opts, done) {
        var FLY_MS = pace(580);
        var isStock = !!(opts && opts.flip);
        var targetRect = nextFieldSlotRect(card);
        if (sourceEl) sourceEl.style.visibility = 'hidden';
        var el = makeFlyCard(card, isStock, sourceRect);
        animateFly(el, sourceRect, targetRect, FLY_MS, { r0: isStock ? -8 : 0, r1: 0, arcY: -20 });
        if (isStock) { soundPlay('deal'); setTimeout(function () { el.classList.remove('is-back'); }, Math.round(FLY_MS * 0.3)); }
        setTimeout(function () {
          busyBeat(who);
          clearFly();
          if (!alive) return;
          soundPlay('card');
          st.field.push(card);
          paint();
          done(false);
        }, FLY_MS + 50);
      }

      /* 뻑: 뒤집은 패가 방금 낸 같은 달 패 위에 겹쳐 잠김 */
      function animatePpeok(who, card, stockCard, sourceRect, done) {
        var FLY_MS = pace(580);
        busyBeat(who);
        try {
          var pi = st.field.length - 1;
          var targetEl = fieldEl.querySelector('[data-mtg-field-idx="' + pi + '"]');
          var targetRect = targetEl ? rectOf(targetEl) : nextFieldSlotRect(card);
          /* 2026-12-27 #67227 — 뒤집은 패가 날아오는 동안 바닥의 손패를 숨기지 않는다 (순간 투명 카드 0) */
          var el = makeFlyCard(stockCard, true, sourceRect);
          animateFly(el, sourceRect, targetRect, FLY_MS, { r0: -14, r1: 2, arcY: -18 });
          soundPlay('deal');
          setTimeout(function () { try { el.classList.remove('is-back'); } catch (e) {} }, Math.round(FLY_MS * 0.3));
          setTimeout(safeFn(function () {
            busyBeat(who);
            if (!alive) { clearFly(); return; }
            stopAnim(el);
            placeAt(el, targetRect, 5);
            soundPlay('slap'); soundPlay('bad');
            logLine(L('ppeok')); fxShow('뻑! 쌌다!', 'is-ppeok', FX_SUB['is-ppeok']); actShow('💥', '뻑!', 'bad');
            setTimeout(safeFn(function () { if (alive) voiceSay('ssaetda', 0.98); }, 'ppeokVoice'), 320);
            setTimeout(safeFn(function () {
              busyBeat(who);
              clearFly();
              if (!alive) return;
              /* 같은 달 패 3장을 바닥에 뻑으로 잠근다 (4번째 패가 나오면 회수) */
              st.field.forEach(function (fc) { if (fc.m === card.m && !fc.locked) fc.locked = true; });
              stockCard.locked = true; st.field.push(stockCard);
              paint();
              try { done(false); }
              catch (eD) { try { st.log.push('err:ppeokDone'); afterTurnResolved(who); } catch (eD2) { phase = (who === 'a') ? 'p_turn' : 'a_turn'; try { paint(); } catch (eD3) {} } }
            }, 'ppeokDone'), 650);
          }, 'ppeokLand'), FLY_MS);
        } catch (eP) {
          /* 애니메이션 중 오류 → 뻑 상태는 반드시 반영하고 턴을 이어간다 */
          try { clearFly(); } catch (eC) {}
          try {
            if (alive && !st.over) {
              st.field.forEach(function (fc) { if (fc.m === card.m && !fc.locked) fc.locked = true; });
              stockCard.locked = true; st.field.push(stockCard);
              paint(); done(false);
            }
          } catch (eF2) { try { afterTurnResolved(who); } catch (eF3) {} }
        }
      }


      /* 2026-12-24 #67227 — 뻑 3장 회수 연출: 4번째 패 → 바닥 더미로 겹침(약 200ms) → 잠긴 3장+4번째 패 → 먹은 구역으로 쓸기(약 400ms)
         회수 상태 변경(grabLockedPpeok)은 날아간 뒤 콜백에서 한 번만 반영한다. */
      function animatePpeokTake(who, month, extraCard, srcRect, srcEl, done, plain, flip) {
        try {
          var lockedNodes = [];
          var nodes = fieldEl.querySelectorAll('.mtgcard');
          for (var i = 0; i < nodes.length; i++) {
            var n = nodes[i];
            if (n.getAttribute && String(n.getAttribute(plain ? 'data-mtg-month' : 'data-mtg-locked-month')) === String(month)) lockedNodes.push(n);
          }
          var pileEl = lockedNodes.length ? lockedNodes[0].parentNode : null;
          var pileRect = lockedNodes.length ? rectOf(lockedNodes[lockedNodes.length - 1]) : nextFieldSlotRect(extraCard);
          var lockedCards = [];
          for (var k = 0; k < st.field.length; k++) if ((plain || st.field[k].locked) && st.field[k].m === month) lockedCards.push(st.field[k]);
          try { busyBeat(who); } catch (e0) {}
          if (srcEl) srcEl.style.visibility = 'hidden';
          if (pileEl) { var tag = pileEl.querySelector('.mtg-mark'); if (tag) tag.style.visibility = 'hidden'; }
          var flyX = null;
          if (extraCard && srcRect) {
            flyX = makeFlyCard(extraCard, !!flip, srcRect);
            if (flip) setTimeout(function () { flyX.classList.remove('is-back'); }, pace(40));
            animateFly(flyX, srcRect, pileRect, pace(200), { r0: who === 'p' ? -10 : 10, r1: 3, arcY: -16 });
            soundPlay('deal');
          }
          setTimeout(safeFn(function () {
            if (!alive) { clearFly(); return; }
            soundPlay('slap');
            /* 잠긴 3장 + 4번째 패 → 각자 종류(광·열끗·띠·피) 구역으로 쓱쓱 */
            for (var j = 0; j < lockedNodes.length; j++) lockedNodes[j].style.visibility = 'hidden';
            if (plain) fxShow(month + '월 네 장!', 'is-pair');
            var items = lockedCards.slice(0, 3);
            if (extraCard) items.push(extraCard);
            items.forEach(function (c, idx) {
              var fromR;
              if (idx < lockedCards.length && lockedNodes[idx]) fromR = rectOf(lockedNodes[idx]);
              else fromR = centerRect(pileRect, pileRect.width, pileRect.height);
              var zr = gotZoneRect(who, groupKindOf(c), items, c);
              var el = makeFlyCard(c, false, fromR);
              el.classList.add('is-sweeping');
              el.style.zIndex = '99992';
              animateFly(el, fromR, zr, pace(300 + idx * 40), {
                arcY: -24, arcX: who === 'p' ? -14 : 14,
                r0: idx * 3 - 4, r1: 0,
                easing: 'cubic-bezier(.45,.05,.25,1)'
              });
            });
            if (flyX && flyX.parentNode) { try { flyX.parentNode.removeChild(flyX); } catch (eR) {} }
            soundPlay('sweep'); voiceSay('sseuksseuk', 0.7);
            setTimeout(safeFn(function () {
              busyBeat(who);
              clearFly();
              if (!alive) return;
              try { done(); } catch (eD) { try { afterTurnResolved(who); } catch (eD2) {} }
            }, 'ppeokTakeDone'), pace(420) + 25);
          }, 'ppeokTakeGo'), (extraCard && srcRect) ? pace(210) : 10);
        } catch (e) {
          try { clearFly(); } catch (eC) {}
          try { if (alive) done(); } catch (eD0) {}
        }
      }

      /* 쪽: 바닥에 짝 없이 내려놓은 손패와 뒤집은 패가 같은 달 → 두 장 모두 가져가고 상대 피 1장 */
      function animateJjok(who, card, stockCard, sourceRect, done) {
        animatePlayToMatch(who, stockCard, st.field.length - 1, sourceRect, null, { flip: true, jjok: true }, done);
      }

      /* ---------- 차례 진행 (사람 눈에 보이는 단계별 연출) ---------- */
      function humanPlay(idx) {
        if (!alive || st.over || phase !== 'p_turn') return;
        /* 2026-12-24 P0 (#72141 · #72159) — 빈 손패로 내 차례가 오면(15초 만료 클릭 포함) 즉시 턴을 넘긴다 */
        if (!st.pHand.length) { stockOnly('p'); return; }
        if (idx < 0 || idx >= st.pHand.length) return;
        var card = st.pHand[idx];
        var matches = findMatches(st, card.m);
        st.log.push('내 패 · ' + cardLabel(card));
        if (matches.length === 2) {
          phase = 'modal_choice';
          paint();
          openChoiceModal(matches, card, function (chosenIdx) {
            if (!alive) return;
            phase = 'busy';
            busyBeat('p');
            beginTurn('p', idx, chosenIdx);
          });
          return;
        }
        phase = 'busy';
        busyBeat('p');
        try { wrap.setAttribute('data-mtg-turn', 'busy'); var hbs0 = handEl.querySelectorAll('button'); for (var hb0 = 0; hb0 < hbs0.length; hb0++) hbs0[hb0].disabled = true; } catch (e) {}
        beginTurn('p', idx, matches.length ? matches[0] : -1);
      }

      function beginTurn(who, handIdx, chosenIdx) {
        turnStart = scoreOf(gotOf(st,who)).total;
        if (!alive || st.over) return;
        phase = 'busy';
        busyBeat(who);
        try { wrap.setAttribute('data-mtg-turn', 'busy'); var hbs = handEl.querySelectorAll('button'); for (var hb = 0; hb < hbs.length; hb++) hbs[hb].disabled = true; } catch (e) {}
        var hand = who === 'p' ? st.pHand : st.aHand;
        if (handIdx < 0 || handIdx >= hand.length) handIdx = 0;
        var onlyStock=hand.length===0;
        var card = onlyStock ? null : hand.splice(handIdx, 1)[0];
        var sameInHand = onlyStock ? 0 : hand.filter(function (c) { return c.m === card.m; }).length; /* 낸 뒤 손에 남은 같은 달 패 수 */
        var played = onlyStock ? '' : (who === 'p' ? '내 패 · ' : 'AI 패 · ') + cardLabel(card);
        var before1 = flagsOf(st, who);
        var cs = cardSize();
        /* 낸 패의 시작 위치(내 손패 카드 / AI 손패 더미) */
        var srcEl = null, srcRect = null;
        if (who === 'p') {
          srcEl = handEl.querySelector('[data-mtg-hand="' + handIdx + '"]');
          if (srcEl) srcRect = rectOf(srcEl);
        } else {
          var backsEl = aiHead.querySelector('.mtg__backs .mtgback:last-child') || aiHead;
          var backRect = rectOf(backsEl);
          if (backRect.width > 0) {
            srcEl = backsEl;
            srcRect = centerRect(backRect, backRect.width, backRect.width * 168.2 / 103.2);
          }
        }
        if (!srcRect) srcRect = centerRect(rectOf(handEl), cs.w, cs.h);

        var ppeokTakeSelf = null; /* null=아님, true=자뻑(피 2장), false=상대 뻑 회수(피 1장) */
        var bombPlayed = false;   /* PR #103AE — 폭탄 3장 연타를 beginTurn 에서 바로 처리했으면 finishEvents 의 폭탄 분기·bombDropFx 를 건너뛴다 */
        function grabLockedPpeok(whoX, m, cardObj) {
          var taken = [];
          for (var gi = st.field.length - 1; gi >= 0; gi--) if (st.field[gi].locked && st.field[gi].m === m) taken.push(st.field.splice(gi, 1)[0]);
          taken.reverse();
          var g = gotOf(st, whoX);
          taken.forEach(function (c) { g.push(c); });
          g.push(cardObj);
          return taken.length;
        }

        /* 뻑 쌘 달의 4번째 패를 손에서 내면 뻑 3장을 회수한다 */
        if(onlyStock){
          logLine((who==='p'?'나':'AI')+' · 더미 뒤집기');
          afterStep1();
          return;
        }
        if (lockedMonthCount(st, card.m) > 0) {
          ppeokTakeSelf = !!(st.ppeokBy && st.ppeokBy[card.m] === who);
          logLine(played + ' → 뻑 회수' + (ppeokTakeSelf ? ' (자뻑!)' : ''));
          /* 2026-12-24 #67227 — 바닥 3장이 순간이동하던 문제: 4번째 패가 날아가 겹친 뒤 4장이 먹은 구역으로 쓸려 간다 */
          animatePpeokTake(who, card.m, card, srcRect, srcEl, function () {
            grabLockedPpeok(who, card.m, card);
            paint();
            afterStep1();
          });
          return;
        }

        /* 바닥 같은 달 패 선택 */
        var fi = -1;
        if (chosenIdx != null && chosenIdx >= 0 && chosenIdx < st.field.length && st.field[chosenIdx].m === card.m && !st.field[chosenIdx].locked) fi = chosenIdx;
        else fi = bestMatchIdx(st, card.m);
        var step1Took = fi >= 0;
        var fieldCard = step1Took ? st.field[fi] : null;
        if (step1Took) {
          logLine(played + ' → ' + (findMatches(st, card.m).length === 3 ? '네 장 모두 가져오기' : cardLabel(fieldCard) + ' 가져오기'));
        } else {
          logLine(played + ' → 바닥에 놓기');
        }
        function afterStep1() {
          /* 2단계: 뒤집기 산더미에서 1장 뒤집기 */
          busyBeat(who);
          if (!alive || st.over) return;
          var stockCard = null;
          if (!st.stock.length) { finishEvents(false, null); return; }
          stockCard = st.stock.shift();
          var stackRect = rectOf(stockEl.querySelector('.mtgback--stack:last-of-type') || stockEl);
          var stackW = Math.min(cs.w, stackRect.width || 44);
          var stockRect = centerRect(stackRect, stackW, stackW * 168.2 / 103.2);
          /* 뒤집은 패가 뻑 쌘 달의 4번째 패면 뻑 3장을 회수 */
          if (lockedMonthCount(st, stockCard.m) > 0) {
            ppeokTakeSelf = !!(st.ppeokBy && st.ppeokBy[stockCard.m] === who);
            logLine(Lf('drawCard', { card: cardLabel(stockCard) }) + ' → 뻑 회수' + (ppeokTakeSelf ? ' (자뻑!)' : ''));
            /* 2026-12-24 #67227 — 뒤집은 4번째 패가 바닥 3장 위로 날아가 겹친 뒤 4장이 먹은 구역으로 쓸려 간다 */
            animatePpeokTake(who, stockCard.m, stockCard, stockRect, null, function () {
              grabLockedPpeok(who, stockCard.m, stockCard);
              paint();
              finishEvents(true, stockCard);
            }, false, true);
            return;
          }
          /* 쪽: 바닥에 짝 없이 내려놓은 손패와 뒤집은 패가 같은 달 → 둘 다 가져가고 상대 피 1장 */
          if (!onlyStock && !step1Took && ppeokTakeSelf === null && stockCard.m === card.m && st.field.length && st.field[st.field.length - 1].id === card.id) {
            logLine(Lf('drawCard', { card: cardLabel(stockCard) }) + ' → 쪽!');
            animateJjok(who, card, stockCard, stockRect, function () { finishEvents(true, stockCard, { jjok: true }); });
            return;
          }
          /* 뻑: 바닥 1장에 손패를 맞춰 2장을 가져간 뒤, 뒤집은 패가 같은 달 → 3장을 바닥에 뻑으로 쌓는다 */
          if (step1Took && stockCard.m === card.m && !findMatches(st, card.m).length) {
            /* 2026-12-23 fix: 바닥에 같은 달이 한 장 더 남아 있으면 뻑이 아니라 '따닥'(4장 습득) —
               이 조건이 없으면 2장+손패+뒤집은 패가 뻑 4장으로 바닥에 묻혔다. */
            logLine(L('ppeok'));
            var gotArr = gotOf(st, who);
            if (gotArr.length >= 2) {
              var cB = gotArr.pop(), cA = gotArr.pop();
              if (cB.id === card.id) { card = cB; fieldCard = cA; }
              else if (cA.id === card.id) { card = cA; fieldCard = cB; }
              st.field.push(fieldCard); st.field.push(card);
            }
            st.ppeokBy = st.ppeokBy || {}; st.ppeokBy[card.m] = who;
            st.ppeokN = st.ppeokN || { p: 0, a: 0 }; st.ppeokN[who] = (st.ppeokN[who] || 0) + 1;
            paint();
            animatePpeok(who, card, stockCard, stockRect, function () { finishEvents(false, stockCard, { ppeok: true }); });
            return;
          }
          var m2 = findMatches(st, stockCard.m);
          if (m2.length === 3) {
            logLine('뒤집은 패 · ' + cardLabel(stockCard) + ' → 네 장 모두 가져오기');
            animatePpeokTake(who, stockCard.m, stockCard, stockRect, null, function () {
              takeFromField(st, who, stockCard, m2[0]);
              paint();
              finishEvents(true, stockCard);
            }, true, true);
            return;
          }
          function resolveStock(sfi) {
            if (!alive || st.over) return;
            phase = 'busy';
            wrap.setAttribute('data-mtg-turn', 'busy');
            busyBeat(who);
            if (sfi >= 0) {
              logLine('뒤집은 패 · ' + cardLabel(stockCard) + ' → ' + cardLabel(st.field[sfi]) + ' 가져오기');
              animatePlayToMatch(who, stockCard, sfi, stockRect, null, { flip: true }, function () { finishEvents(true, stockCard); });
            } else {
              logLine('뒤집은 패 · ' + cardLabel(stockCard) + ' → 바닥에 놓기');
              animateDropToField(who, stockCard, stockRect, null, { flip: true }, function () { finishEvents(false, stockCard); });
            }
          }
          if (who === 'p' && m2.length === 2) {
            phase = 'modal_choice';
            wrap.setAttribute('data-mtg-turn', 'pick');
            openChoiceModal(m2, stockCard, resolveStock, true);
          } else resolveStock(m2.length ? bestMatchIdx(st, stockCard.m) : -1);
        }
        /* 2026-12-22 — 이벤트 배너 종류 → 찰진 음성 클립(voice/ko) 키. 여기 없는 이벤트는 기존 중앙 팝업 유지
           (2026-12-23: HW_VOICE 는 모듈 스코프로 이동 — early-return 뻑 회수 경로에서도 항상 정의됨) */
        function finishEvents(tookStock, stockCard, opts) {
          opts = opts || {};
          if (!alive || st.over) return;
          busyBeat(who);
          /* 특수 배너: 쪽/따닥/판쓸/뻑회수/폭탄/고도리/홍단/청단/초단 */
          var after = flagsOf(st, who);
          var events = [];
          var steals = 0, isJjok = !!opts.jjok, isBomb = false;
          if (opts.jjok) { events.push(['쪽!', '👏', 'is-jjok', '쪽!']); steals += 1; }
          if (step1Took && tookStock && stockCard && stockCard.m === card.m) { events.push(['따닥!', '✌️', 'is-ttadak', '따닥!']); steals += 1; }
          if (!opts.jjok && !opts.ppeok && st.field.length === 0 && (step1Took || tookStock)) { events.push(['판쓸!', '🧹', 'is-pansweep', '싹쓸이!']); steals += 1; }
          if (ppeokTakeSelf !== null) {
            events.push([ppeokTakeSelf ? '자뻑! 뻑 까기' : '뻑 까기!', '💥', 'is-collect', '뻑 회수!']);
            steals += ppeokTakeSelf ? 2 : 1;
          }
          if (after.godori && !before1.godori) events.push(['고도리!', '🐦', 'is-godori', '고도리!']);
          if (after.hong && !before1.hong) events.push(['홍단!', '🎀', 'is-hong', '홍단!']);
          if (after.cheong && !before1.cheong) events.push(['청단!', '🎀', 'is-cheong', '청단!']);
          if (after.cho && !before1.cho) events.push(['초단!', '🎀', 'is-cho', '초단!']);
          /* 폭탄: 손에 같은 달 3장을 들고 바닥의 그 달 1장을 가져와 4장을 한 번에 완성 */
          if (!opts.ppeok && !bombPlayed && sameInHand >= 2 && step1Took && fieldCard && fieldCard.m === card.m) {
            isBomb = true;
            var moved = 0, g = gotOf(st, who);
            for (var hi = hand.length - 1; hi >= 0 && moved < 2; hi--) {
              if (hand[hi].m === card.m) { g.push(hand.splice(hi, 1)[0]); moved++; }
            }
            events.push(['폭탄! ' + card.m + '월', '💥', 'is-bomb', '폭탄!']);
            st.bombs = st.bombs || { p: 0, a: 0 };
            st.bombs[who] = (st.bombs[who] || 0) + 1;
            steals += 1;
            var dh = declHit(st, who, card.m);
            if (dh === 'self') events.push(['흔들 성공!', '🫨', 'is-decl', '흔들!']);
            else if (dh === 'steal') events.push(['흔들 잡기!', '🫨', 'is-decl', '흔들!']);
          }
          var stoleCards = [];
          for (var si = 0; si < steals; si++) { var sc = stealOpponentPi(who); if (sc) stoleCards.push(sc); }
          if (isBomb) { bombDropFx(card, who); } /* 2026-12-23: 판 흔들림 제거, 3장 카드 낙하 연출만 */  /* PR #103AE: 폭탄은 beginTurn 의 bombSlamFast 로 직행 → 여기 도달하지 않는다 */
          if (events.length) {
            var evTitle = events.map(function (e) { return e[0]; }).join(' ');
            var evSub = FX_SUB[events[0][2]] || '';
            /* 2026-12-22 — 🔊 찰진 음성 + 피아 위치 배지: 누가 땄는지(나=아래·상대=위)가 한눈에 보이게 */
            var evSide = (who === 'p') ? 'me' : 'opp';
            var spokenEv = false;
            events.forEach(function (e, i) {
              var vk = HW_VOICE[e[2]];
              if (vk) {
                spokenEv = true;
                setTimeout(function () {
                  if (!alive) return;
                  if (KP.voice && KP.voice.callout && KP.voice.CLIPS && KP.voice.CLIPS[vk]) {
                    KP.voice.callout(vk, evSide, { text: e[0], sub: FX_SUB[e[2]] || '', ms: 1450, ko: true });
                  } else if (KP.voice && KP.voice.showBadge) {
                    KP.voice.showBadge(vk, evSide, { text: e[0], sub: FX_SUB[e[2]] || '', ms: 1450, ko: true });
                    voiceSay(vk);
                  }
                  else if (KP.act && KP.act.show) KP.act.show(e[1], e[0], { voice: vk, ms: 1150 });
                }, i * 340);
              } else {
                setTimeout(function () {
                  if (!alive) return;
                  if (KP.act && KP.act.show) {
                    var key = e[2] !== 'is-collect' && KP.sfx && KP.sfx.voiceKeyOf ? KP.sfx.voiceKeyOf(e[3]) : '';
                    KP.act.show(e[1], e[0], key ? { voice: key, ms: 1150 } : { speak: e[3], ms: 1150 });
                  }
                }, i * 340);
              }
            });
            if (!spokenEv) fxShow(evTitle, events[0][2], evSub);
            if (stoleCards.length) {
              if (!isBomb) soundPlay('deal');
              stoleCards.forEach(function (sc2, idx) {
                setTimeout(function () { if (alive) flyPiSteal(who, sc2); }, (isBomb ? 460 : 300) + idx * 160);
              });
            }
            if (isBomb) { try { paint(); } catch (e) {} }
          }
          /* 3뻑 · 3흔들 = 총통 */
          var chong = !!(st.ppeokN && st.ppeokN[who] >= 3) || !!(st.decl && st.decl[who] && st.decl[who].length >= 3);
          if (chong) {
            timer = setTimeout(function () { if (alive && !st.over) finishRound({ draw: false, settle: settle(st, who, 'chongtong') }); }, events.length ? 1600 : 640);
            return;
          }
          timer = setTimeout(safeFn(function () {
            if (!alive || st.over) return;
            busyBeat(who);
            afterTurnResolved(who);
          }, 'afterTurn'), events.length ? 1450 : 560);
        }
        if (step1Took) {
          if (findMatches(st, card.m).length === 3) {
            animatePpeokTake(who, card.m, card, srcRect, srcEl, function () {
              takeFromField(st, who, card, fi);
              paint();
              afterStep1();
            }, true, false);
          } else if (sameInHand >= 2 && fieldCard && fieldCard.m === card.m) {
            /* 2026-12-30 PR #103AE (#108830) — 폭탄 조건 충족: 1장짜리 느린 비행(1.72s)을 생략하고
               손에서 3장이 곧장 부채꼴로 "까-까-깡!!" 연달아 내려찍힌 뒤 더미 뒤집기로 직결한다. */
            bombPlayed = true;
            logLine(played + ' → 폭탄! 같은 달 3장 연달아 투하');
            bombSlamFast(who, card, fi, hand, srcEl, srcRect, function () { afterStep1(); });
          } else animatePlayToMatch(who, card, fi, srcRect, srcEl, { flip: false }, function () { afterStep1(); });
        } else {
          animateDropToField(who, card, srcRect, srcEl, { flip: false }, function () { afterStep1(); });
        }
      }

      function flagsOf(st, who) {
        var s = scoreOf(gotOf(st, who));
        var four = 0, cnt = {};
        gotOf(st, who).forEach(function (c) { cnt[c.m] = (cnt[c.m] || 0) + 1; if (cnt[c.m] === 4) four = c.m; });
        return { godori: s.godori > 0, hong: s.hong > 0, cheong: s.cheong > 0, cho: s.cho > 0, four: four };
      }

      function announce(fn) {
        try { fn(); } catch (err) { st.log.push('cue: ' + err.message); }
      }
      function afterTurnResolved(who) {
        if (!alive || st.over || phase !== 'busy') return;
        busyBeat(who);
        var sc = scoreOf(gotOf(st, who));
        st.lastGo = st.lastGo || { p: 0, a: 0 };
        if (sc.total >= st.target) {
          if (who === 'p') {
            /* 정통 고 규칙: 직전 고 점수 대비 +1점 이상 오를 때만 다음 고/스톱을 고를 수 있다 */
            if (sc.total >= st.lastGo.p + 1) {
              busyDone();
              phase = 'modal_gostop';
              openGoStopModal(sc);
              announce(function () { paint(); voiceSay('assa', 0.95); });


              return;
            }
          } else {
            var dec = aiShouldStop(sc.total);
            if (dec === 'stop') {
              busyDone();
              declare('a',sc.total,0,!st.aHand.length);
          announce(function () {
              if (KP.voice && KP.voice.callout) KP.voice.callout('stop', 'opp', { text: '스톱!', ms: 1450, ko: true });
              else actShow('🛑', '스톱!', 'stop');
          });
              finishRound({ draw: false, settle: settle(st, 'a', 'stop') });
              return;
            }
            if (dec === 'go') {
              st.goBy.push('a'); st.goA++;
              st.lastGo.a = sc.total;
              st.goCount = st.goBy.length;
              var call = declare('a',sc.total,st.goA,false);
              var nGo = st.goBy.filter(function (x) { return x === 'a'; }).length;
          announce(function () {
              goBanner(nGo, 'a');
          });
              paint();
              status.textContent = call;
              status.setAttribute('role','status');
              busyDone();
              phase = 'announcing';
              timer = setTimeout(function(){
                if (alive && !st.over && phase === 'announcing') nextTurn('a');
              }, 1450);
              return;
            }
          }
        }
        nextTurn(who);
      }

      var GO_SPEAK = ['', '원고!', '투고!', '쓰리고!', '포고!', '파이브고!', '식스고!', '세븐고!'];
      var GO_VOICE = { 1: 'wongo', 2: 'tugo', 3: 'sseurigo' };
      function goBanner(n, who) {
        var k = Math.min(7, n);
        var nm = namesFromGo[k], sp = GO_SPEAK[k];
        var side = (who === 'a') ? 'opp' : 'me';
        /* 2026-12-22 — 원고/투고/쓰리고는 찰진 음성 + 피아 위치 배지(누가 고를 외쳤는지) */
        if (GO_VOICE[k] && KP.voice && KP.voice.callout) {
          KP.voice.callout(GO_VOICE[k], side, { text: nm + ' ' + sp, ms: 1450, ko: true });
          return;
        }
        var key = (KP.sfx && KP.sfx.voiceKeyOf) ? KP.sfx.voiceKeyOf(sp) : '';
        if (KP.act && KP.act.show) KP.act.show(emojiFromGo[k], nm + ' ' + sp, key ? { voice: key, num: k, ms: 1200 } : { sfx: 'gogo', speak: sp, num: k, ms: 1200 });
        fxShow(nm + ' ' + sp, 'is-go');
      }
      var namesFromGo = ['', '1고!', '2고!', '3고!', '4고!', '5고!', '6고!', '7고!'];
      var emojiFromGo = ['', '☝️', '✌️', '🤟', '🖖', '🖐️', '🤙', '💪'];

      function nextTurn(prev) {
        if (!alive || st.over) return;
        busyDone();
        if (!st.pHand.length && !st.aHand.length) {
          /* 2026-12-24 #67227 — 라운드 마지막 패: 바닥에 내려앉은 마지막 장면을 ~600ms 보여 준 뒤 결과판을 띄운다
             (마지막 플레이를 결과 모달이 바로 덮어 버리지 않게) */
          busyBeat(prev);
          try { wrap.setAttribute('data-mtg-turn', 'over'); var hb1 = handEl.querySelectorAll('button'); for (var hbi = 0; hbi < hb1.length; hbi++) hb1[hbi].disabled = true; } catch (eLast) {}
          var resLast = finishExhausted();
          timer = setTimeout(safeFn(function () {
            if (!alive || st.over) return;
            finishRound(resLast);
          }, 'lastCardBeat'), 600);
          return;
        }
        var nxt = prev === 'p' ? 'a' : 'p';
        if(!(nxt==='p'?st.pHand:st.aHand).length){
          if(!st.stock.length)nxt=prev;
          else return stockOnly(nxt);
        }
        return askShake(nxt);
      }
      function stockOnly(who){
        if(!st.stock.length)return nextTurn(who);
        phase='stock_only';
        paint();
        status.textContent=(who==='p'?'내 차례':'AI 차례')+' · 더미 뒤집기';
        timer=setTimeout(safeFn(function(){
          if(alive&&!st.over&&phase==='stock_only')beginTurn(who,0);
        },'stockOnly'),700);
      }
      function askShake(nxt){
        var month=checkHundeul(st,nxt)[0];
        if(month){
          function choose(yes){
            if(!alive||st.over||phase!=='shake')return;
            phase='announcing';
            KP.clear(modalHost);
            if(yes){
              st.decl[nxt].push(month);
              fxShow((nxt==='p'?'나':'AI')+' 흔들! '+month+'월','is-go');
              actShow('🫨','흔들!','gogo');
              if(st.decl[nxt].length>=3){
                paint();
                timer=setTimeout(safeFn(function(){if(alive&&!st.over)finishRound({draw:false,settle:settle(st,nxt,'chongtong')});},'chong'),700);
                return;
              }
            }else{
              st.skipped=st.skipped||{};
              st.skipped[month]=true;
            }
            askShake(nxt);
          }
          phase='shake';
          if(nxt==='a')return choose(true);
          paint();
          var dlg=KP.h('div',{class:'mtgmodal kp-shake',role:'dialog','aria-label':'흔들기 선택'},[
            KP.h('b',{text:month+'월 패 3장 · 흔들까요?'}),
            KP.h('button',{class:'btn btn--primary',type:'button',onclick:function(){choose(true);}},'흔들기 (이기면 ×2)'),
            KP.h('button',{class:'btn',type:'button',onclick:function(){choose(false);}},'그냥 치기')
          ]);
          dlg.onkeydown=function(e){if(e.key==='Escape'){e.stopPropagation();choose(false);}};
          modalHost.appendChild(dlg);
          dlg.lastChild.focus({preventScroll:true});
          return;
        }
        if (nxt === 'a') {
          phase = 'a_turn';
          paint();
          timer = setTimeout(safeFn(aiTurn, 'aiTurn'), 760);
        } else {
          phase = 'p_turn';
          paint();
        }
      }

      
      function aiShouldStop(score) {
        var last = (st.lastGo && st.lastGo.a) || 0;
        return aiDecideGo(score, st.goA || 0, st.aHand.length, st.stage || 0, st.rnd(), last);
      }

      function aiTurn() {
        try {
          if (!alive || st.over || phase !== 'a_turn') return;
          /* 2026-12-24 P0 (#72141 · #72159) — AI 손패가 비었으면 낼 패를 찾지 않고 즉시 넘긴다 */
          if (!st.aHand.length) { stockOnly('a'); return; }
          busyBeat('a');
          var idx = aiChoosePlay(st);
          if (idx < 0 || idx >= st.aHand.length) idx = 0;
          var matches = findMatches(st, st.aHand[idx].m);
          beginTurn('a', idx, matches.length ? bestMatchIdx(st, st.aHand[idx].m) : -1);
        } catch (eA) { try { st.log.push('err:aiTurn'); phase = 'p_turn'; paint(); } catch (eB) { busyDone(); } }
      }

      function doGo() {
        if (!st.pHand.length || !alive || st.over || phase !== 'modal_gostop') return;
        st.goBy.push('p'); st.goP++;
        st.goCount = st.goBy.length;
        st.lastGo = st.lastGo || { p: 0, a: 0 };
        st.lastGo.p = scoreOf(st.pGot).total;
        KP.clear(modalHost);
        declare('p',st.lastGo.p,st.goP,false);
          announce(function () {
        goBanner(st.goBy.filter(function (x) { return x === 'p'; }).length, 'p');
          });
        paint();
        nextTurn('p');
      }
      function doStop() {
        if (!alive || st.over || phase !== 'modal_gostop') return;
        declare('p',scoreOf(st.pGot).total,0,!st.pHand.length);
        KP.clear(modalHost);
          announce(function () {
        if (KP.voice && KP.voice.callout) KP.voice.callout('stop', 'me', { text: '스톱!', ms: 1450, ko: true });
        else actShow('🛑', '스톱!', 'stop');
          });
        finishRound({ draw: false, settle: settle(st, 'p', 'stop') });
      }

      function finishExhausted() {
        // No stop or special win before exhaustion: no winner, even if the totals differ.
        return { draw: true };




      }

      function breakdownText(s) {
        var parts = [];
        if (s.gwangScore) parts.push(L('scoreGwang') + ' ' + s.gwang + (L('gwangUnit') || '장') + ' ' + s.gwangScore);
        if (s.godori) parts.push(L('scoreGodori') + ' +' + s.godori);
        if (s.yeolScore) parts.push(L('scoreYeol') + ' ' + s.yeol + (L('yeolUnit') || '장') + ' +' + s.yeolScore);
        if (s.hong) parts.push(L('scoreHong') + ' +' + s.hong);
        if (s.cheong) parts.push(L('scoreCheong') + ' +' + s.cheong);
        if (s.cho) parts.push(L('scoreCho') + ' +' + s.cho);
        if (s.ttangScore) parts.push(L('scoreTtang') + ' ' + s.ttang + (L('ttangUnit') || '장') + ' +' + s.ttangScore);
        if (s.piScore) parts.push(L('scorePi') + ' ' + s.pi + (L('piUnit') || '장') + ' +' + s.piScore);
        if (!parts.length) parts.push(L('nothing'));
        return parts.join(' · ') + ' = ' + s.total + '점';
      }

      function addGuideBtn(box) {
        try {
          var g = (KP.guideBookLink && KP.guideBookLink('hwatu', 'gd-guidebook--result'));
          if (!g || !box) return;
          var cs = box.querySelector('.ctrls') || null;
          if (cs) box.insertBefore(g, cs); else box.appendChild(g);
        } catch (e) {}
      }

      function breakdownEl(res) {
        var bd = KP.h('div', { class: 'mtg__bd', 'data-mtg-breakdown': '1' });
        showHistory(bd);
        bd.appendChild(KP.h('div', { class: 'mtg__bdrow' }, [KP.h('b', { text: L('myResultLabel') + ' ' }), KP.h('span', { text: breakdownText(res.winner === 'p' ? res.base : res.lose) })]));
        bd.appendChild(KP.h('div', { class: 'mtg__bdrow' }, [KP.h('b', { text: L('aiResultLabel') + ' ' }), KP.h('span', { text: breakdownText(res.winner === 'a' ? res.base : res.lose) })]));
        var extras = [];
        if (res.wGo === 1) extras.push('고 1회 +1점');
        else if (res.wGo === 2) extras.push('고 2회 +2점');
        else if (res.wGo >= 3) extras.push('고 ' + res.wGo + '회 +' + res.wGo + '점 · ×' + Math.pow(2, res.wGo - 2));
        if (res.lGo) extras.push((L('gobak') || '고박') + ' ×2');
        res.flags.forEach(function (f) {
          if (f === 'gwangbak') extras.push(L('gwangbak') + ' ×2');
          else if (f === 'pibak') extras.push(L('pibak') + ' ×2');
          else if (f === 'meongtta') extras.push('멍따 ×2');
          else if (f === 'hundeul') extras.push('흔들기 ×2');
          else if (f === 'hundeulHit') extras.push('흔들 잡기 ×2');
          else if (f === 'chongtong') extras.push('총통');
        });
        if (res.flags.indexOf('bombmult') >= 0) extras.push('폭탄 ' + res.bombCount + '회 ×' + Math.pow(2, res.bombCount));
        if (res.mult > 1) {
          extras.push('(' + res.base.total + (res.wGo ? ' + ' + res.wGo : '') + ') × ' + res.mult);
        }
        if (res.reason === 'chongtong' && (res.base.total + res.wGo) * res.mult < 30) extras.push('최소 30점');
        bd.appendChild(KP.h('div', { class: 'mtg__bdrow mtg__bdrow--mult', text: extras.length ? extras.join(' · ') + ' → ' + Lf('totalScore', { n: res.score }) : Lf('totalScore', { n: res.score }) }));
        return bd;
      }

      function finishRound(res0) {
        if (st.over) return;
        st.over = true; phase = 'over'; clearTimeout(timer); busyDone();
        st.result = res0 || {};
        KP.clear(modalHost);
        paint();
        KP.clear(slot);
        if (res0.draw) {
          var dbox = ctx.draw({ title:'나가리 · 무승부', sub:'마지막 패까지 스톱이 없어 승패 없이 끝났어요.' });
          dbox.setAttribute('data-mtg-result', 'draw');
          showHistory(dbox);
          addGuideBtn(dbox);
          slot.appendChild(dbox);
          if (KP.pwa && KP.pwa.onRoundComplete) { try { KP.pwa.onRoundComplete(); } catch (e) {} }
          return;
        }
        var res = res0.settle, win = res.winner === 'p';
        var _pb = res.flags.indexOf('pibak') >= 0, _gb = res.flags.indexOf('gwangbak') >= 0;
        var sideWin = win ? 'me' : 'opp';
        /* 2026-12-22 — 박(피박·광박)도 누가 걸었는지 위치 배지로: 이긴 쪽(나=아래·상대=위)에서 외친다 */
        if (_pb && _gb) {
          if (KP.voice && KP.voice.callout) {
            KP.voice.callout('pibak', sideWin, { text: '피박 · 광박!', sub: '상대 피 7장 이하 · 광 0장 → 점수 ×4!', ms: 1500, ko: true });
            setTimeout(function () { if (alive && KP.voice && KP.voice.callout) KP.voice.callout('gwangbak', sideWin, { text: '광박!', sub: FX_SUB['is-gwangbak'], ms: 1500, ko: true }); }, 760);
          } else fxShow('피박 · 광박!', 'is-pibak', '상대 피 7장 이하 · 광 0장 → 점수 ×4!');
        } else if (_pb) {
          if (KP.voice && KP.voice.callout) KP.voice.callout('pibak', sideWin, { text: '피박!', sub: FX_SUB['is-pibak'], ms: 1500, ko: true });
          else fxShow('피박!', 'is-pibak', FX_SUB['is-pibak']);
        } else if (_gb) {
          if (KP.voice && KP.voice.callout) KP.voice.callout('gwangbak', sideWin, { text: '광박!', sub: FX_SUB['is-gwangbak'], ms: 1500, ko: true });
          else fxShow('광박!', 'is-gwangbak', FX_SUB['is-gwangbak']);
        }
        if (win) {
          var cleared = ctx.clearStage({ title: L('winTitle'), sub: Lf('winSub', { score: res.score }), nyang: { score: res.score, mult: res.mult || 1 } });
          cleared.setAttribute('data-mtg-result', 'win');
          cleared.setAttribute('data-mtg-score-final', String(res.score));
          var ctrls = cleared.querySelector('.ctrls') || cleared.querySelector('.resultstats') || null;
          if (ctrls) cleared.insertBefore(breakdownEl(res), ctrls); else cleared.appendChild(breakdownEl(res));
          addGuideBtn(cleared);
          slot.appendChild(cleared);
        } else {
          var box = ctx.loseStage({ title: L('loseTitle'), sub: res.reason === 'stop' ? 'AI가 ' + res.base.total + '점으로 스톱했어요' : res.reason === 'chongtong' ? 'AI 총통 · 최종 ' + res.score + '점' : Lf('loseSub', { score: res.score }), nyang: { score: res.score, mult: res.mult || 1 } });
          box.setAttribute('data-mtg-result', 'lose');
          box.setAttribute('data-mtg-score-final', String(res.score));
          var ctrls2 = box.querySelector('.resultstats') || box.querySelector('.ctrls') || null;
          if (ctrls2) box.insertBefore(breakdownEl(res), ctrls2); else box.appendChild(breakdownEl(res));
          addGuideBtn(box);
          slot.appendChild(box);
          if (KP.pwa && KP.pwa.onRoundComplete) { try { KP.pwa.onRoundComplete(); } catch (e) {} }
        }
        paint();
        KP.logic.hwatu.last = { over: true, result: res0 };
        /* 결과 추임새: 아싸! / 광박! 피박! 고박! 흔들! (사람 목소리 클립) */
        var seq = [];
        if (win) seq.push(['🎉', '아싸!', 'assa']);
        /* 피박·광박은 위의 위치 배지+찰진 음성 콜아웃으로 뱉는다(중복 팝업 제거) */
        if (res.flags.indexOf('gobak') >= 0) seq.push(['🃏', '고박!', 'gobak']);
        if (res.flags.indexOf('hundeul') >= 0 || res.flags.indexOf('hundeulHit') >= 0) seq.push(['🫨', '흔들!', 'hundeul']);
        seq.forEach(function (q, i) {
          setTimeout(function () {
            if (!alive) return;
            if (KP.act && KP.act.show) KP.act.show(q[0], q[1], { voice: q[2], ms: 1000 });
          }, 240 + i * 640);
        });
      }

      KP.logic.hwatu.live = function () { return st; };
      logLine(L('myTurn'));
      paint();
      askShake('p');
      try { KP.track('hwatu_start', { stage: ctx.stage + 1 }); } catch (e) {}
    }
  });
})();
