---
touches:
  - "skills/dev-workflow/**"
  - "hooks/workflow-guard.mjs"
  - "hooks/workflow-guard.test.mjs"
  - "README.md"
  - ".claude-plugin/plugin.json"
  - "docs/adr/**"
dod: review-before-verify
---
# 34. Review before verify

Date: 2026-12-23
Status: Accepted

## Summary

- dev-workflow gets a step `review` between `tdd` and `verify`. The mutation gate moves from the end of `tdd` to the end of `review`, so it runs on reviewed code.
- The gate reads `RUN/review.json`: the reviewed commit, the reviewer and what happened to each finding.
- After a review, only product code that nobody has seen needs a new round, for that part only.
- No flag (A16 replaces A8).

## Context

### Why

the independent review runs near the end, so each bug it finds forces the verify run, the mutation gate and CI to run again

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| verify runs repeated because review fixes came after verify | 1 full rerun + 1 CI round (PR #54) | 0 | Gate, NoRerun |
| mutation gate runs repeated because of review fixes | 1 (PR #114), 1 (PR #117) | 0 | Gate, NoRerun |

### If we do nothing

each pull request where the review finds a bug pays for the slow steps twice: about 10 minutes and a full CI round on 8 jobs in PR #54

### How we know

- O1 (verify runs repeated because review fixes came after verify): Gate, NoRerun in docs/verify/review-before-verify.md
- O2 (mutation gate runs repeated because of review fixes): Gate, NoRerun in docs/verify/review-before-verify.md

Quoted verbatim from the ticket and the specs this decision rests on:

(no ticket or spec quotes)

## Decision

### A1: What is the proof that the review was done?

Context: source: open question in the ticket ("does the gate need the review's result file, or only a note in the run"). No gate reads a review today (skills/dev-workflow/steps.mjs:4).; zero-trust-review writes verified.json, but that file has no commit id, and its full run needs the Workflow tool. PR #54, #114 and #117 used one review subagent, which writes no such file.
Options considered (the agent's analysis when the question was asked):
- (A) one short record file in the run folder: reviewed commit, who reviewed, and each finding with what happened to it
  - pro: works for zero-trust-review and for one review subagent; the gate can check each finding
  - con: the agent writes the file, so code cannot prove that the review was good
- (B) only the result file of zero-trust-review
  - pro: a tool writes it, not the agent
  - con: no full run is possible without the Workflow tool, so small work would be stuck
- (C) one line: "reviewed <commit>"
  - pro: very small
  - con: open findings are not visible to the gate
Recommended: A, it works for both kinds of review that we really use, and the gate can see a finding with no fix
Answer: A (one short record file in the run folder: reviewed commit, who reviewed, and each finding with what happened to it)
Trade-off accepted: the agent writes the file, so code cannot prove that the review was good

### A2: The code changes after the review. When must it be reviewed again?

Context: source: not in the ticket. The ticket says "recorded for the branch head", but each fix makes a new head commit.; after a review come fix commits, new tests for surviving mutants, and sometimes a fix for CI.
Options considered (the agent's analysis when the question was asked):
- (A) later commits may change only tests and docs, or be listed in the record as the fix of a finding; other product code needs a short review of that change, added to the record
  - pro: new product code never passes unseen; tests for mutants cost nothing
  - con: the agent must list the fix commits
- (B) the review must be of exactly the head commit
  - pro: simple and strict
  - con: each fix and each new test forces a new review
- (C) any later commit is allowed
  - pro: simplest
  - con: large new code after the review passes with no look
Recommended: A, it stops only the case that matters: product code that nobody reviewed
Answer: A: ให้ review ใหม่เฉพาะส่วนที่ยังไม่ review จาก commit ล่าสุดที่ review เสร็จแล้ว
Trade-off accepted: none recorded (the answer picks no single option)

### A3: Which findings must be closed before the next step?

Context: source: not in the ticket. In PR #114, 2 of 7 findings were must-fix, and some small notes were kept without a fix.; a finding can be critical, high, medium or low. The review can also find that a claim was wrong.
Options considered (the agent's analysis when the question was asked):
- (A) every finding, any level, needs a fix commit or your answer
  - pro: nothing is dropped
  - con: you get questions about very small notes
- (B) critical, high and medium need a fix commit or your answer; low needs a fix or a written reason; a wrong finding needs a written reason
  - pro: you are asked only when a real bug will stay
  - con: a low note can stay on the agent's own reason
- (C) only critical and high
  - pro: fastest
  - con: 5 medium bugs in PR #117 would not have stopped the gate
Recommended: B, PR #117 had 5 medium bugs, so medium must count; low notes are not worth a question to you
Answer: B (critical, high and medium need a fix commit or your answer; low needs a fix or a written reason; a wrong finding needs a written reason)
Trade-off accepted: a low note can stay on the agent's own reason

### A4: Can the review be skipped?

Context: source: the ticket says "or accepted A<n>", which means your saved answer. PR #113 skipped the review because of cost, and it did change gate code.; today the agent can skip the review and nothing stops it.
Options considered (the agent's analysis when the question was asked):
- (A) only with your saved answer that gives a reason, the same as the concept board skip
  - pro: small work stays quick
  - con: one more question for small work
- (B) never
  - pro: no hole
  - con: a one-line fix also pays for a review
- (C) the agent may skip when only docs or tests changed; else your answer is needed
  - pro: no question for a docs-only branch
  - con: one more rule in code
Recommended: C, a branch with no product code has nothing for this review, and every other skip stays with you
Answer: C (the agent may skip when only docs or tests changed; else your answer is needed)
Trade-off accepted: one more rule in code

### A5: Where in the last TDD step does the review check run?

Context: source: comments 1 and 2 of the ticket: "the review runs before the mutation gate and before the verify run".; `next` out of TDD first runs quick checks (pull request text, time per test file, test quality), then the mutation gate, which took more than 30 minutes in PR #113.
Options considered (the agent's analysis when the question was asked):
- (A) the quick checks and the review check report together; the mutation gate starts only when all are clean
  - pro: you see all that is missing at once
  - con: the review can run on code that a quick check still wants to change
- (B) the quick checks must pass first; only then the gate asks for the review
  - pro: the reviewer sees cleaner code
  - con: one more round of `next`
Recommended: A, all missing parts are visible at once, and a quick-check fix is mostly in tests, which need no new review (Q2 A)
Answer: A (the quick checks and the review check report together; the mutation gate starts only when all are clean)
Trade-off accepted: the review can run on code that a quick check still wants to change

### A6: What if product code changes after the mutation gate, during verify?

Context: source: not in the ticket. In PR #54 a macOS CI failure led to a product code fix (commit eb63124) after TDD.; the review check of Q5 runs when TDD ends. After that, nothing looks at new product code.
Options considered (the agent's analysis when the question was asked):
- (A) refuse until that change is reviewed and in the record
  - pro: no unreviewed code reaches the merge
  - con: one more small review for each late fix
- (B) print a warning with the commits, and go on
  - pro: no extra loop; you still see it in the pull request
  - con: unreviewed code can be merged
- (C) do nothing
  - pro: simplest
  - con: nobody knows
Recommended: A, a review of one small fix takes minutes, and it does not repeat the mutation gate or the verify run by itself
Answer: A (refuse until that change is reviewed and in the record)
Trade-off accepted: one more small review for each late fix

### A7: What must never count as a done review?

Context: source: a rule of definition-of-done (retro of PR #70 and #78): ask about empty state, two sessions, and false matches.; the record is a file that an agent writes. It can be empty, old, or from another branch.
Options considered (the agent's analysis when the question was asked):
- (A) refuse: no file; a file that cannot be read; no findings and no clear "no findings" line; a commit that is not in this branch; no reviewer name; a fix commit that does not exist
  - pro: each false pass that we know is closed
  - con: more error messages to test
- (B) refuse only a missing or unreadable file
  - pro: small
  - con: an empty file or a record of another branch passes
Recommended: A, each of these is cheap to check with git; two sessions share one run folder, and the last complete file wins, as for the other files there
Answer: A (refuse: no file; a file that cannot be read; no findings and no clear "no findings" line; a commit that is not in this branch; no reviewer name; a fix commit that does not exist)
Trade-off accepted: more error messages to test

### A8: Which flag turns the check off, and what is the default?

Context: source: the ticket proposes `WORKFLOW_REVIEW_BEFORE_VERIFY_ENABLED` (default true). The other checks of this skill are named `WORKFLOW_<X>_CHECK_ENABLED`.; the check now runs before the mutation gate too, so "before verify" is only half of it.
Options considered (the agent's analysis when the question was asked):
- (A) WORKFLOW_REVIEW_CHECK_ENABLED, default true
  - pro: same pattern as the 4 other checks; true for both places
  - con: not the name in the ticket
- (B) WORKFLOW_REVIEW_BEFORE_VERIFY_ENABLED, default true
  - pro: the name in the ticket
  - con: does not say that it also stops the mutation gate
- (C) the name of A, default false
  - pro: no change for anyone until they turn it on
  - con: the problem stays for everyone who does not know the flag
Recommended: A, it matches the other flags, and default true is needed to reach the target of 0 repeated runs
Answer: A (WORKFLOW_REVIEW_CHECK_ENABLED, default true)
Trade-off accepted: not the name in the ticket

### A9: What happens to work that is already open when the plugin is updated?

Context: source: your project rule: always keep backwards compatibility in mind. The ticket does not say.; a run that is in TDD would meet the new check at its next `next`. A run that is already in verify passed TDD with no record.
Options considered (the agent's analysis when the question was asked):
- (A) runs still in TDD get the check; runs already in verify or later do not
  - pro: the review had to be done anyway, only earlier; late runs are not sent back
  - con: a run in TDD sees one new error after the update
- (B) only runs that are opened after the update
  - pro: no surprise at all
  - con: old runs keep the problem
Recommended: A, the message says what to do, and the review is needed in that run in any case
Answer: A (runs still in TDD get the check; runs already in verify or later do not)
Trade-off accepted: a run in TDD sees one new error after the update

### A10: How do we prove that it worked?

Context: source: the ticket targets: verify runs repeated because of review fixes 1 to 0 (PR #54); mutation gate runs repeated 1 to 0 (PR #114, #117).; cost if we do nothing, from the ticket: about 10 minutes and a full CI round on 8 jobs in PR #54.
Options considered (the agent's analysis when the question was asked):
- (A) tests show that the mutation gate does not start without a review record, and this pull request itself uses the new order and must have 0 repeated runs because of review fixes
  - pro: measured before the merge, on real work
  - con: only one real pull request
- (B) the same, and also wait for the next 2 pull requests before the ticket is closed
  - pro: more real data
  - con: the ticket stays open for days
Recommended: A, the ticket asks for the retro of the next pull request too; we write that number there without holding this merge
Answer: A (tests show that the mutation gate does not start without a review record, and this pull request itself uses the new order and must have 0 repeated runs because of review fixes)
Trade-off accepted: only one real pull request

### A11: What is in and out of this work, and where do we test it?

Context: source: required parts of each definition of done (non-goals, test environment, test levels). The ticket does not list them.; the change is in skills/dev-workflow (gate, flag, SKILL.md), plus README, plugin version and an ADR.
Options considered (the agent's analysis when the question was asked):
- (A) in: skills/dev-workflow, README, plugin version, ADR. Out: changes in zero-trust-review, in the mutation engine, in verify, and any proof that the reviewer was a different agent. Tests: unit, integration, e2e and fuzz. Verified in the cloud container and in CI
  - pro: small and clear
  - con: a dishonest record is not detected
- (B) the same, and zero-trust-review also writes the record file by itself
  - pro: less work by hand after a full review
  - con: touches a second skill whose SKILL.md is near its size limit
Recommended: A, the record is short; the automatic file can be its own ticket if writing it by hand is a problem
Answer: A (in: skills/dev-workflow, README, plugin version, ADR. Out: changes in zero-trust-review, in the mutation engine, in verify, and any proof that the reviewer was a different agent. Tests: unit, integration, e2e and fuzz. Verified in the cloud container and in CI)
Trade-off accepted: a dishonest record is not detected

### A12: Must code that comes in from main be reviewed again?

Context: source: follows from your answer to Q2 (review only the part that is not reviewed yet). Work branches often merge main before the merge: PR #54, #114 and #117 did.; a merge of main brings product code of other pull requests into the branch. Sometimes a conflict is fixed by hand in the same merge.
Options considered (the agent's analysis when the question was asked):
- (A) commits that are already on main do not count; a conflict fix by hand in product code counts and needs a review of that part
  - pro: only code that this branch made is reviewed
  - con: the check must compare each merge with its two sides
- (B) commits that are already on main do not count, and merges are never checked
  - pro: simple
  - con: a wrong conflict fix passes with no look
- (C) everything new in the branch counts
  - pro: strictest
  - con: code of other pull requests is reviewed a second time
Recommended: A, main code was reviewed in its own pull request, but a conflict fix is new code that nobody saw
Answer: A: เทียบ code ใช้ git diff ก็พอแล้วไหม?
Trade-off accepted: none recorded (the answer picks no single option)

### A13: What is "docs" in the rule "only docs and tests need no new review"?

Context: source: follows from your answers to Q2 and Q4 (docs and tests need no review). In this repo SKILL.md is Markdown, but it tells the agent what to do.; the mutation tool of this repo treats Markdown as docs. The workflow guard treats only the docs/ folder as docs (hooks/workflow-guard.mjs:5).
Options considered (the agent's analysis when the question was asked):
- (A) docs = the docs/ folder, README, CHANGELOG and LICENSE; all other files that are not tests count as product code, also SKILL.md and settings files
  - pro: SKILL.md is reviewed as the behavior that it is
  - con: a spelling fix in SKILL.md after the review needs a short review
- (B) docs = every Markdown file
  - pro: fewer reviews
  - con: a branch that changes only SKILL.md is never reviewed
- (C) docs = only the docs/ folder, as in the guard
  - pro: one rule for both
  - con: a README fix needs a review
Recommended: A, SKILL.md is the product of this repo, and README has no effect on behavior
Answer: A (docs = the docs/ folder, README, CHANGELOG and LICENSE; all other files that are not tests count as product code, also SKILL.md and settings files)
Trade-off accepted: a spelling fix in SKILL.md after the review needs a short review

### A14: Which design do we build?

Context: source: step 2 of your workflow (choose from 2 or 3 designs before real work); the review happens after the draft pull request. `next` then checks the record, runs the mutation gate, and goes to verify.
Options considered (the agent's analysis when the question was asked):
- (A) no new step: the TDD gate and the verify gate read the record file; the agent writes review.json, and `status` and `next` say what is missing
  - pro: smallest change; open work, resume and the guard stay as they are
  - con: the step list does not show "review" by name
- (B) a new step "review" between TDD and verify; the mutation gate moves to the end of that step
  - pro: `status` shows clearly that the work is in review
  - con: step order, resume, the guard and old open runs must all change
- (C) as A, and a new command `workflow.mjs review` writes the record from the values that the agent gives
  - pro: a wrong value is refused when it is written, not later
  - con: one more command to learn, test and keep
Recommended: A, it closes the same hole with the least change, and `status` already lists what is missing before a slow run starts
Answer: B (a new step "review" between TDD and verify; the mutation gate moves to the end of that step)
Trade-off accepted: step order, resume, the guard and old open runs must all change

### A15: With the new step "review", when do the quick checks run?

Context: source: your answers to Q5 (quick checks and the review check report together) and Q14 (a new step). With a new step, the TDD step also needs its own exit check, so I must ask how both fit.; the quick checks are: pull request text, time per test file, and test quality. They run at the end of TDD today.
Options considered (the agent's analysis when the question was asked):
- (A) at the end of TDD, and again at the end of the review step together with the review record
  - pro: the reviewer does not lose time on code that will change; at the end you still see all errors at once
  - con: the quick checks run two times
- (B) only at the end of the review step; TDD closes when the pull request is open
  - pro: the quick checks run one time
  - con: the review can start on code that the quick checks refuse
Recommended: A, the quick checks are the fast part, and clean code before the review means fewer review rounds
Answer: A (at the end of TDD, and again at the end of the review step together with the review record)
Trade-off accepted: the quick checks run two times

### A16: What happens when the flag is false?

Context: source: follows from your answers to Q8 (flag) and Q14 (new step). Neither says what "off" does to the new step.; in plugin 2.33.0 `next` out of TDD runs the mutation gate and goes to verify.
Options considered (the agent's analysis when the question was asked):
- (A) no review step: the same steps as plugin 2.33.0
  - pro: a complete way back
  - con: the code keeps two paths, and both need tests
- (B) the review step stays, but it does not ask for the record
  - pro: one path in code
  - con: off is not the old behavior
Recommended: A, your rule is backwards compatibility, and only A gives the old behavior exactly
Answer: งั้นไม่ต้องมี flag ถ้าจะปิดต้องย้อน version เอาเอง
Trade-off accepted: none recorded (the answer picks no single option)

### A17: Where does work continue when the run folder is lost?

Context: source: follows from your answer to Q1 (the record is in the run folder). dev-workflow can continue from what the repo shows (skills/dev-workflow/steps.mjs:55).; a new cloud container has no run folder, so the review record and the mutation result are gone. Today such work continues at verify.
Options considered (the agent's analysis when the question was asked):
- (A) continue at the review step
  - pro: nothing passes without a review
  - con: the review and the mutation gate can run a second time after a lost container
- (B) continue at verify with a warning
  - pro: faster
  - con: a lost folder becomes a way past the review
Recommended: A, a lost folder is rare, and a way past the check would make the check weak
Answer: A: ส่วนใหญ่ฉันทำงานบน local machine อยู่แล้ว ไม่น่ามีปัญหา
Trade-off accepted: none recorded (the answer picks no single option)

### A18: Do you approve the definition of done?

Context: source: step 1 of your workflow: you confirm what "done" means before the design is locked. The list: https://claude.ai/artifact/1MBkXsRP3AazRCmHxEoXcZ; the list has 18 items. Quick, FlagOff and Resume follow your answers to Q15, Q16 and Q17; the page shows them as option A.
Options considered (the agent's analysis when the question was asked):
- (A) approve; if Q15, Q16 or Q17 is not A, change those items to match my answers
  - pro: the work goes on in this round
  - con: you see the changed text only in the ADR
- (B) something must change (write it in the note)
  - pro: the list is right before the design
  - con: one more round
Recommended: A, each item comes from one of your answers, and the last three follow what you pick here
Answer: A (approve; if Q15, Q16 or Q17 is not A, change those items to match my answers)
Trade-off accepted: you see the changed text only in the ADR

## Interface

A new step `review` sits between `tdd` and `verify` (A14). Its gate reads one record file, `RUN/review.json`.

```mermaid
flowchart LR
  tdd["next out of tdd: quick checks"] --> step["step review"]
  step --> agent["the reviewer finds bugs, the author fixes them"]
  agent --> file["RUN/review.json"]
  file --> judge["review.mjs: judge"]
  git["branch.mjs: commits and files from git"] --> judge
  judge --> gate["next out of review: quick checks and record"]
  gate -->|"all clean"| mutation["mutation gate"]
  mutation --> verify["step verify"]
  verify --> late["next out of verify: judge again"]
  late --> retro["step retro"]
```

### The record: `RUN/review.json`

The agent writes it. One entry in `reviews` per round, oldest first.

```json
{"reviews": [
  {"commit": "8d59b3c", "reviewer": "independent review subagent", "findings": [
    {"id": "F1", "severity": "high", "title": "a huge runs value hangs plan", "state": "fixed", "commits": ["fb26b6d"]},
    {"id": "F2", "severity": "medium", "title": "a claim-only entry passes", "state": "accepted", "answer": "A20"},
    {"id": "F3", "severity": "low", "title": "the note is long", "state": "kept", "reason": "it names the file"},
    {"id": "F4", "severity": "high", "title": "a race in the reader", "state": "refuted", "reason": "one process reads it"}]},
  {"commit": "c4f95f4", "reviewer": "independent review subagent", "findings": [], "noFindings": true}]}
```

| Field | Rule |
|---|---|
| `commit` | a commit of this branch; each round is the same commit as the round before it, or a later one |
| `reviewer` | not empty |
| `findings` | empty only with `noFindings: true`; ids are unique in the file |
| `severity` | `critical`, `high`, `medium` or `low` |
| `state: fixed` | `commits`: one or more commits of this branch, each after the reviewed commit |
| `state: accepted` | `answer`: the id of the user's answer in `answers.md` |
| `state: kept` | `reason`; only for `low` |
| `state: refuted` | `reason` |
| `skipped` | in place of `reviewer` and `findings`: `{"commit": "...", "skipped": "A21"}`, the user's answer with a reason (A4) |

An unknown key is an error that names the key.

### Which code still needs a review

Take each commit after the last reviewed commit that is not on the default branch. It needs a review when it changes product code and no finding lists it as its fix. A merge commit counts only for what was changed by hand in it (`git show --remerge-diff`; git older than 2.35: the combined diff). The next round covers only `<last reviewed commit>..HEAD` (A2).

Product code is each file that is not a test and not docs. Docs are `docs/`, `README`, `CHANGELOG` and `LICENSE` (A13). A branch with no product code needs no record; `next` prints `review: not needed (only docs and tests changed)`.

### Commands of `workflow.mjs`

| Command | Change | Errors |
|---|---|---|
| `status` | in step `review`, `needs` lists what the record misses | as today |
| `next` out of `tdd` | the pull request body, time per test file, and test quality (static, branch, blank); then step `review`. It starts no mutation engine | exit 1 with all errors; exit 2 for a missing `--test-cmd` or `--cover-cmd`, as today |
| `next` out of `review` | the record and the same quick checks, reported together; then the mutation gate and the test-quality kill check; then step `verify` | exit 1 `review: ...` lines; `mutation check: not run yet` while one check fails |
| `next` out of `verify` | also: no unreviewed product code. It starts no mutation engine | exit 1 `review: commit <sha> changes <files> and nobody reviewed it: review <last>..HEAD and add a round to RUN/review.json` |
| `skip` | refused in step `review`: the message names the `skipped` field | exit 1 |

### Modules in `skills/dev-workflow/`

| Module | Exports |
|---|---|
| `review.mjs` (new, pure) | `parseReview(text) -> { reviews, errors }`; `isProduct(path) -> boolean`; `judgeReview({ reviews, commits, answers }) -> { ok, errors, notes }` |
| `branch.mjs` (new, git) | `branchCommits(root, base) -> [{ sha, parents, files }]`, oldest first, without commits of the default branch; `files` of a merge are the ones changed by hand; `baseRef(root)` moves here from `workflow.mjs` |
| `steps.mjs` | `STEPS` gets `review`; `gate('review')` and `gate('verify')` read `ev.review`; `inferStep` gives `review` for a pull request with no passing verify file (A17) |
| `io.mjs` | `evidence()` adds `review: { ok, errors, notes }` |

### Open runs and turning it off

A run in `tdd` goes to `review`. A run that is already in `verify` or later has no `reviewed: true` in its state, so `next` out of `verify` does not check it (A9). There is no flag: to turn the step off, install an earlier plugin version (A16).

## Consequences

Trade-offs we accepted:

- A1: the agent writes the file, so code cannot prove that the review was good
- A3: a low note can stay on the agent's own reason
- A4: one more rule in code
- A5: the review can run on code that a quick check still wants to change
- A6: one more small review for each late fix
- A7: more error messages to test
- A8: not the name in the ticket
- A9: a run in TDD sees one new error after the update
- A10: only one real pull request
- A11: a dishonest record is not detected
- A13: a spelling fix in SKILL.md after the review needs a short review
- A14: step order, resume, the guard and old open runs must all change
- A15: the quick checks run two times
- A18: you see the changed text only in the ADR

Changed after the Interface was approved: a merge is read with `git merge-tree --write-tree` (git 2.38+), not `git show --remerge-diff`. The second one shows nothing when a conflict was closed by keeping one side whole (delete against change, a binary file), so such a choice went unreviewed (finding F1 of the review of this branch). Older git compares both sides with their merge base and can only ask for more review.

Added after the retro of this branch (Nut: fix all of them in this pull request):

- The quick checks run two times (A15), but the second time costs seconds when nothing changed: `next` keeps a clean result in `RUN/quick-checks.json` and uses it again while the commit, the merge base, the commands, the flags, the environment and the scripts of the checks are the same and the work tree is clean (`quick.mjs`).
- The kill check leaves out an old test that checks the same as before; see ADR 0028.
- The details of the quick checks and the mutation gate moved from SKILL.md to `skills/dev-workflow/gates.md`.

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:8852208458351f99 -->

- [ ] Step (happy, fail, edge): workflow.mjs has a step "review" between tdd and verify; status shows it and what it still needs (A14)
- [ ] Quick (happy, fail, edge): next out of tdd runs the quick checks as today (pull request body, time per test file, test quality static, branch and blank) and moves to review; it does not run the mutation engine (A15)
- [ ] Gate (happy, fail, edge): next out of review checks the review record and the quick checks and reports every error together; the mutation engine starts only when all of them are clean, and a passing mutation gate moves the run to verify (A5)
- [ ] Record (happy, fail, edge): the record is RUN/review.json: one entry per review round with the reviewed commit, the reviewer name and each finding (severity, title, what happened to it); it works for a zero-trust-review run and for one review subagent (A1)
- [ ] Delta (happy, fail, edge): product code that changed after the last reviewed commit is refused unless its commit is listed as the fix of a finding; the error names the commits, the files and the range to review; a new round for only that range closes it (A2)
- [ ] Merge (happy, fail, edge): commits that are already on the default branch do not count; a hand-made change inside a merge commit counts when it is in product code (git show --remerge-diff; git older than 2.35 uses the combined diff, which can ask for more, never for less) (A12)
- [ ] DocFiles (happy, fail, edge): docs are the docs/ folder, README, CHANGELOG and LICENSE; each other file that is not a test is product code, also SKILL.md and settings files (A13)
- [ ] Findings (happy, fail, edge): a critical, high or medium finding needs a fix commit or the user's saved answer; a low finding needs a fix commit or a reason; a refuted finding needs a reason; else the gate stays shut and names the finding (A3)
- [ ] Skip (happy, fail, edge): a branch that changes only docs and tests passes with no record and says so; for any other branch only the user's saved answer with a reason replaces the review; the quick checks and the mutation gate still run (A4)
- [ ] Refuse (happy, fail, edge): the gate refuses a missing or unreadable record, a round with no findings and no clear "no findings" mark, a commit that is not in this branch, a missing reviewer name, and a fix commit that does not exist (A7)
- [ ] Late (happy, fail, edge): next out of verify refuses product code that no review saw, with the same rule as Delta; it does not run the mutation gate again (A6)
- [ ] OldRuns (happy, fail, edge): a run that is in tdd at the update goes through review; a run that is already in verify or later goes on with no review check (A9)
- [ ] Resume (happy, fail, edge): with the run folder gone, status --slug resumes at review when the pull request exists and docs/verify/<slug>.md does not pass (A17)
- [ ] NoFlag (happy, fail, edge): the review step has no flag; to turn it off, install an earlier plugin version; README says so (A16)
- [ ] Docs (happy, fail, edge): SKILL.md, README and the evals say the new order; SKILL.md stays under its 16,000 byte cap (A11)
- [ ] NoRerun (happy, fail, edge): this pull request itself uses the new order: 0 verify runs and 0 mutation gate runs are repeated because of review fixes (A10)
- [ ] Ci (happy, fail, edge): all CI jobs are green on the last commit (A11)

- feature flag: none: no flag; to turn the step off, install an earlier plugin version (A16 replaces A8) (A16)
- backward compat: a run in tdd goes through the review step; runs already in verify or later are not checked (A9)
- non-goals: changes in zero-trust-review, the mutation engine or the verify skill, proof that the reviewer was a different agent (A11)
- verify env: [cloud] tests and a real run of workflow.mjs on a fixture repo, and this pull request as the first real use; [ci] CI green (A11)
- test tiers: unit, integration, e2e, fuzz (A11)
