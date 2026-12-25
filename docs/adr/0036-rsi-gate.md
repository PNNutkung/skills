---
touches:
  - "tools/exam/**"
  - ".github/workflows/exam-*.yml"
  - "docs/adr/**"
dod: rsi-gate
---
# 36. A gate and a budget for loop changes (RSI loop, PR 2)

Date: 2026-12-24
Status: Accepted

## Context

### Why

the exam gives a score, but no code turns the score into "pass" or "refuse", and all skills have 1.0, so no added text can prove that it helps

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| bad or useless changes that the gate refuses (saved real tables) | 0 of 10 (no gate) | 10 of 10 | Replay, Sender, Limits |
| real good changes that pass the gate (one add, one cut) | 0 of 2 | 2 of 2 | Trial, NewCase, CutPass |

### If we do nothing

an agent judges its own change, and nothing stops a bad, large or expensive change, so the user must check each number by hand

### How we know

- O1 (bad or useless changes that the gate refuses (saved real tables)): Replay, Sender, Limits in docs/verify/rsi-gate.md
- O2 (real good changes that pass the gate (one add, one cut)): Trial, NewCase, CutPass in docs/verify/rsi-gate.md

Quoted verbatim from the ticket and the specs this decision rests on:

(no ticket or spec quotes)

A18 replaces A3: the exam sees only SKILL.md and `rules/reply-style.md`, so the gate refuses a change of any other file. The cost question of A3 stays open until the exam has cases for the rules.

## Decision

### A1: How does a change prove that a skill is better?

