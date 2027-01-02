-- ══════════════════════════════════════════════════════════════════════════
--  nl-poll / 0001_nl_poll.sql — 이메일 1칸 뉴스레터 + 1초 투표 (추가 전용)
--  · 기존 D1 `korenart-reviews-db` 에 **추가만** 한다 (DROP · ALTER 없음)
--  · 기존 테이블: benefit_subscribers · fortune_subscribers · unsubscribes ·
--    mail_suppressions · mail_log · members (2027-01-02 실측) — 재사용, 중복 생성 0
--  · 개인정보 최소: 이메일 · 언어 · 관심분야 · 동의시각 + IP는 HMAC 해시만
--  · 실행은 운영 담당자 승인 후: wrangler d1 execute <DB> --file=... --remote
--  ══════════════════════════════════════════════════════════════════════════

-- 1) 뉴스레터 구독자 — 이메일 1칸 + 더블 옵트인
CREATE TABLE IF NOT EXISTS nl_subscribers (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  email              TEXT    NOT NULL UNIQUE,          -- 소문자 정규화
  lang               TEXT    NOT NULL DEFAULT 'ko',    -- ko|en|ja|zh|de|fr|es (zh = zh-Hant)
  status             TEXT    NOT NULL DEFAULT 'pending', -- pending|active|unsubscribed
  topics_json        TEXT    NOT NULL DEFAULT '[]',    -- ["grants","games"] (최대 5)
  source             TEXT    NOT NULL DEFAULT 'pet-nudge',
  consent            INTEGER NOT NULL DEFAULT 1,       -- 뉴스레터 수신 동의(필수)
  consent_ad         INTEGER NOT NULL DEFAULT 0,       -- 광고성 정보 별도 동의(선택)
  consent_version    TEXT    NOT NULL,
  consent_at         TEXT    NOT NULL,                 -- ISO-8601 (UTC)
  confirm_token_hash TEXT    NOT NULL DEFAULT '',      -- SHA-256(1회용 확인 토큰) · 48시간
  confirm_expires_at TEXT    NOT NULL DEFAULT '',
  unsub_token        TEXT    NOT NULL DEFAULT '',      -- 메일마다 같은 해지 토큰(추측 불가 40hex)
  ip_hash            TEXT    NOT NULL DEFAULT '',      -- HMAC-SHA256(POLL_SALT, IP) · 원문 0
  created_at         TEXT    NOT NULL DEFAULT '',
  confirmed_at       TEXT    NOT NULL DEFAULT '',
  unsubscribed_at    TEXT    NOT NULL DEFAULT '',
  last_sent_at       TEXT    NOT NULL DEFAULT '',
  updated_at         TEXT    NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_nl_status_lang ON nl_subscribers (status, lang);
CREATE INDEX IF NOT EXISTS idx_nl_confirm      ON nl_subscribers (confirm_token_hash);
CREATE INDEX IF NOT EXISTS idx_nl_unsub        ON nl_subscribers (unsub_token);

-- 2) 레이트 리밋 (IP 해시 + 시간 버킷만 · 2일 지나면 삭제 가능)
CREATE TABLE IF NOT EXISTS nl_rate (
  ip_hash    TEXT    NOT NULL,
  bucket     TEXT    NOT NULL,                          -- nl:294321 (시간 버킷)
  n          INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT    NOT NULL,
  PRIMARY KEY (ip_hash, bucket)
);

-- 3) 투표 — 1일 1표(원문 IP 0) + 집계
CREATE TABLE IF NOT EXISTS poll_seen (
  day        TEXT NOT NULL,                             -- KST YYYY-MM-DD
  ip_hash    TEXT NOT NULL,                             -- HMAC-SHA256(POLL_SALT, IP|day)
  q          INTEGER NOT NULL,                           -- 질문 번호 0~19
  opt        INTEGER NOT NULL,                           -- 선택 번호 0~5
  created_at TEXT NOT NULL,
  PRIMARY KEY (day, ip_hash)
);
CREATE TABLE IF NOT EXISTS poll_tally (
  day        TEXT NOT NULL,
  q          INTEGER NOT NULL,
  opt        INTEGER NOT NULL,
  n          INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (day, q, opt)
);

-- 4) 발송 로그 (재사용: 기존 mail_log 는 다른 Worker 소유 → 침범 금지)
CREATE TABLE IF NOT EXISTS nl_sends (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  email      TEXT NOT NULL,
  kind       TEXT NOT NULL DEFAULT 'confirm',           -- confirm|digest
  provider   TEXT NOT NULL DEFAULT 'resend',
  message_id TEXT NOT NULL DEFAULT '',
  status     TEXT NOT NULL DEFAULT '',                   -- sent|error|skipped
  error      TEXT NOT NULL DEFAULT '',
  sent_at    TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_nl_sends_email ON nl_sends (email, kind);

-- 5) 기존 구독자와의 관계(중복 방지 메모 · 실행 아님)
--    SELECT count(*) FROM benefit_subscribers;   -- 7개국 지원금 체크 구독자(별도 동의 문구)
--    SELECT count(*) FROM fortune_subscribers;   -- 사주 구독자(birth_date 등 추가 수집)
--    위 두 표는 각자 화면·동의 문구가 달라 **합치지 않는다**. 통합 집계가 필요하면
--    읽기 전용 VIEW 만 만든다(쓰기 0):
--    CREATE VIEW IF NOT EXISTS v_all_subscribers AS
--      SELECT email, lang, 'nl'      AS src, status FROM nl_subscribers
--      UNION ALL SELECT email, lang, 'benefit' AS src, CASE subscribed WHEN 1 THEN 'active' ELSE 'unsubscribed' END FROM benefit_subscribers
--      UNION ALL SELECT email, lang, 'fortune' AS src, CASE subscribed WHEN 1 THEN 'active' ELSE 'unsubscribed' END FROM fortune_subscribers;
