---
type: note
branch: nut/project-thread-ukwcqq
written: "2026-12-25T01:27Z"
commit: fab06a092
code: d49c6bd2725d
state: open
lessons: ""
---

## Goal

- [Issue 154](https://github.com/PNNutkung/skills/issues/154): `verify.mjs run` starts a command that several DoD items share once, and the timing check runs test files side by side ([ADR 0043](../../adr/0043-verify-shared-run.md)).

## Done

- The user approved the DoD and the Interface, and the merge on conditions.
- `skills/verify/shared.mjs`, the shared run in `verify.mjs`, `timeFiles` with `jobs` → tests written first by another agent, from the Interface.

## Tried, and it failed

- Nothing yet.

## Left, and the next step

1. Review by an agent that did not write the code.
2. Mutation gate, verify, retro.
3. [Issue 155](https://github.com/PNNutkung/skills/issues/155): two question rounds and an early merge approval, in its own pull request after #145.

## Skills to use

- dev-workflow, definition-of-done, paired-agent-tdd, verify, wiki, retro
