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
