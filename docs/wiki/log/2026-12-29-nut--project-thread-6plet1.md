---
type: note
branch: nut/project-thread-6plet1
written: "2026-12-29T14:35Z"
commit: 44af22dc7
code: dffec7ba585b
state: open
lessons: ""
---

## Goal

- #186: question pages ask only what matters; every other decision is on a list that the user can change.

## Done

- `review-page` reads, shows, checks and saves `D<n>` blocks and `matters:` → its tests, and a look in Chromium at 390 and 1100 px, light and dark.
- `definition-of-done` puts the decisions in the gate, the ADR, the plan and both exports → its tests.
- SKILL.md, rule, README flag row, plugin 2.45.0.

## Tried, and it failed

- `D` lines in `answers.md` → other readers of that file take them as part of the answer above. They have a file of their own.
- A letter as the quote of an item → it proves nothing after a change. The quote must be words of the option in force.
- A test of definition-of-done that imports a review-page module → the ratchet fails in CI. Call the CLI.
- Question files in tests with no `matters:` → `dod.mjs questions` refuses them, also in dev-workflow's tests.

## Left, and the next step

1. PR 187 is open. Review by another agent, mutation gate (a first run of 187 mutants left 7; tests added), verify file, retro (workflow run `decided-list`).

## Skills to use

- dev-workflow, wiki
