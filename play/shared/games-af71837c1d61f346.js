
;/* yutnori.t5.js */
/* GAMEOK v7 — 한국 전통 윷놀이 (29칸 판 · 4개 말 · 업기·잡기·지름길 · 도/개/걸/윷/모/백도)
   상단 네 가락만 던지고 착지시킨다. 말판에는 이동할 말과 도착 지점만 그린다.
   · 문구는 KP.data.yutnori.ui (한국어). 순수 게임. */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var D = KP.data.yutnori || { ui: {} };
  var UI = D.ui || {};
  var locale = (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang || 'ko').toLowerCase().split('-')[0];
  var boardCopy = {
    en: {startLbl:'Start', finishLbl:'Finish', lblMe:'🔵 My pieces', lblAi:'🔴 AI pieces'},
    ja: {startLbl:'出発', finishLbl:'上がり', lblMe:'🔵 自分の駒', lblAi:'🔴 AIの駒'},
    zh: {startLbl:'起點', finishLbl:'終點', lblMe:'🔵 我的棋子', lblAi:'🔴 電腦棋子'}
  }[locale] || {};
  function L(k) { return UI[k] != null ? UI[k] : k; }
  function Lf(k, vars) { var s = L(k); if (vars) for (var x in vars) s = s.split('{' + x + '}').join(vars[x]); return s; }
  /* 2026-12-22 EU전격3: 하드코딩 라벨 → KP.data.yutnori.ui 사전 폴백(없으면 기존 한국어 그대로) */
  function LX(k, fb) { return UI[k] != null ? UI[k] : (boardCopy[k] || fb); }
  function whoMe() { return LX('whoMe', '🙋 나'); }

  /* ---------- 29칸 판 좌표 (viewBox 360x360) ---------- */
  function outerXY(i) {
    /* 0=출발(좌하단) → 5(우하단) → 10(우상단) → 15(좌상단) → 19 */
    var side = Math.floor(i / 5), k = i % 5, L0 = 40, R0 = 320, T0 = 40, B0 = 320;
    if (side === 0) return [L0 + (R0 - L0) * k / 5, B0];
    if (side === 1) return [R0, B0 - (B0 - T0) * k / 5];
    if (side === 2) return [R0 - (R0 - L0) * k / 5, T0];
    return [L0, T0 + (B0 - T0) * k / 5];
  }
  var NODES = [];
  for (var i = 0; i < 20; i++) NODES.push(outerXY(i));
  /* 정통 29칸 판: 외곽 20 + 대각선 중간 8 + 중앙 1
     대각선 ① 5→20→21→28(중앙)→22→23→15 / ② 10→24→25→28→26→27→0(도착) */
  NODES[20] = [273.33, 273.33]; NODES[21] = [226.67, 226.67];
  NODES[22] = [133.33, 133.33]; NODES[23] = [86.67, 86.67];
  NODES[24] = [273.33, 86.67]; NODES[25] = [226.67, 133.33];
  NODES[26] = [133.33, 226.67]; NODES[27] = [86.67, 273.33];
  NODES[28] = [180, 180];
  var START = 0, CENTER = 28, FINISH = 99;
  /* 진행 규칙: from → next
     nextNode(n, entry, isStartStep)
     · isStartStep === true : 이전 이동에서 이 칸에 '정확히 멈춘 말'이 새 이동의 첫 칸(i===0)으로 출발한다.
         - 모서리 5 → 20('a') / 10 → 24('b') : 지름길 진입
         - 중앙 28 → 26('b') : 90도 꺾어 최단 코스(26→27→도착/FINISH)
     · isStartStep === false: 이동 도중(i>0)에 지나가는 경우
         - 5 → 6, 10 → 11 : 외곽 직각으로 직진
         - 28 → entry 방향 유지('a'→22→23→15, 'b'→26→27→도착, 없으면 19) */
  /* opt: 선택 경로(선택) — 'outer' = 모서리에서 외곽으로 직진, 'straight' = 중심 28에서 꺾지 않고 직진, 'turn' = 중심에서 도착 쪽(26)으로 90도 꺾기(기본값) */
  function nextNode(n, entry, isStartStep, opt) {
    /* entry: 'a' (5→중앙→15 대각선) | 'b' (10→중앙→도착 대각선) | null */
    if (n === 5) {
      if (isStartStep && opt !== 'outer' && entry !== 'out') return { n: 20, entry: 'a' };
      return { n: 6, entry: null };
    }
    if (n === 10) {
      if (isStartStep && opt !== 'outer' && entry !== 'out') return { n: 24, entry: 'b' };
      return { n: 11, entry: null };
    }
    if (n === 20) return { n: 21, entry: 'a' };
    if (n === 21) return { n: 28, entry: 'a' };
    if (n === 24) return { n: 25, entry: 'b' };
    if (n === 25) return { n: 28, entry: 'b' };
    if (n === 28) {
      /* 정통: 중심 28에 '딱 멈춘' 말은 다음 이동 첫 칸에서 도착 쪽(26→27→도착)으로 꺾는다.
         · isStartStep === true (28에 멈춰 새 이동을 시작) → 26('b')  [기본값 'turn']
         · isStartStep === false (28을 지나가는 중) → 들어온 길 그대로('a'→22→23→15, 'b'→26→27→도착)
         · opt==='straight'를 명시하면 예전처럼 진입 방향 유지('a'→22) */
      if (isStartStep) {
        if (opt === 'turn' || entry !== 'a') return { n: 26, entry: 'b' };
        return { n: 22, entry: 'a' };
      }
      return entry === 'a' ? { n: 22, entry: 'a' } : (entry === 'b' ? { n: 26, entry: 'b' } : { n: 19, entry: null });
    }
    if (n === 22) return { n: 23, entry: 'a' };
    if (n === 23) return { n: 15, entry: null };
    if (n === 26) return { n: 27, entry: 'b' };
    if (n === 27) return { n: FINISH, entry: null };
    if (n === 19) return { n: FINISH, entry: null };
    return { n: n + 1, entry: null };
  }
  /* 말 이동: count>0 정방향, count<0 백도 */
  function advance(pos, entry, count, opt) {
    var cur = pos, e = entry || null;
    if (cur === FINISH) return { pos: FINISH, entry: null };

    if (count > 0) {
      for (var i = 0; i < count; i++) {
        /* 중심 28에 멈춰 새 이동을 시작하면(첫 칸) 자동으로 도착 쪽(26)으로 꺾는다 */
        var nx = nextNode(cur, e, i === 0, i === 0 ? (opt || (cur === CENTER ? 'turn' : null)) : null);
        cur = nx.n; e = nx.entry;
        if (cur === FINISH) return { pos: FINISH, entry: null };
      }
      return { pos: cur, entry: e };
    }
    /* 백도 −1: 온 길의 한 칸 뒤로 (모서리에서도 외곽 이전 칸으로) */
    if (cur === 0) return { pos: cur, entry: e, blocked: true };
    if (cur === 5) return { pos: 4, entry: null };
    if (cur === 10) return { pos: 9, entry: null };
    if (cur === 15) return { pos: 14, entry: null };
    if (cur === 20) return { pos: 5, entry: null };
    if (cur === 21) return { pos: 20, entry: 'a' };
    if (cur === 22) return { pos: 28, entry: 'a' };
    if (cur === 23) return { pos: 22, entry: 'a' };
    if (cur === 24) return { pos: 10, entry: null };
    if (cur === 25) return { pos: 24, entry: 'b' };
    if (cur === 26) return { pos: 28, entry: 'b' };
    if (cur === 27) return { pos: 26, entry: 'b' };
    if (cur === 28) return { pos: e === 'a' ? 21 : (e === 'b' ? 25 : 19), entry: e };
    if (cur === 1) return { pos: FINISH, entry: null };
    if (cur > 0 && cur < 20) return { pos: cur - 1, entry: null };
    return { pos: cur, entry: e };
  }

  /* ---------- 윷 결과 (오프판 4가락 공정: 도4·개6·걸4·윷1·모1 = 16) ---------- */
  /* 2026-12-23 fix: 표시 가락 1개 포함 정통 16분할 — 도3·백도1·개6·걸4·윷1·모1 */
  /* 표시 가락 1개 포함 정통 16분할 — 도3·백도1·개6·걸4·윷1·모1 */
  var THROW_PROB = [['do', 3], ['back', 1], ['gae', 6], ['geol', 4], ['yut', 1], ['mo', 1]];
  var THROW_LABEL = { do: LX('lbl_do', '도'), gae: LX('lbl_gae', '개'), geol: LX('lbl_geol', '걸'), yut: LX('lbl_yut', '윷'), mo: LX('lbl_mo', '모'), back: LX('lbl_back', '백도') };
  var THROW_STEPS = { do: 1, gae: 2, geol: 3, yut: 4, mo: 5, back: -1 };
  var VOICE_BY_KIND = { do: 'ydo', gae: 'ygae', geol: 'ygeol', yut: 'yyut', mo: 'ymo', back: 'yback' };
  /* 2026-12-22 — 찰진 음성(voice/ko) 키 + 피아 위치 배지(나=아래·상대=위) */
  var CALL_BY_KIND = { do: 'do', gae: 'gae', geol: 'geol', yut: 'yut', mo: 'mo' };
  // One draw selects both the result and its four faces. Bit 0 is the marked stick.
  var FACE_MASKS = [2,4,8, 1, 3,5,6,9,10,12, 7,11,13,14, 15,0];
  function drawThrow(rnd) {
    var r = Math.floor((rnd ? rnd() : Math.random()) * 16);
    var acc = 0;
    for (var i = 0; i < THROW_PROB.length; i++) {
      acc += THROW_PROB[i][1];
      if (r < acc) return {kind: THROW_PROB[i][0], mask: FACE_MASKS[r]};
    }
    return {kind: 'do', mask: 2};
  }
  function rollThrow(rnd) { return drawThrow(rnd).kind; }
  function stickPattern(mask) {
    return [1,2,4,8].map(function (bit) { return mask & bit ? 'f' : 'b'; });
  }

  function newGame() {
    return {
      me: [{ pos: 0, entry: null }, { pos: 0, entry: null }, { pos: 0, entry: null }, { pos: 0, entry: null }],
      ai: [{ pos: 0, entry: null }, { pos: 0, entry: null }, { pos: 0, entry: null }, { pos: 0, entry: null }],
      turn: 'me', phase: 'ready', /* ready | anim | pick | ai */
      cur: null, rnd: KP.rng((Date.now() & 0x7fffffff) ^ 31337)
    };
  }
  function piecesAt(pieces, node) { var out = []; pieces.forEach(function (p, i) { if (p.pos === node) out.push(i); }); return out; }
  function applyMove(gm, who, nodeIdx, steps) {
    /* nodeIdx: 말 인덱스. 같은 칸의 내 말들은 업혀서 함께 이동 */
    var mine = gm[who], foe = who === 'me' ? gm.ai : gm.me;
    var from = mine[nodeIdx].pos, entry = mine[nodeIdx].entry;
    var group = piecesAt(mine, from);
    if (from === 0) group = [nodeIdx]; /* 출발점에서는 고른 말 1개만 */
    if (steps < 0 && from === 0) return { blocked: true, capture: 0, finished: 0 };
    var res = advance(from, entry, steps);
    if (res.blocked) return { blocked: true, capture: 0, finished: 0 };
    group.forEach(function (i) { mine[i].pos = res.pos; mine[i].entry = res.entry; });
    var capture = 0, finished = 0;
    if (res.pos === FINISH) { finished = group.length; }
    else if (res.pos !== 0) {
      /* 상대 말 잡기 */
      foe.forEach(function (p) { if (p.pos === res.pos) { p.pos = 0; p.entry = null; capture++; } });
    }
    return { blocked: false, capture: capture, finished: finished, pos: res.pos };
  }
  function movableNodes(gm, who, steps) {
    var mine = gm[who], seen = {}, out = [];
    mine.forEach(function (p, i) {
      if (p.pos === FINISH || seen[p.pos]) return;
      if (steps < 0 && p.pos === 0) return;
      seen[p.pos] = 1; out.push({ idx: i, pos: p.pos, count: piecesAt(mine, p.pos).length });
    });
    return out;
  }
  /* AI 평가: 위치 가치(도착 임박·중앙/모서리 지름길·골인 근접) */
  function posScore(pos, entry) {
    if (pos === FINISH) return 100;
    if (pos === 0) return 0;
    if (pos === 19) return 46;
    if (pos === 18) return 34;
    if (pos === 17) return 26;
    if (pos === 22 || pos === 23 || pos === 26 || pos === 27) return 40;
    if (pos === 20 || pos === 21 || pos === 24 || pos === 25) return 24;
    if (pos === 28) return 30;
    if (pos === 5 || pos === 10) return 19;
    return pos * 1.6;
  }
  function evalSide(gm, who) {
    var mine = gm[who], foe = who === 'ai' ? gm.me : gm.ai;
    var s = 0;
    mine.forEach(function (p) { s += posScore(p.pos, p.entry); });
    foe.forEach(function (p) { s -= posScore(p.pos, p.entry) * 1.05; });
    return s;
  }
  /* 해당 던지기 결과에서 who의 최선 수 하나를 가상 적용한 평가 */
  function bestForSteps(gm, who, steps) {
    var mine = gm[who], foe = who === 'ai' ? gm.me : gm.ai;
    var opts = movableNodes(gm, who, steps);
    if (!opts.length) return evalSide(gm, who);
    var best = -1e9;
    for (var i = 0; i < opts.length; i++) {
      var o = opts[i];
      var from = mine[o.idx].pos, entry = mine[o.idx].entry;
      var res = advance(from, entry, steps);
      if (res.blocked) continue;
      var saved = mine.map(function (p) { return { pos: p.pos, entry: p.entry }; });
      var foeSaved = foe.map(function (p) { return { pos: p.pos, entry: p.entry }; });
      var group = from === 0 ? [o.idx] : [];
      if (from !== 0) mine.forEach(function (p, ix) { if (p.pos === from) group.push(ix); });
      group.forEach(function (ix) { mine[ix].pos = res.pos; mine[ix].entry = res.entry; });
      var cap = 0;
      if (res.pos !== FINISH && res.pos !== 0) foe.forEach(function (p) { if (p.pos === res.pos) { p.pos = 0; p.entry = null; cap++; } });
      var s = evalSide(gm, who) + cap * 15;
      for (var a = 0; a < mine.length; a++) { mine[a].pos = saved[a].pos; mine[a].entry = saved[a].entry; }
      for (var b = 0; b < foe.length; b++) { foe[b].pos = foeSaved[b].pos; foe[b].entry = foeSaved[b].entry; }
      if (s > best) best = s;
    }
    return best;
  }
  var YUT_STEPS = [1, 2, 3, 4, 5], YUT_WGT = [4, 6, 4, 1, 1];
  function aiPick(gm, steps, lv, rnd) {
    var opts = movableNodes(gm, 'ai', steps);
    if (!opts.length) return null;
    if (lv <= 1 && rnd() < 0.45) return opts[Math.floor(rnd() * opts.length)].idx;
    var best = opts[0].idx, bestS = -1e9;
    opts.forEach(function (o) {
      var mine = gm.ai, foe = gm.me;
      var from = mine[o.idx].pos, entry = mine[o.idx].entry;
      var res = advance(from, entry, steps);
      var s = posScore(res.pos, res.entry) + o.count * 0.5;
      var cap = 0;
      if (res.pos !== FINISH && res.pos !== 0) foe.forEach(function (p) { if (p.pos === res.pos) cap++; });
      s += cap * 60;
      if (lv >= 4) {
        /* 2~3수 기대값: 가상 착지 후 [상대 최선 응수 − 내 다음 던지기 기대값] */
        var saved = mine.map(function (p) { return { pos: p.pos, entry: p.entry }; });
        var foeSaved = foe.map(function (p) { return { pos: p.pos, entry: p.entry }; });
        var group = from === 0 ? [o.idx] : [];
        if (from !== 0) mine.forEach(function (p, ix) { if (p.pos === from) group.push(ix); });
        group.forEach(function (ix) { mine[ix].pos = res.pos; mine[ix].entry = res.entry; });
        if (res.pos !== FINISH && res.pos !== 0) foe.forEach(function (p) { if (p.pos === res.pos) { p.pos = 0; p.entry = null; } });
        var oppExp = 0, myNext = 0;
        for (var yi = 0; yi < 5; yi++) {
          oppExp += YUT_WGT[yi] * bestForSteps(gm, 'me', YUT_STEPS[yi]);
          myNext += YUT_WGT[yi] * bestForSteps(gm, 'ai', YUT_STEPS[yi]);
        }
        oppExp /= 16; myNext /= 16;
        s = s * 0.55 + (myNext - oppExp * 0.95) * 0.6;
        for (var a = 0; a < mine.length; a++) { mine[a].pos = saved[a].pos; mine[a].entry = saved[a].entry; }
        for (var b = 0; b < foe.length; b++) { foe[b].pos = foeSaved[b].pos; foe[b].entry = foeSaved[b].entry; }
      }
      if (lv <= 6) s += rnd() * (8 - lv) * 1.2;
      else s += rnd() * 1.2;
      if (s > bestS) { bestS = s; best = o.idx; }
    });
    return best;
  }
  function sideFinished(gm, who) { return gm[who].every(function (p) { return p.pos === FINISH; }); }

  KP.logic = KP.logic || {};
  KP.logic.yutnori = { rollThrow: rollThrow, advance: advance, newGame: newGame, movableNodes: movableNodes, applyMove: applyMove, aiPick: aiPick, sideFinished: sideFinished, NODES: NODES, FINISH: FINISH };

  var STAGE_COUNT = 16;
  var STAGES = []; for (var s = 0; s < STAGE_COUNT; s++) STAGES.push({ n: s });

  /* 나무 윷가락 한 면 SVG — 배(f: 밝은 평평한 면·중앙 홈) / 등(b: 둥근 어두운 면·점) */
  var stickUid = 0;
  function stickFaceSvg(face, marked) {
    var u = ++stickUid;
    var svg = '<svg viewBox="0 0 120 34" class="yutstick-svg" preserveAspectRatio="none" aria-hidden="true">';
    if (face === 'f') {
      /* 배(평평한 면) — 밝은 크림 나무결 + 음각 두 줄 */
      svg += '<defs><linearGradient id="yl' + u + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#FFFBE9"/><stop offset=".48" stop-color="#F6E2B4"/><stop offset="1" stop-color="#D9AE67"/></linearGradient></defs>' +
        '<rect x="2" y="3" width="116" height="28" rx="14" fill="url(#yl' + u + ')" stroke="#6B4516" stroke-width="3"/>' +
        '<path d="M18 10 Q60 7.5 102 10" stroke="#FFF4D2" stroke-width="2.2" fill="none" opacity=".95"/>' +
        '<path d="M18 24 Q60 26.5 102 24" stroke="#B48A48" stroke-width="1.8" fill="none" opacity=".85"/>' +
        '<path d="M26 17 H94" stroke="#C99A55" stroke-width="1.6" stroke-linecap="round" opacity=".8" stroke-dasharray="5 3"/>' +
        '<circle cx="17" cy="17" r="2.2" fill="#E9C98D"/><circle cx="103" cy="17" r="2.2" fill="#E9C98D"/>';
      if (marked) svg += '<g class="yutstick-mark"><path d="M50 9.5 L70 24.5 M70 9.5 L50 24.5" stroke="#D32017" stroke-width="5" stroke-linecap="round" fill="none"/></g>';
    } else {
      /* 등(둥근 면) — 짙은 껍질색 + 음각 나무결 + 가운데 눌린 자국 */
      svg += '<defs><linearGradient id="yd' + u + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#6E4116"/><stop offset=".5" stop-color="#472608"/><stop offset="1" stop-color="#291503"/></linearGradient></defs>' +
        '<rect x="2" y="3" width="116" height="28" rx="14" fill="url(#yd' + u + ')" stroke="#1B0D02" stroke-width="3"/>' +
        '<path d="M14 11.5 Q34 7.5 54 11.5 T94 11.5 T108 10.5" stroke="#A0703A" stroke-width="1.9" fill="none" opacity=".85"/>' +
        '<path d="M14 22.5 Q34 26.5 54 22.5 T94 22.5 T108 23.5" stroke="#A0703A" stroke-width="1.9" fill="none" opacity=".75"/>' +
        '<path d="M24 17 H96" stroke="#C99A5E" stroke-width="1.5" stroke-linecap="round" opacity=".6"/>' +
        '<ellipse cx="60" cy="17" rx="6.8" ry="5" fill="#120901" opacity=".9"/>' +
        '<ellipse cx="58.5" cy="15.6" rx="2" ry="1.3" fill="#D9AB6C" opacity=".45"/>';
    }
    svg += '</svg>';
    return svg;
  }

  KP.register('yutnori', {
    titleKey: 'g_yutnori',
    stages: STAGES,
    render: function (root, ctx) {
      var lv = Math.min(8, 1 + Math.floor((ctx.stage || 0) / 2));
      var gm = newGame();
      var alive = true, timer = null, bonusTimer = null, landTimer = null, lastMoved = null;
      try { document.getElementById('gameview').classList.add('gv--yut'); } catch (e) {}
      ctx.onCleanup(function () { alive = false; clearTimeout(timer); clearTimeout(bonusTimer); clearTimeout(landTimer); try { document.getElementById('gameview').classList.remove('gv--yut'); } catch (e) {} });

      var status = KP.h('div', { class: 'statusbar yut__status', 'aria-live': 'polite', 'data-yut-status': '1' });
      var throwRow = KP.h('div', { class: 'yut__throwrow' });
      var sticks = KP.h('div', { class: 'yut__sticks', 'data-yut-sticks': '1' });
      var throwBtn = KP.h('button', { class: 'btn btn--gold yut__throw', type: 'button', 'data-yut-throw': '1', text: '🥢 ' + L('btnThrow') });
      throwRow.appendChild(sticks); throwRow.appendChild(throwBtn);
      var resultChip = KP.h('div', { class: 'yut__result', 'data-yut-result': '1' });
      var boardWrap = KP.h('div', { class: 'yutboardwrap' });
      var boardSvg = KP.h('div', { class: 'yutboard' });
      var destLayer = KP.h('div', { class: 'yutdests', 'data-yut-dests': '1', 'aria-hidden': 'true' });
      var pieceLayer = KP.h('div', { class: 'yutpieces' });
      boardWrap.appendChild(boardSvg); boardWrap.appendChild(destLayer); boardWrap.appendChild(pieceLayer);
      var slot = KP.h('div', { class: 'yut__slot', 'data-yut-slot': '1' });
      var bays = {};
      function waiting(who, label) {
        var row = KP.h('div', {class:'yut-wait yut-wait--'+who});
        row.style.cssText='display:flex;align-items:center;justify-content:center;gap:10px;min-height:54px;margin:4px auto;max-width:100%;font-weight:800;font-size:15px;line-height:1.25;color:'+(who==='ai'?'#98251b':'#124987');
        var name = KP.h('span', {text:label.replace(/^[🔴🔵]\s*/u,'')+' · '+LX('startLbl','출발')});
        var bay = bays[who] = KP.h('span',{class:'yut-wait-bay'});
        bay.style.cssText='position:relative;display:block;flex:none;width:48px;height:50px';
        row.appendChild(name); row.appendChild(bay);
        return row;
      }
      var upper = waiting('ai',LX('lblAi','AI 말')), lower = waiting('me',LX('lblMe','내 말'));
      root.appendChild(status); root.appendChild(throwRow); root.appendChild(resultChip);
      upper.style.gridArea = '1 / 1';
      boardWrap.style.setProperty('grid-area','2 / 1 / span 4','important');
      lower.style.gridArea = '6 / 1';
      root.appendChild(upper); root.appendChild(boardWrap); root.appendChild(lower); root.appendChild(slot);

      /* ---------- 멍석(돗자리) 판 SVG ---------- */
      (function drawBoard() {
        var svg = '<svg viewBox="0 0 360 360" class="yutsvg" aria-hidden="true">';
        svg += '<defs>' +
          '<linearGradient id="yutMat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F8E3A8"/><stop offset=".5" stop-color="#EBCB7C"/><stop offset="1" stop-color="#D0A552"/></linearGradient>' +
          '<linearGradient id="yutRim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8E6028"/><stop offset="1" stop-color="#4A2E0C"/></linearGradient>' +
          '<pattern id="yutWeave" width="10" height="10" patternUnits="userSpaceOnUse">' +
            '<path d="M0 5 L5 0 L10 5 L5 10 Z" fill="none" stroke="#B98840" stroke-width="1.1" opacity=".55"/>' +
            '<path d="M0 0 L10 10 M10 0 L0 10" stroke="#FFF0C4" stroke-width=".7" opacity=".35"/>' +
          '</pattern>' +
          '<pattern id="yutWeave2" width="20" height="20" patternUnits="userSpaceOnUse">' +
            '<path d="M0 10 L10 0 L20 10 L10 20 Z" fill="none" stroke="#9A6E2E" stroke-width="1.6" opacity=".35"/>' +
            '<circle cx="10" cy="10" r="1.2" fill="#8A5E22" opacity=".4"/>' +
          '</pattern>' +
          '<radialGradient id="yutVig" cx="50%" cy="46%" r="72%"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#4A2E08" stop-opacity=".36"/></radialGradient>' +
        '</defs>';
        /* 나무 테두리 + 멍석 바닥 */
        svg += '<rect x="2" y="2" width="356" height="356" rx="20" fill="url(#yutRim)" stroke="#35200A" stroke-width="3"/>';
        svg += '<rect x="11" y="11" width="338" height="338" rx="14" fill="url(#yutMat)" stroke="#6B4618" stroke-width="2"/>';
        svg += '<rect x="11" y="11" width="338" height="338" rx="14" fill="url(#yutWeave)"/>';
        svg += '<rect x="11" y="11" width="338" height="338" rx="14" fill="url(#yutWeave2)"/>';
        /* 멍석 꿰맨 가장자리 (굵은 실 스티치) */
        svg += '<rect x="16" y="16" width="328" height="328" rx="10" fill="none" stroke="#7A521E" stroke-width="2.4" stroke-dasharray="7 5" opacity=".65"/>';
        svg += '<rect x="20" y="20" width="320" height="320" rx="8" fill="none" stroke="#FFF3CE" stroke-width="1.2" stroke-dasharray="7 5" opacity=".55"/>';
        /* 판 선(전통 윷판) — 음각 홈 + 밝은 테 */
        svg += '<g stroke="#7A521E" stroke-width="5" fill="none" stroke-linecap="round" opacity=".35">' +
          '<rect x="40" y="40" width="280" height="280" rx="6"/>' +
          '<line x1="40" y1="320" x2="320" y2="40"/><line x1="40" y1="40" x2="320" y2="320"/></g>';
        svg += '<g stroke="#FFF3CE" stroke-width="1.6" fill="none" opacity=".5">' +
          '<rect x="42" y="42" width="276" height="276" rx="6"/>' +
          '<line x1="42" y1="318" x2="318" y2="42"/><line x1="42" y1="42" x2="318" y2="318"/></g>';
        /* 노드 — 나무 못(위치 표시) */
        svg += '<g>' + NODES.slice(0, 29).map(function (p) {
          var big = p === NODES[28];
          var r = big ? 8.5 : 5;
          return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (r + 1.6) + '" fill="#5A3A12" opacity=".55"/>' +
            '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + r + '" fill="' + (big ? '#603910' : '#7A521E') + '"/>' +
            '<circle cx="' + (p[0] - r * 0.3) + '" cy="' + (p[1] - r * 0.3) + '" r="' + (r * 0.36) + '" fill="#FFF3CE" opacity=".65"/>';
        }).join('') + '</g>';
        /* Mark the route entry. Waiting stacks stay outside the board. */
        svg += '<g font-weight="800" font-size="12" text-anchor="middle" fill="#fff">' +
          '<rect x="15" y="338" width="118" height="17" rx="8" fill="#4d321b"/>' +
          '<text x="74" y="350">' + LX('startLbl', '출발') + ' · ' + LX('finishLbl', '도착') + '</text></g>';
        svg += '<rect x="11" y="11" width="338" height="338" rx="14" fill="url(#yutVig)"/>';
        svg += '</svg>';
        boardSvg.innerHTML = svg;
      })();
      function xyFor(node) { return NODES[node] || [180, 180]; }
      function paint() {
        if (!alive) return;
        KP.clear(pieceLayer);
        ['me','ai'].forEach(function (who) {
          KP.clear(bays[who]); bays[who].textContent='0';
          bays[who].style.lineHeight='50px';
        });
        /* 2026-12-23 — 골드 힌트: 이번 윷 결과로 내 말이 도착할 칸을 골드 발광 점으로 미리 보여 준다 */
        try {
          KP.clear(destLayer);
          if (gm.turn === 'me' && gm.phase === 'pick' && gm.cur != null) {
            var dOpts = movableNodes(gm, 'me', gm.cur), seenDest = {};
            dOpts.forEach(function (o) {
              var dp = gm.me[o.idx];
              var dres = advance(dp.pos, dp.entry, gm.cur);
              if (!dres || dres.blocked || dres.pos === FINISH || dres.pos === 0) return;
              if (seenDest[dres.pos]) return;
              seenDest[dres.pos] = 1;
              var dxy = xyFor(dres.pos);
              var dd = document.createElement('span');
              dd.className = 'yutdest';
              dd.setAttribute('data-yut-dest', String(dres.pos));
              dd.style.left = (dxy[0] / 360 * 100) + '%';
              dd.style.top = (dxy[1] / 360 * 100) + '%';
              destLayer.appendChild(dd);
            });
          }
        } catch (eDst) {}
        ['me', 'ai'].forEach(function (who) {
          var seen = {};
          gm[who].forEach(function (p, i) {
            if (p.pos === FINISH) return;
            if (seen[p.pos]) return;
            seen[p.pos] = 1;
            var grp = piecesAt(gm[who], p.pos);
            var xy = p.pos === START ? [180, 180] : xyFor(p.pos);
            var isMine = who === 'me';
            var canMove = isMine && gm.turn === 'me' && gm.phase === 'pick' && gm.cur != null && !(gm.cur < 0 && p.pos === 0);
            var el = document.createElement(canMove ? 'button' : 'span');
            el.className = 'yutpiece yutpiece--' + who + (canMove ? ' is-selectable' : '') + (lastMoved && lastMoved.who === who && lastMoved.pos === p.pos ? ' is-last' : '') + (grp.length > 1 ? ' is-stack' : '');
            el.style.left = (xy[0] / 360 * 100) + '%';
            el.style.top = (xy[1] / 360 * 100) + '%';
            el.textContent = grp.length > 1 ? String(grp.length) : '●';
            el.setAttribute('data-yut-piece', who + ':' + p.pos);
            if (canMove) {
              el.type = 'button';
              el.setAttribute('data-yut-move', String(p.pos));
              el.setAttribute('aria-label', Lf('moveAria', { n: p.pos }));
              el.addEventListener('click', function () { humanMove(p.pos); });
            }
            if (p.pos === START) {
              var bay = bays[who];
              KP.clear(bay);
              el.textContent = String(grp.length);
              el.style.cssText='position:absolute;left:50%;top:50%;width:44px;height:44px;line-height:1;padding:0;margin:0;box-sizing:border-box;font-size:18px';
              if (canMove) el.setAttribute('aria-label',LX('lblMe','내 말')+' · '+LX('startLbl','출발')+' ('+grp.length+')');
              bay.appendChild(el);
            } else pieceLayer.appendChild(el);
          });
        });
        var mMe = gm.me.filter(function (p) { return p.pos === FINISH; }).length;
        var mAi = gm.ai.filter(function (p) { return p.pos === FINISH; }).length;
        var chip = document.getElementById('yut-count');
        if (chip) chip.textContent = Lf('finished', { me: mMe, ai: mAi });
        boardWrap.setAttribute('data-yut-turn', gm.turn);
        boardWrap.setAttribute('data-yut-phase', gm.phase);
        boardWrap.setAttribute('data-yut-me-finished', String(mMe));
        boardWrap.setAttribute('data-yut-ai-finished', String(mAi));
        /* 던지기 버튼 상태는 항상 paint() 한 곳에서 동기화 — AI 백도(blocked)·움직일 말 없음 후에도 내 차례면 다시 활성 */
        /* PR#103E · PART E (#100294) — 게임 종료(phase=over)면 [🥢 윷 던지기] 버튼을 숨긴다(헛누름 방지 · 종료 액션 바의 [🔄 다시 하기]로 전환) */
        try { throwBtn.hidden = (gm.phase === 'over'); } catch (eHid) {}
        throwBtn.disabled = !(gm.turn === 'me' && gm.phase === 'ready');
      }
      var countBar = KP.h('div', { class: 'yut__chip', id: 'yut-count' });
      root.insertBefore(countBar, upper);

      function renderSticks(kind, rolling, mask) {
        KP.clear(sticks);
        var pat = stickPattern(mask);
        pat.forEach(function (face, i) {
          var el = document.createElement('span');
          el.className = 'yutstick yutstick--' + face + (face === 'f' ? ' is-up' : ' is-down') + (rolling ? ' is-rolling' : '') + (i === 0 && face === 'f' ? ' is-marked-stick' : '') + (!rolling && kind === 'back' && i === 0 ? ' is-backstick' : '');
          el.style.setProperty('--d', (i * 36) + 'ms');
          el.innerHTML = stickFaceSvg(face, i === 0);
          sticks.appendChild(el);
        });
      }

      function setStatus(t) { status.textContent = t; }
      function say(key) {
        try { if (KP.sfx && KP.sfx.speakClip) KP.sfx.speakClip(key); } catch (e) {}
        try { resultChip.setAttribute('data-yut-voice', key); } catch (e2) {}
      }

      function startThrow(who) {
        if (!alive || gm.phase === 'anim' || gm.phase === 'over' || gm.turn !== who) return;
        gm.phase = 'anim';
        throwBtn.disabled = true;
        var toss = drawThrow(gm.rnd), kind = toss.kind;
        resultChip.classList.remove('is-pop');
        resultChip.removeAttribute('data-yut-voice');
        resultChip.setAttribute('data-yut-kind','pending');
        resultChip.textContent = '';
        clearTimeout(landTimer);
        clearTimeout(bonusTimer);
        renderSticks(kind, true, toss.mask);
        if (KP.sfx && KP.sfx.play) { KP.sfx.play('yutThrow'); KP.sfx.play('yut'); }
        landTimer = setTimeout(function () { if (alive && KP.sfx && KP.sfx.play) KP.sfx.play('yutLand'); }, 560);
        setStatus(Lf(who === 'me' ? 'throwingYou' : 'throwingAi', {}));
        paint();
        timer = setTimeout(function () {
          if (!alive) return;
          renderSticks(kind, false, toss.mask);
          gm.cur = THROW_STEPS[kind];
          /* 2026-12-23 fix: 판 위에 내 말이 없으면 백도는 도(1칸 전진)로 처리 */
          if (kind === 'back' && !gm[who].some(function (p) { return p.pos > 0 && p.pos !== FINISH; })) gm.cur = 1;
          var asDo = kind === 'back' && gm.cur > 0;
          var shown = asDo ? THROW_LABEL.back + ' → ' + THROW_LABEL.do : THROW_LABEL[kind];
          var oneStep = {en:'1 space', de:'1 Feld', fr:'1 case', es:'1 casilla'}[locale];
          var stepTxt = gm.cur < 0 ? LX('stepBack', '뒤로 1칸') : (gm.cur === 1 && oneStep || Lf('stepN', { n: gm.cur }));
          var stampTxt = shown + ' (' + stepTxt + ((kind === 'yut' || kind === 'mo') ? ' · ' + LX('stampBonus', '한 번 더!') : '') + ')';
          resultChip.setAttribute('data-yut-kind', kind);
          resultChip.textContent = stampTxt;
          resultChip.classList.remove('is-pop'); void resultChip.offsetWidth; resultChip.classList.add('is-pop');
          if (KP.sfx && KP.sfx.play) KP.sfx.play(kind === 'yut' || kind === 'mo' ? 'ok' : 'click');
          // Keep the animation, label and narration together, without a second popup over the board.
          var cue = CALL_BY_KIND[kind];
          if (cue && KP.voice && KP.voice.say && KP.voice.say(cue, {ko:true})) {
            resultChip.setAttribute('data-yut-voice', cue);
          } else {
            say(VOICE_BY_KIND[kind] || 'ydo');
          }
          if (kind === 'yut' || kind === 'mo') {
            bonusTimer = setTimeout(function () { if (alive) say('ybonus'); }, 560);
          }
          if (who === 'me') {
            var opts = movableNodes(gm, 'me', gm.cur);
            if (!opts.length) {
              setStatus(L('noMove'));
              gm.phase = 'ready'; gm.cur = null; gm.turn = 'ai';
              paint();
              timer = setTimeout(function () { if (alive) aiThrow(); }, 700);
              return;
            }
            gm.phase = 'pick';
            setStatus(Lf('pickMsg', { r: shown }));
            paint();
          } else {
            var idx = aiPick(gm, gm.cur, lv, gm.rnd);
            if (idx == null) {
              setStatus(L('aiNoMove'));
              gm.phase = 'ready'; gm.cur = null; gm.turn = 'me'; throwBtn.disabled = false; paint();
              return;
            }
            setStatus(Lf('aiPickMsg', { r: shown }));
            paint();
            timer = setTimeout(function () { if (alive) doMove('ai', idx); }, 700);
          }
        }, 1180);
      }

      function humanMove(pos) {
        if (!alive || gm.phase !== 'pick' || gm.turn !== 'me') return;
        var idxs = piecesAt(gm.me, pos);
        if (!idxs.length) return;
        if (pos === 0) idxs = [idxs[0]];
        doMove('me', pos === 0 ? idxs[0] : idxs[0]);
      }
      function doMove(who, idx) {
        if (!alive || gm.phase === 'over') return;
        var steps = gm.cur;
        var mine = gm[who];
        var fromPos = mine[idx].pos;
        var groupN = fromPos === 0 ? 1 : piecesAt(mine, fromPos).length;
        var res = applyMove(gm, who, idx, steps);
        if (res.blocked) {
          setStatus(L('noMove'));
          gm.cur = null;
          if (who === 'me') { gm.turn = 'ai'; gm.phase = 'ready'; paint(); timer = setTimeout(function () { if (alive) aiThrow(); }, 500); }
          else { gm.turn = 'me'; gm.phase = 'ready'; throwBtn.disabled = false; paint(); setStatus(L('myTurnMsg')); }
          return;
        }
        /* 업기: 내 말이 이미 있는 칸에 도착해 함께 업힘 */
        var upN = 0;
        if (res.pos !== FINISH && res.pos !== 0) {
          var atPos = piecesAt(mine, res.pos).length;
          if (atPos > groupN) upN = atPos - groupN;
        }
        lastMoved = { who: who, pos: res.pos === FINISH ? -1 : res.pos };
        var msg = '';
        if (res.capture) {
          msg = Lf('captureMsg', { who: who === 'me' ? whoMe() : '🤖 AI', n: res.capture });
          if (KP.sfx && KP.sfx.play) KP.sfx.play('capture');
          if (KP.voice && KP.voice.say && KP.voice.say('japatta', {ko:true})) {
            try { resultChip.setAttribute('data-yut-voice', 'japatta'); } catch (e4) {}
          } else {
            say('ycatch');

          }
        } else if (res.finished) {
          msg = Lf('finishMsg', { who: who === 'me' ? whoMe() : '🤖 AI', n: res.finished });
          celebrateFinish(who, fromPos, res.finished);
        } else if (upN) {
          msg = Lf('moveMsg', { who: who === 'me' ? whoMe() : '🤖 AI' });
          if (KP.sfx && KP.sfx.play) KP.sfx.play('yutMove');
          say('yup');
          msg += ' · ' + LX('calCarry', '업어!');
        } else {
          msg = Lf('moveMsg', { who: who === 'me' ? whoMe() : '🤖 AI' });
          if (KP.sfx && KP.sfx.play) KP.sfx.play('yutMove');
        }
        setStatus(msg);
        gm.phase = 'moving';
        paint();
        /* 도착·잡기 확인 */
        if (sideFinished(gm, 'me')) { finish('me'); return; }
        if (sideFinished(gm, 'ai')) { finish('ai'); return; }
        /* 윷·모 1회 + 상대 말 잡기 1회 = 보너스 던지기 횟수 */
        var bonusCount = (steps === 4 || steps === 5 ? 1 : 0) + (res.capture > 0 ? 1 : 0);
        timer = setTimeout(function () {
          if (!alive) return;
          if (bonusCount > 0) {
            if (who === 'me') { gm.turn = 'me'; gm.phase = 'ready'; throwBtn.disabled = false; paint(); setStatus(L('bonusYou')); }
            else { gm.turn = 'ai'; gm.phase = 'ready'; paint(); setStatus(L('bonusAi')); timer = setTimeout(function () { if (alive) aiThrow(); }, 500); }
            return;
          }
          if (who === 'me') { gm.turn = 'ai'; gm.phase = 'ready'; paint(); timer = setTimeout(function () { if (alive) aiThrow(); }, 700); }
          else { gm.turn = 'me'; gm.phase = 'ready'; throwBtn.disabled = false; paint(); setStatus(L('myTurnMsg')); }
        }, 520);
      }
      /* ---------- 완주(났다!/완주) 축하: 말이 판 밖으로 미끄러져 나가는 연출 + 배너 + 차임·박수 + 버스트 ---------- */
      function celebrateFinish(who, fromPos, cnt) {
        try { if (KP.sfx && KP.sfx.play) { KP.sfx.play('win'); setTimeout(function () { if (alive && KP.sfx && KP.sfx.play) KP.sfx.play('ok'); }, 220); } } catch (eS) {}
        try { say('yfinish'); } catch (eY) {}
        try {
          var xy = xyFor(fromPos == null ? 19 : fromPos);
          var g = document.createElement('span');
          g.className = 'yutpiece yutpiece--' + who + ' yutpiece--glideout';
          g.style.left = (xy[0] / 360 * 100) + '%';
          g.style.top = (xy[1] / 360 * 100) + '%';
          g.textContent = cnt > 1 ? String(cnt) : '●';
          g.setAttribute('aria-hidden', 'true');
          pieceLayer.appendChild(g);
          setTimeout(function () { try { g.classList.add('is-gone'); } catch (e0) {} }, 30);
          setTimeout(function () { try { g.parentNode && g.parentNode.removeChild(g); } catch (e1) {} }, 1100);
          var burst = document.createElement('span');
          burst.className = 'yut-cel-burst';
          burst.setAttribute('aria-hidden', 'true');
          burst.style.left = (xy[0] / 360 * 100) + '%';
          burst.style.top = (xy[1] / 360 * 100) + '%';
          pieceLayer.appendChild(burst);
          setTimeout(function () { try { burst.parentNode && burst.parentNode.removeChild(burst); } catch (e2) {} }, 1200);
        } catch (eG) {}
        try {
          var oldB = document.querySelector('.yut-cel-banner'); if (oldB && oldB.parentNode) oldB.parentNode.removeChild(oldB);
          var ban = document.createElement('div');
          ban.className = 'yut-cel-banner yut-cel-banner--' + who;
          ban.setAttribute('role', 'status');
          ban.setAttribute('data-yut-celebrate', who);
          ban.textContent = LX('finBanner', '🎉 났다! (완주)') + (cnt > 1 ? ' ×' + cnt : '');
          boardWrap.appendChild(ban);
          setTimeout(function () { try { ban.classList.add('is-out'); } catch (e3) {} }, 1500);
          setTimeout(function () { try { ban.parentNode && ban.parentNode.removeChild(ban); } catch (e4) {} }, 2100);
        } catch (eB) {}
        try { if (KP.voice && KP.voice.say) KP.voice.say('yfinish',{ko:true}); } catch (eV) {}
      }
      function aiThrow() {
        if (!alive || gm.phase === 'over') return;
        if (gm.turn !== 'ai') return;
        startThrow('ai');
      }
      throwBtn.addEventListener('click', function () {
        if (!alive || gm.phase !== 'ready' || gm.turn !== 'me') return;
        startThrow('me');
      });

      function addGuideBtn(box) {
        try {
          var g = (KP.guideBookLink && KP.guideBookLink('yutnori', 'gd-guidebook--result'));
          if (!g || !box) return;
          var cs = box.querySelector('.ctrls') || null;
          if (cs) box.insertBefore(g, cs); else box.appendChild(g);
        } catch (e) {}
      }
      function finish(winner) {
        gm.phase = 'over';
        paint();
        KP.clear(slot);
        if (winner === 'me') {
          var box = ctx.clearStage({ title: L('winTitle'), sub: L('winSub') });
          box.setAttribute('data-yut-result-box', 'win');
          addGuideBtn(box);
          slot.appendChild(box);
        } else {
          var box2 = ctx.loseStage({ title: L('loseTitle'), sub: L('loseSub') });
          box2.setAttribute('data-yut-result-box', 'lose');
          addGuideBtn(box2);
          slot.appendChild(box2);
        }
      }

      throwBtn.disabled = false;
      resultChip.textContent = L('startMsg');
      setStatus(L('myTurnMsg'));
      renderSticks('do', false, 2);
      paint();
      try { KP.track('yutnori_start', { stage: ctx.stage + 1 }); } catch (e) {}
    }
  });
})();


