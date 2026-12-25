---
type: note
branch: nut/project-thread-ukwcqq
written: "2026-12-25T21:46Z"
commit: 9334940dd
code: 74f4c95f5f4e
state: open
lessons: ""
---

## Goal

- [Issue 155](https://github.com/PNNutkung/skills/issues/155): two pages of answers before the code, and a merge choice for one pull request that `workflow.mjs merge-check` tests ([ADR 0044](../../adr/0044-fewer-waits.md)).

## Done

- The user approved the DoD, the Interface and the merge on conditions (Q14 B: a CI job that never got a machine after 2 reruns does not stop it).
- Tests and code of all parts are here. `merge.mjs` of dev-workflow holds `merge-check`.
- Pull request 152 is merged in, with no hand-made conflict change in product code.
- Review: 4 rounds, all findings fixed but 2 low ones (a run that GitHub cancelled with no check asks the user; a later `Merge C` does not end a yes for one commit).

## Tried, and it failed

- To judge only the merges that are in HEAD: a squash or a rebase takes a hand-made merge out of the history. The code reads the reflog tips too.
- To read `answers.md` of the workflow run only: the earlier answers are next to the DoD.
- To import `io.mjs` of dev-workflow beside `workflow-guard.mjs` in a test: in Node 26 the guard then gets a half-made module and turns itself off. Import it after the guard.

## Left, and the next step

1. The mutation gate (its trial left 13 mutants, now with a test each but the timeout constant of `merge.mjs`), verify (16 items, with a real two-page trial) and retro.
2. Then the merge on the conditions of A3 to A5 and A14 in the ADR.

## Skills to use

- dev-workflow, definition-of-done, paired-agent-tdd, verify, wiki, retro
