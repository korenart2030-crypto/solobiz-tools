/* KORENART — small 「커뮤니티」 pill next to the fixed 「내 보관함」 chip (all tabs · single-language · same tab)
 * 2026-12-24 kcx community-activation patch (#70381) — staged; applied by community_patch/apply.py.
 * - Reads the page language from the URL path (/store|play|shop/.. /{lang}/..) or <html data-lang|lang>.
 * - Finds the 「내 보관함」 chip rendered by my-shortcuts.js (book tab) / recent-favs.js (game·fortune tabs)
 *   — [data-ms-vault] / [data-rfs-vault] — and groups the two navigation links beside the heading.
 * - shop page has no vault chip: the pill goes into the shop top bar (.sh-grp) instead.
 * - No target="_blank" (same window), no numeric reward copy, single language only.
 * - Keeps watching with a MutationObserver because the vault chip is rendered asynchronously.
 */
(function () {
  'use strict';
  if (window.__KCX_COMMUNITY_PILL__) return;
  window.__KCX_COMMUNITY_PILL__ = true;

  var LANGS = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];
  var LABEL = { ko: '커뮤니티', en: 'Community', ja: 'コミュニティ', zh: '社群', de: 'Community', fr: 'Communauté', es: 'Comunidad' };

  function normLang(v) {
    v = String(v || '').toLowerCase();
    if (v.indexOf('zh') === 0) return 'zh';
    v = v.slice(0, 2);
    return LANGS.indexOf(v) >= 0 ? v : '';
  }
  function detectLang() {
    try {
      var m = String(location.pathname || '').match(/\/(?:store|play|fortune|shop)\/(?:(?:fortune|consult)\/)?([a-z]{2})(?:\/|$)/);
      if (m) { var l1 = normLang(m[1]); if (l1) return l1; }
      var d = document.documentElement || {};
      var l2 = normLang(d.getAttribute('data-lang') || d.getAttribute('lang') || '');
      if (l2) return l2;
    } catch (e) {}
    return 'en';
  }
  var LANG = detectLang();

  function targetCat() {
    try {
      var p = String(location.pathname || '');
      if (/\/store\//.test(p)) return 'qna';
      if (/\/play\/fortune\//.test(p)) return 'fortune';
      if (/\/play\//.test(p)) return 'game';
      if (/\/shop\//.test(p)) return 'qna';
    } catch (e) {}
    return 'qna';
  }
  function href() {
    return 'https://korenart.kr/community/' + LANG + '/?cat=' + targetCat();
  }
  function makePill() {
    var a = document.createElement('a');
    a.className = 'kcx-pill';
    a.setAttribute('data-kcx-pill', '1');
    a.setAttribute('href', href());
    a.textContent = '💬 ' + LABEL[LANG];
    return a;
  }

  function place() {
    try {
      if (document.querySelector('[data-kcx-pill]')) return true;
      // Share the shortcut header with the library link. Older versions have only a row.
      var actions = document.querySelector('.kcx-shortcuts .kcx-pillwrap');
      if (actions) {
        actions.appendChild(makePill());
        return true;
      }
      var v = document.querySelector('[data-ms-vault], [data-rfs-vault]');
      if (v && v.parentNode && v.parentNode.parentNode) {
        var row = v.parentNode;
        var wrap = document.createElement('div');
        wrap.className = 'kcx-pillwrap';
        wrap.appendChild(makePill());
        row.parentNode.insertBefore(wrap, row.nextSibling);
        return true;
      }
      /* 2) shop tab — no vault chip by design: pill sits in the top bar next to the language switch */
      var grp = document.querySelector('.sh-grp') || document.querySelector('.cm-grp');
      if (grp) { grp.appendChild(makePill()); return true; }
    } catch (e) {}
    return false;
  }

  function boot() {
    place();
    /* the shortcut bar re-renders itself (my-shortcuts.js wipes its host) — re-place whenever the pill disappears */
    try {
      var mo = new MutationObserver(function () { if (!document.querySelector('[data-kcx-pill]')) place(); });
      mo.observe(document.body || document.documentElement, { childList: true, subtree: true });
    } catch (e) {}
    var tries = 0;
    var iv = setInterval(function () { tries++; if (place() || tries >= 40) clearInterval(iv); }, 250);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
