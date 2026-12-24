---
type: note
branch: nut/project-thread-h7wo12
written: "2026-12-24T18:38Z"
commit: 3f7e06fef
code: 0d1625bf8ade
state: open
lessons: ""
---

## Goal

- Facts before code, for a feature, a bug, a security fix and verify: issue #144, PR #145, [ADR 0041](../../adr/0041-gather-facts.md).

## Done

- `skills/gather-facts`: `facts.mjs` saves one facts file for each branch and checks every `file:line` → `node --test skills/gather-facts/*.test.mjs`.
- `hooks/facts-guard.mjs` and `hooks/facts-remind.mjs` → `node --test hooks/facts-*.test.mjs`.
- dev-workflow, definition-of-done and verify read the facts of the branch → `workflow.test.mjs`, `skills/verify/facts-check.test.mjs`.

## Tried, and it failed

- A lock file for the store: it can stay behind after a crash, so a save makes a new file for each `rev`.
- `wx` for a part file: a reader can see it half written. `linkSync` of a finished file is atomic.

## Left, and the next step

1. An independent review, then `workflow.mjs next` (mutation gate).
2. Real runs with `claude -p` for each kind of work, in `docs/verify/gather-facts.md`.
3. An issue for the other copies of the shell parser in `hooks/`.

## Skills to use

- dev-workflow, zero-trust-review, verify, retro, wiki
