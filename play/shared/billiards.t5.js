/* GAMEOK v6(pack3) — 당구 8볼 AI (각도·파워 샷 · AI 대결 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var BALLS = [3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 7];
  var AI_LV = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ k: BALLS[i], lv: AI_LV[i] });
  var W = 1.0, H = 0.5, R = 0.032;
  function shotPath(cx, cy, ang, balls, power, path) {
    var steps = power === 1 ? 60 : power === 2 ? 160 : 400;
    var dx = Math.cos(ang), dy = Math.sin(ang);
    for (var step = 0; step < steps; step++) {
      cx += dx * 0.01; cy += dy * 0.01;
      var bounce = cx < R || cx > W - R || cy < R || cy > H - R;
      if (cx < R) { cx = R; dx = -dx; } if (cx > W - R) { cx = W - R; dx = -dx; }
      if (cy < R) { cy = R; dy = -dy; } if (cy > H - R) { cy = H - R; dy = -dy; }
      if (path && bounce) path.push([cx, cy]);
      for (var i = 0; i < balls.length; i++) {
        var b = balls[i]; if (b.dead) continue;
        var ddx = b.x - cx, ddy = b.y - cy;
        if (ddx * ddx + ddy * ddy < (2 * R) * (2 * R)) return { hit: i, x: cx, y: cy };
      }
    }
    return { hit: -1, x: cx, y: cy };
  }
  function aiPotChance(lv) { return Math.min(0.85, 0.32 + lv * 0.06); }
  KP.logic = KP.logic || {};
  KP.logic.billiards = { STAGES: STAGES, shotPath: shotPath, aiPotChance: aiPotChance, R: R, W: W, H: H };

  KP.register('billiards', {
    titleKey: 'g_billiards', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], lv = cfg.lv, k = cfg.k;
      var rnd = KP.rng(((Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0) + ctx.stage * 239 + 83);
      var balls = [];
      for (var b = 0; b < k; b++) {
        var x, y, ok, guard = 0;
        do {
          x = 0.45 + rnd() * 0.48; y = 0.1 + rnd() * 0.3; ok = true;
          if (Math.hypot(x - 0.25, y - 0.25) < 0.14) ok = false;
          for (var q = 0; q < balls.length; q++) if (Math.hypot(x - balls[q].x, y - balls[q].y) < 0.11) ok = false;
        } while (!ok && guard++ < 300);
        balls.push({ x: x, y: y, dead: false, color: ['#F1C40F', '#2471A3', '#C0392B', '#7D3C98', '#CA6F1E', '#1E8449', '#566573'][b % 7] });
      }
      var me = 0, ai = 0, ang = 0, power = 2, shots = 0, over = false, busy = false, lastPath = null;
      function remaining() { return balls.filter(function (x) { return !x.dead; }).length; }
      var status = KP.h('div', { class: 'statusbar v6status', 'data-bil-status': '1', text: KP.t('bil_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-bil-chip': '1' });
      var msg = KP.v6.msg();
      var svg = KP.h('div', { 'data-bil-table': '1' });
      svg.style.cssText = 'width:min(94vw,440px);aspect-ratio:2/1;background:#0E7C66;border-radius:16px;border:6px solid #5D4037;box-sizing:border-box;position:relative;overflow:hidden';
      var angRow = KP.h('div', { class: 'v6row', 'data-bil-angs': '1' });
      angRow.appendChild(KP.v6.btn('↺ 15°', 'btn--ghost', { 'data-bil-ang': '-15' }, function () { ang = (ang + 360 - 15) % 360; KP.v6.sfx('click'); paint(); }));
      angRow.appendChild(KP.v6.btn('↺ 5°', 'btn--ghost', { 'data-bil-ang': '-5' }, function () { ang = (ang + 360 - 5) % 360; KP.v6.sfx('click'); paint(); }));
      angRow.appendChild(KP.v6.btn('↻ 5°', 'btn--ghost', { 'data-bil-ang': '5' }, function () { ang = (ang + 5) % 360; KP.v6.sfx('click'); paint(); }));
      angRow.appendChild(KP.v6.btn('↻ 15°', 'btn--ghost', { 'data-bil-ang': '15' }, function () { ang = (ang + 15) % 360; KP.v6.sfx('click'); paint(); }));
      var powRow = KP.h('div', { class: 'v6row', 'data-bil-pows': '1' });
      [1, 2, 3].forEach(function (p) { powRow.appendChild(KP.v6.btn(KP.t('bil_power') + ' ' + p, 'btn--ghost', { 'data-bil-power': String(p) }, function () { power = p; KP.v6.sfx('click'); paint(); })); });
      var shootBtn = KP.v6.btn(KP.t('bil_shoot'), 'btn--primary', { 'data-bil-shoot': '1' }, shoot);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(svg); root.appendChild(angRow); root.appendChild(powRow);
      root.appendChild(KP.h('div', { class: 'v6row' }, [shootBtn, KP.v6.btn(KP.t('bil_hint'), 'btn--gold', { 'data-bil-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(msg); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() {
        var alive = remaining();
        chip.textContent = KP.t('bil_chip', { n: alive, s: shots });
        var esc = '';
        // cue ball at 0.25,0.25 + aim arrow
        esc += '<svg viewBox="0 0 100 50" style="position:absolute;inset:0;width:100%;height:100%">';
        if (lastPath) esc += '<polyline points="' + lastPath.map(function (pt) { return (pt[0] * 100) + ',' + (pt[1] * 100); }).join(' ') + '" fill="none" stroke="#FFE29A" stroke-width="0.8" stroke-dasharray="2 1.5"/>';
        var len = 0.08 + power * 0.04;
        var dx = Math.cos(ang * Math.PI / 180) * len, dy = Math.sin(ang * Math.PI / 180) * len;
        esc += '<line x1="25" y1="25" x2="' + (25 + dx * 100) + '" y2="' + (25 + dy * 100) + '" stroke="#FFF9E9" stroke-width="1.2" stroke-linecap="round"/>';
        esc += '<circle cx="25" cy="25" r="3.2" fill="#FFF9E9" stroke="#123329" stroke-width="0.4"/>';
        balls.forEach(function (b) { if (!b.dead) esc += '<circle data-bil-ball cx="' + (b.x * 100) + '" cy="' + (b.y * 100) + '" r="3.2" fill="' + b.color + '" stroke="#FFF9E9" stroke-width="0.5"/>'; });
        esc += '</svg>';
        svg.innerHTML = esc;
        var ab = angRow.children, pb = powRow.children;
        for (var i = 0; i < 3; i++) pb[i].className = 'btn ' + ((i + 1) === power ? 'btn--primary' : 'btn--ghost');
        shootBtn.disabled = busy || over;
        KP.logic.billiards.live = { me: me, ai: ai, k: k, ang: ang, power: power, shots: shots, alive: alive, over: over };
      }
      /* 공이 하나도 남지 않았으면 득점(me vs ai) 비교로 즉시 종국 — 동점은 무승부(1=승, 0=무, -1=패) */
      function endIfEmpty() {
        if (over) return true;
        if (me >= k || ai >= k || remaining() === 0) {
          finish(me > ai ? 1 : (me === ai ? 0 : -1)); return true;
        }
        return false;
      }
      function shoot() {
        if (over || busy) return;
        shots++;
        lastPath = [[0.25, 0.25]];
        var res = shotPath(0.25, 0.25, ang * Math.PI / 180, balls, power, lastPath);
        lastPath.push([res.x, res.y]);
        if (res.hit >= 0) {
          balls[res.hit].dead = true; me++; KP.v6.sfx('win'); KP.v6.setMsg(msg, KP.t('bil_pot'));
        } else { KP.v6.sfx('click'); KP.v6.setMsg(msg, KP.t('bil_miss'), true); }
        paint();
        if (endIfEmpty()) return;
        busy = true; paint();
        setTimeout(function () {
          if (over) return;
          var alive = []; for (var i = 0; i < balls.length; i++) if (!balls[i].dead) alive.push(i);
          if (!alive.length) { busy = false; paint(); endIfEmpty(); return; }
          if (rnd() < aiPotChance(lv)) {
            balls[alive[Math.floor(rnd() * alive.length)]].dead = true; ai++; KP.v6.sfx('lose'); KP.v6.setMsg(msg, KP.t('bil_aiPot'), true);
          } else { KP.v6.setMsg(msg, KP.t('bil_aiMiss')); }
          busy = false; paint();
          endIfEmpty();
        }, 620);
      }
      function hint() {
        if (over || busy) return;
        /* 가이드만 표시 — 공을 대신 포켓하거나 샷을 실행하지 않는다. 공을 맞히는 각도를 조준선에 보여 주고 파워만 추천 */
        var bestAng = null, bestD = 1e9;
        for (var deg = 0; deg < 360; deg += 3) {
          var res = shotPath(0.25, 0.25, deg * Math.PI / 180, balls, 3);
          if (res.hit >= 0) {
            var b = balls[res.hit];
            var d = Math.hypot(b.x - 0.25, b.y - 0.25);
            if (d < bestD) { bestD = d; bestAng = deg; }
          }
        }
        if (bestAng == null) bestAng = Math.round(ang);
        ang = bestAng; power = 3;
        KP.v6.sfx('gogo'); paint();
        KP.v6.setMsg(msg, '💡 ' + KP.t('bil_aim'));
      }
      function finish(win) {
        over = true;
        if (win > 0) { status.textContent = KP.t('bil_win'); KP.v6.win(holder, ctx, { title: KP.t('bil_win'), subKey: 'bil_winSub', vars: { s: shots }, speak: KP.t('bil_win') }); }
        else if (win === 0) { status.textContent = KP.t('drawTitle'); holder.appendChild(ctx.draw({ title: KP.t('drawTitle'), sub: KP.t('v6_draw') })); }
        else { status.textContent = KP.t('v6_loseTitle'); KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'bil_loseSub', vars: { n: remaining() } }); }
        try { KP.logic.billiards.live = { me: me, ai: ai, k: k, shots: shots, alive: remaining(), over: over }; } catch (e) {}
      }
      paint();
    }
  });
})();
