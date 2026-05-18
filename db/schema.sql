-- Raw SQL equivalent of prisma/schema.prisma — apply with any Postgres client.

CREATE TABLE IF NOT EXISTS students (
  id          TEXT PRIMARY KEY,
  email       TEXT UNIQUE NOT NULL,
  name        TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS questions (
  id                TEXT PRIMARY KEY,
  topic             TEXT NOT NULL,
  concept           TEXT NOT NULL,
  difficulty        INT  NOT NULL CHECK (difficulty BETWEEN 1 AND 5),
  prompt            TEXT NOT NULL,
  choices           TEXT[] NOT NULL,
  answer_index      INT  NOT NULL CHECK (answer_index BETWEEN 0 AND 3),
  explanation       TEXT NOT NULL,
  misconception_tag TEXT,
  author_id         TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS questions_topic_difficulty_idx ON questions (topic, difficulty);
CREATE INDEX IF NOT EXISTS questions_concept_idx ON questions (concept);

CREATE TABLE IF NOT EXISTS quiz_attempts (
  id            TEXT PRIMARY KEY,
  student_id    TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  question_id   TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  chosen_index  INT  NOT NULL,
  correct       BOOLEAN NOT NULL,
  difficulty    INT  NOT NULL,
  concept       TEXT NOT NULL,
  misconception TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS quiz_attempts_student_created_idx ON quiz_attempts (student_id, created_at);
CREATE INDEX IF NOT EXISTS quiz_attempts_concept_idx ON quiz_attempts (concept);

CREATE TABLE IF NOT EXISTS analytics (
  id           TEXT PRIMARY KEY,
  student_id   TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  concept      TEXT NOT NULL,
  attempts     INT  NOT NULL DEFAULT 0,
  correct      INT  NOT NULL DEFAULT 0,
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (student_id, concept)
);
