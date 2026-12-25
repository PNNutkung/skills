---
type: note
branch: nut/project-thread-3xvop3
written: "2026-12-25T13:06Z"
commit: f9c685815
code: 14dccc191941
state: closed
lessons: ["retro-and-exam.md"]
---

## Goal

Open the first real round of the loop, on issue 157.

## Done

- The hash of a skill counts only `SKILL.md` and its linked rules. The 16 rows of the baseline got their new hash; the script first proved each old hash at the commit that was measured. No score changed.
- The text cap is the text of main plus 2,000 bytes.
- 5 tests got new names; `rules/checks/test-merges.json` lists them.

## Tried, and it failed

- `improve.mjs start` on main refused two times: the problem had another name than its practice case (fixed in #158), and #156 changed 2 lines in `gates.md` and `workflow.mjs`, which made the score old.

## Left, and the next step

1. Open the round: `improve.mjs next`, then `start`.

## Skills to use

- improve, wiki; `tools/exam/README.md` for the exam
