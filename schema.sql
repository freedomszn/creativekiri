CREATE TABLE IF NOT EXISTS reactions (
  article_id TEXT NOT NULL,
  reader_id TEXT NOT NULL,
  reaction TEXT NOT NULL,
  fingerprint TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (article_id, reader_id)
);

CREATE TABLE IF NOT EXISTS comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  article_id TEXT NOT NULL,
  name TEXT,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS reads (
  article_id TEXT NOT NULL,
  reader_id TEXT NOT NULL,
  finished INTEGER NOT NULL DEFAULT 0,
  max_depth REAL NOT NULL DEFAULT 0,
  seconds INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (article_id, reader_id)
);

CREATE INDEX IF NOT EXISTS idx_comments_article ON comments (article_id, id);
CREATE INDEX IF NOT EXISTS idx_reactions_article ON reactions (article_id, reaction);
CREATE INDEX IF NOT EXISTS idx_reads_article ON reads (article_id, finished);
CREATE UNIQUE INDEX IF NOT EXISTS idx_reactions_fingerprint
  ON reactions (article_id, fingerprint) WHERE fingerprint IS NOT NULL;
