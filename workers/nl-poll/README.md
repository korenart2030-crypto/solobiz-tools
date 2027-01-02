# nl-poll — 이메일 1칸 뉴스레터(더블 옵트인) + 실시간 1초 투표 Worker (PR #174 · **배포 안 함**)

> 이 폴더는 **초안 패킷**입니다. 이 PR 은 코드·마이그레이션·테스트만 추가하며, **실서비스 Worker 배포 · D1 프로덕션 마이그레이션 · Resend 실발송 · 머지는 하지 않습니다.**
> 운영 반영은 아래 순서를 담당자 승인 뒤에만 진행합니다.

## 1. 무엇인가

| 항목 | 내용 |
|---|---|
| 런타임 | Cloudflare Worker(ESM) + D1(기존 `korenart-reviews-db` 재사용) |
| 추가 비용 | `₩0` — Worker 무료 10만 req/일 · D1 무료 5GB/500만 read/10만 write/일 · Resend 무료 3,000통/월(100통/일) |
| 메일 발신 | Resend (`from: help@korenart.kr`, 인증 도메인 `korenart.kr` 기존 사용). `mail.gameok.net` 은 2단계(§5) |
| 수집 최소 | **이메일 1칸** + 언어 + 관심 분야(선택, 최대 5) + 동의 시각 + IP 는 HMAC 해시만(원문 0) |
| 동의 | 더블 옵트인 · 확인 링크 48시간 · 1회용 · `List-Unsubscribe` + `One-Click`(RFC 8058) |

### 엔드포인트 (기존 Worker 의 `/api` 아래에 붙음)

| 메서드·경로 | 하는 일 |
|---|---|
| `POST /api/nl/subscribe` | `{ email, lang, source, consent, consent_ad, topics[] }` → `pending` 저장 + 확인 메일 1통 |
| `GET  /api/nl/confirm?t=…` | `active` 전환(1회용 · 48시간) + 완료 HTML(구독자 언어) |
| `GET  /api/nl/unsubscribe?t=…` | 화면에서 해지 + 기존 `unsubscribes`·`mail_suppressions` 에 기록 |
| `POST /api/nl/unsubscribe?t=…` | RFC 8058 One-Click 해지(본문 무시 · 200 `ok`) |
| `POST /api/poll/vote` | `{ d, q, o }` → KST 1일 1표(HMAC-SHA256(IP|day)) · 원문 IP 0 |
| `GET  /api/poll/summary?d=&q=` | `{ counts, total, show_percent }` — **`total < 20` 이면 `%` 숨김** |
| `GET  /api/nl/health` | 설정 불리언만(`d1`·`resend`·`salt`) — 비밀값 0 |
| `POST /api/admin/nl/digest` | 주간 3줄 발송(`X-Admin-Key` · **기본 `dry_run:true`**, 실발송은 `dry_run:false` 명시) |

## 2. 파일

- `src/index.js` — 라우터·검증·D1 쿼리·Resend 호출·레이트 리밋
- `src/mail.js` — 7개국 확인 메일·3줄 소식·확인/해지 결과 HTML
- `migrations/0001_nl_poll.sql` — **추가 전용**(DROP·ALTER 없음): `nl_subscribers`·`nl_rate`·`poll_seen`·`poll_tally`·`nl_sends`
- `test/worker.test.mjs` — Node 22 + `node:sqlite` 로 D1 을 흉내 낸 단위 테스트 15건(Resend 는 `fetch` 스텁)
- `wrangler.toml` — 참조용(배포용 아님). 비밀값은 파일에 쓰지 않음

## 3. 운영 반영 순서 (승인 뒤에만 · 이 PR 에서는 실행 0)

1. **D1 마이그레이션(추가만)**
   ```bash
   wrangler d1 execute korenart-reviews-db --file=workers/nl-poll/migrations/0001_nl_poll.sql --remote
   ```
   기존 표(`benefit_subscribers`·`fortune_subscribers`·`unsubscribes`·`mail_suppressions`·`mail_log`·`members`)는 건드리지 않는다.
2. **비밀값 주입(대시보드/CLI 전용 — 코드·깃 0)**
   ```bash
   wrangler secret put RESEND_API_KEY   # Resend API 키 (re_…)
   wrangler secret put POLL_SALT        # IP 해시·투표 HMAC 솔트 (32바이트 랜덤)
   wrangler secret put ADMIN_KEY        # 주간 3줄 발송 보호 키
   ```
3. **기존 Worker `korenart-reviews-api` 에 라우트 3줄**(새 Worker 배포 0 — 도메인·CORS 재사용):
   ```js
   if (pathname.startsWith('/api/nl/') || pathname.startsWith('/api/poll/') || pathname.startsWith('/api/admin/nl/')) {
     return handleNlPoll(request, env);
   }
   ```
   `handleNlPoll` 은 이 폴더 `src/index.js` 의 `handle(request, env)` 를 그대로 import 해 넘긴다. 기존 Worker 의 `env.DB` 바인딩을 그대로 쓴다.
4. **설정 확인**: `GET https://korenart-reviews-api.korenart2030.workers.dev/api/nl/health` → `{ ok:true, d1:true, resend:true, salt:true }`
5. **발송 점검**: 먼저 본인 주소 1개로 가입→확인→해지 1바퀴. 주간 3줄은 `dry_run:true` 로 후보 수만 확인한 뒤 `dry_run:false`.
6. **롤백**: 라우트 3줄 제거(표는 추가 전용이라 남아도 무해). 클라이언트 `<script>` 1줄 제거.

## 4. 화면 붙이기 (별도 PR — 이 PR 은 페이지 수정 0)

```html
<script src="/assets/js/kp-pet-nudge.js" data-delay="4500" defer></script>
```
- 우상단 반려친구 개집(`#kphFloat .kphf-house`) 옆에 작은 말풍선 1줄 · `×` → 3일 숨김(localStorage)
- 탭 → 이메일 1칸 + 관심 분야 칩 5개(선택) + 동의 1개 + `[받기]` 시트
- 5종 로테이션(배고픔·입양/키우기·새 소식·1분 퀴즈·맞춤 알림) · 7개국 현지화 · 금지어 0

## 5. 2단계(이번 PR 범위 밖)

- `mail.gameok.net` 서브도메인 인증 후 `NL_FROM` 만 `help@mail.gameok.net` 으로 바꾸면 됨(코드 변경 0).
- 확인 메일 재발송 쿨다운·바운스 웹훅 정리·`nl_rate` 2일 지난 행 삭제 크론은 운영하며 추가.

## 6. 테스트

```bash
node --test workers/nl-poll/test/worker.test.mjs
```
기대: `# tests 15 · # pass 15 · # fail 0` (배포·실발송·네트워크 0)
