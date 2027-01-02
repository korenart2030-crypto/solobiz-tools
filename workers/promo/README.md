# 시공 고객 VIP 연동 초안

운영 반영 전 검수용이다. 결제, AI, 간식팩, R2 다운로드 권한을 이 세션으로 발급하지 않는다. 기존 유료 회원 상태와 분리한다. 기존 Worker와 병합하거나 서비스를 연결하기 전에는 VIP 등록 링크를 공개하지 않는다.

## 공개 전 실행 순서

다음 단계는 운영 담당자 검수용이다. 한 단계라도 실패하면 Draft를 유지한다.

1. D1 백업 후 전용 DB에 `schema.sql`, `benefits.sql` 순으로 적용하고 `DB` 바인딩을 확인한다.
2. 비공개 `VIP_BOOKS`와 `VIP_FONTS`, 한글 TTF, 판매 중인 도서의 `vip_pdf_catalog`를 확인한다. 공개 버킷 주소는 비활성화한다.
3. 두 서버에 동일한 `PROMO_ISSUE_SECRET`을 등록하고 메일 발신자 및 시크릿을 설정한다.
4. 최신 main의 공개 자산과 함께 `node build.js`를 실행한다. Worker에 `nodejs_compat` 및 `VIP_ASSETS`의 `run_worker_first=true`를 적용한다. `core.t5.js`는 공용 원본을 사용한다.
5. `gameok.net/vip`가 기존 301보다 먼저 처리되도록 하고 API·콘텐츠·VIP 자산 경로를 연결한다. `/workers/promo/*`를 반드시 Worker로 보내 외부 접근 시 403인지 확인한다. 일반 결제·다운로드 경로는 그대로 둔다.
6. 검수 환경에서 발급·등록·회수, 비로그인 VIP 인쇄, 일일 간식, PDF 한도·워터마크·직접 접근 차단 및 기존 유료 결제를 확인한다. 알림톡은 승인 전 실발송하지 않는다.
7. 전부 통과하고 담당자가 승인한 후에만 PR #179의 Draft를 해제하고 머지한다. 머지하면 Pages가 자동 배포된다.

### 상태 조회 비용 제한

화면이 보일 때 최초 진입, 탭 복귀, 30분 간격으로 갱신한다. 동시에 진행 중인 요청과 10초 이내 중복 이벤트를 생략한다.
`status`, `snacks`, `catalog`는 경로별로 IP와 세션 각각 분당 30회까지 허용한다. 초과 시 D1 조회 전에 429와 `Retry-After: 60`을 반환한다. 운영에서는 [Cloudflare Rate Limiting](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/) 바인딩 `VIP_RATE_LIMIT`을 별도 namespace_id로 설정한다(`simple.limit=30`, `simple.period=60`). 바인딩이 없을 때는 Worker 인스턴스별 메모리에서 최대 4,096개 키로 제한하며 인스턴스 간 합산되지 않는다.

## 운영 연결 전 확인

