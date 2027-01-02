-- Apply after schema.sql on existing and new promo databases.
-- Only the trusted sales sync writes this allowlist. No customer-supplied object keys.
CREATE TABLE IF NOT EXISTS vip_pdf_catalog (
 book_id TEXT PRIMARY KEY, title TEXT NOT NULL, object_key TEXT UNIQUE NOT NULL,
 on_sale INTEGER NOT NULL DEFAULT 0 CHECK(on_sale IN(0,1))
);
CREATE TABLE IF NOT EXISTS vip_pdf_requests (account TEXT NOT NULL,at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS vip_pdf_rate ON vip_pdf_requests(account,at);
CREATE TRIGGER IF NOT EXISTS vip_pdf_limit BEFORE INSERT ON vip_pdf_downloads
WHEN NOT EXISTS (SELECT 1 FROM vip_pdf_downloads WHERE user_email_normalized=NEW.user_email_normalized
 AND yyyymm=NEW.yyyymm AND book_id=NEW.book_id)
BEGIN
 SELECT CASE WHEN (SELECT count(*) FROM vip_pdf_downloads WHERE user_email_normalized=NEW.user_email_normalized AND yyyymm=NEW.yyyymm)>=2
 OR (SELECT count(*) FROM vip_pdf_downloads WHERE user_email_normalized=NEW.user_email_normalized
 AND downloaded_at >= NEW.downloaded_at-((NEW.downloaded_at+32400)%86400))>=2
 THEN RAISE(ABORT,'VIP_PDF_LIMIT') END;
END;
CREATE TABLE IF NOT EXISTS vip_daily_snacks (
 email TEXT NOT NULL, kst_day INTEGER NOT NULL, remaining INTEGER NOT NULL CHECK(remaining BETWEEN 0 AND 3),
 PRIMARY KEY(email,kst_day)
);
CREATE INDEX IF NOT EXISTS vip_snack_balance ON vip_daily_snacks(email,remaining);
CREATE VIEW IF NOT EXISTS active_mang_sessions AS
 SELECT c.session,c.email,c.valid_until FROM checks c
 JOIN promo_codes p ON p.code=c.code AND p.redeemed_email=c.email
 JOIN promo_campaigns a ON a.id=p.campaign_id
 WHERE p.status='redeemed' AND p.revoked_at IS NULL AND p.campaign_id='mang'
 AND a.plan_type='mang_lifetime' AND a.active=1 AND p.expires_at IS NULL;
