# Verify: verify-accepted-missed (ADR 0029)

## Missed
<!-- verify: written by verify.mjs; sha256:d3005a5cca97f312 -->
env: cloud (local shell)
run: node --test skills/verify/verify.test.mjs lib/outcome/outcome.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Missed; regex /^(?=[\s\S]*^\s*ok \d+ - should write the missed note and not met \(accepted\) when the accepted entry has missed true$)(?=[\s\S]*^\s*ok \d+ - should refuse to run and write no file when the accepted entry has missed as a string$)(?=[\s\S]*^\s*ok \d+ - should add the missed note when the target was missed$)(?=[\s\S]*^# fail 0$)/m
```
TAP version 13
# Subtest: accepted result line
    # Subtest: should add the missed note when the target was missed
    ok 1 - should add the missed note when the target was missed
      ---
      duration_ms: 1.497448
      type: 'test'
      ...
    # Subtest: should write the bare accepted line when the target was not missed
    ok 2 - should write the bare accepted line when the target was not missed
      ---
      duration_ms: 0.156454
      type: 'test'
      ...
    # Subtest: should add no note when missed is not the boolean true
    ok 3 - should add no note when missed is not the boolean true
      ---
      duration_ms: 0.109895
      type: 'test'
      ...
    1..3
ok 1 - accepted result line
  ---
  duration_ms: 2.54364
  type: 'suite'
  ...
# Subtest: item state from a result line
    # Subtest: should read accepted when an old line has no missed note
    ok 1 - should read accepted when an old line has no missed note
      ---
      duration_ms: 0.166521
      type: 'test'
      ...
    # Subtest: should read missed when the line ends with the missed note in any case and spacing
    ok 2 - should read missed when the line ends with the missed note in any case and spacing
      ---
      duration_ms: 0.066502
      type: 'test'
      ...
    # Subtest: should read missed when it gets the bare state word missed
    ok 3 - should read missed when it gets the bare state word missed
      ---
      duration_ms: 0.051546
      type: 'test'
      ...
    # Subtest: should read pass and fail when the line holds them in any case
    ok 4 - should read pass and fail when the line holds them in any case
      ---
      duration_ms: 0.19427
      type: 'test'
      ...
    # Subtest: should read null when the line is open, waiting, unknown or missing
    ok 5 - should read null when the line is open, waiting, unknown or missing
      ---
      duration_ms: 0.169825
      type: 'test'
      ...
    # Subtest: should read accepted when the missed note is not at the end of the line
    ok 6 - should read accepted when the missed note is not at the end of the line
      ---
      duration_ms: 0.113419
      type: 'test'
      ...
    # Subtest: should never throw when the result is not a string
    ok 7 - should never throw when the result is not a string
      ---
      duration_ms: 0.161225
      type: 'test'
      ...
    1..7
ok 2 - item state from a result line
  ---
  duration_ms: 1.171022
  type: 'suite'
  ...
# Subtest: outcome label from item states
    # Subtest: should say met when every state is pass or accepted
    ok 1 - should say met when every state is pass or accepted
      ---
      duration_ms: 1.501333
      type: 'test'
      ...
    # Subtest: should say not met when any state is fail, even next to a missed one
    ok 2 - should say not met when any state is fail, even next to a missed one
      ---
      duration_ms: 0.090709
      type: 'test'
      ...
    # Subtest: should say not met (accepted) when one state is missed and none failed
    ok 3 - should say not met (accepted) when one state is missed and none failed
      ---
      duration_ms: 0.045235
      type: 'test'
      ...
    # Subtest: should say not run when the list is empty or a state is missing and none failed or missed
    ok 4 - should say not run when the list is empty or a state is missing and none failed or missed
      ---
      duration_ms: 0.042446
      type: 'test'
      ...
    # Subtest: should say not run and never throw when the states are not an array
    ok 5 - should say not run and never throw when the states are not an array
      ---
      duration_ms: 0.061278
      type: 'test'
      ...
    1..5
ok 3 - outcome label from item states
  ---
  duration_ms: 1.879969
  type: 'suite'
  ...
# Subtest: should print the run dir, items, booked envs and new flags and write the session marker when open finds the ADR (Source)
ok 4 - should print the run dir, items, booked envs and new flags and write the session marker when o
... [cut: the output was 19979 chars; the first and last 4000 are kept] ...
by default
    ok 2 - should refuse a DoD item with a wall-time target and no perf entry, naming the item, when the perf check is on by default
      ---
      duration_ms: 108.732725
      type: 'test'
      ...
    # Subtest: should run a plan with a wall-time item as before when VERIFY_PERF_CHECK_ENABLED is false
    ok 3 - should run a plan with a wall-time item as before when VERIFY_PERF_CHECK_ENABLED is false
      ---
      duration_ms: 368.756753
      type: 'test'
      ...
    1..3
ok 43 - Compat
  ---
  duration_ms: 673.065749
  type: 'suite'
  ...
# Subtest: CheckFlag
    # Subtest: should stop every command with exit 2 naming the flag and the value when VERIFY_PERF_CHECK_ENABLED is invalid
    ok 1 - should stop every command with exit 2 naming the flag and the value when VERIFY_PERF_CHECK_ENABLED is invalid
      ---
      duration_ms: 107.997615
      type: 'test'
      ...
    1..1
ok 44 - CheckFlag
  ---
  duration_ms: 108.09403
  type: 'suite'
  ...
# Subtest: RunsMin
    # Subtest: should stop every command with exit 2 naming the flag and the value when VERIFY_PERF_RUNS_MIN is invalid
    ok 1 - should stop every command with exit 2 naming the flag and the value when VERIFY_PERF_RUNS_MIN is invalid
      ---
      duration_ms: 105.437833
      type: 'test'
      ...
    1..1
ok 45 - RunsMin
  ---
  duration_ms: 105.5223
  type: 'suite'
  ...
# Subtest: PMax
    # Subtest: should stop every command with exit 2 naming the flag and the value when VERIFY_PERF_P_MAX is invalid
    ok 1 - should stop every command with exit 2 naming the flag and the value when VERIFY_PERF_P_MAX is invalid
      ---
      duration_ms: 114.877112
      type: 'test'
      ...
    1..1
ok 46 - PMax
  ---
  duration_ms: 114.998201
  type: 'suite'
  ...
# Subtest: Reachable
    # Subtest: should refuse a comparison when VERIFY_PERF_RUNS_MIN and VERIFY_PERF_P_MAX can never pass together
    ok 1 - should refuse a comparison when VERIFY_PERF_RUNS_MIN and VERIFY_PERF_P_MAX can never pass together
      ---
      duration_ms: 115.131389
      type: 'test'
      ...
    1..1
ok 47 - Reachable
  ---
  duration_ms: 115.24378
  type: 'suite'
  ...
# Subtest: accepted entry with a missed target (ADR 0029)
    # Subtest: should write the missed note and not met (accepted) when the accepted entry has missed true
    ok 1 - should write the missed note and not met (accepted) when the accepted entry has missed true
      ---
      duration_ms: 191.855893
      type: 'test'
      ...
    # Subtest: should refuse to run and write no file when the accepted entry has missed as a string
    ok 2 - should refuse to run and write no file when the accepted entry has missed as a string
      ---
      duration_ms: 113.103133
      type: 'test'
      ...
    # Subtest: should drop the missed note and read met when a rerun sets missed false
    ok 3 - should drop the missed note and read met when a rerun sets missed false
      ---
      duration_ms: 214.459336
      type: 'test'
      ...
    # Subtest: should write accepted A<n> and met when the accepted entry has missed false
    ok 4 - should write accepted A<n> and met when the accepted entry has missed false
      ---
      duration_ms: 180.726073
      type: 'test'
      ...
    # Subtest: should read not met when the accepted entry has missed false and the other item fails
    ok 5 - should read not met when the accepted entry has missed false and the other item fails
      ---
      duration_ms: 195.414903
      type: 'test'
      ...
    # Subtest: should print missed on each accepted entry when plan shows the checked plan
    ok 6 - should print missed on each accepted entry when plan shows the checked plan
      ---
      duration_ms: 118.081106
      type: 'test'
      ...
    1..6
ok 48 - accepted entry with a missed target (ADR 0029)
  ---
  duration_ms: 1014.075061
  type: 'suite'
  ...
1..48
# tests 67
# suites 9
# pass 67
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 13351.544906
```

## NoMiss
<!-- verify: written by verify.mjs; sha256:9ed7dcdce330b216 -->
env: cloud (local shell)
run: node --test skills/verify/verify.test.mjs skills/verify/section.test.mjs lib/outcome/outcome.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with NoMiss; regex /^(?=[\s\S]*^\s*ok \d+ - should write accepted A<n> and met when the accepted entry has missed false$)(?=[\s\S]*^\s*ok \d+ - should render met when the only non-passing item was accepted with no miss$)(?=[\s\S]*^\s*ok \d+ - should write the bare accepted line when the target was not missed$)(?=[\s\S]*^# fail 0$)/m
```
TAP version 13
# Subtest: accepted result line
    # Subtest: should add the missed note when the target was missed
    ok 1 - should add the missed note when the target was missed
      ---
      duration_ms: 6.827601
      type: 'test'
      ...
    # Subtest: should write the bare accepted line when the target was not missed
    ok 2 - should write the bare accepted line when the target was not missed
      ---
      duration_ms: 0.138086
      type: 'test'
      ...
    # Subtest: should add no note when missed is not the boolean true
    ok 3 - should add no note when missed is not the boolean true
      ---
      duration_ms: 0.107481
      type: 'test'
      ...
    1..3
ok 1 - accepted result line
  ---
  duration_ms: 7.802309
  type: 'suite'
  ...
# Subtest: item state from a result line
    # Subtest: should read accepted when an old line has no missed note
    ok 1 - should read accepted when an old line has no missed note
      ---
      duration_ms: 0.160817
      type: 'test'
      ...
    # Subtest: should read missed when the line ends with the missed note in any case and spacing
    ok 2 - should read missed when the line ends with the missed note in any case and spacing
      ---
      duration_ms: 0.065595
      type: 'test'
      ...
    # Subtest: should read missed when it gets the bare state word missed
    ok 3 - should read missed when it gets the bare state word missed
      ---
      duration_ms: 0.050707
      type: 'test'
      ...
    # Subtest: should read pass and fail when the line holds them in any case
    ok 4 - should read pass and fail when the line holds them in any case
      ---
      duration_ms: 0.209345
      type: 'test'
      ...
    # Subtest: should read null when the line is open, waiting, unknown or missing
    ok 5 - should read null when the line is open, waiting, unknown or missing
      ---
      duration_ms: 0.179398
      type: 'test'
      ...
    # Subtest: should read accepted when the missed note is not at the end of the line
    ok 6 - should read accepted when the missed note is not at the end of the line
      ---
      duration_ms: 0.792691
      type: 'test'
      ...
    # Subtest: should never throw when the result is not a string
    ok 7 - should never throw when the result is not a string
      ---
      duration_ms: 0.197774
      type: 'test'
      ...
    1..7
ok 2 - item state from a result line
  ---
  duration_ms: 1.964028
  type: 'suite'
  ...
# Subtest: outcome label from item states
    # Subtest: should say met when every state is pass or accepted
    ok 1 - should say met when every state is pass or accepted
      ---
      duration_ms: 0.116295
      type: 'test'
      ...
    # Subtest: should say not met when any state is fail, even next to a missed one
    ok 2 - should say not met when any state is fail, even next to a missed one
      ---
      duration_ms: 0.043306
      type: 'test'
      ...
    # Subtest: should say not met (accepted) when one state is missed and none failed
    ok 3 - should say not met (accepted) when one state is missed and none failed
      ---
      duration_ms: 0.035897
      type: 'test'
      ...
    # Subtest: should say not run when the list is empty or a state is missing and none failed or missed
    ok 4 - should say not run when the list is empty or a state is missing and none failed or missed
      ---
      duration_ms: 0.038767
      type: 'test'
      ...
    # Subtest: should say not run and never throw when the states are not an array
    ok 5 - should say not run and never throw when the states are not an array
      ---
      duration_ms: 0.050945
      type: 'test'
      ...
    1..5
ok 3 - outcome label from item states
  ---
  duration_ms: 0.369045
  type: 'suite'
  ...
# Subtest: should write env, run, result, expect, image and the output block under a marker when an item ran (Run)
ok 4 - should write env, run, result, expect, image and the output block under a marker when an item ran (Run)
  ---
... [cut: the output was 29777 chars; the first and last 4000 are kept] ...
efault
    ok 2 - should refuse a DoD item with a wall-time target and no perf entry, naming the item, when the perf check is on by default
      ---
      duration_ms: 107.732962
      type: 'test'
      ...
    # Subtest: should run a plan with a wall-time item as before when VERIFY_PERF_CHECK_ENABLED is false
    ok 3 - should run a plan with a wall-time item as before when VERIFY_PERF_CHECK_ENABLED is false
      ---
      duration_ms: 379.156505
      type: 'test'
      ...
    1..3
ok 60 - Compat
  ---
  duration_ms: 706.029894
  type: 'suite'
  ...
# Subtest: CheckFlag
    # Subtest: should stop every command with exit 2 naming the flag and the value when VERIFY_PERF_CHECK_ENABLED is invalid
    ok 1 - should stop every command with exit 2 naming the flag and the value when VERIFY_PERF_CHECK_ENABLED is invalid
      ---
      duration_ms: 110.503757
      type: 'test'
      ...
    1..1
ok 61 - CheckFlag
  ---
  duration_ms: 110.5888
  type: 'suite'
  ...
# Subtest: RunsMin
    # Subtest: should stop every command with exit 2 naming the flag and the value when VERIFY_PERF_RUNS_MIN is invalid
    ok 1 - should stop every command with exit 2 naming the flag and the value when VERIFY_PERF_RUNS_MIN is invalid
      ---
      duration_ms: 110.842982
      type: 'test'
      ...
    1..1
ok 62 - RunsMin
  ---
  duration_ms: 110.918456
  type: 'suite'
  ...
# Subtest: PMax
    # Subtest: should stop every command with exit 2 naming the flag and the value when VERIFY_PERF_P_MAX is invalid
    ok 1 - should stop every command with exit 2 naming the flag and the value when VERIFY_PERF_P_MAX is invalid
      ---
      duration_ms: 108.318001
      type: 'test'
      ...
    1..1
ok 63 - PMax
  ---
  duration_ms: 108.403678
  type: 'suite'
  ...
# Subtest: Reachable
    # Subtest: should refuse a comparison when VERIFY_PERF_RUNS_MIN and VERIFY_PERF_P_MAX can never pass together
    ok 1 - should refuse a comparison when VERIFY_PERF_RUNS_MIN and VERIFY_PERF_P_MAX can never pass together
      ---
      duration_ms: 106.674193
      type: 'test'
      ...
    1..1
ok 64 - Reachable
  ---
  duration_ms: 106.776936
  type: 'suite'
  ...
# Subtest: accepted entry with a missed target (ADR 0029)
    # Subtest: should write the missed note and not met (accepted) when the accepted entry has missed true
    ok 1 - should write the missed note and not met (accepted) when the accepted entry has missed true
      ---
      duration_ms: 185.130174
      type: 'test'
      ...
    # Subtest: should refuse to run and write no file when the accepted entry has missed as a string
    ok 2 - should refuse to run and write no file when the accepted entry has missed as a string
      ---
      duration_ms: 111.24036
      type: 'test'
      ...
    # Subtest: should drop the missed note and read met when a rerun sets missed false
    ok 3 - should drop the missed note and read met when a rerun sets missed false
      ---
      duration_ms: 224.461803
      type: 'test'
      ...
    # Subtest: should write accepted A<n> and met when the accepted entry has missed false
    ok 4 - should write accepted A<n> and met when the accepted entry has missed false
      ---
      duration_ms: 172.256738
      type: 'test'
      ...
    # Subtest: should read not met when the accepted entry has missed false and the other item fails
    ok 5 - should read not met when the accepted entry has missed false and the other item fails
      ---
      duration_ms: 222.779746
      type: 'test'
      ...
    # Subtest: should print missed on each accepted entry when plan shows the checked plan
    ok 6 - should print missed on each accepted entry when plan shows the checked plan
      ---
      duration_ms: 125.787533
      type: 'test'
      ...
    1..6
ok 65 - accepted entry with a missed target (ADR 0029)
  ---
  duration_ms: 1042.090675
  type: 'suite'
  ...
1..65
# tests 101
# suites 13
# pass 101
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 13340.330832
```

## Required
<!-- verify: written by verify.mjs; sha256:1a80347fc912f832 -->
env: cloud (local shell)
run: node --test skills/verify/plan.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Required; regex /^(?=[\s\S]*^\s*ok \d+ - should refuse an accepted entry and name the fix when it has no missed key$)(?=[\s\S]*^\s*ok \d+ - should refuse an accepted entry when missed is not the boolean true or false$)(?=[\s\S]*^# fail 0$)/m
```
TAP version 13
# Subtest: should accept a plan that covers every item and booked env and fill the preset expect when it is complete (Plan)
ok 1 - should accept a plan that covers every item and booked env and fill the preset expect when it is complete (Plan)
  ---
  duration_ms: 2.32046
  type: 'test'
  ...
# Subtest: should refuse a plan that misses a DoD item or a booked env and list every error when it is incomplete (Plan fail)
ok 2 - should refuse a plan that misses a DoD item or a booked env and list every error when it is incomplete (Plan fail)
  ---
  duration_ms: 0.178544
  type: 'test'
  ...
# Subtest: should refuse an unknown id, a duplicate, an unbooked env and a missing env when entries are wrong (Plan edge)
ok 3 - should refuse an unknown id, a duplicate, an unbooked env and a missing env when entries are wrong (Plan edge)
  ---
  duration_ms: 0.503601
  type: 'test'
  ...
# Subtest: should accept any env name when the ADR books none (Envs edge)
ok 4 - should accept any env name when the ADR books none (Envs edge)
  ---
  duration_ms: 0.319765
  type: 'test'
  ...
# Subtest: should refuse a weak expect with the reason when the plan has one (ExpectLint)
ok 5 - should refuse a weak expect with the reason when the plan has one (ExpectLint)
  ---
  duration_ms: 0.360211
  type: 'test'
  ...
# Subtest: should need an entry with the flag for every new flag and work out the flipped value when flags are added (FlagRuns)
ok 6 - should need an entry with the flag for every new flag and work out the flipped value when flags are added (FlagRuns)
  ---
  duration_ms: 0.359029
  type: 'test'
  ...
# Subtest: should refuse a flag entry with a bad name, no flipped value, or not run locally when the flag part is wrong (FlagRuns fail)
ok 7 - should refuse a flag entry with a bad name, no flipped value, or not run locally when the flag part is wrong (FlagRuns fail)
  ---
  duration_ms: 0.186162
  type: 'test'
  ...
# Subtest: should refuse a remote entry with no approved answer and list it in needsAsk when the user was not asked (Ask)
ok 8 - should refuse a remote entry with no approved answer and list it in needsAsk when the user was not asked (Ask)
  ---
  duration_ms: 0.179065
  type: 'test'
  ...
# Subtest: should refuse an entry with no command, ci, remote or accepted answer and accept an image or an accepted answer when the plan has them (Image)
ok 9 - should refuse an entry with no command, ci, remote or accepted answer and accept an image or an accepted answer when the plan has them (Image)
  ---
  duration_ms: 0.37589
  type: 'test'
  ...
# Subtest: should refuse an exit that is not a whole number from 0 to 255 when the plan names one (Expect edge)
ok 10 - should refuse an exit that is not a whole number from 0 to 255 when the plan names one (Expect edge)
  ---
  duration_ms: 0.25303
  type: 'test'
  ...
# Subtest: should accept exit 0 and exit 255 when the plan names a must-pass or must-fail code (Expect edge)
ok 11 - should accept exit 0 and exit 255 when the plan names a must-pass or must-fail code (Expect edge)
  ---
  duration_ms: 0.144548
  type: 'test'
  ...
# Subtest: should refuse an entry with no id and not throw when an entry is an object without id or not an object (Plan edge)
ok 12 - should refuse an entry with no id and not throw when an entry is an object without id or not an object (Plan edge)
  ---
  duration_ms: 0.268161
  type: 'test'
  ...
# Subtest: should accept a flag name with digits 2 to 9 when the flag entry names one (FlagRuns edge)
ok 13 - should accept a flag name with digits 2 to 9 when the flag entry names one (FlagRuns edge)
  ---
  duration_ms: 0.100505
  type: 'test'
  ...
# Subtest: should refuse a remote entry when its env is the env of a local run entry in the same plan (Envs, Ask)
ok 14 - should refuse a remote entry when its env is the env of a local run entry in the same plan (Envs, Ask)
  ---
  duration_ms: 0.134435
  type: 'test'
  ...
# Subtest: PerfKind
    # Subtest: should accep
... [cut: the output was 11809 chars; the first and last 4000 are kept] ...
cept one at or below it when the item sets 80 s
      ---
      duration_ms: 0.06895
      type: 'test'
      ...
    # Subtest: should hold the perf target to the smallest time when the item has two targets
    ok 3 - should hold the perf target to the smallest time when the item has two targets
      ---
      duration_ms: 0.063469
      type: 'test'
      ...
    1..3
ok 19 - TimeItems
  ---
  duration_ms: 0.289213
  type: 'suite'
  ...
# Subtest: PerfKind
    # Subtest: should accept a flag entry when the flag name ends in _MIN
    ok 1 - should accept a flag entry when the flag name ends in _MIN
      ---
      duration_ms: 0.075672
      type: 'test'
      ...
    1..1
ok 20 - PerfKind
  ---
  duration_ms: 0.103596
  type: 'suite'
  ...
# Subtest: image entries (ADR 0027)
    # Subtest: should accept a run entry with image and want when the image check is on by default
    ok 1 - should accept a run entry with image and want when the image check is on by default
      ---
      duration_ms: 0.134122
      type: 'test'
      ...
    # Subtest: should refuse an image entry with no want and name the fix when the image check is on
    ok 2 - should refuse an image entry with no want and name the fix when the image check is on
      ---
      duration_ms: 0.066042
      type: 'test'
      ...
    # Subtest: should accept an image entry with no want when imageSeen is false
    ok 3 - should accept an image entry with no want when imageSeen is false
      ---
      duration_ms: 0.348208
      type: 'test'
      ...
    # Subtest: should refuse an image on remote, ci and accepted entries when the image check is on
    ok 4 - should refuse an image on remote, ci and accepted entries when the image check is on
      ---
      duration_ms: 0.215367
      type: 'test'
      ...
    # Subtest: should accept an image on a perf run entry when it has want
    ok 5 - should accept an image on a perf run entry when it has want
      ---
      duration_ms: 0.162431
      type: 'test'
      ...
    # Subtest: should keep an image on a ci entry when imageSeen is false
    ok 6 - should keep an image on a ci entry when imageSeen is false
      ---
      duration_ms: 0.064496
      type: 'test'
      ...
    1..6
ok 21 - image entries (ADR 0027)
  ---
  duration_ms: 1.094619
  type: 'suite'
  ...
# Subtest: checkPlan defaults
    # Subtest: should write the expect line with test names only when checkPlan is called without the tags option
    ok 1 - should write the expect line with test names only when checkPlan is called without the tags option
      ---
      duration_ms: 0.13109
      type: 'test'
      ...
    1..1
ok 22 - checkPlan defaults
  ---
  duration_ms: 0.164929
  type: 'suite'
  ...
# Subtest: accepted entry says whether its target was missed (ADR 0029)
    # Subtest: should accept an accepted entry and keep missed on it when missed is true or false
    ok 1 - should accept an accepted entry and keep missed on it when missed is true or false
      ---
      duration_ms: 0.598947
      type: 'test'
      ...
    # Subtest: should refuse an accepted entry and name the fix when it has no missed key
    ok 2 - should refuse an accepted entry and name the fix when it has no missed key
      ---
      duration_ms: 0.135125
      type: 'test'
      ...
    # Subtest: should refuse an accepted entry when missed is not the boolean true or false
    ok 3 - should refuse an accepted entry when missed is not the boolean true or false
      ---
      duration_ms: 0.198323
      type: 'test'
      ...
    # Subtest: should ask for no missed key when the entry is not accepted
    ok 4 - should ask for no missed key when the entry is not accepted
      ---
      duration_ms: 0.050616
      type: 'test'
      ...
    1..4
ok 23 - accepted entry says whether its target was missed (ADR 0029)
  ---
  duration_ms: 1.057792
  type: 'suite'
  ...
1..23
# tests 41
# suites 9
# pass 41
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 128.040799
```

## Table
<!-- verify: written by verify.mjs; sha256:1ec71630c817a214 -->
env: cloud (local shell)
run: node --test skills/verify/section.test.mjs lib/outcome/outcome.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Table; regex /^(?=[\s\S]*^\s*ok \d+ - should render not met \(accepted\) when one item passed and one was accepted as missed$)(?=[\s\S]*^\s*ok \d+ - should render not met when an item failed next to an item accepted as missed$)(?=[\s\S]*^\s*ok \d+ - should say not met \(accepted\) when one state is missed and none failed$)(?=[\s\S]*^# fail 0$)/m
```
TAP version 13
# Subtest: accepted result line
    # Subtest: should add the missed note when the target was missed
    ok 1 - should add the missed note when the target was missed
      ---
      duration_ms: 1.343988
      type: 'test'
      ...
    # Subtest: should write the bare accepted line when the target was not missed
    ok 2 - should write the bare accepted line when the target was not missed
      ---
      duration_ms: 0.137811
      type: 'test'
      ...
    # Subtest: should add no note when missed is not the boolean true
    ok 3 - should add no note when missed is not the boolean true
      ---
      duration_ms: 0.106671
      type: 'test'
      ...
    1..3
ok 1 - accepted result line
  ---
  duration_ms: 2.202449
  type: 'suite'
  ...
# Subtest: item state from a result line
    # Subtest: should read accepted when an old line has no missed note
    ok 1 - should read accepted when an old line has no missed note
      ---
      duration_ms: 0.161829
      type: 'test'
      ...
    # Subtest: should read missed when the line ends with the missed note in any case and spacing
    ok 2 - should read missed when the line ends with the missed note in any case and spacing
      ---
      duration_ms: 0.090082
      type: 'test'
      ...
    # Subtest: should read missed when it gets the bare state word missed
    ok 3 - should read missed when it gets the bare state word missed
      ---
      duration_ms: 0.052087
      type: 'test'
      ...
    # Subtest: should read pass and fail when the line holds them in any case
    ok 4 - should read pass and fail when the line holds them in any case
      ---
      duration_ms: 0.13485
      type: 'test'
      ...
    # Subtest: should read null when the line is open, waiting, unknown or missing
    ok 5 - should read null when the line is open, waiting, unknown or missing
      ---
      duration_ms: 0.172906
      type: 'test'
      ...
    # Subtest: should read accepted when the missed note is not at the end of the line
    ok 6 - should read accepted when the missed note is not at the end of the line
      ---
      duration_ms: 0.114594
      type: 'test'
      ...
    # Subtest: should never throw when the result is not a string
    ok 7 - should never throw when the result is not a string
      ---
      duration_ms: 0.16228
      type: 'test'
      ...
    1..7
ok 2 - item state from a result line
  ---
  duration_ms: 1.173225
  type: 'suite'
  ...
# Subtest: outcome label from item states
    # Subtest: should say met when every state is pass or accepted
    ok 1 - should say met when every state is pass or accepted
      ---
      duration_ms: 0.107324
      type: 'test'
      ...
    # Subtest: should say not met when any state is fail, even next to a missed one
    ok 2 - should say not met when any state is fail, even next to a missed one
      ---
      duration_ms: 0.102932
      type: 'test'
      ...
    # Subtest: should say not met (accepted) when one state is missed and none failed
    ok 3 - should say not met (accepted) when one state is missed and none failed
      ---
      duration_ms: 0.038244
      type: 'test'
      ...
    # Subtest: should say not run when the list is empty or a state is missing and none failed or missed
    ok 4 - should say not run when the list is empty or a state is missing and none failed or missed
      ---
      duration_ms: 0.06804
      type: 'test'
      ...
    # Subtest: should say not run and never throw when the states are not an array
    ok 5 - should say not run and never throw when the states are not an array
      ---
      duration_ms: 0.063933
      type: 'test'
      ...
    1..5
ok 3 - outcome label from item states
  ---
  duration_ms: 0.468256
  type: 'suite'
  ...
# Subtest: should write env, run, result, expect, image and the output block under a marker when an item ran (Run)
ok 4 - should write env, run, result, expect, image and the output block under a marker when an item ran (Run)
  ---
  
... [cut: the output was 13658 chars; the first and last 4000 are kept] ...
 perf item passed
    ok 2 - should put the extra lines right after expect when a perf item passed
      ---
      duration_ms: 0.104902
      type: 'test'
      ...
    # Subtest: should write the same bytes as before when there are no extra lines
    ok 3 - should write the same bytes as before when there are no extra lines
      ---
      duration_ms: 0.055335
      type: 'test'
      ...
    # Subtest: should keep each extra line on one line when a note holds a newline
    ok 4 - should keep each extra line on one line when a note holds a newline
      ---
      duration_ms: 0.727935
      type: 'test'
      ...
    1..4
ok 18 - Claim
  ---
  duration_ms: 1.109938
  type: 'suite'
  ...
# Subtest: image section (ADR 0027)
    # Subtest: should write want, image-sha256 and seen next to image inside the hashed body when an image item has them
    ok 1 - should write want, image-sha256 and seen next to image inside the hashed body when an image item has them
      ---
      duration_ms: 0.383054
      type: 'test'
      ...
    # Subtest: should rebuild one intact section with result pass and seen after image-sha256 when withSeen is given a waiting section
    ok 2 - should rebuild one intact section with result pass and seen after image-sha256 when withSeen is given a waiting section
      ---
      duration_ms: 0.295919
      type: 'test'
      ...
    # Subtest: should rebuild the waiting section with no seen when withoutSeen is given a passed one
    ok 3 - should rebuild the waiting section with no seen when withoutSeen is given a passed one
      ---
      duration_ms: 0.122472
      type: 'test'
      ...
    # Subtest: should replace an old seen and keep output lines that look like fields when the section is rebuilt
    ok 4 - should replace an old seen and keep output lines that look like fields when the section is rebuilt
      ---
      duration_ms: 0.135773
      type: 'test'
      ...
    # Subtest: should give null when the text is not one marked section or its hash is broken
    ok 5 - should give null when the text is not one marked section or its hash is broken
      ---
      duration_ms: 0.067975
      type: 'test'
      ...
    # Subtest: should keep the trailing blank lines and leave the fields empty when a section has no image lines
    ok 6 - should keep the trailing blank lines and leave the fields empty when a section has no image lines
      ---
      duration_ms: 0.087947
      type: 'test'
      ...
    1..6
ok 19 - image section (ADR 0027)
  ---
  duration_ms: 1.18897
  type: 'suite'
  ...
# Subtest: image section rebuild boundaries (ADR 0027)
    # Subtest: should leave a section whose output block starts its body unchanged and intact when withoutSeen rebuilds it
    ok 1 - should leave a section whose output block starts its body unchanged and intact when withoutSeen rebuilds it
      ---
      duration_ms: 0.097276
      type: 'test'
      ...
    # Subtest: should put seen right after image when image is the first field line and there is no want or hash
    ok 2 - should put seen right after image when image is the first field line and there is no want or hash
      ---
      duration_ms: 0.065933
      type: 'test'
      ...
    # Subtest: should rebuild a section with no output block and keep every line when withSeen gets one
    ok 3 - should rebuild a section with no output block and keep every line when withSeen gets one
      ---
      duration_ms: 0.204896
      type: 'test'
      ...
    # Subtest: should put seen right after image-sha256 and before the perf lines when the section has extra lines
    ok 4 - should put seen right after image-sha256 and before the perf lines when the section has extra lines
      ---
      duration_ms: 0.21372
      type: 'test'
      ...
    1..4
ok 20 - image section rebuild boundaries (ADR 0027)
  ---
  duration_ms: 0.644677
  type: 'suite'
  ...
1..20
# tests 49
# suites 7
# pass 49
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 173.617516
```

## Order
<!-- verify: written by verify.mjs; sha256:078cb3447fcb97d7 -->
env: cloud (local shell)
run: node --test lib/outcome/outcome.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Order; regex /^(?=[\s\S]*^\s*ok \d+ - should say met when every state is pass or accepted$)(?=[\s\S]*^\s*ok \d+ - should say not met when any state is fail, even next to a missed one$)(?=[\s\S]*^\s*ok \d+ - should say not met \(accepted\) when one state is missed and none failed$)(?=[\s\S]*^\s*ok \d+ - should say not run when the list is empty or a state is missing and none failed or missed$)(?=[\s\S]*^# fail 0$)/m
```
TAP version 13
# Subtest: accepted result line
    # Subtest: should add the missed note when the target was missed
    ok 1 - should add the missed note when the target was missed
      ---
      duration_ms: 1.435209
      type: 'test'
      ...
    # Subtest: should write the bare accepted line when the target was not missed
    ok 2 - should write the bare accepted line when the target was not missed
      ---
      duration_ms: 0.149499
      type: 'test'
      ...
    # Subtest: should add no note when missed is not the boolean true
    ok 3 - should add no note when missed is not the boolean true
      ---
      duration_ms: 0.183454
      type: 'test'
      ...
    1..3
ok 1 - accepted result line
  ---
  duration_ms: 2.40531
  type: 'suite'
  ...
# Subtest: item state from a result line
    # Subtest: should read accepted when an old line has no missed note
    ok 1 - should read accepted when an old line has no missed note
      ---
      duration_ms: 0.206817
      type: 'test'
      ...
    # Subtest: should read missed when the line ends with the missed note in any case and spacing
    ok 2 - should read missed when the line ends with the missed note in any case and spacing
      ---
      duration_ms: 0.086347
      type: 'test'
      ...
    # Subtest: should read missed when it gets the bare state word missed
    ok 3 - should read missed when it gets the bare state word missed
      ---
      duration_ms: 0.053221
      type: 'test'
      ...
    # Subtest: should read pass and fail when the line holds them in any case
    ok 4 - should read pass and fail when the line holds them in any case
      ---
      duration_ms: 0.147853
      type: 'test'
      ...
    # Subtest: should read null when the line is open, waiting, unknown or missing
    ok 5 - should read null when the line is open, waiting, unknown or missing
      ---
      duration_ms: 0.212323
      type: 'test'
      ...
    # Subtest: should read accepted when the missed note is not at the end of the line
    ok 6 - should read accepted when the missed note is not at the end of the line
      ---
      duration_ms: 0.124435
      type: 'test'
      ...
    # Subtest: should never throw when the result is not a string
    ok 7 - should never throw when the result is not a string
      ---
      duration_ms: 0.171144
      type: 'test'
      ...
    1..7
ok 2 - item state from a result line
  ---
  duration_ms: 1.281396
  type: 'suite'
  ...
# Subtest: outcome label from item states
    # Subtest: should say met when every state is pass or accepted
    ok 1 - should say met when every state is pass or accepted
      ---
      duration_ms: 0.114373
      type: 'test'
      ...
    # Subtest: should say not met when any state is fail, even next to a missed one
    ok 2 - should say not met when any state is fail, even next to a missed one
      ---
      duration_ms: 0.042422
      type: 'test'
      ...
    # Subtest: should say not met (accepted) when one state is missed and none failed
    ok 3 - should say not met (accepted) when one state is missed and none failed
      ---
      duration_ms: 0.03494
      type: 'test'
      ...
    # Subtest: should say not run when the list is empty or a state is missing and none failed or missed
    ok 4 - should say not run when the list is empty or a state is missing and none failed or missed
      ---
      duration_ms: 0.03831
      type: 'test'
      ...
    # Subtest: should say not run and never throw when the states are not an array
    ok 5 - should say not run and never throw when the states are not an array
      ---
      duration_ms: 0.053248
      type: 'test'
      ...
    1..5
ok 3 - outcome label from item states
  ---
  duration_ms: 0.366945
  type: 'suite'
  ...
1..3
# tests 15
# suites 3
# pass 15
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 61.079812
```

## PrTable
<!-- verify: written by verify.mjs; sha256:e14fbd1067b96156 -->
env: cloud (local shell)
run: node --test skills/definition-of-done/dodwhy.test.mjs skills/definition-of-done/why.e2e.test.mjs skills/ticket-writer/why.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with PrTable; regex /^(?=[\s\S]*^\s*ok \d+ - should render not met \(accepted\) in the PR table when an item was accepted as missed$)(?=[\s\S]*^\s*ok \d+ - should show not met \(accepted\) in the PR table when render --pr reads an item accepted as missed$)(?=[\s\S]*^\s*ok \d+ - should give not met \(accepted\) when one item passed and one is accepted as missed$)(?=[\s\S]*^# fail 0$)/m
```
TAP version 13
# Subtest: should pass when why, outcomes and cost are complete and quoted (DodFields)
ok 1 - should pass when why, outcomes and cost are complete and quoted (DodFields)
  ---
  duration_ms: 1.939733
  type: 'test'
  ...
# Subtest: should name each missing field when required and the DoD has none of them (CostCheck)
ok 2 - should name each missing field when required and the DoD has none of them (CostCheck)
  ---
  duration_ms: 0.176895
  type: 'test'
  ...
# Subtest: should report nothing when not required and the DoD has none of the fields (NewOnly)
ok 3 - should report nothing when not required and the DoD has none of the fields (NewOnly)
  ---
  duration_ms: 0.086721
  type: 'test'
  ...
# Subtest: should still check a field when not required but the field is present (NewOnly)
ok 4 - should still check a field when not required but the field is present (NewOnly)
  ---
  duration_ms: 0.240002
  type: 'test'
  ...
# Subtest: should refuse an outcome when metric, baseline or target is missing and it is not marked not measurable (OutcomeCheck)
ok 5 - should refuse an outcome when metric, baseline or target is missing and it is not marked not measurable (OutcomeCheck)
  ---
  duration_ms: 2.244861
  type: 'test'
  ...
# Subtest: should refuse a not-measurable outcome when no accepted answer names it (OutcomeCheck)
ok 6 - should refuse a not-measurable outcome when no accepted answer names it (OutcomeCheck)
  ---
  duration_ms: 0.278127
  type: 'test'
  ...
# Subtest: should refuse an outcome when provenBy is empty or names an id that is not a DoD item (ProvenBy)
ok 7 - should refuse an outcome when provenBy is empty or names an id that is not a DoD item (ProvenBy)
  ---
  duration_ms: 0.460731
  type: 'test'
  ...
# Subtest: should refuse a repeated or bad outcome id when outcomes are checked (OutcomeCheck)
ok 8 - should refuse a repeated or bad outcome id when outcomes are checked (OutcomeCheck)
  ---
  duration_ms: 1.806142
  type: 'test'
  ...
# Subtest: should refuse a cost that says there is no clear cost when no answer accepts it (CostCheck)
ok 9 - should refuse a cost that says there is no clear cost when no answer accepts it (CostCheck)
  ---
  duration_ms: 0.313746
  type: 'test'
  ...
# Subtest: should not crash when the fields have the wrong types
ok 10 - should not crash when the fields have the wrong types
  ---
  duration_ms: 0.22456
  type: 'test'
  ...
# Subtest: should render the 4 sections first and the checklist after them when the DoD has the fields (Render)
ok 11 - should render the 4 sections first and the checklist after them when the DoD has the fields (Render)
  ---
  duration_ms: 1.46991
  type: 'test'
  ...
# Subtest: should render Thai headings when lang is th (Render)
ok 12 - should render Thai headings when lang is th (Render)
  ---
  duration_ms: 0.59269
  type: 'test'
  ...
# Subtest: should render as before when sections is off or the DoD has no why (NewOnly, DodFlag)
ok 13 - should render as before when sections is off or the DoD has no why (NewOnly, DodFlag)
  ---
  duration_ms: 0.213418
  type: 'test'
  ...
# Subtest: should list a missing or empty section when ticket-check runs with sections (TicketCheck)
ok 14 - should list a missing or empty section when ticket-check runs with sections (TicketCheck)
  ---
  duration_ms: 0.720635
  type: 'test'
  ...
# Subtest: should read item results from a verify file when it has result lines (PrBody)
ok 15 - should read item results from a verify file when it has result lines (PrBody)
  ---
  duration_ms: 0.450442
  type: 'test'
  ...
# Subtest: should mark an outcome met, not met or not run when its provenBy items passed, failed or did not run (PrBody, VerifyOut)
ok 16 - should mark an outcome met, not met or not run when its provenBy items passed, failed or did not run (PrBody, VerifyOut)
  ---
  duration_ms: 0.262536
  type: 'test'
  ...
# Subtest: should render the PR top with the 4 sections, the ticket link and a result column when v
... [cut: the output was 14541 chars; the first and last 4000 are kept] ...
# Subtest: should pass when a preamble such as PR attribution lines comes before the first section
ok 34 - should pass when a preamble such as PR attribution lines comes before the first section
  ---
  duration_ms: 0.444196
  type: 'test'
  ...
# Subtest: should name each missing section when the body has none of them
ok 35 - should name each missing section when the body has none of them
  ---
  duration_ms: 0.190248
  type: 'test'
  ...
# Subtest: should report an empty section when a heading has no text under it
ok 36 - should report an empty section when a heading has no text under it
  ---
  duration_ms: 0.195254
  type: 'test'
  ...
# Subtest: should report the order when the sections are not first or not in order
ok 37 - should report the order when the sections are not first or not in order
  ---
  duration_ms: 0.179198
  type: 'test'
  ...
# Subtest: should fail the outcome when it has no table and no not-measurable line
ok 38 - should fail the outcome when it has no table and no not-measurable line
  ---
  duration_ms: 1.405228
  type: 'test'
  ...
# Subtest: should fail the outcome when a table row leaves today or target empty
ok 39 - should fail the outcome when a table row leaves today or target empty
  ---
  duration_ms: 0.334294
  type: 'test'
  ...
# Subtest: should pass the outcome when it says not measurable with a reason in either language
ok 40 - should pass the outcome when it says not measurable with a reason in either language
  ---
  duration_ms: 0.380729
  type: 'test'
  ...
# Subtest: should ignore headings inside a fenced code block when it reads sections
ok 41 - should ignore headings inside a fenced code block when it reads sections
  ---
  duration_ms: 1.276592
  type: 'test'
  ...
# Subtest: should not crash and return errors when the body is not a string
ok 42 - should not crash and return errors when the body is not a string
  ---
  duration_ms: 0.097194
  type: 'test'
  ...
# Subtest: should render 4 sections that pass the check when it gets the fields
ok 43 - should render 4 sections that pass the check when it gets the fields
  ---
  duration_ms: 0.340408
  type: 'test'
  ...
# Subtest: should add a result column when results are given
ok 44 - should add a result column when results are given
  ---
  duration_ms: 0.166084
  type: 'test'
  ...
# Subtest: should escape a pipe inside a cell when it renders the table
ok 45 - should escape a pipe inside a cell when it renders the table
  ---
  duration_ms: 0.144403
  type: 'test'
  ...
# Subtest: outcome results for the PR body (ADR 0029)
    # Subtest: should give not met (accepted) when one item passed and one is accepted as missed
    ok 1 - should give not met (accepted) when one item passed and one is accepted as missed
      ---
      duration_ms: 0.214767
      type: 'test'
      ...
    # Subtest: should give the same labels when the values are whole result texts
    ok 2 - should give the same labels when the values are whole result texts
      ---
      duration_ms: 0.074762
      type: 'test'
      ...
    # Subtest: should give not met when an item failed next to one accepted as missed
    ok 3 - should give not met when an item failed next to one accepted as missed
      ---
      duration_ms: 0.042348
      type: 'test'
      ...
    # Subtest: should give not run and skip bad outcomes when the inputs are missing or not objects
    ok 4 - should give not run and skip bad outcomes when the inputs are missing or not objects
      ---
      duration_ms: 0.053064
      type: 'test'
      ...
    # Subtest: should give met when an old accepted state or line has no missed note
    ok 5 - should give met when an old accepted state or line has no missed note
      ---
      duration_ms: 0.086888
      type: 'test'
      ...
    1..5
ok 46 - outcome results for the PR body (ADR 0029)
  ---
  duration_ms: 0.61387
  type: 'suite'
  ...
1..46
# tests 57
# suites 3
# pass 57
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1739.285846
```

## OldLine
<!-- verify: written by verify.mjs; sha256:fb3371cd95ee5c83 -->
env: cloud (local shell)
run: node --test skills/verify/section.test.mjs lib/outcome/outcome.test.mjs skills/definition-of-done/dodwhy.test.mjs skills/definition-of-done/why.e2e.test.mjs skills/ticket-writer/why.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with OldLine; regex /^(?=[\s\S]*^\s*ok \d+ - should render met when an old result line says accepted with no missed note$)(?=[\s\S]*^\s*ok \d+ - should render met in the PR table when an old accepted line has no missed note$)(?=[\s\S]*^\s*ok \d+ - should show met in the PR table when render --pr reads an old accepted line with no missed note$)(?=[\s\S]*^\s*ok \d+ - should give met when an old accepted state or line has no missed note$)(?=[\s\S]*^# fail 0$)/m
```
TAP version 13
# Subtest: accepted result line
    # Subtest: should add the missed note when the target was missed
    ok 1 - should add the missed note when the target was missed
      ---
      duration_ms: 1.984824
      type: 'test'
      ...
    # Subtest: should write the bare accepted line when the target was not missed
    ok 2 - should write the bare accepted line when the target was not missed
      ---
      duration_ms: 0.179061
      type: 'test'
      ...
    # Subtest: should add no note when missed is not the boolean true
    ok 3 - should add no note when missed is not the boolean true
      ---
      duration_ms: 0.115305
      type: 'test'
      ...
    1..3
ok 1 - accepted result line
  ---
  duration_ms: 3.238914
  type: 'suite'
  ...
# Subtest: item state from a result line
    # Subtest: should read accepted when an old line has no missed note
    ok 1 - should read accepted when an old line has no missed note
      ---
      duration_ms: 0.583535
      type: 'test'
      ...
    # Subtest: should read missed when the line ends with the missed note in any case and spacing
    ok 2 - should read missed when the line ends with the missed note in any case and spacing
      ---
      duration_ms: 0.1014
      type: 'test'
      ...
    # Subtest: should read missed when it gets the bare state word missed
    ok 3 - should read missed when it gets the bare state word missed
      ---
      duration_ms: 0.059068
      type: 'test'
      ...
    # Subtest: should read pass and fail when the line holds them in any case
    ok 4 - should read pass and fail when the line holds them in any case
      ---
      duration_ms: 0.217721
      type: 'test'
      ...
    # Subtest: should read null when the line is open, waiting, unknown or missing
    ok 5 - should read null when the line is open, waiting, unknown or missing
      ---
      duration_ms: 0.195888
      type: 'test'
      ...
    # Subtest: should read accepted when the missed note is not at the end of the line
    ok 6 - should read accepted when the missed note is not at the end of the line
      ---
      duration_ms: 0.120824
      type: 'test'
      ...
    # Subtest: should never throw when the result is not a string
    ok 7 - should never throw when the result is not a string
      ---
      duration_ms: 0.366365
      type: 'test'
      ...
    1..7
ok 2 - item state from a result line
  ---
  duration_ms: 2.021768
  type: 'suite'
  ...
# Subtest: outcome label from item states
    # Subtest: should say met when every state is pass or accepted
    ok 1 - should say met when every state is pass or accepted
      ---
      duration_ms: 0.147348
      type: 'test'
      ...
    # Subtest: should say not met when any state is fail, even next to a missed one
    ok 2 - should say not met when any state is fail, even next to a missed one
      ---
      duration_ms: 0.046832
      type: 'test'
      ...
    # Subtest: should say not met (accepted) when one state is missed and none failed
    ok 3 - should say not met (accepted) when one state is missed and none failed
      ---
      duration_ms: 0.037158
      type: 'test'
      ...
    # Subtest: should say not run when the list is empty or a state is missing and none failed or missed
    ok 4 - should say not run when the list is empty or a state is missing and none failed or missed
      ---
      duration_ms: 0.04552
      type: 'test'
      ...
    # Subtest: should say not run and never throw when the states are not an array
    ok 5 - should say not run and never throw when the states are not an array
      ---
      duration_ms: 0.056899
      type: 'test'
      ...
    1..5
ok 3 - outcome label from item states
  ---
  duration_ms: 0.431626
  type: 'suite'
  ...
# Subtest: should pass when why, outcomes and cost are complete and quoted (DodFields)
ok 4 - should pass when why, outcomes and cost are complete and quoted (DodFields)
  ---
  duration_ms: 1.642584
  type: 'test'
  ...
# Subtest: sh
... [cut: the output was 28091 chars; the first and last 4000 are kept] ...
item passed
    ok 2 - should put the extra lines right after expect when a perf item passed
      ---
      duration_ms: 0.113546
      type: 'test'
      ...
    # Subtest: should write the same bytes as before when there are no extra lines
    ok 3 - should write the same bytes as before when there are no extra lines
      ---
      duration_ms: 0.105805
      type: 'test'
      ...
    # Subtest: should keep each extra line on one line when a note holds a newline
    ok 4 - should keep each extra line on one line when a note holds a newline
      ---
      duration_ms: 0.046464
      type: 'test'
      ...
    1..4
ok 64 - Claim
  ---
  duration_ms: 2.566234
  type: 'suite'
  ...
# Subtest: image section (ADR 0027)
    # Subtest: should write want, image-sha256 and seen next to image inside the hashed body when an image item has them
    ok 1 - should write want, image-sha256 and seen next to image inside the hashed body when an image item has them
      ---
      duration_ms: 0.401521
      type: 'test'
      ...
    # Subtest: should rebuild one intact section with result pass and seen after image-sha256 when withSeen is given a waiting section
    ok 2 - should rebuild one intact section with result pass and seen after image-sha256 when withSeen is given a waiting section
      ---
      duration_ms: 0.380761
      type: 'test'
      ...
    # Subtest: should rebuild the waiting section with no seen when withoutSeen is given a passed one
    ok 3 - should rebuild the waiting section with no seen when withoutSeen is given a passed one
      ---
      duration_ms: 0.129622
      type: 'test'
      ...
    # Subtest: should replace an old seen and keep output lines that look like fields when the section is rebuilt
    ok 4 - should replace an old seen and keep output lines that look like fields when the section is rebuilt
      ---
      duration_ms: 0.143179
      type: 'test'
      ...
    # Subtest: should give null when the text is not one marked section or its hash is broken
    ok 5 - should give null when the text is not one marked section or its hash is broken
      ---
      duration_ms: 0.078496
      type: 'test'
      ...
    # Subtest: should keep the trailing blank lines and leave the fields empty when a section has no image lines
    ok 6 - should keep the trailing blank lines and leave the fields empty when a section has no image lines
      ---
      duration_ms: 0.096143
      type: 'test'
      ...
    1..6
ok 65 - image section (ADR 0027)
  ---
  duration_ms: 1.339605
  type: 'suite'
  ...
# Subtest: image section rebuild boundaries (ADR 0027)
    # Subtest: should leave a section whose output block starts its body unchanged and intact when withoutSeen rebuilds it
    ok 1 - should leave a section whose output block starts its body unchanged and intact when withoutSeen rebuilds it
      ---
      duration_ms: 0.101276
      type: 'test'
      ...
    # Subtest: should put seen right after image when image is the first field line and there is no want or hash
    ok 2 - should put seen right after image when image is the first field line and there is no want or hash
      ---
      duration_ms: 0.071941
      type: 'test'
      ...
    # Subtest: should rebuild a section with no output block and keep every line when withSeen gets one
    ok 3 - should rebuild a section with no output block and keep every line when withSeen gets one
      ---
      duration_ms: 0.150864
      type: 'test'
      ...
    # Subtest: should put seen right after image-sha256 and before the perf lines when the section has extra lines
    ok 4 - should put seen right after image-sha256 and before the perf lines when the section has extra lines
      ---
      duration_ms: 0.172228
      type: 'test'
      ...
    1..4
ok 66 - image section rebuild boundaries (ADR 0027)
  ---
  duration_ms: 0.555608
  type: 'suite'
  ...
1..66
# tests 106
# suites 10
# pass 106
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1775.348697
```

## Fuzz
<!-- verify: written by verify.mjs; sha256:21fac5eca3677645 -->
env: cloud (local shell)
run: node --test lib/outcome/outcome.fuzz.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Fuzz; regex /^(?=[\s\S]*^\s*ok \d+ - should give one of the 4 labels that follows the Order rule when the states are random$)(?=[\s\S]*^\s*ok \d+ - should give the same label in the verify table and in ticket-writer when the result texts are random$)(?=[\s\S]*^\s*ok \d+ - should never throw and give a known state when the result text is random$)(?=[\s\S]*^# fail 0$)/m
```
TAP version 13
# Subtest: random mixes of item results
    # Subtest: should give one of the 4 labels that follows the Order rule when the states are random
    ok 1 - should give one of the 4 labels that follows the Order rule when the states are random
      ---
      duration_ms: 2.642026
      type: 'test'
      ...
    # Subtest: should give the same label in the verify table and in ticket-writer when the result texts are random
    ok 2 - should give the same label in the verify table and in ticket-writer when the result texts are random
      ---
      duration_ms: 13.359861
      type: 'test'
      ...
    # Subtest: should give not met when one item failed, whatever the other items hold
    ok 3 - should give not met when one item failed, whatever the other items hold
      ---
      duration_ms: 2.468634
      type: 'test'
      ...
    # Subtest: should never throw and give a known state when the result text is random
    ok 4 - should never throw and give a known state when the result text is random
      ---
      duration_ms: 1.13193
      type: 'test'
      ...
    1..4
ok 1 - random mixes of item results
  ---
  duration_ms: 20.259136
  type: 'suite'
  ...
1..1
# tests 4
# suites 1
# pass 4
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 85.928606
```

## E2e
<!-- verify: written by verify.mjs; sha256:6ca6cee03e3adc39 -->
env: cloud (local shell)
run: bash /mnt/project-files/verify-accepted-missed/realrun/run.sh
result: pass
expect: exit 0; regex /^# fail 0$[\s\S]*^check: outcome\.e2e\.test\.mjs passed$[\s\S]*^PR table: O1=not met \(accepted\) O2=met$[\s\S]*^check: Acc1 written as result: accepted A1 \(target missed\)$[\s\S]*^check: E2e verify and PR tables agree: not met \(accepted\), met$/m
```
$ node --test lib/outcome/outcome.e2e.test.mjs (the e2e test file, in the skills repo)
TAP version 13
# Subtest: verify and render --pr on one repo
    # Subtest: should write not met (accepted) and met in the verify file and the PR table when one outcome has an item accepted as missed
    ok 1 - should write not met (accepted) and met in the verify file and the PR table when one outcome has an item accepted as missed
      ---
      duration_ms: 484.779396
      type: 'test'
      ...
    # Subtest: should refuse the plan with the fix and write no verify file when an accepted entry has no missed key
    ok 2 - should refuse the plan with the fix and write no verify file when an accepted entry has no missed key
      ---
      duration_ms: 284.422815
      type: 'test'
      ...
    # Subtest: should give not met in both tables when the passing item of the missed outcome fails too
    ok 3 - should give not met in both tables when the passing item of the missed outcome fails too
      ---
      duration_ms: 484.044309
      type: 'test'
      ...
    1..3
ok 1 - verify and render --pr on one repo
  ---
  duration_ms: 1253.982656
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
# duration_ms 1301.175358
check: outcome.e2e.test.mjs passed
fixture: /tmp/am-realrun-JSjPBk/repo
$ verify.mjs open --slug missed-demo
{"ok":true,"run":"/tmp/am-realrun-JSjPBk/vcache/repo-431f631e456b/missed-demo","slug":"missed-demo","adr":"/tmp/am-realrun-JSjPBk/repo/docs/adr/0001-missed-demo.md","items":[{"id":"Run1","text":"the export writes rows (A1)"},{"id":"Acc1","text":"the p95 is under 2 s (A1)"},{"id":"Run2","text":"the export writes a header (A1)"},{"id":"Acc2","text":"the header reads well (A1)"}],"booked":["cloud"],"newFlags":[],"errors":[],"verifyFile":"/tmp/am-realrun-JSjPBk/repo/docs/verify/missed-demo.md","files":{"plan":"/tmp/am-realrun-JSjPBk/vcache/repo-431f631e456b/missed-demo/plan.json","answers":"/tmp/am-realrun-JSjPBk/vcache/repo-431f631e456b/missed-demo/answers.md","claims":"/tmp/am-realrun-JSjPBk/vcache/repo-431f631e456b/missed-demo/claims.json"}}
$ verify.mjs plan
{"ok":true,"errors":[],"plan":[{"id":"Run1","env":"cloud","kind":"run","run":"node tool.mjs","expectLine":"exit 0; text \"rows written: 3\""},{"id":"Acc1","env":"cloud","kind":"accept","accepted":"A1","missed":true,"expectLine":"exit 0"},{"id":"Run2","env":"cloud","kind":"run","run":"node tool.mjs","expectLine":"exit 0; text \"header written\""},{"id":"Acc2","env":"cloud","kind":"accept","accepted":"A2","missed":false,"expectLine":"exit 0"}],"needsAsk":[]}
$ verify.mjs run
{"ok":true,"errors":[],"ran":["Run1","Acc1","Run2","Acc2"],"passed":["Run1","Acc1","Run2","Acc2"],"failed":[],"waiting":[],"needsSeen":[],"verifyFile":"/tmp/am-realrun-JSjPBk/repo/docs/verify/missed-demo.md","page":"/tmp/am-realrun-JSjPBk/vcache/repo-431f631e456b/missed-demo/missed-demo.html"}
$ verify.mjs close
{"ok":true,"closed":"/tmp/am-realrun-JSjPBk/vcache/repo-431f631e456b/missed-demo","errors":[]}
--- docs/verify/missed-demo.md (result lines and Outcomes table)
    ## Run1
    result: pass
    ## Acc1
    result: accepted A1 (target missed)
    ## Run2
    result: pass
    ## Acc2
    result: accepted A2
    ## Outcomes: met or not
    ## Outcomes: met or not
    <!-- verify: written by verify.mjs; sha256:c28a7f86ae99e2b9 -->
    | Metric | Today | Target | Proven by | Result |
    |---|---|---|---|---|
    | p95 export time | 3 s | 2 s | Run1, Acc1 | not met (accepted) |
    | exports with a header row | 0 | all | Run2, Acc2 | met |
$ dod.mjs open --slug missed-demo
$ dod.mjs render --pr
{"ok":true,"prTop":"/tmp/am-realrun-JSjPBk/r/missed-demo-2026-12-17T06-20-47.367Z-4897/pr-top.md","verify":"/tmp/am-realrun-JSjPBk/repo/docs/verify/missed-demo.md"}
--- PR top (/tmp/am-realrun-JSjPBk/r/missed-demo-2026-12-17T06-20-47.367Z-4897/pr-top.md): outcome table
    | Metric | Today | Target | Proven by | Result |
    |---|---|---|---|---|
    | p95 export time | 3 s | 2 s | Run1, Acc1 | not met (accepted) |
    | exports with a header row | 0 | all | Run2, Acc2 | met |
verify table: O1=not met (accepted) O2=met
PR table: O1=not met (accepted) O2=met
check: Acc1 written as result: accepted A1 (target missed)
check: Acc2 written as result: accepted A2
check: E2e verify and PR tables agree: not met (accepted), met
```

## Ci
<!-- verify: written by verify.mjs; sha256:cdf0a78786335e6e -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/19f05c70a201f9eb8cc0d5387543e5c11c823928/check-runs (check "node 24 on macos-latest")
result: pass
expect: exit 0
```
name: node 24 on macos-latest
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/49990657463/job/154093383015
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:763ad5ec052f3b36 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| Outcome rows that print met while a proving item is an acceptance of a missed target | 1 of 2 outcomes in the run above | 0 | Table, PrTable, E2e | met |
