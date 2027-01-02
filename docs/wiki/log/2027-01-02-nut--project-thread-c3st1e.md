---
type: note
branch: nut/project-thread-c3st1e
written: "2027-01-02T12:44Z"
commit: c67653881
code: 143caba3d53e
state: open
lessons: ""
---

## Goal

- Fix the eight open issues of verify in one pull request: #193 to #199 and #205 (ADR 54). The user approved the plan and the merge of this pull request on 2027-01-02.

## Done

- The code, the tests and the documents of all eight issues.
- `docs/verify/verify-issues/` has the real runs: `scene.mjs` and `random.mjs`. The first play of the scenes found one bug: a lost `## Cases:` section was not noticed when nobody gave the `plan` command. It is fixed.

## Tried, and it failed

- Shared code in `lib/` for the default branch: an npx install of one skill does not bring `lib/` (#116). Byte copies, checked by `rules/checks/copies.mjs`, work.

## Left, and the next step

- The independent review, the mutation gate, `docs/verify/verify-issues.md`, the retro, then the merge.

## Skills to use

- dev-workflow, zero-trust-review, verify, retro.
