---
type: note
branch: nut/project-thread-3xvop3
written: "2026-12-25T15:32Z"
commit: a6318d7a3
code: ddcaed0ed9e7
state: closed
lessons: ["retro-and-exam.md"]
---

## Goal

The gate accepts a topic page that `wiki.mjs confirm` stamped, so that the first loop round (#161) can get its result.

## Done

- `places.mjs`, `change.mjs`, `verdict.mjs`: a topic page with only new `checked` and `hash` values is part of a loop change, and does not end the search for the examined commit.
- On the real branch of #161 the gate has no reason and finds commit 8cb59f8.

## Tried, and it failed

- A round tested only on copies with the limits of `candidate`: the conflict with `wiki.mjs check` showed first at `gate.mjs post`.

## Left, and the next step

- Merge this pull request, then the exam session runs `gate.mjs post --pr 161`.

## Skills to use

- `improve`, `wiki`
