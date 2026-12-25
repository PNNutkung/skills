---
type: note
branch: nut/project-thread-ukwcqq
written: "2026-12-25T06:18Z"
commit: 5105974b4
code: 87736da12db7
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
- A wait in `runShell` until the process group is gone → up to 6 s more for each stopped run where PID 1 collects no dead process (review F6); taken out.

## Left, and the next step

1. Review is done: 3 rounds, 6 findings, all fixed.
2. The mutation gate passed, and main with #145 is merged in (conflicts in verify.mjs and flags.mjs, both sides kept, so the user must approve the merge). Left: verify (`docs/verify/verify-shared-run/` has the trial and the CI script), retro, merge on the approved conditions.
3. [Issue 155](https://github.com/PNNutkung/skills/issues/155): two question rounds and an early merge approval, in its own pull request (#145 is in main now).

## Skills to use

- dev-workflow, definition-of-done, paired-agent-tdd, verify, wiki, retro
