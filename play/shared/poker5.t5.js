/* GAMEOK v6(pack3) — 5장 드로우 포커 (카드 교환 · 족보 점수제 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  /* 2026-12-22 Wave 2 — 피아 방향성 콜아웃(나=아래 · 상대=위) */
  function vc(who, key, extra, opts) { try { if (KP.voice && KP.voice.game) return KP.voice.game(who, key, extra, opts); } catch (e) {} return false; }
  var ROUNDS = [3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6];
  var AI_LV = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
  var STAGES = [];
  for (var i = 0; i < 16; i++) STAGES.push({ rounds: ROUNDS[i], lv: AI_LV[i] });
  var SUITS = ['♠', '♥', '♦', '♣'];
  var RNAMES = ['', '', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

  function makeDeck(rnd) {
    var d = [];
    for (var s = 0; s < 4; s++) for (var r = 2; r <= 14; r++) d.push({ s: s, r: r });
    return KP.shuffle(d, rnd);
  }
  function sortHand(h) { return h.slice().sort(function (a, b) { return b.r - a.r || a.s - b.s; }); }
  function evalHand(cards) {
    var c = sortHand(cards).map(function (x) { return x.r; });
    var counts = {}; c.forEach(function (r) { counts[r] = (counts[r] || 0) + 1; });
    var vals = Object.keys(counts).map(Number).sort(function (a, b) { return counts[b] - counts[a] || b - a; });
    var flush = cards.every(function (x) { return x.s === cards[0].s; });
    var uniq = c.filter(function (v, i, a) { return i === 0 || v !== a[i - 1]; });
    var straight = false, high = 0;
    if (uniq.length === 5) {
      if (uniq[0] - uniq[4] === 4) { straight = true; high = uniq[0]; }
      if (uniq[0] === 14 && uniq[1] === 5 && uniq[4] === 2) { straight = true; high = 5; }
    }
    var shape = vals.map(function (v) { return counts[v]; }).join('');
    var cat = 0, tie = vals.slice();
    if (straight && flush) { cat = high === 14 ? 9 : 8; tie = [high]; }
    else if (shape === '41') { cat = 7; }
    else if (shape === '32') { cat = 6; }
    else if (flush) { cat = 5; }
    else if (straight) { cat = 4; tie = [high]; }
    else if (shape === '311') { cat = 3; }
    else if (shape === '221') { cat = 2; }
    else if (shape === '2111') { cat = 1; }
    else { cat = 0; }
    /* 2026-12-23 fix: tie(=vals)는 이미 [그룹 랭크 내림차순 → 키커 내림차순]으로 정렬돼 있어
       15진 가중치 사전식 합산만으로 충분하다. 키커를 다시 더하던 블록을 제거(이중 가산으로 순위 역전). */
    var score = cat * 1000000;
    for (var i = 0; i < 5; i++) score += (tie[i] || 0) * Math.pow(15, 4 - i);
    return { cat: cat, score: score, name: KP.t('pk_h' + cat) };
  }
  /* 남은 47장 덱에서 교체 EV를 계산해 가장 좋은 keep 부분집합(32개)을 고른다.
     스트레이트·플러시 드로우까지 인식. 저난이도(lv<=4)만 가끔 무작위 버리기. */
  function bestKeepByEV(hand, step3, rnd) {
    var used = {}, i;
    hand.forEach(function (c) { used[c.s + ':' + c.r] = 1; });
    var deck = [];
    for (var s = 0; s < 4; s++) for (var r = 2; r <= 14; r++) if (!used[s + ':' + r]) deck.push({ s: s, r: r });
    var bestDrop = null, bestEv = -1, secondDrop = null, secondEv = -1;
    for (var mask = 0; mask < 32; mask++) {
      var keep = [], drop = [];
      for (i = 0; i < 5; i++) { if (mask & (1 << i)) keep.push(i); else drop.push(i); }
      if (drop.length > 3 || keep.length === 0) continue;
      var kept = keep.map(function (x) { return hand[x]; });
      var ev = 0, n = 0, a, b2, c2;
      if (drop.length === 0) { ev = evalHand(hand).score; n = 1; }
      else if (drop.length === 1) {
        for (a = 0; a < deck.length; a++) { ev += evalHand(kept.concat([deck[a]])).score; n++; }
      } else if (drop.length === 2) {
        for (a = 0; a < deck.length; a++) for (b2 = a + 1; b2 < deck.length; b2++) {
          ev += evalHand(kept.concat([deck[a], deck[b2]])).score; n++;
        }
      } else {
        /* 3장 교체는 표본 간격으로 근사(성능) */
        var stp = step3 || 5;
        for (a = 0; a < deck.length; a += stp) for (b2 = a + 1; b2 < deck.length; b2 += stp) for (c2 = b2 + 1; c2 < deck.length; c2 += stp) {
          ev += evalHand(kept.concat([deck[a], deck[b2], deck[c2]])).score; n++;
        }
      }
      ev = ev / Math.max(1, n);
      
      var evJ = rnd ? ev * (1 + (rnd() - 0.5) * 0.05) : ev;
      if (evJ > bestEv) { secondEv = bestEv; secondDrop = bestDrop; bestEv = evJ; bestDrop = drop; }
      else if (evJ > secondEv) { secondEv = evJ; secondDrop = drop; }
    }
    
    if (rnd && secondDrop && secondEv > 0 && rnd() < 0.10 && secondEv >= bestEv * 0.93) return secondDrop;
    return bestDrop || [];
  }
  function aiKeepIdx(hand, level, rnd) {
    /* 저난이도(lv<=4)만 가끔 무작위 버리기 · 고난이도(lv>=5)는 EV 기반 + 제어된 미세 변동 */
    if (level <= 4 && rnd() < (level <= 2 ? 0.45 : 0.12)) return [0, 1, 2];
    if (level >= 5) return bestKeepByEV(hand, level >= 7 ? 4 : 5, rnd);
    var best = [], bestScore = -1;
    var counts = {}; hand.forEach(function (c, i) { (counts[c.r] = counts[c.r] || []).push(i); });
    var keep = [];
    Object.keys(counts).forEach(function (k) { if (counts[k].length >= 2) keep = keep.concat(counts[k]); });
    if (!keep.length) {
      var sCount = {}; hand.forEach(function (c, i) { (sCount[c.s] = sCount[c.s] || []).push(i); });
      var fs = Object.keys(sCount).sort(function (a, b) { return sCount[b].length - sCount[a].length; })[0];
      if (sCount[fs].length >= 4) keep = sCount[fs].slice();
    }
    if (!keep.length) {
      var sorted = hand.map(function (c, i) { return i; }).sort(function (a, b) { return hand[b].r - hand[a].r; });
      keep = sorted.slice(0, level >= 5 ? 3 : 2);
    }
    var drop = [];
    for (var i = 0; i < 5; i++) if (keep.indexOf(i) < 0) drop.push(i);
    while (drop.length > 3) drop.pop();
    return drop;
  }
  KP.logic = KP.logic || {};
  KP.logic.poker5 = { STAGES: STAGES, makeDeck: makeDeck, evalHand: evalHand, sortHand: sortHand, aiKeepIdx: aiKeepIdx };

  KP.register('poker5', {
    titleKey: 'g_poker5', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage];
      var salt = (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0;
      var rnd = KP.rng(salt + ctx.stage * 137 + 11);
      var deck = [], di = 0;
      var round = 0, me = 0, ai = 0, over = false, phase = 'pick', dealAnim = true, dealSeq = 0;
      var myHand = [], aiHand = [], sel = {};
      var status = KP.h('div', { class: 'statusbar v6status', 'data-pk-status': '1', text: KP.t('pk_status') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-pk-chip': '1' });
      var table = KP.h('div', { class: 'v6wrap' });
      var myRow = KP.h('div', { class: 'v6hand', 'data-pk-me': '1' });
      var aiRow = KP.h('div', { class: 'v6hand', 'data-pk-ai': '1' });
      var msg = KP.v6.msg();
      var btnRow = KP.h('div', { class: 'v6row' });
      var drawBtn = KP.v6.btn(KP.t('pk_draw'), 'btn--primary', { 'data-pk-draw': '1' }, function () { doDraw(); });
      var standBtn = KP.v6.btn(KP.t('pk_stand'), 'btn--ghost', { 'data-pk-stand': '1' }, function () { doStand(); });
      btnRow.appendChild(drawBtn); btnRow.appendChild(standBtn);
      var holder = KP.h('div');
      table.appendChild(KP.h('div', { class: 'v6status', text: KP.t('pk_yourHand') })); table.appendChild(myRow);
      table.appendChild(KP.h('div', { class: 'v6status', text: KP.t('pk_aiHand') })); table.appendChild(aiRow);
      table.appendChild(btnRow); table.appendChild(msg);
      root.appendChild(status); root.appendChild(chip); root.appendChild(table); root.appendChild(holder);
      var pending = new Set();
      function later(fn, delay) {
        var wait = KP.pieceTime ? Math.max(delay, KP.pieceTime(delay)) : delay;
        var timer = setTimeout(function () { pending.delete(timer); fn(); }, wait);
        pending.add(timer);
      }
      ctx.onCleanup(function () { over = true; pending.forEach(function (t) { clearTimeout(t); }); pending.clear(); });

      function drawCard() { if (di >= deck.length) deck = KP.shuffle(makeDeck(rnd), rnd), di = 0; return deck[di++]; }
      function cardEl(c, back, ix) {
        if (back) {
          var bk = KP.h('div', { class: 'v6card v6card--art v6card--back', 'data-pk-card': 'back', 'aria-label': 'card back' });
          bk.innerHTML = (KP.art && KP.art.cardBack) ? KP.art.cardBack() : '?';
          return bk;
        }
        var red = c.s === 1 || c.s === 2;
        var el = KP.h('button', { class: 'v6card v6card--art' + (red ? ' v6card--red' : '') + (ix != null && sel[ix] ? ' is-sel' : ''), type: 'button', 'data-pk-card': String(c.r), 'data-pk-ix': ix != null ? String(ix) : '', 'aria-label': RNAMES[c.r] + SUITS[c.s] });
        if (KP.art && KP.art.playingCard) el.innerHTML = KP.art.playingCard(c.r === 14 ? 0 : c.r - 1, c.s);
        else el.innerHTML = '<b>' + RNAMES[c.r] + '</b><small>' + SUITS[c.s] + '</small>';
        var choosing = ix != null && phase === 'pick' && !over;
        el.disabled = !choosing || (!sel[ix] && Object.keys(sel).length >= 3);
        if (choosing) {
          el.setAttribute('aria-pressed', String(!!sel[ix]));
          el.addEventListener('click', function () { toggle(ix); });
        }
        return el;
      }
      function paint() {
        KP.logic.poker5.live = { myHand: myHand.slice(), aiHand: aiHand.slice(), phase: phase, round: round, over: over };
        chip.textContent = KP.t('pk_chip', { me: me, ai: ai });
        myRow.innerHTML = ''; aiRow.innerHTML = '';
        dealSeq = 0;
        function mark(el) { if (dealAnim) { el.classList.add('is-deal'); el.style.setProperty('--d', (dealSeq++ * 45) + 'ms'); } return el; }
        myHand.forEach(function (c, i) {
          var cel = cardEl(c, false, i);
          /* 2026-12-23 — 골드 힌트: 지금 바꿀 카드로 고를 수 있는 내 패(합법 선택)에 따뜻한 골드 테두리 */
          if (!cel.disabled && !sel[i]) { cel.classList.add('kp-gold-legal', 'kp-gold-legal--dim'); cel.setAttribute('data-pk-gold', '1'); }
          myRow.appendChild(mark(cel));
        });
        aiHand.forEach(function (c) { aiRow.appendChild(mark(cardEl(c, phase === 'pick'))); });
        if (dealAnim && KP.v6 && KP.v6.sfx) KP.v6.sfx('card');
        dealAnim = false;
        drawBtn.disabled = phase !== 'pick'; standBtn.disabled = phase !== 'pick';
        if (phase === 'show') status.textContent = evalHand(myHand).name + ' : ' + evalHand(aiHand).name;
      }
      function toggle(i) {
        if (phase !== 'pick' || over) return;
        if (sel[i]) delete sel[i]; else {
          if (Object.keys(sel).length >= 3) { KP.v6.setMsg(msg, KP.t('pk_status'), true); return; }
          sel[i] = true;
        }
        KP.v6.sfx('card'); paint();
      }
      function dealRound() {
        if (over) return;
        // Reserve both hands and up to three replacements per player before dealing.
        if (deck.length - di < 16) { deck = KP.shuffle(makeDeck(rnd), rnd); di = 0; }
        myHand = [drawCard(), drawCard(), drawCard(), drawCard(), drawCard()];
        aiHand = [drawCard(), drawCard(), drawCard(), drawCard(), drawCard()];
        sel = {}; phase = 'pick'; dealAnim = true;
        status.textContent = KP.t('pk_status');
        KP.v6.setMsg(msg, '');
        paint();
      }
      function finishRound(myE, aiE) {
        var handTx = myE.name + ' vs ' + aiE.name;
        if (myE.score > aiE.score) { me++; KP.v6.setMsg(msg, myE.name + ' — ' + KP.t('v6_meWin')); KP.v6.sfx('win'); vc('me', myE.cat >= 4 ? 'hand' : 'win', '', { ms: 1450, sub: handTx, text: myE.cat >= 4 ? myE.name : undefined }); }
        else if (myE.score < aiE.score) { ai++; KP.v6.setMsg(msg, aiE.name + ' — ' + KP.t('v6_aiWin'), true); KP.v6.sfx('lose'); vc('opp', 'lose', '', { ms: 1450, sub: handTx }); }
        else { KP.v6.setMsg(msg, KP.t('v6_draw')); vc('me', 'draw', '', { ms: 1300, sub: handTx }); }
        chip.textContent = KP.t('pk_chip', { me: me, ai: ai });
        round++;
        var needMore = round < cfg.rounds || (me === ai && round >= cfg.rounds);
        if (!needMore) { later(finish, 800); return; }
        later(dealRound, 900);
      }
      function doDraw() {
        if (phase !== 'pick' || over) return;
        if (KP.sfx) KP.sfx.play('chip');
        var idxs = Object.keys(sel).map(Number);
        sel = {}; phase = 'show';
        idxs.forEach(function (i) { myHand[i] = drawCard(); });
        var drop = aiKeepIdx(aiHand, cfg.lv, Math.random);
        drop.forEach(function (i) { aiHand[i] = drawCard(); });
        KP.v6.sfx('card');
        paint();
        later(function () { finishRound(evalHand(myHand), evalHand(aiHand)); }, 500);
      }
      function doStand() {
        if (phase !== 'pick' || over) return;
        if (KP.sfx) KP.sfx.play('chip');
        sel = {}; phase = 'show';
        // 상대는 그대로 두거나 약한 경우 교환
        if (cfg.lv >= 4 && Math.random() < 0.5) {
          var drop = aiKeepIdx(aiHand, cfg.lv, Math.random);
          drop.forEach(function (i) { aiHand[i] = drawCard(); });
        }
        paint();
        later(function () { finishRound(evalHand(myHand), evalHand(aiHand)); }, 500);
      }
      function finish() {
        over = true;
        if (me >= ai) {
          KP.v6.win(holder, ctx, { title: KP.t('pk_win'), subKey: 'pk_winSub', vars: { me: me, ai: ai }, speak: KP.t('pk_win') });
          status.textContent = KP.t('pk_win');
          vc('me', 'win', '', { ms: 1500, sub: me + ' : ' + ai });
        } else {
          KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'pk_loseSub', vars: { me: me, ai: ai } });
          status.textContent = KP.t('v6_loseTitle');
          vc('opp', 'lose', '', { ms: 1500, sub: me + ' : ' + ai });
        }
        KP.logic.poker5.live = { me: me, ai: ai };
      }
      deck = KP.shuffle(makeDeck(rnd), rnd);
      dealRound();
    }
  });
})();
