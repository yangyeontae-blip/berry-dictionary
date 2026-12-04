-- 베리의 숲 국어사전 서버 저장 (실명 없음: 학급 이름·별명만)
CREATE TABLE IF NOT EXISTS lists (        -- 선생님 낱말 목록(짧은 코드)
  code TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  words TEXT NOT NULL,                     -- JSON 배열
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS classes (      -- 우리 반
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  key_hash TEXT NOT NULL,                  -- 선생님 열쇠(해시)
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS kids (         -- 아이 (별명)
  class TEXT NOT NULL,
  nick TEXT NOT NULL,
  pin_hash TEXT NOT NULL,
  token_hash TEXT,
  state TEXT,                              -- 낱말 공책·도장 (JSON)
  fails INTEGER DEFAULT 0,
  locked_until INTEGER DEFAULT 0,
  updated_at INTEGER,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (class, nick)
);
CREATE INDEX IF NOT EXISTS kids_token ON kids(token_hash);
CREATE INDEX IF NOT EXISTS kids_updated ON kids(updated_at);
