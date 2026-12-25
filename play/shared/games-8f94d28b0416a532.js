
;/* stroop.js */
/* GAMEOK 5탄(pack2) — 색깔 착시 스트룹 챌린지 (글자 뜻이 아닌 잉크 색 고르기 · 타임어택 15단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var COLORS = [
    { id: 'red', v: '#E0492B' }, { id: 'blue', v: '#1E6FD9' }, { id: 'green', v: '#0B8A52' },
    { id: 'yellow', v: '#D9A400' }, { id: 'purple', v: '#8A3FD1' }, { id: 'orange', v: '#E2701B' }
  ];
  var STAGES = [
    { q: 6, sec: 22, c: 3 }, { q: 7, sec: 24, c: 3 }, { q: 8, sec: 26, c: 3 }, { q: 9, sec: 28, c: 4 },
    { q: 10, sec: 30, c: 4 }, { q: 11, sec: 32, c: 4 }, { q: 12, sec: 34, c: 4 }, { q: 12, sec: 34, c: 5 },
    { q: 13, sec: 36, c: 5 }, { q: 13, sec: 36, c: 5 }, { q: 14, sec: 38, c: 5 }, { q: 14, sec: 38, c: 6 },
    { q: 15, sec: 40, c: 6 }, { q: 15, sec: 40, c: 6 }, { q: 16, sec: 42, c: 6 }
  ];
  function makeQ(seed, i, c) {
    var rnd = KP.rng(((seed || 1) >>> 0) + i * 977 + 13);
    var word = Math.floor(rnd() * c), ink = Math.floor(rnd() * (c - 1));
    if (ink >= word) ink++;
    return { word: word, ink: ink, opts: c };
  }
  function colorName(ci) { return KP.t('st_c' + COLORS[ci].id); }
  KP.logic = KP.logic || {};
  KP.logic.stroop = { STAGES: STAGES, COLORS: COLORS, makeQ: makeQ, colorName: colorName };

  KP.register('stroop', {
    titleKey: 'g_stroop',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage];
      var qi = 0, right = 0, wrong = 0, over = false;
      var status = KP.h('div', { class: 'statusbar', 'data-st-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-st-score': '1' });
      var barHost = KP.h('div', { class: 'v5barhost' });
      var word = KP.h('div', { class: 'stword', 'data-st-word': '1', 'aria-live': 'polite' });
      var opts = KP.h('div', { class: 'stopts', 'data-st-opts': '1' });
      var hint = KP.h('p', { class: 'v5hint', text: KP.t('st_hint') });
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(barHost); root.appendChild(word); root.appendChild(hint); root.appendChild(opts); root.appendChild(ctrls); root.appendChild(holder);
      var cur = makeQ(8800 + ctx.stage * 37, 0, cfg.c);
      KP.logic.stroop.live = { cur: cur, qi: qi, right: right };
      var timer = KP.raceTimer({
        seconds: cfg.sec,
        onTimeout: function () {
          if (over) return; over = true;
          status.textContent = KP.t('timeUpTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('timeUpTitle'), sub: KP.t('st_timeSub', { c: right, n: cfg.q }) }));
        }
      });
      barHost.appendChild(timer.el);
      ctx.onCleanup(function () { over = true; try { timer.stop(); } catch (e) {} });

      function paint() {
        chip.textContent = KP.t('st_score', { i: qi + 1, n: cfg.q, r: right });
        if (over) return;
        status.textContent = KP.t('st_status', { i: qi + 1, n: cfg.q });
        word.textContent = colorName(cur.word);
        word.style.color = COLORS[cur.ink].v;
        word.setAttribute('data-st-ink', COLORS[cur.ink].id);
        KP.clear(opts);
        for (var i = 0; i < cur.opts; i++) {
          var ci = i < COLORS.length ? i : 0;
          var b = KP.h('button', { class: 'stswatch', type: 'button', 'data-st-opt': String(i), 'aria-label': KP.t('st_pickAria', { c: colorName(ci) }) });
          b.style.background = COLORS[ci].v;
          b.addEventListener('click', (function (k) { return function () { pick(k); }; })(i));
          opts.appendChild(b);
        }
      }
      function pick(k) {
        if (over) return;
        if (k === cur.ink) {
          right++; qi++;
          if (KP.sfx) KP.sfx.play('gogo');
          if (qi >= cfg.q) { win(); return; }
          cur = makeQ(8800 + ctx.stage * 37, qi, cfg.c);
          KP.logic.stroop.live = { cur: cur, qi: qi, right: right };
          paint();
        } else {
          wrong++;
          if (KP.sfx) KP.sfx.play('bad');
          status.textContent = KP.t('st_wrong');
          word.classList.remove('is-shake'); void word.offsetWidth; word.classList.add('is-shake');
        }
      }
      function win() {
        if (over) return;
        over = true; timer.stop();
        status.textContent = KP.t('st_win');
        if (KP.act && KP.act.show) KP.act.show('🎨', KP.t('st_win'), { sfx: 'win', speak: KP.t('st_winSpeak') });
        holder.appendChild(ctx.clearStage({ title: KP.t('st_win'), sub: KP.t('st_winSub', { r: right, n: cfg.q, w: wrong }), stars: '★★★' }));
      }
      paint();
    }
  });
})();


;/* oddone.js */
/* GAMEOK 5탄(pack2) — 다른 그림 1초 찾기 (Odd One Out · 4×4 → 7×7 · 타임어택 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = [
    { g: 4, rounds: 5, sec: 24, d: 22 }, { g: 4, rounds: 5, sec: 24, d: 19 }, { g: 4, rounds: 6, sec: 26, d: 17 }, { g: 4, rounds: 6, sec: 26, d: 15 },
    { g: 5, rounds: 6, sec: 28, d: 14 }, { g: 5, rounds: 7, sec: 30, d: 13 }, { g: 5, rounds: 7, sec: 30, d: 12 }, { g: 5, rounds: 8, sec: 32, d: 11 },
    { g: 6, rounds: 8, sec: 34, d: 10 }, { g: 6, rounds: 8, sec: 34, d: 9 }, { g: 6, rounds: 9, sec: 36, d: 9 }, { g: 6, rounds: 9, sec: 38, d: 8 },
    { g: 6, rounds: 10, sec: 40, d: 8 }, { g: 7, rounds: 10, sec: 42, d: 7 }, { g: 7, rounds: 11, sec: 44, d: 7 }, { g: 7, rounds: 12, sec: 46, d: 6 }
  ];
  function shapeSvg(shape, hue, light, rot, size) {
    var fill = 'hsl(' + Math.round(hue) + ',72%,' + Math.round(light) + '%)';
    var inner = '';
    if (shape === 0) inner = '<circle cx="50" cy="50" r="36"/>';
    else if (shape === 1) inner = '<rect x="16" y="16" width="68" height="68" rx="9"/>';
    else if (shape === 2) inner = '<polygon points="50,12 90,86 10,86"/>';
    else if (shape === 3) inner = '<polygon points="50,8 92,50 50,92 8,50"/>';
    else if (shape === 4) {
      var pts = [];
      for (var i = 0; i < 10; i++) {
        var r = i % 2 === 0 ? 42 : 18, a = -Math.PI / 2 + i * Math.PI / 5;
        pts.push((50 + r * Math.cos(a)).toFixed(1) + ',' + (50 + r * Math.sin(a)).toFixed(1));
      }
      inner = '<polygon points="' + pts.join(' ') + '"/>';
    } else inner = '<polygon points="50,8 88,29 88,71 50,92 12,71 12,29"/>';
    return '<svg viewBox="0 0 100 100" class="odsvg" aria-hidden="true"><g fill="' + fill + '" transform="rotate(' + rot.toFixed(1) + ' 50 50)">' + inner + '</g></svg>';
  }
  function makeRound(seed, stage) {
    var cfg = STAGES[stage], rnd = KP.rng(((seed || 1) >>> 0) + 71);
    var n = cfg.g * cfg.g, odd = Math.floor(rnd() * n);
    var shape = Math.floor(rnd() * 6), hue = Math.floor(rnd() * 360), light = 46 + Math.floor(rnd() * 12);
    var useRot = shape !== 0, sign = rnd() < 0.5 ? 1 : -1;
    var rotOdd = useRot ? sign * cfg.d * 1.4 : 0;
    var hueOdd = useRot ? hue + sign * cfg.d * 0.45 : hue + sign * cfg.d * 1.7;
    var lightOdd = useRot ? light + sign * cfg.d * 0.35 : light + sign * cfg.d * 0.8;
    var cells = [];
    for (var i = 0; i < n; i++) {
      if (i === odd) cells.push({ shape: shape, hue: hueOdd, light: lightOdd, rot: rotOdd });
      else cells.push({ shape: shape, hue: hue, light: light, rot: 0 });
    }
    return { g: cfg.g, odd: odd, shape: shape, cells: cells };
  }
  KP.logic = KP.logic || {};
  KP.logic.oddone = { STAGES: STAGES, makeRound: makeRound, shapeSvg: shapeSvg };

  KP.register('oddone', {
    titleKey: 'g_oddone',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage];
      var round = 0, wrong = 0, over = false, found = 0, cur = null, swapIv = 0;
      var status = KP.h('div', { class: 'statusbar', 'data-od-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-od-chip': '1' });
      var barHost = KP.h('div', { class: 'v5barhost' });
      var grid = KP.h('div', { class: 'odgrid', 'data-od-grid': '1' });
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(barHost); root.appendChild(grid); root.appendChild(ctrls); root.appendChild(holder);
      var timer = KP.raceTimer({
        seconds: cfg.sec,
        onTimeout: function () {
          if (over) return; over = true; clearInterval(swapIv);
          status.textContent = KP.t('timeUpTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('timeUpTitle'), sub: KP.t('od_timeSub', { f: found, t: cfg.rounds }) }));
        }
      });
      barHost.appendChild(timer.el);
      ctx.onCleanup(function () { over = true; clearInterval(swapIv); try { timer.stop(); } catch (e) {} });

      function nextRound() {
        cur = makeRound(4400 + ctx.stage * 131 + round * 17 + found * 7, ctx.stage);
        KP.logic.oddone.live = cur;
        var n = cur.g * cur.g;
        grid.style.gridTemplateColumns = 'repeat(' + cur.g + ', 1fr)';
        grid.setAttribute('data-od-size', String(cur.g));
        KP.clear(grid);
        for (var i = 0; i < n; i++) {
          var c = cur.cells[i];
          var b = KP.h('button', { class: 'odcell' + (i === cur.odd ? ' is-odd' : ''), type: 'button', 'data-od-cell': String(i), 'data-odd': i === cur.odd ? '1' : null, 'aria-label': KP.t('od_cellAria', { n: i + 1 }) });
          b.innerHTML = shapeSvg(c.shape, c.hue, c.light, c.rot);
          b.addEventListener('click', (function (ix) { return function () { pick(ix); }; })(i));
          grid.appendChild(b);
        }
        paint();
      }
      function paint() {
        chip.textContent = KP.t('od_chip', { r: Math.min(found + 1, cfg.rounds), t: cfg.rounds, g: cur ? cur.g : cfg.g });
        if (!over) status.textContent = KP.t('od_status', { g: cur ? cur.g : cfg.g });
      }
      function pick(ix) {
        if (over || !cur || cur.done) return;
        if (ix === cur.odd) {
          cur.done = true; found++;
          if (KP.sfx) KP.sfx.play('gogo');
          var el = grid.querySelector('[data-odd="1"]');
          if (el) el.classList.add('is-found');
          if (found >= cfg.rounds) { win(); return; }
          if (found % 3 === 0) KP.act.show('🔍', KP.t('od_good'), { sfx: 'gogo', ms: 650 });
          setTimeout(function () { if (!over) nextRound(); }, 260);
        } else {
          wrong++;
          if (KP.sfx) KP.sfx.play('bad');
          status.textContent = KP.t('od_wrong');
        }
      }
      function win() {
        if (over) return;
        over = true; timer.stop(); clearInterval(swapIv);
        status.textContent = KP.t('od_win');
        if (KP.act && KP.act.show) KP.act.show('🎯', KP.t('od_win'), { sfx: 'win', speak: KP.t('od_winSpeak') });
        holder.appendChild(ctx.clearStage({ title: KP.t('od_win'), sub: KP.t('od_winSub', { t: cfg.rounds, w: wrong }), stars: '★★★' }));
      }
      nextRound();
    }
  });
})();


;/* flashmem.js */
/* GAMEOK 5탄(pack2) — 순간 기억 숫자·패턴 (Flash Memory Grid · 1.5초 보여준 뒤 순서대로 누르기 · 타임어택 15단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = [
    { g: 3, n: 3, rounds: 3, show: 1500, sec: 30 }, { g: 3, n: 3, rounds: 4, show: 1500, sec: 34 },
    { g: 3, n: 4, rounds: 4, show: 1500, sec: 36 }, { g: 3, n: 4, rounds: 4, show: 1400, sec: 36 },
    { g: 4, n: 5, rounds: 4, show: 1500, sec: 40 }, { g: 4, n: 5, rounds: 5, show: 1400, sec: 44 },
    { g: 4, n: 6, rounds: 5, show: 1400, sec: 44 }, { g: 4, n: 6, rounds: 5, show: 1300, sec: 46 },
    { g: 4, n: 7, rounds: 5, show: 1300, sec: 48 }, { g: 4, n: 7, rounds: 6, show: 1300, sec: 50 },
    { g: 5, n: 5, rounds: 5, show: 1400, sec: 46 }, { g: 5, n: 6, rounds: 5, show: 1300, sec: 48 },
    { g: 5, n: 7, rounds: 6, show: 1300, sec: 54 }, { g: 5, n: 8, rounds: 6, show: 1200, sec: 58 },
    { g: 5, n: 8, rounds: 7, show: 1200, sec: 62 }
  ];
  function makeRound(seed, stage) {
    var cfg = STAGES[stage], rnd = KP.rng(((seed || 1) >>> 0) + 37);
    var n = cfg.g * cfg.g, idx = [];
    for (var i = 0; i < n; i++) idx.push(i);
    KP.shuffle(idx, rnd);
    return { g: cfg.g, seq: idx.slice(0, cfg.n) };
  }
  KP.logic = KP.logic || {};
  KP.logic.flashmem = { STAGES: STAGES, makeRound: makeRound };

  KP.register('flashmem', {
    titleKey: 'g_flashmem',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage];
      var round = 0, pos = 0, misses = 0, over = false, phase = 'show', cur = null, showT = 0, nextT = 0;
      var status = KP.h('div', { class: 'statusbar', 'data-fm-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-fm-chip': '1' });
      var barHost = KP.h('div', { class: 'v5barhost' });
      var grid = KP.h('div', { class: 'fmgrid', 'data-fm-grid': '1' });
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(barHost); root.appendChild(grid); root.appendChild(ctrls); root.appendChild(holder);
      var timer = KP.raceTimer({
        seconds: cfg.sec,
        onTimeout: function () {
          if (over) return; over = true; clearTimeout(showT); clearTimeout(nextT);
          status.textContent = KP.t('timeUpTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('timeUpTitle'), sub: KP.t('fm_timeSub', { r: round, t: cfg.rounds }) }));
        }
      });
      barHost.appendChild(timer.el);
      ctx.onCleanup(function () { over = true; clearTimeout(showT); clearTimeout(nextT); try { timer.stop(); } catch (e) {} });

      function startRound() {
        if (over) return;
        try { timer.pause(); } catch (eP0) {} /* 2026-12-23: 숫자 제시(show) 동안 제한시간 정지 */
        cur = makeRound(6600 + ctx.stage * 53 + round * 19 + misses * 7, ctx.stage);
        KP.logic.flashmem.live = { seq: cur.seq, round: round, pos: 0, phase: 'show', cfg: cfg };
        pos = 0; phase = 'show';
        var n = cur.g * cur.g;
        grid.style.gridTemplateColumns = 'repeat(' + cur.g + ', 1fr)';
        grid.setAttribute('data-fm-size', String(cur.g));
        KP.clear(grid); var cells = [];
        for (var i = 0; i < n; i++) {
          var b = KP.h('button', { class: 'fmcell', type: 'button', 'data-fm-cell': String(i), 'aria-label': KP.t('fm_cellAria', { n: i + 1 }) });
          b.addEventListener('click', (function (ix) { return function () { pick(ix); }; })(i));
          grid.appendChild(b); cells.push(b);
        }
        var seq = cur.seq;
        for (var k = 0; k < seq.length; k++) {
          cells[seq[k]].textContent = String(k + 1);
          cells[seq[k]].classList.add('is-show');
        }
        if (KP.sfx) KP.sfx.play('click');
        paint('show');
        showT = setTimeout(function () {
          if (over) return;
          for (var j = 0; j < seq.length; j++) { cells[seq[j]].classList.remove('is-show'); cells[seq[j]].textContent = ''; }
          phase = 'input'; KP.logic.flashmem.live.phase = 'input';
          try { timer.resume(); } catch (eR0) {}
          paint('input');
        }, cfg.show);
      }
      function paint(ph) {
        chip.textContent = KP.t('fm_chip', { r: Math.min(round + 1, cfg.rounds), t: cfg.rounds, n: cfg.n });
        if (over) return;
        if (ph === 'show') status.textContent = KP.t('fm_show', { n: cfg.n });
        else if (ph === 'input') status.textContent = KP.t('fm_input', { k: pos + 1, n: cfg.n });
        else if (ph === 'reveal') status.textContent = KP.t('fm_wrongReveal');
        if (ph === 'input') grid.setAttribute('data-fm-phase', 'input'); else grid.setAttribute('data-fm-phase', ph || 'show');
      }
      function pick(ix) {
        if (over || phase !== 'input' || !cur) return;
        if (ix === cur.seq[pos]) {
          pos++;
          var cell = grid.querySelector('[data-fm-cell="' + ix + '"]');
          if (cell) { cell.classList.add('is-ok'); cell.textContent = '✓'; }
          if (KP.sfx) KP.sfx.play('tile');
          if (pos >= cur.seq.length) {
            round++;
            if (KP.sfx) KP.sfx.play('gogo');
            if (round >= cfg.rounds) { win(); return; }
            paint('input'); status.textContent = KP.t('fm_roundOk');
            try { timer.pause(); } catch (eP1) {} /* 다음 패턴 전환 380ms 동안 정지 */
            setTimeout(function () { if (!over) startRound(); }, 380);
            phase = 'wait';
            KP.logic.flashmem.live.phase = 'wait';
          } else paint('input');
        } else {
          misses++;
          if (KP.sfx) KP.sfx.play('bad');
          phase = 'reveal'; KP.logic.flashmem.live.phase = 'reveal';
          var seq = cur.seq;
          for (var k = 0; k < seq.length; k++) {
            var c2 = grid.querySelector('[data-fm-cell="' + seq[k] + '"]');
            if (c2) { c2.classList.add('is-show'); c2.textContent = String(k + 1); }
          }
          paint('reveal');
          try { timer.pause(); } catch (eP2) {} /* 정답 공개 1000ms 동안 정지 */
          nextT = setTimeout(function () { if (!over) startRound(); }, 1000);
        }
      }
      function win() {
        if (over) return;
        over = true; timer.stop(); clearTimeout(showT); clearTimeout(nextT);
        status.textContent = KP.t('fm_win');
        if (KP.act && KP.act.show) KP.act.show('🧠', KP.t('fm_win'), { sfx: 'win', speak: KP.t('fm_winSpeak') });
        holder.appendChild(ctx.clearStage({ title: KP.t('fm_win'), sub: KP.t('fm_winSub', { t: cfg.rounds, m: misses }), stars: '★★★' }));
      }
      startRound();
    }
  });
})();


