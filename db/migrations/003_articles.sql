BEGIN;
CREATE TABLE IF NOT EXISTS inspired_articles (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND char_length(slug) BETWEEN 3 AND 100),
 title text NOT NULL CHECK (char_length(title) BETWEEN 3 AND 180),
 excerpt text NOT NULL CHECK (char_length(excerpt) BETWEEN 10 AND 360),
 body text NOT NULL CHECK (char_length(body) BETWEEN 20 AND 40000),
 category text NOT NULL CHECK (category IN ('Faith & devotion','Christian living','Hope & encouragement','Relationships & family','Purpose & leadership','Scripture reflections')),
 scripture text NOT NULL DEFAULT '' CHECK (char_length(scripture) <= 160),
 author text NOT NULL CHECK (char_length(author) BETWEEN 2 AND 120),
 status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
 published_at timestamptz,
 created_by text NOT NULL REFERENCES staff_access(user_id),
 updated_by text NOT NULL REFERENCES staff_access(user_id),
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 CHECK ((status='draft' AND published_at IS NULL) OR (status='published' AND published_at IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS ivi_articles_public_idx ON inspired_articles(published_at DESC,slug) WHERE status='published';
CREATE INDEX IF NOT EXISTS ivi_articles_updated_idx ON inspired_articles(updated_at DESC);
COMMIT;
