---
type: note
branch: nut/project-thread-ukwcqq
written: "2026-12-25T01:38Z"
commit: fadbd20ea
code: ae1d36646d0f
state: open
lessons: ""
---

## Goal

- [Issue 154](https://github.com/PNNutkung/skills/issues/154): `verify.mjs run` starts a command that several DoD items share once, and the timing check runs test files side by side ([ADR 0043](../../adr/0043-verify-shared-run.md)).

## Done

- The user approved the DoD, the Interface (changed once after review F1) and the merge on conditions.
- `skills/verify/shared.mjs`, the shared run in `verify.mjs`, `timeFiles` with `jobs` → tests written first by another agent, from the Interface.

## Tried, and it failed

- Only the time of the last run counted → a slow file passed when its second run failed at once on what the first run left behind (review F1).
- Tags read after a shared command → a command that writes its own test file passed (review F2).

## Left, and the next step

1. Review round 2 over the fixes.
2. Mutation gate, verify, retro.
3. [Issue 155](https://github.com/PNNutkung/skills/issues/155): two question rounds and an early merge approval, in its own pull request after #145.

## Skills to use

- dev-workflow, definition-of-done, paired-agent-tdd, verify, wiki, retro
