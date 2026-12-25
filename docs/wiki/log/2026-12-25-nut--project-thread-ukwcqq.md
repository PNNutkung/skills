---
type: note
branch: nut/project-thread-ukwcqq
written: "2026-12-25T01:35Z"
commit: 8d235c877
code: ae1d36646d0f
state: open
lessons: ""
---

## Goal

- [Issue 154](https://github.com/PNNutkung/skills/issues/154): `verify.mjs run` starts a command that several DoD items share once, and the timing check runs test files side by side ([ADR 0043](../../adr/0043-verify-shared-run.md)).

## Done

- The user approved the DoD and the Interface, and the merge on conditions.
- `skills/verify/shared.mjs`, the shared run in `verify.mjs`, `timeFiles` with `jobs` → tests written first by another agent, from the Interface.

## Tried, and it failed

- Only the time of the last run counted → a slow file passed when its second run failed at once on what the first run left behind (review F1).
- Tags read after a shared command → a command that writes its own test file passed (review F2).

## Left, and the next step

1. The user decides on one changed sentence in the Interface of ADR 0043: when the run alone fails too, the longer time counts. The code does this already; the ADR text waits for the answer.
2. Review round 2 over the fixes.
3. Mutation gate, verify, retro.
4. [Issue 155](https://github.com/PNNutkung/skills/issues/155): two question rounds and an early merge approval, in its own pull request after #145.

## Skills to use

- dev-workflow, definition-of-done, paired-agent-tdd, verify, wiki, retro
