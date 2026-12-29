---
type: note
branch: nut/project-thread-8w1o2t
written: "2026-12-29T17:48Z"
commit: 09a7fe95d
code: e0888476f121
state: open
lessons: ""
---

## Goal

- #119: open pull requests do not take the same ADR number or plugin version (ADR 51, first 50: `renumber` moved it when #188 took 50).

## Done

- `dod.mjs numbers`, `renumber` and `adr --number`; `claims.mjs` reads main, the folder and the open requests (GitHub, GitLab) → their tests.
- Only the own index row is written, and moves that a merge brings in are not followed → `index-row.test.mjs`, `merge-touches.test.mjs`.
- CI check `rules/checks/numbers.mjs`, its step in `test.yml`; plugin 2.46.0.
- New `test-times.json`: 78 files were missing, and shard 1 of CI took 120.5 s of 120 s.
- Review round 1 (20 findings) fixed: only plain files, only lines that no other side has, a conflict that the user worked on stays → `renumber.test.mjs`, `renumber-conflict.test.mjs`.

## Tried, and it failed

- The step (patch, minor) from the merge base → gone after a merge of main. It comes from the form of the version that the branch itself chose.
- One `git diff` for all files, cut at `diff --git` → a file that became a link, or a line with a carriage return, moved the edits to the wrong file. Now one diff for each file that has a mention.
- A lower version as an error by itself → a docs branch behind main turned red. Only a branch that changes shipped files can fail.

## Left, and the next step

1. Review round 2, mutation gate, verify, retro, merge.

## Skills to use

- dev-workflow, verify, wiki
