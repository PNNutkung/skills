---
type: note
branch: nut/project-thread-ukwcqq
written: "2026-12-26T00:06Z"
commit: dbdcd5bc2
code: cd5530fe0065
state: closed
lessons: ["dev-workflow.md", "dod-and-adr.md", "verify.md"]
---

## Goal

- [Issue 155](https://github.com/PNNutkung/skills/issues/155): two pages of answers before the code, and a merge choice for one pull request that `workflow.mjs merge-check` tests ([ADR 0044](../../adr/0044-fewer-waits.md)).

## Done

- The user approved the DoD, the Interface and the merge on conditions (Q14 B: a CI job that never got a machine after 2 reruns does not stop it).
- Tests and code of all parts are here. `merge.mjs` of dev-workflow holds `merge-check`.
- Pull request 152 is merged in, with no hand-made conflict change in product code.
- Review: 6 rounds, all findings fixed but 2 low ones (a run that GitHub cancelled with no check asks the user; a later `Merge C` does not end a yes for one commit).

## Tried, and it failed

- To judge only the merges that are in HEAD: a squash or a rebase takes a hand-made merge out of the history. The code reads the reflog tips too.
- To read `answers.md` of the workflow run only: the earlier answers are next to the DoD.
- To import `io.mjs` of dev-workflow beside `workflow-guard.mjs` in a test: in Node 26 the guard then gets a half-made module and turns itself off. Import it after the guard.

## Left, and the next step

1. The mutation gate passed, verify has 16 of 16 items, the retro is in the log. The merge follows on the conditions of A3 to A5 and A14 in the ADR.
2. The 3 retro proposals wait for the user's answers. Run `retro.mjs log` again after them: it updates the same line.

## Skills to use

- dev-workflow, definition-of-done, paired-agent-tdd, verify, wiki, retro
