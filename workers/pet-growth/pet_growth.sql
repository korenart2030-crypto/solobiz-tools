CREATE TABLE IF NOT EXISTS pet_growth (
  member_id TEXT NOT NULL,
  lang TEXT NOT NULL CHECK(lang IN ('ko','en','ja','zh','de','fr','es')),
  level INTEGER NOT NULL DEFAULT 1 CHECK(level BETWEEN 1 AND 50),
  xp INTEGER NOT NULL DEFAULT 0 CHECK(xp BETWEEN 0 AND level*40),
  stamina INTEGER NOT NULL DEFAULT 50 CHECK(stamina BETWEEN 0 AND 100),
  fed_count INTEGER NOT NULL DEFAULT 0,
  last_fed_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY(member_id,lang)
);
CREATE TABLE IF NOT EXISTS pet_growth_events (
  member_id TEXT NOT NULL, lang TEXT NOT NULL, feed_id TEXT NOT NULL,
  fed_at INTEGER NOT NULL,
  PRIMARY KEY(member_id,lang,feed_id)
);
CREATE INDEX IF NOT EXISTS pet_growth_rate ON pet_growth_events(member_id,lang,fed_at);
CREATE TRIGGER IF NOT EXISTS pet_growth_apply AFTER INSERT ON pet_growth_events
BEGIN
  INSERT INTO pet_growth(member_id,lang,xp,stamina,fed_count,last_fed_at,updated_at)
  VALUES(NEW.member_id,NEW.lang,20,75,1,NEW.fed_at,NEW.fed_at)
  ON CONFLICT(member_id,lang) DO UPDATE SET
    stamina=min(100,max(0,stamina-max(0,NEW.fed_at-last_fed_at)/3600000)+25),
    xp=CASE WHEN level=50 THEN min(2000,xp+20)
            WHEN xp+20>=level*40 THEN xp+20-level*40 ELSE xp+20 END,
    level=min(50,level+(xp+20>=level*40)),
    fed_count=fed_count+1,last_fed_at=NEW.fed_at,updated_at=NEW.fed_at;
END;
