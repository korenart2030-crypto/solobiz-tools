/* GAMEOK 4탄 — 벽돌깨기 아케이드 (터치 패들 · 다양한 블록 배치 · 15단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGES = [
    { c: 5, r: 2, pat: 'full', speed: 190, hp2: 0 },
    { c: 6, r: 2, pat: 'full', speed: 200, hp2: 0 },
    { c: 6, r: 3, pat: 'full', speed: 210, hp2: 0 },
    { c: 6, r: 3, pat: 'checker', speed: 220, hp2: 0 },
    { c: 7, r: 3, pat: 'pyramid', speed: 230, hp2: 0 },
    { c: 7, r: 4, pat: 'checker', speed: 240, hp2: 0 },
    { c: 7, r: 4, pat: 'diamond', speed: 250, hp2: 0 },
    { c: 8, r: 4, pat: 'arch', speed: 260, hp2: 0 },
    { c: 8, r: 4, pat: 'stripes', speed: 270, hp2: 0 },
    { c: 8, r: 5, pat: 'checker', speed: 285, hp2: 0.20 },
    { c: 8, r: 5, pat: 'pyramid', speed: 295, hp2: 0.25 },
    { c: 8, r: 5, pat: 'diamond', speed: 305, hp2: 0.30 },
    { c: 8, r: 6, pat: 'arch', speed: 320, hp2: 0.30 },
    { c: 8, r: 6, pat: 'checker', speed: 335, hp2: 0.40 },
    { c: 8, r: 6, pat: 'heart', speed: 350, hp2: 0.50 }
  ];
  var W = 360, H = 480, MARGIN = 8, TOP = 30, BH = 16, GAP = 2;
  var HEART = [[0, 1, 1, 0, 0, 1, 1, 0], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [0, 1, 1, 1, 1, 1, 1, 0], [0, 0, 1, 1, 1, 1, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0]];
  function patHas(pat, r, c, rows, cols) {
    if (pat === 'full') return true;
    if (pat === 'checker') return (r + c) % 2 === 0;
    if (pat === 'pyramid') return Math.abs(c - (cols - 1) / 2) <= r + 0.5;
    if (pat === 'diamond') return Math.abs(c - (cols - 1) / 2) <= Math.min(r, rows - 1 - r) + 0.5;
    if (pat === 'arch') return r === 0 || c === 0 || c === cols - 1;
    if (pat === 'stripes') return (r + c) % 3 !== 0;
    if (pat === 'heart') return (HEART[r] && HEART[r][c]) === 1;
    return true;
  }
  function newState(stage, seed) {
    var cfg = STAGES[stage] || STAGES[0];
    var bw = (W - MARGIN * 2) / cfg.c, bh = BH;
    var bricks = [];
    var rnd = KP.rng(seed || (33100 + stage * 17));
    for (var r = 0; r < cfg.r; r++) for (var c = 0; c < cfg.c; c++) {
      if (!patHas(cfg.pat, r, c, cfg.r, cfg.c)) continue;
      var hp = rnd() < cfg.hp2 ? 2 : 1;
      bricks.push({ x: MARGIN + c * bw + GAP / 2, y: TOP + r * (bh + GAP), w: bw - GAP, h: bh - GAP, hp: hp, max: hp, alive: true, row: r, col: c });
    }
    var pw = 76;
    var st = {
      w: W, h: H, bricks: bricks, paddle: { x: (W - pw) / 2, w: pw, h: 10, y: H - 26 },
      ball: { x: W / 2, y: H - 44, vx: 0, vy: 0, r: 6, attached: true },
      lives: 3, score: 0, speed: cfg.speed, running: false, won: false, lost: false, cfg: cfg
    };
    resetBall(st);
    return st;
  }
  function resetBall(st) {
    var b = st.ball;
    b.x = st.paddle.x + st.paddle.w / 2; b.y = st.paddle.y - b.r - 2;
    b.attached = true;
    var ang = (Math.random() - 0.5) * 0.9;
    b.vx = st.speed * Math.sin(ang); b.vy = -st.speed * Math.cos(ang);
  }
  function aliveCount(st) { var n = 0; st.bricks.forEach(function (b) { if (b.alive) n++; }); return n; }
  function tick(st, dt) {
    if (st.won || st.lost) return;
    var b = st.ball, p = st.paddle;
    if (b.attached) { b.x = p.x + p.w / 2; b.y = p.y - b.r - 2; return; }
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.x - b.r < 0) { b.x = b.r; b.vx = Math.abs(b.vx); }
    if (b.x + b.r > W) { b.x = W - b.r; b.vx = -Math.abs(b.vx); }
    if (b.y - b.r < 0) { b.y = b.r; b.vy = Math.abs(b.vy); }
    /* 패들 */
    if (b.vy > 0 && b.y + b.r >= p.y && b.y - b.r <= p.y + p.h && b.x >= p.x - 4 && b.x <= p.x + p.w + 4) {
      b.y = p.y - b.r;
      var rel = (b.x - (p.x + p.w / 2)) / (p.w / 2);
      var ang = rel * 1.05;
      var sp = Math.min(430, Math.sqrt(b.vx * b.vx + b.vy * b.vy) * 1.01);
      /* 수직 낙하 고착 방지: 최소 좌우 성분을 보장한다 */
      var minA = 0.32;
      if (Math.abs(ang) < minA) ang = (rel >= 0 ? 1 : -1) * minA;
      b.vx = sp * Math.sin(ang); b.vy = -sp * Math.cos(ang);
    }
    /* 벽돌 */
    for (var i = 0; i < st.bricks.length; i++) {
      var k = st.bricks[i]; if (!k.alive) continue;
      var nx = Math.max(k.x, Math.min(b.x, k.x + k.w));
      var ny = Math.max(k.y, Math.min(b.y, k.y + k.h));
      var dx = b.x - nx, dy = b.y - ny;
      if (dx * dx + dy * dy <= b.r * b.r) {
        /* 반사 축 판정: 겹침이 더 얕은 축 하나만 반사하고 밀어낸다 */
        var cx = k.x + k.w / 2, cy = k.y + k.h / 2;
        var dxp = (b.r + k.w / 2) - Math.abs(b.x - cx), dyp = (b.r + k.h / 2) - Math.abs(b.y - cy);
        if (dxp < dyp) {
          b.x += b.x < cx ? -dxp - 0.1 : dxp + 0.1;
          b.vx = b.x < cx ? -Math.abs(b.vx) : Math.abs(b.vx);
        } else {
          b.y += b.y < cy ? -dyp - 0.1 : dyp + 0.1;
          b.vy = b.y < cy ? -Math.abs(b.vy) : Math.abs(b.vy);
        }
        k.hp--;
        st.score += 10;
        if (k.hp <= 0) k.alive = false;
        break;
      }
    }
    if (Math.abs(b.vy) < st.speed * 0.3) b.vy = (b.vy >= 0 ? 1 : -1) * st.speed * 0.3;
    /* 바닥 */
    if (b.y - b.r > H) {
      st.lives--;
      if (st.lives <= 0) { st.lost = true; return; }
      resetBall(st);
    }
    if (aliveCount(st) === 0) st.won = true;
  }
  KP.logic = KP.logic || {};
  KP.logic.brick = { STAGES: STAGES, newState: newState, tick: tick, resetBall: resetBall, aliveCount: aliveCount, W: W, H: H, patHas: patHas };

  KP.register('brick', {
    titleKey: 'g_brick',
    stages: STAGES,
    render: function (root, ctx) {
      var st = newState(ctx.stage, 33100 + ctx.stage * 17);
      var over = false, raf = 0, lastT = 0, alive = true;
      KP.logic.brick.live = st;
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite', text: KP.t('brk_status', { n: aliveCount(st), s: 0 }) });
      var canvas = KP.h('canvas', { class: 'brkcanvas', width: String(W), height: String(H) });
      var g = canvas.getContext('2d');
      var hint = KP.h('div', { class: 'brkhint', text: KP.t('brk_touch') });
      var ctrls = KP.h('div', { class: 'ctrls' }, [KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })]);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(canvas); root.appendChild(hint); root.appendChild(ctrls); root.appendChild(holder);

      var COLS = ['#E8577A', '#F2A81D', '#2E9A6A', '#2E86C8', '#8C6BD6', '#E4582B'];
      function draw() {
        g.clearRect(0, 0, W, H);
        g.fillStyle = '#FBF7EE'; g.fillRect(0, 0, W, H);
        for (var i = 0; i < st.bricks.length; i++) {
          var k = st.bricks[i]; if (!k.alive) continue;
          g.fillStyle = k.hp > 1 ? '#B4552A' : COLS[k.row % COLS.length];
          g.beginPath(); g.roundRect ? g.roundRect(k.x, k.y, k.w, k.h, 4) : g.rect(k.x, k.y, k.w, k.h); g.fill();
          g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(k.x + 2, k.y + 2, k.w - 4, 3);
        }
        var p = st.paddle;
        g.fillStyle = '#17694A'; g.beginPath(); g.roundRect ? g.roundRect(p.x, p.y, p.w, p.h, 5) : g.rect(p.x, p.y, p.w, p.h); g.fill();
        g.fillStyle = '#FFE29A'; g.fillRect(p.x + 4, p.y + 2, p.w - 8, 2);
        var b = st.ball;
        g.fillStyle = '#1B2430'; g.beginPath(); g.arc(b.x, b.y, b.r, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(b.x - 2, b.y - 2, 2, 0, Math.PI * 2); g.fill();
      }
      function finish(win) {
        if (over) return; over = true;
        if (win) {
          status.textContent = KP.t('brk_win');
          if (KP.sfx) KP.sfx.play('win');
          holder.appendChild(ctx.clearStage({ title: KP.t('brk_win'), sub: KP.t('brk_winSub', { s: st.score, h: st.lives }), stars: '★★★' }));
        } else {
          status.textContent = KP.t('brk_loseTitle');
          if (KP.sfx) KP.sfx.play('lose');
          holder.appendChild(ctx.loseStage({ title: KP.t('brk_loseTitle'), sub: KP.t('brk_loseSub', { s: st.score, n: aliveCount(st) }) }));
        }
      }
      function frame(dt) {
        if (over) return;
        st.running = true;
        var before = aliveCount(st);
        tick(st, dt);
        if (aliveCount(st) < before && KP.sfx) KP.sfx.play('bounce');
        draw();
        status.textContent = KP.t('brk_status', { n: aliveCount(st), s: st.score });
        if (st.won) finish(true);
        else if (st.lost) finish(false);
      }
      function loop(t) {
        if (!alive) return;
        if (!lastT) lastT = t;
        var dt = Math.min(0.035, (t - lastT) / 1000); lastT = t;
        if (!over) frame(dt);
        if (!over) raf = requestAnimationFrame(loop);
      }
      function setPaddleClientX(clientX) {
        var r = canvas.getBoundingClientRect();
        var x = (clientX - r.left) / r.width * W;
        st.paddle.x = Math.max(0, Math.min(W - st.paddle.w, x - st.paddle.w / 2));
        if (st.ball.attached) { st.ball.x = st.paddle.x + st.paddle.w / 2; st.ball.y = st.paddle.y - st.ball.r - 2; }
      }
      function onMove(e) { if (e.clientX != null) setPaddleClientX(e.clientX); }
      function onKey(e) {
        if (over || e.defaultPrevented || e.isComposing || e.ctrlKey || e.altKey || e.metaKey) return;
        var el = e.target;
        if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
        if (KP.anyModalOpen && KP.anyModalOpen()) return;
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && !(el && el.closest && el.closest('button,a'))) {
          e.preventDefault(); launch(); return;
        }
        if (e.key === 'ArrowLeft') { st.paddle.x = Math.max(0, st.paddle.x - 22); e.preventDefault(); }
        if (e.key === 'ArrowRight') { st.paddle.x = Math.min(W - st.paddle.w, st.paddle.x + 22); e.preventDefault(); }
        if (st.ball.attached) { st.ball.x = st.paddle.x + st.paddle.w / 2; }
      }
      function launch() {
        if (!over && st.ball.attached) st.ball.attached = false;
      }
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerdown', function (e) { if (over) return; setPaddleClientX(e.clientX); launch(); });
      canvas.addEventListener('touchmove', function (e) { if (e.touches && e.touches[0]) { setPaddleClientX(e.touches[0].clientX); e.preventDefault(); } }, { passive: false });
      if (!window.PointerEvent) canvas.addEventListener('touchstart', function (e) { if (e.touches && e.touches[0]) setPaddleClientX(e.touches[0].clientX); launch(); });
      document.addEventListener('keydown', onKey);
      /* 테스트용: 자동 패들로 시뮬레이션 가속 */
      KP.logic.brick.liveTick = function (dt) {
        if (over) return false;
        if (st.ball.attached) st.ball.attached = false;
        st.paddle.x = Math.max(0, Math.min(W - st.paddle.w, st.ball.x - st.paddle.w / 2));
        frame(dt);
        return !over;
      };
      ctx.onCleanup(function () { alive = false; try { cancelAnimationFrame(raf); } catch (e) {} document.removeEventListener('keydown', onKey); });
      draw();
      raf = requestAnimationFrame(loop);
    }
  });
})();
