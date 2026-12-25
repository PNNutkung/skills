---
type: note
branch: nut/project-thread-snauhk
written: "2026-12-25T00:56Z"
commit: 0c4e3a226
code: 689d25107d1c
state: open
lessons: ""
---

## Goal

- Exam cases for the `wiki` skill, so that a change of its text can be scored ([ADR 38 A21](../../adr/0038-llm-wiki.md)).

## Done

- 3 practice cases in `evals/wiki/` → each passed 3 of 3 runs with the skill and 0 of 3 without it, $1.53 ([exam/README.md](../../../tools/exam/README.md)).

## Tried, and it failed

None.

## Left, and the next step

1. The exam session writes 2 hidden cases and runs the baseline of `wiki`. Then add its row to `tools/exam/baseline.json` ([exam/README.md](../../../tools/exam/README.md)).

## Skills to use

- `wiki`, to close this note before the merge.
