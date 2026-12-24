---
type: note
branch: nut/project-thread-h7wo12
written: "2026-12-24T22:35Z"
commit: ec33a9b38
code: 7644b0d486fe
state: open
lessons: ""
---

## Goal

- Facts before code, for a feature, a bug, a security fix and verify: issue #144, PR #145, [ADR 0041](../../adr/0041-gather-facts.md).

## Done

- `skills/gather-facts`: `facts.mjs` saves one facts file for each branch and checks every `file:line` → `node --test skills/gather-facts/*.test.mjs`.
- `hooks/facts-guard.mjs` and `hooks/facts-remind.mjs` → `node --test hooks/facts-*.test.mjs`.
- dev-workflow, definition-of-done and verify read the facts of the branch → `workflow.test.mjs`, `skills/verify/facts-check.test.mjs`.
- Review: 4 rounds, 25 findings, all fixed with tests or written in Limits of the ADR. `shell.mjs` is now a lexer; random lines gave the same files as a real `bash`.
- Issue #149 holds the other copies of the shell parser.

## Tried, and it failed

- A lock file for the store: it can stay behind after a crash, so a save makes a new file for each `rev`.
- `wx` for a part file: a reader can see it half written. `linkSync` of a finished file is atomic.
- Regexes on the text of a command: each fix broke another line (`[[ a > b ]]`, `$((1<<n))`, `\"`).

## Left, and the next step

1. The mutation gate (score 100) and verify (16 of 16 items, `docs/verify/gather-facts.md`) are done.
2. Retro: 2 proposals wait for the answer of the user. Then merge, when the user says so.

## Skills to use

- dev-workflow, zero-trust-review, verify, retro, wiki
