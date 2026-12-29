---
type: note
branch: nut/project-thread-8w1o2t
written: "2026-12-29T17:39Z"
commit: f6e642d00
code: 52a3b62b4f54
state: open
lessons: ""
---

## Goal

- #119: open pull requests do not take the same ADR number or plugin version (ADR 50).

## Done

- `dod.mjs numbers`, `renumber` and `adr --number`; `claims.mjs` reads main, the folder and the open requests (GitHub, GitLab) → their tests.
- Only the own index row is written, and moves that a merge brings in are not followed → `index-row.test.mjs`, `merge-touches.test.mjs`.
- CI check `rules/checks/numbers.mjs`, its step in `test.yml`; plugin 2.46.0.
- New `test-times.json`: 78 files were missing, and shard 1 of CI took 120.5 s of 120 s.

## Tried, and it failed

- The step (patch, minor) from the merge base → gone after a merge of main. It comes from the form of the version that the branch itself chose.
- One `git diff` for each file → slow. One diff for all files.
- A lower version as an error by itself → a docs branch behind main turned red. Only a branch that changes shipped files can fail.

## Left, and the next step

1. Review by another agent, mutation gate, verify, retro, merge.

## Skills to use

- dev-workflow, verify, wiki
