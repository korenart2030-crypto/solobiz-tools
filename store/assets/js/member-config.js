/* ============================================================
   korenart.kr 회원 시스템 설정 (member-config.js)
   ------------------------------------------------------------
   📩 이메일 무료 등록 · 무료 열람권 쿠폰 · 주간 뉴스레터의 백엔드
   Google Apps Script Web App(/exec) 주소를 여기 한 곳에 넣습니다.

   · 배포 전(빈 문자열): 화면·모달·버튼은 그대로 뜨고, 전송 시에만
     "서버 준비 중" 안내가 나옵니다(페이지 깨짐 없음).
   · 배포 후: 아래 값을 https://script.google.com/macros/s/.../exec 로 바꾸면
     모든 페이지에 즉시 적용됩니다.
   ============================================================ */
window.KORENART_MEMBER_API_URL = window.KORENART_MEMBER_API_URL || "";
window.KORENART_MEMBER_API_TIMEOUT_MS = window.KORENART_MEMBER_API_TIMEOUT_MS || 9000;
