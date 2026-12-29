---
type: note
branch: nut/project-thread-3xvop3
written: "2026-12-29T18:37Z"
commit: e78c5afd4
code: 03425cf1a860
state: closed
lessons: ["retro-and-exam.md"]
---

## Goal

- Check in real work if a merged fix of the skill loop helped, and rank problems by lost minutes and tokens ([ADR 0050](../../adr/0050-rsi-real-use.md), [issue 185](https://github.com/PNNutkung/skills/issues/185)).

## Done

- The user approved the plan (DoD, Interface, ticket) and the merge when `merge-check` passes (B, this pull request only).
- Tests first, then the code: `cost.mjs` and `fixes.mjs` are new, `choose.mjs`, `format.mjs`, `signals.mjs` and `improve.mjs` changed.
- `improve.mjs next` on the real main: both merged fixes are watched, 6 quiet works each.
- An agent that did not write the code reviewed it: 24 findings, 2 small ones stay as limits in the ADR.
- Mutation gate at 100. The retro of this work saved the first 2 measured costs. Verify: 16 of 16 items pass.

## Tried, and it failed

- The raw token total as cost → almost all of it is cache reads; the tokens are weighted now.
- Count each later day as "after the fix" → a branch that began before the merge has the old text; a new line saves the first commit (`base`).
- Drop the skill check in `replaceOf` as redundant → it then named good rules of another skill; a test pins it now.

## Left, and the next step

1. Merge under the user's choice when CI is over, then give the weekly task the new text of `tools/improve/weekly.md`.
2. Later: the numbers of another computer (its own pull request).

## Skills to use

- dev-workflow (run `rsi-real-use`), zero-trust-review, mutation, verify, retro, wiki
