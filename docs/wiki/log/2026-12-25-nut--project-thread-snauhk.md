---
type: note
branch: nut/project-thread-snauhk
written: "2026-12-25T01:01Z"
commit: 04650ccbf
code: acb60fcf4600
state: closed
lessons: ["retro-and-exam.md"]
---

## Goal

- Exam cases for the `wiki` skill, so that a change of its text can be scored ([ADR 38 A21](../../adr/0038-llm-wiki.md)).

## Done

- 3 practice cases in `evals/wiki/` → each passed 3 of 3 runs with the skill and 0 of 3 without it, $1.53 ([exam/README.md](../../../tools/exam/README.md)).
- The row of `wiki` in `baseline.json`: practice 1.0, hidden 1.0, $1.55 → the exam can show that the text gets worse, not better ([baseline.json](../../../tools/exam/baseline.json)).

## Tried, and it failed

None.

## Left, and the next step

1. Merge when CI is green and the user agrees.

## Skills to use

- `wiki`, to close this note before the merge.
