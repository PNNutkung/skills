---
type: note
branch: nut/project-thread-3xvop3
written: "2026-12-26T08:08Z"
commit: da61d6410
code: ce84edeab5bb
state: closed
lessons: ["retro-and-exam.md"]
---

## Goal

Give the loop cut rounds and a monthly refresh of the exam cases (issue 175, ADR 48, PR 4b of the loop).

## Done

- `improve.mjs next` names one kind of turn: a refresh, a cut or a problem. `start` opens only that one, and `--skip refresh` goes on when Nut says no.
- A cut round needs a text that is at least 5% smaller and a practice case that tests the cut text. Its page keeps the rules with no case.
- `exam.mjs refresh` puts 1 new hidden case in and moves the oldest hidden one to the practice set. The days are in `tools/exam/refresh.json`.
- The 3 practice cases that were loose or near weak ask for other facts now.

- The first real refresh is done: 5 new hidden cases, 5 moved ones, 9 renewed rows with the score 1.0, 0 weak cases, 23.43 USD.
- The review found 12 defects, all fixed: a "no" to a cut had no way on, the cap after a merged cut was too high, a link as the new case lost a case.

## Tried, and it failed

- A new key in `settings.json` for the limit of 5 practice cases → the settings of main do not have it, and `improve.mjs` reads the settings of main. The limit is a constant in `refresh.mjs`.

## Left, and the next step

1. Merge pull request 176: verify is 16 of 16, the retro is logged.
2. After the merge, give the weekly task the text of `tools/improve/weekly.md`.
3. The first real cut round is of `dev-workflow`; Nut gets the question about money first.

## Skills to use

- verify, retro, wiki; `tools/exam/README.md` for the exam
