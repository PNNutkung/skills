# Verify: verify-perf (ADR 0014)

## PerfKind
<!-- verify: written by verify.mjs; sha256:0b28a327e87fd4bc -->
env: cloud (local shell)
run: node --test --test-name-pattern='^PerfKind$' skills/verify/perf.test.mjs skills/verify/plan.test.mjs skills/verify/runner.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with PerfKind
target: median 0.29 s <= 30 s
runs: median 0.29 s, min 0.29 s, max 0.30 s, runs 5, errors 0, warm-up: 1
limiter: node start-up and three small test files on 4 cores
matters: dogfood: verify measures its own unit tests with the perf entry this ADR adds
```
TAP version 13
# Subtest: PerfKind
    # Subtest: should accept a target, a claim, or both when the entry runs a command
    ok 1 - should accept a target, a claim, or both when the entry runs a command
      ---
      duration_ms: 0.998841
      type: 'test'
      ...
    # Subtest: should refuse the entry when it has no target and no claim, a bad claim or a bad target
    ok 2 - should refuse the entry when it has no target and no claim, a bad claim or a bad target
      ---
      duration_ms: 0.378864
      type: 'test'
      ...
    # Subtest: should refuse the entry when it has both before and base, perf is not an object, or the entry is not a run
    ok 3 - should refuse the entry when it has both before and base, perf is not an object, or the entry is not a run
      ---
      duration_ms: 0.148233
      type: 'test'
      ...
    # Subtest: should refuse the entry when it is marked remote without a kind
    ok 4 - should refuse the entry when it is marked remote without a kind
      ---
      duration_ms: 0.198181
      type: 'test'
      ...
    1..4
ok 1 - PerfKind
  ---
  duration_ms: 2.346476
  type: 'suite'
  ...
# Subtest: PerfKind
    # Subtest: should refuse the entry when it has both flag and perf
    ok 1 - should refuse the entry when it has both flag and perf
      ---
      duration_ms: 0.088676
      type: 'test'
      ...
    1..1
ok 2 - PerfKind
  ---
  duration_ms: 0.166385
  type: 'suite'
  ...
# Subtest: PerfKind
    # Subtest: should refuse before or base when the entry has a target and no claim
    ok 1 - should refuse before or base when the entry has a target and no claim
      ---
      duration_ms: 0.135402
      type: 'test'
      ...
    1..1
ok 3 - PerfKind
  ---
  duration_ms: 0.216037
  type: 'suite'
  ...
# Subtest: PerfKind
    # Subtest: should accept a perf entry with a target and a claim and keep perf on the entry when the plan is checked
    ok 1 - should accept a perf entry with a target and a claim and keep perf on the entry when the plan is checked
      ---
      duration_ms: 2.381339
      type: 'test'
      ...
    # Subtest: should refuse a perf entry with neither target nor claim when the plan is checked
    ok 2 - should refuse a perf entry with neither target nor claim when the plan is checked
      ---
      duration_ms: 0.523351
      type: 'test'
      ...
    # Subtest: should refuse perf on an accepted or ci entry when the plan is checked
    ok 3 - should refuse perf on an accepted or ci entry when the plan is checked
      ---
      duration_ms: 0.489843
      type: 'test'
      ...
    1..3
ok 4 - PerfKind
  ---
  duration_ms: 4.332279
  type: 'suite'
  ...
# Subtest: PerfKind
    # Subtest: should give the measured wall time in ms when the command ends
    ok 1 - should give the measured wall time in ms when the command ends
      ---
      duration_ms: 207.758943
      type: 'test'
      ...
    # Subtest: should give a small wall time and keep the timeout seconds when the command is fast
    ok 2 - should give a small wall time and keep the timeout seconds when the command is fast
      ---
      duration_ms: 4.704952
      type: 'test'
      ...
    # Subtest: should still give a wall time when the command cannot start
    ok 3 - should still give a wall time when the command cannot start
      ---
      duration_ms: 2.101434
      type: 'test'
      ...
    1..3
ok 5 - PerfKind
  ---
  duration_ms: 215.188226
  type: 'suite'
  ...
1..5
# tests 12
# suites 5
# pass 12
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 263.071429
```

## BaseSide
<!-- verify: written by verify.mjs; sha256:d84d6281310b26ed -->
env: cloud (local shell)
run: node --test --test-name-pattern='^BaseSide$' skills/verify/perf-run.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with BaseSide
```
TAP version 13
# Subtest: BaseSide
    # Subtest: should run the before side in a worktree of the merge base with main in the run folder and remove it when no base is named
    ok 1 - should run the before side in a worktree of the merge base with main in the run folder and remove it when no base is named
      ---
      duration_ms: 503.469488
      type: 'test'
      ...
    # Subtest: should use the ref the plan names when perf.base is given
    ok 2 - should use the ref the plan names when perf.base is given
      ---
      duration_ms: 347.554799
      type: 'test'
      ...
    # Subtest: should take the origin/HEAD target over main as the default branch when the remote names one
    ok 3 - should take the origin/HEAD target over main as the default branch when the remote names one
      ---
      duration_ms: 376.631847
      type: 'test'
      ...
    # Subtest: should fall back to master when there is no origin/HEAD and no main
    ok 4 - should fall back to master when there is no origin/HEAD and no main
      ---
      duration_ms: 416.513085
      type: 'test'
      ...
    # Subtest: should run the before command in the repo root and add no worktree when the plan names one
    ok 5 - should run the before command in the repo root and add no worktree when the plan names one
      ---
      duration_ms: 267.640944
      type: 'test'
      ...
    # Subtest: should fail the item naming the ref and leave no worktree when the base ref does not exist
    ok 6 - should fail the item naming the ref and leave no worktree when the base ref does not exist
      ---
      duration_ms: 155.006176
      type: 'test'
      ...
# Preparing worktree (detached HEAD 7b2a649)
# Preparing worktree (detached HEAD 7e82169)
    # Subtest: should remove the worktree when the before side fails
    ok 7 - should remove the worktree when the before side fails
      ---
      duration_ms: 331.063259
      type: 'test'
      ...
    # Subtest: should give the first line of the git error when the base ref does not exist
    ok 8 - should give the first line of the git error when the base ref does not exist
      ---
      duration_ms: 111.157047
      type: 'test'
      ...
    # Subtest: should replace a base folder a killed run left in the run folder when the comparison starts
    ok 9 - should replace a base folder a killed run left in the run folder when the comparison starts
      ---
      duration_ms: 208.19256
      type: 'test'
      ...
    1..9
ok 1 - BaseSide
  ---
  duration_ms: 2718.736323
  type: 'suite'
  ...
# Subtest: BaseSide
    # Subtest: should remove worktrees a killed run left in the run folder when the run closes
    ok 1 - should remove worktrees a killed run left in the run folder when the run closes
      ---
      duration_ms: 150.181861
      type: 'test'
      ...
    # Subtest: should keep the registration of a missing worktree outside the run folder when a comparison runs
    ok 2 - should keep the registration of a missing worktree outside the run folder when a comparison runs
      ---
      duration_ms: 151.07504
      type: 'test'
      ...
    1..2
ok 2 - BaseSide
  ---
  duration_ms: 301.498807
  type: 'suite'
  ...
1..2
# tests 11
# suites 2
# pass 11
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 3091.13934
```

