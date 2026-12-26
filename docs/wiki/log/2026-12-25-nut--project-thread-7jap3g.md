---
type: note
branch: nut/project-thread-7jap3g
written: "2026-12-26T02:32Z"
commit: a9bcc9144
code: 5ab8c5433c6a
state: open
lessons: ""
---

## Goal

- Close what is done in the issue list, join issues that one fix covers, and fix 10 small bugs in one pull request: #32 #39 #62 #91 #103 #105 #110 #126 #131 #137.

## Done

- Joined: #77 into #104, #40 into #119, #80 and #115 into #85, #134 into #118. Closed: #102 (the model asks the question with no skill).
- 10 bugs → tests first; the whole suite passed on Node 22.
- Mutation check of the changed lines: 22 mutants, 4 survivors; existing tests catch 2, a new test catches 1, and the code of the last one is gone.
- Took in main with #167 and #168 (only wiki headers conflicted); plugin 2.41.1.
- An independent review found 3 medium and 5 low findings; the 3 medium and 2 low are fixed, each with a test.

## Tried, and it failed

- `inline()` with emphasis across a code span → the stars of two globs around a code name became italic; emphasis now stops at a code span.

## Left, and the next step

1. Merge when CI is green: the user chose this on 2026-12-26.

## Skills to use

- gather-facts, wiki, verify
