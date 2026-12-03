---
touches:
  - "skills/definition-of-done/**"
  - "README.md"
  - ".claude-plugin/**"
  - "docs/adr/**"
  - "docs/verify/**"
  - "docs/retro/**"
dod: dod-resume
---
# 20. dod.mjs open --resume continues an expired DoD run

Date: 2026-12-03
Status: Accepted

## Context

### Why

a DoD run expires after 8 h idle; a grill that waits overnight loses its run and the agent copies questions, answers, ticket and dod.json by hand (3 expiries in PR #54, one copy wrote the files to /)

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| manual file copies to continue an expired DoD run | 4 files per expiry, by hand | 0: `dod.mjs open --resume <old run>` copies them | ResumePath, ResumeSearch, CopySet |
| Answers lost on expiry | possible | 0 | CopySet, MissingPath, UnsafeFile, CheckPasses |

### If we do nothing

every grill that waits for the user overnight repeats the manual copy, and a wrong path copies files to the wrong folder

### How we know

- O1 (manual file copies to continue an expired DoD run): ResumePath, ResumeSearch, CopySet in docs/verify/dod-resume.md
- O2 (Answers lost on expiry): CopySet, MissingPath, UnsafeFile, CheckPasses in docs/verify/dod-resume.md

Quoted verbatim from the ticket and the specs this decision rests on:

T1: `open --resume <expired run>` creates a new run with the same questions, answers, dod.json and ticket.md, byte for byte
T2: a run of another slug that is not copied
T3: `dod.mjs check` passes on the resumed run without other steps.
T4: a missing or non-expired old run is a clear error (exit 2)
T5: SKILL.md tells the agent to use `--resume` after an expiry
T6: unit and e2e tests cover: resume with files, resume with no old run, and a run of another slug that is not copied

## Decision

### A1: How does --resume find the old run?

Context: #56 wants `open --resume <old run>`; #41 wants `open --slug <s> --resume` to find the newest expired run of the same slug and repo; #31 allows both. The run folder holds no repo today (session.mjs:51, the marker holds it and open deletes it).
Options considered (the agent's analysis when the question was asked):
- (A) both: `--resume <path>` uses that run; `--resume` with no path finds the newest run of the same slug and repo
  - pro: covers all 3 issues
  - pro: no path to type in the common case (no empty-variable copy to / as in #56)
  - con: must write a small run.json in each run to know its repo; old runs have none (match them by slug only)
- (B) path only
  - pro: simplest; no search
  - con: the agent still types a long path; a wrong path is the #56 failure
- (C) search only (no path)
  - pro: one form to learn
  - con: cannot pick an older run when two exist
Recommended: A, it covers all 3 issues
Answer: A (both: `--resume <path>` uses that run; `--resume` with no path finds the newest run of the same slug and repo)
Trade-off accepted: must write a small run.json in each run to know its repo; old runs have none (match them by slug only)

### A2: Which files does --resume copy?

Context: commands read questions.md, answers.md, ticket.md and the DoD JSON (any name, SKILL.md says <run>/dod.json). The run also holds <slug>.md, ticket-new.md, pr-top.md and .ticket-ok (the user's approval).
Options considered (the agent's analysis when the question was asked):
- (A) the 4 named files only: questions.md, answers.md, ticket.md, dod.json
  - pro: exactly what the issues name
  - con: a DoD JSON with another name is lost
- (B) every private top-level regular file, except .ticket-ok
  - pro: nothing is lost, any DoD file name works
  - pro: no approval is carried over: the user approves again
  - con: copies output files that commands rewrite anyway (small)
- (C) every file including .ticket-ok
  - pro: no new approval step
  - con: carries the user's approval to a new session without the user
Recommended: B, nothing is lost and the approval stays with the user
Answer: B (every private top-level regular file, except .ticket-ok)
Trade-off accepted: copies output files that commands rewrite anyway (small)

### A3: What happens when nothing is found or the path is gone?

Context: #41 says open a new run as today and say so; #56 says a missing old run is an error (exit 2). The issues disagree.
Options considered (the agent's analysis when the question was asked):
- (A) path given and gone: exit 2, no new run. No path and no match: open a new empty run and print resumed: null
  - pro: a typed path that is wrong never hides
  - pro: the search form still works on a first day
  - con: two behaviors to learn
- (B) always exit 2 when nothing is resumed
  - pro: strict; the agent must decide
  - con: one more step on a fresh start
- (C) always open a new empty run with a warning
  - pro: never blocks
  - con: a wrong path silently loses the answers (the bug we fix)
Recommended: A
Answer: A (path given and gone: exit 2, no new run. No path and no match: open a new empty run and print resumed: null)
Trade-off accepted: two behaviors to learn

### A4: What if the old run is not expired (another session's marker is fresh)?

Context: #56: a non-expired old run is a clear error (exit 2). Two sessions writing two copies would split the answers.
Options considered (the agent's analysis when the question was asked):
- (A) exit 2 and name the session that holds it
  - pro: no split copies
  - con: a crashed session blocks for up to 8 h (user can close it)
- (B) allow it; copying only reads the old run
  - pro: never blocks
  - con: two live copies drift apart
Recommended: A, as #56 says
Answer: A (exit 2 and name the session that holds it)
Trade-off accepted: a crashed session blocks for up to 8 h (user can close it)

### A5: A file in the old run is not safe (symlink, not mine, writable by others)?

Context: #31: copy only after checking they are private files under the run base. The same checks guard the marker (session.mjs:25).
Options considered (the agent's analysis when the question was asked):
- (A) stop: exit 1, no new run, name the file
  - pro: nothing half-copied
  - con: one bad file blocks the resume
- (B) skip that file, copy the rest, list it as skipped
  - pro: resume goes on
  - con: a skipped answers.md loses answers quietly
Recommended: A
Answer: A (stop: exit 1, no new run, name the file)
Trade-off accepted: one bad file blocks the resume

### A6: Carry the old session's whyFields and adrFiles?

Context: the marker holds whyFields (ADR 0012: why/outcomes required) and adrFiles (ADR files dod-guard lets the agent edit). open() deletes the old marker of the same session, so they are lost. The run folder keeps neither.
Options considered (the agent's analysis when the question was asked):
- (A) open writes <run>/run.json {repo, slug, whyFields}; recordAdr adds adrFiles; resume copies them into the new marker. An old run without run.json: whyFields true, adrFiles empty (dod.mjs adr writes the same ADR file again and records it)
  - pro: the resumed session behaves the same
  - con: one more file and a format to keep stable
- (B) do not carry them: the new session uses today's defaults
  - pro: less code
  - con: a pre-0012 DoD fails check after resume; dod-guard blocks the ADR until adr runs again
Recommended: A
Answer: A (open writes <run>/run.json {repo, slug, whyFields}; recordAdr adds adrFiles; resume copies them into the new marker. An old run without run.json: whyFields true, adrFiles empty (dod.mjs adr writes the same ADR file again and records it))
Trade-off accepted: one more file and a format to keep stable

### A7: Feature flag?

Context: Nut's flag rules: true/false, default on, skill owns its flag, an invalid value is a hard error.
Options considered (the agent's analysis when the question was asked):
- (A) DOD_RESUME_ENABLED (default true). false: --resume is a usage error (exit 2) that names the flag; open without --resume is unchanged
  - pro: clear off switch; old behavior when false
  - con: one more flag
- (B) no flag: --resume is opt-in by itself
  - pro: less to test
  - con: breaks the project rule "behind a flag"
Recommended: A
Answer: A (DOD_RESUME_ENABLED (default true). false: --resume is a usage error (exit 2) that names the flag; open without --resume is unchanged)
Trade-off accepted: one more flag

### A8: Should the "no active run" error point to --resume?

Context: every command after expiry says "no active run: dod.mjs open first" (dod.mjs:90). The agent then runs a plain open and copies by hand.
Options considered (the agent's analysis when the question was asked):
- (A) yes: when this session's marker is expired, the error says "run expired: dod.mjs open --resume" and names the old run
  - pro: the agent finds the fix without SKILL.md
  - con: one more message to test
- (B) no: SKILL.md only
  - pro: no code change there
  - con: the agent may miss it, as in 3 PRs
Recommended: A
Answer: A (yes: when this session's marker is expired, the error says "run expired: dod.mjs open --resume" and names the old run)
Trade-off accepted: one more message to test

### A9: Verify environment and test tiers?

Context: the feature runs in a temp folder only; no network, no user machine needed. Expiry can be simulated with an old mtime.
Options considered (the agent's analysis when the question was asked):
- (A) [cloud] unit + fuzz (paths, slugs, file names) + e2e of the CLI on a fixture repo with a real expired marker; [ci] CI green on Node 22/24/26 Ubuntu + macOS
  - pro: all in reach; no wait for Nut's machine
  - con: no run on Nut's WSL
- (B) A plus one real run on Nut's WSL
  - pro: proof on the real machine
  - con: needs Nut's time
Recommended: A
Answer: A ([cloud] unit + fuzz (paths, slugs, file names) + e2e of the CLI on a fixture repo with a real expired marker; [ci] CI green on Node 22/24/26 Ubuntu + macOS)
Trade-off accepted: no run on Nut's WSL

### A10: What do we do with the 3 duplicate issues?

Context: #31, #41 and #56 ask for the same command. The coordinator asks to keep one main issue.
Options considered (the agent's analysis when the question was asked):
- (A) #31 is the main issue (oldest); comment on #41 and #56 "duplicate of #31" and close them now
  - pro: one place to follow
  - con: details of #41/#56 live only in closed issues (linked)
- (B) #56 is the main issue (most detailed); close #31 and #41
  - pro: the best text stays open
  - con: not the oldest
- (C) keep all 3 open; the PR says "Closes #31, closes #41, closes #56"
  - pro: no closing by hand; all close on merge
  - con: 3 open items until the merge
Recommended: C, nothing to close by hand and every issue links to the PR
Answer: C (keep all 3 open; the PR says "Closes #31, closes #41, closes #56")
Trade-off accepted: 3 open items until the merge

### A11: Non-goals?

Options considered (the agent's analysis when the question was asked):
- (A) not in scope: changing IDLE_MS; resuming a qa-sweep or dev-workflow run; merging two runs; any age limit on the old run
  - pro: small change
  - con: an 8 h idle still expires (by design)
- (B) also raise IDLE_MS to 24 h
  - pro: fewer expiries
  - con: dod-guard blocks product edits longer after a forgotten session
Recommended: A
Answer: A (not in scope: changing IDLE_MS; resuming a qa-sweep or dev-workflow run; merging two runs; any age limit on the old run)
Trade-off accepted: an 8 h idle still expires (by design)

### A12: Which design for open --resume?

Context: concept board. Today open() lives in session.mjs:51; dod.mjs:72 wires it. DoD needs: no new run when any check fails (MissingPath, NotExpired, UnsafeFile).
Options considered (the agent's analysis when the question was asked):
- (A) a new module resume.mjs: pure pickRun (choose the old run from candidates) + readOld (check and read every file into memory first); session.open({resumeFrom}) opens only after all checks pass, then writes the files and run.json
  - pro: pure parts are easy to unit and fuzz test
  - pro: check-all-then-write: no half-made run on failure
  - con: one more file in the skill
- (B) everything inside session.mjs (open grows a resume branch)
  - pro: no new file
  - con: session.mjs grows from 160 to about 260 lines; the hook imports it too (more code on every hook call)
- (C) a thin wrapper in dod.mjs: open() as today, then copy
  - pro: smallest change to session.mjs
  - con: a failed copy leaves an open, empty session (breaks MissingPath / UnsafeFile "no new run") unless it closes and deletes it again
Recommended: A
Answer: A (a new module resume.mjs: pure pickRun (choose the old run from candidates) + readOld (check and read every file into memory first); session.open({resumeFrom}) opens only after all checks pass, then writes the files and run.json)
Trade-off accepted: one more file in the skill

### A13: Approve the Interface in ADR 0020 and the new #31 text?

Context: step 3 lock; the Interface section and dod.mjs render output for issue #31 (ticket-check passed)
Options considered (the agent's analysis when the question was asked):
- (A) approve both as written
  - pro: TDD starts on an agreed interface
  - con: later changes need a new approval
- (B) change parts first
  - pro: the user shapes the interface
  - con: TDD waits
Recommended: A
Answer: approved (Interface in ADR 0020 and the new #31 text)
Trade-off accepted: later changes need a new approval

### A14: A file in the old run that others can write (umask 000 or 002) while the run folder itself is 0700: what should resume do?

Context: zero-trust review M2; WSL CI runs with umask 000; DoD item UnsafeFile (A5) refuses any file writable by others
Options considered (the agent's analysis when the question was asked):
- (A) copy it when the run folder is 0700 (no one else can reach a file inside it)
  - pro: resume works for users with umask 002 or 000
  - con: the file's own mode bits are not checked
- (B) refuse it: exit 1, as UnsafeFile says today
  - pro: strictest rule
  - con: resume fails for every umask 002 or 000 user
Recommended: A
Answer: A (copy it when the run folder is 0700 (no one else can reach a file inside it))
Trade-off accepted: the file's own mode bits are not checked

## Interface

One new flag, `DOD_RESUME_ENABLED` (default `true`). One new option, `open --resume [OLD_RUN]`. One new file in each run, `run.json`. `open` without `--resume` prints the same JSON as before.

```mermaid
flowchart LR
  CLI[dod.mjs open --resume OLD_RUN?] --> F{DOD_RESUME_ENABLED}
  F -- false --> U2[exit 2]
  F -- true --> L[resume.listRuns: run base]
  L --> P[resume.pickRun: path, or newest same slug + repo]
  P --> RO[resume.readOld: under run base, private, no fresh marker, read files]
  RO -- missing or held --> E2[exit 2, no run]
  RO -- unsafe file --> E1[exit 1, no run]
  RO --> O[session.open with resume]
  O --> W[new run: files 0600, run.json, marker with whyFields + adrFiles]
  X[any command, marker expired] --> H[session.expiredRun] --> M[error names open --resume and the old run]
```

- `skills/definition-of-done/resume.mjs` (new):
  - `RUN_META = 'run.json'`; `NOT_COPIED = ['.ticket-ok']`.
  - `pickRun(candidates, {slug, repo})` (pure) -> the candidate with the latest `started` whose `slug` equals `slug` and whose `repo` equals `repo` or is `null` (a run made before this change); `null` when none. A candidate is `{run, slug, repo, started}`.
  - `slugOf(folderName)` (pure) -> the slug of a run folder name `<slug>-<ISO time with - for :>-<pid>`, or `null`.
  - `listRuns({env})` -> candidates for every private folder directly under the run base: `run.json` when it is a private file with a string `repo`, else the slug from the folder name, `repo: null` and the folder's mtime as `started`.
  - `readOld({run, env, now})` -> `{run, files: [{name, data}], meta: {whyFields, adrFiles}}`. Throws `ResumeError` (exit 2) when `run` is not an existing folder directly under the real run base, or when a marker in the marker folder that is private and fresh (`now - mtime <= IDLE_MS`) names it (`held by session <id>`). Throws `Error` (exit 1) when the folder is a symlink, not the user's or not 0700, or when a top-level entry is a symlink, not a regular file or not the user's (`unsafe <name>`). A file's own group/other bits are not checked: no one else can reach it inside a 0700 folder, and the agent's Write tool follows the umask (002 or 000 on some machines; zero-trust review M2). Top-level regular files except `NOT_COPIED` are read into memory; folders are skipped; nothing is written. A fresh marker whose run's `run.json` says `resumedFrom` this run also holds it (review M3). Only `adrFiles` inside the old repo that end in `.md` are carried (review L1). `meta` comes from the old `run.json` (`whyFields` true and `adrFiles` empty when it is absent or bad).
  - `ResumeError extends Error`.
- `skills/definition-of-done/session.mjs`:
  - `open({repo, slug, session, env, now, resume})`: `resume` is `readOld`'s result or absent. All checks run before the run folder is made. It writes `<run>/run.json` `{repo, slug, started, whyFields, adrFiles}` (0600) for every new run, plus `resumedFrom` when resuming; with `resume` it writes each file (0600, `wx`) and puts `whyFields` and `adrFiles` from `resume.meta` into the marker. It returns `{run, marker}` as today, plus `{resumed, copied}` with `resume`.
  - `recordAdr`: also writes `adrFiles` into `run.json`, and keeps `whyFields` in the marker (today it drops it).
  - `expiredRun({session, env, now})` -> `{run, repo, slug}` when this session's marker is private and points to a private run but is older than `IDLE_MS`; else `null`. Never throws (the hook imports this file).
- `skills/definition-of-done/flags.mjs`: no change; `dod.mjs` reads `enabled(env, 'DOD_RESUME_ENABLED', true)` only when `--resume` is given, and always validates it on `open` (an invalid value exits 2 even without `--resume`).
- `skills/definition-of-done/dod.mjs`: `--resume` is a boolean option; `OLD_RUN` is the first positional after `open`. With no `OLD_RUN`: `listRuns` + `pickRun` over runs with at least one file to copy (an empty run is never picked, review M1); none found -> `open` as today with `resumed: null, copied: []`. Every `no active run` error becomes `run expired (idle over 8 h): dod.mjs open --repo <repo> --slug <slug> --resume <old run>` when `expiredRun` finds one (with `DOD_RESUME_ENABLED=false` it names the old run and says to open a new one). `ResumeError` exits 2.
- Docs: `SKILL.md` (after an expiry use `open --resume`; never copy by hand), `README.md` flags table row, header of `dod.mjs`.

## Consequences

Trade-offs we accepted:

- A1: must write a small run.json in each run to know its repo; old runs have none (match them by slug only)
- A2: copies output files that commands rewrite anyway (small)
- A3: two behaviors to learn
- A4: a crashed session blocks for up to 8 h (user can close it)
- A5: one bad file blocks the resume
- A6: one more file and a format to keep stable
- A7: one more flag
- A8: one more message to test
- A9: no run on Nut's WSL
- A10: 3 open items until the merge
- A11: an 8 h idle still expires (by design)
- A12: one more file in the skill
- A13: later changes need a new approval
- A14: the file's own mode bits are not checked

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:7ebc48198e9ad4e5 -->

- [ ] ResumePath (happy, fail, edge): `dod.mjs open --repo DIR --slug S --resume <old run>` opens a new run, copies the old run's files into it and prints {run, marker, resumed: <old run>, copied: [file names]} (T1)
- [ ] ResumeSearch (happy, fail, edge): `open --slug S --resume` with no path resumes the newest run (by start time) of the same slug and the same repo (from the old run's run.json; a run without run.json matches by slug only); a run of another slug or another repo is never picked (A1)
- [ ] OtherSlug (happy, fail, edge): a run of another slug is not copied, even when it is the newest run under the run base (T2)
- [ ] CopySet (happy, fail, edge): every private top-level regular file of the old run except .ticket-ok is copied byte for byte with mode 0600; folders inside the old run are not copied; the old run is not changed (A2)
- [ ] ApproveAgain (happy, fail, edge): the ticket approval (.ticket-ok) is not carried over: ticketApproved is false in the new run until the user runs approve again (A2)
- [ ] CheckPasses (happy, fail, edge): `dod.mjs check --dod <new run>/dod.json` passes on the resumed run without other steps when it passed on the old run (T3)
- [ ] MissingPath (happy, fail, edge): `--resume <path>` where the path does not exist or is not a run folder directly under the run base exits 2, makes no new run and writes no marker (T4)
- [ ] NoMatch (happy, fail, edge): `--resume` with no path and no run of the same slug and repo opens a new empty run as today and prints resumed: null (A3)
- [ ] NotExpired (happy, fail, edge): an old run that a fresh (not expired) marker of any session points to exits 2, names that session, and makes no new run (A4)
- [ ] UnsafeFile (happy, fail, edge): an old run folder that is not private (a symlink, not mine, or not 0700) or a top-level entry in it that is a symlink, not a regular file or not mine exits 1 naming the file, and makes no new run and no marker; inside a 0700 run folder a file that others could write by its own mode is copied (A14)
- [ ] CarryMeta (happy, fail, edge): open writes <run>/run.json {repo, slug, started, whyFields} (0600); recordAdr adds adrFiles to it; resume carries whyFields and adrFiles into the new marker and run.json and adds resumedFrom; an old run without run.json resumes with whyFields true and no adrFiles (A6)
- [ ] FlagOff (happy, fail, edge): DOD_RESUME_ENABLED=false makes `open --resume` a usage error (exit 2) that names the flag; `open` without --resume behaves as before; any value other than true/false (any case) or empty is a hard error (exit 2) (A7)
- [ ] ExpiredHint (happy, fail, edge): when this session's marker exists but is expired, every command that needs a run fails with a message that says the run expired and names `dod.mjs open --resume` and the old run folder (exit 2, as before) (A8)
- [ ] SkillDoc (happy, fail, edge): SKILL.md tells the agent to use `open --resume` after an expiry, and the README flags table lists DOD_RESUME_ENABLED (T5)
- [ ] TestsE2E (happy, fail, edge): unit, fuzz and CLI e2e tests on a fixture repo with a really expired marker cover resume with files, resume with no old run, and a run of another slug that is not copied (T6)

- feature flag: DOD_RESUME_ENABLED, default true (false: --resume is a usage error; open without it unchanged) (A7)
- backward compat: open without --resume is unchanged; every marker field stays; runs made before this change (no run.json) still resume by slug with whyFields true; plugin 2.18.0 (A7)
- non-goals: changing IDLE_MS, resuming a qa-sweep or dev-workflow run, merging two runs, an age limit on the old run (A11)
- verify env: [cloud] unit, fuzz and CLI e2e tests on a fixture repo with a really expired marker; [ci] CI green on Node 22/24/26, Ubuntu and macOS (A9)
- test tiers: unit, fuzz, integration, e2e (A9)
