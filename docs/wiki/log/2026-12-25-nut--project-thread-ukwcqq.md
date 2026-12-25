---
type: note
branch: nut/project-thread-ukwcqq
written: "2026-12-25T07:09Z"
commit: f9dae7ce4
code: 2c0b89e6e9c8
state: closed
lessons: ["verify.md", "flaky-tests.md"]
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
- A test compared the real times of two commands that ran side by side → it failed on macOS with Node 24 and 26 in one CI run, after 3 green runs; now a set clock tests that each file gets its own time.

## Left, and the next step

1. Review (4 rounds, 8 findings fixed), the mutation gate, verify (12 of 12) and the retro are done. Left: the merge. The user must approve it again, because conflicts with #145 in verify.mjs and flags.mjs were fixed by hand.
2. The answers to the 2 retro proposals (a page check in wiki-push-guard, a DoD question about what a first run leaves behind) are open. They go in the pull request of issue 155.
3. [Issue 155](https://github.com/PNNutkung/skills/issues/155): two question rounds and an early merge approval, in its own pull request (#145 is in main now).

## Skills to use

- dev-workflow, definition-of-done, paired-agent-tdd, verify, wiki, retro
