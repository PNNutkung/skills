---
type: note
branch: nut/project-thread-iiu91q
written: "2026-12-28T20:27Z"
commit: 07429a8c3
code: ae1633711518
state: open
lessons: ""
---

## Goal

- Choose mutation tests by coverage in paired-agent-tdd and zero-trust-review ([ADR 0046](../../adr/0046-mutation-select-skills.md), [issue 160](https://github.com/PNNutkung/skills/issues/160)).

## Done

- The user approved the plan (DoD, Interface, ticket). The merge needs a new question to the user (Q9).
- The code and its tests: 139 new tests, all green in this container with bubblewrap and coverage.py.
- 8 review rounds by an agent that did not write the code. All fixed or documented, 2 low kept.

## Tried, and it failed

- Give the Python hook to the sandbox from the skill folder → refused below `~/.claude`; the engine copies it to scratch.
- End a stopped runner with exit 128 → the caller cannot tell it from a failed command; it now ends by the signal itself.
- A runner stub that gives its process to the test (sh `exec`) → where sh is bash (macOS), a test that ends itself by a signal ends the runner too. Put `sh` → bash first in PATH to see it on Linux.
- `tdd.speed.test.mjs` took 31 s → split; part 2 is `tdd.speed.probe.test.mjs`.
- Signal handlers after `spawn` in `sandbox-run.mjs` → macOS CI: a signal between the two ended the runner alone and the command went on. Put them before.
- A fixture that asks `NODE_V8_COVERAGE` → a coverage run of this repo sets it itself; ask `MUTATION_COVER_DIR`.

## Left, and the next step

1. `workflow.mjs next` (mutation gate): the first run found 25 mutants that lived; 14 got a test, 3 lost their line, a judge marked 8 equivalent.
2. `docs/verify/mutation-select-skills.md` with the 12 items. Speed: the last gate on PR 122 (c016007) in 30 minutes or less.
3. Retro, close this note, ask the user before the merge.

## Skills to use

- dev-workflow (run `mutation-select-skills`), zero-trust-review, mutation, verify, retro, wiki
