
;/* hwatu.js */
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
    /* 흔들기 다회 배수(P1-1): 선언 1회마다 ×2 (1회 ×2 · 2회 ×4 · 3회 ×8) */
    if (hundeulWin) { mult *= Math.pow(2, wDecl.length); flags.push('hundeul'); }
    if (hundeulSteal) { mult *= 2; flags.push('hundeulHit'); }
    var wBombs = (st.bombs && st.bombs[winner]) || 0;
    if (wBombs > 0) { mult *= Math.pow(2, wBombs); flags.push('bombmult'); }
    var score = Math.round((w.total + goAdd) * goMult * mult);
    if (reason === 'chongtong') { flags.push('chongtong'); if (score < 30) score = 30; }
    /* 첫 패 총통(피망식 P0-2): 판을 끝내면 7점 승리 — 3뻑·3흔들 총통(최소 30점)과 구분한다 */
    if (reason === 'chongtong7') { flags.push('chongtongFirst'); if (score < 7) score = 7; }
    return { winner: winner, reason: reason, score: score, base: w, lose: l, bonus: 0, bombCount: wBombs, mult: mult * goMult, flags: flags, wGo: wGo, lGo: lGo, hundeulN: wDecl.length };
  }

  function newRound(seed, stage) {
    var deck = KP.shuffle(makeDeck(), KP.rng((seed || 1) >>> 0));
    return {
      stage: stage || 0, seed: seed || 1, rnd: KP.rng(((seed || 1) + 7919) >>> 0),
      pHand: deck.slice(0, 10), aHand: deck.slice(10, 20), field: deck.slice(20, 28), stock: deck.slice(28),
      pGot: [], aGot: [], turn: 'p', over: false, target: TARGET, goCount: 0, goBy: [], goP: 0, goA: 0, log: [],
      /* v103 폭탄패 2장(P0-1): 폭탄 시 더미 잔량 기준 min(2, stock) 만큼 추가되는 뒷면 전용 패 */
      pBomb: [], aBomb: [],
      decl: { p: [], a: [] }, bombs: { p: 0, a: 0 }, ppeokBy: {}, ppeokN: { p: 0, a: 0 },
      /* 정통 고 규칙: 직전에 고를 부른 점수 — 다음 고는 이 점수 +1 이상일 때만 가능 */
      lastGo: { p: 0, a: 0 },
      /* 라운드마다 AI 전략 성향(다양한 전략 분기) — 고정된 한 가지 패턴 반복 방지 */
      aiStyle: ((seed || 1) % 5)
    };
  }
  function lockedMonthCount(st, m) { var n = 0; st.field.forEach(function (c) { if (c.locked && c.m === m) n++; }); return n; }
  /* v103 첫 패 총통(P0-2 · 피망식): 손패에 같은 달 4장 / 바닥에 같은 달 4장 검사 */
  function detectChongtongFirst(st) {
    var out = { p: null, a: null, field: null };
    ['p', 'a'].forEach(function (who) {
      var cnt = {};
      (who === 'p' ? st.pHand : st.aHand).forEach(function (c) { cnt[c.m] = (cnt[c.m] || 0) + 1; });
      for (var k in cnt) if (cnt[k] === 4) { out[who] = Number(k); break; }
    });
    var fcnt = {};
    st.field.forEach(function (c) { fcnt[c.m] = (fcnt[c.m] || 0) + 1; });
    for (var k2 in fcnt) if (fcnt[k2] === 4) { out.field = Number(k2); break; }
    return out;
  }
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
    aiCardScore: aiCardScore, aiGoChance: aiGoChance, aiDecideGo: aiDecideGo, AI_STYLE_NAMES: AI_STYLE_NAMES,
    detectChongtongFirst: detectChongtongFirst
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
      var firstChong = detectChongtongFirst(st); /* v103 P0-2 첫 패 총통(피망식) */
      var alive = true, timer = 0, phase = 'p_turn'; /* p_turn | modal_choice | modal_gostop | modal_chongtong | busy | a_turn | over */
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
      /* v103: 폭탄패가 있으면 빈 손패가 아니다 — 손패·폭탄패가 모두 없고 더미도 없을 때만 턴을 넘긴다 */
      wrap.__hwSkipEmpty = function () {
        try {
          if (!alive || st.over) return false;
          if (phase === 'p_turn' && !st.pHand.length && !(st.pBomb && st.pBomb.length) && !st.stock.length) { nextTurn('p'); return true; }
          if (phase === 'a_turn' && !st.aHand.length && !(st.aBomb && st.aBomb.length) && !st.stock.length) { nextTurn('a'); return true; }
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
      /* v103 폭탄패(P0-1): 뒷면 카드 — 탭하면 손패를 내지 않고 더미 1장만 뒤집는다 */
      function bombCardEl() {
        var label = L('bombCardLabel') || '폭탄패';
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'mtgcard mtgcard--hand mtgcard--bomb';
        b.setAttribute('data-mtg-bomb', '1');
        b.setAttribute('aria-label', L('bombCardAria') || '폭탄패 · 탭하면 손패 없이 더미 한 장을 뒤집어요');
        b.title = label;
        b.innerHTML = ((KP.hwatuArt && KP.hwatuArt.backSvg) ? KP.hwatuArt.backSvg() : '') + '<span class="mtg-bomblabel">' + label + '</span>';
        return b;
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
        /* 2026-12-30 P0-FIX (#112004 · "나 몇 점 AI 몇 점 … AI 쪽에 크게, 내 쪽에 크게") —
           🤖 AI 먹은 패 / 🙋 내 먹은 패 딱지와 한 줄(ownerhead)에 큼직한 점수 배지(AI M점 · 나 N점)를 통합한다.
           모바일 390px · PC 1440px 모두 표시·한 줄 유지(넘침 0) — play.css `.mtg__ownerhead` 참고. */
        try {
          var ownIsAi = who === 'a';
          var head = KP.h('div', { class: 'mtg__ownerhead mtg__ownerhead--' + (ownIsAi ? 'ai' : 'me'),
            'data-mtg-ownerhead': ownIsAi ? 'ai' : 'me' });
          head.appendChild(KP.h('span', {
            class: 'mtg__owner mtg__owner--' + (ownIsAi ? 'ai' : 'me'),
            'data-mtg-owner': ownIsAi ? 'ai' : 'me',
            'aria-hidden': 'true',
            text: ownIsAi ? '🤖 AI 먹은 패' : '🙋 내 먹은 패'
          }));
          head.appendChild(KP.h('b', {
            class: 'mtg__bigscore mtg__bigscore--' + (ownIsAi ? 'ai' : 'me'),
            'data-mtg-bigscore': ownIsAi ? 'ai' : 'me',
            'data-mtg-bigscore-val': String(s.total),
            'aria-label': (ownIsAi ? 'AI ' : '나 ') + s.total + '점',
            text: (ownIsAi ? 'AI ' : '나 ') + s.total + '점'
          }));
          host.appendChild(head);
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
        var backs = KP.h('span', { class: 'mtg__backs', 'data-mtg-aibacks': String(st.aHand.length), 'data-mtg-aibomb': String((st.aBomb || []).length) });
        for (var i = 0; i < st.aHand.length; i++) backs.appendChild(KP.h('i', { class: 'mtgback' }));
        for (var ib = 0; ib < (st.aBomb || []).length; ib++) backs.appendChild(KP.h('i', { class: 'mtgback mtgback--bomb', 'aria-hidden': 'true' }));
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
        var pBombN = (st.pBomb || []).length;
        if (!st.pHand.length && !pBombN) {
          handEl.appendChild(KP.h('span', { class: 'mtg__empty', text: '손패를 모두 냈어요' }));
        } else if (st.pHand.length) handLayout.forEach(function (g) {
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
        /* v103 폭탄패 2장: 손패 끝에 뒷면 카드로 붙인다 */
        for (var pb = 0; pb < pBombN; pb++) {
          var bh = KP.h('div', { class: 'mtg-hand-fan mtg-hand-fan--bomb' });
          bh.style.gridColumn = 'span 1';
          var bb = bombCardEl();
          bb.disabled = !canPlay || !st.stock.length;
          bb.setAttribute('data-mtg-bomb-idx', String(pb));
          bb.addEventListener('click', function () { humanBombCard(); });
          bh.appendChild(bb);
          handEl.appendChild(bh);
        }
        /* 상태 문구 */
        if (st.over) {
          var win = st.result && st.result.settle && st.result.settle.winner === 'p';
          status.textContent = st.result && st.result.draw ? L('drawTitle') : (win ? L('winTitle') : L('loseTitle'));
        } else if (phase === 'modal_choice') status.textContent = L('choiceTitle') || '같은 달 패가 2장이에요 — 가져올 패를 고르세요';
        else if (phase === 'modal_gostop') status.textContent = Lf('myChallenge', { n: p.total });
        else if (phase === 'modal_chongtong') status.textContent = st.chongtongMonth ? Lf('chongtongTitle', { month: st.chongtongMonth }) : L('chongtongTitle');
        else if (phase === 'p_turn') {
          var pTurnStatus = st.pHand.some(function (c) { return fieldMonth[c.m]; }) ? '내 차례 · 금색은 같은 달 패예요' : '내 차례 · 바닥에 내려놓을 패를 고르세요';
          if (pBombN) pTurnStatus += ' · ' + Lf('bombTurnStatus', { n: pBombN });
          status.textContent = pTurnStatus;
        }
        else if (phase === 'a_turn') status.textContent = L('aiTurn');
        /* v103: 빈 손패 안전망 — 폭탄패가 없을 때만. stockOnly 자동 스킵 없이 상대 턴으로 넘긴다 */
        if (!st.over && phase === 'p_turn' && !st.pHand.length && !pBombN && alive) {
          timer = setTimeout(safeFn(function () { if (alive && !st.over && phase === 'p_turn' && !st.pHand.length && !(st.pBomb && st.pBomb.length)) nextTurn('p'); }, 'emptyHandHeal'), 0);
        }
        wrap.setAttribute('data-mtg-turn', st.over ? 'over' : (phase === 'modal_gostop' ? 'choice' : (phase === 'modal_choice' ? 'pick' : (phase === 'modal_chongtong' ? 'chongtong' : (phase === 'p_turn' ? 'p' : (phase === 'a_turn' ? 'a' : 'busy'))))));
        wrap.setAttribute('data-mtg-over', st.over ? '1' : '0');
        wrap.setAttribute('data-mtg-go', String(st.goBy.length));
        wrap.setAttribute('data-mtg-phand', String(st.pHand.length));
        wrap.setAttribute('data-mtg-pbomb', String(pBombN));
        wrap.setAttribute('data-mtg-abomb', String((st.aBomb || []).length));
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
      /* v103 P0-1: 폭탄 시 더미 잔량 기준 min(2, stock) 만큼 뒷면 '폭탄패'를 추가한다 */
      function awardBombCards(who, card) {
        if (!st.pBomb) st.pBomb = [];
        if (!st.aBomb) st.aBomb = [];
        var arr = who === 'p' ? st.pBomb : st.aBomb;
        var add = Math.min(2, st.stock.length);
        for (var ii = 0; ii < add; ii++) arr.push({ bomb: true });
        if (add) st.log.push('폭탄! ' + (card ? card.m + '월 · ' : '') + '폭탄패 ' + add + '장 받기');
        return add;
      }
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
            awardBombCards(who, card);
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

      /* ---------- v103 첫 패 총통 모달 (피망식 · 7점으로 끝내기 / 계속 치기) ---------- */
      function openChongtongModal(month) {
        KP.clear(modalHost);
        var title = Lf('chongtongTitle', { month: month });
        var box = KP.h('div', { class: 'mtgmodal mtgmodal--chongtong', 'data-mtg-chongtong-modal': '1', role: 'dialog', 'aria-modal': 'true', 'aria-label': title });
        box.appendChild(KP.h('b', { class: 'mtgmodal__title', text: '🀄 ' + title }));
        box.appendChild(KP.h('div', { class: 'mtgmodal__sub', text: L('chongtongSub') }));
        var row = KP.h('div', { class: 'mtgmodal__btns' });
        var bStop = KP.h('button', { class: 'btn btn--primary mtgmodal__btn', type: 'button', 'data-mtg-chongtong-stop': '1' }, L('btnChongtongStop'));
        var bGo = KP.h('button', { class: 'btn btn--gold mtgmodal__btn', type: 'button', 'data-mtg-chongtong-go': '1' }, L('btnChongtongGo'));
        bStop.addEventListener('click', function () {
          if (!alive || st.over || phase !== 'modal_chongtong') return;
          KP.clear(modalHost);
          st.log.push('총통(첫 패) ' + month + '월 · 7점으로 끝내기');
          finishRound({ draw: false, settle: settle(st, 'p', 'chongtong7') });
        });
        bGo.addEventListener('click', function () {
          if (!alive || st.over || phase !== 'modal_chongtong') return;
          KP.clear(modalHost);
          st.log.push('총통(첫 패) ' + month + '월 · 계속 치기');
          phase = 'p_turn';
          paint();
          askShake('p');
        });
        row.appendChild(bStop); row.appendChild(bGo);
        box.appendChild(row);
        modalHost.appendChild(box);
        try { bStop.focus({ preventScroll: true }); } catch (e) {}
      }

      /* ---------- v103 폭탄패 탭: 손패를 내지 않고 더미 1장만 뒤집는다 (1:1 턴 교대) ---------- */
      function humanBombCard() {
        if (!alive || st.over || phase !== 'p_turn') return;
        if (!st.pBomb || !st.pBomb.length) return;
        if (!st.stock.length) { st.pBomb = []; paint(); return; }
        st.pBomb.pop();
        st.log.push('내 턴 · 폭탄패 → 더미 뒤집기');
        phase = 'busy';
        busyBeat('p');
        try { wrap.setAttribute('data-mtg-turn', 'busy'); } catch (e) {}
        beginTurn('p', -2);
      }

      /* ---------- 차례 진행 (사람 눈에 보이는 단계별 연출) ---------- */
      function humanPlay(idx, skipShake) {
        if (!alive || st.over || phase !== 'p_turn') return;
        if (!st.pHand.length) return;
        if (idx < 0 || idx >= st.pHand.length) return;
        var card = st.pHand[idx];
        /* 2026-12-30 P0-FIX (#112018 · 송중화 님 "같은 패 3개를 갖고 있을 때 … 흔들기도 할 수 있고 그냥 한 장을 낼 수도 있고") —
           같은 달 3장 보유 · 바닥에 같은 달 없음(폭탄 아님) · 흔들 선언 전이면, 그 카드를 누른 이 순간
           [흔들기 (이기면 ×2)] / [그냥 1장 내기] 선택을 띄운다. '그냥'을 고르면 평소처럼 1장만 낸다. */
        var sameMonthCnt = 0;
        st.pHand.forEach(function (c) { if (c.m === card.m) sameMonthCnt++; });
        var declAlready = !!(st.decl && st.decl.p && st.decl.p.indexOf(card.m) >= 0);
        if (!skipShake && sameMonthCnt === 3 && !declAlready && !st.field.some(function (c) { return c.m === card.m; })) {
          phase = 'shake';
          paint();
          var pickShake = function (yes) {
            if (!alive || st.over || phase !== 'shake') return;
            KP.clear(modalHost);
            if (yes) {
              st.decl.p.push(card.m);
              fxShow('나 흔들! ' + card.m + '월', 'is-go');
              actShow('🫨', '흔들!', 'gogo');
            }
            phase = 'p_turn';
            paint();
            humanPlay(idx, true);
          };
          var hdlg = KP.h('div', { class: 'mtgmodal kp-shake', role: 'dialog', 'aria-label': '흔들기 선택' }, [
            KP.h('b', { text: card.m + '월 패 3장 · 흔들까요?' }),
            KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-mtg-shake-yes': '1', onclick: function () { pickShake(true); } }, '🫨 흔들기 (이기면 ×2)'),
            KP.h('button', { class: 'btn', type: 'button', 'data-mtg-shake-no': '1', onclick: function () { pickShake(false); } }, '그냥 1장 내기')
          ]);
          hdlg.onkeydown = function (e) { if (e.key === 'Escape') { e.stopPropagation(); pickShake(false); } };
          modalHost.appendChild(hdlg);
          try { hdlg.lastChild.focus({ preventScroll: true }); } catch (eHF) {}
          return;
        }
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
        var bombCardTurn = handIdx === -2;   /* v103 폭탄패 턴: 손패를 내지 않고 더미 1장만 뒤집는다 */
        if (!bombCardTurn && (handIdx < 0 || handIdx >= hand.length)) handIdx = 0;
        var onlyStock = bombCardTurn || hand.length === 0;
        var card = onlyStock ? null : hand.splice(handIdx, 1)[0];
        var sameInHand = onlyStock ? 0 : hand.filter(function (c) { return c.m === card.m; }).length; /* 낸 뒤 손에 남은 같은 달 패 수 */
        /* v103 P1-2 마지막 손패 예외: 이번에 낸 패가 손패의 마지막 장이면 쪽·따닥·쓸·뻑 회수 시 상대 피를 빼앗지 않는다 */
        var wasLastHand = !onlyStock && hand.length === 0;
        var played = onlyStock ? '' : (who === 'p' ? '내 패 · ' : 'AI 패 · ') + cardLabel(card);
        var before1 = flagsOf(st, who);
        var cs = cardSize();
        /* 낸 패의 시작 위치(내 손패 카드 / AI 손패 더미) */
        var srcEl = null, srcRect = null;
        if (who === 'p') {
          srcEl = bombCardTurn ? handEl.querySelector('[data-mtg-bomb]') : handEl.querySelector('[data-mtg-hand="' + handIdx + '"]');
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
        if (onlyStock) {
          logLine(bombCardTurn ? ((who === 'p' ? '내' : 'AI') + ' 턴 · 폭탄패 → 더미 뒤집기') : ((who === 'p' ? '나' : 'AI') + ' · 더미 뒤집기'));
          try { paint(); } catch (eBP) {}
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
          /* v103 P1-2 마지막 손패 예외: 손패의 마지막 장이면 쪽·따닥·쓸·뻑 회수의 피 절탈 없음 */
          if (opts.jjok) { events.push(['쪽!', '👏', 'is-jjok', '쪽!']); if (!wasLastHand) steals += 1; }
          if (step1Took && tookStock && stockCard && stockCard.m === card.m) { events.push(['따닥!', '✌️', 'is-ttadak', '따닥!']); if (!wasLastHand) steals += 1; }
          if (!opts.jjok && !opts.ppeok && st.field.length === 0 && (step1Took || tookStock)) { events.push(['판쓸!', '🧹', 'is-pansweep', '싹쓸이!']); if (!wasLastHand) steals += 1; }
          if (ppeokTakeSelf !== null) {
            events.push([ppeokTakeSelf ? '자뻑! 뻑 까기' : '뻑 까기!', '💥', 'is-collect', '뻑 회수!']);
            if (!wasLastHand) steals += ppeokTakeSelf ? 2 : 1;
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
            awardBombCards(who, card);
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
        /* v103: 폭탄패도 턴 자원에 포함 — 양쪽 손패+폭탄패가 모두 비었을 때만 패 소진 종료 */
        if (!st.pHand.length && !(st.pBomb && st.pBomb.length) && !st.aHand.length && !(st.aBomb && st.aBomb.length)) {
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
        /* v103(P0-1): 1:1 턴 교대 — 빈 손패 자동 스킵(stockOnly 700ms)·nxt=prev 2연턴 분기 제거 */
        var nxt = prev === 'p' ? 'a' : 'p';
        return askShake(nxt);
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
          /* 2026-12-30 P0-FIX (#112018) — 사람은 턴 시작 자동 팝업 대신, 같은 달 3장 손패를 '누를 때' 선택창을 띄운다(humanPlay 참고) */
          phase='p_turn'; paint(); return;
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
          if (!st.aHand.length && !(st.aBomb && st.aBomb.length)) { nextTurn('a'); return; }
          busyBeat('a');
          /* v103(P0-1): AI도 폭탄패를 쓴다 — 쓸 만한 손패(짝·뻑 회수)가 없거나 가끔 섞어 더미만 뒤집어 1:1 교대를 지킨다 */
          if (st.aBomb && st.aBomb.length && st.stock.length) {
            var wantBomb = !st.aHand.length;
            if (!wantBomb) {
              var probe = aiChoosePlay(st);
              var bc = st.aHand[probe] || st.aHand[0];
              var hasPlay = bc && (findMatches(st, bc.m).length > 0 || lockedMonthCount(st, bc.m) > 0);
              if (!hasPlay || (st.aBomb.length === 2 && st.rnd() < 0.35)) wantBomb = true;
            }
            if (wantBomb) {
              st.aBomb.pop();
              st.log.push('AI 턴 · 폭탄패 → 더미 뒤집기');
              beginTurn('a', -2);
              return;
            }
          }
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
          else if (f === 'hundeul') extras.push('흔들기 ×' + Math.pow(2, res.hundeulN || 1) + ((res.hundeulN || 1) > 1 ? ' (' + res.hundeulN + '회)' : ''));
          else if (f === 'hundeulHit') extras.push('흔들 잡기 ×2');
          else if (f === 'chongtong') extras.push('총통');
          else if (f === 'chongtongFirst') extras.push('총통(첫 패) 7점');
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
          var dbox = ctx.draw({ title: res0.title || '나가리 · 무승부', sub: res0.sub || '마지막 패까지 스톱이 없어 승패 없이 끝났어요.' });
          dbox.setAttribute('data-mtg-result', 'draw');
          if (res0.chongtong) dbox.setAttribute('data-mtg-chongtong-draw', '1');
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
          var box = ctx.loseStage({ title: L('loseTitle'), sub: res.reason === 'stop' ? 'AI가 ' + res.base.total + '점으로 스톱했어요' : res.reason === 'chongtong7' ? 'AI 첫 패 총통 · 7점 승리' : res.reason === 'chongtong' ? 'AI 총통 · 최종 ' + res.score + '점' : Lf('loseSub', { score: res.score }), nyang: { score: res.score, mult: res.mult || 1 } });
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
      /* v103 P0-2 첫 패 총통(피망식): 바닥 총통·양쪽 총통은 나가리, AI 총통은 즉시 7점 승리, 내 총통은 종료(7점)/계속 선택 */
      if (firstChong.field || (firstChong.p && firstChong.a)) {
        st.log.push(firstChong.field ? ('바닥 총통 ' + firstChong.field + '월 · 나가리') : '양쪽 총통 · 나가리');
        finishRound({ draw: true, chongtong: true,
          title: L('chongtongDrawTitle') || '나가리 · 총통 무승부',
          sub: firstChong.field ? (Lf('chongtongFieldSub', { month: firstChong.field }) || '바닥에 같은 달 4장이 깔려 나가리예요.') : (L('chongtongBothSub') || '양쪽 모두 총통이라 나가리예요.') });
      } else if (firstChong.a) {
        st.chongtongMonth = firstChong.a;
        st.log.push('AI 첫 패 총통 ' + firstChong.a + '월 · 7점 승리');
        finishRound({ draw: false, settle: settle(st, 'a', 'chongtong7') });
      } else if (firstChong.p) {
        st.chongtongMonth = firstChong.p;
        phase = 'modal_chongtong';
        paint();
        openChongtongModal(firstChong.p);
      } else askShake('p');
      try { KP.track('hwatu_start', { stage: ctx.stage + 1 }); } catch (e) {}
    }
  });
})();


;/* hanafuda.js */
/* GAMEOK v7 — 정통 花札 こいこい (48枚 · 手札8/場8/山24 · 五光・猪鹿蝶・赤短・青短・花見酒・月見酒・タネ・タン・カス · こいこい/勝負) 2026-12-21
   · 札は KP.hwatuArt の日本式正統SVG(松に鶴・梅に鶯・桜に幕・藤に不如帰・菖蒲に八橋・牡丹に蝶・萩に猪・芒に月/雁・菊に盃・紅葉に鹿・柳に小野道風/燕・桐に鳳凰)で描く。
   · 日本語のみ(KP.data.hanafuda.ui)。 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  /* 2026-12-23 — 다른 언어 페이지(예: ko)에도 KP.data.hanafuda 가 없어 문자열이 키 이름 그대로 보이던 문제 → 일본어 기본 UI 내장 */
  var HN_UI_DEFAULT = {"subTitle":"48枚の花札でAIと一対一 — こいこいか勝負か！","months":["松","梅","桜","藤","菖蒲","牡丹","萩","芒","菊","紅葉","柳","桐"],"monthUnit":"月","kindNames":{"gwang":"光","tane":"タネ","tanzaku":"短冊","kasu":"カス"},"tanzakuNames":{"aka":"赤短","ao":"青短","normal":"短冊"},"meName":"あなた","aiName":"AI","myHandLabel":"手札 {n}枚 — 出す札をタップ","aiHandLabel":"AIの手札 {n}枚","fieldLabel":"場 {n}枚","myGotLabel":"あなたの取り札","aiGotLabel":"AIの取り札","myTurn":"あなたの番 — 手札から1枚選んでください","aiTurn":"AIが考えています…","youPlayed":"あなたが {card} を出しました","aiPlayed":"AIが {card} を出しました","took":"{card} を取りました","drawCard":"めくった札: {card}","drawTook":"めくった {card} を取りました","toField":"{card} は場に出ました","yakuNow":"役: {list}（{n}文）","noYaku":"まだ役はありません","koikoi":"こいこい","shobu":"勝負","myChallenge":"🎉 役ができました！（{n}文） こいこいで続ける？ 勝負で上がる？","btnKoikoi":"こいこい — 続ける","btnShobu":"勝負 — この点数で上がる","aiKoikoi":"AIが「こいこい！」— 倍付けチャンス！","aiShobu":"AIが「勝負！」を宣言しました","koikoiCount":"こいこい {n}回（×{m}）","winTitle":"🎉 こいこい 勝ち！","loseTitle":"😅 残念…","drawTitle":"🤝 流局","winSub":"{score}文で上がりました！","loseSub":"AIが {score}文で上がりました","drawSub":"山札がなくなりました — 次の局へチャレンジ！","yakuTitle":"できた役","yakuGoko":"五光","yakuShiko":"四光","yakuAme":"雨四光","yakuSanko":"三光","yakuIno":"猪鹿蝶","yakuHanami":"花見酒","yakuTsukimi":"月見酒","yakuAkatan":"赤短","yakuAotan":"青短","yakuTane":"タネ","yakuTan":"タン","yakuKasu":"カス","scoreTotal":"合計 {n}文","multLine":"こいこい倍率 ×{m}","baseLine":"役の合計 {n}文","meResultLabel":"あなた","aiResultLabel":"AI","rulesTitle":"こいこい 役一覧","choiceTitle":"同じ月の札が2枚あります — 取る札を選んでください","rules":"・同じ月の札を手札→山札の順にめくって合わせ、2枚とも取ります。\n・五光10文／四光8文／雨四光7文／三光5文／猪鹿蝶5文／花見酒5文／月見酒5文／赤短5文／青短5文／タネ・タン・カスは5枚（カスは10枚）から1文＋1枚ごとに＋1文。\n・役ができたら「勝負」で上がり、「こいこい」で続けて点数を伸ばせます。こいこい1回ごとに倍付け（最大×8）。\n・雨（柳に小野道風）は三光に数えません。菊に盃はタネとして数えます。","nextRoundHint":"ステージ1〜11無料 · 12（上級）からはメール登録後 · 15（最高難度）からはミッション後に開放","cardUnit":"枚","cardNames":{"1":{"gwang":"松に鶴","tanzaku":"松に赤短","kasu":"松のカス"},"2":{"tane":"梅に鶯","tanzaku":"梅に赤短","kasu":"梅のカス"},"3":{"gwang":"桜に幕","tanzaku":"桜に赤短","kasu":"桜のカス"},"4":{"tane":"藤に不如帰","tanzaku":"藤に短冊","kasu":"藤のカス"},"5":{"tane":"杜若に八橋","tanzaku":"杜若に短冊","kasu":"杜若のカス"},"6":{"tane":"牡丹に蝶","tanzaku":"牡丹に青短","kasu":"牡丹のカス"},"7":{"tane":"萩に猪","tanzaku":"萩に短冊","kasu":"萩のカス"},"8":{"gwang":"芒に月","tane":"芒に雁","kasu":"芒のカス"},"9":{"tane":"菊に盃","tanzaku":"菊に青短","kasu":"菊のカス"},"10":{"tane":"紅葉に鹿","tanzaku":"紅葉に青短","kasu":"紅葉のカス"},"11":{"gwang":"柳に小野道風","tane":"柳に燕","tanzaku":"柳に短冊","kasu":"柳のカス"},"12":{"gwang":"桐に鳳凰","kasu":"桐のカス"}}};
  var D = (KP.data && KP.data.hanafuda && KP.data.hanafuda.ui) ? KP.data.hanafuda : { ui: HN_UI_DEFAULT };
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

  function yakuKeyList(y) { return (y.list || []).map(function (x) { return x.key; }); }
  /* v103 P1-3: 코이코이 이후 '새 역할'(아직 없던 역할 키)이 성립했는지 — 같은 역할의 점수 증가만으로는 다시 묻지 않는다 */
  function hasNewYakuFor(st, who, y) {
    var seen = (st.koikoiKeys && st.koikoiKeys[who]) || [];
    var keys = yakuKeyList(y);
    for (var i = 0; i < keys.length; i++) if (seen.indexOf(keys[i]) < 0) return true;
    return false;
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
      turn: 'p', over: false, koikoiP: 0, koikoiA: 0, log: [],
      /* v103 하나후다(P1-3): 코이코이 선언 시점에 이미 가진 역할 키 — 새 역할이 성립할 때만 다시 선택 */
      koikoiKeys: { p: [], a: [] },
      /* 2026-12-23 — 라운드마다 AI 전략 성향 (다양한 こいこい·役 각도) */
      aiStyle: ((seed || 1) % 5)
    };
  }
  

  function aiChoosePlay(st) {
    var hand = st.aHand; if (!hand.length) return 0;
    var got = st.aGot || [];
    var has = {}, nG = 0, nTane = 0, nTan = 0, nKasu = 0;
    got.forEach(function (g) { has[g.m + '-' + g.kind] = g; if (g.kind === 'gwang') nG++; if (g.kind === 'tane') nTane++; if (g.kind === 'tanzaku') nTan++; if (g.kind === 'kasu') nKasu++; });
    var hasCup = !!has['9-tane'];
    var style = (st.aiStyle != null ? st.aiStyle : ((st.seed || 1) % 5)) | 0;
    var stg = Math.min(15, st.stage || 0);
    var amp = 0.20 + 0.32 * (1 - stg / 15);
    var arr = [];
    for (var i = 0; i < hand.length; i++) {
      var c = hand[i], mi = bestMatchIdx(st, c.m), fc = mi >= 0 ? st.field[mi] : null, s;
      if (mi >= 0) {
        s = rank(fc) * 10 + rank(c) * 4;
        if (findMatches(st, c.m).length > 1) s += 4;
        /* 五光 계열 */
        if (c.kind === 'gwang' || fc.kind === 'gwang') {
          var gIn = (c.kind === 'gwang' ? 1 : 0) + (fc.kind === 'gwang' ? 1 : 0);
          if (nG + gIn >= 3) s += 8 + (nG + gIn - 3) * 4;
          else s += 3;
        }
        /* 花見酒·月見酒: 盃(9월 타네)를 이미 먹었으면 3·8월 광 가치 상승 */
        var cupNow = hasCup || (c.m === 9 && c.kind === 'tane') || (fc.m === 9 && fc.kind === 'tane');
        if (cupNow && ((c.m === 3 || c.m === 8) && c.kind === 'gwang' || (fc.m === 3 || fc.m === 8) && fc.kind === 'gwang')) s += 12;
        if (c.m === 9 && c.kind === 'tane') s += 8;
        else if (fc.m === 9 && fc.kind === 'tane') s += 8;
        if (c.m === 6 && c.kind === 'tane') s += 3;
        /* 猪鹿蝶 (7·10·6월 타네) */
        [c, fc].forEach(function (x) {
          if (x && x.kind === 'tane' && (x.m === 7 || x.m === 10 || x.m === 6)) {
            var own = 0; [7, 10, 6].forEach(function (mm) { if (has[mm + '-tane']) own++; });
            s += 3 + own * 4;
          }
          /* 赤短 1·2·3 / 青短 6·9·10 */
          if (x && x.kind === 'tanzaku' && x.tk) {
            var cmp = (x.tk === 'aka') ? [1, 2, 3] : (x.tk === 'ao' ? [6, 9, 10] : []);
            if (cmp.length) {
              var ownT = 0; cmp.forEach(function (mm) { if (has[mm + '-tanzaku']) ownT++; });
              s += ownT * 4.5 + (ownT === 2 ? 6 : 0);
            }
          }
          /* 타네 5장·탄 5장·카스 10장 임박 */
          if (x && x.kind === 'tane' && nTane >= 4) s += 5;
          if (x && x.kind === 'tanzaku' && nTan >= 4) s += 5;
          if (x && x.kind === 'kasu' && nKasu >= 9) s += 6;
        });
      } else {
        /* 장에 못 맞추는 패 → 소중한 패(광·타네·탄)를 아끼고 카스를 우선 버린다 */
        s = -rank(c) * 2;
        if (c.kind === 'gwang') s -= 4;
        if (c.m === 9 && c.kind === 'tane') s -= 5;
        if (c.kind === 'tane' && (c.m === 7 || c.m === 10 || c.m === 6)) s -= 3;
        var same = 0; hand.forEach(function (h) { if (h.id !== c.id && h.m === c.m) same++; });
        s -= same * 2.5;
      }
      /* 라운드 성향 — 광·타네·탄·카스·종합 (변칙 전략) */
      if (style === 2 && ((c.kind === 'gwang') || (fc && fc.kind === 'gwang'))) s *= 1.12;
      if (style === 3 && ((c.kind === 'tane') || (fc && fc.kind === 'tane'))) s *= 1.10;
      if (style === 4 && ((c.kind === 'tanzaku') || (fc && fc.kind === 'tanzaku'))) s *= 1.10;
      if (style === 1 && mi >= 0) s *= 1.05;
      s += (st.rnd() - 0.5) * amp * 40;
      arr.push({ i: i, s: s });
    }
    arr.sort(function (a, b) { return b.s - a.s; });
    
    var altP = 0.12 - 0.05 * (stg / 15);
    if (arr.length > 1 && st.rnd() < altP && (arr[0].s - arr[1].s) < 12) return arr[1].i;
    return arr[0].i;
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
    takeFromField: takeFromField, aiChoosePlay: aiChoosePlay, cardName: cardName, rank: rank,
    yakuKeyList: yakuKeyList, hasNewYakuFor: hasNewYakuFor
  };

  /* ---------- 画面 ---------- */
  var STAGE_COUNT = 16;
  var STAGES = []; for (var i = 0; i < STAGE_COUNT; i++) STAGES.push({ n: i });

  KP.register('hanafuda', {
    titleKey: 'g_hanafuda',
    stages: STAGES,
    render: function (root, ctx) {
      if (ctx && ctx.duel) root.appendChild(KP.h('div', { class: 'statusbar', text: (UI.duelNotice || '1:1 対戦は準備中です — まずはAIとお楽しみください。') }));
      var big = !!(window.KP.room && KP.room.bigFor && KP.room.bigFor('hanafuda'));
      var stageNo = big ? 15 : (ctx.stage || 0);
      var seed = (((Date.now() & 0x7fffffff) ^ Math.floor(Math.random() * 0x7fffffff) ^ (stageNo * 2654435761)) >>> 0) || 1;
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
        el.setAttribute('data-hn-catch', String(c.id));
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
        /* 2026-12-30 PR #103AE (#108898) — AI·내 먹은 패 주인 딱지 (하나후다는 ko/ja 2개국 · 기존 UI 문구 사용) */
        try {
          host.appendChild(KP.h('div', {
            class: 'hnd__owner hnd__owner--' + (who === 'a' ? 'ai' : 'me'),
            'data-hn-owner': who === 'a' ? 'ai' : 'me',
            'aria-hidden': 'true',
            text: L(who === 'a' ? 'aiGotLabel' : 'myGotLabel')
          }));
        } catch (eOwn) {}
        var zones = [['gwang', KP.lang === 'ko' ? UI.kindNames.gwang : '光', y.groups.gwang], ['tane', KP.lang === 'ko' ? UI.kindNames.tane : '種', y.groups.tane], ['tanzaku', KP.lang === 'ko' ? UI.kindNames.tanzaku : '短', y.groups.tanzaku], ['kasu', KP.lang === 'ko' ? UI.kindNames.kasu : 'カス', y.groups.kasu]];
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
        scoreBar.textContent = Lf('koikoiCount', { n: st.koikoiP + st.koikoiA, m: Math.min(8, Math.pow(2, st.koikoiP + st.koikoiA)) }) + ' · ' + Lf('myGotLabel', {}) + ': ' + py.total + (UI.pointUnit || '文') + ' · AI: ' + ay.total + (UI.pointUnit || '文');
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
        fieldHead.appendChild(KP.h('span', { class: 'hnd__stock', 'data-hn-stock': String(st.stock.length), text: (UI.deckLabel || '山') + ' ' + st.stock.length + UI.cardUnit }));
        KP.clear(fieldEl);
        /* 2026-12-23 — 골드 힌트: 내 차례에 손패와 같은 달의 장(場) 패와 짝 맞는 손패를 따뜻한 골드 테두리로 강조 */
        var _canPlayG = !st.over && phase === 'p_turn';
        var _pm = {}, _fm = {};
        if (_canPlayG) st.pHand.forEach(function (c) { _pm[c.m] = 1; });
        st.field.forEach(function (c, idx) {
          var mhit = _canPlayG && !!_pm[c.m];
          if (mhit) _fm[c.m] = 1;
          var fel = cardEl(c, 'hncard--field' + (mhit ? ' kp-gold-target' : ''), 'div', { 'data-hn-field-idx': String(idx) });
          if (mhit) fel.setAttribute('data-hn-gold-target', '1');
          fieldEl.appendChild(fel);
        });
        if (!st.field.length) fieldEl.appendChild(KP.h('span', { class: 'hnd__empty', text: '—' }));
        gotZones(myGot, py, 'p');
        KP.clear(handEl);
        var canPlay = !st.over && phase === 'p_turn';
        st.pHand.forEach(function (c, idx) {
          var mhit = canPlay && !!_fm[c.m];
          var b = cardEl(c, 'hncard--hand' + (canPlay ? (mhit ? ' kp-gold-legal' : ' kp-gold-legal kp-gold-legal--dim') : ''), 'button', { 'data-hn-hand': String(idx), type: 'button' });
          if (canPlay) b.setAttribute('data-hn-gold', mhit ? 'match' : 'dim');
          b.disabled = !canPlay;
          b.addEventListener('click', function () { humanPlay(idx); });
          handEl.appendChild(b);
        });
        if (!st.pHand.length) handEl.appendChild(KP.h('span', { class: 'hnd__empty', text: (UI.emptyHand || '手札をすべて出しました') }));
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
        box.appendChild(KP.h('span', { class: 'hndmodal__hint', text: (UI.playedLabel || '出した札') + ': ' + cardName(card) }));
        modalHost.appendChild(box);
      }

      function openKoikoiModal(y) {
        KP.clear(modalHost);
        var box = KP.h('div', { class: 'hndmodal hndmodal--koi', 'data-hn-koikoi-modal': '1', role: 'dialog', 'aria-modal': 'true' });
        box.appendChild(KP.h('b', { class: 'hndmodal__title', text: (UI.madeSet || '🎉 役ができました！') + ' ' + y.total + (UI.pointUnit || '文') }));
        box.appendChild(KP.h('div', { class: 'hndmodal__sub', text: y.list.map(function (x) { return x.name + ' ' + x.pts + (UI.pointUnit || '文'); }).join('・') }));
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
        var opp = who === 'p' ? 'a' : 'p';
        var oppKoikoi = opp === 'p' ? (st.koikoiP || 0) : (st.koikoiA || 0);
        if (y.total > 0) {
          /* v103 P1-3 (任天堂 표준): 상대가 코이코이한 뒤 내가 역할을 완성하면 즉시 판 종료 — 코이코이한 쪽 0점, 점수는 배수 적용 */
          if (oppKoikoi > 0) {
            setStatus(L(who === 'p' ? 'btnShobu' : 'aiShobu'));
            actShow('🛑', UI.shobu + '!', 'stop', who === 'p' ? 'me' : 'opp');
            finishRound({ draw: false, settle: settle(st, who, 'shobu') });
            return;
          }
          /* v103 P1-3: 새 역할이 성립할 때만 코이코이/승부를 다시 묻는다 (매 턴 모달·무한 ×8 증가 차단) */
          if (hasNewYakuFor(st, who, y)) {
            if (who === 'p') {
              phase = 'modal_koikoi'; paint(); openKoikoiModal(y);
              vc('me', 'yaku', '', { ms: 1450, text: y.total + (UI.pointUnit || '文') + ' · ' + y.list.map(function (x) { return x.name + ' ' + x.pts + (UI.pointUnit || '文'); }).join('・') });
              return;
            } else {
              var left = st.aHand.length;
              var stg = st.stage || 0;
              var thr = stg < 4 ? 5 : (stg < 10 ? 6 : (stg < 14 ? 7 : 8));

              var pStop = y.total >= thr + 2 ? 0.94 : (y.total >= thr ? 0.70 : (y.total >= thr - 1 ? 0.30 : 0.10));
              if (st.koikoiA >= 1) pStop += 0.10;
              if (st.koikoiA >= 2) pStop += 0.16;
              if (left <= 3) pStop += 0.14;
              pStop = Math.min(0.98, pStop);
              var stop = (left <= 1) || (st.koikoiA >= 3) || (st.rnd() < pStop);
              if (stop) {
                setStatus(L('aiShobu'));
                actShow('🛑', UI.shobu + '!', 'stop', 'opp');
                finishRound({ draw: false, settle: settle(st, 'a', 'shobu') });
                return;
              }
              st.koikoiA++;
              st.koikoiKeys.a = yakuKeyList(y);
              setStatus(L('aiKoikoi'));
              actShow('🌊', UI.koikoi + '!', 'gogo', 'opp');
            }
          }
        }
        nextTurn(who);
      }

      function nextTurn(prev) {
        if (st.over) return;
        if (!st.pHand.length && !st.aHand.length) { finishRound(finishExhausted()); return; }
        if (prev === 'p') { phase = 'a_turn'; paint(); timer = setTimeout(aiTurn, 760); }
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
        st.koikoiKeys.p = yakuKeyList(yakuOf(st.pGot));
        KP.clear(modalHost);
        setStatus(L('btnKoikoi'));
        actShow('🌊', UI.koikoi + '!', 'gogo', 'me');
        paint(); nextTurn('p');
      }
      function doShobu() {
        if (!alive || st.over || phase !== 'modal_koikoi') return;
        KP.clear(modalHost);
        actShow('🛑', UI.shobu + '!', 'stop', 'me');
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
        res.yaku.list.forEach(function (y) { box.appendChild(KP.h('span', { class: 'hn__yakuchip', text: y.name + ' ' + y.pts + (UI.pointUnit || '文') })); });
        box.appendChild(KP.h('div', { class: 'hn__yakusum', text: Lf('baseLine', { n: res.yaku.total }) + (res.mult > 1 ? ' · ' + Lf('multLine', { m: res.mult }) : '') + ' → ' + Lf('scoreTotal', { n: res.score }) }));
        return box;
      }

      function finishRound(res0) {
        if (st.over) return;
        st.over = true; phase = 'over'; clearTimeout(timer); st.result = res0 || {};
        KP.clear(modalHost); paint(); KP.clear(slot);
        if (res0.draw) {
          var dbox = ctx.draw({ title: L('drawTitle'), sub: L('drawSub') });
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


;/* solitaire.js */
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


;/* twmahjong.t5.js */
/* GAMEOK — 1人 台灣16張麻將 (144張 · 你+AI三家 · 16張手牌 · 吃/碰/槓/胡(自摸/放槍) · 花牌補牌 · 台數計分) 2026-12-21
   · 繁體中文（臺灣用語）100% — 字串全部在 KP.data.twmahjong.ui。純分數，無金錢。 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  /* 2026-12-22 Wave 2 — 피아 방향성 콜아웃(나=아래 · 상대 AI=위) */
  function vc(who, key, extra, opts) { try { if (KP.voice && KP.voice.game) return KP.voice.game(who, key, extra, opts); } catch (e) {} return false; }
  /* 2026-12-23 — 다른 언어 페이지(예: ko)에도 KP.data.twmahjong 이 없어 크래시·키 이름 노출 → 중국어(繁體) 기본 UI 내장 */
  var TW_UI_DEFAULT = {"subTitle":"你＋AI三家，16張手牌 — 吃·碰·槓·胡，大字牌面手機一手掌握","meName":"你","dealer":"莊家","seats":["東家","南家","西家","北家"],"suits":["萬","筒","條"],"honors":["東","南","西","北","中","發","白"],"flowers":["春","夏","秋","冬","梅","蘭","菊","竹"],"flowerWord":"花牌","myHandLabel":"你的手牌（{n}張）— 點一張打出去","myTurnDraw":"輪到你了 — 請先看牌，再點一張打出去","myTurnDiscard":"請點一張手牌打出去","aiTurn":"{name}思考中…","aiDraw":"{name}摸了一張牌","aiDiscard":"{name}打出 {tile}","youDiscard":"你打出 {tile}","youDraw":"你摸到 {tile}","flower":"{name}補到花牌 {f}（+1台）","claimPrompt":"{name}打出 {tile} — 要吃、碰、槓還是胡？","btnChi":"吃","btnPon":"碰","btnKan":"槓","btnAnkan":"暗槓","btnHu":"胡！","btnSkip":"跳過","youChi":"你吃了 {tile}（{set}）","youPon":"你碰了 {tile}！","youKan":"你槓了 {tile}！","aiChi":"{name}吃了 {tile}","aiPon":"{name}碰了 {tile}！","aiKan":"{name}槓了 {tile}！","aiHu":"{name}胡牌了！","youHu":"🎉 你胡牌了！","selfDraw":"自摸","byDiscard":"放槍（{who}放槍）","winTitle":"🎉 胡牌勝利！","loseTitle":"😅 這局沒胡","drawTitle":"🤝 流局","winSub":"自摸！{tai}台 · {pts}點","winSubDiscard":"放槍胡牌！{who}放槍 · {tai}台 · {pts}點","loseSub":"{name}胡牌 — {tai}台 · {pts}點","drawSub":"牌牆摸完了，沒有人胡牌 — 再來一局！","taiLabel":"台數","ptsLabel":"點數","taiBase":"底 1台","taiSelf":"自摸 +1台","taiClosed":"門清 +1台","taiDealer":"莊家 +1台","taiFlower":"花牌 {n}張 +{n}台","huTitle":"胡牌牌型","taiTotal":"合計 {n}台 · {pts}點","myDiscards":"你的捨牌","aiDiscards":"捨牌","meldsLabel":"已亮牌","wallLabel":"牌牆剩 {n}張","tileCount":"{n}張","rulesTitle":"台灣16張麻將 規則","rules":"· 每人16張手牌，胡牌為「5副面子＋1對將」。莊家多摸1張先打。\n· 摸牌後可自摸，或點一張手牌打出去。別人打的牌可以「胡」（放槍）、「碰」、「槓」；只有上家打的牌才能「吃」。\n· 槓牌後補摸一張；摸到花牌自動補牌，每張花牌 +1台。\n· 台數：底 1台、自摸 +1台、門清 +1台（門清自摸合計 3台）、莊家 +1台、花牌各 +1台；1台＝10點。\n· 第 1–11 關免費（入門・初級・中級全部＋高級第一關）；第 12 關起的高級關卡需電郵登記後開啟，第 15 關起的最高難度需完成任務後開啟。","nextRoundHint":"第 1–11 關免費 · 第 12 關起（高級）電郵登記後 · 第 15 關起（最高難度）完成任務後開啟"};
  var D = (KP.data && KP.data.twmahjong && KP.data.twmahjong.ui) ? KP.data.twmahjong : { ui: TW_UI_DEFAULT };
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
    if (t < 0 || t >= 34) return false;
    var c = countsOf(hand), held = c[t];
    // A fifth copy cannot complete a hand, including tiles used in a meld.
    for (var i = 0; melds && i < melds.length; i++) {
      var tiles = melds[i].tiles || [];
      for (var j = 0; j < tiles.length; j++) if (tiles[j] === t) held++;
    }
    if (held >= 4) return false;
    c[t]++;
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
      over: false, result: null, log: [], humanCanHu: false, ankan: null, drawn: null, practice: stage < 2, stage: stage,
      rnd: (function () { var s = ((seed || 1) + 6151) >>> 0; return KP.rng ? KP.rng(s) : Math.random; })(),
      aiStyle: ((seed || 1) % 4) };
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

  
  function aiChooseDiscard(hand, st) {
    var c = countsOf(hand);
    var stg = Math.min(15, (st && st.stage) || 0);
    var amp = 0.4 + 1.6 * (1 - stg / 15);
    var style = (st && st.aiStyle != null) ? st.aiStyle : 0;
    var rnd = (st && st.rnd) ? st.rnd : Math.random;
    var cands = [];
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
        /* 성향: 중장패 선호 · 터미널 정리 · 고립패 버리기 */
        if (style === 1 && r >= 2 && r <= 6) sc += 1.5;
        if (style === 2 && (r === 0 || r === 8)) sc += 2.5;
        if (style === 3 && c[t] === 1 && !(r > 0 && c[t - 1]) && !(r < 8 && c[t + 1])) sc -= 1.5;
      }
      sc += (rnd() - 0.5) * amp;
      cands.push({ t: t, s: sc });
    }
    cands.sort(function (a, b) { return a.s - b.s; });
    if (cands.length > 1 && rnd() < (0.14 - 0.06 * stg / 15) && (cands[1].s - cands[0].s) < 2.5) return cands[1].t;
    return cands.length ? cands[0].t : -1;
  }

  function settle(st, winner, selfDraw, from) {
    var pl = st.players[winner];
    /* 門清: 暗槓만 있고 吃·碰·加槓(明멜드)이 없어야 성립 */
    var closed = pl.melds.every(function (m) { return m.concealed === true; });
    var lines = ['taiBase'];
    var tai = 1;
    /* 2026-12-23 fix: 門清自摸=3台(자모·문청 합산 별도 카운트 금지) — 그 외에는 自摸+1 / 門清+1 */
    if (closed && selfDraw) { lines.push('taiClosedSelf'); tai += 3; }
    else {
      if (selfDraw) { lines.push('taiSelf'); tai += 1; }
      if (closed) { lines.push('taiClosed'); tai += 1; }
    }
    if (winner === st.dealer) { lines.push('taiDealer'); tai += 1; }
    if (pl.flowers.length) { lines.push('taiFlower'); tai += pl.flowers.length; }
    return { winner: winner, selfDraw: selfDraw, from: from, tai: tai, pts: tai * 10, lines: lines, closed: closed, flowerN: pl.flowers.length };
  }

  /* 加槓: 碰 한 멜드와 같은 패를 손에 들고 있으면 槓으로 승격 */
  function findAddedKan(hand, melds) {
    for (var i = 0; i < (melds || []).length; i++) {
      var m = melds[i];
      if (m.type === 'pon' && hand.indexOf(m.tiles[0]) >= 0) return m.tiles[0];
    }
    return null;
  }
  KP.logic = KP.logic || {};
  KP.logic.twmahjong = {
    tileName: tileName, countsOf: countsOf, checkMelds: checkMelds, isWinCounts: isWinCounts,
    canWinHand: canWinHand, canWinWithTile: canWinWithTile, chiOptions: chiOptions,
    newRound: newRound, drawFor: drawFor, aiChooseDiscard: aiChooseDiscard, settle: settle,
    findAddedKan: findAddedKan
  };

  /* ---------- 牌元素 ---------- */
  function tileEl(t, attrs, tag) {
    var el = document.createElement(tag || 'span');
    var nm = tileName(t);
    el.className = 'tmjtile tmjtile--' + tileClass(t);
    if (attrs) for (var k in attrs) el.setAttribute(k, attrs[k]);
    el.setAttribute('aria-label', nm);
    if (KP.art && KP.art.mahjongFace) el.innerHTML = KP.art.mahjongFace(t < 34 ? t : 34 + ((t - 34) % 8));
    else el.textContent = nm;
    return el;
  }

  var STAGE_COUNT = 16;
  var STAGES = []; for (var i = 0; i < STAGE_COUNT; i++) STAGES.push({ n: i });

  KP.register('twmahjong', {
    titleKey: 'g_twmahjong',
    stages: STAGES,
    render: function (root, ctx) {
      var seed = (((Date.now() & 0x7fffffff) ^ Math.floor(Math.random() * 0x7fffffff) ^ ((ctx.stage || 0) * 2654435761)) >>> 0) || 1;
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
        var seat = (UI.seats || ['', '南', '西', '北'])[(p - st.dealer + 4) % 4] || ('' + p);   /* 2026-12-23 — UI.seats 없는 언어 페이지에서도 크래시 없게 */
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
          timer = setTimeout(function () { aiTurn(st.dealer, true); }, 700);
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
            vc('opp', '', '', { text: (UI.selfDraw || '自摸!'), ms: 1450 });
            finishRound({ kind: 'win', settle: settle(st, p, true, null) });
            return;
          }
          /* AI 加槓: 碰한 패와 같은 패를 뽑으면 槓으로 올리고 보충 패 */
          var addT = findAddedKan(st.players[p].hand, st.players[p].melds);
          if (addT != null) {
            var km = null; st.players[p].melds.forEach(function (m) { if (m.type === 'pon' && m.tiles[0] === addT && !km) km = m; });
            if (km) {
              vc('opp', '', '', { text: (UI.addedKan || '加槓!'), ms: 1350 });
              km.type = 'kan'; km.tiles = [addT, addT, addT, addT]; km.added = true;
              var kx = st.players[p].hand.indexOf(addT); if (kx >= 0) st.players[p].hand.splice(kx, 1);
              var rp = drawFor(st, p); flushFlowerLogs();
              if (rp === null) { finishDraw(); return; }
              if (canWinHand(st.players[p].hand, st.players[p].melds)) { finishRound({ kind: 'win', settle: settle(st, p, true, null) }); return; }
            }
          }
        }
        var d = aiChooseDiscard(st.players[p].hand, st);
        var idx = st.players[p].hand.indexOf(d);
        st.players[p].hand.splice(idx, 1);
        st.players[p].discards.push(d);
        log('aiDiscard', { name: pName(p), tile: tileName(d) });
        if (KP.sfx) KP.sfx.play('tile');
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
      /* 2026-12-23 fix (P2-5): resume 로 사람이 '跳過'한 뒤 나머지 좌석의 碰/胡/吃 기회를 이어서 판정한다.
         resume = { skipHu?:bool, huFrom?:n, ponFrom?:n, skipChi?:bool } */
      function afterDiscard(fromP, d, resume) {
        if (!aliveOk()) return;
        resume = resume || {};
        st.lastDiscard = { t: d, from: fromP };
        st.phase = 'wait';
        /* 1) 胡(放槍) — 버린 사람 다음 순서(방위 순)부터 판정: 먼저 닿는 쪽이 우선 */
        var huStart = resume.huFrom || 1;
        if (!resume.skipHu) for (var step = huStart; step <= 3; step++) {
          var q = (fromP + step) % 4;
          if (!canWinWithTile(st.players[q].hand, st.players[q].melds, d)) continue;
          if (q === 0) {
            st.claims = { hu: true, pon: false, kan: false, chi: [], from: fromP, t: d, huStep: step, ponStep: 0 };
            st.phase = 'claim'; paint(); return;
          }
          log('aiHu', { name: pName(q) });
          vc('opp', '', '', { text: (UI.btnHu || '胡了!'), ms: 1450 });
          finishRound({ kind: 'win', settle: settle(st, q, false, fromP) });
          return;
        }
        /* 2) 碰/槓 — 吃보다 항상 우선. 방위 순으로 전 좌석을 먼저 판정한다 */
        var ponStart = resume.ponFrom || 1;
        for (var step2 = ponStart; step2 <= 3; step2++) {
          var pq = (fromP + step2) % 4;
          var ac = countsOf(st.players[pq].hand);
          if (ac[d] >= 2) {
            if (pq === 0) {
              var chiP0 = (fromP + 1) % 4;
              var copt0 = (chiP0 === 0) ? chiOptions(st.players[0].hand, d) : [];
              st.claims = { hu: false, pon: true, kan: ac[d] >= 3, chi: copt0, from: fromP, t: d, huStep: 0, ponStep: step2 };
              st.phase = 'claim'; paint(); return;
            }
            aiClaimMeld(pq, d, ac[d] >= 3 ? 'kan' : 'pon', fromP, null); return;
          }
        }
        /* 3) 吃 — 碰/槓 가능한 좌석이 없을 때만, 상가(다음 순서 좌석)에서만 */
        var chiP = (fromP + 1) % 4;
        var copt = resume.skipChi ? [] : chiOptions(st.players[chiP].hand, d);
        if (copt.length) {
          if (chiP === 0) {
            st.claims = { hu: false, pon: false, kan: false, chi: copt, from: fromP, t: d, huStep: 0, ponStep: 0 };
            st.phase = 'claim'; paint(); return;
          }
          aiClaimMeld(chiP, d, 'chi', fromP, copt.length > 1 ? copt[Math.floor((st.rnd ? st.rnd() : Math.random()) * copt.length)] : copt[0]); return;
        }
        nextTurn(fromP);
      }
      /* AI 碰/槓/吃 실행 후 한 장 버리고 다음으로 */
      function aiClaimMeld(p, d, kind, fromP, opt) {
        var hand = st.players[p].hand;
        var disc = st.players[fromP].discards;
        function removeN(t, n) { for (var i = 0; i < n; i++) { var k = hand.indexOf(t); if (k >= 0) hand.splice(k, 1); } }
        if (kind === 'pon') { removeN(d, 2); st.players[p].melds.push({ type: 'pon', tiles: [d, d, d], from: fromP }); if (disc[disc.length - 1] === d) disc.pop(); }
        else if (kind === 'kan') { removeN(d, 3); st.players[p].melds.push({ type: 'kan', tiles: [d, d, d, d], from: fromP, concealed: false }); if (disc[disc.length - 1] === d) disc.pop(); }
        else if (kind === 'chi' && opt) { removeN(opt[0], 1); removeN(opt[1], 1); var tiles = [d, opt[0], opt[1]].sort(function (a, b) { return a - b; }); st.players[p].melds.push({ type: 'chi', tiles: tiles, from: fromP }); if (disc[disc.length - 1] === d) disc.pop(); }
        vc('opp', '', '', { text: kind === 'pon' ? (UI.btnPon || '碰!') : (kind === 'kan' ? (UI.btnKan || '槓!') : (UI.btnChi || '吃!')), ms: 1400 });
        if (kind === 'kan') { var rep = drawFor(st, p); flushFlowerLogs(); if (rep === null) { finishDraw(); return; } if (canWinHand(hand, st.players[p].melds)) { finishRound({ kind: 'win', settle: settle(st, p, true, null) }); return; } }
        /* 加槓: 같은 패가 손에 남아 있으면 바로 승격 */
        var addT = findAddedKan(hand, st.players[p].melds);
        if (addT != null) {
          var km = null; st.players[p].melds.forEach(function (m) { if (m.type === 'pon' && m.tiles[0] === addT && !km) km = m; });
          if (km) { km.type = 'kan'; km.tiles = [addT, addT, addT, addT]; km.added = true; removeN(addT, 1); var r2 = drawFor(st, p); flushFlowerLogs(); if (r2 === null) { finishDraw(); return; } if (canWinHand(hand, st.players[p].melds)) { finishRound({ kind: 'win', settle: settle(st, p, true, null) }); return; } }
        }
        st.turn = p; st.phase = 'ai';
        var dd = aiChooseDiscard(hand, st);
        var idx = hand.indexOf(dd);
        if (idx >= 0) hand.splice(idx, 1);
        st.players[p].discards.push(dd);
        log('aiDiscard', { name: pName(p), tile: tileName(dd) });
        if (KP.sfx) KP.sfx.play('tile');
        paint();
        afterDiscard(p, dd);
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
          timer = setTimeout(function () { aiTurn(nx, false); }, 700);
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
        if (KP.sfx) KP.sfx.play('tile');
        afterDiscard(0, d);
      }
      function claimChoice(kind, arg) {
        if (!aliveOk() || st.phase !== 'claim' || !st.claims) return;
        var cl = st.claims, d = cl.t, hand = st.players[0].hand;
        if (kind === 'hu') {
          if (!cl.hu) return;
          finishRound({ kind: 'win', settle: settle(st, 0, false, cl.from) });
          return;
        }
        if (kind === 'skip') {
          /* 2026-12-23 fix (P2-5): 跳過해도 뒤 좌석들의 碰/胡 기회를 잃지 않도록, 건너뛴 단계 다음 좌석부터 재판정 */
          var sk = cl;
          st.claims = null;
          if (sk.hu) { afterDiscard(sk.from, d, { huFrom: (sk.huStep || 1) + 1 }); return; }
          if (sk.pon) {
            var resumePon = { skipHu: true, ponFrom: (sk.ponStep || 1) + 1 };
            if (sk.chi && sk.chi.length) resumePon.skipChi = true; /* 함께 받은 吃 선택지도 이미 거절했으므로 다시 묻지 않는다 */
            afterDiscard(sk.from, d, resumePon); return;
          }
          nextTurn(sk.from);
          return;
        }
        function removeN(t, n) { for (var i = 0; i < n; i++) { var k = hand.indexOf(t); if (k >= 0) hand.splice(k, 1); } }
        var disc = st.players[cl.from].discards;
        if (kind === 'pon' && cl.pon) {
          removeN(d, 2);
          st.players[0].melds.push({ type: 'pon', tiles: [d, d, d], from: cl.from });
          if (disc[disc.length - 1] === d) disc.pop();
          log('youPon', { tile: tileName(d) });
          vc('me', '', '', { text: (UI.btnPon || '碰!'), ms: 1400 });
          st.claims = null; st.turn = 0; st.phase = 'discard'; st.humanCanHu = false; st.ankan = findAnkan(hand);
          paint(); return;
        }
        if (kind === 'kan' && cl.kan) {
          removeN(d, 3);
          st.players[0].melds.push({ type: 'kan', tiles: [d, d, d, d], from: cl.from, concealed: false });
          if (disc[disc.length - 1] === d) disc.pop();
          log('youKan', { tile: tileName(d) });
          vc('me', '', '', { text: (UI.btnKan || '槓!'), ms: 1400 });
          st.claims = null; st.turn = 0;
          var rep = drawFor(st, 0); flushFlowerLogs();
          if (rep === null) { finishDraw(); return; }
          st.drawn = rep;
          st.humanCanHu = canWinHand(hand, st.players[0].melds);
          st.ankan = findAnkan(hand);
          st.phase = 'discard'; paint(); return;
        }
        if (kind === 'chi' && cl.chi.length) {
          var opt = cl.chi[arg || 0] || cl.chi[0];
          removeN(opt[0], 1); removeN(opt[1], 1);
          var tiles = [d, opt[0], opt[1]].sort(function (a, b) { return a - b; });
          st.players[0].melds.push({ type: 'chi', tiles: tiles, from: cl.from });
          if (disc[disc.length - 1] === d) disc.pop();
          log('youChi', { tile: tileName(d), set: tiles.map(tileName).join(' ') });
          vc('me', '', '', { text: (UI.btnChi || '吃!'), ms: 1400 });
          st.claims = null; st.turn = 0; st.phase = 'discard'; st.humanCanHu = false; st.ankan = findAnkan(hand);
          paint(); return;
        }
      }
      function doHuSelf() {
        if (!aliveOk() || !st.humanCanHu) return;
        vc('me', '', '', { text: (UI.selfDraw || '自摸!'), ms: 1450 });
        finishRound({ kind: 'win', settle: settle(st, 0, true, null) });
      }
      function doKaKan(t) {
        if (!aliveOk() || st.phase !== 'discard' || st.turn !== 0) return;
        var hand = st.players[0].hand, km = null;
        st.players[0].melds.forEach(function (m) { if (m.type === 'pon' && m.tiles[0] === t && !km) km = m; });
        if (!km || hand.indexOf(t) < 0) return;
        var kx = hand.indexOf(t); hand.splice(kx, 1);
        km.type = 'kan'; km.tiles = [t, t, t, t]; km.added = true;
        log('youKan', { tile: tileName(t) });
        vc('me', '', '', { text: (UI.addedKan || '加槓!'), ms: 1350 });
        st.claims = null;
        var rep = drawFor(st, 0); flushFlowerLogs();
        if (rep === null) { finishDraw(); return; }
        st.drawn = rep;
        st.humanCanHu = canWinHand(hand, st.players[0].melds);
        st.ankan = findAnkan(hand);
        st.phase = 'discard'; paint();
      }
      function doAnkan() {
        if (!aliveOk() || st.phase !== 'discard' || st.turn !== 0 || st.ankan == null) return;
        var t = st.ankan, hand = st.players[0].hand;
        for (var i = 0; i < 4; i++) { var k = hand.indexOf(t); if (k >= 0) hand.splice(k, 1); }
        st.players[0].melds.push({ type: 'kan', tiles: [t, t, t, t], from: 0, concealed: true });
        log('youKan', { tile: tileName(t) });
        vc('me', '', '', { text: (UI.btnAnkan || '暗槓!'), ms: 1300 });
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
          var dbox = ctx.draw({ title: L('drawTitle'), sub: L('drawSub') });
          dbox.setAttribute('data-tmj-result', 'draw');
          slot.appendChild(dbox);
          vc('me', 'draw', '', { ms: 1400, text: L('drawTitle') });
          if (KP.pwa && KP.pwa.onRoundComplete) { try { KP.pwa.onRoundComplete(); } catch (e) {} }
          return;
        }
        var s = res.settle;
        var taiBox = KP.h('div', { class: 'tmj__tai', 'data-tmj-tai': String(s.tai) }, [
          KP.h('b', { text: Lf('taiTotal', { n: s.tai, pts: s.pts }) }),
          KP.h('div', { class: 'tmj__taitags' }, s.lines.map(function (k) {
            var txt = k === 'taiBase' ? L('taiBase') : k === 'taiSelf' ? L('taiSelf') : k === 'taiClosedSelf' ? (UI.taiClosedSelf || '門清自摸 +3台') : k === 'taiClosed' ? L('taiClosed') : k === 'taiDealer' ? L('taiDealer') : Lf('taiFlower', { n: s.flowerN });
            return KP.h('span', { class: 'tmj__taitag', text: txt });
          }))
        ]);
        if (win) {
          var winSub = s.selfDraw ? Lf('winSub', { tai: s.tai, pts: s.pts }) : Lf('winSubDiscard', { tai: s.tai, pts: s.pts, who: pName(s.from) });
          var cleared = ctx.clearStage({ title: L('winTitle'), sub: winSub });
          cleared.insertBefore(taiBox, cleared.querySelector('.ctrls'));
          slot.appendChild(cleared);
          vc('me', 'win', '', { ms: 1500, sub: winSub });
        } else {
          var lbox = ctx.loseStage({ title: L('loseTitle'), sub: Lf('loseSub', { name: pName(s.winner), tai: s.tai, pts: s.pts }) });
          lbox.setAttribute('data-tmj-result', 'lose'); lbox.setAttribute('data-tmj-tai', String(s.tai));
          lbox.insertBefore(taiBox, lbox.querySelector('.resultstats'));
          slot.appendChild(lbox);
          vc('opp', 'lose', '', { ms: 1500, sub: Lf('loseSub', { name: pName(s.winner), tai: s.tai, pts: s.pts }) });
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
          var backRow = KP.h('div', { class: 'tmj__aibacks', 'aria-hidden': 'true' });
          if (KP.art && KP.art.mahjongBack) {
            var nb = Math.min(5, pl.hand.length);
            for (var bk = 0; bk < nb; bk++) { var bkt = KP.h('span', { class: 'tmjback' }); bkt.innerHTML = KP.art.mahjongBack(p % 2 ? 'blue' : 'green'); backRow.appendChild(bkt); }
            if (pl.hand.length > nb) backRow.appendChild(KP.h('span', { class: 'tmjback__more', text: '+' + (pl.hand.length - nb) }));
          }
          var box = KP.h('div', { class: 'tmj__ai' + (st.turn === p && !st.over ? ' is-turn' : ''), 'data-tmj-ai': String(p) }, [
            KP.h('div', { class: 'tmj__ainame' }, [KP.h('b', { text: pName(p) }), KP.h('span', { class: 'tmj__aicount', text: ' ' + Lf('tileCount', { n: pl.hand.length }) })]),
            backRow,
            KP.h('div', { class: 'tmj__aimeld' }, pl.melds.length ? pl.melds.map(meldEl) : [KP.h('span', { class: 'tmj__aif', text: (UI.flowerWord || '花') + ' ' + pl.flowers.length + ' · ' + (UI.discardShort || '捨') + ' ' + pl.discards.length + (pl.discards.length ? ' · ' + tileName(pl.discards[pl.discards.length - 1]) : '') })])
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
        if (st.practice && !st.over) center.appendChild(KP.h('span', { class: 'tmj__practice', text: (UI.practice || '練習局') }));

        /* 我的亮牌 + 花牌 */
        KP.clear(meMelds);
        st.players[0].melds.forEach(function (m) { meMelds.appendChild(meldEl(m)); });
        if (st.players[0].flowers.length) meMelds.appendChild(KP.h('span', { class: 'tmj__fl', text: (UI.flowerWord || '花') + ': ' + st.players[0].flowers.map(tileName).join(' ') }));

        /* 手牌 */
        KP.clear(handRow);
        var hand = st.players[0].hand;
        var canDiscardNow = !st.over && st.turn === 0 && st.phase === 'discard';
        hand.forEach(function (t, idx) {
          var b = tileEl(t, { 'data-tmj-tile': String(idx), 'data-tmj-type': String(t) }, 'button');
          b.type = 'button';
          b.disabled = !canDiscardNow;
          /* 2026-12-23 — 골드 힌트: 지금 버릴 수 있는 패 전체에 골드 테두리, 그 중 버리면 텐파이로 이어지는 패는 더 밝게 */
          if (canDiscardNow) {
            var goodDiscard = false;
            try {
              var h2 = hand.slice(); h2.splice(idx, 1);
              for (var tt = 0; tt < 34 && !goodDiscard; tt++) { if (canWinWithTile(h2, st.players[0].melds, tt)) goodDiscard = true; }
            } catch (eG) {}
            b.classList.add('kp-gold-legal');
            if (!goodDiscard) b.classList.add('kp-gold-legal--dim');
            b.setAttribute('data-tmj-gold', goodDiscard ? 'tenpai' : 'play');
          }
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
          var kakanT = findAddedKan(st.players[0].hand, st.players[0].melds);
          if (kakanT != null) {
            var bk = KP.h('button', { class: 'btn btn--ghost tmj__btn', type: 'button', 'data-tmj-kakan': '1' }, L('btnKan') + ' ' + tileName(kakanT));
            bk.addEventListener('click', function () { doKaKan(kakanT); });
            ctrl.appendChild(bk);
          }
        }
        if (!st.over && st.phase === 'claim' && st.claims) {
          var cl = st.claims;
          if (cl.hu) { var b1 = KP.h('button', { class: 'btn btn--gold tmj__btn', type: 'button', 'data-tmj-hu': '1' }, L('btnHu')); b1.addEventListener('click', function () { claimChoice('hu'); }); ctrl.appendChild(b1); }
          if (cl.kan) { var b2 = KP.h('button', { class: 'btn btn--primary tmj__btn', type: 'button', 'data-tmj-gang': '1' }, L('btnKan')); b2.addEventListener('click', function () { claimChoice('kan'); }); ctrl.appendChild(b2); }
          if (cl.pon) { var b3 = KP.h('button', { class: 'btn btn--primary tmj__btn', type: 'button', 'data-tmj-peng': '1' }, L('btnPon')); b3.addEventListener('click', function () { claimChoice('pon'); }); ctrl.appendChild(b3); }
          /* 吃 옵션은 선택지별 버튼으로 모두 표시 */
          if (cl.chi.length) {
            cl.chi.forEach(function (opt, ci) {
              var b4 = KP.h('button', { class: 'btn btn--primary tmj__btn', type: 'button', 'data-tmj-chi': String(ci) }, L('btnChi') + ' ' + opt.map(tileName).join(''));
              b4.addEventListener('click', function () { claimChoice('chi', ci); });
              ctrl.appendChild(b4);
            });
          }
          var b5 = KP.h('button', { class: 'btn btn--ghost tmj__btn', type: 'button', 'data-tmj-skip': '1' }, L('btnSkip')); b5.addEventListener('click', function () { claimChoice('skip'); }); ctrl.appendChild(b5);
        }

        wrap.setAttribute('data-tmj-phase', st.over ? 'over' : st.phase);
        wrap.setAttribute('data-tmj-turn', st.over ? 'over' : (st.turn === 0 ? 'human' : 'ai'));
        wrap.setAttribute('data-tmj-wall', String(st.wall.length));
        wrap.setAttribute('data-tmj-hand', String(hand.length));
        wrap.setAttribute('data-tmj-over', st.over ? '1' : '0');
        /* 2026-12-22 Wave 2 — 손패 높이 고정: 최대 17장 기준 줄 수(모바일 3줄)의 높이를 실측해 min-height 고정 */
        try {
          if (handRow && handRow.clientWidth > 0 && window.getComputedStyle) {
            var csH = window.getComputedStyle(handRow);
            var gapH = parseFloat(csH.columnGap || csH.gap || '4') || 4;
            var colsH = (csH.gridTemplateColumns || '').trim().split(/\s+/).length || 8;
            var thH = (handRow.children[0] && handRow.children[0].getBoundingClientRect().height) || (((handRow.clientWidth - gapH * (colsH - 1)) / colsH) * 86 / 60);
            var rowsMax = Math.ceil(17 / colsH);
            if (thH > 20) handRow.style.minHeight = Math.ceil(thH * rowsMax + gapH * (rowsMax - 1)) + 'px';
          }
        } catch (eH) {}
      }

      /* 2026-12-23 — 상태머신 검증·디버그용 라이브 핸들(다른 게임의 KP.logic.<id>.live 관례와 동일) */
      try { KP.logic.twmahjong.live = { st: st, afterDiscard: afterDiscard, claimChoice: claimChoice, humanDiscard: humanDiscard, humanDraw: humanDraw, nextTurn: nextTurn, aiTurn: aiTurn, paint: paint }; } catch (eLive) {}
      begin();
      paint();
      KP.track('twmahjong_start', { stage: ctx.stage + 1 });
    }
  });
})();

