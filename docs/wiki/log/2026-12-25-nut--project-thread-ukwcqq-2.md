---
type: note
branch: nut/project-thread-ukwcqq
written: "2026-12-25T18:18Z"
commit: c627854fa
code: e3b0c44298fc
state: open
lessons: ""
---

## Goal

- [Issue 155](https://github.com/PNNutkung/skills/issues/155): two pages of answers before the code, and a merge choice for one pull request that `workflow.mjs merge-check` tests ([ADR 0044](../../adr/0044-fewer-waits.md)).

## Done

- The user approved the DoD, the Interface and the merge on conditions (Q14 B: a CI job that never got a machine after 2 reruns does not stop it).

## Tried, and it failed

- Nothing yet.

## Left, and the next step

1. Tests first (from the Interface), then the code in `skills/definition-of-done/`, `skills/dev-workflow/`, `skills/verify/`, `skills/retro/` and `hooks/workflow-guard.mjs`.
2. Review, mutation gate, verify, retro. Then the merge on the conditions of A3 to A5 and A14 in the ADR.
3. The pull request 152 changes `workflow.mjs`, `flags.mjs` and `SKILL.md` of dev-workflow too. A conflict fixed by hand in product code means: ask the user before the merge.

## Skills to use

- dev-workflow, definition-of-done, paired-agent-tdd, verify, wiki, retro
