---
touches:
  - "tools/exam/**"
  - "evals/**"
  - "tools/improve/weekly.md"
  - ".github/workflows/test.yml"
  - "docs/adr/**"
dod: rsi-case-check
---
# 45. An exam case must fail with no skill (RSI loop, PR 4a)

Date: 2026-12-25
Status: Accepted

## Context

### Why

A practice case that also passes with no skill says nothing about the text of the skill, but it costs money in each exam. 16 of the first 42 cases were like that, and a person found them by hand

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| practice cases that pass with no skill | 4 known (1 run each, 42 cases at that time) | 0 of all practice cases (2 of 3 runs) | Real |
| new cases that are checked with no skill before they get a score | by hand | all, by a command | RowStop, CiStop |

### If we do nothing

the monthly refresh writes many new cases; without the check a part of them measures nothing, and the scores look better than the skills are

### How we know

- O1 (practice cases that pass with no skill): Real in docs/verify/rsi-case-check.md
- O2 (new cases that are checked with no skill before they get a score): RowStop, CiStop in docs/verify/rsi-case-check.md

Quoted verbatim from the ticket and the specs this decision rests on:

(no ticket or spec quotes)

## Decision

### A1: What goes into this pull request?

Context: source: your answer Q15 A of PR 1 put two things into PR 4: "cut rounds" (every 3rd round tries to remove a rule) and "refresh" (new cases each month). Ticket #124 adds the case check
Options considered (the agent's analysis when the question was asked):
- (A) two pull requests. PR 4a: the case check and the weak cases of today. PR 4b, right after it: cut rounds and the monthly refresh
  - pro: small, quick to review
  - pro: the refresh starts with a check that works
  - con: you answer two question pages
- (B) all three parts in one pull request
  - pro: one merge
  - con: large; PR 2 and PR 3 were split for the same reason
- (C) only the case check. No plan for cuts and refresh now
  - pro: the least work
  - con: your guardrails "also cut" and "refresh the set" stay open
Recommended: A, the check must exist before many new cases are written
Answer: A (two pull requests. PR 4a: the case check and the weak cases of today. PR 4b, right after it: cut rounds and the monthly refresh)
Trade-off accepted: you answer two question pages

### A2: When is a case too weak?

Context: source: each case runs 3 times. Many cases let the agent choose 1 of 4 words, so an agent with no skill is right by luck in about 1 of 4 runs
Options considered (the agent's analysis when the question was asked):
- (A) refuse when 2 or 3 of the 3 runs with no skill pass
  - pro: luck alone refuses a 4-word case in about 16% of the checks
  - pro: same idea as today: one run is no proof
  - con: a case that passes 1 of 3 times with no skill stays
- (B) refuse when 1 of the 3 runs passes
  - pro: the cleanest cases
  - con: luck refuses a 4-word case in about 58% of the checks, so we pay for many rewrites
- (C) refuse only when all 3 runs pass
  - pro: almost no refusal by luck
  - con: a case that passes 2 of 3 times with no skill stays, and it says little
Recommended: A, it is the middle, and it fits the rule of the exam that one run proves nothing
Answer: A (refuse when 2 or 3 of the 3 runs with no skill pass)
Trade-off accepted: a case that passes 1 of 3 times with no skill stays

### A3: Which cases do we check?

Context: source: today there are 50 practice cases and 32 hidden cases. One run with no skill cost $0.06 on average in my trial of 16 cases, so 3 runs are about $0.18 a case
Options considered (the agent's analysis when the question was asked):
- (A) all 82 cases one time, about $15. After that only new or changed cases. The result is saved. For a hidden case only a count for each skill is shown
  - pro: the whole exam is clean
  - pro: later a new case costs about $0.18
  - con: $15 now
- (B) only the 50 practice cases, about $9
  - pro: cheaper
  - con: the hidden set is the last judge, and a weak case can hide there
- (C) only cases that are new from now on
  - pro: costs nothing now
  - con: the 4 known weak cases stay in each exam
Recommended: A, the price is paid one time, and the hidden set is the most important one
Answer: A (all 82 cases one time, about $15. After that only new or changed cases. The result is saved. For a hidden case only a count for each skill is shown)
Trade-off accepted: $15 now

### A4: What do we do with the weak cases of today?

Context: source: the ticket names 4: `ai-code-delivery/leaf-depth`, `qa-sweep/mode-order`, `retro/repeat-finding`, `test-quality/other-language`. Each was seen in 1 run only. The full check can find more
Options considered (the agent's analysis when the question was asked):
- (A) the exam session rewrites them now, after the full check. You approve changed hidden cases on the private page, as before. Limit: $30 for the check, the rewrites and the new scores together
  - pro: the exam is clean when the refresh starts
  - pro: the writer is not the session that changes skills
  - con: the most money now: about $25 is my estimate
- (B) only list them. The monthly refresh replaces them
  - pro: saves about $10 now
  - con: the target of the ticket is not met in this pull request
- (C) delete them, no new ones
  - pro: no writing
  - con: the exam needs 3 practice cases for each skill, so `check` turns red
Recommended: A, the refresh of PR 4b then adds to a good set, not to a doubtful one
Answer: A (the exam session rewrites them now, after the full check. You approve changed hidden cases on the private page, as before. Limit: $30 for the check, the rewrites and the new scores together)
Trade-off accepted: the most money now: about $25 is my estimate

### A5: Where is a weak case stopped?

Context: source: today only a sentence in `tools/exam/README.md` asks for the check. In PR #122, 16 of the first 42 cases were weak, and a person found them by hand
Options considered (the agent's analysis when the question was asked):
- (A) at two places. The tool writes no new score for a skill while one of its cases has no result or is weak. And CI is red when a practice case on the branch has no good result
  - pro: works also when an agent forgets the tool
  - pro: CI reads a file, so it costs no money
  - con: CI cannot see hidden cases; for them only the tool refuses
- (B) only the tool refuses
  - pro: less code
  - con: a case can be merged with no score and no check
- (C) only a warning
  - pro: never blocks work
  - con: close to the sentence of today
Recommended: A, this problem came back in 16 of 42 cases with a sentence only
Answer: A (at two places. The tool writes no new score for a skill while one of its cases has no result or is weak. And CI is red when a practice case on the branch has no good result)
Trade-off accepted: CI cannot see hidden cases; for them only the tool refuses

### A6: When is a saved result too old?

Context: source: a newer model can know more by itself. For ticket #102 the model of today was right in 9 of 9 runs with no skill
Options considered (the agent's analysis when the question was asked):
- (A) when the text of the case changes, or when the exam gets another model
  - pro: another model needs new scores of all skills in any case, so it is done in the same step
  - con: about $15 more for each change of model
- (B) only when the text of the case changes
  - pro: the cheapest
  - con: after a change of model we do not see cases that became weak
- (C) also with each new version of Claude Code (2.1 to 2.2)
  - pro: the most careful
  - con: pays $15 for a change that rarely changes the answer
Recommended: A, the model decides what an agent knows with no skill
Answer: A (when the text of the case changes, or when the exam gets another model)
Trade-off accepted: about $15 more for each change of model

### A7: Same frame as the earlier pull requests?

Context: source: the DoD needs your word on the flag, old behavior, tests, places to verify, limits of the work, and the cost of doing nothing
Options considered (the agent's analysis when the question was asked):
- (A) the same: a tool of this repo only, no flag, no change for plugin users. The commands of today keep their output and old results stay valid. Tests in CI with a fake claude (unit, e2e, fuzz), and one real check of all cases in the cloud. Not in this pull request: cut rounds, monthly refresh, automatic merge, changes of a skill. If we do nothing: weak cases cost money in each exam and hide what a skill really adds
  - pro: known and already proven
  - con: if you choose Q1 B, the two parts move into this pull request
- (B) change something, written in the note
  - pro: fits your wish exactly
  - con: one more round
Recommended: A, nothing in this work needs another frame
Answer: A (the same: a tool of this repo only, no flag, no change for plugin users. The commands of today keep their output and old results stay valid. Tests in CI with a fake claude (unit, e2e, fuzz), and one real check of all cases in the cloud. Not in this pull request: cut rounds, monthly refresh, automatic merge, changes of a skill. If we do nothing: weak cases cost money in each exam and hide what a skill really adds)
Trade-off accepted: if you choose Q1 B, the two parts move into this pull request

### A8: How does the check run a case with no skill?

Context: source: this is the design question. I tried it for real on 2 cases with an empty plugin: the known weak case passed, the good case failed, and one run cost $0.07
Options considered (the agent's analysis when the question was asked):
- (A) its own command, `exam.mjs bare`: it runs only the side with no skill, with an empty plugin, and keeps the result in its own file
  - pro: about $0.21 for a new case
  - pro: the exam run that the gate trusts does not change
  - con: one more command to know; the refusal in the tool and in CI reminds the agent
- (B) inside `exam.mjs run`: a case with no result yet also runs with no skill in the same exam
  - pro: nothing new to remember
  - con: the first check of all cases needs a full exam: about $24 more
  - con: changes the code that makes the scores
Recommended: A, cheaper, and the code of the scores stays as it is
Answer: A (its own command, `exam.mjs bare`: it runs only the side with no skill, with an empty plugin, and keeps the result in its own file)
Trade-off accepted: one more command to know; the refusal in the tool and in CI reminds the agent

### A9: Do you approve the DoD of PR 4a?

Context: source: I wrote it from your answers Q1 to Q7. The link is in my message
Options considered (the agent's analysis when the question was asked):
- (A) yes
  - pro: the design can be locked now
  - con: a later change needs a new answer from you
- (B) no; the note says what to change
  - pro: corrects the list early
  - con: one more round
Recommended: A, each item comes from one of your answers
Answer: A (yes)
Trade-off accepted: a later change needs a new answer from you

## Interface

PR 4a adds one command that runs each exam case with no skill, and two places that stop a case that passes without it. All of it is for this repo only. `run`, `save`, `compare` and `gate.mjs` do not change.

```mermaid
flowchart TD
  c["new or changed case"] --> b["exam.mjs bare: 3 runs, empty plugin"]
  b -->|"0 or 1 passed"| g["good: a line in bare.json"]
  b -->|"2 or 3 passed"| w["weak: also a line in bare.json"]
  b -->|"the run broke"| m["no line: run the command again"]
  g --> row["exam.mjs baseline writes the score"]
  w --> stop["baseline refuses, CI is red"]
  m --> stop
  stop --> n["the exam session writes the case again"]
  n --> b
```

### Files

| File | Job |
|---|---|
| `tools/exam/bare.mjs` | pure: is a case weak, is its result still true, the counts for each skill |
| `tools/exam/exam.mjs` | new commands `bare` and `bare-check`; `baseline` asks for good cases |
| `tools/exam/bare.json` | results of the practice cases, and only counts of the hidden ones |
| `skills-exam/bare.json` (private repo) | results of the hidden cases |
| `.github/workflows/test.yml` | runs `bare-check` |

### One result

`practice["<skill>/<case>"]` = `{ hash, model, runs, passed }`. `hidden["<skill>"]` = `{ hash, model, cases, weak }`.

- `hash` covers all files of the case. `model` is the one of `settings.json`.
- A result is true only while both are the same. Another version of Claude Code does not make it old.
- Weak: `passed` is more than half of `runs`.

### Commands

Each prints one JSON line. Exit 0 ok, 1 refused, 2 usage error, 3 not complete.

| Command | Does | Refuses |
|---|---|---|
| `exam.mjs bare --hidden DIR [--skill S] [--cost-max USD]` | checks each case that has no true result, writes both files after each skill, and commits the one of the private repo. Prints `{ ran, weak, missing, spentUsd, reason }`; `weak` and `missing` name practice cases, and give a number for each skill for hidden ones | exit 1: a weak case. Exit 3: a case with no result (a broken run, the cost limit, the usage limit, another exam run is open). Before any model call: a case that has only the grader "the skill was used" |
| `exam.mjs bare-check` | the CI check of the practice cases; calls no model | exit 1: a case that is weak, not checked, or changed after its check |
| `exam.mjs baseline --run DIR` | as before | new: a skill of the run with a weak or not checked case, practice or hidden |

### Rules

- A case with a true result never runs again. So a weak case gets no second try: its text must change.
- The empty plugin has no skill, so the grader for `tool: Skill` is left out of the copy. All other graders count.
- A run that is out of turns counts as failed, as in `run`.
- `bare` uses the lock of `run`: only one of them runs at a time.
- Only the exam session runs `bare`. The files are locked by `exam-guard` and `exam-lock` like the cases.

## Consequences

Trade-offs we accepted:

- A1: you answer two question pages
- A2: a case that passes 1 of 3 times with no skill stays
- A3: $15 now
- A4: the most money now: about $25 is my estimate
- A5: CI cannot see hidden cases; for them only the tool refuses
- A6: about $15 more for each change of model
- A7: if you choose Q1 B, the two parts move into this pull request
- A8: one more command to know; the refusal in the tool and in CI reminds the agent
- A9: a later change needs a new answer from you

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:a2892b5b33d991e0 -->

- [ ] BareRun (happy, fail, edge): one command runs the cases 3 times each with no skill and writes for each case how many runs passed (A3)
- [ ] Weak (happy, fail, edge): a case with 2 or 3 passed runs is weak and the command names it and exits with 1; with 0 or 1 it is good (A2)
- [ ] Broken (happy, fail, edge): a run that breaks (a crash, a timeout, the usage limit) gives no result: the case stays unchecked, and the same command later does only what is missing (A2)
- [ ] UsedOnly (happy, fail, edge): the grader "the skill was used" does not count with no skill; a case that has only this grader is refused before any model call (A2)
- [ ] Once (happy, fail, edge): a checked case is not run again, so a weak case cannot get a second try; it is checked again only when its files or the model of the exam change (A6)
- [ ] Hidden (happy, fail, edge): for hidden cases the output and the files in this repo show only counts for each skill; names and results stay in the private repo (A3)
- [ ] Budget (happy, fail, edge): the command stops at its cost limit and keeps the results it has; two exam commands never run at the same time (A3)
- [ ] RowStop (happy, fail, edge): exam.mjs baseline writes no new row for a skill while one of its practice or hidden cases is weak or not checked, and says for which skill (A5)
- [ ] CiStop (happy, fail, edge): CI is red when a practice case of the branch is weak, not checked, or changed after its check; it calls no model (A5)
- [ ] OldSame (happy, fail, edge): open, close, check, run, save, compare and the gate give the same output as before, and the baseline and rounds of today can still be read (A7)
- [ ] CiFree (happy, fail, edge): CI tests all of this with a fake claude program (A7)
- [ ] Docs (happy, fail, edge): the exam README tells the exam session to check a new case with the command; the page of the weekly task says that it is on and has its text of today (A5)
- [ ] Real (happy, fail, edge): in the cloud, the exam session checks all practice and hidden cases for real and rewrites the weak ones; at the end 0 are weak; all of it costs at most $30 (A4)

- feature flag: none: a tool of this repo only, users never get it (A7)
- backward compat: no change for plugin users; the commands of today keep their output, and the baseline and rounds stay readable (A7)
- non-goals: cut rounds (PR 4b), the monthly refresh of the cases (PR 4b), automatic merge, any change of a skill or a rule (A7)
- verify env: [cloud] one real check of all cases; [ci] CI green with the fake claude (A7)
- test tiers: unit, integration, e2e, fuzz (A7)
