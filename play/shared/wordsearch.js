/* GAMEOK v6(pack3) — 워드서치 (6×6 → 12×12 · 낱말 찾기 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function data() { return (KP.data && KP.data.v6banks && KP.data.v6banks.wordsearch) || { stages: [] }; }
  function lineCells(sr, sc, er, ec) {
    var dr = Math.sign(er - sr), dc = Math.sign(ec - sc);
    if (sr !== er && sc !== ec && Math.abs(er - sr) !== Math.abs(ec - sc)) return null;
    var out = [], r = sr, c = sc, guard = 0;
    while (guard++ < 30) { out.push([r, c]); if (r === er && c === ec) break; r += dr; c += dc; }
    return out;
  }
  KP.logic = KP.logic || {};
  KP.logic.wordsearch = { STAGES: STAGES, data: data, lineCells: lineCells };

  KP.register('wordsearch', {
    titleKey: 'g_wordsearch', stages: STAGES,
    render: function (root, ctx) {
      var S = data().stages[ctx.stage]; if (!S) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var size = S.size, g = S.grid.map(function (row) { return Array.from(row); });
      var words = S.words, found = new Array(words.length).fill(false), sel = null, over = false;
      var foundCell = {};
      var status = KP.h('div', { class: 'statusbar v6status', 'data-w6s-status': '1', text: KP.t('w6s_prompt', { s: size, n: words.length }) });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-w6s-chip': '1' });
      var msg = KP.v6.msg();
      var grid = KP.h('div', { class: 'v6grid', 'data-w6s-grid': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(' + size + ',1fr);width:min(94vw,' + (size <= 8 ? 348 : (size <= 10 ? 364 : 372)) + 'px);gap:2px';
      var cells = [];
      for (var r = 0; r < size; r++) for (var c = 0; c < size; c++) {
        (function (rr, cc) {
          var idx = rr * size + cc;
          var b = KP.h('button', { type: 'button', class: 'v6cell', 'data-w6s-cell': String(idx), text: g[rr][cc] });
          b.style.fontSize = size >= 10 ? 'clamp(11px,3.2vw,16px)' : '';
          b.addEventListener('click', function () { tap(rr, cc); });
          grid.appendChild(b); cells.push(b);
        })(r, c);
      }
      var wordList = KP.h('div', { class: 'v6row', 'data-w6s-words': '1' });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(grid); root.appendChild(wordList);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--ghost', { 'data-kn-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });
      function paint() {
        var f = 0;
        for (var i = 0; i < found.length; i++) if (found[i]) f++;
        chip.textContent = KP.t('w6s_chip', { f: f, n: words.length });
        for (var k = 0; k < cells.length; k++) cells[k].className = 'v6cell' + (foundCell[k] ? ' is-done' : '') + (sel === k ? ' is-sel' : '');
        wordList.innerHTML = '';
        words.forEach(function (w, i) { wordList.appendChild(KP.h('span', { class: 'v6chip', style: 'text-decoration:' + (found[i] ? 'line-through' : 'none'), text: w.w })); });
        KP.logic.wordsearch.live = { found: found.slice(), sel: sel, over: over };
      }
      function tap(r, c) {
        if (over) return;
        var idx = r * size + c;
        if (sel == null) { sel = idx; KP.v6.sfx('click'); paint(); return; }
        if (sel === idx) { sel = null; paint(); return; }
        var sr = Math.floor(sel / size), sc = sel % size;
        var line = lineCells(sr, sc, r, c);
        var hit = -1;
        if (line) {
          var str = line.map(function (p) { return g[p[0]][p[1]]; }).join('');
          var rev = line.map(function (p) { return g[p[0]][p[1]]; }).reverse().join('');
          for (var i = 0; i < words.length; i++) {
            if (found[i]) continue;
            if (words[i].w === str || words[i].w === rev) { hit = i; break; }
          }
        }
        if (hit >= 0) {
          found[hit] = true;
          line.forEach(function (p) { foundCell[p[0] * size + p[1]] = 1; });
          sel = null; KP.v6.sfx('gogo'); KP.v6.setMsg(msg, KP.t('w6s_found')); paint();
          if (found.every(function (x) { return x; })) {
            over = true; status.textContent = KP.t('w6s_win');
            KP.v6.win(holder, ctx, { title: KP.t('w6s_win'), subKey: 'w6s_winSub', vars: { n: words.length }, speak: KP.t('w6s_win') });
          }
        } else {
          sel = idx; KP.v6.sfx('click'); paint();
        }
      }
      function hint() {
        if (over) return;
        for (var i = 0; i < words.length; i++) {
          if (found[i]) continue;
          var w = words[i];
          foundCell[w.r * size + w.c] = 2;
          for (var k = 0; k < cells.length; k++) if (foundCell[k] === 2) cells[k].classList.add('is-hit');
          KP.v6.sfx('gogo'); KP.v6.setMsg(msg, KP.t('w6s_hint'));
          return;
        }
      }
      paint();
    }
  });
})();
