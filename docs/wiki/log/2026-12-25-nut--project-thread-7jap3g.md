---
type: note
branch: nut/project-thread-7jap3g
written: "2026-12-25T20:56Z"
commit: eb8131ab0
code: 76e0abd1d3b8
state: open
lessons: ""
---

## Goal

- Close what is done in the issue list, join issues that one fix covers, and fix 10 small bugs in one pull request: #32 #39 #62 #91 #103 #105 #110 #126 #131 #137.

## Done

- Joined: #77 into #104, #40 into #119, #80 and #115 into #85, #134 into #118. Closed: #102 (the model asks the question with no skill).
- 10 bugs → tests first; the whole suite passed on Node 22.
- Mutation check of the changed lines: 22 mutants, 4 survivors; existing tests catch 2, a new test catches 1, and the code of the last one is gone.

## Tried, and it failed

- `inline()` with emphasis across a code span → the stars of two globs around a code name became italic; emphasis now stops at a code span.

## Left, and the next step

1. CI, an independent review, and the user's word on the merge.
2. #167 also changes `workflow.mjs`: the second one to merge takes in main.

## Skills to use

- gather-facts, wiki, verify