## RunsMin
<!-- verify: written by verify.mjs; sha256:0355f0577feaced0 -->
env: cloud (local shell)
run: node --test --test-name-pattern='^RunsMin$' skills/verify/flags.test.mjs skills/verify/perf.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with RunsMin
```
TAP version 13
# Subtest: RunsMin
    # Subtest: should default to 5 when VERIFY_PERF_RUNS_MIN is unset or empty
    ok 1 - should default to 5 when VERIFY_PERF_RUNS_MIN is unset or empty
      ---
      duration_ms: 0.360035
      type: 'test'
      ...
    # Subtest: should read a whole number of 3 or more when VERIFY_PERF_RUNS_MIN is set
    ok 2 - should read a whole number of 3 or more when VERIFY_PERF_RUNS_MIN is set
      ---
      duration_ms: 0.140347
      type: 'test'
      ...
    # Subtest: should throw a FlagError naming the flag and the value when VERIFY_PERF_RUNS_MIN is below 3 or not whole
    ok 3 - should throw a FlagError naming the flag and the value when VERIFY_PERF_RUNS_MIN is below 3 or not whole
      ---
      duration_ms: 0.342239
      type: 'test'
      ...
    1..3
ok 1 - RunsMin
  ---
  duration_ms: 1.488367
  type: 'suite'
  ...
# Subtest: RunsMin
    # Subtest: should throw a FlagError naming the flag and the value when VERIFY_PERF_RUNS_MIN is above the cap
    ok 1 - should throw a FlagError naming the flag and the value when VERIFY_PERF_RUNS_MIN is above the cap
      ---
      duration_ms: 0.178585
      type: 'test'
      ...
    1..1
ok 2 - RunsMin
  ---
  duration_ms: 0.297661
  type: 'suite'
  ...
# Subtest: RunsMin
    # Subtest: should accept the entry when runs is at or above the minimum
    ok 1 - should accept the entry when runs is at or above the minimum
      ---
      duration_ms: 0.983053
      type: 'test'
      ...
    # Subtest: should refuse the entry when runs is below the minimum or not a whole number
    ok 2 - should refuse the entry when runs is below the minimum or not a whole number
      ---
      duration_ms: 0.416331
      type: 'test'
      ...
    # Subtest: should call runs 0 below the minimum when the entry asks for no runs
    ok 3 - should call runs 0 below the minimum when the entry asks for no runs
      ---
      duration_ms: 0.157434
      type: 'test'
      ...
    # Subtest: should accept runs at the raised minimum when the team raises it
    ok 4 - should accept runs at the raised minimum when the team raises it
      ---
      duration_ms: 0.101592
      type: 'test'
      ...
    1..4
ok 3 - RunsMin
  ---
  duration_ms: 2.389651
  type: 'suite'
  ...
# Subtest: RunsMin
    # Subtest: should refuse the entry quickly when runs is above the cap
    ok 1 - should refuse the entry quickly when runs is above the cap
      ---
      duration_ms: 0.177587
      type: 'test'
      ...
    # Subtest: should return quickly when smallestP gets a huge run count
    ok 2 - should return quickly when smallestP gets a huge run count
      ---
      duration_ms: 0.080737
      type: 'test'
      ...
    1..2
ok 4 - RunsMin
  ---
  duration_ms: 0.342571
  type: 'suite'
  ...
1..4
# tests 10
# suites 4
# pass 10
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 118.95526
```