;/* g2048.js */
/* GAMEOK 4탄 — 2048 숫자 합치기 (4×4 → 5×5 · 목표 512→1024→2048→4096 · 장애물 변형 · 15단계) 2026-12-21
   스와이프·방향 버튼·키보드 · 자체 창작 룰(공개 도메인 2048 규칙) · 외부 API 0 */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGES = [
    { b: 4, t: 512, obs: 0 }, { b: 4, t: 512, obs: 0 }, { b: 4, t: 512, obs: 0 }, { b: 4, t: 512, obs: 1 },
    { b: 4, t: 1024, obs: 0 }, { b: 4, t: 1024, obs: 0 }, { b: 4, t: 1024, obs: 1 }, { b: 4, t: 1024, obs: 2 },
    { b: 4, t: 2048, obs: 0 }, { b: 4, t: 2048, obs: 1 }, { b: 4, t: 2048, obs: 2 }, { b: 5, t: 2048, obs: 0 },
    { b: 5, t: 2048, obs: 2 }, { b: 4, t: 4096, obs: 2 }, { b: 5, t: 4096, obs: 4 }
  ];
  var DIRS = { 0: [-1, 0], 1: [0, 1], 2: [1, 0], 3: [0, -1] }; /* 0위 1오른쪽 2아래 3왼쪽 */
  var DIR_NAME = ['up', 'right', 'down', 'left'];

  function clone(st) { return { n: st.n, grid: st.grid.slice(), score: st.score, moves: st.moves }; }
  function emptyCells(g) { var o = []; for (var i = 0; i < g.length; i++) if (g[i] === 0) o.push(i); return o; }
  function addTile(st, rnd) {
    var e = emptyCells(st.grid); if (!e.length) { st.lastAdded = -1; return false; }
    var idx = e[Math.floor(rnd() * e.length)];
    st.grid[idx] = rnd() < 0.9 ? 2 : 4;
    st.lastAdded = idx;
    return true;
  }
  function init(stage, seed) {
    var cfg = STAGES[stage] || STAGES[0], n = cfg.b;
    var rnd = KP.rng(seed || (20480 + stage * 97));
    var grid = new Array(n * n); for (var i = 0; i < n * n; i++) grid[i] = 0;
    var st = { n: n, grid: grid, score: 0, moves: 0, target: cfg.t };
    /* 장애물: 중앙·모서리 피해서 결정적으로 배치 */
    var placed = 0, guard = 0;
    while (placed < cfg.obs && guard++ < 200) {
      var r = Math.floor(rnd() * n), c = Math.floor(rnd() * n);
      var idx = r * n + c;
      if (grid[idx] !== 0) continue;
      if (r >= 1 && r <= n - 2 && c >= 1 && c <= n - 2) continue; /* 중앙 2×2 비움 */
      if ((r === 0 || r === n - 1) && (c === 0 || c === n - 1)) continue; /* 모서리 비움 */
      grid[idx] = -1; placed++;
    }
    addTile(st, rnd); addTile(st, rnd);
    return st;
  }
  function slideLine(vals, outScore, onMerge) {
    /* vals: 숫자 배열(0 빈칸). 왼쪽으로 밀어 합치기 */
    var arr = vals.filter(function (v) { return v > 0; });
    var res = [], i = 0;
    while (i < arr.length) {
      if (i + 1 < arr.length && arr[i] === arr[i + 1]) { res.push(arr[i] * 2); outScore(vals, arr[i] * 2); if (onMerge) onMerge(res.length - 1, arr[i] * 2); i += 2; }
      else { res.push(arr[i]); i++; }
    }
    while (res.length < vals.length) res.push(0);
    return res;
  }
  function move(st, dir) {
    var n = st.n, g = st.grid, moved = false, gained = 0, merges = [];
    var ng = g.slice();
    var score = function (_, v) { gained += v; };
    for (var line = 0; line < n; line++) {
      var vals = [], pos = [], blocks = false;
      for (var k = 0; k < n; k++) {
        var r, c;
        if (dir === 3) { r = line; c = k; }
        else if (dir === 1) { r = line; c = n - 1 - k; }
        else if (dir === 0) { r = k; c = line; }
        else { r = n - 1 - k; c = line; }
        var idx = r * n + c;
        vals.push(g[idx] === -1 ? 0 : g[idx]);
      }
      /* 장애물은 이 줄을 나눠 처리: 장애물 위치별로 구간 분할 */
      var segStart = 0;
      for (var s = 0; s <= n; s++) {
        var r2, c2, isBlock = false;
        if (s < n) {
          if (dir === 3) { r2 = line; c2 = s; }
          else if (dir === 1) { r2 = line; c2 = n - 1 - s; }
          else if (dir === 0) { r2 = s; c2 = line; }
          else { r2 = n - 1 - s; c2 = line; }
          isBlock = g[r2 * n + c2] === -1;
        }
        if (isBlock || s === n) {
          var seg = vals.slice(segStart, s);
          var mergeQ = {};
          var merged = slideLine(seg, score, function (qi) { mergeQ[qi] = 1; });
          for (var q = 0; q < seg.length; q++) {
            var rr, cc;
            if (dir === 3) { rr = line; cc = segStart + q; }
            else if (dir === 1) { rr = line; cc = n - 1 - (segStart + q); }
            else if (dir === 0) { rr = segStart + q; cc = line; }
            else { rr = n - 1 - (segStart + q); cc = line; }
            ng[rr * n + cc] = merged[q];
            if (mergeQ[q]) merges.push(rr * n + cc);
          }
          segStart = s + 1;
        }
      }
    }
    for (var i = 0; i < ng.length; i++) if (ng[i] !== g[i]) { moved = true; break; }
    if (moved) { st.grid = ng; st.score += gained; st.moves++; st.lastMerged = merges; } else st.lastMerged = [];
    return moved;
  }
  function maxTile(g) { var m = 0; for (var i = 0; i < g.length; i++) if (g[i] > m) m = g[i]; return m; }
  function movesAvailable(st) {
    var t = clone(st);
    for (var d = 0; d < 4; d++) { if (move(t, d)) return true; }
    return false;
  }

  /* ---------- AI 제안 (테스트·힌트용): expectimax 2단계 + 스네이크 평가 ---------- */
  function evalGrid(g, n) {
    var sum = 0, empty = 0, maxv = 0, smooth = 0, mono = 0;
    for (var i = 0; i < n * n; i++) {
      var v = g[i]; if (v < 0) continue;
      if (v === 0) { empty++; continue; }
      var lg = Math.log(v) / Math.LN2; sum += lg; if (v > maxv) maxv = v;
    }
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
      var a = g[r * n + c]; if (a <= 0) continue;
      if (c + 1 < n) { var b = g[r * n + c + 1]; if (b > 0) smooth -= Math.abs(Math.log(a / b) / Math.LN2); if (a > b) mono++; else if (b > a) mono--; }
      if (r + 1 < n) { var d = g[(r + 1) * n + c]; if (d > 0) smooth -= Math.abs(Math.log(a / d) / Math.LN2); if (a > d) mono++; else if (d > a) mono--; }
    }
    /* 스네이크 가중: 큰 타일을 한쪽 구석·외곽으로 유도 */
    var snake = 0, w = 1;
    for (var rr = 0; rr < n; rr++) {
      var row = rr % 2 === 0 ? rr : n - 1 - rr;
      for (var k = 0; k < n; k++) {
        var cc = rr % 2 === 0 ? k : n - 1 - k;
        var val = g[row * n + cc] === -1 ? 0 : g[row * n + cc];
        snake += (val > 0 ? Math.log(val) / Math.LN2 : 0) * w;
        w *= 0.5;
      }
    }
    var corner = 0;
    var mx = maxv * 1.2;
    if (g[0] === maxv || g[n - 1] === maxv || g[(n - 1) * n] === maxv || g[n * n - 1] === maxv) corner = mx;
    return sum * 2.2 + empty * 2.6 + smooth * 2.4 + snake * 1.35 + corner - Math.abs(mono) * 0.8;
  }
  function chanceValue(st, depth, spawns) {
    var e = emptyCells(st.grid);
    if (!e.length) return evalGrid(st.grid, st.n);
    var total = 0, cnt = 0;
    var take = Math.min(e.length, spawns || 2);
    var step = Math.max(1, Math.floor(e.length / take));
    for (var i = 0; i < e.length && cnt < take; i += step) {
      var idx = e[i];
      var g2 = st.grid.slice(); g2[idx] = 2;
      var st2 = { n: st.n, grid: g2, score: st.score, moves: st.moves };
      total += bestAfter(st2, depth - 1) * 0.9;
      var g4 = st.grid.slice(); g4[idx] = 4;
      var st4 = { n: st.n, grid: g4, score: st.score, moves: st.moves };
      total += bestAfter(st4, depth - 1) * 0.1;
      cnt++;
    }
    return total / cnt;
  }
  function bestAfter(st, depth) {
    if (depth <= 0) return evalGrid(st.grid, st.n);
    var best = -Infinity;
    for (var d = 0; d < 4; d++) {
      var t = clone(st);
      if (!move(t, d)) continue;
      var v = depth <= 1 ? evalGrid(t.grid, t.n) : chanceValue(t, depth, 2);
      if (v > best) best = v;
    }
    return best === -Infinity ? -1e9 : best;
  }
  function suggest(st) {
    var best = -1, bestV = -Infinity;
    for (var d = 0; d < 4; d++) {
      var t = clone(st);
      if (!move(t, d)) continue;
      var v = chanceValue(t, 2, 2) + Math.random() * 0.001;
      if (v > bestV) { bestV = v; best = d; }
    }
    return best;
  }

  KP.logic = KP.logic || {};
  KP.logic.g2048 = { STAGES: STAGES, init: init, clone: clone, addTile: addTile, move: move, maxTile: maxTile, movesAvailable: movesAvailable, suggest: suggest, evalGrid: evalGrid, DIR_NAME: DIR_NAME };

  KP.register('g2048', {
    titleKey: 'g_2048',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], n = cfg.b, target = cfg.t;
      var seed = 20480 + ctx.stage * 97;
      var rnd = KP.rng(seed);
      var st = init(ctx.stage, seed);
      var over = false, combo = 0;
      KP.logic.g2048.live = st;

      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite', text: KP.t('t2_status', { b: n, n: target }) });
      var scoreEl = KP.h('div', { class: 'g2score', 'data-g2-score': '1', text: KP.t('t2_score', { s: 0 }) });
      var gridEl = KP.h('div', { class: 'g2grid g2grid--' + n, 'data-g2-grid': '1' });
      gridEl.style.gridTemplateColumns = 'repeat(' + n + ', 1fr)';
      gridEl.style.gridTemplateRows = 'repeat(' + n + ', 1fr)';
      var cells = [];
      for (var i = 0; i < n * n; i++) {
        var b = KP.h('div', { class: 'g2cell', 'data-idx': String(i), 'data-r': String(Math.floor(i / n)), 'data-c': String(i % n) });
        gridEl.appendChild(b); cells.push(b);
      }
      var pads = KP.h('div', { class: 'g2pads', 'role': 'group' });
      [[0, '↑'], [3, '←'], [2, '↓'], [1, '→']].forEach(function (p) {
        pads.appendChild(KP.h('button', { class: 'g2dir', type: 'button', 'data-dir': DIR_NAME[p[0]], 'aria-label': DIR_NAME[p[0]], onclick: function () { doMove(p[0]); } }, p[1]));
      });
      var holder = KP.h('div');
      var wrap = KP.h('div', { class: 'g2' }, [status, scoreEl, gridEl, pads, holder]);
      root.appendChild(wrap);

      function paint() {
        for (var k = 0; k < n * n; k++) {
          var v = st.grid[k], el = cells[k];
          el.className = 'g2cell' + (v === -1 ? ' g2cell--block' : (v > 0 ? ' g2cell--v g2v--' + Math.min(12, Math.round(Math.log(v) / Math.LN2)) : ''));
          el.textContent = v > 0 ? String(v) : (v === -1 ? '▦' : '');
          el.setAttribute('data-v', String(v));
        }
        scoreEl.textContent = KP.t('t2_score', { s: st.score });
      }
      function doMove(dir) {
        if (over) return;
        var prevScore = st.score;
        var ok = move(st, dir);
        if (!ok) { if (KP.sfx) KP.sfx.play('click'); return; }
        var mergedIdx = (st.lastMerged || []).slice();
        addTile(st, rnd);
        var gained = st.score - prevScore;
        var newIdx = st.lastAdded;
        paint();
        for (var mk = 0; mk < mergedIdx.length; mk++) {
          var el2 = cells[mergedIdx[mk]];
          if (!el2) continue;
          el2.classList.remove('is-merged'); void el2.offsetWidth; el2.classList.add('is-merged');
        }
        if (newIdx != null && newIdx >= 0) { var el3 = cells[newIdx]; el3.classList.remove('is-new'); void el3.offsetWidth; el3.classList.add('is-new'); }
        try { gridEl.classList.remove('is-hit'); void gridEl.offsetWidth; gridEl.classList.add('is-hit'); } catch (e1) {}
        if (gained > 0) {
          combo++;
          var pop = KP.h('span', { class: 'g2pop', 'aria-hidden': 'true', text: '+' + gained });
          gridEl.appendChild(pop);
          setTimeout(function () { if (pop.parentNode) pop.parentNode.removeChild(pop); }, 700);
          if (KP.sfx) { KP.sfx.play('merge'); KP.sfx.play('bounce'); }
          if (combo >= 2) { if (KP.sfx) KP.sfx.play('combo'); if (KP.act && KP.act.show) KP.act.show('🔥', '×' + combo, { ms: 750 }); }
        } else {
          combo = 0;
          if (KP.sfx) KP.sfx.play('slide');
        }
        if (maxTile(st.grid) >= target) { finish(true); return; }
        if (!movesAvailable(st)) { finish(false); return; }
      }
      function finish(win) {
        over = true;
        if (win) {
          status.textContent = KP.t('t2_win', { n: target });
          gridEl.classList.add('is-win');
          holder.appendChild(ctx.clearStage({ title: KP.t('t2_win', { n: target }), sub: KP.t('t2_winSub', { s: st.score, m: st.moves }), stars: '★★★' }));
        } else {
          status.textContent = KP.t('t2_loseTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('t2_loseTitle'), sub: KP.t('t2_loseSub', { s: st.score }) }));
        }
      }
      /* 키보드 */
      function onKey(e) {
        if (over) return;
        var map = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 };
        if (map[e.key] != null) { e.preventDefault(); doMove(map[e.key]); }
      }
      document.addEventListener('keydown', onKey);
      /* 스와이프 */
      var tx = 0, ty = 0;
      gridEl.addEventListener('touchstart', function (e) { var t = e.touches[0]; tx = t.clientX; ty = t.clientY; }, { passive: true });
      gridEl.addEventListener('touchend', function (e) {
        var t = e.changedTouches[0]; var dx = t.clientX - tx, dy = t.clientY - ty;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
        doMove(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0));
      }, { passive: true });
      ctx.onCleanup(function () { document.removeEventListener('keydown', onKey); });
      paint();
    }
  });
})();


