---
touches:
  - "tools/improve/**"
  - ".claude/skills/improve/**"
  - "docs/retro/signals.jsonl"
  - ".github/workflows/test.yml"
  - "docs/adr/**"
dod: rsi-propose
---
# 40. Signals and a proposer (RSI loop, PR 3b)

Date: 2026-12-24
Status: Accepted

## Context

### Why

the exam and the gate can judge a change, but nothing finds a problem or proposes a change: 141 of 148 retro findings have no text in the repo

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| findings of new retros that have their text in the repo | 7 of 148 (all old retros) | 100 % | SigAdd, SigCheck |
| bad signals that a real proposer refuses (seen once, needs code, already tried) | not possible: no proposer | 3 of 3 | Refuse3 |

### If we do nothing

retro findings stay lost, and each skill change still has no number that shows if it helped

### How we know

- O1 (findings of new retros that have their text in the repo): SigAdd, SigCheck in docs/verify/rsi-propose.md
- O2 (bad signals that a real proposer refuses (seen once, needs code, already tried)): Refuse3 in docs/verify/rsi-propose.md

Quoted verbatim from the ticket and the specs this decision rests on:

(no ticket or spec quotes)

## Decision

### A1: Where do we keep the signals?

Context: source: docs/retro/log.md on main: 34 retros gave 148 findings, but the log keeps only the numbers. Only 7 of them have text in the repo (rule-hits.json has 17 lines, but 10 were written by hand as a start). The other texts were in containers that are gone or in our project files
Options considered (the agent's analysis when the question was asked):
- (A) a file in this repo: one line for each finding, with the skill, a short text and a link to the proof. A CI check turns red when a new retro row has no line in this file
  - pro: nobody can forget it
  - pro: has a history and can be reverted
  - con: the repo is public, so a check must refuse private text
- (B) one GitHub issue for each finding
  - pro: you see them in a list that you know
  - con: about 4 new issues for each retro; 49 are open today
- (C) the project memory
  - pro: private
  - con: no review and no history
Recommended: A, only A stops the loss of findings by itself
Answer: A (a file in this repo: one line for each finding, with the skill, a short text and a link to the proof. A CI check turns red when a new retro row has no line in this file)
Trade-off accepted: the repo is public, so a check must refuse private text

### A2: Which signal does the proposer take first?

Context: source: your guardrail: overlapping rules can make a skill worse. A rule for a problem that happened once is a common way to grow
Options considered (the agent's analysis when the question was asked):
- (A) a problem counts when it happened in 2 different PRs, or when you corrected it yourself one time. The most frequent one goes first. A problem that a round already tried comes back only with new proof
  - pro: your own correction has the most weight
  - pro: few rules for rare problems
  - con: some weeks have no signal, and then no round
- (B) each finding counts after one time
  - pro: more rounds
  - con: the skills grow with rules for rare problems
- (C) you choose from a list each week
  - pro: full control
  - con: the loop stops when you are away
Recommended: A, it fits your guardrail against growth
Answer: A (a problem counts when it happened in 2 different PRs, or when you corrected it yourself one time. The most frequent one goes first. A problem that a round already tried comes back only with new proof)
Trade-off accepted: some weeks have no signal, and then no round

### A3: Who writes the test case that the skill fails?

Context: source: your answer Q1 A of PR 2: first a case that the skill fails, then the change that makes it pass. And your guardrail: an agent never edits its own exam
Options considered (the agent's analysis when the question was asked):
- (A) the exam session writes the case from the signal and opens an exam PR. You merge it. Then the proposer starts
  - pro: keeps your guardrail
  - con: you merge 2 small PRs for one "add"
- (B) the proposer writes the case in its own PR, and you check it
  - pro: one session less for this step
  - con: the same agent writes the question and the answer
Recommended: A, B breaks your first guardrail in practice
Answer: A (the exam session writes the case from the signal and opens an exam PR. You merge it. Then the proposer starts)
Trade-off accepted: you merge 2 small PRs for one "add"

### A4: What starts a round each week?

Context: source: your answer Q9 A of PR 1: weekly, and also when you ask
Options considered (the agent's analysis when the question was asked):
- (A) a scheduled task of Claude, each Monday 08:49 in the morning, Thai time. It starts the proposer session. With no signal it ends with no message to you
  - pro: no API key
  - pro: you can stop it in the project settings
  - con: uses your Claude plan
- (B) a timer in GitHub Actions that opens an issue as a reminder
  - pro: visible in the repo
  - con: a person must still start the round
- (C) build it, but turn the timer on only after 2 good rounds that you start by hand
  - pro: no surprise in the first weeks
  - con: the loop does not run by itself yet
Recommended: C, no real round has run yet, so see two results first. Then A with one word from you
Answer: C (build it, but turn the timer on only after 2 good rounds that you start by hand)
Trade-off accepted: the loop does not run by itself yet

### A5: How do we test a change of the proposer itself?

Context: source: your answer Q1 A of PR 1: the loop may also change the proposer and retro. Retro already has exam cases. The proposer has none, and the gate accepts only files in skills/
Options considered (the agent's analysis when the question was asked):
- (A) the same exam: 3 practice and 2 hidden cases for the proposer, for example "which signal comes first?" and "add, cut or do nothing?". The gate accepts its file too
  - pro: one rule for all
  - pro: recursive from the first day, as you asked
  - con: a small exam does not show if its real proposals get better
  - con: about $2 for its first scores
- (B) count the rounds: how many of its proposals passed the gate
  - pro: measures the real goal
  - con: needs months to have enough rounds
- (C) the loop may not change the proposer; only you and a normal PR
  - pro: safest
  - con: not recursive
Recommended: A, it gives a number now. The rounds are recorded too, so B can be added later
Answer: A (the same exam: 3 practice and 2 hidden cases for the proposer, for example "which signal comes first?" and "add, cut or do nothing?". The gate accepts its file too)
Trade-off accepted: a small exam does not show if its real proposals get better; about $2 for its first scores

### A6: Where does the result of a round go?

Context: source: your answer Q13 A of PR 1: one wiki page for each experiment. But the gate of PR 2 refuses a loop PR that has any other file, and a failed round has no PR at all
Options considered (the agent's analysis when the question was asked):
- (A) one round = one PR for you. A good round: the loop PR also has its wiki page. A failed round: a small PR with only the page
  - pro: the change and its result stay together
  - con: a small change of the gate: it must accept this one page
- (B) always a second PR with the page
  - pro: the gate stays as it is
  - con: one more PR for you each week
- (C) a comment on one GitHub issue, no wiki page
  - pro: no merge
  - con: no review, and the wiki does not know the experiments
Recommended: A, fewer PRs for you, and nothing is lost
Answer: A (one round = one PR for you. A good round: the loop PR also has its wiki page. A failed round: a small PR with only the page)
Trade-off accepted: a small change of the gate: it must accept this one page

### A7: What happens with a problem that needs code, not text?

Context: source: the gate accepts only a SKILL.md. I read the titles of the open issues: most of them ask for a change of code
Options considered (the agent's analysis when the question was asked):
- (A) the proposer marks it "needs code" and puts it in the round report. You decide if it becomes an issue
  - pro: no pile of new issues
  - con: you must read one line more
- (B) the proposer opens an issue by itself
  - pro: nothing waits for you
  - con: many issues with no order
Recommended: A, you keep control of the backlog
Answer: A (the proposer marks it "needs code" and puts it in the round report. You decide if it becomes an issue)
Trade-off accepted: you must read one line more

### A8: What is the token limit of the proposer?

Context: source: your guardrail 3 asks for a token limit. PR 2 limits only the exam ($20). The retro log shows 6.3 million tokens for the smallest work and 72 million on average (these counts include text that is read again from the cache)
Options considered (the agent's analysis when the question was asked):
- (A) 10 million tokens for a round; then it stops and writes the report
  - pro: above the smallest real work, far below the average
  - con: the number is my estimate; we correct it after 2 rounds
- (B) 30 million tokens
  - pro: almost never stops too early
  - con: three times the cost in a bad round
- (C) no token limit; only 3 candidates and $20
  - pro: no new code
  - con: does not meet your guardrail
Recommended: A, a round changes at most 60 lines, so it is small work
Answer: A (10 million tokens for a round; then it stops and writes the report)
Trade-off accepted: the number is my estimate; we correct it after 2 rounds

### A9: Which real problem do we use for the first round?

Context: source: two open issues ask for one more question in the grill of definition-of-done: #102 (what if a later write fails) and #92 (how can an agent fake the proof). Both need only text in SKILL.md
Options considered (the agent's analysis when the question was asked):
- (A) #102, at most $20 (I expect $3 to $8). A pass becomes a real PR that you may merge
  - pro: the text is short and the issue has a clear target
  - pro: closes a real issue
  - con: it can fail; then the first round ends with only a report
- (B) let the proposer choose freely from all signals
  - pro: tests the choice too
  - con: the first choice may be hard to prove, and then we do not know which part failed
Recommended: A, one unknown at a time. The choice is tested with saved signals
Answer: A (#102, at most $20 (I expect $3 to $8). A pass becomes a real PR that you may merge)
Trade-off accepted: it can fail; then the first round ends with only a report

### A10: Which result tells us that PR 3 is done?

Context: source: today: 7 of 148 findings have text in the repo; 0 skill changes have a score before and after; 0 rounds ran
Options considered (the agent's analysis when the question was asked):
- (A) new retros with text of each finding in the repo: 100 % (CI refuses the rest). One full real round with a score before and after and a report, pass or fail. The proposer refuses 3 of 3 bad signals (happened once, needs code, already tried)
  - pro: does not push the loop to pass something by force
  - con: does not promise a better skill yet
- (B) A, and the real round must pass the gate
  - pro: a real better skill at the end
  - con: PR 3 can wait a long time for one lucky round
Recommended: A, an honest "refused" also shows that the loop works
Answer: A (new retros with text of each finding in the repo: 100 % (CI refuses the rest). One full real round with a score before and after and a report, pass or fail. The proposer refuses 3 of 3 bad signals (happened once, needs code, already tried))
Trade-off accepted: does not promise a better skill yet

### A11: How do we split the work?

Context: source: your lock: one PR never changes a skill and its exam together. Q5 A and Q6 A need a small change of the gate, which is on the exam side
Options considered (the agent's analysis when the question was asked):
- (A) PR 3a: the gate accepts the proposer file and the wiki page. PR 3b: signals and the proposer. Then the cases of the proposer and the first round
  - pro: the gate change gets its own review
  - con: 2 merges from you
- (B) one PR for all
  - pro: one merge
  - con: the gate changes together with the thing that it judges
Recommended: A, the gate must not change in the same PR as the proposer
Answer: A (PR 3a: the gate accepts the proposer file and the wiki page. PR 3b: signals and the proposer. Then the cases of the proposer and the first round)
Trade-off accepted: 2 merges from you

### A12: Do the general limits of PR 2 stay the same?

Context: source: your answer Q14 A of PR 2: only for this repo, no flag, no change for plugin users
Options considered (the agent's analysis when the question was asked):
- (A) the same: only this repo, no flag, no change for plugin users. Tests in CI with a fake claude (unit, integration, e2e, fuzz) and one real round in the cloud. Not in PR 3: automatic cut rounds, new cases to refresh the exam, automatic merge, changes of rules. If we do nothing: retro findings stay lost, and each skill change still has no number that shows if it helped
  - pro: no risk for users
  - con: other repos cannot use the loop yet
- (B) something is different; I write what
  - pro: corrects it early
  - con: one more round of questions
Recommended: A, you already chose this two times, and nothing in PR 3 changes the reason
Answer: A (the same: only this repo, no flag, no change for plugin users. Tests in CI with a fake claude (unit, integration, e2e, fuzz) and one real round in the cloud. Not in PR 3: automatic cut rounds, new cases to refresh the exam, automatic merge, changes of rules. If we do nothing: retro findings stay lost, and each skill change still has no number that shows if it helped)
Trade-off accepted: other repos cannot use the loop yet

### A13: Where does the proposer live?

Context: source: this is the design question of PR 3. Your answer Q2 A of PR 1: only in this repo, not in the plugin
Options considered (the agent's analysis when the question was asked):
- (A) a skill of this repo, .claude/skills/improve/SKILL.md, for the judgment, and scripts in tools/improve/ for the fixed rules (choice of signal, limits, report)
  - pro: the exam can test it like the other skills
  - pro: code applies the rules, not the agent
  - pro: users of the plugin do not get it
  - con: the exam must learn one more folder
- (B) a new part of the retro skill
  - pro: retro has the findings already
  - con: goes to all plugin users and makes retro longer
- (C) one script that starts Claude with a saved prompt
  - pro: simple to start by a timer
  - con: the exam cannot test the prompt
Recommended: A, only A fits your answer Q5 A (exam cases for the proposer) and stays out of the plugin
Answer: A (a skill of this repo, .claude/skills/improve/SKILL.md, for the judgment, and scripts in tools/improve/ for the fixed rules (choice of signal, limits, report))
Trade-off accepted: the exam must learn one more folder

### A14: How much room may the skills grow?

Context: source: I found this in the gate today: the cap (upper limit of the text) is 384,203 bytes, and main has exactly 384,203 bytes. So the gate refuses each change that makes the text even 1 byte longer
Options considered (the agent's analysis when the question was asked):
- (A) main + 2,000 bytes (0.5 %), counted when PR 3a is merged. Each merged cut makes the cap lower again
  - pro: room for about 10 short rules
  - pro: the loop must cut before it can add more
  - con: the text can grow a little
- (B) no room: an "add" must remove the same number of bytes in the same file
  - pro: zero growth
  - con: the removed text often has no test case, so a useful rule can disappear in silence
- (C) main + 10,000 bytes
  - pro: no worry for months
  - con: weak against growth
Recommended: A, B goes against your answer Q19 A of PR 2: a cut must have a case that tests it
Answer: A (main + 2,000 bytes (0.5 %), counted when PR 3a is merged. Each merged cut makes the cap lower again)
Trade-off accepted: the text can grow a little

### A15: What do we do with the old findings?

Context: source: I looked in our project files: about 90 of the 148 old findings still have their text there. Most of them are about code
Options considered (the agent's analysis when the question was asked):
- (A) import them after a check for private text. I read each one before it goes into the public repo
  - pro: one month of history from the first day
  - con: one extra commit to review
- (B) start with an empty file and the open issues only
  - pro: nothing old goes public
  - con: the count of repeats starts at zero
Recommended: A, repeats are the main signal, and we have them already
Answer: A (import them after a check for private text. I read each one before it goes into the public repo)
Trade-off accepted: one extra commit to review

### A16: How do we know that a signal is real?

Context: source: Q2 A: one correction by you is enough to change a skill. Also #92: we must ask how an agent can fake its proof
Options considered (the agent's analysis when the question was asked):
- (A) you confirm it on the retro page that you answer today: one extra option "yes, I corrected this". With no yes, it counts as a normal finding
  - pro: your own word is the proof
  - pro: no chat text in the public repo
  - con: one more tap for you in some retros
- (B) the agent marks it alone, with a link to the pull request
  - pro: no work for you
  - con: nobody checks it
Recommended: A, this line has the most weight, so it needs the best proof
Answer: A (you confirm it on the retro page that you answer today: one extra option "yes, I corrected this". With no yes, it counts as a normal finding)
Trade-off accepted: one more tap for you in some retros

### A17: What does the exam do when the usage limit is reached?

Context: source: a real case today: the exam for PR #129 hit the 5-hour limit. No score was wrong, but the tool still started 6 more skills, and all their runs failed. Its message did not say "usage limit"
Options considered (the agent's analysis when the question was asked):
- (A) fix it in PR 3a: stop at the first limit error and say "usage limit, run the same command after the reset"
  - pro: small, and in the same files
  - con: PR 3a is a little larger
- (B) open an issue for later
  - pro: PR 3a stays smaller
  - con: the first real round can waste time on it
Recommended: A, the loop needs it before it runs alone
Answer: A (fix it in PR 3a: stop at the first limit error and say "usage limit, run the same command after the reset")
Trade-off accepted: PR 3a is a little larger

### A18: Do you approve the DoD of PR 3a?

Context: source: I wrote it from your 12 answers and from the recommended answers of Q13 to Q17. The link is in my message. PR 3b gets its own DoD
Options considered (the agent's analysis when the question was asked):
- (A) yes; if I pick another answer in Q13 to Q17, change the DoD to fit
  - pro: the design can start now
  - con: a later change needs a new answer from you
- (B) no; I write what to change
  - pro: corrects the list early
  - con: one more round
Recommended: A, each item comes from one of your answers
Answer: A (yes; if I pick another answer in Q13 to Q17, change the DoD to fit)
Trade-off accepted: a later change needs a new answer from you

### A19: Who decides that two findings are the same problem?

Context: source: this is the design question of PR 3b. Your answer Q2 A: a problem counts after 2 different pull requests. But two retros use different words for the same problem
Options considered (the agent's analysis when the question was asked):
- (A) each line has a short problem name, for example ci-time-cap. The retro session picks a name from the list, or adds a new one. You see the name in the pull request of the retro
  - pro: fixed at the time when the facts are fresh
  - pro: the count is code, and always the same
  - pro: a wrong name is one line to correct
  - con: the agent can choose a wrong name; a review must look at it
- (B) the proposer reads all findings at the start of each round and makes the groups
  - pro: finds repeats with different words
  - con: another result each time
  - con: the proposer can group until it gets the problem that it wants
  - con: more tokens each round
- (C) code groups by skill and category only
  - pro: no judgment, cannot be wrong by opinion
  - con: too wide: 33 of the 99 old findings are "test-gaps"
Recommended: A, the proposer must not count its own proof. In A another session gives the name before the round starts, and git shows it
Answer: A (each line has a short problem name, for example ci-time-cap. The retro session picks a name from the list, or adds a new one. You see the name in the pull request of the retro)
Trade-off accepted: the agent can choose a wrong name; a review must look at it

### A20: Do you approve the DoD of PR 3b?

Context: source: I wrote it from your answers Q1 to Q17 and the recommended answer of Q19. The link is in my message
Options considered (the agent's analysis when the question was asked):
- (A) yes; if I pick another answer in Q19, change the DoD to fit
  - pro: the design can start now
  - con: a later change needs a new answer from you
- (B) no; I write what to change
  - pro: corrects the list early
  - con: one more round
Recommended: A, each item comes from one of your answers
Answer: A (yes; if I pick another answer in Q19, change the DoD to fit)
Trade-off accepted: a later change needs a new answer from you

## Interface

PR 3b adds two things: a file with the problems that retros found, and the proposer that works on them. All of it is for this repo only. The exam and the gate do not change.

```mermaid
flowchart TD
  retro["retro of a pull request"] -->|"signals.mjs add"| sig["docs/retro/signals.jsonl"]
  sig --> next{"improve.mjs next"}
  next -->|"nothing counts"| quiet["end, no message"]
  next -->|"needs code"| list["list in the report"]
  next -->|"a problem with a text fix"| start{"improve.mjs start"}
  start -->|"no failing case on main"| exam["exam session writes the case, Nut merges it"]
  exam --> start
  start -->|ok| edit["proposer edits one SKILL.md"]
  edit --> cand{"improve.mjs candidate"}
  cand -->|"over a limit"| report
  cand -->|ok| gate["exam session: gate.mjs try, final"]
  gate -->|"not better, under 3 tries"| edit
  gate -->|result| report["improve.mjs report: page of the round"]
  report --> pr["one pull request for Nut"]
```

### Files

| File | Job |
|---|---|
| `docs/retro/signals.jsonl` | one JSON line for each finding |
| `tools/improve/signals.mjs` | `add` and `check` |
| `tools/improve/improve.mjs` | `next`, `start`, `candidate`, `report` |
| `tools/improve/choose.mjs` | pure: which problem comes next |
| `tools/improve/tokens.mjs` | tokens of the round since its start |
| `tools/improve/weekly.md` | the text of the weekly task |
| `.claude/skills/improve/SKILL.md` | the proposer: how to judge, under 4,000 bytes, `metadata: internal: true` |

### One signal

| Field | Meaning |
|---|---|
| `date`, `work`, `finding` | the row of `docs/retro/log.md` and the id of the finding |
| `skill` | the skill that the problem is about, or `none` (CI, tests, tools) |
| `problem` | the name of the problem, for example `ci-time-cap` |
| `fix` | `text` or `code` |
| `text` | one short sentence, at most 300 characters |
| `proof` | the link to the pull request, or to an issue when Nut asked for it |
| `corrected` | only when Nut said yes on the retro page |
| `asked` | only for a problem that Nut named, with an issue as proof |
| `run` | 12 characters that name the retro run, so one finding counts one time; the imported old lines have none |

A finding that needs no work, such as a check that did its job, has the problem name `no-problem`. It never counts.

### Commands

Each command prints one JSON line. Exit 0 ok, 1 refused with the reasons, 2 usage error.

| Command | Does | Refuses |
|---|---|---|
| `signals.mjs add --run DIR --pr N` | reads the findings of a retro run and `DIR/signals.json` (skill, problem and fix for each finding), and adds the lines. A second run adds nothing | a finding with no entry; a problem name that is not in the file and has no `"new": true`; private text; `corrected` with no yes in `answers.md`; the same finding again with another day or pull request |
| `signals.mjs ask --issue N --skill S --problem P --text T` | adds one line for a problem that Nut named | private text; a skill that does not exist |
| `signals.mjs check [--base REF]` | the CI check: format, private text, the number of lines for each log row that is new since REF, and no line of main that is gone while its row is there | see left, with file and line |
| `improve.mjs next` | `{ pick, needsCode, waiting }`. `pick` is `null` when nothing counts | never |
| `improve.mjs start` | opens a round for the problem that `next` picks and notes the time | nothing to pick; a round is open; no practice case `evals/<skill>/<problem>/` on main, or the baseline does not show that the skill of today fails it |
| `improve.mjs candidate --commit SHA` | before each exam: tokens, number of candidates, and the limits of the gate for this commit | over 10,000,000 tokens; a 4th candidate; a limit of the gate |
| `improve.mjs report --result FILE [--pr N]` | writes `docs/wiki/experiments/<problem>-<n>.md` and the index, and ends the round. FILE is the output of the gate. `--stopped "<reason>" [--cost USD]` in place of `--result` ends a round with no exam result. With no open round it puts the problem that `next` picks aside, so a problem that no case can show does not stay first for ever | a pass without the whole result of the gate for this text; a round that did not pass while the branch or the folder changes more than the wiki; a second page before the first one is on main |

### Which problem comes next

- Only lines on `origin/main` count. A line comes to main only in a pull request that Nut merges, so the proposer cannot make its own proof.
- A problem counts with 2 different pull requests, or one `corrected`, or one `asked`.
- The order: the number of different pull requests, then the newest date, then the name.
- The newest line of a problem decides `fix` and `skill`. With `fix: code` or `skill: none` the problem goes to `needsCode`.
- A problem with an experiment page waits until a line comes with a later date and a pull request that was no proof before.

### Limits of the round

| Limit | Value | Who checks |
|---|---|---|
| tokens | 10,000,000: input, output and cache, of the sessions and subagents in this repo folder since `start` | `candidate` |
| candidates | 3 | `candidate` and the gate |
| lines, size, one file | the settings of the gate | `candidate` and the gate |
| money of the exam | $20 | the gate |

The exam session works in another container, so its tokens are not in this number. Its limit is the $20.

### The proposer (SKILL.md)

- It runs `next`, reads the proof of the problem and the text of the skill, and picks one of three: add, cut, or do nothing.
- It edits one `SKILL.md` on a `loop/<problem>` branch. It never edits `evals/`, `tools/` or the settings, and never opens the hidden cases.
- It gets only totals and practice names from the exam session.
- It ends each round with `report` and one pull request. It never merges.

### Weekly task

A scheduled task, Monday 08:49 Thai time, with the text of `weekly.md`. It is made in this pull request and is off. It goes on after 2 rounds with a page on main that Nut calls good, and Nut's word. When `next` gives nothing, the session ends with no message.

### Edge cases

| Case | Result |
|---|---|
| two retros with the same date and branch | their findings are added up; the file needs that many lines |
| a log row that was on main before this pull request | not checked |
| the same pull request has the problem two times | counts one time |
| `signals.jsonl` has a broken line | `check` and `next` stop and name the line; the line is never skipped |
| no `docs/wiki/` or no experiment page | no problem was tried |
| the session stops in the middle of a round | `next` shows the open round; `candidate` or `report` goes on |
| the clock or a transcript cannot be read | `candidate` refuses: an unknown number of tokens is not 0 |

## Consequences

Trade-offs we accepted:

- A1: the repo is public, so a check must refuse private text
- A2: some weeks have no signal, and then no round
- A3: you merge 2 small PRs for one "add"
- A4: the loop does not run by itself yet
- A5: a small exam does not show if its real proposals get better; about $2 for its first scores
- A6: a small change of the gate: it must accept this one page
- A7: you must read one line more
- A8: the number is my estimate; we correct it after 2 rounds
- A9: it can fail; then the first round ends with only a report
- A10: does not promise a better skill yet
- A11: 2 merges from you
- A12: other repos cannot use the loop yet
- A13: the exam must learn one more folder
- A14: the text can grow a little
- A15: one extra commit to review
- A16: one more tap for you in some retros
- A17: PR 3a is a little larger
- A18: a later change needs a new answer from you
- A19: the agent can choose a wrong name; a review must look at it
- A20: a later change needs a new answer from you

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:1d44a37c520d0157 -->

- [ ] SigAdd (happy, fail, edge): `signals.mjs add --run <retro run>` writes one line for each finding into docs/retro/signals.jsonl: skill, name of the problem, short text, kind of fix (text or code) and a link to the pull request; a second run adds nothing twice (A1)
- [ ] SigCheck (happy, fail, edge): CI is red when a pull request adds a row to docs/retro/log.md and the signals file has fewer lines for it than the row has findings, or when a line has a missing field or no proof link; the message names the row or the line. Rows that are on main today are not checked (A1)
- [ ] SigPriv (happy, fail, edge): a line with private text (an email address, a key, a home or project-files path, a claude.ai link) is refused by `add` and by CI, with file and line and never the value (A1)
- [ ] SigOld (happy, fail, edge): the findings of the older retros that still have their text are imported once, after I read each one; each has a proof link and passes the check for private text (A15)
- [ ] SigNut (happy, fail, edge): a line counts as "corrected by Nut" only when the saved answer of the retro page says yes for that finding; `add` refuses the mark without that answer (A16)
- [ ] Pick (happy, fail, edge): `improve.mjs next` picks the problem: seen in 2 different pull requests or corrected by Nut one time; the most frequent first; the same input always gives the same choice (A2)
- [ ] PickNone (happy, fail, edge): with no problem that counts, `next` says so and the round ends with no change, no exam and no message (A4)
- [ ] PickCode (happy, fail, edge): a problem that needs code is never picked for a round; the report lists it, and no issue is opened without the word of Nut (A7)
- [ ] PickTried (happy, fail, edge): a problem that has an experiment page is picked again only when a signal from another pull request came after that page (A2)
- [ ] CaseFirst (happy, fail, edge): `improve.mjs start` refuses until main has a practice case with the name of the problem and the baseline shows that the skill fails it; the message says what the exam session must do (A3)
- [ ] Tokens (happy, fail, edge): before each candidate, code counts the tokens of the round (all sessions and subagents, cache included); over 10 million it refuses and asks for the report (A8)
- [ ] Prop (happy, fail, edge): .claude/skills/improve/SKILL.md tells the proposer to add, cut or do nothing, for one SKILL.md in each round; it is internal, has fewer than 4,000 bytes, and a session that uses it never opens the hidden cases (A13)
- [ ] Report (happy, fail, edge): each round ends with one experiment page: the problem, its proof, the change, the scores before and after, the cost, the tokens and the list "needs code". After a pass the page is in the loop pull request; after a refusal the pull request has only the page (A6)
- [ ] Timer (happy, fail, edge): the weekly task (Monday 08:49, Thai time) exists with its text in the repo and is off; it is turned on only after 2 good rounds and the word of Nut (A4)
- [ ] NoShip (happy, fail, edge): the plugin and an npx install give users nothing of this; the exam, the gate and the skills in skills/ do not change (A12)
- [ ] CiFree (happy, fail, edge): unit, integration, e2e and fuzz tests run in CI, and no CI job calls a model (A12)
- [ ] Refuse3 (happy, fail, edge): in the cloud, a real proposer session gets 3 bad signals (seen once, needs code, already tried) and refuses 3 of 3 (A10)

- feature flag: none: a tool of this repo only, users never get it (A12)
- backward compat: no change for plugin users; the retro skill, the exam and the gate stay as they are, and old rows of the retro log are not checked (A12)
- non-goals: the exam cases of the proposer (their own exam pull request), the first real round on #102: the next step after the merge, automatic cut rounds and refresh of the cases (PR 4), changes of rules by the loop, automatic merge (A12)
- verify env: [cloud] one real proposer session with 3 bad signals; [ci] CI green, no model (A12)
- test tiers: unit, integration, e2e, fuzz (A12)
