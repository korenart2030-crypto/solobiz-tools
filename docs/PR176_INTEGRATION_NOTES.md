# PR176_INTEGRATION_NOTES — 일하는 강아지·황금 비율·연령대 1탭 비서·`age_band`

> 작성: 2027-01-02 · 요청 번호: **PR #176 (Draft)** · 기준 `main` `3d194ec8ff1485178d213642cb66fbe5de88dbe1`
>
> **번호 안내:** 이 작업을 시작한 2027-01-02 09:58 KST 직전에 다른 초안 둘이 먼저 생성되었다 —
> GitHub PR **#176**(`codex/free-web-store-policy`, "웹 전권 무료 안내 · 게임 난이도 개방 · 냥과 간식 용도 분리", 09:56 KST)과
> **#177**(`codex/pet-welcome-audio`, "웹스토어 첫 방문 시 반려친구 인사 음성 복구"). 그래서 이 브랜치의 Draft PR 은
> **#178** 로 발급되었다(https://github.com/korenart2030-crypto/solobiz-tools/pull/178). 이 문서의 파일 이름은 요청서대로
> `PR176_INTEGRATION_NOTES.md` 로 두었고, 기존 #176·#177 브랜치·파일은 **건드리지 않았다**(변경 경로 겹침 0).

---

## 0. 이 PR이 추가하는 파일 (전부 신규 · 기존 파일 수정 0)

| 파일 | 역할 |
|---|---|
| `assets/data/pet-assistant-config.json` | 7개국(ko·en·ja·zh-Hant·de·fr·es) 공통 1세트 JSON — 연령대 5종 큐레이션(각 4~5개) + 공식 1탭 링크 4곳 + 출생연도→국민연금 지급개시 연령 표 + 진화 4단계 + 황금 비율 수치 + 재화 3원 3칸 안내 |
| `assets/js/pet-snacks-engine.js` | 황금 비율 순수 엔진(ES5/UMD · 의존성 0) — 출석 +300만 냥 · 7일 +2간식(월 8) · 집 안 공유 +1(일 1) · 구독자 하루 +3(월 90) · 먹이기(에너지 100%·진화) · **AI 상담 하드 가드** |
| `assets/js/pet-assistant-card.js` | 연령대 큰 버튼 5개 + 직업·지역·출생연도(선택) 카드 · `localStorage` 저장 · `window.KP_PET_AGE_BAND` + `CustomEvent('kp:age-band-change')` · 로그인 시 D1 `age_band` 전송 후크 · 빵빠레/하트 폭발 |
| `assets/css/pet-assistant-card.css` | 모바일 우선(360px) 큰 버튼·카드 스타일 · `prefers-reduced-motion` 존중 |
| `play/pet-assistant/index.html` | 독립 데모 프리뷰(7개국 전환 · `kp-ga4-guard.js` 적용 · 데모 조작 패널) |
| `sql/alter_subscribers_age_band.sql` | PR #174 D1 `nl_subscribers` 에 `age_band TEXT` 컬럼 1개 추가(추가 전용 + 값 검증 트리거) |
| `docs/PR176_INTEGRATION_NOTES.md` | 이 문서 — PR #173 3칸 문구 패치 · PR #174 `age_band` 패치(복붙용) |

**무접촉 확인:** `PR #173`(허브 3칸)·`PR #174`(`workers/nl-poll/*`, `assets/js/kp-pet-nudge.js`)·`PR #175`(`assets/js/monetize.js`)·
기존 `#176`(코덱스 26파일)·`#177`(codex/pet-welcome-audio 5파일)의 변경 경로와 겹치는 파일 **0개**. `main` 머지·실배포·PG 가격 변경·이메일 실발송 **0건**.

---

## 1. PR #173(허브 3칸 혜택표) 문구 패치 — 정확히 복붙용

PR #173 브랜치(`unify-free-web-snacks-and-sharekit-2027-01-02`, HEAD `cfef32c`)의
`play/ko/index.html` 1103~1118행(3칸 안내)을 아래 블록으로 **통째로 교체**한다.

### 1.1 한국어 `play/ko/index.html` — 교체 전 (PR #173 현재)