## MannWhitney
<!-- verify: written by verify.mjs; sha256:48db63a521fce7c5 -->
env: cloud (local shell)
run: node --test --test-name-pattern='^MannWhitney$' skills/verify/fuzz.test.mjs skills/verify/perf.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with MannWhitney
```
TAP version 13
# Subtest: MannWhitney
    # Subtest: should give a p in (0, 1] when samples are random
    ok 1 - should give a p in (0, 1] when samples are random
      ---
      duration_ms: 40.926809
      type: 'test'
      ...
    # Subtest: should give the brute-force p exactly when samples are small and full of ties
    ok 2 - should give the brute-force p exactly when samples are small and full of ties
      ---
      duration_ms: 11.864427
      type: 'test'
      ...
    1..2
ok 1 - MannWhitney
  ---
  duration_ms: 53.275718
  type: 'suite'
  ...
# Subtest: MannWhitney
    # Subtest: should give the smallest p for the split when the two sides do not overlap
    ok 1 - should give the smallest p for the split when the two sides do not overlap
      ---
      duration_ms: 1.123618
      type: 'test'
      ...
    # Subtest: should give a p above the limit when the sides overlap like noise
    ok 2 - should give a p above the limit when the sides overlap like noise
      ---
      duration_ms: 0.404385
      type: 'test'
      ...
    # Subtest: should count every tied split by midranks when values tie
    ok 3 - should count every tied split by midranks when values tie
      ---
      duration_ms: 0.163913
      type: 'test'
      ...
    # Subtest: should compute the exact p fast when each side has 30 runs with ties
    ok 4 - should compute the exact p fast when each side has 30 runs with ties
      ---
      duration_ms: 9.462341
      type: 'test'
      ...
    # Subtest: should return p = 1 when a side has no runs
    ok 5 - should return p = 1 when a side has no runs
      ---
      duration_ms: 0.144937
      type: 'test'
      ...
    # Subtest: should give p = 1 and u = 0 when one or both sides have no runs
    ok 6 - should give p = 1 and u = 0 when one or both sides have no runs
      ---
      duration_ms: 0.675685
      type: 'test'
      ...
    # Subtest: should find no measurable difference when p equals the limit
    ok 7 - should find no measurable difference when p equals the limit
      ---
      duration_ms: 0.260983
      type: 'test'
      ...
    # Subtest: should give 1 / C(n1 + n2, n1) as the smallest p when asked for the run counts
    ok 8 - should give 1 / C(n1 + n2, n1) as the smallest p when asked for the run counts
      ---
      duration_ms: 0.177198
      type: 'test'
      ...
    1..8
ok 2 - MannWhitney
  ---
  duration_ms: 13.387477
  type: 'suite'
  ...
1..2
# tests 10
# suites 2
# pass 10
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 109.34312
```

## OneSided
<!-- verify: written by verify.mjs; sha256:5cdb78f6e8d7a72a -->
env: cloud (local shell)
run: node --test --test-name-pattern='^OneSided$' skills/verify/perf.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with OneSided
```
TAP version 13
# Subtest: OneSided
    # Subtest: should find the after side faster and not slower when it is lower
    ok 1 - should find the after side faster and not slower when it is lower
      ---
      duration_ms: 1.390853
      type: 'test'
      ...
    # Subtest: should find the after side slower and not faster when it is higher
    ok 2 - should find the after side slower and not faster when it is higher
      ---
      duration_ms: 2.624559
      type: 'test'
      ...
    # Subtest: should make the two one-sided p values add to at least 1 when the samples are the same
    ok 3 - should make the two one-sided p values add to at least 1 when the samples are the same
      ---
      duration_ms: 0.311894
      type: 'test'
      ...
    # Subtest: should pass notSlower when the slower p equals the limit
    ok 4 - should pass notSlower when the slower p equals the limit
      ---
      duration_ms: 0.196329
      type: 'test'
      ...
    1..4
ok 1 - OneSided
  ---
  duration_ms: 5.200422
  type: 'suite'
  ...
# Subtest: OneSided
    # Subtest: should fail a faster claim when the after side is slower and VERIFY_PERF_P_MAX is 0.5 or more
    ok 1 - should fail a faster claim when the after side is slower and VERIFY_PERF_P_MAX is 0.5 or more
      ---
      duration_ms: 0.195741
      type: 'test'
      ...
    # Subtest: should fail a notSlower claim when the after side is slower and VERIFY_PERF_P_MAX is 0.5 or more
    ok 2 - should fail a notSlower claim when the after side is slower and VERIFY_PERF_P_MAX is 0.5 or more
      ---
      duration_ms: 0.104653
      type: 'test'
      ...
    # Subtest: should pass a notSlower claim when the after side is faster and VERIFY_PERF_P_MAX is 0.5 or more
    ok 3 - should pass a notSlower claim when the after side is faster and VERIFY_PERF_P_MAX is 0.5 or more
      ---
      duration_ms: 0.148491
      type: 'test'
      ...
    1..3
ok 2 - OneSided
  ---
  duration_ms: 0.72184
  type: 'suite'
  ...
1..2
# tests 7
# suites 2
# pass 7
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 117.883079
```

