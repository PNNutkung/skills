---
type: note
branch: nut/project-thread-ukwcqq
written: "2026-12-25T01:16Z"
commit: 680175c27
code: e3b0c44298fc
state: open
lessons: ""
---

## Goal

- [Issue 154](https://github.com/PNNutkung/skills/issues/154): `verify.mjs run` starts a command that several DoD items share once, and the timing check runs test files side by side ([ADR 0043](../../adr/0043-verify-shared-run.md)).

## Done

- The DoD (12 items) and the draft of the Interface → in the ADR. No code yet.

## Tried, and it failed

- Nothing yet.

## Left, and the next step

1. The user approves the Interface. Write no product code before that.
2. TDD, review, mutation gate, verify, retro.
3. [Issue 155](https://github.com/PNNutkung/skills/issues/155): two question rounds and an early merge approval, in its own pull request after #145.

## Skills to use

- dev-workflow, definition-of-done, paired-agent-tdd, verify, wiki, retro
