/* GAMEOK v6(pack3) — 하트 카드 게임 (4인 트릭 · 3 AI · 달 쏘기 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  /* 2026-12-22 Wave 2 — 피아 방향성 콜아웃(나=아래 · 상대 AI=위) */
  function vc(who, key, extra, opts) { try { if (KP.voice && KP.voice.game) return KP.voice.game(who, key, extra, opts); } catch (e) {} return false; }
  var GOALS = [20, 20, 24, 24, 28, 28, 32, 32, 36, 36, 40, 40, 45, 45, 50, 55];
  var AI_LV = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
  var STAGES = [];
  for (var i = 0; i < 16; i++) STAGES.push({ goal: GOALS[i], lv: AI_LV[i] });
  var SUITS = ['♣', '♦', '♠', '♥'], RNAMES = ['', '', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
  function makeDeck(rnd) { var d = []; for (var s = 0; s < 4; s++) for (var r = 2; r <= 14; r++) d.push({ s: s, r: r }); return KP.shuffle(d, rnd); }
  function pts(c) { return c.s === 3 ? 1 : ((c.s === 2 && c.r === 12) ? 13 : 0); }
  function newState() { return { hands: [[], [], [], []], scores: [0, 0, 0, 0], trick: [], led: -1, leader: 0, turn: 0, heartsBroken: false, phase: 'pass', passed: [], roundPts: [0, 0, 0, 0], trickNo: 0, passDir: 1, played: [] }; }
  function sortHand(h) { var so = [0, 1, 2, 3]; return h.slice().sort(function (a, b) { var d = so.indexOf(a.s) - so.indexOf(b.s); return d ? d : a.r - b.r; }); }
  function legalCards(st, p) {
    var h = st.hands[p]; if (!h.length) return [];
    var firstTrick = !st.trickNo; /* 라운드 첫 트릭: 2♣ 리드 강제 + 하트·Q♠ 버리기 금지 */
    if (st.trick.length === 0) {
      if (firstTrick) {
        var two = h.filter(function (c) { return c.s === 0 && c.r === 2; });
        if (two.length) return two;
      }
      if (!st.heartsBroken) {
        var nonH = h.filter(function (c) { return c.s !== 3; });
        if (nonH.length) return nonH;
      }
      return h.slice();
    }
    var led = st.led, follow = h.filter(function (c) { return c.s === led; });
    if (follow.length) return follow;
    if (firstTrick) {
      /* 첫 트릭에서는 같은 무늬가 없어도 하트나 Q♠를 버릴 수 없다 */
      var safe = h.filter(function (c) { return c.s !== 3 && !(c.s === 2 && c.r === 12); });
      if (safe.length) return safe;
    }
    return h.slice();
  }
  function aiPlay(st, p, lv) {
    var legal = legalCards(st, p); if (!legal.length) return null;
    var trick = st.trick;
    function ptsOf(c) { return pts(c); }
    var trickPts = 0, qsInTrick = false, maxLed = -1;
    trick.forEach(function (t) { trickPts += ptsOf(t.c); if (t.c.s === 2 && t.c.r === 12) qsInTrick = true; if (t.c.s === st.led) maxLed = Math.max(maxLed, t.c.r); });
    /* 카드 카운팅 — 이미 나온 카드(st.played)와 내 손패로 남은 카드를 파악 */
    var seen = {};
    (st.played || []).forEach(function (c) { seen[c.s + ':' + c.r] = 1; });
    st.hands[p].forEach(function (c) { seen[c.s + ':' + c.r] = 1; });
    var led = st.led;
    function leftAbove(suit, rank) { var n = 0; for (var r = rank + 1; r <= 14; r++) if (!seen[suit + ':' + r]) n++; return n; }
    var qsLeft = !seen['2:12'];
    var unknown = Math.max(1, 52 - (st.played ? st.played.length : 0) - st.hands[p].length);
    var lastToPlay = (trick.length === 3);
    var pick = legal[0], bestVal = -1e9;
    for (var i = 0; i < legal.length; i++) {
      var c = legal[i], val;
      var isQS = (c.s === 2 && c.r === 12), isHeart = (c.s === 3);
      if (trick.length === 0) {
        /* 선(리드): 낮은 카드로 안전하게, 하트·Q스페이드·고위 카드는 꺼림 */
        val = -c.r * 1.0 - (isHeart ? 8 : 0) - (isQS ? 14 : 0);
        if (c.s === 2 && c.r >= 12) val -= 3; /* 스페이드 고위 카드 리드 자제(Q♠ 유도 위험) */
      } else {
        var following = (c.s === led);
        var wins = following && (c.r > maxLed);
        if (wins) {
          /* 이 트릭을 가져갈 위험 — 나보다 높은 같은 무늬 미확인 카드 수로 추정, 마지막 순서는 확정 */
          var take = trickPts + ptsOf(c);
          var risk;
          if (lastToPlay) risk = 1;
          else {
            var above = leftAbove(led, c.r);
            risk = Math.min(0.95, 0.12 + 0.88 * (above / unknown));
            if (trick.length === 2) risk = Math.max(risk, 0.3);
          }
          var danger = take > 0 ? take : (qsLeft ? 2.2 : 0.35);
          val = -danger * (0.75 + risk * 1.6) - c.r * 0.12;
          /* 달 쏘기: 내가 이미 벌점을 많이 모았으면 남은 하트를 쓸어담는 것도 가치 */
          if ((st.roundPts[p] || 0) >= 14) val += take * 0.8;
        } else if (following) {
          /* 같은 무늬로 따라가되 이기지 않을 때: 높은 카드를 털어내는 것이 좋다 */
          val = c.r * 0.3;
        } else {
          /* 무늬가 없을 때(버리기): Q♠·하트를 먼저 턴다 */
          val = -c.r * 0.1;
          if (isQS) val += qsLeft ? 30 : 6;
          else if (isHeart) val += 4 + c.r * 0.25;
          else val -= 2;
        }
      }
      if (lv <= 2) val += Math.random() * 14;
      else if (lv <= 4) val += Math.random() * 7;
      else if (lv <= 6) val += Math.random() * 3;
      else if (lv <= 7) val += Math.random() * 1.2;
      else val += Math.random() * 0.8;   
      /* 2026-12-23 — AI마다 라운드 성향(안전~적극?)을 살짝 달리해 매 판 수가 달라진다 */
      var mood = (st.aiMood || (st.aiMood = [Math.random(), Math.random(), Math.random(), Math.random()]));
      if (lv >= 5) val += (mood[p] - 0.5) * (2.2 / Math.max(1, lv - 3));
      if (val > bestVal) { bestVal = val; pick = c; }
    }
    return pick;
  }
  function removeCard(hand, card) { for (var i = 0; i < hand.length; i++) if (hand[i].s === card.s && hand[i].r === card.r) { hand.splice(i, 1); return true; } return false; }
  KP.logic = KP.logic || {};
  KP.logic.hearts = { STAGES: STAGES, makeDeck: makeDeck, pts: pts, newState: newState, legalCards: legalCards, aiPlay: aiPlay, removeCard: removeCard, sortHand: sortHand };

  KP.register('hearts', {
    titleKey: 'g_hearts', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], lv = cfg.lv, goal = cfg.goal;
      var rnd = KP.rng(69000 + ctx.stage * 173 + 37);
      var S = newState();
      var over = false, busy = false, roundNo = 0, dealAnim = true, dealSeq = 0, trickAnim = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-ht-status': '1' });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-ht-chip': '1' });
      var msg = KP.v6.msg();
      var aiRow = KP.h('div', { class: 'v6row', 'data-ht-ai': '1' });
      var trickRow = KP.h('div', { class: 'v6hand', 'data-ht-trick': '1' });
      var meRow = KP.h('div', { class: 'v6hand', 'data-ht-me': '1' });
      var passBtn = KP.v6.btn(KP.t('ht_passBtn'), 'btn--primary', { 'data-ht-passbtn': '1' }, function () { doPass(); });
      var holder = KP.h('div');
      var wrap = KP.h('div', { class: 'v6wrap' }, [aiRow, trickRow, meRow, passBtn, msg]);
      var hintBtn = KP.v6.btn(KP.t('v6_hint'), 'btn--gold', { 'data-ht-hint': '1' }, function () {
        if (over || busy) return;
        if (S.phase === 'pass') {
          pickAiPass(0).forEach(function (c) {
            if (S.passed.length < 3 && !S.passed.some(function (a) { return a.s === c.s && a.r === c.r; })) S.passed.push(c);
          });
          if (S.passed.length === 3) doPass();
          return;
        }
        if (S.turn === 0 && S.phase === 'play' && S.trick.length < 4 && S.hands[0].length > 0) {
          var c = aiPlay(S, 0, 8);
          if (c) { KP.v6.sfx('gogo'); playCard(0, c); }
        }
      });
      root.appendChild(status); root.appendChild(chip); root.appendChild(wrap); root.appendChild(KP.h('div', { class: 'v6row' }, [hintBtn, KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })])); root.appendChild(holder);
      var pending = new Set();
      function later(fn, delay) {
        var wait = KP.pieceTime ? Math.max(delay, KP.pieceTime(delay)) : delay;
        var timer = setTimeout(function () { pending.delete(timer); fn(); }, wait);
        pending.add(timer);
      }
      ctx.onCleanup(function () { over = true; pending.forEach(function (t) { clearTimeout(t); }); pending.clear(); });

      var HT_SUIT_MAP = [3, 2, 0, 1]; /* ♣♦♠♥ → art(♠♥♦♣) */
      function cardEl(c, opts) {
        opts = opts || {};
        var red = c.s === 1 || c.s === 3;
        var el = KP.h('button', { class: 'v6card v6card--art' + (red ? ' v6card--red' : '') + (opts.sel ? ' is-sel' : ''), type: 'button', 'data-ht-card': c.s + ':' + c.r, 'data-ht-ix': opts.ix != null ? String(opts.ix) : '', 'aria-label': RNAMES[c.r] + SUITS[c.s] });
        if (KP.art && KP.art.playingCard) el.innerHTML = KP.art.playingCard(c.r === 14 ? 0 : c.r - 1, HT_SUIT_MAP[c.s]);
        else el.innerHTML = '<b>' + RNAMES[c.r] + '</b><small>' + SUITS[c.s] + '</small>';
        if (opts.onClick) el.addEventListener('click', opts.onClick);
        if (opts.disabled) el.disabled = true;
        return el;
      }
      function paint() {
        hintBtn.disabled = over || busy || (S.phase !== 'pass' && (S.turn !== 0 || !S.hands[0].length));
        chip.textContent = KP.t('ht_chip', { h: S.roundPts[0], s: S.scores[0], a: Math.max(S.scores[1], S.scores[2], S.scores[3]) });
        aiRow.innerHTML = '';
        for (var p = 1; p <= 3; p++) aiRow.appendChild(KP.h('div', { class: 'v6chip', text: 'P' + (p + 1) + ' · ' + S.scores[p] + ' · 🂠' + S.hands[p].length }));
        trickRow.innerHTML = '';
        S.trick.forEach(function (t, ti) { var el = cardEl(t.c, { disabled: true }); if (trickAnim && ti === S.trick.length - 1) el.classList.add('is-deal'); el.appendChild(KP.h('small', { text: 'P' + (t.p + 1), style: 'display:block;font-size:9px' })); trickRow.appendChild(el); });
        trickAnim = false;
        meRow.innerHTML = ''; dealSeq = 0;
        var legal = (S.phase === 'play' && S.turn === 0 && !busy) ? legalCards(S, 0) : [];
        var hand = sortHand(S.hands[0]);
        hand.forEach(function (c, ix) {
          var isSel = S.phase === 'pass' && S.passed.some(function (x) { return x.s === c.s && x.r === c.r; });
          var canClick = (S.phase === 'pass' && !busy && (isSel || S.passed.length < 3)) || (S.phase === 'play' && S.turn === 0 && !busy && legal.some(function (x) { return x.s === c.s && x.r === c.r; }));
          var el = cardEl(c, { ix: ix, sel: isSel, disabled: !canClick, onClick: function () { clickCard(c); } });
          /* 2026-12-23 — 골드 힌트: 지금 낼 수 있는 (합법) 손패를 따뜻한 골드 테두리로 강조 */
          if (canClick && S.phase === 'play') {
            el.classList.add('kp-gold-legal');
            if (legal.length === hand.length) el.classList.add('kp-gold-legal--dim');
          }
          if (S.phase === 'pass') el.setAttribute('aria-pressed', String(isSel));
          if (dealAnim) { el.classList.add('is-deal'); el.style.setProperty('--d', (dealSeq++ * 32) + 'ms'); }
          meRow.appendChild(el);
        });
        if (S.phase === 'pass') {
          status.textContent = KP.t('ht_pass');
          passBtn.style.display = ''; passBtn.style.visibility = ''; passBtn.disabled = S.passed.length !== 3 || busy;
          passBtn.textContent = KP.t('ht_passBtn') + ' (' + S.passed.length + '/3)';
        } else {
          /* 2026-12-22 Wave 2 — 패스 단계가 끝나도 버튼 자리를 비워 테이블 높이 고정(Δh 0) */
          passBtn.style.display = ''; passBtn.style.visibility = 'hidden'; passBtn.disabled = true;
          status.textContent = busy ? KP.t('v6_aiTurn') : (S.turn === 0 ? KP.t('ht_status') : KP.t('v6_aiTurn'));
        }
        if (dealAnim && KP.v6 && KP.v6.sfx) KP.v6.sfx('card');
        dealAnim = false;
      }
      function newRound() {
        if (over) return;
        roundNo++;
        var deck = makeDeck(KP.rng(69000 + ctx.stage * 173 + roundNo * 41 + 5));
        for (var p = 0; p < 4; p++) S.hands[p] = sortHand(deck.slice(p * 13, p * 13 + 13));
        S.trick = []; S.led = -1; S.heartsBroken = false; S.roundPts = [0, 0, 0, 0]; S.phase = 'pass'; S.passed = []; dealAnim = true;
        S.trickNo = 0; S.played = [];
        /* 패스 방향 회전: 좌(+1) → 우(-1) → 마주보기(+2) → 패스 없음(0) */
        S.passDir = [1, -1, 2, 0][(roundNo - 1) % 4];
        S.leader = rnd() < 0.25 ? 0 : 1 + Math.floor(rnd() * 3);
        S.turn = S.leader; busy = false;
        KP.v6.setMsg(msg, '');
        if (S.passDir === 0) { beginPlay(); return; }
        paint();
      }
      function clickCard(c) {
        if (over || busy) return;
        if (S.phase === 'pass') {
          var at = -1;
          S.passed.forEach(function (x, i) { if (x.s === c.s && x.r === c.r) at = i; });
          if (at >= 0) S.passed.splice(at, 1);
          else if (S.passed.length < 3) S.passed.push(c);
          KP.v6.sfx('card'); paint(); return;
        }
        if (S.phase === 'play' && S.turn === 0) {
          var legal = legalCards(S, 0);
          if (!legal.some(function (x) { return x.s === c.s && x.r === c.r; })) {
            KP.v6.setMsg(msg, S.trick.length === 0 && !S.heartsBroken ? KP.t('ht_cantLead') : KP.t('ht_follow'), true); return;
          }
          playCard(0, c); return;
        }
      }
      function beginPlay() {
        S.passed = []; S.phase = 'play'; KP.v6.sfx('card');
        /* 리드: 2♣ 소지자가 먼저 */
        var starter = 0;
        for (var z = 0; z < 4; z++) if (S.hands[z].some(function (c) { return c.s === 0 && c.r === 2; })) starter = z;
        S.leader = starter; S.turn = starter; busy = false; paint();
        if (S.turn !== 0) { busy = true; paint(); later(aiStep, 620); }
      }
      function doPass() {
        if (S.passed.length !== 3 || busy) return;
        var dir = S.passDir == null ? 1 : S.passDir;
        if (dir === 0) { beginPlay(); return; }
        var passing = S.hands.map(function (h) { return h.slice(); });
        for (var p = 0; p < 4; p++) {
          var give = p === 0 ? S.passed.slice() : pickAiPass(p);
          give.forEach(function (c) { removeCard(passing[p], c); passing[(p + dir + 4) % 4].push(c); });
        }
        for (var q = 0; q < 4; q++) S.hands[q] = sortHand(passing[q]);
        beginPlay();
      }
      function pickAiPass(p) {
        var h = S.hands[p].slice().sort(function (a, b) { return (b.r + (b.s === 3 ? 30 : 0) + ((b.s === 2 && b.r === 12) ? 60 : 0)) - (a.r + (a.s === 3 ? 30 : 0) + ((a.s === 2 && a.r === 12) ? 60 : 0)); });
        return h.slice(0, 3);
      }
      function playCard(p, c) {
        if (over || S.trick.length >= 4) return;
        removeCard(S.hands[p], c); S.trick.push({ p: p, c: c }); trickAnim = true;
        if (!S.played) S.played = []; S.played.push(c);
        if (S.trick.length === 1) S.led = c.s;
        if (c.s === 3) S.heartsBroken = true;
        KP.v6.sfx('card');
        paint();
        if (S.trick.length === 4) { busy = true; paint(); later(resolveTrick, 680); return; }
        S.turn = (p + 1) % 4;
        if (S.turn !== 0) { busy = true; paint(); later(aiStep, 600); }
        else { busy = false; paint(); }
      }
      function aiStep() {
        if (over) return;
        if (S.turn === 0) { busy = false; paint(); return; }
        var c = aiPlay(S, S.turn, lv);
        if (!c) { S.turn = (S.turn + 1) % 4; later(aiStep, 650); return; }
        playCard(S.turn, c);
      }
      function resolveTrick() {
        var win = 0, best = -1;
        S.trick.forEach(function (t) { if (t.c.s === S.led && t.c.r > best) { best = t.c.r; win = t.p; } });
        var gained = 0; S.trick.forEach(function (t) { gained += pts(t.c); });
        S.roundPts[win] += gained;
        if (S.trick.some(function (t) { return pts(t.c) > 0; })) KP.v6.setMsg(msg, 'P' + (win + 1) + ' +' + gained);
        if (gained > 0) vc(win === 0 ? 'me' : 'opp', 'trick', '', { ms: 1350, sub: '+' + gained + ' ♥ · P' + (win + 1) });
        S.trick = []; S.led = -1; S.leader = win; S.turn = win; S.trickNo = (S.trickNo || 0) + 1;
        paint();
        if (S.hands[0].length === 0 && S.hands[1].length === 0) { later(endRound, 650); return; }
        if (S.turn !== 0) { busy = true; paint(); later(aiStep, 600); }
        else { busy = false; paint(); }
      }
      function endRound() {
        // shoot the moon
        var shooter = -1;
        for (var p = 0; p < 4; p++) if (S.roundPts[p] === 26) shooter = p;
        if (shooter >= 0) {
          for (var q = 0; q < 4; q++) S.scores[q] += (q === shooter ? 0 : 26);
          if (shooter === 0) KP.v6.setMsg(msg, KP.t('ht_moon'));
          vc(shooter === 0 ? 'me' : 'opp', 'moon', '', { ms: 1400, text: KP.t('ht_moon') });
        } else {
          for (var k = 0; k < 4; k++) S.scores[k] += S.roundPts[k];
        }
        paint();
        var maxScore = Math.max.apply(null, S.scores);
        if (maxScore >= goal) { finish(); return; }
        later(newRound, 320);
      }
      function finish() {
        over = true; hintBtn.disabled = true;
        var mine = S.scores[0];
        var others = S.scores.slice(1);
        /* 최저점이 승리 — 최고점(꼴찌)만 탈락. 최저점 동점은 공동 승리, 전원 동점은 패 처리 */
        var minS = Math.min.apply(null, S.scores), maxS = Math.max.apply(null, S.scores);
        var win = (minS < maxS) && (mine === minS);
        if (win) {
          status.textContent = KP.t('ht_win');
          KP.v6.win(holder, ctx, { title: KP.t('ht_win'), subKey: 'ht_winSub', vars: { me: mine, ai: Math.min.apply(null, others) }, speak: KP.t('ht_win') });
          vc('me', 'win', '', { ms: 1500, sub: KP.t('ht_winSub', {me:mine,ai:Math.min.apply(null, others)}) });
        } else {
          status.textContent = KP.t('v6_loseTitle');
          KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'ht_loseSub', vars: { me: mine, ai: Math.min.apply(null, others) } });
          vc('opp', 'lose', '', { ms: 1500, sub: KP.t('ht_loseSub', {me:mine,ai:Math.min.apply(null, others)}) });
        }
        KP.logic.hearts.live = { scores: S.scores.slice(), win: win };
      }
      newRound();
    }
  });
})();