## Claim
<!-- verify: written by verify.mjs; sha256:1b3a6077c52d2b14 -->
env: cloud (local shell)
run: node --test --test-name-pattern='^Claim$' skills/verify/fuzz.test.mjs skills/verify/perf-e2e.test.mjs skills/verify/perf-run.test.mjs skills/verify/perf.test.mjs skills/verify/section.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Claim
```
TAP version 13
# Subtest: Claim
    # Subtest: should never throw and keep pass consistent with p when samples and claims are random
    ok 1 - should never throw and keep pass consistent with p when samples and claims are random
      ---
      duration_ms: 63.361416
      type: 'test'
      ...
    1..1
ok 1 - Claim
  ---
  duration_ms: 63.867189
  type: 'suite'
  ...
# Subtest: Claim
    # Subtest: should pass with faster by and both sides shown when HEAD is faster than the merge base with main (flags: defaults)
    ok 1 - should pass with faster by and both sides shown when HEAD is faster than the merge base with main (flags: defaults)
      ---
      duration_ms: 2604.558646
      type: 'test'
      ...
    # Subtest: should fail with no measurable difference when both sides sleep the same
    ok 2 - should fail with no measurable difference when both sides sleep the same
      ---
      duration_ms: 1178.44608
      type: 'test'
      ...
    # Subtest: should fail a notSlower claim when HEAD is six times slower than the before command
    ok 3 - should fail a notSlower claim when HEAD is six times slower than the before command
      ---
      duration_ms: 2403.88613
      type: 'test'
      ...
    1..3
ok 2 - Claim
  ---
  duration_ms: 6187.689191
  type: 'suite'
  ...
# Subtest: Claim
    # Subtest: should pass with a faster by line when the after side is clearly faster
    ok 1 - should pass with a faster by line when the after side is clearly faster
      ---
      duration_ms: 980.909939
      type: 'test'
      ...
    # Subtest: should fail with a why line when a faster claim shows no measurable difference
    ok 2 - should fail with a why line when a faster claim shows no measurable difference
      ---
      duration_ms: 551.084757
      type: 'test'
      ...
    # Subtest: should fail with slower by when a notSlower claim is measurably slower
    ok 3 - should fail with slower by when a notSlower claim is measurably slower
      ---
      duration_ms: 854.922695
      type: 'test'
      ...
    # Subtest: should pass a notSlower claim when the sides are equal
    ok 4 - should pass a notSlower claim when the sides are equal
      ---
      duration_ms: 505.263171
      type: 'test'
      ...
    1..4
ok 3 - Claim
  ---
  duration_ms: 2893.041706
  type: 'suite'
  ...
# Subtest: Claim
    # Subtest: should pass a faster claim when the after side is measurably lower
    ok 1 - should pass a faster claim when the after side is measurably lower
      ---
      duration_ms: 1.253042
      type: 'test'
      ...
    # Subtest: should fail a faster claim and report no measurable difference when the gap is noise
    ok 2 - should fail a faster claim and report no measurable difference when the gap is noise
      ---
      duration_ms: 1.864551
      type: 'test'
      ...
    # Subtest: should pass notSlower on noise and fail it when the after side is measurably higher
    ok 3 - should pass notSlower on noise and fail it when the after side is measurably higher
      ---
      duration_ms: 0.318419
      type: 'test'
      ...
    # Subtest: should report slower and fail a faster claim when the after side is measurably higher
    ok 4 - should report slower and fail a faster claim when the after side is measurably higher
      ---
      duration_ms: 0.126674
      type: 'test'
      ...
    # Subtest: should pass notSlower when the after side is measurably faster
    ok 5 - should pass notSlower when the after side is measurably faster
      ---
      duration_ms: 0.095356
      type: 'test'
      ...
    # Subtest: should write faster by, slower by or no measurable difference when the verdict says so
    ok 6 - should write faster by, slower by or no measurable difference when the verdict says so
      ---
      duration_ms: 0.607992
      type: 'test'
      ...
    # Subtest: should write not judged in place of the perf line when a comparison has no verdict
    ok 7 - should write not judged in place of the perf line when a comparison has no verdict
      ---
      duration_ms: 0.167955
      type: 'test'
      ...
    1..7
ok 4 - Claim
  ---
  duration_ms: 5.933838
  type: 'suite'
  ...
# Subtest: Claim
    # Subtest: should put the extra lines after why and inside the hashed body when a perf item failed
    ok 1 - should put the extra lines after why and inside the hashed body when a perf item failed
      ---
      duration_ms: 1.499583
      type: 'test'
      ...
    # Subtest: should put the extra lines right after expect when a perf item passed
    ok 2 - should put the extra lines right after expect when a perf item passed
      ---
      duration_ms: 0.447008
      type: 'test'
      ...
    # Subtest: should write the same bytes as before when there are no extra lines
    ok 3 - should write the same bytes as before when there are no extra lines
      ---
      duration_ms: 0.188171
      type: 'test'
      ...
    # Subtest: should keep each extra line on one line when a note holds a newline
    ok 4 - should keep each extra line on one line when a note holds a newline
      ---
      duration_ms: 0.099383
      type: 'test'
      ...
    1..4
ok 5 - Claim
  ---
  duration_ms: 2.804114
  type: 'suite'
  ...
1..5
# tests 19
# suites 5
# pass 19
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 6241.691588
```

## TargetMedian
<!-- verify: written by verify.mjs; sha256:f4b2969748cad327 -->
env: cloud (local shell)
run: node --test --test-name-pattern='^TargetMedian$' skills/verify/perf.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with TargetMedian
```
TAP version 13
# Subtest: TargetMedian
    # Subtest: should meet the target when the median is at or below it
    ok 1 - should meet the target when the median is at or below it
      ---
      duration_ms: 0.294703
      type: 'test'
      ...
    # Subtest: should miss the target when the median is above it even if some runs are below
    ok 2 - should miss the target when the median is above it even if some runs are below
      ---
      duration_ms: 0.108511
      type: 'test'
      ...
    # Subtest: should take the mean of the two middle values when the run count is even
    ok 3 - should take the mean of the two middle values when the run count is even
      ---
      duration_ms: 0.47487
      type: 'test'
      ...
    # Subtest: should show median, min, max, runs, errors and warm-up per side when the lines are written
    ok 4 - should show median, min, max, runs, errors and warm-up per side when the lines are written
      ---
      duration_ms: 2.613953
      type: 'test'
      ...
    # Subtest: should write runs: and no perf or before line when the entry has only a target
    ok 5 - should write runs: and no perf or before line when the entry has only a target
      ---
      duration_ms: 0.104198
      type: 'test'
      ...
    # Subtest: should write two decimals below 1 s and one decimal from 1 s up when the times cross a second
    ok 6 - should write two decimals below 1 s and one decimal from 1 s up when the times cross a second
      ---
      duration_ms: 0.261365
      type: 'test'
      ...
    # Subtest: should show errors 0 and warm-up: 1 per side when the counts are not given
    ok 7 - should show errors 0 and warm-up: 1 per side when the counts are not given
      ---
      duration_ms: 1.498596
      type: 'test'
      ...
    1..7
ok 1 - TargetMedian
  ---
  duration_ms: 7.491919
  type: 'suite'
  ...
1..1
# tests 7
# suites 1
# pass 7
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 125.143014
```