```html
    <div class="freemap__grid freemap__grid--3" aria-label="이용 방식 3칸 안내">
      <div class="freemap__card freemap__card--free">
        <b>① 그냥 오시면 ₩0</b>
        <ul><li>가입 없이 · 카드 없이 · 책·웹툰·지원금·게임 모두 다 공짜로 마음 놓고 쓰세요!</li></ul>
      </div>
      <div class="freemap__card freemap__card--snack">
        <b>② 간식이 필요할 때</b>
        <ul><li>AI 정밀 상담·리포트 — 물어보면 바로 답해 드려요</li><li>사주 A4 인쇄·PDF 깔끔본 — 종이로 깔끔하게 받아 보세요</li></ul>
      </div>
      <div class="freemap__card freemap__card--sub">
        <b>③ 월 ₩2,900 구독</b>
        <ul><li>실물 PDF·EPUB 파일 매달 1권 소장 (연 구독은 시작 1권 + 매달 1권 = 13권)</li><li>사주 A4 인쇄·PDF 무제한</li><li>간식 보너스까지 함께</li></ul>
      </div>
    </div>
    <p class="freemap__note">책·웹툰·지원금·게임 화면은 가입 없이 바로 열려요. 구독은 파일 소장과 인쇄·상담에 씁니다.</p>
```

### 1.2 한국어 `play/ko/index.html` — 교체 후 (그대로 붙여넣기)

```html
    <div class="freemap__grid freemap__grid--3" aria-label="이용 방식 3칸 안내">
      <div class="freemap__card freemap__card--free">
        <b>① 누구나 무료 ₩0</b>
        <ul><li>가입 없이 · 카드 없이 책·웹툰·지원금·게임 모두 그냥 열려요.</li></ul>
      </div>
      <div class="freemap__card freemap__card--snack">
        <b>② 반려친구 간식 = 먹이 전용</b>
        <ul><li>강아지·고양이에게 주는 간식이에요. 먹일 때마다 빵빠레·하트 폭발·에너지 100%!</li><li>간식은 AI 상담·리포트에 쓸 수 없어요.</li></ul>
      </div>
      <div class="freemap__card freemap__card--sub">
        <b>③ AI 상담·사주 A4·실물 PDF = 유료·구독 전용</b>
        <ul><li>AI 정밀 상담·리포트 — 내 것도 보고 가족 것도 보고</li><li>사주 A4 인쇄·PDF</li><li>실물 PDF·EPUB 파일 소장 (월 ₩2,900 구독)</li></ul>
      </div>
    </div>
    <p class="freemap__note">책·웹툰·지원금·게임 화면은 가입 없이 바로 열려요. 유료·구독은 AI 상담·사주 A4·실물 PDF 파일에 씁니다.</p>
```

### 1.3 영어 `play/en/index.html` — 교체 후 (PR #173 현재 문구를 같은 뜻으로 교체)

```html
    <div class="freemap__grid freemap__grid--3" aria-label="How it works — three columns">
      <div class="freemap__card freemap__card--free">
        <b>① Free for everyone — ₩0</b>
        <ul><li>No sign-up, no card — books, comics, grant checks and every game, all open.</li></ul>
      </div>
      <div class="freemap__card freemap__card--snack">
        <b>② Pet treats = feeding only</b>
        <ul><li>Treats are for your pup or cat. Every treat brings a fanfare, hearts and 100% energy!</li><li>Treats can never be used for AI consults or reports.</li></ul>
      </div>
      <div class="freemap__card freemap__card--sub">
        <b>③ AI consult · Saju A4 · real PDF files = paid or subscription only</b>
        <ul><li>Deep AI consult &amp; report — for you and your family</li><li>Saju A4 print · PDF</li><li>Own the real PDF/EPUB files (₩2,900 monthly plan)</li></ul>
      </div>
    </div>
    <p class="freemap__note">Books, comics, grants and games open right away without signing up. Paid and subscription are for AI consults, Saju A4 prints and real PDF/EPUB files.</p>
```

### 1.4 나머지 5개 언어 (ja · zh · de · fr · es)

