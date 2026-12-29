---
type: note
branch: nut/project-thread-3xvop3
written: "2026-12-29T16:13Z"
commit: fdc80fb19
code: 645094c24493
state: open
lessons: ""
---

## Goal

- Check in real work if a merged fix of the skill loop helped, and rank problems by lost minutes and tokens ([ADR 0050](../../adr/0050-rsi-real-use.md), [issue 185](https://github.com/PNNutkung/skills/issues/185)).

## Done

- The user approved the plan (DoD, Interface, ticket) and the merge when `merge-check` passes (B, this pull request only).
- Tests first, then the code: `cost.mjs` and `fixes.mjs` are new, `choose.mjs`, `format.mjs`, `signals.mjs` and `improve.mjs` changed.
- `improve.mjs next` on the real main: both merged fixes are watched, 6 quiet works each.

## Tried, and it failed

- The raw token total as cost → almost all of it is cache reads; the tokens are weighted now.
- Count each later day as "after the fix" → a branch that began before the merge has the old text; a new line saves the first commit (`base`).

## Left, and the next step

1. Independent review, mutation gate, verify, retro with the first measured cost.
2. Merge under the user's choice, then give the weekly task its new text.

## Skills to use

- dev-workflow (run `rsi-real-use`), zero-trust-review, mutation, verify, retro, wiki
