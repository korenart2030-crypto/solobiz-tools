/* GAMEOK v6(pack3) — 섯다 두 장 승부 (2장 족보 · 점수제 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var ROUNDS = [3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6];
  var AI_LV = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
  var STAGES = [];
  for (var i = 0; i < 16; i++) STAGES.push({ rounds: ROUNDS[i], lv: AI_LV[i] });

  function makeDeck(rnd) {
    var d = [];
    for (var m = 1; m <= 10; m++) { d.push({ m: m, s: 0 }); d.push({ m: m, s: 1 }); }
    return KP.shuffle(d, rnd);
  }
  function rank(a, b) {
    var x = a.m, y = b.m; if (x > y) { var t = x; x = y; y = t; }
    // 광땡: 1-3 > 1-8 > 3-8
    if (x === 1 && y === 3) return { r: 38, h: 0 };
    if (x === 1 && y === 8) return { r: 37, h: 0 };
    if (x === 3 && y === 8) return { r: 36, h: 0 };
    if (x === y) return { r: 20 + x, h: 1 };
    if (x === 1 && y === 2) return { r: 19, h: 2 };
    if (x === 1 && y === 4) return { r: 18, h: 3 };
    if (x === 1 && y === 9) return { r: 17, h: 4 };
    if (x === 1 && y === 10) return { r: 16, h: 5 };
    if (x === 4 && y === 10) return { r: 15, h: 6 };
    if (x === 4 && y === 6) return { r: 14, h: 7 };
    var k = (x + y) % 10;
    if (k === 9) return { r: 13, h: 8 };
    return { r: k, h: k === 0 ? 10 : 9 };
  }
  function handName(h) { return KP.t('sd_h' + h); }
  KP.logic = KP.logic || {};
  KP.logic.seotda = { STAGES: STAGES, makeDeck: makeDeck, rank: rank, handName: handName };

  KP.register('seotda', {
    titleKey: 'g_seotda', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage];
      var salt = (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0;
      var rnd = KP.rng(salt + ctx.stage * 131 + 7);
      var deck = makeDeck(rnd), di = 0;
      var round = 0, me = 0, ai = 0, over = false, hand = null;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-sd-status': '1', text: KP.t('sd_status') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-sd-chip': '1' });
      var table = KP.h('div', { class: 'v6wrap' });
      var meRow = KP.h('div', { class: 'v6hand', 'data-sd-me': '1' });
      var aiRow = KP.h('div', { class: 'v6hand', 'data-sd-ai': '1' });
      var msg = KP.v6.msg();
      var dealBtn = KP.v6.btn(KP.t('sd_deal'), 'btn--primary', { 'data-sd-deal': '1' }, function () { deal(); });
      var holder = KP.h('div');
      table.appendChild(KP.h('div', { class: 'v6status', text: KP.t('sd_you') })); table.appendChild(meRow);
      table.appendChild(KP.h('div', { class: 'v6status', text: KP.t('sd_ai') })); table.appendChild(aiRow);
      table.appendChild(dealBtn); table.appendChild(msg);
      root.appendChild(status); root.appendChild(chip); root.appendChild(table); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() { chip.textContent = KP.t('sd_chip', { me: me, ai: ai }) + ' · ' + KP.t('sd_round', { r: Math.min(cfg.rounds, round + (hand ? 0 : 1)), n: cfg.rounds }); }
      function cardEl(c, back) {
        if (back) return KP.h('div', { class: 'v6card v6card--back', 'data-sd-card': 'back' }, '?');
        return KP.h('div', { class: 'v6card' + (c.s === 1 ? ' v6card--red' : ''), 'data-sd-card': String(c.m) }, [KP.h('b', { text: String(c.m) }), KP.h('small', { text: c.s === 1 ? '●' : '○' })]);
      }
      function drawCard() { if (di >= deck.length - 4) { deck = makeDeck(rnd); di = 0; } return deck[di++]; }
      function nextHand() {
        if (over) return;
        hand = [drawCard(), drawCard(), drawCard(), drawCard()];
        // 보기 좋게: 내 카드 2장 + 상대 카드 2장 (뒤집힘)
        meRow.innerHTML = ''; aiRow.innerHTML = '';
        meRow.appendChild(cardEl(hand[0])); meRow.appendChild(cardEl(hand[1]));
        aiRow.appendChild(cardEl(null, true)); aiRow.appendChild(cardEl(null, true));
        dealBtn.disabled = false; dealBtn.style.display = '';
        KP.v6.setMsg(msg, KP.t('sd_status'));
        paint();
      }
      function deal() {
        if (over || !hand || dealBtn.disabled) return;
        dealBtn.disabled = true; dealBtn.style.display = 'none';
        KP.v6.sfx('card');
        aiRow.innerHTML = ''; aiRow.appendChild(cardEl(hand[2])); aiRow.appendChild(cardEl(hand[3]));
        var pr = rank(hand[0], hand[1]), ar = rank(hand[2], hand[3]);
        var myName = handName(pr.h), aiName = handName(ar.h);
        if (pr.r > ar.r) { me++; KP.v6.sfx('win'); KP.v6.setMsg(msg, KP.t('sd_winHand', { name: myName })); }
        else if (pr.r < ar.r) { ai++; KP.v6.sfx('lose'); KP.v6.setMsg(msg, KP.t('sd_loseHand', { name: aiName }), true); }
        else { KP.v6.sfx('click'); KP.v6.setMsg(msg, KP.t('sd_drawHand') + ' (' + myName + ')'); }
        round++;
        paint();
        var needMore = round < cfg.rounds || (me === ai && round >= cfg.rounds);
        if (round >= cfg.rounds && me === ai) { /* sudden death */ }
        if (!needMore) { finish(); return; }
        setTimeout(function () { if (!over) nextHand(); }, 900);
      }
      function finish() {
        over = true;
        if (me >= ai) {
          KP.v6.win(holder, ctx, { title: KP.t('sd_win'), subKey: (me === ai ? 'sd_winSub' : 'sd_winSub'), vars: { me: me, ai: ai }, speak: KP.t('sd_win') });
          status.textContent = KP.t('sd_win');
        } else {
          KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'sd_loseSub', vars: { me: me, ai: ai } });
          status.textContent = KP.t('v6_loseTitle');
        }
        KP.logic.seotda.live = { me: me, ai: ai };
      }
      nextHand();
    }
  });
})();
