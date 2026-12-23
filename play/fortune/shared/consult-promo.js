/* ============================================================================
   KORENART · AI 정밀 상담 — 사주·운세 결과지 문맥 맞춤 카드 (2026-12-24)
   ----------------------------------------------------------------------------
   · 무료/일반 열람자: 섹션 사이 주제 맞춤 카드 3장 (애정 → 재물 → 진로·직업) + 맨 끝 카드 1장
   · 구독자 · 24시간 광고 없음(체험 포함): 본문 중간 0장 → 맨 끝 카드 1장만
   · 라벨 = "AI 정밀 상담 · 추천" (AD · 제휴 아님 — 자체 유료 서비스)
   · 단일 언어: 이 페이지 언어 사전(window.CONSULT_I18N)만 사용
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

  function isVip() {
    try { if (g.KTlLoop && typeof g.KTlLoop.isVip === 'function' && g.KTlLoop.isVip()) return true; } catch (e0) { }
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
      if (g.KPAdTrial && typeof g.KPAdTrial.active === 'function' && g.KPAdTrial.active()) return true;
      if (doc.documentElement && doc.documentElement.classList && doc.documentElement.classList.contains('kp-adfree-trial')) return true;
    } catch (e1) { }
    return false;
  }

  function cardHtml(topic) {
    if (!D || !D.rows) return '';
    var t = (D.promoTitles && D.promoTitles[topic]) ? topic : 'general';
    var title = (D.promoTitles && D.promoTitles[t]) || D.promoBadge || '';
    var rows = D.rows.map(function (r) {
      return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>';
    }).join('');
    var cmp = D.compareValue ? ('<tr class="ac-compare"><th scope="row">' + esc(D.compareLabel) + '</th><td><b>' + esc(D.compareValue) + '</b><small class="ac-cmp-note">' + esc(D.compareNote || '') + '</small></td></tr>') : '';
    var h = '<aside class="ac-card" data-consult-card="1" data-topic="' + esc(t) + '" aria-label="' + esc(D.promoBadge || title) + '">';
    h += '<div class="ac-head"><span class="ac-badge">' + esc(D.promoBadge || '') + '</span><a class="ac-cta ac-cta--top" href="consult/?topic=' + esc(t) + '">' + esc(D.promoCta || '') + '</a></div>';
    h += '<h3 class="ac-title">' + esc(title) + '</h3>';
    h += '<table class="ac-table"><tbody>' + rows + cmp + '</tbody></table>';
    h += '<p class="ac-cheap">💡 ' + esc(D.cheapLine || '') + '</p>';
    h += '<div class="ac-foot"><span class="ac-more">' + esc(D.promoMore || '') + '</span><a class="ac-cta" href="consult/?topic=' + esc(t) + '">' + esc(D.promoCta || '') + '</a></div>';
    h += '</aside>';
    return h;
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

  var MID = [
    { topic: 'love', sels: ['#sec-chart', '#sec-head'] },
    { topic: 'money', sels: ['#sec-board', '#sec-core'] },
    { topic: 'career', sels: ['#sec-zodiac', '#tarot-cross'] }
  ];

  function mount(root, opts) {
    root = root || doc.getElementById('report');
    if (!root || !D || !D.rows) return;
    /* 이전 렌더 카드 제거 (재렌더 대비) */
    Array.prototype.slice.call(root.querySelectorAll('[data-consult-card="1"]')).forEach(function (n) { n.remove(); });
    var vip = isVip();
    if (!vip) {
      for (var i = 0; i < MID.length; i++) {
        var anchor = findAnchor(root, MID[i].sels);
        if (!anchor) continue;
        var wrap = doc.createElement('div');
        wrap.innerHTML = cardHtml(MID[i].topic);
        var card = wrap.firstChild;
        if (card) insertAfter(anchor, card);
      }
    }
    /* 맨 끝 카드 — 무료·구독자 모두 1장 */
    var endTopic = (opts && opts.topic) || 'general';
    var endAnchor = root.querySelector('#sec-method') || root.querySelector('#reviews') || root.querySelector('#sec-related');
    var ew = doc.createElement('div');
    ew.innerHTML = cardHtml(endTopic);
    var endCard = ew.firstChild;
    if (endCard) {
      if (endAnchor && endAnchor.parentNode) insertAfter(endAnchor, endCard);
      else root.appendChild(endCard);
    }
    try { root.setAttribute('data-consult-promo', vip ? 'vip-end-only' : 'free-mid-and-end'); } catch (e) { }
  }

  /* WAVE3 (#68794) — AI 정밀 상담 카드 정돈: 이모지 제거 + 720px 좌측정렬 래퍼 */
  function w3Plain(s) {
    try { return String(s == null ? '' : s).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '').replace(/\s{2,}/g, ' ').trim(); } catch (e) { return String(s == null ? '' : s); }
  }
  /* 2026-12-24 — 사주·운세 메인 메뉴(/play/fortune/{lang}/) 상단에 「🔮 AI 정밀 상담」 대표 카드/버튼 고정 노출 */
  function mountMainFeature() {
    try {
      var path = String(location.pathname || '');
      if (!/\/fortune\/[a-z]{2}\/?(index\.html)?$/.test(path)) return;
      if (doc.querySelector('[data-consult-feature="1"]')) return;
      var hero = doc.querySelector('header.hero') || doc.querySelector('.hero');
      if (!hero || !hero.parentNode) return;
      var el = doc.createElement('section');
      el.className = 'ac-feature';
      el.setAttribute('data-consult-feature', '1');
      el.setAttribute('aria-label', D.heroTitle || 'AI');
      var h = '<div class="ac-feature__in">';
      h += '<span class="ac-feature__badge">' + esc(w3Plain(D.promoBadge || D.badge || '')) + '</span>';
      h += '<h2 class="ac-feature__t">' + esc(w3Plain(D.heroTitle || '')) + '</h2>';
      h += '<p class="ac-feature__d">' + esc(w3Plain(D.hubDesc || D.promoMore || '')) + '</p>';
      h += '<p class="ac-feature__note">' + esc(w3Plain(D.trustLine || '')) + '</p>';
      h += '<a class="ac-feature__btn" href="consult/">' + esc(w3Plain(D.hubCta || D.promoCta || D.ctaStart || '')) + '</a>';
      h += '</div>';
      el.innerHTML = h;
      hero.parentNode.insertBefore(el, hero.nextSibling);
    } catch (e) { }
  }

  /* 2026-12-24 v3 (#66904) — 사주·운세 메인(/play/fortune/{lang}/) 맨 아래에도 「🔮 AI 정밀 상담」 대표 카드 */
  function mountMainBottom() {
    try {
      var path = String(location.pathname || '');
      if (!/\/fortune\/[a-z]{2}\/?(index\.html)?$/.test(path)) return;
      if (doc.querySelector('[data-consult-feature="bottom"]')) return;
      var main = doc.querySelector('main') || doc.body;
      if (!main) return;
      var el = doc.createElement('section');
      el.className = 'ac-feature ac-feature--bottom';
      el.setAttribute('data-consult-feature', 'bottom');
      el.setAttribute('aria-label', D.heroTitle || 'AI');
      var h = '<div class="ac-feature__in">';
      h += '<span class="ac-feature__badge">' + esc(w3Plain(D.promoBadge || D.badge || '')) + '</span>';
      h += '<h2 class="ac-feature__t">' + esc(w3Plain(D.heroTitle || '')) + '</h2>';
      h += '<p class="ac-feature__d">' + esc(w3Plain(D.hubTitle || '')) + '</p>';
      h += '<p class="ac-feature__d">' + esc(w3Plain(D.hubDesc || D.promoMore || '')) + '</p>';
      if (D.trustLine) h += '<p class="ac-feature__note">' + esc(w3Plain(D.trustLine)) + '</p>';
      h += '<a class="ac-feature__btn" href="consult/">' + esc(w3Plain(D.hubCta || D.promoCta || D.ctaStart || '')) + '</a>';
      h += '</div>';
      el.innerHTML = h;
      main.appendChild(el);
    } catch (e) { }
  }

  try {
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', function () { mountMainFeature(); mountMainBottom(); });
    else setTimeout(function () { mountMainFeature(); mountMainBottom(); }, 0);
    setTimeout(function () { mountMainFeature(); mountMainBottom(); }, 600);
  } catch (e) { }

  g.ConsultPromo = { mount: mount, mountMainFeature: mountMainFeature, mountMainBottom: mountMainBottom, isVip: isVip, cardHtml: cardHtml, lang: LANG };
})(window);
