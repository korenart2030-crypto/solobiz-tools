/* KORENART PLAY — 1人台灣麻將聽牌練習 (16張手牌 · 5面子+1對子 · 10關) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGE_COUNT = 10;
  var STAGES = []; for (var i = 0; i < STAGE_COUNT; i++) STAGES.push({ n: i });
  var HONORS = ['東', '南', '西', '北', '中', '發', '白'];
  var SUITS = ['萬', '筒', '條'];

  function tileName(t) {
    if (t < 27) return ((t % 9) + 1) + SUITS[Math.floor(t / 9)];
    return HONORS[t - 27];
  }
  function tileSuitClass(t) { return t < 9 ? 'mj--wan' : (t < 18 ? 'mj--pin' : (t < 27 ? 'mj--sou' : 'mj--honor')); }

  function checkMelds(c, need) {
    if (need === 0) { for (var i = 0; i < 34; i++) if (c[i]) return false; return true; }
    var i = 0; while (i < 34 && c[i] === 0) i++;
    if (i >= 34) return false;
    if (c[i] >= 3) {
      c[i] -= 3;
      if (checkMelds(c, need - 1)) { c[i] += 3; return true; }
      c[i] += 3;
    }
    if (i < 27 && (i % 9) <= 6 && c[i + 1] > 0 && c[i + 2] > 0) {
      c[i]--; c[i + 1]--; c[i + 2]--;
      if (checkMelds(c, need - 1)) { c[i]++; c[i + 1]++; c[i + 2]++; return true; }
      c[i]++; c[i + 1]++; c[i + 2]++;
    }
    return false;
  }
  function isWin(counts) {
    for (var i = 0; i < 34; i++) {
      if (counts[i] >= 2) {
        counts[i] -= 2;
        var ok = checkMelds(counts, 5);
        counts[i] += 2;
        if (ok) return true;
      }
    }
    return false;
  }
  function findDecomp(counts) {
    for (var p = 0; p < 34; p++) {
      if (counts[p] < 2) continue;
      var c = counts.slice(); c[p] -= 2;
      var acc = [];
      if (findMelds(c, 5, acc)) return { pair: p, melds: acc };
    }
    return null;
  }
  function findMelds(c, need, acc) {
    if (need === 0) { for (var i = 0; i < 34; i++) if (c[i]) return false; return true; }
    var i = 0; while (i < 34 && c[i] === 0) i++;
    if (i >= 34) return false;
    if (c[i] >= 3) {
      c[i] -= 3; acc.push({ type: 'tri', tile: i });
      if (findMelds(c, need - 1, acc)) { c[i] += 3; return true; }
      c[i] += 3; acc.pop();
    }
    if (i < 27 && (i % 9) <= 6 && c[i + 1] > 0 && c[i + 2] > 0) {
      c[i]--; c[i + 1]--; c[i + 2]--; acc.push({ type: 'seq', tile: i });
      if (findMelds(c, need - 1, acc)) { c[i]++; c[i + 1]++; c[i + 2]++; return true; }
      c[i]++; c[i + 1]++; c[i + 2]++; acc.pop();
    }
    return false;
  }
  function winningTiles(hand) {
    var out = [];
    for (var t = 0; t < 34; t++) {
      if (hand[t] >= 4) continue;
      hand[t]++;
      if (isWin(hand.slice())) out.push(t);
      hand[t]--;
    }
    return out;
  }
  function makePuzzle(stage) {
    var rnd = KP.rng(4400 + stage * 173);
    var counts, attempts = 0;
    do {
      attempts++;
      counts = new Array(34); for (var i = 0; i < 34; i++) counts[i] = 0;
      var pairTile = Math.floor(rnd() * 34);
      counts[pairTile] += 2;
      var ok = true;
      for (var m = 0; m < 5; m++) {
        if (rnd() < 0.45) {
          var tt = Math.floor(rnd() * 34);
          if (counts[tt] + 3 > 4) { ok = false; break; }
          counts[tt] += 3;
        } else {
          var suit = Math.floor(rnd() * 3), start = Math.floor(rnd() * 7), base = suit * 9 + start;
          if (counts[base] >= 4 || counts[base + 1] >= 4 || counts[base + 2] >= 4) { ok = false; break; }
          counts[base]++; counts[base + 1]++; counts[base + 2]++;
        }
      }
      if (ok) { for (var k = 0; k < 34; k++) if (counts[k] > 4) ok = false; }
    } while (!ok && attempts < 400);
    /* 1장 떼어 16장 텐파이 만들기 */
    var cands = []; for (var t2 = 0; t2 < 34; t2++) if (counts[t2] > 0) cands.push(t2);
    var removed = cands[Math.floor(rnd() * cands.length)];
    counts[removed]--;
    var hand = counts;
    var wins = winningTiles(hand);
    if (wins.indexOf(removed) < 0) wins.push(removed);
    var answer = removed;
    /* 오답 3개: 승리 타일이 아닌 것 */
    var wrongs = [];
    var pool = [];
    for (var t3 = 0; t3 < 34; t3++) if (wins.indexOf(t3) < 0) pool.push(t3);
    if (stage >= 3) {
      var near = pool.filter(function (t) { return Math.floor(t / 9) === Math.floor(answer / 9); });
      if (near.length >= 3) pool = near;
    }
    while (wrongs.length < 3 && pool.length) {
      var pick = pool.splice(Math.floor(rnd() * pool.length), 1)[0];
      wrongs.push(pick);
    }
    var opts = [answer].concat(wrongs);
    KP.shuffle(opts, rnd);
    var full = hand.slice(); full[answer]++;
    var decomp = findDecomp(full.slice());
    return { hand: hand, answer: answer, opts: opts, wins: wins, decomp: decomp };
  }

  KP.logic = KP.logic || {};
  KP.logic.mahjong = { isWin: isWin, findDecomp: findDecomp, winningTiles: winningTiles, makePuzzle: makePuzzle, tileName: tileName };

  function tileEl(t, tag) {
    return KP.h(tag || 'span', { class: 'mjtile ' + tileSuitClass(t) }, tileName(t));
  }

  KP.register('mahjong', {
    titleKey: 'g_mahjong',
    stages: STAGES,
    render: function (root, ctx) {
      var stage = ctx.stage;
      var pz = makePuzzle(stage);
      var over = false;
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite', text: KP.t('mjPrompt') });
      var wrap = KP.h('div', { class: 'mjwrap' });
      var handEl = KP.h('div', { class: 'mjhand', 'aria-label': KP.t('mjHandLabel') });
      var sortedHand = [];
      pz.hand.forEach(function (n, t) { for (var i = 0; i < n; i++) sortedHand.push(t); });
      sortedHand.forEach(function (t) { handEl.appendChild(tileEl(t)); });
      var hintBox = KP.h('div', { style: 'font-size:14.5px;font-weight:800;color:var(--muted);min-height:22px' });
      var optsEl = KP.h('div', { class: 'mjopts' });
      pz.opts.forEach(function (t) {
        var b = KP.h('button', { class: 'mjopt', type: 'button', 'data-mjtile': String(t) }, tileEl(t));
        b.addEventListener('click', function () { choose(t, b); });
        optsEl.appendChild(b);
      });
      var ctrl = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-hint': '1', onclick: function () { hintBox.textContent = KP.t('mjHint', { s: pz.answer < 27 ? SUITS[Math.floor(pz.answer / 9)] : KP.t('mjHonor') }); } }, KP.t('hint')),
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); } }, KP.t('again'))
      ]);
      var holder = KP.h('div');
      wrap.appendChild(handEl);
      wrap.appendChild(optsEl);
      wrap.appendChild(hintBox);
      wrap.appendChild(ctrl);
      wrap.appendChild(holder);
      root.appendChild(status);
      root.appendChild(wrap);

      function choose(t, btn) {
        if (over) return;
        over = true;
        var ok = t === pz.answer;
        var all = optsEl.querySelectorAll('.mjopt');
        for (var i = 0; i < all.length; i++) {
          all[i].disabled = true;
          var tv = Number(all[i].getAttribute('data-mjtile'));
          if (tv === pz.answer) all[i].classList.add('is-right');
          else if (all[i] === btn) all[i].classList.add('is-wrong');
        }
        var d = pz.decomp;
        var setsBox = KP.h('div', { class: 'mjsets' });
        if (d) {
          d.melds.forEach(function (m) {
            var txt = m.type === 'tri' ? (tileName(m.tile) + ' ' + tileName(m.tile) + ' ' + tileName(m.tile)) :
              (tileName(m.tile) + ' ' + tileName(m.tile + 1) + ' ' + tileName(m.tile + 2));
            setsBox.appendChild(KP.h('span', { class: 'mjset', text: txt }));
          });
          setsBox.appendChild(KP.h('span', { class: 'mjset', text: tileName(d.pair) + ' ' + tileName(d.pair) }));
        }
        var expl = KP.h('div', { class: 'exps' }, [
          KP.h('b', { text: KP.t('mjAnswerIs', { t: tileName(pz.answer) }) }),
          KP.h('span', { text: d ? KP.t('mjExplain') : '' })
        ]);
        wrap.appendChild(expl);
        wrap.appendChild(setsBox);
        if (ok) {
          status.textContent = KP.t('mjCorrect');
          holder.appendChild(ctx.clearStage({ title: KP.t('mjCorrect'), sub: KP.t('mjCorrectSub', { t: tileName(pz.answer) }), stars: '★★★' }));
        } else {
          status.textContent = KP.t('qWrong');
          holder.appendChild(KP.h('div', { class: 'result' }, [
            KP.h('h3', { text: KP.t('qWrong') }),
            KP.h('p', { text: KP.t('mjCorrectSub', { t: tileName(pz.answer) }) }),
            KP.h('div', { class: 'ctrls' }, [
              KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-kn-again': '1', onclick: function () { ctx.restart(); } }, KP.t('again')),
              (ctx.stage < STAGE_COUNT - 1) ? KP.h('button', { class: 'btn btn--ghost', type: 'button', onclick: function () { ctx.setStage(ctx.stage + 1); } }, KP.t('nextRound')) : null
            ])
          ]));
        }
      }
    }
  });
})();
