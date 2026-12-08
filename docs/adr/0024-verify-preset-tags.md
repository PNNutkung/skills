---
touches:
  - "skills/verify/**"
  - "skills/paired-agent-tdd/tags.mjs"
  - "skills/paired-agent-tdd/testlines.mjs"
  - "rules/checks/**"
  - "README.md"
  - ".claude-plugin/**"
  - "docs/adr/**"
  - "docs/verify/verify-preset-tags.md"
  - "docs/retro/**"
dod: verify-preset-tags
---
# 24. Verify preset tags

Date: 2026-12-08
Status: Accepted

## Context

### Why

verify presets credit a DoD item only when a passing test's name holds the item id, which the should/when naming rule forbids; the ptdd gate already reads tags (ADR 0019)

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| DoD items a preset can pass when every test is named should ... when ... with a // <Id> / <kind> tag and no id in the name | 0 | all of them | Tag, Files |
| tests that need an id suffix only for verify | every test verify relies on | 0 | Tag, Name |

### If we do nothing

every verify run needs ids in test names (breaking the naming rule) or a hand-written expect per item, and the workflow's two DoD checks read tests two ways

### How we know

- O1 (DoD items a preset can pass when every test is named should ... when ... with a // <Id> / <kind> tag and no id in the name): Tag, Files in docs/verify/verify-preset-tags.md
- O2 (tests that need an id suffix only for verify): Tag, Name in docs/verify/verify-preset-tags.md

Quoted verbatim from the ticket and the specs this decision rests on:

T1: a preset run over a test file whose passing tests carry only should/when names and tags closes each tagged item
T2: a test with no tag and no id still does not

## Decision

### A1: Which test files does verify read tags from?

Context: a preset only sees runner output; the tag sits in the source file. node --test and pytest commands often name files; npm test or bare pytest -v name none (skills/verify/expect.mjs:27).
Options considered (the agent's analysis when the question was asked):
- (A) the test files the command names; when it names none, every test file git tracks (testlines JS_FILE / PY_FILE)
  - pro: exact for node --test file.mjs; still works for npm test
  - con: with no file named, a same title in another file can credit an item
- (B) always every test file git tracks
  - pro: one simple rule
  - con: a title in a file the run did not touch can credit an item
- (C) only the files the command names; none named means no tags
  - pro: no wrong credit from other files
  - con: npm test and pytest -v with no path get no tag credit
Recommended: A, it covers both command shapes
Answer: A (the test files the command names; when it names none, every test file git tracks (testlines JS_FILE / PY_FILE))
Trade-off accepted: with no file named, a same title in another file can credit an item

### A2: How does verify get tags.mjs and testlines.mjs?

Context: tags.mjs and testlines.mjs live in skills/paired-agent-tdd; no skill imports another skill today; the plugin can install a skill alone (testlines.mjs:2).
Options considered (the agent's analysis when the question was asked):
- (A) verify keeps a byte copy (skills/verify/tags.mjs, testlines.mjs) and a CI check fails when the copies differ from paired-agent-tdd
  - pro: verify still installs and runs alone
  - pro: one fix lands in both, or CI goes red
  - con: two copies of the same code in the repo
- (B) verify imports ../paired-agent-tdd/tags.mjs
  - pro: one copy
  - con: verify breaks when installed without paired-agent-tdd
- (C) move both into a new shared folder that both skills import
  - pro: one copy
  - con: a single-skill install loses the folder; moves files that rules/checks/test-names.mjs imports
Recommended: A, standalone install stays safe and CI stops drift
Answer: A (verify keeps a byte copy (skills/verify/tags.mjs, testlines.mjs) and a CI check fails when the copies differ from paired-agent-tdd)
Trade-off accepted: two copies of the same code in the repo

### A3: Flag name and default?

Context: issue #68 asks for a verify-owned flag, default true; flags.mjs toggle() rules.
Options considered (the agent's analysis when the question was asked):
- (A) VERIFY_PRESET_TAG_ENABLED, default true; false = only the id in the name counts, as today
  - pro: matches the flag rule (_ENABLED, true/false, own prefix)
  - pro: a quick way back to the old rule
  - con: one more flag to test unset, flipped and invalid
- (B) no flag; tags always count
  - pro: less code
  - con: no way back if a tag gives wrong credit
Recommended: A, the issue and the flag rule ask for it
Answer: A (VERIFY_PRESET_TAG_ENABLED, default true; false = only the id in the name counts, as today)
Trade-off accepted: one more flag to test unset, flipped and invalid

### A4: What does verify do with a bad tag (unknown id, bad kind, no test under it)?

Context: readTags returns bad[] (tags.mjs:13); the ptdd gate already refuses bad tags.
Options considered (the agent's analysis when the question was asked):
- (A) ignore it: a bad tag credits nothing; the item fails with "no passing test named or tagged AC1" as usual
  - pro: no second owner for tag errors
  - con: a typo shows only as a missing item, not as the typo
- (B) fail the item whose id the bad tag names, with the tag line
  - pro: the typo is named
  - con: an unknown-id tag names no item to fail
- (C) A plus a warning list (file:line, why) in the run JSON output
  - pro: the typo is visible, nothing fails because of it
  - con: more output to read
Recommended: C, cheap and shows the typo
Answer: C (A plus a warning list (file:line, why) in the run JSON output)
Trade-off accepted: more output to read

### A5: Does verify check the tag kind?

Context: a tag is "<Id> / happy|fail|edge"; the ptdd gate checks each kind has a test (ADR 0019).
Options considered (the agent's analysis when the question was asked):
- (A) no: one passing tagged test of any kind credits the item
  - pro: same rule as the id in the name today
  - con: verify does not prove fail and edge cases ran
- (B) yes: every kind tagged for the item must have a passing test in the run
  - pro: stronger proof
  - con: a run of one file can miss kinds in other files and fail
Recommended: A, kinds stay the ptdd gate's job
Answer: A (no: one passing tagged test of any kind credits the item)
Trade-off accepted: verify does not prove fail and edge cases ran

### A6: What about go test -v?

Context: tags.mjs reads js and py only (testlines.mjs langOf); rules/test-naming.md covers python and js/ts only, so go names are not bound by should/when.
Options considered (the agent's analysis when the question was asked):
- (A) go keeps the id in the name only; a non-goal, written in SKILL.md
  - pro: no new parser
  - con: go items still need the id in the name
- (B) add a go tag reader (// AC1 / happy above func TestX)
  - pro: all five presets alike
  - con: new parser and tests for a language the naming rule does not cover
Recommended: A, the naming clash does not exist for go
Answer: A (go keeps the id in the name only; a non-goal, written in SKILL.md)
Trade-off accepted: go items still need the id in the name

### A7: How must a tagged title match the runner output?

Context: node prints "✔ <title> (1.2ms)" and "ok N - <title>"; pytest "file.py::name PASSED"; jest "✓ <title> (3 ms)"; vitest may print "✓ file > suite > <title> 2ms".
Options considered (the agent's analysis when the question was asked):
- (A) whole title: after the pass mark or " > " or "::", and followed by line end, a duration, or a pytest [param]
  - pro: "should x when y" does not credit from "should x when y and z"
  - con: a reporter with another layout gives no credit
- (B) the title anywhere in a pass line
  - pro: works with any reporter
  - con: a short title credits from a longer one
Recommended: A, no wrong credit; a template title with ${} gets no tag credit
Answer: A (whole title: after the pass mark or " > " or "::", and followed by line end, a duration, or a pytest [param])
Trade-off accepted: a reporter with another layout gives no credit

### A8: A named test file is missing, unreadable or not js/py?

Context: Q1 reads source files; the command may name a glob or a built file.
Options considered (the agent's analysis when the question was asked):
- (A) skip it: no tags from it, no error
  - pro: a run never fails because of tag reading
  - con: a wrong path shows only as a missing item
- (B) fail the item with "cannot read <file>"
  - pro: the path error is named
  - con: globs and shell expansion make false errors
Recommended: A, the item still fails if nothing credits it
Answer: A แต่ให้ log warning บอก path ที่ผิด
Trade-off accepted: none recorded (the answer picks no single option)

### A9: Does record (output from another machine) use tags too?

Context: verify.mjs:314 record judges relayed output with the same judge().
Options considered (the agent's analysis when the question was asked):
- (A) yes: tags come from this checkout
  - pro: one rule for local and remote runs
  - con: the remote machine may run another commit
- (B) no: record keeps the id in the name only
  - pro: no mix of two checkouts
  - con: remote items still need the id in the name
Recommended: A, the plan is for this branch
Answer: A (yes: tags come from this checkout)
Trade-off accepted: the remote machine may run another commit

### A10: Backward compatibility?

Context: today every preset credits a passing test with the id in its name.
Options considered (the agent's analysis when the question was asked):
- (A) the id in the name still credits, with the flag true or false; tags only add credit
  - pro: no plan or test that passes today fails after
  - con: two ways to credit
- (B) with the flag true, only tags credit
  - pro: one way
  - con: breaks every repo that uses ids in names
Recommended: A
Answer: A แต่ไม่อยากให้ใส่ AC1 ควรแบ่ง test ตาม scenario เช่น ``` <หัวข้อใหญ่ของ test หรือจะเป็นชื่อ flow ก็ได้>: it('should xxx_1 when yyy_1', ...) it('should xxx_2 when yyy_2', ...) ```
Trade-off accepted: none recorded (the answer picks no single option)

### A11: Where do we verify?

Context: verify runs in this cloud container; CI runs Ubuntu + macOS, node 22/24/26.
Options considered (the agent's analysis when the question was asked):
- (A) [cloud] verify.mjs run on a fixture repo (node --test and pytest -v with tagged should/when tests); [ci] CI green
  - pro: all in reach now
  - con: no run on your machine
- (B) A plus [nut-wsl] one real run on your WSL
  - pro: a real machine
  - con: needs your machine on
Recommended: A, nothing here depends on your machine
Answer: A ([cloud] verify.mjs run on a fixture repo (node --test and pytest -v with tagged should/when tests); [ci] CI green)
Trade-off accepted: no run on your machine

### A12: Test tiers?

Context: dev-workflow step 4 asks for unit, integration, e2e and fuzz.
Options considered (the agent's analysis when the question was asked):
- (A) unit (expect.mjs, tag map), e2e (verify.mjs run on a fixture repo, flag on/off), fuzz (random titles and output lines never credit a wrong id)
  - pro: covers the parser and the whole flow
  - con: a few seconds more CI time
- (B) unit + e2e only
  - pro: faster
  - con: no random input check on the matcher
Recommended: A
Answer: A (unit (expect.mjs, tag map), e2e (verify.mjs run on a fixture repo, flag on/off), fuzz (random titles and output lines never credit a wrong id))
Trade-off accepted: a few seconds more CI time

### A13: Why, outcome and cost?

Context: issue #68 has Why, an outcome table (0 -> all items; every test -> 0 id suffixes) and "If we do nothing".
Options considered (the agent's analysis when the question was asked):
- (A) take them from the ticket as written
  - pro: already reviewed by you in issue #68
  - con: none
- (B) you change the target or the cost
  - pro: your words
  - con: one more round
Recommended: A
Answer: A (take them from the ticket as written)
Trade-off accepted: none

### A14: Version and ADR number?

Context: main is ADR 0023, plugin 2.20.1; no open PR claims a number.
Options considered (the agent's analysis when the question was asked):
- (A) ADR 0024, plugin 2.21.0 (new flag = minor)
  - pro: semver: new feature, no break
  - con: none
- (B) plugin 2.20.2 (patch)
  - pro: smaller bump
  - con: hides a new flag in a patch
Recommended: A
Answer: A (ADR 0024, plugin 2.21.0 (new flag = minor))
Trade-off accepted: none

### A15: Which paths does the change touch?

Context: DoD touches globs let later work find the ADR.
Options considered (the agent's analysis when the question was asked):
- (A) skills/verify/**, skills/paired-agent-tdd/tags.mjs, skills/paired-agent-tdd/testlines.mjs, rules/checks/** (copy check), README.md, .claude-plugin/**
  - pro: covers the copy pair
  - con: none
- (B) only skills/verify/**
  - pro: small
  - con: a later edit to ptdd tags.mjs will not find this ADR
Recommended: A
Answer: A (skills/verify/**, skills/paired-agent-tdd/tags.mjs, skills/paired-agent-tdd/testlines.mjs, rules/checks/** (copy check), README.md, .claude-plugin/**)
Trade-off accepted: none

### A16: TDD where?

Context: paired-agent-tdd needs the Workflow tool; this cloud thread has none. For #75 you chose TDD in this session.
Options considered (the agent's analysis when the question was asked):
- (A) TDD in this session, tests first and seen failing, then mutate.mjs with the direct runner and the mutation gate
  - pro: fast, same as #75
  - con: no separate test writer
- (B) a subagent writes the tests, I write the code
  - pro: writer and coder are apart
  - con: slower, more tokens
Recommended: A
Answer: A (TDD in this session, tests first and seen failing, then mutate.mjs with the direct runner and the mutation gate)
Trade-off accepted: no separate test writer

### A17: Where is the tag map built?

Context: judge() in skills/verify/expect.mjs:105 is pure; callers verify.mjs:215, :227, :314 and perfrun.mjs:87.
Options considered (the agent's analysis when the question was asked):
- (A) verify.mjs builds the tag map once per run and passes titles into a pure judge(entry, run, {titles})
  - pro: unit and fuzz tests need no files
  - pro: files read once for all entries
  - con: one more argument through runLocal, record and perfrun
- (B) judge reads the test files itself for each entry
  - pro: no new argument for callers
  - con: judge does I/O, tests need temp files
  - con: the same files are read again per entry and per flag run
Recommended: A, judge stays pure and fast
Answer: A (verify.mjs builds the tag map once per run and passes titles into a pure judge(entry, run, {titles}))
Trade-off accepted: one more argument through runLocal, record and perfrun

### A18: How far does "group tests by scenario, no AC1 in names" (A10) go?

Context: skills/verify/SKILL.md:56 tells agents to name tests with the id; rules/test-naming.md says nothing about describe groups.
Options considered (the agent's analysis when the question was asked):
- (A) docs only: verify SKILL.md and rules/test-naming.md show describe('<scenario or flow>') with tagged it('should ... when ...') tests, and stop telling agents to put the id in the name; this PR's tests use that shape; no new check
  - pro: matches your example now, small change
  - con: nothing stops a new test outside a describe
- (B) A plus rules/checks/test-names.mjs fails a new js test that is not inside a describe
  - pro: enforced in CI
  - con: more scope; pytest has no describe (classes), and many old files have top-level tests
Recommended: A, B can be its own issue
Answer: (A) ส่วน B แยกเป็น issue ได้
Trade-off accepted: none recorded (the answer picks no single option)

### A19: When the command names no file, which test files give tags?

Context: independent review F2/F3: DoD ids are short and reused across features (Flag, Docs, Name); tagMap over this repo with node --test credited this PR's Flag tests to any future Flag item and printed 134 unknown-id warnings (skills/verify/tagmap.mjs testFiles).
Options considered (the agent's analysis when the question was asked):
- (A) the test files the branch changed since the merge base with the default branch (uncommitted and untracked too)
  - pro: an old feature's tag never credits a new item
  - pro: warnings only for this branch's files
  - con: on the default branch itself with no changes, npm test gets no tag credit
- (B) every test file git tracks (Q1 as answered)
  - pro: one simple rule
  - con: old tags with a reused id credit new items; 134 warnings in this repo
- (C) only files the command names
  - pro: no wrong credit
  - con: npm test gets no tag credit at all
Recommended: A, ids repeat across features and the changed files are this work's tests
Answer: A ไฟล์เทสต์ที่ branch นี้แก้
Trade-off accepted: none recorded (the answer picks no single option)

## Interface

One new flag, `VERIFY_PRESET_TAG_ENABLED` (default `true`). One new output field, `warnings`, in `verify.mjs run` and `verify.mjs record` (only when the flag is on and there is something to say). Every other CLI option, output field and plan key stays. With the flag `false`, no test file is read and the output is the same as today.

```mermaid
flowchart LR
  P[plan entry: run command] --> F[tagmap.mjs testFiles: files named in the command, else the branch's changed test files]
  F --> RT[tags.mjs copy: readTags]
  RT --> M[tagmap.mjs: id to titles + warnings]
  O[runner output] --> J[expect.mjs judge]
  M -->|titles| J
  J --> S[docs/verify section]
  M -->|warnings| W[stderr + JSON warnings]
  PT[paired-agent-tdd tags.mjs + testlines.mjs] -. byte copy .-> RT
  CC[rules/checks/copies.mjs] -->|CI fails on a diff| PT
```

- `skills/verify/tags.mjs`, `skills/verify/testlines.mjs` (new, A2): byte copies of the paired-agent-tdd files, so verify installs and runs alone. `tags.mjs` imports `./testlines.mjs`, so the copy needs no edit.
- `rules/checks/copies.mjs` (new, A2): `COPIES` = the list of `[source, copy]` pairs; `checkCopies(root)` -> `{ ok, diffs: [{ source, copy }] }` (a missing file is a diff). CLI `node rules/checks/copies.mjs` exits 1 and prints, per diff, `<copy> differs from <source>: cp <source> <copy>`. CI runs it in the job that runs `test-names.mjs`.
- `skills/verify/tagmap.mjs` (new):
  - `testFiles(run, tracked, { changed })` -> `{ files, named }` (pure). `tracked` is every file git knows (tracked, plus untracked and not ignored). A command word that is a test file path (testlines `JS_FILE` / `PY_FILE`; a pytest `file.py::name` loses its `::` part) is named; a word that is a known folder names the test files under it; an option, a glob and the folder after `cd` name nothing. No word named: `files` = the test files in `changed` (the branch's changes since the merge base with the default branch, uncommitted and untracked included), or every known test file when there is no base; `named = false` (A1, narrowed by the review: DoD ids are short and reused across features, so an old feature's tag must not credit a new item).
  - `tagTitles(files, read, ids)` -> `{ titles: Map<id, Set<title>>, warnings: [{ file, line?, why }] }` (pure; `read(file)` returns the text or `null`). Bad tags from `readTags` become warnings with their `file:line` and `why` (A4). A named file that `read` cannot give, or that is not js or py, is a warning `cannot read <file>` / `not a js or py test file: <file>` (A8). A title with `${` gives no credit (A7). The kind is not checked (A5).
  - `tagMap({ run, repo, ids, cache })` -> the same, with git and `readFileSync` (I/O wrapper); `cache` keeps the git lists and file texts across the commands of one run.
- `skills/verify/expect.mjs`: `judge(entry, run, { titles } = {})`; `titles` is the `Set` of tagged titles for `entry.id` (absent = today). A pass line credits the item when it holds the id as a word (as today, A10) or holds a tagged title whole (A7), by `titleOnLine(preset, title, line)` (pure, exported): node `✔ <title>` or `ok N - <title>`, then line end, ` (<duration>)` or ` # `; pytest `::<title>` then ` `, `[` or line end; vitest/jest `✓`/`✔ ` or ` > ` before `<title>`, then line end or a duration. go ignores `titles` (A6). The missing-test message becomes `no passing test named or tagged with <id>`. `describeExpect(entry, { tags })` says `a passing test named or tagged with <id>` when `tags` is true.
- `skills/verify/flags.mjs`: `FLAG.presetTag = 'VERIFY_PRESET_TAG_ENABLED'`, `presetTagEnabled(env)` (default `true`); any other value is a `FlagError` and every command exits 2 with `VERIFY_PRESET_TAG_ENABLED=<value> is not valid: use true or false`.
- `skills/verify/verify.mjs`: with the flag on, `run` builds one tag map per distinct preset command (ids = the plan's item ids) and passes each entry its titles in the plain run, the flag runs 1-2 and perf runs (`perfrun.mjs` takes `titles` in its options); `record` does the same from this checkout (A9). Warnings go to stderr as `warning: <file>[:<line>]: <why>` and into the output JSON `warnings` (deduplicated).
- Docs (A18): `skills/verify/SKILL.md` presets bullet shows a `describe('<scenario or flow>')` with tagged `it('should ... when ...')` tests and no longer asks for the id in the name; `rules/test-naming.md` gets the same grouping as guidance (no check); README flags table row; plugin 2.21.0.

## Consequences

Trade-offs we accepted:

- A1: with no file named, a same title in another file can credit an item
- A2: two copies of the same code in the repo
- A3: one more flag to test unset, flipped and invalid
- A4: more output to read
- A5: verify does not prove fail and edge cases ran
- A6: go items still need the id in the name
- A7: a reporter with another layout gives no credit
- A9: the remote machine may run another commit
- A11: no run on your machine
- A12: a few seconds more CI time
- A13: none
- A14: none
- A15: none
- A16: no separate test writer
- A17: one more argument through runLocal, record and perfrun

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:a09be1a4eb1f5b04 -->

- [ ] Tag (happy, fail, edge): in a node --test, pytest -v, vitest or jest preset run, a passing test named only should/when with a // <Id> / <kind> tag (# for python) above it credits that item (T1)
- [ ] NoTag (happy, fail, edge): a passing test with no tag and no id in its name credits no item (T2)
- [ ] Files (happy, fail, edge): tags are read from the test files the command names; a command that names none reads the test files the branch changed since the merge base with the default branch (uncommitted and untracked too), so an old feature's tag that reuses a short id credits nothing (A19)
- [ ] Copy (happy, fail, edge): skills/verify/tags.mjs and skills/verify/testlines.mjs are byte copies of the paired-agent-tdd files; a rules/checks check fails CI when a copy differs (A2)
- [ ] Flag (happy, fail, edge): VERIFY_PRESET_TAG_ENABLED (default true): false credits only the id in the name, as before; an invalid value stops every command with exit 2 naming the flag and value; the README flags table lists it (A3)
- [ ] Bad (happy, fail, edge): a bad tag (unknown id, bad kind, no test under it) credits nothing and is listed in the run JSON warnings with file:line and why (A4)
- [ ] Kind (happy, fail, edge): one passing tagged test of any kind credits the item; verify does not check kinds (A5)
- [ ] Path (happy, fail, edge): a named test file that is missing, unreadable or not js/py is skipped and a warning naming its path goes to stderr and the run JSON warnings (A8)
- [ ] Whole (happy, fail, edge): a tagged title credits only when the whole title stands on a pass line (after the pass mark, ' > ' or '::'; then line end, a duration or a pytest [param]); a longer title that starts with it, or a template title with ${}, gives no tag credit (A7)
- [ ] Record (happy, fail, edge): verify.mjs record judges relayed output with tags read from this checkout (A9)
- [ ] Name (happy, fail, edge): a passing test with the id in its name still credits the item with the flag true or false (A10)
- [ ] Docs (happy, fail, edge): verify SKILL.md and rules/test-naming.md show tests grouped by scenario or flow (describe with tagged it('should ... when ...') tests) and no longer tell agents to put the id in the name; the new tests of this change use that shape (A18)
- [ ] Ci (happy, fail, edge): the pull request CI is green (A11)

- feature flag: VERIFY_PRESET_TAG_ENABLED, default true (A3)
- backward compat: the id in the name still credits with the flag true or false; plugin 2.21.0, ADR 0024 (A10)
- non-goals: tags for go test (go keeps the id in the name), checking tag kinds in verify, a CI check that new tests sit inside a describe (separate issue, A18) (A6)
- verify env: [cloud] verify.mjs run on a fixture repo with node --test and pytest -v; [ci] the pull request CI green (A11)
- test tiers: unit, e2e, fuzz (A12)
