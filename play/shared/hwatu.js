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

  function newRound(seed, stage) {
    var deck = KP.shuffle(makeDeck(), KP.rng((seed || 1) >>> 0));
    var st = { stage: stage || 0, seed: seed || 1, rnd: KP.rng(((seed || 1) + 7919) >>> 0),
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
    /* 단계별 AI 실력: 낮은 단계는 가끔 엉뚱한 패를 내고, 높은 단계는 항상 최선수 */
    var stg = (st.stage != null) ? st.stage : 0;
    var blunder = Math.max(0, 0.16 - stg * 0.009);
    if (blunder > 0 && st.rnd && st.rnd() < blunder) {
      var ri = Math.floor(st.rnd() * hand.length);
      return Math.min(hand.length - 1, Math.max(0, ri));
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
      var idx = (st.forcedIdx != null) ? st.forcedIdx : (who === 'a' ? aiChoosePlay(st) : st.pendingHandIdx);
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
      /* 따닥(쪽): 낸 패로 가져온 뒤 뒤집은 패로도 같은 달을 또 가져옴 */
      if (evs[0] && evs[0].took && r2.took && evs[0].card.m === sc.m) evs.push({ t: 'ttadak', who: who, month: sc.m });
      /* 쓰리뻑: 바닥에 같은 달 패가 3장 쌓임 */
      if (ppeok) {
        var fcnt = st.field.filter(function (f) { return f.m === sc.m; }).length;
        if (fcnt >= 3) evs.push({ t: 'threePpeok', who: who, month: sc.m });
      }
      /* 멍따: 상대가 흔들어 둔 달의 4번째 패를 내가 가져감 */
      var opp = who === 'p' ? 'a' : 'p';
      var takenMonths = [];
      if (evs[0] && evs[0].took) takenMonths.push(evs[0].card.m);
      if (r2.took) takenMonths.push(sc.m);
      takenMonths.forEach(function (mm) {
        if (st.decl[opp].indexOf(mm) >= 0) {
          st.decl[opp] = st.decl[opp].filter(function (x) { return x !== mm; });
          evs.push({ t: 'meongdda', who: who, victim: opp, month: mm });
        }
      });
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


  /* ============================ 1:1 친선 대결 — 공정 시드(Worker crypto) 셔플 · 좌석별 손패(시드 결정론) · 고/스톱 릴레이 ============================ */
  function hwatuDuel(root, ctx, Dm) {
    var seed = (Dm.seed >>> 0) || 1;
    var st = newRound(seed, 15);
    var myT = Dm.seat === 1 ? 'p' : 'a', opT = myT === 'p' ? 'a' : 'p';
    var alive = true, actor = 'p', pending = null, applied = 0, localSeqs = {};
    ctx.onCleanup(function () { alive = false; });

    var status = KP.h('div', { class: 'statusbar hw__status', 'aria-live': 'polite', 'data-hw-status': '1' });
    var scoreLine = KP.h('div', { class: 'hw__score', 'data-hw-score': '1' });
    var aiRow = KP.h('div', { class: 'hw__row hw__row--ai' });
    var fieldRow = KP.h('div', { class: 'hw__field', 'data-hw-field': '1' });
    var meHead = KP.h('div', { class: 'hw__rowhead' });
    var handRow = KP.h('div', { class: 'hw__hand', 'data-hw-handrow': '1' });
    var gotRow = KP.h('div', { class: 'hw__gotrow' });
    var ctrl = KP.h('div', { class: 'hw__ctrl' });
    var slot = KP.h('div', { class: 'hw__slot' });
    root.appendChild(KP.h('div', { class: 'hw' }, [scoreLine, status, aiRow, fieldRow, meHead, handRow, gotRow, ctrl, slot]));

    function got(who) { return who === 'p' ? st.pGot : st.aGot; }
    function hand(who) { return who === 'p' ? st.pHand : st.aHand; }
    function other(w) { return w === 'p' ? 'a' : 'p'; }
    function myScore() { return scoreOf(got(myT)).total; }
    function opScore() { return scoreOf(got(opT)).total; }

    function paint() {
      if (!alive) return;
      scoreLine.textContent = KP.t('duelScore', { me: KP.t('duelYou'), m: myScore(), rival: KP.t('duelRival'), r: opScore() }) + (st.goCount ? ' · ' + L('go') + ' ' + st.goCount : '');
      /* 상대 */
      KP.clear(aiRow);
      aiRow.appendChild(KP.h('div', { class: 'hw__who' }, [KP.h('b', { text: KP.t('duelRival') }), KP.h('span', { text: ' ' + Lf('aiHandLabel', { n: hand(opT).length }) })]));
      var backs = KP.h('div', { class: 'hw__backs' });
      for (var i = 0; i < hand(opT).length; i++) backs.appendChild(KP.h('span', { class: 'hwback' }));
      aiRow.appendChild(backs);
      var agot = KP.h('div', { class: 'hw__got' });
      got(opT).forEach(function (c) { agot.appendChild(miniChip(c)); });
      aiRow.appendChild(agot);
      /* 바닥 */
      KP.clear(fieldRow);
      st.field.forEach(function (c) { fieldRow.appendChild(cardEl(c, 'hwcard--field')); });
      if (!st.field.length) fieldRow.appendChild(KP.h('span', { class: 'hw__empty', text: L('nothing') }));
      /* 내 손패 */
      KP.clear(meHead);
      meHead.appendChild(KP.h('b', { text: KP.t('duelYou') }));
      meHead.appendChild(KP.h('span', { text: ' · ' + Lf('myHandLabel', { n: hand(myT).length }) }));
      KP.clear(handRow);
      var canPlay = !st.over && actor === myT && !pending;
      hand(myT).forEach(function (c, idx) {
        var b = cardEl(c, 'hwcard--hand', 'button');
        b.type = 'button'; b.setAttribute('data-hw-hand', String(idx));
        b.disabled = !canPlay;
        b.addEventListener('click', function () { if (canPlay) send({ h: idx }); });
        handRow.appendChild(b);
      });
      /* 내가 모은 패 */
      KP.clear(gotRow);
      gotRow.appendChild(KP.h('span', { class: 'hw__gotlabel', text: L('myGotLabel') + ' (' + myScore() + '):' }));
      got(myT).forEach(function (c) { gotRow.appendChild(miniChip(c)); });
      /* 상태 */
      if (st.over) status.textContent = L('winTitle');
      else if (pending === myT) status.textContent = Lf('myChallenge', { n: myScore() });
      else if (actor === myT) status.textContent = KP.t('duelMyTurn');
      else status.textContent = KP.t('duelOppTurn');
      /* 고/스톱 · 더미 뽑기 */
      KP.clear(ctrl);
      if (!st.over && pending === myT) {
        var bGo = KP.h('button', { class: 'btn btn--ghost hw__btn', type: 'button', 'data-hw-go': '1' }, L('btnGo'));
        var bStop = KP.h('button', { class: 'btn btn--primary hw__btn', type: 'button', 'data-hw-stop': '1' }, L('btnStop'));
        bGo.addEventListener('click', function () { send({ go: 1 }); });
        bStop.addEventListener('click', function () { send({ stop: 1 }); });
        ctrl.appendChild(bGo); ctrl.appendChild(bStop);
      } else if (!st.over && actor === myT && !hand(myT).length && st.stock.length && !pending) {
        var bDraw = KP.h('button', { class: 'btn btn--primary hw__btn', type: 'button', 'data-hw-draw': '1' }, L('btnDraw'));
        bDraw.addEventListener('click', function () { send({ d: 1 }); });
        ctrl.appendChild(bDraw);
      }
      root.setAttribute('data-hw-turn', st.over ? 'over' : (pending === myT ? 'choice' : actor));
    }
    function duelEnd(res0) {
      if (st.over) return;
      st.over = true; pending = null;
      paint();
      if (res0.draw) { Dm.finish('draw', {}); status.textContent = L('drawTitle'); return; }
      var res = res0.settle, win = res.winner === myT;
      status.textContent = win ? L('winTitle') : L('loseTitle');
      Dm.finish(win ? 'win' : 'loss', { nyang: { score: res.score, mult: res.mult || 1 } });
    }
    function advance(who) {
      pending = null;
      if (!st.pHand.length && !st.stock.length) { duelEnd(finishExhausted(st)); return; }
      actor = other(who);
    }
    function applyAct(act, who) {
      if (!act || st.over) return;
      if (act.stop) { duelEnd({ draw: false, settle: settle(st, who, 'stop') }); return; }
      if (act.go) {
        st.goCount++; st.goBy.push(who); st.log.push(L('btnGo'));
        if (KP.act && KP.act.show) KP.act.show('☝️', '고!', { sfx: 'gogo', speak: '고!' });
        advance(who); return;
      }
      if (act.d) {
        st.pendingHandIdx = null; st.forcedIdx = null;
        var evs0 = takeTurnCore(st, who);
        if (KP.sfx) KP.sfx.play('card');
        if (scoreOf(got(who)).total >= 7) { pending = who; return; }
        advance(who); return;
      }
      if (act.h != null) {
        st.forcedIdx = act.h;
        var evs = takeTurnCore(st, who);
        st.forcedIdx = null;
        if (KP.sfx) KP.sfx.play('card');
        if (scoreOf(got(who)).total >= 7) { pending = who; return; }
        advance(who); return;
      }
    }
    function send(act) {
      if (st.over) return;
      applyAct(act, myT);
      /* 끝내는 수(스톱)라도 상대에게 전달되도록 항상 전송 — duel.js moveChain이 결과 POST보다 먼저 보냄 */
      var seq = Dm.send(act);
      if (seq != null) localSeqs[seq] = 1;
      applied++;
      paint();
    }
    function onRemote(moves) {
      if (st.over) return;
      while (applied < moves.length) {
        var e = moves[applied]; applied++;
        if (e && e.seq != null && localSeqs[e.seq]) { delete localSeqs[e.seq]; continue; }
        var who = (e && e.by === 'host') ? 'p' : 'a';
        applyAct(e.m, who);
        if (st.over) { paint(); return; }
      }
      paint();
    }
    /* 기존 수 재생 (새로고침·재렌더 대비) */
    (Dm.moves || []).forEach(function (e, i) {
      if (st.over) return;
      var who = e.by === 'host' ? 'p' : 'a';
      applyAct(e.m, who);
    });
    applied = (Dm.moves || []).length;
    Dm.watch(onRemote);
    paint();
  }
  KP.logic = KP.logic || {};
  KP.logic.hwatuDuel = hwatuDuel;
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
  function svgFor(c) {
    if (KP.art && KP.art.wafuCard) return KP.art.wafuCard(c, { mode: 'ko', ui: UI });
    return '';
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
  var STAGE_COUNT = 16;
  var STAGES = []; for (var i = 0; i < STAGE_COUNT; i++) STAGES.push({ n: i });

  KP.register('hwatu', {
    titleKey: 'g_hwatu',
    stages: STAGES,
    render: function (root, ctx) {
      var D = ctx.duel || null;
      if (D && KP.logic && KP.logic.hwatuDuel) return KP.logic.hwatuDuel(root, ctx, D);
      var big = !!(window.KP.room && KP.room.bigFor && KP.room.bigFor('hwatu'));
      var seed = big ? (((Date.now() & 0x7fffffff) ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0) : (7100 + ctx.stage * 97);
      var st = newRound(seed, big ? 15 : ctx.stage);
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

      function actShow(emoji, text, sfxName) {
        if (KP.act && KP.act.show) KP.act.show(emoji, text, { sfx: sfxName || 'gogo', speak: text });
      }
      function dumpEvents(evs) {
        evs.forEach(function (e) {
          if (e.t === 'bomb') { logLine(Lf('bomb', { month: e.month + (UI.monthUnit || '') })); actShow('💥', '폭탄!'); if (KP.sfx) KP.sfx.play('gogo'); }
          else if (e.t === 'shake') { logLine(Lf('shake', { month: e.month + (UI.monthUnit || '') })); actShow('🫨', '흔들기!'); }
          else if (e.t === 'shakeHit') { logLine(Lf('shakeHit', { month: e.month + (UI.monthUnit || '') })); actShow('🫨', '흔들기 성공!'); }
          else if (e.t === 'ttadak') { logLine('따닥!'); actShow('✌️', '따닥!'); }
          else if (e.t === 'threePpeok') { logLine('쓰리뻑!'); actShow('💥💥💥', '쓰리뻑!'); }
          else if (e.t === 'meongdda') { logLine('멍따!'); actShow('😵', '멍따!'); }
          else if (e.t === 'play') {
            logLine(e.who === 'p' ? Lf('youPlayed', { card: cardLabel(e.card) }) : Lf('aiPlayed', { card: cardLabel(e.card) }));
            if (KP.sfx) KP.sfx.play('card');
            if (e.took) logLine(Lf('took', { card: cardLabel(e.fieldCard || e.card) }));
            else logLine(Lf('toField', { card: cardLabel(e.card) }));
          } else if (e.t === 'draw') {
            logLine(Lf('drawCard', { card: cardLabel(e.card) }));
            if (e.took) logLine(Lf('drawTook', { card: cardLabel(e.card) }));
            else if (e.ppeok) { logLine(L('ppeok')); actShow('💥', '뻑!', 'bad'); }
          }
        });
      }
      function goName(n) {
        return n === 1 ? '원고!' : n === 2 ? '투고!' : n === 3 ? '쓰리고!' : n === 4 ? '포고!' : n === 5 ? '파이브고!' : '식스고!';
      }
      function goEmoji(n) {
        return n === 1 ? '☝️' : n === 2 ? '✌️' : n === 3 ? '🤟' : n === 4 ? '🖖' : n === 5 ? '🖐️' : '🤙';
      }
      function goAct(n) {
        var nm = goName(n);
        if (KP.act && KP.act.show) KP.act.show(goEmoji(n), nm, { sfx: 'gogo', speak: nm, num: n, sub: n + '고' });
        if (KP.sfx) KP.sfx.play('gogo');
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
          var sg = big ? 15 : (ctx.stage || 0);
          var shouldStop = sg < 4 ? ((as >= 7 && remaining <= 12) || (as >= 8))
            : (sg < 10 ? ((as >= 8) || st.goCount >= 1 || remaining <= 8)
              : (sg < 14 ? ((as >= 9) || st.goCount >= 2 || remaining <= 6)
                : ((as >= 11 && remaining <= 12) || st.goCount >= 2 || (remaining <= 6 && as >= 8))));
          if (shouldStop) {
            aiBusy = false;
            logLine(L('aiStop'));
            if (KP.act && KP.act.show) KP.act.show('🛑', '스톱!', { sfx: 'stop', speak: '스톱!' });
            finishRound({ draw: false, settle: settle(st, 'a', 'stop') });
            return;
          }
          st.goCount++; st.goBy.push('a'); logLine(L('aiGo')); goAct(st.goCount);
        }
        if (!st.aHand.length && !st.stock.length) { aiBusy = false; finishRound(finishExhausted(st)); return; }
        aiBusy = false; st.turn = 'p'; paint();
      }
      function doGo() {
        if (!alive || !awaiting) return;
        awaiting = false; st.goCount++; st.goBy.push('p'); logLine(L('btnGo'));
        goAct(st.goCount);
        paint(); advanceAfterHuman();
      }
      function doStop() {
        if (!alive || !awaiting) return;
        awaiting = false;
        if (KP.act && KP.act.show) KP.act.show('🛑', '스톱!', { sfx: 'stop', speak: '스톱!' });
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
          var dbox = ctx.loseStage({ title: L('drawTitle'), sub: L('drawSub') });
          dbox.setAttribute('data-hw-result', 'draw');
          slot.appendChild(dbox);
          if (KP.pwa && KP.pwa.onRoundComplete) { try { KP.pwa.onRoundComplete(); } catch (e) {} }
          return;
        }
        var res = res0.settle;
        var win = res.winner === 'p';
        if (win) {
          var cleared = ctx.clearStage({ title: L('winTitle'), sub: Lf('winSub', { score: res.score }), nyang: { score: res.score, mult: res.mult || 1 } });
          cleared.setAttribute('data-hw-result', 'win');
          cleared.setAttribute('data-hw-score-final', String(res.score));
          /* clearStage 결과 상자에 점수 내역을 합쳐 보여준다 */
          cleared.insertBefore(breakdownHtml(res), cleared.querySelector('.ctrls'));
          slot.appendChild(cleared);
        } else {
          var box = ctx.loseStage({ title: L('loseTitle'), sub: Lf('loseSub', { score: res.score }), nyang: { score: res.score, mult: res.mult || 1 } });
          box.setAttribute('data-hw-result', 'lose'); box.setAttribute('data-hw-score-final', String(res.score));
          box.insertBefore(breakdownHtml(res), box.querySelector('.resultstats'));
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
