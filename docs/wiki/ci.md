---
type: topic
title: CI and time caps
summary: The CI jobs, the 30 s and 120 s caps, the 4 shards, the test order file, and what to do when a job is red or gets no runner.
covers: [".github/workflows/test.yml", "rules/checks/run-tests.mjs", "rules/checks/test-time.mjs"]
checked: 8675596e1
hash: fd3a1ad36e9c
---

## How it works now

- The `test` workflow has 11 jobs: Node 22, 24 and 26 on Ubuntu and macOS (Node 24 on Ubuntu is 4 shards), one with asdf, and one on WSL ([test.yml](../../.github/workflows/test.yml)).
- One test file may take 30 s and one shard 120 s. CI warns, without a failure, at 20 s and at 100 s. In CI only the Node 24 Ubuntu shards check this ([test.yml](../../.github/workflows/test.yml), [test-time.mjs](../../rules/checks/test-time.mjs)).
- The gates of dev-workflow and paired-agent-tdd also refuse a changed test file over 30 s, before the push ([performance.md](../../rules/performance.md)).
- `run-tests.mjs` runs cores + 1 files at once and starts the slowest first. A file that is not in `test-times.json` runs first ([performance.md](../../rules/performance.md)).
- `--shard i/n` gives each file, slowest first, to the shard with the least known time ([run-tests.mjs](../../rules/checks/run-tests.mjs)).
- The Linux job runs with `--linked-tmp`: the temp folder is a symlink, so a wrong path compare fails on Linux too, not only on macOS ([paths.md](../../rules/paths.md)).
- `exam-lock` and `exam-gate` start by `workflow_run` with the code of main, because GitHub blocks `pull_request_target` in public repos ([ADR 36](../adr/0036-rsi-gate.md), [exam-lock.yml](../../.github/workflows/exam-lock.yml)).
- `exam-gate` shows "not examined" (yellow) on a normal pull request that changes a skill. That is not a failure ([ADR 36 A6](../adr/0036-rsi-gate.md)).
- `rules/checks/numbers.mjs` fails for two ADRs with one number, and for a change in `skills/`, `hooks/`, `lib/` or `rules/` with no higher plugin version ([ADR 51](../adr/0051-free-numbers.md)).
- Two ADRs with one number that are both on main already: `renumber` changes nothing. Rename one of them on a branch of its own ([ADR 51](../adr/0051-free-numbers.md)).
- The checks of test names, skill copies, the wiki, the retro signals, the exam cases (`bare-check`) and similar ones run on one job only: Node 24 on Ubuntu, shard 1 ([test.yml](../../.github/workflows/test.yml)).

## Tried, and it failed

- More parallel work to get under 120 s → the job was at its CPU floor (280.9 CPU-s on 4 cores locally, and CI is 1.7 times slower). Only less CPU work or a second runner helps ([ADR 17](../adr/0017-ci-cap-58.md)).
- CPU cuts alone → not enough, so the Node 24 Ubuntu job became 2 shards, later 3, and 4 with verify by real runs (#192). The cap was **not** raised, and no test was skipped ([ADR 17 A16](../adr/0017-ci-cap-58.md), [test.yml](../../.github/workflows/test.yml)).
- A target of 60 s for the suite → the CPU floor made it impossible; the target became 80 s. Measure CPU-seconds / cores before you set a time target ([ADR 3 A22](../adr/0003-tdd-test-speed.md)).
- `spawnSync` in `Promise.all` → the runs still go one after the other. Use worker threads or separate test files ([performance.md](../../rules/performance.md)).
- 3 slow e2e files with 3 runs each → 24.6 to 31.5 s against the 30 s cap, red on pull requests that did not touch them. They became 9 files, one for each test ([ADR 7](../adr/0007-ptdd-speed-cap.md)).

## Traps

- When a shard is over the cap, split the work or cut CPU. Do not raise the cap ([performance.md](../../rules/performance.md)).
- Take the times in `test-times.json` from CI. In PR 130 the local times of most slow new files were about 2 to 5 times too high, and a shard took 126.3 s ([commit deb4e208a](https://github.com/PNNutkung/skills/pull/130/commits/deb4e208a)).
- A slow runner can need 1.6 times the CPU of the run before. Compare the CPU-s of the two runs before you look for a cause in the change ([#148](https://github.com/PNNutkung/skills/pull/148)).
- A new test file has no known time → it can put too much work in one shard ([#136](https://github.com/PNNutkung/skills/issues/136)).
- Use `node --test 'glob'`, not a folder name: Node 22 does not take a bare folder ([performance.md](../../rules/performance.md)).
- A macOS job can fail because GitHub has no free runner. Look at this before you look for a bug, and run the job again. In PR 130 a job got no runner in 4 runs, and the user accepted the item as missed ([llm-wiki.md](../verify/llm-wiki.md)).
- macOS has no `timeout` command, and its `wc -l` puts spaces before the number: use `cmd & wait $!` and `$(($(wc -l < file)))` in a test ([#192](https://github.com/PNNutkung/skills/pull/192)).
- The Node 26 macOS job once hung until the 20 minute limit and named no test file ([#51](https://github.com/PNNutkung/skills/issues/51)).
- Run `node skills/retro/ratchet.mjs check` before a push: in PR 187 only CI found a test that imported a module of another skill. Call the other skill's CLI in a test ([.ratchet.json](../../.ratchet.json), [PR 187](https://github.com/PNNutkung/skills/pull/187)).
- Never edit a skill and `evals/` or `tools/exam/` in one pull request: `exam-lock` turns red ([exam/README.md](../../tools/exam/README.md)).
- A new runner image can change the tools that a test uses. Look at the `Runner Image` line of the job log before you call a test flaky ([flaky-tests.md](../../rules/flaky-tests.md)).

## Open work

- One local command that runs each check step of CI ([#118](https://github.com/PNNutkung/skills/issues/118)).
- Check the workflow files with actionlint and shellcheck ([#66](https://github.com/PNNutkung/skills/issues/66)).
- Track test time over time ([#36](https://github.com/PNNutkung/skills/issues/36)).
