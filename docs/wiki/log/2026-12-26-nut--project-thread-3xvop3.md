---
type: note
branch: nut/project-thread-3xvop3
written: "2026-12-26T07:04Z"
commit: fdd7268ae
code: 0caef4c500ad
state: open
lessons: ""
---

## Goal

Give the loop cut rounds and a monthly refresh of the exam cases (issue 175, ADR 48, PR 4b of the loop).

## Done

- `improve.mjs next` names one kind of turn: a refresh, a cut or a problem. `start` opens only that one, and `--skip refresh` goes on when Nut says no.
- A cut round needs a text that is at least 5% smaller and a practice case that tests the cut text. Its page keeps the rules with no case.
- `exam.mjs refresh` puts 1 new hidden case in and moves the oldest hidden one to the practice set. The days are in `tools/exam/refresh.json`.
- The 3 practice cases that were loose or near weak ask for other facts now.

- The review found 10 defects, all fixed: a "no" to a cut had no way on, the cap after a merged cut was too high, a link as the new case lost a case.

## Tried, and it failed

- A new key in `settings.json` for the limit of 5 practice cases → the settings of main do not have it, and `improve.mjs` reads the settings of main. The limit is a constant in `refresh.mjs`.

## Left, and the next step

1. The mutation gate, then the first real refresh by the exam session (5 skills, at most 25 USD).
2. `bare-check` is red until that session ran `exam.mjs bare` for the 3 changed cases.
3. Then verify, retro and merge. After the merge, give the weekly task the text of `tools/improve/weekly.md`.

## Skills to use

- verify, retro, wiki; `tools/exam/README.md` for the exam
