/* GAMEOK v7 — 4개국 언어 선택·자동 감지·유지 + 맨 위로 버튼 (2026-12-21)
   우선순위: ?lang= 파라미터 > 사용자가 직접 누른 저장 선택(localStorage knplay_lang_v1) > 자동 감지(국가 힌트 → 브라우저 언어 → 시간대) > en
   자동 감지: navigator.languages / country hint(?cc=, window.KN_COUNTRY, meta[name=kn-country], cookie cf-ipcountry·kn_country) / Intl timeZone */
(function () {
  'use strict';
  var KP = window.KP = window.KP || {};
  var VALID = { ko: 1, en: 1, ja: 1, zh: 1, de: 1, fr: 1, es: 1 };
  var KEY = 'knplay_lang_v1';
  function normLang(v) {
    if (!v) return '';
    v = String(v).toLowerCase().replace('_', '-');
    if (VALID[v]) return v;
    if (/^(kr|ko)/.test(v)) return 'ko';
    if (/^(jp|ja)/.test(v)) return 'ja';
    if (/^(tw|hk|mo|zh-tw|zh-hk|zh-hant|zh-mo)/.test(v)) return 'zh';
    if (/^zh$/.test(v)) return 'zh';
    if (/^de/.test(v)) return 'de';
    if (/^fr/.test(v)) return 'fr';
    if (/^es/.test(v)) return 'es';
    if (/^en/.test(v)) return 'en';
    return '';
  }
  function getParam(name) {
    try { return new URLSearchParams(location.search).get(name) || ''; } catch (e) { return ''; }
  }
  function stored() {
    try { var v = localStorage.getItem(KEY); return VALID[v] ? v : ''; } catch (e) { return ''; }
  }
  function countryHint() {
    var cc = (getParam('cc') || '').toUpperCase();
    if (!cc) { try { cc = String(window.KN_COUNTRY || '').toUpperCase(); } catch (e) {} }
    if (!cc) { try { var m = document.querySelector('meta[name="kn-country"]'); if (m && m.content) cc = m.content.toUpperCase(); } catch (e) {} }
    if (!cc) {
      try {
        var ck = document.cookie || '';
        var m1 = ck.match(/(?:^|;\s*)(?:cf-ipcountry|kn_country)=([A-Za-z]{2})/);
        if (m1) cc = m1[1].toUpperCase();
      } catch (e) {}
    }
    return cc;
  }
  function detectAuto() {
    /* 1) 브라우저 언어 목록 (navigator.languages → navigator.language) */
    var langs = [];
    try { if (navigator.languages && navigator.languages.length) langs = Array.prototype.slice.call(navigator.languages); } catch (e) {}
    try { if (navigator.language) langs.push(navigator.language); } catch (e) {}
    for (var i = 0; i < langs.length; i++) {
      var t = String(langs[i] || '').toLowerCase().replace('_', '-');
      if (/^ko(\b|-)/.test(t)) return 'ko';
      if (/^ja(\b|-)/.test(t)) return 'ja';
      if (/^zh-(tw|hk|mo|hant)(\b|-)/.test(t) || t === 'zh') return 'zh';
      if (/^de(\b|-)/.test(t)) return 'de';
      if (/^fr(\b|-)/.test(t)) return 'fr';
      if (/^es(\b|-)/.test(t)) return 'es';
      if (/^en(\b|-)/.test(t)) return 'en';
    }
    /* 2) 국가 힌트 (Cloudflare/Workers CF-IPCountry 연동용) */
    var cc = countryHint();
    if (cc) {
      if (cc === 'KR') return 'ko';
      if (cc === 'JP') return 'ja';
      if (cc === 'TW' || cc === 'HK' || cc === 'MO') return 'zh';
      if (cc === 'DE' || cc === 'AT' || cc === 'CH' || cc === 'LI') return 'de';
      if (cc === 'FR' || cc === 'BE' || cc === 'LU' || cc === 'MC') return 'fr';
      if (cc === 'ES' || cc === 'AD') return 'es';
      return 'en';
    }
    /* 3) 시간대 */
    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    if (/Seoul|Pyongyang/.test(tz)) return 'ko';
    if (/Tokyo/.test(tz)) return 'ja';
    if (/Taipei|Hong_Kong|Macau/.test(tz)) return 'zh';
    if (/Berlin|Vienna|Zurich/.test(tz)) return 'de';
    if (/Paris/.test(tz)) return 'fr';
    if (/Madrid/.test(tz)) return 'es';
    return 'en';
  }
  /* 2026-12-23 u1 — 언어 고정: URL 경로 언어(/ko/ …) > <html lang> > ?lang= > 저장값 > 자동감지 */
  function resolve() {
    var pn = String(location.pathname || '').replace(/\\/g, '/');
    var mp = pn.match(/\/(ko|en|ja|zh|de|fr|es)(?:\/|$)/);
    if (mp) return { lang: normLang(mp[1]), source: 'path' };
    var h = '';
    try { h = normLang(document.documentElement.getAttribute('lang') || document.documentElement.getAttribute('data-lang') || ''); } catch (e) {}
    if (h) return { lang: h, source: 'html' };
    var p = normLang(getParam('lang'));
    if (p) return { lang: p, source: 'url' };
    var s = stored();
    if (s) return { lang: s, source: 'stored' };
    return { lang: detectAuto(), source: 'auto' };
  }
  function currentLang() {
    var p = location.pathname.replace(/\\/g, '/');
    var m = p.match(/\/(ko|en|ja|zh|de|fr|es)\/(?:index\.html)?$/);
    if (m) return m[1];
    var h = (document.documentElement.getAttribute('lang') || 'ko').toLowerCase();
    return normLang(h) || 'ko';
  }
  function urlFor(code, keepLangParam) {
    var u = new URL(location.href);
    var isRoot = !/\/(ko|en|ja|zh|de|fr|es)\/(?:index\.html)?$/.test(u.pathname);
    var base = isRoot ? u.pathname.replace(/[^\/]*$/, '') : u.pathname.replace(/\/(ko|en|ja|zh|de|fr|es)\/(?:index\.html)?$/, '/');
    u.pathname = base + code + '/';
    if (keepLangParam) u.searchParams.set('lang', code); else u.searchParams.delete('lang');
    try { if (window.GAMEOK_APP_MODE === true) u.searchParams.set('app', 'store'); } catch (e) {}
    return u.pathname + u.search + u.hash;
  }
  function setManual(code) {
    if (!VALID[code]) return;
    try { localStorage.setItem(KEY, code); } catch (e) {}
  }
  function markActive(code) {
    var btns = document.querySelectorAll('[data-set-lang]');
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute('data-set-lang') === code;
      btns[i].classList.toggle('is-on', on);
      if (on) btns[i].setAttribute('aria-current', 'true'); else btns[i].removeAttribute('aria-current');
    }
    var eus = document.querySelectorAll('[data-lang-eu]');
    for (var j = 0; j < eus.length; j++) eus[j].classList.toggle('is-on', code === 'de' || code === 'fr' || code === 'es');
  }
  function bindSwitchers() {
    var cur = currentLang();
    markActive(cur);
    var btns = document.querySelectorAll('[data-set-lang]');
    for (var i = 0; i < btns.length; i++) {
      (function (el) {
        el.addEventListener('click', function (ev) {
          var code = el.getAttribute('data-set-lang');
          if (!VALID[code]) return;
          ev.preventDefault();
          setManual(code);
          markActive(code);
          if (code === cur) {
            /* 같은 언어를 눌러도 URL 상태(?lang=)를 즉시 반영 */
            try {
              var u = new URL(location.href); u.searchParams.set('lang', code);
              history.replaceState(null, '', u.pathname + u.search + u.hash);
            } catch (e) {}
            return;
          }
          location.href = urlFor(code, true);
        });
      })(btns[i]);
    }
    /* EU 드롭다운(🌐 Deutsch · Français · Español) 열기/닫기 */
    function closeEuMenus() {
      var all = document.querySelectorAll('.langbar__menu');
      for (var m = 0; m < all.length; m++) all[m].hidden = true;
      var tgl = document.querySelectorAll('[data-lang-toggle]');
      for (var t2 = 0; t2 < tgl.length; t2++) tgl[t2].setAttribute('aria-expanded', 'false');
    }
    var tg = document.querySelectorAll('[data-lang-toggle]');
    for (var k = 0; k < tg.length; k++) {
      (function (btn) {
        btn.addEventListener('click', function (ev) {
          ev.preventDefault(); ev.stopPropagation();
          var eu = btn.parentNode, menu = eu ? eu.querySelector('.langbar__menu') : null;
          if (!menu) return;
          var open = menu.hidden;
          closeEuMenus();
          if (open) { menu.hidden = false; btn.setAttribute('aria-expanded', 'true'); }
        });
      })(tg[k]);
    }
    document.addEventListener('click', function (ev) {
      var t3 = ev.target, inside = false;
      while (t3 && t3 !== document) { if (t3.classList && t3.classList.contains('langbar__eu')) { inside = true; break; } t3 = t3.parentNode; }
      if (!inside) closeEuMenus();
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') closeEuMenus();
    });
  }
  /* 오른쪽 아래 ↑ 맨 위로 버튼 (하던 게임 복귀 뱃지와 겹치지 않게 아래쪽 고정) */
  function initTopBtn() {
    if (document.getElementById('kn-top')) return;
    var b = document.createElement('button');
    b.id = 'kn-top'; b.className = 'kn-top'; b.type = 'button';
    b.setAttribute('aria-label', 'Top');
    b.setAttribute('data-kn-top', '1');
    b.textContent = '↑';
    b.addEventListener('click', function () {
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
    });
    document.body.appendChild(b);
    function upd() {
      var show = (window.scrollY || document.documentElement.scrollTop || 0) > 240 && !document.body.classList.contains('playing');
      b.classList.toggle('is-on', !!show);
    }
    window.addEventListener('scroll', upd, { passive: true });
    upd();
  }
  KP.lang = {
    KEY: KEY, resolve: resolve, detectAuto: detectAuto, currentLang: currentLang, urlFor: urlFor,
    setManual: setManual, bind: bindSwitchers, initTopBtn: initTopBtn, normLang: normLang, countryHint: countryHint
  };
  function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }
  ready(function () {
    /* 경로 언어가 있으면 저장값을 그 언어로 덮어쓴다(옛 저장값이 다른 언어 페이지로 끌고 가지 못하게) */
    try {
      var r = resolve();
      if (r && (r.source === 'path' || r.source === 'html') && r.lang) setManual(r.lang);
    } catch (e) {}
    try { bindSwitchers(); } catch (e) {}
    try { initTopBtn(); } catch (e) {}
  });
})();
