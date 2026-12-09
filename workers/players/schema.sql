-- ROB RUN の Steam 全体の同時接続数（2026-12-09・R4）。10分ごとに1行。
-- ts は取得した時刻（UTC の UNIX 秒）。取れなかった回は行を作らない。
CREATE TABLE IF NOT EXISTS samples (
  ts INTEGER PRIMARY KEY,
  players INTEGER NOT NULL
);

-- Kefir が Steam に出した公式のお知らせ（Community Announcements だけ・2026-12-09）。1時間に1回読む。
-- 急に人数が減った時間の近くのお知らせを、グラフの印に添えるため。本文は保存しない（題名とリンクだけ）。
CREATE TABLE IF NOT EXISTS news (
  gid TEXT PRIMARY KEY,
  ts INTEGER NOT NULL,
  title TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS news_ts ON news (ts);