;/* wordmatch.js */
/* GAMEOK 5탄(pack2) — 단어·속담/성어 스피드 연결 (4개국 현지 어휘 · 타임어택 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = [];
  for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function data() { return (KP.data && KP.data.wordmatch && KP.data.wordmatch.stages) || []; }
  KP.logic = KP.logic || {};
  KP.logic.wordmatch = { STAGES: STAGES, data: data };

  KP.register('wordmatch', {
    titleKey: 'g_wordmatch',
    stages: STAGES,
    render: function (root, ctx) {
      var st = data()[ctx.stage] || { left: [], right: [], sec: 30 };
      var pairs = st.left.length, sec = st.sec || 30;
      var selL = -1, selR = -1, matched = 0, wrong = 0, over = false;
      var status = KP.h('div', { class: 'statusbar', 'data-wm-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-wm-chip': '1' });
      var barHost = KP.h('div', { class: 'v5barhost' });
      var cols = KP.h('div', { class: 'wmcols', 'data-wm-cols': '1' });
      var colL = KP.h('div', { class: 'wmcol' }), colR = KP.h('div', { class: 'wmcol' });
      cols.appendChild(colL); cols.appendChild(colR);
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(barHost); root.appendChild(cols); root.appendChild(ctrls); root.appendChild(holder);
      var timer = KP.raceTimer({
        seconds: sec,
        onTimeout: function () {
          if (over) return; over = true;
          status.textContent = KP.t('timeUpTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('timeUpTitle'), sub: KP.t('wm_timeSub', { m: matched, n: pairs }) }));
        }
      });
      barHost.appendChild(timer.el);
      ctx.onCleanup(function () { over = true; try { timer.stop(); } catch (e) {} });

      function paint() {
        chip.textContent = KP.t('wm_chip', { m: matched, n: pairs });
        if (!over) status.textContent = KP.t('wm_status', { n: pairs });
      }
      function clearSel() {
        selL = -1; selR = -1;
        for (var i = 0; i < colL.children.length; i++) colL.children[i].classList.remove('is-sel');
        for (var j = 0; j < colR.children.length; j++) colR.children[j].classList.remove('is-sel');
      }
      function tryMatch() {
        if (selL < 0 || selR < 0) return;
        var lk = parseInt(colL.children[selL].getAttribute('data-wm-k'), 10);
        var rk = parseInt(colR.children[selR].getAttribute('data-wm-k'), 10);
        if (lk === rk) {
          colL.children[selL].classList.add('is-matched'); colL.children[selL].disabled = true;
          colR.children[selR].classList.add('is-matched'); colR.children[selR].disabled = true;
          matched++;
          if (KP.sfx) KP.sfx.play('gogo');
          clearSel(); paint();
          if (matched >= pairs) win();
        } else {
          wrong++;
          if (KP.sfx) KP.sfx.play('bad');
          var b1 = colL.children[selL], b2 = colR.children[selR];
          b1.classList.add('is-shake'); b2.classList.add('is-shake');
          status.textContent = KP.t('wm_wrong');
          clearSel();
        }
      }
      st.left.forEach(function (it, i) {
        var b = KP.h('button', { class: 'wmbtn wmbtn--l', type: 'button', 'data-wm-l': String(i), 'data-wm-k': String(it.k) }, it.t);
        b.addEventListener('click', function () {
          if (over || b.disabled) return;
          if (selL === i) { clearSel(); return; }
          for (var k = 0; k < colL.children.length; k++) colL.children[k].classList.remove('is-sel');
          selL = i; b.classList.add('is-sel'); if (KP.sfx) KP.sfx.play('click');
          if (selR >= 0) tryMatch();
        });
        colL.appendChild(b);
      });
      st.right.forEach(function (it, i) {
        var b = KP.h('button', { class: 'wmbtn wmbtn--r', type: 'button', 'data-wm-r': String(i), 'data-wm-k': String(it.k) }, it.t);
        b.addEventListener('click', function () {
          if (over || b.disabled) return;
          if (selR === i) { clearSel(); return; }
          for (var k = 0; k < colR.children.length; k++) colR.children[k].classList.remove('is-sel');
          selR = i; b.classList.add('is-sel'); if (KP.sfx) KP.sfx.play('click');
          if (selL >= 0) tryMatch();
        });
        colR.appendChild(b);
      });
      function win() {
        if (over) return;
        over = true; timer.stop();
        status.textContent = KP.t('wm_win');
        if (KP.act && KP.act.show) KP.act.show('🔤', KP.t('wm_win'), { sfx: 'win', speak: KP.t('wm_winSpeak') });
        holder.appendChild(ctx.clearStage({ title: KP.t('wm_win'), sub: KP.t('wm_winSub', { n: pairs, w: wrong }), stars: '★★★' }));
      }
      paint();
    }
  });
})();


;/* trivia.js */
/* GAMEOK 5탄(pack2) — 상식·생활 퀴즈 스피드 챌린지 (4개국 현지 문화·생활 상식 · 타임어택 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = [];
  for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function data() { return (KP.data && KP.data.trivia && KP.data.trivia.stages) || []; }
  KP.logic = KP.logic || {};
  KP.logic.trivia = { STAGES: STAGES, data: data };

  KP.register('trivia', {
    titleKey: 'g_trivia',
    stages: STAGES,
    render: function (root, ctx) {
      var st = data()[ctx.stage] || { qs: [], sec: 40 };
      var qs = st.qs, sec = st.sec || 40, qi = 0, right = 0, over = false, nextT = 0, locked = false;
      var status = KP.h('div', { class: 'statusbar', 'data-tv-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-tv-chip': '1' });
      var barHost = KP.h('div', { class: 'v5barhost' });
      var qbox = KP.h('div', { class: 'tvq', 'data-tv-q': '1', 'aria-live': 'polite' });
      var opts = KP.h('div', { class: 'tvopts', 'data-tv-opts': '1' });
      var expBox = KP.h('div', { class: 'tvexp', 'data-tv-exp': '1' });
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(barHost); root.appendChild(qbox); root.appendChild(opts); root.appendChild(expBox); root.appendChild(ctrls); root.appendChild(holder);
      var timer = KP.raceTimer({
        seconds: sec,
        onTimeout: function () {
          if (over) return; over = true; clearTimeout(nextT);
          status.textContent = KP.t('timeUpTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('timeUpTitle'), sub: KP.t('tv_timeSub', { r: right, n: qs.length }) }));
        }
      });
      barHost.appendChild(timer.el);
      ctx.onCleanup(function () { over = true; clearTimeout(nextT); try { timer.stop(); } catch (e) {} });

      function paint() {
        var q = qs[qi];
        locked = false;
        try { timer.resume(); } catch (eR0) {} /* 2026-12-23: 새 문제가 뜨면 제한시간 재개 */
        chip.textContent = KP.t('tv_chip', { i: qi + 1, n: qs.length, r: right });
        status.textContent = KP.t('tv_status', { i: qi + 1, n: qs.length });
        qbox.textContent = q.q;
        expBox.textContent = '';
        KP.clear(opts);
        q.opts.forEach(function (o, k) {
          var b = KP.h('button', { class: 'tvopt', type: 'button', 'data-tv-opt': String(k) }, o);
          b.addEventListener('click', function () { pick(k); });
          opts.appendChild(b);
        });
        KP.logic.trivia.live = { qi: qi, a: q.a, locked: false, right: right };
      }
      function pick(k) {
        if (over || locked) return;
        locked = true;
        try { timer.pause(); } catch (eP0) {} /* 2026-12-23: 정답 850ms 피드백 동안 제한시간 정지 */
        var q = qs[qi], aBtn = opts.querySelector('[data-tv-opt="' + q.a + '"]');
        KP.logic.trivia.live.locked = true;
        if (k === q.a) {
          right++;
          aBtn.classList.add('is-right');
          if (KP.sfx) KP.sfx.play('gogo');
        } else {
          aBtn.classList.add('is-right');
          var wBtn = opts.querySelector('[data-tv-opt="' + k + '"]');
          if (wBtn) wBtn.classList.add('is-wrong');
          if (KP.sfx) KP.sfx.play('bad');
        }
        expBox.textContent = (k === q.a ? '✅ ' : '💡 ') + (q.exp || '');
        nextT = setTimeout(function () {
          if (over) return;
          qi++;
          if (qi >= qs.length) { win(); return; }
          paint();
        }, 850);
      }
      function win() {
        if (over) return;
        over = true; timer.stop();
        status.textContent = KP.t('tv_win');
        if (KP.act && KP.act.show) KP.act.show('💡', KP.t('tv_win'), { sfx: 'win', speak: KP.t('tv_winSpeak') });
        holder.appendChild(ctx.clearStage({ title: KP.t('tv_win'), sub: KP.t('tv_winSub', { r: right, n: qs.length }), stars: '★★★' }));
      }
      paint();
    }
  });
})();


