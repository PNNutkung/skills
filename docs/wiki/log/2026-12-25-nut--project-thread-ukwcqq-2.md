---
type: note
branch: nut/project-thread-ukwcqq
written: "2026-12-25T21:06Z"
commit: 6811201e5
code: 5dfcb57d6493
state: open
lessons: ""
---

## Goal

- [Issue 155](https://github.com/PNNutkung/skills/issues/155): two pages of answers before the code, and a merge choice for one pull request that `workflow.mjs merge-check` tests ([ADR 0044](../../adr/0044-fewer-waits.md)).

## Done

- The user approved the DoD, the Interface and the merge on conditions (Q14 B: a CI job that never got a machine after 2 reruns does not stop it).
- Tests and code of all parts are here. `merge.mjs` of dev-workflow holds `merge-check`.
- Pull request 152 is merged in, with no hand-made conflict change in product code.
- Review round 1 had 15 findings, round 2 had 7, all fixed.

## Tried, and it failed

- To judge only the merges that are in HEAD: a squash or a rebase takes a hand-made merge out of the history. The code reads the reflog tips too.
- To read `answers.md` of the workflow run only: the earlier answers are next to the DoD.

## Left, and the next step

1. Review round 3 over the last fixes, then the mutation gate, verify (16 items, with a real two-page trial) and retro.
2. Then the merge on the conditions of A3 to A5 and A14 in the ADR.

## Skills to use

- dev-workflow, definition-of-done, paired-agent-tdd, verify, wiki, retro
