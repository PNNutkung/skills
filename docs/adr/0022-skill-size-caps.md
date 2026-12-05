---
touches:
  - "rules/checks/skill-size*.mjs"
  - "rules/README.md"
  - "rules/enforcers.json"
  - "README.md"
  - "skills/paired-agent-tdd/SKILL.md"
  - "skills/paired-agent-tdd/plan-json.md"
  - "skills/paired-agent-tdd/graph.mjs"
  - "skills/zero-trust-review/SKILL.md"
  - "skills/zero-trust-review/*.md"
  - "skills/zero-trust-review/graph.mjs"
  - "skills/*/docs.test.mjs"
  - ".claude-plugin/*"
  - "docs/adr/**"
  - "docs/verify/skill-size-caps.md"
  - "docs/retro/**"
dod: skill-size-caps
---
# 22. Skill size caps

Date: 2026-12-04
Status: Accepted

## Context

### Why

SKILL.md caps live in five places, the zero-trust-review cap is run by no test, and paired-agent-tdd and zero-trust-review have 2 bytes of room, so each change must trim first; a long SKILL.md costs tokens in every session

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| bytes of skills/paired-agent-tdd/SKILL.md | 13,998 | 12,500 or less | Ptdd |
| bytes of room under the zero-trust-review cap | 2 | 1,500 or more | Zt |
| SKILL.md files whose cap CI checks | 8 of 12 (zero-trust-review, ai-code-delivery, mutation and qa-sweep unchecked) | 12 of 12 | Check, Ci |

### If we do nothing

every change to paired-agent-tdd or zero-trust-review starts by trimming SKILL.md, and caps drift unseen

### How we know

- O1 (bytes of skills/paired-agent-tdd/SKILL.md): Ptdd in docs/verify/skill-size-caps.md
- O2 (bytes of room under the zero-trust-review cap): Zt in docs/verify/skill-size-caps.md
- O3 (SKILL.md files whose cap CI checks): Check, Ci in docs/verify/skill-size-caps.md

Quoted verbatim from the ticket and the specs this decision rests on:

T1: It fails in CI and says which file to move text into.
T2: `docs.test.mjs` still finds each link and each moved section.

## Decision

### A1: Which ticket gets the DoD rewrite?