## RunErrors
<!-- verify: written by verify.mjs; sha256:9339b5e00449f250 -->
env: cloud (local shell)
run: node --test --test-name-pattern='^RunErrors$' skills/verify/perf-e2e.test.mjs skills/verify/perf-run.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with RunErrors
```
TAP version 13
# Subtest: RunErrors
    # Subtest: should fail and count the error when one counted run exits 1
    ok 1 - should fail and count the error when one counted run exits 1
      ---
      duration_ms: 636.425218
      type: 'test'
      ...
    1..1
ok 1 - RunErrors
  ---
  duration_ms: 637.045629
  type: 'suite'
  ...
# Subtest: RunErrors
    # Subtest: should fail the item, count the error and leave the run out of the timings when one counted run exits 1
    ok 1 - should fail the item, count the error and leave the run out of the timings when one counted run exits 1
      ---
      duration_ms: 267.404944
      type: 'test'
      ...
    # Subtest: should fail the item when a counted run prints output the expect does not match
    ok 2 - should fail the item when a counted run prints output the expect does not match
      ---
      duration_ms: 177.265653
      type: 'test'
      ...
    # Subtest: should write a failed section and not crash when every counted run fails
    ok 3 - should write a failed section and not crash when every counted run fails
      ---
      duration_ms: 184.667693
      type: 'test'
      ...
    1..3
ok 2 - RunErrors
  ---
  duration_ms: 630.140951
  type: 'suite'
  ...
1..2
# tests 4
# suites 2
# pass 4
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 708.325903
```

## Notes
<!-- verify: written by verify.mjs; sha256:22c06ea910819a53 -->
env: cloud (local shell)
run: node --test --test-name-pattern='^Notes$' skills/verify/perf.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Notes
```
TAP version 13
# Subtest: Notes
    # Subtest: should write limiter and matters as the last lines when the entry has them
    ok 1 - should write limiter and matters as the last lines when the entry has them
      ---
      duration_ms: 1.395529
      type: 'test'
      ...
    # Subtest: should refuse the entry when limiter or matters is missing, empty or a bare word
    ok 2 - should refuse the entry when limiter or matters is missing, empty or a bare word
      ---
      duration_ms: 0.35908
      type: 'test'
      ...
    # Subtest: should refuse the entry when limiter is not text
    ok 3 - should refuse the entry when limiter is not text
      ---
      duration_ms: 0.144564
      type: 'test'
      ...
    1..3
ok 1 - Notes
  ---
  duration_ms: 2.448061
  type: 'suite'
  ...
1..1
# tests 3
# suites 1
# pass 3
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 92.821734
```

## Serial
<!-- verify: written by verify.mjs; sha256:d183414aff5eec0b -->
env: cloud (local shell)
run: node --test --test-name-pattern='^Serial$' skills/verify/perf-run.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Serial
```
TAP version 13
# Subtest: Serial
    # Subtest: should run perf entries after every other entry ended, one at a time, with sides before, after, after, before (ABBA) when the plan mixes kinds
    ok 1 - should run perf entries after every other entry ended, one at a time, with sides before, after, after, before (ABBA) when the plan mixes kinds
      ---
      duration_ms: 528.179488
      type: 'test'
      ...
    # Subtest: should run only the named perf entry when --only names it
    ok 2 - should run only the named perf entry when --only names it
      ---
      duration_ms: 150.518591
      type: 'test'
      ...
    # Subtest: should keep the plan order of sections when a perf entry comes first in the plan
    ok 3 - should keep the plan order of sections when a perf entry comes first in the plan
      ---
      duration_ms: 177.044575
      type: 'test'
      ...
    1..3
ok 1 - Serial
  ---
  duration_ms: 856.669786
  type: 'suite'
  ...
1..1
# tests 3
# suites 1
# pass 3
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 938.439603
```

## Warmup
<!-- verify: written by verify.mjs; sha256:6851aa96960eb5fd -->
env: cloud (local shell)
run: node --test --test-name-pattern='^Warmup$' skills/verify/perf-run.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Warmup
```
TAP version 13
# Subtest: Warmup
    # Subtest: should run one uncounted warm-up per side and show warm-up: 1 when a comparison runs
    ok 1 - should run one uncounted warm-up per side and show warm-up: 1 when a comparison runs
      ---
      duration_ms: 174.663606
      type: 'test'
      ...
    # Subtest: should count the runs the entry asks for plus one warm-up when runs is above the minimum
    ok 2 - should count the runs the entry asks for plus one warm-up when runs is above the minimum
      ---
      duration_ms: 172.200295
      type: 'test'
      ...
    # Subtest: should leave a failed warm-up out of the errors when only the first run fails
    ok 3 - should leave a failed warm-up out of the errors when only the first run fails
      ---
      duration_ms: 152.510841
      type: 'test'
      ...
    1..3
ok 1 - Warmup
  ---
  duration_ms: 500.519034
  type: 'suite'
  ...
1..1
# tests 3
# suites 1
# pass 3
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 567.453086
```

