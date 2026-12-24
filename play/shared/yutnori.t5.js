/* GAMEOK v7 — 한국 전통 윷놀이 (29칸 판 · 4개 말 · 업기·잡기·지름길 · 도/개/걸/윷/모/백도)
   2026-12-21 polish — 멍석(돗자리) 판 + 나무 윷가락 4개 3D 공중 회전·착지·튀김 모션 + 사람 목소리 추임새(mp3) + 멍석 타격음
   · 문구는 KP.data.yutnori.ui (한국어). 순수 게임. */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var D = KP.data.yutnori || { ui: {} };
  var UI = D.ui || {};
  function L(k) { return UI[k] != null ? UI[k] : k; }
  function Lf(k, vars) { var s = L(k); if (vars) for (var x in vars) s = s.split('{' + x + '}').join(vars[x]); return s; }
  /* 2026-12-22 EU전격3: 하드코딩 라벨 → KP.data.yutnori.ui 사전 폴백(없으면 기존 한국어 그대로) */
  function LX(k, fb) { return UI[k] != null ? UI[k] : fb; }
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
  var START = 0, CENTER = 28, FINISH = 99, CHAM = 98;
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

    if (cur === CHAM) return count > 0 ? { pos: FINISH, entry: null } : { pos: 19, entry: null };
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
    if (cur === 1) return { pos: CHAM, entry: null };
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
  var BADGE_BY_KIND = { do: LX('badge_do', '도!'), gae: LX('badge_gae', '개!'), geol: LX('badge_geol', '걸!'), yut: LX('badge_yut', '윷이요!'), mo: LX('badge_mo', '모야!'), back: LX('badge_back', '백도!') };
  function rollThrow(rnd) {
    var r = Math.floor((rnd ? rnd() : Math.random()) * 16);
    var acc = 0;
    for (var i = 0; i < THROW_PROB.length; i++) { acc += THROW_PROB[i][1]; if (r < acc) return THROW_PROB[i][0]; }
    return 'do';
  }
  function stickPattern(kind) {
    /* 4개 윷가락(0번 = 빨간 × 표시 가락): f=배(평평), b=등(둥근)
       · 도 = 표시 없는 가락 1개만 배(3/16)
       · 빽도 = 표시 가락(0번)만 배(1/16)
       · 개·걸 = 배가 2개·3개 · 윷 = 모두 배 · 모 = 모두 등 */
    if (kind === 'back') return ['f', 'b', 'b', 'b'];
    if (kind === 'do') return ['b', 'f', 'b', 'b'];
    if (kind === 'gae') return ['f', 'f', 'b', 'b'];
    if (kind === 'geol') return ['f', 'f', 'f', 'b'];
    if (kind === 'yut') return ['f', 'f', 'f', 'f'];
    if (kind === 'mo') return ['b', 'b', 'b', 'b'];
    return ['b', 'f', 'b', 'b'];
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
    if (pos === CHAM) return 90;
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
  KP.logic.yutnori = { rollThrow: rollThrow, advance: advance, newGame: newGame, movableNodes: movableNodes, applyMove: applyMove, aiPick: aiPick, sideFinished: sideFinished, NODES: NODES, CHAM: CHAM, FINISH: FINISH };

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
      if (marked) svg += '<g class="yutstick-mark"><path d="M50 9.5 L70 24.5 M70 9.5 L50 24.5" stroke="#FF3B2E" stroke-width="5" stroke-linecap="round" fill="none"/></g>';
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
      var alive = true, timer = null, bonusTimer = null, lastMoved = null;
      try { document.getElementById('gameview').classList.add('gv--yut'); } catch (e) {}
      ctx.onCleanup(function () { alive = false; clearTimeout(timer); clearTimeout(bonusTimer); try { clearTimeout(flyClearTimer); KP.clear(flightLayer); } catch (eCF0) {} try { document.getElementById('gameview').classList.remove('gv--yut'); } catch (e) {} });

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
      var flightLayer = KP.h('div', { class: 'yutflight', 'data-yut-flight': '1', 'aria-hidden': 'true' });
      var flyClearTimer = 0; /* 2026-12-24 #72186 — 비행 윷가락 잔류(5번째 윷) 0: 완료 콜백 + 안전 타이머 1400ms + onCleanup 정리 */
      boardWrap.appendChild(boardSvg); boardWrap.appendChild(destLayer); boardWrap.appendChild(pieceLayer); boardWrap.appendChild(flightLayer);
      var slot = KP.h('div', { class: 'yut__slot', 'data-yut-slot': '1' });
      var legend = KP.h('div', { class: 'yut__legend' });
      root.appendChild(status); root.appendChild(throwRow); root.appendChild(resultChip); root.appendChild(boardWrap); root.appendChild(legend); root.appendChild(slot);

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
            '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + r + '" fill="' + (big ? '#9A2612' : '#7A521E') + '"/>' +
            '<circle cx="' + (p[0] - r * 0.3) + '" cy="' + (p[1] - r * 0.3) + '" r="' + (r * 0.36) + '" fill="#FFF3CE" opacity=".65"/>';
        }).join('') + '</g>';
        /* 출발·도착 표식 — 로직상 도착(FINISH)은 19 다음(좌하단 출발점 쪽)이므로 도착 라벨도 좌하단에 둔다 */
        svg += '<g font-weight="900" font-size="14">' +
          '<rect x="8" y="322" width="46" height="24" rx="12" fill="#144C9E"/><text x="31" y="339" text-anchor="middle" fill="#FFF6DD">' + LX('startLbl', '출발') + '</text>' +
          '<rect x="8" y="292" width="46" height="24" rx="12" fill="#A8261A"/><text x="31" y="309" text-anchor="middle" fill="#FFF6DD">' + LX('finishLbl', '도착') + '</text></g>';
        svg += '<rect x="11" y="11" width="338" height="338" rx="14" fill="url(#yutVig)"/>';
        svg += '</svg>';
        boardSvg.innerHTML = svg;
      })();
      /* 2026-12-24 #72186 — 깨진 태그(여는 내 말 span·닫는 AI 말 span 누락) 교정: 「🔴 AI 말내 말을 눌러 이동」 붙음 0 */
      legend.innerHTML = '<span class="yut__lbl yut__lbl--me">' + LX('lblMe', '🔵 내 말') + '</span>' + '<span class="yut__lbl yut__lbl--ai">' + LX('lblAi', '🔴 AI 말') + '</span>' + '<span class="yut__lbl">' + L('legendHint') + '</span>' + '<span class="yut__lbl yut__lbl--cham" data-yut-cham-rule="1">' + LX('chamRule', '') + '</span>';

      function xyFor(node) { if (node === CHAM) return [74, 294]; return NODES[node] || [180, 180]; }
      function paint() {
        if (!alive) return;
        KP.clear(pieceLayer);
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
            var xy = xyFor(p.pos);
            var isMine = who === 'me';
            var canMove = isMine && gm.turn === 'me' && gm.phase === 'pick' && gm.cur != null && !(gm.cur < 0 && p.pos === 0);
            var el = document.createElement(canMove ? 'button' : 'span');
            el.className = 'yutpiece yutpiece--' + who + (canMove ? ' is-selectable' : '') + (lastMoved && lastMoved.who === who && lastMoved.pos === p.pos ? ' is-last' : '') + (grp.length > 1 ? ' is-stack' : '');
            el.style.left = (xy[0] / 360 * 100) + '%';
            el.style.top = (xy[1] / 360 * 100) + '%';
            el.textContent = grp.length > 1 ? String(grp.length) : (p.pos === CHAM ? '★' : '●');
            el.setAttribute('data-yut-piece', who + ':' + p.pos);
            if (p.pos === CHAM) { el.classList.add('yutpiece--cham'); el.setAttribute('data-yut-cham', who); el.title = LX('chamLbl', '참먹이'); }
            if (canMove) {
              el.type = 'button';
              el.setAttribute('data-yut-move', String(p.pos));
              el.setAttribute('aria-label', p.pos === CHAM ? LX('chamLbl', '참먹이') + ' — ' + LX('chamMsg', '') : Lf('moveAria', { n: p.pos }));
              el.addEventListener('click', function () { humanMove(p.pos); });
            }
            pieceLayer.appendChild(el);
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
        throwBtn.disabled = !(gm.turn === 'me' && gm.phase === 'ready');
      }
      var countBar = KP.h('div', { class: 'yut__chip', id: 'yut-count' });
      root.insertBefore(countBar, boardWrap);

      function renderSticks(kind, rolling) {
        KP.clear(sticks);
        var pat = stickPattern(kind || 'do');
        pat.forEach(function (face, i) {
          var el = document.createElement('span');
          el.className = 'yutstick yutstick--' + face + (face === 'f' ? ' is-up' : ' is-down') + (rolling ? ' is-rolling' : '') + (i === 0 ? ' is-marked-stick' : '') + (face === 'f' && i === 0 ? ' is-backstick' : '');
          el.style.setProperty('--d', (i * 0.09) + 's');
          el.innerHTML = stickFaceSvg(face, i === 0);
          sticks.appendChild(el);
        });
      }

      /* ---------- 멍석 위 3D 윷가락 비행 ---------- */
      var SPOTS = [[22, 34, -5], [41, 34, 3], [60, 34, -2], [79, 34, 4]];
      var flyEndCount = 0;
      function rnd(a, b) { return a + Math.random() * (b - a); }
      function clearFlight() { if (flyClearTimer) { clearTimeout(flyClearTimer); flyClearTimer = 0; } try { KP.clear(flightLayer); } catch (eCF) {} }
      function prefersReducedMotion() { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (ePR) { return false; } }
      function flySticks(kind) {
        clearFlight();
        /* 2026-12-24 #72186 — prefers-reduced-motion 이면 비행 레이어를 아예 쓰지 않는다 */
        if (prefersReducedMotion()) return;
        var pat = stickPattern(kind || 'do');
        var W = boardWrap.clientWidth || 360, H = boardWrap.clientHeight || 360;
        /* 던질 때마다 다른 위치·각도·회전·튀김 높이 — 매번 같은 그림이 나오지 않는다 */
        var baseAng = rnd(-28, 28);
        flyEndCount = 0;
        pat.forEach(function (face, i) {
          var jx = rnd(-3, 3), jy = 0;
          var sp = [SPOTS[i][0] + jx, SPOTS[i][1] + jy, Math.round(baseAng * .35 + rnd(-14, 14))];
          var el = document.createElement('div');
          el.className = 'yutfly yutfly--' + (face === 'f' ? 'f' : 'b') + (i === 0 ? ' is-marked-stick' : '') + (face === 'f' ? ' is-up' : ' is-down');
          el.style.setProperty('--dx', ((sp[0] - 50) / 100 * W).toFixed(1) + 'px');
          el.style.setProperty('--dy', ((sp[1] - 88) / 100 * H).toFixed(1) + 'px');
          el.style.setProperty('--arc', (W * rnd(0.26, 0.5)).toFixed(0) + 'px');
          /* 착지 면: 배(f)는 360의 배수, 등(b)은 180 + 360의 배수로 끝나야 정확히 그 면이 위로 온다 */
          var turns = Math.floor(rnd(2, 5));
          el.style.setProperty('--spin', String((face === 'f' ? 360 * turns : 180 + 360 * turns)));
          el.style.setProperty('--rz', sp[2] + 'deg');
          el.style.setProperty('--delay', Math.round(rnd(0, 110)) + 'ms');
          el.style.setProperty('--wob', (rnd(-10, 10)).toFixed(1) + 'px');
          el.innerHTML = '<div class="yutfly__flip"><div class="yutfly__face yutfly__face--front">' + stickFaceSvg('f', i === 0) + '</div>' +
            '<div class="yutfly__face yutfly__face--back">' + stickFaceSvg('b', i === 0) + '</div></div>';

          try { el.addEventListener('animationend', function () { flyEndCount++; if (flyEndCount >= pat.length) clearFlight(); }); } catch (eAe) {}
          flightLayer.appendChild(el);
        });
      }

      function setStatus(t) { status.textContent = t; }
      function say(key) {
        try { if (KP.sfx && KP.sfx.speakClip) KP.sfx.speakClip(key); } catch (e) {}
        try { resultChip.setAttribute('data-yut-voice', key); } catch (e2) {}
      }

      function startThrow(who) {
        if (!alive) return;
        gm.phase = 'anim';
        throwBtn.disabled = true;
        var kind = rollThrow(gm.rnd);
        renderSticks(kind, true);
        flySticks(kind);
        /* 2026-12-24 #72186 — 안전 타이머 1400ms: 완료 콜백이 어떤 이유로든 못 비워도 판 하단 잔류 0 */
        if (flyClearTimer) clearTimeout(flyClearTimer);
        flyClearTimer = setTimeout(clearFlight, 1300);
        if (KP.sfx && KP.sfx.play) { KP.sfx.play('yutThrow'); KP.sfx.play('yut'); }
        timer = setTimeout(function () { if (alive && KP.sfx && KP.sfx.play) KP.sfx.play('yutLand'); }, 560);
        setStatus(Lf(who === 'me' ? 'throwingYou' : 'throwingAi', {}));
        paint();
        timer = setTimeout(function () {
          if (!alive) return;
          /* 2026-12-24 #72186 — 착지한 윷가락을 0.5초 보여 준 뒤 비행 레이어를 깔끔히 비운다(잔류 0) */

          clearFlight();
          renderSticks(kind, false);
          gm.cur = THROW_STEPS[kind];
          /* 2026-12-23 fix: 판 위에 내 말이 없으면 백도는 도(1칸 전진)로 처리 */
          if (kind === 'back' && !gm[who].some(function (p) { return p.pos > 0 && p.pos !== FINISH; })) gm.cur = 1;
          var stepTxt = (kind === 'back') ? LX('stepBack', '뒤로 1칸') : Lf('stepN', { n: THROW_STEPS[kind] });
          var stampTxt = THROW_LABEL[kind] + ' (' + stepTxt + ((kind === 'yut' || kind === 'mo') ? ' · ' + LX('stampBonus', '한 번 더!') : '') + ')';
          resultChip.setAttribute('data-yut-kind', kind);
          resultChip.textContent = stampTxt;
          resultChip.classList.remove('is-pop'); void resultChip.offsetWidth; resultChip.classList.add('is-pop');
          if (KP.sfx && KP.sfx.play) KP.sfx.play(kind === 'yut' || kind === 'mo' ? 'ok' : 'click');
          say(VOICE_BY_KIND[kind] || 'ydo');
          if (CALL_BY_KIND[kind] && KP.voice && KP.voice.callout) {
            KP.voice.callout(CALL_BY_KIND[kind], who === 'me' ? 'me' : 'opp', { text: BADGE_BY_KIND[kind], sub: (kind === 'yut' || kind === 'mo') ? L('bonusMsg') : '', ms: 1400, ko: true });
            try { resultChip.setAttribute('data-yut-voice', CALL_BY_KIND[kind]); } catch (e3) {}
          } else if (kind === 'yut' || kind === 'mo') {
            KP.act && KP.act.show(kind === 'mo' ? '🌕' : '🥢', BADGE_BY_KIND[kind], { ms: 950, sub: L('bonusMsg') });
          } else {
            KP.act && KP.act.show(kind === 'back' ? '↩️' : '🥢', BADGE_BY_KIND[kind], { ms: 850 });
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
            setStatus(Lf('pickMsg', { r: THROW_LABEL[kind] }));
            paint();
          } else {
            var idx = aiPick(gm, gm.cur, lv, gm.rnd);
            if (idx == null) {
              setStatus(L('aiNoMove'));
              gm.phase = 'ready'; gm.cur = null; gm.turn = 'me'; throwBtn.disabled = false; paint();
              return;
            }
            setStatus(Lf('aiPickMsg', { r: THROW_LABEL[kind] }));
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
          if (KP.voice && KP.voice.callout) {
            KP.voice.callout('japatta', who === 'me' ? 'me' : 'opp', { text: LX('calCapture', '잡았다!'), ms: 1450, ko: true });
            try { resultChip.setAttribute('data-yut-voice', 'japatta'); } catch (e4) {}
          } else {
            say('ycatch');
            KP.act && KP.act.show('💥', LX('calCapture', '잡았다!'), { ms: 1200, sub: who === 'me' ? '🙋' : '🤖' });
          }
        } else if (res.finished) {
          msg = Lf('finishMsg', { who: who === 'me' ? whoMe() : '🤖 AI', n: res.finished });
          celebrateFinish(who, fromPos, res.finished);
        } else if (upN) {
          msg = Lf('moveMsg', { who: who === 'me' ? whoMe() : '🤖 AI' });
          if (KP.sfx && KP.sfx.play) KP.sfx.play('yutMove');
          say('yup');
          KP.act && KP.act.show('🤝', LX('calCarry', '업어!'), { ms: 1000 });
        } else if (res.pos === CHAM) {

          msg = (who === 'me' ? whoMe() : '🤖 AI') + ' · ' + LX('chamLbl', '참먹이') + '! ' + LX('chamMsg', '다음 이동이면 골인!');
          if (KP.sfx && KP.sfx.play) KP.sfx.play('yutMove');
          try { KP.act && KP.act.show('★', LX('chamLbl', '참먹이'), { ms: 1100, sub: LX('chamMsg', '') }); } catch (eCm) {}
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
        try { KP.act && KP.act.show('🎉', LX('calFinish', '났다! (완주)'), { ms: 1500, sub: (who === 'me' ? whoMe() : '🤖 AI') }); } catch (eA) {}
        try { if (KP.voice && KP.voice.callout) KP.voice.callout('yfinish', who === 'me' ? 'me' : 'opp', { text: LX('calFinish', '났다! (완주)'), ms: 1400, ko: true }); } catch (eV) {}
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
      renderSticks('do', false);
      paint();
      try { KP.track('yutnori_start', { stage: ctx.stage + 1 }); } catch (e) {}
    }
  });
})();
