ALTER TABLE reactions ADD COLUMN fingerprint TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_reactions_fingerprint
  ON reactions (article_id, fingerprint) WHERE fingerprint IS NOT NULL;
