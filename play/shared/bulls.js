/* GAMEOK 4탄 — 숫자 야구 / 불스 앤 카우 (3자리→4자리→5자리 · 힌트 · 15단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGES = [
    { len: 3, tries: 9, hints: 2 }, { len: 3, tries: 8, hints: 2 }, { len: 3, tries: 8, hints: 1 }, { len: 3, tries: 7, hints: 1 }, { len: 3, tries: 7, hints: 1 },
    { len: 4, tries: 10, hints: 1 }, { len: 4, tries: 9, hints: 1 }, { len: 4, tries: 9, hints: 1 }, { len: 4, tries: 8, hints: 1 }, { len: 4, tries: 8, hints: 0 },
    { len: 4, tries: 7, hints: 0 }, { len: 4, tries: 7, hints: 0 }, { len: 4, tries: 6, hints: 0 },
    { len: 5, tries: 10, hints: 0 }, { len: 5, tries: 9, hints: 0 }
  ];
  function secret(stage, seed) {
    var cfg = STAGES[stage] || STAGES[0];
    var rnd = KP.rng(seed || (21700 + stage * 37));
    var digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    KP.shuffle(digits, rnd);
    return digits.slice(0, cfg.len);
  }
  function judge(sec, guess) {
    var s = 0, b = 0;
    for (var i = 0; i < sec.length; i++) {
      if (sec[i] === guess[i]) s++;
      else if (sec.indexOf(guess[i]) >= 0) b++;
    }
    return { s: s, b: b, out: s === 0 && b === 0 };
  }
  KP.logic = KP.logic || {};
  KP.logic.bulls = { STAGES: STAGES, secret: secret, judge: judge };

  KP.register('bulls', {
    titleKey: 'g_bulls',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], L = cfg.len;
      var sec = secret(ctx.stage, 21700 + ctx.stage * 37);
      var entry = [], tries = cfg.tries, hintsLeft = cfg.hints, over = false, revealed = {}, streak = 0;
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite' });
      var disp = KP.h('div', { class: 'bldisp' });
      var hist = KP.h('div', { class: 'blhist' });
      var pad = KP.h('div', { class: 'blpad' });
      for (var d = 1; d <= 9; d++) pad.appendChild(numBtn(d));
      pad.appendChild(numBtn(0));
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-bl-erase': '1', onclick: erase, text: KP.t('bl_erase') }),
        KP.h('button', { class: 'btn btn--primary btn--sm', type: 'button', 'data-bl-submit': '1', onclick: submit, text: KP.t('bl_submit') }),
        KP.h('button', { class: 'btn btn--gold btn--sm', type: 'button', 'data-bl-hint': '1', onclick: useHint, text: KP.t('hint') + (cfg.hints ? ' ' + cfg.hints : '') }),
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      var holder = KP.h('div');
      root.appendChild(status);
      var wrap = KP.h('div', { class: 'blwrap' }, [disp, pad, ctrls, hist, holder]);
      root.appendChild(wrap);

      function numBtn(d) {
        return KP.h('button', { class: 'blnum', type: 'button', 'data-bl-num': String(d), onclick: function () { onDigit(d); } }, String(d));
      }
      function paint() {
        KP.clear(disp);
        for (var i = 0; i < L; i++) {
          var ch = entry[i] != null ? String(entry[i]) : (revealed[i] != null ? String(revealed[i]) : '·');
          disp.appendChild(KP.h('span', { class: 'bldisp__cell' + (entry[i] != null ? ' is-on' : '') + (entry[i] == null && revealed[i] != null ? ' is-rev' : ''), text: ch }));
        }
        status.textContent = KP.t('bl_status', { n: L, t: tries });
      }
      function onDigit(d) {
        if (over || entry.length >= L) return;
        if (entry.indexOf(d) >= 0) { ctx.toast(KP.t('bl_dup')); if (KP.sfx) KP.sfx.play('bad'); return; }
        entry.push(d); if (KP.sfx) KP.sfx.play('key'); paint();
        try { var last = disp.lastElementChild; if (last) { last.classList.remove('is-pop'); void last.offsetWidth; last.classList.add('is-pop'); } } catch (e) {}
      }
      function erase() { if (over) return; if (entry.length) { entry.pop(); if (KP.sfx) KP.sfx.play('paper'); } paint(); }
      function submit() {
        if (over) return;
        if (entry.length < L) { ctx.toast(KP.t('bl_need', { n: L })); if (KP.sfx) KP.sfx.play('bad'); return; }
        var g = entry.slice(), j = judge(sec, g);
        tries--;
        var resTxt = j.s === L ? KP.t('bl_win') : (j.out ? KP.t('bl_out') : KP.t('bl_sb', { s: j.s, b: j.b }));
        var row = KP.h('div', { class: 'blhist__row' + (j.s === L ? ' is-win' : (j.out ? ' is-out' : ' is-strike')) + (j.s === L ? '' : ''), 'data-bl-res': j.s + 'S' + j.b + 'B' }, [
          KP.h('b', { text: g.join(' ') }), KP.h('span', { text: '→ ' }),
          KP.h('span', { text: j.out ? KP.t('bl_out') : KP.t('bl_sb', { s: j.s, b: j.b }) })
        ]);
        hist.insertBefore(row, hist.firstChild);
        entry = [];
        try { disp.classList.remove('is-pop'); void disp.offsetWidth; disp.classList.add('is-pop'); } catch (e0) {}
        if (j.s === L) {
          over = true; paint();
          wrap.classList.add('is-win');
          status.textContent = KP.t('bl_win');
          if (KP.sfx) KP.sfx.play('win');
          holder.appendChild(ctx.clearStage({ title: KP.t('bl_win'), sub: KP.t('bl_winSub', { n: sec.join(''), t: cfg.tries - tries }), stars: '★★★' }));
          return;
        }
        if (j.out) {
          streak = 0;
          if (KP.sfx) KP.sfx.play('bad');
          wrap.classList.remove('is-shake'); void wrap.offsetWidth; wrap.classList.add('is-shake');
        } else {
          streak++;
          if (KP.sfx) KP.sfx.play(streak >= 2 ? 'combo' : 'tile');
          if (KP.act && KP.act.show) KP.act.show('⚾', j.s + 'S ' + j.b + 'B', { ms: 950, sub: streak >= 2 ? '🔥 ×' + streak : '' });
        }
        if (tries <= 0) {
          over = true; paint();
          status.textContent = KP.t('loseTitle');
          if (KP.sfx) KP.sfx.play('lose');
          holder.appendChild(ctx.loseStage({ title: KP.t('loseTitle'), sub: KP.t('bl_loseSub', { n: sec.join('') }) }));
          return;
        }
        paint();
      }
      function useHint() {
        if (over) return;
        if (hintsLeft <= 0) { ctx.toast(KP.t('hint') + ' 0'); return; }
        var cand = []; for (var i = 0; i < L; i++) if (revealed[i] == null) cand.push(i);
        if (!cand.length) return;
        var pos = cand[Math.floor(KP.rng(900 + ctx.stage * 7 + hintsLeft)() * cand.length)];
        revealed[pos] = sec[pos]; hintsLeft--;
        ctx.toast(KP.t('bl_hint', { p: pos + 1, d: sec[pos] }));
        if (KP.sfx) KP.sfx.play('ok');
        paint();
      }
      paint();
    }
  });
})();