;/* othello.t5.js */
/* GAMEOK 4탄 — 오델로 / 리버시 (6×6 → 8×8 · AI 깊이 1~4 + 코너 가중치 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  /* 2026-12-25 RB-P3-02 — AI 응수 setTimeout 가드: 세션 토큰 + 나가기(onCleanup) 시 전 타이머 해제 (유령 응수 0) */
  var __kpSess = 0;
  /* 2026-12-22 Wave 2 — 피아 방향성 콜아웃(나=아래 · 상대/AI=위) */
  function vc(who, key, extra, opts) { try { if (KP.voice && KP.voice.game) return KP.voice.game(who, key, extra, opts); } catch (e) {} return false; }
  var STAGES = [
    { b: 6, d: 1, err: 0.58, cor: 0.55 }, { b: 6, d: 1, err: 0.50, cor: 0.7 }, { b: 6, d: 1, err: 0.35, cor: 0.9 }, { b: 6, d: 1, err: 0.20, cor: 1.0 },
    { b: 8, d: 1, err: 0.35, cor: 0.6 }, { b: 8, d: 1, err: 0.25, cor: 0.8 }, { b: 8, d: 2, err: 0.15, cor: 0.8 }, { b: 8, d: 2, err: 0.10, cor: 1.0 },
    { b: 8, d: 2, err: 0.08, cor: 1.0 }, { b: 8, d: 2, err: 0.05, cor: 1.1 }, { b: 8, d: 2, err: 0.02, cor: 1.2 }, { b: 8, d: 2, err: 0.05, cor: 1.15 },
    { b: 8, d: 2, err: 0.06, cor: 1.1 }, { b: 8, d: 2, err: 0.05, cor: 1.15 }, { b: 8, d: 3, err: 0.04, cor: 1.2 }, { b: 8, d: 3, err: 0.03, cor: 1.25 }
  ];
  var DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  function init(stage) {
    var b = STAGES[stage].b;
    var g = new Array(b * b); for (var i = 0; i < b * b; i++) g[i] = 0;
    var h = b >> 1;
    g[(h - 1) * b + (h - 1)] = 1; g[h * b + h] = 1;
    g[(h - 1) * b + h] = 2; g[h * b + (h - 1)] = 2;
    return { b: b, g: g };
  }
  function flips(st, r, c, p) {
    var b = st.b; if (r < 0 || r >= b || c < 0 || c >= b || st.g[r * b + c]) return [];
    var out = [], o = 3 - p;
    for (var d = 0; d < 8; d++) {
      var dr = DIRS[d][0], dc = DIRS[d][1], rr = r + dr, cc = c + dc, line = [];
      while (rr >= 0 && rr < b && cc >= 0 && cc < b && st.g[rr * b + cc] === o) { line.push(rr * b + cc); rr += dr; cc += dc; }
      if (line.length && rr >= 0 && rr < b && cc >= 0 && cc < b && st.g[rr * b + cc] === p) out = out.concat(line);
    }
    return out;
  }
  function legal(st, p) {
    var out = [], b = st.b;
    for (var r = 0; r < b; r++) for (var c = 0; c < b; c++) if (!st.g[r * b + c] && flips(st, r, c, p).length) out.push({ r: r, c: c });
    return out;
  }
  function apply(st, r, c, p) {
    var f = flips(st, r, c, p); if (!f.length) return false;
    st.g[r * st.b + c] = p;
    for (var i = 0; i < f.length; i++) st.g[f[i]] = p;
    return true;
  }
  function count(st) { var b = 0, w = 0; for (var i = 0; i < st.g.length; i++) { if (st.g[i] === 1) b++; else if (st.g[i] === 2) w++; } return { b: b, w: w }; }
  function clone(st) { return { b: st.b, g: st.g.slice() }; }
  /* 위치 가중치 (모서리=큰 값, 모서리 옆=음수) */
  function weight(b, r, c) {
    if ((r === 0 || r === b - 1) && (c === 0 || c === b - 1)) return 120;
    var edge = (r === 0 || r === b - 1 || c === 0 || c === b - 1);
    var nearCorner = ((r <= 1 && c <= 1) || (r <= 1 && c >= b - 2) || (r >= b - 2 && c <= 1) || (r >= b - 2 && c >= b - 2)) && !((r === 0 || r === b - 1) && (c === 0 || c === b - 1));
    if (nearCorner) return -28;
    if (edge) return 16;
    return 2;
  }
  function evaluate(st, p, cor) {
    var b = st.b, g = st.g, my = 0, opp = 0, pos = 0, empties = 0;
    for (var r = 0; r < b; r++) for (var c = 0; c < b; c++) {
      var v = g[r * b + c]; if (!v) { empties++; continue; }
      if (v === p) { my++; pos += weight(b, r, c) * cor; } else { opp++; pos -= weight(b, r, c) * cor; }
    }
    var myMob = legal(st, p).length, opMob = legal(st, 3 - p).length;
    /* 끝내기 국면에서는 돌 수(확정돌) 비중을 올리고, 중반에는 기동력·코너를 본다 */
    if (empties <= 12) return pos + (my - opp) * 5.0 + (myMob - opMob) * 2;
    return pos + (my - opp) * 1.6 + (myMob - opMob) * 6;
  }
  var NODES = 0, BUDGET = 140000;
  function search(st, p, depth, alpha, beta, turn, cor) {
    NODES++;
    var moves = legal(st, turn);
    if (depth <= 0 || (!moves.length && NODES > 0 && depth <= 0)) return evaluate(st, p, cor);
    if (!moves.length) {
      if (!legal(st, 3 - turn).length) return evaluate(st, p, cor);
      return search(st, p, depth - 1, alpha, beta, 3 - turn, cor);
    }
    if (NODES > BUDGET) return evaluate(st, p, cor);
    if (turn === p) {
      var best = -Infinity;
      for (var i = 0; i < moves.length; i++) {
        var t = clone(st); apply(t, moves[i].r, moves[i].c, turn);
        var v = search(t, p, depth - 1, alpha, beta, 3 - turn, cor);
        if (v > best) best = v;
        if (v > alpha) alpha = v;
        if (alpha >= beta) break;
      }
      return best;
    }
    var worst = Infinity;
    for (var j = 0; j < moves.length; j++) {
      var t2 = clone(st); apply(t2, moves[j].r, moves[j].c, turn);
      var v2 = search(t2, p, depth - 1, alpha, beta, 3 - turn, cor);
      if (v2 < worst) worst = v2;
      if (v2 < beta) beta = v2;
      if (alpha >= beta) break;
    }
    return worst;
  }
  function aiMove(st, p, stage, rnd) {
    var cfg = STAGES[stage];
    var moves = legal(st, p);
    if (!moves.length) return null;
    var rr = rnd || Math.random;
    if (cfg.err > 0 && rr() < cfg.err) return moves[Math.floor(rr() * moves.length)];
    NODES = 0; BUDGET = cfg.d >= 5 ? 400000 : (cfg.d >= 4 ? 200000 : 140000);
    var best = moves[0], bestV = -Infinity;
    for (var i = 0; i < moves.length; i++) {
      var t = clone(st); apply(t, moves[i].r, moves[i].c, p);
      var v = search(t, p, cfg.d - 1, -Infinity, Infinity, 3 - p, cfg.cor);
      
      v = v *(1 + (rr() - 0.5) * 0.03);
      if (v > bestV) { bestV = v; best = moves[i]; }
    }
    return best;
  }

  KP.logic = KP.logic || {};
  KP.logic.othello = { STAGES: STAGES, init: init, flips: flips, legal: legal, apply: apply, count: count, aiMove: aiMove, evaluate: evaluate, weight: function (b, r, c) { return weight(b, r, c); } };

  KP.register('othello', {
    titleKey: 'g_othello',
    stages: STAGES,
    render: function (root, ctx) {
      /* 2026-12-25 RB-P3-02 — 이 판의 세션 토큰. onCleanup 이 타이머 전부 해제 + 세션 무효화 */
      var __sess = ++__kpSess, __alive = true, __tids = [];
      function __t(fn, ms) { var id = setTimeout(function () { if (!__alive || __sess !== __kpSess) return; fn(); }, ms); __tids.push(id); return id; }
      if (ctx.onCleanup) ctx.onCleanup(function () { __alive = false; for (var i = 0; i < __tids.length; i++) clearTimeout(__tids[i]); __tids.length = 0; });
      var D = ctx.duel || null;
      var big = !!(window.KP.room && KP.room.bigFor && KP.room.bigFor('othello'));
      var sIdx = big ? 15 : ctx.stage, cfg = STAGES[sIdx], b = cfg.b;
      var st = init(sIdx);
      var rnd = KP.rng(5100 + ctx.stage * 173);
      var over = false, busy = false, moved = 0;
      var mySeat = D ? D.seat : 1, applied = D ? (D.moves || []).length : 0, turn = D ? 1 : 1;
      var lvName = D ? KP.t('duelNote') : (KP.stageLabel('othello', ctx.stage) || '');
      KP.logic.othello.live = st;
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      var scoreEl = KP.h('div', { class: 'othscore', 'data-oth-score': '1' });
      var holder = KP.h('div');
      var board = KP.board({ cols: b, rows: b, cls: 'board--othello', onCell: onCell });
      for (var r = 0; r < b; r++) for (var c = 0; c < b; c++) board.cells[r][c].classList.add('othcell');
      root.appendChild(status); root.appendChild(scoreEl); root.appendChild(board.wrap); root.appendChild(ctrlsRow()); root.appendChild(holder);

      function ctrlsRow() {
        return KP.h('div', { class: 'ctrls' }, [
          KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
        ]);
      }
      function paint() {
        var lg = legal(st, D ? mySeat : 1);
        for (var i = 0; i < b * b; i++) {
          var cell = board.cells[Math.floor(i / b)][i % b], v = st.g[i];
          KP.clear(cell);
          cell.classList.remove('is-move', 'is-sel');
          if (v === 1 || v === 2) cell.appendChild(KP.h('span', { class: 'stone ' + (v === 1 ? 'stone--b' : 'stone--w') }));
        }
        if (!over && !busy && (!D || turn === mySeat)) {
          for (var k = 0; k < lg.length; k++) board.cells[lg[k].r][lg[k].c].classList.add('is-move');
        }
        var cn = count(st);
        scoreEl.textContent = KP.t('oth_score', { b: cn.b, w: cn.w });
        if (!over) status.textContent = D ? (turn === mySeat ? KP.t('duelMyTurn') : KP.t('duelOppTurn')) : (busy ? KP.t('aiThinking') : KP.t('oth_status', { b: b, lv: lvName }));
      }
      function duelNextTurn() {
        if (over || !__alive) return;
        busy = false;
        if (!legal(st, turn).length) {
          if (!legal(st, 3 - turn).length) { duelEnd(); return; }
          if (turn === mySeat) {
            turn = 3 - turn;
            applied++;
            D.send({ pass: 1 });
            ctx.toast(KP.t('oth_pass'));
          }
        }
        paint();
      }
      function duelEnd() {
        var cn = count(st);
        var winner = cn.b > cn.w ? 1 : (cn.w > cn.b ? 2 : 0);
        over = true; busy = false;
        status.textContent = winner === mySeat ? KP.t('duelYouWin') : (winner === 0 ? KP.t('duelDraw') : KP.t('duelYouLose'));
        paint();
        vc(winner === 0 ? 'me' : (winner === mySeat ? 'me' : 'opp'), winner === 0 ? 'draw' : (winner === mySeat ? 'win' : 'lose'), '', { ms: 1450, sub: cn.b + ' : ' + cn.w });
        D.finish(winner === 0 ? 'draw' : (winner === mySeat ? 'win' : 'loss'), {});
      }
      function onCell(r, c) {
        if (over || busy) return;
        if (D) {
          if (turn !== mySeat || !flips(st, r, c, mySeat).length) return;
          var nfD = flips(st, r, c, mySeat).length;
          apply(st, r, c, mySeat); moved++; if (KP.sfx) KP.sfx.play('stone');
          vc('me', 'flip', nfD > 1 ? ' ×' + nfD : '', { ms: 1200 });
          turn = 3 - mySeat; applied++;
          D.send({ r: r, c: c });
          duelNextTurn();
          return;
        }
        var nf1 = flips(st, r, c, 1).length;
        if (!nf1) return;
        apply(st, r, c, 1); moved++; if (KP.sfx) KP.sfx.play('stone');
        vc('me', 'flip', nf1 > 1 ? ' ×' + nf1 : '', { ms: 1200 });
        paint();
        afterMove(2);
      }
      function afterMove(next) {
        if (over) return;
        var nm = legal(st, next);
        if (!nm.length) {
          var om = legal(st, 3 - next);
          if (!om.length) { finish(); return; }
          if (next === 2) { ctx.toast(KP.t('oth_pass')); vc('opp', 'pass', '', { ms: 1200 }); afterMove(1); __t(paint, 30); return; }
          ctx.toast(KP.t('oth_pass')); vc('me', 'pass', '', { ms: 1200 }); busy = true; paint(); __t(function () { aiTurn(); }, 700); return;
        }
        if (next === 2) { busy = true; paint(); __t(aiTurn, 700); }
        else { busy = false; paint(); }
      }
      function aiTurn() {
        if (over) return;
        var mv = aiMove(st, 2, sIdx, rnd);
        busy = false;
        if (!mv) { afterMove(1); return; }
        var nf2 = flips(st, mv.r, mv.c, 2).length;
        apply(st, mv.r, mv.c, 2);
        if (KP.sfx) KP.sfx.play('stone');
        vc('opp', 'flip', nf2 > 1 ? ' ×' + nf2 : '', { ms: 1200 });
        paint();
        afterMove(1);
      }
      function finish() {
        over = true; busy = false;
        var cn = count(st); paint();
        if (cn.b > cn.w) {
          status.textContent = KP.t('oth_win');
          holder.appendChild(ctx.clearStage({ title: KP.t('oth_win'), sub: KP.t('oth_winSub', { b: cn.b, w: cn.w, lv: lvName }), stars: '★★★' }));
          vc('me', 'win', '', { ms: 1500, sub: cn.b + ' : ' + cn.w });
        } else if (cn.b === cn.w) {
          status.textContent = KP.t('oth_drawTitle');
          holder.appendChild(ctx.draw({ title: KP.t('oth_drawTitle'), sub: KP.t('oth_drawSub', { b: cn.b, w: cn.w }) }));
          vc('me', 'draw', '', { ms: 1400, sub: cn.b + ' : ' + cn.w });
        } else {
          status.textContent = KP.t('loseTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('oth_loseSub', { b: cn.b, w: cn.w }) }));
          vc('opp', 'lose', '', { ms: 1500, sub: cn.b + ' : ' + cn.w });
        }
      }
      if (D) {
        function replay(moves, sound) {
          if (over || !__alive) return;
          while (applied < moves.length) {
            var mv = moves[applied] && moves[applied].m;
            if (!mv) return;
            if (mv.pass === 1) {
              if (legal(st, turn).length || !legal(st, 3 - turn).length) return;
              if (sound) ctx.toast(KP.t('oth_pass'));
            } else {
              if (!Number.isInteger(mv.r) || !Number.isInteger(mv.c)) return;
              var n = flips(st, mv.r, mv.c, turn).length;
              if (!n || !apply(st, mv.r, mv.c, turn)) return;
              moved++;
              if (sound) {
                if (KP.sfx) KP.sfx.play('stone');
                vc(turn === mySeat ? 'me' : 'opp', 'flip', ' ×' + n, { ms: 1200 });
              }
            }
            applied++;
            turn = 3 - turn;
          }
          duelNextTurn();
        }
        applied = 0;
        replay(D.moves || [], false);
        if (!over) D.watch(function (moves) { replay(moves, true); });
      }
      paint();
    }
  });
})();


;/* connect2.js */
/* GAMEOK 4탄 — 사천성 (짝 맞추기 · 6×4 → 10×8 · 두 번 이하 꺾기 경로 검증 · 16단계) 2026-12-21
   타일은 정통 마작패 도안(KP.art.mahjongFace) — 萬·筒·索·字牌 16종 */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGES = [
    { w: 6, h: 4, k: 6 }, { w: 8, h: 4, k: 6 }, { w: 6, h: 6, k: 7 }, { w: 8, h: 6, k: 8 },
    { w: 8, h: 6, k: 8 }, { w: 10, h: 6, k: 9 }, { w: 8, h: 8, k: 10 }, { w: 10, h: 6, k: 10 },
    { w: 8, h: 8, k: 11 }, { w: 10, h: 6, k: 11 }, { w: 8, h: 8, k: 12 }, { w: 10, h: 8, k: 12 },
    { w: 10, h: 8, k: 13 }, { w: 10, h: 8, k: 14 }, { w: 10, h: 8, k: 15 }, { w: 10, h: 8, k: 16 }
  ];
  var KIND_POOL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 18, 19, 20, 27]; /* 마작패 인덱스 16종 */
  /* 내부 격자: (W+2)×(H+2) — 테두리 1칸은 빈 길. 값 0=빈칸, 1..16 = 패 종류 */
  function W2(w) { return w + 2; }
  function make(stage, seed) {
    var cfg = STAGES[stage], w = cfg.w, h = cfg.h, k = cfg.k;
    var rnd = KP.rng(seed || (8200 + stage * 149));
    var kinds = KIND_POOL.slice(0, k);
    var pairs = (w * h) / 2;
    var list = [];
    for (var i = 0; i < pairs; i++) { var t = kinds[i % k] + 1; list.push(t, t); }
    KP.shuffle(list, rnd);
    var gw = w + 2, gh = h + 2, g = new Array(gw * gh);
    for (var z = 0; z < g.length; z++) g[z] = 0;
    for (var r = 0; r < h; r++) for (var c = 0; c < w; c++) g[(r + 1) * gw + (c + 1)] = list[r * w + c];
    var st = { w: w, h: h, gw: gw, gh: gh, g: g, kinds: k };
    if (!findPair(st)) return make(stage, (seed || (8200 + stage * 149)) + 977);
    return st;
  }
  function at(st, r, c) { return st.g[r * st.gw + c]; }
  function canConnect(st, r1, c1, r2, c2) {
    /* 좌표는 격자(1..w/1..h). 패가 있는 칸만 0이 될 수 없음 */
    var gw = st.gw, gh = st.gh, g = st.g;
    if (r1 === r2 && c1 === c2) return null;
    if (g[r1 * gw + c1] !== g[r2 * gw + c2]) return null;
    var DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    /* BFS: 상태 (idx, dir) 최소 꺾음 수 */
    var best = new Array(gw * gh * 4); for (var i = 0; i < best.length; i++) best[i] = 9;
    var q = [];
    for (var d = 0; d < 4; d++) {
      var nr = r1 + DIRS[d][0], nc = c1 + DIRS[d][1];
      if (nr < 0 || nr >= gh || nc < 0 || nc >= gw) continue;
      var ni = nr * gw + nc;
      if (g[ni] !== 0 && !(nr === r2 && nc === c2)) continue;
      var k0 = ni * 4 + d; if (best[k0] > 0) { best[k0] = 0; q.push([nr, nc, d, 0]); }
    }
    var head = 0, found = -1;
    while (head < q.length) {
      var cur = q[head++];
      var r = cur[0], c = cur[1], dir = cur[2], turns = cur[3];
      if (r === r2 && c === c2) { if (found < 0 || turns < found) found = turns; continue; }
      if (turns > 2) continue;
      for (var d2 = 0; d2 < 4; d2++) {
        var nt = turns + (d2 === dir ? 0 : 1);
        if (nt > 2) continue;
        var rr = r + DIRS[d2][0], cc = c + DIRS[d2][1];
        if (rr < 0 || rr >= gh || cc < 0 || cc >= gw) continue;
        var ii = rr * gw + cc;
        if (g[ii] !== 0 && !(rr === r2 && cc === c2)) continue;
        var key = ii * 4 + d2;
        if (best[key] > nt) { best[key] = nt; q.push([rr, cc, d2, nt]); }
      }
    }
    return found >= 0 ? found : null;
  }
  function findPair(st) {
    var w = st.w, h = st.h, gw = st.gw, g = st.g, cells = {};
    for (var r = 1; r <= h; r++) for (var c = 1; c <= w; c++) {
      var t = g[r * gw + c]; if (!t) continue;
      if (!cells[t]) cells[t] = [];
      cells[t].push([r, c]);
    }
    for (var k in cells) {
      var a = cells[k];
      for (var i = 0; i < a.length; i++) for (var j = i + 1; j < a.length; j++) {
        if (canConnect(st, a[i][0], a[i][1], a[j][0], a[j][1]) != null) return [a[i], a[j]];
      }
    }
    return null;
  }
  function remaining(st) {
    var n = 0; for (var i = 0; i < st.g.length; i++) if (st.g[i]) n++;
    return n;
  }
  function reshuffle(st, rnd) {
    var w = st.w, h = st.h, gw = st.gw, g = st.g, vals = [];
    for (var r = 1; r <= h; r++) for (var c = 1; c <= w; c++) { var v = g[r * gw + c]; if (v) vals.push(v); }
    for (var tries = 0; tries < 40; tries++) {
      KP.shuffle(vals, rnd);
      var idx = 0;
      for (var r2 = 1; r2 <= h; r2++) for (var c2 = 1; c2 <= w; c2++) g[r2 * gw + c2] = vals[idx++] || 0;
      if (findPair(st)) return true;
    }
    return false;
  }

  KP.logic = KP.logic || {};
  KP.logic.connect2 = { STAGES: STAGES, KIND_POOL: KIND_POOL, make: make, canConnect: canConnect, findPair: findPair, reshuffle: reshuffle, remaining: remaining };

  KP.register('connect2', {
    titleKey: 'g_connect2',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], w = cfg.w, h = cfg.h;
      var rnd = KP.rng(8200 + ctx.stage * 149 + 1);
      var st = make(ctx.stage, 8200 + ctx.stage * 149);
      var sel = null, over = false, picks = 0;
      KP.logic.connect2.live = st;

      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      /* 타임어택: 후반 스테이지(9~16단계)에만 제한 시간 50초~85초 */
      var rt = null;
      if (ctx.stage >= 8) {
        rt = KP.raceTimer({ seconds: 50 + (ctx.stage - 8) * 5, onTimeout: function () {
          if (over) return;
          over = true; sel = null;
          status.textContent = KP.t('timeUpTitle');
          if (KP.sfx) KP.sfx.play('lose');
          if (KP.act) KP.act.show('⏰', KP.t('timeUpTitle'), { sfx: 'timeup', speak: KP.t('timeUpTitle') });
          holder.appendChild(ctx.loseStage({ title: KP.t('timeUpTitle'), sub: KP.t('c2_timeSub', { n: remaining(st) }) }));
        } });
        ctx.onCleanup(function () { if (rt) rt.stop(); });
      }
      var gridEl = KP.h('div', { class: 'c2grid' });
      gridEl.style.gridTemplateColumns = 'repeat(' + w + ', 1fr)';
      gridEl.style.aspectRatio = w + ' / ' + h;
      gridEl.style.width = 'min(96vw, 540px, calc((100dvh - 300px) * ' + (w / h).toFixed(3) + '))';
      var cells = [];
      for (var r = 0; r < h; r++) {
        var row = [];
        for (var c = 0; c < w; c++) {
          var b = KP.h('button', { class: 'c2tile', type: 'button', 'data-r': String(r), 'data-c': String(c), 'aria-label': (r + 1) + ',' + (c + 1) });
          b.addEventListener('click', (function (rr, cc) { return function () { onTile(rr, cc); }; })(r, c));
          gridEl.appendChild(b); row.push(b);
        }
        cells.push(row);
      }
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      var holder = KP.h('div');
      root.appendChild(status); if (rt) root.appendChild(rt.el); root.appendChild(gridEl); root.appendChild(ctrls); root.appendChild(holder);

      function paint() {
        var left = remaining(st) / 2;
        for (var r = 0; r < h; r++) for (var c = 0; c < w; c++) {
          var v = st.g[(r + 1) * st.gw + (c + 1)], el = cells[r][c];
          el.classList.toggle('is-gone', !v);
          el.classList.toggle('is-sel', !!(sel && sel[0] === r && sel[1] === c));
          if (v) {
            if (el.getAttribute('data-kind') !== String(v)) {
              el.setAttribute('data-kind', String(v));
              el.innerHTML = KP.art ? KP.art.mahjongFace(KIND_POOL[v - 1]) : String(v);
            }
          } else if (el.innerHTML) { el.innerHTML = ''; el.removeAttribute('data-kind'); }
        }
        status.textContent = KP.t('c2_status', { w: w, h: h, n: left });
      }
      function onTile(r, c) {
        if (over) return;
        var gr = r + 1, gc = c + 1, v = st.g[gr * st.gw + gc];
        if (!v) return;
        if (!sel) { sel = [r, c]; if (KP.sfx) KP.sfx.play('click'); paint(); return; }
        if (sel[0] === r && sel[1] === c) { sel = null; paint(); return; }
        var sv = st.g[(sel[0] + 1) * st.gw + (sel[1] + 1)];
        if (sv !== v) { sel = [r, c]; if (KP.sfx) KP.sfx.play('click'); paint(); return; }
        var turns = canConnect(st, sel[0] + 1, sel[1] + 1, gr, gc);
        if (turns == null) {
          ctx.toast(KP.t('c2_bad')); if (KP.sfx) KP.sfx.play('bad');
          sel = null; paint(); return;
        }
        st.g[(sel[0] + 1) * st.gw + (sel[1] + 1)] = 0;
        st.g[gr * st.gw + gc] = 0;
        sel = null; picks++;
        if (KP.sfx) KP.sfx.play('tile');
        paint();
        if (remaining(st) === 0) {
          over = true; if (rt) rt.stop();
          status.textContent = KP.t('c2_win');
          holder.appendChild(ctx.clearStage({ title: KP.t('c2_win'), sub: KP.t('c2_winSub', { m: picks }), stars: '★★★' }));
          return;
        }
        if (!findPair(st)) {
          reshuffle(st, rnd); ctx.toast(KP.t('c2_shuffle')); if (KP.sfx) KP.sfx.play('shuffle');
          paint();
        }
      }
      paint();
    }
  });
})();


