---
type: note
branch: nut/project-thread-hzlc1v
written: "2026-12-25T01:00Z"
commit: 0c4e3a226
code: e3b0c44298fc
state: open
lessons: ""
---

## Goal

- A faster mutation gate ([ADR 0042](../../adr/0042-mutation-speed.md), [issue 123](https://github.com/PNNutkung/skills/issues/123), [issue 142](https://github.com/PNNutkung/skills/issues/142)).

## Done

- Trials on 3 pull requests; the questions Q1 to Q10 are answered, the answers are in the ADR.
- The DoD, the Interface and the ticket text are written. The user has not approved them yet.

## Tried, and it failed

- 8 test runs at once on 4 cores → no faster than 6.
- `dod.mjs adr` takes the next number of this branch only → 40 was held by an open pull request; renamed to 42 by hand.

## Left, and the next step

1. Wait for the approval of the Interface. Write no product code before it.
2. Then tests and code, review, mutation gate, verify, retro.

## Skills to use

- dev-workflow (run `mutation-speed`), definition-of-done, mutation, wiki
