/* ============================================================================
   KORENART · AI 정밀 인생 상담 — 사주·운세 결과지 문맥 맞춤 카드 (2026-12-25 Wave 15.3)
   ----------------------------------------------------------------------------
   · 과부하 축소: 중간 카드 3장 → 1장 (결과지 슬림 C3) + 맨 끝 카드 1장 (C1 미니 카드) = 최대 2장
   · 구독자 · 광고 없음 체험(KPAdTrial 포함): 중간 0장 → 맨 끝 1장
   · 상단 대표 카드 ac-feature → 슬림(ac-feature--slim, ~100px): 제목 + 신뢰 한 줄 + CTA
   · 4기둥 신뢰 문구: window.KPV15Trust (kp-trust-card.js) 에서 7개국 단일언어로 읽는다
   · 라벨 = "AI 정밀 인생 상담 · 추천" (AD · 제휴 아님 — 자체 유료 서비스)
   · 새 자동 팝업 0 · 게임 결과 모달 0
   ============================================================================ */
(function (g) {
  'use strict';
  var doc = document;
  var D = g.CONSULT_I18N || {};
  var LANGS = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];
  var LANG = (function () {
    var dl = String((doc.documentElement && doc.documentElement.getAttribute('data-lang')) || '').toLowerCase();
    if (LANGS.indexOf(dl) >= 0) return dl;
    var hl = String((doc.documentElement && doc.documentElement.getAttribute('lang')) || 'en').toLowerCase();
    if (hl.indexOf('zh') === 0) return 'zh';
    hl = hl.slice(0, 2);
    return LANGS.indexOf(hl) >= 0 ? hl : 'en';
  })();
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function ls(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function jget(k) { try { return JSON.parse(ls(k) || 'null'); } catch (e) { return null; } }
  function T() { return g.KPV15Trust || null; }
  function copy() {
    var K = T();
    if (K && K.copy) { try { return K.copy(LANG); } catch (e) { } }
    return null;
  }

  /* Wave 15.4 (#74622 · #75161) — 슬림 배너 모바일 짧은 CTA 라벨 (한 줄 유지) */
  var CTA_SHORT = {"ko": "상담 받으러 가기 →", "en": "Start a reading →", "ja": "相談へ進む →", "zh": "前往諮詢 →", "de": "Zur Beratung →", "fr": "Voir la consultation →", "es": "Ir a la consulta →"};

  function isVip() {
    try { if (g.KTlLoop && typeof g.KTlLoop.isVip === 'function' && g.KTlLoop.isVip()) return true; } catch (e0) { }
    try { if (g.KPAdTrial && typeof g.KPAdTrial.active === 'function' && g.KPAdTrial.active()) return true; } catch (eAdj) { }
    try {
      if (ls('korenart_adfree_v1') === '1' || ls('knplay_adfree_v1') === '1') return true;
      if (g.KP_AD_FREE === true) return true;
      var u = jget('korenart_user_v1'); if (u && (u.ad_free === true || u.adFree === true)) return true;
      var m = jget('korenart_member_v1');
      if (m) {
        if (m.ad_free === true) return true;
        if (m.ad_free === false) return false;
        if (m.ad_free_until) { var tt = Date.parse(m.ad_free_until); if (isFinite(tt) && tt > Date.now()) return true; }
      }
    } catch (e1) { }
    return false;
  }

  /* C3 · 결과지 슬림 카드 (표 없음) */
  function cardHtml(topic) {
    topic = topic || 'general';
    var K = T();
    if (K && K.resultCardHtml) return K.resultCardHtml(LANG, topic);
    if (!D || !D.rows) return '';
    return '<aside class="ct-trust ct-trust--result" data-ct-trust="result" data-topic="' + esc(topic) + '">' +
      '<h3 class="ct-trust__t">' + esc(D.heroTitle || D.promoBadge || '') + '</h3>' +
      '<p class="ct-trust__line">' + esc(D.trustLine || '') + '</p>' +
      '<span class="ct-trust__cmp">' + esc(D.compareValue || '') + ' <small>' + esc(D.compareNote || '') + '</small></span>' +
      '<span class="ct-trust__foot">' + esc(D.honest || '') + '</span>' +
      '<a class="ct-trust__cta" target="_blank" rel="noopener" href="consult/?topic=' + esc(topic) + '">' + esc(D.promoCta || '') + '</a>' +
      '</aside>';
  }

  /* C1 · 맨 끝 미니 카드 */
  function endCardHtml(topic) {
    topic = topic || 'general';
    var K = T();
    if (K && K.miniCardHtml) {
      var title = '';
      try {
        var pt = D && D.promoTitles ? (D.promoTitles[topic] || D.promoTitles.general) : '';
        if (pt) title = K.naming(LANG) + ' — ' + pt;
      } catch (e0) { }
      return K.miniCardHtml(LANG, topic, title || '');
    }
    if (!D || !D.rows) return '';
    return '<aside class="ct-trust" data-ct-trust="mini" data-topic="' + esc(topic) + '">' +
      '<h3 class="ct-trust__t">' + esc(D.promoTitles && (D.promoTitles[topic] || D.promoTitles.general) || D.promoBadge || '') + '</h3>' +
      '<p class="ct-trust__line">' + esc(D.trustLine || '') + '</p>' +
      '<span class="ct-trust__cmp">' + esc(D.compareValue || '') + ' <small>' + esc(D.compareNote || '') + '</small></span>' +
      '<span class="ct-trust__foot">' + esc(D.honest || '') + '</span>' +
      '<a class="ct-trust__cta" target="_blank" rel="noopener" href="consult/?topic=' + esc(topic) + '">' + esc(D.promoCta || '') + '</a>' +
      '</aside>';
  }

  function insertAfter(anchor, node) {
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(node, anchor.nextSibling);
  }
  function findAnchor(root, sels) {
    for (var i = 0; i < sels.length; i++) {
      var el = root.querySelector(sels[i]);
      if (el) return el;
    }
    return null;
  }

  /* 중간 1장 — 결과지 맨 앞 차트/머리 다음에만 슬림 카드 1장 (옛 3장 → 1장) */
  var MID = [{ sels: ['#sec-chart', '#sec-head'] }];

  function mount(root, opts) {
    root = root || doc.getElementById('report');
    if (!root || (!D.rows && !T())) return;
    Array.prototype.slice.call(root.querySelectorAll('[data-consult-card="1"],[data-ct-trust]')).forEach(function (n) { n.remove(); });
    var vip = isVip();
    var endTopic = (opts && opts.topic) || 'general';
    if (!vip) {
      var anchor = findAnchor(root, MID[0].sels);
      if (anchor) {
        var wrap = doc.createElement('div');
        wrap.innerHTML = cardHtml(endTopic);
        var card = wrap.firstChild;
        if (card) { card.setAttribute('data-consult-card', '1'); insertAfter(anchor, card); }
      }
    }
    /* 맨 끝 카드 — 무료·구독자 모두 1장 */
    var endAnchor = root.querySelector('#sec-method') || root.querySelector('#reviews') || root.querySelector('#sec-related');
    var ew = doc.createElement('div');
    ew.innerHTML = endCardHtml(endTopic);
    var endCard = ew.firstChild;
    if (endCard) {
      endCard.setAttribute('data-consult-card', '1');
      if (endAnchor && endAnchor.parentNode) insertAfter(endAnchor, endCard);
      else root.appendChild(endCard);
    }
    var total = root.querySelectorAll('[data-consult-card="1"]').length;
    try { root.setAttribute('data-consult-promo', vip ? 'vip-end-only' : ('max2:' + total)); } catch (e) { }
  }

  function w3Plain(s) {
    try { return String(s == null ? '' : s).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '').replace(/\s{2,}/g, ' ').trim(); } catch (e) { return String(s == null ? '' : s); }
  }

  /* 상단 대표 카드 — 슬림(~100px): 배지 + 제목 + 신뢰 한 줄 + CTA */
  function mountMainFeature() {
    try {
      var path = String(location.pathname || '');
      if (!/\/fortune\/[a-z]{2}\/?(index\.html)?$/.test(path)) return;
      if (doc.querySelector('[data-consult-feature="1"]')) return;
      var hero = doc.querySelector('header.hero') || doc.querySelector('.hero');
      if (!hero || !hero.parentNode) return;
      var c = copy();
      var el = doc.createElement('section');
      el.className = 'ac-feature ac-feature--slim';
      el.setAttribute('data-consult-feature', '1');
      el.setAttribute('aria-label', (c && c.hero_title) || D.heroTitle || 'AI');
      var badge = (c && c.promo_badge) || D.promoBadge || '';
      var title = (c && c.hero_title) || D.heroTitle || '';
      var mini = '';
      /* 2026-12-25 육안검수 수정 — trust_line_mini 가 이미 '사람이 아닌 AI가 답합니다' 를 포함하므로 honest_short 를 덧붙이면 같은 말이 두 번 나온다(7개국 공통). 슬림 배너 부제는 trust_line_mini 한 줄만 쓴다. */
      if (c) mini = c.trust_line_mini;
      var h = '<div class="ac-feature__in">';
      h += '<span class="ac-feature__badge">' + esc(w3Plain(badge)) + '</span>';
      h += '<h2 class="ac-feature__t">' + esc(w3Plain(title)) + '</h2>';
      h += '<p class="ac-feature__mini">' + esc(w3Plain(mini)) + '</p>';
      h += '<a class="ac-feature__btn" href="consult/">' + esc(CTA_SHORT[LANG] || w3Plain((c && c.cta_link) || D.hubCta || D.promoCta || D.ctaStart || '')) + '</a>';
      h += '</div>';
      el.innerHTML = h;
      hero.parentNode.insertBefore(el, hero.nextSibling);
    } catch (e) { }
  }

  /* 메인 맨 아래 대표 카드 — 신뢰 문구는 KPV15Trust 기준 */
  function mountMainBottom() {
    try {
      var path = String(location.pathname || '');
      if (!/\/fortune\/[a-z]{2}\/?(index\.html)?$/.test(path)) return;
      if (doc.querySelector('[data-consult-feature="bottom"]')) return;
      var main = doc.querySelector('main') || doc.body;
      if (!main) return;
      var c = copy();
      var el = doc.createElement('section');
      el.className = 'ac-feature ac-feature--bottom';
      el.setAttribute('data-consult-feature', 'bottom');
      el.setAttribute('aria-label', (c && c.hero_title) || D.heroTitle || 'AI');
      var h = '<div class="ac-feature__in">';
      h += '<span class="ac-feature__badge">' + esc(w3Plain((c && c.promo_badge) || D.promoBadge || D.badge || '')) + '</span>';
      h += '<h2 class="ac-feature__t">' + esc(w3Plain((c && c.hero_title) || D.heroTitle || '')) + '</h2>';
      h += '<p class="ac-feature__d">' + esc(w3Plain(D.hubDesc || D.promoMore || '')) + '</p>';
      if (c && c.trust_line_mini) h += '<p class="ac-feature__note">' + esc(w3Plain(c.trust_line_mini)) + '</p>';
      h += '<a class="ac-feature__btn" href="consult/">' + esc(w3Plain((c && c.cta_link) || D.hubCta || D.promoCta || D.ctaStart || '')) + '</a>';
      h += '</div>';
      el.innerHTML = h;
      main.appendChild(el);
    } catch (e) { }
  }

  /* 부트: KPV15Trust(kp-trust-card.js · defer) 가 아직 없으면 그리지 않고 기다렸다가 다시 시도한다.
     2026-12-25 라이브 실측 적발 — 첫 방문처럼 defer 스크립트가 600ms 보다 늦게 끝나면 슬림 배너가
     부제 없는 빈 줄(h=60)로 먼저 그려지고, 뒤따른 호출은 data-consult-feature 가드에 막혀 영영 비어 있었다. */
  try {
    var _bootTries = 0;
    var _tryBoot = function () {
      if (copy()) { mountMainFeature(); mountMainBottom(); return; }
      if (_bootTries++ < 100) { setTimeout(_tryBoot, 150); return; }   /* 최대 15초 대기 — 그래도 없으면 기존 폴백으로 그린다 */
      mountMainFeature(); mountMainBottom();
    };
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', _tryBoot);
    else setTimeout(_tryBoot, 0);
    setTimeout(_tryBoot, 600);
  } catch (e) { }

  g.ConsultPromo = { mount: mount, mountMainFeature: mountMainFeature, mountMainBottom: mountMainBottom, isVip: isVip, cardHtml: cardHtml, endCardHtml: endCardHtml, lang: LANG };
})(window);
