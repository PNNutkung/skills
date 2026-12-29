---
type: note
branch: nut/project-thread-hpelbt
written: "2026-12-29T12:16Z"
commit: 53d82fb1b
code: 6bc0b906b069
state: open
lessons: ""
---

## Goal

- Cut at least 5% of `skills/definition-of-done/SKILL.md` in a round of the skill loop, with no lower exam score.

## Done

- A draft text of 15,172 bytes. The limit of the round is 15,195 bytes.
- The tests of the skill, the page language, the reply style and the size caps pass on the draft.

## Tried, and it failed

- The exam did not start. Claude Code was not signed in inside the container of the exam session.
- A shorter "Page language" sentence failed `skills/review-page/language.test.mjs`, which pins that sentence in each skill.

## Left, and the next step

1. The round is paused, and no exam ran on this text. Do not merge this branch.
2. When the user goes on: an exam session renews the baseline row of the skill, in its own pull request.
3. Then put this change on a `loop/` branch from the new main, and follow the skill `improve`. The cut case is `definition-of-done/question-block`.

## Skills to use

- improve, wiki
