/* 별빛 타로 · 꿈해몽 — 배포 설정 (2026-12-21) */
window.TAROT_CONFIG = {
  siteBase: 'https://korenart.kr/play/tarot/',
  adsense: { client: 'ca-pub-5399070090279363', slot: '2322607975' },
  ga: 'G-JB7RREPJQK'
};
/* 상단 구독 모달(sub-modal) 연동 준비 — 7개국 공용 모듈이 그대로 읽는 설정 */
window.KORENART_SUB_MODAL_OPTIONS = {
  apiBase: 'https://korenart-reviews-api.korenart2030.workers.dev/api/member',
  memberUrl: 'https://korenart.kr/store/member/',
  lang: (document.documentElement && document.documentElement.getAttribute('data-lang')) || ''
};