## TimeItems
<!-- verify: written by verify.mjs; sha256:9f942cf852dbe142 -->
env: cloud (local shell)
run: node --test --test-name-pattern='^TimeItems$' skills/verify/perf.test.mjs skills/verify/plan.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with TimeItems
```
TAP version 13
# Subtest: TimeItems
    # Subtest: should read seconds and minutes when the text sets a wall-time target
    ok 1 - should read seconds and minutes when the text sets a wall-time target
      ---
      duration_ms: 2.875734
      type: 'test'
      ...
    # Subtest: should find no target when the text has a time but no bound
    ok 2 - should find no target when the text has a time but no bound
      ---
      duration_ms: 0.095879
      type: 'test'
      ...
    # Subtest: should give the same targets as the definition-of-done pattern when both are run on the same text
    ok 3 - should give the same targets as the definition-of-done pattern when both are run on the same text
      ---
      duration_ms: 2.155963
      type: 'test'
      ...
    1..3
ok 1 - TimeItems
  ---
  duration_ms: 5.681074
  type: 'suite'
  ...
# Subtest: TimeItems
    # Subtest: should accept a DoD item with a wall-time target when its entry has perf or an accepted answer
    ok 1 - should accept a DoD item with a wall-time target when its entry has perf or an accepted answer
      ---
      duration_ms: 1.532462
      type: 'test'
      ...
    # Subtest: should refuse a DoD item with a wall-time target when its entry is a plain run
    ok 2 - should refuse a DoD item with a wall-time target when its entry is a plain run
      ---
      duration_ms: 0.195393
      type: 'test'
      ...
    # Subtest: should refuse it once only and leave items without a time alone when the item has two targets or none
    ok 3 - should refuse it once only and leave items without a time alone when the item has two targets or none
      ---
      duration_ms: 0.217349
      type: 'test'
      ...
    1..3
ok 2 - TimeItems
  ---
  duration_ms: 2.500875
  type: 'suite'
  ...
1..2
# tests 6
# suites 2
# pass 6
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 61.923335
```

## Reachable
<!-- verify: written by verify.mjs; sha256:b2bdf58ee0b8b837 -->
env: cloud (local shell)
run: node --test --test-name-pattern='^Reachable$' skills/verify/perf.test.mjs skills/verify/plan.test.mjs skills/verify/verify.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Reachable
```
TAP version 13
# Subtest: Reachable
    # Subtest: should return the smallest run count when a p limit is given
    ok 1 - should return the smallest run count when a p limit is given
      ---
      duration_ms: 0.58564
      type: 'test'
      ...
    # Subtest: should need no finite run count when the p limit is 0 or not a number
    ok 2 - should need no finite run count when the p limit is 0 or not a number
      ---
      duration_ms: 0.155754
      type: 'test'
      ...
    # Subtest: should refuse a comparison and name both ways to raise runs when its runs can never give p below the limit
    ok 3 - should refuse a comparison and name both ways to raise runs when its runs can never give p below the limit
      ---
      duration_ms: 0.311188
      type: 'test'
      ...
    # Subtest: should refuse a comparison but allow a target-only entry when VERIFY_PERF_RUNS_MIN and VERIFY_PERF_P_MAX can never pass
    ok 4 - should refuse a comparison but allow a target-only entry when VERIFY_PERF_RUNS_MIN and VERIFY_PERF_P_MAX can never pass
      ---
      duration_ms: 0.545877
      type: 'test'
      ...
    1..4
ok 1 - Reachable
  ---
  duration_ms: 2.205699
  type: 'suite'
  ...
# Subtest: Reachable
    # Subtest: should use the runsMin and pMax options when the plan is checked
    ok 1 - should use the runsMin and pMax options when the plan is checked
      ---
      duration_ms: 1.790432
      type: 'test'
      ...
    # Subtest: should default to 5 runs and p 0.05 when the options leave them out
    ok 2 - should default to 5 runs and p 0.05 when the options leave them out
      ---
      duration_ms: 1.400424
      type: 'test'
      ...
    # Subtest: should refuse the entry when its runs cannot reach the p limit even with a target set
    ok 3 - should refuse the entry when its runs cannot reach the p limit even with a target set
      ---
      duration_ms: 0.312205
      type: 'test'
      ...
    1..3
ok 2 - Reachable
  ---
  duration_ms: 4.14482
  type: 'suite'
  ...
# Subtest: Reachable
    # Subtest: should refuse a comparison when VERIFY_PERF_RUNS_MIN and VERIFY_PERF_P_MAX can never pass together
    ok 1 - should refuse a comparison when VERIFY_PERF_RUNS_MIN and VERIFY_PERF_P_MAX can never pass together
      ---
      duration_ms: 75.63677
      type: 'test'
      ...
    1..1
ok 3 - Reachable
  ---
  duration_ms: 76.494327
  type: 'suite'
  ...
1..3
# tests 8
# suites 3
# pass 8
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 149.671124
```

## GainShown
<!-- verify: written by verify.mjs; sha256:16a3765d3fda2280 -->
env: cloud (local shell)
run: node --test --test-name-pattern='^GainShown$' skills/verify/perf.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with GainShown
```
TAP version 13
# Subtest: GainShown
    # Subtest: should give the median gap in seconds and percent of the before median when after is faster
    ok 1 - should give the median gap in seconds and percent of the before median when after is faster
      ---
      duration_ms: 0.850656
      type: 'test'
      ...
    # Subtest: should give a negative gap when after is slower, with no minimum gain
    ok 2 - should give a negative gap when after is slower, with no minimum gain
      ---
      duration_ms: 1.582201
      type: 'test'
      ...
    # Subtest: should pass a faster claim with a tiny gap when it is measurable
    ok 3 - should pass a faster claim with a tiny gap when it is measurable
      ---
      duration_ms: 0.463987
      type: 'test'
      ...
    # Subtest: should write p < 0.001 when p is below a thousandth
    ok 4 - should write p < 0.001 when p is below a thousandth
      ---
      duration_ms: 0.247089
      type: 'test'
      ...
    # Subtest: should write p = 0.001 when p is exactly a thousandth
    ok 5 - should write p = 0.001 when p is exactly a thousandth
      ---
      duration_ms: 0.131422
      type: 'test'
      ...
    1..5
ok 1 - GainShown
  ---
  duration_ms: 3.918373
  type: 'suite'
  ...
# Subtest: GainShown
    # Subtest: should give no percent and keep the line readable when the before median is 0
    ok 1 - should give no percent and keep the line readable when the before median is 0
      ---
      duration_ms: 0.161171
      type: 'test'
      ...
    1..1
ok 2 - GainShown
  ---
  duration_ms: 0.243622
  type: 'suite'
  ...
1..2
# tests 6
# suites 2
# pass 6
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 67.791126
```

