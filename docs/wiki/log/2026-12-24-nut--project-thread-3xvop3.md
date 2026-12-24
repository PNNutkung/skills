---
type: note
branch: nut/project-thread-3xvop3
written: "2026-12-24T17:43Z"
commit: f46fa9c0e
code: de6dd5f428f7
state: open
lessons: ""
---

## Goal

- PR 3a of the RSI loop ([ADR 0039](../../adr/0039-rsi-gate-files.md), [#141](https://github.com/PNNutkung/skills/pull/141)): the gate accepts the files that a proposer needs.

## Done

- The gate takes one new experiment page, its index lines and one new work note → `tools/exam/gate-wiki.e2e.test.mjs`.
- The proposer skill has its own exam; its file counts for the size cap → `tools/exam/proposer.e2e.test.mjs`.
- The cap is the text of main + 2,000 bytes (398,637 after #130).
- Review, mutation gate and verify are done → `docs/verify/rsi-gate-files.md`.

## Tried, and it failed

- Times of a local run in `test-times.json` → one CI shard went over 120 seconds; take them from a CI log.

## Left, and the next step

1. The user approves the interface and the 2 retro proposals, then the merge.
2. PR 3b (ADR 0040, `tools/improve/`): the retro signals and the proposer.

## Skills to use

- dev-workflow (run `rsi-gate-files`), retro, wiki
