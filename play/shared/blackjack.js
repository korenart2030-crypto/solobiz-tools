/* GAMEOK v6(pack3) — 블랙잭 21 (히트/스탠드 · 딜러 AI · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  /* 2026-12-22 Wave 2 — 피아 방향성 콜아웃(나=아래 · 상대/딜러=위) */
  function vc(who, key, extra, opts) { try { if (KP.voice && KP.voice.game) return KP.voice.game(who, key, extra, opts); } catch (e) {} return false; }
  var HANDS = [4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 7, 7, 7, 7];
  var AI_LV = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
  var STAGES = [];
  for (var i = 0; i < 16; i++) STAGES.push({ hands: HANDS[i], lv: AI_LV[i] });
  var SUITS = ['♠', '♥', '♦', '♣'];
  var RNAMES = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  function makeShoe(rnd) { var d = []; for (var k = 0; k < 4; k++) for (var s = 0; s < 4; s++) for (var r = 1; r <= 13; r++) d.push({ s: s, r: r }); return KP.shuffle(d, rnd); }
  function cardVal(c) { return c.r >= 10 ? 10 : c.r; }
  function total(cards) { var t = 0, aces = 0; cards.forEach(function (c) { if (c.r === 1) { aces++; t += 11; } else t += cardVal(c); }); while (t > 21 && aces > 0) { t -= 10; aces--; } return t; }
  function soft(cards) { var hasAce = cards.some(function (c) { return c.r === 1; }); return hasAce && total(cards) <= 21 && (function () { var hard = 0; cards.forEach(function (c) { hard += cardVal(c); }); return hard !== total(cards); })(); }
  KP.logic = KP.logic || {};
  KP.logic.blackjack = { STAGES: STAGES, makeShoe: makeShoe, total: total, soft: soft, cardVal: cardVal };

  KP.register('blackjack', {
    titleKey: 'g_blackjack', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage];
      var salt = (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0;
      var rnd = KP.rng(salt + ctx.stage * 139 + 13);
      var shoe = makeShoe(rnd), si = 0;
      var handNo = 0, me = 0, ai = 0, over = false, phase = 'player', dealAnim = true, dealSeq = 0;
      var myCards = [], dealerCards = [];
      var status = KP.h('div', { class: 'statusbar v6status', 'data-bj-status': '1' });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-bj-chip': '1' });
      var table = KP.h('div', { class: 'v6wrap' });
      var myRow = KP.h('div', { class: 'v6hand', 'data-bj-me': '1' });
      var dlRow = KP.h('div', { class: 'v6hand', 'data-bj-dealer': '1' });
      var msg = KP.v6.msg();
      var btnRow = KP.h('div', { class: 'v6row' });
      var hitBtn = KP.v6.btn(KP.t('bj_hit'), 'btn--primary', { 'data-bj-hit': '1' }, function () { hit(); });
      var standBtn = KP.v6.btn(KP.t('bj_stand'), 'btn--ghost', { 'data-bj-stand': '1' }, function () { stand(); });
      btnRow.appendChild(hitBtn); btnRow.appendChild(standBtn);
      var holder = KP.h('div');
      table.appendChild(KP.h('div', { class: 'v6status', text: KP.t('bj_dealer') })); table.appendChild(dlRow);
      table.appendChild(KP.h('div', { class: 'v6status', text: KP.t('bj_me') })); table.appendChild(myRow);
      table.appendChild(btnRow); table.appendChild(msg);
      root.appendChild(status); root.appendChild(chip); root.appendChild(table); root.appendChild(holder);
      var pending = new Set();
      function later(fn, delay) {
        var wait = KP.pieceTime ? Math.max(delay, KP.pieceTime(delay)) : delay;
        var timer = setTimeout(function () { pending.delete(timer); fn(); }, wait);
        pending.add(timer);
      }
      ctx.onCleanup(function () { over = true; pending.forEach(function (t) { clearTimeout(t); }); pending.clear(); });

      function draw() { if (si >= shoe.length) { shoe = makeShoe(rnd); si = 0; } return shoe[si++]; }
      function cardEl(c, hidden) {
        if (hidden) {
          var bk = KP.h('div', { class: 'v6card v6card--art v6card--back', 'data-bj-card': 'back', 'aria-label': 'card back' });
          bk.innerHTML = (KP.art && KP.art.cardBack) ? KP.art.cardBack('red') : '?';
          return bk;
        }
        var red = c.s === 1 || c.s === 2;
        var el = KP.h('div', { class: 'v6card v6card--art' + (red ? ' v6card--red' : ''), 'data-bj-card': String(c.r), 'aria-label': RNAMES[c.r] + SUITS[c.s] });
        el.innerHTML = (KP.art && KP.art.playingCard) ? KP.art.playingCard(c.r - 1, c.s) : ('<b>' + RNAMES[c.r] + '</b><small>' + SUITS[c.s] + '</small>');
        return el;
      }
      function paint() {
        chip.textContent = KP.t('bj_chip', { me: me, ai: ai });
        myRow.innerHTML = ''; dlRow.innerHTML = '';
        dealSeq = 0;
        function mark(el) { if (dealAnim) { el.classList.add('is-deal'); el.style.setProperty('--d', (dealSeq++ * 55) + 'ms'); } return el; }
        myCards.forEach(function (c) { myRow.appendChild(mark(cardEl(c, false))); });
        dealerCards.forEach(function (c, i) { dlRow.appendChild(mark(cardEl(c, phase === 'player' && i === 1))); });
        if (dealAnim && KP.v6 && KP.v6.sfx) KP.v6.sfx('card');
        dealAnim = false;
        hitBtn.disabled = standBtn.disabled = phase !== 'player' || total(myCards) >= 21;
      }
      function playerStatus(t) {
        if (t > 21) return KP.t('bj_bust', { s: t });
        return t === 21 ? KP.t('bj_me') + ' 21' : KP.t('bj_status', { s: t });
      }
      function dealHand() {
        if (over) return;
        myCards = [draw(), draw()]; dealerCards = [draw(), draw()];
        phase = 'player'; dealAnim = true;
        KP.v6.setMsg(msg, '');
        status.textContent = playerStatus(total(myCards));
        paint();
        if (total(myCards) === 21) { vc('me', 'blackjack', '', { ms: 1350 }); later(function () { stand(); }, 450); }
      }
      function hit() {
        if (phase !== 'player' || over || total(myCards) >= 21) return;
        if (KP.sfx) KP.sfx.play('chip');
        myCards.push(draw()); dealAnim = false; KP.v6.sfx('card');
        var t = total(myCards);
        status.textContent = playerStatus(t);
        paint();
        if (t > 21) {
          phase = 'done';
          paint(); KP.v6.setMsg(msg, KP.t('bj_dealer') + ' ' + total(dealerCards), true);
          vc('me', 'bust', ' ' + t, { ms: 1400 });
          later(function () { settle(false, 'bust'); }, 700);
        } else if (t === 21) { later(function () { stand(); }, 400); }
      }
      function stand() {
        if (phase !== 'player' || over) return;
        if (KP.sfx) KP.sfx.play('chip');
        phase = 'dealer'; dealAnim = false; status.textContent = KP.t('bj_me') + ' ' + total(myCards); paint();
        var lv = cfg.lv;
        // 딜러 AI: 단계가 낮으면 18/19에서 멈추는 실수를, 높으면 17에서 최적으로
        var standAt = lv <= 2 ? 19 : (lv <= 4 ? 18 : (lv <= 6 ? 17 : 17));
        var guard = 0;
        while (total(dealerCards) < standAt && guard++ < 12) { dealerCards.push(draw()); }
        if (lv >= 7 && total(dealerCards) <= 16) dealerCards.push(draw());
        KP.v6.sfx('card'); paint();
        var pt = total(myCards), dt = total(dealerCards);
        if (dt > 21) vc('opp', 'bust', ' ' + dt, { ms: 1250 });
        var win = (dt > 21) || (pt > dt);
        var tieGame = pt === dt;
        later(function () {
          if (win && !tieGame) { KP.v6.setMsg(msg, KP.t('bj_me') + ' ' + pt + ' : ' + dt + ' ' + KP.t('bj_dealer')); settle(true); }
          else if (tieGame) { KP.v6.setMsg(msg, KP.t('bj_drawSub')); settle(null); }
          else { KP.v6.setMsg(msg, KP.t('bj_dealer') + ' ' + dt + ' : ' + pt + ' ' + KP.t('bj_me'), true); settle(false); }
        }, 650);
      }
      function settle(result, bust) {
        if (over) return;
        var ptS = total(myCards), dtS = total(dealerCards), scoreTx = ptS + ' : ' + dtS;
        if (result === true) { me++; if (!bust) { KP.v6.sfx('win'); vc('me', 'win', '', { ms: 1400, sub: scoreTx }); } }
        else if (result === false) { ai++; KP.v6.sfx('lose'); if (!bust) vc('opp', 'lose', '', { ms: 1400, sub: scoreTx }); }
        else { vc('me', 'draw', '', { ms: 1300, sub: scoreTx }); }
        chip.textContent = KP.t('bj_chip', { me: me, ai: ai });
        handNo++;
        var needMore = handNo < cfg.hands || (me === ai && handNo >= cfg.hands);
        if (!needMore) { later(finish, 800); return; }
        later(dealHand, 900);
      }
      function finish() {
        over = true;
        if (me >= ai) {
          status.textContent = KP.t('bj_win');
          KP.v6.win(holder, ctx, { title: KP.t('bj_win'), subKey: 'bj_winSub', vars: { me: me, ai: ai }, speak: KP.t('bj_win') });
          vc('me', 'win', '', { ms: 1500, sub: me + ' : ' + ai });
        } else {
          status.textContent = KP.t('v6_loseTitle');
          KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'bj_loseSub', vars: { me: me, ai: ai } });
          vc('opp', 'lose', '', { ms: 1500, sub: me + ' : ' + ai });
        }
        KP.logic.blackjack.live = { me: me, ai: ai };
      }
      dealHand();
    }
  });
})();