;/* tetris.js */
/* GAMEOK 5탄(pack2) — 클래식 테트리스 (10×16 · 낙하형 라인 클리어 · 15단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var COLS = 10, ROWS = 16;
  var SHAPES = {
    I: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
    O: [[1, 1], [1, 1]],
    T: [[0, 1, 0], [1, 1, 1], [0, 0, 0]],
    S: [[0, 1, 1], [1, 1, 0], [0, 0, 0]],
    Z: [[1, 1, 0], [0, 1, 1], [0, 0, 0]],
    J: [[1, 0, 0], [1, 1, 1], [0, 0, 0]],
    L: [[0, 0, 1], [1, 1, 1], [0, 0, 0]]
  };
  var COLORS = { I: '#1FA3C9', O: '#D9A400', T: '#8A3FD1', S: '#0B8A52', Z: '#E0492B', J: '#1E6FD9', L: '#E2701B' };
  var KEYS = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];
  var STAGES = [
    { lines: 2, drop: 1100 }, { lines: 3, drop: 1000 }, { lines: 4, drop: 950 }, { lines: 5, drop: 900 },
    { lines: 6, drop: 800 }, { lines: 7, drop: 750 }, { lines: 8, drop: 700 }, { lines: 9, drop: 650 }, { lines: 10, drop: 600 }, { lines: 11, drop: 560 },
    { lines: 12, drop: 520 }, { lines: 13, drop: 480 }, { lines: 14, drop: 450 }, { lines: 15, drop: 420 }, { lines: 16, drop: 400 }
  ];
  function emptyGrid() { var g = []; for (var r = 0; r < ROWS; r++) { g.push([]); for (var c = 0; c < COLS; c++) g[r].push(0); } return g; }
  function rotate(m) {
    var n = m.length, out = [];
    for (var r = 0; r < n; r++) { out.push([]); for (var c = 0; c < n; c++) out[r].push(m[n - 1 - c][r]); }
    return out;
  }
  function collide(grid, m, r0, c0) {
    for (var r = 0; r < m.length; r++) for (var c = 0; c < m[r].length; c++) {
      if (!m[r][c]) continue;
      var rr = r0 + r, cc = c0 + c;
      if (cc < 0 || cc >= COLS || rr >= ROWS) return true;
      if (rr >= 0 && grid[rr][cc]) return true;
    }
    return false;
  }
  function lock(grid, m, r0, c0, color) {
    for (var r = 0; r < m.length; r++) for (var c = 0; c < m[r].length; c++) if (m[r][c]) {
      var rr = r0 + r, cc = c0 + c;
      if (rr >= 0 && rr < ROWS && cc >= 0 && cc < COLS) grid[rr][cc] = color;
    }
  }
  function clearLines(grid) {
    var cleared = 0;
    for (var r = ROWS - 1; r >= 0; r--) {
      var full = true;
      for (var c = 0; c < COLS; c++) if (!grid[r][c]) { full = false; break; }
      if (full) {
        grid.splice(r, 1); grid.unshift(new Array(COLS).fill(0)); cleared++; r++;
      }
    }
    return cleared;
  }
  function newPiece(type) {
    var m = SHAPES[type].map(function (row) { return row.slice(); });
    return { type: type, m: m, r: 0, c: Math.floor((COLS - m.length) / 2), color: type };
  }
  KP.logic = KP.logic || {};
  KP.logic.tetris = { COLS: COLS, ROWS: ROWS, SHAPES: SHAPES, COLORS: COLORS, KEYS: KEYS, STAGES: STAGES, emptyGrid: emptyGrid, rotate: rotate, collide: collide, lock: lock, clearLines: clearLines, newPiece: newPiece };

  KP.register('tetris', {
    titleKey: 'g_tetris',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage];
      var grid = emptyGrid(), cur = null, clearedLines = 0, over = false, dropIv = 0, bag = [];
      var status = KP.h('div', { class: 'statusbar', 'data-tt-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-tt-chip': '1' });
      var cv = KP.h('canvas', { class: 'ttcanvas', 'data-tt-canvas': '1', width: String(COLS * 22), height: String(ROWS * 22), 'aria-label': KP.t('tt_aria') });
      var c2d = cv.getContext('2d');
      var pad = KP.h('div', { class: 'ttpad' }, [
        KP.h('button', { class: 'btn btn--ghost ttbtn', type: 'button', 'data-tt-left': '1', onclick: function () { move(-1); }, 'aria-label': KP.t('tt_left') }, '◀'),
        KP.h('button', { class: 'btn btn--ghost ttbtn', type: 'button', 'data-tt-rot': '1', onclick: function () { rot(); }, 'aria-label': KP.t('tt_rot') }, '🔄'),
        KP.h('button', { class: 'btn btn--ghost ttbtn', type: 'button', 'data-tt-right': '1', onclick: function () { move(1); }, 'aria-label': KP.t('tt_right') }, '▶'),
        KP.h('button', { class: 'btn btn--primary ttbtn ttbtn--drop', type: 'button', 'data-tt-drop': '1', onclick: function () { hardDrop(); }, 'aria-label': KP.t('tt_drop') }, '⏬ ' + KP.t('tt_drop'))
      ]);
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(cv); root.appendChild(pad); root.appendChild(ctrls); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; clearInterval(dropIv); try { document.removeEventListener('keydown', onKey); } catch (e) {} });

      function nextFromBag() {
        if (!bag.length) { bag = KP.shuffle(KEYS.slice(), Math.random); }
        return newPiece(bag.pop());
      }
      function live() { KP.logic.tetris.live = { grid: grid, cur: cur, lines: clearedLines, over: over, cfg: cfg }; }
      function paint() {
        c2d.fillStyle = '#0F1714'; c2d.fillRect(0, 0, cv.width, cv.height);
        for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) {
          var v = grid[r][c];
          c2d.strokeStyle = 'rgba(255,255,255,.06)'; c2d.strokeRect(c * 22, r * 22, 22, 22);
          if (v) { c2d.fillStyle = COLORS[v] || '#888'; c2d.fillRect(c * 22 + 1, r * 22 + 1, 20, 20); }
        }
        if (cur) {
          c2d.fillStyle = COLORS[cur.type] || '#888';
          for (var r2 = 0; r2 < cur.m.length; r2++) for (var c3 = 0; c3 < cur.m[r2].length; c3++) if (cur.m[r2][c3]) {
            var rr = cur.r + r2, cc = cur.c + c3;
            if (rr >= 0) c2d.fillRect(cc * 22 + 1, rr * 22 + 1, 20, 20);
          }
        }
        chip.textContent = KP.t('tt_chip', { l: clearedLines, t: cfg.lines });
        if (!over) status.textContent = KP.t('tt_status', { l: clearedLines, t: cfg.lines });
      }
      function spawn() {
        cur = nextFromBag();
        if (collide(grid, cur.m, cur.r, cur.c)) { lose(); return; }
        live(); paint();
      }
      function move(d) {
        if (over || !cur) return;
        if (!collide(grid, cur.m, cur.r, cur.c + d)) { cur.c += d; if (KP.sfx) KP.sfx.play('click'); live(); paint(); }
      }
      function rot() {
        if (over || !cur) return;
        var m2 = rotate(cur.m);
        var kicks = [0, -1, 1, -2, 2];
        for (var i = 0; i < kicks.length; i++) {
          if (!collide(grid, m2, cur.r, cur.c + kicks[i])) { cur.m = m2; cur.c += kicks[i]; if (KP.sfx) KP.sfx.play('flip'); live(); paint(); return; }
        }
      }
      function stepDown() {
        if (over || !cur) return;
        if (!collide(grid, cur.m, cur.r + 1, cur.c)) { cur.r++; live(); paint(); return; }
        settle();
      }
      function hardDrop() {
        if (over || !cur) return;
        while (!collide(grid, cur.m, cur.r + 1, cur.c)) cur.r++;
        if (KP.sfx) KP.sfx.play('piece');
        settle();
      }
      function settle() {
        lock(grid, cur.m, cur.r, cur.c, cur.type);
        var n = clearLines(grid);
        if (n > 0) {
          clearedLines += n;
          if (KP.sfx) KP.sfx.play('gogo');
        }
        cur = null;
        if (clearedLines >= cfg.lines) { win(); return; }
        spawn();
      }
      function win() {
        if (over) return;
        over = true; clearInterval(dropIv); live(); paint();
        status.textContent = KP.t('tt_win');
        if (KP.act && KP.act.show) KP.act.show('🟦', KP.t('tt_win'), { sfx: 'win', speak: KP.t('tt_winSpeak') });
        holder.appendChild(ctx.clearStage({ title: KP.t('tt_win'), sub: KP.t('tt_winSub', { l: clearedLines, t: cfg.lines }), stars: '★★★' }));
      }
      function lose() {
        if (over) return;
        over = true; clearInterval(dropIv); live(); paint();
        status.textContent = KP.t('tt_loseTitle');
        holder.appendChild(ctx.loseStage({ title: KP.t('tt_loseTitle'), sub: KP.t('tt_loseSub', { l: clearedLines, t: cfg.lines }) }));
      }
      function onKey(ev) {
        if (over || ev.defaultPrevented || ev.isComposing || ev.ctrlKey || ev.altKey || ev.metaKey) return;
        var el = ev.target;
        if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
        if (KP.anyModalOpen && KP.anyModalOpen()) return;
        if (document.body.classList.contains('playing') === false) return;
        if (ev.key === 'ArrowLeft') { ev.preventDefault(); move(-1); }
        else if (ev.key === 'ArrowRight') { ev.preventDefault(); move(1); }
        else if (ev.key === 'ArrowUp') { ev.preventDefault(); rot(); }
        else if (ev.key === 'ArrowDown' || ev.key === ' ') { ev.preventDefault(); hardDrop(); }
      }
      try { document.addEventListener('keydown', onKey); } catch (e) {}
      spawn();
      dropIv = setInterval(function () { if (!document.hidden) stepDown(); }, cfg.drop);
    }
  });
})();


;/* snake.js */
/* GAMEOK 5탄(pack2) — 스네이크 (10×10 → 16×16 · 뱀 꼬리 늘리기 · 15단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = [
    { b: 10, goal: 3, ms: 420 }, { b: 10, goal: 4, ms: 400 }, { b: 10, goal: 5, ms: 380 }, { b: 10, goal: 6, ms: 360 },
    { b: 12, goal: 6, ms: 340 }, { b: 12, goal: 7, ms: 320 }, { b: 12, goal: 8, ms: 300 }, { b: 12, goal: 9, ms: 290 },
    { b: 12, goal: 10, ms: 280 }, { b: 14, goal: 10, ms: 260 }, { b: 14, goal: 12, ms: 240 }, { b: 14, goal: 13, ms: 230 },
    { b: 14, goal: 14, ms: 220 }, { b: 16, goal: 15, ms: 190 }, { b: 16, goal: 18, ms: 170 }
  ];
  var DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  function initState(b, rnd) {
    var snake = [{ x: 2, y: Math.floor(b / 2) }, { x: 1, y: Math.floor(b / 2) }, { x: 0, y: Math.floor(b / 2) }];
    var st = { b: b, snake: snake, dir: 'right', nextDir: 'right', food: { x: Math.floor(b / 2) + 2, y: Math.floor(b / 2) }, eaten: 0, dead: false, won: false };
    placeFood(st, rnd || Math.random);
    return st;
  }
  function placeFood(st, rnd) {
    var free = [], occ = {};
    st.snake.forEach(function (p) { occ[p.x + ',' + p.y] = 1; });
    for (var y = 0; y < st.b; y++) for (var x = 0; x < st.b; x++) if (!occ[x + ',' + y]) free.push({ x: x, y: y });
    if (!free.length) return;
    st.food = free[Math.floor(rnd() * free.length)];
  }
  function collisionTitle(cause) {
    var language = String(KP.lang || document.documentElement.lang || 'en').toLowerCase().split('-')[0];
    var titles = {
      ko: ['벽에 부딪혔어요', '자기 몸에 부딪혔어요'],
      en: ['You hit the wall', 'You ran into your own body'],
      ja: ['壁にぶつかりました', '自分の体にぶつかりました'],
      zh: ['撞到牆了', '撞到自己的身體了'],
      de: ['Du bist gegen die Wand gestoßen', 'Du bist mit deinem eigenen Körper zusammengestoßen'],
      fr: ['Vous avez heurté le mur', 'Vous avez heurté votre propre corps'],
      es: ['Has chocado contra la pared', 'Has chocado con tu propio cuerpo']
    };
    return '💥 ' + (titles[language] || titles.en)[cause === 'wall' ? 0 : 1];
  }
  function step(st, goal) {
    if (st.dead || st.won) return st;
    var d = DIRS[st.nextDir] || DIRS.right;
    if (st.nextDir !== st.dir) {
      var opp = { up: 'down', down: 'up', left: 'right', right: 'left' };
      if (opp[st.nextDir] === st.dir) d = DIRS[st.dir];
      else st.dir = st.nextDir;
    }
    var head = { x: st.snake[0].x + d[0], y: st.snake[0].y + d[1] };
    if (head.x < 0 || head.y < 0 || head.x >= st.b || head.y >= st.b) { st.dead = true; st.collision = 'wall'; return st; }
    for (var i = 0; i < st.snake.length - 1; i++) if (st.snake[i].x === head.x && st.snake[i].y === head.y) { st.dead = true; st.collision = 'body'; return st; }
    st.snake.unshift(head);
    if (head.x === st.food.x && head.y === st.food.y) {
      st.eaten++;
      if (st.eaten >= goal) { st.won = true; return st; }
      placeFood(st, Math.random);
    } else st.snake.pop();
    return st;
  }
  KP.logic = KP.logic || {};
  KP.logic.snake = { STAGES: STAGES, DIRS: DIRS, initState: initState, step: step, placeFood: placeFood };

  KP.register('snake', {
    titleKey: 'g_snake',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage];
      var st = initState(cfg.b), over = false, iv = 0;
      var status = KP.h('div', { class: 'statusbar', 'data-sn-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-sn-chip': '1' });
      var grid = KP.h('div', { class: 'sngrid', 'data-sn-grid': '1' });
      grid.style.gridTemplateColumns = 'repeat(' + cfg.b + ', 1fr)';
      var cells = [];
      for (var i = 0; i < cfg.b * cfg.b; i++) {
        var c = KP.h('div', { class: 'sncell', 'data-sn-cell': String(i) });
        grid.appendChild(c); cells.push(c);
      }
      var pad = KP.h('div', { class: 'snpad' }, [
        KP.h('button', { class: 'btn btn--ghost snbtn', type: 'button', 'data-sn-dir': 'up', onclick: function () { setDir('up'); }, 'aria-label': KP.t('sn_up') }, '⬆'),
        KP.h('button', { class: 'btn btn--ghost snbtn', type: 'button', 'data-sn-dir': 'left', onclick: function () { setDir('left'); }, 'aria-label': KP.t('sn_left') }, '⬅'),
        KP.h('button', { class: 'btn btn--ghost snbtn', type: 'button', 'data-sn-dir': 'down', onclick: function () { setDir('down'); }, 'aria-label': KP.t('sn_down') }, '⬇'),
        KP.h('button', { class: 'btn btn--ghost snbtn', type: 'button', 'data-sn-dir': 'right', onclick: function () { setDir('right'); }, 'aria-label': KP.t('sn_right') }, '➡')
      ]);
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(grid); root.appendChild(pad); root.appendChild(ctrls); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; clearInterval(iv); try { document.removeEventListener('keydown', onKey); } catch (e) {} });

      function paint() {
        for (var i = 0; i < cells.length; i++) cells[i].className = 'sncell';
        cells[st.food.y * cfg.b + st.food.x].classList.add('is-food');
        st.snake.forEach(function (p, idx) {
          var el = cells[p.y * cfg.b + p.x];
          el.classList.add(idx === 0 ? 'is-head' : 'is-body');
        });
        chip.textContent = KP.t('sn_chip', { e: st.eaten, g: cfg.goal });
        if (!over) status.textContent = KP.t('sn_status', { n: cfg.b, e: st.eaten, g: cfg.goal });
        KP.logic.snake.live = st;
      }
      var queuedDir = null;
      function setDir(d) {
        if (over || queuedDir) return;
        var prev = st.nextDir;
        if (d === prev || (DIRS[d][0] === -DIRS[prev][0] && DIRS[d][1] === -DIRS[prev][1])) return;
        if (prev !== st.dir) queuedDir = d;
        else st.nextDir = d;
        KP.logic.snake.live = st;
      }
      function tick() {
        if (over || document.hidden) return;
        var prevEaten = st.eaten;
        step(st, cfg.goal);
        if (queuedDir) { st.nextDir = queuedDir; queuedDir = null; }
        if (st.won) { win(); return; }
        if (st.dead) { lose(); return; }
        if (KP.sfx && st.eaten > prevEaten) KP.sfx.play('jump');
        paint();
      }
      function win() {
        if (over) return;
        over = true; clearInterval(iv); paint();
        status.textContent = KP.t('sn_win');
        if (KP.act && KP.act.show) KP.act.show('🐍', KP.t('sn_win'), { sfx: 'win', speak: KP.t('sn_winSpeak') });
        holder.appendChild(ctx.clearStage({ title: KP.t('sn_win'), sub: KP.t('sn_winSub', { g: cfg.goal, n: cfg.b }), stars: '★★★' }));
      }
      function lose() {
        if (over) return;
        over = true; clearInterval(iv); paint();
        var title = collisionTitle(st.collision);
        status.textContent = title;
        holder.appendChild(ctx.loseStage({ title: title, sub: KP.t('sn_loseSub', { e: st.eaten, g: cfg.goal }) }));
      }
      function onKey(ev) {
        if (over || ev.defaultPrevented || ev.isComposing || ev.ctrlKey || ev.altKey || ev.metaKey) return;
        var el = ev.target;
        if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
        if (KP.anyModalOpen && KP.anyModalOpen()) return;
        if (!document.body.classList.contains('playing')) return;
        if (ev.key === 'ArrowUp') { ev.preventDefault(); setDir('up'); }
        else if (ev.key === 'ArrowDown') { ev.preventDefault(); setDir('down'); }
        else if (ev.key === 'ArrowLeft') { ev.preventDefault(); setDir('left'); }
        else if (ev.key === 'ArrowRight') { ev.preventDefault(); setDir('right'); }
      }
      try { document.addEventListener('keydown', onKey); } catch (e) {}
      paint();
      iv = setInterval(tick, cfg.ms);
    }
  });
})();


;/* ballsort.js */
/* GAMEOK 5탄(pack2) — 컬러 볼 소트 (시험관 색깔 공 정렬 · 3통 → 10통 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = [
    { colors: 2, cap: 4 }, { colors: 3, cap: 4 }, { colors: 3, cap: 4 }, { colors: 4, cap: 4 },
    { colors: 4, cap: 4 }, { colors: 5, cap: 4 }, { colors: 5, cap: 4 }, { colors: 6, cap: 4 },
    { colors: 6, cap: 4 }, { colors: 6, cap: 4 }, { colors: 7, cap: 4 }, { colors: 7, cap: 4 },
    { colors: 7, cap: 4 }, { colors: 8, cap: 4 }, { colors: 8, cap: 4 }, { colors: 8, cap: 4 }
  ];
  var PALETTE = ['#E0492B', '#1E6FD9', '#0B8A52', '#D9A400', '#8A3FD1', '#E2701B', '#0E9AA7', '#D9488F'];
  function data() { return (KP.data && KP.data.ballSort && KP.data.ballSort.stages) || []; }
  function clone(tubes) { return tubes.map(function (t) { return t.slice(); }); }
  function topRun(t) { if (!t.length) return 0; var c = t[t.length - 1], n = 1; for (var i = t.length - 2; i >= 0 && t[i] === c; i--) n++; return n; }
  function canPour(tubes, from, to, cap) {
    if (from === to) return 0;
    var s = tubes[from], d = tubes[to];
    if (!s.length || d.length >= cap) return 0;
    if (d.length && d[d.length - 1] !== s[s.length - 1]) return 0;
    return Math.min(topRun(s), cap - d.length);
  }
  function pour(tubes, from, to, cap) {
    var n = canPour(tubes, from, to, cap);
    if (!n) return 0;
    for (var i = 0; i < n; i++) d_push(tubes, to, s_pop(tubes, from));
    return n;
  }
  function s_pop(tubes, i) { return tubes[i].pop(); }
  function d_push(tubes, i, v) { tubes[i].push(v); }
  function isSolved(tubes) {
    for (var i = 0; i < tubes.length; i++) {
      var t = tubes[i]; if (!t.length) continue;
      for (var j = 1; j < t.length; j++) if (t[j] !== t[0]) return false;
    }
    return true;
  }
  KP.logic = KP.logic || {};
  KP.logic.ballsort = { STAGES: STAGES, PALETTE: PALETTE, data: data, clone: clone, topRun: topRun, canPour: canPour, pour: pour, isSolved: isSolved };

  KP.register('ballsort', {
    titleKey: 'g_ballsort',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], cap = cfg.cap;
      var sd = data()[ctx.stage];
      var start = sd ? clone(sd.tubes) : null;
      if (!start) {
        start = [];
        for (var k = 0; k < cfg.colors; k++) { var t = []; for (var j = 0; j < cap; j++) t.push(k); start.push(t); }
        start.push([], []);
      }
      var tubes = clone(start), sel = -1, moves = 0, over = false, undoStack = [];
      var status = KP.h('div', { class: 'statusbar', 'data-bs-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-bs-chip': '1' });
      var row = KP.h('div', { class: 'bsrow', 'data-bs-row': '1' });
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-bs-undo': '1', onclick: function () { undo(); }, text: KP.t('undo') }),
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(row); root.appendChild(ctrls); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() {
        chip.textContent = KP.t('bs_chip', { c: cfg.colors, m: moves });
        if (!over) status.textContent = sel < 0 ? KP.t('bs_status', { n: tubes.length }) : KP.t('bs_selected');
        KP.clear(row);
        tubes.forEach(function (t, i) {
          var btn = KP.h('button', { class: 'bstube' + (i === sel ? ' is-sel' : ''), type: 'button', 'data-bs-tube': String(i), 'aria-label': KP.t('bs_tubeAria', { n: i + 1, c: t.length }) });
          var inner = KP.h('div', { class: 'bstube__in' });
          for (var b = 0; b < cap; b++) {
            var li = cap - 1 - b;
            var ball = KP.h('span', { class: 'bsball' + (li < t.length ? '' : ' bsball--empty') });
            if (li < t.length) ball.style.background = PALETTE[t[li] % PALETTE.length];
            inner.appendChild(ball);
          }
          btn.appendChild(inner);
          btn.addEventListener('click', (function (ix) { return function () { tap(ix); }; })(i));
          row.appendChild(btn);
        });
        KP.logic.ballsort.live = { tubes: tubes, moves: moves, over: over };
      }
      function tap(i) {
        if (over) return;
        if (sel < 0) {
          if (!tubes[i].length) return;
          sel = i; if (KP.sfx) KP.sfx.play('click'); paint(); return;
        }
        if (sel === i) { sel = -1; paint(); return; }
        var snap = clone(tubes), from = sel, to = i;
        var n = pour(tubes, from, to, cap);
        if (!n) {
          if (KP.sfx) KP.sfx.play('bad');
          var el = row.querySelector('[data-bs-tube="' + i + '"]');
          if (el) { el.classList.add('is-shake'); }
          sel = -1; paint(); return;
        }
        undoStack.push(snap); moves++; sel = -1;
        if (KP.sfx) KP.sfx.play('tile');
        if (isSolved(tubes)) { win(); return; }
        paint();
      }
      function undo() {
        if (over || !undoStack.length) return;
        tubes = undoStack.pop(); sel = -1; if (KP.sfx) KP.sfx.play('flip'); paint();
      }
      function win() {
        if (over) return;
        over = true;
        if (KP.sfx) KP.sfx.play('win');
        status.textContent = KP.t('bs_win');
        if (KP.act && KP.act.show) KP.act.show('🔮', KP.t('bs_win'), { sfx: 'win', speak: KP.t('bs_winSpeak') });
        holder.appendChild(ctx.clearStage({ title: KP.t('bs_win'), sub: KP.t('bs_winSub', { m: moves, c: cfg.colors }), stars: '★★★' }));
        paint();
      }
      paint();
    }
  });
})();


;/* hex.js */
/* GAMEOK 5탄(pack2) — 헥스 (육각형 판 · 빨강 좌우 연결 vs 흰색 상하 연결 · AI 턴제 전략 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = [
    { n: 7, lv: 0 }, { n: 7, lv: 0 }, { n: 7, lv: 1 }, { n: 7, lv: 1 },
    { n: 9, lv: 1 }, { n: 9, lv: 2 }, { n: 9, lv: 2 }, { n: 9, lv: 3 }, { n: 9, lv: 3 }, { n: 9, lv: 4 },
    { n: 11, lv: 4 }, { n: 11, lv: 5 }, { n: 11, lv: 5 }, { n: 11, lv: 6 }, { n: 11, lv: 6 }, { n: 11, lv: 7 }
  ];
  function neighbors(r, c, n) {
    var out = [];
    if (r % 2 === 0) {
      out = [[r - 1, c - 1], [r - 1, c], [r, c - 1], [r, c + 1], [r + 1, c - 1], [r + 1, c]];
    } else {
      out = [[r - 1, c], [r - 1, c + 1], [r, c - 1], [r, c + 1], [r + 1, c], [r + 1, c + 1]];
    }
    return out.filter(function (p) { return p[0] >= 0 && p[0] < n && p[1] >= 0 && p[1] < n; });
  }
  function winner(bd, n) {
    function conn(p, leftRight) {
      var seen = {}, stack = [];
      for (var i = 0; i < n; i++) {
        var r0 = leftRight ? i : 0, c0 = leftRight ? 0 : i;
        if (bd[r0 * n + c0] === p) { seen[r0 * n + c0] = 1; stack.push([r0, c0]); }
      }
      while (stack.length) {
        var cur = stack.pop(), r = cur[0], c = cur[1];
        if (leftRight ? c === n - 1 : r === n - 1) return true;
        var nb = neighbors(r, c, n);
        for (var k = 0; k < nb.length; k++) {
          var rr = nb[k][0], cc = nb[k][1], idx = rr * n + cc;
          if (!seen[idx] && bd[idx] === p) { seen[idx] = 1; stack.push([rr, cc]); }
        }
      }
      return false;
    }
    if (conn(1, true)) return 1;
    if (conn(2, false)) return 2;
    return 0;
  }
  /* 0-1 BFS 최단 경로: 자기 돌 0, 빈 칸 1, 상대 돌 막힘 */
  function sideDist(bd, n, p) {
    var INF = 1e9, dist = new Array(n * n);
    for (var i = 0; i < n * n; i++) dist[i] = INF;
    var dq = [];
    function push(cell, cost, front) { if (cost < dist[cell]) { dist[cell] = cost; if (front) dq.unshift([cell, cost]); else dq.push([cell, cost]); } }
    for (var k = 0; k < n; k++) {
      var r0 = p === 1 ? k : 0, c0 = p === 1 ? 0 : k, idx0 = r0 * n + c0;
      if (bd[idx0] === 3 - p) continue;
      push(idx0, bd[idx0] === p ? 0 : 1, true);
    }
    var guard = 0;
    while (dq.length && guard++ < 20000) {
      var cur = dq.shift(), idx = cur[0], d = cur[1];
      if (d > dist[idx]) continue;
      var r = Math.floor(idx / n), c = idx % n;
      if ((p === 1 && c === n - 1) || (p === 2 && r === n - 1)) return d;
      var nb = neighbors(r, c, n);
      for (var j = 0; j < nb.length; j++) {
        var rr = nb[j][0], cc = nb[j][1], ni = rr * n + cc, v = bd[ni];
        if (v === 3 - p) continue;
        push(ni, d + (v === p ? 0 : 1), v === p);
      }
    }
    return INF;
  }
  function bestMove(bd, n, lv, rnd) {
    var rr = rnd || Math.random;
    var legal = [];
    for (var i = 0; i < n * n; i++) if (!bd[i]) legal.push(i);
    if (!legal.length) return -1;
    if (lv === 0 && rr() < 0.45) return legal[Math.floor(rr() * legal.length)];
    var scored = legal.map(function (idx) {
      var nb = bd.slice(); nb[idx] = 2;
      var d2 = sideDist(nb, n, 2), d1 = sideDist(nb, n, 1);
      return { idx: idx, sc: (d1 - d2) + (rr() - 0.5) * (lv <= 2 ? 1.6 : 0.4) };
    });
    scored.sort(function (a, b) { return b.sc - a.sc; });
    var k = lv <= 1 ? 3 : (lv <= 3 ? 2 : 1);
    
    if (k === 1 && lv >= 6 && rr() < 0.30) k = 2;
    return scored[Math.min(scored.length - 1, Math.floor(rr() * k))].idx;
  }
  KP.logic = KP.logic || {};
  KP.logic.hex = { STAGES: STAGES, neighbors: neighbors, winner: winner, sideDist: sideDist, bestMove: bestMove };

  KP.register('hex', {
    titleKey: 'g_hex',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], n = cfg.n;
      var bd = new Array(n * n); for (var z = 0; z < n * n; z++) bd[z] = 0;
      var rnd = KP.rng(31400 + ctx.stage * 71);
      var turn = 1, over = false, busy = false, moves = 0;
      var status = KP.h('div', { class: 'statusbar', 'data-hx-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-hx-chip': '1' });
      var wrap = KP.h('div', { class: 'hxwrap' });
      var board = KP.h('div', { class: 'hxboard', 'data-hx-board': '1' });
      var W = n + 0.5, H = (n - 1) * 0.866 + 1.1547;
      board.style.aspectRatio = String((W) + ' / ' + (H.toFixed(3)));
      var cells = [];
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
        var b = KP.h('button', { class: 'hxcell', type: 'button', 'data-hx-cell': String(r * n + c), 'data-r': String(r), 'data-c': String(c), 'aria-label': KP.t('hx_cellAria', { r: r + 1, c: c + 1 }) });
        b.style.left = ((c + (r % 2 ? 0.5 : 0)) / W * 100).toFixed(3) + '%';
        b.style.top = (r * 0.866 / H * 100).toFixed(3) + '%';
        b.style.width = (1 / W * 100).toFixed(3) + '%';
        b.style.height = (1.1547 / H * 100).toFixed(3) + '%';
        b.addEventListener('click', (function (ix) { return function () { onCell(ix); }; })(r * n + c));
        board.appendChild(b); cells.push(b);
      }
      wrap.appendChild(board);
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(wrap); root.appendChild(ctrls); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() {
        for (var i = 0; i < n * n; i++) {
          cells[i].classList.toggle('is-red', bd[i] === 1);
          cells[i].classList.toggle('is-white', bd[i] === 2);
          cells[i].disabled = over || !!bd[i];
        }
        chip.textContent = KP.t('hx_chip', { n: n, m: moves });
        if (!over) status.textContent = busy ? KP.t('aiThinking') : KP.t('hx_status', { n: n });
        KP.logic.hex.live = { bd: bd, n: n, turn: turn, over: over, moves: moves };
      }
      function onCell(idx) {
        if (over || busy || turn !== 1 || bd[idx]) return;
        bd[idx] = 1; moves++;
        if (KP.sfx) KP.sfx.play('stone');
        var w = winner(bd, n);
        if (w === 1) { finish(1); return; }
        if (moves >= n * n) { finish(0); return; }
        turn = 2; busy = true; paint();
        setTimeout(function () {
          if (over) return;
          var ai = bestMove(bd, n, cfg.lv, rnd);
          if (ai >= 0) { bd[ai] = 2; moves++; if (KP.sfx) KP.sfx.play('stone'); }
          var w2 = winner(bd, n);
          busy = false;
          if (w2 === 2) { finish(2); return; }
          if (moves >= n * n) { finish(0); return; }
          turn = 1; paint();
        }, 220);
      }
      function finish(w) {
        over = true; busy = false; paint();
        if (w === 1) {
          status.textContent = KP.t('hx_win');
          if (KP.act && KP.act.show) KP.act.show('⬡', KP.t('hx_win'), { sfx: 'win', speak: KP.t('hx_winSpeak') });
          holder.appendChild(ctx.clearStage({ title: KP.t('hx_win'), sub: KP.t('hx_winSub', { n: n, m: moves }), stars: '★★★' }));
        } else if (w === 2) {
          status.textContent = KP.t('loseTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('hx_loseSub', { n: n }) }));
        } else {
          status.textContent = KP.t('drawTitle');
          holder.appendChild(ctx.draw({ title: KP.t('drawTitle'), sub: KP.t('hx_drawSub') }));
        }
      }
      paint();
    }
  });
})();


