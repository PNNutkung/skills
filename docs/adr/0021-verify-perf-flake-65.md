---
touches:
  - "skills/verify/perf-run.test.mjs"
  - "skills/verify/perf-e2e.test.mjs"
  - "rules/flaky-tests.md"
  - "rules/enforcers.json"
  - ".ratchet.json"
  - ".claude-plugin/**"
  - "docs/adr/**"
---
# 21. Fix the flaky verify perf tests on macOS: verdicts from injected timings (#65)

Date: 2026-12-03
Status: Accepted

## Context

The verify perf tests failed at random on macOS CI (issue #65). The last failure turned main red after PR #67: run 47077266635, job "node 22 on macos-latest", test `perf-run.test.mjs` "should fail when the claim holds but the target is missed in an entry with both".

Evidence:

- The test compared `sleep 0.15` (before) with `sleep 0.05` (after), 5 + 5 runs, p limit 0.05.
- The CI output: before median 0.25 s (min 0.18 s, max 0.28 s); after median 0.23 s (min 0.13 s, max 0.25 s); p = 0.111. Each process start added 0.03 to 0.20 s on the busy runner. The 0.10 s gap was inside that noise.
- flake-hunt on macOS, node 22, with the suite as load, 200 runs of `perf-run.test.mjs` Claim|PerfKind on main f9f5e99: 24 of 200 failed (run 47145457599).
- The product was right. A 0.10 s gap inside 0.20 s noise is "no measurable difference". The tests were wrong.
- The rule `flaky-tests/timing-gap` asked for a 6x gap. A ratio does not help: the start overhead adds to both sides. The failing test had 3x; perf-e2e had 6x (0.3 s against 0.05 s) and is only 0.25 s apart.

### Why

A PR goes red at random on macOS for a test it did not touch. Someone reruns a scarce macOS job or merges with a red job.

### Expected outcome

| Metric | Today | Target |
|---|---|---|
| Failures of the verify perf Claim and PerfKind tests in flake-hunt (macOS, node 22, load, 200 runs) | 24 of 200 (perf-run) | 0 of 200 for perf-run and for perf-e2e |
| Retries added | 0 | 0 |

### How we know

flake-hunt (`.github/workflows/flake-hunt.yml`) on the branch head for both files, then the normal CI green on every job.

## Decision

Answers of Nut, 2026-12-03 (all as recommended, A):

- A1 Scope: fix every verify perf test that checks a verdict with real sleeps (perf-run Claim and PerfKind, perf-e2e Claim).
- A2 Method: a verdict test gets injected timings. A test that starts real processes checks only the shape of the timing lines, never the verdict.
- A3 Seam: call `runPerf` with a fake `run` (it takes `run` today). No product change.
- A4 Rule: new bullet `flaky-tests/timing-verdict`; `flaky-tests/timing-gap` now asks for an absolute gap of 1 s or more when a real gap is a must.
- A5 No feature flag: only tests and rules change. The skill behaves the same.
- A6 ADR 0021, plugin 2.18.1 (patch).
- A7 Proof: flake-hunt on macOS node 22 with load, 200 runs each file, 0 failures; then CI green on every job.

What changed:

- `perf-run.test.mjs`: the Claim verdict tests and the "entry with both" test use `sidedPerf`, a `runPerf` call whose fake `run` gives the before command and the after command fixed milliseconds (plus a 0-2 ms wiggle). These tests now pin exact values (for example p = 0.004 for 5 + 5 separated runs), because the timings are fixed.
- Two real CLI tests stay in perf-run: one checks the shape of the perf, before, after, limiter and matters lines; one checks that the claim and target reasons join in one why line (the target miss is certain: no shell command ends in 0.01 s with a 0.05 s sleep).
- `perf-e2e.test.mjs`: the three Claim tests check the perf line shape, the run counts (5 + 5 by default, 7 + 7 with `VERIFY_PERF_RUNS_MIN=7`), the result line against the exit code, and the worktree cleanup. Both sides now sleep 0.05 s, which also cuts about 3 s of CI time.

### Backward compatibility

No product code changes. No flag changes. Only tests and rules.

### Retro (Nut, 2026-12-03: P1 A, P2 A, P3 B)

- P1: the ratchet rule `timing-verdict` (`.ratchet.json`) counts lines in `*.test.mjs` with a `faster` or `notSlower` claim and a real sleep above 0. Count today: 1 (the CLI test that joins the claim and target reasons; its after side must sleep so the target miss is certain). The count may only go down. A planted copy of the old perf-run test raised it from 1 to 5 and `ratchet check --ci` failed.
- P2: issue #72 audits the other test files that mix real sleeps with time asserts.
- P3: flake-hunt stays manual.

## Consequences

- No verify perf test can fail on a slow runner because of its verdict.
- A real-process verdict is no longer checked in CI. The statistics are covered by `perf.test.mjs` (pure) and the injected-timing tests. The process path is covered by the shape tests.
