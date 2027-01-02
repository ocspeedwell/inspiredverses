BEGIN;
CREATE TABLE IF NOT EXISTS ivi_analytics_daily (
 day date NOT NULL,
 metric text NOT NULL CHECK (metric IN ('views','sessions','page','article','article_views','country','city','source','device','give','contact','partner_intent')),
 dimension text NOT NULL CHECK (char_length(dimension) BETWEEN 1 AND 180),
 count bigint NOT NULL DEFAULT 0 CHECK (count >= 0),
 PRIMARY KEY (day,metric,dimension)
);
CREATE TABLE IF NOT EXISTS ivi_analytics_seen (
 day date NOT NULL,
 kind text NOT NULL CHECK (kind IN ('session','rate')),
 token text NOT NULL CHECK (token ~ '^[a-f0-9]{64}$'),
 hits integer NOT NULL DEFAULT 1 CHECK (hits BETWEEN 1 AND 2000),
 PRIMARY KEY (day,kind,token)
);
COMMIT;