;/* freecell.js */
/* GAMEOK 5탄(pack2) — 프리셀 솔리테어 (52장 · 프리셀 4칸 · 16단계 · 되돌리기) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var SUITS = ['\u2660', '\u2665', '\u2666', '\u2663'];
  var RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  function isRed(c) { return c.s === 1 || c.s === 2; }
  function cardName(c) { return RANKS[c.r] + ' of ' + ['Spades', 'Hearts', 'Diamonds', 'Clubs'][c.s]; }
  function makeDeal(seed) {
    var deck = [];
    for (var s = 0; s < 4; s++) for (var r = 0; r < 13; r++) deck.push({ s: s, r: r });
    KP.shuffle(deck, KP.rng((seed || 1) >>> 0));
    var tab = [], idx = 0;
    for (var col = 0; col < 8; col++) {
      var n = col < 4 ? 7 : 6, pile = [];
      for (var k = 0; k < n; k++) pile.push(deck[idx++]);
      tab.push(pile);
    }
    return { tab: tab, free: [null, null, null, null], found: [[], [], [], []], moves: 0 };
  }
  function clone(st) {
    return { tab: st.tab.map(function (p) { return p.slice(); }), free: st.free.map(function (c) { return c ? { s: c.s, r: c.r } : null; }), found: st.found.map(function (p) { return p.slice(); }), moves: st.moves };
  }
  function canToFound(st, c) { return !!c && st.found[c.s].length === c.r; }
  function canToTab(st, c, col, allowEmpty) {
    if (!c) return false;
    var p = st.tab[col];
    if (!p.length) return allowEmpty !== false;
    var top = p[p.length - 1];
    /* 정통 프리셀: 한 단계 내림차순 + 빨강/검정 교대 */
    return top.r === c.r + 1 && isRed(top) !== isRed(c);
  }
  function validRun(st, col, idx) {
    var p = st.tab[col];
    if (idx < 0 || idx >= p.length) return false;
    for (var i = idx; i < p.length - 1; i++) {
      if (p[i].r !== p[i + 1].r + 1 || isRed(p[i]) === isRed(p[i + 1])) return false;
    }
    return true;
  }
  function freeSlots(st) { var n = 0; for (var i = 0; i < 4; i++) if (!st.free[i]) n++; return n; }
  function maxMove(st, dstCol) {
    var empty = 0;
    for (var c = 0; c < 8; c++) if (c !== dstCol && !st.tab[c].length) empty++;
    return (freeSlots(st) + 1) * Math.pow(2, empty);
  }
  function isWin(st) { for (var s = 0; s < 4; s++) if (st.found[s].length !== 13) return false; return true; }
  function move(from, to) {
    /* from: {k:'tab', col, idx} | {k:'free', i} ; to: {k:'tab', col} | {k:'free', i} | {k:'found', s} */
    var st = this, c;
    if (from.k === 'tab') {
      if (!validRun(st, from.col, from.idx)) return false;
      var p = st.tab[from.col];
      if (to.k === 'found') {
        if (from.idx !== p.length - 1) return false;
        c = p[p.length - 1]; if ((to.s != null && to.s !== c.s) || !canToFound(st, c)) return false;
        p.pop(); st.found[c.s].push(c); st.moves++; return true;
      }
      if (to.k === 'free') {
        if (from.idx !== p.length - 1 || st.free[to.i]) return false;
        c = p.pop(); st.free[to.i] = c; st.moves++; return true;
      }
      if (to.k === 'tab') {
        if (to.col === from.col) return false;
        var run = p.slice(from.idx), moved = run.length, dst = st.tab[to.col];
        if (!canToTab(st, run[0], to.col)) return false;
        if (!dst.length && moved === p.length) return false; /* 의미 없는 통째 이동 금지 */
        if (moved > maxMove(st, to.col)) return false;
        st.tab[from.col] = p.slice(0, from.idx);
        for (var i = 0; i < moved; i++) dst.push(run[i]);
        st.moves++; return true;
      }
      return false;
    }
    if (from.k === 'free') {
      c = st.free[from.i]; if (!c) return false;
      if (to.k === 'found') {
        if ((to.s != null && to.s !== c.s) || !canToFound(st, c)) return false;
        st.free[from.i] = null; st.found[c.s].push(c); st.moves++; return true;
      }
      if (to.k === 'tab') {
        if (!canToTab(st, c, to.col)) return false;
        st.free[from.i] = null; st.tab[to.col].push(c); st.moves++; return true;
      }
      if (to.k === 'free') {
        /* 프리셀 간 이동 */
        if (to.i === from.i || st.free[to.i]) return false;
        st.free[to.i] = c; st.free[from.i] = null; st.moves++; return true;
      }
      return false;
    }
    if (from.k === 'found') {
      /* 기초 더미 맨 위 카드를 테이블·프리셀로 되돌리기 */
      var fs = from.s;
      var src = st.found[fs]; if (!src || !src.length) return false;
      c = src[src.length - 1];
      if (to.k === 'free') { if (st.free[to.i]) return false; src.pop(); st.free[to.i] = c; st.moves++; return true; }
      if (to.k === 'tab') { if (!canToTab(st, c, to.col)) return false; src.pop(); st.tab[to.col].push(c); st.moves++; return true; }
      return false;
    }
    return false;
  }
  /* 자동 풀이(검증·시드 선정용): DFS + 방문 집합 */
  function stateKey(st) {
    var k = '';
    for (var c = 0; c < 8; c++) { k += st.tab[c].map(function (x) { return x.s * 13 + x.r; }).join(','); k += '|'; }
    k += st.free.map(function (x) { return x ? x.s * 13 + x.r : '-'; }).join(',');
    k += '|' + st.found.map(function (f) { return f.length; }).join(',');
    return k;
  }
  function genMoves(st) {
    var out = [], c, i;
    for (i = 0; i < 4; i++) if (st.free[i] && canToFound(st, st.free[i])) out.push([{ k: 'free', i: i }, { k: 'found', s: st.free[i].s }]);
    for (c = 0; c < 8; c++) {
      var p = st.tab[c]; if (!p.length) continue;
      var top = p[p.length - 1];
      if (canToFound(st, top)) out.push([{ k: 'tab', col: c, idx: p.length - 1 }, { k: 'found', s: top.s }]);
    }
    for (c = 0; c < 8; c++) {
      var p2 = st.tab[c]; if (!p2.length) continue;
      for (var idx = p2.length - 1; idx >= 0 && validRun(st, c, idx) && (p2.length - idx) <= 13; idx--) {
        if (idx === p2.length - 1 && (p2.length - 1) > 0 && validRun(st, c, idx - 1)) continue;
        var run = p2.slice(idx);
        for (var d = 0; d < 8; d++) {
          if (d === c) continue;
          if (canToTab(st, run[0], d) && (st.tab[d].length || run.length < p2.length || p2.length === 0)) {
            if (!st.tab[d].length && idx === 0) continue;
            out.push([{ k: 'tab', col: c, idx: idx }, { k: 'tab', col: d }]);
          }
        }
      }
    }
    if (freeSlots(st) > 0) {
      for (c = 0; c < 8; c++) {
        var p3 = st.tab[c]; if (!p3.length) continue;
        for (i = 0; i < 4; i++) if (!st.free[i]) { out.push([{ k: 'tab', col: c, idx: p3.length - 1 }, { k: 'free', i: i }]); break; }
      }
    }
    return out;
  }
  function solve(seed, limit) {
    /* 반복형 DFS(명시적 스택) — 깊은 재귀 스택 오버플로 방지 */
    var start = makeDeal(seed), seen = {}, nodes = 0, maxN = limit || 40000;
    function wOf(m, st) { if (m[1].k === 'found') return 0; if (m[1].k === 'tab' && !st.tab[m[1].col].length) return 2; if (m[1].k === 'free') return 3; return 1; }
    var stack = [{ st: clone(start), parent: null, mv: null }];
    while (stack.length) {
      var node = stack.pop(), st = node.st;
      if (isWin(st)) {
        var cnt = 0, p = node; while (p.parent) { cnt++; p = p.parent; }
        return { solved: true, moves: cnt };
      }
      if (++nodes > maxN) continue;
      var k = stateKey(st); if (seen[k]) continue; seen[k] = 1;
      var ms = genMoves(st);
      ms.sort(function (a, b) { return wOf(a, st) - wOf(b, st); });
      var lim = Math.min(ms.length, 10);
      for (var i = lim - 1; i >= 0; i--) {
        var ns = clone(st);
        if (!move.call(ns, ms[i][0], ms[i][1])) continue;
        if (stack.length > 6000) continue;
        stack.push({ st: ns, parent: node, mv: ms[i] });
      }
    }
    return { solved: false, nodes: nodes };
  }
  /* 검증으로 풀이가 확인된 시드 16개 (초급 → 최고난도) */
  var STAGE_SEEDS = [101, 113, 114, 119, 120, 121, 130, 133, 134, 142, 143, 146, 149, 150, 152, 154]; /* 색 교대 규칙 수정 후 풀이 확인된 시드 */
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i, seed: STAGE_SEEDS[i] });
  KP.logic = KP.logic || {};
  KP.logic.freecell = { STAGES: STAGES, STAGE_SEEDS: STAGE_SEEDS, makeDeal: makeDeal, clone: clone, canToFound: canToFound, canToTab: canToTab, validRun: validRun, freeSlots: freeSlots, maxMove: maxMove, isWin: isWin, move: move, solve: solve, stateKey: stateKey, genMoves: genMoves, cardName: cardName, isRed: isRed };

  function cardEl(c, attrs, cls) {
    var el = KP.h('button', Object.assign({ type: 'button', class: 'solcard solcard--up ' + (isRed(c) ? 'solcard--red' : 'solcard--black') + (cls ? ' ' + cls : ''), 'aria-label': cardName(c) }, attrs || {}));
    el.innerHTML = (KP.art && KP.art.playingCard) ? KP.art.playingCard(c.r, c.s) : (RANKS[c.r] + SUITS[c.s]);
    return el;
  }

  KP.register('freecell', {
    titleKey: 'g_freecell',
    stages: STAGES,
    render: function (root, ctx) {
      var seed = STAGE_SEEDS[ctx.stage];
      var st = makeDeal(seed), sel = null, over = false, hist = [], dealAnim = true;
      var status = KP.h('div', { class: 'statusbar', 'data-fc-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-fc-chip': '1' });
      var top = KP.h('div', { class: 'fc-top' });
      var freeHost = KP.h('div', { class: 'fc-top__free', 'data-fc-freehost': '1' });
      var foundHost = KP.h('div', { class: 'fc-top__found', 'data-fc-foundhost': '1' });
      top.appendChild(freeHost); top.appendChild(foundHost);
      var tab = KP.h('div', { class: 'fc-tab', 'data-fc-tab': '1' });
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-fc-undo': '1', onclick: function () { undo(); }, text: KP.t('undo') }),
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(top); root.appendChild(tab); root.appendChild(ctrls); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() {
        chip.textContent = KP.t('fc_chip', { f: st.found.reduce(function (a, p) { return a + p.length; }, 0), m: st.moves });
        if (!over) status.textContent = sel ? KP.t('fc_selected') : KP.t('fc_status');
        KP.clear(freeHost); KP.clear(foundHost); KP.clear(tab);
        for (var i = 0; i < 4; i++) {
          var c = st.free[i];
          var slot = KP.h('button', { type: 'button', class: 'fc-slot' + (c ? ' is-filled' : ''), 'data-fc-free': String(i), 'aria-label': KP.t('fc_freeAria', { n: i + 1 }) });
          if (c) slot.appendChild(cardEl(c, { 'data-fc-card': 'free-' + i }, sel && sel.k === 'free' && sel.i === i ? 'is-sel' : ''));
          else slot.textContent = '◇';
          slot.addEventListener('click', (function (ix) { return function () { tapFree(ix); }; })(i));
          freeHost.appendChild(slot);
        }
        for (var s = 0; s < 4; s++) {
          var f = st.found[s];
          var fs = KP.h('button', { type: 'button', class: 'fc-slot', 'data-fc-found': String(s), 'aria-label': KP.t('fc_foundAria', { s: SUITS[s] }) });
          if (sel && sel.k === 'found' && sel.s === s) fs.classList.add('is-srcpile');
          if (f.length) fs.appendChild(cardEl(f[f.length - 1], { 'data-fc-card': 'found-' + s }, sel && sel.k === 'found' && sel.s === s ? 'is-sel' : ''));
          else fs.textContent = SUITS[s];
          fs.addEventListener('click', (function (ss) { return function () { tapFound(ss); }; })(s));
          foundHost.appendChild(fs);
        }
        for (var col = 0; col < 8; col++) {
          var pile = st.tab[col];
          var colEl = KP.h('div', { class: 'fc-col', 'data-fc-col': String(col) });
          if (!pile.length) colEl.appendChild(KP.h('span', { class: 'fc-col__empty', text: '＋' }));
          for (var k = 0; k < pile.length; k++) {
            var cc = pile[k];
            var attrs = { 'data-fc-card': 'tab-' + col + '-' + k, 'data-fc-col': String(col), 'data-fc-idx': String(k) };
            var cls = (sel && sel.k === 'tab' && sel.col === col && k === sel.idx) ? 'is-sel' : '';
            var el = cardEl(cc, attrs, cls);
            el.addEventListener('click', (function (cl, ix) { return function (ev) { ev.stopPropagation(); tapCard(cl, ix); }; })(col, k));
            colEl.appendChild(el);
          }
          colEl.addEventListener('click', (function (cl) { return function () { tapCol(cl); }; })(col));
          tab.appendChild(colEl);
        }
        if (dealAnim) {
          var dcs = root.querySelectorAll('.solcard');
          for (var dz = 0; dz < dcs.length; dz++) { dcs[dz].classList.add('is-deal'); dcs[dz].style.setProperty('--d', Math.min(dz, 16) * 24 + 'ms'); }
          dealAnim = false;
          if (KP.sfx) KP.sfx.play('shuffle');
        }
        KP.logic.freecell.live = { st: st, sel: sel, over: over };
      }
      function snapshot() { hist.push(JSON.stringify(st)); if (hist.length > 200) hist.shift(); }
      function afterMove() {
        if (isWin(st)) {
          over = true;
          if (KP.sfx) KP.sfx.play('win');
          status.textContent = KP.t('fc_win');
          if (KP.act && KP.act.show) KP.act.show('🃏', KP.t('fc_win'), { sfx: 'win', speak: KP.t('fc_winSpeak') });
          holder.appendChild(ctx.clearStage({ title: KP.t('fc_win'), sub: KP.t('fc_winSub', { m: st.moves }), stars: '★★★' }));
        }
        paint();
      }
      function tryMove(to) {
        if (!sel || over) return;
        var snap = JSON.stringify(st);
        var ok = move.call(st, sel, to);
        if (ok) {
          hist.push(snap); sel = null;
          if (KP.sfx) KP.sfx.play(to.k === 'found' ? 'gogo' : 'card');
          afterMove();
        } else {
          if (KP.sfx) KP.sfx.play('bad');
          status.textContent = KP.t('fc_bad');
        }
      }
      function tapCard(col, idx) {
        if (over) return;
        if (sel) {
          if (sel.k === 'tab' && sel.col === col && sel.idx === idx) { sel = null; paint(); return; }
          tryMove({ k: 'tab', col: col });
          return;
        }
        if (!validRun(st, col, idx)) { if (KP.sfx) KP.sfx.play('bad'); status.textContent = KP.t('fc_bad'); return; }
        if (idx === st.tab[col].length - 1 && canToFound(st, st.tab[col][idx])) {
          snapshot();
          var c = st.tab[col].pop(); st.found[c.s].push(c); st.moves++;
          if (KP.sfx) KP.sfx.play('gogo');
          afterMove(); return;
        }
        sel = { k: 'tab', col: col, idx: idx };
        if (KP.sfx) KP.sfx.play('click');
        paint();
      }
      function tapCol(col) {
        if (over || !sel) return;
        tryMove({ k: 'tab', col: col });
      }
      function tapFree(i) {
        if (over) return;
        if (sel) {
          if (sel.k === 'free' && sel.i === i) { sel = null; paint(); return; }
          tryMove({ k: 'free', i: i }); return;
        }
        if (!st.free[i]) return;
        if (canToFound(st, st.free[i])) {
          snapshot();
          var c = st.free[i]; st.free[i] = null; st.found[c.s].push(c); st.moves++;
          if (KP.sfx) KP.sfx.play('gogo');
          afterMove(); return;
        }
        sel = { k: 'free', i: i }; if (KP.sfx) KP.sfx.play('click'); paint();
      }
      function tapFound(s) {
        if (over) return;
        if (sel && sel.k === 'found') {
          var same = sel.s === s;
          sel = null; paint();
          if (!same) status.textContent = KP.t('fc_bad');
          return;
        }
        if (sel) { tryMove({ k: 'found', s: s }); return; }
        if (st.found[s] && st.found[s].length) { sel = { k: 'found', s: s }; if (KP.sfx) KP.sfx.play('click'); paint(); }
      }
      function undo() {
        if (over || !hist.length) return;
        var o = JSON.parse(hist.pop());
        st.tab = o.tab; st.free = o.free; st.found = o.found; st.moves = o.moves; sel = null;
        if (KP.sfx) KP.sfx.play('flip');
        paint();
      }
      paint();
    }
  });
})();


