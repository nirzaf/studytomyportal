BEGIN;
ALTER TABLE records DROP CONSTRAINT IF EXISTS records_kind_check;
ALTER TABLE records ADD CONSTRAINT records_kind_check CHECK (kind IN ('lesson','objective','attempt','practice','assessment','preferences','library','check','mastery','continuation','game','bookmark','daily'));
CREATE TABLE IF NOT EXISTS attempt_history (
 owner text REFERENCES profiles ON DELETE CASCADE,
 id text NOT NULL, data jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(owner,id)
);
INSERT INTO attempt_history(owner,id,data,created_at)
 SELECT DISTINCT ON(owner,id) owner,id,data,updated_at FROM records WHERE kind='attempt' ORDER BY owner,id,updated_at
 ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS rewards (
 owner text REFERENCES profiles ON DELETE CASCADE, id text NOT NULL,
 points integer NOT NULL CHECK(points>=0), badge text, created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(owner,id)
);
ALTER TABLE attempt_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE rewards ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS history_scope ON attempt_history;
DROP POLICY IF EXISTS rewards_scope ON rewards;
CREATE POLICY history_scope ON attempt_history TO practice_writer USING(owner=current_setting('practice.owner',true));
CREATE POLICY rewards_scope ON rewards TO practice_writer USING(owner=current_setting('practice.owner',true));
GRANT SELECT, INSERT ON attempt_history,rewards TO practice_writer;
COMMIT;
