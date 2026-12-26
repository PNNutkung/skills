---
type: note
branch: nut/project-thread-iiu91q
written: "2026-12-26T14:13Z"
commit: 65b0e6b84
code: b1854c3a1080
state: open
lessons: ""
---

## Goal

- Choose mutation tests by coverage in paired-agent-tdd and zero-trust-review ([ADR 0046](../../adr/0046-mutation-select-skills.md), [issue 160](https://github.com/PNNutkung/skills/issues/160)).

## Done

- The user approved the plan (DoD, Interface, ticket). The merge needs a new question to the user (Q9).
- The code and its tests: 139 new tests, all green in this container with bubblewrap and coverage.py.
- The tests found 3 faults in the first code: a coverage folder swapped for a link was read, SIGTERM to `tdd.mjs green` ended without a message, and a stopped `final` rewrote its saved mutants.
- Review by an agent that did not write the code: round 1 had 11 findings, round 2 had 5 (2 of them made by the first fixes). All fixed or documented, 1 low kept. Rounds 3 and 4 had 6 low ones, all fixed. Round 5 had none.

## Tried, and it failed

- Give the Python hook to the sandbox from the skill folder → refused below `~/.claude`; the engine copies it to scratch.
- End a stopped runner with exit 128 → the caller cannot tell it from a failed command; it now ends by the signal itself.
- A runner stub that gives its process to the test (sh `exec`) → where sh is bash (macOS), a test that ends itself by a signal ends the runner too. Put `sh` → bash first in PATH to see it on Linux.
- A fixture that asks `NODE_V8_COVERAGE` → a coverage run of this repo sets it itself; ask `MUTATION_COVER_DIR`.

## Left, and the next step

1. `workflow.mjs next` (mutation gate): the first run found 25 mutants that lived; 14 got a test, 3 lost their line, a judge marked 8 equivalent.
2. `docs/verify/mutation-select-skills.md` with the 12 items. Speed: the last gate on PR 122 (c016007) in 30 minutes or less.
3. Retro, close this note, ask the user before the merge.

## Skills to use

- dev-workflow (run `mutation-select-skills`), zero-trust-review, mutation, verify, retro, wiki
