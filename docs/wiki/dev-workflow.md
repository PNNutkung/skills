---
type: topic
title: dev-workflow steps
summary: The 8 steps of a work item, what each gate needs, why the order is so, and how a run is lost or continued.
covers: ["skills/dev-workflow/SKILL.md", "skills/dev-workflow/steps.mjs", "hooks/workflow-guard.mjs"]
checked: 7c5711042
hash: d4c4abdd19df
---

## How it works now

- The steps are intake, dod, board, lock, tdd, review, verify, retro. `workflow.mjs next` opens the next step only with evidence of the last one ([dev-workflow/SKILL.md](../../skills/dev-workflow/SKILL.md)).
- Intake reads the facts file of the branch, which `gather-facts` saves; there is no second file. `next` refuses while the facts are missing, or a cited file changed in the default branch ([ADR 41](../adr/0041-gather-facts.md)). A speed or size task also needs `measure.md` ([ADR 4 A11](../adr/0004-dev-workflow.md)).
- The `skip` command works only for the board, with the user's saved answer and a reason. The user can also skip one review, with a reason in `RUN/review.json`. The DoD, verify and retro are always needed ([ADR 4 A5](../adr/0004-dev-workflow.md), [ADR 34 A4](../adr/0034-review-before-verify.md)).
- The board has 2 or more variants. There is no upper limit ([ADR 4 A10](../adr/0004-dev-workflow.md)).
- The user answers 2 pages before the code: the questions with the design choice last, then one plan (DoD, Interface, ticket, merge choice). A plan that changed after the approval shuts the lock ([ADR 44](../adr/0044-fewer-waits.md)).
- Leaving tdd needs a pull request body with Why, Expected outcome, If we do nothing and How we know, and clean quick checks ([gates.md](../../skills/dev-workflow/gates.md)).
- Review comes **before** the mutation gate and verify, because each review fix made these slow steps run again: a full verify rerun and a CI round in PR 54, a second mutation run in PR 114 and in PR 117 ([ADR 34](../adr/0034-review-before-verify.md)).
- The mutation gate runs out of review, not out of tdd. The quick checks run out of both ([ADR 34 A15](../adr/0034-review-before-verify.md)).
- `RUN/review.json` holds each round: the reviewed commit, the reviewer and each finding. A critical, high or medium finding needs a fix commit or the user's answer. A low one needs a fix or a written reason ([ADR 34 A3](../adr/0034-review-before-verify.md)).
- Product code that changes after the review needs a new round, for that part only. A branch with only docs and tests needs no review. `SKILL.md` counts as product code ([ADR 34 A13](../adr/0034-review-before-verify.md)).
- Verify evidence must come from the env names booked in the ADR (`[cloud]`, `[ci]`), and each booked name needs a passing item ([ADR 5](../adr/0005-verify-env-check.md)).
- Retro runs before the merge, so the approved fixes land in the same pull request ([ADR 4 A3](../adr/0004-dev-workflow.md)).
- `next` out of retro needs a closed work note and a clean `wiki.mjs check` ([ADR 38](../adr/0038-llm-wiki.md)).
- `merge-check` tells if this one pull request may merge on the choice made with the plan, else it lists each reason to ask ([gates.md](../../skills/dev-workflow/gates.md)).
- `workflow-guard` denies product code before the lock, and a merge before verify, retro and `merge-check`, while a run is open on the branch ([workflow-guard.mjs](../../hooks/workflow-guard.mjs)).
- Start the TDD step in a new session with the ADR as its input. The main model pays for its whole chat again in each step ([ADR 53](../adr/0053-skill-cost.md)).

## Tried, and it failed

- Review near the end of the work → the slow steps ran 2 times. ADR 34 moved it ([ADR 34](../adr/0034-review-before-verify.md)).
- `git show --remerge-diff` to read a merge → it shows nothing when a conflict was closed by keeping one side whole. The code uses `git merge-tree --write-tree` ([ADR 34](../adr/0034-review-before-verify.md)).
- A flag to turn the review step off → the user refused it. To go back, install an earlier plugin version ([ADR 34 A16](../adr/0034-review-before-verify.md)).
- An env that is only free text → a skipped env passed with no notice, so the ADR books names in brackets ([ADR 5](../adr/0005-verify-env-check.md)).

## Traps

- With no open run `workflow-guard` blocks nothing. So a lost run folder means that a merge without retro is possible ([ADR 4 A19](../adr/0004-dev-workflow.md)).
- The run folder is outside git and is lost with the container. `status --slug` finds the step again from the ADR, the pull request and the verify file ([dev-workflow/SKILL.md](../../skills/dev-workflow/SKILL.md)).
- `WORKFLOW_GUARD_ENABLED` is `true` by default. Answers A1 and A8 of ADR 4 still say `false`; they were amended ([ADR 4](../adr/0004-dev-workflow.md)).
- The review record is written by the agent. Code cannot prove that the review was good or that the reviewer was another agent ([ADR 34](../adr/0034-review-before-verify.md)).
- Two open branches can take the same ADR number or plugin version. `dod.mjs numbers` shows the free ones, and `dod.mjs renumber` moves yours after another merge ([ADR 51](../adr/0051-free-numbers.md), [dev-workflow/SKILL.md](../../skills/dev-workflow/SKILL.md)).
- Before you write a guard or a gate, list every form of the command it must see and every state it must read: squash, rebase, fork, torn file, taken-back answer. Write one test for each. In PR 167 the review found 25 such and other problems one by one, in 3 rounds ([PR 167](https://github.com/PNNutkung/skills/pull/167)).
- `next` runs the quick checks 2 times, but uses a clean result again while nothing changed. Delete `RUN/quick-checks.json` after a change in files that git ignores ([gates.md](../../skills/dev-workflow/gates.md)).

## Open work

- `next` does not see source commits after the gate or after verify ([#104](https://github.com/PNNutkung/skills/issues/104)). Only `merge-check` does.
- Run the ratchet check before the push ([#118](https://github.com/PNNutkung/skills/issues/118)).
