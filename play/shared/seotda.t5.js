/* GAMEOK v7 — 정통 섯다 두 장 승부 (정통 화투 20장 · 38광땡/13·18광땡/땡/알리/독사/구삥/장삥/장사/세륙/갑오~망통/땡잡이/암행어사 · 베팅·다이·레이즈·판정) 2026-12-21
   · 카드는 KP.hwatuArt 정통 화투 SVG. 돈·환전 없음(순수 점수). 문구는 KP.data.seotda.ui (한국어). */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var D = KP.data.seotda || { ui: {} };
  var UI = D.ui || {};
  function L(k) { return UI[k] != null ? UI[k] : k; }
  function Lf(k, vars) { var s = L(k); if (vars) for (var x in vars) s = s.split('{' + x + '}').join(vars[x]); return s; }

  var ROUNDS = [3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6];
  var AI_LV = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ rounds: ROUNDS[i], lv: AI_LV[i] });
  var ANTE = 10;

  /* 1~10월 두 장씩 = 20장. s=0 그림패(1·3·8월 광, 그 외 열끗), s=1 피 */
  function makeDeck(rnd) {
    var d = [], id = 0;
    for (var m = 1; m <= 10; m++) { d.push({ m: m, s: 0, id: id++, variant: 0 }); d.push({ m: m, s: 1, id: id++, variant: 1 }); }
    return KP.shuffle(d, rnd);
  }

  /* ---------- 족보 판정 ---------- */
  function rank(a, b) {
    var x = a.m, y = b.m; if (x > y) { var t = x; x = y; y = t; }
    /* 광땡은 1·3·8월 광(그림패 s=0) 두 장이 함께여야 성립 — 피가 섞이면 일반 끗수 */
    var bothGwang = a.s === 0 && b.s === 0;
    if (bothGwang && x === 3 && y === 8) return { r: 1000, cls: 'gwangdaeng', name: '38광땡', h: 0 };
    if (bothGwang && x === 1 && y === 3) return { r: 990, cls: 'gwangdaeng', name: '13광땡', h: 0 };
    if (bothGwang && x === 1 && y === 8) return { r: 980, cls: 'gwangdaeng', name: '18광땡', h: 0 };
    /* 2026-12-23 fix: 땡잡이=3월 광+7월 열끗, 암행어사=4월 열끗+7월 열끗 (무늬까지 맞아야 성립; 아니면 일반 끗) */
    if (bothGwang && x === 3 && y === 7) return { r: 55, cls: 'ttaengjabi', name: '땡잡이', h: 11 };
    if (bothGwang && x === 4 && y === 7) return { r: 55, cls: 'amhaeng', name: '암행어사', h: 12 };
    if (x === y) return { r: 300 + x, cls: 'ttaeng', name: x + '땡', h: 1 };
    if (x === 1 && y === 2) return { r: 95, cls: 'ali', name: '알리', h: 2 };
    if (x === 1 && y === 4) return { r: 94, cls: 'jok', name: '독사', h: 3 };
    if (x === 1 && y === 9) return { r: 93, cls: 'jok', name: '구삥', h: 4 };
    if (x === 1 && y === 10) return { r: 92, cls: 'jok', name: '장삥', h: 5 };
    if (x === 4 && y === 10) return { r: 91, cls: 'jok', name: '장사', h: 6 };
    if (x === 4 && y === 6) return { r: 90, cls: 'jok', name: '세륙', h: 7 };
    var k = (x + y) % 10;
    if (k === 9) return { r: 49, cls: 'kkeut', name: '갑오', h: 8 };
    if (k === 0) return { r: 0, cls: 'kkeut', name: '망통', h: 10 };
    return { r: 30 + k, cls: 'kkeut', name: k + '끗', h: 9 };
  }
  /* 일반패 환산 끗수: 땡잡이(3+7=10→0끗), 암행어사(4+7=11→1끗)도 끗수로 통일 비교 */
  function kkeutOf(h) { return (h._x + h._y) % 10; }
  function kkeutCmp(a, b) { var ka = kkeutOf(a), kb = kkeutOf(b); return ka === kb ? 0 : (ka > kb ? 1 : -1); }
  /* a가 b를 이기면 1, 지면 -1, 비기면 0 */
  function compare(a, b) {
    /* 암행어사: 13·18광땡을 잡고 38광땡에는 진다 */
    if (a.cls === 'amhaeng' && b.cls === 'gwangdaeng') return b.r === 1000 ? -1 : 1;
    if (b.cls === 'amhaeng' && a.cls === 'gwangdaeng') return a.r === 1000 ? 1 : -1;
    /* 땡잡이: 땡을 잡고 광땡·암행어사·일반 족보에는 진다(일반 끗수에는 0끗으로 동점) */
    /* 2026-12-23 fix: 땡잡이는 1~9땡만 잡는다 — 장땡(10땡, _y===10)에는 진다 */
    if (a.cls === 'ttaengjabi' && b.cls === 'ttaeng') return b._y === 10 ? -1 : 1;
    if (b.cls === 'ttaengjabi' && a.cls === 'ttaeng') return a._y === 10 ? 1 : -1;
    if (a.cls === 'ttaengjabi' && b.cls === 'gwangdaeng') return -1;
    if (b.cls === 'ttaengjabi' && a.cls === 'gwangdaeng') return 1;
    /* 암행어사(일반패 환산 1끗) vs 땡잡이(0끗) → 암행어사 승 (정통) */
    if (a.cls === 'ttaengjabi' && b.cls === 'amhaeng') return -1;
    if (a.cls === 'amhaeng' && b.cls === 'ttaengjabi') return 1;
    if (a.cls === 'ttaengjabi' || a.cls === 'amhaeng') {
      if (b.cls === 'kkeut') return kkeutCmp(a, b);
      return -1;
    }
    if (b.cls === 'ttaengjabi' || b.cls === 'amhaeng') {
      if (a.cls === 'kkeut') return -kkeutCmp(b, a);
      return 1;
    }
    if (a.r === b.r) return 0;
    return a.r > b.r ? 1 : -1;
  }
  function handOf(c1, c2) {
    var r = rank(c1, c2);
    r._x = Math.min(c1.m, c2.m); r._y = Math.max(c1.m, c2.m);
    return r;
  }
  function handName(hd) { return hd.name || (KP.t('sd_h0') || '끗'); }
  KP.logic = KP.logic || {};
  KP.logic.seotda = { STAGES: STAGES, makeDeck: makeDeck, rank: rank, handOf: handOf, compare: compare, handName: handName, ANTE: ANTE };

  KP.register('seotda', {
    titleKey: 'g_seotda', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage];
      var salt = (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0;
      var rnd = KP.rng(salt + ctx.stage * 131 + 7);
      var deck = makeDeck(rnd), di = 0;
      var round = 0, me = 0, ai = 0, over = false;
      var roundState = null; /* {meCards, aiCards, pot, phase:'deal'|'bet'|'raised'|'reveal', myCommit, aiCommit, aiRaise} */
      var alive = true;
      try { document.getElementById('gameview').classList.add('gv--seotda'); } catch (e) {}
      ctx.onCleanup(function () { alive = false; try { document.getElementById('gameview').classList.remove('gv--seotda'); } catch (e) {} });

      var status = KP.h('div', { class: 'statusbar v6status sdt__status', 'data-sdt-status': '1', text: L('statusReceive') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-sdt-chip': '1' });
      var potEl = KP.h('div', { class: 'sdt__pot', 'data-sdt-pot': '1' });
      var aiRow = KP.h('div', { class: 'sdt__cards sdt__cards--ai', 'data-sdt-ai': '1' });
      var meRow = KP.h('div', { class: 'sdt__cards sdt__cards--me', 'data-sdt-me': '1' });
      var aiNameEl = KP.h('div', { class: 'sdt__handname', 'data-sdt-ainame': '1' });
      var meNameEl = KP.h('div', { class: 'sdt__handname', 'data-sdt-myname': '1' });
      var msg = KP.h('div', { class: 'v6msg sdt__msg', 'data-sdt-msg': '1', 'aria-live': 'polite' });
      var ctrl = KP.h('div', { class: 'sdt__ctrl', 'data-sdt-ctrl': '1' });
      var holder = KP.h('div', { class: 'sdt__slot', 'data-sdt-slot': '1' });
      var table = KP.h('div', { class: 'sdt__table' }, [
        KP.h('div', { class: 'sdt__side sdt__side--ai' }, [KP.h('span', { class: 'sdt__who', text: '🤖 ' + L('aiName') }), aiRow, aiNameEl]),
        potEl,
        KP.h('div', { class: 'sdt__side sdt__side--me' }, [KP.h('span', { class: 'sdt__who', text: '🙋 ' + L('meName') }), meRow, meNameEl])
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(table); root.appendChild(msg); root.appendChild(ctrl); root.appendChild(holder);

      function cardEl(c, cls, back) {
        var el = document.createElement('div');
        el.className = 'sdtcard ' + (cls || '') + (back ? ' is-back' : '');
        el.innerHTML = back ? (KP.hwatuArt ? KP.hwatuArt.backSvg() : '') : (KP.hwatuArt ? KP.hwatuArt.svg(KP.hwatuArt.seotdaCard(c, c.m + c.s), { mode: 'ko', lang: 'ko' }) : '');
        if (!back) {
          el.setAttribute('data-sdt-card', String(c.m));
          el.setAttribute('data-sdt-month', String(c.m));
          el.title = c.m + (L('monthUnit') || '월') + ' ' + (c.s === 0 ? ((c.m === 1 || c.m === 3 || c.m === 8) ? '광' : '열끗') : '피');
        } else {
          el.setAttribute('data-sdt-back', '1');
        }
        return el;
      }
      function drawCard() { if (di >= deck.length - 4) { deck = makeDeck(rnd); di = 0; } return deck[di++]; }
      function setMsg(txt, bad) { msg.textContent = txt || ''; msg.className = 'v6msg sdt__msg' + (bad ? ' is-bad' : ''); }
      function paint() {
        chip.textContent = Lf('chip', { me: me, ai: ai, r: Math.min(cfg.rounds, round + 1), n: cfg.rounds });
        var rs = roundState;
        if (!over) {
          status.textContent = rs ? KP.t('g_seotda') : L('statusReceive');
          if (round >= cfg.rounds && KP.lang === 'ko') status.textContent += ' · 연장 ' + (round - cfg.rounds + 1) + '판';
        }
        var pot = rs ? rs.pot : 0;
        potEl.textContent = rs ? Lf('potLine', { n: pot }) : L('potEmpty');
        potEl.setAttribute('data-sdt-pot-val', String(pot));
        /* AI cards */
        var aiHost = aiRow; var w0 = aiHost.scrollWidth;
        aiHost.innerHTML = '';
        if (rs) {
          rs.aiCards.forEach(function (c) {
            var el = cardEl(c, rs.phase === 'reveal' ? 'is-reveal' : '', rs.phase !== 'reveal');
            aiHost.appendChild(el);
          });
        } else {
          aiHost.appendChild(cardEl(null, '', true)); aiHost.appendChild(cardEl(null, '', true));
        }
        var meHost = meRow; meHost.innerHTML = '';
        if (rs) {
          rs.meCards.forEach(function (c) { meHost.appendChild(cardEl(c, 'is-reveal')); });
        } else {
          meHost.appendChild(cardEl(null, '', true)); meHost.appendChild(cardEl(null, '', true));
        }
        aiNameEl.textContent = rs && rs.phase === 'reveal' ? '🤖 ' + handName(rs.aiHand) : '';
        meNameEl.textContent = rs ? '🙋 ' + handName(rs.meHand) : '';
        chip.setAttribute('data-sdt-me', String(me)); chip.setAttribute('data-sdt-ai', String(ai));
        /* 조작 버튼 */
        KP.clear(ctrl);
        var rs2 = roundState;
        if (over) return;
        if (!rs2) {
          var b = KP.v6.btn(L('btnDeal'), 'btn--primary sdt__btn', { 'data-sdt-deal': '1' }, function () { deal(); });
          ctrl.appendChild(b);
        } else if (rs2.phase === 'bet') {
          ctrl.appendChild(KP.v6.btn(L('btnFold'), 'btn--ghost sdt__btn', { 'data-sdt-fold': '1' }, function () { humanFold(); }));
          ctrl.appendChild(KP.v6.btn(L('btnBet'), 'btn--gold sdt__btn', { 'data-sdt-bet': '1' }, function () { humanBet(); }));
          ctrl.appendChild(KP.v6.btn(L('btnCall'), 'btn--primary sdt__btn', { 'data-sdt-call': '1' }, function () { humanCall(); }));
        } else if (rs2.phase === 'raised') {
          ctrl.appendChild(KP.v6.btn(L('btnFoldRaise'), 'btn--ghost sdt__btn', { 'data-sdt-fold': '1' }, function () { humanFold(); }));
          ctrl.appendChild(KP.v6.btn(L('btnCallRaise'), 'btn--primary sdt__btn', { 'data-sdt-callraise': '1' }, function () { humanCallRaise(); }));
        }
      }

      function deal() {
        if (over || roundState) return;
        KP.v6.sfx('card');
        var c = [drawCard(), drawCard(), drawCard(), drawCard()];
        var rs = {
          meCards: [c[0], c[1]], aiCards: [c[2], c[3]], meHand: handOf(c[0], c[1]), aiHand: handOf(c[2], c[3]),
          pot: ANTE * 2, phase: 'bet', aiCommitted: ANTE, meCommitted: ANTE, aiRaise: false
        };
        roundState = rs;
        setMsg(Lf('dealMsg', { hand: handName(rs.meHand) }));
        paint();
      }
      function humanFold() {
        if (over || !roundState || (roundState.phase !== 'bet' && roundState.phase !== 'raised')) return;
        var rs = roundState;
        var loss = rs.meCommitted - ANTE; /* 잃는 총액에서 내 안테는 원래 내 것 */
        /* 단순 정산: 판돈은 상대가 가져가고, 나는 내가 넣은 판돈만큼 잃는다 */
        var loseAmt = rs.meCommitted; /* 10 or 20 */
        me -= loseAmt; ai += loseAmt;
        setMsg(Lf('foldMsg', { loss: loseAmt }), true);
        KP.v6.sfx('lose');
        endRound(null);
      }
      function humanBet() {
        if (over || !roundState || roundState.phase !== 'bet') return;
        var rs = roundState;
        rs.meCommitted += ANTE; rs.pot += ANTE;
        rs.phase = 'ai_wait';
        setMsg(L('aiThinking'));
        paint();
        setTimeout(function () {
          if (!alive || roundState !== rs || rs.phase !== 'ai_wait') return;
          var lv = cfg.lv; /* 1..8 */
          var r = rs.aiHand.r;
          var strength = r >= 300 ? 0.95 : (r >= 90 ? 0.8 : (r >= 45 ? 0.55 : (r >= 33 ? 0.38 : 0.15)));
          strength += (lv - 4.5) * 0.04;
          var roll = rs.aiCards[0].m === 7 && rs.aiCards[1].m === 3 ? 0.3 : (rs.aiHand.cls === 'kkeut' ? 0.2 : 0.5);
          if (rs.aiHand.cls === 'kkeut' && r <= 32 && rnd() < 0.55 - (lv * 0.03)) {
            /* AI 다이 */
            var winAmt = rs.aiCommitted; /* AI가 넣은 10을 판돈째 잃음 */
            me += winAmt; ai -= winAmt;
            rs.phase = 'reveal';
            setMsg(Lf('aiFoldMsg', { gain: winAmt }));
            KP.v6.sfx('click');
            /* 카드 공개 없이 바로 종료 */
            roundState = rs;
            paint();
            setTimeout(function () { if (alive && roundState === rs) endRound('p'); }, 700);
            return;
          }
          if (strength > 0.68 && rnd() < 0.35 + lv * 0.04) {
            /* AI 레이즈 */
            rs.aiCommitted += ANTE * 2; rs.pot += ANTE * 2; rs.aiRaise = true; rs.phase = 'raised';
            setMsg(Lf('aiRaiseMsg', { add: ANTE * 2 }), false);
            KP.v6.sfx('gogo');
            paint();
            return;
          }
          /* AI 콜 */
          rs.aiCommitted += ANTE; rs.pot += ANTE;
          revealAndResolve();
        }, 720);
      }
      function humanCall() {
        if (over || !roundState || roundState.phase !== 'bet') return;
        var rs = roundState;
        rs.phase = 'calling';
        rs.meCommitted += ANTE;
        rs.aiCommitted += ANTE;
        rs.pot = rs.meCommitted + rs.aiCommitted;
        setMsg(L('aiCallMsg'));
        paint();
        setTimeout(function () { if (alive && roundState === rs && rs.phase === 'calling') revealAndResolve(); }, 420);
      }
      function humanCallRaise() {
        if (over || !roundState || roundState.phase !== 'raised') return;
        var rs = roundState;
        rs.meCommitted += ANTE; rs.pot += ANTE;
        revealAndResolve();
      }
      function revealAndResolve() {
        if (over || !roundState || roundState.phase === 'reveal') return;
        var rs = roundState;
        rs.phase = 'reveal';
        KP.v6.sfx('card');
        var cmp = compare(rs.meHand, rs.aiHand);
        var base = Math.min(rs.meCommitted, rs.aiCommitted); /* 양쪽이 실제로 건 총액 */
        var wager = base; /* 10/20/30 */
        var winner = null;
        if (cmp > 0) { winner = 'p'; me += wager; ai -= wager; setMsg(Lf('winRoundMsg', { my: handName(rs.meHand), ai: handName(rs.aiHand), gain: wager }), false); KP.v6.sfx('win'); }
        else if (cmp < 0) { winner = 'a'; ai += wager; me -= wager; setMsg(Lf('loseRoundMsg', { my: handName(rs.meHand), ai: handName(rs.aiHand), loss: wager }), true); KP.v6.sfx('lose'); }
        else { setMsg(Lf('drawRoundMsg', { my: handName(rs.meHand), ai: handName(rs.aiHand) }), false); winner = null; }
        paint();
        setTimeout(function () { if (alive && roundState === rs) endRound(winner); }, 1300);
      }
      function endRound(winner) {
        if (over || !roundState) return;
        round++;
        if (winner && roundState) {
          /* 2026-12-22 — 피아 위치 배지 콜아웃(나=아래·상대=위) + 찰진 음성(한국어 페이지) */
          var side = winner === 'p' ? 'me' : 'opp';
          var usedCallout = false;
          try { if (KP.voice && KP.voice.callout) { KP.voice.callout(winner === 'p' ? 'win' : 'lose', side, { text: KP.t(winner === 'p' ? 'calloutWin' : 'calloutLose'), ms: 1400 }); usedCallout = true; } } catch (eV) {}
          if (!usedCallout) KP.v6.act(winner === 'p' ? '🎉' : '😅', winner === 'p' ? '이번 판 승리!' : '이번 판 패배', { sfx: winner === 'p' ? 'win' : 'lose' });
          else { try { KP.v6.sfx(winner === 'p' ? 'win' : 'lose'); } catch (eS) {} }
        }
        roundState = null;
        paint();
        if (round >= cfg.rounds && me !== ai) { finish(); return; }
        if (round >= cfg.rounds + 2) { finish(); return; }  /* 연장 최대 2판 */
        
      }
      function finish() {
        if (over) return;
        over = true;
        KP.clear(ctrl);
        if (me >= ai) {
          KP.v6.win(holder, ctx, { title: L('winTitle'), sub: (me === ai ? Lf('winSubTie', { me: me, ai: ai }) : Lf('winSub', { me: me, ai: ai })), speak: L('winTitle') });
          status.textContent = L('winTitle');
        } else {
          KP.v6.lose(holder, ctx, { title: L('loseTitle'), sub: Lf('loseSub', { me: me, ai: ai }) });
          status.textContent = L('loseTitle');
        }
        paint();
        KP.logic.seotda.live = { me: me, ai: ai, over: true };
      }
      paint();
      KP.logic.seotda.live = { me: me, ai: ai, over: false };
      try { KP.track('seotda_start', { stage: ctx.stage + 1 }); } catch (e) {}
    }
  });
})();