## Compat
<!-- verify: written by verify.mjs; sha256:2ec495631af74a8b -->
env: cloud (local shell)
run: node --test --test-name-pattern='^Compat$' skills/verify/verify.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Compat
```
TAP version 13
# Subtest: Compat
    # Subtest: should write byte for byte the same section as before when the plan has no perf entry
    ok 1 - should write byte for byte the same section as before when the plan has no perf entry
      ---
      duration_ms: 137.751818
      type: 'test'
      ...
    # Subtest: should refuse a DoD item with a wall-time target and no perf entry, naming the item, when the perf check is on by default
    ok 2 - should refuse a DoD item with a wall-time target and no perf entry, naming the item, when the perf check is on by default
      ---
      duration_ms: 65.934948
      type: 'test'
      ...
    # Subtest: should run a plan with a wall-time item as before when VERIFY_PERF_CHECK_ENABLED is false
    ok 3 - should run a plan with a wall-time item as before when VERIFY_PERF_CHECK_ENABLED is false
      ---
      duration_ms: 186.530586
      type: 'test'
      ...
    1..3
ok 1 - Compat
  ---
  duration_ms: 392.006011
  type: 'suite'
  ...
1..1
# tests 3
# suites 1
# pass 3
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 451.492151
```

## Docs
<!-- verify: written by verify.mjs; sha256:2a4931d484d97123 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/8d59b3c07151b77316b37fc68c0b3abb66b0842d/check-runs (check "node 24 on ubuntu-latest")
result: pass
expect: exit 0
```
name: node 24 on ubuntu-latest
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/46608094949/job/142505940914
```

## CheckFlag
<!-- verify: written by verify.mjs; sha256:b2860f17dbc2ce14 -->
env: cloud (local shell)
run: node skills/verify/verify.mjs plan
result: pass
expect: exit 0; text ""ok":true"
```
--- 1/3 VERIFY_PERF_CHECK_ENABLED unset (default true): exit 0 ---
{"ok":true,"errors":[],"plan":[{"id":"PerfKind","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^PerfKind$' skills/verify/perf.test.mjs skills/verify/plan.test.mjs skills/verify/runner.test.mjs","perf":{"target":30,"limiter":"node start-up and three small test files on 4 cores","matters":"dogfood: verify measures its own unit tests with the perf entry this ADR adds"},"expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with PerfKind"},{"id":"BaseSide","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^BaseSide$' skills/verify/perf-run.test.mjs","expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with BaseSide"},{"id":"RunsMin","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^RunsMin$' skills/verify/flags.test.mjs skills/verify/perf.test.mjs","expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with RunsMin"},{"id":"MannWhitney","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^MannWhitney$' skills/verify/fuzz.test.mjs skills/verify/perf.test.mjs","expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with MannWhitney"},{"id":"OneSided","en
... [cut: the output was 4568 chars; the first and last 1283 are kept] ...
t named with TimeItems"},{"id":"Reachable","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^Reachable$' skills/verify/perf.test.mjs skills/verify/plan.test.mjs skills/verify/verify.test.mjs","expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Reachable"},{"id":"GainShown","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^GainShown$' skills/verify/perf.test.mjs","expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with GainShown"},{"id":"Compat","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^Compat$' skills/verify/verify.test.mjs","expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Compat"},{"id":"Docs","env":"ci","kind":"ci","ci":"node 24 on ubuntu-latest","expectLine":"exit 0"},{"id":"CheckFlag","env":"cloud","kind":"run","run":"node skills/verify/verify.mjs plan","flag":{"name":"VERIFY_PERF_CHECK_ENABLED","default":"true"},"expectLine":"exit 0; text \"\"ok\":true\""},{"id":"PMax","env":"cloud","kind":"run","run":"node skills/verify/verify.mjs plan","flag":{"name":"VERIFY_PERF_P_MAX","default":"0.05","flipped":"0.01"},"expectLine":"exit 0; text \"\"ok\":true\""}],"needsAsk":[]}
--- 2/3 VERIFY_PERF_CHECK_ENABLED=false: exit 0 ---
{"ok":true,"errors":[],"plan":[{"id":"PerfKind","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^PerfKind$' skills/verify/perf.test.mjs skills/verify/plan.test.mjs skills/verify/runner.test.mjs","perf":{"target":30,"limiter":"node start-up and three small test files on 4 cores","matters":"dogfood: verify measures its own unit tests with the perf entry this ADR adds"},"expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with PerfKind"},{"id":"BaseSide","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^BaseSide$' skills/verify/perf-run.test.mjs","expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with BaseSide"},{"id":"RunsMin","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^RunsMin$' skills/verify/flags.test.mjs skills/verify/perf.test.mjs","expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with RunsMin"},{"id":"MannWhitney","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^MannWhitney$' skills/verify/fuzz.test.mjs skills/verify/perf.test.mjs","expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with MannWhitney"},{"id":"OneSided","en
... [cut: the output was 4568 chars; the first and last 1283 are kept] ...
t named with TimeItems"},{"id":"Reachable","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^Reachable$' skills/verify/perf.test.mjs skills/verify/plan.test.mjs skills/verify/verify.test.mjs","expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Reachable"},{"id":"GainShown","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^GainShown$' skills/verify/perf.test.mjs","expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with GainShown"},{"id":"Compat","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^Compat$' skills/verify/verify.test.mjs","expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Compat"},{"id":"Docs","env":"ci","kind":"ci","ci":"node 24 on ubuntu-latest","expectLine":"exit 0"},{"id":"CheckFlag","env":"cloud","kind":"run","run":"node skills/verify/verify.mjs plan","flag":{"name":"VERIFY_PERF_CHECK_ENABLED","default":"true"},"expectLine":"exit 0; text \"\"ok\":true\""},{"id":"PMax","env":"cloud","kind":"run","run":"node skills/verify/verify.mjs plan","flag":{"name":"VERIFY_PERF_P_MAX","default":"0.05","flipped":"0.01"},"expectLine":"exit 0; text \"\"ok\":true\""}],"needsAsk":[]}
--- 3/3 VERIFY_PERF_CHECK_ENABLED=maybe (invalid): exit 2 ---
{"ok":false,"errors":["VERIFY_PERF_CHECK_ENABLED=maybe is not valid: use true or false"]}
```