PR #173 의 `play/{ja,zh,de,fr,es}/index.html` 에서 같은 3칸 블록의 **② 제목**을
`반려친구 간식 = 먹이 전용`(각 언어: `ペットのおやつ＝ごはん専用` / `寵物點心＝只限餵食` /
`Leckerlis = nur zum Füttern` / `Friandises = pour nourrir seulement` / `Golosinas = solo para alimentar`)로,
**③ 제목**을 `AI 상담·사주 A4·실물 PDF = 유료·구독 전용`(각 언어: `AI相談・四柱A4・実物PDF＝有料・購読専用` /
`AI 諮詢・四柱 A4・實體 PDF＝付費・訂閱專用` / `KI-Beratung · A4-Horoskop · echte PDFs = nur kostenpflichtig oder im Abo` /
`Conseil IA · thème A4 · vrais PDF = payant ou abonnement` / `Consulta IA · carta A4 · PDF real = solo de pago o suscripción`)로
바꾸고, **③ 첫 줄**에 *"내 것도 보고 가족 것도 보고"* 문구를 같은 뜻으로 넣는다.
문구 원본은 `assets/data/pet-assistant-config.json` → `resources.columns` 에서 그대로 복사할 수 있다.
**무료 칸(①)에는 수익·판매 안내 문구를 넣지 않는다(PR #173 유지).**

> 이 PR 은 PR #173 파일을 수정하지 않는다(경로 무접촉). 머지 순서: #173 → #174 → 위 문구 패치 중 어느 쪽이든.

---

## 2. 카드 부착 방법 (페이지 1줄)

```html
<link rel="stylesheet" href="/assets/css/pet-assistant-card.css">
<div data-kp-pet-assistant data-config="/assets/data/pet-assistant-config.json"></div>
<script src="/assets/js/pet-snacks-engine.js"></script>
<script src="/assets/js/pet-assistant-card.js"></script>
```

- `data-enable-sync="1"` 을 주면 **로그인 회원**(`localStorage.korenart_member_token_v1` 존재)이고 나이대를 고른 순간
  `POST {api.base}nl/age-band` 로 `{age_band, lang, source:"pet-assistant"}` 만 보낸다(이름·주민번호·생년·직업·지역 **전송 안 함**).
  기본값은 꺼짐 — 아래 §3.3 Worker 경로가 배포된 뒤에 `data-enable-sync="1"` 을 붙인다.
- 나이대를 고르면 `window.KP_PET_AGE_BAND = '20s'|'30s'|'40s'|'50s'|'60p'` 가 설정되고
  `window.dispatchEvent(new CustomEvent('kp:age-band-change', { detail:{ age_band, lang, cardLang, job, region, topics, source:'pet-assistant' } }))` 가 발행된다.
  (`lang` 은 PR #174 가 쓰는 7개 코드 `ko|en|ja|zh|de|fr|es` — zh-Hant 는 `zh` 로 매핑)
- 저장 키: `kp_pet_assistant_profile_v1` (나이대·직업·지역·출생연도·반려동물) / `kp_pet_snacks_v1` (간식·에너지·진화·출석) / 게임머니는 기존 `knplay_nyang_v2`.
- 금지 입력 0: 비밀번호·이름·주민번호·계좌·공동인증서 입력칸 없음. 유일한 숫자 입력은 **선택** 출생연도 4자리(국민연금 나이 표시 전용).

---

## 3. PR #174 (`kp-pet-nudge.js` · `workers/nl-poll/`) 연동 패치 — 복붙용

> 기준: PR #174 브랜치 `pr-174-pet-nudge-newsletter-poll-draft-2027-01-02` HEAD `c508c34`.
> PR #174 가 `main` 에 머지된 뒤 그 브랜치(또는 머지 후 새 브랜치)에 아래를 얹는다. 이 PR 은 PR #174 파일을 수정하지 않는다.

### 3.1 `assets/js/kp-pet-nudge.js` — `age_band` 자동 첨부 (2곳)

**(a) 상단 상수/상태 부근(`var TOPICS = ...` 아래)에 추가**

```js
  /* PR pet-assistant: 나이대 1탭 비서가 고른 age_band 를 구독 폼에 자동 첨부 */
  function normAgeBand(v) {
    var s = String(v == null ? '' : v).trim().toLowerCase();
    if (s === '60+' || s === '60s+' || s === '60대+') s = '60p';
    return (s === '20s' || s === '30s' || s === '40s' || s === '50s' || s === '60p') ? s : '';
  }
  var AGE_BAND = normAgeBand(w.KP_PET_AGE_BAND || '');
  try {
    w.addEventListener('kp:age-band-change', function (ev) {
      AGE_BAND = normAgeBand(ev && ev.detail && ev.detail.age_band);
    });
  } catch (e) {}
```

**(b) `submit()` 의 `var payload = { ... };` 안에 한 줄 추가**

```js
    var payload = {
      email: email,
      lang: LANG,
      source: SOURCE,
      consent: true,
      consent_ad: false,
      topics: topicsList(),
      age_band: AGE_BAND || null,          /* ← 추가 (PR pet-assistant) */
      consent_version: '2027-01-02.pet-nudge.v1'
    };
```

### 3.2 `workers/nl-poll/src/index.js` — `age_band` 정제·저장·발송 (패치 요지)

```js
/* (1) cleanTopics 아래에 추가 */
const AGE_BANDS = ['20s', '30s', '40s', '50s', '60p'];
function cleanAgeBand(v) {
  const s = String(v == null ? '' : v).trim().toLowerCase();
  const m = (s === '60+' || s === '60s+') ? '60p' : s;
  return AGE_BANDS.includes(m) ? m : null;   // 그 외 값은 NULL(전체 공통)
}
```

```js
/* (2) handleSubscribe 안 — topics 다음 줄 */
const ageBand = cleanAgeBand(b.age_band);

/* (3) 기존 구독자 UPDATE 문에 age_band 추가 */
'UPDATE nl_subscribers SET lang = ?, topics_json = ?, age_band = COALESCE(?, age_band), source = ?, consent = 1, consent_ad = ?, ' + ...

/* (4) 신규 INSERT 문 컬럼·값에 age_band 추가 */
'INSERT INTO nl_subscribers (email, lang, status, topics_json, age_band, source, consent, consent_ad, consent_version, ' + ...
//  bind 순서에 ageBand 삽입 (NULL 이면 전체 공통)
```

```js
/* (5) handleDigest — 연령대별 템플릿 분리 발송 */
//   SELECT email, lang, topics_json, age_band, unsub_token FROM nl_subscribers s
//   WHERE s.status = 'active' ...  → rows 를 (lang, age_band) 로 묶어 5종 템플릿 + topics_json 필터로 발송
//   · age_band NULL 은 전체 공통 템플릿
//   · 모든 메일 하단: 1초 수신거부(RFC 8058, List-Unsubscribe/List-Unsubscribe-Post 유지) + "공식 공고 확인 필수" 배지 유지
//   · 템플릿 문구 원본: assets/data/pet-assistant-config.json 의 ageBands[band].items / officialLinks
```

```js
/* (6) (선택) 이미 구독 중인 로그인 회원의 나이대만 갱신하는 경로
   POST /api/nl/age-band   body { age_band, lang, source }
   · 인증: 기존 members 토큰(Authorization: Bearer …) 확인 후 서버에서 이메일을 찾아
     UPDATE nl_subscribers SET age_band = ? WHERE email = ? AND status IN ('pending','active')
   · body 에서 이메일·이름·생년을 받지 않는다 (최소 수집).
   · 카드의 data-enable-sync="1" 은 이 경로가 배포된 뒤에만 켠다. */
```

```js
/* (7) worker.test.mjs 에 추가할 테스트 (권장) */
//  · POST /nl/subscribe 바디에 age_band:'30s' → DB row.age_band === '30s'
//  · age_band:'99s' / '' / 누락 → row.age_band === null
//  · age_band:'60+' → '60p' 정규화
//  · digest: (lang='ko', age_band='30s') 행은 30대 템플릿만 수신, age_band NULL 행은 공통 템플릿 수신
//  · 잘못된 age_band 업데이트 시도 → 400 (또는 조용히 NULL) · 해지 푸터 1초 링크 유지 확인
```

### 3.3 D1 마이그레이션 순서

1. PR #174 `workers/nl-poll/migrations/0001_nl_poll.sql` 적용(선행).
2. 이 PR 의 `sql/alter_subscribers_age_band.sql` 적용(추가 전용: `age_band TEXT DEFAULT NULL` + 인덱스 + 값 검증 트리거).
3. `PRAGMA table_info(nl_subscribers);` 로 `age_band` 컬럼 확인 → §3.2 패치 배포 → 구독 폼에서 나이대 선택 → 가입 1건으로 `age_band` 저장 확인.

---

## 4. 황금 비율 수치 (단일 출처 = `pet-assistant-config.json` → `goldenRatioNumbers`)

| 항목 | 값 | 엔진 처리 |
|---|---|---|
| 매일 출석 1회 | 게임머니 **+3,000,000 냥** | `attend(now,{loggedIn})` · KST 하루 1회 · `knplay_nyang_v2` 연동 |
| 7일 연속 출석(로그인) | 간식 **+2개** | 7·14·21…일째 · 한 달 상한 **8개** |
| 강아지 집 안 공유 | 간식 **+1개** | 하루 상한 **1개** (`awardInternalShare`) |
| 월 ₩2,900 구독자 | 하루 **+3개** 자동 충전 | KST 날짜 리셋 · 한 달 상한 **90개** (`syncSubscription(true, now)`) |
| 유료 간식팩 | ₩2,900 = 10개 | 기존 등록가 유지(가격 변경 0) |
| 먹이기 | 1개 소모 | `feed()` → 에너지 **100%** · 빵빠레/하트 `celebrate` 이벤트 · 진화 판정 |
| 진화 | 기본 → 탐정 모자(1) → 황금 목줄(5) → 망토(15) | `evolution[].minFed` |
| **AI 상담 차단** | — | `assertNotForAiConsult(action)` 항상 예외(`E_SNACK_AI_FORBIDDEN`) · `spendSnacks(n, purpose)` 는 `'feed'/'pet_feed'` 외 전부 거부 |

- **AI 정밀 상담 가격(`₩2,900` 실결제)은 손대지 않았다.** 화면·코드 어디에도 `₩1,900` 을 쓰지 않았고, 기존 실결제 가격 변경 0.
- `knplay_nyang_v2` 실제 저장 형식은 이 저장소 코드에 없어 어댑터로 흡수했다: 숫자 문자열(`"123"`), `{"nyang":n}` 및
  `balance/amount/value/v/points/coin/coins` 객체 필드를 읽고 같은 형식으로 되쓴다. 다른 형식이면
  `createEngine({ nyang: { read: fn, write: fn } })` 로 교체한다. (실사이트 연동 시 1회 확인 필요)

---

## 5. 검증 요약

자세한 기록은 `work/pr176-pet-assistant-2027-01-02/verify.txt` (작업 폴더 — 저장소 밖).

- 황금 비율 엔진 단위 테스트: 출석 +300만 냥·중복 출석 0·7일 +2(월 8 상한·다음 달 리셋)·공유 일 1 상한·
  구독자 하루 +3(월 90 상한·다음 날 재충전)·먹이기(에너지 100·진화 4단계)·**간식→AI 상담 100% 거부**.
- 설정 JSON: 7개국 누락 0 · 타국어(한글) 누수 0 · zh-Hant 간체자 0 · es `tú` / de `du` / fr `tu` 통일 ·
  지시서 금지어 목록 전 항목 0건(검사 스크립트 `tmp/verify_config.py` 결과).
- 국민연금 표: 1952 이하 60 / 1953~1956 61 / 1957~1960 62 / 1961~1964 63 / 1965~1968 64 / 1969+ 65
  (출처: 국민연금법 부칙 제8조 · 국민연금공단 안내 — 전 구간 코드·UI 일치 확인).
- 공식 URL 4곳 HTTP 실측 200 (2027-01-02 · curl -sIL):
  - `https://www.gov.kr/portal/rcvfvrSvc/main` → 302 → `https://plus.gov.kr/portal/benefitV2/` 200
  - `https://www.hometax.go.kr/` 200
  - `https://www.nhis.or.kr/` 200
  - `https://csa.nps.or.kr/` 200 (국민연금공단 내 연금 알아보기)
- 로컬 Playwright headless(360×800·1280×720): 7개국 렌더 · 20대→60대+ 전환 · 간식 주기 빵빠레/에너지 100%/진화 ·
  `console.error 0` / `pageerror 0` · 스크린샷 4장.

---

## 6. 안 하지 않은 것 (의도적)

- `main` 머지 · 실배포 · Cloudflare/D1 프로덕션 쓰기 · Resend 실발송: **0건**.
- 국민연금·건강보험·정부24·국세청·은행 계정/비밀번호/주민번호/공인인증서 수집·저장·대리접속: **코드·폼 0**.
- 기존 `PR #173/#174/#175` 및 기존 `#176`(코덱스) 파일 수정: **0건**.
- AI 유료 가격(실결제) 변경: **0건**.
