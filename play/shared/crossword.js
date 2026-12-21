/* KORENART PLAY — 가로세로 낱말 퍼즐 / クロスワード / 成語填字 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;

  function derive(st) {
    var rows = st.grid, R = rows.length, C = rows[0].length;
    var entries = [], numMap = {}, num = 0, r, c;
    for (r = 0; r < R; r++) for (c = 0; c < C; c++) {
      if (rows[r][c] === '#') continue;
      var aS = (c === 0 || rows[r][c - 1] === '#') && (c + 1 < C && rows[r][c + 1] !== '#');
      var dS = (r === 0 || rows[r - 1][c] === '#') && (r + 1 < R && rows[r + 1][c] !== '#');
      if (aS || dS) { num++; numMap[r + ',' + c] = num; }
    }
    for (r = 0; r < R; r++) for (c = 0; c < C; c++) {
      if (rows[r][c] === '#') continue;
      var acrossStart = (c === 0 || rows[r][c - 1] === '#') && (c + 1 < C && rows[r][c + 1] !== '#');
      var downStart = (r === 0 || rows[r - 1][c] === '#') && (r + 1 < R && rows[r + 1][c] !== '#');
      if (acrossStart) {
        var cells = [], cc = c;
        while (cc < C && rows[r][cc] !== '#') { cells.push(r * C + cc); cc++; }
        entries.push({ dir: 'a', num: numMap[r + ',' + c], cells: cells, answer: cells.map(function (i) { return rows[Math.floor(i / C)][i % C]; }).join('') });
      }
      if (downStart) {
        var cells2 = [], rr = r;
        while (rr < R && rows[rr][c] !== '#') { cells2.push(rr * C + c); rr++; }
        entries.push({ dir: 'd', num: numMap[r + ',' + c], cells: cells2, answer: cells2.map(function (i) { return rows[Math.floor(i / C)][i % C]; }).join('') });
      }
    }
    return { R: R, C: C, entries: entries, numMap: numMap };
  }

  KP.logic = KP.logic || {};
  KP.logic.crossword = { derive: derive };

  KP.register('crossword', {
    titleKey: 'g_crossword',
    stages: KP.data.crossword ? KP.data.crossword.stages : [],
    render: function (root, ctx) {
      var st = KP.data.crossword.stages[ctx.stage];
      var info = derive(st);
      var R = info.R, C = info.C, entries = info.entries;
      if (!st.clues) st.clues = {};
      var letters = new Array(R * C); for (var z = 0; z < R * C; z++) letters[z] = '';
      var fixed = new Array(R * C); for (var z2 = 0; z2 < R * C; z2++) fixed[z2] = false;
      var cur = -1, curEntry = -1, solved = false, hintsUsed = 0;
      var combo = 0, prevCorrect = false;
      var expect = {};
      entries.forEach(function (e) { e.cells.forEach(function (ci, k) { expect[ci] = e.answer[k]; }); e._wasDone = false; });
      var rnd = KP.rng(1200 + ctx.stage * 71);
      var bankCache = {};

      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite', text: KP.t('cwIntro') });
      var wrap = KP.h('div', { class: 'cwwrap' });
      var gridEl = KP.h('div', { class: 'cwgrid' });
      gridEl.style.gridTemplateColumns = 'repeat(' + C + ', 1fr)';
      gridEl.style.gridTemplateRows = 'repeat(' + R + ', 1fr)';
      gridEl.style.aspectRatio = C + ' / ' + R;
      gridEl.style.width = 'min(94vw, 420px, calc((100dvh - 380px) * ' + (C / R).toFixed(3) + '))';
      var cells = [];
      for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
        var idx = r * C + c, ch = st.grid[r][c];
        if (ch === '#') {
          gridEl.appendChild(KP.h('div', { class: 'cwcell is-block' }));
          cells.push(null);
          continue;
        }
        var n = info.numMap[r + ',' + c];
        var b = KP.h('button', { class: 'cwcell', type: 'button', 'data-idx': String(idx), 'aria-label': (r + 1) + ',' + (c + 1) }, [
          n ? KP.h('span', { class: 'cwnum', text: '' + n }) : null,
          KP.h('span', { class: 'cwch' })
        ]);
        b.style.setProperty('--i', String(idx));
        b.addEventListener('click', (function (ii) { return function () { onCell(ii); }; })(idx));
        gridEl.appendChild(b);
        cells.push(b);
      }
      var clueBox = KP.h('div', { class: 'cwclue' });
      var bankEl = KP.h('div', { class: 'bank' });
      var clueList = KP.h('div', { class: 'cwclues' });
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-check': '1', onclick: function () { check(true); } }, KP.t('cwCheck')),
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-hint': '1', onclick: hint }, KP.t('hint')),
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); } }, KP.t('again'))
      ]);
      var holder = KP.h('div');
      wrap.appendChild(gridEl);
      wrap.appendChild(clueBox);
      wrap.appendChild(bankEl);
      wrap.appendChild(clueList);
      wrap.appendChild(ctrls);
      wrap.appendChild(holder);
      root.appendChild(status);
      root.appendChild(wrap);

      entries.forEach(function (e) {
        var chip = KP.h('button', { class: 'cwcluechip', type: 'button', 'data-entry': e.dir + e.num, onclick: function () { selectEntry(entries.indexOf(e)); } },
          (e.dir === 'a' ? KP.t('cwAcrossShort') : KP.t('cwDownShort')) + ' ' + e.num);
        e.chip = chip;
        clueList.appendChild(chip);
      });

      selectEntry(0);
      paint();

      function entryDone(e) {
        for (var i = 0; i < e.cells.length; i++) if (letters[e.cells[i]] !== e.answer[i]) return false;
        return true;
      }
      function selectEntry(ei) {
        if (ei < 0 || ei >= entries.length) return;
        curEntry = ei;
        var e = entries[ei];
        var target = -1;
        for (var i = 0; i < e.cells.length; i++) if (!letters[e.cells[i]]) { target = e.cells[i]; break; }
        if (target < 0) target = e.cells[0];
        cur = target;
        paint();
      }
      function onCell(idx) {
        if (solved) return;
        var inCur = curEntry >= 0 && entries[curEntry].cells.indexOf(idx) >= 0;
        if (inCur) {
          /* 같은 칸을 다시 누르면 가로/세로 전환 */
          if (idx === cur) {
            var alt = -1;
            for (var i = 0; i < entries.length; i++) {
              if (i !== curEntry && entries[i].cells.indexOf(idx) >= 0) { alt = i; break; }
            }
            if (alt >= 0) { curEntry = alt; cur = idx; paint(); return; }
          }
          cur = idx; paint(); return;
        }
        for (var j = 0; j < entries.length; j++) {
          if (entries[j].cells.indexOf(idx) >= 0) { curEntry = j; cur = idx; paint(); return; }
        }
      }
      function bankFor(e) {
        if (!bankCache[e.answer]) {
          var arr = e.answer.split('');
          KP.shuffle(arr, KP.rng(77 + e.answer.charCodeAt(0) * 13 + e.answer.length * 7));
          bankCache[e.answer] = arr;
        }
        return bankCache[e.answer];
      }
      function place(ch) {
        if (solved || curEntry < 0) return;
        var e = entries[curEntry];
        var target = -1;
        if (e.cells.indexOf(cur) >= 0 && !letters[cur] && !fixed[cur]) target = cur;
        if (target < 0) {
          var start = e.cells.indexOf(cur);
          for (var k = 1; k <= e.cells.length; k++) {
            var ci = e.cells[(start + k) % e.cells.length];
            if (!letters[ci] && !fixed[ci]) { target = ci; break; }
          }
        }
        if (target < 0) { status.textContent = KP.t('cwFullRow'); if (KP.sfx) KP.sfx.play('bad'); return; }
        var ok = ch === expect[target];
        letters[target] = ch;
        if (KP.sfx) KP.sfx.play('key');
        var tb = cells[target];
        if (tb) { tb.classList.remove('is-pop'); void tb.offsetWidth; tb.classList.add('is-pop'); }
        if (ok) {
          combo = (prevCorrect && target !== cur) ? combo + 1 : 1; prevCorrect = true;
          if (KP.sfx) KP.sfx.play(combo >= 2 ? 'combo' : 'ok');
          if (combo >= 2 && KP.act && KP.act.show) KP.act.show('✏️', '×' + combo, { ms: 800 });
        } else {
          combo = 0; prevCorrect = false;
          if (KP.sfx) KP.sfx.play('bad');
        }
        status.textContent = KP.t('cwPlaced');
        cur = target;
        paint();
        if (allFilled()) check(false);
      }
      function allFilled() {
        for (var i = 0; i < letters.length; i++) if (cells[i] && !letters[i]) return false;
        return true;
      }
      function paint() {
        for (var i = 0; i < cells.length; i++) {
          if (!cells[i]) continue;
          var b = cells[i];
          b.classList.remove('is-cur', 'is-word', 'is-bad', 'is-ok');
          b.querySelector('.cwch').textContent = letters[i] || '';
          if (i === cur) b.classList.add('is-cur');
          if (letters[i]) {
            b.classList.toggle('is-correct', letters[i] === expect[i]);
            b.classList.toggle('is-wrong', letters[i] !== expect[i]);
          } else b.classList.remove('is-correct', 'is-wrong');
        }
        if (curEntry >= 0) entries[curEntry].cells.forEach(function (ci) { if (cells[ci]) cells[ci].classList.add('is-word'); });
        entries.forEach(function (e) {
          var done = entryDone(e);
          if (done && e._wasDone === false) {
            if (KP.sfx) KP.sfx.play('ok');
            e.cells.forEach(function (ci) { if (cells[ci]) { cells[ci].classList.remove('is-wave'); void cells[ci].offsetWidth; cells[ci].classList.add('is-wave'); } });
          }
          e._wasDone = done;
          if (done) { e.cells.forEach(function (ci) { if (cells[ci]) cells[ci].classList.add('is-ok'); }); e.chip.classList.add('is-done'); }
          else e.chip.classList.remove('is-done');
          e.chip.classList.toggle('is-on', entries[curEntry] === e);
        });
        /* 현재 단서 */
        KP.clear(clueBox);
        if (curEntry >= 0) {
          var e2 = entries[curEntry];
          clueBox.appendChild(KP.h('small', { text: (e2.dir === 'a' ? KP.t('cwAcross') : KP.t('cwDown')) + ' ' + e2.num + ' · ' + KP.t('cwLen', { n: e2.answer.length }) }));
          clueBox.appendChild(KP.h('span', { text: st.clues[e2.answer] || '' }));
          /* 글자 은행 */
          KP.clear(bankEl);
          bankFor(e2).forEach(function (ch) {
            bankEl.appendChild(KP.h('button', { class: 'tile', type: 'button', 'data-tile': ch, onclick: function () { place(ch); } }, ch));
          });
        }
      }
      function check(manual) {
        if (solved) return;
        var allOk = true, anyWrong = false;
        entries.forEach(function (e) {
          var filled = e.cells.every(function (ci) { return !!letters[ci]; });
          var ok = entryDone(e);
          if (filled && !ok) {
            anyWrong = true;
            e.cells.forEach(function (ci) { if (cells[ci] && letters[ci] && letters[ci] !== e.answer[e.cells.indexOf(ci)]) cells[ci].classList.add('is-bad'); });
          }
          if (!ok) allOk = false;
        });
        if (allOk) {
          solved = true;
          status.textContent = KP.t('cwSolved');
          gridEl.classList.add('is-solved');
          KP.track('puzzle_solved', { game_id: 'crossword', stage: ctx.stage + 1, hints: hintsUsed });
          holder.appendChild(ctx.clearStage({ title: KP.t('cwSolved'), sub: KP.t('cwSolvedSub', { n: entries.length }), stars: hintsUsed === 0 ? '★★★' : '★★☆' }));
        } else if (manual) {
          status.textContent = KP.t('cwNotYet');
          if (anyWrong) KP.toast(KP.t('cwWrongToast'));
        }
      }
      function hint() {
        if (solved || curEntry < 0) return;
        var e = entries[curEntry];
        var empt = [];
        for (var i = 0; i < e.cells.length; i++) if (letters[e.cells[i]] !== e.answer[i] && !fixed[e.cells[i]]) empt.push(i);
        if (!empt.length) return;
        var pick = empt[Math.floor(rnd() * empt.length)];
        var ci = e.cells[pick];
        if (KP.sfx) KP.sfx.play('ok');
        letters[ci] = e.answer[pick];
        fixed[ci] = true;
        hintsUsed++;
        cur = ci;
        var hb = cells[ci]; if (hb) { hb.classList.remove('is-pop'); void hb.offsetWidth; hb.classList.add('is-pop'); }
        paint();
        if (allFilled()) check(false);
      }
    }
  });
})();
