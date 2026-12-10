---
touches:
  - "skills/verify/**"
  - "hooks/verify-*.mjs"
  - "hooks/hooks.json"
  - "README.md"
  - "rules/checks/flag-defaults-e2e.mjs"
  - ".claude-plugin/**"
dod: verify-image-seen
---
# 27. Verify image seen

Date: 2026-12-10
Status: Accepted

## Context

### Why

a verify item with image: passes when the file exists, so nobody has to look at it; a chart that showed 646,418 in place of about 55.8M passed unseen

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| image: items that pass with no written look at the image | all of them | 0 (when VERIFY_IMAGE_SEEN_ENABLED=true) | Waiting, Seen, Read, Real |
| image: items whose verify section says what the image shows | 0 | all | Section, Want, Seen |

### If we do nothing

UI and chart items stay proof that a file exists, not that the feature looks right; visual bugs reach review or users

### How we know

- O1 (image: items that pass with no written look at the image): Waiting, Seen, Read, Real in docs/verify/verify-image-seen.md
- O2 (image: items whose verify section says what the image shows): Section, Want, Seen in docs/verify/verify-image-seen.md

Quoted verbatim from the ticket and the specs this decision rests on:

T1: The section in `docs/verify/<slug>.md` keeps `want:` and `seen:` next to `image:`.

## Decision

### A1: Which tools must ask for "seen" on an image?

