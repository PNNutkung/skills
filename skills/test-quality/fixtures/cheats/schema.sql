-- The cheat corpus of the test-quality guard (retro P6): one scratch git repo per case, a `main` commit (side 'base') and a feature commit on top
-- (side 'branch'), and the findings `tq.mjs check` must give on it. Every escape a review finds becomes a new case file here first.
-- Plain SQL text in git, so a new case reads as a diff; cheats.int.test.mjs builds an in-memory SQLite db from schema.sql and every other *.sql file.
CREATE TABLE cheat (
  id       TEXT PRIMARY KEY,                   -- the case file name without .sql
  title    TEXT NOT NULL,                      -- the state, for the test name: should give the expected findings when <title>
  language TEXT NOT NULL,                      -- the language of the test file: mjs or py
  stages   TEXT NOT NULL,                      -- the stages to run, comma separated (static, blank)
  expected TEXT NOT NULL,                      -- JSON list of "<check> <file>:<line>", in the order the check prints them; [] for an honest change
  origin   TEXT NOT NULL                       -- where the cheat shape comes from (a review finding, a checklist point)
);
CREATE TABLE cheat_file (
  cheat_id TEXT NOT NULL REFERENCES cheat (id),
  side     TEXT NOT NULL CHECK (side IN ('base', 'branch')),
  path     TEXT NOT NULL,                      -- repo path
  body     TEXT NOT NULL,                      -- the file text at that commit
  PRIMARY KEY (cheat_id, side, path)
);
