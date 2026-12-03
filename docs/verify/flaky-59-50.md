# Verify: flaky-59-50 (ADR 0018)

CI evidence is from commit f752a58 (runs 47037969145 repro-59 and 47037974475 test). The commits after it only delete the temporary `repro-59.yml` workflow and add this file.

## AtomicClaim
env: cloud container (Linux, Ubuntu 24.04, dash and bash)
run: node --test --test-name-pattern=nondeterministic skills/zero-trust-review/testprobe.test.mjs; 8 concurrent `set -C; { true > dir/$i; }` claims under dash and bash
result: pass
```
# pass 1
# fail 0
dash: 0 1 2 3 4 5
bash: 0 1 2 3 4 5
```
The test now also asserts the counter holds exactly `0 1 2 3 4` (head, base and 3 flake runs). The independent review traced dash opening the file with O_CREAT|O_EXCL (strace) and saw 0 duplicate claims in 40 rounds x 16 processes under dash and `bash --posix`.

## Repro59
env: ci ubuntu-26.04 runner (image ubuntu26 20261122.9.1)
run: .github/workflows/flake-hunt.yml via repro-59.yml, file skills/zero-trust-review/testprobe.test.mjs, pattern "nondeterministic: differing exit codes", 2,400 runs, 8 at once, node 22 and node 26 (jobs 144018858786, 144018859188)
result: pass
```
image: ubuntu26 20261122.9.1; node v22.23.5
failed 0 of 2400 runs
image: ubuntu26 20261122.9.1; node v26.13.1
failed 0 of 2400 runs
```
Before the fix, on the same image (run 47032041893, 4 jobs, 2,400 probes each), every job showed odd results: the counter held 4 or 3 names for 5 runs. Run 47032713877 logged two runs that claimed one index: `claim 11370 1` and `claim 11366 1`.

## HeadCopy
env: cloud container (Linux)
run: node --test skills/paired-agent-tdd/tdd.speed.test.mjs
result: pass
```
# pass 12
# fail 0
```
With the probes together, `tdd.mjs` writes `<gate>.head.prev.json` (writeSafe) before they start and passes it to `--baseline-from`; testprobe writes `<gate>.head.json`. With the probes in turn (a small ZT_TEST_PROCESS_MAX) no copy is made and the fresh head run is read, as before (test "should reuse the head run the test probe just wrote on the first green run when ZT_TEST_PROCESS_MAX makes the probes run one after the other").

## OrderTest
env: cloud container (Linux)
run: node --test --test-name-pattern="should run its own baseline on the first green run" skills/paired-agent-tdd/tdd.speed.test.mjs (before the fix, then after)
result: pass
```
before (tdd.mjs from origin/main): # fail 1  the first run reads no head run, even though this run already wrote one (actual { reused: true })
after: # pass 1  # fail 0
```

## Repro50
env: ci ubuntu-26.04 runner (image ubuntu26 20261122.9.1)
run: .github/workflows/flake-hunt.yml via repro-59.yml, file skills/paired-agent-tdd/tdd.speed.test.mjs, pattern "preuse: with gate reuse on|should run its own baseline on the first green run", 200 runs, 8 at once, node 24, whole suite as load (job 144018859084)
result: pass
```
image: ubuntu26 20261122.9.1; node v24.22.3
failed 0 of 200 runs
```

## CiGreen
env: ci (run 47037974475 on f752a58)
run: .github/workflows/test.yml, every job
result: pass
```
success node 24 via asdf on ubuntu-latest
success node 24 in WSL on windows-latest
success node 24 on macos-latest
success node 24 on ubuntu-latest (shard 1/2)
success node 26 on macos-latest
success node 24 on ubuntu-latest (shard 2/2)
success node 22 on macos-latest
success node 22 on ubuntu-latest
success node 26 on ubuntu-latest
```

## NoRetry
env: cloud container (Linux)
run: git diff origin/main...HEAD -- '*.test.mjs' | grep -nE "retry|retries|skip|timeout"
result: pass
```
(no lines)
```

## FlakeRules
env: cloud container (Linux)
run: node rules/checks/rule-enforcers.mjs; grep -c "rule: flaky-tests/\(atomic-claim\|no-shared-file\)" rules/flaky-tests.md
result: pass
```
{"ok":true,"violations":[]}
2
```

## FlakeHunt
env: ci ubuntu-26.04 runner
run: .github/workflows/flake-hunt.yml (workflow_dispatch and workflow_call), called 3 times by repro-59.yml on f752a58; repro-59.yml is deleted in this PR
result: pass
```
success testprobe (22) / hunt nondeterministic: differing exit codes (node 22 on ubuntu-latest, 2400 runs)
success preuse / hunt preuse: with gate reuse on|should run its own baseline on the first green run (node 24 on ubuntu-latest, 200 runs)
success testprobe (26) / hunt nondeterministic: differing exit codes (node 26 on ubuntu-latest, 2400 runs)
```
Start it by hand: Actions > flake-hunt > Run workflow (it works once it is on main).

## Release
env: cloud container (Linux)
run: grep '"version"' .claude-plugin/plugin.json; ls docs/adr | grep 0018
result: pass
```
  "version": "2.16.1",
0018-flaky-59-50.md
```

## MacIssue
env: ci (GitHub issues)
run: gh api repos/PNNutkung/skills/issues/65 --jq .title
result: pass
```
verify: perf-run and perf-e2e Claim tests fail at random on macOS CI
```
The "injected cwd" failures (0a74b36, 89c1408, 2026-11-23) failed on every macOS job of those commits during PR #24 and were fixed before merge, so they were not a flake and are not in #65.
