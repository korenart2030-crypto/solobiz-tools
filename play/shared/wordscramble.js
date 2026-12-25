/* GAMEOK 5탄(pack2) — 단어 퍼즐 (애너그램 · 4개국 현지어 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = [];
  for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function data() { return (KP.data && KP.data.wordScramble && KP.data.wordScramble.stages) || []; }
  function scramble(word, rnd) {
    var arr = word.split(''), out = arr.slice();
    for (var t = 0; t < 12; t++) {
      KP.shuffle(out, rnd);
      if (out.join('') !== word || arr.length < 2) return out;
    }
    return out;
  }
  KP.logic = KP.logic || {};
  KP.logic.wordscramble = { STAGES: STAGES, data: data, scramble: scramble };

  KP.register('wordscramble', {
    titleKey: 'g_wordscramble',
    stages: STAGES,
    render: function (root, ctx) {
      var sd = data()[ctx.stage] || { words: [{ w: 'ABC', h: '' }] };
      var wi = 0, over = false, locked = false, answer = [], used = {}, cur = null, scrambled = [], clearT = 0;
      var rnd = KP.rng(77000 + ctx.stage * 131 + 3);
      var status = KP.h('div', { class: 'statusbar', 'data-ws-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-ws-chip': '1' });
      var hintEl = KP.h('div', { class: 'wshint', 'data-ws-hint': '1' });
      var slots = KP.h('div', { class: 'wsslots', 'data-ws-slots': '1' });
      var pool = KP.h('div', { class: 'wspool', 'data-ws-pool': '1' });
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-ws-back': '1', onclick: function () { backspace(); }, text: KP.t('ws_back') }),
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(hintEl); root.appendChild(slots); root.appendChild(pool); root.appendChild(ctrls); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; clearTimeout(clearT); });

      function startWord() {
        locked = false; cur = sd.words[wi];
        answer = []; used = {};
        scrambled = scramble(cur.w, rnd);
        paint();
      }
      function paint() {
        chip.textContent = KP.t('ws_chip', { i: Math.min(wi + 1, sd.words.length), n: sd.words.length });
        if (!over) status.textContent = KP.t('ws_status', { n: cur.w.length });
        hintEl.textContent = '💡 ' + (cur.h || '') + ' · ' + KP.t('ws_len', { n: cur.w.length });
        KP.clear(slots);
        for (var k = 0; k < cur.w.length; k++) {
          var ch = answer[k] != null ? scrambled[answer[k]] : '';
          slots.appendChild(KP.h('span', { class: 'wsslot' + (ch ? ' is-filled' : ''), 'data-ws-slot': String(k) }, ch || '·'));
        }
        KP.clear(pool);
        scrambled.forEach(function (ch2, i) {
          var b = KP.h('button', { class: 'wsletter' + (used[i] ? ' is-used' : ''), type: 'button', 'data-ws-letter': String(i) }, ch2);
          b.disabled = !!used[i] || over;
          b.addEventListener('click', function () { tapLetter(i); });
          pool.appendChild(b);
        });
        KP.logic.wordscramble.live = { word: cur.w, scrambled: scrambled, answer: answer.map(function (i) { return scrambled[i]; }).join(''), wi: wi, over: over };
      }
      function tapLetter(i) {
        if (over || locked || used[i]) return;
        used[i] = 1; answer.push(i);
        if (KP.sfx) KP.sfx.play('click');
        paint();
        if (answer.length === cur.w.length) checkAnswer();
      }
      function backspace() {
        if (over || locked || !answer.length) return;
        var i = answer.pop(); delete used[i];
        if (KP.sfx) KP.sfx.play('flip');
        paint();
      }
      function checkAnswer() {
        locked = true;
        var got = answer.map(function (i) { return scrambled[i]; }).join('');
        if (got === cur.w) {
          if (KP.sfx) KP.sfx.play('gogo');
          status.textContent = KP.t('ws_right', { w: cur.w });
          wi++;
          if (wi >= sd.words.length) { win(); return; }
          clearT = setTimeout(function () { if (!over) startWord(); }, 650);
        } else {
          if (KP.sfx) KP.sfx.play('bad');
          status.textContent = KP.t('ws_wrong');
          slots.classList.remove('is-shake'); void slots.offsetWidth; slots.classList.add('is-shake');
          clearT = setTimeout(function () { if (over) return; locked = false; answer = []; used = {}; paint(); }, 550);
        }
      }
      function win() {
        over = true;
        status.textContent = KP.t('ws_win');
        if (KP.act && KP.act.show) KP.act.show('🔡', KP.t('ws_win'), { sfx: 'win', speak: KP.t('ws_winSpeak') });
        holder.appendChild(ctx.clearStage({ title: KP.t('ws_win'), sub: KP.t('ws_winSub', { n: sd.words.length }), stars: '★★★' }));
        paint();
      }
      startWord();
    }
  });
})();
