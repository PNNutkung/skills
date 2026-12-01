# Flaky tests: order and timing

A test must pass on every CI host, not only on the machine where it was written. Busy macOS runners show order and timing races that a fast Linux box hides.

- Output that reaches one log through two pipes (stdout and stderr of one command) can interleave in either order. Compare those lines as a set, or compare each stream on its own. Never compare the interleaved order. <!-- rule: flaky-tests/pipe-order -->
- Do not wait a fixed time for a process to start. Poll until it has started (with an upper bound), then check what must or must not happen next. A node start can take more than 300 ms on a busy CI host. <!-- rule: flaky-tests/poll-start -->
- A test that checks the plugin version compares major and minor as numbers (`const [major, minor] = version.split('.').map(Number)`). Never list digits in a regex such as `^2\.[2-9]\.`: it breaks at the next two-digit minor. <!-- rule: flaky-tests/version-compare -->
- A test that measures wall time asserts the shape of the number (`/\d+\.\d+ s/`), never its value: a CI host can be several times slower. <!-- rule: flaky-tests/timing-shape -->
- A test that needs one side to be measurably faster gives it a gap of 6x or more (for example a 0.05 s sleep against 0.3 s). A small gap hides in runner noise. <!-- rule: flaky-tests/timing-gap -->
- Repeated before and after runs alternate in ABBA order (before, after, after, before, ...), so neither side always runs second and an order effect hits both sides alike. <!-- rule: flaky-tests/abba-order -->

Found by the retro of issue #33 (2026-11-26): the in-process runner parity test compared ledger output in order and failed on macOS CI (fixed in f5e856d); the probelib slot test waited a fixed 300 ms for a node runner and failed on macOS CI (fixed in 6d45faa). The version rule: retro of PR #49 (2026-11-27), where `skills/retro/docs.test.mjs` failed at plugin 2.10.0 (fixed in fc53203). The timing rules: retro of issue #45 (2026-12-01), where macOS CI failed three times on the verify perf tests (fixed in e8b9159, 4a15eca and eb63124).
