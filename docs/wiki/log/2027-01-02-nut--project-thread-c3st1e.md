---
type: note
branch: nut/project-thread-c3st1e
written: "2027-01-02T14:59Z"
commit: d187cca5a
code: 8026d1a831b2
state: open
lessons: ""
---

## Goal

- Fix the eight open issues of verify in one pull request: #193 to #199 and #205 (ADR 54). The user approved the plan and the merge of this pull request on 2027-01-02.

## Done

- The code, the tests and the documents of all eight issues.
- Four rounds of independent review, and a judge for the mutants that survived. The judge found a bug: a variable with the name `get` in a field value was read as the name of a member. Its first fix was wrong too, and round 3 found that.
- The real runs will be in `docs/verify/verify-issues/`: `scene.mjs` and `random.mjs`. The first play of the scenes found one bug: a lost `## Cases:` section was not noticed when nobody gave the `plan` command. It is fixed.

## Tried, and it failed

- Shared code in `lib/` for the default branch: an npx install of one skill does not bring `lib/` (#116). Byte copies, checked by `rules/checks/copies.mjs`, work.

## Left, and the next step

- The mutation gate, `docs/verify/verify-issues.md`, the retro, then the merge.

## Skills to use

- dev-workflow, zero-trust-review, verify, retro.
