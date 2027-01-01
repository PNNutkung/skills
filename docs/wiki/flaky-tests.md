---
type: topic
title: Tests that are not flaky
summary: Why tests failed at random here (time, order, shared files, runner images) and how to write and hunt them.
covers: ["rules/flaky-tests.md", ".github/workflows/flake-hunt.yml"]
checked: bf2db4615
hash: 0ab3fbf6797d
---

## How it works now

- The rules are in ([flaky-tests.md](../../rules/flaky-tests.md)). Each one comes from a real failure.
- Wait for a state in a loop with an upper limit. Do not wait a fixed time. The ratchet `fixed-wait-in-tests` counts new fixed waits ([ADR 30 A17](../adr/0030-no-sleep-wait.md)).
- A test of a timing **verdict** (faster, slower, target met) gets injected times. A test with real processes checks only the shape of the lines ([ADR 21](../adr/0021-verify-perf-flake-65.md)).
- When a real gap in time is a must, make it 1 s or more. A ratio (3 times, 6 times) does not help ([ADR 21](../adr/0021-verify-perf-flake-65.md)).
- To claim a name between processes, use one call that fails when the name exists: `set -C` with a redirect in the shell, or `fs.mkdirSync` in Node ([ADR 18](../adr/0018-flaky-59-50.md)).
- Two steps that run at the same time never share a file. Copy the old file before both start ([ADR 18](../adr/0018-flaky-59-50.md)).
- `flake-hunt.yml` runs one test many times on one runner, with the suite as load if you ask. You start it by hand, or another workflow calls it. It never starts by itself on a push ([flake-hunt.yml](../../.github/workflows/flake-hunt.yml)).

## Tried, and it failed

- To move an old lock aside and put it back when it was new → for a moment no lock was there, and a third session lost an answer (`answers.test.mjs`, red on macOS). Now one session at a time removes an old lock ([answers.mjs](../../skills/review-page/answers.mjs)).
- `mkdir` as a lock in a shell test → the Rust `mkdir` of the ubuntu-26.04 image let 2 processes create one name (issue 59, [ADR 18](../adr/0018-flaky-59-50.md)).
- A sleep of 0.15 s against 0.05 s on macOS → 24 of 200 runs failed. Each process start adds 0.03 to 0.20 s, so the gap was inside the noise (issue 65). The product was right and the test was wrong ([ADR 21](../adr/0021-verify-perf-flake-65.md)).
- Two probes that read and wrote one `head.json` → the result depended on which was first (issue 50). Now the gate copies it to `head.prev.json` first ([ADR 18](../adr/0018-flaky-59-50.md)).
- A retry → refused: a retry hides the cause ([ADR 18](../adr/0018-flaky-59-50.md)).
- A regex such as `^2\.[2-9]\.` for the plugin version → it broke at 2.10.0. Compare the parts as numbers ([flaky-tests.md](../../rules/flaky-tests.md)).
- A compare of stdout and stderr lines in one order → failed on macOS. Two pipes can mix in any order; compare them as a set ([flaky-tests.md](../../rules/flaky-tests.md)).
- A changed sleep → poll test no longer showed the bug that it was for. Plant the bug and see the test fail before **and** after such a change ([flaky-tests.md](../../rules/flaky-tests.md)).
- A compare of the times of two commands that ran side by side, 0.4 s apart → on macOS (Node 24 and 26) the short one read 539 and 636 ms, the long one 532 and 585 ms. Node saw the exit of the short one late; why is not proven. Test only a lower limit with real time, and give exact times with a set clock ([test-time.test.mjs](../../rules/checks/test-time.test.mjs)).

## Traps

- `/tmp` is a link on macOS. Resolve both paths with `realpathSync` before a compare. This mistake was found 6 times ([paths.md](../../rules/paths.md)).
- A new file takes its mode from the umask. A trust check that reads it failed only on WSL (umask 000). Give an explicit mode ([paths.md](../../rules/paths.md)).
- `git maintenance` can run while a test copies its repo → ENOENT on macOS. Turn it off in the test repo ([2026-12-24-nut-project-thread-snauhk.md](log/2026-12-24-nut-project-thread-snauhk.md)).
- Repeat before and after runs in ABBA order, so an order effect hits both sides ([flaky-tests.md](../../rules/flaky-tests.md)).
- The `timeout` option of async `spawn` keeps its timer after a start error and holds Node open. Use your own timer ([performance.md](../../rules/performance.md)).
- The ratchet reads one line at a time. A fixed wait that is split over lines is not seen ([ADR 30 A17](../adr/0030-no-sleep-wait.md)).
- When a test waits for one file and then reads a second one, write the awaited file last. `testprobe.stopped.test.mjs` read `pid.tree` before the script had written it ([PR 201](https://github.com/PNNutkung/skills/pull/201)).
- Listen for signals **before** `spawn`. A signal between the two ends only the parent, and the child goes on. Only macOS CI showed it ([sandbox-run.mjs](../../skills/zero-trust-review/sandbox-run.mjs), [PR 177](https://github.com/PNNutkung/skills/pull/177)).

## Open work

- Check the other tests that assert on real time ([#72](https://github.com/PNNutkung/skills/issues/72)).
- One shared helper for a clean env in skill e2e tests ([#84](https://github.com/PNNutkung/skills/issues/84)).
