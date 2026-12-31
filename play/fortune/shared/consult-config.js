window.CONSULT_CONFIG = window.CONSULT_CONFIG || {
  apiBase: 'https://korenart-reviews-api.korenart2030.workers.dev',
  checkout: { ko: '' },   /* 2026-12-28 그로블 철수 — 한국 PG(토스·KCP·포트원) 승인 시 이 한 곳에 AI 상담 결제 URL */
  pocketsflow: ['en', 'de', 'fr', 'es'],   /* 2026-12-31 Phase 1 — 해외 4개국(en·de·fr·es) AI 리포트 Pocketsflow 결제 개방 (ja·zh 는 Worker 503 잠금 유지) */
  /* 2026-12-31 Wave 3 — 해외 AI 정밀 인생 상담 전용 PayPal Checkout(분리 결제 · 비AI 무접촉).
     locales: ['en'] = en 에서만 노출(ja·zh·ko·de·fr·es 는 consult.js paypalReady() 허용목록 밖 → 절대 미노출).
     en 은 Pocketsflow(en·de·fr·es)와 공존: Pocketsflow 'Pay $2.49' 버튼 + PayPal 금색 버튼 둘 다 표시.
     clientId = PayPal Live REST App 'KORENART AI Consult' Client ID(공개 값) · Worker env PAYPAL_AI_CHECKOUT_ENABLED=true 와 함께 게시. */
  paypal: { enabled: true, clientId: 'BAAjLVlrfx9a3MZMpr0ZM8kc7Lyj-1OeJOB-I--anoXp04Q86C3wv57TLA7-Gd4Iz8D3GT3T75Y4THAxNQ', locales: ['en'] }
};
