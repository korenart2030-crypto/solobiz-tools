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
