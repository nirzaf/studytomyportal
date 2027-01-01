\set ON_ERROR_STOP on
\set password `cat /run/secrets/writer`
CREATE ROLE practice_writer LOGIN PASSWORD :'password' CONNECTION LIMIT 12;
REVOKE ALL ON DATABASE practice FROM PUBLIC;
GRANT CONNECT ON DATABASE practice TO practice_writer;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
CREATE TABLE profiles (
  owner text PRIMARY KEY,
  revision bigint NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE records (
  owner text REFERENCES profiles ON DELETE CASCADE,
  device uuid NOT NULL,
  kind text NOT NULL CHECK (kind IN ('lesson','objective','attempt','practice','assessment',
    'preferences','library','check','mastery','continuation')),
  id text NOT NULL CHECK (length(id) BETWEEN 1 AND 256),
  data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object'),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (owner, device, kind, id)
);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE records ENABLE ROW LEVEL SECURITY;
CREATE POLICY profile_scope ON profiles TO practice_writer
  USING (owner = current_setting('practice.owner', true));
CREATE POLICY record_scope ON records TO practice_writer
  USING (owner = current_setting('practice.owner', true));
GRANT SELECT, INSERT, UPDATE, DELETE ON profiles, records TO practice_writer;
