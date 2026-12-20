/* KORENART PLAY — 5-Letter Word Puzzle (Wordle-style · multi-stage) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  var ROWS = 6, LEN = 5;

  function evaluate(guess, answer) {
    var res = [], used = [false, false, false, false, false], i;
    for (i = 0; i < LEN; i++) { if (guess[i] === answer[i]) { res[i] = 'c'; used[i] = true; } }
    for (i = 0; i < LEN; i++) {
      if (res[i]) continue;
      for (var j = 0; j < LEN; j++) {
        if (!used[j] && answer[j] === guess[i]) { res[i] = 'y'; used[j] = true; break; }
      }
      if (!res[i]) res[i] = 'x';
    }
    return res;
  }

  KP.logic = KP.logic || {};
  KP.logic.wordle = { evaluate: evaluate };

  KP.register('wordle', {
    titleKey: 'g_wordle',
    stages: (KP.data.wordle && KP.data.wordle.words ? KP.data.wordle.words.slice(0, 12) : []).map(function (w) { return { word: w }; }),
    render: function (root, ctx) {
      var wd = KP.data.wordle || { words: ['APPLE'], allowed: ['APPLE'] };
      var answer = (wd.words[ctx.stage] || wd.words[0]).toUpperCase();
      var allowed = {}; (wd.allowed || wd.words || []).forEach(function (w) { allowed[w.toUpperCase()] = 1; });
      (wd.words || []).forEach(function (w) { allowed[w.toUpperCase()] = 1; });
      var guesses = [], cur = '', over = false, hintUsed = false;
      var keyState = {};

      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite', text: KP.t('wdIntro') });
      var wrap = KP.h('div', { class: 'wwrap' });
      var rowsEl = KP.h('div', { class: 'wrows' });
      var tileRows = [];
      for (var r = 0; r < ROWS; r++) {
        var row = KP.h('div', { class: 'wrow' });
        var tiles = [];
        for (var c = 0; c < LEN; c++) { var t = KP.h('div', { class: 'wtile' }); row.appendChild(t); tiles.push(t); }
        rowsEl.appendChild(row); tileRows.push(tiles);
      }
      var hintEl = KP.h('div', { style: 'text-align:center;font-size:14.5px;font-weight:800;color:var(--muted);min-height:22px;margin:2px 0' });
      var kb = KP.h('div', { class: 'kb' });
      var keyEls = {};
      var layout = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
      layout.forEach(function (lineStr, li) {
        var line = KP.h('div', { class: 'kbrow' });
        if (li === 2) line.appendChild(makeKey('ENTER', 'Enter', true));
        lineStr.split('').forEach(function (ch) { line.appendChild(makeKey(ch, ch)); });
        if (li === 2) line.appendChild(makeKey('⌫', 'Backspace', true));
        kb.appendChild(line);
      });
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-hint': '1', onclick: hint }, KP.t('hint')),
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); } }, KP.t('again'))
      ]);
      var holder = KP.h('div');
      wrap.appendChild(rowsEl);
      wrap.appendChild(hintEl);
      wrap.appendChild(kb);
      wrap.appendChild(ctrls);
      wrap.appendChild(holder);
      root.appendChild(status);
      root.appendChild(wrap);

      function makeKey(label, key, wide) {
        var b = KP.h('button', { class: 'key' + (wide ? ' key--wide' : ''), type: 'button', 'data-key': key }, label);
        b.addEventListener('click', function () { press(key); });
        if (key.length === 1) keyEls[key] = b;
        return b;
      }
      function paint() {
        for (var r = 0; r < ROWS; r++) {
          for (var c = 0; c < LEN; c++) {
            var t = tileRows[r][c];
            t.className = 'wtile';
            var ch = '';
            if (r < guesses.length) { ch = guesses[r].word[c]; t.classList.add('is-' + guesses[r].res[c]); }
            else if (r === guesses.length) { ch = cur[c] || ''; if (r === guesses.length && c === cur.length) t.classList.add('is-cur'); }
            t.textContent = ch;
          }
        }
        for (var k in keyState) { if (keyEls[k]) keyEls[k].className = 'key is-' + keyState[k]; }
      }
      function press(key) {
        if (over) return;
        if (key === 'Enter') { submit(); return; }
        if (key === 'Backspace') { cur = cur.slice(0, -1); paint(); return; }
        if (/^[A-Za-z]$/.test(key) && cur.length < LEN) { cur += key.toUpperCase(); paint(); }
      }
      function submit() {
        if (cur.length < LEN) { status.textContent = KP.t('wdShort'); return; }
        if (!allowed[cur]) { status.textContent = KP.t('wdNotInList'); ctx.toast(KP.t('wdNotInList')); return; }
        var res = evaluate(cur, answer);
        guesses.push({ word: cur, res: res });
        for (var i = 0; i < LEN; i++) {
          var ch = cur[i], st = res[i];
          var rank = { x: 0, y: 1, c: 2 };
          if (keyState[ch] === undefined || rank[st] > rank[keyState[ch]]) keyState[ch] = st;
        }
        var won = cur === answer;
        cur = '';
        paint();
        if (won) {
          over = true;
          status.textContent = KP.t('wdWin');
          KP.track('puzzle_solved', { game_id: 'wordle', stage: ctx.stage + 1, tries: guesses.length });
          holder.appendChild(ctx.clearStage({ title: KP.t('wdWin'), sub: KP.t('wdWinSub', { w: answer, n: guesses.length }), stars: guesses.length <= 2 ? '★★★' : (guesses.length <= 4 ? '★★☆' : '★☆☆') }));
        } else if (guesses.length >= ROWS) {
          over = true;
          status.textContent = KP.t('wdLose');
          holder.appendChild(KP.h('div', { class: 'result' }, [
            KP.h('h3', { text: KP.t('wdLose') }),
            KP.h('p', { text: KP.t('wdLoseSub', { w: answer }) }),
            KP.h('div', { class: 'ctrls' }, [
              KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-kn-again': '1', onclick: function () { ctx.restart(); } }, KP.t('again')),
              (ctx.stage < ctx.stageCount - 1) ? KP.h('button', { class: 'btn btn--ghost', type: 'button', onclick: function () { ctx.setStage(ctx.stage + 1); } }, KP.t('nextRound')) : null
            ])
          ]));
        } else {
          status.textContent = KP.t('wdTryAgain');
        }
      }
      function hint() {
        if (over) return;
        hintUsed = true;
        var pos = -1;
        for (var i = 0; i < LEN; i++) { if (!cur[i]) { pos = i; break; } }
        if (pos < 0) pos = Math.floor(Math.random() * LEN);
        hintEl.textContent = KP.t('wdHint', { pos: pos + 1, ch: answer[pos] });
      }
      function onKey(e) {
        if (!document.getElementById('gameview') || document.getElementById('gameview').hidden) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === 'Enter' || e.key === 'Backspace') { e.preventDefault(); press(e.key); }
        else if (/^[a-zA-Z]$/.test(e.key)) press(e.key);
      }
      document.addEventListener('keydown', onKey);
      ctx.onCleanup(function () { document.removeEventListener('keydown', onKey); });
      paint();
    }
  });
})();
