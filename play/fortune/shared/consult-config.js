window.CONSULT_CONFIG = window.CONSULT_CONFIG || {
  apiBase: 'https://korenart-reviews-api.korenart2030.workers.dev',
  checkout: { ko: '' },   /* 2026-12-28 그로블 철수 — 한국 PG(토스·KCP·포트원) 승인 시 이 한 곳에 AI 상담 결제 URL */
  pocketsflow: [],   /* 2026-12-30 킬 스위치 — 해외 6개국 AI 상담 Pocketsflow 결제 전면 중단 (AI 리포트 판매 금지 정책) */
  /* 2026-12-30 — 해외 6개국 AI 정밀 인생 상담 전용 PayPal Checkout(분리 결제 · 비AI 무접촉). 기본 OFF.
     라이브 게시: enabled: true + clientId = PayPal Live REST App 'KORENART AI Consult' 의 Client ID
     + Worker env PAYPAL_AI_CHECKOUT_ENABLED=true — AUP 서면 회신·대표 승인 전에는 라이브 노출 0. */
  paypal: { enabled: false, clientId: '' }
};
