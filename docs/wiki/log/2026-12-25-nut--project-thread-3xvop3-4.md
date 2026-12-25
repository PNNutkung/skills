---
type: note
branch: nut/project-thread-3xvop3
written: "2026-12-25T18:46Z"
commit: 3417c72b2
code: bc127e4e72a0
state: open
lessons: ""
---

## Goal

Refuse an exam case that also passes with no skill (issue 124, ADR 45, PR 4a of the loop).

## Done

- `exam.mjs bare` runs each case with an empty plugin and saves the result in `bare.json`; the hidden results stay in the private repo.
- `baseline` writes no score for a skill with a weak or unchecked case. `bare-check` does the same for CI, with no model.
- The weekly text says that the task is on and asks before it pays for an exam.

## Tried, and it failed

- `--ablation with-without` for this check → it pays for the runs with the skill too, and the grader "skill was used" always fails with no skill, so no case ever looks weak.

## Left, and the next step

1. The exam session runs `bare` on all cases and rewrites the weak ones, at most 30 USD in all. CI is red until `bare.json` covers the practice cases.
2. Verify, retro, then PR 4b: cut rounds and the monthly refresh.

## Skills to use

- verify, retro, wiki; `tools/exam/README.md` for the exam
