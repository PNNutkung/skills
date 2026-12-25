---
type: note
branch: nut/project-thread-3xvop3
written: "2026-12-25T06:16Z"
commit: ad667b1a3
code: 28ca2a8e3fd2
state: closed
lessons: ["retro-and-exam.md"]
---

## Goal

Give the proposer (the skill `improve`) its own exam cases, and prepare the first real round of the loop.

## Done

- 3 practice cases in `evals/improve/`: each passes with the skill 3 of 3 times and fails without it.
- The baseline row of the proposer: 1.0 practice and 1.0 hidden. So the exam can show that a change makes it worse, not better.
- `cases.test.mjs` counts the proposer as a skill, as `exam.mjs check` does.
- `improve.mjs next` puts a problem that the user named before the most frequent one. Without this, a named problem never got its turn.
- The text cap is the text of main plus 2,000 bytes again, set after #145.

## Tried, and it failed

- A case for issue 102 (a later write fails after an earlier one) → 4 behaviour cases passed all 12 runs, and 3 of them also passed all 9 runs with no skill: today's model asks the question itself. So no case can show the problem.
- A case that asks only for "cut or add" → it passes with no skill too. It now also asks what the exam session needs.

## Left, and the next step

1. The baseline row of dev-workflow after #145 changed its text, from the exam session.
2. The first real round, on issue 157.

## Skills to use

- wiki, retro; `tools/exam/README.md` for the exam
