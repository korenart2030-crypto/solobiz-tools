/* sub-cancel-link.js — 7개국 '구독 관리·해지' 링크 (2026-12-23 · #64118/#64123)
   · 한국(ko)  = Groble 주문조회(구독 해지) https://www.groble.im/manage/purchase
   · 해외(en/ja/zh/de/fr/es) = Polar 고객 포털 https://polar.sh/solobiz-tools/portal?locale=…
   · 로그인 회원의 sub_source(groble|polar|creem)가 언어 기본값과 다르면 해당 포털로 자동 전환 */
(function () {
  'use strict';
  var GROBLE = 'https://www.groble.im/manage/purchase';
  var POLAR = 'https://polar.sh/solobiz-tools/portal';
  var LOC = { ko: 'ko', en: 'en', ja: 'ja', zh: 'zh-TW', de: 'de', fr: 'fr', es: 'es' };
  function pageLang() {
    var m = String(location.pathname || '').match(/\/(ko|en|ja|zh|de|fr|es)(?:\/|$)/i);
    if (m) return m[1].toLowerCase();
    var h = String((document.documentElement && document.documentElement.getAttribute('lang')) || '').toLowerCase();
    return LOC[h] ? h : 'en';
  }
  function apply() {
    var a = document.querySelector('a[data-km-cancel-link]');
    if (!a) return;
    var l = pageLang();
    var src = '';
    try { var m = JSON.parse(localStorage.getItem('korenart_member_v1') || 'null'); src = String((m && m.sub_source) || '').toLowerCase(); } catch (e) {}
    var url;
    if (src === 'groble') url = GROBLE;
    else if (src === 'polar' || src === 'creem') url = POLAR + '?locale=' + LOC[l];
    else url = (l === 'ko') ? GROBLE : POLAR + '?locale=' + LOC[l];
    a.setAttribute('href', url);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  else apply();
  window.addEventListener('storage', apply);
})();
