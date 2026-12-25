/* GAMEOK v6(pack3) — 바카라 점수 승부 (플레이어·뱅커 선택 · 순수 점수제 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  /* 2026-12-22 Wave 2 — 피아 방향성 콜아웃(나=아래 · 상대/뱅커=위) */
  function vc(who, key, extra, opts) { try { if (KP.voice && KP.voice.game) return KP.voice.game(who, key, extra, opts); } catch (e) {} return false; }
  var ROUNDS = [4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 7, 7, 7, 7];
  var STAGES = [];
  for (var i = 0; i < 16; i++) STAGES.push({ rounds: ROUNDS[i], lv: 1 + Math.floor(i / 2) });
  function makeShoe(rnd) { var d = []; for (var k = 0; k < 8; k++) for (var s = 0; s < 4; s++) for (var r = 1; r <= 13; r++) d.push({ s: s, r: r }); return KP.shuffle(d, rnd); }
  function val(c) { return c.r >= 10 ? 0 : c.r; }
  function total(cards) { var t = 0; cards.forEach(function (c) { t += val(c); }); return t % 10; }
  /* 정통 뱅커 3번째 카드 규칙: playerDrew=true면 p3(플레이어 3번째 카드 값)로 판정
     · 내추럴 8·9는 '처음 받은 2장' 기준이다(playerDrew=false일 때만 pt>=8이 내추럴).
     · 플레이어가 3번째 카드로 총점 8이 되어도(playerDrew=true) 뱅커는 아래 표대로 뽑는다(bt>=8만 스탠드). */
  function bankerDraws(bt, pt, p3, playerDrew) {
    if (bt >= 8) return false;                /* 뱅커 내추럴 → 스탠드 */
    if (!playerDrew) {                        /* 플레이어 스탠드(내추럴 8·9 또는 6·7) */
      if (pt >= 8) return false;              /* 플레이어 내추럴 8·9 → 게임 종료 */
      return bt <= 5;                         /* 플레이어 스탠드(6·7): 뱅커 0~5에서 뽑음 */
    }
    if (bt <= 2) return true;
    if (bt === 3) return p3 !== 8;
    if (bt === 4) return p3 >= 2 && p3 <= 7;
    if (bt === 5) return p3 >= 4 && p3 <= 7;
    if (bt === 6) return p3 === 6 || p3 === 7;
    return false;
  }
  KP.logic = KP.logic || {};
  KP.logic.baccarat = { STAGES: STAGES, makeShoe: makeShoe, val: val, total: total, bankerDraws: bankerDraws };

  KP.register('baccarat', {
    titleKey: 'g_baccarat', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage];
      var salt = (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0;
      var rnd = KP.rng(salt + ctx.stage * 149 + 17);
      var shoe = makeShoe(rnd), si = 0;
      var round = 0, me = 0, ai = 0, over = false, pick = null, phase = 'pick', dealAnim = true, dealSeq = 0;
      var pCards = [], bCards = [];
      var status = KP.h('div', { class: 'statusbar v6status', 'data-bc-status': '1', text: KP.t('bc_status') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-bc-chip': '1' });
      var table = KP.h('div', { class: 'v6wrap' });
      var pRow = KP.h('div', { class: 'v6hand', 'data-bc-player': '1' });
      var bRow = KP.h('div', { class: 'v6hand', 'data-bc-banker': '1' });
      var msg = KP.v6.msg();
      var btnRow = KP.h('div', { class: 'v6row' });
      var pBtn = KP.v6.btn(KP.t('bc_player'), 'btn--blue', { 'data-bc-pick': 'player' }, function () { choose('player'); });
      var bBtn = KP.v6.btn(KP.t('bc_banker'), 'btn--red', { 'data-bc-pick': 'banker' }, function () { choose('banker'); });
      var tBtn = KP.v6.btn(KP.t('bc_tie'), 'btn--ghost', { 'data-bc-pick': 'tie' }, function () { choose('tie'); });
      btnRow.appendChild(pBtn); btnRow.appendChild(bBtn); btnRow.appendChild(tBtn);
      var holder = KP.h('div');
      table.appendChild(KP.h('div', { class: 'v6status', text: KP.t('bc_player') })); table.appendChild(pRow);
      table.appendChild(KP.h('div', { class: 'v6status', text: KP.t('bc_banker') })); table.appendChild(bRow);
      table.appendChild(btnRow); table.appendChild(msg);
      root.appendChild(status); root.appendChild(chip); root.appendChild(table); root.appendChild(holder);
      var pending = new Set();
      function later(fn, delay) {
        var wait = KP.pieceTime ? Math.max(delay, KP.pieceTime(delay)) : delay;
        var timer = setTimeout(function () { pending.delete(timer); fn(); }, wait);
        pending.add(timer);
      }
      ctx.onCleanup(function () { over = true; pending.forEach(function (t) { clearTimeout(t); }); pending.clear(); });

      var SUITS = ['♠', '♥', '♦', '♣'], RN = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
      function draw() { if (si >= shoe.length) { shoe = makeShoe(rnd); si = 0; } return shoe[si++]; }
      function cardEl(c, hidden) {
        if (hidden) {
          var bk = KP.h('div', { class: 'v6card v6card--art v6card--back', 'data-bc-card': 'back', 'aria-label': 'card back' });
          bk.innerHTML = (KP.art && KP.art.cardBack) ? KP.art.cardBack('red') : '?';
          return bk;
        }
        var red = c.s === 1 || c.s === 2;
        var el = KP.h('div', { class: 'v6card v6card--art' + (red ? ' v6card--red' : ''), 'data-bc-card': String(val(c)), 'aria-label': RN[c.r] + SUITS[c.s] });
        el.innerHTML = (KP.art && KP.art.playingCard) ? KP.art.playingCard(c.r - 1, c.s) : ('<b>' + RN[c.r] + '</b><small>' + SUITS[c.s] + '</small>');
        return el;
      }
      function paint() {
        chip.textContent = KP.t('bc_chip', { me: me, ai: ai });
        pRow.innerHTML = ''; bRow.innerHTML = '';
        dealSeq = 0;
        function mark(el) { if (dealAnim) { el.classList.add('is-deal'); el.style.setProperty('--d', (dealSeq++ * 55) + 'ms'); } return el; }
        pCards.forEach(function (c) { pRow.appendChild(mark(cardEl(c, phase === 'pick'))); });
        bCards.forEach(function (c) { bRow.appendChild(mark(cardEl(c, phase === 'pick'))); });
        if (dealAnim && KP.v6 && KP.v6.sfx) KP.v6.sfx('card');
        dealAnim = false;
        pBtn.disabled = bBtn.disabled = tBtn.disabled = phase !== 'pick';
      }
      function nextRound() {
        if (over) return;
        pCards = [draw(), draw()]; bCards = [draw(), draw()];
        pick = null; phase = 'pick'; dealAnim = true;
        status.textContent = KP.t('bc_status'); KP.v6.setMsg(msg, '');
        paint();
      }
      function choose(side) {
        if (phase !== 'pick' || over) return;
        if (KP.sfx) KP.sfx.play('chip');
        pick = side; status.textContent = '✓ ' + KP.t('bc_' + side); phase = 'deal'; dealAnim = true; paint();
        KP.v6.sfx('card');
        var pt = total(pCards), bt = total(bCards);
        var natural = (pt >= 8 || bt >= 8);
        // 정통 바카라 3번째 카드 규칙 (플레이어 → 플레이어 3번째 카드값 기준 뱅커 드로우)
        if (pt < 8 && bt < 8) {
          var playerDrew = false;
          if (pt <= 5) { pCards.push(draw()); pt = total(pCards); playerDrew = true; }
          var p3 = playerDrew ? val(pCards[2]) : null;
          if (bankerDraws(bt, pt, p3, playerDrew)) { bCards.push(draw()); bt = total(bCards); }
        }
        paint();
        var winner = pt > bt ? 'player' : (bt > pt ? 'banker' : 'tie');
        /* 정통 배당: 타이는 8:1, 타이 시 플레이어·뱅커 베팅은 푸시(0). 뱅커 승은 5% 수수료(0.95배) */
        var gain = winner === 'tie' ? (pick === 'tie' ? 8 : 0) : (pick === winner ? (winner === 'banker' ? 0.95 : 1) : -1);
        var cardTx = KP.t('bc_cards', { p: pt, b: bt });
        if (gain > 0) { me = Math.round((me + gain) * 100) / 100; KP.v6.sfx('win'); KP.v6.setMsg(msg, cardTx + ' — +' + gain); vc('me', 'win', '', { ms: 1450, sub: cardTx + (natural ? ' · ' + (window.KP.voice && KP.voice.gtext ? KP.voice.gtext('natural') : '') : '') }); }
        else if (gain < 0) { ai += 1; KP.v6.sfx('lose'); KP.v6.setMsg(msg, cardTx + ' — ' + KP.t('v6_aiWin'), true); vc('opp', 'lose', '', { ms: 1450, sub: cardTx + (natural ? ' · ' + (window.KP.voice && KP.voice.gtext ? KP.voice.gtext('natural') : '') : '') }); }
        else { KP.v6.setMsg(msg, cardTx + ' — ' + KP.t('v6_draw')); vc('me', 'draw', '', { ms: 1300, sub: cardTx + (natural ? ' · ' + (window.KP.voice && KP.voice.gtext ? KP.voice.gtext('natural') : '') : '') }); }
        chip.textContent = KP.t('bc_chip', { me: me, ai: ai });
        round++;
        var needMore = round < cfg.rounds || (me === ai && round >= cfg.rounds);
        if (!needMore) { later(finish, 850); return; }
        later(nextRound, 950);
      }
      function finish() {
        over = true;
        if (me > ai) {
          status.textContent = KP.t('bc_win');
          KP.v6.win(holder, ctx, { title: KP.t('bc_win'), subKey: 'bc_winSub', vars: { me: me, ai: ai }, speak: KP.t('bc_win') });
          vc('me', 'win', '', { ms: 1500, sub: me + ' : ' + ai });
        } else {
          status.textContent = KP.t('v6_loseTitle');
          KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'bc_loseSub', vars: { me: me, ai: ai } });
          vc('opp', 'lose', '', { ms: 1500, sub: me + ' : ' + ai });
        }
        KP.logic.baccarat.live = { me: me, ai: ai };
      }
      nextRound();
    }
  });
})();
