-- creator_60d (크리에이터 전용 2달 한정 무료 구독) — PR #179 promo D1 통합 확장.
-- 적용 순서: schema.sql -> benefits.sql -> creator.sql (새 DB·기존 promo DB 모두 동일).
-- Times are Unix seconds. 같은 promo_campaigns(plan_type='creator_60d') / promo_claims(PK) 원장을
-- 재사용하되 mang_lifetime 행·코드·세션·한도와는 섞이지 않는다.
CREATE TABLE IF NOT EXISTS creator_campaigns (
  campaign_id TEXT PRIMARY KEY REFERENCES promo_campaigns(id),
  campaign_type TEXT NOT NULL DEFAULT 'creator_60d' CHECK(campaign_type='creator_60d'),
  name_json TEXT NOT NULL,
  youtube_url TEXT NOT NULL CHECK(youtube_url LIKE 'https://youtube.com/%' OR youtube_url LIKE 'https://www.youtube.com/%' OR youtube_url LIKE 'https://m.youtube.com/%' OR youtube_url LIKE 'https://youtu.be/%'),
  subscribers INTEGER NOT NULL CHECK(subscribers>=0),
  max_claims INTEGER NOT NULL CHECK(max_claims>=0),
  claimed_count INTEGER NOT NULL DEFAULT 0 CHECK(claimed_count>=0 AND claimed_count<=max_claims),
  first_click_at INTEGER,
  register_window_days INTEGER NOT NULL DEFAULT 30 CHECK(register_window_days BETWEEN 1 AND 90),
  trial_days INTEGER NOT NULL DEFAULT 60 CHECK(trial_days BETWEEN 1 AND 90),
  lang TEXT NOT NULL DEFAULT 'ko' CHECK(lang IN ('ko','en','ja','zh','de','fr','es')),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS creator_campaign_click ON creator_campaigns(first_click_at);

-- 이메일 확인 토큰(15분) → 세션(60일). checks(mang) 테이블의 activate 트리거와 분리한다.
CREATE TABLE IF NOT EXISTS creator_checks (
  digest TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL REFERENCES creator_campaigns(campaign_id),
  email TEXT NOT NULL,
  deadline INTEGER NOT NULL,
  session TEXT UNIQUE,
  valid_until INTEGER
);
CREATE INDEX IF NOT EXISTS creator_checks_deadline ON creator_checks(deadline);

-- 등록 완료(claim) 시점에 만들어지는 60일 권한. expires_at = claimed_at + trial_days*86400.
CREATE TABLE IF NOT EXISTS creator_grants (
  campaign_id TEXT NOT NULL REFERENCES creator_campaigns(campaign_id),
  email TEXT NOT NULL,
  claimed_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  PRIMARY KEY(campaign_id, email)
);
CREATE INDEX IF NOT EXISTS creator_grants_expiry ON creator_grants(expires_at);

-- 중복 차단은 promo_claims PRIMARY KEY(campaign_id,user_email_normalized)가 담당한다.
-- creator_60d 는 6자리 코드가 없으므로 code=NULL 로 들어가며, 이 INSERT 때만 한도를 원자적으로 차감한다.
CREATE TRIGGER IF NOT EXISTS creator_claim_count AFTER INSERT ON promo_claims
WHEN NEW.code IS NULL AND EXISTS(SELECT 1 FROM creator_campaigns WHERE campaign_id=NEW.campaign_id)
BEGIN
  UPDATE creator_campaigns SET claimed_count=claimed_count+1 WHERE campaign_id=NEW.campaign_id;
END;

-- 유효기간 = min(세션 만료, 60일 권한 만료). expires_at 이 지나면 자동으로 권한이 풀린다.
CREATE VIEW IF NOT EXISTS active_creator_sessions AS
SELECT c.session AS session, c.email AS email, c.campaign_id AS campaign_id,
       min(c.valid_until, g.expires_at) AS valid_until, g.expires_at AS expires_at
FROM creator_checks c
JOIN creator_grants g ON g.campaign_id=c.campaign_id AND g.email=c.email
JOIN promo_campaigns p ON p.id=c.campaign_id AND p.plan_type='creator_60d' AND p.active=1
WHERE c.session IS NOT NULL;

-- 사이트 공통 VIP 세션 뷰: mang_lifetime(코드) ∪ creator_60d(링크).
-- PDF 소장 다운로드(pdf.js)는 active_mang_sessions 만 보므로 creator_60d 는 PDF 제외가 유지된다.
CREATE VIEW IF NOT EXISTS active_vip_sessions AS
SELECT session,email,valid_until,'mang_lifetime' AS vip_tier FROM active_mang_sessions
UNION ALL
SELECT session,email,valid_until,'creator_60d' AS vip_tier FROM active_creator_sessions WHERE valid_until IS NOT NULL;
