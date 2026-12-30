---
type: note
branch: nut/project-thread-yj6y21
written: "2026-12-30T09:12Z"
commit: e690c5113
code: 5a5aae67d26b
state: open
lessons: ""
---

## Goal

- #191: verify proves things by real runs, reads tests from CI, and measures each run next to the old code (ADR 52). A bug that a real run finds gets a unit, an integration and an e2e test.

## Done

- ADR 52 with the DoD (30 items) and the Interface, approved by the user on 2026-12-30.
- `sandbox-run.test.mjs` took 20 to 32 s in CI against the cap of 30 s, on main too → split into `sandbox-run.test.mjs` and `sandbox-run.mounts.test.mjs`, the same 56 tests.
- The stage `condition` in test-quality, dev-workflow and paired-agent-tdd; real runs, tries, profile, users, cases and bug tests in verify; the docs. Every new condition of the branch ran as true and as false in the tests.
- The tests found: a `service` was not started with the profile flag off, a type condition (`T extends U ? A : B`) counted as a real one, and an empty list of slow functions printed as nothing.

## Tried, and it failed

- To run `sandbox-run` tests in a cloud container → the container has no bwrap, so 26 of 56 tests are skipped there. Only CI proves them.
- To read the V8 count at the condition itself → after a `return` the range ends at the next `||`, `??` or `?`, so full tests looked red and gaps green. The counts are now read where the flow splits, and random programs check them.
- lcov to see if a condition ran both ways → Node writes no record for an `if` that was only ever true. The run counts of V8 show it.

- 3 CI shards → the new tests brought one to 130 s against the cap of 120 s, so the job has 4 shards now.

## Left, and the next step

- Two reviews found 23 points, all fixed. The quick checks pass. Left: the mutation gate, then verify with these new rules on this branch, retro, merge with `merge-check`.

## Skills to use

- dev-workflow, test-quality, zero-trust-review, verify and retro of this repo (`skills/`), newer than an installed plugin.
