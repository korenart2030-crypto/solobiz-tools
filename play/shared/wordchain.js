/* GAMEOK v6(pack3) — 끝말잇기 AI (4개국 현지어 낱말 사슬 · 목숨 3 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ lives: 3 });
  function data() { return (KP.data && KP.data.v6banks && KP.data.v6banks.wordchain) || { stages: [] }; }
  function isChained(a, b) {
    var A = Array.from(a), B = Array.from(b);
    if (!A.length || !B.length) return false;
    return A[A.length - 1].toLowerCase() === B[0].toLowerCase();
  }
  KP.logic = KP.logic || {};
  KP.logic.wordchain = { STAGES: STAGES, data: data, isChained: isChained };

  KP.register('wordchain', {
    titleKey: 'g_wordchain', stages: STAGES,
    render: function (root, ctx) {
      var S = data().stages[ctx.stage]; if (!S) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var seq = S.seq, decoys = S.decoys, pos = 0, lives = 3, over = false, locked = false;
      var rnd = KP.rng(73000 + ctx.stage * 191 + 47);
      var status = KP.h('div', { class: 'statusbar v6status', 'data-wc-status': '1' });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-wc-chip': '1' });
      var msg = KP.v6.msg();
      var chainBox = KP.h('div', { class: 'v6row', 'data-wc-chain': '1' });
      var opts = KP.h('div', { class: 'v6opts', 'data-wc-opts': '1' });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(chainBox); root.appendChild(opts); root.appendChild(msg); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() {
        chip.textContent = KP.t('wc_chip', { l: lives, n: seq.length - 1 });
        chainBox.innerHTML = '';
        for (var i = 0; i <= pos; i++) chainBox.appendChild(KP.h('span', { class: 'v6chip', style: 'background:' + (i % 2 ? '#FFE29A' : '#E8F3EF') + ';color:#123329;font-size:15px', text: seq[i] }));
        opts.innerHTML = '';
        if (pos >= seq.length - 1) {
          status.textContent = KP.t('wc_done');
          over = true;
          KP.v6.win(holder, ctx, { title: KP.t('wc_win'), subKey: 'wc_winSub', vars: { n: seq.length, l: lives }, speak: KP.t('wc_win') });
          return;
        }
        var need = seq[pos + 1];
        var cand = [need];
        var lastCh = seq[pos].slice(-1).toLowerCase();
        var pool = decoys.filter(function (d) { return seq.indexOf(d) < 0 && d !== need && d.slice(0, 1).toLowerCase() !== lastCh; });
        if (pool.length < 3) pool = pool.concat(decoys.filter(function (d) { return pool.indexOf(d) < 0 && seq.indexOf(d) < 0 && d !== need; }));
        for (var k = pool.length - 1; k > 0; k--) { var j = Math.floor(rnd() * (k + 1)); var t = pool[k]; pool[k] = pool[j]; pool[j] = t; }
        pool.slice(0, 3).forEach(function (d) { cand.push(d); });
        for (var m = cand.length - 1; m > 0; m--) { var j2 = Math.floor(rnd() * (m + 1)); var t2 = cand[m]; cand[m] = cand[j2]; cand[j2] = t2; }
        status.textContent = KP.t('wc_prompt', { w: seq[pos] });
        cand.forEach(function (c, i) {
          var b = KP.h('button', { class: 'v6opt', type: 'button', 'data-wc-opt': String(i), text: c });
          b.addEventListener('click', function () { pick(c, b); });
          opts.appendChild(b);
        });
        KP.logic.wordchain.live = { pos: pos, lives: lives, seq: seq.slice(), next: need, over: over };
      }
      function pick(word, btn) {
        if (over || locked) return;
        var need = seq[pos + 1];
        if (word === need && isChained(seq[pos], word)) {
          pos++;
          KP.v6.sfx('gogo'); KP.v6.setMsg(msg, KP.t('v6_good'));
          // AI가 다음 말을 이어 놓음
          if (pos < seq.length - 1) { pos++; locked = true; paint(); setTimeout(function () { if (over) return; locked = false; KP.v6.sfx('tile'); paint(); }, 520); return; }
          paint(); return;
        }
        // 틀렸지만 끝글자가 이어지면 통과? → 오답은 목숨 -1
        btn.classList.add('is-bad'); lives--; KP.v6.sfx('click');
        KP.v6.setMsg(msg, isChained(seq[pos], word) ? KP.t('wc_wrong') : KP.t('wc_notChain'), true);
        chip.textContent = KP.t('wc_chip', { l: lives, n: seq.length - 1 });
        if (lives <= 0) {
          over = true; status.textContent = KP.t('wc_loseTitle');
          KP.v6.lose(holder, ctx, { title: KP.t('wc_loseTitle'), subKey: 'wc_loseSub', vars: { n: pos } });
        }
      }
      paint();
    }
  });
})();
