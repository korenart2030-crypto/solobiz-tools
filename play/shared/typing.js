/* GAMEOK v6(pack3) — 타자 스피드 (4개국 문장 정확히 치기 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function data() { return (KP.data && KP.data.v6banks && KP.data.v6banks.typing) || { stages: [] }; }
  KP.logic = KP.logic || {};
  KP.logic.typing = { STAGES: STAGES, data: data };

  KP.register('typing', {
    titleKey: 'g_typing', stages: STAGES,
    render: function (root, ctx) {
      var S = data().stages[ctx.stage]; if (!S) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var text = S.text, chars = Array.from(text), over = false, started = 0, timerId = null, modalBase = 0;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-ty-status': '1', text: KP.t('ty_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-ty-chip': '1' });
      var msg = KP.v6.msg();
      var target = KP.h('div', { 'data-ty-text': '1' });
      target.style.cssText = 'font-size:20px;font-weight:900;line-height:1.9;letter-spacing:1px;background:#FFFFFF;border:2px solid #123329;border-radius:14px;padding:12px 14px;max-width:520px;width:100%;text-align:center;word-break:break-word';
      var input = KP.h('input', { type: 'text', class: 'v6btn', 'data-ty-input': '1', placeholder: KP.t('ty_placeholder'), inputmode: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
      input.style.cssText = 'width:100%;max-width:520px;font-size:18px;padding:12px;text-align:center;font-weight:800;border:2px solid #0E7C66;border-radius:14px;background:#FFFDF5;color:#123329';
      var bar = KP.h('div', { class: 'v6timer' }, [KP.h('div', { class: 'v6timer__fill', style: 'width:0%' })]);
      var holder = KP.h('div');
      var wrap = KP.h('div', { class: 'v6wrap' }, [target, bar, input, msg, holder]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(wrap);
      ctx.onCleanup(function () { over = true; if (timerId) clearInterval(timerId); });

      function paint() {
        var val = Array.from(input.value || '');
        target.innerHTML = '';
        chars.forEach(function (c, i) {
          var sp = KP.h('span', { text: c === ' ' ? '␣' : c });
          sp.style.color = i < val.length ? (val[i] === c ? '#1E8449' : '#C0392B') : '#123329';
          if (i < val.length && val[i] !== c) sp.style.background = '#FDE2DE';
          target.appendChild(sp);
        });
        var correct = 0; for (var i = 0; i < Math.min(val.length, chars.length); i++) if (val[i] === chars[i]) correct++;
        var pct = Math.round(correct / Math.max(chars.length, val.length, 1) * 100);
        bar.firstChild.style.width = pct + '%';
        /* KORENART-GAMEPAUSE-20261224 — 모달이 열려 있던 시간은 타자 속도 계산에서 뺀다 */
        var modalShift = (window.KP && KP.modalPausedMs) ? (KP.modalPausedMs() - modalBase) : 0;
        var secs = started ? Math.round((Date.now() - modalShift - started) / 100) / 10 : 0;
        chip.textContent = KP.t('ty_chip', { p: pct, s: secs });
        KP.logic.typing.live = { len: val.length, pct: pct, over: over };
        return pct;
      }
      function update(e) {
        if (over) return;
        if (!started) { started = Date.now(); try { if (window.KP && KP.modalPausedMs) modalBase = KP.modalPausedMs(); } catch (eMB) {} timerId = setInterval(function () { if (!over) paint(); }, 100); }
        var pct = paint();
        if (!e.isComposing && (input.value || '') === text) {
          over = true; if (timerId) clearInterval(timerId);
          var modalShiftW = (window.KP && KP.modalPausedMs) ? (KP.modalPausedMs() - modalBase) : 0;
          var secs = Math.round((Date.now() - modalShiftW - started) / 100) / 10;
          status.textContent = KP.t('ty_win');
          KP.v6.win(holder, ctx, { title: KP.t('ty_win'), subKey: 'ty_winSub', vars: { p: pct, s: secs }, speak: KP.t('ty_win') });
        }
      }
      input.addEventListener('input', update);
      input.addEventListener('compositionend', update);
      paint();
      setTimeout(function () { try { input.focus(); } catch (e) {} }, 60);
    }
  });
})();
