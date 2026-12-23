/* GAMEOK 4탄 — 두뇌 암산 챌린지 (사칙연산·부등호 콤보 · 8문제 × 목숨 3 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ s: i });
  function ri(rnd, a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
  function makeOpts(rnd, ans) {
    var set = [ans], cand = [ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10, ans + 3, ans - 3, ans + 5, ans - 5, ans + 9];
    KP.shuffle(cand, rnd);
    for (var i = 0; i < cand.length && set.length < 4; i++) {
      var v = cand[i]; if (v < 0 || set.indexOf(v) >= 0) continue; set.push(v);
    }
    var k = 1; while (set.length < 4) { if (set.indexOf(ans + k) < 0) set.push(ans + k); k++; }
    KP.shuffle(set, rnd);
    return { opts: set.map(String), ans: set.indexOf(ans) };
  }
  function questions(stage) {
    var rnd = KP.rng(30800 + stage * 113);
    var out = [], band = Math.floor(stage / 4);
    for (var qi = 0; qi < 8; qi++) {
      var kind = rnd();
      if (band === 0) {
        if (kind < 0.34) { var a = ri(rnd, 12, 38), b = ri(rnd, 5, 19); out.push(numQ(a + ' + ' + b, a + b, rnd, a + ' + ' + b + ' = ' + (a + b))); }
        else if (kind < 0.62) { var a2 = ri(rnd, 20, 60), b2 = ri(rnd, 6, 19); out.push(numQ(a2 + ' − ' + b2, a2 - b2, rnd, a2 + ' − ' + b2 + ' = ' + (a2 - b2))); }
        else if (kind < 0.82) { var x = ri(rnd, 2, 5), y = ri(rnd, 2, 9); out.push(numQ(x + ' × ' + y, x * y, rnd, x + ' × ' + y + ' = ' + (x * y))); }
        else { var p = ri(rnd, 8, 19), q = ri(rnd, 5, 16), r = ri(rnd, 4, 14); out.push(cmpQ(p + ' + ' + q, p + q, r, rnd)); }
      } else if (band === 1) {
        if (kind < 0.28) { var a3 = ri(rnd, 23, 78), b3 = ri(rnd, 13, 49); out.push(numQ(a3 + ' + ' + b3, a3 + b3, rnd, a3 + ' + ' + b3 + ' = ' + (a3 + b3))); }
        else if (kind < 0.52) { var a4 = ri(rnd, 42, 95), b4 = ri(rnd, 14, 39); out.push(numQ(a4 + ' − ' + b4, a4 - b4, rnd, a4 + ' − ' + b4 + ' = ' + (a4 - b4))); }
        else if (kind < 0.76) { var x2 = ri(rnd, 3, 9), y2 = ri(rnd, 3, 9); out.push(numQ(x2 + ' × ' + y2, x2 * y2, rnd, x2 + ' × ' + y2 + ' = ' + (x2 * y2))); }
        else if (kind < 0.9) { var a5 = ri(rnd, 5, 15), s = ri(rnd, 20, 60); out.push(numQ(a5 + ' + □ = ' + s, s - a5, rnd, s + ' − ' + a5 + ' = ' + (s - a5))); }
        else { var e1 = ri(rnd, 4, 9), e2 = ri(rnd, 3, 8), c0 = ri(rnd, 20, 60); out.push(cmpQ(e1 + ' × ' + e2, e1 * e2, c0, rnd)); }
      } else if (band === 2) {
        if (kind < 0.28) { var m1 = ri(rnd, 3, 9), m2 = ri(rnd, 3, 9), ad = ri(rnd, 5, 30); out.push(numQ(m1 + ' × ' + m2 + ' + ' + ad, m1 * m2 + ad, rnd, m1 + ' × ' + m2 + ' = ' + (m1 * m2) + ', ' + (m1 * m2) + ' + ' + ad + ' = ' + (m1 * m2 + ad))); }
        else if (kind < 0.52) { var dv = ri(rnd, 3, 9), qq = ri(rnd, 4, 12); out.push(numQ((dv * qq) + ' ÷ ' + dv, qq, rnd, (dv * qq) + ' ÷ ' + dv + ' = ' + qq)); }
        else if (kind < 0.72) { var f1 = ri(rnd, 3, 9), p1 = ri(rnd, 4, 12); out.push(numQ(f1 + ' × □ = ' + (f1 * p1), p1, rnd, (f1 * p1) + ' ÷ ' + f1 + ' = ' + p1)); }
        else if (kind < 0.88) { var b1 = ri(rnd, 3, 8), b2 = ri(rnd, 3, 8), b3 = ri(rnd, 10, 45); out.push(cmpQ(b1 + ' × ' + b2, b1 * b2, b3, rnd)); }
        else { var su = ri(rnd, 25, 48), sb = ri(rnd, 11, 24); out.push(numQ(su + ' − ' + sb, su - sb, rnd, su + ' − ' + sb + ' = ' + (su - sb))); }
      } else {
        if (kind < 0.26) { var pa = ri(rnd, 12, 28), pb = ri(rnd, 3, 9), pc = ri(rnd, 2, 6); out.push(numQ('(' + pa + ' − ' + pb + ') × ' + pc, (pa - pb) * pc, rnd, '(' + pa + ' − ' + pb + ') = ' + (pa - pb) + ', ' + (pa - pb) + ' × ' + pc + ' = ' + ((pa - pb) * pc))); }
        else if (kind < 0.48) { var qa = ri(rnd, 4, 9), qb = ri(rnd, 4, 12), qc = ri(rnd, 20, 80); out.push(numQ((qa * qb) + ' + ' + qc, qa * qb + qc, rnd, qa + ' × ' + qb + ' = ' + (qa * qb) + ', + ' + qc + ' = ' + (qa * qb + qc))); }
        else if (kind < 0.68) { var sq = ri(rnd, 11, 19); out.push(numQ(sq + ' × ' + sq, sq * sq, rnd, sq + ' × ' + sq + ' = ' + (sq * sq))); }
        else if (kind < 0.86) { var t1 = ri(rnd, 6, 12), t2 = ri(rnd, 4, 9), t3 = ri(rnd, 40, 120); out.push(cmpQ(t1 + ' × ' + t2, t1 * t2, t3, rnd)); }
        else { var dv3 = ri(rnd, 3, 9), qq3 = ri(rnd, 5, 12); var num3 = dv3 * qq3; out.push(numQ(num3 + ' ÷ ' + dv3, qq3, rnd, num3 + ' ÷ ' + dv3 + ' = ' + qq3)); }
      }
    }
    return out;
  }
  function numQ(q, ans, rnd, exp) {
    var o = makeOpts(rnd, ans);
    return { q: q + ' = ?', opts: o.opts, ans: o.ans, exp: exp };
  }
  function cmpQ(aExpr, aVal, bVal, rnd) {
    var sym = aVal < bVal ? '<' : (aVal > bVal ? '>' : '=');
    return { q: aExpr + ' ○ ' + bVal, opts: ['<', '=', '>'], ans: ['<', '=', '>'].indexOf(sym), exp: aExpr + ' = ' + aVal + ' → ' + aVal + ' ' + sym + ' ' + bVal, cmp: true };
  }
  KP.logic = KP.logic || {};
  KP.logic.mathsprint = { STAGES: STAGES, questions: questions };

  KP.register('mathsprint', {
    titleKey: 'g_mathsprint',
    stages: STAGES,
    render: function (root, ctx) {
      var qs = questions(ctx.stage), idx = 0, lives = 3, correct = 0, over = false, lock = false;
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      var livesEl = KP.h('div', { class: 'msplives', 'data-msp-lives': '1' });
      /* 타임어택: 단계 밴드에 따라 제한 시간 25초~64초 */
      var raceSec = 25 + Math.floor(ctx.stage / 4) * 10 + (ctx.stage % 4) * 3;
      var rt = KP.raceTimer({ seconds: raceSec, onTimeout: function () {
        if (over) return;
        over = true; lock = true;
        status.textContent = KP.t('timeUpTitle');
        if (KP.sfx) KP.sfx.play('lose');
        if (KP.act) KP.act.show('⏰', KP.t('timeUpTitle'), { sfx: 'timeup', speak: KP.t('timeUpTitle') });
        holder.appendChild(ctx.loseStage({ title: KP.t('timeUpTitle'), sub: KP.t('msp_timeSub', { c: correct }) }));
      } });
      ctx.onCleanup(function () { rt.stop(); });
      var qCard = KP.h('div', { class: 'mspq' });
      var optsEl = KP.h('div', { class: 'mspopts' });
      var feed = KP.h('div', { class: 'mspfeed', 'aria-live': 'polite' });
      var holder = KP.h('div');
      var wrap = KP.h('div', { class: 'mspwrap' }, [status, livesEl, rt.el, qCard, optsEl, feed, holder]);
      root.appendChild(wrap);

      function paint() {
        var q = qs[idx];
        status.textContent = KP.t('msp_status', { i: idx + 1, n: qs.length, h: lives });
        livesEl.textContent = KP.t('msp_lives', { h: lives });
        qCard.textContent = q.q;
        KP.clear(optsEl); KP.clear(feed);
        q.opts.forEach(function (o, oi) {
          var b = KP.h('button', { class: 'mspopt', type: 'button', 'data-opt': String(oi) }, o);
          b.addEventListener('click', function () { choose(oi, b); });
          optsEl.appendChild(b);
        });
      }
      function choose(oi, btn) {
        if (over || lock) return;
        lock = true;
        try { rt.pause(); } catch (eP0) {} /* 2026-12-23: 정답/오답 피드백(380·1050ms) 동안 제한시간 정지 */
        var q = qs[idx], ok = oi === q.ans;
        var all = optsEl.querySelectorAll('.mspopt');
        for (var i = 0; i < all.length; i++) {
          all[i].disabled = true;
          if (i === q.ans) all[i].classList.add('is-right');
          else if (i === oi) all[i].classList.add('is-wrong');
        }
        feed.textContent = ok ? '✅ ' + KP.t('msp_correct') : '❌ ' + KP.t('msp_wrong', { a: q.opts[q.ans] }) + ' · ' + q.exp;
        if (ok) { correct++; if (KP.sfx) KP.sfx.play('tile'); }
        else { lives--; if (KP.sfx) KP.sfx.play('bad'); if (KP.act) KP.act.show('❌', KP.t('msp_wrong', { a: q.opts[q.ans] }), { sfx: 'bad' }); }
        setTimeout(function () {
          if (over) return;
          lock = false;
          if (lives <= 0) {
            over = true; rt.stop();
            holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('msp_loseSub', { c: correct }) }));
            return;
          }
          if (idx >= qs.length - 1) {
            over = true; rt.stop();
            status.textContent = KP.t('msp_win');
            holder.appendChild(ctx.clearStage({ title: KP.t('msp_win'), sub: KP.t('msp_winSub', { n: qs.length, c: correct }), stars: correct === qs.length ? '★★★' : (correct >= 6 ? '★★☆' : '★☆☆') }));
            return;
          }
          try { rt.resume(); } catch (eR0) {}
          idx++; paint();
        }, ok ? 380 : 1050);
      }
      paint();
    }
  });
})();
