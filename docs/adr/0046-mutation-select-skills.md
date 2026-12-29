---
touches:
  - "skills/mutation/**"
  - "skills/paired-agent-tdd/**"
  - "skills/zero-trust-review/**"
  - "skills/qa-sweep/**"
  - "skills/test-quality/**"
dod: mutation-select-skills
---
# 46. Choose tests by coverage in paired-agent-tdd and zero-trust-review

Date: 2026-12-26
Status: Accepted

## Context

### Why

the last gate of paired-agent-tdd takes about 276 minutes on PR #122 (an estimate from the measurements of PR #152), and a stopped test run is reported as a failed test (repeated on 2026-12-25)

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| time of the last gate of paired-agent-tdd on PR #122 (c016007), 4 cores | about 276 min (estimate) | 30 min or less | Speed, LastGate |
| bugs that the old rule finds and the fast rule misses | 0 on PR #122, in dev-workflow | 0 | SameFinds |
| stopped test runs that count as failed | each one | 0 | Stopped |
| test files in the sandbox that give a coverage record | 0 | all that write coverage | BoxRecord |

### If we do nothing

each large change through paired-agent-tdd keeps its slow last gate, and a stopped run can send somebody after a false fault

### How we know

- O1 (time of the last gate of paired-agent-tdd on PR #122 (c016007), 4 cores): Speed, LastGate in docs/verify/mutation-select-skills.md
- O2 (bugs that the old rule finds and the fast rule misses): SameFinds in docs/verify/mutation-select-skills.md
- O3 (stopped test runs that count as failed): Stopped in docs/verify/mutation-select-skills.md
- O4 (test files in the sandbox that give a coverage record): BoxRecord in docs/verify/mutation-select-skills.md

Quoted verbatim from the ticket and the specs this decision rests on:

(no ticket or spec quotes)

## Decision

- Both skills use the coverage choice of [ADR 42](0042-mutation-speed.md) by default, also in the sandbox.
- The engine gets small options, and each skill sets its own values. dev-workflow does not change.
- A run with a time limit may go on for a fixed number of rounds. What is still open is "not decided", never "survived".
- A test run that a signal stopped is not a result.

### A1: Which runs get the fast rule?

Context: source: issue #160 names 2 skills. I found 3 places: the last gate of paired-agent-tdd (skills/paired-agent-tdd/tdd.mjs:683), its gate for each file group, and the review tool (skills/zero-trust-review/mutate.mjs:69), which qa-sweep uses too
Options considered (the agent's analysis when the question was asked):
- (A) all 3 places
  - pro: a small time limit is spent on tests that matter
  - pro: one rule to know, the same as in dev-workflow
  - con: more places to test
  - con: the review tool runs the changed tests once more, because the saved run of the first check holds no coverage
- (B) only the last gate of paired-agent-tdd
  - pro: the smallest change, for the slowest gate
  - con: reviews, qa-sweep and the group gate keep the old rule, and need one more ticket
Recommended: A, the code is shared, so the 2 other places cost little
Answer: A (all 3 places)
Trade-off accepted: more places to test; the review tool runs the changed tests once more, because the saved run of the first check holds no coverage

### A2: Which flags, and what is the default?

Context: source: your rule for flags: each skill owns its flags, and the old behavior stays reachable. dev-workflow has WORKFLOW_MUTATION_SELECT_MODE with the default coverage
Options considered (the agent's analysis when the question was asked):
- (A) PTDD_MUTATION_SELECT_MODE=coverage or imports, and ZT_MUTATION_SELECT_MODE=coverage or all; both start with coverage. Inside paired-agent-tdd only its own flag counts
  - pro: fast at once, the same as dev-workflow
  - pro: the old value of each flag gives exactly the rule of today
  - con: each user gets the new rule with the update
- (B) the same flags, but both start with the old rule
  - pro: nothing changes until you turn it on
  - con: easy to forget, so most runs stay slow
Recommended: A, the rule already runs by default in dev-workflow and missed nothing on PR #122
Answer: A (PTDD_MUTATION_SELECT_MODE=coverage or imports, and ZT_MUTATION_SELECT_MODE=coverage or all; both start with coverage. Inside paired-agent-tdd only its own flag counts)
Trade-off accepted: each user gets the new rule with the update

### A3: How does the coverage record get out of the sandbox?

Context: source: I tried it: in the sandbox no test gives a record today, because the folder for it is outside of what the sandbox may write. With one more folder it worked for each test
Options considered (the agent's analysis when the question was asked):
- (A) the sandbox gets one empty temporary folder for each test run. The tool reads it once, follows no links in it, and deletes it
  - pro: the code under test stays as it is, and nothing extra appears in its folder
  - pro: the sandbox keeps all its rules: only below the temp folder, no network
  - con: one more folder that untrusted code can write to
- (B) a hidden folder inside the copy of the code
  - pro: no change to what the sandbox may write
  - con: a test that lists files sees it, and can fail because of it
- (C) no fast rule in the sandbox
  - pro: no work
  - con: reviews of code from other people stay slow, and these are the runs that need the sandbox
Recommended: A, the trial worked and the folder holds only throw-away data
Answer: A (the sandbox gets one empty temporary folder for each test run. The tool reads it once, follows no links in it, and deletes it)
Trade-off accepted: one more folder that untrusted code can write to

### A4: The time limit ends before a surviving bug was checked against all tests. What do we report?

Context: source: reviews have a limit of 600 seconds and the group gate has 60. The fast rule first runs the tests that ran the line, and at the end it checks the survivors against the tests it left out
Options considered (the agent's analysis when the question was asked):
- (A) "not decided" (skipped), with the reason. The group gate then stays shut, as it does today for each bug that it could not decide
  - pro: no false claim in a review
  - con: a real survivor can be hidden behind "not decided" until you give more time
- (B) "survived", with a note that some tests did not run
  - pro: you see each suspect
  - con: a reviewer can report a gap that is not there
- (C) the last check may go over the time limit
  - pro: always a full answer
  - con: the limit no longer holds, and an agent that is silent for 3 minutes is cut off
Recommended: A, the old rule also says "not decided" when time runs out
Answer: A: ให้ retry จนกว่าจะเสร็จในเวลาได้ไหม? แต่ก็ไม่อยากให้เป็น infinite loop
Trade-off accepted: none recorded (the answer picks no single option)

### A5: Which tests does that last check cover in the review tool?

Context: source: the review tool runs all the tests that it was given, also when no import leads to the changed file (select all in skills/zero-trust-review/mutate.mjs:69). The fast rule of dev-workflow leaves such tests out completely
Options considered (the agent's analysis when the question was asked):
- (A) all tests that were given
  - pro: never weaker than today
  - con: a little slower when there are survivors
- (B) only the tests that an import links, as in dev-workflow
  - pro: the same rule in all skills
  - con: a survivor can be reported although a given test finds it
Recommended: A, reviews are given few tests, so the price is small
Answer: A (all tests that were given)
Trade-off accepted: a little slower when there are survivors

### A6: What happens when a test run is stopped by a signal?

Context: source: I repeated the bug: I stopped the test check (skills/zero-trust-review/testprobe.mjs:25) during a test that is fine. It printed "fails-on-head" (the test fails on the new code) and saved that for the next tool. The gates of paired-agent-tdd have the same weakness (skills/paired-agent-tdd/tdd.mjs:226)
Options considered (the agent's analysis when the question was asked):
- (A) both tools: the result says "stopped", nothing is saved for the next tool or as a gate result, and the exit code is not 0
  - pro: the same weakness is gone in both places
  - con: a little more code and tests in paired-agent-tdd
- (B) only the test check, as the ticket says
  - pro: smaller
  - con: the red, green and last gate can still save a wrong result
Recommended: A, one cause, so one fix for both
Answer: A (both tools: the result says "stopped", nothing is saved for the next tool or as a gate result, and the exit code is not 0)
Trade-off accepted: a little more code and tests in paired-agent-tdd

### A7: What else from PR #152 comes to the last gate of paired-agent-tdd?

Context: source: PR #152 also added a shorter limit for a bug that hangs, 1.5 test runs for each core, reuse of survivors, and saved results while the gate runs. The last gate has none of them, and it runs again after each repair
Options considered (the agent's analysis when the question was asked):
- (A) the hang limit, 1.5 runs for each core, and reuse of survivors
  - pro: the engine has all 3 already, so this is mostly wiring
  - pro: a second run after a repair repeats only what changed
  - con: a gate that is stopped halfway still starts from zero
- (B) A, plus saved results while the gate runs
  - pro: a stopped gate goes on where it was
  - con: the code for that lives in dev-workflow and must move first: a larger pull request
- (C) only the choice of tests
  - pro: the smallest change
  - con: about 30 minutes, so the target can fail on a busy machine
Recommended: A, it gives most of the speed for little code; B can follow when a stopped gate really costs you time
Answer: A: เปิด issue ของ B รอไว้เลย
Trade-off accepted: none recorded (the answer picks no single option)

### A8: When is this done, and how do we prove it?

Context: source: the table in issue #160. The time of today is an estimate from the measurements of PR #152: about 276 minutes, because nobody waited for the end
Options considered (the agent's analysis when the question was asked):
- (A) Targets: the last gate of paired-agent-tdd on PR #122 (commit c016007) takes 30 minutes or less on 4 cores; the fast rule misses 0 bugs that the old rule finds; 0 stopped runs count as failed; each test in the sandbox gives a record. Proof: the real gate in the cloud, a full comparison of old and new on a smaller commit with and without the sandbox, and CI on Ubuntu and macOS. Tests: unit, fuzz, integration, e2e. Left out: other engines (#53), the kill check (#138), saved results while the gate runs. If we do nothing: each large change through paired-agent-tdd keeps its slow last gate, and a stopped run can send somebody after a false fault
  - pro: speed, power and the bug fix each have a number
  - con: the old rule does not run in full on PR #122
- (B) A, and the old rule runs in full on PR #122 too
  - pro: the comparison on the large case is measured, not estimated
  - con: about 5 more hours on the cloud machine
Recommended: A, PR #152 already compared both rules on PR #122 and found 0 missed bugs
Answer: A (Targets: the last gate of paired-agent-tdd on PR #122 (commit c016007) takes 30 minutes or less on 4 cores; the fast rule misses 0 bugs that the old rule finds; 0 stopped runs count as failed; each test in the sandbox gives a record. Proof: the real gate in the cloud, a full comparison of old and new on a smaller commit with and without the sandbox, and CI on Ubuntu and macOS. Tests: unit, fuzz, integration, e2e. Left out: other engines (#53), the kill check (#138), saved results while the gate runs. If we do nothing: each large change through paired-agent-tdd keeps its slow last gate, and a stopped run can send somebody after a false fault)
Trade-off accepted: the old rule does not run in full on PR #122

### A9: How does the finished pull request get merged?

Context: source: in the work on issue #155 you chose to settle the merge before the code. This answer counts only for this pull request
Options considered (the agent's analysis when the question was asked):
- (A) ask me when all is ready
  - pro: you see the final result before it goes into main
  - con: the pull request waits until you answer
- (B) merge with no more question when: the design you approve did not change, each item of the definition of done passes, each review finding above low is fixed, the mutation gate passes, CI is green (a job that got no machine after 2 tries may be missing), and the retro is done. If one of these fails, I ask
  - pro: no wait at the end
  - con: you see the result only after the merge
Recommended: A, a merge into main is hard to take back
Answer: A (ask me when all is ready)
Trade-off accepted: the pull request waits until you answer

### A10: How many times may a check go on after its time ended?

Context: source: your note on Q4: retry until it finishes, but never an endless loop. I measured the group gate on PR #122: one round has 60 seconds, and a full answer took about 200 seconds after the first test run
Options considered (the agent's analysis when the question was asked):
- (A) at most 4 rounds
  - pro: enough for the largest case that I measured
  - pro: stops at once when all is decided, or when a round brings nothing new
  - con: in the worst case a group gate waits 3 minutes longer, and a review 30 minutes longer
- (B) at most 2 rounds
  - pro: the wait stays short
  - con: too short for PR #122, so you still start it again by hand
- (C) no new round: the next command goes on from the saved results
  - pro: no command takes longer than today
  - con: an agent must start it again, and each start repeats the first test run (about 3 minutes on PR #122)
Recommended: A, 4 rounds of 60 seconds cover the 200 seconds that I measured. PTDD_MUTATION_ROUNDS_MAX and ZT_MUTATION_ROUNDS_MAX change the number: 1 gives one round as today, and "unlimited" is refused
Answer: A (at most 4 rounds)
Trade-off accepted: in the worst case a group gate waits 3 minutes longer, and a review 30 minutes longer

### A11: Where does the new code live?

Context: source: the engine in skills/mutation already has the fast rule from PR #152. The 2 skills call it from skills/paired-agent-tdd/tdd.mjs:683 and skills/zero-trust-review/mutate.mjs:69
Options considered (the agent's analysis when the question was asked):
- (A) the engine gets 3 small options, and each skill sets its own values
  - pro: dev-workflow stays as it is
  - pro: few files change
  - con: each skill repeats a few lines of settings
- (B) a new shared module holds the settings, and all 3 skills call it
  - pro: the settings stand in one place
  - con: dev-workflow changes too, although it works well
  - con: a larger pull request to review and test
Recommended: A, the repeated part is a few lines, and the part that works today stays untouched
Answer: A (the engine gets 3 small options, and each skill sets its own values)
Trade-off accepted: each skill repeats a few lines of settings

## Interface

### Files

| File | Change |
|---|---|
| `skills/mutation/engine.mjs` | options `sweepOver` and `rounds`; a survivor that was not fully checked becomes `skipped`; the coverage folder is given to the runner |
| `skills/mutation/proc.mjs` | `runIn` takes `rw` (more writable folders); a runner that a signal ended gives `aborted: true` |
| `skills/mutation/coverage.mjs` | copies the Python hook out of the skill folder, so the sandbox can mount it |
| `skills/zero-trust-review/mutate.mjs`, `flags.mjs` | `--select`, `--rounds`, the 2 new flags, the new keys of the output |
| `skills/zero-trust-review/testprobe.mjs` | the verdict `stopped` |
| `skills/zero-trust-review/sandbox-run.mjs`, `skills/paired-agent-tdd/direct-run.mjs` | after a stop signal the runner ends by that signal, not by a normal exit |
| `skills/paired-agent-tdd/tdd.mjs`, `flags.mjs` | the 2 new flags, the options of both gates, no result after a stop |

`skills/dev-workflow` does not change.

### `runMutation(options)`: 3 changes

| Option | Values | Default |
|---|---|---|
| `sweepOver` | with `select: 'coverage'`: `linked` (the test files whose imports reach the source) or `given` (all usable test files) | `linked`, as today |
| `rounds` | a whole number from 1: how many times the `budget` may start | `1`, as today |
| `rw` (in `runIn`, not for callers of the engine) | folders that the runner may write, besides the tree | none |

A wrong value throws `UsageError`.

- **A round** is one `budget` in seconds. When it ends and a mutant or a check of the sweep is open, the next round goes on in the same process. Finished work is kept, and the first test run does not repeat.
- **The rounds stop** when all is decided, when no test run ended in the last round, after `rounds` rounds, or when a signal stops the process.
- With `budget: 'none'` there is one round with no end.
- **Result:** `rounds: { used, max }` when `rounds` is above 1.
- **An open survivor:** `{ result: 'skipped', reason: 'survived <n> of <m> test files, then the time ended' }`. It keeps `tried`.
- **Coverage folder:** one empty folder for each test run, next to the tree, given as `--rw`. It is read once as regular files, never through a link, then deleted.

### Commands

| Command | New behavior |
|---|---|
| `mutate.mjs --select coverage\|all` | wins over `ZT_MUTATION_SELECT_MODE` |
| `mutate.mjs --rounds N` | wins over `ZT_MUTATION_ROUNDS_MAX`; another value: exit 2 |
| `mutate.mjs` with `coverage` | sweeps over all given test files, uses the short hang limit, and adds `coverage`, `noCoverage`, `sweep` and `rounds` to its JSON; `--baseline-from` is not used, and `baseline.reason` says why |
| `mutate.mjs` with `all` | the test choice, the 1 round and the JSON of today |
| `mutate.mjs` stopped by a signal | JSON with `interrupted: true`, exit code not 0 |
| `testprobe.mjs` stopped by a signal | verdict `stopped` for each file with a stopped run, `stopped: true`, no `--head-out` file, exit code not 0 |
| `tdd.mjs` `plan`, `red`, `green`, `final`, `verify` | when a test run was stopped: message `stopped by a signal: run <command> again`, exit code not 0, and the gate file and the cache of before stay as they are |
| `tdd.mjs green` | passes its own `--select` and `--rounds` to `mutate.mjs` |
| `tdd.mjs final` | `select: 'coverage'`, `hangLimit: 'baseline'`, 1.5 test runs for each core (rounded up), and reuse of survivors; the report names the mutants that hung and the test files with no coverage |

### Flags

| Flag | Values | Default |
|---|---|---|
| `PTDD_MUTATION_SELECT_MODE` | `coverage`, or `imports` (the rule of today in both gates) | `coverage` |
| `PTDD_MUTATION_ROUNDS_MAX` | a whole number from 1, for the group gate; the last gate has no time limit | `4` |
| `ZT_MUTATION_SELECT_MODE` | `coverage`, or `all` (the rule of today) | `coverage` |
| `ZT_MUTATION_ROUNDS_MAX` | a whole number from 1 | `4` |

- Another value, also `unlimited`, stops the tool with exit 2 and the fix.
- Inside paired-agent-tdd the `ZT_` flags of this table do not count.
- With `imports` or `all` there is one round.
- The select mode and the rounds are part of the key of the gate cache, so a result of one mode is never used for the other.

### How the parts connect

```mermaid
flowchart TD
  green[tdd.mjs green] -->|--select, --rounds| mutate[mutate.mjs]
  review[review, qa-sweep] -->|ZT flags| mutate
  final[tdd.mjs final] --> engine[runMutation]
  mutate --> engine
  engine --> runner[direct-run or sandbox-run]
  runner -->|coverage folder| engine
  runner -->|ended by a signal| stopped[stopped: nothing saved, exit not 0]
  engine --> open{time over, something open?}
  open -->|round left, last one brought something| engine
  open -->|no| out[killed, survived or skipped with a reason]
```

### Limits

- The time of the first test run is not part of the budget, as today.
- A test file whose coverage cannot be read is picked by its imports in the first pass. In `mutate.mjs` the sweep then covers it anyway.
- A program that ends its own test run with a signal looks like a failed test, as today. Only a signal to the runner or to the tool counts as a stop.
- A runner that is killed with SIGKILL counts as a timeout, as today.

## Consequences

Trade-offs we accepted:

- A1: more places to test; the review tool runs the changed tests once more, because the saved run of the first check holds no coverage
- A2: each user gets the new rule with the update
- A3: one more folder that untrusted code can write to
- A5: a little slower when there are survivors
- A5: the last check plants all survivors at once. Two edits that cancel each other out can both stay survivors, where `all` would catch them, as in ADR 0042. It costs a finding to look at, it never hides a bug
- A5: a survivor whose line no test ran gets one run of its own in `mutate.mjs`, so a review can cite it; that is one more test run for each such survivor
- A5: a test file that fails without the coverage variables proves nothing. When every given file does, the survivor still has no run, and its reason says so
- A5: a run of the last check that is neither a pass nor a kill (for example an exit that is not in `--kill-exits`) makes its survivor `inconclusive`, or `unverifiable` when the sandbox was missing. This holds in dev-workflow too
- A3: coverage of more than 32 MB in one document, or 256 MB for one test file, is not read: the record counts as `partial`. Hostile tests can still make the read take some seconds for each file, and a signal waits for it
- A6: a little more code and tests in paired-agent-tdd; the commands of `test-quality` take a stop signal too
- A6: a `final` that is stopped after its mutation run keeps the mutants of that run (`final.mutation.json`), because they are decided; the next run uses them again
- A6: a signal in the middle of a `test-quality` command can leave its folder, and those of the probes, in the scratch folder
- A8: the old rule does not run in full on PR #122
- A9: the pull request waits until you answer
- A10: in the worst case a group gate waits 3 minutes longer, and a review 30 minutes longer
- A10: the GREEN gate of a large group can pass the 180 s of silence that rule R1 of `tiering.md` names; `PTDD_MUTATION_ROUNDS_MAX=1` goes back to one round
- A11: each skill repeats a few lines of settings

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:dd9428425431af30 -->

- [ ] PickAll (happy, fail, edge): the last gate and the group gate of paired-agent-tdd, and mutate.mjs (reviews, qa-sweep), run a mutant only against the test files that ran its line, then check the survivors against the others (A1)
- [ ] Flags (happy, fail, edge): PTDD_MUTATION_SELECT_MODE takes coverage or imports and ZT_MUTATION_SELECT_MODE takes coverage or all, both default coverage; another value stops with exit 2 and the fix; inside paired-agent-tdd only its own flag counts (A2)
- [ ] OldRule (happy, fail, edge): the old value of each flag gives the test choice, the hang limit and the output of today (A2)
- [ ] BoxRecord (happy, fail, edge): in the sandbox each test file that writes coverage gives a record, Node and Python; the sandbox gets one empty temp folder for each test run, which is read once, with no link followed, and deleted (A3)
- [ ] NotDecided (happy, fail, edge): a survivor that was not checked against all its test files when the time ended is reported as skipped with the reason, never as survived, and the group gate stays shut (A4)
- [ ] Rounds (happy, fail, edge): when the time ends and something is undecided, a new round goes on with only that part; it stops when all is decided, when a round brought nothing new (no test run ended in it), or after the most rounds: PTDD_MUTATION_ROUNDS_MAX and ZT_MUTATION_ROUNDS_MAX, a whole number from 1, default 4; unlimited is refused; the old rule has one round, as today (A10)
- [ ] AllGiven (happy, fail, edge): in mutate.mjs the last check covers every usable test file that was given, also one that no import links to the changed file (A5)
- [ ] Stopped (happy, fail, edge): a test run that a signal stopped is reported as stopped in testprobe.mjs and in the gates of tdd.mjs: no head-run file, no gate result and no cache entry is written, and the exit code is not 0 (A6)
- [ ] LastGate (happy, fail, edge): with coverage the last gate stops a hanging mutant after 5 times the normal test time plus 10 s (at least 30 s, at most the timeout), starts 1.5 runs for each core, and a second run checks an old survivor only against new or changed test files (A7)
- [ ] Speed (happy): the last gate of paired-agent-tdd on PR #122 at c016007 takes 30 minutes or less on 4 cores (A8)
- [ ] SameFinds (happy): on a smaller commit the coverage rule misses 0 mutants that the old rule kills, with and without the sandbox (A8)
- [ ] Ci (happy): the CI of the pull request passes on Ubuntu and macOS (A8)

- feature flag: PTDD_MUTATION_SELECT_MODE=coverage|imports and ZT_MUTATION_SELECT_MODE=coverage|all, default coverage (A2)
- backward compat: the old value of each flag gives the rule of today; a stopped run is reported as stopped in both modes (A2)
- non-goals: other mutation engines (#53), the kill check (#138), saved results while the last gate runs (#170) (A8)
- verify env: [cloud] this container, with bubblewrap as the sandbox; [ci] the GitHub Actions run of the pull request on Ubuntu and macOS (A8)
- test tiers: unit, fuzz, integration, e2e (A8)
