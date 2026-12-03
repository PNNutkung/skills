---
touches:
  - "skills/paired-agent-tdd/**"
  - "rules/test-naming.md"
  - "README.md"
  - ".claude-plugin/**"
  - "docs/adr/**"
  - "docs/verify/**"
  - "docs/retro/**"
dod: dod-gate-names
---
# 19. DoD gate reads a tag comment above each test

Date: 2026-12-03
Status: Accepted

## Context

### Why

the DoD gate finds a test's DoD pair by the id in its name, while the naming rule forbids the id; in one run a rename before verify left 6 of 21 pairs covered, 15 gaps and 13 phantom names

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| DoD pairs covered after tests are renamed to a hook-compliant form | 6 of 21 | 21 of 21 | TagAccepted, TagAnchor, RenameE2E |
| extra gate commands needed to recover after the rename | 4 for the renamed group | 0 | TagAnchor, RenameE2E |
| phantom names reported by verify after the rename | 13 | 0 | TagAnchor, RenameE2E |

### If we do nothing

every run in a repository with a naming hook risks the same recovery loop, and verify keeps reporting phantom names for tests that exist

### How we know

- O1 (DoD pairs covered after tests are renamed to a hook-compliant form): TagAccepted, TagAnchor, RenameE2E in docs/verify/dod-gate-names.md
- O2 (extra gate commands needed to recover after the rename): TagAnchor, RenameE2E in docs/verify/dod-gate-names.md
- O3 (phantom names reported by verify after the rename): TagAnchor, RenameE2E in docs/verify/dod-gate-names.md

Quoted verbatim from the ticket and the specs this decision rests on:

(no ticket or spec quotes)

## Decision

### A1: How does the DoD gate link a test to its DoD pair when the name is only "should ... when ..."?