Context: three issues (#28 #43 #69) cover one change. dod.mjs rewrites one linked ticket.
Options considered (the agent's analysis when the question was asked):
- (A) rewrite #28 (the generic one); the PR closes #28 #43 #69
  - pro: one ticket holds the whole DoD
  - con: #43 and #69 keep their old text until they close
- (B) rewrite all three with the same DoD
  - pro: each issue shows the checklist
  - con: three approvals and three copies to keep in sync
Recommended: A, #28 already covers #43 and #69
Answer: A (rewrite #28 (the generic one); the PR closes #28 #43 #69)
Trade-off accepted: #43 and #69 keep their old text until they close

### A2: What enforces the caps?

Context: 5 mechanisms today (graph.mjs ptdd :41, graph.mjs zt :140, branch-summary/verify/ticket-writer docs.test.mjs). zt cap is not run by any test.
Options considered (the agent's analysis when the question was asked):
- (A) one check rules/checks/skill-size.mjs + skill-size.test.mjs with one table of caps; it scans every skills/*/SKILL.md
  - pro: one place to read and change caps; a new skill is covered at once
  - con: per-skill tests must change or go
- (B) only add a test that runs zt graph.mjs --check
  - pro: smallest change
  - con: caps stay in 5 places; skills without a cap stay uncapped
- (C) a ratchet rule in .ratchet.json: no SKILL.md may grow past its recorded size
  - pro: no file can grow at all without accept
  - con: every real addition needs an accept with a reason; it is not a fixed cap
Recommended: A, it is what #28 asks for
Answer: A (one check rules/checks/skill-size.mjs + skill-size.test.mjs with one table of caps; it scans every skills/*/SKILL.md)
Trade-off accepted: per-skill tests must change or go

### A3: What happens to the old cap checks (graph.mjs asserts, docs.test.mjs byte/line asserts)?

Context: a skill installed with npx skills add gets its own folder only, without rules/ (rules/README.md), so graph.mjs cannot import a table from rules/.
Options considered (the agent's analysis when the question was asked):
- (A) remove them; the shared table is the only source
  - pro: one value per cap, no two places drift
  - con: graph.mjs --check alone no longer warns about size in a standalone install
- (B) keep them as well as the shared check
  - pro: nothing removed
  - con: two places to change per cap; they already disagree (verify uses < 16,000, others <=)
Recommended: A, a standalone install does not run CI anyway
Answer: A (remove them; the shared table is the only source)
Trade-off accepted: graph.mjs --check alone no longer warns about size in a standalone install

### A4: Which cap values?

Context: ptdd 14,000; zt 16,000; branch-summary 16,000; verify <16,000; ticket-writer 8,000; dod/dev-workflow/retro <=16,000 (+ <150 lines); ai-code-delivery, mutation, qa-sweep none.
Options considered (the agent's analysis when the question was asked):
- (A) keep each current value; default 16,000 for a skill with no entry
  - pro: no file fails on the day it lands
  - con: ptdd and zt keep different caps
- (B) 16,000 for every skill (ticket-writer 8,000 stays)
  - pro: one simple rule
  - con: ptdd gets 2,000 more bytes to grow into; #69 room comes back sooner
- (C) lower ptdd cap to 12,500 to lock in the #69 trim
  - pro: the trim cannot be undone quietly
  - con: the next ptdd change has 0 room again
Recommended: A, keeps today's rules and adds the default
Answer: A (keep each current value; default 16,000 for a skill with no entry)
Trade-off accepted: ptdd and zt keep different caps

### A5: Do line caps (dod, dev-workflow, retro < 150 lines) move into the same table?

Context: skills/definition-of-done/docs.test.mjs:12, dev-workflow :15, retro :14
Options considered (the agent's analysis when the question was asked):
- (A) yes, the table has bytes and an optional lines cap
  - pro: all size limits in one place
  - con: a little more code
- (B) no, leave the line caps in docs.test.mjs
  - pro: smaller change
  - con: two kinds of size rules in two places
Recommended: A
Answer: A (yes, the table has bytes and an optional lines cap)
Trade-off accepted: a little more code

### A6: A warning before the cap?

Context: branch-summary warns at 15,000 (cap 16,000, docs.test.mjs:11, retro P10).
Options considered (the agent's analysis when the question was asked):
- (A) warn for every skill when room is under 1,500 bytes; warning only, CI stays green
  - pro: the budget shows before it is gone (the #69 problem)
  - con: zt warns until it is trimmed
- (B) no warning, only the hard cap
  - pro: quiet output
  - con: the next #69 is found only when it fails
Recommended: A
Answer: A (warn for every skill when room is under 1,500 bytes; warning only, CI stays green)
Trade-off accepted: zt warns until it is trimmed

### A7: zero-trust-review has 2 bytes of room (15,998/16,000), same as #69. Trim it in this PR?

Context: skills/zero-trust-review/SKILL.md 15,998 B; checklist.md exists for moved text.
Options considered (the agent's analysis when the question was asked):
- (A) yes, move one long section to a linked file until room is at least 1,500 bytes
  - pro: both skills get room in one PR, the same way
  - con: larger PR; zt review guidance moves
- (B) no, open a new issue for zt
  - pro: this PR stays on the three issues
  - con: zt hits the wall at its next change
Recommended: A, same fix, same review
Answer: A (yes, move one long section to a linked file until room is at least 1,500 bytes)
Trade-off accepted: larger PR; zt review guidance moves

### A8: Which ptdd section moves out (#69, target <= 12,500 B)?

Context: Step 0 Write plan.json 2,133 B; The graph 1,831 B (generated by graph.mjs --write); Tiering 1,622 B (generated); Rules 1,366 B.
Options considered (the agent's analysis when the question was asked):
- (A) Step 0 -> new skills/paired-agent-tdd/plan-json.md, one pointer line in SKILL.md
  - pro: hand-written text, no generator change; result about 12,100 B
  - con: the lead reads one more file at step 0
- (B) The graph -> graph.md (generator targets change)
  - pro: rarely read diagram
  - con: graph.mjs --write and its TARGETS must change; more risk
Recommended: A
Answer: A (Step 0 -> new skills/paired-agent-tdd/plan-json.md, one pointer line in SKILL.md)
Trade-off accepted: the lead reads one more file at step 0

### A9: A feature flag?

Context: #28: "A CI check only, no runtime behaviour change. Grill for a flag". rule-enforcers.mjs check runs always in CI with no flag (rules/README.md).
Options considered (the agent's analysis when the question was asked):
- (A) no flag; the check always runs in CI, like rule-enforcers
  - pro: nothing to turn off by mistake
  - con: no off switch
- (B) SKILL_SIZE_CHECK_ENABLED=true by default
  - pro: can be turned off
  - con: a flag for a CI-only lint adds a flag-defaults-e2e owner and README row for little use
Recommended: A
Answer: A (no flag; the check always runs in CI, like rule-enforcers)
Trade-off accepted: no off switch

### A10: A skill folder with no table entry, a table entry with no folder, a folder with no SKILL.md?

Context: today all 11 skills have SKILL.md.
Options considered (the agent's analysis when the question was asked):
- (A) no entry: default cap; entry with no folder: fail (stale); folder with no SKILL.md: fail
  - pro: the table cannot go stale; new skills are capped at once
  - con: a work-in-progress skill folder fails CI
- (B) no entry: fail (every skill must be listed)
  - pro: each cap is a choice
  - con: one more edit per new skill
Recommended: A
Answer: A (no entry: default cap; entry with no folder: fail (stale); folder with no SKILL.md: fail)
Trade-off accepted: a work-in-progress skill folder fails CI

### A11: Reference files (probes.md 40,889 B, report-format.md 23,902 B) capped too?

Context: they load only when SKILL.md links to them.
Options considered (the agent's analysis when the question was asked):
- (A) no, only SKILL.md (non-goal)
  - pro: matches the issues
  - con: reference files can grow without limit
- (B) yes, a cap for every .md in a skill
  - pro: all text capped
  - con: new caps to choose for 20+ files
Recommended: A
Answer: A (no, only SKILL.md (non-goal))
Trade-off accepted: reference files can grow without limit

### A12: Verify environment?

Context: CI-only check, no runtime.
Options considered (the agent's analysis when the question was asked):
- (A) [cloud] the check, its tests and the full suite in this container; [ci] the PR's CI green
  - pro: both real places the check runs
  - con: none on Nut's machine
- (B) also [nut-wsl] one run on Nut's WSL
  - pro: checks WSL paths
  - con: needs Nut's time; the WSL CI job already covers it
Recommended: A
Answer: A ([cloud] the check, its tests and the full suite in this container; [ci] the PR's CI green)
Trade-off accepted: none on Nut's machine

### A13: Test tiers?

Options considered (the agent's analysis when the question was asked):
- (A) unit (byte count, multi-byte chars, cap edges, fuzz input), integration (scan the real repo), e2e (CLI on a fixture skills folder: exit code and message)
  - pro: every level the check has
  - con: more tests to keep
- (B) unit + integration only
  - pro: fewer tests
  - con: the CLI exit code is not tested
Recommended: A
Answer: A (unit (byte count, multi-byte chars, cap edges, fuzz input), integration (scan the real repo), e2e (CLI on a fixture skills folder: exit code and message))
Trade-off accepted: more tests to keep

### A14: Outcome targets and cost?

Context: #69: ptdd <= 12,500 B, room >= 1,500 B. #43: skills whose cap CI checks 0 of 2 -> 2 of 2. #28: every skill.
Options considered (the agent's analysis when the question was asked):
- (A) ptdd <= 12,500 B; zt room >= 1,500 B (if Q7 A); SKILL.md files checked in CI 11 of 11 (today 8 of 11 by some test, zt not); cost: each ptdd/zt change trims first, and caps drift unseen
  - pro: all numbers come from the issues and measure
  - con: zt target is new
- (B) only the issue numbers (ptdd and 2 of 2)
  - pro: nothing new
  - con: the other 9 skills are not measured
Recommended: A
Answer: A (ptdd <= 12,500 B; zt room >= 1,500 B (if Q7 A); SKILL.md files checked in CI 11 of 11 (today 8 of 11 by some test, zt not); cost: each ptdd/zt change trims first, and caps drift unseen)
Trade-off accepted: zt target is new

### A15: Plugin version and touches?

Context: main plugin 2.18.1, ADR 0021, no open PRs.
Options considered (the agent's analysis when the question was asked):
- (A) next free minor at merge (2.19.0 now); ADR 0022; touches rules/checks/skill-size*.mjs, rules/README.md, rules/enforcers.json, README.md, skills/*/SKILL.md (ptdd, zt), new reference files, skills/{paired-agent-tdd,zero-trust-review}/graph.mjs, skills/*/docs.test.mjs, .claude-plugin/*
  - pro: same rule as earlier threads
  - con: none
- (B) patch 2.18.2 (no runtime change)
  - pro: smaller bump
  - con: SKILL.md text moved, which agents read
Recommended: A
Answer: A (next free minor at merge (2.19.0 now); ADR 0022; touches rules/checks/skill-size*.mjs, rules/README.md, rules/enforcers.json, README.md, skills/*/SKILL.md (ptdd, zt), new reference files, skills/{paired-agent-tdd,zero-trust-review}/graph.mjs, skills/*/docs.test.mjs, .claude-plugin/*)
Trade-off accepted: none

### A16: Confirm the DoD (skill-size-caps.md, 12 items)?

Context: dod.mjs check ok, 12 items from A1-A15 and tickets #28 #69.
Options considered (the agent's analysis when the question was asked):
- (A) confirm as written
  - pro: TDD can start after the design
  - con: none
- (B) change items (say which)
  - pro: fixes a wrong item before code
  - con: one more round
Recommended: A
Answer: A (confirm as written)
Trade-off accepted: none

### A17: Where does the caps table live?

Context: board https://claude.ai/artifact/RU5fLUW1j7FMCPj8jXsmJh; rules/enforcers.json is the one data-file precedent in rules/.
Options considered (the agent's analysis when the question was asked):
- (A) a JS const in rules/checks/skill-size.mjs
  - pro: one file; a comment beside each cap says why
  - con: another tool must import the module to read caps
- (B) rules/skill-size.json, read by skill-size.mjs
  - pro: data apart from code; any tool can read it
  - con: no comments in JSON; a second file and a parse error path to test
Recommended: A
Answer: A (a JS const in rules/checks/skill-size.mjs)
Trade-off accepted: another tool must import the module to read caps

### A18: Which zero-trust-review section moves out (A7, room >= 1,500 B)?

Context: Step 4 Write the report 1,750 B; The graph 1,743 B (generated block, graph.mjs TARGETS[0]); Step 2 Run 1,255 B.
Options considered (the agent's analysis when the question was asked):
- (A) Step 4 -> new skills/zero-trust-review/report.md, one pointer line (about 14,400 B, room about 1,600 B)
  - pro: hand-written text, no generator change
  - con: room is just over 1,500 B
- (B) Step 4 and Resilience (980 B) -> report.md and checklist.md
  - pro: about 2,500 B of room
  - con: two moves; Resilience is read during every run
Recommended: A
Answer: A (Step 4 -> new skills/zero-trust-review/report.md, one pointer line (about 14,400 B, room about 1,600 B))
Trade-off accepted: room is just over 1,500 B

### A19: Approve the ADR Interface section (skill-size.mjs API, removals, moves)?

Context: docs/adr/0022-skill-size-caps.md ## Interface, commit on branch.
Options considered (the agent's analysis when the question was asked):
- (A) approve as written
  - pro: TDD starts now
  - con: none
- (B) change it (say what)
  - pro: fix the API before tests
  - con: one more round
Recommended: A
Answer: A (approve as written)
Trade-off accepted: none

### A20: Post the rewritten text to issue #28?

Context: ticket-new.md, ticket-check ok; every sentence of #28 #43 #69 kept under Previous notes.
Options considered (the agent's analysis when the question was asked):
- (A) post it to #28 as written
  - pro: the issue shows the DoD checklist
  - con: #28 gets long (it holds #43 and #69 notes)
- (B) post only the #28 part of Previous notes; #43 #69 keep their own text
  - pro: shorter #28
  - con: ticket-check needs every original sentence, so this needs a change to the ticket source
Recommended: A
Answer: A (post it to #28 as written)
Trade-off accepted: #28 gets long (it holds #43 and #69 notes)

## Interface

No new flag (A9), no runtime change. One new check and its test; two text moves; old cap asserts removed (A3).

```mermaid
flowchart LR
  CAPS[CAPS + DEFAULT_CAP in skill-size.mjs] --> CR[checkRepo root]
  DIRS[skills/*/ folders] --> CR
  CR -->|each folder| CS[checkSkill name, text, cap]
  CS --> M[measure: UTF-8 bytes, lines]
  CR -->|entry with no folder| E1[error: stale entry]
  CR -->|folder with no SKILL.md| E2[error: no SKILL.md]
  CS -->|over bytesMax or linesMax| E3[error: size, cap, moveTo]
  CS -->|room under WARN_ROOM_BYTES| W[warning]
  CR --> MAIN[main argv: JSON line, exit 0 / 1 / 2]
  TEST[skill-size.test.mjs, run in CI by run-tests.mjs] --> MAIN
```

- `rules/checks/skill-size.mjs` (new; Node 22+, no dependencies, same shape as `rule-enforcers.mjs`):
  - `CAPS` (frozen object, skill folder name -> `{bytesMax, linesMax?, moveTo, why}`; Q17 A): `paired-agent-tdd` 14,000 B (`plan-json.md or probes.md`), `zero-trust-review` 16,000 B (`report.md or checklist.md`), `branch-summary` 16,000 B (`report-format.md`), `ticket-writer` 8,000 B, `definition-of-done`, `dev-workflow`, `retro` 16,000 B and `linesMax` 149 (the old `< 150`), `qa-sweep` 16,000 B and `linesMax` 99 (the old `< 100`, found in verify), `verify` and `work-summary-deck` 16,000 B.
  - `DEFAULT_CAP = {bytesMax: 16000, moveTo: 'a reference file linked from SKILL.md'}` for a folder with no entry; `WARN_ROOM_BYTES = 1500`.
  - `measure(text)` (pure) -> `{bytes, lines}`: `bytes` is `Buffer.byteLength(text, 'utf8')`; `lines` is `text.split('\n').length` (as the old tests counted).
  - `checkSkill(name, text, cap)` (pure) -> `{errors, warnings}`. Error when `bytes > bytesMax`: `skills/<name>/SKILL.md is <bytes> bytes, over its <bytesMax> cap: move long text into <moveTo>`; the same for `lines > linesMax`. Warning when `0 <= bytesMax - bytes < WARN_ROOM_BYTES`: `skills/<name>/SKILL.md has <room> bytes of room under its <bytesMax> cap: move the next long text into <moveTo>`.
  - `checkRepo(root, caps = CAPS)` -> `{errors, warnings, checked}`: every folder directly under `<root>/skills` (symlinks followed; plain files skipped) is checked with its entry or `DEFAULT_CAP`; a folder with no `SKILL.md` -> `skills/<name> has no SKILL.md`; an entry with no folder -> `skill-size.mjs: CAPS has <name>, but skills/<name> does not exist`. `checked` lists the folder names. Lists are sorted.
  - `main(argv)` -> `{code, out}`: `[--root <repo>]`; prints one JSON line `{ok, errors, warnings, checked}`, warnings also on stderr; exit 0 clean (warnings allowed), 1 errors, 2 usage.
- `rules/checks/skill-size.test.mjs` (new): unit (`measure`, `checkSkill` at cap, cap + 1, room 1,499 / 1,500, multi-byte text), fuzz (random UTF-8 strings: `bytes` always equals the encoded length; error iff over), integration (`checkRepo` on this repo: no errors, 12 folders), e2e (the CLI on fixture repos: clean, over, stale, missing SKILL.md, bad argument).
- Removed: the size assert in `skills/paired-agent-tdd/graph.mjs` (`SKILL_CAP`) and `skills/zero-trust-review/graph.mjs`; the byte or line asserts in the `docs.test.mjs` of branch-summary, verify, ticket-writer, definition-of-done, dev-workflow, retro, work-summary-deck and qa-sweep. Other checks in those files stay.
- Moved text: paired-agent-tdd "Step 0 — Write plan.json" -> `skills/paired-agent-tdd/plan-json.md`; zero-trust-review "Step 4 — Write the report to the OS temp directory" -> `skills/zero-trust-review/report.md` (Q18 A). Each SKILL.md keeps the heading and one pointer line, so links and `docs.test.mjs` still find the section.

## Consequences

Trade-offs we accepted:

- A1: #43 and #69 keep their old text until they close
- A2: per-skill tests must change or go
- A3: graph.mjs --check alone no longer warns about size in a standalone install
- A4: ptdd and zt keep different caps
- A5: a little more code
- A6: zt warns until it is trimmed
- A7: larger PR; zt review guidance moves
- A8: the lead reads one more file at step 0
- A9: no off switch
- A10: a work-in-progress skill folder fails CI
- A11: reference files can grow without limit
- A12: none on Nut's machine
- A13: more tests to keep
- A14: zt target is new
- A15: none
- A16: none
- A17: another tool must import the module to read caps
- A18: room is just over 1,500 B
- A19: none
- A20: #28 gets long (it holds #43 and #69 notes)

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:9bd0c92fb0e74e63 -->

- [ ] Check (happy, fail, edge): rules/checks/skill-size.mjs reads one table of caps and checks every skills/*/SKILL.md; it exits 1 when a file is over its cap (A2)
- [ ] Message (happy, fail, edge): each failure names the SKILL.md, its size, its cap and the file to move long text into (T1)
- [ ] Single (happy, fail, edge): the old cap asserts are removed: graph.mjs of paired-agent-tdd and zero-trust-review, and the byte or line asserts in the docs.test.mjs of branch-summary, verify, ticket-writer, definition-of-done, dev-workflow, retro, work-summary-deck and qa-sweep (A3)
- [ ] Values (happy, fail, edge): the table keeps today's caps (paired-agent-tdd 14,000 B, ticket-writer 8,000 B, the others 16,000 B) and gives 16,000 B to a skill with no entry (A4)
- [ ] Lines (happy, fail, edge): the table also holds the line caps: definition-of-done, dev-workflow and retro below 150 lines, qa-sweep below 100 lines (A5)
- [ ] Warn (happy, fail, edge): a SKILL.md with less than 1,500 bytes of room under its cap gets a warning; the check still exits 0 (A6)
- [ ] Zt (happy, fail, edge): zero-trust-review SKILL.md has at least 1,500 bytes of room: one long section moves to a linked file (A7)
- [ ] Ptdd (happy, fail, edge): paired-agent-tdd SKILL.md is 12,500 bytes or less: Step 0 moves to plan-json.md with a one-line pointer (A8)
- [ ] Links (happy, fail, edge): docs.test.mjs still finds each link and each moved section (T2)
- [ ] Edges (happy, fail, edge): a skill folder with no table entry gets the default cap; a table entry with no folder fails as stale; a skill folder with no SKILL.md fails (A10)
- [ ] Bytes (happy, fail, edge): sizes count UTF-8 bytes, not characters (A13)
- [ ] Ci (happy, fail, edge): the check runs in CI through rules/checks/skill-size.test.mjs for every skill folder (12 on main cfbf654) (A9)

- feature flag: none: a CI-only check that always runs, like rule-enforcers (A9)
- backward compat: no runtime change; graph.mjs --check keeps its other checks; moved text stays reachable by a link; plugin next free minor at merge (2.20.0 now: main cfbf654 is 2.19.0), ADR 0022 (A15)
- non-goals: caps on reference files such as probes.md or report-format.md (A11)
- verify env: [cloud] the check, its tests and the full suite in this container; [ci] the pull request's CI green (A12)
- test tiers: unit, fuzz, integration, e2e (A13)