;/* memory.js */
/* GAMEOK 4탄 — 기억력 카드 짝맞추기 (4×3 → 6×6 · 제한 턴 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGES = [
    { c: 4, r: 3, t: 12 }, { c: 4, r: 3, t: 11 }, { c: 4, r: 4, t: 16 }, { c: 4, r: 4, t: 14 },
    { c: 5, r: 4, t: 18 }, { c: 5, r: 4, t: 16 }, { c: 6, r: 4, t: 20 }, { c: 6, r: 4, t: 18 },
    { c: 5, r: 6, t: 23 }, { c: 5, r: 6, t: 21 }, { c: 6, r: 6, t: 28 }, { c: 6, r: 6, t: 26 },
    { c: 6, r: 6, t: 25 }, { c: 6, r: 6, t: 24 }, { c: 6, r: 6, t: 23 }, { c: 6, r: 6, t: 22 }
  ];
  var SYMBOLS = ['🍎', '🍇', '🍋', '🍒', '🌼', '⭐', '🍀', '🌙', '🍄', '🔔', '🐟', '🦋', '🐞', '🌻', '🍉', '🍊', '🥕', '🎈'];
  function make(stage, seed) {
    var cfg = STAGES[stage], n = cfg.c * cfg.r, pairs = n / 2;
    var rnd = KP.rng(seed || (11900 + stage * 67));
    var arr = [];
    for (var i = 0; i < pairs; i++) { arr.push(i); arr.push(i); }
    KP.shuffle(arr, rnd);
    return arr;
  }
  KP.logic = KP.logic || {};
  KP.logic.memory = { STAGES: STAGES, SYMBOLS: SYMBOLS, make: make, pairsOf: function (stage) { return STAGES[stage].c * STAGES[stage].r / 2; } };

  KP.register('memory', {
    titleKey: 'g_memory',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], cols = cfg.c, rows = cfg.r, total = cols * rows, pairs = total / 2;
      var layout = make(ctx.stage, 11900 + ctx.stage * 67);
      var matched = new Array(total), flipped = [], turns = cfg.t, lock = false, over = false, started = 0;
      for (var i = 0; i < total; i++) matched[i] = false;
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      /* 타임어택 스피드 모드: 짝 수에 비례한 제한 시간(35초~65초) */
      var raceSec = Math.round(20 + pairs * 2.5);
      var rt = KP.raceTimer({ seconds: raceSec, onTimeout: function () {
        if (over) return;
        over = true; lock = true;
        status.textContent = KP.t('timeUpTitle');
        if (KP.sfx) KP.sfx.play('lose');
        if (KP.act) KP.act.show('⏰', KP.t('timeUpTitle'), { sfx: 'timeup', speak: KP.t('timeUpTitle') });
        holder.appendChild(ctx.loseStage({ title: KP.t('timeUpTitle'), sub: KP.t('mem_timeSub', { p: leftPairs() }) }));
      } });
      var flipTimer = 0;
      ctx.onCleanup(function () { over = lock = true; clearTimeout(flipTimer); rt.stop(); });
      var gridEl = KP.h('div', { class: 'memgrid memgrid--' + cols });
      gridEl.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
      gridEl.style.maxWidth = (cols * 74) + 'px';
      var cells = [];
      for (var k = 0; k < total; k++) {
        var b = KP.h('button', { class: 'memcard', type: 'button', 'data-idx': String(k), 'aria-label': String(k + 1) });
        b.innerHTML = '<span class="memcard__in"><span class="memcard__back">❀</span><span class="memcard__face">' + SYMBOLS[layout[k]] + '</span></span>';
        b.addEventListener('click', (function (ii) { return function () { onCard(ii); }; })(k));
        gridEl.appendChild(b); cells.push(b);
      }
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(rt.el); root.appendChild(gridEl); root.appendChild(ctrls); root.appendChild(holder);

      function leftPairs() { var m = 0; for (var i = 0; i < total; i++) if (matched[i]) m++; return pairs - m / 2; }
      function paint() {
        for (var i = 0; i < total; i++) {
          cells[i].classList.toggle('is-open', flipped.indexOf(i) >= 0 || matched[i]);
          cells[i].classList.toggle('is-matched', matched[i]);
        }
        status.textContent = KP.t('mem_status', { w: cols, h: rows, t: turns, p: leftPairs() });
      }
      function onCard(idx) {
        if (over || lock || matched[idx] || flipped.indexOf(idx) >= 0) return;
        flipped.push(idx); started++;
        if (KP.sfx) KP.sfx.play('flip');
        paint();
        if (flipped.length < 2) return;
        turns--;
        var a = flipped[0], b = flipped[1];
        if (layout[a] === layout[b]) {
          matched[a] = matched[b] = true; flipped = [];
          if (KP.sfx) KP.sfx.play('tile');
          paint();
          if (leftPairs() === 0) {
            over = true; rt.stop();
            status.textContent = KP.t('mem_win');
            holder.appendChild(ctx.clearStage({ title: KP.t('mem_win'), sub: KP.t('mem_winSub', { t: Math.max(0, turns), m: cfg.t - Math.max(0, turns) }), stars: '★★★' }));
            return;
          }
        }
        if (turns <= 0) {
          over = lock = true;
          rt.stop();
          status.textContent = KP.t('loseTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('mem_loseSub', { k: pairs - leftPairs() }) }));
          return;
        }
        if (flipped.length) {
          lock = true;
          try { rt.pause(); } catch (eP0) {} /* 2026-12-23: 짝 불일치 620ms 잠금 동안 제한시간 정지 */
          flipTimer = setTimeout(function () {
            if (over) return;
            flipped = []; lock = false; paint();
            try { rt.resume(); } catch (eR0) {}
          }, 620);
        }
      }
      paint();
    }
  });
})();


;/* minesweeper.js */
/* GAMEOK 4탄 — 지뢰찾기 (7×7 → 12×14 · 첫 클릭 안전 보장 · 16단계) 2026-12-21
   첫 클릭: 클릭한 칸과 주변 8칸(3×3)을 제외하고 지뢰를 배치한다 → 첫 클릭은 언제나 0(안전 개방). */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGES = [
    { c: 7, r: 7, m: 5 }, { c: 7, r: 7, m: 7 }, { c: 8, r: 8, m: 8 }, { c: 8, r: 8, m: 10 },
    { c: 9, r: 9, m: 10 }, { c: 9, r: 9, m: 12 }, { c: 10, r: 10, m: 14 }, { c: 10, r: 10, m: 16 },
    { c: 10, r: 12, m: 18 }, { c: 10, r: 12, m: 22 }, { c: 11, r: 12, m: 22 }, { c: 11, r: 12, m: 25 },
    { c: 12, r: 12, m: 26 }, { c: 12, r: 12, m: 30 }, { c: 12, r: 14, m: 32 }, { c: 12, r: 14, m: 38 }
  ];
  function gen(c, r, m, seed, firstIdx) {
    var n = c * r, mine = new Array(n); for (var i = 0; i < n; i++) mine[i] = false;
    var fr = Math.floor(firstIdx / c), fc = firstIdx % c;
    var cand = [];
    for (var rr = 0; rr < r; rr++) for (var cc = 0; cc < c; cc++) {
      if (Math.abs(rr - fr) <= 1 && Math.abs(cc - fc) <= 1) continue;
      cand.push(rr * c + cc);
    }
    var rnd = KP.rng(seed);
    KP.shuffle(cand, rnd);
    var placed = 0;
    for (var k = 0; k < cand.length && placed < m; k++) { mine[cand[k]] = true; placed++; }
    var adj = new Array(n);
    for (var i2 = 0; i2 < n; i2++) {
      var a = 0, r2 = Math.floor(i2 / c), c2 = i2 % c;
      for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        var r3 = r2 + dr, c3 = c2 + dc;
        if (r3 < 0 || r3 >= r || c3 < 0 || c3 >= c) continue;
        if (mine[r3 * c + c3]) a++;
      }
      adj[i2] = a;
    }
    return { mine: mine, adj: adj };
  }
  KP.logic = KP.logic || {};
  KP.logic.minesweeper = { STAGES: STAGES, gen: gen };

  KP.register('minesweeper', {
    titleKey: 'g_minesweeper',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], c = cfg.c, r = cfg.r, m = cfg.m, n = c * r;
      var seed = 13100 + ctx.stage * 211;
      var mine = null, adj = null, open = new Array(n), flag = new Array(n), started = false, over = false, opened = 0, flags = 0, flagMode = false, combo = 0;
      for (var i = 0; i < n; i++) { open[i] = false; flag[i] = false; }
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      var flagBtn = KP.h('button', { class: 'btn btn--ghost btn--sm msflagbtn', type: 'button', 'data-ms-flagbtn': '1', onclick: function () { flagMode = !flagMode; flagBtn.classList.toggle('is-on', flagMode); flagBtn.textContent = KP.t('ms_flag') + (flagMode ? ' ✓' : ''); paint(); } }, KP.t('ms_flag'));
      var gridEl = KP.h('div', { class: 'msgrid' });
      gridEl.style.gridTemplateColumns = 'repeat(' + c + ', 1fr)';
      var cells = [];
      for (var k = 0; k < n; k++) {
        var b = KP.h('button', { class: 'mscell', type: 'button', 'data-idx': String(k), 'aria-label': String(k + 1) });
        b.addEventListener('click', (function (ii) { return function () { onCell(ii); }; })(k));
        gridEl.appendChild(b); cells.push(b);
      }
      var ctrls = KP.h('div', { class: 'ctrls' }, [flagBtn, KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })]);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(gridEl); root.appendChild(ctrls); root.appendChild(holder);

      function paint() {
        for (var q = 0; q < n; q++) {
          var el = cells[q];
          el.className = 'mscell' + (open[q] ? ' is-open' : '') + (flag[q] ? ' is-flag' : '');
          if (open[q]) {
            if (mine && mine[q]) { el.classList.add('is-mine'); el.textContent = '💣'; }
            else if (adj && adj[q]) { el.classList.add('msn' + adj[q]); el.textContent = String(adj[q]); }
            else el.textContent = '';
          } else el.textContent = flag[q] ? '🚩' : '';
        }
        status.textContent = KP.t('ms_status', { m: m - flags, n: (r * c - m) - opened });
      }
      function flood(idx) {
        var st = [idx], newly = [];
        while (st.length) {
          var q = st.pop();
          if (open[q] || flag[q]) continue;
          open[q] = true; opened++; newly.push(q);
          if (adj[q] === 0) {
            var r2 = Math.floor(q / c), c2 = q % c;
            for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
              if (!dr && !dc) continue;
              var r3 = r2 + dr, c3 = c2 + dc;
              if (r3 < 0 || r3 >= r || c3 < 0 || c3 >= c) continue;
              var nq = r3 * c + c3;
              if (!open[nq] && !mine[nq]) st.push(nq);
            }
          }
        }
        return newly;
      }
      function onCell(idx) {
        if (over) return;
        if (flagMode) { if (!open[idx]) { if (!flag[idx] && flags >= m) return; /* 2026-12-23: 깃발은 지뢰 수(m)까지만 — 초과 설치 시 남은 지뢰 수 표시가 틀어지던 문제 */ flag[idx] = !flag[idx]; flags = Math.max(0, Math.min(m, flags + (flag[idx] ? 1 : -1))); if (KP.sfx) KP.sfx.play('click'); paint(); } return; }
        if (open[idx] || flag[idx]) return;
        if (!started) {
          started = true;
          var g = gen(c, r, m, seed, idx);
          mine = g.mine; adj = g.adj;
        }
        if (mine[idx]) {
          over = true;
          for (var q = 0; q < n; q++) if (mine[q]) open[q] = true;
          paint();
          cells[idx].classList.add('is-explode');
          gridEl.classList.remove('is-shake'); void gridEl.offsetWidth; gridEl.classList.add('is-shake');
          if (KP.sfx) KP.sfx.play('boom');
          status.textContent = KP.t('ms_mineTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('ms_mineTitle'), sub: KP.t('ms_loseSub', { n: opened }) }));
          return;
        }
        var newly = flood(idx);
        combo++;
        if (KP.sfx) KP.sfx.play(newly.length >= 3 ? 'slide' : 'pop');
        if (combo >= 3) { if (KP.sfx) KP.sfx.play('combo'); if (KP.act && KP.act.show) KP.act.show('🧹', '×' + combo, { ms: 750 }); }
        paint();
        /* 열림 파도 — paint 후에 클래스를 붙여야 지워지지 않는다 */
        for (var k = 0; k < newly.length; k++) {
          var cel = cells[newly[k]];
          cel.classList.remove('is-revealed'); void cel.offsetWidth;
          cel.style.setProperty('--d', Math.min(22, k) * 14 + 'ms');
          cel.classList.add('is-revealed');
        }
        if (opened >= n - m) {
          over = true;
          status.textContent = KP.t('ms_win');
          gridEl.classList.add('is-solved');
          if (KP.sfx) KP.sfx.play('win');
          holder.appendChild(ctx.clearStage({ title: KP.t('ms_win'), sub: KP.t('ms_winSub', { m: m, n: opened }), stars: '★★★' }));
        }
      }
      paint();
    }
  });
})();


;/* blockpuzzle.js */
/* GAMEOK 4탄 — 블록 퍼즐 10×10 (목표 점수 · 줄 깨기 · 15단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGES = [
    { t: 120, bl: 0 }, { t: 180, bl: 0 }, { t: 240, bl: 0 }, { t: 300, bl: 0 },
    { t: 400, bl: 2 }, { t: 520, bl: 2 }, { t: 640, bl: 4 }, { t: 780, bl: 4 },
    { t: 920, bl: 6 }, { t: 1080, bl: 6 }, { t: 1240, bl: 8 }, { t: 1420, bl: 8 },
    { t: 1600, bl: 10 }, { t: 1800, bl: 12 }, { t: 2000, bl: 14 }
  ];
  var SHAPES = [
    [[0, 0]],
    [[0, 0], [0, 1]], [[0, 0], [1, 0]],
    [[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [2, 0]],
    [[0, 0], [0, 1], [0, 2], [0, 3]], [[0, 0], [1, 0], [2, 0], [3, 0]],
    [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]], [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]],
    [[0, 0], [0, 1], [1, 0], [1, 1]],
    [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]],
    [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]],
    [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1]],
    [[0, 0], [1, 0], [1, 1]], [[0, 1], [1, 0], [1, 1]],
    [[0, 0], [1, 0], [2, 0], [2, 1]], [[0, 1], [1, 1], [2, 0], [2, 1]],
    [[0, 1], [0, 2], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 1], [1, 2]],
    [[0, 0], [0, 1], [0, 2], [1, 1]], [[0, 1], [1, 0], [1, 1], [1, 2]]
  ];
  var W = 10, H = 10;
  function newGame(stage, seed) {
    var cfg = STAGES[stage] || STAGES[0];
    var rnd = KP.rng(seed || (15300 + stage * 89));
    var grid = new Array(W * H); for (var i = 0; i < W * H; i++) grid[i] = 0;
    var placed = 0, guard = 0;
    while (placed < cfg.bl && guard++ < 400) {
      var idx = Math.floor(rnd() * W * H);
      if (grid[idx]) continue;
      grid[idx] = 2; placed++;
    }
    var st = { grid: grid, tray: [], score: 0, lines: 0, target: cfg.t, rnd: rnd, over: false };
    refill(st);
    return st;
  }
  function refill(st) {
    for (var i = 0; i < 3; i++) st.tray[i] = Math.floor(st.rnd() * SHAPES.length);
  }
  function canPlace(grid, shape, r, c) {
    for (var i = 0; i < shape.length; i++) {
      var rr = r + shape[i][0], cc = c + shape[i][1];
      if (rr < 0 || rr >= H || cc < 0 || cc >= W) return false;
      if (grid[rr * W + cc] !== 0) return false;
    }
    return true;
  }
  function anyPlacement(st) {
    for (var t = 0; t < 3; t++) {
      if (st.tray[t] < 0) continue;
      var sh = SHAPES[st.tray[t]];
      for (var r = 0; r < H; r++) for (var c = 0; c < W; c++) if (canPlace(st.grid, sh, r, c)) return true;
    }
    return false;
  }
  function place(st, trayIdx, r, c) {
    var t = st.tray[trayIdx]; if (t < 0) return null;
    var sh = SHAPES[t]; if (!canPlace(st.grid, sh, r, c)) return null;
    for (var i = 0; i < sh.length; i++) st.grid[(r + sh[i][0]) * W + (c + sh[i][1])] = 1;
    st.score += sh.length;
    /* 줄 깨기 */
    var lines = 0;
    for (var rr = 0; rr < H; rr++) {
      var full = true;
      for (var cc = 0; cc < W; cc++) if (!st.grid[rr * W + cc]) { full = false; break; }
      if (full) { lines++; for (var cc2 = 0; cc2 < W; cc2++) st.grid[rr * W + cc2] = 0; }
    }
    for (var cc3 = 0; cc3 < W; cc3++) {
      var fullc = true;
      for (var rr2 = 0; rr2 < H; rr2++) if (!st.grid[rr2 * W + cc3]) { fullc = false; break; }
      if (fullc) { lines++; for (var rr3 = 0; rr3 < H; rr3++) st.grid[rr3 * W + cc3] = 0; }
    }
    if (lines) { st.score += 100 * lines + 50 * Math.max(0, lines - 1); st.lines += lines; }
    st.tray[trayIdx] = -1;
    var empty = true; for (var k = 0; k < 3; k++) if (st.tray[k] >= 0) empty = false;
    if (empty) refill(st);
    return { lines: lines, gained: sh.length };
  }
  /* 탐욕 제안(테스트·힌트): 즉시 점수 + 빈칸 회복 + 구석 유도 */
  function best(st) {
    var bestMv = null, bestV = -Infinity;
    for (var t = 0; t < 3; t++) {
      if (st.tray[t] < 0) continue;
      var sh = SHAPES[st.tray[t]];
      for (var r = 0; r < H; r++) for (var c = 0; c < W; c++) {
        if (!canPlace(st.grid, sh, r, c)) continue;
        var tmp = { grid: st.grid.slice(), tray: st.tray.slice(), score: st.score, lines: st.lines, target: st.target, rnd: st.rnd };
        var res = place(tmp, t, r, c);
        var lines = res.lines;
        /* 평가: 줄 수, 다음 배치 가능성, 벽 인접 */
        var empty = 0, adj = 0;
        for (var i = 0; i < W * H; i++) {
          if (tmp.grid[i] === 0) empty++;
          else {
            var rr = Math.floor(i / W), cc = i % W;
            if (rr === 0 || rr === H - 1 || cc === 0 || cc === W - 1) adj += 2;
            if (rr > 0 && tmp.grid[i - W]) adj++; if (rr < H - 1 && tmp.grid[i + W]) adj++;
            if (cc > 0 && tmp.grid[i - 1]) adj++; if (cc < W - 1 && tmp.grid[i + 1]) adj++;
          }
        }
        var trayOk = 0;
        for (var t2 = 0; t2 < 3; t2++) {
          if (t2 === t) continue;
          if (st.tray[t2] < 0) { trayOk += 20; continue; }
          var sh2 = SHAPES[st.tray[t2]], ok = false;
          for (var r2 = 0; r2 < H && !ok; r2++) for (var c2 = 0; c2 < W; c2++) if (canPlace(tmp.grid, sh2, r2, c2)) { ok = true; break; }
          if (!ok) trayOk -= 120;
        }
        var v = lines * 130 + adj * 0.8 + trayOk + (sh.length * 0.5) + empty * 0.3;
        if (v > bestV) { bestV = v; bestMv = { tray: t, r: r, c: c }; }
      }
    }
    return bestMv;
  }

  KP.logic = KP.logic || {};
  KP.logic.blockpuzzle = { STAGES: STAGES, SHAPES: SHAPES, W: W, H: H, newGame: newGame, place: place, canPlace: canPlace, anyPlacement: anyPlacement, best: best };

  KP.register('blockpuzzle', {
    titleKey: 'g_blockpuzzle',
    stages: STAGES,
    render: function (root, ctx) {
      var st = newGame(ctx.stage, 15300 + ctx.stage * 89);
      var sel = -1, over = false;
      KP.logic.blockpuzzle.live = st;
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      var gridEl = KP.h('div', { class: 'bpgrid' });
      var cells = [];
      for (var i = 0; i < W * H; i++) {
        var b = KP.h('button', { class: 'bpcell', type: 'button', 'data-idx': String(i) });
        b.addEventListener('click', (function (ii) { return function () { onCell(ii); }; })(i));
        gridEl.appendChild(b); cells.push(b);
      }
      var trayEl = KP.h('div', { class: 'bptray' });
      var ctrls = KP.h('div', { class: 'ctrls' }, [KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })]);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(gridEl); root.appendChild(trayEl); root.appendChild(ctrls); root.appendChild(holder);

      function pieceSvg(sh) {
        var maxR = 0, maxC = 0;
        sh.forEach(function (p) { if (p[0] > maxR) maxR = p[0]; if (p[1] > maxC) maxC = p[1]; });
        var s = '<svg viewBox="0 0 ' + (maxC + 1) + ' ' + (maxR + 1) + '" class="bppiece__svg" aria-hidden="true">';
        sh.forEach(function (p) { s += '<rect x="' + p[1] + '" y="' + p[0] + '" width="1" height="1" rx="0.16" fill="currentColor"/>'; });
        return s + '</svg>';
      }
      function paint() {
        var preview = {};
        if (sel >= 0 && st.tray[sel] >= 0) {
          var shp = SHAPES[st.tray[sel]];
          var hint = best(st);
          /* 선택한 조각이 놓일 수 있는 모든 자리를 미리보기로 */
          for (var rr = 0; rr < H; rr++) for (var cc = 0; cc < W; cc++) {
            if (canPlace(st.grid, shp, rr, cc)) shp.forEach(function (p) { preview[(rr + p[0]) * W + (cc + p[1])] = true; });
          }
        }
        for (var i = 0; i < W * H; i++) {
          var v = st.grid[i], el = cells[i];
          el.className = 'bpcell' + (v === 1 ? ' is-on' : (v === 2 ? ' is-blk' : '')) + (preview[i] ? ' is-ok' : '');
        }
        KP.clear(trayEl);
        for (var t = 0; t < 3; t++) {
          var ti = st.tray[t];
          var tb = KP.h('button', { class: 'bppiece' + (sel === t ? ' is-sel' : '') + (ti < 0 ? ' is-used' : ''), type: 'button', 'data-tray': String(t), 'aria-label': 'piece ' + (t + 1) });
          if (ti >= 0) tb.innerHTML = pieceSvg(SHAPES[ti]);
          tb.addEventListener('click', (function (tt) { return function () { if (over || st.tray[tt] < 0) return; sel = sel === tt ? -1 : tt; if (KP.sfx) KP.sfx.play('click'); paint(); }; })(t));
          trayEl.appendChild(tb);
        }
        status.textContent = KP.t('bp_status', { t: st.target, s: st.score });
      }
      function onCell(idx) {
        if (over) return;
        if (sel < 0) { ctx.toast(KP.t('bp_status', { t: st.target, s: st.score })); return; }
        var r = Math.floor(idx / W), c = idx % W;
        var res = place(st, sel, r, c);
        if (!res) { if (KP.sfx) KP.sfx.play('bad'); return; }
        if (KP.sfx) KP.sfx.play(res.lines ? 'win' : 'tile');
        sel = -1;
        paint();
        if (st.score >= st.target) {
          over = true; status.textContent = KP.t('bp_win');
          holder.appendChild(ctx.clearStage({ title: KP.t('bp_win'), sub: KP.t('bp_winSub', { s: st.score, l: st.lines }), stars: '★★★' }));
          return;
        }
        if (!anyPlacement(st)) {
          over = true; status.textContent = KP.t('loseTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('bp_loseSub', { s: st.score }) }));
        }
      }
      paint();
    }
  });
})();


