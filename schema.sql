-- the archive's inbox: lines wait here (at most three days) until the hourly workflow checks them and adds them
CREATE TABLE IF NOT EXISTS line (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  t TEXT NOT NULL,      -- f fight, r reaction, m mail
  at INTEGER NOT NULL,  -- seconds
  who TEXT NOT NULL,    -- keyed fingerprint of the sender's address, never the address
  msg TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS line_t_at ON line (t, at);
CREATE INDEX IF NOT EXISTS line_who ON line (who, t, at);
CREATE INDEX IF NOT EXISTS line_at ON line (at);

-- fights between two people (online). Only for the per-Stand board; never part of Records or Seasons
CREATE TABLE IF NOT EXISTS pvp (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at INTEGER NOT NULL,  -- seconds
  a TEXT NOT NULL,      -- left side's Stand
  b TEXT NOT NULL,      -- right side's Stand
  win INTEGER NOT NULL, -- 0 left, 1 right
  how TEXT NOT NULL     -- ko (both screens agreed) or left (the other walked out mid-fight)
);
CREATE INDEX IF NOT EXISTS pvp_a ON pvp (a);
CREATE INDEX IF NOT EXISTS pvp_b ON pvp (b);