Context: source: retro P3 of PR 1. All 14 skills score 1.0 in the baseline, so no score can go up, and no "add" change can pass today
Options considered (the agent's analysis when the question was asked):
- (A) first an exam PR adds a case that the skill fails today; then the skill PR must make that case pass
  - pro: the same idea as TDD: red first, then green
  - pro: the exam gets new cases from real problems
  - con: two PRs for each "add" change
- (B) accept an "add" change when the score stays the same
  - pro: one PR
  - con: nothing shows that the new text helps, so the skills grow with no proof
- (C) another model compares the old and the new answer and picks the better one
  - pro: can see a gain above 1.0
  - con: a judge model is not stable and costs more
Recommended: A, it gives a number, and it keeps your rule that a skill and its exam never change in the same PR
Answer: A (first an exam PR adds a case that the skill fails today; then the skill PR must make that case pass)
Trade-off accepted: two PRs for each "add" change

### A2: Which old score does the gate compare with?

Context: source: main changes every few days (PR #121 is open now), and the baseline holds the score of the text of 2026-12-23
Options considered (the agent's analysis when the question was asked):
- (A) use the baseline when the text of the skill on main is still the same; else run main again for that skill only
  - pro: cheap: about $2 for a skill that changed, $0 for the others
  - con: the gate needs one more step
- (B) run old and new every time
  - pro: simple
  - con: costs twice as much each time
- (C) always use the saved baseline
  - pro: cheapest
  - con: wrong as soon as main changes
Recommended: A, it is right in each case and pays only for text that changed
Answer: A (use the baseline when the text of the skill on main is still the same; else run main again for that skill only)
Trade-off accepted: the gate needs one more step

### A3: Which skills does the exam run when a rule changes?

Context: source: I counted the links today: reply-style.md is used by 14 skills, two other rules by 8 skills, and test-design.md by 3. One skill costs about $1.70
Options considered (the agent's analysis when the question was asked):
- (A) all skills that link to the rule; when that costs more than the $20 of a round, the gate refuses the round before it spends
  - pro: complete for each linked rule except one: the largest costs about $14
  - con: the loop cannot change reply-style.md (about $24) by itself; you must allow that round
- (B) a sample of 3 skills that link to the rule
  - pro: about $5 each time
  - con: damage in the other skills is not seen
Recommended: A, "no regression" is your rule, and a sample cannot prove it
Answer: A (all skills that link to the rule; when that costs more than the $20 of a round, the gate refuses the round before it spends)
Trade-off accepted: the loop cannot change reply-style.md (about $24) by itself; you must allow that round

### A4: When does a candidate see the hidden exam?

Context: source: a round has at most 3 candidates (your answer Q10 of PR 1), and each has a practice and a hidden score
Options considered (the agent's analysis when the question was asked):
- (A) all candidates take the practice exam; only the best one takes the hidden exam, one time
  - pro: the hidden exam is used less
  - pro: cheaper
  - con: when the best one fails the hidden exam, the round ends with no change
- (B) all candidates take both exams
  - pro: more chances to find a good one
  - con: one of 3 can pass by chance
Recommended: A, a round with no change is cheap, but a spoiled hidden exam must be written again
Answer: A (all candidates take the practice exam; only the best one takes the hidden exam, one time)
Trade-off accepted: when the best one fails the hidden exam, the round ends with no change

### A5: How does the result get into the pull request?

Context: source: your answer Q7 B of PR 1: the exam runs in a separate Claude session, so GitHub does not see the result by itself
Options considered (the agent's analysis when the question was asked):
- (A) the exam session posts the score table as a comment; a CI job with the code of main checks the commit and the hashes, calculates the verdict again and sets a check named exam-gate
  - pro: the rule is applied by code, not by an agent
  - pro: a new commit makes the result old at once
  - con: the numbers in the table still come from an agent session (you accepted this in Q7 B)
- (B) the exam session only writes the verdict as a comment
  - pro: no new workflow
  - con: nothing turns red when it is missing or old
Recommended: A, a missing or an old result must be visible to you before you merge
Answer: A (the exam session posts the score table as a comment; a CI job with the code of main checks the commit and the hashes, calculates the verdict again and sets a check named exam-gate)
Trade-off accepted: the numbers in the table still come from an agent session (you accepted this in Q7 B)

### A6: Which pull requests must pass the gate?

Context: source: normal work also changes skills (for example PR #121), and one exam run costs about $2 for each changed skill
Options considered (the agent's analysis when the question was asked):
- (A) a loop PR must pass; a normal PR that changes a skill shows "not examined" in yellow, and the exam runs only when you ask
  - pro: normal work is not slower
  - pro: you can see that the skill was not examined
  - con: a normal PR can still make a skill worse; the next round finds it
- (B) each PR that changes a skill or rule must pass
  - pro: nothing gets in with no exam
  - con: each PR needs an exam session, and the rule reply-style.md costs about $24
Recommended: A, the loop has no person who writes the change, so it needs the hard rule first; we can move to B later
Answer: A (a loop PR must pass; a normal PR that changes a skill shows "not examined" in yellow, and the exam runs only when you ask)
Trade-off accepted: a normal PR can still make a skill worse; the next round finds it

### A7: Which limits does the gate check, and which wait for PR 3?

Context: source: your guardrail 3 (rounds, tokens, diff size) and your answer Q10 of PR 1: 3 candidates, 1 PR, 1 file, 60 changed lines, $20 of exam
Options considered (the agent's analysis when the question was asked):
- (A) PR 2: files, lines, candidates and exam cost, kept in one file for each round; PR 3: tokens of the proposer, because the proposer does not exist yet
  - pro: each limit gets a real test
  - con: the token limit comes one PR later
- (B) all limits in PR 2, with a guess for the tokens
  - pro: all in one place now
  - con: we cannot measure tokens with no proposer, so the number is a guess
Recommended: A, a limit with no measured number is either too low or useless
Answer: A (PR 2: files, lines, candidates and exam cost, kept in one file for each round; PR 3: tokens of the proposer, because the proposer does not exist yet)
Trade-off accepted: the token limit comes one PR later

### A8: How does the cap on the total text work?

Context: source: your guardrail 4 and your answer Q11 of PR 1. Today the 14 SKILL.md files have 142 KB. All text of the skills together (with the extra .md files) has 327 KB
Options considered (the agent's analysis when the question was asked):
- (A) count all .md files of skills and rules; the cap starts at the size on the day of the merge; a loop PR over the cap is refused; a merged cut makes the cap lower
  - pro: each new rule needs a cut of the same size first, or in the same file
  - con: normal PRs still grow the text, and then you must raise the cap in an exam PR
- (B) only a warning; your merge is the approval
  - pro: no blocked PRs
  - con: a small growth each week is easy to accept, and that is how it grew before
Recommended: A, "add" and "cut" stay in balance with no work for you
Answer: A (count all .md files of skills and rules; the cap starts at the size on the day of the merge; a loop PR over the cap is refused; a merged cut makes the cap lower)
Trade-off accepted: normal PRs still grow the text, and then you must raise the cap in an exam PR

### A9: How do we roll back a change that was bad after the merge?

Context: source: your message: "if not better, roll back". The gate stops a bad change before the merge; this question is about after it
Options considered (the agent's analysis when the question was asked):
- (A) each round starts with an exam of the last merged loop change on main; when it is lower, the round opens a revert PR and does nothing else; you merge it
  - pro: a bad change lives for at most about a week
  - con: about $2 more for each round
- (B) only when you ask for a revert
  - pro: no extra cost
  - con: nobody looks after the merge
Recommended: A, $2 is small, and with B a bad change can stay for months
Answer: A (each round starts with an exam of the last merged loop change on main; when it is lower, the round opens a revert PR and does nothing else; you merge it)
Trade-off accepted: about $2 more for each round

### A10: Which result shows that PR 2 works?

Context: source: PR 1 left 5 real score tables of damaged skills and 5 of copies with no change; they cost nothing to use again
Options considered (the agent's analysis when the question was asked):
- (A) the gate refuses 5 of 5 damaged skills and 5 of 5 copies with no gain (from the saved tables); and one real trial PR of each kind passes: one "add" and one "cut" (about $10, not merged)
  - pro: shows both "refuse" and "pass" on real runs
  - con: costs about $10 (my estimate)
- (B) only the saved tables and the fake claude
  - pro: $0
  - con: no real change has ever passed the gate when PR 3 starts
Recommended: A, in PR 1 the real run found a fault that the tests did not find
Answer: A (the gate refuses 5 of 5 damaged skills and 5 of 5 copies with no gain (from the saved tables); and one real trial PR of each kind passes: one "add" and one "cut" (about $10, not merged))
Trade-off accepted: costs about $10 (my estimate)

### A11: Which rule files belong to the fingerprint of a skill?

Context: source: today I merged main (PR #121) into PR #122. The tool then said that all 14 scores are old, because the hash counts all rule files. PR #121 changed the SKILL.md of only 4 skills
Options considered (the agent's analysis when the question was asked):
- (A) the files of the skill, and only the rules that its SKILL.md links to
  - pro: fits your answer Q3 A: the same list of skills
  - con: a rule that is used with no link is not seen
- (B) all rule files, as today
  - pro: cannot miss a rule
  - con: one small rule edit makes all 14 scores old
Recommended: A, the agent reads a rule only when the skill links to it
Answer: A (the files of the skill, and only the rules that its SKILL.md links to)
Trade-off accepted: a rule that is used with no link is not seen

### A12: Which score comment does the gate accept?

Context: source: the repo is public, so anybody can write a comment on a PR. An exam can also run twice for the same text
Options considered (the agent's analysis when the question was asked):
- (A) only a comment from your account, and only the first complete result of a commit; a new try needs a new commit
  - pro: no "run it again until it is green"
  - con: a good change with bad luck needs a new commit and pays again
- (B) only a comment from your account; the newest result counts
  - pro: easy to correct a broken run
  - con: many tries make a lucky pass more likely
Recommended: A, a run that broke is "not complete" and does not count, so A still allows a repair
Answer: A (only a comment from your account, and only the first complete result of a commit; a new try needs a new commit)
Trade-off accepted: a good change with bad luck needs a new commit and pays again

### A13: May two loop pull requests be open at the same time?

Context: source: your answer Q10 of PR 1 allows 1 PR for each round, but does not say what happens when you did not merge the last one yet
Options considered (the agent's analysis when the question was asked):
- (A) no: a new round refuses to start while a loop PR is open, and names that PR
  - pro: one PR to read at a time
  - con: the loop waits for you
- (B) yes, when they change different files
  - pro: faster
  - con: two changes can be bad together, and no exam saw it
Recommended: A, the weekly round is slow on purpose, and you approve each PR
Answer: A (no: a new round refuses to start while a loop PR is open, and names that PR)
Trade-off accepted: the loop waits for you

### A14: Do the general conditions of PR 1 stay the same?

Context: source: your answers Q2, Q22 and Q23 of PR 1
Options considered (the agent's analysis when the question was asked):
- (A) the same: only for this repo, no flag, no change for plugin users; CI with a fake claude (unit, integration, e2e, fuzz) and one real run in the cloud; not in PR 2: proposer, signals, wiki, schedule, cut rounds, automatic merge
  - pro: nothing new to learn
  - con: the gate does not run by itself until PR 3
- (B) add the weekly schedule to PR 2
  - pro: runs by itself sooner
  - con: there is no proposer yet, so the round has nothing to examine
Recommended: A, the plan of 4 PRs stays small and easy to review
Answer: A (the same: only for this repo, no flag, no change for plugin users; CI with a fake claude (unit, integration, e2e, fuzz) and one real run in the cloud; not in PR 2: proposer, signals, wiki, schedule, cut rounds, automatic merge)
Trade-off accepted: the gate does not run by itself until PR 3

### A15: What happens if we do not build the gate?

Context: source: the DoD must name the cost of doing nothing, and only you can confirm it
Options considered (the agent's analysis when the question was asked):
- (A) an agent judges its own change: the exam gives a score, but nothing stops a bad, large or expensive change, so you must check each number by hand
  - pro: names the risk of your guardrails
  - con: has no number yet, because no loop PR exists
- (B) no clear cost
  - pro: short
  - con: then PR 2 has no reason
Recommended: A, PR 3 cannot start safely without it
Answer: A (an agent judges its own change: the exam gives a score, but nothing stops a bad, large or expensive change, so you must check each number by hand)
Trade-off accepted: has no number yet, because no loop PR exists

### A16: Do you approve the DoD of PR 2?

Context: source: I wrote the DoD (the list that says when the work is done) from your 10 answers and the recommended answers of Q11 to Q15. The link is in my message
Options considered (the agent's analysis when the question was asked):
- (A) yes; if I pick another answer in Q11 to Q15, change the DoD to fit
  - pro: the design can start now
  - con: a later change needs a new answer from you
- (B) no; I write what to change
  - pro: corrects the list early
  - con: one more round
Recommended: A, each item comes from one of your answers
Answer: A (yes; if I pick another answer in Q11 to Q15, change the DoD to fit)
Trade-off accepted: a later change needs a new answer from you

### A17: Where does the gate keep the memory of a round?

Context: source: your answer Q7 A: the cost and the candidates of a round are in one file. This is the design question of PR 2
Options considered (the agent's analysis when the question was asked):
- (A) in the private repo skills-exam, one commit for each step
  - pro: survives a lost container
  - pro: a session that proposes changes cannot open it
  - con: each step needs a push
- (B) in the local cache of the container
  - pro: less code
  - con: a new container forgets the cost and the use of the hidden exam
- (C) in a comment on the pull request
  - pro: you can read it there
  - con: there is no pull request yet while candidates are tried
Recommended: A, only A keeps the limits of cost and hidden exam when the container is lost
Answer: A (in the private repo skills-exam, one commit for each step)
Trade-off accepted: each step needs a push

### A18: What does the gate do with a file that the exam cannot see?

Context: source: I checked the exam again: the agent gets only the SKILL.md and reply-style.md. It cannot open the other rules or the extra .md files. So a change there always scores "same". The files that the exam sees have 146 KB of 384 KB
Options considered (the agent's analysis when the question was asked):
- (A) refuse it before the first model call. The loop may change only a SKILL.md for now; reply-style.md is visible but costs about $24, so it is over the limit
  - pro: no false pass
  - pro: less code in PR 2
  - con: rules and extra files are not improved by the loop yet; I open an issue for that
- (B) put the text of the linked rules into the exam now
  - pro: the loop can also change rules
  - con: no case tests a rule yet, so a cut of a rule still passes with no proof
  - con: a new baseline for all skills (about $24)
- (C) run the exam and accept "same"
  - pro: the loop may change all files
  - con: the score says nothing about these files
Recommended: A, a loop on the 14 SKILL.md files is a good first step, and B needs cases for the rules first
Answer: A (refuse it before the first model call. The loop may change only a SKILL.md for now; reply-style.md is visible but costs about $24, so it is over the limit)
Trade-off accepted: rules and extra files are not improved by the loop yet; I open an issue for that

### A19: How does a "cut" prove that a case tests the text it removes?

Context: source: your answer Q11 A of PR 1: "a rule with no case looks useless, so it may only be reported, not cut". Each skill has 5 cases, so most rules have no case
Options considered (the agent's analysis when the question was asked):
- (A) the pull request must name one practice case on main that tests the cut text; no name, no pass; the comment shows the name so you can judge it
  - pro: simple, and you see the proof
  - con: code cannot check that the case really fits the text; you look at it
- (B) equal scores are enough
  - pro: more cuts pass
  - con: a rule with no case disappears with no warning
Recommended: A, it puts your own rule from PR 1 into the gate
Answer: A (the pull request must name one practice case on main that tests the cut text; no name, no pass; the comment shows the name so you can judge it)
Trade-off accepted: code cannot check that the case really fits the text; you look at it

## Interface

PR 2 adds `tools/exam/gate.mjs` and one workflow. Nothing of it is in the plugin. The proposer of PR 3 only makes commits on a `loop/` branch; all commands below belong to the exam session, except `ci`.

```mermaid
flowchart LR
  cand["commit on a loop/ branch"] --> try["gate.mjs try: limits, then practice exam"]
  try --> final["gate.mjs final: hidden exam, once"]
  final --> post["gate.mjs post: comment on the pull request"]
  post --> ci["exam-gate.yml: gate.mjs ci, code of main"]
  ci --> status["check exam-gate: red, yellow or green"]
  start["gate.mjs start"] --> try
  start --> round[("skills-exam/rounds/N.json")]
  try --> round
  final --> round
```

**`node tools/exam/gate.mjs <command>`**: prints one JSON line. Exit 0 ok, 1 refused (`reasons` lists all of them), 2 a usage or settings error, 3 not complete (run the same command again).

| Command | What it does | Refused when |
|---|---|---|
| `start` | opens a round, or goes on with the open one. First it examines the last merged loop change on main, if no round did that yet. Lower: it makes the local branch `revert/loop-<pr>` with one revert commit and ends the round | a loop pull request is open (it is named); the round file is broken; the hidden folder has other changes or is behind its remote |
| `try --commit <sha> [--cut-case <skill>/<case>]` | checks file, lines and size; then runs the practice exam. Uses the baseline row when the text on main has the same hash, else first runs main for that skill | see Limits; a 4th candidate; the estimated cost is over the money that is left |
| `final --commit <sha>` | runs the hidden exam for one candidate of the round and prints the verdict; the practice runs of `try` are used again | another candidate already took the hidden exam; the practice result is not a pass |
| `post --pr <n>` | posts the result as a comment and ends the round | the head of the pull request is not the commit of `final` |
| `end` | ends the round with no pull request | no round is open |
| `ci --pr <n>` or `ci --all` | reads the pull request (or all open loop ones), calculates the verdict again and sets the check | never fails for a refused change: the check is the answer |

**Verdict** (`verdict.mjs`, pure): `judge({ change, before, after, limits, cap }) -> { ok, kind, reasons }`

| Case | Result |
|---|---|
| one skill is `lower` (rules of `compare`, ADR 0035) | refused |
| practice `higher` and hidden not lower | `add`, pass |
| all scores `same`, the text is smaller, and `cutCase` is a practice case of that skill on main | `cut`, pass |
| all else | refused, with the reason |

**Limits** of a loop pull request: it changes one `skills/<name>/SKILL.md`, and at most the version in `.claude-plugin/plugin.json`. Any other file is refused as "the exam cannot see this file" or "not part of a loop change". At most 60 changed lines in the SKILL.md (added plus removed), 3 candidates and $20 for each round.

**Cap**: `textCapBytes` counts all `.md` files under `skills/` and `rules/*.md`, without fixtures. Each merged loop change that made the text smaller lowers the cap to the size at that commit. A change over the cap is refused, unless it makes the text smaller. Only an exam pull request that edits `settings.json` can raise it.

**The check `exam-gate`** (commit status, set by `.github/workflows/exam-gate.yml`)

| Pull request | Check |
|---|---|
| from `loop/*`, no result for the newest commit | red: "no exam result for this commit" |
| from `loop/*`, with a result | green or red, with the first reason |
| other branch, changes `skills/**` or `rules/*.md` | yellow: "not examined" |
| other branch, no such change | no check |

The workflow starts on `workflow_run` of `test` (type `requested`, so at once when a pull request gets a commit), on `issue_comment`, and on a push to main (a change of main can make a result old). It does not use `pull_request_target`: since 2026-12-02 GitHub blocks that event in public repos ([changelog](https://blog.github.com/changelog/2026-11-02-pull_request_target-blocked-by-default-december-2/)). `workflow_run` also takes the workflow from main. A pull request that has a merge conflict, or that removes the `test` workflow, starts nothing: the check is then missing, never green. It takes its code from main, reads files of the pull request only as data, never runs them, and may write only commit statuses.

**Repair of `exam-lock.yml`** (PR 1): it used `pull_request_target`, so GitHub refused its first run (`startup_failure`) and the CI half of the lock never worked. It moves to `workflow_run` too and sets the commit status `exam-lock`, red or green. The hook half of the lock works.

**Comment**: a readable table, then one JSON block: `{version: 1, round, commit, candidates, spentUsd, cutCase, before, after}`; `before` and `after` are score tables of ADR 0035 with one skill. Hidden cases show only as totals. `ci` takes the oldest complete one for the newest commit, and only from the owner of the repo. It ignores other accounts, broken JSON, partial tables, damage tables and other commits. An edited result refuses the commit. `ci` calculates both hashes itself, and `before` must be equal to the baseline row when that row fits the text on main.

**Round file** `skills-exam/rounds/<n>.json`: `{version, id, state, spentUsd, reservedUsd, candidates, hiddenCommit, recheck}`; `state` is `open`, `posted`, `ended` or `reverted`. Each step is one commit and one push. Before a model call the estimated cost is written as `reservedUsd`; a lost container leaves it counted as spent. A push that the remote refuses means that another session works on the round: the command stops.

**Changes to existing files**

| File | Change |
|---|---|
| `table.mjs` | `hashSkill` counts the skill folder and only the rules that its SKILL.md links to; `buildTable` can make a practice-only table |
| `exam.mjs` | `run --practice-only true`; `baseline --run <folder>` also takes a run of one skill and replaces only that row, which then holds its own `commit` |
| `baseline.json` | hashes calculated again from the commit of the baseline; no score changes |
| `settings.json` | new keys `loop: {linesMax: 60, candidatesMax: 3, costMaxUsd: 20}` and `textCapBytes`; `locked` takes all `exam-*.yml` workflows |

**Before the merge** GitHub does not start the two workflows, because it takes them from main. So the two real trial pull requests are first judged with `gate.mjs ci --pr <n>` by hand. After the merge one more comment must start `exam-gate.yml` and give the same check, and a trial pull request that changes a skill and the exam together must get a red `exam-lock`; only then the item Trial is done.

**Not covered**: the agent uses the GitHub account of the user, so a false table from that account is not found. A deleted comment is not seen.

## Consequences

Trade-offs we accepted:

- A1: two PRs for each "add" change
- A2: the gate needs one more step
- A3: the loop cannot change reply-style.md (about $24) by itself; you must allow that round
- A4: when the best one fails the hidden exam, the round ends with no change
- A5: the numbers in the table still come from an agent session (you accepted this in Q7 B)
- A6: a normal PR can still make a skill worse; the next round finds it
- A7: the token limit comes one PR later
- A8: normal PRs still grow the text, and then you must raise the cap in an exam PR
- A9: about $2 more for each round
- A10: costs about $10 (my estimate)
- A11: a rule that is used with no link is not seen. Since 2026-12-25 the hash leaves out the other files of the skill folder too (scripts, reference files): the exam cannot read them, and 2 changed lines in them made a paid score old
- A12: a good change with bad luck needs a new commit and pays again
- A13: the loop waits for you
- A14: the gate does not run by itself until PR 3
- A15: has no number yet, because no loop PR exists
- A16: a later change needs a new answer from you
- A17: each step needs a push
- A18: rules and extra files are not improved by the loop yet; I open an issue for that
- A19: code cannot check that the case really fits the text; you look at it

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:df4ca71ba3d63f7b -->

- [ ] NewCase (happy, fail, edge): an "add" change passes only when a case that is already on main, and that the skill of main fails, now passes: the practice score is higher by more than the noise and one failed run, the hidden score is not lower, and no case that always passed fails (A1)
- [ ] CutPass (happy, fail, edge): a "cut" change passes only when no score is lower, the .md text is smaller, and the pull request names one practice case on main that tests the cut text; the comment shows that name; a change that is neither an add nor a cut is refused with the reason (A19)
- [ ] OneBase (happy, fail, edge): an exam pull request can renew the baseline of one skill and leaves the scores of the other skills as they are (A1)
- [ ] OldText (happy, fail, edge): the gate uses the baseline of a skill when its text on main has the same hash, and else asks for a run of main for that skill only (A2)
- [ ] Unseen (happy, fail, edge): a change of a file that the exam cannot see (a rule, an extra .md file, a script) is refused before the first model call, with the reason; a loop pull request may change only one SKILL.md and the plugin version (A18)
- [ ] LinkHash (happy, fail, edge): the hash of a skill counts its own files and only the rules that its SKILL.md links to; an edit of another rule does not make the score old (A11)
- [ ] HidOnce (happy, fail, edge): the candidates of a round run on the practice cases only; one candidate takes the hidden exam, one time, and a second hidden run in the same round is refused (A4)
- [ ] Post (happy, fail, edge): one command posts the score table as a comment on the pull request; it has totals only and no name or text of a hidden case (A5)
- [ ] Status (happy, fail, edge): a CI job with the code of main reads the comment, checks the commit and the hashes, calculates the verdict again and sets the check exam-gate; a new commit has no result until a new exam (A5)
- [ ] Sender (happy, fail, edge): a comment of another account, a partial table, a table of a damage, a table of another commit or a broken table never gives a pass (A12)
- [ ] FirstRun (happy, fail, edge): the first complete result of a commit counts; a later result of the same commit changes nothing (A12)
- [ ] LoopOnly (happy, fail, edge): a pull request from a loop/ branch needs a pass; a normal pull request that changes a skill or rule shows "not examined" in yellow; one that changes neither gets no mark (A6)
- [ ] Limits (happy, fail, edge): a loop pull request is refused over 1 skill or rule file, 60 changed lines or 3 candidates, and the round stops at $20 of exam cost; each refusal names the limit and the real number (A7)
- [ ] Ledger (happy, fail, edge): the cost, the candidates and the use of the hidden exam of a round are in one file in skills-exam, one commit a step, so a new container goes on where the round stopped and not at $0; a broken file stops the round (A17)
- [ ] Cap (happy, fail, edge): the gate counts all .md files of skills and rules; a loop pull request over the cap is refused; after a merged cut the cap is lower, and no command of the loop makes it higher (A8)
- [ ] Revert (happy, fail, edge): a round starts with an exam of the last merged loop change; when it is lower, the command prepares a revert branch with that one commit, and the round does nothing else; it never merges (A9)
- [ ] OneRound (happy, fail, edge): a round refuses to start while a loop pull request is open, and names it (A13)
- [ ] Replay (happy, fail, edge): with the saved real tables of PR 1 the gate refuses 5 of 5 damaged skills and 5 of 5 copies with no gain (A10)
- [ ] Trial (happy, fail, edge): one real "add" and one real "cut" pass the whole path in the cloud: exam, comment, CI check in green; both pull requests are closed and not merged (A10)
- [ ] NoShip (happy, fail, edge): the plugin gives users no new skill, hook or flag (A14)
- [ ] CiFree (happy, fail, edge): CI tests all of this with a fake claude program, and no CI job calls a model (A14)

- feature flag: none: a tool of this repo only, users never get it (A14)
- backward compat: no change for plugin users; the format of a saved exam table stays readable (A14)
- non-goals: proposer, signals and wiki (PR 3), weekly schedule (PR 3), cut rounds and refresh of the cases (PR 4), token limit of the proposer (PR 3), automatic merge (A14)
- verify env: [cloud] one real add and one real cut in the cloud container; [ci] CI green with the fake claude, and the exam-gate check on a real pull request (A14)
- test tiers: unit, integration, e2e, fuzz (A14)