;/* connect4.js */
/* GAMEOK 4탄 — 커넥트 4 (7×6 · 미니맥스 AI 15급~고단 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  /* 2026-12-25 RB-P3-02 — AI 응수 setTimeout 가드: 세션 토큰 + 나가기(onCleanup) 시 전 타이머 해제 (유령 응수 0) */
  var __kpSess = 0;
  /* 2026-12-22 Wave 2 — 피아 방향성 콜아웃(나=아래 · 상대/AI=위) */
  function vc(who, key, extra, opts) { try { if (KP.voice && KP.voice.game) return KP.voice.game(who, key, extra, opts); } catch (e) {} return false; }
  var STAGES = [
    { d: 1, err: 0.52 }, { d: 1, err: 0.42 }, { d: 1, err: 0.30 }, { d: 1, err: 0.15 },
    { d: 2, err: 0.30 }, { d: 2, err: 0.20 }, { d: 2, err: 0.10 }, { d: 2, err: 0.05 },
    { d: 3, err: 0.12 }, { d: 3, err: 0.06 }, { d: 3, err: 0.02 }, { d: 3, err: 0.04 },
    { d: 3, err: 0.04 }, { d: 3, err: 0.03 }, { d: 4, err: 0.03 }, { d: 4, err: 0.02 }
  ];
  var C = 7, R = 6;
  function init() { var g = new Array(C * R); for (var i = 0; i < C * R; i++) g[i] = 0; return { g: g }; }
  function dropRow(g, col) { for (var r = R - 1; r >= 0; r--) if (!g[r * C + col]) return r; return -1; }
  function drop(st, col, p) { var r = dropRow(st.g, col); if (r < 0) return false; st.g[r * C + col] = p; return { r: r, c: col }; }
  function winAt(g, p) {
    var dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
    for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
      if (g[r * C + c] !== p) continue;
      for (var d = 0; d < 4; d++) {
        var cells = [];
        for (var k = 0; k < 4; k++) {
          var rr = r + dirs[d][0] * k, cc = c + dirs[d][1] * k;
          if (rr < 0 || rr >= R || cc < 0 || cc >= C || g[rr * C + cc] !== p) { cells = null; break; }
          cells.push(rr * C + cc);
        }
        if (cells) return cells;
      }
    }
    return null;
  }
  function boardFull(g) { for (var c = 0; c < C; c++) if (!g[c]) return false; return true; }
  /* 2027-01-01 Wave 14 (#123640) — 조기 무승부: 모든 4칸 창이 양쪽 돌로 막혀 이길 수 있는 창이 0개면 즉시 무승부 */
  function isDeadBoard(g) {
    var dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
    for (var p = 1; p <= 2; p++) {
      var opp = 3 - p;
      for (var d = 0; d < 4; d++) for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
        var er = r + dirs[d][0] * 3, ec = c + dirs[d][1] * 3;
        if (er < 0 || er >= R || ec < 0 || ec >= C) continue;
        var blocked = false;
        for (var k = 0; k < 4; k++) if (g[(r + dirs[d][0] * k) * C + (c + dirs[d][1] * k)] === opp) { blocked = true; break; }
        if (!blocked) return false;
      }
    }
    return true;
  }
  var DEAD_DRAW_SUB = {
    ko: '더 이상 4개를 이을 자리가 없어요 — 무승부로 끝나요',
    en: 'No spot can connect four anymore — the game ends in a draw',
    ja: 'もう四つ並べられる場所がないため、引き分けです',
    zh: '已經沒有可以連成四子的位置，這局和棋',
    de: 'Nirgends sind noch vier in einer Reihe möglich – Remis',
    fr: 'Plus aucune case ne permet d’aligner quatre – match nul',
    es: 'Ya no hay ninguna casilla para alinear cuatro – empate'
  };
  function evalWin(g, p) {
    var score = 0, o = 3 - p;
    var win = [0, 0, 0, 0]; /* [3,2,1,0] of p, opp */
    for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
      if (c + 3 < C) score += windowScore(g, [r * C + c, r * C + c + 1, r * C + c + 2, r * C + c + 3], p, o);
      if (r + 3 < R) score += windowScore(g, [r * C + c, (r + 1) * C + c, (r + 2) * C + c, (r + 3) * C + c], p, o);
      if (r + 3 < R && c + 3 < C) score += windowScore(g, [r * C + c, (r + 1) * C + c + 1, (r + 2) * C + c + 2, (r + 3) * C + c + 3], p, o);
      if (r + 3 < R && c - 3 >= 0) score += windowScore(g, [r * C + c, (r + 1) * C + c - 1, (r + 2) * C + c - 2, (r + 3) * C + c - 3], p, o);
    }
    for (var cc = 0; cc < C; cc++) { if (g[(R - 1) * C + cc] === p) score += 4; else if (g[(R - 1) * C + cc] === o) score -= 4; }
    score += (g[3 * C + 3] === p ? 6 : 0) - (g[3 * C + 3] === o ? 6 : 0);
    return score;
  }
  function windowScore(g, idxs, p, o) {
    var mp = 0, mo = 0;
    for (var i = 0; i < 4; i++) { if (g[idxs[i]] === p) mp++; else if (g[idxs[i]] === o) mo++; }
    if (mp && mo) return 0;
    if (mp === 4) return 1000000;
    if (mp === 3) return 120;
    if (mp === 2) return 14;
    if (mp === 1) return 1;
    if (mo === 4) return -1000000;
    if (mo === 3) return -160;
    if (mo === 2) return -16;
    if (mo === 1) return -1;
    return 0;
  }
  var NODES = 0, LIMIT = 150000;
  function minimax(g, depth, alpha, beta, turn, p) {
    NODES++;
    var w = winAt(g, p); if (w) return 900000 + depth * 10;
    var w2 = winAt(g, 3 - p); if (w2) return -900000 - depth * 10;
    if (boardFull(g)) return 0;
    if (depth <= 0 || NODES > LIMIT) return evalWin(g, p);
    var cols = [3, 2, 4, 1, 5, 0, 6];
    if (turn === p) {
      var best = -Infinity;
      for (var i = 0; i < 7; i++) {
        var c = cols[i], r = dropRow(g, c); if (r < 0) continue;
        g[r * C + c] = p;
        var v = minimax(g, depth - 1, alpha, beta, 3 - p, p);
        g[r * C + c] = 0;
        if (v > best) best = v;
        if (best > alpha) alpha = best;
        if (alpha >= beta) break;
      }
      return best === -Infinity ? evalWin(g, p) : best;
    }
    var worst = Infinity;
    for (var j = 0; j < 7; j++) {
      var c2 = cols[j], r2 = dropRow(g, c2); if (r2 < 0) continue;
      g[r2 * C + c2] = 3 - p;
      var v2 = minimax(g, depth - 1, alpha, beta, p, p);
      g[r2 * C + c2] = 0;
      if (v2 < worst) worst = v2;
      if (worst < beta) beta = worst;
      if (alpha >= beta) break;
    }
    return worst === Infinity ? evalWin(g, p) : worst;
  }
  function aiMove(st, stage, rnd) {
    var cfg = STAGES[stage], g = st.g.slice();
    var legal = []; for (var c = 0; c < C; c++) if (dropRow(g, c) >= 0) legal.push(c);
    if (!legal.length) return -1;
    var rr = rnd || Math.random;
    if (cfg.err > 0 && rr() < cfg.err) return legal[Math.floor(rr() * legal.length)];
    NODES = 0; LIMIT = cfg.d >= 5 ? 90000 : 150000;
    var best = legal[0], bestV = -Infinity;
    for (var i = 0; i < legal.length; i++) {
      var col = legal[i], r = dropRow(g, col);
      g[r * C + col] = 2;
      var v = minimax(g, cfg.d - 1, -Infinity, Infinity, 1, 2);
      g[r * C + col] = 0;
      v += (3 - Math.abs(col - 3)) * 0.5;
      
      v += (rr() - 0.5) * 0.15;
      if (v > bestV) { bestV = v; best = col; }
    }
    return best;
  }

  KP.logic = KP.logic || {};
  KP.logic.connect4 = { STAGES: STAGES, COLS: C, ROWS: R, init: init, drop: drop, winAt: winAt, boardFull: boardFull, isDeadBoard: isDeadBoard, aiMove: aiMove, dropRow: dropRow };

  KP.register('connect4', {
    titleKey: 'g_connect4',
    stages: STAGES,
    render: function (root, ctx) {
      /* 2026-12-25 RB-P3-02 — 이 판의 세션 토큰. onCleanup 이 타이머 전부 해제 + 세션 무효화 */
      var __sess = ++__kpSess, __alive = true, __tids = [];
      function __t(fn, ms) { var id = setTimeout(function () { if (!__alive || __sess !== __kpSess) return; fn(); }, ms); __tids.push(id); return id; }
      if (ctx.onCleanup) ctx.onCleanup(function () { __alive = false; for (var i = 0; i < __tids.length; i++) clearTimeout(__tids[i]); __tids.length = 0; });
      var D = ctx.duel || null;
      var big = !!(window.KP.room && KP.room.bigFor && KP.room.bigFor('connect4'));
      var sIdx = big ? 15 : ctx.stage;
      var st = init();
      var rnd = KP.rng(17200 + ctx.stage * 41);
      var over = false, busy = false, turn = 1, mySeat = D ? D.seat : 1, applied = D ? (D.moves || []).length : 0;
      var lvName = D ? KP.t('duelNote') : (KP.stageLabel('connect4', ctx.stage) || '');
      KP.logic.connect4.live = st;
      function deadDrawMsg() { return DEAD_DRAW_SUB[KP.lang] || DEAD_DRAW_SUB.en; }
      var status = KP.h('div', { class: 'statusbar', 'data-c4-status': '1', 'aria-live': 'polite' });
      var gridEl = KP.h('div', { class: 'c4board' });
      gridEl.style.gridTemplateColumns = 'repeat(' + C + ', 1fr)';
      var cells = [];
      for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
        var b = KP.h('button', { class: 'c4cell', type: 'button', 'data-r': String(r), 'data-c': String(c), 'aria-label': 'col ' + (c + 1) });
        b.addEventListener('click', (function (cc) { return function () { onCol(cc); }; })(c));
        gridEl.appendChild(b); cells.push(b);
      }
      var ctrls = KP.h('div', { class: 'ctrls' }, [KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })]);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(gridEl); root.appendChild(ctrls); root.appendChild(holder);

      function paint() {
        for (var i = 0; i < C * R; i++) {
          var v = st.g[i], el = cells[i];
          el.innerHTML = v === 1 ? '<span class="c4disc c4disc--p"></span>' : (v === 2 ? '<span class="c4disc c4disc--a"></span>' : '');
        }
        if (!over) status.textContent = D ? (turn === mySeat ? KP.t('duelMyTurn') : KP.t('duelOppTurn')) : (busy ? KP.t('aiThinking') : KP.t('c4_status', { lv: lvName }));
      }
      function markWin(w) { w.forEach(function (i) { cells[i].classList.add('is-win'); }); }
      /* 한 수 더 두면 바로 이기는 열이 있는지(즉시 승리 위협) */
      function winBoard(g0, p) {
        for (var c = 0; c < C; c++) {
          var r = dropRow(g0, c); if (r < 0) continue;
          g0[r * C + c] = p; var w = winAt(g0, p); g0[r * C + c] = 0;
          if (w) return true;
        }
        return false;
      }
      function duelFinish(winner) {
        over = true; busy = false;
        status.textContent = winner === mySeat ? KP.t('duelYouWin') : (winner === 0 ? KP.t('duelDraw') : KP.t('duelYouLose'));
        paint();
        vc(winner === 0 ? 'me' : (winner === mySeat ? 'me' : 'opp'), winner === 0 ? 'draw' : (winner === mySeat ? 'win' : 'lose'), '', { ms: 1450 });
        D.finish(winner === 0 ? 'draw' : (winner === mySeat ? 'win' : 'loss'), {});
      }
      function onCol(c) {
        if (over || busy) return;
        if (D) {
          if (turn !== mySeat) return;
          var mv = drop(st, c, mySeat); if (!mv) return;
          if (KP.sfx) KP.sfx.play('stone');
          D.send({ c: c }); applied++;
          var w = winAt(st.g, mySeat);
          if (w) { markWin(w); duelFinish(mySeat); return; }
          if (boardFull(st.g)) { duelFinish(0); return; }
          if (isDeadBoard(st.g)) { duelFinish(0); return; }
          turn = 3 - mySeat; paint();
          return;
        }
        if (turn !== 1) return;
        var mv2 = drop(st, c, 1); if (!mv2) return;
        if (KP.sfx) KP.sfx.play('stone');
        paint();
        var w1 = winAt(st.g, 1);
        if (w1) { over = true; markWin(w1); status.textContent = KP.t('c4_win'); if (KP.sfx) KP.sfx.play('win'); holder.appendChild(ctx.clearStage({ title: KP.t('c4_win'), sub: KP.t('c4_winSub', { lv: lvName }), stars: '★★★' })); vc('me', 'win', '', { ms: 1500 }); return; }
        if (isDeadBoard(st.g)) { over = true; status.textContent = KP.t('c4_drawTitle'); holder.appendChild(ctx.draw({ title: KP.t('c4_drawTitle'), sub: deadDrawMsg() })); vc('me', 'draw', '', { ms: 1400 }); return; }
        if (winBoard(st.g, 1)) vc('me', 'oneaway', '', { ms: 1250 });
        turn = 2; busy = true; status.textContent = KP.t('aiThinking');
        __t(aiTurn, 700);
      }
      function aiTurn() {
        if (over) return;
        var col = aiMove(st, sIdx, rnd);
        if (col >= 0) { drop(st, col, 2); if (KP.sfx) KP.sfx.play('stone'); }
        turn = 1; busy = false; paint(); check();
      }
      function check() {
        var w1 = winAt(st.g, 1); if (w1) { over = true; markWin(w1); status.textContent = KP.t('c4_win'); if (KP.sfx) KP.sfx.play('win'); holder.appendChild(ctx.clearStage({ title: KP.t('c4_win'), sub: KP.t('c4_winSub', { lv: lvName }), stars: '★★★' })); vc('me', 'win', '', { ms: 1500 }); return; }
        var w2 = winAt(st.g, 2); if (w2) { over = true; markWin(w2); status.textContent = KP.t('loseTitle'); holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('c4_loseSub') })); vc('opp', 'lose', '', { ms: 1500 }); return; }
        if (boardFull(st.g)) { over = true; status.textContent = KP.t('c4_drawTitle'); holder.appendChild(ctx.draw({ title: KP.t('c4_drawTitle'), sub: KP.t('c4_drawSub') })); vc('me', 'draw', '', { ms: 1400 }); return; }
        if (isDeadBoard(st.g)) { over = true; status.textContent = KP.t('c4_drawTitle'); holder.appendChild(ctx.draw({ title: KP.t('c4_drawTitle'), sub: deadDrawMsg() })); vc('me', 'draw', '', { ms: 1400 }); return; }
        if (winBoard(st.g, 2)) vc('opp', 'threat', '', { ms: 1350 });
      }
      if (D) {
        function replay(moves, sound) {
          if (over || !__alive) return;
          while (applied < moves.length) {
            var mv = moves[applied] && moves[applied].m;
            if (!mv || !Number.isInteger(mv.c) || mv.c < 0 || mv.c >= C || !drop(st, mv.c, turn)) return;
            applied++;
            if (sound && KP.sfx) KP.sfx.play('stone');
            var w = winAt(st.g, turn);
            if (w) { markWin(w); duelFinish(turn); return; }
            if (boardFull(st.g)) { duelFinish(0); return; }
            if (isDeadBoard(st.g)) { duelFinish(0); return; }
            turn = 3 - turn;
          }
          paint();
        }
        applied = 0;
        replay(D.moves || [], false);
        if (!over) D.watch(function (moves) { replay(moves, true); });
      }
      paint();
    }
  });
})();


;/* slide15.js */
/* GAMEOK 4탄 — 슬라이딩 15퍼즐 (3×3 → 4×4 → 5×5 · 해법 가능 시드 보장 · 15단계) 2026-12-21
   풀이 상태에서 합법 이동만으로 섞기 때문에 모든 배치는 언제나 풀이 가능합니다. */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGES = [
    { n: 3, m: 8 }, { n: 3, m: 14 }, { n: 3, m: 22 }, { n: 3, m: 32 }, { n: 3, m: 48 },
    { n: 4, m: 30 }, { n: 4, m: 50 }, { n: 4, m: 80 }, { n: 4, m: 120 }, { n: 4, m: 160 },
    { n: 4, m: 220 }, { n: 4, m: 300 }, { n: 4, m: 400 },
    { n: 5, m: 220 }, { n: 5, m: 420 }
  ];
  function neighbors(i, n) {
    var r = Math.floor(i / n), c = i % n, o = [];
    if (r > 0) o.push(i - n); if (r < n - 1) o.push(i + n);
    if (c > 0) o.push(i - 1); if (c < n - 1) o.push(i + 1);
    return o;
  }
  function solvedArr(n) { var a = []; for (var i = 1; i < n * n; i++) a.push(i); a.push(0); return a; }
  function isSolved(a) { var n = Math.round(Math.sqrt(a.length)); for (var i = 0; i < n * n - 1; i++) if (a[i] !== i + 1) return false; return a[n * n - 1] === 0; }
  function applyMove(a, idx, n) {
    var z = a.indexOf(0);
    if (neighbors(z, n).indexOf(idx) < 0) return false;
    a[z] = a[idx]; a[idx] = 0; return true;
  }
  function make(stage, seed) {
    var cfg = STAGES[stage] || STAGES[0], n = cfg.n;
    var rnd = KP.rng(seed || (19600 + stage * 53));
    var a = solvedArr(n), z = a.length - 1, prev = -1;
    for (var k = 0; k < cfg.m; k++) {
      var nb = neighbors(z, n).filter(function (x) { return x !== prev; });
      var pick = nb[Math.floor(rnd() * nb.length)];
      prev = z; a[z] = a[pick]; a[pick] = 0; z = pick;
    }
    if (isSolved(a)) { /* 우연히 풀린 상태면 한 번 더 */ var p2 = neighbors(z, n)[0]; a[z] = a[p2]; a[p2] = 0; }
    return a;
  }
  /* 3×3 BFS 최단 풀이 (테스트·힌트용) */
  function solveBFS(a0, n) {
    if (n > 3) return null;
    var key = function (a) { return a.join(','); };
    var start = key(a0), goalKey = key(solvedArr(n));
    if (start === goalKey) return [];
    var q = [a0.slice()], prevMap = {}; prevMap[start] = null;
    var head = 0, nodes = 0;
    while (head < q.length && nodes++ < 400000) {
      var cur = q[head++], ck = key(cur), z = cur.indexOf(0);
      if (ck === goalKey) break;
      var nb = neighbors(z, n);
      for (var i = 0; i < nb.length; i++) {
        var nxt = cur.slice(); nxt[z] = nxt[nb[i]]; nxt[nb[i]] = 0;
        var nk = key(nxt);
        if (prevMap[nk] === undefined) { prevMap[nk] = { from: ck, tile: nb[i] }; q.push(nxt); }
      }
    }
    var out = [], k2 = goalKey;
    if (prevMap[k2] === undefined) return null;
    while (prevMap[k2]) { out.unshift(prevMap[k2].tile); k2 = prevMap[k2].from; }
    return out;
  }
  KP.logic = KP.logic || {};
  KP.logic.slide15 = { STAGES: STAGES, make: make, neighbors: neighbors, applyMove: applyMove, isSolved: isSolved, solvedArr: solvedArr, solveBFS: solveBFS };

  KP.register('slide15', {
    titleKey: 'g_slide15',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], n = cfg.n;
      var a = make(ctx.stage, 19600 + ctx.stage * 53);
      var moves = 0, over = false;
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      var gridEl = KP.h('div', { class: 'slgrid slgrid--' + n });
      gridEl.style.gridTemplateColumns = 'repeat(' + n + ', 1fr)';
      var cells = [];
      for (var i = 0; i < n * n; i++) {
        var b = KP.h('button', { class: 'slcell', type: 'button', 'data-idx': String(i) });
        b.addEventListener('click', (function (ii) { return function () { onCell(ii); }; })(i));
        gridEl.appendChild(b); cells.push(b);
      }
      var ctrls = KP.h('div', { class: 'ctrls' }, [KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })]);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(gridEl); root.appendChild(ctrls); root.appendChild(holder);

      function paint() {
        for (var k = 0; k < n * n; k++) {
          var v = a[k], el = cells[k];
          el.textContent = v ? String(v) : '';
          el.classList.toggle('is-blank', !v);
          el.classList.toggle('is-ok', v === k + 1);
        }
        status.textContent = KP.t('sl_status', { n: n }) + ' · ' + KP.t('sl_moves', { n: moves });
      }
      function onCell(idx) {
        if (over) return;
        if (!applyMove(a, idx, n)) return;
        moves++;
        if (KP.sfx) KP.sfx.play('tile');
        paint();
        if (isSolved(a)) {
          over = true;
          status.textContent = KP.t('sl_win');
          if (KP.sfx) KP.sfx.play('win');
          holder.appendChild(ctx.clearStage({ title: KP.t('sl_win'), sub: KP.t('sl_winSub', { n: moves }), stars: '★★★' }));
        }
      }
      paint();
    }
  });
})();


