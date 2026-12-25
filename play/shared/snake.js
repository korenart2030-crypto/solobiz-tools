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
