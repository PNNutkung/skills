---
type: note
branch: nut/project-thread-hzlc1v
written: "2026-12-25T11:10Z"
commit: 60254b38d
code: 8b824c71258c
state: open
lessons: ""
---

## Goal

- A faster mutation gate ([ADR 0042](../../adr/0042-mutation-speed.md), [issue 123](https://github.com/PNNutkung/skills/issues/123), [issue 142](https://github.com/PNNutkung/skills/issues/142)).

## Done

- Trials on 3 pull requests; the questions Q1 to Q10 are answered, the answers are in the ADR.
- The user approved the DoD, the Interface and the ticket.
- The code and its tests: coverage, sweep, hang limit, reuse, saved verdicts, lock, status, flag.
- Commit c016007: 24.6 minutes on 4 cores for 419 mutants, two runs with the same verdicts.
- Gate of this branch, first run: 118 minutes for 390 mutants, 60 alive. More than half of the test time went to mutants that no test caught (each one runs every linked test); all 6 test runs were busy all the time. Tests or simpler code now for 58; 2 look equivalent.
- Four review rounds, 19 findings: all fixed, but N5 (`testprobe.mjs` ignores a stop by a signal), which goes to a follow-up issue.

## Tried, and it failed

- 8 test runs at once on 4 cores → no faster than 6.
- Look for idle workers in the sweep → none; a trace of each test run showed that the cost is the live mutants, not the engine.
- Coverage alone → 9 mutants on c016007 looked alive, because their test runs a copy of the source in another folder; the sweep found them.
- A test that looks at `NODE_V8_COVERAGE` of its own process → other result under the cover command; look at `MUTATION_COVER_DIR`.
- `dod.mjs adr` takes the next number of this branch only → 40 was held by an open pull request; renamed to 42 by hand.

## Left, and the next step

1. Mutation gate of this branch (`workflow.mjs next` of the repo, not of the installed plugin), verify, retro.
2. Tell the RSI thread (issue 157) before the merge: it measures `skills/dev-workflow/SKILL.md`.

## Skills to use

- dev-workflow (run `mutation-speed`), definition-of-done, mutation, wiki