;/* bulls.js */
/* GAMEOK 4탄 — 숫자 야구 / 불스 앤 카우 (3자리→4자리→5자리 · 힌트 · 15단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGES = [
    { len: 3, tries: 9, hints: 2 }, { len: 3, tries: 8, hints: 2 }, { len: 3, tries: 8, hints: 1 }, { len: 3, tries: 7, hints: 1 }, { len: 3, tries: 7, hints: 1 },
    { len: 4, tries: 10, hints: 1 }, { len: 4, tries: 9, hints: 1 }, { len: 4, tries: 9, hints: 1 }, { len: 4, tries: 8, hints: 1 }, { len: 4, tries: 8, hints: 0 },
    { len: 4, tries: 7, hints: 0 }, { len: 4, tries: 7, hints: 0 }, { len: 4, tries: 6, hints: 0 },
    { len: 5, tries: 10, hints: 0 }, { len: 5, tries: 9, hints: 0 }
  ];
  function secret(stage, seed) {
    var cfg = STAGES[stage] || STAGES[0];
    var rnd = KP.rng(seed || (21700 + stage * 37));
    var digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    KP.shuffle(digits, rnd);
    return digits.slice(0, cfg.len);
  }
  function judge(sec, guess) {
    var s = 0, b = 0;
    for (var i = 0; i < sec.length; i++) {
      if (sec[i] === guess[i]) s++;
      else if (sec.indexOf(guess[i]) >= 0) b++;
    }
    return { s: s, b: b, out: s === 0 && b === 0 };
  }
  KP.logic = KP.logic || {};
  KP.logic.bulls = { STAGES: STAGES, secret: secret, judge: judge };

  KP.register('bulls', {
    titleKey: 'g_bulls',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], L = cfg.len;
      var sec = secret(ctx.stage, 21700 + ctx.stage * 37);
      var entry = [], tries = cfg.tries, hintsLeft = cfg.hints, over = false, revealed = {}, streak = 0;
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      var disp = KP.h('div', { class: 'bldisp' });
      var hist = KP.h('div', { class: 'blhist' });
      var pad = KP.h('div', { class: 'blpad' });
      for (var d = 1; d <= 9; d++) pad.appendChild(numBtn(d));
      pad.appendChild(numBtn(0));
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-bl-erase': '1', onclick: erase, text: KP.t('bl_erase') }),
        KP.h('button', { class: 'btn btn--primary btn--sm', type: 'button', 'data-bl-submit': '1', onclick: submit, text: KP.t('bl_submit') }),
        KP.h('button', { class: 'btn btn--gold btn--sm', type: 'button', 'data-bl-hint': '1', onclick: useHint, text: KP.t('hint') + (cfg.hints ? ' ' + cfg.hints : '') }),
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      var holder = KP.h('div');
      root.appendChild(status);
      var wrap = KP.h('div', { class: 'blwrap' }, [disp, pad, ctrls, hist, holder]);
      root.appendChild(wrap);

      function numBtn(d) {
        return KP.h('button', { class: 'blnum', type: 'button', 'data-bl-num': String(d), onclick: function () { onDigit(d); } }, String(d));
      }
      function paint() {
        KP.clear(disp);
        for (var i = 0; i < L; i++) {
          var ch = entry[i] != null ? String(entry[i]) : (revealed[i] != null ? String(revealed[i]) : '·');
          disp.appendChild(KP.h('span', { class: 'bldisp__cell' + (entry[i] != null ? ' is-on' : '') + (entry[i] == null && revealed[i] != null ? ' is-rev' : ''), text: ch }));
        }
        status.textContent = KP.t('bl_status', { n: L, t: tries });
      }
      function onDigit(d) {
        if (over || entry.length >= L) return;
        if (entry.indexOf(d) >= 0) { ctx.toast(KP.t('bl_dup')); if (KP.sfx) KP.sfx.play('bad'); return; }
        entry.push(d); if (KP.sfx) KP.sfx.play('key'); paint();
        try { var last = disp.lastElementChild; if (last) { last.classList.remove('is-pop'); void last.offsetWidth; last.classList.add('is-pop'); } } catch (e) {}
      }
      function erase() { if (over) return; if (entry.length) { entry.pop(); if (KP.sfx) KP.sfx.play('paper'); } paint(); }
      function submit() {
        if (over) return;
        if (entry.length < L) { ctx.toast(KP.t('bl_need', { n: L })); if (KP.sfx) KP.sfx.play('bad'); return; }
        var g = entry.slice(), j = judge(sec, g);
        tries--;
        var resTxt = j.s === L ? KP.t('bl_win') : (j.out ? KP.t('bl_out') : KP.t('bl_sb', { s: j.s, b: j.b }));
        var row = KP.h('div', { class: 'blhist__row' + (j.s === L ? ' is-win' : (j.out ? ' is-out' : ' is-strike')) + (j.s === L ? '' : ''), 'data-bl-res': j.s + 'S' + j.b + 'B' }, [
          KP.h('b', { text: g.join(' ') }), KP.h('span', { text: '→ ' }),
          KP.h('span', { text: j.out ? KP.t('bl_out') : KP.t('bl_sb', { s: j.s, b: j.b }) })
        ]);
        hist.insertBefore(row, hist.firstChild);
        entry = [];
        try { disp.classList.remove('is-pop'); void disp.offsetWidth; disp.classList.add('is-pop'); } catch (e0) {}
        if (j.s === L) {
          over = true; paint();
          wrap.classList.add('is-win');
          status.textContent = KP.t('bl_win');
          if (KP.sfx) KP.sfx.play('win');
          holder.appendChild(ctx.clearStage({ title: KP.t('bl_win'), sub: KP.t('bl_winSub', { n: sec.join(''), t: cfg.tries - tries }), stars: '★★★' }));
          return;
        }
        if (j.out) {
          streak = 0;
          if (KP.sfx) KP.sfx.play('bad');
          wrap.classList.remove('is-shake'); void wrap.offsetWidth; wrap.classList.add('is-shake');
        } else {
          streak++;
          if (KP.sfx) KP.sfx.play(streak >= 2 ? 'combo' : 'tile');
          if (KP.act && KP.act.show) KP.act.show('⚾', j.s + 'S ' + j.b + 'B', { ms: 950, sub: streak >= 2 ? '🔥 ×' + streak : '' });
        }
        if (tries <= 0) {
          over = true; paint();
          status.textContent = KP.t('loseTitle');
          if (KP.sfx) KP.sfx.play('lose');
          holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('bl_loseSub', { n: sec.join('') }) }));
          return;
        }
        paint();
      }
      function useHint() {
        if (over) return;
        if (hintsLeft <= 0) { ctx.toast(KP.t('hint') + ' 0'); return; }
        var cand = []; for (var i = 0; i < L; i++) if (revealed[i] == null) cand.push(i);
        if (!cand.length) return;
        var pos = cand[Math.floor(KP.rng(900 + ctx.stage * 7 + hintsLeft)() * cand.length)];
        revealed[pos] = sec[pos]; hintsLeft--;
        ctx.toast(KP.t('bl_hint', { p: pos + 1, d: sec[pos] }));
        if (KP.sfx) KP.sfx.play('ok');
        paint();
      }
      paint();
    }
  });
})();


;/* pipes.js */
/* GAMEOK 4탄 — 파이프 연결 (5×5 → 8×8 · 회전 연결 · 유일 해법 검증 · 16단계) 2026-12-21
   해법 구조: 격자를 한 붓 그리기(해밀턴 경로)로 이은 파이프 트리 → 각 칸의 연결 방향이 해법.
   유일해 검증: CSP(전파 + 백트래킹)로 해법 수를 세어 정확히 1개인 배치만 출제한다. */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGES = [5, 5, 5, 5, 6, 6, 6, 6, 7, 7, 7, 7, 8, 8, 8, 8].map(function (n, i) { return { n: n }; });
  var N = 1, E = 2, S = 4, W = 8;          /* 비트: 북·동·남·서 */
  var OPP = { 1: 4, 4: 1, 2: 8, 8: 2 };
  var DR = { 1: [-1, 0], 2: [0, 1], 4: [1, 0], 8: [0, -1] };
  function rotMask(mask, r) {
    var m = mask; for (var k = 0; k < ((r % 4) + 4) % 4; k++) m = ((m << 1) | (m >> 3)) & 15;
    return m;
  }
  function bits(mask) { var o = []; if (mask & N) o.push(N); if (mask & E) o.push(E); if (mask & S) o.push(S); if (mask & W) o.push(W); return o; }

  /* 해밀턴 경로 (무작위 DFS + Warnsdorff; 실패 시 지그재그 스네이크) */
  function hamilton(n, seed) {
    var total = n * n, rnd = KP.rng(seed * 7 + 13);
    var occupied = new Array(total); for (var i = 0; i < total; i++) occupied[i] = false;
    var path = [], steps = 0, cap = 60000;
    var starts = [];
    for (var s = 0; s < total; s++) { var r = Math.floor(s / n), c = s % n; if ((r + c) % 2 === (n % 2 === 1 ? 0 : rnd() < 0.5 ? 0 : 1)) starts.push(s); }
    if (!starts.length) starts = [0];
    KP.shuffle(starts, rnd);
    function deg(idx) {
      var r = Math.floor(idx / n), c = idx % n, d = 0;
      if (r > 0 && !occupied[idx - n]) d++; if (r < n - 1 && !occupied[idx + n]) d++;
      if (c > 0 && !occupied[idx - 1]) d++; if (c < n - 1 && !occupied[idx + 1]) d++;
      return d;
    }
    function dfs(idx) {
      if (steps++ > cap) return false;
      path.push(idx); occupied[idx] = true;
      if (path.length === total) return true;
      var r = Math.floor(idx / n), c = idx % n, nbs = [];
      [[-1, 0], [0, 1], [1, 0], [0, -1]].forEach(function (d) {
        var rr = r + d[0], cc = c + d[1];
        if (rr < 0 || rr >= n || cc < 0 || cc >= n) return;
        var q = rr * n + cc; if (occupied[q]) return;
        nbs.push({ q: q, d: deg(q) + rnd() * 0.6 });
      });
      nbs.sort(function (a, b) { return a.d - b.d; });
      for (var k = 0; k < nbs.length; k++) { if (dfs(nbs[k].q)) return true; }
      path.pop(); occupied[idx] = false; return false;
    }
    for (var t = 0; t < starts.length; t++) { if (dfs(starts[t])) return path; steps = 0; path = []; for (var j = 0; j < total; j++) occupied[j] = false; }
    /* 스네이크(언제나 성공) */
    var sn = [];
    for (var r2 = 0; r2 < n; r2++) {
      if (r2 % 2 === 0) for (var c2 = 0; c2 < n; c2++) sn.push(r2 * n + c2);
      else for (var c3 = n - 1; c3 >= 0; c3--) sn.push(r2 * n + c3);
    }
    return sn;
  }
  function masksFromPath(path, n) {
    var masks = new Array(n * n); for (var i = 0; i < n * n; i++) masks[i] = 0;
    for (var k = 0; k < path.length; k++) {
      var idx = path[k], r = Math.floor(idx / n), c = idx % n;
      if (k > 0) {
        var p = path[k - 1], pr = Math.floor(p / n), pc = p % n;
        if (pr === r - 1) masks[idx] |= N; else if (pr === r + 1) masks[idx] |= S; else if (pc === c - 1) masks[idx] |= W; else masks[idx] |= E;
      }
      if (k < path.length - 1) {
        var q = path[k + 1], qr = Math.floor(q / n), qc = q % n;
        if (qr === r - 1) masks[idx] |= N; else if (qr === r + 1) masks[idx] |= S; else if (qc === c - 1) masks[idx] |= W; else masks[idx] |= E;
      }
    }
    return masks;
  }
  function boundaryOk(mask, r, c, n) {
    if (r === 0 && (mask & N)) return false;
    if (r === n - 1 && (mask & S)) return false;
    if (c === 0 && (mask & W)) return false;
    if (c === n - 1 && (mask & E)) return false;
    return true;
  }
  /* 유일해 개수(상한 limit) — 전파 + 백트래킹 */
  function countSolutions(masks, n, limit) {
    var total = n * n, dom = [];
    for (var i = 0; i < total; i++) {
      var r = Math.floor(i / n), c = i % n, opts = [], seen = {};
      for (var k = 0; k < 4; k++) {
        var m = rotMask(masks[i], k);
        if (!boundaryOk(m, r, c, n)) continue;
        if (seen[m]) continue; seen[m] = 1; opts.push(m);
      }
      if (!opts.length) return 0;
      dom.push(opts);
    }
    var assign = new Array(total); for (var a = 0; a < total; a++) assign[a] = -1;
    var count = 0, nodes = 0;
    function consistent(idx, m) {
      var r = Math.floor(idx / n), c = idx % n;
      if (r > 0 && assign[idx - n] >= 0 && !!(m & N) !== !!(assign[idx - n] & S)) return false;
      if (r < n - 1 && assign[idx + n] >= 0 && !!(m & S) !== !!(assign[idx + n] & N)) return false;
      if (c > 0 && assign[idx - 1] >= 0 && !!(m & W) !== !!(assign[idx - 1] & E)) return false;
      if (c < n - 1 && assign[idx + 1] >= 0 && !!(m & E) !== !!(assign[idx + 1] & W)) return false;
      return true;
    }
    function rec() {
      if (count >= limit || nodes++ > 400000) return;
      /* 미할당 칸 중 후보가 가장 적은 칸 선택 */
      var pick = -1, best = 99;
      for (var i = 0; i < total; i++) {
        if (assign[i] >= 0) continue;
        var cnt = 0;
        for (var j = 0; j < dom[i].length; j++) if (consistent(i, dom[i][j])) cnt++;
        if (cnt === 0) return;
        if (cnt < best) { best = cnt; pick = i; if (cnt === 1) break; }
      }
      if (pick < 0) { count++; return; }
      for (var k = 0; k < dom[pick].length; k++) {
        var m = dom[pick][k];
        if (!consistent(pick, m)) continue;
        assign[pick] = m;
        rec();
        assign[pick] = -1;
        if (count >= limit) return;
      }
    }
    rec();
    return count;
  }
  function make(stage, seed) {
    var cfg = STAGES[stage] || STAGES[0], n = cfg.n;
    var baseSeed = seed || (24100 + stage * 61);
    var fallback = null;
    for (var att = 0; att < 30; att++) {
      var s = baseSeed + att * 977;
      var path = hamilton(n, s);
      var masks = masksFromPath(path, n);
      var cnt = countSolutions(masks, n, 2);
      if (cnt === 1) {
        var rnd = KP.rng(s + 3), rot = [];
        for (var i = 0; i < n * n; i++) rot.push(Math.floor(rnd() * 4));
        if (rot.every(function (x) { return x === 0; })) rot[0] = 1;
        return { n: n, masks: masks, rot: rot, source: path[0], solution: rot.map(function () { return 0; }), unique: true };
      }
      if (cnt >= 1 && !fallback) fallback = { n: n, masks: masks, rot: masks.map(function () { return 0; }), source: path[0], unique: false };
    }
    if (fallback) {
      var rnd2 = KP.rng(baseSeed + 5);
      fallback.rot = []; for (var j = 0; j < n * n; j++) fallback.rot.push(Math.floor(rnd2() * 4));
      return fallback;
    }
    var path0 = hamilton(n, baseSeed);
    var m0 = masksFromPath(path0, n);
    var r3 = KP.rng(baseSeed + 9), rot0 = [];
    for (var q = 0; q < n * n; q++) rot0.push(Math.floor(r3() * 4));
    return { n: n, masks: m0, rot: rot0, source: path0[0], unique: false };
  }
  function curMasks(st) { return st.masks.map(function (m, i) { return rotMask(m, st.rot[i]); }); }
  function isSolved(st) {
    var n = st.n, cm = curMasks(st);
    for (var i = 0; i < n * n; i++) {
      var r = Math.floor(i / n), c = i % n, m = cm[i];
      if (!boundaryOk(m, r, c, n)) return false;
      if (r > 0 && !!(m & N) !== !!(cm[i - n] & S)) return false;
      if (r < n - 1 && !!(m & S) !== !!(cm[i + n] & N)) return false;
      if (c > 0 && !!(m & W) !== !!(cm[i - 1] & E)) return false;
      if (c < n - 1 && !!(m & E) !== !!(cm[i + 1] & W)) return false;
    }
    return true;
  }
  function pipeSvg(mask, isSource) {
    var s = '<svg viewBox="0 0 100 100" class="pipe-svg" aria-hidden="true">';
    s += '<rect x="3" y="3" width="94" height="94" rx="14" fill="#E8F4EC" stroke="#9FC9B4" stroke-width="3"/>';
    var arms = '';
    bits(mask).forEach(function (b) {
      var d = DR[b];
      arms += '<line x1="50" y1="50" x2="' + (50 + d[1] * 50) + '" y2="' + (50 + d[0] * 50) + '" stroke="#2B6E55" stroke-width="30" stroke-linecap="round"/>';
      arms += '<line x1="50" y1="50" x2="' + (50 + d[1] * 50) + '" y2="' + (50 + d[0] * 50) + '" stroke="#6FD3F2" stroke-width="17" stroke-linecap="round"/>';
    });
    s += arms + '<circle cx="50" cy="50" r="20" fill="#2B6E55"/><circle cx="50" cy="50" r="12" fill="#6FD3F2"/>';
    if (isSource) s += '<circle cx="50" cy="50" r="6" fill="#1E5FA8"/>';
    return s + '</svg>';
  }

  KP.logic = KP.logic || {};
  KP.logic.pipes = { STAGES: STAGES, make: make, rotMask: rotMask, countSolutions: countSolutions, isSolved: isSolved, curMasks: curMasks };

  KP.register('pipes', {
    titleKey: 'g_pipes',
    stages: STAGES,
    render: function (root, ctx) {
      var st = make(ctx.stage, 24100 + ctx.stage * 61);
      var n = st.n, over = false, turns = 0;
      KP.logic.pipes.live = st;
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite', text: KP.t('pp_status', { n: n }) });
      var gridEl = KP.h('div', { class: 'pipwrap' });
      gridEl.style.gridTemplateColumns = 'repeat(' + n + ', 1fr)';
      var cells = [];
      for (var i = 0; i < n * n; i++) {
        var b = KP.h('button', { class: 'piptile', type: 'button', 'data-idx': String(i), 'aria-label': String(i + 1) });
        b.addEventListener('click', (function (ii) { return function () { onTile(ii); }; })(i));
        gridEl.appendChild(b); cells.push(b);
      }
      var ctrls = KP.h('div', { class: 'ctrls' }, [KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })]);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(gridEl); root.appendChild(ctrls); root.appendChild(holder);

      function paint() {
        var cm = KP.logic.pipes.curMasks(st);
        for (var k = 0; k < n * n; k++) {
          cells[k].innerHTML = pipeSvg(cm[k], k === st.source);
        }
      }
      function onTile(idx) {
        if (over) return;
        st.rot[idx] = (st.rot[idx] + 1) % 4;
        turns++;
        if (KP.sfx) KP.sfx.play('tile');
        paint();
        if (isSolved(st)) {
          over = true;
          status.textContent = KP.t('pp_win');
          if (KP.sfx) KP.sfx.play('win');
          holder.appendChild(ctx.clearStage({ title: KP.t('pp_win'), sub: KP.t('pp_winSub', { n: n, m: turns }), stars: '★★★' }));
        }
      }
      paint();
    }
  });
})();


;/* flow.js */
/* GAMEOK 4탄 — 컬러 플로우 / 넘버링크 (5×5 → 8×8 · 모든 칸 채우기 · 16단계) 2026-12-21
   해법 구조: 격자를 한 붓 그리기(해밀턴 경로)로 채운 뒤 k개 구간으로 잘라 각 색의 끈을 만든다.
   → 모든 칸을 정확히 채우는 해법이 언제나 존재한다. */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGES = [
    { n: 5, k: 3 }, { n: 5, k: 3 }, { n: 5, k: 4 }, { n: 5, k: 4 },
    { n: 6, k: 4 }, { n: 6, k: 4 }, { n: 6, k: 5 }, { n: 6, k: 5 },
    { n: 7, k: 5 }, { n: 7, k: 5 }, { n: 7, k: 5 }, { n: 7, k: 6 },
    { n: 8, k: 6 }, { n: 8, k: 6 }, { n: 8, k: 6 }, { n: 8, k: 6 }
  ];
  var COLORS = ['#E23B3B', '#2E7BE2', '#26A65B', '#F2A81D', '#9B4FD1', '#12A8B8'];
  function hamilton(n, seed) {
    var total = n * n, rnd = KP.rng(seed * 11 + 7);
    var occ = new Array(total); for (var i = 0; i < total; i++) occ[i] = false;
    var path = [], steps = 0, cap = 40000;
    function deg(idx) {
      var r = Math.floor(idx / n), c = idx % n, d = 0;
      if (r > 0 && !occ[idx - n]) d++; if (r < n - 1 && !occ[idx + n]) d++;
      if (c > 0 && !occ[idx - 1]) d++; if (c < n - 1 && !occ[idx + 1]) d++;
      return d;
    }
    function dfs(idx) {
      if (steps++ > cap) return false;
      path.push(idx); occ[idx] = true;
      if (path.length === total) return true;
      var r = Math.floor(idx / n), c = idx % n, nbs = [];
      [[-1, 0], [0, 1], [1, 0], [0, -1]].forEach(function (d) {
        var rr = r + d[0], cc = c + d[1];
        if (rr < 0 || rr >= n || cc < 0 || cc >= n) return;
        var q = rr * n + cc; if (occ[q]) return;
        nbs.push({ q: q, d: deg(q) + rnd() * 0.6 });
      });
      nbs.sort(function (a, b) { return a.d - b.d; });
      for (var k = 0; k < nbs.length; k++) if (dfs(nbs[k].q)) return true;
      path.pop(); occ[idx] = false; return false;
    }
    var starts = []; for (var s = 0; s < total; s++) starts.push(s);
    KP.shuffle(starts, rnd);
    for (var t = 0; t < Math.min(starts.length, 40); t++) { if (dfs(starts[t])) return path; steps = 0; path = []; for (var j = 0; j < total; j++) occ[j] = false; }
    var sn = [];
    for (var r2 = 0; r2 < n; r2++) { if (r2 % 2 === 0) for (var c2 = 0; c2 < n; c2++) sn.push(r2 * n + c2); else for (var c3 = n - 1; c3 >= 0; c3--) sn.push(r2 * n + c3); }
    return sn;
  }
  function make(stage, seed) {
    var cfg = STAGES[stage] || STAGES[0], n = cfg.n, k = cfg.k;
    var s = seed || (26300 + stage * 71);
    var rnd = KP.rng(s);
    var path = hamilton(n, s);
    /* k개 구간으로 자르기: 자르는 위치는 겹치지 않게, 각 구간 길이 ≥ 2 */
    var cuts = [];
    for (var c = 1; c < k; c++) cuts.push(c);
    /* 무작위로 자르되 최소 길이 보장: 각 구간 길이 ≥ 2 → 전체 n² ≥ 2k (항상 참) */
    var maxStart = n * n - 2 * (k - cuts.length);
    var lens = [], remaining = n * n;
    for (var i = 0; i < k - 1; i++) {
      var lo = 2, hi = remaining - 2 * (k - 1 - i);
      var len = lo + Math.floor(rnd() * (hi - lo + 1));
      lens.push(len); remaining -= len;
    }
    lens.push(remaining);
    var segs = [], pos = 0;
    for (var j = 0; j < k; j++) {
      var seg = path.slice(pos, pos + lens[j]); pos += lens[j];
      segs.push(seg);
    }
    return { n: n, k: k, segs: segs, colors: COLORS.slice(0, k) };
  }
  KP.logic = KP.logic || {};
  KP.logic.flow = { STAGES: STAGES, COLORS: COLORS, make: make };

  KP.register('flow', {
    titleKey: 'g_flow',
    stages: STAGES,
    render: function (root, ctx) {
      var pz = make(ctx.stage, 26300 + ctx.stage * 71);
      var n = pz.n, k = pz.k, total = n * n;
      var ends = pz.segs.map(function (seg) { return [seg[0], seg[seg.length - 1]]; });
      var paths = ends.map(function (e) { return [e[0]]; });
      var owner = new Array(total); for (var i = 0; i < total; i++) owner[i] = -1;
      ends.forEach(function (e, ci) { owner[e[0]] = ci; owner[e[1]] = ci; });
      var active = -1, over = false;
      KP.logic.flow.live = { n: n, k: k, ends: ends, paths: paths };

      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite', text: KP.t('fl_status', { n: n, k: k }) });
      var gridEl = KP.h('div', { class: 'flgrid' });
      gridEl.style.gridTemplateColumns = 'repeat(' + n + ', 1fr)';
      var cells = [];
      for (var q = 0; q < total; q++) {
        var b = KP.h('button', { class: 'flcell', type: 'button', 'data-idx': String(q), 'aria-label': String(q + 1) });
        b.addEventListener('click', (function (ii) { return function () { onCell(ii); }; })(q));
        gridEl.appendChild(b); cells.push(b);
      }
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-fl-reset': '1', onclick: resetActive, text: KP.t('fl_reset') }),
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(gridEl); root.appendChild(ctrls); root.appendChild(holder);

      function isEndpoint(idx) { for (var ci = 0; ci < k; ci++) if (ends[ci][0] === idx || ends[ci][1] === idx) return ci; return -1; }
      function rebuildOwner() {
        for (var i2 = 0; i2 < total; i2++) owner[i2] = -1;
        for (var ci = 0; ci < k; ci++) { ends[ci].forEach(function (e) { owner[e] = ci; }); paths[ci].forEach(function (c) { owner[c] = ci; }); }
      }
      function paint() {
        rebuildOwner();
        for (var i3 = 0; i3 < total; i3++) {
          var el = cells[i3], o = owner[i3], ep = isEndpoint(i3);
          el.className = 'flcell' + (o >= 0 ? ' fl--' + o : '') + (ep >= 0 ? ' is-end' : '') + (active === o && active >= 0 ? ' is-act' : '');
          el.innerHTML = ep >= 0 ? '<i class="fldot"></i>' : (o >= 0 ? '<i class="fldot fldot--sm"></i>' : '');
          if (o >= 0) el.style.setProperty('--fc', pz.colors[o]);
        }
        /* 연결 완성 확인 */
        var done = true, filled = 0;
        for (var ci = 0; ci < k; ci++) {
          var pp = paths[ci];
          if (pp.length < 2 || !((pp[0] === ends[ci][0] && pp[pp.length - 1] === ends[ci][1]) || (pp[0] === ends[ci][1] && pp[pp.length - 1] === ends[ci][0]))) done = false;
        }
        for (var c2 = 0; c2 < total; c2++) if (owner[c2] >= 0) filled++;
        return done && filled === total;
      }
      function adj(a, b) {
        var ra = Math.floor(a / n), ca = a % n, rb = Math.floor(b / n), cb = b % n;
        return Math.abs(ra - rb) + Math.abs(ca - cb) === 1;
      }
      function resetActive() {
        if (active >= 0) { paths[active] = [paths[active][0]]; paint(); }
      }
      function finishIfDone() {
        if (paint()) {
          over = true;
          status.textContent = KP.t('fl_win');
          if (KP.sfx) KP.sfx.play('win');
          holder.appendChild(ctx.clearStage({ title: KP.t('fl_win'), sub: KP.t('fl_winSub', { k: k }), stars: '★★★' }));
        }
      }
      function onCell(idx) {
        if (over) return;
        var ep = isEndpoint(idx);
        if (ep >= 0) {
          var cur0 = active >= 0 ? paths[active] : null;
          if (ep === active && cur0 && cur0.length >= 1 && idx !== cur0[0] && adj(idx, cur0[cur0.length - 1])) {
            /* 같은 색의 반대쪽 끝점에 닿으면 그 색이 완성된다 */
            cur0.push(idx);
            if (KP.sfx) KP.sfx.play('tile');
            finishIfDone();
            return;
          }
          /* 끝점을 누르면 그 색을 처음부터 다시 시작 */
          active = ep;
          paths[ep] = [idx];
          if (KP.sfx) KP.sfx.play('click');
          paint(); return;
        }
        if (active < 0) { ctx.toast(KP.t('fl_tap')); return; }
        var cur = paths[active], last = cur[cur.length - 1];
        if (idx === last) return;
        if (!adj(idx, last)) { if (KP.sfx) KP.sfx.play('click'); return; }
        /* 이미 활성 색 경로에 있으면 거기서 자르기 */
        var pos = cur.indexOf(idx);
        if (pos >= 0) { paths[active] = cur.slice(0, pos + 1); paint(); return; }
        /* 다른 색 경로에 있으면 그 색을 잘라내기 */
        var ownerColor = -1;
        for (var ci = 0; ci < k; ci++) if (paths[ci].indexOf(idx) >= 0) { ownerColor = ci; break; }
        if (ownerColor >= 0) {
          var cut = paths[ownerColor].indexOf(idx);
          paths[ownerColor] = paths[ownerColor].slice(0, cut);
          if (!paths[ownerColor].length) paths[ownerColor] = [ends[ownerColor][0]];
        }
        cur.push(idx);
        if (KP.sfx) KP.sfx.play('tile');
        finishIfDone();
      }
      paint();
    }
  });
})();


;/* hanoi.js */
/* GAMEOK 4탄 — 하노이의 탑 (원판 3 → 8개 · 최소 이동 도전 · 12단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  var DISKS = [3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
  var STAGES = DISKS.map(function (n, i) {
    var mn = Math.pow(2, n) - 1;
    var lim = mn + (i % 2 === 1 ? Math.max(1, Math.floor(mn * 0.05)) : Math.max(3, Math.floor(mn * 0.25)));
    return { n: n, min: mn, lim: lim };
  });
  function solution(n, from, to, via, out) {
    out = out || []; from = from == null ? 0 : from; to = to == null ? 2 : to; via = via == null ? 1 : via;
    if (n <= 0) return out;
    solution(n - 1, from, via, to, out);
    out.push([from, to]);
    solution(n - 1, via, to, from, out);
    return out;
  }
  function init(n) {
    var p = [[], [], []];
    for (var k = n; k >= 1; k--) p[0].push(k); /* top = 마지막 원소 */
    return p;
  }
  KP.logic = KP.logic || {};
  KP.logic.hanoi = { STAGES: STAGES, solution: solution, init: init };

  KP.register('hanoi', {
    titleKey: 'g_hanoi',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], n = cfg.n;
      var pegs = init(n), moves = 0, sel = -1, over = false;
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      var board = KP.h('div', { class: 'hnpegs' });
      var pegEls = [];
      for (var p = 0; p < 3; p++) {
        var pe = KP.h('button', { class: 'hnpeg', type: 'button', 'data-peg': String(p) });
        pe.addEventListener('click', (function (pp) { return function () { onPeg(pp); }; })(p));
        board.appendChild(pe); pegEls.push(pe);
      }
      var ctrls = KP.h('div', { class: 'ctrls' }, [KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })]);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(board); root.appendChild(ctrls); root.appendChild(holder);

      function paint() {
        for (var pi = 0; pi < 3; pi++) {
          var pe = pegEls[pi]; KP.clear(pe);
          pe.classList.toggle('is-sel', sel === pi);
          var col = KP.h('div', { class: 'hndisks' });
          /* KORENART-GAME-BUGFIX-20261224 P0-1 — .hndisks 가 column-reverse 라 DOM 순서는 작은 원판부터(맨 아래→위).
             역순 루프 + column-reverse 이중 반전으로 큰 원판이 맨 위에 그려지던 것 → 정방향 루프. */
          for (var k = 0; k < pegs[pi].length; k++) {
            var d = pegs[pi][k];
            col.appendChild(KP.h('span', { class: 'hndisk hndisk--' + d, style: 'width:' + Math.round(30 + (d / n) * 66) + '%', text: '' }));
          }
          pe.appendChild(col);
          pe.appendChild(KP.h('span', { class: 'hnbase' }));
        }
        status.textContent = KP.t('hn_status', { n: n, min: cfg.min, left: Math.max(0, cfg.lim - moves) }) + ' · ' + KP.t('hn_moves', { m: moves, lim: cfg.lim });
      }
      function onPeg(p) {
        if (over) return;
        if (sel < 0) {
          if (!pegs[p].length) return;
          sel = p; if (KP.sfx) KP.sfx.play('click'); paint(); return;
        }
        if (sel === p) { sel = -1; paint(); return; }
        var from = sel, mv = pegs[from][pegs[from].length - 1];
        var dst = pegs[p][pegs[p].length - 1];
        if (dst && dst < mv) { ctx.toast(KP.t('hn_bad')); if (KP.sfx) KP.sfx.play('bad'); sel = -1; paint(); return; }
        pegs[p].push(pegs[from].pop());
        moves++; sel = -1;
        if (KP.sfx) KP.sfx.play('piece');
        paint();
        if (pegs[2].length === n) {
          over = true;
          status.textContent = KP.t('hn_win');
          if (KP.sfx) KP.sfx.play('win');
          holder.appendChild(ctx.clearStage({ title: KP.t('hn_win'), sub: KP.t('hn_winSub', { n: n, m: moves, min: cfg.min }), stars: moves <= cfg.min ? '★★★' : '★★☆' }));
          return;
        }
        if (moves >= cfg.lim) {
          over = true;
          status.textContent = KP.t('loseTitle');
          if (KP.sfx) KP.sfx.play('lose');
          holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('hn_loseSub', { min: cfg.min }) }));
        }
      }
      paint();
    }
  });
})();