;/* spider.js */
/* GAMEOK 5탄(pack2) — 스파이더 솔리테어 (1~2무늬 · 10열 · K→A 완성 세트 제거 · 15단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var SUITS = ['\u2660', '\u2665', '\u2666', '\u2663'];
  var RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  function isRed(c) { return c.s === 1 || c.s === 2; }
  function cardName(c) { return RANKS[c.r] + ' of ' + ['Spades', 'Hearts', 'Diamonds', 'Clubs'][c.s]; }
  var STAGE_SEEDS = [8101, 8102, 8103, 8104, 8105, 8106, 8107, 8108, 8201, 8202, 8203, 8204, 8205, 8206, 8207, 8208];
  var STAGES = [];
  for (var i = 0; i < 15; i++) STAGES.push({ n: i, suits: i < 8 ? 1 : 2, seed: STAGE_SEEDS[i] });
  function makeDeal(seed, suits) {
    var deck = [], copies = suits === 1 ? 8 : 4;
    for (var s = 0; s < suits; s++) for (var cp = 0; cp < copies; cp++) for (var r = 0; r < 13; r++) deck.push({ s: s, r: r, up: false });
    KP.shuffle(deck, KP.rng((seed || 1) >>> 0));
    var cols = [], idx = 0;
    for (var col = 0; col < 10; col++) {
      var n = col < 4 ? 6 : 5, pile = [];
      for (var k = 0; k < n; k++) { var c = deck[idx++]; c.up = (k === n - 1); pile.push(c); }
      cols.push(pile);
    }
    var stock = deck.slice(idx).map(function (c2) { return { s: c2.s, r: c2.r, up: false }; });
    return { cols: cols, stock: stock, completed: 0, moves: 0, suits: suits, deals: Math.floor(stock.length / 10) };
  }
  function clone(st) {
    return { cols: st.cols.map(function (p) { return p.map(function (c) { return { s: c.s, r: c.r, up: c.up }; }); }),
      stock: st.stock.map(function (c) { return { s: c.s, r: c.r, up: false }; }), completed: st.completed, moves: st.moves, suits: st.suits, deals: st.deals };
  }
  function validRun(st, col, idx) {
    var p = st.cols[col]; if (idx < 0 || idx >= p.length) return false;
    for (var i = idx; i < p.length; i++) {
      if (!p[i].up) return false;
      if (i > idx) { if (p[i].s !== p[i - 1].s) return false; if (p[i].r !== p[i - 1].r - 1) return false; }
    }
    return true;
  }
  function canDrop(st, c, col) {
    var p = st.cols[col];
    if (!p.length) return true;
    var top = p[p.length - 1];
    return top.up && top.r === c.r + 1;
  }
  function checkComplete(st) {
    var n = 0;
    for (var col = 0; col < 10; col++) {
      var p = st.cols[col];
      if (p.length < 13) continue;
      var ok = true, base = p.length - 13;
      for (var i = 0; i < 13; i++) {
        if (!p[base + i].up || p[base + i].r !== 12 - i || p[base + i].s !== p[base].s) { ok = false; break; }
      }
      if (ok) {
        p.splice(base, 13); st.completed++; n++;
        if (p.length && !p[p.length - 1].up) p[p.length - 1].up = true;
      }
    }
    return n;
  }
  function moveRun(st, fromCol, idx, toCol) {
    if (fromCol === toCol || !validRun(st, fromCol, idx)) return false;
    var p = st.cols[fromCol], run = p.slice(idx);
    if (!canDrop(st, run[0], toCol)) return false;
    /* 빈 열로는 통째 이동도 허용(정통 스파이더 편의) */
    st.cols[fromCol] = p.slice(0, idx);
    if (st.cols[fromCol].length && !st.cols[fromCol][st.cols[fromCol].length - 1].up) st.cols[fromCol][st.cols[fromCol].length - 1].up = true;
    for (var i = 0; i < run.length; i++) st.cols[toCol].push(run[i]);
    st.moves++;
    var got = checkComplete(st);
    return { ok: true, completed: got };
  }
  function dealStock(st) {
    if (!st.stock.length) return { ok: false, why: 'nostock' };
    for (var c = 0; c < 10; c++) if (!st.cols[c].length) return { ok: false, why: 'emptycol' };
    for (var i = 0; i < 10; i++) { var card = st.stock.pop(); card.up = true; st.cols[i].push(card); }
    st.moves++; st.deals = Math.floor(st.stock.length / 10);
    var got = checkComplete(st);
    return { ok: true, completed: got };
  }
  function isWin(st) { return st.completed >= 8; }
  KP.logic = KP.logic || {};
  KP.logic.spider = { STAGES: STAGES, STAGE_SEEDS: STAGE_SEEDS, makeDeal: makeDeal, clone: clone, validRun: validRun, canDrop: canDrop, checkComplete: checkComplete, moveRun: moveRun, dealStock: dealStock, isWin: isWin, cardName: cardName, isRed: isRed };

  function cardEl(c, attrs, cls) {
    var el = KP.h('button', Object.assign({ type: 'button', class: 'solcard ' + (c.up ? 'solcard--up ' + (isRed(c) ? 'solcard--red' : 'solcard--black') : 'solcard--back') + (cls ? ' ' + cls : '') }, attrs || {}));
    if (c.up) {
      el.innerHTML = (KP.art && KP.art.playingCard) ? KP.art.playingCard(c.r, c.s) : (RANKS[c.r] + SUITS[c.s]);
      el.setAttribute('aria-label', cardName(c));
    } else {
      el.innerHTML = (KP.art && KP.art.cardBack) ? KP.art.cardBack() : '';
      el.setAttribute('aria-label', KP.t('sp_back'));
    }
    return el;
  }

  KP.register('spider', {
    titleKey: 'g_spider',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage];
      var st = makeDeal(cfg.seed, cfg.suits), sel = null, over = false, hist = [], dealAnim = true;
      var status = KP.h('div', { class: 'statusbar', 'data-sp-status': '1', 'aria-live': 'polite' });
      var bar = KP.h('div', { class: 'sp-top' });
      var chip = KP.h('div', { class: 'v5chip', 'data-sp-chip': '1' });
      var stockBtn = KP.h('button', { class: 'btn btn--primary sp-stock', type: 'button', 'data-sp-stock': '1', onclick: function () { deal(); } });
      bar.appendChild(chip); bar.appendChild(stockBtn);
      var tab = KP.h('div', { class: 'sp-tab', 'data-sp-tab': '1' });
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-sp-undo': '1', onclick: function () { undo(); }, text: KP.t('undo') }),
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(bar); root.appendChild(tab); root.appendChild(ctrls); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() {
        chip.textContent = KP.t('sp_chip', { c: st.completed, d: Math.floor(st.stock.length / 10), m: st.moves, s: cfg.suits });
        stockBtn.textContent = '🂠 ' + KP.t('sp_dealBtn', { n: Math.floor(st.stock.length / 10) });
        stockBtn.disabled = over || !st.stock.length;
        if (!over) status.textContent = sel ? KP.t('sp_selected') : KP.t('sp_status', { s: cfg.suits });
        KP.clear(tab);
        for (var col = 0; col < 10; col++) {
          var pile = st.cols[col];
          var colEl = KP.h('div', { class: 'sp-col', 'data-sp-col': String(col) });
          if (!pile.length) colEl.appendChild(KP.h('span', { class: 'sp-col__empty', text: '＋' }));
          for (var k = 0; k < pile.length; k++) {
            var c = pile[k];
            var isSel = sel && sel.col === col && k >= sel.idx;
            var el = cardEl(c, { 'data-sp-card': col + '-' + k, 'data-sp-col': String(col), 'data-sp-idx': String(k) }, isSel ? 'is-sel' : '');
            if (!c.up) { el.disabled = true; el.tabIndex = -1; }
            if (k > 0) el.style.marginTop = '-72%';
            el.addEventListener('click', (function (cl, ix) { return function (ev) { ev.stopPropagation(); tapCard(cl, ix); }; })(col, k));
            colEl.appendChild(el);
          }
          colEl.addEventListener('click', (function (cl) { return function () { tapCol(cl); }; })(col));
          tab.appendChild(colEl);
        }
        if (dealAnim) {
          var dcs = root.querySelectorAll('.solcard');
          for (var dz = 0; dz < dcs.length; dz++) { dcs[dz].classList.add('is-deal'); dcs[dz].style.setProperty('--d', Math.min(dz, 16) * 24 + 'ms'); }
          dealAnim = false;
          if (KP.sfx) KP.sfx.play('shuffle');
        }
        KP.logic.spider.live = { st: st, sel: sel, over: over };
      }
      function after() {
        if (isWin(st)) {
          over = true;
          if (KP.sfx) KP.sfx.play('win');
          status.textContent = KP.t('sp_win');
          if (KP.act && KP.act.show) KP.act.show('🕷️', KP.t('sp_win'), { sfx: 'win', speak: KP.t('sp_winSpeak') });
          holder.appendChild(ctx.clearStage({ title: KP.t('sp_win'), sub: KP.t('sp_winSub', { m: st.moves }), stars: '★★★' }));
        } else if (checkComplete(st)) { /* handled in move */ }
        paint();
      }
      function tapCard(col, idx) {
        if (over) return;
        if (sel) {
          if (sel.col === col) { sel = null; paint(); return; }
          doMove(col);
          return;
        }
        if (!validRun(st, col, idx)) {
          if (KP.sfx) KP.sfx.play('bad');
          status.textContent = KP.t('sp_badRun');
          return;
        }
        sel = { col: col, idx: idx };
        if (KP.sfx) KP.sfx.play('click');
        paint();
      }
      function tapCol(col) {
        if (over || !sel) return;
        doMove(col);
      }
      function doMove(toCol) {
        var snap = JSON.stringify(st);
        var r = moveRun(st, sel.col, sel.idx, toCol);
        if (!r) { if (KP.sfx) KP.sfx.play('bad'); status.textContent = KP.t('sp_badMove'); return; }
        hist.push(snap); sel = null;
        if (KP.sfx) KP.sfx.play(r.completed ? 'gogo' : 'card');
        if (r.completed) KP.act.show('🕷️', KP.t('sp_setDone', { c: st.completed }), { sfx: 'gogo', speak: KP.t('sp_setDoneSpeak'), ms: 950 });
        after();
      }
      function deal() {
        if (over) return;
        var snap = JSON.stringify(st);
        var r = dealStock(st);
        if (!r.ok) {
          if (KP.sfx) KP.sfx.play('bad');
          status.textContent = r.why === 'emptycol' ? KP.t('sp_needFill') : KP.t('sp_noStock');
          return;
        }
        hist.push(snap); sel = null;
        if (KP.sfx) KP.sfx.play('card');
        if (r.completed) KP.act.show('🕷️', KP.t('sp_setDone', { c: st.completed }), { sfx: 'gogo', speak: KP.t('sp_setDoneSpeak'), ms: 950 });
        after();
      }
      function undo() {
        if (over || !hist.length) return;
        var o = JSON.parse(hist.pop());
        st.cols = o.cols; st.stock = o.stock; st.completed = o.completed; st.moves = o.moves; st.deals = o.deals; sel = null;
        if (KP.sfx) KP.sfx.play('flip');
        paint();
      }
      paint();
    }
  });
})();


;/* numrummy.js */
/* GAMEOK 5탄(pack2) — 루미큐브형 숫자 타일 조합 (Number Rummy · 세트/런 조합 · 15단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var COLORS = ['#E0492B', '#1E6FD9', '#0B8A52', '#D9A400'];
  var STAGES = [];
  for (var i = 0; i < 15; i++) STAGES.push({ n: i });
  function data() { return (KP.data && KP.data.numRummy && KP.data.numRummy.stages) || []; }
  function isRun(ts) {
    if (ts.length < 3) return false;
    var c = ts[0].c, ns = ts.map(function (t) { return t.n; }).sort(function (a, b) { return a - b; });
    for (var i = 0; i < ts.length; i++) if (ts[i].c !== c) return false;
    for (var j = 1; j < ns.length; j++) if (ns[j] !== ns[j - 1] + 1) return false;
    return true;
  }
  function isSet(ts) {
    if (ts.length < 3 || ts.length > 4) return false;
    var n = ts[0].n, seen = {};
    for (var i = 0; i < ts.length; i++) { if (ts[i].n !== n) return false; if (seen[ts[i].c]) return false; seen[ts[i].c] = 1; }
    return true;
  }
  function validMeld(ts) { return isRun(ts) || isSet(ts); }
  /* 주어진 타일 전체를 유효 조합들로 나눌 수 있는지 (검증용) */
  function partition(tiles) {
    function rec(rest, acc) {
      if (!rest.length) return acc;
      var first = rest[0];
      var idxs = [];
      for (var i = 1; i < rest.length; i++) idxs.push(i);
      function comb(start, cur) {
        if (cur.length >= 2) {
          var grp = [first].concat(cur.map(function (k) { return rest[k]; }));
          if (validMeld(grp)) {
            var used = {}; used[0] = 1; cur.forEach(function (k) { used[k] = 1; });
            var nr = rest.filter(function (_, k) { return !used[k]; });
            var r = rec(nr, acc.concat([grp]));
            if (r) return r;
          }
        }
        if (cur.length >= 4) return null;
        for (var j = start; j < rest.length; j++) {
          var rr = comb(j + 1, cur.concat([j]));
          if (rr) return rr;
        }
        return null;
      }
      return comb(1, []);
    }
    return rec(tiles.slice(), []);
  }
  KP.logic = KP.logic || {};
  KP.logic.numrummy = { STAGES: STAGES, data: data, COLORS: COLORS, isRun: isRun, isSet: isSet, validMeld: validMeld, partition: partition };

  KP.register('numrummy', {
    titleKey: 'g_numrummy',
    stages: STAGES,
    render: function (root, ctx) {
      var sd = data()[ctx.stage] || { tiles: [{ n: 1, c: 0 }, { n: 2, c: 0 }, { n: 3, c: 0 }] };
      var rack = sd.tiles.map(function (t, i) { return { n: t.n, c: t.c, id: i }; });
      var melds = [], sel = {}, over = false;
      var status = KP.h('div', { class: 'statusbar', 'data-nr-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-nr-chip': '1' });
      var meldHost = KP.h('div', { class: 'nrmelds', 'data-nr-melds': '1' });
      var rackHost = KP.h('div', { class: 'nrrack', 'data-nr-rack': '1' });
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-nr-play': '1', onclick: function () { playMeld(); }, text: KP.t('nr_playBtn') }),
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-nr-undo': '1', onclick: function () { undo(); }, text: KP.t('undo') }),
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      var hint = KP.h('p', { class: 'v5hint', text: KP.t('nr_hint') });
      root.appendChild(status); root.appendChild(chip); root.appendChild(meldHost); root.appendChild(rackHost); root.appendChild(hint); root.appendChild(ctrls); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function selectedTiles() { return rack.filter(function (t) { return sel[t.id]; }); }
      function paint() {
        chip.textContent = KP.t('nr_chip', { n: rack.length, m: melds.length });
        if (!over) status.textContent = KP.t('nr_status', { n: rack.length });
        KP.clear(meldHost);
        melds.forEach(function (m, mi) {
          var box = KP.h('div', { class: 'nrmeld', 'data-nr-meld': String(mi) });
          m.forEach(function (t) {
            var played = tileEl(t, false);
            played.disabled = true;
            box.appendChild(played);
          });
          meldHost.appendChild(box);
        });
        KP.clear(rackHost);
        rack.forEach(function (t) {
          var b = tileEl(t, !!sel[t.id]);
          b.setAttribute('data-nr-tile', String(t.id));
          b.setAttribute('aria-pressed', String(!!sel[t.id]));
          b.addEventListener('click', function () { toggle(t.id); });
          rackHost.appendChild(b);
        });
        KP.logic.numrummy.live = { rack: rack, melds: melds, over: over };
      }
      function tileEl(t, isSel) {
        var el = KP.h('button', { type: 'button', class: 'nrtile' + (isSel ? ' is-sel' : ''), 'aria-label': KP.t('nr_tileAria', { n: t.n, c: KP.t('nr_c' + t.c) }) });
        el.setAttribute('data-nr-id', String(t.id));
        el.style.background = COLORS[t.c % 4];
        el.textContent = String(t.n);
        return el;
      }
      function toggle(id) {
        if (over) return;
        if (sel[id]) delete sel[id]; else sel[id] = 1;
        if (KP.sfx) KP.sfx.play('click');
        paint();
      }
      function playMeld() {
        if (over) return;
        var ts = selectedTiles();
        if (!validMeld(ts)) {
          if (KP.sfx) KP.sfx.play('bad');
          status.textContent = KP.t('nr_bad');
          KP.toast(KP.t('nr_bad'));
          return;
        }
        ts.sort(function (a, b) { return a.n - b.n; });
        melds.push(ts);
        rack = rack.filter(function (t) { return !sel[t.id]; });
        sel = {};
        if (KP.sfx) KP.sfx.play('tile');
        if (!rack.length) { win(); return; }
        paint();
      }
      function undo() {
        if (over || !melds.length) return;
        var last = melds.pop();
        rack = rack.concat(last).sort(function (a, b) { return a.id - b.id; });
        if (KP.sfx) KP.sfx.play('flip');
        paint();
      }
      function win() {
        over = true;
        if (KP.sfx) KP.sfx.play('win');
        status.textContent = KP.t('nr_win');
        if (KP.act && KP.act.show) KP.act.show('🔢', KP.t('nr_win'), { sfx: 'win', speak: KP.t('nr_winSpeak') });
        holder.appendChild(ctx.clearStage({ title: KP.t('nr_win'), sub: KP.t('nr_winSub', { m: melds.length }), stars: '★★★' }));
        paint();
      }
      paint();
    }
  });
})();


