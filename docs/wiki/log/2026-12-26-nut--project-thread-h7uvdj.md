---
type: note
branch: nut/project-thread-h7uvdj
written: "2026-12-26T02:30Z"
commit: dadce2aab
code: 51fc27db752a
state: open
lessons: ""
---

## Goal
- Options on question pages follow the Kigou layout, for every skill that asks questions ([#173](https://github.com/PNNutkung/skills/issues/173), [ADR 47](../../adr/0047-kigou-options.md)).

## Done
- `parseQuestions` keeps the Kigou lines below an option, a line of the box and the reason; the page shows them as rows.
- `check`, `page` and `dod.mjs questions` refuse a line over 25 words in an open question.
- `dod.mjs adr` writes each detail as a `- detail:` line.

## Tried, and it failed
- `dark:` classes on `li::before` never matched, so the signs were dark on dark. The rule is written out now.
- `li` as a grid for the sign column: code and bold parts became cells. A hanging indent works.
- The code-span rule of `renderMarkdown` in `splitText`: one stray backtick in a title hid all rows and the limit.

## Left, and the next step
- Review round 1 is done: 7 findings, all fixed.
- Mutation gate, verify (the Phone item needs the user), retro, merge.

## Skills to use
- dev-workflow, verify, retro