## PMax
<!-- verify: written by verify.mjs; sha256:ffad604ac27c0517 -->
env: cloud (local shell)
run: node skills/verify/verify.mjs plan
result: pass
expect: exit 0; text ""ok":true"
```
--- 1/3 VERIFY_PERF_P_MAX unset (default 0.05): exit 0 ---
{"ok":true,"errors":[],"plan":[{"id":"PerfKind","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^PerfKind$' skills/verify/perf.test.mjs skills/verify/plan.test.mjs skills/verify/runner.test.mjs","perf":{"target":30,"limiter":"node start-up and three small test files on 4 cores","matters":"dogfood: verify measures its own unit tests with the perf entry this ADR adds"},"expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with PerfKind"},{"id":"BaseSide","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^BaseSide$' skills/verify/perf-run.test.mjs","expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with BaseSide"},{"id":"RunsMin","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^RunsMin$' skills/verify/flags.test.mjs skills/verify/perf.test.mjs","expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with RunsMin"},{"id":"MannWhitney","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^MannWhitney$' skills/verify/fuzz.test.mjs skills/verify/perf.test.mjs","expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with MannWhitney"},{"id":"OneSided","en
... [cut: the output was 4568 chars; the first and last 1283 are kept] ...
t named with TimeItems"},{"id":"Reachable","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^Reachable$' skills/verify/perf.test.mjs skills/verify/plan.test.mjs skills/verify/verify.test.mjs","expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Reachable"},{"id":"GainShown","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^GainShown$' skills/verify/perf.test.mjs","expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with GainShown"},{"id":"Compat","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^Compat$' skills/verify/verify.test.mjs","expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Compat"},{"id":"Docs","env":"ci","kind":"ci","ci":"node 24 on ubuntu-latest","expectLine":"exit 0"},{"id":"CheckFlag","env":"cloud","kind":"run","run":"node skills/verify/verify.mjs plan","flag":{"name":"VERIFY_PERF_CHECK_ENABLED","default":"true"},"expectLine":"exit 0; text \"\"ok\":true\""},{"id":"PMax","env":"cloud","kind":"run","run":"node skills/verify/verify.mjs plan","flag":{"name":"VERIFY_PERF_P_MAX","default":"0.05","flipped":"0.01"},"expectLine":"exit 0; text \"\"ok\":true\""}],"needsAsk":[]}
--- 2/3 VERIFY_PERF_P_MAX=0.01: exit 0 ---
{"ok":true,"errors":[],"plan":[{"id":"PerfKind","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^PerfKind$' skills/verify/perf.test.mjs skills/verify/plan.test.mjs skills/verify/runner.test.mjs","perf":{"target":30,"limiter":"node start-up and three small test files on 4 cores","matters":"dogfood: verify measures its own unit tests with the perf entry this ADR adds"},"expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with PerfKind"},{"id":"BaseSide","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^BaseSide$' skills/verify/perf-run.test.mjs","expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with BaseSide"},{"id":"RunsMin","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^RunsMin$' skills/verify/flags.test.mjs skills/verify/perf.test.mjs","expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with RunsMin"},{"id":"MannWhitney","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^MannWhitney$' skills/verify/fuzz.test.mjs skills/verify/perf.test.mjs","expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with MannWhitney"},{"id":"OneSided","en
... [cut: the output was 4568 chars; the first and last 1283 are kept] ...
t named with TimeItems"},{"id":"Reachable","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^Reachable$' skills/verify/perf.test.mjs skills/verify/plan.test.mjs skills/verify/verify.test.mjs","expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Reachable"},{"id":"GainShown","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^GainShown$' skills/verify/perf.test.mjs","expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with GainShown"},{"id":"Compat","env":"cloud","kind":"run","run":"node --test --test-name-pattern='^Compat$' skills/verify/verify.test.mjs","expectLine":"exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Compat"},{"id":"Docs","env":"ci","kind":"ci","ci":"node 24 on ubuntu-latest","expectLine":"exit 0"},{"id":"CheckFlag","env":"cloud","kind":"run","run":"node skills/verify/verify.mjs plan","flag":{"name":"VERIFY_PERF_CHECK_ENABLED","default":"true"},"expectLine":"exit 0; text \"\"ok\":true\""},{"id":"PMax","env":"cloud","kind":"run","run":"node skills/verify/verify.mjs plan","flag":{"name":"VERIFY_PERF_P_MAX","default":"0.05","flipped":"0.01"},"expectLine":"exit 0; text \"\"ok\":true\""}],"needsAsk":[]}
--- 3/3 VERIFY_PERF_P_MAX=maybe (invalid): exit 2 ---
{"ok":false,"errors":["VERIFY_PERF_P_MAX=maybe is not valid: use a number above 0 and below 1, such as 0.05"]}
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:3cab2a1e18567b2b -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| Perf claims in docs/verify with run count, median and range | 0 rules (free text) | every DoD item with a wall-time target | TimeItems, PerfKind, TargetMedian | met |
| Gaps smaller than run-to-run range reported as a pass | possible | 0: written as "no measurable difference" | MannWhitney, OneSided, Claim | met |
