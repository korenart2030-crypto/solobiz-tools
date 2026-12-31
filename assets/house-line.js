/* [KORENART #92909] 검색창 하단 하우스 1줄 배너 — 3종 로테이션 + 구독자(ad-free) 자동 숨김
   외부 광고 없음. DOM을 만들지 않고 이미 HTML에 있는 [data-house-line] 만 갱신한다. */
(function () {
  'use strict';
  var L = {
    ko: [['AI 정밀 인생 리포트','/play/fortune/ko/consult/','🔮'],
         ['무료 정밀 분석 → AI 리포트 자동 연계','/play/fortune/ko/','✨'],
         ['광고 0% 구독','#passes','🚫']],
    en: [['AI Life Guide','/play/fortune/en/consult/','🔮'],
         ['Free fortune reading → AI Life Guide','/play/fortune/en/','✨'],
         ['Ad-free subscription · 0% ads','#passes','🚫']],
    ja: [['AI 精密 自己分析レポート','/play/fortune/ja/consult/','🔮'],
         ['無料の占い・タロット → AI 精密 自己分析レポート','/play/fortune/ja/','✨'],
         ['広告 0% 月額プラン','#passes','🚫']],
    zh: [['AI 精密自我探索報告','/play/fortune/zh/consult/','🔮'],
         ['免費命理・塔羅 → AI 精密自我探索報告','/play/fortune/zh/','✨'],
         ['廣告 0% 訂閱方案','#passes','🚫']],
    de: [['KI-Reflexionsbericht','/play/fortune/de/consult/','🔮'],
         ['Kostenloses Horoskop & Tarot → KI-Reflexionsbericht','/play/fortune/de/','✨'],
         ['Werbefrei-Abo · 0 % Werbung','#passes','🚫']],
    fr: [['Rapport IA de Réflexion','/play/fortune/fr/consult/','🔮'],
         ['Thème astral & tarot gratuits → Rapport IA','/play/fortune/fr/','✨'],
         ['Abonnement sans pub · 0 % pub','#passes','🚫']],
    es: [['Guía IA de Vida','/play/fortune/es/consult/','🔮'],
         ['Astrología y tarot gratis → Guía IA','/play/fortune/es/','✨'],
         ['Suscripción sin anuncios · 0 % anuncios','#passes','🚫']]
  };
  var INTERVAL = 4500;

  function lang() {
    var h = (document.documentElement.lang || 'ko').toLowerCase().split('-')[0];
    return L[h] ? h : 'en';
  }
  /* 구독자(무광고) 판정 — sub-modal 의 isSubscribed(m) · member.fn1.isAdFree() · play/adfree.js 와 같은 기준 */
  function isSubscribed() {
    try {
      if (window.KorenartMember && typeof window.KorenartMember.isAdFree === 'function' && window.KorenartMember.isAdFree()) return true;
      if (window.KNAdFree && typeof window.KNAdFree.isAdFree === 'function' && window.KNAdFree.isAdFree()) return true;
      if (window.KP_AD_FREE === true) return true;
      var m = null;
      try { m = JSON.parse(localStorage.getItem('korenart_member_v1') || 'null'); } catch (e) {}
      if (m) {
        if (m.ad_free === true) return true;
        if (m.ad_free !== false && m.ad_free_until) { var t = Date.parse(m.ad_free_until); if (isFinite(t) && t > Date.now()) return true; }
      }
      if (localStorage.getItem('korenart_adfree_v1') === '1' || localStorage.getItem('knplay_adfree_v1') === '1') return true;
    } catch (e) {}
    return false;
  }

  var els = [].slice.call(document.querySelectorAll('[data-house-line]'));
  if (!els.length) return;
  var msgs = L[lang()];
  var reduce = false;
  try { reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  function render(el, i) {
    var m = msgs[i % msgs.length];
    var icon = el.querySelector('.house-line__ico'), txt = el.querySelector('.house-line__txt'), go = el.querySelector('.house-line__go');
    if (icon) icon.textContent = m[2];
    if (txt) txt.textContent = m[0];
    if (go) go.textContent = '→';
    el.setAttribute('href', m[1]);
    if (i % msgs.length === 2) el.setAttribute('data-kn-subscribe', '1');
    else el.removeAttribute('data-kn-subscribe');
    el.setAttribute('aria-label', m[0]);
  }

  function applyHidden() {
    var hide = isSubscribed();
    for (var k = 0; k < els.length; k++) {
      els[k].hidden = hide;
      els[k].setAttribute('aria-hidden', hide ? 'true' : 'false');
    }
    document.documentElement.classList.toggle('kp-house-off', hide);
  }

  var idx = 0;
  for (var i = 0; i < els.length; i++) render(els[i], 0);
  applyHidden();

  if (!reduce && msgs.length > 1) {
    var timer = setInterval(function () {
      if (document.hidden) return;
      idx = (idx + 1) % msgs.length;
      for (var j = 0; j < els.length; j++) render(els[j], idx);
    }, INTERVAL);
    window.addEventListener('pagehide', function () { clearInterval(timer); });
  }

  /* 로그인·구독·해지 즉시 반영: sub-modal/member 가 쏘는 km:member + 다른 탭 storage + bfcache 복귀 */
  document.addEventListener('km:member', applyHidden);
  window.addEventListener('storage', function (e) {
    if (!e.key || /member|adfree|ad_free|knplay/i.test(e.key)) applyHidden();
  });
  window.addEventListener('pageshow', applyHidden);
  window.addEventListener('focus', applyHidden);
})();
