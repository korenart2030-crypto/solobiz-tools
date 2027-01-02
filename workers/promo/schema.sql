-- Dedicated promo D1, not the payments database. Times are Unix seconds.
CREATE TABLE IF NOT EXISTS promo_campaigns (
 id TEXT PRIMARY KEY, plan_type TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1
);
INSERT OR IGNORE INTO promo_campaigns VALUES ('mang','mang_lifetime',1);
CREATE TABLE IF NOT EXISTS promo_codes (
 code TEXT PRIMARY KEY CHECK(length(code)=6 AND code NOT GLOB '*[^0-9]*'),
 campaign_id TEXT NOT NULL REFERENCES promo_campaigns(id),
 partner_id TEXT NOT NULL, customer_ref TEXT UNIQUE NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('unused','redeemed','revoked')),
 issued_at INTEGER NOT NULL, redeemed_email TEXT, redeemed_at INTEGER, expires_at INTEGER,
 revoked_at INTEGER
);
CREATE INDEX IF NOT EXISTS partner_time ON promo_codes(partner_id,issued_at);
CREATE TABLE IF NOT EXISTS promo_cancellations(customer_ref TEXT PRIMARY KEY,partner_id TEXT NOT NULL,at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS promo_claims (
 campaign_id TEXT NOT NULL, user_email_normalized TEXT NOT NULL, code TEXT UNIQUE REFERENCES promo_codes(code),
 PRIMARY KEY(campaign_id,user_email_normalized)
);
CREATE TABLE IF NOT EXISTS vip_pdf_downloads (
 user_email_normalized TEXT NOT NULL, yyyymm TEXT NOT NULL, book_id TEXT NOT NULL, downloaded_at INTEGER NOT NULL,
 PRIMARY KEY(user_email_normalized,yyyymm,book_id)
);
CREATE TABLE IF NOT EXISTS attempts (
 id INTEGER PRIMARY KEY, ip TEXT NOT NULL, mail TEXT NOT NULL, at INTEGER NOT NULL, ok INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS ip_time ON attempts(ip,at);
CREATE INDEX IF NOT EXISTS mail_time ON attempts(mail,at);
CREATE TABLE IF NOT EXISTS guards (k TEXT PRIMARY KEY, failures INTEGER NOT NULL, until_at INTEGER NOT NULL);
CREATE TRIGGER IF NOT EXISTS admit BEFORE INSERT ON attempts BEGIN
 SELECT CASE WHEN EXISTS(SELECT 1 FROM guards WHERE k IN (NEW.ip,NEW.mail) AND until_at>NEW.at)
 THEN RAISE(ABORT,'VIP_BLOCK') END;
 SELECT CASE WHEN (SELECT COUNT(*) FROM attempts WHERE ip=NEW.ip AND at>NEW.at-60)>=5
 OR (SELECT COUNT(*) FROM attempts WHERE mail=NEW.mail AND at>NEW.at-60)>=5
 THEN RAISE(ABORT,'VIP_RATE') END;
END;
CREATE TRIGGER IF NOT EXISTS strikes AFTER INSERT ON attempts BEGIN
 INSERT INTO guards VALUES(NEW.ip,1-NEW.ok,0),(NEW.mail,1-NEW.ok,0)
 ON CONFLICT(k) DO UPDATE SET
 failures=CASE WHEN NEW.ok OR until_at>0 THEN 1-NEW.ok ELSE failures+1 END,
 until_at=CASE WHEN NOT NEW.ok AND failures=4 AND until_at=0 THEN NEW.at+900 ELSE 0 END;
END;
CREATE TABLE IF NOT EXISTS checks (
 digest TEXT PRIMARY KEY, email TEXT NOT NULL, code TEXT NOT NULL, deadline INTEGER NOT NULL, session TEXT UNIQUE, valid_until INTEGER
);
CREATE TRIGGER IF NOT EXISTS claim AFTER UPDATE OF status ON promo_codes
WHEN NEW.status='redeemed' AND OLD.status='unused' BEGIN
 INSERT INTO promo_claims VALUES(NEW.campaign_id,NEW.redeemed_email,NEW.code);
END;
CREATE TRIGGER IF NOT EXISTS activate BEFORE UPDATE OF session ON checks WHEN NEW.session IS NOT NULL BEGIN
 UPDATE promo_codes SET status='redeemed', redeemed_email=NEW.email, redeemed_at=NEW.valid_until-2592000
 WHERE code=NEW.code AND campaign_id='mang' AND status='unused';
 SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM promo_codes WHERE code=NEW.code AND status='redeemed' AND redeemed_email=NEW.email AND campaign_id='mang')
 THEN RAISE(ABORT,'VIP_INVALID') END;
END;
CREATE TRIGGER IF NOT EXISTS cancel AFTER INSERT ON promo_cancellations BEGIN
 UPDATE promo_codes SET status='revoked',revoked_at=NEW.at WHERE customer_ref=NEW.customer_ref AND partner_id=NEW.partner_id;
END;