1. 전용 D1에 schema.sql을 적용하고 DB 바인딩을 연결한다. index.js는 nodejs_compat 환경에서 사용한다. 경로는 korenart.kr/api/promo/* 및 gameok.net/vip와 /vip/에 연결한다. VIP 웹 혜택용 경로는 아래 별도 항목을 확인한다. 단축 주소는 기존 포괄 리디렉션보다 먼저 처리해야 한다. URL 쿼리를 접근 로그에서 제외하고 VIP 경로와 API를 캐시하지 않는다. 일일 scheduled 작업으로 만료 정보를 정리한다.
2. 양 서버 비밀 저장소의 PROMO_ISSUE_SECRET에 같은 난수 32바이트의 64자리 hex 값을 넣는다. 로그나 브라우저에 전달하지 않는다. 이메일 확인에는 기존 Resend용 RESEND_API_KEY와 승인된 VIP_FROM 발신자를 쓴다. 사용자가 등록한 주소로만 확인 링크를 발송한다. 링크 유효 시간은 15분이며 세션은 30일이다. 세션이 끝나도 VIP 자격은 유지된다. 다른 기기에서는 코드 없이 이메일 확인으로 재접속한다.
3. 시공관리 v24.1.121 gateway 루트에서 백업 후 python 경로/mang/install.py . 을 실행한다. go test -run TestPromo . 으로 확인한다. 서버 전용 비공개 절대 경로 PROMO_STATE_DIR를 지정하고 접근을 서비스 계정에만 허용한다. 경로가 없으면 연동하지 않는다. 한 게이트웨이 인스턴스에서 사용한다. 시공 저장 성공 후 jobs 레코드를 재조회한다. 고객 연락처를 브라우저에서 받지 않는다. 동일 시공 ID에 새 코드를 만들지 않는다. 취소 후 재발급도 차단한다. 발급 상한은 임시로 업자당 최근 24시간 100건이다.
4. VIP_ALIMTALK_TEMPLATE_APPROVED=false 유지. 시공관리 목록에서 VIP 발급 상태를 열어 문구 복사 또는 SMS 작성만 가능하다. 카카오 승인과 B22 compose 및 B42 prepare의 vip 유형, variables, buttonUrl 지원 확인 후에만 true로 바꾼다. 버튼 주소는 https://gameok.net/vip?c=#{VIP코드} 이다. 준비 결과의 전화번호와 코드, 등록 주소를 확인한 후 send를 호출한다. 접수는 수신 확인을 뜻하지 않는다. 응답이 불명확하면 재발송을 차단하고 발송 이력에서 확인한다. 발급·회수 실패는 목록에서 재시도한다. 회수 실패 시 성공할 때까지 권한이 남을 수 있으므로 즉시 확인한다.
5. 실제 운영판 B42 서버 코드와 승인 템플릿은 이 저장소에 없다. 시공관리 변경은 별도 서버에 적용하는 패치다.

## 추가 배포 조건 (현재 Draft)

- schema.sql 다음에 benefits.sql을 적용한다. 기존 운영 유료 회원 테이블과 결제 API는 이 Worker로 라우팅하지 않는다. promo 전용 경로와 /__mang/*, /private/*, /vip-books/*, /r2/*, 웹 콘텐츠 페이지에만 연결한다. 기존 결제, 서명 다운로드, 다른 API 경로는 제외한다. 기존 301에 gameok.net/vip 예외가 필요하다.
- 소스 체크아웃에서 workers/promo 아래 pnpm install --frozen-lockfile 및 node build.js를 실행한다. build.js는 일반 HTML과 자산 토큰을 수정하지 않고 원본에서 VIP용 스크립트만 생성한다. 앵커가 바뀌면 빌드는 중단된다. dist는 정적 Pages에 올리지 않는다. Worker Assets 바인딩 VIP_ASSETS의 directory는 ./dist, run_worker_first는 true로 설정한다. SPA fallback은 사용하지 않는다. VIP용 HTML과 스크립트는 세션 검사 후 private, no-store로 반환한다.
- VIP_BOOKS는 전용 비공개 R2, VIP_FONTS에는 PDF 임베딩 허용 한글 폰트 vip-ko.ttf를 배치한다. R2 공개 액세스와 커스텀 공개 주소를 끈 뒤 미인증 직접 접근을 실제로 검사한다. 코드만으로 버킷의 별도 공개 호스트를 막을 수 없다. 판매 관리자가 현재 유효한 PDF의 slug, 제목, 서버 전용 키, 판매 상태를 vip_pdf_catalog에 동기화한다. 기본값은 미판매이며 한국 상품이 비어 있는 현행 단권 JSON에서 임의로 추론하지 않는다.
- PDF는 분당 5회, 한국 시간 하루 전체 20회, 신규 하루 2권 및 월 2권이다. 재다운로드도 요청 횟수에는 포함된다. 원본을 메모리로 읽고 날인한 후 응답을 스트리밍한다. 가장 큰 실판매 PDF로 Workers 메모리와 CPU 한도를 검증하기 전에는 공개하지 않는다.
- 매일 첫 접속 때 간식을 별도 서버 원장에 3개 지급한다. 일하는 반려친구 화면에서 사용한다. AI, 유료 간식팩, 유료 구독 계정 필드는 변경하지 않는다.
- 시공 저장은 발급·발송과 분리했다. 시공 ID별 직렬 실행이며 재시도는 목록에서 처리한다. 이름과 전화번호가 빠진 건은 보완 후 재시도한다. 승인 후 현재 화면의 manual 상태만 확인 창을 거쳐 일괄 발송할 수 있다. 승인 전 실발송 금지.
- 운영 게이트는 미충족이다. 연결, 실물 PDF 검증, 혜택 실측 및 별도 승인 전까지 Draft를 유지한다.

## 테스트

Node 24와 테스트용 한글 TTF로 VIP_TEST_FONT를 지정하고 node --test test.js를 실행한다. Windows 기본값은 맑은 고딕이며 파일은 배포하지 않는다. 시공관리 복사본에 설치 후 go test -run TestPromo . 을 실행한다. 실제 발송 없이 검증한다.
