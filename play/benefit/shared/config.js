/* ============================================================
   숨은 지원금·환급금 30초 자가진단 (7개국) — 공용 설정
   siteBase : 배포 경로 기준(canonical·og:url). 정식 배포 시 이 값 그대로 사용.
   apiUrl   : 이메일 동의 저장 엔드포인트(POST JSON). Worker 라우트 추가 필요 — DEPLOY.md 참고.
   ============================================================ */
window.BENEFIT_CONFIG = {
  siteBase: 'https://korenart.kr/play/benefit',
  apiUrl: 'https://korenart-reviews-api.korenart2030.workers.dev/api/benefit-subscribe',
  consentVersion: '2026-12-21',
  source: 'benefit-check-7lang',
  adsense: { client: 'ca-pub-5399070090279363', slot: '2322607975' },
  ga: 'G-JB7RREPJQK'
};
