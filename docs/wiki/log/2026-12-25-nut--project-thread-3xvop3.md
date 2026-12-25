---
type: note
branch: nut/project-thread-3xvop3
written: "2026-12-25T01:08Z"
commit: c8c350cf2
code: add6f32b92d7
state: open
lessons: ""
---

## Goal

Give the proposer (the skill `improve`) its own exam cases, and prepare the first real round of the loop.

## Done

- 3 practice cases in `evals/improve/`: each passes with the skill 3 of 3 times and fails without it.
- The text cap is the text of main plus 2,000 bytes again.

## Tried, and it failed

- A case for issue 102 (a later write fails after an earlier one) → 4 behaviour cases passed all runs, also with no skill: today's model asks the question itself. So no case can show the problem.
- A case that asks only for "cut or add" → it passes with no skill too. It now also asks what the exam session needs.

## Left, and the next step

1. The 2 hidden cases and the baseline row of the proposer, from the exam session.
2. The user chooses the problem of the first real round.

## Skills to use

- wiki, retro; `tools/exam/README.md` for the exam
