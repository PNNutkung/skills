---
touches:
  - "skills/verify/**"
  - "rules/checks/test-time.mjs"
dod: verify-shared-run
---
# 43. verify starts a shared command once, and test files are timed in parallel

Date: 2026-12-25
Status: Accepted

## Context

### Why

- verify starts the command of **each DoD item**, so 16 items with one command start it 16 times.
- The quick checks time the changed test files **one at a time**.
- The user said on 2026-12-25 that other projects feel slow in the test and verify steps (issue #154).

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| starts of a command that 16 DoD items share, in one verify.mjs run | 16 | 1 | SharedRun, Trial |
| changed test files that the timing check runs at the same time on 4 cores | 1 | 4 | TimeTogether |

### If we do nothing

the verify time grows with the number of DoD items in every project that uses the plugin

### How we know

- O1 (starts of a command that 16 DoD items share, in one verify.mjs run): SharedRun, Trial in docs/verify/verify-shared-run.md
- O2 (changed test files that the timing check runs at the same time on 4 cores): TimeTogether in docs/verify/verify-shared-run.md

Quoted verbatim from the ticket and the specs this decision rests on:

(no ticket or spec quotes)

## Decision

### A8: verify: items that share one command

Context: source: Your message about other projects. Measured on a sample repo: 16 items with the same command start it 16 times, 53.5 s against 12.9 s for one run. In this repo 98 of 335 items repeat a command
Options considered (the agent's analysis when the question was asked):
- (A) run it once and judge each item on that output; its section says which items shared the run; items with a flag, a number baseline, an image or a speed target still run alone
  - pro: the time of one run, with the same evidence for each item
  - con: a flaky test is seen in one run, not in many
- (B) keep the runs, and warn the agent to write a narrower command for each item
  - pro: no change to how verify judges
  - con: the start time of the test tool still repeats for each item
Recommended: A, the repeats by accident are not a flaky test check, and A needs no change in your projects
Answer: A (run it once and judge each item on that output; its section says which items shared the run; items with a flag, a number baseline, an image or a speed target still run alone)
Trade-off accepted: a flaky test is seen in one run, not in many

### A9: verify after a new commit: keep old results?

Context: source: Open issue #82: each new commit makes every item run again (3 times on PR #81)
Options considered (the agent's analysis when the question was asked):
- (A) not now: run all items again, but each shared command once (Q8); leave #82 open
  - pro: each result is from the final code
  - con: a small commit still costs one full verify run
- (B) keep the result of an item when its files did not change
  - pro: a small commit runs only a few items
  - con: code cannot always see which files an item needs, so a broken item can look passed
Recommended: A, Q8 removes most of the repeats with no risk to quality, so we measure again before we take this risk
Answer: A (not now: run all items again, but each shared command once (Q8); leave #82 open)
Trade-off accepted: a small commit still costs one full verify run

### A10: Timing of changed test files

Context: source: The code runs the changed test files one at a time (rules/checks/test-time.mjs:131), after the code step and again after the review. I read this in the code and have not timed it yet
Options considered (the agent's analysis when the question was asked):
- (A) run them in parallel; a file that is near the limit or fails there runs again alone, and only the lone time can refuse
  - pro: running together only makes a file look slower, so no slow file is missed
  - con: tests that share a port or a database can fail and need the second run
- (B) leave it as it is
  - pro: no change
  - con: the time grows with each changed file
Recommended: A, the result of the check stays the same
Answer: A (run them in parallel; a file that is near the limit or fails there runs again alone, and only the lone time can refuse)
Trade-off accepted: tests that share a port or a database can fail and need the second run

### A11: Targets, and the cost if we do nothing

Context: source: The ticket rule (ADR 0012) needs a target that you agree with. The numbers of today are from 5 PRs and from the sample repo
Options considered (the agent's analysis when the question was asked):
- (A) answers before code: 3 to 5 today, 2 after; answers after a clean run: 2 to 4 today, 0 before the merge; 16 items with one command: 16 runs today, 1 after. Cost of doing nothing: about 5 hours of waiting for you in each PR
  - pro: each target is a count that code or the thread can show
  - con: a PR with new questions will miss the target of 2
- (B) one target only: total time from ask to merge, 12 hours today, 7 after
  - pro: it is what you feel
  - con: sleep and CI machines change it, so one PR proves little
Recommended: A, we can prove counts on this work itself
Answer: A (answers before code: 3 to 5 today, 2 after; answers after a clean run: 2 to 4 today, 0 before the merge; 16 items with one command: 16 runs today, 1 after. Cost of doing nothing: about 5 hours of waiting for you in each PR)
Trade-off accepted: a PR with new questions will miss the target of 2

### A12: Flags, old projects, tests and where we verify

Context: source: Every DoD needs these points, and your rules: `*_ENABLED` flags, always backward compatible
Options considered (the agent's analysis when the question was asked):
- (A) three flags, all on: `WORKFLOW_ONE_PAGE_ROUNDS_ENABLED`, `WORKFLOW_EARLY_MERGE_ENABLED`, `VERIFY_SHARED_RUN_ENABLED`; `false` gives the old way; old commands and open runs still work; unit, integration, e2e and fuzz tests; verify in the cloud and CI, with one real trial on a sample project. Not in this work: macOS CI, the mutation gate, a standing merge permission
  - pro: all your projects get faster after the plugin update
  - con: the way you are asked changes in all projects at once
- (B) the same, plus one real run in one of your other projects on your machine
  - pro: it proves the gain where you feel the slowness
  - con: you must connect your machine, and the work waits for that
- (C) the same as A, but the flags are off at first
  - pro: nothing changes until you turn it on
  - con: no project gets faster by itself
Recommended: A, no merge can happen without your approval line, so on by default is safe
Answer: A (three flags, all on: `WORKFLOW_ONE_PAGE_ROUNDS_ENABLED`, `WORKFLOW_EARLY_MERGE_ENABLED`, `VERIFY_SHARED_RUN_ENABLED`; `false` gives the old way; old commands and open runs still work; unit, integration, e2e and fuzz tests; verify in the cloud and CI, with one real trial on a sample project. Not in this work: macOS CI, the mutation gate, a standing merge permission)
Trade-off accepted: the way you are asked changes in all projects at once

### A13: May this pull request merge without asking you again?

Context: source: Your answers Q3 and Q4: the merge choice is asked early, on the plan page, for one pull request
Options considered (the agent's analysis when the question was asked):
- (A) merge when every condition is true and all CI jobs are green
  - pro: nothing unclean merges without you
  - con: a macOS job with no machine brings the question back to you
- (B) the same, but also when a job got no machine after 2 reruns and all other jobs are green
  - pro: no wait for a machine that does not come
  - con: the code can merge with no macOS result
- (C) ask me before the merge
  - pro: you see the final result first
  - con: the finished work waits for you
Recommended: A, this change starts processes, and macOS can behave differently there
Answer: B (the same, but also when a job got no machine after 2 reruns and all other jobs are green)
Trade-off accepted: the code can merge with no macOS result

### A14: Which time counts when a test file fails in its run alone too?

Context: source: review F1 of PR #156: a 9 s test, stopped at the cap, failed after 0.1 s the second time and passed the time check (rules/checks/test-time.mjs)
Options considered (the agent's analysis when the question was asked):
- (A) the longer of the two times counts
  - pro: a slow file cannot pass the check
  - con: a failing file can get the time it had beside the others
- (B) the last time always counts, as approved
  - pro: the plan stays as it is
  - con: some slow files pass on the machine and fail in CI
Recommended: A, the review repeated the wrong result with real runs
Answer: A (the longer of the two times counts)
Trade-off accepted: a failing file can get the time it had beside the others

## Interface

`verify.mjs run` groups the local items by their exact command and starts each group once. The timing check runs its files side by side.

```mermaid
flowchart LR
  plan["plan.json items"] --> share{"same command, and may share?"}
  share -->|yes| once["start the command once"]
  share -->|no| alone["start it for this item alone"]
  once --> judge["judge each item by its own rules"]
  alone --> judge
  judge --> file["one section per item in docs/verify"]
  tests["changed test files"] --> together["run side by side"]
  together -->|"fast and passed"| time["use this time"]
  together -->|"failed, stopped or slow"| again["time it again alone"]
  again --> time
```

### Shared runs: `skills/verify/shared.mjs` (new, pure)

| Export | Input | Output |
|---|---|---|
| `canShare(entry)` | a checked plan entry | `false` for an entry that is not a local `run`, or has `flag`, `image`, `perf` or `number.baseline`; else `true` |
| `runGroups(entries, on)` | the entries of this run, the flag value | a list of groups, in plan order; entries with the same `run` text and `canShare` are one group; `on = false`: each entry is its own group |

The `run` text is compared byte for byte. Two commands that differ by one space do not share.

### Command and file

| Where | Change |
|---|---|
| `verify.mjs run` | the JSON gets `shared: [{ "run": "<command>", "ids": ["AC1", "AC2"] }]` when a group has two or more items |
| `docs/verify/<slug>.md` | the section of each such item gets the line `shared: one run for AC1, AC2`, inside the hashed body |
| judging | not changed: exit, expect, number and preset of each item, on the output of its group |
| timeout | not changed: a shared command that is stopped fails each item of its group |

### Timing check: `timeFiles` in `rules/checks/test-time.mjs`

| Input | Rule |
|---|---|
| `files`, `cmd`, `cwd`, `env`, `caps` | as today |
| `jobs` (new, optional) | how many files run at the same time; default: the number of CPU cores the process may use |

It returns `[{ file, ms }]` in the order of `files`, as today. A file is timed again alone, after all others ended, when its command did not exit 0, was stopped, or took longer than the lowest level that is set (`CHECKS_TEST_FILE_WARN_SECONDS_MAX`, `CHECKS_TEST_FILE_SECONDS_MAX`). Only the last time of a file is returned. When that last run does not exit 0 either, the longer of the two times is returned: a run that fails at once on what the first run left behind says nothing about the time.

### Flag

| Flag | Values | Default | Error |
|---|---|---|---|
| `VERIFY_SHARED_RUN_ENABLED` | `true`, `false` | `true` | any other value: exit 2, and the message names the flag and the allowed values |

The timing check has no flag: its result keeps the same meaning.

## Consequences

Trade-offs we accepted:

- A8: a flaky test is seen in one run, not in many
- A9: a small commit still costs one full verify run
- A10: tests that share a port or a database can fail and need the second run
- A11: a PR with new questions will miss the target of 2
- A12: the way you are asked changes in all projects at once
- A13: the code can merge with no macOS result
- A14: a failing file can get the time it had beside the others

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:0126d7829b184673 -->

- [ ] SharedRun (happy, fail, edge): items with the exact same run command start it once in one verify.mjs run: 16 items, 1 start; also with --only (A8)
- [ ] SharedJudge (happy, fail, edge): each item is judged alone on the shared output, with its own expect, exit, number and preset: one failing item does not fail or pass another (A8)
- [ ] SharedAlone (happy, fail, edge): an item with a flag, a number baseline, an image or perf never shares a run (A8)
- [ ] SharedNote (happy, fail, edge): the section of an item names the other items of its run, inside the hashed body, and dev-workflow accepts the file as before (A8)
- [ ] FreshCode (happy, fail, edge): each verify.mjs run starts its commands again: no result is kept from an earlier run or commit (A9)
- [ ] TimeTogether (happy, fail, edge): the timing check runs the changed test files side by side, at most one per CPU core (A10)
- [ ] TimeAlone (happy, fail, edge): a file that failed, was stopped, or passed the lowest time level in the parallel run is timed again alone after it, and only that time is reported; when that run fails too, the longer of the two times is reported (A14)
- [ ] TimeSame (happy, fail, edge): a file that is over the limit alone is still refused, and a file under it alone is never refused (A10)
- [ ] SharedFlag (happy, fail, edge): VERIFY_SHARED_RUN_ENABLED is on by default; false gives one run per item as before; any other value stops with the fix (A12)
- [ ] OldPlans (happy, fail, edge): a plan.json and a verify file made by an older version work without a change (A12)
- [ ] Trial (happy, fail, edge): a real run on a sample project before and after shows the starts of the shared command (A12)
- [ ] Ci (happy, fail, edge): all CI jobs of the pull request are green (A12)

- feature flag: VERIFY_SHARED_RUN_ENABLED=true|false, default true (A12)
- backward compat: old commands, plans and open runs work as before; false gives the old way (A12)
- non-goals: results kept between commits (#82), the mutation gate, macOS CI (A12)
- verify env: [cloud] this container with a sample project; [ci] the GitHub Actions run of the pull request (A12)
- test tiers: unit, integration, e2e, fuzz (A12)
