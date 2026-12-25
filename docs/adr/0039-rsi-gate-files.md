---
touches:
  - "tools/exam/**"
  - ".claude/hooks/exam-guard*.mjs"
  - "docs/adr/**"
dod: rsi-gate-files
---
# 39. The gate accepts what the proposer needs (RSI loop, PR 3a)

Date: 2026-12-24
Status: Accepted

## Context

### Why

the gate refuses three things that the proposer needs: its own file, a wiki page of the round, and any added byte (main and the cap are both 384,203 bytes)

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| kinds of loop change that the gate can judge: an edit of the proposer, a change with its wiki page, an "add" that makes the text longer | 0 of 3 | 3 of 3 | PropFile, WikiPage, Room |
| skills that the exam still starts after a usage limit error | 6 (exam of PR #129) | 0 | UseLimit |

### If we do nothing

the first real round (#102) is always refused, because it adds text, so the loop can never add a rule

### How we know

- O1 (kinds of loop change that the gate can judge: an edit of the proposer, a change with its wiki page, an "add" that makes the text longer): PropFile, WikiPage, Room in docs/verify/rsi-gate-files.md
- O2 (skills that the exam still starts after a usage limit error): UseLimit in docs/verify/rsi-gate-files.md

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

## Interface

PR 3a changes the exam and the gate of ADR 0035 and ADR 0036. It adds no command. The proposer itself comes in PR 3b.

```mermaid
flowchart LR
  change["loop change"] --> files{"which files?"}
  files -->|"one SKILL.md of skills/ or the proposer"| room{"text under the cap?"}
  files -->|"another file"| no["refused, with the reason"]
  room -->|no| no
  room -->|yes| exam["practice exam, then hidden exam"]
  exam -->|"usage limit"| wait["stop: exit 3, run again after the reset"]
  exam -->|result| page["next commit: the wiki page"]
  page --> post["gate.mjs post"] --> ci["check exam-gate"]
```

**Where a skill lives** (`tools/exam/places.mjs`, new, pure)

| Function | Result |
|---|---|
| `folderOf(name)` | `.claude/skills/improve` for `improve`, else `skills/<name>` |
| `skillAt(path)` | the name for a path that is a `SKILL.md` of a skill, else `null` |
| `isWikiFile(path)`, `wikiReasons(files)` | which wiki files a loop change may have, and why the others are refused |

`improve` is a skill name for every command: `run --skill improve`, `try`, `final`, `evals/improve/<case>/`, `cases/improve/<case>/` in the hidden repo, and one row `improve` in the baseline. The exam copies the folder to `skills/improve/` of its temporary plugin, so the agent loads it like the others. A `skills/improve/` on the same commit is a usage error: two texts would share one name. With no proposer file in the commit, nothing of this shows.

**Files of a loop change**

| File | Rule |
|---|---|
| one `SKILL.md` (a skill or the proposer) | needed; at most 60 changed lines |
| `.claude-plugin/plugin.json` | only the version; for a change of the proposer it stays as it is, because users do not get the proposer |
| `docs/wiki/experiments/<id>.md` | at most one, new |
| `docs/wiki/index.md` | only together with that page |
| `docs/wiki/log/<note>.md` | at most one, new: the push guard of ADR 0038 asks each branch for a work note |
| all else | refused before the first model call |

Wiki files count for no limit and change no hash. They are not judged by the exam; the check of the wiki (ADR 0038) reads them.

**A page after the exam.** The page holds the result, so its commit comes after the exam. `post` and `ci` accept a result for the newest commit, or for an earlier commit of the same pull request when all commits after it change only the wiki files above. Any other later change makes the check red: "no exam result for this commit". The first complete result still counts, and an edited comment still refuses.

**Revert.** `start` leaves `docs/wiki/` as it is on main when it makes `revert/loop-<pr>`: the page of a change that was taken back stays, so the loop does not try it again.

**Cap and room** (`settings.json`)

| Key | Value | Meaning |
|---|---|---|
| `textCapBytes` | size of main at the merge of PR 3a + 2,000 | the highest size of all `.md` text of the skills, the rules and the proposer |
| `textRoomBytes` (new) | 2,000 | after a merged cut the cap is `min(cap, size after the cut + textRoomBytes)` |

Until now a merged cut set the cap to the exact size of that commit. Then the room is 0, and no "add" can ever follow. With the new rule a cut gives room back up to 2,000 bytes, and the cap still never goes up. `start` prints `roomBytes`, the bytes that are left. A normal pull request that adds text uses the same room; only an exam pull request can set a new cap.

**Usage limit.** `run` knows the error text of Claude Code at the start of a run's error (`exit 1: You've hit your ... limit`), never in an answer of the agent. The eval of the skill that is running ends by itself; no other skill starts. Output: exit 3, `reason: "usage limit: run the same command again after the reset"`, `usageLimit: true`. Finished cases stay. `gate.mjs try`, `final` and `start` give the same reason, and their round stays open.

**Lock.** `judged` gets `.claude/skills/improve/**`. So the hook and the check `exam-lock` refuse a branch that changes the proposer and also its cases or the gate.

**Not for users.** `npx skills add` also lists skills in `.claude/skills/` (tested with version 1.12.2). A skill with `metadata: internal: true` is not listed. A test in `tools/exam/` fails when a skill in `.claude/skills/` has no such line.

**Edge cases**

| Case | Result |
|---|---|
| a change of `skills/a/SKILL.md` and of the proposer together | refused: one SKILL.md a change |
| the proposer is new in the loop change | refused: a loop change edits a file that is on main |
| `docs/wiki/index.md` with no new page | refused |
| the wiki page comes together with the skill change, before the exam | accepted, no second exam |
| a commit after the exam changes the wiki page and one byte of the skill | red, a new exam is needed |
| a run fails with a crash or a timeout | as today: the case is missing, the next skill starts |
| an answer of the agent has the words "you've hit your usage limit" | a normal answer |
| baseline, rounds and comments of today | read as before |

## Consequences

Trade-offs we accepted:

- A1: the repo is public, so a check must refuse private text
- A2: some weeks have no signal, and then no round
- A3: you merge 2 small PRs for one "add"
- A4: the loop does not run by itself yet
- A5: a small exam does not show if its real proposals get better; about $2 for its first scores
- A6: a small change of the gate: it must accept this one page. Since 2026-12-25 (the user's answer in the first round) it also accepts a topic page that `wiki.mjs confirm` stamped: only the values of `checked` and `hash` differ. `wiki.mjs check` demands that stamp when a skill changes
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

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:c90e09dacfb6701c -->

- [ ] PropFile (happy, fail, edge): a loop change may edit .claude/skills/improve/SKILL.md in the same way as a SKILL.md of skills/: one of them per change, with the same limits (A13)
- [ ] PropExam (happy, fail, edge): the exam loads the proposer as a skill and scores its practice and hidden cases; the baseline gets one more row, and the rows of the 14 skills stay as they are (A5)
- [ ] PropNone (happy, fail, edge): while main has no proposer file, all commands and checks of the exam give the same results as before (A12)
- [ ] PropLock (happy, fail, edge): a pull request that changes the proposer together with its cases or the gate is refused by the hook and by the check exam-lock (A11)
- [ ] PropShip (happy, fail, edge): the plugin gives users no proposer: not in the plugin install and not in an npx install (A13)
- [ ] WikiPage (happy, fail, edge): a loop change may also add one new page in docs/wiki/experiments/ and its line in the wiki index; the page counts for no limit and changes no hash (A6)
- [ ] WikiMore (happy, fail, edge): two new pages, an edit or a removal of an old page, or any other file under docs/ (one new work note is allowed) is refused before the first model call, with the reason (A6)
- [ ] PageAfter (happy, fail, edge): a page that comes after the exam in a new commit does not need a second exam when the text of the skill is the same; any change of the skill text does (A6)
- [ ] Room (happy, fail, edge): the cap is the size of main at the merge of PR 3a + 2,000 bytes; an "add" inside the room can pass, one byte over the cap is refused, and a merged cut makes the cap lower: its size + 2,000 bytes (A14)
- [ ] RoomProp (happy, fail, edge): the size of the proposer file counts for the cap (A14)
- [ ] UseLimit (happy, fail, edge): at the first usage limit error the exam starts no more runs, exits with 3 and says "usage limit"; the same command later does only the missing cases (A17)
- [ ] UseOther (happy, fail, edge): another error of a run (a crash, a timeout) is not called a usage limit, and a case that prints these words in its answer is not one (A17)
- [ ] OldData (happy, fail, edge): the baseline, the rounds and the comments that exist today can still be read (A12)
- [ ] CiFree (happy, fail, edge): CI tests all of this with a fake claude program, and no CI job calls a model (A12)
- [ ] Real (happy, fail, edge): in the cloud, the real exam runs one skill and one small sample proposer with the new code, at most $5 (A12)

- feature flag: none: a tool of this repo only, users never get it (A12)
- backward compat: no change for plugin users; the baseline, the rounds and the comments of today stay readable (A12)
- non-goals: the proposer, the signals file and the weekly timer (PR 3b), the exam cases of the proposer (their own exam pull request), automatic cut rounds and refresh of the cases (PR 4), changes of rules by the loop, automatic merge (A12)
- verify env: [cloud] one real exam of one skill and a sample proposer; [ci] CI green with the fake claude (A12)
- test tiers: unit, integration, e2e, fuzz (A12)
