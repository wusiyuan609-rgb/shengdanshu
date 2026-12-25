CREATE TABLE IF NOT EXISTS wishes (
  id TEXT PRIMARY KEY,
  nickname TEXT NOT NULL,
  text TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  client_id TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS wishes_created_at ON wishes(created_at DESC);
CREATE INDEX IF NOT EXISTS wishes_client_time ON wishes(client_id, created_at DESC);
