/* =====================================================================
   별빛 타로 · 꿈해몽 — 리포트 하단 제휴 파트너 (한국 전용 · 육공사주) 2026-12-22
   · 승인된 제휴사(링크프라이스 60saju)의 실제 서비스 4종만 2열 그리드로 표시
     — 가짜 상담사·사진·이름·후기 0건 (육공사주는 AI 리포트 서비스)
   · 모든 타일·CTA 링크는 공식 트래킹 URL만 사용 (rel="sponsored nofollow noopener")
   · en/ja/zh/de/fr/es: 현지 1:1 제휴 심사 전 → null (거미줄 1-2-3순위 카드만 유지)
   ===================================================================== */
(function (g) {
  'use strict';
  var URL60 = 'https://lpweb.kr/click.php?m=60saju&a=A100712522&l=0000';
  var TAROT_PARTNER = {
    ko: {
      id: '60saju', name: '육공사주', latin: '60saju.com',
      operator: '운영 (주)해시퍼플 · 사업자등록번호 372-88-01881 · 통신판매업신고 2025-강원춘천-0178 · 고객센터 60saju.help@gmail.com',
      tag: '제휴 파트너 · 1:1 심층 분석',
      headline: '더 깊은 풀이, 육공사주에서 이어가기',
      intro: '타로가 짚어 준 오늘의 흐름을 넘어, 사주와 MBTI를 결합한 육공사주의 상세 리포트로 타고난 패턴을 확인해 보세요.',
      trustLine: '운명을 예언하지 않고, 타고난 패턴을 이해하도록 돕는 서비스예요.',
      servicesTitle: '상담 분야 · 서비스 4종',
      serviceNote: '육공사주는 실제 상담사가 아닌 AI 리포트 서비스이며, 아래 4개 분야의 리포트를 제공합니다.',
      url: URL60,
      cta: '육공사주에서 더 깊이 보기 →',
      services: [
        { icon: '🧭', title: 'AI 사주 × MBTI 「나 사용법」', desc: '사주와 MBTI로 성향·감정 패턴·연애 성향·인간관계를 풀이', badge: '무료' },
        { icon: '💞', title: '궁합 · 재회운', desc: '두 사람의 사주 궁합과 재회 가능성, 인연의 흐름을 풀이', badge: '무료' },
        { icon: '📅', title: '2027 연간운세', desc: '12개월 월별 흐름과 커리어·재물·관계·건강 등 10개 섹션 · 약 20,000자 상세 리포트', badge: '유료 · 결제 화면에서 금액 확인' },
        { icon: '💰', title: '재물운 리포트', desc: '재물 체질·투자 성향·연도별 재물 흐름 풀이', badge: '유료 · 결제 화면에서 금액 확인' }
      ],
      priceNote: '무료 범위: 「나 사용법」(사주×MBTI)·궁합/재회운·2027 띠별 신년운세 무료 공개. 유료 리포트(2027 연간운세·재물운)의 결제 금액은 육공사주 공식 약관대로 서비스 결제 화면에서 표시되며, 본 카드에는 금액을 지어 적지 않았습니다 — 클릭 후 결제 직전 화면에서 최종 금액을 확인하시고 선택해 주세요. (공식 페이지 확인일 2026-12-21)',
      disclosure: '이 링크는 제휴(광고) 링크로, 링크를 통해 리포트를 이용하시면 운영자에게 소정의 수수료가 지급될 수 있습니다. 서비스 내용·이용 조건·환불 규정(콘텐츠 생성 시작 전 전액 환불, 생성 완료 후 제한)은 육공사주의 안내를 확인해 주세요.'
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
    var svcs = a.services.map(function (s) {
      return '<a class="p-svc" href="' + esc(a.url) + '" target="_blank" rel="sponsored nofollow noopener">' +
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
      '<a class="aff-card__cta" id="aff-cta' + sfx + '" href="' + esc(a.url) + '" target="_blank" rel="sponsored nofollow noopener">' + esc(a.cta) + '</a>' +
      '<p class="aff-price">' + esc(a.priceNote) + '</p>' +
      '<p class="aff-disclosure">' + esc(a.disclosure) + '</p>' +
      '</div></section>';
  }
  g.TAROT_PARTNER = TAROT_PARTNER;
  g.TarotPartnerHtml = html;
})(window);