Context: gates.mjs:99 needs the id in the test name; tdd.mjs:419 needs the row's name to exist in the file. Nut's rule (2026-11-27): names are should/when only, no id.
Options considered (the agent's analysis when the question was asked):
- (A) a tag comment right above the test, "// AC1 / happy" (or "# AC1 / happy"); the gate accepts the id in the name OR the tag (issue option A)
  - pro: names follow the rule from the first commit; no rename step
  - pro: the id stays visible in the test file
  - con: a new comment format to parse for each comment style
  - con: a tag can drift from the test below it if someone moves code
- (B) keep the id in the name until verify, add a prompt rule "do not rename before verify" (issue option B)
  - pro: no gate code change
  - con: names break the rule during the run; verify cannot run again after the rename
  - con: a prompt rule only; an agent can still ignore it
- (C) the matrix row is the only link: drop the id-in-name check
  - pro: smallest change
  - con: a reader of the test file cannot see which DoD item a test covers
  - con: a rename still makes the saved rows phantom
Recommended: A, it fits the naming rule and keeps the id in the file
Answer: A (a tag comment right above the test, "// AC1 / happy" (or "# AC1 / happy"); the gate accepts the id in the name OR the tag (issue option A))
Trade-off accepted: a new comment format to parse for each comment style; a tag can drift from the test below it if someone moves code

### A2: With a tag, does the gate find the test by its tag even when the matrix row holds an old name?

Context: rows are saved in gates/<group>.rows.json (tdd.mjs:456); today a rename drops them as phantom (tdd.mjs:440, 646). Issue target: 0 extra gate commands after a rename.
Options considered (the agent's analysis when the question was asked):
- (A) the tag is the anchor: the gate reads the tags in the group's test files; a renamed test with the same tag still closes its pair
  - pro: a rename at any time costs 0 commands (issue target)
  - con: more code; needs a rule when 2 tests carry the same tag
- (B) the row name must still exist; the tag only replaces the id-in-name check
  - pro: simpler
  - con: a rename after the row is saved still gives phantoms, so the 0-command target fails
Recommended: A, it is the only way to meet the issue's target
Answer: A (the tag is the anchor: the gate reads the tags in the group's test files; a renamed test with the same tag still closes its pair)
Trade-off accepted: more code; needs a rule when 2 tests carry the same tag

### A3: Feature flag and backward compatibility?

Context: Nut's flag rules: true/false, skill owns its flag, invalid value is a hard error. Old runs name tests test_ac1_happy.
Options considered (the agent's analysis when the question was asked):
- (A) PTDD_DOD_TAG_ENABLED, default true: true accepts the id in the name OR the tag; false is the old name-only behavior
  - pro: old runs and old test names still close
  - pro: an off switch
  - con: one more flag to document and test
- (B) PTDD_DOD_MATCH_MODE = name | tag | name-or-tag (default name-or-tag)
  - pro: a strict tag-only mode exists
  - con: 3 values to test; the naming hook already enforces names, so the strict mode adds little
Recommended: A, simple and backward compatible
Answer: A (PTDD_DOD_TAG_ENABLED, default true: true accepts the id in the name OR the tag; false is the old name-only behavior)
Trade-off accepted: one more flag to document and test

### A4: Where may the tag sit?

Context: languages in scope are JS/TS (// and /* */) and Python (#), as in rules/test-naming.md.
Options considered (the agent's analysis when the question was asked):
- (A) on a comment line directly above the test line; only other comment lines, decorators or blank lines may come between; one tag per test
  - pro: clear rule, easy to check in code
  - con: a tag after the test line is not seen
- (B) as A, or as a trailing comment on the test line itself
  - pro: more freedom for the agent
  - con: two forms to parse and test
Recommended: A, one form only
Answer: A (on a comment line directly above the test line; only other comment lines, decorators or blank lines may come between; one tag per test)
Trade-off accepted: a tag after the test line is not seen

### A5: What names do the agents write from now on, and what happens to the rename step?

Context: probes.md:115-119 and SKILL.md:70 say rename after verify; rules/test-naming.md has rule test-naming/ptdd-rename.
Options considered (the agent's analysis when the question was asked):
- (A) agents write the repo's name form (default should/when) plus the tag from the first commit; remove the rename step and update rule test-naming/ptdd-rename
  - pro: one way; no rename, no test-merges.json entries for renames
  - con: the prompts and docs change in several places
- (B) agents write should/when + tag only when the repo has a naming rule (.claude/test-naming.json or the hook); else old id names
  - pro: other repos keep today's behavior
  - con: two ways for agents to learn
Recommended: A, the gate still accepts old id names, so other repos do not break
Answer: A (agents write the repo's name form (default should/when) plus the tag from the first commit; remove the rename step and update rule test-naming/ptdd-rename)
Trade-off accepted: the prompts and docs change in several places

### A6: Non-goals?

Context: skills/verify/SKILL.md:56 (verify skill presets) also need the id as a word in a passing test name, a second clash with the rule.
Options considered (the agent's analysis when the question was asked):
- (A) only paired-agent-tdd in this PR; open a follow-up issue for the verify skill presets; native Windows out of scope
  - pro: small, focused PR
  - con: the verify skill clash stays for now
- (B) fix the verify skill presets in the same PR (read the same tag)
  - pro: both clashes go away together
  - con: a bigger PR, a second skill, a second flag
Recommended: A, one skill per PR
Answer: A (only paired-agent-tdd in this PR; open a follow-up issue for the verify skill presets; native Windows out of scope)
Trade-off accepted: the verify skill clash stays for now

### A7: Where do we verify, and with which tests?

Context: the issue's "How we know": an e2e group whose test is renamed to should/when with a tag still closes (covered = total).
Options considered (the agent's analysis when the question was asked):
- (A) [cloud] unit + fuzz tests for the tag parser and the gate; an e2e fixture run with the issue's shape (4 groups, 7 items, 21 pairs) where one group renames its tests after RED: verify reports 21/21, 0 phantom, 0 extra commands; [ci] CI green on Node 22/24/26, Ubuntu + macOS
  - pro: reproduces the issue's numbers in code, no model cost
  - con: no real agent run
- (B) as A, plus one real paired-agent-tdd run with agents on a sample repo
  - pro: proves the prompts work with real agents
  - con: costs many agent calls; this container has no Workflow tool, so it needs your machine
Recommended: A, the gate is code and the e2e proves it
Answer: A ([cloud] unit + fuzz tests for the tag parser and the gate; an e2e fixture run with the issue's shape (4 groups, 7 items, 21 pairs) where one group renames its tests after RED: verify reports 21/21, 0 phantom, 0 extra commands; [ci] CI green on Node 22/24/26, Ubuntu + macOS)
Trade-off accepted: no real agent run

### A8: May one test carry two tags (stand for two DoD pairs)?

Context: today checkMatrix (gates.mjs:102) refuses a test that already stands for another pair: one test = one pair.
Options considered (the agent's analysis when the question was asked):
- (A) no, same as today: the gate lists the second tag as bad and does not count it
  - pro: the same rule as today; one test proves one thing
  - con: an agent must split a test that checks two pairs
- (B) yes, a test may carry several tags
  - pro: fewer tests
  - con: one assertion could close two items by mistake; changes the closure rule
Recommended: A, keep one test = one pair
Answer: A (no, same as today: the gate lists the second tag as bad and does not count it)
Trade-off accepted: an agent must split a test that checks two pairs

### A9: What does the gate do with a bad tag (no test line under it, an unknown id, or a kind not happy/fail/edge)?

Context: today a bad matrix row is dropped and named in the output; only gaps and phantoms shut the gate (tdd.mjs:440-452).
Options considered (the agent's analysis when the question was asked):
- (A) list it as "bad tag" in the dod and verify output; do not count it; it does not shut the gate by itself (the missing pair is still a gap)
  - pro: same as a bad row today; no new way to fail
  - con: a stray bad tag on an extra test only gives a warning
- (B) any bad tag shuts the gate
  - pro: no stray tags survive
  - con: a typo in a tag on a test that is not needed blocks the run
Recommended: A, the gap already shuts the gate when it matters
Answer: A (list it as "bad tag" in the dod and verify output; do not count it; it does not shut the gate by itself (the missing pair is still a gap))
Trade-off accepted: a stray bad tag on an extra test only gives a warning

### A10: Do tags alone count, with no matrix row from the agent?

Context: rows are the agent's claim (workflow.js:226-281); the gate already checks every claim against the file (tdd.mjs:419).
Options considered (the agent's analysis when the question was asked):
- (A) yes: the gate reads the tags in the group's test files and makes the rows itself; rows from the agent still count too (both are merged)
  - pro: the file is the fact; a forgotten row is not a gap
  - pro: a rename never needs a new row
  - con: the gate reads more files at each dod and verify call (small text files)
- (B) no: a row is still needed; the tag only finds the test's current name
  - pro: a smaller change
  - con: an agent that forgets a row leaves a gap although the tag is there
Recommended: A, it removes a whole class of claim errors
Answer: A (yes: the gate reads the tags in the group's test files and makes the rows itself; rows from the agent still count too (both are merged))
Trade-off accepted: the gate reads more files at each dod and verify call (small text files)

### A11: Outcome metrics and cost of inaction?

Context: the issue's table: pairs covered after the rename 6 of 21 -> 21 of 21; extra gate commands to recover 4 -> 0. The issue text also says 13 phantom names. Cost: every run in a repo with a naming hook risks the same recovery loop.
Options considered (the agent's analysis when the question was asked):
- (A) the issue's 2 metrics and its cost text as they are
  - pro: already agreed in the issue
  - con: the phantom count is not tracked
- (B) the issue's 2 metrics plus "phantom names after the rename: 13 -> 0", and its cost text
  - pro: the e2e test checks all 3 numbers
  - con: one more number
Recommended: B, the e2e reads all three from verify's output
Answer: B (the issue's 2 metrics plus "phantom names after the rename: 13 -> 0", and its cost text)
Trade-off accepted: one more number

### A12: Which design reads the tags?

Context: concept board /mnt/project-files/dod-gate-names/board.html; checkMatrix is also copied into workflow.js by graph.mjs --write (gates.mjs:2).
Options considered (the agent's analysis when the question was asked):
- (A) new pure module tags.mjs in the skill; tdd.mjs dod, verify and resume merge tag rows; checkMatrix takes an optional set of tagged tests
  - pro: one place to read tags; easy unit and fuzz tests
  - con: copies the test-line pattern of rules/checks/test-names.mjs
- (B) one shared test-line parser for the skill and rules/checks
  - pro: one pattern for both
  - con: the plugin installs a skill alone, so the skill cannot import from rules/
- (C) inline in tdd.mjs: rewrite tagged rows to a made-up name with the id
  - pro: no change to checkMatrix or workflow.js
  - con: made-up names appear in the output; harder to test alone
Recommended: A
Answer: A แต่เปลี่ยนให้ regex จาก rules/checks/test-names.mjs ไปเป็น share module เพื่อลด duplicate code
Trade-off accepted: none recorded (the answer picks no single option)

## Interface

One new flag, `PTDD_DOD_TAG_ENABLED` (default `true`). One new output field, `badTags`, in `tdd.mjs dod` and `tdd.mjs verify`. Every other CLI option and output field stays.

```mermaid
flowchart LR
  TL[testlines.mjs: test-line patterns] --> TN[rules/checks/test-names.mjs]
  TL --> TG[tags.mjs: readTags]
  F[group test files at the snapshot] --> TG
  TG -->|tag rows, badTags| T[tdd.mjs dod / verify / resume]
  R[agent matrix rows + rows.json] --> T
  T -->|rows, tagged set| CM[gates.mjs checkMatrix]
  CM --> CL[closure: RED fails, GREEN passes]
  CL --> O[covered, gaps, phantom, badTags]
  P[tdd.mjs plan] -->|args.dodTag| W[workflow.js: embedded checkMatrix]
```

- `skills/paired-agent-tdd/testlines.mjs` (new, shared, A12): the test-line patterns that today live in `rules/checks/test-names.mjs`: `JS_FILE`, `PY_FILE`, `JS_TITLE`, `PY_NAME`, the `test(`/`it(` title pattern and the `def test_` pattern as source strings, and `testName(lang, line)` -> the name a line declares, or `null`; `langOf(file)` -> `js` for `.js .mjs .cjs .jsx .ts .tsx`, `py` for `.py`, else `null`. No I/O. `rules/checks/test-names.mjs` imports these (as `rules/checks/rule-enforcers.mjs` already imports from `skills/retro/`) and keeps its exports, so its tests and `hooks/test-name-guard` do not change.
- `skills/paired-agent-tdd/tags.mjs` (new, pure): `readTags(file, text, ids)` -> `{ tags: [{dod, kind, test, file, line}], bad: [{file, line, text, why}] }`. A tag is a comment line whose whole text is `<Id> / <kind>` (`//`, `#`, or `/* ... */` on one line), with `<Id>` in the DoD id form and `<kind>` one word; any other comment (a url, a path) is a plain comment. It belongs to the next test line; only blank lines, other comment lines (a `/* */` block may span lines; a test line inside it is no test) and decorator lines (`@...`, which may span lines until its brackets close) may come between. A `test(` whose title is on the next line counts. `why` is one of: `no test line under it`, `unknown DoD id`, `kind must be happy, fail or edge`, `test already stands for <Id>/<kind>` (the first tag of a test wins). A file of no known language gives no tags. It never throws.
- `skills/paired-agent-tdd/gates.mjs`: `checkMatrix(items, rows, files, tagged = null)`; `tagged` is a `Set` of `file::test::dod::kind`. A row carries its id when its name holds the id (as today) or its key is in `tagged`. With `tagged` absent the function is the same as today. `closure(plan, rows, red, green, greenOk, tagged)` passes it through. `graph.mjs --write` copies the new `checkMatrix` into `workflow.js`.
- `skills/paired-agent-tdd/tdd.mjs`: with the flag on, `dod`, `verify` and `resume` read the tags of each group's test files at the snapshot they judge, add the tag rows to the agent's rows, and pass the `tagged` set. A saved or returned row whose name is gone from its file is dropped without a phantom entry when a tag row in the same file closes the same (item, kind); otherwise it is a phantom as today. `dod` prints `bad tags: ...` and `verify` writes `dod.badTags`; neither fails on bad tags alone. `plan` writes `dodTag: true` into the Workflow args when the flag is on, and no key when it is off (so the args stay as before). A tag row whose (file, item, kind) had neither a tag nor a named row at the group's RED snapshot is `late` (a test written after GREEN never failed for it) and credits nothing; a tag that names another group's id is a bad tag (`id belongs to another group`). With the flag off, no tag is read and no `badTags` field is written.
- `skills/paired-agent-tdd/flags.mjs`: `DOD_TAG_FLAG = 'PTDD_DOD_TAG_ENABLED'`, `dodTag(env)` (default `true`); any other value is a `FlagError`, and `tdd.mjs` exits 2 with `PTDD_DOD_TAG_ENABLED=<value> is not valid`.
- `skills/paired-agent-tdd/workflow.js`: with `args.dodTag`, the in-Workflow matrix check takes a row's `tag: true` as the claim that a tag sits above the test (the gate checks the file later); the prompts ask for the repo's test-name form plus the tag, and the RED check asks for the tag instead of "named with its id".
- Docs: `SKILL.md`, `probes.md` (the rename step is removed; tag format), `rules/test-naming.md` (rule `test-naming/ptdd-rename` now says: paired-agent-tdd writes the final name and a tag from the first commit), README flags table.

## Consequences

Trade-offs we accepted:

- A1: a new comment format to parse for each comment style; a tag can drift from the test below it if someone moves code
- A2: more code; needs a rule when 2 tests carry the same tag
- A3: one more flag to document and test
- A4: a tag after the test line is not seen
- A5: the prompts and docs change in several places
- A6: the verify skill clash stays for now
- A7: no real agent run
- A8: an agent must split a test that checks two pairs
- A9: a stray bad tag on an extra test only gives a warning
- A10: the gate reads more files at each dod and verify call (small text files)
- A11: one more number

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:e6d3d8be32c8c8b4 -->

- [ ] TagAccepted (happy, fail, edge): with PTDD_DOD_TAG_ENABLED=true (the default), a test whose name has no DoD id but has a tag comment '<Id> / <kind>' (// or /* */ in JS/TS, # in Python) on a comment line directly above its test line (only other comment lines, decorators or blank lines between) closes its (item, kind) pair in tdd.mjs dod and tdd.mjs verify (A1)
- [ ] TagPlace (happy, edge): a tag after the test line, as a trailing comment on the test line, or above a non-test line with code between it and the test is not read as a tag for that test (A4)
- [ ] TagAnchor (happy, fail, edge): the gate reads the tags in the group's test files and makes the rows itself, merged with the agent's matrix rows; a test renamed after its row was saved still closes its pair while its tag stays, and its old name is not reported as phantom (A10)
- [ ] TagNoRow (happy): a pair closes from a tag alone when the agent sent no matrix row for it (A10)
- [ ] OnePair (happy, fail): a test that carries two tags stands for the first pair only; the second tag is listed as a bad tag and does not count (A8)
- [ ] BadTag (happy, fail, edge): a tag with no test line under it, an id not in the DoD, or a kind other than happy, fail or edge is listed as a bad tag in the dod and verify output and does not count; a bad tag alone does not make dod or verify fail (A9)
- [ ] OldNames (happy, edge): with the flag true, test names that carry the id (test_ac1_happy) and matrix rows that name them still close their pairs as before (A3)
- [ ] FlagOff (happy, fail, edge): with PTDD_DOD_TAG_ENABLED=false the gate behaves as before this change: the id must be in the test name and tags are ignored; any value other than true or false stops tdd.mjs with exit 2 and an error that names the flag and the bad value (A3)
- [ ] AgentsTag (happy): the agent prompts in workflow.js and the docs (SKILL.md, probes.md, rules/test-naming.md rule test-naming/ptdd-rename) tell agents to write the repo's test-name form (default should <expected> when <state>) plus the tag from the first commit; the rename-after-verify step is removed (A5)
- [ ] RenameE2E (happy): an e2e fixture run with 4 groups, 7 DoD items and 21 pairs, where one group's tests are renamed to should/when names with tags after RED: verify reports covered 21 of 21, 0 phantom names, and needs 0 extra gate commands for that group (A11)
- [ ] TagFuzz (happy, edge): the tag parser is fuzzed with random comment text, ids, kinds, comment styles and line layouts: it never throws, and it reads a tag only in the allowed place (A7)
- [ ] VerifyIssue (happy): a follow-up issue for the verify skill presets (skills/verify/SKILL.md:56 needs the id in a passing test name) is opened through ticket-writer (A6)
- [ ] CiGreen (happy): the test workflow passes on every job (Node 22/24/26, Ubuntu and macOS) on the final commit (A7)

- feature flag: PTDD_DOD_TAG_ENABLED, default true (true: id in the name or a tag; false: the old name-only match) (A3)
- backward compat: test names with the id and agent matrix rows still close pairs; every CLI option and output field stays; verify and dod add a badTags list; PTDD_DOD_TAG_ENABLED=false gives the old behavior (A3)
- non-goals: the verify skill presets (a follow-up issue), native Windows, more than one pair per test, tags as trailing comments (A6)
- verify env: [cloud] unit, fuzz and e2e tests in the cloud container; [ci] CI green on Node 22/24/26, Ubuntu and macOS (A7)
- test tiers: unit, fuzz, integration, e2e (A7)
