-- ══════════════════════════════════════════════════════════════════════════
--  alter_subscribers_age_band.sql — 연령대별 뉴스레터(age_band) 컬럼 1개 추가
--  · 대상: PR #174 `workers/nl-poll/` 의 D1 `nl_subscribers` (운영 DB: korenart-reviews-db)
--    ※ 요청서에는 `subscribers` 로 적혀 있으나 PR #174 마이그레이션(0001_nl_poll.sql)의
--      실제 표 이름은 `nl_subscribers` 다. 다른 이름의 표를 쓴다면 아래 표 이름만 바꿔 실행.
--  · **추가 전용** (기존 컬럼·행·인덱스 변경 0 · DROP 0)
--  · 값: '20s' | '30s' | '40s' | '50s' | '60p' | NULL(기본 = 전체 공통 뉴스레터)
--  · 선행 조건: PR #174 0001_nl_poll.sql 이 먼저 적용되어 nl_subscribers 가 존재해야 한다.
--  · 실행은 운영 담당자 승인 후에만:
--      wrangler d1 execute korenart-reviews-db --file=sql/alter_subscribers_age_band.sql --remote
--  · 주의: SQLite 의 ALTER TABLE ADD COLUMN 은 IF NOT EXISTS 를 지원하지 않는다.
--      이미 컬럼이 있는지 먼저 확인:  PRAGMA table_info(nl_subscribers);
-- ══════════════════════════════════════════════════════════════════════════

-- 1) age_band 컬럼 1개 추가 (기본 NULL = 전체 공통)
ALTER TABLE nl_subscribers ADD COLUMN age_band TEXT DEFAULT NULL;

-- 2) 연령대별 발송 조회용 인덱스 (status, lang, age_band)
CREATE INDEX IF NOT EXISTS idx_nl_age_status_lang ON nl_subscribers (status, lang, age_band);

-- 3) 값 검증 트리거 — NULL(전체 공통) 또는 5개 연령대 값만 허용
CREATE TRIGGER IF NOT EXISTS trg_nl_age_band_ins
BEFORE INSERT ON nl_subscribers
WHEN NEW.age_band IS NOT NULL AND NEW.age_band NOT IN ('20s', '30s', '40s', '50s', '60p')
BEGIN
  SELECT RAISE(ABORT, 'invalid age_band');
END;

CREATE TRIGGER IF NOT EXISTS trg_nl_age_band_upd
BEFORE UPDATE OF age_band ON nl_subscribers
WHEN NEW.age_band IS NOT NULL AND NEW.age_band NOT IN ('20s', '30s', '40s', '50s', '60p')
BEGIN
  SELECT RAISE(ABORT, 'invalid age_band');
END;

-- ══════════════════════════════════════════════════════════════════════════
--  확인 (읽기 전용 · 실행해도 변경 없음)
--    PRAGMA table_info(nl_subscribers);
--    SELECT age_band, count(*) AS n FROM nl_subscribers WHERE status = 'active' GROUP BY age_band;
--    SELECT name, sql FROM sqlite_master WHERE type IN ('index','trigger') AND tbl_name = 'nl_subscribers';
--
--  롤백 (필요 시에만 · 승인 후)
--    DROP TRIGGER IF EXISTS trg_nl_age_band_ins;
--    DROP TRIGGER IF EXISTS trg_nl_age_band_upd;
--    DROP INDEX  IF EXISTS idx_nl_age_status_lang;
--    ALTER TABLE nl_subscribers DROP COLUMN age_band;   -- SQLite 3.35+ / D1 지원 확인 후
--
--  적용 후 PR #174 코드 호환성
--    · 0001_nl_poll.sql 의 INSERT/UPDATE 는 컬럼 이름을 모두 명시하므로 nullable 컬럼 추가로 깨지지 않는다.
--    · PR #174 의 handleDigest SELECT 는 컬럼을 명시하므로 age_band 를 쓰려면 별도 패치가 필요하다
--      → docs/PR176_INTEGRATION_NOTES.md §3 참고.
-- ══════════════════════════════════════════════════════════════════════════
