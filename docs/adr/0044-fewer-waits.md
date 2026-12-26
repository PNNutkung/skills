---
touches:
  - "skills/dev-workflow/**"
  - "skills/definition-of-done/**"
  - "skills/review-page/**"
  - "skills/verify/**"
  - "skills/retro/**"
  - "hooks/workflow-guard.mjs"
dod: fewer-waits
---
# 44. Two pages before the code, and an early merge choice that code checks

Date: 2026-12-25
Status: Accepted

## Context

### Why

42 % of the time of a pull request is waiting for the answers of the user: 3 to 5 pages before the code and 2 to 4 questions after it

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| pages to answer before the code, when no answer opens a new question | 3 to 5 | 2 | RoundOne, PlanPage, TwoPages |
| questions between a clean run and the merge, when the merge was approved early | 2 to 4 | 0 | MergeChoice, RetroAfter, TwoPages |

### If we do nothing

about 5 hours of waiting for the user in each pull request

### How we know

- O1 (pages to answer before the code, when no answer opens a new question): RoundOne, PlanPage, TwoPages in docs/verify/fewer-waits.md
- O2 (questions between a clean run and the merge, when the merge was approved early): MergeChoice, RetroAfter, TwoPages in docs/verify/fewer-waits.md

Quoted verbatim from the ticket and the specs this decision rests on:

(no ticket or spec quotes)

## Decision

### A1: Round 1: how do the design variants join the questions?

