/* =====================================================================
   별빛 타로 · 꿈해몽 — 리포트 하단 제휴 파트너 (한국 전용 · 육공사주) 2026-12-22
   · WAVE3-CONSULT (#68466) — 외부 사주·운세 제휴(육공사주) 제거 → KORENART 자체 AI 정밀 상담 연결
   · 모든 타일·CTA 링크는 공식 트래킹 URL만 사용 (rel="sponsored nofollow noopener")
   · en/ja/zh/de/fr/es: 현지 1:1 제휴 심사 전 → null (거미줄 1-2-3순위 카드만 유지)
   ===================================================================== */
(function (g) {
  'use strict';
  var TAROT_PARTNER = {
    /* WAVE3-CONSULT (#68466) — 외부 사주·운세 제휴(육공사주) 제거 → KORENART 자체 AI 정밀 상담 연결 */
    ko: {
      id: 'ai-consult', internal: true, name: 'AI 정밀 상담', latin: 'korenart.kr/consult',
      operator: 'KORENART 자체 AI 상담 · 정통 명리와 타로 교차 검증',
      tag: '자체 추천 서비스 · AI 정밀 상담',
      headline: '더 깊은 풀이, AI 정밀 상담에서 이어가기',
      intro: '타로가 짚어 준 오늘의 흐름을 넘어, 궁금한 점을 직접 질문하고 답을 받아 보세요. 정통 명리와 타로를 교차 검증하는 KORENART 자체 AI 정밀 상담입니다.',
      trustLine: '사람인 척하지 않는 솔직한 AI 상담 — 근거가 되는 사주·운세 원리를 함께 짚어 드립니다.',
      servicesTitle: '상담 안내',
      serviceNote: 'KORENART가 직접 운영하는 자체 AI 정밀 상담입니다.',
      url: 'https://korenart.kr/play/fortune/ko/consult/',
      cta: 'AI 정밀 상담 보기 →',
      services: [
        { icon: '💬', title: '질문 1회당 음성 최대 5분', desc: '궁금한 점을 직접 묻고, 맥락을 이어서 답을 받습니다.', badge: '총 5회' },
        { icon: '🧭', title: '정통 명리 × 타로 교차 검증', desc: '사주·오행·대운과 타로·출생차트를 함께 대조해 해석합니다.', badge: '₩2,900' },
        { icon: '📄', title: '72시간 유지 · A4 인쇄/PDF', desc: '상담 내용은 72시간 동안 유지되고 A4 인쇄·PDF로 평생 소장합니다.', badge: '' }
      ],
      priceNote: '₩2,900 · 총 5회 · 질문 1회당 음성 최대 5분 · 72시간 유지 · A4 인쇄/PDF 평생 소장 (광고 0%)',
      disclosure: 'KORENART가 직접 운영하는 자체 AI 정밀 상담입니다(제휴·광고 수수료 없음). AI가 정밀하게 풀이하며 사람 상담사가 아니라는 점을 솔직하게 안내합니다.'
    },
    en: null, ja: null, zh: null, de: null, fr: null, es: null
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function html(lang, suffix) {
    var a = TAROT_PARTNER[lang];
    var sfx = suffix ? '-' + String(suffix).replace(/[^a-z0-9]/gi, '') : '';
    if (!a || !a.services || !a.services.length) return '';
    /* 2026-12-24 Wave 7 P0 — var lk 를 함수 스코프로 올림(아래 aff-card__cta 에서 참조 · ReferenceError: lk is not defined) */
    var lk = a.internal ? ' rel="noopener"' : ' target="_blank" rel="sponsored nofollow noopener"';
    var svcs = a.services.map(function (s) {
      return '<a class="p-svc" href="' + esc(a.url) + '"' + lk + '>' +
        '<span class="p-svc__ico" aria-hidden="true">' + esc(s.icon || '✨') + '</span>' +
        '<span class="p-svc__body"><span class="p-svc__t"><b>' + esc(s.title) + '</b>' +
        (s.badge ? '<span class="p-svc__badge">' + esc(s.badge) + '</span>' : '') + '</span>' +
        '<span class="p-svc__d">' + esc(s.desc) + '</span></span></a>';
    }).join('');
    return '<section class="rep-sec partner-sec" id="sec-partner' + sfx + '" data-partner="' + esc(a.id) + '" aria-label="' + esc(a.tag) + '">' +
      '<div class="partner-head"><span class="partner-tag">' + esc(a.tag) + '</span>' +
      '<h3 class="sec-h partner-h">' + esc(a.headline) + '</h3>' +
      '<p class="partner-lead">' + esc(a.intro) + '</p></div>' +
      '<div class="partner-card" id="aff-card' + sfx + '">' +
      '<div class="partner-id"><span class="partner-mark" aria-hidden="true">命</span><div class="partner-id__t">' +
      '<b class="partner-name">' + esc(a.name) + '</b><span class="partner-latin">' + esc(a.latin) + '</span>' +
      '<span class="partner-op">' + esc(a.operator) + '</span></div></div>' +
      '<p class="partner-trust"><span aria-hidden="true">✓</span> ' + esc(a.trustLine) + '</p>' +
      '<h4 class="p-services-title">' + esc(a.servicesTitle) + '</h4>' +
      '<p class="p-services-note">' + esc(a.serviceNote) + '</p>' +
      '<div class="p-services" id="aff-services' + sfx + '">' + svcs + '</div>' +
      '<a class="aff-card__cta" id="aff-cta' + sfx + '" href="' + esc(a.url) + '"' + lk + '>' + esc(a.cta) + '</a>' +
      '<p class="aff-price">' + esc(a.priceNote) + '</p>' +
      '<p class="aff-disclosure">' + esc(a.disclosure) + '</p>' +
      '</div></section>';
  }
  g.TAROT_PARTNER = TAROT_PARTNER;
  g.TarotPartnerHtml = html;
})(window);
