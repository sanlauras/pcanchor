-- ROB RUN の Steam 全体の同時接続数（2026-12-09・R4）。10分ごとに1行。
-- ts は取得した時刻（UTC の UNIX 秒）。取れなかった回は行を作らない。
CREATE TABLE IF NOT EXISTS samples (
  ts INTEGER PRIMARY KEY,
  players INTEGER NOT NULL
);
