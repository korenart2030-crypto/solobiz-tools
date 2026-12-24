/* KORENART — AI 정밀 인생 상담 설정 (2026-12-24)
   · checkout[lang] : 결제 페이지 URL (그로블 ko / Polar 해외) — 상품 개설 후 여기에만 넣으면 됩니다.
   · 비어 있으면 결제 모달에서 "결제 연결 준비 중" 안내 + 주문 번호 입력만 표시됩니다.
   · 결제 확인은 서버 웹훅(ai_consult_orders)으로만 이루어지며, 클라이언트만으로 열리지 않습니다. */
window.CONSULT_CONFIG = window.CONSULT_CONFIG || {
  apiBase: 'https://korenart-reviews-api.korenart2030.workers.dev',
  checkout: {
    ko: 'https://www.groble.im/products/5i9PtU',
    en: '',
    ja: '',
    zh: '',
    de: '',
    fr: '',
    es: ''
  }
};
