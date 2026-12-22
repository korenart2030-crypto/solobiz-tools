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
  ko: {
    id: '60saju',
    name: '육공사주',
    latin: '60saju.com',
    operator: '운영 (주)해시퍼플 · 사업자등록번호 372-88-01881 · 통신판매업신고 2025-강원춘천-0178 · 고객센터 60saju.help@gmail.com',
    tag: '제휴 파트너 · 1:1 심층 분석',
    headline: '더 깊은 분석, 육공사주에서 이어가기',
    intro: '이 페이지의 무료 풀이를 넘어, 사주와 MBTI를 결합한 육공사주의 상세 리포트를 확인하실 수 있어요.',
    trustLine: '운명을 예언하지 않고, 타고난 패턴을 이해하도록 돕는 서비스예요.',
    url: 'https://lpweb.kr/click.php?m=60saju&a=A100712522&l=0000',
    cta: '육공사주에서 더 깊이 보기 →',
    services: [
      { icon: '🧭', title: 'AI 사주 × MBTI 「나 사용법」', desc: '사주와 MBTI로 성향·감정 패턴·연애 성향·인간관계를 풀이', badge: '무료' },
      { icon: '💞', title: '궁합 · 재회운', desc: '두 사람의 사주 궁합과 재회 가능성, 인연의 흐름을 풀이', badge: '무료' },
      { icon: '📅', title: '2027 연간운세', desc: '12개월 월별 흐름과 커리어·재물·관계·건강 등 10개 섹션 · 약 20,000자 상세 리포트', badge: '유료 · 결제 화면에서 금액 확인' },
      { icon: '💰', title: '재물운 리포트', desc: '재물 체질·투자 성향·연도별 재물 흐름 풀이', badge: '유료 · 결제 화면에서 금액 확인' }
    ],
    /* 육공사주는 AI 리포트 서비스입니다 — 실제 상담사가 아니므로 상담사 카드(인물 사진·이름)는 비워 둡니다. */
    counselors: [],
    priceNote: '무료 범위: 「나 사용법」(사주×MBTI)·궁합/재회운·2027 띠별 신년운세 무료 공개. 유료 리포트(2027 연간운세·재물운)의 결제 금액은 육공사주 공식 약관대로 서비스 결제 화면에서 표시되며, 본 카드에는 금액을 지어 적지 않았습니다 — 클릭 후 결제 직전 화면에서 최종 금액을 확인하시고 선택해 주세요. (공식 페이지 확인일 2026-12-21)',
    disclosure: '이 링크는 제휴(광고) 링크로, 링크를 통해 리포트를 이용하시면 운영자에게 소정의 수수료가 지급될 수 있습니다. 서비스 내용·이용 조건·환불 규정(콘텐츠 생성 시작 전 전액 환불, 생성 완료 후 제한)은 육공사주의 안내를 확인해 주세요.'
  },
  en: null,
  ja: null,
  zh: null,
  de: null,
  fr: null,
  es: null
};