;/* yacht.js */
/* GAMEOK 5탄(pack2) — 야추 주사위 (5주사위 × 3회 굴리기 · 12족보 AI 대결 · 16단계) 2026-12-21
   2026-12-21 polish — 상아빛 3D 입체 주사위 5개(CSS 3D 큐브 6면)가 컵에서 쏟아져 회전·충돌·착지하는 리얼 모션 + 컵 흔들기·다중 타격음 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var CATS = ['ones', 'twos', 'threes', 'fours', 'fives', 'sixes', 'fourKind', 'fullHouse', 'smallStraight', 'largeStraight', 'yacht', 'chance'];
  var STAGES = [
    { lv: 0 }, { lv: 0 }, { lv: 1 }, { lv: 1 }, { lv: 1 }, { lv: 2 }, { lv: 2 }, { lv: 3 },
    { lv: 3 }, { lv: 4 }, { lv: 4 }, { lv: 5 }, { lv: 5 }, { lv: 6 }, { lv: 6 }, { lv: 7 }
  ];
  var PIPS = ['\u2680', '\u2681', '\u2682', '\u2683', '\u2684', '\u2685'];
  function counts(dice) { var c = [0, 0, 0, 0, 0, 0, 0]; dice.forEach(function (d) { c[d]++; }); return c; }
  function scoreCat(dice, cat) {
    var c = counts(dice), sum = dice.reduce(function (a, b) { return a + b; }, 0), i;
    if (cat === 'chance') return sum;
    if (cat === 'yacht') { for (i = 1; i <= 6; i++) if (c[i] === 5) return 50; return 0; }
    if (cat === 'fourKind') { for (i = 1; i <= 6; i++) if (c[i] >= 4) return sum; return 0; }
    if (cat === 'fullHouse') { var has3 = false, has2 = false; for (i = 1; i <= 6; i++) { if (c[i] === 3) has3 = true; if (c[i] === 2) has2 = true; } return has3 && has2 ? 25 : 0; }
    if (cat === 'smallStraight') {
      if ((c[1] && c[2] && c[3] && c[4]) || (c[2] && c[3] && c[4] && c[5]) || (c[3] && c[4] && c[5] && c[6])) return 30;
      return 0;
    }
    if (cat === 'largeStraight') {
      if ((c[1] && c[2] && c[3] && c[4] && c[5]) || (c[2] && c[3] && c[4] && c[5] && c[6])) return 40;
      return 0;
    }
    var face = { ones: 1, twos: 2, threes: 3, fours: 4, fives: 5, sixes: 6 }[cat];
    return face ? c[face] * face : 0;
  }
  function roll(n, rnd) { var a = []; for (var i = 0; i < n; i++) a.push(1 + Math.floor(rnd() * 6)); return a; }
  /* AI: 남은 족보 중 최고 점수 족보 선택 (lv 낮을수록 실수/무작위) */
  function aiChooseCat(dice, used, lv, rnd) {
    var avail = CATS.filter(function (c) { return !used[c]; });
    if (!avail.length) return null;
    var scored = avail.map(function (c) { return { c: c, s: scoreCat(dice, c) }; });
    scored.sort(function (a, b) { return b.s - a.s; });
    var err = [0.55, 0.42, 0.30, 0.20, 0.14, 0.08, 0.05, 0.03][Math.min(7, Math.max(0, lv))];   
    if (rnd() < err) return scored[Math.floor(rnd() * scored.length)].c;
    return scored[0].c;
  }
  function aiKeeps(dice, lv, rnd) {
    /* 간단 전략: 가장 많은 눈(best) 또는 연속 무리(straight) 유지 */
    if (lv <= 1 && rnd() < 0.5) return dice.map(function () { return false; });
    var c = counts(dice), best = 1, bn = -1;
    for (var i = 1; i <= 6; i++) if (c[i] > bn) { bn = c[i]; best = i; }
    var keep = dice.map(function (d) { return d === best; });
    /* large/small straight 목표가 되면 연속 숫자 우선 */
    var uniq = {}; dice.forEach(function (d) { uniq[d] = 1; });
    var consec = 0, bestc = 0;
    for (var v = 1; v <= 6; v++) { if (uniq[v]) { consec++; if (consec > bestc) bestc = consec; } else consec = 0; }
    if (bestc >= 4) return dice.map(function (d) { return !!uniq[d]; });
    return keep;
  }
  function aiPlayRound(lv, used, rnd) {
    var d = roll(5, rnd), r;
    for (r = 0; r < 2; r++) {
      var kp = aiKeeps(d, lv, rnd);
      d = d.map(function (v, i) { return kp[i] ? v : 1 + Math.floor(rnd() * 6); });
    }
    var cat = aiChooseCat(d, used, lv, rnd);
    return { dice: d, cat: cat, score: cat ? scoreCat(d, cat) : 0 };
  }
  var UPPER = ['ones', 'twos', 'threes', 'fours', 'fives', 'sixes'];
  /* 상단 합계 63 이상이면 보너스 +35 */
  function upperSum(sc) { var t = 0; UPPER.forEach(function (k) { if (sc[k] != null) t += sc[k]; }); return t; }
  function upperBonus(sc) { return upperSum(sc) >= 63 ? 35 : 0; }
  KP.logic = KP.logic || {};
  KP.logic.yacht = { STAGES: STAGES, CATS: CATS, UPPER: UPPER, PIPS: PIPS, counts: counts, scoreCat: scoreCat, roll: roll, aiChooseCat: aiChooseCat, aiKeeps: aiKeeps, aiPlayRound: aiPlayRound, upperSum: upperSum, upperBonus: upperBonus };

  /* 가죽 주사위 컵 */
  function cupSvg() {
    return '<svg viewBox="0 0 80 76" class="yccup__svg" aria-hidden="true">' +
      '<defs><linearGradient id="ycCup" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7E421A"/><stop offset=".42" stop-color="#CB7E3C"/><stop offset=".78" stop-color="#8E4A1E"/><stop offset="1" stop-color="#4E260C"/></linearGradient></defs>' +
      '<ellipse cx="40" cy="67" rx="27" ry="6.5" fill="#000" opacity=".24"/>' +
      '<path d="M18 23 Q40 12 62 23 L56 62 Q40 70 24 62 Z" fill="url(#ycCup)" stroke="#3A1A06" stroke-width="2.6"/>' +
      '<ellipse cx="40" cy="23" rx="22" ry="7" fill="#E8B77A" stroke="#3A1A06" stroke-width="2.2"/>' +
      '<ellipse cx="40" cy="23" rx="16" ry="4.6" fill="#2E1404" opacity=".6"/>' +
      '<path d="M25 56 Q40 64 55 56" fill="none" stroke="#F3D9A6" stroke-width="2" stroke-dasharray="4 4" opacity=".8"/>' +
      '<path d="M26 29 Q24 44 28 57" fill="none" stroke="#FFD9A0" stroke-width="2.2" opacity=".55" stroke-linecap="round"/>' +
      '<circle cx="40" cy="42" r="7" fill="none" stroke="#F6C93A" stroke-width="1.7" opacity=".75"/>' +
      '<circle cx="40" cy="42" r="2.6" fill="#F6C93A" opacity=".75"/>' +
      '</svg>';
  }

  KP.register('yacht', {
    titleKey: 'g_yacht',
    stages: STAGES,
    render: function (root, ctx) {
      var lv = (window.KP.room && KP.room.bigFor && KP.room.bigFor('yacht')) ? 7 : STAGES[ctx.stage].lv;
      var rnd = KP.rng(52300 + ctx.stage * 97 + 11);
      var round = 0, dice = [0, 0, 0, 0, 0], keep = [false, false, false, false, false], rollsLeft = 3;
      var used = {}, myScore = {}, aiScore = {}, myTotal = 0, aiTotal = 0, phase = 'roll', over = false;
      var status = KP.h('div', { class: 'statusbar', 'data-yc-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-yc-chip': '1' });
      var diceRow = KP.h('div', { class: 'ycdice', 'data-yc-dice': '1' });
      var cupEl = KP.h('div', { class: 'yccup', 'data-yc-cup': '1', 'aria-hidden': 'true', html: cupSvg() });
      var diceWrap = KP.h('div', { class: 'ycdicewrap' }, [cupEl, diceRow]);
      var rollBtn = KP.h('button', { class: 'btn btn--primary ycroll', type: 'button', 'data-yc-roll': '1', onclick: function () { doRoll(); } });
      var table = KP.h('div', { class: 'yctable', 'data-yc-table': '1' });
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(diceWrap); root.appendChild(rollBtn); root.appendChild(table); root.appendChild(ctrls); root.appendChild(holder);

      var alive = true, rolling = false, rollTimer = null;
      var rot = [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }];
      var dieEls = [], cubeEls = [];
      ctx.onCleanup(function () { alive = false; over = true; rolling = false; clearTimeout(rollTimer); });

      /* ---------- 상아 3D 주사위 5개 (한 번만 생성) ---------- */
      for (var di = 0; di < 5; di++) {
        (function (i) {
          var b = KP.h('button', { class: 'ycdie is-empty', type: 'button', 'data-yc-die': String(i), 'data-v': '0', 'aria-label': KP.t('yc_dieAria', { n: i + 1, v: '?' }) });
          b.innerHTML = '<span class="die3d">' + (KP.art && KP.art.dieCube ? KP.art.dieCube() : '') + '</span><span class="ycdie__shadow" aria-hidden="true"></span>';
          var cube = b.querySelector('.die3d__cube');
          cube.style.transform = 'rotateX(0deg) rotateY(0deg)';
          b.style.setProperty('--d', (i * 0.06) + 's');
          b.addEventListener('click', function () {
            if (phase === 'roll' && dice[i] && !rolling) { keep[i] = !keep[i]; if (KP.sfx) KP.sfx.play('click'); paint(); }
          });
          dieEls.push(b); cubeEls.push(cube);
          diceRow.appendChild(b);
        })(di);
      }

      function setRot(i, x, y) {
        rot[i].x = x; rot[i].y = y;
        try { cubeEls[i].style.transform = 'rotateX(' + x + 'deg) rotateY(' + y + 'deg)'; } catch (e) {}
      }
      function stopAnim(i) {
        try { var as = cubeEls[i].getAnimations ? cubeEls[i].getAnimations() : []; for (var k = 0; k < as.length; k++) as[k].cancel(); } catch (e) {}
      }

      function paint() {
        chip.textContent = KP.t('yc_chip', { r: Math.min(round + 1, 12), me: myTotal, ai: aiTotal });
        if (!over) status.textContent = phase === 'roll' ? KP.t('yc_statusRoll', { n: rollsLeft }) : (phase === 'pick' ? KP.t('yc_statusPick') : KP.t('yc_statusAi'));
        diceWrap.classList.toggle('is-rolling', rolling);
        diceWrap.setAttribute('data-yc-rolling', rolling ? '1' : '0');
        for (var i = 0; i < 5; i++) {
          var b = dieEls[i], v = dice[i];
          b.classList.toggle('is-keep', keep[i] && !rolling);
          b.classList.toggle('is-rolling', rolling && (rollsLeft === 3 || !keep[i]));
          b.classList.toggle('is-landed', !rolling && !!v);
          b.classList.toggle('is-empty', !v);
          b.classList.remove('is-bounce');
          b.disabled = phase !== 'roll' || !v || rolling;
          b.setAttribute('data-v', String(v));
          b.setAttribute('data-keep', keep[i] ? '1' : '0');
          b.setAttribute('aria-label', KP.t('yc_dieAria', { n: i + 1, v: v || '?' }));
          if (!rolling && v > 0 && KP.art && KP.art.dieRot) {
            var r = KP.art.dieRot(v);
            if (rot[i].x !== r[0] || rot[i].y !== r[1]) { stopAnim(i); setRot(i, r[0], r[1]); }
          }
        }
        rollBtn.textContent = rolling ? KP.t('yc_rollBtn', { n: rollsLeft + 1 }) : (phase === 'roll' ? KP.t('yc_rollBtn', { n: rollsLeft }) : KP.t('yc_rollDone'));
        rollBtn.disabled = over || phase !== 'roll' || rolling;
        KP.clear(table);
        CATS.forEach(function (c) {
          var row = KP.h('div', { class: 'ycrow' + (used[c] ? ' is-used' : '') });
          var label = KP.h('span', { class: 'ycrow__l', text: KP.t('yc_c_' + c) });
          var mine = KP.h('span', { class: 'ycrow__me', 'data-yc-me': c, text: myScore[c] != null ? String(myScore[c]) : '—' });
          var ai = KP.h('span', { class: 'ycrow__ai', 'data-yc-ai': c, text: aiScore[c] != null ? String(aiScore[c]) : '—' });
          row.appendChild(label); row.appendChild(mine); row.appendChild(ai);
          /* 조기 채점 허용: 굴리기가 남아 있어도(굴린 뒤라면) 아무 족보나 고를 수 있다 */
          if (!used[c] && !over && !rolling && dice[0] && (phase === 'pick' || phase === 'roll')) {
            row.classList.add('is-pick');
            row.addEventListener('click', function () { pick(c); });
            var btn = KP.h('button', { class: 'btn btn--ghost ycrow__btn', type: 'button', 'data-yc-cat': c }, KP.t('yc_pickBtn', { s: scoreCat(dice, c) }));
            btn.addEventListener('click', function (ev) { ev.stopPropagation(); pick(c); });
            row.appendChild(btn);
          }
          table.appendChild(row);
          if (c === 'sixes') {
            var bRow = KP.h('div', { class: 'ycrow ycrow--bonus' });
            bRow.appendChild(KP.h('span', { class: 'ycrow__l', text: '🎁 ' + ({ ko: "상단", en: "Upper section", ja: "上段", zh: "上半部", de: "Oberer Block", fr: "Section supérieure", es: "Sección superior" }[KP.lang || "ko"]) + ' ≥ 63 (+35)' }));
            bRow.appendChild(KP.h('span', { class: 'ycrow__me', 'data-yc-bonus': 'me', text: String(upperSum(myScore)) + (upperBonus(myScore) ? ' ✓+35' : '') }));
            bRow.appendChild(KP.h('span', { class: 'ycrow__ai', 'data-yc-bonus': 'ai', text: String(upperSum(aiScore)) + (upperBonus(aiScore) ? ' ✓+35' : '') }));
            table.appendChild(bRow);
          }
        });
        KP.logic.yacht.live = { round: round, dice: dice, keep: keep, rollsLeft: rollsLeft, phase: phase, used: used, myScore: myScore, aiScore: aiScore, myTotal: myTotal, aiTotal: aiTotal, over: over, rolling: rolling };
      }

      function doRoll() {
        if (over || phase !== 'roll' || rollsLeft <= 0 || rolling) return;
        rolling = true;
        rollBtn.disabled = true;
        var firstRoll = rollsLeft === 3;
        var idxs = [];
        for (var i = 0; i < 5; i++) if (firstRoll || !keep[i]) idxs.push(i);
        /* 최종 눈을 미리 정해 두고, 그 면이 앞을 향하는 3D 회전으로 착지시킨다 */
        var finals = {};
        for (var f = 0; f < idxs.length; f++) finals[idxs[f]] = 1 + Math.floor(rnd() * 6);
        if (KP.sfx && KP.sfx.play) KP.sfx.play('cup');
        cupEl.classList.remove('is-shake'); void cupEl.offsetWidth; cupEl.classList.add('is-shake');
        paint();
        for (var k = 0; k < idxs.length; k++) {
          (function (ii, kk) {
            var sx = rot[ii].x, sy = rot[ii].y;
            var base = (KP.art && KP.art.dieRot) ? KP.art.dieRot(finals[ii]) : [0, 0];
            var spinX = 2 + ((ii + kk) % 2), spinY = 2 + ((ii + 2) % 3);
            var ex = base[0] + 360 * spinX, ey = base[1] + 360 * spinY;
            var dx1 = (rnd() * 2 - 1) * 16, dx2 = (rnd() * 2 - 1) * 28;
            var lift = 24 + rnd() * 20;
            var ix = sx + (ex - sx) * 0.34 + 120, iy = sy + (ey - sy) * 0.34 + 150;
            stopAnim(ii);
            cubeEls[ii].style.transform = '';
            var frames = [
              { transform: 'translate3d(0,0,0) rotateX(' + sx + 'deg) rotateY(' + sy + 'deg)', offset: 0 },
              { transform: 'translate3d(' + dx1.toFixed(1) + 'px,' + (-lift).toFixed(1) + 'px,16px) rotateX(' + ix + 'deg) rotateY(' + iy + 'deg)', offset: 0.34 },
              { transform: 'translate3d(' + dx2.toFixed(1) + 'px,' + (-lift * 1.25).toFixed(1) + 'px,22px) rotateX(' + (sx + (ex - sx) * 0.62).toFixed(0) + 'deg) rotateY(' + (sy + (ey - sy) * 0.62).toFixed(0) + 'deg)', offset: 0.6 },
              { transform: 'translate3d(' + (dx2 * 0.45).toFixed(1) + 'px,4px,0) rotateX(' + (sx + (ex - sx) * 0.86).toFixed(0) + 'deg) rotateY(' + (sy + (ey - sy) * 0.86).toFixed(0) + 'deg)', offset: 0.82 },
              { transform: 'translate3d(' + (dx2 * 0.22).toFixed(1) + 'px,-9px,4px) rotateX(' + (ex - 10).toFixed(0) + 'deg) rotateY(' + (ey - 6).toFixed(0) + 'deg)', offset: 0.92 },
              { transform: 'translate3d(0,0,0) rotateX(' + ex + 'deg) rotateY(' + ey + 'deg)', offset: 1 }
            ];
            var dur = 600 + kk * 34;
            var anim = null;
            try { anim = cubeEls[ii].animate(frames, { duration: dur, delay: kk * 28, easing: 'cubic-bezier(.26,.58,.36,1)', fill: 'forwards' }); } catch (e) {}
            if (anim) anim.onfinish = function () { try { anim.cancel(); } catch (e1) {} try { cubeEls[ii].style.transform = 'rotateX(' + base[0] + 'deg) rotateY(' + base[1] + 'deg)'; } catch (e2) {} };
            /* 착지 타이밍에 맞춘 타격음 — 톡톡톡 */
            setTimeout(function () { if (alive && KP.sfx && KP.sfx.play) KP.sfx.play('diceLand'); }, dur + kk * 28 - 90);
          })(idxs[k], k);
        }
        var total = 660 + idxs.length * 32;
        rollTimer = setTimeout(function () {
          if (!alive || over) return;
          rolling = false;
          for (var i2 = 0; i2 < 5; i2++) if (firstRoll || !keep[i2]) dice[i2] = finals[i2];
          rollsLeft--;
          if (KP.sfx && KP.sfx.play) KP.sfx.play('dice');
          if (rollsLeft === 0) phase = 'pick';
          cupEl.classList.remove('is-shake');
          paint();
          /* 착지 반동 */
          var landed = diceRow.querySelectorAll('.ycdie.is-landed');
          for (var j = 0; j < landed.length; j++) landed[j].classList.add('is-bounce');
          setTimeout(function () { var bs2 = diceRow.querySelectorAll('.ycdie'); for (var q = 0; q < bs2.length; q++) bs2[q].classList.remove('is-bounce'); }, 520);
        }, total);
      }
      function pick(cat) {
        if (over || (phase !== 'pick' && phase !== 'roll') || used[cat] || rolling || !dice[0]) return;
        var s = scoreCat(dice, cat);
        var b0 = upperBonus(myScore);
        used[cat] = 1; myScore[cat] = s; myTotal += s + (upperBonus(myScore) - b0);
        if (upperBonus(myScore) > b0) { try { if (KP.act && KP.act.show) KP.act.show('🎁', ({ ko: "상단", en: "Upper section", ja: "上段", zh: "上半部", de: "Oberer Block", fr: "Section supérieure", es: "Sección superior" }[KP.lang || "ko"]) + ' +35!', { ms: 1100 }); } catch (e) {} }
        if (KP.sfx && KP.sfx.play) KP.sfx.play(s >= 20 ? 'gogo' : 'ok');
        if (s > 0 && KP.act && KP.act.show) KP.act.show('🎲', '+' + s, { ms: 800 });
        phase = 'ai'; paint();
        setTimeout(function () {
          if (over || !alive) return;
          var aiUsed = {}; CATS.forEach(function (c) { if (aiScore[c] != null) aiUsed[c] = 1; });
          var r = aiPlayRound(lv, aiUsed, rnd);
          if (r.cat) { var ab0 = upperBonus(aiScore); aiScore[r.cat] = r.score; aiTotal += r.score + (upperBonus(aiScore) - ab0); }
          round++;
          if (round >= 12) { finish(); return; }
          dice = [0, 0, 0, 0, 0]; keep = [false, false, false, false, false]; rollsLeft = 3; phase = 'roll';
          for (var z = 0; z < 5; z++) stopAnim(z);
          paint();
        }, 760);
      }
      function finish() {
        over = true; phase = 'done'; paint();
        if (myTotal > aiTotal) {
          status.textContent = KP.t('yc_win');
          if (KP.act && KP.act.show) KP.act.show('🎲', KP.t('yc_win'), { sfx: 'win', speak: KP.t('yc_winSpeak') });
          holder.appendChild(ctx.clearStage({ title: KP.t('yc_win'), sub: KP.t('yc_winSub', { me: myTotal, ai: aiTotal }), stars: '★★★' }));
        } else if (myTotal === aiTotal) {
          status.textContent = KP.t('drawTitle');
          holder.appendChild(ctx.draw({ title: KP.t('drawTitle'), sub: KP.t('yc_drawSub', { me: myTotal, ai: aiTotal }) }));
        } else {
          status.textContent = KP.t('loseTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('yc_loseSub', { me: myTotal, ai: aiTotal }) }));
        }
      }
      paint();
    }
  });
})();


