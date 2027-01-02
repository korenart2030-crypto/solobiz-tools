/* =====================================================================
   제휴(파트너) 설정 — 결과 하단 "더 깊은 분석 이어가기" 카드 섹션 (2026-12-21)

   ▶ 절대 규칙
   1) 현지인·현지어 100%: 각 나라 페이지(lang)에는 그 나라 현지 서비스만 연결합니다.
      (다른 나라 서비스 링크를 섞지 않음 — 승인 전이면 null 로 두고 렌더하지 않음)
   2) PC ↔ 모바일 분기: 전화 직통(tel:) 버튼은 app.js 가 자동 분기합니다.
      · 모바일: 바로 전화 연결
      · PC: "모바일 기기에서 이용해 주세요" 안내 토스트(모달)만 표시
      (tel: 링크는 href 를 "tel:+..." 로 넣기만 하면 됩니다. 웹 링크는 PC·모바일 모두 이동)
   3) 공식 요금만 정확히: 승인된 제휴사가 "공식 페이지에 실제로 표시한" 요금·무료 범위만 적습니다.
      추측·창작 금지. 공식 페이지에 가격이 상시 게시돼 있지 않으면 금액을 지어내지 말고
      "결제 화면에서 확인"처럼 사실대로 안내합니다.
   4) 가짜 인물 금지: AI 생성 얼굴·임의의 상담사 이름·없는 후기를 절대 넣지 않습니다.
      counselors 배열은 승인된 제휴사가 제공한 "실제" 프로필만 넣습니다(없으면 빈 배열).

   ▶ 향후 해외 제휴사(예: Kasamba / Keen / Mysticsense) 승인 시 en/ja/zh 슬롯에:
   en: {
     id: 'kasamba', name: 'Kasamba', latin: 'kasamba.com', operator: '',
     tag: 'Affiliate partner · 1:1 advisor reading',
     headline: 'Go deeper with a real advisor', intro: '…', trustLine: '…',
     url: 'https://…approved affiliate link…', cta: 'See advisors →',
     services: [ { icon:'🔮', title:'…', desc:'…', badge:'Official rate: $X.XX/min' } ],
     counselors: [ { name:'Real advisor name', photo:'https://…/real.jpg',
                     specialties:['Love','Career'], rating:'4.8', ctaUrl:'https://…', note:'Real profile' } ],
     counselorCta: 'Start chat →',
     priceNote: 'Official rates shown on the partner site: …', disclosure: 'Affiliate disclosure: …'
   }
   ※ 전화 상담형 제휴(예: Keen 전화)는 counselor.ctaUrl / url 에 "tel:+1…" 을 넣으면
      PC에서 자동으로 모바일 안내 토스트가 뜹니다.
   ===================================================================== */
window.FORTUNE_PARTNERS = {
  /* WAVE3-CONSULT (#68466) — 외부 사주·운세 제휴(육공사주) 제거 → KORENART 자체 AI 정밀 인생 상담 연결 */
  ko: {
    id: 'ai-consult',
    internal: true,
    name: 'AI 정밀 인생 리포트',
    latin: 'korenart.kr/consult',
    operator: 'KORENART 자체 AI 리포트 · 정통 명리와 타로 교차 검증',
    tag: '자체 추천 서비스 · AI 정밀 인생 리포트',
    headline: '더 깊은 풀이, AI 정밀 인생 리포트에서 이어가기',
    intro: '이 페이지의 무료 풀이를 넘어, 궁금한 점을 직접 질문하고 답을 받아 보세요. 정통 명리와 타로를 교차 검증하는 KORENART 자체 AI 정밀 인생 리포트입니다.',
    trustLine: '사람인 척하지 않는 솔직한 AI 리포트 — 근거가 되는 사주·운세 원리를 함께 짚어 드립니다.',
    url: 'https://korenart.kr/play/fortune/ko/consult/',
    cta: 'AI 정밀 인생 리포트 보기 →',
    services: [
      { icon: '💬', title: '질문 1회당 음성 최대 5분', desc: '궁금한 점을 직접 묻고, 맥락을 이어서 답을 받습니다.', badge: '총 5회' },
      { icon: '🧭', title: '정통 명리 × 타로 교차 검증', desc: '사주·오행·대운과 타로·출생차트를 함께 대조해 해석합니다.', badge: '₩1,900' },
      { icon: '📄', title: '72시간 유지 · A4 인쇄/PDF', desc: '리포트 내용은 72시간 동안 유지되고 A4 인쇄·PDF로 저장합니다.', badge: '' }
    ],
    counselors: [],
    priceNote: '₩1,900 · 총 5회 · 질문 1회당 음성 최대 5분 · 72시간 유지 · A4 인쇄/PDF 저장 (광고 0%)',
    disclosure: 'KORENART가 직접 운영하는 자체 AI 정밀 인생 리포트입니다(제휴·광고 수수료 없음). AI가 정밀하게 풀이하며 사람 전문가가 아니라는 점을 솔직하게 안내합니다.'
  },
  en: null,
  ja: null,
  zh: null,
  de: null,
  fr: null,
  es: null
};
