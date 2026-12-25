---
touches:
  - "skills/mutation/**"
  - "skills/dev-workflow/**"
  - "rules/**"
  - "README.md"
  - ".claude-plugin/*.json"
  - "docs/adr/**"
  - "docs/verify/mutation-speed.md"
  - "docs/retro/**"
  - "docs/wiki/**"
dod: mutation-speed
---
# 42. A faster mutation gate

Date: 2026-12-25
Status: Accepted

## Context

### Why

the mutation gate takes hours: 116 to 177 of about 300 test files count as linked to every source file, so each mutant that no test finds runs about 820 seconds of tests; a stopped gate loses all results

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| time of the gate on PR #122 at commit c016007 (85 survivors in the ticket, 77 in the trial) | over 2 hours with no result; about 280 min by estimate | 30 min or less | Speed |
| finished mutants that run again after a stopped gate, with unchanged files | all | 0 | Save |
| survivors that differ between the new rule and the rule of today on that commit | not measured | 0 | Same, Sweep |

### If we do nothing

each large pull request keeps losing 1 to 4 hours

### How we know

- O1 (time of the gate on PR #122 at commit c016007 (85 survivors in the ticket, 77 in the trial)): Speed in docs/verify/mutation-speed.md
- O2 (finished mutants that run again after a stopped gate, with unchanged files): Save in docs/verify/mutation-speed.md
- O3 (survivors that differ between the new rule and the rule of today on that commit): Same, Sweep in docs/verify/mutation-speed.md

Quoted verbatim from the ticket and the specs this decision rests on:

(no ticket or spec quotes)

## Decision

### A1: How much do we change in this pull request?

Context: source: you picked item 2 of the ranking (issues #142 and #123); the measurement found 3 more causes in the same code
Options considered (the agent's analysis when the question was asked):
- (A) all 5: pick tests by coverage (#123), save results while it runs (#142), a shorter limit for a mutant that hangs, 1.5 runs per core, and reuse of survivors
  - pro: the trial on PR #130 went from 13.0 to 8.8 minutes with the shorter limit and 6 runs at once, with the same results
  - pro: all of it is in the same 3 files
  - con: a larger pull request to review
- (B) only #123 and #142
  - pro: smaller
  - con: a hanging mutant still costs 2 minutes, and part of the CPU stays idle
Recommended: A, you asked for the gate to be fast, and these parts are small
Answer: A (all 5: pick tests by coverage (#123), save results while it runs (#142), a shorter limit for a mutant that hangs, 1.5 runs per core, and reuse of survivors)
Trade-off accepted: a larger pull request to review

### A2: Which tests run against a planted bug?

Context: source: issue #123; skills/mutation/select.mjs keeps every test file that has an import with a computed path, 116 to 177 of about 300 files
Options considered (the agent's analysis when the question was asked):
- (A) by line: only the test files that ran the changed line
  - pro: the fastest; 1 to 14 test files for each planted bug in the trials
  - pro: a test that never ran the line cannot find the bug, so no bug gets through because of this
  - con: needs a coverage record for each test file, 4 % more time in the first run
- (B) by file: the test files that ran any line of the source file
  - pro: a simpler record
  - con: a central file such as workflow.mjs still runs many slow tests
- (C) keep the import rule, but ignore computed imports
  - pro: no coverage needed
  - con: a test that really uses the file through such an import is lost
Recommended: A, it is the fastest and it is based on what ran, not on a guess
Answer: A (by line: only the test files that ran the changed line)
Trade-off accepted: needs a coverage record for each test file, 4 % more time in the first run

### A3: Do we check the tests that were left out, when a planted bug survives?

Context: source: coverage can miss a test that starts a program with an empty environment or kills it; I ran this check by hand on PR #122 and #130 and it found no miss
Options considered (the agent's analysis when the question was asked):
- (A) yes, in one go: put all survivors in one copy of the code and run each left-out test file once; if one fails, try its survivors one by one
  - pro: the same power as today, for the price of one test run (about 4 minutes) and only when there are survivors
  - con: the gate says "shut" some minutes later
- (B) no; list the left-out test files in a note
  - pro: the fastest
  - con: now and then you or the agent looks for a bug that a test finds already
Recommended: A, you are happy with the quality today, and this keeps it the same
Answer: A (yes, in one go: put all survivors in one copy of the code and run each left-out test file once; if one fails, try its survivors one by one)
Trade-off accepted: the gate says "shut" some minutes later

### A4: When do we stop a planted bug that hangs?

Context: source: skills/mutation/engine.mjs gives each test run 120 seconds; PR #122 had 8 and PR #130 had 7 that hang
Options considered (the agent's analysis when the question was asked):
- (A) 5 times the normal time plus 10 seconds, at least 30 and at most 120 seconds
  - pro: saves 1 to 3 minutes a run
  - pro: a wide margin: Stryker, a known tool, uses 1.5 times plus 5 seconds
  - con: on a very busy machine a slow test could still be counted as a hang; the result lists each one
- (B) keep 120 seconds
  - pro: no such risk
  - con: each hang blocks one worker for 2 minutes
Recommended: A, the margin is large and each hang stays visible in the result
Answer: A (5 times the normal time plus 10 seconds, at least 30 and at most 120 seconds)
Trade-off accepted: on a very busy machine a slow test could still be counted as a hang; the result lists each one

### A5: What do we reuse when the gate stops, or when it runs again?

Context: source: issue #142; today the result file is written only at the end, and only "found" results are reused
Options considered (the agent's analysis when the question was asked):
- (A) found and survived: a survivor then runs only against test files that are new or changed
  - pro: a rerun after you add tests does only the new work
  - pro: reuse only when the source file and the test file have the same bytes, as today
  - con: when only a helper file changed, an old survivor can stay on the list; a changed helper therefore makes all results of its tests run again
- (B) only found, as today, but saved while it runs
  - pro: simpler
  - con: each rerun repeats all survivors, also the ones that were judged harmless
Recommended: A, most reruns come right after new tests were added
Answer: A (found and survived: a survivor then runs only against test files that are new or changed)
Trade-off accepted: when only a helper file changed, an old survivor can stay on the list; a changed helper therefore makes all results of its tests run again

### A6: What if two sessions start the gate for the same work at once, or the last line of the saved file is cut off?

Context: source: both can happen: a stopped run cuts a line, and a background run can still be going when `next` starts again
Options considered (the agent's analysis when the question was asked):
- (A) the second run refuses and says which run is going and how far it is; a cut line is ignored and that planted bug runs again
  - pro: clear, and no CPU lost
  - con: after a crash the lock must be seen as old (we check that the process still lives)
- (B) both run; the last one to end wins
  - pro: no lock
  - con: both take twice as long
Recommended: A, a double run is the opposite of what you want
Answer: A (the second run refuses and says which run is going and how far it is; a cut line is ignored and that planted bug runs again)
Trade-off accepted: after a crash the lock must be seen as old (we check that the process still lives)

### A7: Which flag, and where does the new way run?

Context: source: your rule for flags: each skill owns its flags and old behavior stays reachable; 3 skills use the same engine (dev-workflow, paired-agent-tdd, zero-trust-review)
Options considered (the agent's analysis when the question was asked):
- (A) WORKFLOW_MUTATION_SELECT_MODE=coverage (default) or imports (today's rule), for the gate of dev-workflow and the command line of the mutation skill; the other 2 skills stay as they are and get a follow-up issue
  - pro: the slow gate is fixed first, and the change stays small
  - con: the last gate of paired-agent-tdd stays slow until the follow-up
- (B) all 3 skills at once, with one flag each
  - pro: everything is fast at once
  - con: paired-agent-tdd and zero-trust-review can run in a sandbox, where the coverage files need extra work and tests
Recommended: A, the hours you feel are in the gate of dev-workflow
Answer: A (WORKFLOW_MUTATION_SELECT_MODE=coverage (default) or imports (today's rule), for the gate of dev-workflow and the command line of the mutation skill; the other 2 skills stay as they are and get a follow-up issue)
Trade-off accepted: the last gate of paired-agent-tdd stays slow until the follow-up

### A8: What about code with no coverage data, such as Python or TypeScript that a tool translates?

Context: source: the record comes from Node itself (NODE_V8_COVERAGE); other languages write none, and translated code has other line positions
Options considered (the agent's analysis when the question was asked):
- (A) use what is known: translated TypeScript by file instead of by line; no data at all means today's rule, and a note says so
  - pro: never weaker than today
  - con: Python projects get only the other speed-ups
- (B) add coverage.py for Python in this pull request too
  - pro: Python gets faster too
  - con: one more tool to install and test
Recommended: A, this repo and its hours are JavaScript; Python can follow when you need it
Answer: B (add coverage.py for Python in this pull request too)
Trade-off accepted: one more tool to install and test

### A9: When is this done, and how do we prove it?

Context: source: issues #123 and #142 set the targets; I measured the trial on this cloud machine with 4 cores
Options considered (the agent's analysis when the question was asked):
- (A) the gate on PR #122 at commit c016007 ends in 30 minutes or less (today about 280, estimate); a stopped run repeats 0 finished mutants; the survivors of the new and old rule are the same on that commit. Tests: unit, fuzz, integration, e2e. Proof in the cloud container and in CI. Left out: Stryker (#53), the kill check (#138), Python coverage, several machines. If we do nothing, each large pull request keeps losing 1 to 4 hours
  - pro: speed and power are both proven on a real case
  - con: one long comparison run on the cloud machine
- (B) the same, but at most 15 minutes
  - pro: more ambitious
  - con: the first run of all linked tests takes 4 to 7 minutes alone, so this needs a second round of work
Recommended: A, the trial took 20 minutes, or 24 with the check of Q3, so 30 is safe
Answer: A (the gate on PR #122 at commit c016007 ends in 30 minutes or less (today about 280, estimate); a stopped run repeats 0 finished mutants; the survivors of the new and old rule are the same on that commit. Tests: unit, fuzz, integration, e2e. Proof in the cloud container and in CI. Left out: Stryker (#53), the kill check (#138), Python coverage, several machines. If we do nothing, each large pull request keeps losing 1 to 4 hours)
Note: A8 brings Python coverage in, so it is not left out.
Trade-off accepted: one long comparison run on the cloud machine

### A10: Where does the coverage record come from (the design)?

Context: source: step 3 of your workflow: 2 or 3 designs, and you choose
Options considered (the agent's analysis when the question was asked):
- (A) in the first run of the gate: it already runs each test file once with no planted bug; that run now also writes coverage
  - pro: no extra run, no new command to set up
  - pro: always the same code and the same tests as the gate
  - con: only for Node test runs
- (B) from the cover command of the test-quality check, once for each test file
  - pro: works with each tool that writes lcov
  - con: about 120 more runs, 4 to 7 minutes each time
- (C) a saved coverage record in the repo that CI refreshes
  - pro: the gate starts at once
  - con: goes out of date, and then picks wrong tests
Recommended: A, it costs 4 % more time and needs nothing from you
Answer: A (in the first run of the gate: it already runs each test file once with no planted bug; that run now also writes coverage)
Trade-off accepted: only for Node test runs

## Interface

### Files

| File | Job |
|---|---|
| `skills/mutation/coverage.mjs` (new) | asks a test run for coverage, reads it, answers "which test files ran this line" |
| `skills/mutation/pyhook/sitecustomize.py` (new) | the same record for Python, from coverage.py |
| `skills/mutation/engine.mjs` | `select: 'coverage'`, the sweep, the hang limit, reuse of survivors |
| `skills/mutation/sweep.mjs`, `keys.mjs` (new) | the sweep; the hashes that say if an old survivor still counts |
| `skills/mutation/cli.mjs` | `--select coverage` |
| `skills/dev-workflow/journal.mjs` (new) | the saved results and the lock of a run folder |
| `skills/dev-workflow/workflow.mjs`, `flags.mjs` | the flag, the lock, the notes of `next`, the progress in `status` |

### `coverage.mjs`

| Function | Input | Output and errors |
|---|---|---|
| `coverageRun(dir, tree, env)` | an empty folder outside the tree, the tree, the environment of the test run | the environment entries that make Node and Python write coverage there |
| `readCoverage(dir, tree)` | the same folder after one test run | `{ files: Map(path -> file record), state, js, py }`; `js` and `py` are the state of each language and `state` the worse one: `ok`, `none` (nothing written), `nocov` (Python without coverage.py) or `partial` (another coverage tool ran). It reads regular files only, never a link. A broken file counts as `partial`, never a throw |
| `reached(record, text, line)` | one file record, the source text, a line number | `true` when the test ran the line, or when the positions do not fit the text |
| `testsReaching(mutant, records, linked)` | a mutant, the record of each test, the tests that the import rule links | `{ run, left }`: the test files to run now, and the ones left for the sweep |

- **By line:** `.js`, `.mjs`, `.cjs`, `.py`.
- **By file:** `.ts`, `.tsx`, `.jsx`, `.mts`, `.cts`, and each file whose positions do not fit.
- **No record** (`none`, `nocov`, `partial`): the test file stays when the import rule of today links it.

### `runMutation(options)`: new options

| Option | Values | Default |
|---|---|---|
| `select` | `imports`, `all`, and new `coverage` | `imports`, as today |
| `hangLimit` | `fixed` (`timeout` seconds), or `baseline`: 5 times the normal time of the test file plus 10 seconds, at least 30 and at most `timeout` | `fixed`, as today |
| `reuse` | paths as today, or Result objects | none |
| `onStart` | called once after the first run with `{ total, blobs, testBlobs, testKeys }` | none |

A wrong value throws `UsageError`, as today.

New fields in the Result with `select: 'coverage'` (`testKeys` and `tried` also when `onStart` is given, so the gate can go on in both modes):

| Field | Content |
|---|---|
| `testKeys` | test file -> hash of the test, of the repo files it loaded and of the data files of the repo |
| `mutants[].tried` | on a survivor: the test files that ran against it, also in the sweep |
| `coverage` | `{ line, file, none, nocov, partial }`: how many test files have each kind of record |
| `noCoverage` | the names of the test files that were picked by their imports, or absent |
| `sweep` | `{ tests, survivors, found }`, or absent when no sweep was needed |

- **Sweep:** runs when a survivor with no equivalent mark is left. Two survivors on one line go into separate rounds. A file that fails is tried with half of its survivors, then half of those, down to one by one, and only a run with one survivor can turn a survivor into `killed`.
- **Reuse of a survivor:** the source file has the same bytes. The mutant then runs only against test files that are not in `tried` or whose `testKeys` entry changed.

### `journal.mjs`

| Function | Input | Output and errors |
|---|---|---|
| `openJournal(run, key)` | the run folder, the secret key of the run | `{ start(meta), add(mutant), close() }`; appends to `RUN/mutation.partial.jsonl` |
| `readJournal(run, key)` | the same | `{ results, done, total, survivors }`; a line that is cut off or has a wrong signature is left out |
| `lockRun(run)` | the run folder | `{ release() }`, or `{ held: { pid, started } }` when a live process has it; the lock of a dead process is taken over |

- Each line has an HMAC signature with a random key from the run state, so an edited or foreign line is ignored.
- `mutation.json` stays the final result, in the same format plus the fields above. The partial file is deleted after it is written.

### Commands and flag

| Command | New behavior |
|---|---|
| `workflow.mjs next` | picks up saved results. Exit 1 with `the mutation gate of <slug> is already running (pid, start, 120 of 419 done)` when the lock is held. Notes name each mutant that hung, the test files with no coverage, and `pip install coverage` when Python has none |
| `workflow.mjs status` | adds `mutation: { running, done, total, survivors }` while a gate runs or after it stopped halfway |
| `mutation/cli.mjs --select coverage` | the new rule with the hang limit; the default stays `imports` |

| Flag | Values |
|---|---|
| `WORKFLOW_MUTATION_SELECT_MODE` | `coverage` (default) or `imports` (the test choice and the 120 seconds of today); another value: exit 2 with the fix |

The gate of dev-workflow runs 1.5 test runs for each core, rounded up, in both modes.

### How the parts connect

```mermaid
flowchart TD
  next[workflow.mjs next] --> lock{lock free?}
  lock -- no --> refuse[refuse: who runs, how far]
  lock -- yes --> saved[read saved results]
  saved --> base[first run: each test once, with coverage]
  base --> pick[per mutant: tests that ran the line]
  pick --> run[run them, short hang limit]
  run --> save[save each result]
  save --> left{unmarked survivor?}
  left -- no --> done[mutation.json]
  left -- yes --> sweep[all survivors at once, tests left out]
  sweep -- a test fails --> single[try its survivors one by one] --> done
  sweep -- all pass --> done
```

### Limits

- Fewer tests can only make the gate stricter: a missed test leaves a false survivor and never lets a bug through. The sweep looks for those.
- The sweep plants many bugs at once. Two bugs that hide each other in a test stay on the list of survivors.
- The first run of all linked tests repeats after a stop (about 4 minutes on PR #122): the coverage is not saved.
- A test file for a source that no coverage names (Vitest, on 2026-12-25) is picked by its written-out imports, and the other linked files wait for the sweep.
- A test that starts a program without the variables of its own environment, or kills it, writes no coverage for it. The sweep covers this.
- **Other projects:** the time target is measured on this repo. With Jest or Vitest and TypeScript the choice is by file, so the gain there depends on how many test files load the same source. Verify also runs the gate on a small Jest, Vitest and pytest project.
- Python needs coverage.py in the same Python as the tests. This tool does not install it.
- A test that reads a file outside the repo, the network or the clock can change with no change in `testKeys`. An old survivor then stays on the list, which only shuts the gate.
- On a system without `/proc` (macOS), a second gate in a sandbox that blocks `ps` cannot read the start time of the first one and takes its lock over. Run both in the same place.
- On a system without `/proc` (macOS), a killed gate that its parent process never collects (a zombie) still holds the lock. Delete `mutation.lock` in the run folder. On Linux the lock of a zombie is taken over.
- A Python program started with `-m` from a subfolder of the project gets the standard module, not a file of the same name beside it (`glob.py`). Its test then fails in the first run and is not usable, which only shuts the gate.
- The signature stops a wrong or edited file, not a person who reads the key in the run folder.
- `testKeys` does not see a changed prose file (`.md`, `.mdx`, `.rst`), or a code file that a test only reads as text while another test loads it or its name starts with `test_`. An old survivor then stays on the list. The note of `next` names the file to delete for a full run.

### Changes after the review

An independent review of the code found 11 faults, a second round found 4 more in the fixes, and a third round only 2 limits. These parts differ from the tables above, or are new:

- **A stop by a signal decides nothing.** The runner ends its tests when `next` gets SIGINT, SIGTERM or SIGHUP. Each such run now has `aborted: true` and its mutant is `skipped`. The Result has `interrupted: true`, and the gate writes no result. Before this, also in the old gate, such a mutant counted as caught.
- **One more run for each test that catches a bug.** The first run has coverage variables, the later ones have not. So the first kill of a test file counts only after the file passed with no mutant and without these variables (two tries). A file that fails there is `notUsable`, and it is not in `tried`.
- **A saved hang counts again only while a stopped gate goes on.** It has its limit (`mutants[].limit`); the limit of now may not be more than 2 times as long, or not longer at all with the fixed limit. A new gate runs each hung mutant again, since a busy machine can look like a hang.
- **The test command is part of the reuse.** `testKeys` holds it, and the Result and `onStart` have `cmd`. A code file that no record shows counts for the key of every test.
- **The sweep saves after each test file:** new option `onSwept({ test, ids })`, and `swept({ test, ids })` in the journal.
- **The Python hook** loads coverage.py from outside the project only, and writes no warning to stderr. When the project has a file with the name of a module that the hook needs, such as `coverage.py`, the run counts as `nocov`.
- **The new rule can catch more than the old one.** It also runs a test that ran the line but that the import rule does not link to that file. On PR #122 it missed nothing that the old rule catches, and it caught 1 mutant more (`tools/exam/cases.mjs:24`): 68 survivors, against 69. The user accepted this for the item Same (2026-12-25).
- **The lock** is the same in shells with another time zone (macOS). After `next` gets the lock it reads the state again, and stops when another `next` changed it.

## Consequences

Trade-offs we accepted:

- A1: a larger pull request to review
- A2: needs a coverage record for each test file, 4 % more time in the first run
- A3: the gate says "shut" some minutes later
- A4: on a very busy machine a slow test could still be counted as a hang; the result lists each one
- A5: when only a helper file changed, an old survivor can stay on the list; a changed helper therefore makes all results of its tests run again
- A6: after a crash the lock must be seen as old (we check that the process still lives)
- A7: the last gate of paired-agent-tdd stays slow until the follow-up
- A8: one more tool to install and test
- A9: one long comparison run on the cloud machine
- A10: only for Node test runs, and for Python with coverage.py (A8)

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:a9420bf56450046d -->

- [ ] ByLine (happy, fail, edge): a mutant runs only against the test files that ran its line in the first run of the gate; a program that a test starts counts too (A2)
- [ ] ByFile (happy, fail, edge): when line positions cannot be trusted (TypeScript or other translated code), a mutant runs against each test file that ran its source file (A8)
- [ ] Python (happy, fail, edge): coverage.py gives the same record for Python tests; when coverage.py is missing or another coverage tool runs in the test, the test file is kept by the import rule of today and a note says how to install it (A8)
- [ ] NoData (happy, fail, edge): a test file with no coverage data is kept by the import rule of today, and a note names how many (A8)
- [ ] Sweep (happy, fail, edge): when an unmarked survivor remains, all survivors run once together against each linked test file that was left out; a file that fails is tried with its survivors one by one, and a real find turns the survivor into killed (A3)
- [ ] Limit (happy, fail, edge): a test run with a mutant stops after 5 times the normal time of that file plus 10 seconds, at least 30 and at most 120 seconds; the notes of next list each mutant that hung (A4)
- [ ] Jobs (happy): the gate runs 1.5 test runs for each core (A1)
- [ ] Save (happy, fail, edge): each result is saved when it is known; after a stop, the next run repeats no finished mutant whose source file and tests are unchanged (A5)
- [ ] Reuse (happy, fail, edge): a survivor of an earlier run runs only against test files that are new or changed, or whose loaded files or data files changed; a changed source file makes all its mutants run again (A5)
- [ ] Trust (happy, fail, edge): a saved result that next did not write, or that someone changed, is ignored (A5)
- [ ] Cut (happy, fail, edge): a saved line that is cut off is ignored and only that mutant runs again (A6)
- [ ] Lock (happy, fail, edge): a second gate for the same run folder refuses and names the run that is going and how far it is; the lock of a dead process is taken over (A6)
- [ ] Status (happy, fail, edge): workflow.mjs status shows how many mutants are done and the survivors so far while a gate runs (A6)
- [ ] Flag (happy, fail, edge): WORKFLOW_MUTATION_SELECT_MODE=coverage (default) or imports; imports gives the test choice and the time limit of today; any other value stops the tool with the fix; the command line of the mutation skill takes --select coverage (A7)
- [ ] Others (happy): paired-agent-tdd and zero-trust-review run the same tests for each mutant as before, and a follow-up issue exists for them (A7)
- [ ] Same (happy): on PR #122 at commit c016007 the new rule and the rule of today give the same survivors (A9)
- [ ] Speed (happy): the mutation gate on PR #122 at commit c016007 ends in <= 30 min on 4 cores (A9)

- feature flag: WORKFLOW_MUTATION_SELECT_MODE, default coverage; imports is the rule of today (A7)
- backward compat: a mutation.json of an older version is still read; imports gives the test choice and the time limit of today; paired-agent-tdd and zero-trust-review do not change (A7)
- non-goals: Stryker and mutmut (#53), the kill check (#138), a gate over several machines, the gate of paired-agent-tdd and zero-trust-review (A9)
- verify env: [cloud] the real gate on commit c016007 and all tests; [ci] CI green on Ubuntu and macOS (A9)
- test tiers: unit, fuzz, integration, e2e (A9)