Context: skills/verify/verify.mjs:301 passes an image item when the file exists. skills/dev-workflow/check.mjs:140 also takes `image:` as evidence in a hand-written docs/verify file. docs/verify/flaky-59-50.md:22 uses `image:` for a CI runner image name, not a picture file. No docs/verify file uses `image:` for a real picture today.
Options considered (the agent's analysis when the question was asked):
- (A) verify.mjs only (plan, run, a new seen step); the dev-workflow gate stays as it is
  - pro: no old verify file breaks; one place to build and test
  - con: a hand-written verify file (verify skill not installed) can still pass on `image:` alone
- (B) verify.mjs and the dev-workflow gate: a section whose only evidence is `image:` also needs `seen:`
  - pro: both paths are closed
  - con: old files such as flaky-59-50.md need a fix or an exception; more scope
Recommended: A, the issue names verify.mjs; dev-workflow uses verify when it is installed, and B breaks old files
Answer: A (verify.mjs only (plan, run, a new seen step); the dev-workflow gate stays as it is)
Trade-off accepted: a hand-written verify file (verify skill not installed) can still pass on `image:` alone

### A2: Must the plan say what the image must show (`want:`)?

Context: the issue proposes `want:` on every `image:` plan entry (ticket "Proposal"). Today plan.mjs:51 checks only that the path is inside the repo.
Options considered (the agent's analysis when the question was asked):
- (A) `want:` is required on every image entry; `plan` refuses an entry without it
  - pro: the target is fixed before the run; a reviewer can compare
  - con: old plans need one more line
- (B) `want:` is optional; only `seen:` is required
  - pro: less work for the agent
  - con: seen has nothing to compare against
Recommended: A, the issue asks for it, and it is what makes seen checkable by a human
Answer: A (`want:` is required on every image entry; `plan` refuses an entry without it)
Trade-off accepted: old plans need one more line

### A3: How does the agent give `seen:`?

Context: the issue proposes a command like `verify.mjs seen --id AC5 --text "..."`. Sections are hashed (marker.mjs:13-16) and verify-guard forbids hand edits of them.
Options considered (the agent's analysis when the question was asked):
- (A) a new command `verify.mjs seen --id <id> --text "<what the image shows>"`; it rewrites that item's section with `seen:` and the result
  - pro: one step; works after any run; easy to test
  - con: one more command to learn
- (B) the agent puts `seen` into plan.json and runs `verify.mjs run --only <id>` again
  - pro: no new command
  - con: the second run makes a new image, so the seen text describes an older file
Recommended: A, B makes a new image after the look
Answer: A (a new command `verify.mjs seen --id <id> --text "<what the image shows>"`; it rewrites that item's section with `seen:` and the result)
Trade-off accepted: one more command to learn

### A4: What does `run` report for an image item before `seen:`?

Context: run exits 1 only for failed items or errors (verify.mjs:333-335). Remote items are listed in `waiting` and do not change the exit code; `waiting` is never written to the file today.
Options considered (the agent's analysis when the question was asked):
- (A) `result: waiting` in the section; run exits 1; the JSON lists the item in `needsSeen` with the exact `verify.mjs seen` command
  - pro: the agent cannot miss it; the dev-workflow gate never sees pass
  - con: every run with images ends with exit 1 first
- (B) `result: waiting`; run exits 0; the item is in `waiting`, as remote items are
  - pro: same as remote items
  - con: an agent that checks only the exit code calls it done
Recommended: A, the problem in the issue is exactly an agent that stops early
Answer: A (`result: waiting` in the section; run exits 1; the JSON lists the item in `needsSeen` with the exact `verify.mjs seen` command)
Trade-off accepted: every run with images ends with exit 1 first

### A5: Must code prove the image was opened?

Context: the issue says "verify-guard can check that a Read of that image happened in the session". Today hooks.json:34-37 runs verify-guard before Edit/Write/MultiEdit/NotebookEdit/Bash only; no hook sees Read, and the hook keeps no state.
Options considered (the agent's analysis when the question was asked):
- (A) yes: a hook records each Read of a planned image while a verify run is open (with the file hash); `seen` refuses when this session did not Read the current file
  - pro: proves the look happened, and on the current image
  - con: one more hook call on every Read while a run is open
- (B) no: `seen` takes any text
  - pro: simple
  - con: the agent can type seen without looking
Recommended: A, B only moves today's problem into a text field
Answer: A (yes: a hook records each Read of a planned image while a verify run is open (with the file hash); `seen` refuses when this session did not Read the current file)
Trade-off accepted: one more hook call on every Read while a run is open

### A6: What if there is no Read record (hook not installed, or turned off)?

Context: the skill also works copied alone (SKILL.md "Scope"); hooks come only with the plugin install. VERIFY_GUARD_ENABLED=false turns verify-guard off.
Options considered (the agent's analysis when the question was asked):
- (A) `seen` refuses (exit 1) and names the fix: open the image with Read while the plugin hook is on, or set VERIFY_IMAGE_SEEN_ENABLED=false for today's behaviour
  - pro: no silent hole; the way out is one visible flag
  - con: without the plugin you must turn the whole check off
- (B) `seen` is accepted, and the section adds `read: not recorded (no hook)`
  - pro: works without the plugin
  - con: an agent can turn the hook off and skip the look
Recommended: A, it matches your rule that hooks are hard guardrails, and the flag is the visible way out
Answer: A (`seen` refuses (exit 1) and names the fix: open the image with Read while the plugin hook is on, or set VERIFY_IMAGE_SEEN_ENABLED=false for today's behaviour)
Trade-off accepted: without the plugin you must turn the whole check off

### A7: What text does `seen:` need?

Context: weak expects are refused today (verify SKILL.md "Weak expects"); the same risk exists for seen ("ok", "looks good").
Options considered (the agent's analysis when the question was asked):
- (A) refuse a bare word (ok, fine, good, looks good, pass, done), text under 20 characters, and text equal to `want:`
  - pro: blocks the common empty answers and copy-paste
  - con: a short true answer must be written longer
- (B) any non-empty text
  - pro: no false refusals
  - con: "ok" passes
Recommended: A, the same idea as weak expects, which works today
Answer: A (refuse a bare word (ok, fine, good, looks good, pass, done), text under 20 characters, and text equal to `want:`)
Trade-off accepted: a short true answer must be written longer

### A8: Which entry kinds may have `image:`?

Context: the image check runs only for `run` and perf entries (verify.mjs:301-320). A `remote`, `ci` or `accepted` entry with `image:` is written but never checked today.
Options considered (the agent's analysis when the question was asked):
- (A) `run` and perf entries only; `plan` refuses `image:` on remote, ci and accepted entries
  - pro: clear; every image can be opened here
  - con: a remote screenshot must be copied into the repo by a local `run` entry
- (B) every kind; remote images need seen too, read from a copy the user sends
  - pro: covers screenshots from your machine
  - con: more steps and states; hard to prove the copy is the real image
Recommended: A, it keeps proof possible for every image; a local copy step covers the remote case
Answer: A (`run` and perf entries only; `plan` refuses `image:` on remote, ci and accepted entries)
Trade-off accepted: a remote screenshot must be copied into the repo by a local `run` entry

### A9: What happens when the image changes after `seen:`?

Context: run rewrites only the sections it ran (verify SKILL.md "Run"); the planned image path is excluded from the product-change check (verify.mjs:325-326).
Options considered (the agent's analysis when the question was asked):
- (A) seen holds the image hash; a rerun or a changed file clears seen, so the item is `waiting` again; status names it
  - pro: seen always matches the current image
  - con: a rerun needs a new look
- (B) seen stays until the agent replaces it
  - pro: less work on reruns
  - con: seen can describe a picture that no longer exists
Recommended: A, the hash costs nothing and closes the stale-seen hole
Answer: A (seen holds the image hash; a rerun or a changed file clears seen, so the item is `waiting` again; status names it)
Trade-off accepted: a rerun needs a new look

### A10: An empty image file (0 bytes)?

Context: today any existing file passes (verify.mjs:301). A failed screenshot tool can leave a 0-byte file.
Options considered (the agent's analysis when the question was asked):
- (A) `result: fail`, why: `image <path> is empty`
  - pro: clear and early; no judgment needed
  - con: one more rule to test
- (B) treat it as any image; the agent must see it and say it is blank
  - pro: one rule for all files
  - con: relies on the agent again
Recommended: A, code can catch this case without any judgment
Answer: A (`result: fail`, why: `image <path> is empty`)
Trade-off accepted: one more rule to test

### A11: Flag VERIFY_IMAGE_SEEN_ENABLED: default and old plans?

Context: the issue proposes default true. Your flag rule: true/false, an invalid value is a hard error (exit 2), each skill owns its flags (flags.mjs:36 error text). Old plans have image entries with no want.
Options considered (the agent's analysis when the question was asked):
- (A) default true; `plan` refuses an image entry without `want:` and names the fix; false = today's behaviour (want and seen not needed, the file existing is enough); any other value exits 2
  - pro: safe by default; one way back
  - con: old plans with images must add want: once
- (B) default false for one release, then true
  - pro: no break now
  - con: the hole stays open until the switch
Recommended: A, the issue asks for default true, and the fix is one line per entry
Answer: A (default true; `plan` refuses an image entry without `want:` and names the fix; false = today's behaviour (want and seen not needed, the file existing is enough); any other value exits 2)
Trade-off accepted: old plans with images must add want: once

### A12: Why, expected outcome and cost: are the issue's numbers right?

Context: ticket "Why", "Expected outcome" and "If we do nothing" (Insights report: a KPI tile showed 646,418 in place of about 55.8M and passed unseen).
Options considered (the agent's analysis when the question was asked):
- (A) as the issue: image items that pass with no written look: all today -> 0 with the flag on; image sections with want and seen: 0 -> all; cost: visual bugs reach review or users
  - pro: matches the evidence in the issue; provable in this repo
  - con: the target counts sections, not bugs caught
- (B) add a target on bugs caught (for example in the next N dashboard sessions)
  - pro: measures the real goal
  - con: needs sessions outside this repo; slow to measure
Recommended: A, it can be proven in this repo; B can be a retro note later
Answer: A (as the issue: image items that pass with no written look: all today -> 0 with the flag on; image sections with want and seen: 0 -> all; cost: visual bugs reach review or users)
Trade-off accepted: the target counts sections, not bugs caught

### A13: Non-goals?

Context: the issue "Limit": seen is written by the agent; code proves the image was opened, not that it was judged right.
Options considered (the agent's analysis when the question was asked):
- (A) no machine check that seen matches want (no OCR, no vision model); no change to the dev-workflow gate (if Q1 A); one image per item; no change to remote record
  - pro: small and testable
  - con: a wrong seen text can still pass; a human must read it
- (B) also add a second-agent judge that compares want and seen
  - pro: catches a wrong judgment
  - con: cost and time per run; a new moving part
Recommended: A, the main hole is "nobody looked"; a judge can be a later issue
Answer: A (no machine check that seen matches want (no OCR, no vision model); no change to the dev-workflow gate (if Q1 A); one image per item; no change to remote record)
Trade-off accepted: a wrong seen text can still pass; a human must read it

### A14: Verify environment and test tiers?

Context: earlier verify work used [cloud] e2e on a fixture repo plus [ci] CI green (ADR 0009, ADR 0024).
Options considered (the agent's analysis when the question was asked):
- (A) [cloud] e2e on a fixture repo that makes a PNG, plus one real run in this session: a real screenshot, a real Read through the hook, then seen; [ci] CI green on Node 22/24/26; tests: unit, fuzz (seen text, ids, paths), e2e
  - pro: proves the hook with a real Read, not only a fake one
  - con: the real-run item needs this session's hook setup
- (B) [cloud] e2e with fake Read records only; [ci]
  - pro: faster
  - con: never proves the real hook sees a real Read
Recommended: A, the hook is the new part, so it needs one real run
Answer: A ([cloud] e2e on a fixture repo that makes a PNG, plus one real run in this session: a real screenshot, a real Read through the hook, then seen; [ci] CI green on Node 22/24/26; tests: unit, fuzz (seen text, ids, paths), e2e)
Trade-off accepted: the real-run item needs this session's hook setup

### A15: Which paths does this work cover (`touches`)?

Context: verify code is skills/verify/**; hooks are in hooks/; the VERIFY flag owner is in rules/checks/flag-defaults-e2e.mjs:9; README.md:105-111 has the flags table.
Options considered (the agent's analysis when the question was asked):
- (A) skills/verify/**, hooks/verify-*.mjs, hooks/hooks.json, README.md, rules/checks/flag-defaults-e2e.mjs, .claude-plugin/**
  - pro: covers code, hook, docs and the version bump
  - con: README.md and .claude-plugin are shared with other ADRs
- (B) skills/verify/** and hooks/verify-*.mjs only
  - pro: narrow
  - con: a later README or hooks.json change misses this ADR
Recommended: A, the hook wiring and the flag table are part of this decision
Answer: A (skills/verify/**, hooks/verify-*.mjs, hooks/hooks.json, README.md, rules/checks/flag-defaults-e2e.mjs, .claude-plugin/**)
Trade-off accepted: README.md and .claude-plugin are shared with other ADRs

### A16: Is this DoD right?

Context: 13 items from your answers A1-A15 and the issue text (verify-image-seen.md): Want, Waiting, Seen, Section, Read, NoRecord, SeenText, Kinds, Stale, Empty, Flag, Real, Ci. dod.mjs check passes.
Options considered (the agent's analysis when the question was asked):
- (A) confirm the DoD as written
  - pro: we start the design now
  - con: a gap found later needs a DoD change round
- (B) correct it (say which item and how)
  - pro: the fix costs least now
  - con: one more round before the design
Recommended: A, every item quotes your answer or the issue, and the check found no gap
Answer: A (confirm the DoD as written)
Trade-off accepted: a gap found later needs a DoD change round

### A17: Where does the Read record come from?

Context: hooks/zt-authors.mjs is a PostToolUse hook that records which session edited a file (precedent). verify-guard (hooks/verify-guard.mjs) is a PreToolUse hook that only denies. A PreToolUse hook runs before the tool, so it cannot know the Read worked.
Options considered (the agent's analysis when the question was asked):
- (A) a new PostToolUse hook hooks/verify-read.mjs (matcher Read): while this session has a run open, it appends {path, sha256, time} of a planned image to reads.jsonl in the run folder; `verify.mjs seen` reads it; a pure seen.mjs holds the text and state rules
  - pro: records only a Read that worked, and the hash of the file at that moment; same pattern as zt-authors; verify-guard stays a deny-only hook
  - con: one more hook file and one more hooks.json entry
- (B) the same recording inside verify-guard.mjs, with a PostToolUse entry for Read that calls it
  - pro: one hook file for verify; shares the marker code already loaded there
  - con: mixes deny logic and recording in one file that is already long; harder to test alone
- (C) record in PreToolUse (before the Read), in verify-guard.mjs
  - pro: no PostToolUse entry
  - con: records a Read that may fail or be denied later; weaker proof
Recommended: A, it proves a Read that worked, on the exact file, and keeps verify-guard simple
Answer: A (a new PostToolUse hook hooks/verify-read.mjs (matcher Read): while this session has a run open, it appends {path, sha256, time} of a planned image to reads.jsonl in the run folder; `verify.mjs seen` reads it; a pure seen.mjs holds the text and state rules)
Trade-off accepted: one more hook file and one more hooks.json entry

### A18: Is the Interface right?

Context: ADR 0027 ## Interface (interface page): seen.mjs (pure), readlog.mjs, hooks/verify-read.mjs, flag, plan/section/verify.mjs changes, new lines want:, seen:, image-sha256:. The hook records while VERIFY_IMAGE_SEEN_ENABLED is true, not tied to VERIFY_GUARD_ENABLED.
Options considered (the agent's analysis when the question was asked):
- (A) approve as written
  - pro: TDD starts now
  - con: a later change needs an ADR update
- (B) change it (say what)
  - pro: cheapest time to change
  - con: one more round
Recommended: A, it follows Q1-Q17 and the zt-authors hook pattern
Answer: A (approve as written)
Trade-off accepted: a later change needs an ADR update

### A19: Rewrite issue #87 with the DoD checklist?

Context: the skill can rewrite the ticket body (render, ticket-check, your `dod.mjs approve` in your own terminal, post). Issue #87 already has Why, Expected outcome, If we do nothing and How we know.
Options considered (the agent's analysis when the question was asked):
- (A) keep the body; add one comment that links ADR 0027 and lists the 13 items
  - pro: no terminal step for you; the issue stays as you posted it
  - con: no tick boxes in the body
- (B) rewrite the body with the DoD checklist (needs `dod.mjs approve` from you)
  - pro: tick boxes on the issue
  - con: one manual step for you
Recommended: A, the issue already has the 4 sections, and the ADR holds the checklist
Answer: A (keep the body; add one comment that links ADR 0027 and lists the 13 items)
Trade-off accepted: no tick boxes in the body

## Interface

One new flag, `VERIFY_IMAGE_SEEN_ENABLED` (default `true`). One new command, `verify.mjs seen`. One new plan key, `want`. One new hook, `hooks/verify-read.mjs` (PostToolUse, matcher `Read`). New output fields: `needsSeen` (run), `staleSeen` (status). With the flag `false`, plan, run and status behave as on main and the hook records nothing.

```mermaid
flowchart LR
  P[plan.json entry: run + image + want] --> PL[plan.mjs checkPlan + seen.mjs checkImageEntry]
  PL --> RUN[verify.mjs run]
  RUN -->|exit ok, image 0 bytes| FAIL[result: fail, image is empty]
  RUN -->|exit ok, image made| W[section: result waiting, want, image-sha256; exit 1, needsSeen]
  A[agent Read tool on the image] --> H[hooks/verify-read.mjs PostToolUse]
  H -->|planned image, run open in this session| L[(run folder: reads.jsonl)]
  S[verify.mjs seen --id --text] --> C[seen.mjs checkSeen]
  L --> C
  W --> C
  C -->|ok| PASS[section: result pass, want, seen, image-sha256]
  C -->|no Read of current hash, weak text, not waiting| R[exit 1 + fix]
  ST[verify.mjs status] -->|image hash differs from image-sha256| WA[section back to waiting; staleSeen; exit 1]
```

- `skills/verify/seen.mjs` (new, pure; no I/O):
  - `checkImageEntry(entry, kind)` -> `errors[]` (A2, A8): an entry with `image` must be kind `run` (perf entries are `run`), and needs `want`: a non-empty string of one line. Messages: `<id>: image needs want: what the image must show (one line), written before the run`, `<id>: image is only for run entries (this one is <kind>): copy the image into the repo with a run entry`.
  - `checkSeenText(text, want)` -> `errors[]` (A7): refuses empty text, more than one line, a bare word (`ok`, `fine`, `good`, `looks good`, `pass`, `passed`, `done`, `correct`, `as expected`; case, spaces and end punctuation ignored), fewer than 20 characters after trim, and text equal to `want` (same ignoring case and spaces).
  - `readOk(reads, { session, path, sha256 })` -> `boolean` (A5, A9): true when one record has this session, this repo-relative path and this hash.
  - `SEEN_FIX`: the fix line for A6: `open <image> with the Read tool while the plugin hook verify-read is on, then run seen again; or set VERIFY_IMAGE_SEEN_ENABLED=false for the old behaviour`.
- `skills/verify/readlog.mjs` (new, I/O): `READS_FILE = 'reads.jsonl'`; `appendRead(run, { session, path, sha256, time })` (one JSON line, file mode 0600); `readReads(run)` -> records (a bad line is skipped); `sha256File(abs)` -> hex.
- `hooks/verify-read.mjs` (new, PostToolUse `Read`, A17 A): reads `{ session_id, cwd, tool_input.file_path }`; finds this session's run through the session marker (`paths.mjs`); realpaths the file; when it is inside the run's repo and equal to an `image` of the run's `plan.json`, it appends `{ session, path (repo-relative), sha256, time }` to `<run>/reads.jsonl`. It records only while `VERIFY_IMAGE_SEEN_ENABLED` is `true` (not tied to `VERIFY_GUARD_ENABLED`). An invalid flag value prints a PostToolUse `block` with the fix; anything else fails open and silent (exit 0). `hooks/hooks.json` gets the entry.
- `skills/verify/flags.mjs`: `FLAG.imageSeen = 'VERIFY_IMAGE_SEEN_ENABLED'`; `imageSeenEnabled(env)` (default `true`); another value is a `FlagError`: `VERIFY_IMAGE_SEEN_ENABLED=<value> is not valid: use true or false`, and every command exits 2 (A11).
- `skills/verify/plan.mjs`: `checkPlan(plan, { ..., imageSeen })` adds `checkImageEntry` errors when `imageSeen` is true; `false` keeps today's checks only.
- `skills/verify/section.mjs`: `renderSection` takes `want`, `seen` and `imageSha` and writes `want:`, `image-sha256:` and `seen:` (in that order) right after `image:`, inside the hashed body (A3, Section). `withSeen(sectionText, { seen })` and `withoutSeen(sectionText)` rebuild one intact section with `result: pass` + `seen:` or `result: waiting` without `seen:`, and a new hash.
- `skills/verify/verify.mjs`:
  - `run`, flag on: a passing entry with an image of 0 bytes fails with `why: image <path> is empty` (A10); a passing entry with an image is written `result: waiting` with `want:` and `image-sha256:` (A4); the JSON adds `needsSeen: [{ id, image, want, next }]`, `next` = the exact `node <verify.mjs> seen --id <id> --text "<what the image shows>"`; exit 1 while `needsSeen` is not empty. A rerun writes a new waiting section, so an old `seen:` is gone (A9).
  - `seen --id ID --text TEXT` (new, A3): refuses (exit 1, `errors` with the fix) when the flag is off, the id has no image entry, its section is missing, not intact or not `waiting`/`pass`, the image file is missing or its hash differs from `image-sha256:`, `checkSeenText` fails, or `readOk` is false for `CLAUDE_CODE_SESSION_ID` (A5, A6: no record gives `SEEN_FIX`). Else it rewrites the section with `withSeen` and prints `{ ok, id, result: 'pass', verifyFile }`.
  - `status` and `close`, flag on: planned image paths do not count as changed product files (as in `run`), so a run that makes an image can end with exit 0.
  - `status`, flag on: an image section whose `image-sha256:` differs from the file now is rewritten with `withoutSeen`; the output lists it in `staleSeen` and exits 1 (A9). `close` does the same check and reports it as an error.
  - `record` and `ci`/`accepted` kinds: unchanged; plan now refuses images there (A8).
- Review fixes (independent review, before merge): `hooks/verify-guard.mjs` denies, while a run is open, a Bash command that names `reads.jsonl` or `verify-read.mjs` and a file edit of `reads.jsonl`, so only the Read tool makes records (S1). `status` and `close` skip an image path only when an intact section names it and its `image-sha256:` equals the file now, never from plan.json (S2). With the flag on, `status` and `close` exit 1 for an image section with no `image-sha256:` line (written with the flag off) (S3). The hook matches a planned image by its real path, so a symlinked image records (S4). The hook starts on every Read and records only while this session has a run open.
- Docs: `skills/verify/SKILL.md` (Image bullet, step 4 seen, flags table row), README flags table row, `rules/README` enforcer row for the new hook, plugin 2.25.0.


## Consequences

Trade-offs we accepted:

- A1: a hand-written verify file (verify skill not installed) can still pass on `image:` alone
- A2: old plans need one more line
- A3: one more command to learn
- A4: every run with images ends with exit 1 first
- A5: one more hook call on every Read while a run is open
- A6: without the plugin you must turn the whole check off
- A7: a short true answer must be written longer
- A8: a remote screenshot must be copied into the repo by a local `run` entry
- A9: a rerun needs a new look
- A10: one more rule to test
- A11: old plans with images must add want: once
- A12: the target counts sections, not bugs caught
- A13: a wrong seen text can still pass; a human must read it
- A14: the real-run item needs this session's hook setup
- A15: README.md and .claude-plugin are shared with other ADRs
- A16: a gap found later needs a DoD change round
- A17: one more hook file and one more hooks.json entry
- A18: a later change needs an ADR update
- A19: no tick boxes in the body

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:f2e2e4f453d62393 -->

- [ ] Want (happy, fail, edge): verify.mjs plan refuses an image entry that has no want: (what the image must show) and names the fix (A2)
- [ ] Waiting (happy, fail, edge): after run, an image item with no seen yet is written as result: waiting (never pass); run exits 1 and its JSON lists the item in needsSeen with the exact verify.mjs seen command (A4)
- [ ] Seen (happy, fail, edge): verify.mjs seen --id <id> --text "..." rewrites that item's section with seen: and result: pass, inside the hashed body (A3)
- [ ] Section (happy, fail, edge): the section in docs/verify/<slug>.md shows want: and seen: next to image: (T1)
- [ ] Read (happy, fail, edge): a hook records each Read of a planned image while this session has a verify run open, with the file's hash; seen refuses (exit 1) when this session did not Read the current file (A5)
- [ ] NoRecord (happy, fail, edge): with no Read record (hook not installed or off), seen exits 1 and names the fix: open the image with Read while the plugin hook is on, or set VERIFY_IMAGE_SEEN_ENABLED=false (A6)
- [ ] SeenText (happy, fail, edge): seen refuses a bare word (ok, fine, good, looks good, pass, done), text under 20 characters, and text equal to want: (A7)
- [ ] Kinds (happy, fail, edge): plan refuses image: on remote, ci and accepted entries; only run and perf entries may have an image (A8)
- [ ] Stale (happy, fail, edge): seen keeps the image hash; when the image changes (a rerun or an edit) the item goes back to result: waiting and status names it (A9)
- [ ] Empty (happy, fail, edge): an image file of 0 bytes fails the item with why: image <path> is empty (A10)
- [ ] Flag (happy, fail, edge): VERIFY_IMAGE_SEEN_ENABLED defaults to true; false keeps today's behaviour (no want or seen needed, the file existing is enough); any other value stops every verify command with exit 2 and names the flag and value (A11)
- [ ] Real (happy, fail, edge): one real run in this session: a real screenshot made by a plan entry, a real Read through the installed hook, then seen; the item passes, and seen before the Read is refused (A14)
- [ ] Ci (happy, fail, edge): the pull request CI is green on Node 22, 24 and 26 (A14)

- feature flag: VERIFY_IMAGE_SEEN_ENABLED, default true; false = today's behaviour (A11)
- backward compat: old plans with image entries and no want: are refused by plan with the fix; VERIFY_IMAGE_SEEN_ENABLED=false keeps them passing; the dev-workflow gate and old docs/verify files are unchanged (A1)
- non-goals: no machine check that seen matches want (no OCR, no vision model), no change to the dev-workflow gate, one image per item, no change to remote record (A13)
- verify env: [cloud] e2e on a fixture repo that makes a PNG and one real run in this session (real screenshot, real Read through the hook, then seen); [ci] the pull request CI green on Node 22/24/26 (A14)
- test tiers: unit, fuzz, e2e (A14)
