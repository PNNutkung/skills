---
type: note
branch: nut/project-thread-c3st1e
written: "2027-01-02T16:28Z"
commit: 8649a846a
code: 8026d1a831b2
state: closed
lessons: ["verify-real-runs.md"]
---

## Goal

- Fix the eight open issues of verify in one pull request: #193 to #199 and #205 (ADR 54). The user approved the plan and the merge of this pull request on 2027-01-02.

## Done

- The code, the tests and the documents of all eight issues.
- Four rounds of independent review, and a judge for the mutants that survived. The judge found a bug: a variable with the name `get` in a field value was read as the name of a member. Its first fix was wrong too, and round 3 found that.
- The mutation gate: 93.6 %, and the judge called each of the 17 mutants that survive equivalent.
- The real runs are in `docs/verify/verify-issues/`: `scene.mjs`, `random.mjs` and `files.mjs`; the results are in `docs/verify/verify-issues.md`. The first play of the scenes found one bug: a lost `## Cases:` section was not noticed when nobody gave the `plan` command. It is fixed.

## Tried, and it failed

- Shared code in `lib/` for the default branch: an npx install of one skill does not bring `lib/` (#116). Byte copies, checked by `rules/checks/copies.mjs`, work.

## Left, and the next step

- The merge, when CI is green. The finds that are left are issues #207, #208 and #209. Three retro proposals wait for an answer.

## Skills to use

- dev-workflow, zero-trust-review, verify, retro.