;/* nonogram.js */
/* GAMEOK 4탄 — 논그램 / 네모네모 로직 (5×5 → 10×10 · 자체 도트 그림 · 유일해 검증 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  var PATTERNS = [
    /* 5×5 */
    ['..#..', '..#..', '#####', '..#..', '..#..'],                 /* 십자가 */
    ['.#.#.', '#####', '#####', '.###.', '..#..'],                 /* 하트 */
    ['..#..', '.###.', '#####', '.#.#.', '.#.#.'],                 /* 집 */
    ['..#..', '.###.', '#####', '..#..', '..#..'],                 /* 나무 */
    /* 7×7 */
    ['...#...', '..###..', '.#####.', '###.###', '...#...', '...#...', '...#...'],     /* 화살표 */
    ['..###..', '.#####.', '#######', '###.###', '.#####.', '..###..', '...#...'],     /* 물고기 */
    ['...#...', '..###..', '.#####.', '###.###', '.#####.', '..###..', '...#...'],     /* 다이아몬드 */
    ['.##.##.', '#######', '#######', '#######', '.#####.', '..###..', '...#...'],     /* 큰 하트 */
    /* 8×8 */
    ['..####..', '.#....#.', '#.#..#.#', '#......#', '#.#..#.#', '#..##..#', '.#....#.', '..####..'], /* 웃는 얼굴 */
    ['...##...', '..####..', '########', '.######.', '..####..', '..####..', '.##..##.', '.#....#.'], /* 별 */
    ['...##...', '..####..', '.##..##.', '########', '...##...', '...##...', '..####..', '.######.'], /* 소나무 */
    ['...##...', '..####..', '.######.', '########', '...#....', '..###...', '.#.#.#..', '.#...#..'], /* 집·굴뚝 */
    /* 10×10 */
    ['..##..##..', '..##..##..', '.########.', '##########', '##########', '##########', '.########.', '..######..', '...####...', '....##....'], /* 하트 */
    ['.#......#.', '##......##', '#.#....#.#', '#..####..#', '#........#', '#.#....#.#', '#..####..#', '#........#', '.#......#.', '..######..'], /* 고양이 */
    ['....##....', '..######..', '.###..###.', '####..####', '.###..###.', '..######..', '....##....', '....##....', '...####...', '..######..'], /* 꽃 */
    ['....##....', '...####...', '...####...', '..######..', '..##..##..', '.########.', '..######..', '.##.##.##.', '.#..##..#.', '#..####..#']  /* 우주선 */
  ];
  var STAGES = PATTERNS.map(function (p) { return { n: p.length }; });

  function lineClue(str) {
    var out = [], c = 0;
    for (var i = 0; i < str.length; i++) {
      if (str[i] === '#') c++;
      else if (c) { out.push(c); c = 0; }
    }
    if (c) out.push(c);
    return out;
  }
  function cluesOf(stage) {
    var p = PATTERNS[stage], n = p.length, rows = [], cols = [];
    for (var r = 0; r < n; r++) rows.push(lineClue(p[r]));
    for (var c = 0; c < n; c++) { var s = ''; for (var r2 = 0; r2 < n; r2++) s += p[r2][c]; cols.push(lineClue(s)); }
    return { rows: rows, cols: cols, n: n };
  }
  /* 유일해 검증용: 줄 패턴 DFS (해법 수 상한 limit) */
  function patternsFor(clue, n) {
    var res = [];
    function rec(pos, ci, cur) {
      if (ci === clue.length) { res.push(cur + new Array(n - pos + 1).join('.')); return; }
      var blk = clue[ci];
      for (var st = pos; st <= n - blk; st++) {
        var nxt = cur + new Array(st - pos + 1).join('.') + new Array(blk + 1).join('#');
        if (ci < clue.length - 1) { if (st + blk < n) rec(st + blk + 1, ci + 1, nxt + '.'); }
        else rec(st + blk, ci + 1, nxt);
      }
    }
    if (!clue.length) return [new Array(n + 1).join('.')];
    rec(0, 0, '');
    return res;
  }
  function countSolutions(stage, limit) {
    limit = limit || 2;
    var cl = cluesOf(stage), n = cl.n;
    var rowPats = cl.rows.map(function (c) { return patternsFor(c, n); });
    var colPats = cl.cols.map(function (c) { return patternsFor(c, n); });
    var grid = [], count = 0, nodes = 0;
    function okPrefix(c, pref) {
      for (var i = 0; i < colPats[c].length; i++) if (colPats[c][i].lastIndexOf(pref, 0) === 0) return true;
      return false;
    }
    function dfs(r) {
      if (count >= limit || nodes++ > 500000) return;
      if (r === n) { count++; return; }
      for (var k = 0; k < rowPats[r].length; k++) {
        var pat = rowPats[r], ok = true;
        for (var c = 0; c < n; c++) {
          var pref = '';
          for (var rr = 0; rr < r; rr++) pref += grid[rr][c];
          pref += pat[k][c];
          if (!okPrefix(c, pref)) { ok = false; break; }
        }
        if (ok) { grid.push(pat[k]); dfs(r + 1); grid.pop(); if (count >= limit) return; }
      }
    }
    dfs(0);
    return count;
  }

  KP.logic = KP.logic || {};
  KP.logic.nonogram = { STAGES: STAGES, PATTERNS: PATTERNS, cluesOf: cluesOf, countSolutions: countSolutions, solution: function (st) { return PATTERNS[st]; } };

  KP.register('nonogram', {
    titleKey: 'g_nonogram',
    stages: STAGES,
    render: function (root, ctx) {
      var stage = ctx.stage, pat = PATTERNS[stage], n = pat.length;
      var cl = cluesOf(stage);
      var mark = false, over = false;
      var state = [];
      for (var i = 0; i < n * n; i++) state.push(0);
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite', text: KP.t('ng_status', { n: n }) });
      var modeBtn = KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-ng-mode': '1', onclick: function () { mark = !mark; modeBtn.textContent = mark ? KP.t('ng_mark') : KP.t('ng_fill'); modeBtn.classList.toggle('is-on', mark); } }, KP.t('ng_fill'));
      var gridEl = KP.h('div', { class: 'nggrid' });
      gridEl.style.width = 'min(100%, ' + (n * 46 + 64) + 'px)';
      gridEl.style.boxSizing = 'border-box';
      gridEl.style.gridTemplateColumns = 'max-content repeat(' + n + ', minmax(0, 1fr))';
      gridEl.appendChild(KP.h('div', { class: 'ngcorner' }));
      for (var c0 = 0; c0 < n; c0++) {
        gridEl.appendChild(KP.h('div', { class: 'ngclue ngclue--col' }, cl.cols[c0].map(function (v) { return KP.h('b', { text: String(v) }); })));
      }
      var cells = [];
      for (var r = 0; r < n; r++) {
        var rc = KP.h('div', { class: 'ngclue ngclue--row' }, cl.rows[r].map(function (v) { return KP.h('b', { text: String(v) }); }));
        rc.style.gridColumn = '1';
        gridEl.appendChild(rc);
        for (var c = 0; c < n; c++) {
          var b = KP.h('button', { class: 'ngcell', type: 'button', 'data-idx': String(r * n + c) });
          b.style.width = '100%'; b.style.height = 'auto'; b.style.aspectRatio = '1';
          b.setAttribute('aria-label', (r + 1) + ' × ' + (c + 1));
          b.addEventListener('click', (function (ii) { return function () { onCell(ii); }; })(r * n + c));
          gridEl.appendChild(b); cells.push(b);
        }
      }
      var ctrls = KP.h('div', { class: 'ctrls' }, [modeBtn, KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })]);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(gridEl); root.appendChild(ctrls); root.appendChild(holder);

      function blocksMet(str, clue) {
        var out = [], c = 0;
        for (var k = 0; k < str.length; k++) { if (str[k] === '1') c++; else if (c) { out.push(c); c = 0; } }
        if (c) out.push(c);
        if (out.length !== clue.length) return false;
        for (var j = 0; j < out.length; j++) if (out[j] !== clue[j]) return false;
        return true;
      }
      function solvedNow() {
        for (var r = 0; r < n; r++) { var s = ''; for (var c = 0; c < n; c++) s += state[r * n + c] === 1 ? '1' : '0'; if (!blocksMet(s, cl.rows[r])) return false; }
        for (var c2 = 0; c2 < n; c2++) { var s2 = ''; for (var r2 = 0; r2 < n; r2++) s2 += state[r2 * n + c2] === 1 ? '1' : '0'; if (!blocksMet(s2, cl.cols[c2])) return false; }
        return true;
      }
      function paint() {
        for (var q = 0; q < n * n; q++) {
          var el = cells[q];
          el.className = 'ngcell' + (state[q] === 1 ? ' is-fill' : '') + (state[q] === 2 ? ' is-x' : '');
          el.textContent = state[q] === 2 ? '✕' : '';
        }
      }
      function onCell(idx) {
        if (over) return;
        if (mark) state[idx] = state[idx] === 2 ? 0 : 2;
        else state[idx] = state[idx] === 1 ? 0 : 1;
        if (KP.sfx) KP.sfx.play('click');
        paint();
        if (solvedNow()) {
          over = true;
          status.textContent = KP.t('ng_win');
          if (KP.sfx) KP.sfx.play('win');
          holder.appendChild(ctx.clearStage({ title: KP.t('ng_win'), sub: KP.t('ng_winSub', { n: n }), stars: '★★★' }));
        }
      }
      paint();
    }
  });
})();


;/* peg.js */
/* GAMEOK 4탄 — 페그 솔리테어 (십자 21칸 → 십자 33칸 → 다이아몬드 41칸 · 해법 보장 · 12단계) 2026-12-21
   시작 배치는 '한 알에서 거꾸로 점프'로 만들어 언제나 1알까지 풀 수 있음을 보장한다. */
(function () {
  'use strict';
  var KP = window.KP;
  var BOARDS = {
    plus: { name: 'pg_boardPlus', dim: 5, cells: [] },
    cross: { name: 'pg_boardCross', dim: 7, cells: [] },
    diamond: { name: 'pg_boardDiamond', dim: 9, cells: [] }
  };
  for (var r = 0; r < 5; r++) for (var c = 0; c < 5; c++) if (!((r === 0 || r === 4) && (c === 0 || c === 4))) BOARDS.plus.cells.push([r, c]);
  for (var r2 = 0; r2 < 7; r2++) for (var c2 = 0; c2 < 7; c2++) if (!((r2 < 2 || r2 > 4) && (c2 < 2 || c2 > 4))) BOARDS.cross.cells.push([r2, c2]);
  for (var r3 = 0; r3 < 9; r3++) for (var c3 = 0; c3 < 9; c3++) if (Math.abs(r3 - 4) + Math.abs(c3 - 4) <= 4) BOARDS.diamond.cells.push([r3, c3]);
  var STAGES = [
    { b: 'plus', k: 8 }, { b: 'plus', k: 10 }, { b: 'plus', k: 12 },
    { b: 'cross', k: 12 }, { b: 'cross', k: 15 }, { b: 'cross', k: 18 },
    { b: 'diamond', k: 14 }, { b: 'diamond', k: 18 }, { b: 'diamond', k: 22 },
    { b: 'diamond', k: 20 }, { b: 'diamond', k: 24 }, { b: 'diamond', k: 28 }
  ];
  var DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  function holeInfo(board) {
    var b = BOARDS[board], map = {}, idx = 0;
    b.cells.forEach(function (rc) { map[rc[0] + ',' + rc[1]] = idx++; });
    return { dim: b.dim, cells: b.cells, map: map, n: b.cells.length };
  }
  function make(stage, seed) {
    var cfg = STAGES[stage] || STAGES[0];
    var hi = holeInfo(cfg.b), n = hi.n, k = cfg.k;
    var center = hi.map[(hi.dim >> 1) + ',' + (hi.dim >> 1)];
    var baseSeed = seed || (28600 + stage * 43);
    for (var att = 0; att < 400; att++) {
      var rnd = KP.rng(baseSeed + att * 131);
      var pegs = new Array(n); for (var i = 0; i < n; i++) pegs[i] = false;
      pegs[center] = true;
      var count = 1, revMoves = [], ok = true, guard = 0;
      while (count < k && guard++ < 4000) {
        var cand = [];
        for (var p = 0; p < n; p++) {
          if (!pegs[p]) continue;
          var pr = hi.cells[p][0], pc = hi.cells[p][1];
          for (var d = 0; d < 4; d++) {
            var br = pr + DIRS[d][0], bc = pc + DIRS[d][1], ar = pr + 2 * DIRS[d][0], ac = pc + 2 * DIRS[d][1];
            var bi = hi.map[br + ',' + bc], ai = hi.map[ar + ',' + ac];
            if (bi === undefined || ai === undefined) continue;
            if (pegs[bi] || pegs[ai]) continue;
            cand.push([ai, bi, p]); /* 되돌리기: p에 있던 알을 ai로 옮기고 bi에 알을 새로 놓는다 */
          }
        }
        if (!cand.length) { ok = false; break; }
        var mv = cand[Math.floor(rnd() * cand.length)];
        pegs[mv[2]] = false; pegs[mv[1]] = true; pegs[mv[0]] = true; /* 거꾸로: ai에 알, bi에 알 → forward: ai에서 bi를 넘어 p로 */
        revMoves.push([mv[0], mv[1], mv[2]]);
        count++;
      }
      if (ok && count === k) {
        return { board: cfg.b, dim: hi.dim, cells: hi.cells, map: hi.map, n: n, start: pegs, goal: 1, solution: revMoves.slice().reverse() };
      }
    }
    /* 최후 fallback: 3알 기본형 (center + 상단 이웃) */
    var rnd2 = KP.rng(baseSeed);
    var pegs2 = new Array(n); for (var j = 0; j < n; j++) pegs2[j] = false;
    pegs2[center] = true;
    var rev = [], cnt = 1;
    while (cnt < k) {
      var moved = false;
      for (var p2 = 0; p2 < n && !moved; p2++) {
        if (!pegs2[p2]) continue;
        var pr2 = hi.cells[p2][0], pc2 = hi.cells[p2][1];
        for (var d2 = 0; d2 < 4 && !moved; d2++) {
          var br2 = pr2 + DIRS[d2][0], bc2 = pc2 + DIRS[d2][1], ar2 = pr2 + 2 * DIRS[d2][0], ac2 = pc2 + 2 * DIRS[d2][1];
          var bi2 = hi.map[br2 + ',' + bc2], ai2 = hi.map[ar2 + ',' + ac2];
          if (bi2 === undefined || ai2 === undefined || pegs2[bi2] || pegs2[ai2]) continue;
          pegs2[p2] = false; pegs2[bi2] = true; pegs2[ai2] = true; rev.push([ai2, bi2, p2]); cnt++; moved = true;
        }
      }
      if (!moved) break;
    }
    return { board: cfg.b, dim: hi.dim, cells: hi.cells, map: hi.map, n: n, start: pegs2, goal: 1, solution: rev.reverse() };
  }
  function legalMoves(st, pegs) {
    var out = [];
    for (var p = 0; p < st.n; p++) {
      if (!pegs[p]) continue;
      var pr = st.cells[p][0], pc = st.cells[p][1];
      for (var d = 0; d < 4; d++) {
        var br = pr + DIRS[d][0], bc = pc + DIRS[d][1], ar = pr + 2 * DIRS[d][0], ac = pc + 2 * DIRS[d][1];
        var bi = st.map[br + ',' + bc], ai = st.map[ar + ',' + ac];
        if (bi === undefined || ai === undefined) continue;
        if (pegs[bi] && !pegs[ai]) out.push({ from: p, over: bi, to: ai });
      }
    }
    return out;
  }
  KP.logic = KP.logic || {};
  KP.logic.peg = { BOARDS: BOARDS, STAGES: STAGES, make: make, legalMoves: legalMoves };

  KP.register('peg', {
    titleKey: 'g_peg',
    stages: STAGES,
    render: function (root, ctx) {
      var st = make(ctx.stage, 28600 + ctx.stage * 43);
      var pegs = st.start.slice(), sel = -1, slides = 0, over = false;
      KP.logic.peg.live = st;
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      var gridEl = KP.h('div', { class: 'peggrid peggrid--' + st.dim });
      gridEl.style.gridTemplateColumns = 'repeat(' + st.dim + ', 1fr)';
      var cells = {};
      st.cells.forEach(function (rc, idx) {
        var b = KP.h('button', { class: 'pegcell', type: 'button', 'data-hole': String(idx), 'aria-label': String(idx + 1) });
        b.style.gridRow = String(rc[0] + 1); b.style.gridColumn = String(rc[1] + 1);
        b.addEventListener('click', function () { onHole(idx); });
        gridEl.appendChild(b); cells[idx] = b;
      });
      var ctrls = KP.h('div', { class: 'ctrls' }, [KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })]);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(gridEl); root.appendChild(ctrls); root.appendChild(holder);

      function left() { var c = 0; for (var i = 0; i < pegs.length; i++) if (pegs[i]) c++; return c; }
      function paint() {
        for (var i = 0; i < st.n; i++) {
          var el = cells[i];
          el.className = 'pegcell' + (pegs[i] ? ' is-peg' : ' is-empty') + (sel === i ? ' is-sel' : '');
        }
        status.textContent = KP.t('pg_status', { b: KP.t(KP.logic.peg.STAGES[ctx.stage].b === 'plus' ? 'pg_boardPlus' : (KP.logic.peg.STAGES[ctx.stage].b === 'cross' ? 'pg_boardCross' : 'pg_boardDiamond')), n: left() });
      }
      function onHole(idx) {
        if (over) return;
        if (pegs[idx]) { sel = sel === idx ? -1 : idx; if (KP.sfx) KP.sfx.play('click'); paint(); return; }
        if (sel < 0) return;
        var mv = null, ms = legalMoves(st, pegs);
        for (var i = 0; i < ms.length; i++) if (ms[i].from === sel && ms[i].to === idx) { mv = ms[i]; break; }
        if (!mv) { ctx.toast(KP.t('pg_bad')); if (KP.sfx) KP.sfx.play('bad'); sel = -1; paint(); return; }
        pegs[mv.from] = false; pegs[mv.over] = false; pegs[mv.to] = true;
        slides++; sel = -1;
        if (KP.sfx) KP.sfx.play('jump');
        paint();
        if (left() === 1) {
          over = true;
          status.textContent = KP.t('pg_win');
          if (KP.sfx) KP.sfx.play('win');
          holder.appendChild(ctx.clearStage({ title: KP.t('pg_win'), sub: KP.t('pg_winSub', { m: slides }), stars: '★★★' }));
        } else if (!legalMoves(st, pegs).length) {
          over = true;
          status.textContent = KP.t('loseTitle');
          if (KP.sfx) KP.sfx.play('lose');
          holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('pg_loseSub', { n: left() }) }));
        }
      }
      paint();
    }
  });
})();


;/* mathsprint.js */
/* GAMEOK 4탄 — 두뇌 암산 챌린지 (사칙연산·부등호 콤보 · 8문제 × 목숨 3 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ s: i });
  function ri(rnd, a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
  function makeOpts(rnd, ans) {
    var set = [ans], cand = [ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10, ans + 3, ans - 3, ans + 5, ans - 5, ans + 9];
    KP.shuffle(cand, rnd);
    for (var i = 0; i < cand.length && set.length < 4; i++) {
      var v = cand[i]; if (v < 0 || set.indexOf(v) >= 0) continue; set.push(v);
    }
    var k = 1; while (set.length < 4) { if (set.indexOf(ans + k) < 0) set.push(ans + k); k++; }
    KP.shuffle(set, rnd);
    return { opts: set.map(String), ans: set.indexOf(ans) };
  }
  function questions(stage) {
    var rnd = KP.rng(30800 + stage * 113);
    var out = [], band = Math.floor(stage / 4);
    for (var qi = 0; qi < 8; qi++) {
      var kind = rnd();
      if (band === 0) {
        if (kind < 0.34) { var a = ri(rnd, 12, 38), b = ri(rnd, 5, 19); out.push(numQ(a + ' + ' + b, a + b, rnd, a + ' + ' + b + ' = ' + (a + b))); }
        else if (kind < 0.62) { var a2 = ri(rnd, 20, 60), b2 = ri(rnd, 6, 19); out.push(numQ(a2 + ' − ' + b2, a2 - b2, rnd, a2 + ' − ' + b2 + ' = ' + (a2 - b2))); }
        else if (kind < 0.82) { var x = ri(rnd, 2, 5), y = ri(rnd, 2, 9); out.push(numQ(x + ' × ' + y, x * y, rnd, x + ' × ' + y + ' = ' + (x * y))); }
        else { var p = ri(rnd, 8, 19), q = ri(rnd, 5, 16), r = ri(rnd, 4, 14); out.push(cmpQ(p + ' + ' + q, p + q, r, rnd)); }
      } else if (band === 1) {
        if (kind < 0.28) { var a3 = ri(rnd, 23, 78), b3 = ri(rnd, 13, 49); out.push(numQ(a3 + ' + ' + b3, a3 + b3, rnd, a3 + ' + ' + b3 + ' = ' + (a3 + b3))); }
        else if (kind < 0.52) { var a4 = ri(rnd, 42, 95), b4 = ri(rnd, 14, 39); out.push(numQ(a4 + ' − ' + b4, a4 - b4, rnd, a4 + ' − ' + b4 + ' = ' + (a4 - b4))); }
        else if (kind < 0.76) { var x2 = ri(rnd, 3, 9), y2 = ri(rnd, 3, 9); out.push(numQ(x2 + ' × ' + y2, x2 * y2, rnd, x2 + ' × ' + y2 + ' = ' + (x2 * y2))); }
        else if (kind < 0.9) { var a5 = ri(rnd, 5, 15), s = ri(rnd, 20, 60); out.push(numQ(a5 + ' + □ = ' + s, s - a5, rnd, s + ' − ' + a5 + ' = ' + (s - a5))); }
        else { var e1 = ri(rnd, 4, 9), e2 = ri(rnd, 3, 8), c0 = ri(rnd, 20, 60); out.push(cmpQ(e1 + ' × ' + e2, e1 * e2, c0, rnd)); }
      } else if (band === 2) {
        if (kind < 0.28) { var m1 = ri(rnd, 3, 9), m2 = ri(rnd, 3, 9), ad = ri(rnd, 5, 30); out.push(numQ(m1 + ' × ' + m2 + ' + ' + ad, m1 * m2 + ad, rnd, m1 + ' × ' + m2 + ' = ' + (m1 * m2) + ', ' + (m1 * m2) + ' + ' + ad + ' = ' + (m1 * m2 + ad))); }
        else if (kind < 0.52) { var dv = ri(rnd, 3, 9), qq = ri(rnd, 4, 12); out.push(numQ((dv * qq) + ' ÷ ' + dv, qq, rnd, (dv * qq) + ' ÷ ' + dv + ' = ' + qq)); }
        else if (kind < 0.72) { var f1 = ri(rnd, 3, 9), p1 = ri(rnd, 4, 12); out.push(numQ(f1 + ' × □ = ' + (f1 * p1), p1, rnd, (f1 * p1) + ' ÷ ' + f1 + ' = ' + p1)); }
        else if (kind < 0.88) { var b1 = ri(rnd, 3, 8), b2 = ri(rnd, 3, 8), b3 = ri(rnd, 10, 45); out.push(cmpQ(b1 + ' × ' + b2, b1 * b2, b3, rnd)); }
        else { var su = ri(rnd, 25, 48), sb = ri(rnd, 11, 24); out.push(numQ(su + ' − ' + sb, su - sb, rnd, su + ' − ' + sb + ' = ' + (su - sb))); }
      } else {
        if (kind < 0.26) { var pa = ri(rnd, 12, 28), pb = ri(rnd, 3, 9), pc = ri(rnd, 2, 6); out.push(numQ('(' + pa + ' − ' + pb + ') × ' + pc, (pa - pb) * pc, rnd, '(' + pa + ' − ' + pb + ') = ' + (pa - pb) + ', ' + (pa - pb) + ' × ' + pc + ' = ' + ((pa - pb) * pc))); }
        else if (kind < 0.48) { var qa = ri(rnd, 4, 9), qb = ri(rnd, 4, 12), qc = ri(rnd, 20, 80); out.push(numQ((qa * qb) + ' + ' + qc, qa * qb + qc, rnd, qa + ' × ' + qb + ' = ' + (qa * qb) + ', + ' + qc + ' = ' + (qa * qb + qc))); }
        else if (kind < 0.68) { var sq = ri(rnd, 11, 19); out.push(numQ(sq + ' × ' + sq, sq * sq, rnd, sq + ' × ' + sq + ' = ' + (sq * sq))); }
        else if (kind < 0.86) { var t1 = ri(rnd, 6, 12), t2 = ri(rnd, 4, 9), t3 = ri(rnd, 40, 120); out.push(cmpQ(t1 + ' × ' + t2, t1 * t2, t3, rnd)); }
        else { var dv3 = ri(rnd, 3, 9), qq3 = ri(rnd, 5, 12); var num3 = dv3 * qq3; out.push(numQ(num3 + ' ÷ ' + dv3, qq3, rnd, num3 + ' ÷ ' + dv3 + ' = ' + qq3)); }
      }
    }
    return out;
  }
  function numQ(q, ans, rnd, exp) {
    var o = makeOpts(rnd, ans);
    return { q: q + ' = ?', opts: o.opts, ans: o.ans, exp: exp };
  }
  function cmpQ(aExpr, aVal, bVal, rnd) {
    var sym = aVal < bVal ? '<' : (aVal > bVal ? '>' : '=');
    return { q: aExpr + ' ○ ' + bVal, opts: ['<', '=', '>'], ans: ['<', '=', '>'].indexOf(sym), exp: aExpr + ' = ' + aVal + ' → ' + aVal + ' ' + sym + ' ' + bVal, cmp: true };
  }
  KP.logic = KP.logic || {};
  KP.logic.mathsprint = { STAGES: STAGES, questions: questions };

  KP.register('mathsprint', {
    titleKey: 'g_mathsprint',
    stages: STAGES,
    render: function (root, ctx) {
      var qs = questions(ctx.stage), idx = 0, lives = 3, correct = 0, over = false, lock = false;
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      var livesEl = KP.h('div', { class: 'msplives', 'data-msp-lives': '1' });
      /* 타임어택: 단계 밴드에 따라 제한 시간 25초~64초 */
      var raceSec = 25 + Math.floor(ctx.stage / 4) * 10 + (ctx.stage % 4) * 3;
      var rt = KP.raceTimer({ seconds: raceSec, onTimeout: function () {
        if (over) return;
        over = true; lock = true;
        status.textContent = KP.t('timeUpTitle');
        if (KP.sfx) KP.sfx.play('lose');
        if (KP.act) KP.act.show('⏰', KP.t('timeUpTitle'), { sfx: 'timeup', speak: KP.t('timeUpTitle') });
        holder.appendChild(ctx.loseStage({ title: KP.t('timeUpTitle'), sub: KP.t('msp_timeSub', { c: correct }) }));
      } });
      ctx.onCleanup(function () { rt.stop(); });
      var qCard = KP.h('div', { class: 'mspq' });
      var optsEl = KP.h('div', { class: 'mspopts' });
      var feed = KP.h('div', { class: 'mspfeed', 'aria-live': 'polite' });
      var holder = KP.h('div');
      var wrap = KP.h('div', { class: 'mspwrap' }, [status, livesEl, rt.el, qCard, optsEl, feed, holder]);
      root.appendChild(wrap);

      function paint() {
        var q = qs[idx];
        status.textContent = KP.t('msp_status', { i: idx + 1, n: qs.length, h: lives });
        livesEl.textContent = KP.t('msp_lives', { h: lives });
        qCard.textContent = q.q;
        KP.clear(optsEl); KP.clear(feed);
        q.opts.forEach(function (o, oi) {
          var b = KP.h('button', { class: 'mspopt', type: 'button', 'data-opt': String(oi) }, o);
          b.addEventListener('click', function () { choose(oi, b); });
          optsEl.appendChild(b);
        });
      }
      function choose(oi, btn) {
        if (over || lock) return;
        lock = true;
        try { rt.pause(); } catch (eP0) {} /* 2026-12-23: 정답/오답 피드백(380·1050ms) 동안 제한시간 정지 */
        var q = qs[idx], ok = oi === q.ans;
        var all = optsEl.querySelectorAll('.mspopt');
        for (var i = 0; i < all.length; i++) {
          all[i].disabled = true;
          if (i === q.ans) all[i].classList.add('is-right');
          else if (i === oi) all[i].classList.add('is-wrong');
        }
        feed.textContent = ok ? '✅ ' + KP.t('msp_correct') : '❌ ' + KP.t('msp_wrong', { a: q.opts[q.ans] }) + ' · ' + q.exp;
        if (ok) { correct++; if (KP.sfx) KP.sfx.play('tile'); }
        else { lives--; if (KP.sfx) KP.sfx.play('bad'); if (KP.act) KP.act.show('❌', KP.t('msp_wrong', { a: q.opts[q.ans] }), { sfx: 'bad' }); }
        setTimeout(function () {
          if (over) return;
          lock = false;
          if (lives <= 0) {
            over = true; rt.stop();
            holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('msp_loseSub', { c: correct }) }));
            return;
          }
          if (idx >= qs.length - 1) {
            over = true; rt.stop();
            status.textContent = KP.t('msp_win');
            holder.appendChild(ctx.clearStage({ title: KP.t('msp_win'), sub: KP.t('msp_winSub', { n: qs.length, c: correct }), stars: correct === qs.length ? '★★★' : (correct >= 6 ? '★★☆' : '★☆☆') }));
            return;
          }
          try { rt.resume(); } catch (eR0) {}
          idx++; paint();
        }, ok ? 380 : 1050);
      }
      paint();
    }
  });
})();


