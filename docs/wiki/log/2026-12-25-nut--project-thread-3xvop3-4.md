---
type: note
branch: nut/project-thread-3xvop3
written: "2026-12-26T02:18Z"
commit: 16f4d1d9d
code: 137b9511389d
state: closed
lessons: ["retro-and-exam.md", "ci.md"]
---

## Goal

Refuse an exam case that also passes with no skill (issue 124, ADR 45, PR 4a of the loop).

## Done

- `exam.mjs bare` runs each case with an empty plugin and saves the result in `bare.json`; the hidden results stay in the private repo.
- `baseline` writes no score for a skill with a weak or unchecked case. `bare-check` does the same for CI, with no model.
- All 82 cases of the 16 skills were checked for real: 10 were weak (9 practice, 1 hidden), and each one needed 1 rewrite. Now 0 are weak. The 8 changed skills have new rows, all 1.0.
- The weekly text says that the task is on and asks before it pays for an exam.

## Tried, and it failed

- `--ablation with-without` for this check → it pays for the runs with the skill too, and the grader "skill was used" always fails with no skill, so no case ever looks weak.

## Left, and the next step

1. PR 4b: cut rounds and the monthly refresh.
2. The baseline rows of definition-of-done, mutation, paired-agent-tdd, retro and verify are old, because main changed their text. Renew a row before a loop round on that skill (1.5 to 2.7 USD each).
3. In PR 4b or the first refresh: the graders of `zero-trust-review/old-hazard` accept some wrong answers (they look for 1 word), and `ai-code-delivery/leaf-depth` and `retro/where-it-goes` pass 1 of 3 times with no skill.

## Skills to use

- verify, retro, wiki; `tools/exam/README.md` for the exam
