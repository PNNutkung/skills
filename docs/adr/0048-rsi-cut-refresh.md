---
touches:
  - "tools/improve/**"
  - "tools/exam/**"
  - "evals/**"
  - "docs/adr/**"
dod: rsi-cut-refresh
---
# 48. The loop also cuts text, and the exam gets new cases (RSI loop, PR 4b)

Date: 2026-12-26
Status: Accepted

## Context

### Why

The text of all skills and rules is over its cap, so the gate refuses every loop change that adds text, and nothing removes text. The cases of the exam never change

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| bytes over the text cap that start a cut round | nothing starts one | 1 byte over the cap | CutTurn |
| skills that get a new hidden case each month | 0 | 5 | RefreshPick, Real |

### If we do nothing

the text stays over the cap, so the loop cannot add anything, and the exam gets old

### How we know

- O1 (bytes over the text cap that start a cut round): CutTurn in docs/verify/rsi-cut-refresh.md
- O2 (skills that get a new hidden case each month): RefreshPick, Real in docs/verify/rsi-cut-refresh.md

## Decision

### A1: What goes into this pull request?

Context: source: your answers Q11 A and Q12 A of PR 1 decided cut rounds and a monthly refresh. Neither is in the code
Options considered (the agent's analysis when the question was asked):
- (A) both parts in one pull request
  - pro: one question page and one merge
  - con: a larger review
- (B) two pull requests, cut rounds first
  - pro: each one is small
  - con: one more page and one more merge for you
- (C) only cut rounds, no refresh
  - pro: least work
  - con: the loop can learn the old exam by heart
Recommended: A, the parts share code, and both are small
Answer: A (both parts in one pull request)
Trade-off accepted: a larger review

### A2: When does the loop do a cut round?

Context: source: the text of all skills and rules is 417,517 bytes. The cap is 409,808, so it is 7,709 over. The gate now refuses every change that adds text. Most of the growth comes from normal pull requests, not from the loop
Options considered (the agent's analysis when the question was asked):
- (A) every 3rd round, and also each time the text is over the cap
  - pro: fits the state of today: the next round is a cut
  - pro: a round that ended with no exam does not count
  - con: your problems wait until the text is under the cap
- (B) only every 3rd round, as decided in PR 1
  - pro: the simplest rule
  - con: 2 of 3 rounds fail while the text is over the cap
- (C) only when the text is over the cap
  - pro: no cut without a need
  - con: overlapping rules stay while there is room
Recommended: A, the text is over the cap today, so option B would waste money first
Answer: A (every 3rd round, and also each time the text is over the cap)
Trade-off accepted: your problems wait until the text is under the cap

### A3: Who picks what a cut round removes?

Context: source: the gate accepts a cut only when all scores stay the same and a practice case tests the cut text. A skill has about 5 cases, so many of its rules have no case
Options considered (the agent's analysis when the question was asked):
- (A) code picks the skill, the agent picks the text
  - pro: code takes the largest `SKILL.md` that had no cut since its last change
  - pro: a rule with no case is only listed, and the refresh can write a case for it
  - con: the largest file is not always the one with the most waste
- (B) the agent picks both
  - pro: it can see where rules overlap
  - con: it can take the easy skill each time
- (C) you name the skill each time
  - pro: full control
  - con: the round waits for you
Recommended: A, the choice cannot be gamed, and you still see the text before a merge
Answer: A (code picks the skill, the agent picks the text)
Trade-off accepted: the largest file is not always the one with the most waste

### A4: How small may a cut be?

Context: source: today the gate accepts a cut of 1 byte. One exam of a cut costs about $5
Options considered (the agent's analysis when the question was asked):
- (A) at least 5% of that `SKILL.md`
  - pro: about 800 bytes for the largest file
  - con: about 10 such cuts are needed to get under the cap
- (B) at least 10%
  - pro: half as many rounds
  - con: more risk that a useful rule goes, and that the exam fails
- (C) no minimum
  - pro: no new rule
  - con: a round can pay $5 for a few words
Recommended: A, small enough to be safe, large enough to pay for
Answer: A (at least 5% of that `SKILL.md`)
Trade-off accepted: about 10 such cuts are needed to get under the cap

### A5: How many skills get new cases each month?

Context: source: you decided in PR 1 that you approve each new case. In PR 4a, about $33 paid for the check of 82 cases, 10 rewrites and 8 new skill scores
Options considered (the agent's analysis when the question was asked):
- (A) 5 skills, about $15 a month
  - pro: 5 cases for you to read
  - pro: all 16 skills get a new case in about 3 months
  - con: a skill can wait 3 months
- (B) 3 skills, about $9 a month
  - pro: cheaper, less to read
  - con: all skills take about 5 months
- (C) 8 skills, about $24 a month
  - pro: all skills in 2 months
  - con: more money and more to read
Recommended: A, it is the low end of the 5 to 10 cases that you chose in PR 1
Answer: A (5 skills, about $15 a month)
Trade-off accepted: a skill can wait 3 months

### A6: Which skills does a refresh take first?

Context: source: the signals file of the retros holds the real problems of each skill. Today paired-agent-tdd has 26, definition-of-done 17, and 8 of 16 skills have none
Options considered (the agent's analysis when the question was asked):
- (A) the skill with the oldest cases first; with the same age, the one with more problems
  - pro: each skill gets its turn
  - pro: a case comes from a real problem, or from a rule with no case
  - con: a skill with many problems waits for its turn too
- (B) always the skills with the most problems
  - pro: the most useful cases first
  - con: a quiet skill never gets a new case
Recommended: A, today all cases have about the same age, so the skills with more problems come first anyway
Answer: A (the skill with the oldest cases first; with the same age, the one with more problems)
Trade-off accepted: a skill with many problems waits for its turn too

### A7: What happens when practice cases pile up?

Context: source: you decided in PR 1 that the oldest hidden case moves to the practice set. So each refresh adds 1 practice case to a skill, and one more case adds about $0.35 to each exam
Options considered (the agent's analysis when the question was asked):
- (A) at most 5; then the oldest one is removed
  - pro: a case of a problem that the loop solved always stays
  - pro: a removed case stays in git
  - con: an old mistake can come back unseen
- (B) no maximum
  - pro: nothing is lost
  - con: after a year an exam costs about 2 times as much
Recommended: A, the most useful old cases stay, and the cost has a limit
Answer: A (at most 5; then the oldest one is removed)
Trade-off accepted: an old mistake can come back unseen

### A8: Does the first refresh run in this pull request?

Context: source: you chose to repair the loose case `zero-trust-review/old-hazard` in this pull request. That needs exam money anyway. The scores of 5 skills are also for an old text
Options considered (the agent's analysis when the question was asked):
- (A) yes, with a limit of $25
  - pro: 5 new hidden cases, the loose case and 2 nearly weak cases repaired
  - pro: the 5 old scores are new again
  - con: up to $25, and 5 cases for you to approve
- (B) only repair the loose case, about $3
  - pro: cheap
  - con: the refresh has no real proof before January
  - con: the 5 old scores stay
- (C) no exam money now
  - pro: free
  - con: the loose case stays too
Recommended: A, 5 skills need a new score anyway, so one exam does 2 jobs
Answer: A (yes, with a limit of $25)
Trade-off accepted: up to $25, and 5 cases for you to approve

### A9: Does the frame stay the same as in PR 4a?

Context: source: the definition of done needs your word on the flag, old behavior, limits, tests, place of the check, and the cost of doing nothing
Options considered (the agent's analysis when the question was asked):
- (A) the same frame as PR 4a
  - pro: feature flag: none, a tool of this repo only
  - pro: old behavior: old commands and results stay valid, plugin users see no change
  - pro: tests: unit, e2e and fuzz with a fake claude in CI, and one real run in the cloud
  - pro: not in this pull request: a merge without you, a change of a skill or rule, the first real cut round
  - pro: if we do nothing: the text stays over the cap, the loop cannot add anything, and the exam gets old
  - con: the first real cut comes after the merge, with its own money question
- (B) change something, written in the note
  - pro: fits your wish
  - con: one more round of questions
Recommended: A, nothing in this work needs another frame
Answer: A (the same frame as PR 4a)
Trade-off accepted: the first real cut comes after the merge, with its own money question

### A10: How does the loop know that a refresh or a cut is due?

Context: source: this is the design question. The weekly task runs `improve.mjs next` each Monday, and next only knows problems. An agent that edits skills must never see a hidden case
Options considered (the agent's analysis when the question was asked):
- (A) `next` says the kind of the turn: refresh, cut or problem
  - pro: one weekly task, one question to you about money
  - pro: in the first run of a month the refresh comes first
  - con: in that week no skill gets better
- (B) own commands and a second task for the refresh each month
  - pro: both can happen in the same week
  - con: two tasks can meet: a refresh makes the score of an open round old
Recommended: A, only one thing runs at a time, so an exam is never paid two times
Answer: A (`next` says the kind of the turn: refresh, cut or problem)
Trade-off accepted: in that week no skill gets better

## Interface

The weekly task asks one command what to do. The command has 3 answers. All of it is for this repo only. `gate.mjs` and the exam commands of today do not change.

```mermaid
flowchart TD
  n["improve.mjs next"] -->|"under 5 skills refreshed this month"| r["refresh"]
  n -->|"over the cap, or 2 other rounds since the last cut"| c["cut"]
  n -->|"else"| p["problem"]
  r --> d["exam session writes 1 new case a skill"]
  d --> u["Nut approves each case"]
  u --> m["exam.mjs refresh moves the cases"]
  m --> x["bare, run, baseline"]
  c --> s["start, candidate, gate, report"]
  p --> s
  s --> g["Nut approves the merge"]
```

### Files

| File | Job |
|---|---|
| `tools/improve/turn.mjs` | new, pure: which kind of turn comes next, and for which skill |
| `tools/improve/improve.mjs` | `next` shows the turn; `start`, `candidate` and `report` know a cut round |
| `tools/exam/refresh.mjs` | new, pure: the month of a refresh, the oldest case, the case that goes |
| `tools/exam/exam.mjs` | new command `refresh` |
| `tools/exam/refresh.json` | new: the day of the last refresh of each skill; no case names |
| `tools/improve/weekly.md`, `tools/exam/README.md` | the steps for each kind |

### Commands

Each prints one JSON line. Exit 0 ok, 1 refused, 2 usage error.

| Command | Does | Refuses |
|---|---|---|
| `improve.mjs next [--skip refresh]` | as before, and `turn`: `{ kind: "refresh", why, skills }`, `{ kind: "cut", why, skill, bytes, bytesMax }`, `{ kind: "problem", why, skill, problem }`, or `null` | as before |
| `improve.mjs start [--skip refresh]` | opens the turn that `next` names; for a cut: `{ round, edit, bytesMax, cases }` | new: the turn is a refresh; a cut while the baseline row is of an old text |
| `improve.mjs candidate --commit SHA [--cut-case S/C]` | as before | new, in a cut round: a text over `bytesMax`; no `--cut-case`, or a case that main does not have |
| `improve.mjs report ... [--untested FILE]` | as before; `FILE` holds the rules with no case, one a line, at most 10 | new: `--untested` outside a cut round; private text |
| `exam.mjs refresh --hidden DIR --skill S --new FOLDER` | puts the new case into the hidden set, moves the oldest hidden case to `evals/S/`, removes the oldest practice case over 5, writes the day. Prints `{ skill, moved, removed, practice, hidden }` | a wrong skill; a case name or a prompt that exists; a case with a wrong format; private text in a case that becomes public; other changes in the hidden folder or in `evals/S/`. Then nothing changes |

### Rules

- `next` reads only `origin/main`. It needs no hidden folder and shows no hidden name.
- A round counts for the turn when it had an exam. A round that ended with `--stopped` does not count.
- `bytesMax` is 95% of the `SKILL.md` on main, rounded down.
- The page of a cut round has the name `cut-<skill>-<n>`, `turn: cut`, and `text`: the hash of the text on main after the round. A skill whose text of today is in such a page is not picked again. A page without `turn` is one of a problem.
- The age of a case is the day of the commit that added it. With the same age the name decides.
- A practice case never goes when a passed page has the same skill and the same case name. So a skill can have more than 5 cases.
- An answer "no" of Nut to a refresh holds for one week: use `--skip refresh`. The next Monday `next` names it again.

## Consequences

Trade-offs we accepted:

- A1: a larger review
- A2: your problems wait until the text is under the cap
- A3: the largest file is not always the one with the most waste
- A4: about 10 such cuts are needed to get under the cap
- A5: a skill can wait 3 months
- A6: a skill with many problems waits for its turn too
- A7: an old mistake can come back unseen
- A8: up to $25, and 5 cases for you to approve
- A9: the first real cut comes after the merge, with its own money question
- A10: in that week no skill gets better

Details from the review of the code:

- `text` of a cut page is the git id of the `SKILL.md` alone. An edit of a linked rule does not make a skill new for a cut.
- A cut round that did not pass saves the text that main had at its start: a text that main got during the round was not tried.
- `next` lowers the cap after a merged cut, as the gate does. It finds the cuts by their pages on main.
- A "no" of Nut to a cut or a problem is `report --stopped`. With no open round it puts the turn that `next` names aside. A refresh has no page.
- `refresh` also refuses a case that git would ignore at its new place, and a shallow clone.

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:5b18bbc4dacf78dd -->

- [ ] CutTurn (happy, fail, edge): next says that the turn is a cut when the text on main is over the cap, or when the last 2 rounds with an exam were not cuts; a round that ended with no exam does not count (A2)
- [ ] CutPick (happy, fail, edge): for a cut the code names the largest SKILL.md whose text of today had no cut round yet; with none left the turn is a problem again (A3)
- [ ] CutMin (happy, fail, edge): in a cut round candidate refuses, before any exam money, a text that is less than 5% smaller than the SKILL.md on main (A4)
- [ ] CutCase (happy, fail, edge): in a cut round candidate refuses a commit with no practice case on main named for the cut text (A3)
- [ ] CutPage (happy, fail, edge): the page of a cut round says that it was a cut and lists the rules that no case tests (A3)
- [ ] RefreshDue (happy, fail, edge): next says that the turn is a refresh while fewer than 5 skills had a refresh in this calendar month (UTC); the refresh comes before a cut and a problem (A10)
- [ ] RefreshPick (happy, fail, edge): the refresh names 5 skills: the oldest refresh first, then the skill with more real problems; for each skill it lists its problems and its rules with no case (A6)
- [ ] RefreshMove (happy, fail, edge): one command puts 1 approved new case into the hidden set, moves the oldest hidden case of that skill to the practice set, and saves the date (A7)
- [ ] PracticeMax (happy, fail, edge): a skill keeps at most 5 practice cases: the oldest one goes, but never a case of a problem that a passed round solved (A7)
- [ ] Secret (happy, fail, edge): the output and the files in this repo never show the name or the text of a case that is still hidden; next needs no hidden folder (A10)
- [ ] OneTurn (happy, fail, edge): start opens only the turn that next names, so 2 kinds never run at the same time; when Nut says no to a refresh, one flag goes on to the next kind (A10)
- [ ] Broken (happy, fail, edge): the refresh command changes nothing when a check fails: a wrong skill, a name or text that exists, private text, or a folder with other changes (A7)
- [ ] OldSame (happy, fail, edge): the fields of next, start, candidate and report of today stay, old pages stay readable, and the exam commands give the same output (A9)
- [ ] CiFree (happy, fail, edge): CI tests all of this with a fake claude or no model at all (A9)
- [ ] Docs (happy, fail, edge): the weekly task page and the exam README tell what to do for each kind of turn, with the money question to Nut first (A10)
- [ ] Real (happy, fail, edge): in the cloud, the exam session does the first refresh: 5 new hidden cases that Nut approved, 3 repaired practice cases, 0 weak cases, and no baseline row of an old text; it costs at most $25 (A8)

- feature flag: none: a tool of this repo only, users never get it (A9)
- backward compat: no change for plugin users; old commands and results stay valid (A9)
- non-goals: a merge without Nut, any change of a skill or a rule, the first real cut round, the data of real use (PR 5) (A9)
- verify env: [cloud] one real refresh; [ci] CI green with the fake claude (A9)
- test tiers: unit, integration, e2e, fuzz (A9)
