/* [KORENART #92909 · #118644/#118699] 검색창 하단 하우스 1줄 배너 — 가중치 로테이션 + 구독자(ad-free) 자동 숨김
   일반 페이지: 말로하자 40% · 광고 0% 구독 30% · AI 정밀 인생 리포트 20% · 무료 분석 10% (10칸 슬롯 4/3/2/1)
   운세·타로 페이지(/play/fortune/): AI 정밀 인생 리포트 50% · 말로하자 25% · 광고 0% 구독 25% (8칸 슬롯 4/2/2)
   외부 광고 없음. DOM을 만들지 않고 이미 HTML에 있는 [data-house-line] 만 갱신한다.
   무작위 초기 오프셋 + 5초 순환(탭이 숨겨지면 멈춤). */
(function () {
  'use strict';
  /* 말로하자 7개국 정본 앱 이름 — voicenotes/{lang}/index.html 의 appname·title 그대로 */
  var VN = { ko: 'ko', en: 'en', ja: 'ja', zh: 'zh-tw', de: 'de', fr: 'fr', es: 'es' };
  var L = {
    ko: { vn: ['말로하자 — 말로 쓰면 끝나는 문자·메모', '🎤'],
          consult: ['AI 정밀 인생 리포트', '🔮'],
          fortune: ['무료 정밀 분석 → AI 리포트 자동 연계', '✨'],
          passes: ['광고 0% 구독', '🚫'] },
    en: { vn: ['SayNSend — Voice Text & Memo', '🎤'],
          consult: ['AI Life Guide', '🔮'],
          fortune: ['Free fortune reading → AI Life Guide', '✨'],
          passes: ['Ad-free subscription · 0% ads', '🚫'] },
    ja: { vn: ['声でおくる — 声で文字・メモ送信', '🎤'],
          consult: ['AI 精密 自己分析レポート', '🔮'],
          fortune: ['無料の占い・タロット → AI 精密 自己分析レポート', '✨'],
          passes: ['広告 0% 月額プラン', '🚫'] },
    zh: { vn: ['用講的 — 說話轉文字・傳訊息', '🎤'],
          consult: ['AI 精密自我探索報告', '🔮'],
          fortune: ['免費命理・塔羅 → AI 精密自我探索報告', '✨'],
          passes: ['廣告 0% 訂閱方案', '🚫'] },
    de: { vn: ['EinfachSagen — Sprache zu Text', '🎤'],
          consult: ['KI-Reflexionsbericht', '🔮'],
          fortune: ['Kostenloses Horoskop & Tarot → KI-Reflexionsbericht', '✨'],
          passes: ['Werbefrei-Abo · 0 % Werbung', '🚫'] },
    fr: { vn: ['Dis-le — Voix en texte et mémo', '🎤'],
          consult: ['Rapport IA de Réflexion', '🔮'],
          fortune: ['Thème astral & tarot gratuits → Rapport IA', '✨'],
          passes: ['Abonnement sans pub · 0 % pub', '🚫'] },
    es: { vn: ['SoloHabla — Voz a texto y nota', '🎤'],
          consult: ['Guía IA de Vida', '🔮'],
          fortune: ['Astrología y tarot gratis → Guía IA', '✨'],
          passes: ['Suscripción sin anuncios · 0 % anuncios', '🚫'] }
  };
  var INTERVAL = 5000;
  /* 10칸 배열 가중치 4/3/2/1 — 이웃 칸은 같은 문구가 아니고, 10칸을 다 돌면 정확히 40/30/20/10% */
  var SLOTS = ['vn', 'passes', 'consult', 'vn', 'fortune', 'vn', 'passes', 'consult', 'vn', 'passes'];
  /* 운세·타로(/play/fortune/) 페이지 — 8칸 4/2/2 = 50/25/25% */
  var SLOTS_FORTUNE = ['consult', 'vn', 'consult', 'passes', 'consult', 'vn', 'consult', 'passes'];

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
  var code = lang();
  var M = L[code];
  var slots = location.pathname.indexOf('/play/fortune/') !== -1 ? SLOTS_FORTUNE : SLOTS;
  var reduce = false;
  try { reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  function hrefOf(key) {
    if (key === 'vn') return '/voicenotes/' + VN[code] + '/';
    if (key === 'consult') return '/play/fortune/' + code + '/consult/';
    if (key === 'fortune') return '/play/fortune/' + code + '/';
    return '#passes';
  }

  function render(el, i) {
    var key = slots[i % slots.length];
    var m = M[key];
    var icon = el.querySelector('.house-line__ico'), txt = el.querySelector('.house-line__txt'), go = el.querySelector('.house-line__go');
    if (icon) icon.textContent = m[1];
    if (txt) txt.textContent = m[0];
    if (go) go.textContent = '→';
    el.setAttribute('href', hrefOf(key));
    if (key === 'passes') el.setAttribute('data-kn-subscribe', '1');
    else el.removeAttribute('data-kn-subscribe');
    el.setAttribute('data-house-line-key', key);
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

  var idx = Math.floor(Math.random() * slots.length); /* 무작위 초기 오프셋 */
  for (var i = 0; i < els.length; i++) render(els[i], idx);
  applyHidden();

  if (!reduce && slots.length > 1) {
    var timer = setInterval(function () {
      if (document.hidden) return;
      idx = (idx + 1) % slots.length;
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
