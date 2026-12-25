/* GAMEOK v6(pack3) — 행맨 (낱말 맞히기 · 4개국 어휘 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var CH = [9, 9, 9, 8, 8, 8, 8, 7, 7, 7, 6, 6, 6, 5, 5, 5];
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ ch: CH[i] });
  function data() { return (KP.data && KP.data.v6banks && KP.data.v6banks.hangman) || { stages: [] }; }
  function poolFor(stage, idx) {
    // letters of word + decoy chars from other stage words (deterministic-ish)
    var st = data().stages, word = st[idx].w, chars = Array.from(word), set = {};
    chars.forEach(function (c) { set[c] = 1; });
    var decoys = [];
    for (var k = 1; k < st.length && decoys.length < 6; k++) {
      var other = Array.from(st[(idx + k * 3) % st.length].w);
      for (var j = other.length - 1; j >= 0 && decoys.length < 6; j--) if (!set[other[j]] && decoys.indexOf(other[j]) < 0) decoys.push(other[j]);
    }
    var all = Object.keys(set).concat(decoys);
    return all;
  }
  KP.logic = KP.logic || {};
  KP.logic.hangman = { STAGES: STAGES, data: data, poolFor: poolFor };

  KP.register('hangman', {
    titleKey: 'g_hangman', stages: STAGES,
    render: function (root, ctx) {
      var S = data().stages[ctx.stage]; if (!S) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var word = S.w, chars = Array.from(word), n = chars.length;
      var revealed = new Array(n).fill(false), used = {}, chances = STAGES[ctx.stage].ch, over = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-hm-status': '1', text: KP.t('hm_prompt', { h: S.h }) });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-hm-chip': '1' });
      var msg = KP.v6.msg();
      var wordRow = KP.h('div', { class: 'v6hand', 'data-hm-word': '1' });
      var poolRow = KP.h('div', { class: 'v6row', 'data-hm-pool': '1' });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(wordRow); root.appendChild(poolRow);
      root.appendChild(KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); }));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });
      var pool = KP.v6.shuffle(poolFor(ctx.stage, ctx.stage));

      function paint() {
        chip.textContent = KP.t('hm_chip', { l: chances });
        wordRow.innerHTML = '';
        chars.forEach(function (c, i) {
          var bx = KP.h('div', { class: 'v6cell' + (revealed[i] ? ' is-done' : ''), 'data-hm-box': String(i) });
          bx.style.cssText = 'width:42px;height:52px;aspect-ratio:auto;font-size:22px';
          bx.textContent = revealed[i] ? c : '＿';
          wordRow.appendChild(bx);
        });
        poolRow.innerHTML = '';
        pool.forEach(function (c) {
          var b = KP.v6.btn(c, used[c] === 'ok' ? 'btn--green' : (used[c] === 'bad' ? 'v6btn btn--ghost' : 'btn--ghost'), { 'data-hm-letter': c }, function () { guess(c); });
          if (used[c] === 'bad') b.disabled = true;
          if (over || used[c] === 'ok') b.disabled = true;
          poolRow.appendChild(b);
        });
        KP.logic.hangman.live = { chances: chances, revealed: revealed.slice(), over: over };
      }
      function guess(c) {
        if (over || used[c]) return;
        if (chars.indexOf(c) >= 0) {
          used[c] = 'ok'; chars.forEach(function (x, i) { if (x === c) revealed[i] = true; }); KP.v6.sfx('gogo');
          KP.v6.setMsg(msg, KP.t('v6_good'));
          if (revealed.every(function (x) { return x; })) {
            over = true; paint(); status.textContent = KP.t('hm_win');
            KP.v6.win(holder, ctx, { title: KP.t('hm_win'), subKey: 'hm_winSub', vars: { l: chances, w: word }, speak: KP.t('hm_win') });
            return;
          }
        } else {
          used[c] = 'bad'; chances--; KP.v6.sfx('click'); KP.v6.setMsg(msg, KP.t('hm_wrong') + ' (' + chances + ')', true);
          if (chances <= 0) {
            over = true; paint(); status.textContent = KP.t('hm_loseTitle');
            KP.v6.lose(holder, ctx, { title: KP.t('hm_loseTitle'), subKey: 'hm_loseSub', vars: { w: word } });
            return;
          }
        }
        paint();
      }
      paint();
    }
  });
})();
