/* ============================================================
   korenart.kr 회원 시스템 설정 (member-config.js)
   ------------------------------------------------------------
   📩 이메일 무료 등록 · 무료 열람권 쿠폰 · 주간 뉴스레터의 백엔드
   Google Apps Script Web App(/exec) 주소를 여기 한 곳에 넣습니다.

   · 라이브 연결됨(2026-12-20): Cloudflare Worker korenart-reviews-api (D1 + Resend) 백엔드입니다.
     (Worker: korenart-reviews-api.korenart2030.workers.dev/api/member)
   · 값을 비워 두면 화면·모달·버튼은 그대로 뜨고, 전송 시에만
     "서버 준비 중" 안내가 나옵니다(페이지 깨짐 없음).
   ============================================================ */
/* 2026-12-20 — Cloudflare Worker(Resend 즉시 발송 + D1)로 전환. 구 Apps Script 주소는 폴백 주석으로만 남긴다. */
window.KORENART_MEMBER_API_URL = window.KORENART_MEMBER_API_URL || "https://korenart-reviews-api.korenart2030.workers.dev/api/member";
/* (구) Google Apps Script: https://script.google.com/macros/s/AKfycbzodiq5RN1ogbEqMIQO2e9zwS_ag8XuzEzGwnNXuYoGZZF6cYzMY-u7ISQU0FWR4XY0/exec */
window.KORENART_MEMBER_API_TIMEOUT_MS = window.KORENART_MEMBER_API_TIMEOUT_MS || 25000;