;/* bingo.js */
/* GAMEOK 5탄(pack2) — 빙고 전략 5×5 (번호를 하나씩 불러 내 판·상대 판에 함께 표시 · AI 빙고 대결 · 15단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = [
    { lv: 0 }, { lv: 0 }, { lv: 1 }, { lv: 1 }, { lv: 2 }, { lv: 2 }, { lv: 3 }, { lv: 3 },
    { lv: 4 }, { lv: 4 }, { lv: 5 }, { lv: 5 }, { lv: 6 }, { lv: 7 }, { lv: 7 }
  ];
  function makeCards(rnd) {
    var a = [], b = [];
    for (var i = 1; i <= 25; i++) { a.push(i); b.push(i); }
    KP.shuffle(a, rnd); KP.shuffle(b, rnd);
    return { mine: a, ai: b };
  }
  function lineMasks() {
    var L = [];
    for (var r = 0; r < 5; r++) { var row = []; for (var c = 0; c < 5; c++) row.push(r * 5 + c); L.push({ cells: row }); }
    for (var c2 = 0; c2 < 5; c2++) { var col = []; for (var r2 = 0; r2 < 5; r2++) col.push(r2 * 5 + c2); L.push({ cells: col }); }
    var d1 = [], d2 = [];
    for (var k = 0; k < 5; k++) { d1.push(k * 5 + k); d2.push(k * 5 + (4 - k)); }
    L.push({ cells: d1 }); L.push({ cells: d2 });
    return L;
  }
  var LINES = lineMasks();
  function markedIdx(card, marked) { var out = []; for (var i = 0; i < 25; i++) if (marked[card[i]]) out.push(i); return out; }
  function hasLine(card, marked) {
    for (var li = 0; li < LINES.length; li++) {
      var cells = LINES[li].cells, ok = true;
      for (var k = 0; k < 5; k++) if (!marked[card[cells[k]]]) { ok = false; break; }
      if (ok) return LINES[li];
    }
    return null;
  }
  function lineCount(card, marked) {
    var n = 0;
    for (var li = 0; li < LINES.length; li++) {
      var ok = true;
      for (var k = 0; k < 5; k++) if (!marked[card[LINES[li].cells[k]]]) { ok = false; break; }
      if (ok) n++;
    }
    return n;
  }
  /* 한 수 앞(4칸 완성) 라인의 빈 번호 목록 */
  function winningNumbers(card, marked) {
    var out = {};
    for (var li = 0; li < LINES.length; li++) {
      var miss = null, cnt = 0;
      for (var k = 0; k < 5; k++) {
        var idx = LINES[li].cells[k], num = card[idx];
        if (!marked[num]) { cnt++; miss = num; }
      }
      if (cnt === 1) out[miss] = 1;
    }
    return Object.keys(out).map(Number);
  }
  function scoreNum(card, marked, num) {
    var mn = marked[num]; marked[num] = 1;
    var s = lineCount(card, marked) * 100;
    for (var li = 0; li < LINES.length; li++) {
      var cnt = 0, ok = true;
      for (var k = 0; k < 5; k++) {
        var idx = LINES[li].cells[k];
        if (marked[card[idx]]) cnt++; else ok = false;
      }
      if (cnt === 4) s += 12; else if (cnt === 3) s += 3; else if (cnt === 2) s += 1;
    }
    marked[num] = mn;
    return s;
  }
  function aiPick(cards, marked, lv, rnd) {
    var rr = rnd || Math.random;
    var avail = []; for (var n = 1; n <= 25; n++) if (!marked[n]) avail.push(n);
    if (!avail.length) return null;
    var win = winningNumbers(cards.ai, marked);
    if (win.length) return win[0]; /* 내가 이 번호를 부르면 내 빙고 완성 → 승리 */
    var risk = {}; winningNumbers(cards.mine, marked).forEach(function (x) { risk[x] = 1; });
    /* 상대 빙고를 완성시켜 주는 번호는 피한다 (상대가 1수 앞일 때) */
    var safe = avail.filter(function (x) { return !risk[x]; });
    if (!safe.length) return avail[0]; /* 피할 수 없음 */
    if (lv === 0 && rr() < 0.35) return safe[Math.floor(rr() * safe.length)];
    if (lv === 0) { var s0 = safe.slice(); s0.sort(function (a, b) { return scoreNum(cards.ai, marked, b) - scoreNum(cards.ai, marked, a); }); return s0[Math.floor(rr() * Math.min(3, s0.length))]; }
    var scored = safe.map(function (x) { return { x: x, s: scoreNum(cards.ai, marked, x) - scoreNum(cards.mine, marked, x) * 0.35 + (rr() - 0.5) * (lv <= 2 ? 12 : 0) }; });
    scored.sort(function (a, b) { return b.s - a.s; });
    var k = lv <= 1 ? 2 : 1;
    return scored[Math.min(scored.length - 1, Math.floor(rr() * k))].x;
  }
  KP.logic = KP.logic || {};
  KP.logic.bingo = { STAGES: STAGES, LINES: LINES, makeCards: makeCards, hasLine: hasLine, lineCount: lineCount, winningNumbers: winningNumbers, scoreNum: scoreNum, aiPick: aiPick };

  KP.register('bingo', {
    titleKey: 'g_bingo',
    stages: STAGES,
    render: function (root, ctx) {
      var lv = STAGES[ctx.stage].lv;
      var rnd = KP.rng(61900 + ctx.stage * 37 + 5);
      var cards = makeCards(rnd);
      var marked = {}, turn = 1, over = false, calls = 0;
      var status = KP.h('div', { class: 'statusbar', 'data-bg-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-bg-chip': '1' });
      var mineHost = KP.h('div', { class: 'bggrid', 'data-bg-mine': '1' });
      var aiLabel = KP.h('div', { class: 'bglabel', text: KP.t('bg_aiCard') });
      var aiHost = KP.h('div', { class: 'bggrid bggrid--ai', 'data-bg-ai': '1' });
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(KP.h('div', { class: 'bglabel', text: KP.t('bg_myCard') })); root.appendChild(mineHost);
      root.appendChild(aiLabel); root.appendChild(aiHost); root.appendChild(ctrls); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() {
        chip.textContent = KP.t('bg_chip', { c: calls, l: lineCount(cards.mine, marked), a: lineCount(cards.ai, marked) });
        if (!over && turn === 1) status.textContent = KP.t('bg_status');
        if (over) return;
        function fill(host, card, clickable) {
          KP.clear(host);
          for (var i = 0; i < 25; i++) {
            var num = card[i], isM = !!marked[num];
            var b = KP.h('button', { type: 'button', class: 'bgcell' + (isM ? ' is-marked' : ''), 'data-bg-num': String(num), 'data-bg-idx': String(i), 'aria-label': KP.t('bg_cellAria', { n: num }) }, String(num));
            if (clickable) {
              b.disabled = isM || over || turn !== 1;
              b.addEventListener('click', (function (nn) { return function () { playerPick(nn); }; })(num));
            } else b.disabled = true;
            host.appendChild(b);
          }
        }
        fill(mineHost, cards.mine, true);
        fill(aiHost, cards.ai, false);
        KP.logic.bingo.live = { cards: cards, marked: marked, turn: turn, over: over, calls: calls };
      }
      function playerPick(num) {
        if (over || turn !== 1 || marked[num]) return;
        marked[num] = 1; calls++;
        if (KP.sfx) KP.sfx.play('tile');
        var ml = hasLine(cards.mine, marked);
        if (ml) { markLine(mineHost, cards.mine, ml); finish('win'); return; }
        var al = hasLine(cards.ai, marked);
        if (al) { markLine(aiHost, cards.ai, al); finish('lose'); return; }
        turn = 2; paint();
        status.textContent = KP.t('aiThinking');
        setTimeout(function () {
          if (over) return;
          var pick = aiPick(cards, marked, lv, rnd);
          if (pick == null) { finish('draw'); return; }
          marked[pick] = 1; calls++;
          if (KP.sfx) KP.sfx.play('tile');
          var al2 = hasLine(cards.ai, marked);
          if (al2) { markLine(aiHost, cards.ai, al2); finish('lose'); return; }
          var ml2 = hasLine(cards.mine, marked);
          if (ml2) { markLine(mineHost, cards.mine, ml2); finish('win'); return; }
          turn = 1; paint();
        }, 700);
      }
      function markLine(host, card, line) {
        var set = {}; line.cells.forEach(function (ci) { set[card[ci]] = 1; });
        var els = host.querySelectorAll('.bgcell');
        for (var i = 0; i < els.length; i++) if (set[Number(els[i].getAttribute('data-bg-num'))]) els[i].classList.add('is-line');
      }
      function finish(w) {
        over = true; turn = 0; paint();
        if (w === 'win') {
          status.textContent = KP.t('bg_win');
          if (KP.act && KP.act.show) KP.act.show('🎯', KP.t('bg_win'), { sfx: 'win', speak: KP.t('bg_winSpeak') });
          holder.appendChild(ctx.clearStage({ title: KP.t('bg_win'), sub: KP.t('bg_winSub', { c: calls }), stars: '★★★' }));
        } else if (w === 'lose') {
          status.textContent = KP.t('loseTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('bg_loseSub', { c: calls }) }));
        } else {
          status.textContent = KP.t('drawTitle');
          holder.appendChild(ctx.draw({ title: KP.t('drawTitle') }));
        }
      }
      paint();
    }
  });
})();


;/* sudokux.js */
/* GAMEOK 5탄(pack2) — 스도쿠 X (대각선 스도쿠 · 4×4 → 9×9 · 유일해 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = [];
  for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function data() { return (KP.data && KP.data.sudokuX && KP.data.sudokuX.stages) || []; }
  function isDiag(idx, s) { var r = Math.floor(idx / s), c = idx % s; return r === c || r + c === s - 1; }
  function conflicts(val, s, br, bc) {
    var bad = {};
    for (var i = 0; i < s * s; i++) {
      if (!val[i]) continue;
      var r = Math.floor(i / s), c = i % s;
      for (var j = i + 1; j < s * s; j++) {
        if (val[j] !== val[i]) continue;
        var r2 = Math.floor(j / s), c2 = j % s;
        var sameBox = Math.floor(r / br) === Math.floor(r2 / br) && Math.floor(c / bc) === Math.floor(c2 / bc);
        var sameDiag = isDiag(i, s) && isDiag(j, s) && ((r === c && r2 === c2) || (r + c === s - 1 && r2 + c2 === s - 1));
        if (r === r2 || c === c2 || sameBox || sameDiag) { bad[i] = 1; bad[j] = 1; }
      }
    }
    return bad;
  }
  KP.logic = KP.logic || {};
  KP.logic.sudokuX = { STAGES: STAGES, data: data, isDiag: isDiag, conflicts: conflicts };

  KP.register('sudokux', {
    titleKey: 'g_sudokux',
    stages: STAGES,
    render: function (root, ctx) {
      var sd = data()[ctx.stage];
      if (!sd) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var s = sd.s, br = sd.br, bc = sd.bc;
      var val = sd.puzzle.slice(), fixed = sd.puzzle.map(function (v) { return !!v; });
      var sel = -1, solved = false;
      var status = KP.h('div', { class: 'statusbar', 'data-sx-status': '1', 'aria-live': 'polite', text: KP.t('sx_prompt', { s: s }) });
      var gridEl = KP.h('div', { class: 'sudgrid sxgrid', 'data-sx-grid': '1' });
      gridEl.style.gridTemplateColumns = 'repeat(' + s + ', 1fr)';
      gridEl.style.gridTemplateRows = 'repeat(' + s + ', 1fr)';
      var cells = [];
      for (var r = 0; r < s; r++) for (var c = 0; c < s; c++) {
        var idx = r * s + c, cls = 'sudcell';
        if ((c + 1) % bc === 0 && c !== s - 1) cls += ' br';
        if ((r + 1) % br === 0 && r !== s - 1) cls += ' bb';
        if (c === s - 1) cls += ' br-last';
        if (r === s - 1) cls += ' bb-last';
        if (isDiag(idx, s)) cls += ' sx-diag';
        var b = KP.h('button', { class: cls, type: 'button', 'data-idx': String(idx) }, '');
        b.addEventListener('click', (function (ii) { return function () { onCell(ii); }; })(idx));
        gridEl.appendChild(b); cells.push(b);
      }
      var numRow = KP.h('div', { class: 'numrow' });
      for (var d = 1; d <= s; d++) {
        (function (dd) {
          numRow.appendChild(KP.h('button', { class: 'numbtn', type: 'button', 'data-num': String(dd), onclick: function () { input(dd); } }, '' + dd));
        })(d);
      }
      numRow.appendChild(KP.h('button', { class: 'numbtn numbtn--erase', type: 'button', 'data-num': '0', onclick: function () { input(0); } }, KP.t('erase')));
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-hint': '1', onclick: hint }, KP.t('hint')),
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); } }, KP.t('again'))
      ]);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(gridEl); root.appendChild(numRow); root.appendChild(ctrls); root.appendChild(holder);
      paint();

      function paint() {
        var bad = conflicts(val, s, br, bc);
        for (var i = 0; i < s * s; i++) {
          var b = cells[i];
          b.textContent = val[i] ? String(val[i]) : '';
          b.classList.toggle('is-given', fixed[i]);
          b.classList.toggle('is-sel', i === sel);
          b.classList.toggle('is-bad', !!bad[i]);
        }
        KP.logic.sudokuX.live = { val: val, sol: sd.sol, s: s, sel: sel, solved: solved };
      }
      function onCell(idx) { if (solved) return; sel = idx; if (KP.sfx) KP.sfx.play('click'); paint(); }
      function input(d) {
        if (solved) return;
        if (sel < 0 || fixed[sel]) { status.textContent = KP.t('sudPick'); return; }
        val[sel] = d; if (KP.sfx) KP.sfx.play('tile'); paint(); checkDone();
      }
      function checkDone() {
        for (var i = 0; i < s * s; i++) if (val[i] !== sd.sol[i]) return;
        solved = true;
        status.textContent = KP.t('sx_win');
        if (KP.sfx) KP.sfx.play('win');
        if (KP.act && KP.act.show) KP.act.show('✖️', KP.t('sx_win'), { sfx: 'win', speak: KP.t('sx_winSpeak') });
        holder.appendChild(ctx.clearStage({ title: KP.t('sx_win'), sub: KP.t('sx_winSub', { s: s }), stars: '★★★' }));
      }
      function hint() {
        if (solved) return;
        var target = (sel >= 0 && !fixed[sel] && val[sel] !== sd.sol[sel]) ? sel : -1;
        if (target < 0) { for (var i = 0; i < s * s; i++) if (val[i] !== sd.sol[i]) { target = i; break; } }
        if (target < 0) return;
        val[target] = sd.sol[target]; fixed[target] = true; sel = target;
        if (KP.sfx) KP.sfx.play('gogo');
        paint(); checkDone();
      }
    }
  });
})();


;/* wordscramble.js */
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


;/* maze.js */
/* GAMEOK 5탄(pack2) — 미로 탈출 + 열쇠 찾기 (Maze Runner · 7×7 → 15×15 · BFS 최단경로 보장 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = [
    { n: 7, k: 1 }, { n: 7, k: 1 }, { n: 7, k: 1 }, { n: 7, k: 1 },
    { n: 9, k: 1 }, { n: 9, k: 1 }, { n: 9, k: 1 }, { n: 9, k: 1 }, { n: 9, k: 1 }, { n: 9, k: 1 },
    { n: 11, k: 1 }, { n: 11, k: 1 }, { n: 11, k: 2 }, { n: 11, k: 2 }, { n: 13, k: 2 }, { n: 15, k: 2 }
  ];
  var DIRS = { N: [-1, 0], E: [0, 1], S: [1, 0], W: [0, -1] };
  var OPP = { N: 'S', S: 'N', E: 'W', W: 'E' };
  function gen(n, seed) {
    var rnd = KP.rng((seed || 1) >>> 0);
    var cells = [];
    for (var i = 0; i < n * n; i++) cells.push({ N: 1, E: 1, S: 1, W: 1 });
    var vis = new Array(n * n), stack = [[0, 0]];
    vis[0] = 1;
    while (stack.length) {
      var cur = stack[stack.length - 1], r = cur[0], c = cur[1];
      var nb = [];
      for (var dk in DIRS) {
        var dr = DIRS[dk][0], dc = DIRS[dk][1], rr = r + dr, cc = c + dc;
        if (rr >= 0 && rr < n && cc >= 0 && cc < n && !vis[rr * n + cc]) nb.push([dk, rr, cc]);
      }
      if (!nb.length) { stack.pop(); continue; }
      var pick = nb[Math.floor(rnd() * nb.length)];
      var dir = pick[0], r2 = pick[1], c2 = pick[2];
      cells[r * n + c][dir] = 0;
      cells[r2 * n + c2][OPP[dir]] = 0;
      vis[r2 * n + c2] = 1; stack.push([r2, c2]);
    }
    return cells;
  }
  function bfs(cells, n, start, blocked) {
    var dist = new Array(n * n); for (var i = 0; i < n * n; i++) dist[i] = -1;
    var q = [start]; dist[start] = 0;
    for (var qi = 0; qi < q.length; qi++) {
      var idx = q[qi], r = Math.floor(idx / n), c = idx % n;
      for (var dk in DIRS) {
        if (cells[idx][dk]) continue;
        var rr = r + DIRS[dk][0], cc = c + DIRS[dk][1], ni = rr * n + cc;
        if (rr < 0 || rr >= n || cc < 0 || cc >= n) continue;
        if (ni !== blocked && dist[ni] < 0) { dist[ni] = dist[idx] + 1; q.push(ni); }
      }
    }
    return dist;
  }
  function placeKeys(cells, n, k, seed) {
    var rnd = KP.rng((seed || 1) >>> 0);
    var dist = bfs(cells, n, 0), cands = [];
    for (var i = 1; i < n * n - 1; i++) if (dist[i] >= 3) cands.push(i);
    KP.shuffle(cands, rnd);
    var beforeUnlock = bfs(cells, n, 0, n * n - 1);
    cands = cands.filter(function (cell) { return beforeUnlock[cell] >= 0; });
    return cands.slice(0, Math.min(k, cands.length));
  }
  function canMove(cells, n, pos, dir) {
    var r = Math.floor(pos / n), c = pos % n;
    if (cells[pos][dir]) return false;
    var rr = r + DIRS[dir][0], cc = c + DIRS[dir][1];
    return rr >= 0 && rr < n && cc >= 0 && cc < n;
  }
  KP.logic = KP.logic || {};
  KP.logic.maze = { STAGES: STAGES, DIRS: DIRS, OPP: OPP, gen: gen, bfs: bfs, placeKeys: placeKeys, canMove: canMove };

  KP.register('maze', {
    titleKey: 'g_maze',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], n = cfg.n, seed = 39000 + ctx.stage * 173 + 7;
      var cells = gen(n, seed), keys = placeKeys(cells, n, cfg.k, seed + 99);
      var pos = 0, keysLeft = keys.length, moves = 0, over = false;
      var status = KP.h('div', { class: 'statusbar', 'data-mz-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-mz-chip': '1' });
      var grid = KP.h('div', { class: 'mzgrid', 'data-mz-grid': '1' });
      grid.style.gridTemplateColumns = 'repeat(' + n + ', 1fr)';
      var cellEls = [];
      for (var i = 0; i < n * n; i++) {
        var el = KP.h('div', { class: 'mzcell', 'data-mz-cell': String(i) });
        grid.appendChild(el); cellEls.push(el);
      }
      var pad = KP.h('div', { class: 'mzpad' }, [
        KP.h('button', { class: 'btn btn--ghost mzbtn', type: 'button', 'data-mz-dir': 'N', onclick: function () { step('N'); }, 'aria-label': KP.t('mz_up') }, '⬆'),
        KP.h('button', { class: 'btn btn--ghost mzbtn', type: 'button', 'data-mz-dir': 'W', onclick: function () { step('W'); }, 'aria-label': KP.t('mz_left') }, '⬅'),
        KP.h('button', { class: 'btn btn--ghost mzbtn', type: 'button', 'data-mz-dir': 'S', onclick: function () { step('S'); }, 'aria-label': KP.t('mz_down') }, '⬇'),
        KP.h('button', { class: 'btn btn--ghost mzbtn', type: 'button', 'data-mz-dir': 'E', onclick: function () { step('E'); }, 'aria-label': KP.t('mz_right') }, '➡')
      ]);
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(grid); root.appendChild(pad); root.appendChild(ctrls); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; try { document.removeEventListener('keydown', onKey); } catch (e) {} });

      function paint() {
        chip.textContent = KP.t('mz_chip', { k: keysLeft, m: moves });
        if (!over) status.textContent = KP.t('mz_status', { k: keysLeft, n: n });
        for (var i = 0; i < n * n; i++) {
          var c = cells[i], e = cellEls[i];
          e.className = 'mzcell' + (c.N ? ' w-n' : '') + (c.E ? ' w-e' : '') + (c.S ? ' w-s' : '') + (c.W ? ' w-w' : '');
          var txt = '';
          if (keys.indexOf(i) >= 0) txt = '🔑';
          if (i === n * n - 1) txt = keysLeft > 0 ? '🚪' : '🏁';
          if (i === pos) txt = '🧭';
          e.textContent = txt;
          e.classList.toggle('is-key', keys.indexOf(i) >= 0);
          e.classList.toggle('is-exit', i === n * n - 1);
          e.classList.toggle('is-door-locked', i === n * n - 1 && keysLeft > 0);
          e.classList.toggle('is-here', i === pos);
        }
        KP.logic.maze.live = { pos: pos, keys: keys.slice(), keysLeft: keysLeft, n: n, moves: moves, cells: cells, over: over };
      }
      function step(dir) {
        if (over) return;
        if (!canMove(cells, n, pos, dir)) { if (KP.sfx) KP.sfx.play('bad'); return; }
        var rr = Math.floor(pos / n) + DIRS[dir][0], cc = (pos % n) + DIRS[dir][1], ni = rr * n + cc;
        if (ni === n * n - 1 && keysLeft > 0) {
          if (KP.sfx) KP.sfx.play('bad');
          status.textContent = KP.t('mz_locked');
          KP.toast(KP.t('mz_locked'));
          return;
        }
        pos = ni; moves++;
        if (KP.sfx) KP.sfx.play('click');
        var ki = keys.indexOf(pos);
        if (ki >= 0) {
          keys.splice(ki, 1); keysLeft--;
          if (KP.sfx) KP.sfx.play('gogo');
          if (keysLeft > 0) status.textContent = KP.t('mz_keyGot', { k: keysLeft });
          else { status.textContent = KP.t('mz_doorOpen'); KP.act.show('🔑', KP.t('mz_doorOpen'), { sfx: 'stop', speak: KP.t('mz_doorOpenSpeak'), ms: 900 }); }
        }
        if (pos === n * n - 1 && keysLeft === 0) { win(); return; }
        paint();
      }
      function win() {
        over = true;
        if (KP.sfx) KP.sfx.play('win');
        status.textContent = KP.t('mz_win');
        if (KP.act && KP.act.show) KP.act.show('🧭', KP.t('mz_win'), { sfx: 'win', speak: KP.t('mz_winSpeak') });
        holder.appendChild(ctx.clearStage({ title: KP.t('mz_win'), sub: KP.t('mz_winSub', { n: n, m: moves }), stars: '★★★' }));
        paint();
      }
      function onKey(ev) {
        if (!document.body.classList.contains('playing')) return;
        var map = { ArrowUp: 'N', ArrowDown: 'S', ArrowLeft: 'W', ArrowRight: 'E' };
        if (map[ev.key]) { ev.preventDefault(); step(map[ev.key]); }
      }
      try { document.addEventListener('keydown', onKey); } catch (e) {}
      paint();
    }
  });
})();


;/* v6util.js */
/* GAMEOK v6(pack3) — 신규 50종 공용 헬퍼 (스테이지·상태표·버튼·결과) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  function stages(n) { var a = []; for (var i = 0; i < n; i++) a.push({ n: i }); return a; }
  function el(tag, attrs, kids) { return KP.h(tag, attrs || {}, kids); }
  function statusBar(text, attr) { var o = { class: 'statusbar v6status', 'aria-live': 'polite', text: text }; if (attr) o[attr] = '1'; return KP.h('div', o); }
  function chip(text, attr) { var o = { class: 'v5chip v6chip' }; if (attr) o[attr] = '1'; return KP.h('div', o, text); }
  function btn(text, cls, ds, fn) {
    var o = { class: 'btn ' + (cls || 'btn--ghost'), type: 'button', onclick: fn };
    if (ds) for (var k in ds) o[k] = ds[k];
    o.text = text; return KP.h('button', o);
  }
  function msgEl() { return KP.h('div', { class: 'v6msg', 'aria-live': 'polite' }); }
  function setMsg(el, text, bad) { if (!el) return; el.textContent = text || ''; el.className = 'v6msg' + (bad ? ' is-bad' : ''); }
  function sfx(name) { try { if (KP.sfx) KP.sfx.play(name); } catch (e) {} }
  function act(emoji, text, opts) { try { if (KP.act && KP.act.show) KP.act.show(emoji, text, opts || {}); } catch (e) {} }
  function speak(text) { try { if (KP.sfx && KP.sfx.speak) KP.sfx.speak(text); } catch (e) {} }
  function win(holder, ctx, opts) {
    opts = opts || {};
    var title = typeof opts.title === 'string' ? opts.title : KP.t(opts.title || 'v6_win', opts.vars || null);
    var sub = opts.subKey ? KP.t(opts.subKey, opts.vars || null) : (opts.sub || '');
    if (KP.sfx) sfx('win');
    if (opts.speak) { speak(opts.speak); act(opts.emoji || '🎉', title, { sfx: 'win', speak: opts.speak, ms: 1100 }); }
    else act(opts.emoji || '🎉', title, { sfx: 'win', ms: 900 });
    var box = ctx.clearStage({ title: title, sub: sub, stars: opts.stars || '★★★' });
    if (holder) holder.appendChild(box);
    return box;
  }
  function lose(holder, ctx, opts) {
    opts = opts || {};
    var title = typeof opts.title === 'string' ? opts.title : KP.t(opts.title || 'v6_loseTitle', opts.vars || null);
    var sub = opts.subKey ? KP.t(opts.subKey, opts.vars || null) : (opts.sub || '');
    var box = ctx.loseStage({ title: title, sub: sub });
    if (holder) holder.appendChild(box);
    return box;
  }
  function fmt(tpl, vars) { return KP.t(tpl, vars || null); }
  function rndInt(n) { return Math.floor(Math.random() * n); }
  function shuffleArr(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  KP.v6 = { stages: stages, el: el, status: statusBar, chip: chip, btn: btn, msg: msgEl, setMsg: setMsg, sfx: sfx, act: act, speak: speak,
    win: win, lose: lose, fmt: fmt, rndInt: rndInt, shuffle: shuffleArr,
    toast: function (m) { try { if (KP.toast) KP.toast(m); } catch (e) {} } };
})();


;/* seotda.t5.js */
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


