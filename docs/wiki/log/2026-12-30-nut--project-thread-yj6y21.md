---
type: note
branch: nut/project-thread-yj6y21
written: "2026-12-30T07:32Z"
commit: 42fd16fe6
code: 8e92d7ff15d1
state: open
lessons: ""
---

## Goal

- #191: verify proves things by real runs, reads tests from CI, and measures each run next to the old code (ADR 52). A bug that a real run finds gets a unit, an integration and an e2e test.

## Done

- ADR 52 with the DoD (30 items) and the Interface, approved by the user on 2026-12-30.
- `sandbox-run.test.mjs` took 20 to 32 s in CI against the cap of 30 s, on main too → split into `sandbox-run.test.mjs` and `sandbox-run.mounts.test.mjs`, the same 56 tests.

## Tried, and it failed

- To run `sandbox-run` tests in a cloud container → the container has no bwrap, so 26 of 56 tests are skipped there. Only CI proves them.

## Left, and the next step

- Build the modules of the Interface, tests first: `test-quality/conditions.mjs`, then the verify modules, then the wiring.

## Skills to use

- dev-workflow, test-quality, zero-trust-review, verify and retro of this repo (`skills/`), newer than an installed plugin.