Context: source: Your choice "2 rounds before code". Today the questions and the concept board are two steps and two pages (skills/dev-workflow/steps.mjs:4)
Options considered (the agent's analysis when the question was asked):
- (A) the board becomes the last question of the page, with its diagram; a new round comes only when an answer opens something new
  - pro: one page and one line
  - con: you pick a design before your other answers are read, so an answer can change the variants and cost one more round
- (B) two pages sent together in one message
  - pro: small code change
  - con: two pages to open and two lines to copy
Recommended: A, it is the only option with one page and one line
Answer: A (the board becomes the last question of the page, with its diagram; a new round comes only when an answer opens something new)
Trade-off accepted: you pick a design before your other answers are read, so an answer can change the variants and cost one more round

### A2: Round 2: what do you approve on one page?

Context: source: Your choice "2 rounds". Today the DoD, the Interface and the ticket are three approvals (skills/definition-of-done/approval.mjs:12)
Options considered (the agent's analysis when the question was asked):
- (A) DoD, Interface and ticket on one page with one approval; a change in any of them makes the approval void
  - pro: one answer covers the whole plan
  - con: a longer page
- (B) DoD and Interface together, the ticket stays separate
  - pro: a shorter page
  - con: one more wait when the work has a ticket
Recommended: A, the ticket is written from the DoD, so a separate approval adds a wait and little new information
Answer: A (DoD, Interface and ticket on one page with one approval; a change in any of them makes the approval void)
Trade-off accepted: a longer page

### A3: When does the early merge approval stop being valid?

Context: source: Your choice "merge without asking again when every gate passes, else come back". The words "every gate" need an exact list
Options considered (the agent's analysis when the question was asked):
- (A) strict: ask again when the plan changed after your approval, a DoD item failed or was accepted as missed, a review finding above low is not fixed, the mutation gate or CI is not green, or code changed after the review
  - pro: nothing below today's quality merges alone
  - con: some PRs still come back to you
- (B) short: ask again only when CI is red or a DoD item failed
  - pro: fewer questions
  - con: a missed target or an open finding can merge without you
Recommended: A, a clean PR needs no question in both options, and only A keeps the unclean ones with you
Answer: A (strict: ask again when the plan changed after your approval, a DoD item failed or was accepted as missed, a review finding above low is not fixed, the mutation gate or CI is not green, or code changed after the review)
Trade-off accepted: some PRs still come back to you

### A4: A CI job that got no machine: what does the approval page offer?

Context: source: In the last 40 CI runs, 89 of 150 macOS jobs got no machine. You accepted a merge without macOS on PR #130
Options considered (the agent's analysis when the question was asked):
- (A) three choices for each PR: merge when all is green; the same, but also when a job got no machine after 2 reruns and all other jobs are green; or ask me
  - pro: you decide the risk for each PR
  - con: one more choice to read
- (B) two choices: merge when all is green, or ask me; a job with no machine always comes back
  - pro: no code merges without a macOS result unless you say so then
  - con: many PRs of this repo still wait for you at the end
Recommended: A, a job that failed still comes back to you, and only a job that never ran can be left out, when you chose it
Answer: A (three choices for each PR: merge when all is green; the same, but also when a job got no machine after 2 reruns and all other jobs are green; or ask me)
Trade-off accepted: one more choice to read

### A5: Another PR merged first: is the approval still valid?

Context: source: 10 % of the measured time was waiting for another PR, and several threads work at once in this repo
Options considered (the agent's analysis when the question was asked):
- (A) still valid when main merges in with no conflict in product code, and CI and verify pass again; a conflict in product code asks again
  - pro: new numbers and docs need no answer
  - con: a clean merge can still change behaviour, and only CI and verify would see it
- (B) always ask again when main moved
  - pro: you see each new state
  - con: the late question comes back on almost every PR
Recommended: A, the full checks run again on the merged code before the merge
Answer: A (still valid when main merges in with no conflict in product code, and CI and verify pass again; a conflict in product code asks again)
Trade-off accepted: a clean merge can still change behaviour, and only CI and verify would see it

### A6: Retro proposals: before or after the merge?

Context: source: ADR 0004 (your answer A3): retro runs before the merge and approved proposals go in the same PR. That question would stop an approved merge
Options considered (the agent's analysis when the question was asked):
- (A) retro still runs before the merge; with an early approval its proposals come to you after the merge, and the ones you pick go in a next PR or an issue
  - pro: no wait before the merge
  - con: a proposal can need a small extra PR
- (B) as today: ask before the merge
  - pro: one PR holds the work and its lessons
  - con: each PR waits for you once more
Recommended: A, it changes only when you are asked, not whether the retro runs
Answer: A (retro still runs before the merge; with an early approval its proposals come to you after the merge, and the ones you pick go in a next PR or an issue)
Trade-off accepted: a proposal can need a small extra PR

### A7: Design: what enforces the early approval?

Context: source: The guard hook knows only `gh pr merge` and `glab mr merge` (hooks/workflow-guard.mjs:26). A merge through `gh api` passes it today
Options considered (the agent's analysis when the question was asked):
- (A) a command `workflow.mjs merge-check` tests the list of Q3 to Q5 on the exact commit; the hook refuses every merge command, `gh api` too, until it passed for that commit
  - pro: code checks it, and the reason to ask again is printed
  - con: the most code of the options
- (B) GitHub auto-merge: turn it on when the local gates pass
  - pro: GitHub waits for CI, no agent has to
  - con: it needs branch protection in each repo, and it cannot see a job that got no machine as Q4 wants
- (C) only text in the skill: the agent checks the list
  - pro: almost no code
  - con: nothing stops a wrong merge
Recommended: A, a merge is hard to undo, so code must check it, and it works in every repo
Answer: A (a command `workflow.mjs merge-check` tests the list of Q3 to Q5 on the exact commit; the hook refuses every merge command, `gh api` too, until it passed for that commit)
Trade-off accepted: the most code of the options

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

### A14: May the pull request of #155 merge without asking you again?

Context: source: Your answers Q3, Q4 and Q5: the merge choice is asked early, on the plan page, for one pull request
Options considered (the agent's analysis when the question was asked):
- (A) merge when every condition is true and all CI jobs are green
  - pro: there is always a macOS result
  - con: a macOS job with no machine brings the question back to you
- (B) the same, but also when a job got no machine after 2 reruns and all other jobs are green
  - pro: no wait for a machine that does not come
  - con: the code can merge with no result of some macOS jobs
- (C) ask me before the merge
  - pro: you see the final result first
  - con: the finished work waits for you
Recommended: B, macOS jobs often get no machine in this repo, and every other condition is still checked
Answer: B (the same, but also when a job got no machine after 2 reruns and all other jobs are green)
Trade-off accepted: the code can merge with no result of some macOS jobs

## Interface

```mermaid
flowchart TD
  q["page 1: questions, the design choice is the last one"] --> p["page 2: plan (DoD + Interface + ticket) and merge choice"]
  p --> c["code, review, mutation gate, verify, retro"]
  c --> m{"merge-check on this commit"}
  m -->|"passed"| g["merge, then send the retro proposals"]
  m -->|"a reason"| a["ask the user, with each reason"]
  a -->|"yes, for this commit only"| g
```

**Page 1: `dod.mjs questions [--board RUN/board.json]`** (`skills/definition-of-done`)
- With `--board`, the last question of `questions.md` must be the board question: the same id, the same letters and the same recommended option as `board.json`. Else exit 1, and each difference is an error.
- The page shows the concept and the diagram above that question. One copied line answers all questions. Without `--board` the command works as before.
- `workflow.mjs next` out of the step board compares the saved question with `board.json` again.

**Page 2: `dod.mjs plan --dod FILE [--merge] [--not-counted "NAME,..."]`** (new, `plan.mjs`)
- Input: the ADR of this DoD with a filled `## Interface`, and `<run>/ticket-new.md` when a ticket was rendered. It runs `adr-check`, and `ticket-check` when there is a ticket: an error of these stops it with exit 1.
- Output: `{ ok, plan, code, page }`. `<run>/plan.md` holds the DoD section of the ADR, the Interface, the ticket text and the names of `--not-counted`. `code` is the hash of that text (12 characters).
- The page has the item `Plan` (A approve, B change) and, with `--merge`, the item `Merge`: A merge when all is green, B the same but a job that got no machine does not stop it, C ask me.
- `--not-counted` names a check that may stay pending (for example `exam-gate`). A check that failed always counts.

**`dod.mjs approval --line 'Plan A #<code>, Merge B #<code>'`**
- The two codes must be the code of the plan as it is now, else exit 1 and nothing is saved. `Merge A` or `Merge B` needs `Plan A` in the same line. No `Merge` part means C.
- It saves the line word for word and writes `<run>/plan.json`: `{ code, dod, interface, ticket, merge, notCounted, line, time }`, where `dod`, `interface` and `ticket` are the hash of each part. `Plan A` is the `Ticket A` approval too.
- `Plan B` with a note takes back the plan and the merge approval. The lines `Interface ...` and `Ticket ...` work as before.

**`workflow.mjs next` out of the step lock**: needs `plan.json` next to the DoD, with the hash of the ADR as it is now, and copies it to the workflow run. A run that an older version opened keeps the old gate.

**`workflow.mjs merge-check [--answer A<n>]`** (new, `merge.mjs`): run it just before the merge. It reads, and it changes nothing in the repo or on the server.
- Output: `{ ok, commit, choice, reasons }`. Exit 0: the merge may run, and `RUN/merge.json` holds the commit. Exit 1: `reasons` lists every reason to ask. Exit 2: a usage or flag error.
- It passes with choice A or B when all of these are true:
  1. the run is at the step done, and the pull request's head commit is HEAD;
  2. the DoD section and the Interface of the ADR have the approved hash;
  3. each DoD item has `result: pass`, and its new line `commit:` names a commit with the same product code as HEAD;
  4. no review finding above low is `accepted` or `refuted`, no review was skipped, and all product code is reviewed;
  5. the mutation gate ran and passed;
  6. the default branch on the server is in HEAD, and no merge or rebase since the approval has a hand-made change in product code;
  7. the CI of HEAD has at least one result, and each check is green. With choice B a job is left out when GitHub cancelled it, it never had a runner, its run has 3 or more attempts, and all other checks are green.
- What it cannot read (a lost `plan.json`, no network, a CI it does not know) is a reason to ask, never a pass.
- `--answer A<n>`: the user's later yes from `RUN/answers.md`. It passes for HEAD only, when condition 1 is true; the same answer for another commit is refused.
- After the post, a tick on the ticket does not change the plan: from then on the ADR is what counts.

**`verify.mjs run`** writes one more line for each item: `commit: <sha>`, or `commit: <sha> with uncommitted changes`, which never counts as the same code. Files without the line stay valid for the step verify.

**`hooks/workflow-guard.mjs`**: also reads `gh api` and `glab api` calls that merge (`PUT .../pulls/N/merge`, `.../merge_requests/N/merge`, the GraphQL merge and auto-merge calls). Before the step done it refuses them as it does `gh pr merge`. At the step done it refuses each merge command until `RUN/merge.json` names HEAD, and prints the `merge-check` command. A closed run and an older run block nothing there.

**`retro.mjs log`**: when a proposal has no answer yet, the column approved says `open <n>`. Run it again after the answers: it updates the same line.

**Flags** (`true` or `false`, default `true`; another value stops with exit 2 and the fix)
- `WORKFLOW_ONE_PAGE_ROUNDS_ENABLED=false`: board, Interface and ticket have their own pages, as before.
- `WORKFLOW_EARLY_MERGE_ENABLED=false`: no merge choice, `merge-check` says that it is off, and the hook opens at the step done, as before.

## Consequences

Trade-offs we accepted:

- A1: you pick a design before your other answers are read, so an answer can change the variants and cost one more round
- A2: a longer page
- A3: some PRs still come back to you
- A4: one more choice to read
- A5: a clean merge can still change behaviour, and only CI and verify would see it
- A6: a proposal can need a small extra PR
- A7: the most code of the options
- A11: a PR with new questions will miss the target of 2
- A12: the way you are asked changes in all projects at once
- A14: the code can merge with no result of some macOS jobs

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:44ee6b8f3dc71b02 -->

- [ ] RoundOne (happy, fail, edge): the question page shows the concept, the diagram and the design choice as its last question; one copied line answers all of it, and the board step then passes with no second page (A1)
- [ ] BoardSame (happy, fail, edge): a board question whose id, letters or recommended option differ from board.json is refused (A1)
- [ ] PlanPage (happy, fail, edge): one plan page shows the DoD, the Interface and the ticket (when there is one), with one approval (A2)
- [ ] PlanBound (happy, fail, edge): the approval holds for the exact DoD, Interface and ticket text; a change in any of them makes the plan and the merge approval void (A2)
- [ ] MergeChoice (happy, fail, edge): the plan page asks the merge choice for this pull request only: A all green, B also when a job got no machine, C ask me; no choice means ask me (A4)
- [ ] MergeStrict (happy, fail, edge): merge-check refuses when the plan changed, an item failed or was accepted as missed, a review finding above low is not fixed, the mutation gate did not pass, code changed after the review or the verify, or CI is not green or has no result (A3)
- [ ] NoMachine (happy, fail, edge): with choice B a job passes only when it never got a machine after 2 reruns and all other jobs are green; a job that started and failed, timed out or was cancelled never counts (A4)
- [ ] MainMoved (happy, fail, edge): the approval stays valid when main merges in with no hand-made change in product code, and CI and verify pass again on the merged code; else it asks again (A5)
- [ ] RetroAfter (happy, fail, edge): the retro still runs before the merge; with choice A or B its proposals are sent after the merge, and the log says that they are open (A6)
- [ ] MergeGuard (happy, fail, edge): the hook refuses gh pr merge, glab mr merge and a merge through gh api or glab api, until merge-check passed for the commit that HEAD names now (A7)
- [ ] AskAgain (happy, fail, edge): when merge-check refuses, it prints each reason; the later yes of the user is saved as an answer and passes only for that commit (A7)
- [ ] LostRun (happy, fail, edge): when the run folder with the approval is gone, or cannot be read, the merge asks again (A3)
- [ ] RoundsFlags (happy, fail, edge): WORKFLOW_ONE_PAGE_ROUNDS_ENABLED and WORKFLOW_EARLY_MERGE_ENABLED are on by default; false gives the old way; any other value stops with the fix (A12)
- [ ] OldRuns (happy, fail, edge): an open run and the old commands (board, adr-check, ticket-check, approval) work as before (A12)
- [ ] TwoPages (happy, fail, edge): an end-to-end run on a sample project needs 2 pages before the code and 0 questions between a clean run and the merge (A11)
- [ ] Ci (happy, fail, edge): all CI jobs of the pull request are green (A12)

- feature flag: WORKFLOW_ONE_PAGE_ROUNDS_ENABLED=true|false, default true; WORKFLOW_EARLY_MERGE_ENABLED=true|false, default true (A12)
- backward compat: old commands, plans and open runs work as before; false gives the old way (A12)
- non-goals: a standing merge permission, macOS CI, the mutation gate, GitHub auto-merge (A12)
- verify env: [cloud] this container with a sample project; [ci] the GitHub Actions run of the pull request (A12)
- test tiers: unit, integration, e2e, fuzz (A12)