;/* poker5.t5.js */
/* GAMEOK v6(pack3) — 5장 드로우 포커 (카드 교환 · 족보 점수제 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  /* 2026-12-22 Wave 2 — 피아 방향성 콜아웃(나=아래 · 상대=위) */
  function vc(who, key, extra, opts) { try { if (KP.voice && KP.voice.game) return KP.voice.game(who, key, extra, opts); } catch (e) {} return false; }
  var ROUNDS = [3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6];
  var AI_LV = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
  var STAGES = [];
  for (var i = 0; i < 16; i++) STAGES.push({ rounds: ROUNDS[i], lv: AI_LV[i] });
  var SUITS = ['♠', '♥', '♦', '♣'];
  var RNAMES = ['', '', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

  function makeDeck(rnd) {
    var d = [];
    for (var s = 0; s < 4; s++) for (var r = 2; r <= 14; r++) d.push({ s: s, r: r });
    return KP.shuffle(d, rnd);
  }
  function sortHand(h) { return h.slice().sort(function (a, b) { return b.r - a.r || a.s - b.s; }); }
  function evalHand(cards) {
    var c = sortHand(cards).map(function (x) { return x.r; });
    var counts = {}; c.forEach(function (r) { counts[r] = (counts[r] || 0) + 1; });
    var vals = Object.keys(counts).map(Number).sort(function (a, b) { return counts[b] - counts[a] || b - a; });
    var flush = cards.every(function (x) { return x.s === cards[0].s; });
    var uniq = c.filter(function (v, i, a) { return i === 0 || v !== a[i - 1]; });
    var straight = false, high = 0;
    if (uniq.length === 5) {
      if (uniq[0] - uniq[4] === 4) { straight = true; high = uniq[0]; }
      if (uniq[0] === 14 && uniq[1] === 5 && uniq[4] === 2) { straight = true; high = 5; }
    }
    var shape = vals.map(function (v) { return counts[v]; }).join('');
    var cat = 0, tie = vals.slice();
    if (straight && flush) { cat = high === 14 ? 9 : 8; tie = [high]; }
    else if (shape === '41') { cat = 7; }
    else if (shape === '32') { cat = 6; }
    else if (flush) { cat = 5; }
    else if (straight) { cat = 4; tie = [high]; }
    else if (shape === '311') { cat = 3; }
    else if (shape === '221') { cat = 2; }
    else if (shape === '2111') { cat = 1; }
    else { cat = 0; }
    /* 2026-12-23 fix: tie(=vals)는 이미 [그룹 랭크 내림차순 → 키커 내림차순]으로 정렬돼 있어
       15진 가중치 사전식 합산만으로 충분하다. 키커를 다시 더하던 블록을 제거(이중 가산으로 순위 역전). */
    var score = cat * 1000000;
    for (var i = 0; i < 5; i++) score += (tie[i] || 0) * Math.pow(15, 4 - i);
    return { cat: cat, score: score, name: KP.t('pk_h' + cat) };
  }
  /* 남은 47장 덱에서 교체 EV를 계산해 가장 좋은 keep 부분집합(32개)을 고른다.
     스트레이트·플러시 드로우까지 인식. 저난이도(lv<=4)만 가끔 무작위 버리기. */
  function bestKeepByEV(hand, step3, rnd) {
    var used = {}, i;
    hand.forEach(function (c) { used[c.s + ':' + c.r] = 1; });
    var deck = [];
    for (var s = 0; s < 4; s++) for (var r = 2; r <= 14; r++) if (!used[s + ':' + r]) deck.push({ s: s, r: r });
    var bestDrop = null, bestEv = -1, secondDrop = null, secondEv = -1;
    for (var mask = 0; mask < 32; mask++) {
      var keep = [], drop = [];
      for (i = 0; i < 5; i++) { if (mask & (1 << i)) keep.push(i); else drop.push(i); }
      if (drop.length > 3 || keep.length === 0) continue;
      var kept = keep.map(function (x) { return hand[x]; });
      var ev = 0, n = 0, a, b2, c2;
      if (drop.length === 0) { ev = evalHand(hand).score; n = 1; }
      else if (drop.length === 1) {
        for (a = 0; a < deck.length; a++) { ev += evalHand(kept.concat([deck[a]])).score; n++; }
      } else if (drop.length === 2) {
        for (a = 0; a < deck.length; a++) for (b2 = a + 1; b2 < deck.length; b2++) {
          ev += evalHand(kept.concat([deck[a], deck[b2]])).score; n++;
        }
      } else {
        /* 3장 교체는 표본 간격으로 근사(성능) */
        var stp = step3 || 5;
        for (a = 0; a < deck.length; a += stp) for (b2 = a + 1; b2 < deck.length; b2 += stp) for (c2 = b2 + 1; c2 < deck.length; c2 += stp) {
          ev += evalHand(kept.concat([deck[a], deck[b2], deck[c2]])).score; n++;
        }
      }
      ev = ev / Math.max(1, n);
      
      var evJ = rnd ? ev * (1 + (rnd() - 0.5) * 0.05) : ev;
      if (evJ > bestEv) { secondEv = bestEv; secondDrop = bestDrop; bestEv = evJ; bestDrop = drop; }
      else if (evJ > secondEv) { secondEv = evJ; secondDrop = drop; }
    }
    
    if (rnd && secondDrop && secondEv > 0 && rnd() < 0.10 && secondEv >= bestEv * 0.93) return secondDrop;
    return bestDrop || [];
  }
  function aiKeepIdx(hand, level, rnd) {
    /* 저난이도(lv<=4)만 가끔 무작위 버리기 · 고난이도(lv>=5)는 EV 기반 + 제어된 미세 변동 */
    if (level <= 4 && rnd() < (level <= 2 ? 0.45 : 0.12)) return [0, 1, 2];
    if (level >= 5) return bestKeepByEV(hand, level >= 7 ? 4 : 5, rnd);
    var best = [], bestScore = -1;
    var counts = {}; hand.forEach(function (c, i) { (counts[c.r] = counts[c.r] || []).push(i); });
    var keep = [];
    Object.keys(counts).forEach(function (k) { if (counts[k].length >= 2) keep = keep.concat(counts[k]); });
    if (!keep.length) {
      var sCount = {}; hand.forEach(function (c, i) { (sCount[c.s] = sCount[c.s] || []).push(i); });
      var fs = Object.keys(sCount).sort(function (a, b) { return sCount[b].length - sCount[a].length; })[0];
      if (sCount[fs].length >= 4) keep = sCount[fs].slice();
    }
    if (!keep.length) {
      var sorted = hand.map(function (c, i) { return i; }).sort(function (a, b) { return hand[b].r - hand[a].r; });
      keep = sorted.slice(0, level >= 5 ? 3 : 2);
    }
    var drop = [];
    for (var i = 0; i < 5; i++) if (keep.indexOf(i) < 0) drop.push(i);
    while (drop.length > 3) drop.pop();
    return drop;
  }
  KP.logic = KP.logic || {};
  KP.logic.poker5 = { STAGES: STAGES, makeDeck: makeDeck, evalHand: evalHand, sortHand: sortHand, aiKeepIdx: aiKeepIdx };

  KP.register('poker5', {
    titleKey: 'g_poker5', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage];
      var salt = (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0;
      var rnd = KP.rng(salt + ctx.stage * 137 + 11);
      var deck = [], di = 0;
      var round = 0, me = 0, ai = 0, over = false, phase = 'pick', dealAnim = true, dealSeq = 0;
      var myHand = [], aiHand = [], sel = {};
      var status = KP.h('div', { class: 'statusbar v6status', 'data-pk-status': '1', text: KP.t('pk_status') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-pk-chip': '1' });
      var table = KP.h('div', { class: 'v6wrap' });
      var myRow = KP.h('div', { class: 'v6hand', 'data-pk-me': '1' });
      var aiRow = KP.h('div', { class: 'v6hand', 'data-pk-ai': '1' });
      var msg = KP.v6.msg();
      var btnRow = KP.h('div', { class: 'v6row' });
      var drawBtn = KP.v6.btn(KP.t('pk_draw'), 'btn--primary', { 'data-pk-draw': '1' }, function () { doDraw(); });
      var standBtn = KP.v6.btn(KP.t('pk_stand'), 'btn--ghost', { 'data-pk-stand': '1' }, function () { doStand(); });
      btnRow.appendChild(drawBtn); btnRow.appendChild(standBtn);
      var holder = KP.h('div');
      table.appendChild(KP.h('div', { class: 'v6status', text: KP.t('pk_yourHand') })); table.appendChild(myRow);
      table.appendChild(KP.h('div', { class: 'v6status', text: KP.t('pk_aiHand') })); table.appendChild(aiRow);
      table.appendChild(btnRow); table.appendChild(msg);
      root.appendChild(status); root.appendChild(chip); root.appendChild(table); root.appendChild(holder);
      var pending = new Set();
      function later(fn, delay) {
        var wait = KP.pieceTime ? Math.max(delay, KP.pieceTime(delay)) : delay;
        var timer = setTimeout(function () { pending.delete(timer); fn(); }, wait);
        pending.add(timer);
      }
      ctx.onCleanup(function () { over = true; pending.forEach(function (t) { clearTimeout(t); }); pending.clear(); });

      function drawCard() { if (di >= deck.length) deck = KP.shuffle(makeDeck(rnd), rnd), di = 0; return deck[di++]; }
      function cardEl(c, back, ix) {
        if (back) {
          var bk = KP.h('div', { class: 'v6card v6card--art v6card--back', 'data-pk-card': 'back', 'aria-label': 'card back' });
          bk.innerHTML = (KP.art && KP.art.cardBack) ? KP.art.cardBack() : '?';
          return bk;
        }
        var red = c.s === 1 || c.s === 2;
        var el = KP.h('button', { class: 'v6card v6card--art' + (red ? ' v6card--red' : '') + (ix != null && sel[ix] ? ' is-sel' : ''), type: 'button', 'data-pk-card': String(c.r), 'data-pk-ix': ix != null ? String(ix) : '', 'aria-label': RNAMES[c.r] + SUITS[c.s] });
        if (KP.art && KP.art.playingCard) el.innerHTML = KP.art.playingCard(c.r === 14 ? 0 : c.r - 1, c.s);
        else el.innerHTML = '<b>' + RNAMES[c.r] + '</b><small>' + SUITS[c.s] + '</small>';
        var choosing = ix != null && phase === 'pick' && !over;
        el.disabled = !choosing || (!sel[ix] && Object.keys(sel).length >= 3);
        if (choosing) {
          el.setAttribute('aria-pressed', String(!!sel[ix]));
          el.addEventListener('click', function () { toggle(ix); });
        }
        return el;
      }
      function paint() {
        KP.logic.poker5.live = { myHand: myHand.slice(), aiHand: aiHand.slice(), phase: phase, round: round, over: over };
        chip.textContent = KP.t('pk_chip', { me: me, ai: ai });
        myRow.innerHTML = ''; aiRow.innerHTML = '';
        dealSeq = 0;
        function mark(el) { if (dealAnim) { el.classList.add('is-deal'); el.style.setProperty('--d', (dealSeq++ * 45) + 'ms'); } return el; }
        myHand.forEach(function (c, i) {
          var cel = cardEl(c, false, i);
          /* 2026-12-23 — 골드 힌트: 지금 바꿀 카드로 고를 수 있는 내 패(합법 선택)에 따뜻한 골드 테두리 */
          if (!cel.disabled && !sel[i]) { cel.classList.add('kp-gold-legal', 'kp-gold-legal--dim'); cel.setAttribute('data-pk-gold', '1'); }
          myRow.appendChild(mark(cel));
        });
        aiHand.forEach(function (c) { aiRow.appendChild(mark(cardEl(c, phase === 'pick'))); });
        if (dealAnim && KP.v6 && KP.v6.sfx) KP.v6.sfx('card');
        dealAnim = false;
        drawBtn.disabled = phase !== 'pick'; standBtn.disabled = phase !== 'pick';
        if (phase === 'show') status.textContent = evalHand(myHand).name + ' : ' + evalHand(aiHand).name;
      }
      function toggle(i) {
        if (phase !== 'pick' || over) return;
        if (sel[i]) delete sel[i]; else {
          if (Object.keys(sel).length >= 3) { KP.v6.setMsg(msg, KP.t('pk_status'), true); return; }
          sel[i] = true;
        }
        KP.v6.sfx('card'); paint();
      }
      function dealRound() {
        if (over) return;
        // Reserve both hands and up to three replacements per player before dealing.
        if (deck.length - di < 16) { deck = KP.shuffle(makeDeck(rnd), rnd); di = 0; }
        myHand = [drawCard(), drawCard(), drawCard(), drawCard(), drawCard()];
        aiHand = [drawCard(), drawCard(), drawCard(), drawCard(), drawCard()];
        sel = {}; phase = 'pick'; dealAnim = true;
        status.textContent = KP.t('pk_status');
        KP.v6.setMsg(msg, '');
        paint();
      }
      function finishRound(myE, aiE) {
        var handTx = myE.name + ' vs ' + aiE.name;
        if (myE.score > aiE.score) { me++; KP.v6.setMsg(msg, myE.name + ' — ' + KP.t('v6_meWin')); KP.v6.sfx('win'); vc('me', myE.cat >= 4 ? 'hand' : 'win', '', { ms: 1450, sub: handTx, text: myE.cat >= 4 ? myE.name : undefined }); }
        else if (myE.score < aiE.score) { ai++; KP.v6.setMsg(msg, aiE.name + ' — ' + KP.t('v6_aiWin'), true); KP.v6.sfx('lose'); vc('opp', 'lose', '', { ms: 1450, sub: handTx }); }
        else { KP.v6.setMsg(msg, KP.t('v6_draw')); vc('me', 'draw', '', { ms: 1300, sub: handTx }); }
        chip.textContent = KP.t('pk_chip', { me: me, ai: ai });
        round++;
        var needMore = round < cfg.rounds || (me === ai && round >= cfg.rounds);
        if (!needMore) { later(finish, 800); return; }
        later(dealRound, 900);
      }
      function doDraw() {
        if (phase !== 'pick' || over) return;
        if (KP.sfx) KP.sfx.play('chip');
        var idxs = Object.keys(sel).map(Number);
        sel = {}; phase = 'show';
        idxs.forEach(function (i) { myHand[i] = drawCard(); });
        var drop = aiKeepIdx(aiHand, cfg.lv, Math.random);
        drop.forEach(function (i) { aiHand[i] = drawCard(); });
        KP.v6.sfx('card');
        paint();
        later(function () { finishRound(evalHand(myHand), evalHand(aiHand)); }, 500);
      }
      function doStand() {
        if (phase !== 'pick' || over) return;
        if (KP.sfx) KP.sfx.play('chip');
        sel = {}; phase = 'show';
        // 상대는 그대로 두거나 약한 경우 교환
        if (cfg.lv >= 4 && Math.random() < 0.5) {
          var drop = aiKeepIdx(aiHand, cfg.lv, Math.random);
          drop.forEach(function (i) { aiHand[i] = drawCard(); });
        }
        paint();
        later(function () { finishRound(evalHand(myHand), evalHand(aiHand)); }, 500);
      }
      function finish() {
        over = true;
        if (me >= ai) {
          KP.v6.win(holder, ctx, { title: KP.t('pk_win'), subKey: 'pk_winSub', vars: { me: me, ai: ai }, speak: KP.t('pk_win') });
          status.textContent = KP.t('pk_win');
          vc('me', 'win', '', { ms: 1500, sub: me + ' : ' + ai });
        } else {
          KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'pk_loseSub', vars: { me: me, ai: ai } });
          status.textContent = KP.t('v6_loseTitle');
          vc('opp', 'lose', '', { ms: 1500, sub: me + ' : ' + ai });
        }
        KP.logic.poker5.live = { me: me, ai: ai };
      }
      deck = KP.shuffle(makeDeck(rnd), rnd);
      dealRound();
    }
  });
})();


;/* blackjack.js */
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


;/* baccarat.t5.js */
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