;/* brick.js */
/* GAMEOK 4탄 — 벽돌깨기 아케이드 (터치 패들 · 다양한 블록 배치 · 15단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGES = [
    { c: 5, r: 2, pat: 'full', speed: 190, hp2: 0 },
    { c: 6, r: 2, pat: 'full', speed: 200, hp2: 0 },
    { c: 6, r: 3, pat: 'full', speed: 210, hp2: 0 },
    { c: 6, r: 3, pat: 'checker', speed: 220, hp2: 0 },
    { c: 7, r: 3, pat: 'pyramid', speed: 230, hp2: 0 },
    { c: 7, r: 4, pat: 'checker', speed: 240, hp2: 0 },
    { c: 7, r: 4, pat: 'diamond', speed: 250, hp2: 0 },
    { c: 8, r: 4, pat: 'arch', speed: 260, hp2: 0 },
    { c: 8, r: 4, pat: 'stripes', speed: 270, hp2: 0 },
    { c: 8, r: 5, pat: 'checker', speed: 285, hp2: 0.20 },
    { c: 8, r: 5, pat: 'pyramid', speed: 295, hp2: 0.25 },
    { c: 8, r: 5, pat: 'diamond', speed: 305, hp2: 0.30 },
    { c: 8, r: 6, pat: 'arch', speed: 320, hp2: 0.30 },
    { c: 8, r: 6, pat: 'checker', speed: 335, hp2: 0.40 },
    { c: 8, r: 6, pat: 'heart', speed: 350, hp2: 0.50 }
  ];
  var W = 360, H = 480, MARGIN = 8, TOP = 30, BH = 16, GAP = 2;
  var HEART = [[0, 1, 1, 0, 0, 1, 1, 0], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [0, 1, 1, 1, 1, 1, 1, 0], [0, 0, 1, 1, 1, 1, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0]];
  function patHas(pat, r, c, rows, cols) {
    if (pat === 'full') return true;
    if (pat === 'checker') return (r + c) % 2 === 0;
    if (pat === 'pyramid') return Math.abs(c - (cols - 1) / 2) <= r + 0.5;
    if (pat === 'diamond') return Math.abs(c - (cols - 1) / 2) <= Math.min(r, rows - 1 - r) + 0.5;
    if (pat === 'arch') return r === 0 || c === 0 || c === cols - 1;
    if (pat === 'stripes') return (r + c) % 3 !== 0;
    if (pat === 'heart') return (HEART[r] && HEART[r][c]) === 1;
    return true;
  }
  function newState(stage, seed) {
    var cfg = STAGES[stage] || STAGES[0];
    var bw = (W - MARGIN * 2) / cfg.c, bh = BH;
    var bricks = [];
    var rnd = KP.rng(seed || (33100 + stage * 17));
    for (var r = 0; r < cfg.r; r++) for (var c = 0; c < cfg.c; c++) {
      if (!patHas(cfg.pat, r, c, cfg.r, cfg.c)) continue;
      var hp = rnd() < cfg.hp2 ? 2 : 1;
      bricks.push({ x: MARGIN + c * bw + GAP / 2, y: TOP + r * (bh + GAP), w: bw - GAP, h: bh - GAP, hp: hp, max: hp, alive: true, row: r, col: c });
    }
    var pw = 76;
    var st = {
      w: W, h: H, bricks: bricks, paddle: { x: (W - pw) / 2, w: pw, h: 10, y: H - 26 },
      ball: { x: W / 2, y: H - 44, vx: 0, vy: 0, r: 6, attached: true },
      lives: 3, score: 0, speed: cfg.speed, running: false, won: false, lost: false, cfg: cfg
    };
    resetBall(st);
    return st;
  }
  function resetBall(st) {
    var b = st.ball;
    b.x = st.paddle.x + st.paddle.w / 2; b.y = st.paddle.y - b.r - 2;
    b.attached = true;
    var ang = (Math.random() - 0.5) * 0.9;
    b.vx = st.speed * Math.sin(ang); b.vy = -st.speed * Math.cos(ang);
  }
  function aliveCount(st) { var n = 0; st.bricks.forEach(function (b) { if (b.alive) n++; }); return n; }
  function tick(st, dt) {
    if (st.won || st.lost) return;
    var b = st.ball, p = st.paddle;
    if (b.attached) { b.x = p.x + p.w / 2; b.y = p.y - b.r - 2; return; }
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.x - b.r < 0) { b.x = b.r; b.vx = Math.abs(b.vx); }
    if (b.x + b.r > W) { b.x = W - b.r; b.vx = -Math.abs(b.vx); }
    if (b.y - b.r < 0) { b.y = b.r; b.vy = Math.abs(b.vy); }
    /* 패들 */
    if (b.vy > 0 && b.y + b.r >= p.y && b.y - b.r <= p.y + p.h && b.x >= p.x - 4 && b.x <= p.x + p.w + 4) {
      b.y = p.y - b.r;
      var rel = (b.x - (p.x + p.w / 2)) / (p.w / 2);
      var ang = rel * 1.05;
      var sp = Math.min(430, Math.sqrt(b.vx * b.vx + b.vy * b.vy) * 1.01);
      /* 수직 낙하 고착 방지: 최소 좌우 성분을 보장한다 */
      var minA = 0.32;
      if (Math.abs(ang) < minA) ang = (rel >= 0 ? 1 : -1) * minA;
      b.vx = sp * Math.sin(ang); b.vy = -sp * Math.cos(ang);
    }
    /* 벽돌 */
    for (var i = 0; i < st.bricks.length; i++) {
      var k = st.bricks[i]; if (!k.alive) continue;
      var nx = Math.max(k.x, Math.min(b.x, k.x + k.w));
      var ny = Math.max(k.y, Math.min(b.y, k.y + k.h));
      var dx = b.x - nx, dy = b.y - ny;
      if (dx * dx + dy * dy <= b.r * b.r) {
        /* 반사 축 판정: 겹침이 더 얕은 축 하나만 반사하고 밀어낸다 */
        var cx = k.x + k.w / 2, cy = k.y + k.h / 2;
        var dxp = (b.r + k.w / 2) - Math.abs(b.x - cx), dyp = (b.r + k.h / 2) - Math.abs(b.y - cy);
        if (dxp < dyp) {
          b.x += b.x < cx ? -dxp - 0.1 : dxp + 0.1;
          b.vx = b.x < cx ? -Math.abs(b.vx) : Math.abs(b.vx);
        } else {
          b.y += b.y < cy ? -dyp - 0.1 : dyp + 0.1;
          b.vy = b.y < cy ? -Math.abs(b.vy) : Math.abs(b.vy);
        }
        k.hp--;
        st.score += 10;
        if (k.hp <= 0) k.alive = false;
        break;
      }
    }
    if (Math.abs(b.vy) < st.speed * 0.3) b.vy = (b.vy >= 0 ? 1 : -1) * st.speed * 0.3;
    /* 바닥 */
    if (b.y - b.r > H) {
      st.lives--;
      if (st.lives <= 0) { st.lost = true; return; }
      resetBall(st);
    }
    if (aliveCount(st) === 0) st.won = true;
  }
  KP.logic = KP.logic || {};
  KP.logic.brick = { STAGES: STAGES, newState: newState, tick: tick, resetBall: resetBall, aliveCount: aliveCount, W: W, H: H, patHas: patHas };

  KP.register('brick', {
    titleKey: 'g_brick',
    stages: STAGES,
    render: function (root, ctx) {
      var st = newState(ctx.stage, 33100 + ctx.stage * 17);
      var over = false, raf = 0, lastT = 0, alive = true;
      KP.logic.brick.live = st;
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite', text: KP.t('brk_status', { n: aliveCount(st), s: 0 }) });
      var canvas = KP.h('canvas', { class: 'brkcanvas', width: String(W), height: String(H) });
      var g = canvas.getContext('2d');
      var hint = KP.h('div', { class: 'brkhint', text: KP.t('brk_touch') });
      var ctrls = KP.h('div', { class: 'ctrls' }, [KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })]);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(canvas); root.appendChild(hint); root.appendChild(ctrls); root.appendChild(holder);

      var COLS = ['#E8577A', '#F2A81D', '#2E9A6A', '#2E86C8', '#8C6BD6', '#E4582B'];
      function draw() {
        g.clearRect(0, 0, W, H);
        g.fillStyle = '#FBF7EE'; g.fillRect(0, 0, W, H);
        for (var i = 0; i < st.bricks.length; i++) {
          var k = st.bricks[i]; if (!k.alive) continue;
          g.fillStyle = k.hp > 1 ? '#B4552A' : COLS[k.row % COLS.length];
          g.beginPath(); g.roundRect ? g.roundRect(k.x, k.y, k.w, k.h, 4) : g.rect(k.x, k.y, k.w, k.h); g.fill();
          g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(k.x + 2, k.y + 2, k.w - 4, 3);
        }
        var p = st.paddle;
        g.fillStyle = '#17694A'; g.beginPath(); g.roundRect ? g.roundRect(p.x, p.y, p.w, p.h, 5) : g.rect(p.x, p.y, p.w, p.h); g.fill();
        g.fillStyle = '#FFE29A'; g.fillRect(p.x + 4, p.y + 2, p.w - 8, 2);
        var b = st.ball;
        g.fillStyle = '#1B2430'; g.beginPath(); g.arc(b.x, b.y, b.r, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(b.x - 2, b.y - 2, 2, 0, Math.PI * 2); g.fill();
      }
      function finish(win) {
        if (over) return; over = true;
        if (win) {
          status.textContent = KP.t('brk_win');
          if (KP.sfx) KP.sfx.play('win');
          holder.appendChild(ctx.clearStage({ title: KP.t('brk_win'), sub: KP.t('brk_winSub', { s: st.score, h: st.lives }), stars: '★★★' }));
        } else {
          status.textContent = KP.t('brk_loseTitle');
          if (KP.sfx) KP.sfx.play('lose');
          holder.appendChild(ctx.loseStage({ title: KP.t('brk_loseTitle'), sub: KP.t('brk_loseSub', { s: st.score, n: aliveCount(st) }) }));
        }
      }
      function frame(dt) {
        if (over) return;
        st.running = true;
        var before = aliveCount(st);
        tick(st, dt);
        if (aliveCount(st) < before && KP.sfx) KP.sfx.play('bounce');
        draw();
        status.textContent = KP.t('brk_status', { n: aliveCount(st), s: st.score });
        if (st.won) finish(true);
        else if (st.lost) finish(false);
      }
      function loop(t) {
        if (!alive) return;
        if (!lastT) lastT = t;
        var dt = Math.min(0.035, (t - lastT) / 1000); lastT = t;
        if (!over) frame(dt);
        if (!over) raf = requestAnimationFrame(loop);
      }
      function setPaddleClientX(clientX) {
        var r = canvas.getBoundingClientRect();
        var x = (clientX - r.left) / r.width * W;
        st.paddle.x = Math.max(0, Math.min(W - st.paddle.w, x - st.paddle.w / 2));
        if (st.ball.attached) { st.ball.x = st.paddle.x + st.paddle.w / 2; st.ball.y = st.paddle.y - st.ball.r - 2; }
      }
      function onMove(e) { if (e.clientX != null) setPaddleClientX(e.clientX); }
      function onKey(e) {
        if (over || e.defaultPrevented || e.isComposing || e.ctrlKey || e.altKey || e.metaKey) return;
        var el = e.target;
        if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
        if (KP.anyModalOpen && KP.anyModalOpen()) return;
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && !(el && el.closest && el.closest('button,a'))) {
          e.preventDefault(); launch(); return;
        }
        if (e.key === 'ArrowLeft') { st.paddle.x = Math.max(0, st.paddle.x - 22); e.preventDefault(); }
        if (e.key === 'ArrowRight') { st.paddle.x = Math.min(W - st.paddle.w, st.paddle.x + 22); e.preventDefault(); }
        if (st.ball.attached) { st.ball.x = st.paddle.x + st.paddle.w / 2; }
      }
      function launch() {
        if (!over && st.ball.attached) st.ball.attached = false;
      }
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerdown', function (e) { if (over) return; setPaddleClientX(e.clientX); launch(); });
      canvas.addEventListener('touchmove', function (e) { if (e.touches && e.touches[0]) { setPaddleClientX(e.touches[0].clientX); e.preventDefault(); } }, { passive: false });
      if (!window.PointerEvent) canvas.addEventListener('touchstart', function (e) { if (e.touches && e.touches[0]) setPaddleClientX(e.touches[0].clientX); launch(); });
      document.addEventListener('keydown', onKey);
      /* 테스트용: 자동 패들로 시뮬레이션 가속 */
      KP.logic.brick.liveTick = function (dt) {
        if (over) return false;
        if (st.ball.attached) st.ball.attached = false;
        st.paddle.x = Math.max(0, Math.min(W - st.paddle.w, st.ball.x - st.paddle.w / 2));
        frame(dt);
        return !over;
      };
      ctx.onCleanup(function () { alive = false; try { cancelAnimationFrame(raf); } catch (e) {} document.removeEventListener('keydown', onKey); });
      draw();
      raf = requestAnimationFrame(loop);
    }
  });
})();


;/* whack.js */
/* GAMEOK 5탄(pack2) — 두더지 잡기 아케이드 (3×3 → 4×4 · 45초 타임어택 15단계) 2026-12-21
   2026-12-23 폴리시: ① 더 판진 판 길이 45초 · 단계별 목표 18→28→40+ · 마지막 10초 피버 스피드업 · 황금 두더지 +3 · 폭탄 피하기
                     ② 타격감: 망치 충격파 · 멍든 두더지 프레임 · 점수/콤보 팝 · 살짝 흔들림 · 진동(25ms) · 히트/미스 사운드 · 아이쿠 말풍선(7개국) */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  /* 16단계: 모두 45초 · 목표 18(쉬움) → 28(중간) → 40+(어려움) */
  var STAGES = [
    { s: 3, t: 18, sec: 45, up: 1150, iv: 720, m: 1 }, { s: 3, t: 19, sec: 45, up: 1100, iv: 690, m: 1 },
    { s: 3, t: 20, sec: 45, up: 1060, iv: 660, m: 1 }, { s: 3, t: 21, sec: 45, up: 1020, iv: 640, m: 1 },
    { s: 3, t: 22, sec: 45, up: 980, iv: 620, m: 1 }, { s: 4, t: 24, sec: 45, up: 950, iv: 600, m: 1 },
    { s: 4, t: 26, sec: 45, up: 920, iv: 580, m: 1 }, { s: 4, t: 28, sec: 45, up: 890, iv: 560, m: 2 },
    { s: 4, t: 30, sec: 45, up: 860, iv: 540, m: 2 }, { s: 4, t: 32, sec: 45, up: 830, iv: 520, m: 2 },
    { s: 4, t: 34, sec: 45, up: 800, iv: 500, m: 2 }, { s: 4, t: 36, sec: 45, up: 770, iv: 480, m: 2 },
    { s: 4, t: 38, sec: 45, up: 740, iv: 460, m: 2 }, { s: 4, t: 40, sec: 45, up: 710, iv: 440, m: 3 },
    { s: 4, t: 42, sec: 45, up: 680, iv: 420, m: 3 }, { s: 4, t: 44, sec: 45, up: 650, iv: 400, m: 3 }
  ];
  function makeStage(stage, seed) {
    var c = STAGES[stage], rnd = KP.rng((seed || 1) >>> 0);
    var idx = Math.floor(rnd() * c.s * c.s);
    var star = rnd() < 0.22;
    return { idx: idx, star: star };
  }
  var SAY = {
    ko: ['아이쿠!', '아이고 아파!', '으악!', '아야!'],
    en: ['Ouch!', 'Oof, that hurts!', 'Yeowch!', 'Owie!'],
    ja: ['イタッ!', 'いてて!', 'うわっ!', 'いたっ!'],
    zh: ['哎喲!', '好痛啊!', '哇啊!', '哎呀!'],
    de: ['Autsch!', 'Aua, das tut weh!', 'Uff!', 'Auweia!'],
    fr: ['Aïe !', 'Ouille, ça fait mal !', 'Aïe aïe !', 'Ouch !'],
    es: ['¡Ay!', '¡Ay, qué dolor!', '¡Uf!', '¡Au!']
  };
  var TXT = {
    ko: { fever: '🔥 피버 타임!', combo: '콤보 x{n}!', gold: '황금 두더지! +3', bomb: '앗! 폭탄!', tapAgain: '' },
    en: { fever: '🔥 Fever time!', combo: 'Combo x{n}!', gold: 'Golden mole! +3', bomb: 'Oops! Bomb!' },
    ja: { fever: '🔥 フィーバータイム!', combo: 'コンボ x{n}!', gold: '黄金モグラ! +3', bomb: 'あっ、爆弾!' },
    zh: { fever: '🔥 狂熱時刻!', combo: '連擊 x{n}!', gold: '黃金地鼠! +3', bomb: '哎呀! 炸彈!' },
    de: { fever: '🔥 Fieberzeit!', combo: 'Combo x{n}!', gold: 'Goldmull! +3', bomb: 'Ups! Bombe!' },
    fr: { fever: '🔥 Mode fièvre !', combo: 'Combo x{n} !', gold: 'Taupe dorée ! +3', bomb: 'Oups ! Bombe !' },
    es: { fever: '¡🔥 Hora de fiebre!', combo: '¡Combo x{n}!', gold: '¡Topo dorado! +3', bomb: '¡Uy! ¡Bomba!' }
  };
  function lx() { var l = String(KP.lang || 'ko').toLowerCase(); return TXT[l] || TXT.ko; }
  function langArr(map) { var l = String(KP.lang || 'ko').toLowerCase(); return map[l] || map.ko; }
  KP.logic = KP.logic || {};
  KP.logic.whack = { STAGES: STAGES, makeStage: makeStage };

  KP.register('whack', {
    titleKey: 'g_whack',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], n = cfg.s * cfg.s;
      var hits = 0, over = false, timers = [], spawnT = 0, live = {}, combo = 0, lastHitAt = 0;
      var feverShown = false;
      var status = KP.h('div', { class: 'statusbar', 'data-wk-status': '1', 'aria-live': 'polite' });
      var scoreChip = KP.h('div', { class: 'v5chip', 'data-wk-hits': '1' });
      var grid = KP.h('div', { class: 'wkboard', 'data-wk-board': '1' });
      grid.style.gridTemplateColumns = 'repeat(' + cfg.s + ', 1fr)';
      var cells = [];
      for (var i = 0; i < n; i++) {
        var b = KP.h('button', { class: 'wkcell', type: 'button', 'data-wk-cell': String(i), 'aria-label': KP.t('wk_holeAria', { n: i + 1 }) });
        b.addEventListener('click', (function (ix) { return function () { hit(ix); }; })(i));
        grid.appendChild(b); cells.push(b);
      }
      var holder = KP.h('div');
      var barHost = KP.h('div', { class: 'v5barhost' });
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(scoreChip); root.appendChild(barHost); root.appendChild(grid); root.appendChild(ctrls); root.appendChild(holder);

      var timer = KP.raceTimer({
        seconds: cfg.sec,
        onTimeout: function () {
          if (over) return;
          over = true; stopAll();
          status.textContent = KP.t('timeUpTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('timeUpTitle'), sub: KP.t('wk_timeSub', { h: hits, t: cfg.t }) }));
        }
      });
      barHost.appendChild(timer.el);
      ctx.onCleanup(function () { over = true; stopAll(); try { timer.stop(); } catch (e) {} });

      function isFever() { return !over && timer.remaining() <= 10; }
      function stopAll() {
        if (spawnT) { clearTimeout(spawnT); spawnT = 0; }
        timers.forEach(function (t) { clearTimeout(t); }); timers = [];
        cells.forEach(function (c) { c.classList.remove('is-up', 'is-star', 'is-bomb', 'is-dizzy'); c.textContent = ''; });
        live = {};
      }
      function paint() {
        scoreChip.textContent = KP.t('wk_goal', { h: hits, t: cfg.t });
        if (over) return;
        var fv = isFever();
        status.textContent = fv ? (lx().fever + ' · ' + KP.t('wk_status', { h: hits, t: cfg.t })) : KP.t('wk_status', { h: hits, t: cfg.t });
        if (fv) grid.classList.add('is-fever'); else grid.classList.remove('is-fever');
        if (fv && !feverShown) {
          feverShown = true;
          try { if (KP.act && KP.act.show) KP.act.show('🔥', lx().fever, { sfx: 'gogo', ms: 900 }); } catch (eF) {}
        }
      }
      function clearCell(ix) {
        live[ix] = null; delete live[ix];
        var c = cells[ix];
        c.classList.remove('is-up', 'is-star', 'is-bomb', 'is-dizzy');
        c.textContent = '';
      }
      function spawn() {
        if (over) return;
        var free = [];
        for (var i = 0; i < n; i++) if (!live[i]) free.push(i);
        var want = Math.min(cfg.m - Object.keys(live).length, free.length);
        var fv = isFever();
        for (var k = 0; k < want; k++) {
          var pick = Math.floor(Math.random() * free.length);
          var idx = free.splice(pick, 1)[0];
          var roll = Math.random();
          var gold = roll < 0.16;
          var bomb = !gold && roll >= 0.84;
          live[idx] = { gold: gold, bomb: bomb };
          cells[idx].classList.remove('is-dizzy');
          cells[idx].classList.add('is-up');
          cells[idx].classList.toggle('is-star', gold);
          cells[idx].classList.toggle('is-bomb', bomb);
          cells[idx].textContent = bomb ? '💣' : (gold ? '🌟' : '🐹');
          timers.push(setTimeout((function (ii, target) {
            return function () {
              if (over || live[ii] !== target) return;
              clearCell(ii);
            };
          })(idx, live[idx]), Math.round(cfg.up * (fv ? 0.82 : 1) * (bomb ? 0.8 : 1))));
        }
      }
      function scheduleSpawn() {
        if (over) return;
        spawn();
        var fv = isFever();
        spawnT = setTimeout(scheduleSpawn, Math.round(cfg.iv * (fv ? 0.72 : 1)));
      }
      /* 타격 이펙트 — 충격파·망치·+점수 팝·콤보·아이쿠 말풍선 (좌표는 그리드 기준) */
      function fxAt(ix, cls, text, extraCls) {
        try {
          var ci = (typeof ix === 'string') ? Number(String(ix).split(':')[0]) : ix;
          var c = cells[ci];
          var x = c.offsetLeft + c.offsetWidth / 2, y = c.offsetTop + c.offsetHeight / 2;
          if (typeof ix === 'string' && String(ix).indexOf(':pop2') >= 0) y -= 20;
          var el = KP.h('span', { class: cls + (extraCls ? ' ' + extraCls : ''), text: text || '' });
          el.style.left = x + 'px'; el.style.top = y + 'px';
          grid.appendChild(el);
          setTimeout(function () { try { if (el.parentNode) el.parentNode.removeChild(el); } catch (e) {} }, 780);
        } catch (e) {}
      }
      function shake() {
        try {
          grid.classList.remove('is-hitflash'); void grid.offsetWidth; grid.classList.add('is-hitflash');
          setTimeout(function () { try { grid.classList.remove('is-hitflash'); } catch (e0) {} }, 190);
        } catch (e) {}
        try { if (navigator && navigator.vibrate) navigator.vibrate(25); } catch (eVib) {}
      }
      function hit(ix) {
        if (over) return;
        var c = live[ix];
        if (!c) {
          /* 빈 구멍 — 부드러운 미스 사운드만 (허탕 피드백) */
          try { if (KP.sfx) KP.sfx.play('click'); } catch (eM) {}
          return;
        }
        if (c.bomb) {
          clearCell(ix);
          combo = 0; lastHitAt = 0;
          if (hits > 0) hits -= 1;
          try { if (KP.sfx) KP.sfx.play('bad'); } catch (eB) {}
          shake();
          fxAt(ix, 'wk-pop', lx().bomb);
          paint();
          return;
        }
        var wasGold = c.gold;
        delete live[ix];
        /* 멍든 두더지 프레임(잠깐 😵) → 지우기 */
        cells[ix].classList.add('is-dizzy');
        cells[ix].textContent = '😵';
        (function (ii) { timers.push(setTimeout(function () { if (!over && !live[ii]) clearCell(ii); }, 240)); })(ix);
        var now = Date.now();
        if (now - lastHitAt < 1600) combo++; else combo = 1;
        lastHitAt = now;
        var points = wasGold ? 3 : 1;
        hits += points;
        /* 사운드: 단단한 타격음 + 살짝 흔들림 + 진동 */
        try { if (KP.sfx) KP.sfx.play('slap'); } catch (eS) {}
        shake();
        fxAt(ix, 'wk-burst', '');
        fxAt(ix, 'wk-mallet', '🔨');
        var say = langArr(SAY);
        fxAt(ix, 'wk-say', wasGold ? lx().gold : say[Math.floor(Math.random() * say.length)]);
        fxAt(ix + ':pop', 'wk-pop', '+' + points);
        fxAt(ix + ':pop2', 'wk-pop', combo >= 2 ? lx().combo.split('{n}').join(String(combo)) : '', 'wk-pop--combo');
        if (hits >= cfg.t) { win(); return; }
        paint();
        if (hits % 5 === 0 && KP.act && KP.act.show) KP.act.show('🐹', KP.t('wk_good'), { sfx: 'click', ms: 600 });
      }
      function win() {
        if (over) return;
        over = true; timer.stop(); stopAll(); paint();
        status.textContent = KP.t('wk_win');
        if (KP.act && KP.act.show) KP.act.show('🎉', KP.t('wk_win'), { sfx: 'win', speak: KP.t('wk_winSpeak'), ms: 1100 });
        holder.appendChild(ctx.clearStage({ title: KP.t('wk_win'), sub: KP.t('wk_winSub', { h: hits, t: cfg.t }), stars: '★★★' }));
      }
      paint();
      spawnT = setTimeout(scheduleSpawn, 260);
    }
  });
})();

