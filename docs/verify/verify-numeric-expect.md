# Verify: verify-numeric-expect (ADR 0032)

## Slim
<!-- verify: written by verify.mjs; sha256:156827a295f2006f -->
env: cloud (local shell)
run: node --test skills/verify/docs.test.mjs && wc -c skills/verify/SKILL.md
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Slim; number /^\s*(\d+) skills\/verify\/SKILL\.md$/m <= 14,000; why: the cap is 16,000 B and the DoD asks for at least 2,000 B of room
number: 13,730
```
TAP version 13
# Subtest: should keep the verify name, a quoted description and the main headings when SKILL.md changes
ok 1 - should keep the verify name, a quoted description and the main headings when SKILL.md changes
  ---
  duration_ms: 1.058927
  type: 'test'
  ...
# Subtest: should document every CLI command and name only commands that exist when SKILL.md shows one (Docs)
ok 2 - should document every CLI command and name only commands that exist when SKILL.md shows one (Docs)
  ---
  duration_ms: 0.561121
  type: 'test'
  ...
# Subtest: should say verify never edits product code, adds no tests and asks before remote runs when SKILL.md sets the rules (Fail, Standalone, Ask)
ok 3 - should say verify never edits product code, adds no tests and asks before remote runs when SKILL.md sets the rules (Fail, Standalone, Ask)
  ---
  duration_ms: 0.215104
  type: 'test'
  ...
# Subtest: should link only files that exist when SKILL.md links a relative path (Docs edge)
ok 4 - should link only files that exist when SKILL.md links a relative path (Docs edge)
  ---
  duration_ms: 0.272155
  type: 'test'
  ...
# Subtest: should import nothing outside its own folder but lib/outcome when the skill code loads (Standalone)
ok 5 - should import nothing outside its own folder but lib/outcome when the skill code loads (Standalone)
  ---
  duration_ms: 7.703353
  type: 'test'
  ...
# Subtest: should list verify in the README skills table, install line and flags table with their defaults when the plugin ships it (Docs)
ok 6 - should list verify in the README skills table, install line and flags table with their defaults when the plugin ships it (Docs)
  ---
  duration_ms: 0.298816
  type: 'test'
  ...
# Subtest: should point dev-workflow step 5 at verify and own the VERIFY flag prefix when the repo docs are updated (Docs, Standalone)
ok 7 - should point dev-workflow step 5 at verify and own the VERIFY flag prefix when the repo docs are updated (Docs, Standalone)
  ---
  duration_ms: 0.196408
  type: 'test'
  ...
# Subtest: should take a minor at or above the one verify shipped in and list verify in both plugin descriptions when the plugin is bumped (Docs)
ok 8 - should take a minor at or above the one verify shipped in and list verify in both plugin descriptions when the plugin is bumped (Docs)
  ---
  duration_ms: 0.228097
  type: 'test'
  ...
# Subtest: should keep evals for the main paths when evals.json lists them (Docs)
ok 9 - should keep evals for the main paths when evals.json lists them (Docs)
  ---
  duration_ms: 0.814778
  type: 'test'
  ...
# Subtest: Docs
    # Subtest: should list the three perf flags with their defaults when the README and SKILL.md flag tables are read
    ok 1 - should list the three perf flags with their defaults when the README and SKILL.md flag tables are read
      ---
      duration_ms: 0.408958
      type: 'test'
      ...
    # Subtest: should document the perf entry fields, rules and section lines when SKILL.md describes the plan
    ok 2 - should document the perf entry fields, rules and section lines when SKILL.md describes the plan
      ---
      duration_ms: 0.200674
      type: 'test'
      ...
    # Subtest: should take version 2.13.0 or later when the plugin ships the perf entry
    ok 3 - should take version 2.13.0 or later when the plugin ships the perf entry
      ---
      duration_ms: 0.12204
      type: 'test'
      ...
    1..3
ok 10 - Docs
  ---
  duration_ms: 0.983238
  type: 'suite'
  ...
# Subtest: slim SKILL.md
    # Subtest: should leave 2,000 B of room and link each moved part to a reference.md heading when the image seen and perf text moves
    ok 1 - should leave 2,000 B of room and link each moved part to a reference.md heading when the image seen and perf text moves
      ---
      duration_ms: 0.4339
      type: 'test'
      ...
    1..1
ok 11 - slim SKILL.md
  ---
  duration_ms: 0.534274
  type: 'suite'
  ...
# Subtest: should describe the number field in SKILL.md and its detail in reference.md when the numeric expect ships
ok 12 - should describe the number field in SKILL.md and its detail in reference.md when the numeric expect ships
  ---
  duration_ms: 0.237254
  type: 'test'
  ...
1..12
# tests 14
# suites 2
# pass 14
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 162.432236
13730 skills/verify/SKILL.md
```

## Field
<!-- verify: written by verify.mjs; sha256:e9ff7170c000e597 -->
env: cloud (local shell)
run: node --test skills/verify/number.test.mjs skills/verify/baseline.test.mjs skills/verify/number.wire.test.mjs skills/verify/number.e2e.test.mjs skills/verify/number.plan.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Field
```
TAP version 13
# Subtest: read the baseline
    # Subtest: should read the last match of from in the command output when the baseline is a command
    ok 1 - should read the last match of from in the command output when the baseline is a command
      ---
      duration_ms: 1.932014
      type: 'test'
      ...
    # Subtest: should fail with the not a number text when the command prints a match that is not a number
    ok 2 - should fail with the not a number text when the command prints a match that is not a number
      ---
      duration_ms: 0.576087
      type: 'test'
      ...
    # Subtest: should fail and try once when the command prints a longer number than from captures
    ok 3 - should fail and try once when the command prints a longer number than from captures
      ---
      duration_ms: 0.252765
      type: 'test'
      ...
    # Subtest: should take a plan number as it is and run nothing when the baseline is a number
    ok 4 - should take a plan number as it is and run nothing when the baseline is a number
      ---
      duration_ms: 0.172332
      type: 'test'
      ...
    1..4
ok 1 - read the baseline
  ---
  duration_ms: 3.67974
  type: 'suite'
  ...
# Subtest: retry the baseline command
    # Subtest: should try again and list every try when a try exits non-zero, times out or has no match
    ok 1 - should try again and list every try when a try exits non-zero, times out or has no match
      ---
      duration_ms: 0.412875
      type: 'test'
      ...
    # Subtest: should fail after 3 tries and name the last problem when every try fails
    ok 2 - should fail after 3 tries and name the last problem when every try fails
      ---
      duration_ms: 0.263678
      type: 'test'
      ...
    # Subtest: should not try again when the baseline is 0 or not a number, since the next try gives the same
    ok 3 - should not try again when the baseline is 0 or not a number, since the next try gives the same
      ---
      duration_ms: 0.312503
      type: 'test'
      ...
    # Subtest: should name the plan value when the baseline line is for a plan number
    ok 4 - should name the plan value when the baseline line is for a plan number
      ---
      duration_ms: 14.673209
      type: 'test'
      ...
    1..4
ok 2 - retry the baseline command
  ---
  duration_ms: 15.930309
  type: 'suite'
  ...
# Subtest: the default runner
    # Subtest: should run the real command in the given folder when no runner is passed
    ok 1 - should run the real command in the given folder when no runner is passed
      ---
      duration_ms: 12.801156
      type: 'test'
      ...
    1..1
ok 3 - the default runner
  ---
  duration_ms: 13.050916
  type: 'suite'
  ...
# Subtest: the issue cases
    # Subtest: should pass both issue cases when the sizes are right
    ok 1 - should pass both issue cases when the sizes are right
      ---
      duration_ms: 1156.250822
      type: 'test'
      ...
    # Subtest: should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
    ok 2 - should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
      ---
      duration_ms: 840.863963
      type: 'test'
      ...
    # Subtest: should fail the drop case with a plan number baseline too when no baseline command is given
    ok 3 - should fail the drop case with a plan number baseline too when no baseline command is given
      ---
      duration_ms: 770.673928
      type: 'test'
      ...
    1..3
ok 4 - the issue cases
  ---
  duration_ms: 2768.852976
  type: 'suite'
  ...
# Subtest: the section of a number check
    # Subtest: should show the check on the expect line and the value on the number line when the item passes
    ok 1 - should show the check on the expect line and the value on the number line when the item passes
      ---
      duration_ms: 1017.963521
      type: 'test'
      ...
    # Subtest: should show the valu
... [cut: the output was 24138 chars; the first and last 4000 are kept] ...
an is checked
    ok 1 - should print the why with the bounds on the expect line when the plan is checked
      ---
      duration_ms: 0.967816
      type: 'test'
      ...
    # Subtest: should refuse the plan and list the number errors when the number check is broken
    ok 2 - should refuse the plan and list the number errors when the number check is broken
      ---
      duration_ms: 0.937381
      type: 'test'
      ...
    # Subtest: should refuse number on flag, ci and accepted entries when the plan is checked
    ok 3 - should refuse number on flag, ci and accepted entries when the plan is checked
      ---
      duration_ms: 2.371535
      type: 'test'
      ...
    # Subtest: should allow a change limit with no baseline only when the perf entry has a claim
    ok 4 - should allow a change limit with no baseline only when the perf entry has a claim
      ---
      duration_ms: 2.164843
      type: 'test'
      ...
    # Subtest: should refuse a baseline command on a remote entry when the plan is checked
    ok 5 - should refuse a baseline command on a remote entry when the plan is checked
      ---
      duration_ms: 0.638206
      type: 'test'
      ...
    1..5
ok 15 - plan with a number
  ---
  duration_ms: 13.944341
  type: 'suite'
  ...
# Subtest: perf runs with a number
    # Subtest: should show the lowest and highest value per side when every counted run on both sides is judged with number
    ok 1 - should show the lowest and highest value per side when every counted run on both sides is judged with number
      ---
      duration_ms: 11.305192
      type: 'test'
      ...
    # Subtest: should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
    ok 2 - should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
      ---
      duration_ms: 2.147979
      type: 'test'
      ...
    # Subtest: should fail the item when the old code on the before side prints a number out of bounds
    ok 3 - should fail the item when the old code on the before side prints a number out of bounds
      ---
      duration_ms: 3.265837
      type: 'test'
      ...
    # Subtest: should use the before side as the baseline when a claim has change limits and no baseline
    ok 4 - should use the before side as the baseline when a claim has change limits and no baseline
      ---
      duration_ms: 3.52812
      type: 'test'
      ...
    # Subtest: should fail the item when only one counted after run in the middle drops past the limit
    ok 5 - should fail the item when only one counted after run in the middle drops past the limit
      ---
      duration_ms: 11.812479
      type: 'test'
      ...
    # Subtest: should fail with before side counts differ and the values when the before side counts move
    ok 6 - should fail with before side counts differ and the values when the before side counts move
      ---
      duration_ms: 7.195678
      type: 'test'
      ...
    # Subtest: should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
    ok 7 - should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
      ---
      duration_ms: 2.672485
      type: 'test'
      ...
    # Subtest: should show none for a side when no counted run printed a number
    ok 8 - should show none for a side when no counted run printed a number
      ---
      duration_ms: 0.465824
      type: 'test'
      ...
    # Subtest: should add no number or baseline line when a perf entry has no number
    ok 9 - should add no number or baseline line when a perf entry has no number
      ---
      duration_ms: 0.272427
      type: 'test'
      ...
    1..9
ok 16 - perf runs with a number
  ---
  duration_ms: 43.109217
  type: 'suite'
  ...
1..16
# tests 86
# suites 16
# pass 86
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 7504.231492
```

## Last
<!-- verify: written by verify.mjs; sha256:50b565f893f697fb -->
env: cloud (local shell)
run: node --test skills/verify/number.test.mjs skills/verify/baseline.test.mjs skills/verify/number.wire.test.mjs skills/verify/number.e2e.test.mjs skills/verify/number.plan.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Last
```
TAP version 13
# Subtest: read the baseline
    # Subtest: should read the last match of from in the command output when the baseline is a command
    ok 1 - should read the last match of from in the command output when the baseline is a command
      ---
      duration_ms: 2.026832
      type: 'test'
      ...
    # Subtest: should fail with the not a number text when the command prints a match that is not a number
    ok 2 - should fail with the not a number text when the command prints a match that is not a number
      ---
      duration_ms: 0.679151
      type: 'test'
      ...
    # Subtest: should fail and try once when the command prints a longer number than from captures
    ok 3 - should fail and try once when the command prints a longer number than from captures
      ---
      duration_ms: 0.400826
      type: 'test'
      ...
    # Subtest: should take a plan number as it is and run nothing when the baseline is a number
    ok 4 - should take a plan number as it is and run nothing when the baseline is a number
      ---
      duration_ms: 0.248479
      type: 'test'
      ...
    1..4
ok 1 - read the baseline
  ---
  duration_ms: 6.304064
  type: 'suite'
  ...
# Subtest: retry the baseline command
    # Subtest: should try again and list every try when a try exits non-zero, times out or has no match
    ok 1 - should try again and list every try when a try exits non-zero, times out or has no match
      ---
      duration_ms: 4.66696
      type: 'test'
      ...
    # Subtest: should fail after 3 tries and name the last problem when every try fails
    ok 2 - should fail after 3 tries and name the last problem when every try fails
      ---
      duration_ms: 0.340663
      type: 'test'
      ...
    # Subtest: should not try again when the baseline is 0 or not a number, since the next try gives the same
    ok 3 - should not try again when the baseline is 0 or not a number, since the next try gives the same
      ---
      duration_ms: 0.320516
      type: 'test'
      ...
    # Subtest: should name the plan value when the baseline line is for a plan number
    ok 4 - should name the plan value when the baseline line is for a plan number
      ---
      duration_ms: 26.06951
      type: 'test'
      ...
    1..4
ok 2 - retry the baseline command
  ---
  duration_ms: 31.836692
  type: 'suite'
  ...
# Subtest: the default runner
    # Subtest: should run the real command in the given folder when no runner is passed
    ok 1 - should run the real command in the given folder when no runner is passed
      ---
      duration_ms: 71.740229
      type: 'test'
      ...
    1..1
ok 3 - the default runner
  ---
  duration_ms: 72.089456
  type: 'suite'
  ...
# Subtest: the issue cases
    # Subtest: should pass both issue cases when the sizes are right
    ok 1 - should pass both issue cases when the sizes are right
      ---
      duration_ms: 1214.224631
      type: 'test'
      ...
    # Subtest: should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
    ok 2 - should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
      ---
      duration_ms: 812.873595
      type: 'test'
      ...
    # Subtest: should fail the drop case with a plan number baseline too when no baseline command is given
    ok 3 - should fail the drop case with a plan number baseline too when no baseline command is given
      ---
      duration_ms: 821.116557
      type: 'test'
      ...
    1..3
ok 4 - the issue cases
  ---
  duration_ms: 2849.521976
  type: 'suite'
  ...
# Subtest: the section of a number check
    # Subtest: should show the check on the expect line and the value on the number line when the item passes
    ok 1 - should show the check on the expect line and the value on the number line when the item passes
      ---
      duration_ms: 1009.702901
      type: 'test'
      ...
    # Subtest: should show the value
... [cut: the output was 24132 chars; the first and last 4000 are kept] ...
plan is checked
    ok 1 - should print the why with the bounds on the expect line when the plan is checked
      ---
      duration_ms: 0.812031
      type: 'test'
      ...
    # Subtest: should refuse the plan and list the number errors when the number check is broken
    ok 2 - should refuse the plan and list the number errors when the number check is broken
      ---
      duration_ms: 0.328366
      type: 'test'
      ...
    # Subtest: should refuse number on flag, ci and accepted entries when the plan is checked
    ok 3 - should refuse number on flag, ci and accepted entries when the plan is checked
      ---
      duration_ms: 1.913047
      type: 'test'
      ...
    # Subtest: should allow a change limit with no baseline only when the perf entry has a claim
    ok 4 - should allow a change limit with no baseline only when the perf entry has a claim
      ---
      duration_ms: 1.126169
      type: 'test'
      ...
    # Subtest: should refuse a baseline command on a remote entry when the plan is checked
    ok 5 - should refuse a baseline command on a remote entry when the plan is checked
      ---
      duration_ms: 4.786997
      type: 'test'
      ...
    1..5
ok 15 - plan with a number
  ---
  duration_ms: 13.38405
  type: 'suite'
  ...
# Subtest: perf runs with a number
    # Subtest: should show the lowest and highest value per side when every counted run on both sides is judged with number
    ok 1 - should show the lowest and highest value per side when every counted run on both sides is judged with number
      ---
      duration_ms: 5.060258
      type: 'test'
      ...
    # Subtest: should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
    ok 2 - should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
      ---
      duration_ms: 0.713912
      type: 'test'
      ...
    # Subtest: should fail the item when the old code on the before side prints a number out of bounds
    ok 3 - should fail the item when the old code on the before side prints a number out of bounds
      ---
      duration_ms: 1.144786
      type: 'test'
      ...
    # Subtest: should use the before side as the baseline when a claim has change limits and no baseline
    ok 4 - should use the before side as the baseline when a claim has change limits and no baseline
      ---
      duration_ms: 15.19309
      type: 'test'
      ...
    # Subtest: should fail the item when only one counted after run in the middle drops past the limit
    ok 5 - should fail the item when only one counted after run in the middle drops past the limit
      ---
      duration_ms: 10.068116
      type: 'test'
      ...
    # Subtest: should fail with before side counts differ and the values when the before side counts move
    ok 6 - should fail with before side counts differ and the values when the before side counts move
      ---
      duration_ms: 0.901659
      type: 'test'
      ...
    # Subtest: should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
    ok 7 - should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
      ---
      duration_ms: 12.900115
      type: 'test'
      ...
    # Subtest: should show none for a side when no counted run printed a number
    ok 8 - should show none for a side when no counted run printed a number
      ---
      duration_ms: 0.24498
      type: 'test'
      ...
    # Subtest: should add no number or baseline line when a perf entry has no number
    ok 9 - should add no number or baseline line when a perf entry has no number
      ---
      duration_ms: 0.20366
      type: 'test'
      ...
    1..9
ok 16 - perf runs with a number
  ---
  duration_ms: 46.977259
  type: 'suite'
  ...
1..16
# tests 86
# suites 16
# pass 86
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 7580.678175
```

## Parse
<!-- verify: written by verify.mjs; sha256:fa4302c2f8de1061 -->
env: cloud (local shell)
run: node --test skills/verify/number.test.mjs skills/verify/baseline.test.mjs skills/verify/number.wire.test.mjs skills/verify/number.e2e.test.mjs skills/verify/number.plan.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Parse
```
TAP version 13
# Subtest: read the baseline
    # Subtest: should read the last match of from in the command output when the baseline is a command
    ok 1 - should read the last match of from in the command output when the baseline is a command
      ---
      duration_ms: 2.436692
      type: 'test'
      ...
    # Subtest: should fail with the not a number text when the command prints a match that is not a number
    ok 2 - should fail with the not a number text when the command prints a match that is not a number
      ---
      duration_ms: 0.808374
      type: 'test'
      ...
    # Subtest: should fail and try once when the command prints a longer number than from captures
    ok 3 - should fail and try once when the command prints a longer number than from captures
      ---
      duration_ms: 9.199323
      type: 'test'
      ...
    # Subtest: should take a plan number as it is and run nothing when the baseline is a number
    ok 4 - should take a plan number as it is and run nothing when the baseline is a number
      ---
      duration_ms: 0.355091
      type: 'test'
      ...
    1..4
ok 1 - read the baseline
  ---
  duration_ms: 18.15005
  type: 'suite'
  ...
# Subtest: retry the baseline command
    # Subtest: should try again and list every try when a try exits non-zero, times out or has no match
    ok 1 - should try again and list every try when a try exits non-zero, times out or has no match
      ---
      duration_ms: 0.406038
      type: 'test'
      ...
    # Subtest: should fail after 3 tries and name the last problem when every try fails
    ok 2 - should fail after 3 tries and name the last problem when every try fails
      ---
      duration_ms: 0.334726
      type: 'test'
      ...
    # Subtest: should not try again when the baseline is 0 or not a number, since the next try gives the same
    ok 3 - should not try again when the baseline is 0 or not a number, since the next try gives the same
      ---
      duration_ms: 0.326409
      type: 'test'
      ...
    # Subtest: should name the plan value when the baseline line is for a plan number
    ok 4 - should name the plan value when the baseline line is for a plan number
      ---
      duration_ms: 60.485406
      type: 'test'
      ...
    1..4
ok 2 - retry the baseline command
  ---
  duration_ms: 61.854981
  type: 'suite'
  ...
# Subtest: the default runner
    # Subtest: should run the real command in the given folder when no runner is passed
    ok 1 - should run the real command in the given folder when no runner is passed
      ---
      duration_ms: 39.188256
      type: 'test'
      ...
    1..1
ok 3 - the default runner
  ---
  duration_ms: 49.066887
  type: 'suite'
  ...
# Subtest: the issue cases
    # Subtest: should pass both issue cases when the sizes are right
    ok 1 - should pass both issue cases when the sizes are right
      ---
      duration_ms: 1220.266635
      type: 'test'
      ...
    # Subtest: should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
    ok 2 - should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
      ---
      duration_ms: 877.886015
      type: 'test'
      ...
    # Subtest: should fail the drop case with a plan number baseline too when no baseline command is given
    ok 3 - should fail the drop case with a plan number baseline too when no baseline command is given
      ---
      duration_ms: 741.822198
      type: 'test'
      ...
    1..3
ok 4 - the issue cases
  ---
  duration_ms: 2841.682586
  type: 'suite'
  ...
# Subtest: the section of a number check
    # Subtest: should show the check on the expect line and the value on the number line when the item passes
    ok 1 - should show the check on the expect line and the value on the number line when the item passes
      ---
      duration_ms: 1028.590885
      type: 'test'
      ...
    # Subtest: should show the val
... [cut: the output was 24136 chars; the first and last 4000 are kept] ...
an is checked
    ok 1 - should print the why with the bounds on the expect line when the plan is checked
      ---
      duration_ms: 1.294186
      type: 'test'
      ...
    # Subtest: should refuse the plan and list the number errors when the number check is broken
    ok 2 - should refuse the plan and list the number errors when the number check is broken
      ---
      duration_ms: 0.455786
      type: 'test'
      ...
    # Subtest: should refuse number on flag, ci and accepted entries when the plan is checked
    ok 3 - should refuse number on flag, ci and accepted entries when the plan is checked
      ---
      duration_ms: 6.378404
      type: 'test'
      ...
    # Subtest: should allow a change limit with no baseline only when the perf entry has a claim
    ok 4 - should allow a change limit with no baseline only when the perf entry has a claim
      ---
      duration_ms: 1.124434
      type: 'test'
      ...
    # Subtest: should refuse a baseline command on a remote entry when the plan is checked
    ok 5 - should refuse a baseline command on a remote entry when the plan is checked
      ---
      duration_ms: 0.613829
      type: 'test'
      ...
    1..5
ok 15 - plan with a number
  ---
  duration_ms: 13.772951
  type: 'suite'
  ...
# Subtest: perf runs with a number
    # Subtest: should show the lowest and highest value per side when every counted run on both sides is judged with number
    ok 1 - should show the lowest and highest value per side when every counted run on both sides is judged with number
      ---
      duration_ms: 4.046469
      type: 'test'
      ...
    # Subtest: should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
    ok 2 - should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
      ---
      duration_ms: 5.253396
      type: 'test'
      ...
    # Subtest: should fail the item when the old code on the before side prints a number out of bounds
    ok 3 - should fail the item when the old code on the before side prints a number out of bounds
      ---
      duration_ms: 1.306432
      type: 'test'
      ...
    # Subtest: should use the before side as the baseline when a claim has change limits and no baseline
    ok 4 - should use the before side as the baseline when a claim has change limits and no baseline
      ---
      duration_ms: 4.006193
      type: 'test'
      ...
    # Subtest: should fail the item when only one counted after run in the middle drops past the limit
    ok 5 - should fail the item when only one counted after run in the middle drops past the limit
      ---
      duration_ms: 1.440913
      type: 'test'
      ...
    # Subtest: should fail with before side counts differ and the values when the before side counts move
    ok 6 - should fail with before side counts differ and the values when the before side counts move
      ---
      duration_ms: 10.123613
      type: 'test'
      ...
    # Subtest: should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
    ok 7 - should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
      ---
      duration_ms: 5.601539
      type: 'test'
      ...
    # Subtest: should show none for a side when no counted run printed a number
    ok 8 - should show none for a side when no counted run printed a number
      ---
      duration_ms: 0.403688
      type: 'test'
      ...
    # Subtest: should add no number or baseline line when a perf entry has no number
    ok 9 - should add no number or baseline line when a perf entry has no number
      ---
      duration_ms: 0.397452
      type: 'test'
      ...
    1..9
ok 16 - perf runs with a number
  ---
  duration_ms: 32.955626
  type: 'suite'
  ...
1..16
# tests 86
# suites 16
# pass 86
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 7628.258971
```

## Bounds
<!-- verify: written by verify.mjs; sha256:8c58f2d10d207982 -->
env: cloud (local shell)
run: node --test skills/verify/number.test.mjs skills/verify/baseline.test.mjs skills/verify/number.wire.test.mjs skills/verify/number.e2e.test.mjs skills/verify/number.plan.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Bounds
```
TAP version 13
# Subtest: read the baseline
    # Subtest: should read the last match of from in the command output when the baseline is a command
    ok 1 - should read the last match of from in the command output when the baseline is a command
      ---
      duration_ms: 2.328523
      type: 'test'
      ...
    # Subtest: should fail with the not a number text when the command prints a match that is not a number
    ok 2 - should fail with the not a number text when the command prints a match that is not a number
      ---
      duration_ms: 0.724268
      type: 'test'
      ...
    # Subtest: should fail and try once when the command prints a longer number than from captures
    ok 3 - should fail and try once when the command prints a longer number than from captures
      ---
      duration_ms: 0.356938
      type: 'test'
      ...
    # Subtest: should take a plan number as it is and run nothing when the baseline is a number
    ok 4 - should take a plan number as it is and run nothing when the baseline is a number
      ---
      duration_ms: 0.21955
      type: 'test'
      ...
    1..4
ok 1 - read the baseline
  ---
  duration_ms: 4.642202
  type: 'suite'
  ...
# Subtest: retry the baseline command
    # Subtest: should try again and list every try when a try exits non-zero, times out or has no match
    ok 1 - should try again and list every try when a try exits non-zero, times out or has no match
      ---
      duration_ms: 0.504575
      type: 'test'
      ...
    # Subtest: should fail after 3 tries and name the last problem when every try fails
    ok 2 - should fail after 3 tries and name the last problem when every try fails
      ---
      duration_ms: 0.326034
      type: 'test'
      ...
    # Subtest: should not try again when the baseline is 0 or not a number, since the next try gives the same
    ok 3 - should not try again when the baseline is 0 or not a number, since the next try gives the same
      ---
      duration_ms: 0.448333
      type: 'test'
      ...
    # Subtest: should name the plan value when the baseline line is for a plan number
    ok 4 - should name the plan value when the baseline line is for a plan number
      ---
      duration_ms: 26.656974
      type: 'test'
      ...
    1..4
ok 2 - retry the baseline command
  ---
  duration_ms: 28.308514
  type: 'suite'
  ...
# Subtest: the default runner
    # Subtest: should run the real command in the given folder when no runner is passed
    ok 1 - should run the real command in the given folder when no runner is passed
      ---
      duration_ms: 33.559202
      type: 'test'
      ...
    1..1
ok 3 - the default runner
  ---
  duration_ms: 33.93099
  type: 'suite'
  ...
# Subtest: the issue cases
    # Subtest: should pass both issue cases when the sizes are right
    ok 1 - should pass both issue cases when the sizes are right
      ---
      duration_ms: 1106.393918
      type: 'test'
      ...
    # Subtest: should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
    ok 2 - should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
      ---
      duration_ms: 869.181111
      type: 'test'
      ...
    # Subtest: should fail the drop case with a plan number baseline too when no baseline command is given
    ok 3 - should fail the drop case with a plan number baseline too when no baseline command is given
      ---
      duration_ms: 773.602114
      type: 'test'
      ...
    1..3
ok 4 - the issue cases
  ---
  duration_ms: 2752.275685
  type: 'suite'
  ...
# Subtest: the section of a number check
    # Subtest: should show the check on the expect line and the value on the number line when the item passes
    ok 1 - should show the check on the expect line and the value on the number line when the item passes
      ---
      duration_ms: 953.545902
      type: 'test'
      ...
    # Subtest: should show the value,
... [cut: the output was 24135 chars; the first and last 4000 are kept] ...
 plan is checked
    ok 1 - should print the why with the bounds on the expect line when the plan is checked
      ---
      duration_ms: 0.996914
      type: 'test'
      ...
    # Subtest: should refuse the plan and list the number errors when the number check is broken
    ok 2 - should refuse the plan and list the number errors when the number check is broken
      ---
      duration_ms: 0.481047
      type: 'test'
      ...
    # Subtest: should refuse number on flag, ci and accepted entries when the plan is checked
    ok 3 - should refuse number on flag, ci and accepted entries when the plan is checked
      ---
      duration_ms: 0.885504
      type: 'test'
      ...
    # Subtest: should allow a change limit with no baseline only when the perf entry has a claim
    ok 4 - should allow a change limit with no baseline only when the perf entry has a claim
      ---
      duration_ms: 1.076525
      type: 'test'
      ...
    # Subtest: should refuse a baseline command on a remote entry when the plan is checked
    ok 5 - should refuse a baseline command on a remote entry when the plan is checked
      ---
      duration_ms: 0.677648
      type: 'test'
      ...
    1..5
ok 15 - plan with a number
  ---
  duration_ms: 4.442932
  type: 'suite'
  ...
# Subtest: perf runs with a number
    # Subtest: should show the lowest and highest value per side when every counted run on both sides is judged with number
    ok 1 - should show the lowest and highest value per side when every counted run on both sides is judged with number
      ---
      duration_ms: 9.08887
      type: 'test'
      ...
    # Subtest: should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
    ok 2 - should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
      ---
      duration_ms: 0.832904
      type: 'test'
      ...
    # Subtest: should fail the item when the old code on the before side prints a number out of bounds
    ok 3 - should fail the item when the old code on the before side prints a number out of bounds
      ---
      duration_ms: 1.176813
      type: 'test'
      ...
    # Subtest: should use the before side as the baseline when a claim has change limits and no baseline
    ok 4 - should use the before side as the baseline when a claim has change limits and no baseline
      ---
      duration_ms: 6.521931
      type: 'test'
      ...
    # Subtest: should fail the item when only one counted after run in the middle drops past the limit
    ok 5 - should fail the item when only one counted after run in the middle drops past the limit
      ---
      duration_ms: 1.583036
      type: 'test'
      ...
    # Subtest: should fail with before side counts differ and the values when the before side counts move
    ok 6 - should fail with before side counts differ and the values when the before side counts move
      ---
      duration_ms: 6.812583
      type: 'test'
      ...
    # Subtest: should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
    ok 7 - should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
      ---
      duration_ms: 2.747312
      type: 'test'
      ...
    # Subtest: should show none for a side when no counted run printed a number
    ok 8 - should show none for a side when no counted run printed a number
      ---
      duration_ms: 0.235205
      type: 'test'
      ...
    # Subtest: should add no number or baseline line when a perf entry has no number
    ok 9 - should add no number or baseline line when a perf entry has no number
      ---
      duration_ms: 0.693058
      type: 'test'
      ...
    1..9
ok 16 - perf runs with a number
  ---
  duration_ms: 30.050039
  type: 'suite'
  ...
1..16
# tests 86
# suites 16
# pass 86
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 7605.806525
```

## Change
<!-- verify: written by verify.mjs; sha256:a3877bdd14784e47 -->
env: cloud (local shell)
run: node --test skills/verify/number.test.mjs skills/verify/baseline.test.mjs skills/verify/number.wire.test.mjs skills/verify/number.e2e.test.mjs skills/verify/number.plan.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Change
```
TAP version 13
# Subtest: read the baseline
    # Subtest: should read the last match of from in the command output when the baseline is a command
    ok 1 - should read the last match of from in the command output when the baseline is a command
      ---
      duration_ms: 4.354524
      type: 'test'
      ...
    # Subtest: should fail with the not a number text when the command prints a match that is not a number
    ok 2 - should fail with the not a number text when the command prints a match that is not a number
      ---
      duration_ms: 0.656229
      type: 'test'
      ...
    # Subtest: should fail and try once when the command prints a longer number than from captures
    ok 3 - should fail and try once when the command prints a longer number than from captures
      ---
      duration_ms: 0.338217
      type: 'test'
      ...
    # Subtest: should take a plan number as it is and run nothing when the baseline is a number
    ok 4 - should take a plan number as it is and run nothing when the baseline is a number
      ---
      duration_ms: 0.20773
      type: 'test'
      ...
    1..4
ok 1 - read the baseline
  ---
  duration_ms: 8.919188
  type: 'suite'
  ...
# Subtest: retry the baseline command
    # Subtest: should try again and list every try when a try exits non-zero, times out or has no match
    ok 1 - should try again and list every try when a try exits non-zero, times out or has no match
      ---
      duration_ms: 6.95411
      type: 'test'
      ...
    # Subtest: should fail after 3 tries and name the last problem when every try fails
    ok 2 - should fail after 3 tries and name the last problem when every try fails
      ---
      duration_ms: 0.30889
      type: 'test'
      ...
    # Subtest: should not try again when the baseline is 0 or not a number, since the next try gives the same
    ok 3 - should not try again when the baseline is 0 or not a number, since the next try gives the same
      ---
      duration_ms: 0.417842
      type: 'test'
      ...
    # Subtest: should name the plan value when the baseline line is for a plan number
    ok 4 - should name the plan value when the baseline line is for a plan number
      ---
      duration_ms: 34.003931
      type: 'test'
      ...
    1..4
ok 2 - retry the baseline command
  ---
  duration_ms: 41.966868
  type: 'suite'
  ...
# Subtest: the default runner
    # Subtest: should run the real command in the given folder when no runner is passed
    ok 1 - should run the real command in the given folder when no runner is passed
      ---
      duration_ms: 27.511025
      type: 'test'
      ...
    1..1
ok 3 - the default runner
  ---
  duration_ms: 27.809066
  type: 'suite'
  ...
# Subtest: the issue cases
    # Subtest: should pass both issue cases when the sizes are right
    ok 1 - should pass both issue cases when the sizes are right
      ---
      duration_ms: 1240.907647
      type: 'test'
      ...
    # Subtest: should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
    ok 2 - should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
      ---
      duration_ms: 819.566185
      type: 'test'
      ...
    # Subtest: should fail the drop case with a plan number baseline too when no baseline command is given
    ok 3 - should fail the drop case with a plan number baseline too when no baseline command is given
      ---
      duration_ms: 804.486778
      type: 'test'
      ...
    1..3
ok 4 - the issue cases
  ---
  duration_ms: 2868.686922
  type: 'suite'
  ...
# Subtest: the section of a number check
    # Subtest: should show the check on the expect line and the value on the number line when the item passes
    ok 1 - should show the check on the expect line and the value on the number line when the item passes
      ---
      duration_ms: 1168.775726
      type: 'test'
      ...
    # Subtest: should show the value,
... [cut: the output was 24128 chars; the first and last 4000 are kept] ...
e plan is checked
    ok 1 - should print the why with the bounds on the expect line when the plan is checked
      ---
      duration_ms: 0.834111
      type: 'test'
      ...
    # Subtest: should refuse the plan and list the number errors when the number check is broken
    ok 2 - should refuse the plan and list the number errors when the number check is broken
      ---
      duration_ms: 0.385129
      type: 'test'
      ...
    # Subtest: should refuse number on flag, ci and accepted entries when the plan is checked
    ok 3 - should refuse number on flag, ci and accepted entries when the plan is checked
      ---
      duration_ms: 5.01985
      type: 'test'
      ...
    # Subtest: should allow a change limit with no baseline only when the perf entry has a claim
    ok 4 - should allow a change limit with no baseline only when the perf entry has a claim
      ---
      duration_ms: 1.470082
      type: 'test'
      ...
    # Subtest: should refuse a baseline command on a remote entry when the plan is checked
    ok 5 - should refuse a baseline command on a remote entry when the plan is checked
      ---
      duration_ms: 0.774265
      type: 'test'
      ...
    1..5
ok 15 - plan with a number
  ---
  duration_ms: 9.02432
  type: 'suite'
  ...
# Subtest: perf runs with a number
    # Subtest: should show the lowest and highest value per side when every counted run on both sides is judged with number
    ok 1 - should show the lowest and highest value per side when every counted run on both sides is judged with number
      ---
      duration_ms: 15.871373
      type: 'test'
      ...
    # Subtest: should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
    ok 2 - should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
      ---
      duration_ms: 1.252549
      type: 'test'
      ...
    # Subtest: should fail the item when the old code on the before side prints a number out of bounds
    ok 3 - should fail the item when the old code on the before side prints a number out of bounds
      ---
      duration_ms: 6.19635
      type: 'test'
      ...
    # Subtest: should use the before side as the baseline when a claim has change limits and no baseline
    ok 4 - should use the before side as the baseline when a claim has change limits and no baseline
      ---
      duration_ms: 12.240238
      type: 'test'
      ...
    # Subtest: should fail the item when only one counted after run in the middle drops past the limit
    ok 5 - should fail the item when only one counted after run in the middle drops past the limit
      ---
      duration_ms: 1.059048
      type: 'test'
      ...
    # Subtest: should fail with before side counts differ and the values when the before side counts move
    ok 6 - should fail with before side counts differ and the values when the before side counts move
      ---
      duration_ms: 6.107849
      type: 'test'
      ...
    # Subtest: should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
    ok 7 - should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
      ---
      duration_ms: 2.237742
      type: 'test'
      ...
    # Subtest: should show none for a side when no counted run printed a number
    ok 8 - should show none for a side when no counted run printed a number
      ---
      duration_ms: 4.476788
      type: 'test'
      ...
    # Subtest: should add no number or baseline line when a perf entry has no number
    ok 9 - should add no number or baseline line when a perf entry has no number
      ---
      duration_ms: 0.86703
      type: 'test'
      ...
    1..9
ok 16 - perf runs with a number
  ---
  duration_ms: 50.883596
  type: 'suite'
  ...
1..16
# tests 86
# suites 16
# pass 86
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 7868.688841
```

## Why
<!-- verify: written by verify.mjs; sha256:606bb0e9fb0bc072 -->
env: cloud (local shell)
run: node --test skills/verify/number.test.mjs skills/verify/baseline.test.mjs skills/verify/number.wire.test.mjs skills/verify/number.e2e.test.mjs skills/verify/number.plan.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Why
```
TAP version 13
# Subtest: read the baseline
    # Subtest: should read the last match of from in the command output when the baseline is a command
    ok 1 - should read the last match of from in the command output when the baseline is a command
      ---
      duration_ms: 7.645828
      type: 'test'
      ...
    # Subtest: should fail with the not a number text when the command prints a match that is not a number
    ok 2 - should fail with the not a number text when the command prints a match that is not a number
      ---
      duration_ms: 0.919821
      type: 'test'
      ...
    # Subtest: should fail and try once when the command prints a longer number than from captures
    ok 3 - should fail and try once when the command prints a longer number than from captures
      ---
      duration_ms: 5.55651
      type: 'test'
      ...
    # Subtest: should take a plan number as it is and run nothing when the baseline is a number
    ok 4 - should take a plan number as it is and run nothing when the baseline is a number
      ---
      duration_ms: 0.408531
      type: 'test'
      ...
    1..4
ok 1 - read the baseline
  ---
  duration_ms: 15.793767
  type: 'suite'
  ...
# Subtest: retry the baseline command
    # Subtest: should try again and list every try when a try exits non-zero, times out or has no match
    ok 1 - should try again and list every try when a try exits non-zero, times out or has no match
      ---
      duration_ms: 0.675262
      type: 'test'
      ...
    # Subtest: should fail after 3 tries and name the last problem when every try fails
    ok 2 - should fail after 3 tries and name the last problem when every try fails
      ---
      duration_ms: 4.588372
      type: 'test'
      ...
    # Subtest: should not try again when the baseline is 0 or not a number, since the next try gives the same
    ok 3 - should not try again when the baseline is 0 or not a number, since the next try gives the same
      ---
      duration_ms: 0.400923
      type: 'test'
      ...
    # Subtest: should name the plan value when the baseline line is for a plan number
    ok 4 - should name the plan value when the baseline line is for a plan number
      ---
      duration_ms: 32.205764
      type: 'test'
      ...
    1..4
ok 2 - retry the baseline command
  ---
  duration_ms: 38.209264
  type: 'suite'
  ...
# Subtest: the default runner
    # Subtest: should run the real command in the given folder when no runner is passed
    ok 1 - should run the real command in the given folder when no runner is passed
      ---
      duration_ms: 41.790553
      type: 'test'
      ...
    1..1
ok 3 - the default runner
  ---
  duration_ms: 42.204197
  type: 'suite'
  ...
# Subtest: the issue cases
    # Subtest: should pass both issue cases when the sizes are right
    ok 1 - should pass both issue cases when the sizes are right
      ---
      duration_ms: 1145.827881
      type: 'test'
      ...
    # Subtest: should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
    ok 2 - should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
      ---
      duration_ms: 847.865141
      type: 'test'
      ...
    # Subtest: should fail the drop case with a plan number baseline too when no baseline command is given
    ok 3 - should fail the drop case with a plan number baseline too when no baseline command is given
      ---
      duration_ms: 865.31989
      type: 'test'
      ...
    1..3
ok 4 - the issue cases
  ---
  duration_ms: 2862.959528
  type: 'suite'
  ...
# Subtest: the section of a number check
    # Subtest: should show the check on the expect line and the value on the number line when the item passes
    ok 1 - should show the check on the expect line and the value on the number line when the item passes
      ---
      duration_ms: 1090.481587
      type: 'test'
      ...
    # Subtest: should show the valu
... [cut: the output was 24134 chars; the first and last 4000 are kept] ...
an is checked
    ok 1 - should print the why with the bounds on the expect line when the plan is checked
      ---
      duration_ms: 0.753812
      type: 'test'
      ...
    # Subtest: should refuse the plan and list the number errors when the number check is broken
    ok 2 - should refuse the plan and list the number errors when the number check is broken
      ---
      duration_ms: 4.577521
      type: 'test'
      ...
    # Subtest: should refuse number on flag, ci and accepted entries when the plan is checked
    ok 3 - should refuse number on flag, ci and accepted entries when the plan is checked
      ---
      duration_ms: 0.99288
      type: 'test'
      ...
    # Subtest: should allow a change limit with no baseline only when the perf entry has a claim
    ok 4 - should allow a change limit with no baseline only when the perf entry has a claim
      ---
      duration_ms: 1.039398
      type: 'test'
      ...
    # Subtest: should refuse a baseline command on a remote entry when the plan is checked
    ok 5 - should refuse a baseline command on a remote entry when the plan is checked
      ---
      duration_ms: 6.034858
      type: 'test'
      ...
    1..5
ok 15 - plan with a number
  ---
  duration_ms: 13.783333
  type: 'suite'
  ...
# Subtest: perf runs with a number
    # Subtest: should show the lowest and highest value per side when every counted run on both sides is judged with number
    ok 1 - should show the lowest and highest value per side when every counted run on both sides is judged with number
      ---
      duration_ms: 6.721482
      type: 'test'
      ...
    # Subtest: should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
    ok 2 - should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
      ---
      duration_ms: 3.352307
      type: 'test'
      ...
    # Subtest: should fail the item when the old code on the before side prints a number out of bounds
    ok 3 - should fail the item when the old code on the before side prints a number out of bounds
      ---
      duration_ms: 2.278081
      type: 'test'
      ...
    # Subtest: should use the before side as the baseline when a claim has change limits and no baseline
    ok 4 - should use the before side as the baseline when a claim has change limits and no baseline
      ---
      duration_ms: 10.544893
      type: 'test'
      ...
    # Subtest: should fail the item when only one counted after run in the middle drops past the limit
    ok 5 - should fail the item when only one counted after run in the middle drops past the limit
      ---
      duration_ms: 15.32979
      type: 'test'
      ...
    # Subtest: should fail with before side counts differ and the values when the before side counts move
    ok 6 - should fail with before side counts differ and the values when the before side counts move
      ---
      duration_ms: 13.624022
      type: 'test'
      ...
    # Subtest: should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
    ok 7 - should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
      ---
      duration_ms: 7.209775
      type: 'test'
      ...
    # Subtest: should show none for a side when no counted run printed a number
    ok 8 - should show none for a side when no counted run printed a number
      ---
      duration_ms: 0.512014
      type: 'test'
      ...
    # Subtest: should add no number or baseline line when a perf entry has no number
    ok 9 - should add no number or baseline line when a perf entry has no number
      ---
      duration_ms: 0.394413
      type: 'test'
      ...
    1..9
ok 16 - perf runs with a number
  ---
  duration_ms: 60.819285
  type: 'suite'
  ...
1..16
# tests 86
# suites 16
# pass 86
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8024.749778
```

## Kinds
<!-- verify: written by verify.mjs; sha256:d64ecd516a83e116 -->
env: cloud (local shell)
run: node --test skills/verify/number.test.mjs skills/verify/baseline.test.mjs skills/verify/number.wire.test.mjs skills/verify/number.e2e.test.mjs skills/verify/number.plan.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Kinds
```
TAP version 13
# Subtest: read the baseline
    # Subtest: should read the last match of from in the command output when the baseline is a command
    ok 1 - should read the last match of from in the command output when the baseline is a command
      ---
      duration_ms: 2.301828
      type: 'test'
      ...
    # Subtest: should fail with the not a number text when the command prints a match that is not a number
    ok 2 - should fail with the not a number text when the command prints a match that is not a number
      ---
      duration_ms: 17.10724
      type: 'test'
      ...
    # Subtest: should fail and try once when the command prints a longer number than from captures
    ok 3 - should fail and try once when the command prints a longer number than from captures
      ---
      duration_ms: 0.367928
      type: 'test'
      ...
    # Subtest: should take a plan number as it is and run nothing when the baseline is a number
    ok 4 - should take a plan number as it is and run nothing when the baseline is a number
      ---
      duration_ms: 0.255747
      type: 'test'
      ...
    1..4
ok 1 - read the baseline
  ---
  duration_ms: 21.122045
  type: 'suite'
  ...
# Subtest: retry the baseline command
    # Subtest: should try again and list every try when a try exits non-zero, times out or has no match
    ok 1 - should try again and list every try when a try exits non-zero, times out or has no match
      ---
      duration_ms: 0.808029
      type: 'test'
      ...
    # Subtest: should fail after 3 tries and name the last problem when every try fails
    ok 2 - should fail after 3 tries and name the last problem when every try fails
      ---
      duration_ms: 0.375201
      type: 'test'
      ...
    # Subtest: should not try again when the baseline is 0 or not a number, since the next try gives the same
    ok 3 - should not try again when the baseline is 0 or not a number, since the next try gives the same
      ---
      duration_ms: 0.377943
      type: 'test'
      ...
    # Subtest: should name the plan value when the baseline line is for a plan number
    ok 4 - should name the plan value when the baseline line is for a plan number
      ---
      duration_ms: 26.448352
      type: 'test'
      ...
    1..4
ok 2 - retry the baseline command
  ---
  duration_ms: 28.341606
  type: 'suite'
  ...
# Subtest: the default runner
    # Subtest: should run the real command in the given folder when no runner is passed
    ok 1 - should run the real command in the given folder when no runner is passed
      ---
      duration_ms: 29.128197
      type: 'test'
      ...
    1..1
ok 3 - the default runner
  ---
  duration_ms: 29.393333
  type: 'suite'
  ...
# Subtest: the issue cases
    # Subtest: should pass both issue cases when the sizes are right
    ok 1 - should pass both issue cases when the sizes are right
      ---
      duration_ms: 1234.049154
      type: 'test'
      ...
    # Subtest: should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
    ok 2 - should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
      ---
      duration_ms: 811.744522
      type: 'test'
      ...
    # Subtest: should fail the drop case with a plan number baseline too when no baseline command is given
    ok 3 - should fail the drop case with a plan number baseline too when no baseline command is given
      ---
      duration_ms: 768.092464
      type: 'test'
      ...
    1..3
ok 4 - the issue cases
  ---
  duration_ms: 2815.619657
  type: 'suite'
  ...
# Subtest: the section of a number check
    # Subtest: should show the check on the expect line and the value on the number line when the item passes
    ok 1 - should show the check on the expect line and the value on the number line when the item passes
      ---
      duration_ms: 1108.530374
      type: 'test'
      ...
    # Subtest: should show the va
... [cut: the output was 24134 chars; the first and last 4000 are kept] ...
he plan is checked
    ok 1 - should print the why with the bounds on the expect line when the plan is checked
      ---
      duration_ms: 1.417215
      type: 'test'
      ...
    # Subtest: should refuse the plan and list the number errors when the number check is broken
    ok 2 - should refuse the plan and list the number errors when the number check is broken
      ---
      duration_ms: 8.851713
      type: 'test'
      ...
    # Subtest: should refuse number on flag, ci and accepted entries when the plan is checked
    ok 3 - should refuse number on flag, ci and accepted entries when the plan is checked
      ---
      duration_ms: 1.853675
      type: 'test'
      ...
    # Subtest: should allow a change limit with no baseline only when the perf entry has a claim
    ok 4 - should allow a change limit with no baseline only when the perf entry has a claim
      ---
      duration_ms: 11.902012
      type: 'test'
      ...
    # Subtest: should refuse a baseline command on a remote entry when the plan is checked
    ok 5 - should refuse a baseline command on a remote entry when the plan is checked
      ---
      duration_ms: 2.15204
      type: 'test'
      ...
    1..5
ok 15 - plan with a number
  ---
  duration_ms: 27.022068
  type: 'suite'
  ...
# Subtest: perf runs with a number
    # Subtest: should show the lowest and highest value per side when every counted run on both sides is judged with number
    ok 1 - should show the lowest and highest value per side when every counted run on both sides is judged with number
      ---
      duration_ms: 21.603749
      type: 'test'
      ...
    # Subtest: should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
    ok 2 - should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
      ---
      duration_ms: 0.744094
      type: 'test'
      ...
    # Subtest: should fail the item when the old code on the before side prints a number out of bounds
    ok 3 - should fail the item when the old code on the before side prints a number out of bounds
      ---
      duration_ms: 3.779319
      type: 'test'
      ...
    # Subtest: should use the before side as the baseline when a claim has change limits and no baseline
    ok 4 - should use the before side as the baseline when a claim has change limits and no baseline
      ---
      duration_ms: 8.74057
      type: 'test'
      ...
    # Subtest: should fail the item when only one counted after run in the middle drops past the limit
    ok 5 - should fail the item when only one counted after run in the middle drops past the limit
      ---
      duration_ms: 6.3016
      type: 'test'
      ...
    # Subtest: should fail with before side counts differ and the values when the before side counts move
    ok 6 - should fail with before side counts differ and the values when the before side counts move
      ---
      duration_ms: 0.925098
      type: 'test'
      ...
    # Subtest: should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
    ok 7 - should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
      ---
      duration_ms: 7.250806
      type: 'test'
      ...
    # Subtest: should show none for a side when no counted run printed a number
    ok 8 - should show none for a side when no counted run printed a number
      ---
      duration_ms: 0.288764
      type: 'test'
      ...
    # Subtest: should add no number or baseline line when a perf entry has no number
    ok 9 - should add no number or baseline line when a perf entry has no number
      ---
      duration_ms: 0.229837
      type: 'test'
      ...
    1..9
ok 16 - perf runs with a number
  ---
  duration_ms: 50.498573
  type: 'suite'
  ...
1..16
# tests 86
# suites 16
# pass 86
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 7926.4463
```

## Remote
<!-- verify: written by verify.mjs; sha256:029ba67ac11ef830 -->
env: cloud (local shell)
run: node --test skills/verify/number.test.mjs skills/verify/baseline.test.mjs skills/verify/number.wire.test.mjs skills/verify/number.e2e.test.mjs skills/verify/number.plan.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Remote
```
TAP version 13
# Subtest: read the baseline
    # Subtest: should read the last match of from in the command output when the baseline is a command
    ok 1 - should read the last match of from in the command output when the baseline is a command
      ---
      duration_ms: 2.326302
      type: 'test'
      ...
    # Subtest: should fail with the not a number text when the command prints a match that is not a number
    ok 2 - should fail with the not a number text when the command prints a match that is not a number
      ---
      duration_ms: 1.912196
      type: 'test'
      ...
    # Subtest: should fail and try once when the command prints a longer number than from captures
    ok 3 - should fail and try once when the command prints a longer number than from captures
      ---
      duration_ms: 0.301062
      type: 'test'
      ...
    # Subtest: should take a plan number as it is and run nothing when the baseline is a number
    ok 4 - should take a plan number as it is and run nothing when the baseline is a number
      ---
      duration_ms: 0.187566
      type: 'test'
      ...
    1..4
ok 1 - read the baseline
  ---
  duration_ms: 5.518008
  type: 'suite'
  ...
# Subtest: retry the baseline command
    # Subtest: should try again and list every try when a try exits non-zero, times out or has no match
    ok 1 - should try again and list every try when a try exits non-zero, times out or has no match
      ---
      duration_ms: 0.414645
      type: 'test'
      ...
    # Subtest: should fail after 3 tries and name the last problem when every try fails
    ok 2 - should fail after 3 tries and name the last problem when every try fails
      ---
      duration_ms: 1.261973
      type: 'test'
      ...
    # Subtest: should not try again when the baseline is 0 or not a number, since the next try gives the same
    ok 3 - should not try again when the baseline is 0 or not a number, since the next try gives the same
      ---
      duration_ms: 0.306828
      type: 'test'
      ...
    # Subtest: should name the plan value when the baseline line is for a plan number
    ok 4 - should name the plan value when the baseline line is for a plan number
      ---
      duration_ms: 21.371912
      type: 'test'
      ...
    1..4
ok 2 - retry the baseline command
  ---
  duration_ms: 23.605117
  type: 'suite'
  ...
# Subtest: the default runner
    # Subtest: should run the real command in the given folder when no runner is passed
    ok 1 - should run the real command in the given folder when no runner is passed
      ---
      duration_ms: 39.883515
      type: 'test'
      ...
    1..1
ok 3 - the default runner
  ---
  duration_ms: 40.158878
  type: 'suite'
  ...
# Subtest: the issue cases
    # Subtest: should pass both issue cases when the sizes are right
    ok 1 - should pass both issue cases when the sizes are right
      ---
      duration_ms: 1169.898375
      type: 'test'
      ...
    # Subtest: should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
    ok 2 - should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
      ---
      duration_ms: 797.02848
      type: 'test'
      ...
    # Subtest: should fail the drop case with a plan number baseline too when no baseline command is given
    ok 3 - should fail the drop case with a plan number baseline too when no baseline command is given
      ---
      duration_ms: 764.351354
      type: 'test'
      ...
    1..3
ok 4 - the issue cases
  ---
  duration_ms: 2732.365361
  type: 'suite'
  ...
# Subtest: the section of a number check
    # Subtest: should show the check on the expect line and the value on the number line when the item passes
    ok 1 - should show the check on the expect line and the value on the number line when the item passes
      ---
      duration_ms: 1129.424741
      type: 'test'
      ...
    # Subtest: should show the valu
... [cut: the output was 24131 chars; the first and last 4000 are kept] ...
e plan is checked
    ok 1 - should print the why with the bounds on the expect line when the plan is checked
      ---
      duration_ms: 4.379253
      type: 'test'
      ...
    # Subtest: should refuse the plan and list the number errors when the number check is broken
    ok 2 - should refuse the plan and list the number errors when the number check is broken
      ---
      duration_ms: 0.558033
      type: 'test'
      ...
    # Subtest: should refuse number on flag, ci and accepted entries when the plan is checked
    ok 3 - should refuse number on flag, ci and accepted entries when the plan is checked
      ---
      duration_ms: 1.021987
      type: 'test'
      ...
    # Subtest: should allow a change limit with no baseline only when the perf entry has a claim
    ok 4 - should allow a change limit with no baseline only when the perf entry has a claim
      ---
      duration_ms: 1.196191
      type: 'test'
      ...
    # Subtest: should refuse a baseline command on a remote entry when the plan is checked
    ok 5 - should refuse a baseline command on a remote entry when the plan is checked
      ---
      duration_ms: 0.657702
      type: 'test'
      ...
    1..5
ok 15 - plan with a number
  ---
  duration_ms: 8.134205
  type: 'suite'
  ...
# Subtest: perf runs with a number
    # Subtest: should show the lowest and highest value per side when every counted run on both sides is judged with number
    ok 1 - should show the lowest and highest value per side when every counted run on both sides is judged with number
      ---
      duration_ms: 9.869226
      type: 'test'
      ...
    # Subtest: should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
    ok 2 - should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
      ---
      duration_ms: 5.530227
      type: 'test'
      ...
    # Subtest: should fail the item when the old code on the before side prints a number out of bounds
    ok 3 - should fail the item when the old code on the before side prints a number out of bounds
      ---
      duration_ms: 3.114718
      type: 'test'
      ...
    # Subtest: should use the before side as the baseline when a claim has change limits and no baseline
    ok 4 - should use the before side as the baseline when a claim has change limits and no baseline
      ---
      duration_ms: 4.258264
      type: 'test'
      ...
    # Subtest: should fail the item when only one counted after run in the middle drops past the limit
    ok 5 - should fail the item when only one counted after run in the middle drops past the limit
      ---
      duration_ms: 3.983036
      type: 'test'
      ...
    # Subtest: should fail with before side counts differ and the values when the before side counts move
    ok 6 - should fail with before side counts differ and the values when the before side counts move
      ---
      duration_ms: 1.142537
      type: 'test'
      ...
    # Subtest: should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
    ok 7 - should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
      ---
      duration_ms: 4.418363
      type: 'test'
      ...
    # Subtest: should show none for a side when no counted run printed a number
    ok 8 - should show none for a side when no counted run printed a number
      ---
      duration_ms: 0.3136
      type: 'test'
      ...
    # Subtest: should add no number or baseline line when a perf entry has no number
    ok 9 - should add no number or baseline line when a perf entry has no number
      ---
      duration_ms: 0.229465
      type: 'test'
      ...
    1..9
ok 16 - perf runs with a number
  ---
  duration_ms: 33.246785
  type: 'suite'
  ...
1..16
# tests 86
# suites 16
# pass 86
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 7685.679612
```

## Perf
<!-- verify: written by verify.mjs; sha256:43b444c87d71b667 -->
env: cloud (local shell)
run: node --test skills/verify/number.test.mjs skills/verify/baseline.test.mjs skills/verify/number.wire.test.mjs skills/verify/number.e2e.test.mjs skills/verify/number.plan.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Perf
```
TAP version 13
# Subtest: read the baseline
    # Subtest: should read the last match of from in the command output when the baseline is a command
    ok 1 - should read the last match of from in the command output when the baseline is a command
      ---
      duration_ms: 3.46059
      type: 'test'
      ...
    # Subtest: should fail with the not a number text when the command prints a match that is not a number
    ok 2 - should fail with the not a number text when the command prints a match that is not a number
      ---
      duration_ms: 1.1317
      type: 'test'
      ...
    # Subtest: should fail and try once when the command prints a longer number than from captures
    ok 3 - should fail and try once when the command prints a longer number than from captures
      ---
      duration_ms: 0.497509
      type: 'test'
      ...
    # Subtest: should take a plan number as it is and run nothing when the baseline is a number
    ok 4 - should take a plan number as it is and run nothing when the baseline is a number
      ---
      duration_ms: 0.32075
      type: 'test'
      ...
    1..4
ok 1 - read the baseline
  ---
  duration_ms: 6.941143
  type: 'suite'
  ...
# Subtest: retry the baseline command
    # Subtest: should try again and list every try when a try exits non-zero, times out or has no match
    ok 1 - should try again and list every try when a try exits non-zero, times out or has no match
      ---
      duration_ms: 0.925219
      type: 'test'
      ...
    # Subtest: should fail after 3 tries and name the last problem when every try fails
    ok 2 - should fail after 3 tries and name the last problem when every try fails
      ---
      duration_ms: 0.734341
      type: 'test'
      ...
    # Subtest: should not try again when the baseline is 0 or not a number, since the next try gives the same
    ok 3 - should not try again when the baseline is 0 or not a number, since the next try gives the same
      ---
      duration_ms: 1.07488
      type: 'test'
      ...
    # Subtest: should name the plan value when the baseline line is for a plan number
    ok 4 - should name the plan value when the baseline line is for a plan number
      ---
      duration_ms: 20.065255
      type: 'test'
      ...
    1..4
ok 2 - retry the baseline command
  ---
  duration_ms: 23.144403
  type: 'suite'
  ...
# Subtest: the default runner
    # Subtest: should run the real command in the given folder when no runner is passed
    ok 1 - should run the real command in the given folder when no runner is passed
      ---
      duration_ms: 27.417575
      type: 'test'
      ...
    1..1
ok 3 - the default runner
  ---
  duration_ms: 27.900945
  type: 'suite'
  ...
# Subtest: the issue cases
    # Subtest: should pass both issue cases when the sizes are right
    ok 1 - should pass both issue cases when the sizes are right
      ---
      duration_ms: 1395.620665
      type: 'test'
      ...
    # Subtest: should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
    ok 2 - should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
      ---
      duration_ms: 912.668368
      type: 'test'
      ...
    # Subtest: should fail the drop case with a plan number baseline too when no baseline command is given
    ok 3 - should fail the drop case with a plan number baseline too when no baseline command is given
      ---
      duration_ms: 869.745652
      type: 'test'
      ...
    1..3
ok 4 - the issue cases
  ---
  duration_ms: 3179.212791
  type: 'suite'
  ...
# Subtest: the section of a number check
    # Subtest: should show the check on the expect line and the value on the number line when the item passes
    ok 1 - should show the check on the expect line and the value on the number line when the item passes
      ---
      duration_ms: 1179.568835
      type: 'test'
      ...
    # Subtest: should show the value, t
... [cut: the output was 24134 chars; the first and last 4000 are kept] ...
an is checked
    ok 1 - should print the why with the bounds on the expect line when the plan is checked
      ---
      duration_ms: 5.097998
      type: 'test'
      ...
    # Subtest: should refuse the plan and list the number errors when the number check is broken
    ok 2 - should refuse the plan and list the number errors when the number check is broken
      ---
      duration_ms: 0.507929
      type: 'test'
      ...
    # Subtest: should refuse number on flag, ci and accepted entries when the plan is checked
    ok 3 - should refuse number on flag, ci and accepted entries when the plan is checked
      ---
      duration_ms: 1.054062
      type: 'test'
      ...
    # Subtest: should allow a change limit with no baseline only when the perf entry has a claim
    ok 4 - should allow a change limit with no baseline only when the perf entry has a claim
      ---
      duration_ms: 1.069482
      type: 'test'
      ...
    # Subtest: should refuse a baseline command on a remote entry when the plan is checked
    ok 5 - should refuse a baseline command on a remote entry when the plan is checked
      ---
      duration_ms: 10.26268
      type: 'test'
      ...
    1..5
ok 15 - plan with a number
  ---
  duration_ms: 18.350228
  type: 'suite'
  ...
# Subtest: perf runs with a number
    # Subtest: should show the lowest and highest value per side when every counted run on both sides is judged with number
    ok 1 - should show the lowest and highest value per side when every counted run on both sides is judged with number
      ---
      duration_ms: 7.402572
      type: 'test'
      ...
    # Subtest: should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
    ok 2 - should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
      ---
      duration_ms: 4.106975
      type: 'test'
      ...
    # Subtest: should fail the item when the old code on the before side prints a number out of bounds
    ok 3 - should fail the item when the old code on the before side prints a number out of bounds
      ---
      duration_ms: 13.500616
      type: 'test'
      ...
    # Subtest: should use the before side as the baseline when a claim has change limits and no baseline
    ok 4 - should use the before side as the baseline when a claim has change limits and no baseline
      ---
      duration_ms: 20.391419
      type: 'test'
      ...
    # Subtest: should fail the item when only one counted after run in the middle drops past the limit
    ok 5 - should fail the item when only one counted after run in the middle drops past the limit
      ---
      duration_ms: 7.574926
      type: 'test'
      ...
    # Subtest: should fail with before side counts differ and the values when the before side counts move
    ok 6 - should fail with before side counts differ and the values when the before side counts move
      ---
      duration_ms: 6.045954
      type: 'test'
      ...
    # Subtest: should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
    ok 7 - should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
      ---
      duration_ms: 5.26724
      type: 'test'
      ...
    # Subtest: should show none for a side when no counted run printed a number
    ok 8 - should show none for a side when no counted run printed a number
      ---
      duration_ms: 0.648126
      type: 'test'
      ...
    # Subtest: should add no number or baseline line when a perf entry has no number
    ok 9 - should add no number or baseline line when a perf entry has no number
      ---
      duration_ms: 7.265147
      type: 'test'
      ...
    1..9
ok 16 - perf runs with a number
  ---
  duration_ms: 72.947896
  type: 'suite'
  ...
1..16
# tests 86
# suites 16
# pass 86
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8317.361562
```

## PerfBase
<!-- verify: written by verify.mjs; sha256:eeaccf5bf3575a6b -->
env: cloud (local shell)
run: node --test skills/verify/number.test.mjs skills/verify/baseline.test.mjs skills/verify/number.wire.test.mjs skills/verify/number.e2e.test.mjs skills/verify/number.plan.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with PerfBase
```
TAP version 13
# Subtest: read the baseline
    # Subtest: should read the last match of from in the command output when the baseline is a command
    ok 1 - should read the last match of from in the command output when the baseline is a command
      ---
      duration_ms: 19.309988
      type: 'test'
      ...
    # Subtest: should fail with the not a number text when the command prints a match that is not a number
    ok 2 - should fail with the not a number text when the command prints a match that is not a number
      ---
      duration_ms: 0.998127
      type: 'test'
      ...
    # Subtest: should fail and try once when the command prints a longer number than from captures
    ok 3 - should fail and try once when the command prints a longer number than from captures
      ---
      duration_ms: 0.45465
      type: 'test'
      ...
    # Subtest: should take a plan number as it is and run nothing when the baseline is a number
    ok 4 - should take a plan number as it is and run nothing when the baseline is a number
      ---
      duration_ms: 0.287314
      type: 'test'
      ...
    1..4
ok 1 - read the baseline
  ---
  duration_ms: 22.440814
  type: 'suite'
  ...
# Subtest: retry the baseline command
    # Subtest: should try again and list every try when a try exits non-zero, times out or has no match
    ok 1 - should try again and list every try when a try exits non-zero, times out or has no match
      ---
      duration_ms: 9.667652
      type: 'test'
      ...
    # Subtest: should fail after 3 tries and name the last problem when every try fails
    ok 2 - should fail after 3 tries and name the last problem when every try fails
      ---
      duration_ms: 0.547553
      type: 'test'
      ...
    # Subtest: should not try again when the baseline is 0 or not a number, since the next try gives the same
    ok 3 - should not try again when the baseline is 0 or not a number, since the next try gives the same
      ---
      duration_ms: 0.898894
      type: 'test'
      ...
    # Subtest: should name the plan value when the baseline line is for a plan number
    ok 4 - should name the plan value when the baseline line is for a plan number
      ---
      duration_ms: 85.764148
      type: 'test'
      ...
    1..4
ok 2 - retry the baseline command
  ---
  duration_ms: 97.420693
  type: 'suite'
  ...
# Subtest: the default runner
    # Subtest: should run the real command in the given folder when no runner is passed
    ok 1 - should run the real command in the given folder when no runner is passed
      ---
      duration_ms: 82.239742
      type: 'test'
      ...
    1..1
ok 3 - the default runner
  ---
  duration_ms: 82.694909
  type: 'suite'
  ...
# Subtest: the issue cases
    # Subtest: should pass both issue cases when the sizes are right
    ok 1 - should pass both issue cases when the sizes are right
      ---
      duration_ms: 1189.224824
      type: 'test'
      ...
    # Subtest: should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
    ok 2 - should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
      ---
      duration_ms: 857.931497
      type: 'test'
      ...
    # Subtest: should fail the drop case with a plan number baseline too when no baseline command is given
    ok 3 - should fail the drop case with a plan number baseline too when no baseline command is given
      ---
      duration_ms: 903.586572
      type: 'test'
      ...
    1..3
ok 4 - the issue cases
  ---
  duration_ms: 2952.367515
  type: 'suite'
  ...
# Subtest: the section of a number check
    # Subtest: should show the check on the expect line and the value on the number line when the item passes
    ok 1 - should show the check on the expect line and the value on the number line when the item passes
      ---
      duration_ms: 1261.886779
      type: 'test'
      ...
    # Subtest: should show the va
... [cut: the output was 24135 chars; the first and last 4000 are kept] ...
 plan is checked
    ok 1 - should print the why with the bounds on the expect line when the plan is checked
      ---
      duration_ms: 4.296844
      type: 'test'
      ...
    # Subtest: should refuse the plan and list the number errors when the number check is broken
    ok 2 - should refuse the plan and list the number errors when the number check is broken
      ---
      duration_ms: 0.569934
      type: 'test'
      ...
    # Subtest: should refuse number on flag, ci and accepted entries when the plan is checked
    ok 3 - should refuse number on flag, ci and accepted entries when the plan is checked
      ---
      duration_ms: 1.053805
      type: 'test'
      ...
    # Subtest: should allow a change limit with no baseline only when the perf entry has a claim
    ok 4 - should allow a change limit with no baseline only when the perf entry has a claim
      ---
      duration_ms: 2.686626
      type: 'test'
      ...
    # Subtest: should refuse a baseline command on a remote entry when the plan is checked
    ok 5 - should refuse a baseline command on a remote entry when the plan is checked
      ---
      duration_ms: 0.553609
      type: 'test'
      ...
    1..5
ok 15 - plan with a number
  ---
  duration_ms: 9.559878
  type: 'suite'
  ...
# Subtest: perf runs with a number
    # Subtest: should show the lowest and highest value per side when every counted run on both sides is judged with number
    ok 1 - should show the lowest and highest value per side when every counted run on both sides is judged with number
      ---
      duration_ms: 16.255003
      type: 'test'
      ...
    # Subtest: should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
    ok 2 - should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
      ---
      duration_ms: 5.21827
      type: 'test'
      ...
    # Subtest: should fail the item when the old code on the before side prints a number out of bounds
    ok 3 - should fail the item when the old code on the before side prints a number out of bounds
      ---
      duration_ms: 7.338982
      type: 'test'
      ...
    # Subtest: should use the before side as the baseline when a claim has change limits and no baseline
    ok 4 - should use the before side as the baseline when a claim has change limits and no baseline
      ---
      duration_ms: 11.145188
      type: 'test'
      ...
    # Subtest: should fail the item when only one counted after run in the middle drops past the limit
    ok 5 - should fail the item when only one counted after run in the middle drops past the limit
      ---
      duration_ms: 1.70902
      type: 'test'
      ...
    # Subtest: should fail with before side counts differ and the values when the before side counts move
    ok 6 - should fail with before side counts differ and the values when the before side counts move
      ---
      duration_ms: 1.549922
      type: 'test'
      ...
    # Subtest: should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
    ok 7 - should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
      ---
      duration_ms: 1.902443
      type: 'test'
      ...
    # Subtest: should show none for a side when no counted run printed a number
    ok 8 - should show none for a side when no counted run printed a number
      ---
      duration_ms: 0.245012
      type: 'test'
      ...
    # Subtest: should add no number or baseline line when a perf entry has no number
    ok 9 - should add no number or baseline line when a perf entry has no number
      ---
      duration_ms: 0.288259
      type: 'test'
      ...
    1..9
ok 16 - perf runs with a number
  ---
  duration_ms: 46.149403
  type: 'suite'
  ...
1..16
# tests 86
# suites 16
# pass 86
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8278.40474
```

## Section
<!-- verify: written by verify.mjs; sha256:6c7b9eccde334ce1 -->
env: cloud (local shell)
run: node --test skills/verify/number.test.mjs skills/verify/baseline.test.mjs skills/verify/number.wire.test.mjs skills/verify/number.e2e.test.mjs skills/verify/number.plan.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Section
```
TAP version 13
# Subtest: read the baseline
    # Subtest: should read the last match of from in the command output when the baseline is a command
    ok 1 - should read the last match of from in the command output when the baseline is a command
      ---
      duration_ms: 11.220502
      type: 'test'
      ...
    # Subtest: should fail with the not a number text when the command prints a match that is not a number
    ok 2 - should fail with the not a number text when the command prints a match that is not a number
      ---
      duration_ms: 3.079482
      type: 'test'
      ...
    # Subtest: should fail and try once when the command prints a longer number than from captures
    ok 3 - should fail and try once when the command prints a longer number than from captures
      ---
      duration_ms: 0.551095
      type: 'test'
      ...
    # Subtest: should take a plan number as it is and run nothing when the baseline is a number
    ok 4 - should take a plan number as it is and run nothing when the baseline is a number
      ---
      duration_ms: 0.283482
      type: 'test'
      ...
    1..4
ok 1 - read the baseline
  ---
  duration_ms: 16.315972
  type: 'suite'
  ...
# Subtest: retry the baseline command
    # Subtest: should try again and list every try when a try exits non-zero, times out or has no match
    ok 1 - should try again and list every try when a try exits non-zero, times out or has no match
      ---
      duration_ms: 0.491693
      type: 'test'
      ...
    # Subtest: should fail after 3 tries and name the last problem when every try fails
    ok 2 - should fail after 3 tries and name the last problem when every try fails
      ---
      duration_ms: 0.298978
      type: 'test'
      ...
    # Subtest: should not try again when the baseline is 0 or not a number, since the next try gives the same
    ok 3 - should not try again when the baseline is 0 or not a number, since the next try gives the same
      ---
      duration_ms: 0.395462
      type: 'test'
      ...
    # Subtest: should name the plan value when the baseline line is for a plan number
    ok 4 - should name the plan value when the baseline line is for a plan number
      ---
      duration_ms: 62.098873
      type: 'test'
      ...
    1..4
ok 2 - retry the baseline command
  ---
  duration_ms: 63.909528
  type: 'suite'
  ...
# Subtest: the default runner
    # Subtest: should run the real command in the given folder when no runner is passed
    ok 1 - should run the real command in the given folder when no runner is passed
      ---
      duration_ms: 75.834328
      type: 'test'
      ...
    1..1
ok 3 - the default runner
  ---
  duration_ms: 76.329249
  type: 'suite'
  ...
# Subtest: the issue cases
    # Subtest: should pass both issue cases when the sizes are right
    ok 1 - should pass both issue cases when the sizes are right
      ---
      duration_ms: 1190.816272
      type: 'test'
      ...
    # Subtest: should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
    ok 2 - should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
      ---
      duration_ms: 828.561953
      type: 'test'
      ...
    # Subtest: should fail the drop case with a plan number baseline too when no baseline command is given
    ok 3 - should fail the drop case with a plan number baseline too when no baseline command is given
      ---
      duration_ms: 914.447681
      type: 'test'
      ...
    1..3
ok 4 - the issue cases
  ---
  duration_ms: 2937.706715
  type: 'suite'
  ...
# Subtest: the section of a number check
    # Subtest: should show the check on the expect line and the value on the number line when the item passes
    ok 1 - should show the check on the expect line and the value on the number line when the item passes
      ---
      duration_ms: 1203.895099
      type: 'test'
      ...
    # Subtest: should show the v
... [cut: the output was 24139 chars; the first and last 4000 are kept] ...
 plan is checked
    ok 1 - should print the why with the bounds on the expect line when the plan is checked
      ---
      duration_ms: 5.085494
      type: 'test'
      ...
    # Subtest: should refuse the plan and list the number errors when the number check is broken
    ok 2 - should refuse the plan and list the number errors when the number check is broken
      ---
      duration_ms: 0.515384
      type: 'test'
      ...
    # Subtest: should refuse number on flag, ci and accepted entries when the plan is checked
    ok 3 - should refuse number on flag, ci and accepted entries when the plan is checked
      ---
      duration_ms: 0.965047
      type: 'test'
      ...
    # Subtest: should allow a change limit with no baseline only when the perf entry has a claim
    ok 4 - should allow a change limit with no baseline only when the perf entry has a claim
      ---
      duration_ms: 1.014504
      type: 'test'
      ...
    # Subtest: should refuse a baseline command on a remote entry when the plan is checked
    ok 5 - should refuse a baseline command on a remote entry when the plan is checked
      ---
      duration_ms: 0.601743
      type: 'test'
      ...
    1..5
ok 15 - plan with a number
  ---
  duration_ms: 8.48253
  type: 'suite'
  ...
# Subtest: perf runs with a number
    # Subtest: should show the lowest and highest value per side when every counted run on both sides is judged with number
    ok 1 - should show the lowest and highest value per side when every counted run on both sides is judged with number
      ---
      duration_ms: 12.08057
      type: 'test'
      ...
    # Subtest: should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
    ok 2 - should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
      ---
      duration_ms: 1.564615
      type: 'test'
      ...
    # Subtest: should fail the item when the old code on the before side prints a number out of bounds
    ok 3 - should fail the item when the old code on the before side prints a number out of bounds
      ---
      duration_ms: 1.497068
      type: 'test'
      ...
    # Subtest: should use the before side as the baseline when a claim has change limits and no baseline
    ok 4 - should use the before side as the baseline when a claim has change limits and no baseline
      ---
      duration_ms: 4.767862
      type: 'test'
      ...
    # Subtest: should fail the item when only one counted after run in the middle drops past the limit
    ok 5 - should fail the item when only one counted after run in the middle drops past the limit
      ---
      duration_ms: 1.345015
      type: 'test'
      ...
    # Subtest: should fail with before side counts differ and the values when the before side counts move
    ok 6 - should fail with before side counts differ and the values when the before side counts move
      ---
      duration_ms: 2.492939
      type: 'test'
      ...
    # Subtest: should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
    ok 7 - should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
      ---
      duration_ms: 4.532747
      type: 'test'
      ...
    # Subtest: should show none for a side when no counted run printed a number
    ok 8 - should show none for a side when no counted run printed a number
      ---
      duration_ms: 0.598754
      type: 'test'
      ...
    # Subtest: should add no number or baseline line when a perf entry has no number
    ok 9 - should add no number or baseline line when a perf entry has no number
      ---
      duration_ms: 0.294894
      type: 'test'
      ...
    1..9
ok 16 - perf runs with a number
  ---
  duration_ms: 29.595481
  type: 'suite'
  ...
1..16
# tests 86
# suites 16
# pass 86
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8321.241843
```

## Lint
<!-- verify: written by verify.mjs; sha256:a854312e87a0d080 -->
env: cloud (local shell)
run: node --test skills/verify/number.test.mjs skills/verify/baseline.test.mjs skills/verify/number.wire.test.mjs skills/verify/number.e2e.test.mjs skills/verify/number.plan.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Lint
```
TAP version 13
# Subtest: read the baseline
    # Subtest: should read the last match of from in the command output when the baseline is a command
    ok 1 - should read the last match of from in the command output when the baseline is a command
      ---
      duration_ms: 9.851946
      type: 'test'
      ...
    # Subtest: should fail with the not a number text when the command prints a match that is not a number
    ok 2 - should fail with the not a number text when the command prints a match that is not a number
      ---
      duration_ms: 0.755407
      type: 'test'
      ...
    # Subtest: should fail and try once when the command prints a longer number than from captures
    ok 3 - should fail and try once when the command prints a longer number than from captures
      ---
      duration_ms: 8.546473
      type: 'test'
      ...
    # Subtest: should take a plan number as it is and run nothing when the baseline is a number
    ok 4 - should take a plan number as it is and run nothing when the baseline is a number
      ---
      duration_ms: 0.751611
      type: 'test'
      ...
    1..4
ok 1 - read the baseline
  ---
  duration_ms: 26.1091
  type: 'suite'
  ...
# Subtest: retry the baseline command
    # Subtest: should try again and list every try when a try exits non-zero, times out or has no match
    ok 1 - should try again and list every try when a try exits non-zero, times out or has no match
      ---
      duration_ms: 0.822879
      type: 'test'
      ...
    # Subtest: should fail after 3 tries and name the last problem when every try fails
    ok 2 - should fail after 3 tries and name the last problem when every try fails
      ---
      duration_ms: 10.76383
      type: 'test'
      ...
    # Subtest: should not try again when the baseline is 0 or not a number, since the next try gives the same
    ok 3 - should not try again when the baseline is 0 or not a number, since the next try gives the same
      ---
      duration_ms: 0.459703
      type: 'test'
      ...
    # Subtest: should name the plan value when the baseline line is for a plan number
    ok 4 - should name the plan value when the baseline line is for a plan number
      ---
      duration_ms: 85.974741
      type: 'test'
      ...
    1..4
ok 2 - retry the baseline command
  ---
  duration_ms: 100.243339
  type: 'suite'
  ...
# Subtest: the default runner
    # Subtest: should run the real command in the given folder when no runner is passed
    ok 1 - should run the real command in the given folder when no runner is passed
      ---
      duration_ms: 26.197665
      type: 'test'
      ...
    1..1
ok 3 - the default runner
  ---
  duration_ms: 26.557873
  type: 'suite'
  ...
# Subtest: the issue cases
    # Subtest: should pass both issue cases when the sizes are right
    ok 1 - should pass both issue cases when the sizes are right
      ---
      duration_ms: 1279.076364
      type: 'test'
      ...
    # Subtest: should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
    ok 2 - should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
      ---
      duration_ms: 888.696933
      type: 'test'
      ...
    # Subtest: should fail the drop case with a plan number baseline too when no baseline command is given
    ok 3 - should fail the drop case with a plan number baseline too when no baseline command is given
      ---
      duration_ms: 851.285075
      type: 'test'
      ...
    1..3
ok 4 - the issue cases
  ---
  duration_ms: 3020.826956
  type: 'suite'
  ...
# Subtest: the section of a number check
    # Subtest: should show the check on the expect line and the value on the number line when the item passes
    ok 1 - should show the check on the expect line and the value on the number line when the item passes
      ---
      duration_ms: 1288.872833
      type: 'test'
      ...
    # Subtest: should show the val
... [cut: the output was 24138 chars; the first and last 4000 are kept] ...
plan is checked
    ok 1 - should print the why with the bounds on the expect line when the plan is checked
      ---
      duration_ms: 9.080347
      type: 'test'
      ...
    # Subtest: should refuse the plan and list the number errors when the number check is broken
    ok 2 - should refuse the plan and list the number errors when the number check is broken
      ---
      duration_ms: 0.402311
      type: 'test'
      ...
    # Subtest: should refuse number on flag, ci and accepted entries when the plan is checked
    ok 3 - should refuse number on flag, ci and accepted entries when the plan is checked
      ---
      duration_ms: 0.899787
      type: 'test'
      ...
    # Subtest: should allow a change limit with no baseline only when the perf entry has a claim
    ok 4 - should allow a change limit with no baseline only when the perf entry has a claim
      ---
      duration_ms: 0.998075
      type: 'test'
      ...
    # Subtest: should refuse a baseline command on a remote entry when the plan is checked
    ok 5 - should refuse a baseline command on a remote entry when the plan is checked
      ---
      duration_ms: 0.575966
      type: 'test'
      ...
    1..5
ok 15 - plan with a number
  ---
  duration_ms: 12.245159
  type: 'suite'
  ...
# Subtest: perf runs with a number
    # Subtest: should show the lowest and highest value per side when every counted run on both sides is judged with number
    ok 1 - should show the lowest and highest value per side when every counted run on both sides is judged with number
      ---
      duration_ms: 9.969505
      type: 'test'
      ...
    # Subtest: should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
    ok 2 - should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
      ---
      duration_ms: 1.254411
      type: 'test'
      ...
    # Subtest: should fail the item when the old code on the before side prints a number out of bounds
    ok 3 - should fail the item when the old code on the before side prints a number out of bounds
      ---
      duration_ms: 2.84758
      type: 'test'
      ...
    # Subtest: should use the before side as the baseline when a claim has change limits and no baseline
    ok 4 - should use the before side as the baseline when a claim has change limits and no baseline
      ---
      duration_ms: 4.815897
      type: 'test'
      ...
    # Subtest: should fail the item when only one counted after run in the middle drops past the limit
    ok 5 - should fail the item when only one counted after run in the middle drops past the limit
      ---
      duration_ms: 3.288505
      type: 'test'
      ...
    # Subtest: should fail with before side counts differ and the values when the before side counts move
    ok 6 - should fail with before side counts differ and the values when the before side counts move
      ---
      duration_ms: 0.837672
      type: 'test'
      ...
    # Subtest: should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
    ok 7 - should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
      ---
      duration_ms: 4.137034
      type: 'test'
      ...
    # Subtest: should show none for a side when no counted run printed a number
    ok 8 - should show none for a side when no counted run printed a number
      ---
      duration_ms: 0.288159
      type: 'test'
      ...
    # Subtest: should add no number or baseline line when a perf entry has no number
    ok 9 - should add no number or baseline line when a perf entry has no number
      ---
      duration_ms: 0.231578
      type: 'test'
      ...
    1..9
ok 16 - perf runs with a number
  ---
  duration_ms: 28.037521
  type: 'suite'
  ...
1..16
# tests 86
# suites 16
# pass 86
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8440.538228
```

## Cases
<!-- verify: written by verify.mjs; sha256:a386ab8ebd394c63 -->
env: cloud (local shell)
run: node --test skills/verify/number.test.mjs skills/verify/baseline.test.mjs skills/verify/number.wire.test.mjs skills/verify/number.e2e.test.mjs skills/verify/number.plan.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Cases
```
TAP version 13
# Subtest: read the baseline
    # Subtest: should read the last match of from in the command output when the baseline is a command
    ok 1 - should read the last match of from in the command output when the baseline is a command
      ---
      duration_ms: 2.904375
      type: 'test'
      ...
    # Subtest: should fail with the not a number text when the command prints a match that is not a number
    ok 2 - should fail with the not a number text when the command prints a match that is not a number
      ---
      duration_ms: 0.704595
      type: 'test'
      ...
    # Subtest: should fail and try once when the command prints a longer number than from captures
    ok 3 - should fail and try once when the command prints a longer number than from captures
      ---
      duration_ms: 0.276634
      type: 'test'
      ...
    # Subtest: should take a plan number as it is and run nothing when the baseline is a number
    ok 4 - should take a plan number as it is and run nothing when the baseline is a number
      ---
      duration_ms: 0.266667
      type: 'test'
      ...
    1..4
ok 1 - read the baseline
  ---
  duration_ms: 8.5679
  type: 'suite'
  ...
# Subtest: retry the baseline command
    # Subtest: should try again and list every try when a try exits non-zero, times out or has no match
    ok 1 - should try again and list every try when a try exits non-zero, times out or has no match
      ---
      duration_ms: 0.736247
      type: 'test'
      ...
    # Subtest: should fail after 3 tries and name the last problem when every try fails
    ok 2 - should fail after 3 tries and name the last problem when every try fails
      ---
      duration_ms: 0.56804
      type: 'test'
      ...
    # Subtest: should not try again when the baseline is 0 or not a number, since the next try gives the same
    ok 3 - should not try again when the baseline is 0 or not a number, since the next try gives the same
      ---
      duration_ms: 0.492463
      type: 'test'
      ...
    # Subtest: should name the plan value when the baseline line is for a plan number
    ok 4 - should name the plan value when the baseline line is for a plan number
      ---
      duration_ms: 15.68055
      type: 'test'
      ...
    1..4
ok 2 - retry the baseline command
  ---
  duration_ms: 17.781514
  type: 'suite'
  ...
# Subtest: the default runner
    # Subtest: should run the real command in the given folder when no runner is passed
    ok 1 - should run the real command in the given folder when no runner is passed
      ---
      duration_ms: 29.703704
      type: 'test'
      ...
    1..1
ok 3 - the default runner
  ---
  duration_ms: 30.309247
  type: 'suite'
  ...
# Subtest: the issue cases
    # Subtest: should pass both issue cases when the sizes are right
    ok 1 - should pass both issue cases when the sizes are right
      ---
      duration_ms: 1156.673748
      type: 'test'
      ...
    # Subtest: should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
    ok 2 - should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
      ---
      duration_ms: 674.610533
      type: 'test'
      ...
    # Subtest: should fail the drop case with a plan number baseline too when no baseline command is given
    ok 3 - should fail the drop case with a plan number baseline too when no baseline command is given
      ---
      duration_ms: 658.11508
      type: 'test'
      ...
    1..3
ok 4 - the issue cases
  ---
  duration_ms: 2490.656536
  type: 'suite'
  ...
# Subtest: the section of a number check
    # Subtest: should show the check on the expect line and the value on the number line when the item passes
    ok 1 - should show the check on the expect line and the value on the number line when the item passes
      ---
      duration_ms: 946.191531
      type: 'test'
      ...
    # Subtest: should show the value, th
... [cut: the output was 24126 chars; the first and last 4000 are kept] ...
an is checked
    ok 1 - should print the why with the bounds on the expect line when the plan is checked
      ---
      duration_ms: 1.036481
      type: 'test'
      ...
    # Subtest: should refuse the plan and list the number errors when the number check is broken
    ok 2 - should refuse the plan and list the number errors when the number check is broken
      ---
      duration_ms: 0.485523
      type: 'test'
      ...
    # Subtest: should refuse number on flag, ci and accepted entries when the plan is checked
    ok 3 - should refuse number on flag, ci and accepted entries when the plan is checked
      ---
      duration_ms: 1.185447
      type: 'test'
      ...
    # Subtest: should allow a change limit with no baseline only when the perf entry has a claim
    ok 4 - should allow a change limit with no baseline only when the perf entry has a claim
      ---
      duration_ms: 5.714205
      type: 'test'
      ...
    # Subtest: should refuse a baseline command on a remote entry when the plan is checked
    ok 5 - should refuse a baseline command on a remote entry when the plan is checked
      ---
      duration_ms: 0.968136
      type: 'test'
      ...
    1..5
ok 15 - plan with a number
  ---
  duration_ms: 9.801782
  type: 'suite'
  ...
# Subtest: perf runs with a number
    # Subtest: should show the lowest and highest value per side when every counted run on both sides is judged with number
    ok 1 - should show the lowest and highest value per side when every counted run on both sides is judged with number
      ---
      duration_ms: 15.891554
      type: 'test'
      ...
    # Subtest: should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
    ok 2 - should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
      ---
      duration_ms: 1.289673
      type: 'test'
      ...
    # Subtest: should fail the item when the old code on the before side prints a number out of bounds
    ok 3 - should fail the item when the old code on the before side prints a number out of bounds
      ---
      duration_ms: 15.134881
      type: 'test'
      ...
    # Subtest: should use the before side as the baseline when a claim has change limits and no baseline
    ok 4 - should use the before side as the baseline when a claim has change limits and no baseline
      ---
      duration_ms: 28.349019
      type: 'test'
      ...
    # Subtest: should fail the item when only one counted after run in the middle drops past the limit
    ok 5 - should fail the item when only one counted after run in the middle drops past the limit
      ---
      duration_ms: 1.916039
      type: 'test'
      ...
    # Subtest: should fail with before side counts differ and the values when the before side counts move
    ok 6 - should fail with before side counts differ and the values when the before side counts move
      ---
      duration_ms: 1.18882
      type: 'test'
      ...
    # Subtest: should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
    ok 7 - should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
      ---
      duration_ms: 4.195735
      type: 'test'
      ...
    # Subtest: should show none for a side when no counted run printed a number
    ok 8 - should show none for a side when no counted run printed a number
      ---
      duration_ms: 0.517449
      type: 'test'
      ...
    # Subtest: should add no number or baseline line when a perf entry has no number
    ok 9 - should add no number or baseline line when a perf entry has no number
      ---
      duration_ms: 1.233453
      type: 'test'
      ...
    1..9
ok 16 - perf runs with a number
  ---
  duration_ms: 70.251478
  type: 'suite'
  ...
1..16
# tests 86
# suites 16
# pass 86
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 7276.146154
```

## Compat
<!-- verify: written by verify.mjs; sha256:8536ba776291b697 -->
env: cloud (local shell)
run: node --test skills/verify/number.test.mjs skills/verify/baseline.test.mjs skills/verify/number.wire.test.mjs skills/verify/number.e2e.test.mjs skills/verify/number.plan.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Compat
```
TAP version 13
# Subtest: read the baseline
    # Subtest: should read the last match of from in the command output when the baseline is a command
    ok 1 - should read the last match of from in the command output when the baseline is a command
      ---
      duration_ms: 19.952415
      type: 'test'
      ...
    # Subtest: should fail with the not a number text when the command prints a match that is not a number
    ok 2 - should fail with the not a number text when the command prints a match that is not a number
      ---
      duration_ms: 1.007472
      type: 'test'
      ...
    # Subtest: should fail and try once when the command prints a longer number than from captures
    ok 3 - should fail and try once when the command prints a longer number than from captures
      ---
      duration_ms: 0.498779
      type: 'test'
      ...
    # Subtest: should take a plan number as it is and run nothing when the baseline is a number
    ok 4 - should take a plan number as it is and run nothing when the baseline is a number
      ---
      duration_ms: 0.372996
      type: 'test'
      ...
    1..4
ok 1 - read the baseline
  ---
  duration_ms: 23.199646
  type: 'suite'
  ...
# Subtest: retry the baseline command
    # Subtest: should try again and list every try when a try exits non-zero, times out or has no match
    ok 1 - should try again and list every try when a try exits non-zero, times out or has no match
      ---
      duration_ms: 0.624054
      type: 'test'
      ...
    # Subtest: should fail after 3 tries and name the last problem when every try fails
    ok 2 - should fail after 3 tries and name the last problem when every try fails
      ---
      duration_ms: 0.390147
      type: 'test'
      ...
    # Subtest: should not try again when the baseline is 0 or not a number, since the next try gives the same
    ok 3 - should not try again when the baseline is 0 or not a number, since the next try gives the same
      ---
      duration_ms: 0.768919
      type: 'test'
      ...
    # Subtest: should name the plan value when the baseline line is for a plan number
    ok 4 - should name the plan value when the baseline line is for a plan number
      ---
      duration_ms: 37.74669
      type: 'test'
      ...
    1..4
ok 2 - retry the baseline command
  ---
  duration_ms: 40.206142
  type: 'suite'
  ...
# Subtest: the default runner
    # Subtest: should run the real command in the given folder when no runner is passed
    ok 1 - should run the real command in the given folder when no runner is passed
      ---
      duration_ms: 76.956919
      type: 'test'
      ...
    1..1
ok 3 - the default runner
  ---
  duration_ms: 83.786569
  type: 'suite'
  ...
# Subtest: the issue cases
    # Subtest: should pass both issue cases when the sizes are right
    ok 1 - should pass both issue cases when the sizes are right
      ---
      duration_ms: 1112.17188
      type: 'test'
      ...
    # Subtest: should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
    ok 2 - should fail both items when the KPI prints 646,418 against a range near 55.8M and the merge keeps 587 of 6,348 nodes
      ---
      duration_ms: 703.546687
      type: 'test'
      ...
    # Subtest: should fail the drop case with a plan number baseline too when no baseline command is given
    ok 3 - should fail the drop case with a plan number baseline too when no baseline command is given
      ---
      duration_ms: 677.670847
      type: 'test'
      ...
    1..3
ok 4 - the issue cases
  ---
  duration_ms: 2494.729706
  type: 'suite'
  ...
# Subtest: the section of a number check
    # Subtest: should show the check on the expect line and the value on the number line when the item passes
    ok 1 - should show the check on the expect line and the value on the number line when the item passes
      ---
      duration_ms: 930.653571
      type: 'test'
      ...
    # Subtest: should show the valu
... [cut: the output was 24120 chars; the first and last 4000 are kept] ...
he plan is checked
    ok 1 - should print the why with the bounds on the expect line when the plan is checked
      ---
      duration_ms: 0.790074
      type: 'test'
      ...
    # Subtest: should refuse the plan and list the number errors when the number check is broken
    ok 2 - should refuse the plan and list the number errors when the number check is broken
      ---
      duration_ms: 1.105138
      type: 'test'
      ...
    # Subtest: should refuse number on flag, ci and accepted entries when the plan is checked
    ok 3 - should refuse number on flag, ci and accepted entries when the plan is checked
      ---
      duration_ms: 0.990167
      type: 'test'
      ...
    # Subtest: should allow a change limit with no baseline only when the perf entry has a claim
    ok 4 - should allow a change limit with no baseline only when the perf entry has a claim
      ---
      duration_ms: 1.499702
      type: 'test'
      ...
    # Subtest: should refuse a baseline command on a remote entry when the plan is checked
    ok 5 - should refuse a baseline command on a remote entry when the plan is checked
      ---
      duration_ms: 2.84195
      type: 'test'
      ...
    1..5
ok 15 - plan with a number
  ---
  duration_ms: 8.151449
  type: 'suite'
  ...
# Subtest: perf runs with a number
    # Subtest: should show the lowest and highest value per side when every counted run on both sides is judged with number
    ok 1 - should show the lowest and highest value per side when every counted run on both sides is judged with number
      ---
      duration_ms: 5.90008
      type: 'test'
      ...
    # Subtest: should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
    ok 2 - should count a run out of bounds as a failed run that fails the item when one counted run prints a wrong number
      ---
      duration_ms: 3.199298
      type: 'test'
      ...
    # Subtest: should fail the item when the old code on the before side prints a number out of bounds
    ok 3 - should fail the item when the old code on the before side prints a number out of bounds
      ---
      duration_ms: 3.454556
      type: 'test'
      ...
    # Subtest: should use the before side as the baseline when a claim has change limits and no baseline
    ok 4 - should use the before side as the baseline when a claim has change limits and no baseline
      ---
      duration_ms: 12.39599
      type: 'test'
      ...
    # Subtest: should fail the item when only one counted after run in the middle drops past the limit
    ok 5 - should fail the item when only one counted after run in the middle drops past the limit
      ---
      duration_ms: 7.76418
      type: 'test'
      ...
    # Subtest: should fail with before side counts differ and the values when the before side counts move
    ok 6 - should fail with before side counts differ and the values when the before side counts move
      ---
      duration_ms: 1.584221
      type: 'test'
      ...
    # Subtest: should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
    ok 7 - should read a given baseline once before the warm-up and judge both sides against it when the perf entry has one
      ---
      duration_ms: 3.533253
      type: 'test'
      ...
    # Subtest: should show none for a side when no counted run printed a number
    ok 8 - should show none for a side when no counted run printed a number
      ---
      duration_ms: 0.980636
      type: 'test'
      ...
    # Subtest: should add no number or baseline line when a perf entry has no number
    ok 9 - should add no number or baseline line when a perf entry has no number
      ---
      duration_ms: 0.937818
      type: 'test'
      ...
    1..9
ok 16 - perf runs with a number
  ---
  duration_ms: 41.614196
  type: 'suite'
  ...
1..16
# tests 86
# suites 16
# pass 86
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 7257.156443
```

## Baseline
<!-- verify: written by verify.mjs; sha256:aa881290b06edf06 -->
env: cloud (local shell)
run: node --test skills/verify/baseline.test.mjs skills/verify/number.test.mjs skills/verify/number.baseline.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Baseline
```
TAP version 13
# Subtest: read the baseline
    # Subtest: should read the last match of from in the command output when the baseline is a command
    ok 1 - should read the last match of from in the command output when the baseline is a command
      ---
      duration_ms: 5.557654
      type: 'test'
      ...
    # Subtest: should fail with the not a number text when the command prints a match that is not a number
    ok 2 - should fail with the not a number text when the command prints a match that is not a number
      ---
      duration_ms: 0.946251
      type: 'test'
      ...
    # Subtest: should fail and try once when the command prints a longer number than from captures
    ok 3 - should fail and try once when the command prints a longer number than from captures
      ---
      duration_ms: 0.440087
      type: 'test'
      ...
    # Subtest: should take a plan number as it is and run nothing when the baseline is a number
    ok 4 - should take a plan number as it is and run nothing when the baseline is a number
      ---
      duration_ms: 0.353299
      type: 'test'
      ...
    1..4
ok 1 - read the baseline
  ---
  duration_ms: 9.014196
  type: 'suite'
  ...
# Subtest: retry the baseline command
    # Subtest: should try again and list every try when a try exits non-zero, times out or has no match
    ok 1 - should try again and list every try when a try exits non-zero, times out or has no match
      ---
      duration_ms: 0.608757
      type: 'test'
      ...
    # Subtest: should fail after 3 tries and name the last problem when every try fails
    ok 2 - should fail after 3 tries and name the last problem when every try fails
      ---
      duration_ms: 0.406339
      type: 'test'
      ...
    # Subtest: should not try again when the baseline is 0 or not a number, since the next try gives the same
    ok 3 - should not try again when the baseline is 0 or not a number, since the next try gives the same
      ---
      duration_ms: 0.543929
      type: 'test'
      ...
    # Subtest: should name the plan value when the baseline line is for a plan number
    ok 4 - should name the plan value when the baseline line is for a plan number
      ---
      duration_ms: 99.612853
      type: 'test'
      ...
    1..4
ok 2 - retry the baseline command
  ---
  duration_ms: 101.605325
  type: 'suite'
  ...
# Subtest: the default runner
    # Subtest: should run the real command in the given folder when no runner is passed
    ok 1 - should run the real command in the given folder when no runner is passed
      ---
      duration_ms: 101.426339
      type: 'test'
      ...
    1..1
ok 3 - the default runner
  ---
  duration_ms: 101.946813
  type: 'suite'
  ...
# Subtest: the baseline command at run time
    # Subtest: should run the baseline command just before the entry command when verify.mjs run runs the entry
    ok 1 - should run the baseline command just before the entry command when verify.mjs run runs the entry
      ---
      duration_ms: 1035.685037
      type: 'test'
      ...
    # Subtest: should read the state before the entry changed it when the entry command does the change and the count
    ok 2 - should read the state before the entry changed it when the entry command does the change and the count
      ---
      duration_ms: 676.55458
      type: 'test'
      ...
    # Subtest: should see the new state in the baseline when the entry runs a second time
    ok 3 - should see the new state in the baseline when the entry runs a second time
      ---
      duration_ms: 849.885741
      type: 'test'
      ...
    # Subtest: should list every try in the section when the baseline command fails once and then works
    ok 4 - should list every try in the section when the baseline command fails once and then works
      ---
      duration_ms: 693.107352
      type: 'test'
      ...
    # Subtest: should fail the item and name the exit when the baseline command fails 3 times
    ok 5 - should fail the item and na
... [cut: the output was 15917 chars; the first and last 4000 are kept] ...
e is not a plan number
    ok 2 - should name the baseline command, or the before side, when the baseline is not a plan number
      ---
      duration_ms: 0.309514
      type: 'test'
      ...
    # Subtest: should accept a why sentence when the bounds say where the size comes from
    ok 3 - should accept a why sentence when the bounds say where the size comes from
      ---
      duration_ms: 0.640729
      type: 'test'
      ...
    # Subtest: should refuse a missing why or a bare word when number is planned
    ok 4 - should refuse a missing why or a bare word when number is planned
      ---
      duration_ms: 0.389508
      type: 'test'
      ...
    # Subtest: should refuse a why that is not text and accept two words when the why is short
    ok 5 - should refuse a why that is not text and accept two words when the why is short
      ---
      duration_ms: 4.65428
      type: 'test'
      ...
    # Subtest: should allow number when the entry is a run, remote or perf entry
    ok 6 - should allow number when the entry is a run, remote or perf entry
      ---
      duration_ms: 0.183558
      type: 'test'
      ...
    # Subtest: should refuse number when the entry is a flag, ci or accepted entry
    ok 7 - should refuse number when the entry is a flag, ci or accepted entry
      ---
      duration_ms: 0.139806
      type: 'test'
      ...
    # Subtest: should refuse a number that is not an object when an entry has one
    ok 8 - should refuse a number that is not an object when an entry has one
      ---
      duration_ms: 0.123526
      type: 'test'
      ...
    # Subtest: should accept the entry when a remote entry has a plan number baseline
    ok 9 - should accept the entry when a remote entry has a plan number baseline
      ---
      duration_ms: 0.101857
      type: 'test'
      ...
    # Subtest: should refuse the entry when a remote entry has a baseline command
    ok 10 - should refuse the entry when a remote entry has a baseline command
      ---
      duration_ms: 0.163969
      type: 'test'
      ...
    # Subtest: should allow a baseline command on a run entry when the same entry is not remote
    ok 11 - should allow a baseline command on a run entry when the same entry is not remote
      ---
      duration_ms: 0.122163
      type: 'test'
      ...
    # Subtest: should accept every good shape when number has one bound or a change limit with a baseline
    ok 12 - should accept every good shape when number has one bound or a change limit with a baseline
      ---
      duration_ms: 0.302242
      type: 'test'
      ...
    # Subtest: should refuse every broken shape when number is planned
    ok 13 - should refuse every broken shape when number is planned
      ---
      duration_ms: 0.785727
      type: 'test'
      ...
    # Subtest: should list every error at once when several rules break
    ok 14 - should list every error at once when several rules break
      ---
      duration_ms: 0.248509
      type: 'test'
      ...
    1..14
ok 8 - describe and lint the number
  ---
  duration_ms: 9.77015
  type: 'suite'
  ...
# Subtest: the before side of a perf entry
    # Subtest: should give the value when every before-side run prints the same number
    ok 1 - should give the value when every before-side run prints the same number
      ---
      duration_ms: 0.183839
      type: 'test'
      ...
    # Subtest: should name the values when the before-side counts differ
    ok 2 - should name the values when the before-side counts differ
      ---
      duration_ms: 6.233053
      type: 'test'
      ...
    # Subtest: should give an error when the before side has no value
    ok 3 - should give an error when the before side has no value
      ---
      duration_ms: 0.189365
      type: 'test'
      ...
    1..3
ok 9 - the before side of a perf entry
  ---
  duration_ms: 6.850124
  type: 'suite'
  ...
1..9
# tests 58
# suites 9
# pass 58
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 6711.265121
```

## BaseTime
<!-- verify: written by verify.mjs; sha256:889d7c46d15fad1b -->
env: cloud (local shell)
run: node --test skills/verify/baseline.test.mjs skills/verify/number.test.mjs skills/verify/number.baseline.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with BaseTime
```
TAP version 13
# Subtest: read the baseline
    # Subtest: should read the last match of from in the command output when the baseline is a command
    ok 1 - should read the last match of from in the command output when the baseline is a command
      ---
      duration_ms: 14.810947
      type: 'test'
      ...
    # Subtest: should fail with the not a number text when the command prints a match that is not a number
    ok 2 - should fail with the not a number text when the command prints a match that is not a number
      ---
      duration_ms: 1.651819
      type: 'test'
      ...
    # Subtest: should fail and try once when the command prints a longer number than from captures
    ok 3 - should fail and try once when the command prints a longer number than from captures
      ---
      duration_ms: 11.015016
      type: 'test'
      ...
    # Subtest: should take a plan number as it is and run nothing when the baseline is a number
    ok 4 - should take a plan number as it is and run nothing when the baseline is a number
      ---
      duration_ms: 7.698152
      type: 'test'
      ...
    1..4
ok 1 - read the baseline
  ---
  duration_ms: 37.175535
  type: 'suite'
  ...
# Subtest: retry the baseline command
    # Subtest: should try again and list every try when a try exits non-zero, times out or has no match
    ok 1 - should try again and list every try when a try exits non-zero, times out or has no match
      ---
      duration_ms: 5.030922
      type: 'test'
      ...
    # Subtest: should fail after 3 tries and name the last problem when every try fails
    ok 2 - should fail after 3 tries and name the last problem when every try fails
      ---
      duration_ms: 0.850579
      type: 'test'
      ...
    # Subtest: should not try again when the baseline is 0 or not a number, since the next try gives the same
    ok 3 - should not try again when the baseline is 0 or not a number, since the next try gives the same
      ---
      duration_ms: 0.75193
      type: 'test'
      ...
    # Subtest: should name the plan value when the baseline line is for a plan number
    ok 4 - should name the plan value when the baseline line is for a plan number
      ---
      duration_ms: 111.318393
      type: 'test'
      ...
    1..4
ok 2 - retry the baseline command
  ---
  duration_ms: 118.541026
  type: 'suite'
  ...
# Subtest: the default runner
    # Subtest: should run the real command in the given folder when no runner is passed
    ok 1 - should run the real command in the given folder when no runner is passed
      ---
      duration_ms: 65.497143
      type: 'test'
      ...
    1..1
ok 3 - the default runner
  ---
  duration_ms: 65.908039
  type: 'suite'
  ...
# Subtest: the baseline command at run time
    # Subtest: should run the baseline command just before the entry command when verify.mjs run runs the entry
    ok 1 - should run the baseline command just before the entry command when verify.mjs run runs the entry
      ---
      duration_ms: 860.414135
      type: 'test'
      ...
    # Subtest: should read the state before the entry changed it when the entry command does the change and the count
    ok 2 - should read the state before the entry changed it when the entry command does the change and the count
      ---
      duration_ms: 685.037663
      type: 'test'
      ...
    # Subtest: should see the new state in the baseline when the entry runs a second time
    ok 3 - should see the new state in the baseline when the entry runs a second time
      ---
      duration_ms: 878.948293
      type: 'test'
      ...
    # Subtest: should list every try in the section when the baseline command fails once and then works
    ok 4 - should list every try in the section when the baseline command fails once and then works
      ---
      duration_ms: 692.212999
      type: 'test'
      ...
    # Subtest: should fail the item and name the exit when the baseline command fails 3 times
    ok 5 - should fail the item and n
... [cut: the output was 15910 chars; the first and last 4000 are kept] ...
is not a plan number
    ok 2 - should name the baseline command, or the before side, when the baseline is not a plan number
      ---
      duration_ms: 0.407493
      type: 'test'
      ...
    # Subtest: should accept a why sentence when the bounds say where the size comes from
    ok 3 - should accept a why sentence when the bounds say where the size comes from
      ---
      duration_ms: 7.563721
      type: 'test'
      ...
    # Subtest: should refuse a missing why or a bare word when number is planned
    ok 4 - should refuse a missing why or a bare word when number is planned
      ---
      duration_ms: 0.490196
      type: 'test'
      ...
    # Subtest: should refuse a why that is not text and accept two words when the why is short
    ok 5 - should refuse a why that is not text and accept two words when the why is short
      ---
      duration_ms: 0.74573
      type: 'test'
      ...
    # Subtest: should allow number when the entry is a run, remote or perf entry
    ok 6 - should allow number when the entry is a run, remote or perf entry
      ---
      duration_ms: 0.193984
      type: 'test'
      ...
    # Subtest: should refuse number when the entry is a flag, ci or accepted entry
    ok 7 - should refuse number when the entry is a flag, ci or accepted entry
      ---
      duration_ms: 0.097087
      type: 'test'
      ...
    # Subtest: should refuse a number that is not an object when an entry has one
    ok 8 - should refuse a number that is not an object when an entry has one
      ---
      duration_ms: 0.092169
      type: 'test'
      ...
    # Subtest: should accept the entry when a remote entry has a plan number baseline
    ok 9 - should accept the entry when a remote entry has a plan number baseline
      ---
      duration_ms: 0.32665
      type: 'test'
      ...
    # Subtest: should refuse the entry when a remote entry has a baseline command
    ok 10 - should refuse the entry when a remote entry has a baseline command
      ---
      duration_ms: 0.189403
      type: 'test'
      ...
    # Subtest: should allow a baseline command on a run entry when the same entry is not remote
    ok 11 - should allow a baseline command on a run entry when the same entry is not remote
      ---
      duration_ms: 0.139728
      type: 'test'
      ...
    # Subtest: should accept every good shape when number has one bound or a change limit with a baseline
    ok 12 - should accept every good shape when number has one bound or a change limit with a baseline
      ---
      duration_ms: 0.417649
      type: 'test'
      ...
    # Subtest: should refuse every broken shape when number is planned
    ok 13 - should refuse every broken shape when number is planned
      ---
      duration_ms: 0.861234
      type: 'test'
      ...
    # Subtest: should list every error at once when several rules break
    ok 14 - should list every error at once when several rules break
      ---
      duration_ms: 0.294122
      type: 'test'
      ...
    1..14
ok 8 - describe and lint the number
  ---
  duration_ms: 13.359082
  type: 'suite'
  ...
# Subtest: the before side of a perf entry
    # Subtest: should give the value when every before-side run prints the same number
    ok 1 - should give the value when every before-side run prints the same number
      ---
      duration_ms: 0.208305
      type: 'test'
      ...
    # Subtest: should name the values when the before-side counts differ
    ok 2 - should name the values when the before-side counts differ
      ---
      duration_ms: 12.384526
      type: 'test'
      ...
    # Subtest: should give an error when the before side has no value
    ok 3 - should give an error when the before side has no value
      ---
      duration_ms: 0.30994
      type: 'test'
      ...
    1..3
ok 9 - the before side of a perf entry
  ---
  duration_ms: 13.187903
  type: 'suite'
  ...
1..9
# tests 58
# suites 9
# pass 58
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 6680.232901
```

## BaseFail
<!-- verify: written by verify.mjs; sha256:cb2a3d773149a229 -->
env: cloud (local shell)
run: node --test skills/verify/baseline.test.mjs skills/verify/number.test.mjs skills/verify/number.baseline.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with BaseFail
```
TAP version 13
# Subtest: read the baseline
    # Subtest: should read the last match of from in the command output when the baseline is a command
    ok 1 - should read the last match of from in the command output when the baseline is a command
      ---
      duration_ms: 2.040147
      type: 'test'
      ...
    # Subtest: should fail with the not a number text when the command prints a match that is not a number
    ok 2 - should fail with the not a number text when the command prints a match that is not a number
      ---
      duration_ms: 4.622922
      type: 'test'
      ...
    # Subtest: should fail and try once when the command prints a longer number than from captures
    ok 3 - should fail and try once when the command prints a longer number than from captures
      ---
      duration_ms: 0.434083
      type: 'test'
      ...
    # Subtest: should take a plan number as it is and run nothing when the baseline is a number
    ok 4 - should take a plan number as it is and run nothing when the baseline is a number
      ---
      duration_ms: 0.266825
      type: 'test'
      ...
    1..4
ok 1 - read the baseline
  ---
  duration_ms: 8.243712
  type: 'suite'
  ...
# Subtest: retry the baseline command
    # Subtest: should try again and list every try when a try exits non-zero, times out or has no match
    ok 1 - should try again and list every try when a try exits non-zero, times out or has no match
      ---
      duration_ms: 0.601985
      type: 'test'
      ...
    # Subtest: should fail after 3 tries and name the last problem when every try fails
    ok 2 - should fail after 3 tries and name the last problem when every try fails
      ---
      duration_ms: 0.328238
      type: 'test'
      ...
    # Subtest: should not try again when the baseline is 0 or not a number, since the next try gives the same
    ok 3 - should not try again when the baseline is 0 or not a number, since the next try gives the same
      ---
      duration_ms: 0.428552
      type: 'test'
      ...
    # Subtest: should name the plan value when the baseline line is for a plan number
    ok 4 - should name the plan value when the baseline line is for a plan number
      ---
      duration_ms: 41.060793
      type: 'test'
      ...
    1..4
ok 2 - retry the baseline command
  ---
  duration_ms: 42.73845
  type: 'suite'
  ...
# Subtest: the default runner
    # Subtest: should run the real command in the given folder when no runner is passed
    ok 1 - should run the real command in the given folder when no runner is passed
      ---
      duration_ms: 39.995551
      type: 'test'
      ...
    1..1
ok 3 - the default runner
  ---
  duration_ms: 40.949711
  type: 'suite'
  ...
# Subtest: the baseline command at run time
    # Subtest: should run the baseline command just before the entry command when verify.mjs run runs the entry
    ok 1 - should run the baseline command just before the entry command when verify.mjs run runs the entry
      ---
      duration_ms: 736.726562
      type: 'test'
      ...
    # Subtest: should read the state before the entry changed it when the entry command does the change and the count
    ok 2 - should read the state before the entry changed it when the entry command does the change and the count
      ---
      duration_ms: 662.400423
      type: 'test'
      ...
    # Subtest: should see the new state in the baseline when the entry runs a second time
    ok 3 - should see the new state in the baseline when the entry runs a second time
      ---
      duration_ms: 781.53046
      type: 'test'
      ...
    # Subtest: should list every try in the section when the baseline command fails once and then works
    ok 4 - should list every try in the section when the baseline command fails once and then works
      ---
      duration_ms: 643.104377
      type: 'test'
      ...
    # Subtest: should fail the item and name the exit when the baseline command fails 3 times
    ok 5 - should fail the item and name th
... [cut: the output was 15908 chars; the first and last 4000 are kept] ...
e is not a plan number
    ok 2 - should name the baseline command, or the before side, when the baseline is not a plan number
      ---
      duration_ms: 0.348716
      type: 'test'
      ...
    # Subtest: should accept a why sentence when the bounds say where the size comes from
    ok 3 - should accept a why sentence when the bounds say where the size comes from
      ---
      duration_ms: 1.111004
      type: 'test'
      ...
    # Subtest: should refuse a missing why or a bare word when number is planned
    ok 4 - should refuse a missing why or a bare word when number is planned
      ---
      duration_ms: 0.654165
      type: 'test'
      ...
    # Subtest: should refuse a why that is not text and accept two words when the why is short
    ok 5 - should refuse a why that is not text and accept two words when the why is short
      ---
      duration_ms: 0.616554
      type: 'test'
      ...
    # Subtest: should allow number when the entry is a run, remote or perf entry
    ok 6 - should allow number when the entry is a run, remote or perf entry
      ---
      duration_ms: 0.225012
      type: 'test'
      ...
    # Subtest: should refuse number when the entry is a flag, ci or accepted entry
    ok 7 - should refuse number when the entry is a flag, ci or accepted entry
      ---
      duration_ms: 0.136061
      type: 'test'
      ...
    # Subtest: should refuse a number that is not an object when an entry has one
    ok 8 - should refuse a number that is not an object when an entry has one
      ---
      duration_ms: 0.202972
      type: 'test'
      ...
    # Subtest: should accept the entry when a remote entry has a plan number baseline
    ok 9 - should accept the entry when a remote entry has a plan number baseline
      ---
      duration_ms: 0.160115
      type: 'test'
      ...
    # Subtest: should refuse the entry when a remote entry has a baseline command
    ok 10 - should refuse the entry when a remote entry has a baseline command
      ---
      duration_ms: 0.165171
      type: 'test'
      ...
    # Subtest: should allow a baseline command on a run entry when the same entry is not remote
    ok 11 - should allow a baseline command on a run entry when the same entry is not remote
      ---
      duration_ms: 0.131206
      type: 'test'
      ...
    # Subtest: should accept every good shape when number has one bound or a change limit with a baseline
    ok 12 - should accept every good shape when number has one bound or a change limit with a baseline
      ---
      duration_ms: 0.354009
      type: 'test'
      ...
    # Subtest: should refuse every broken shape when number is planned
    ok 13 - should refuse every broken shape when number is planned
      ---
      duration_ms: 0.770046
      type: 'test'
      ...
    # Subtest: should list every error at once when several rules break
    ok 14 - should list every error at once when several rules break
      ---
      duration_ms: 0.21277
      type: 'test'
      ...
    1..14
ok 8 - describe and lint the number
  ---
  duration_ms: 6.367369
  type: 'suite'
  ...
# Subtest: the before side of a perf entry
    # Subtest: should give the value when every before-side run prints the same number
    ok 1 - should give the value when every before-side run prints the same number
      ---
      duration_ms: 0.25201
      type: 'test'
      ...
    # Subtest: should name the values when the before-side counts differ
    ok 2 - should name the values when the before-side counts differ
      ---
      duration_ms: 0.268962
      type: 'test'
      ...
    # Subtest: should give an error when the before side has no value
    ok 3 - should give an error when the before side has no value
      ---
      duration_ms: 0.088425
      type: 'test'
      ...
    1..3
ok 9 - the before side of a perf entry
  ---
  duration_ms: 0.743062
  type: 'suite'
  ...
1..9
# tests 58
# suites 9
# pass 58
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 6105.641637
```

## Retry
<!-- verify: written by verify.mjs; sha256:cf23773c28aa7681 -->
env: cloud (local shell)
run: node --test skills/verify/baseline.test.mjs skills/verify/number.test.mjs skills/verify/number.baseline.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Retry
```
TAP version 13
# Subtest: read the baseline
    # Subtest: should read the last match of from in the command output when the baseline is a command
    ok 1 - should read the last match of from in the command output when the baseline is a command
      ---
      duration_ms: 1.960443
      type: 'test'
      ...
    # Subtest: should fail with the not a number text when the command prints a match that is not a number
    ok 2 - should fail with the not a number text when the command prints a match that is not a number
      ---
      duration_ms: 0.544335
      type: 'test'
      ...
    # Subtest: should fail and try once when the command prints a longer number than from captures
    ok 3 - should fail and try once when the command prints a longer number than from captures
      ---
      duration_ms: 0.281145
      type: 'test'
      ...
    # Subtest: should take a plan number as it is and run nothing when the baseline is a number
    ok 4 - should take a plan number as it is and run nothing when the baseline is a number
      ---
      duration_ms: 0.183379
      type: 'test'
      ...
    1..4
ok 1 - read the baseline
  ---
  duration_ms: 7.96199
  type: 'suite'
  ...
# Subtest: retry the baseline command
    # Subtest: should try again and list every try when a try exits non-zero, times out or has no match
    ok 1 - should try again and list every try when a try exits non-zero, times out or has no match
      ---
      duration_ms: 0.535342
      type: 'test'
      ...
    # Subtest: should fail after 3 tries and name the last problem when every try fails
    ok 2 - should fail after 3 tries and name the last problem when every try fails
      ---
      duration_ms: 0.312476
      type: 'test'
      ...
    # Subtest: should not try again when the baseline is 0 or not a number, since the next try gives the same
    ok 3 - should not try again when the baseline is 0 or not a number, since the next try gives the same
      ---
      duration_ms: 0.381698
      type: 'test'
      ...
    # Subtest: should name the plan value when the baseline line is for a plan number
    ok 4 - should name the plan value when the baseline line is for a plan number
      ---
      duration_ms: 31.711948
      type: 'test'
      ...
    1..4
ok 2 - retry the baseline command
  ---
  duration_ms: 33.337387
  type: 'suite'
  ...
# Subtest: the default runner
    # Subtest: should run the real command in the given folder when no runner is passed
    ok 1 - should run the real command in the given folder when no runner is passed
      ---
      duration_ms: 33.500714
      type: 'test'
      ...
    1..1
ok 3 - the default runner
  ---
  duration_ms: 33.882827
  type: 'suite'
  ...
# Subtest: the baseline command at run time
    # Subtest: should run the baseline command just before the entry command when verify.mjs run runs the entry
    ok 1 - should run the baseline command just before the entry command when verify.mjs run runs the entry
      ---
      duration_ms: 683.201112
      type: 'test'
      ...
    # Subtest: should read the state before the entry changed it when the entry command does the change and the count
    ok 2 - should read the state before the entry changed it when the entry command does the change and the count
      ---
      duration_ms: 650.584777
      type: 'test'
      ...
    # Subtest: should see the new state in the baseline when the entry runs a second time
    ok 3 - should see the new state in the baseline when the entry runs a second time
      ---
      duration_ms: 788.233272
      type: 'test'
      ...
    # Subtest: should list every try in the section when the baseline command fails once and then works
    ok 4 - should list every try in the section when the baseline command fails once and then works
      ---
      duration_ms: 612.885356
      type: 'test'
      ...
    # Subtest: should fail the item and name the exit when the baseline command fails 3 times
    ok 5 - should fail the item and name t
... [cut: the output was 15908 chars; the first and last 4000 are kept] ...
ne is not a plan number
    ok 2 - should name the baseline command, or the before side, when the baseline is not a plan number
      ---
      duration_ms: 0.486553
      type: 'test'
      ...
    # Subtest: should accept a why sentence when the bounds say where the size comes from
    ok 3 - should accept a why sentence when the bounds say where the size comes from
      ---
      duration_ms: 0.56647
      type: 'test'
      ...
    # Subtest: should refuse a missing why or a bare word when number is planned
    ok 4 - should refuse a missing why or a bare word when number is planned
      ---
      duration_ms: 0.452518
      type: 'test'
      ...
    # Subtest: should refuse a why that is not text and accept two words when the why is short
    ok 5 - should refuse a why that is not text and accept two words when the why is short
      ---
      duration_ms: 0.573182
      type: 'test'
      ...
    # Subtest: should allow number when the entry is a run, remote or perf entry
    ok 6 - should allow number when the entry is a run, remote or perf entry
      ---
      duration_ms: 0.161213
      type: 'test'
      ...
    # Subtest: should refuse number when the entry is a flag, ci or accepted entry
    ok 7 - should refuse number when the entry is a flag, ci or accepted entry
      ---
      duration_ms: 0.161175
      type: 'test'
      ...
    # Subtest: should refuse a number that is not an object when an entry has one
    ok 8 - should refuse a number that is not an object when an entry has one
      ---
      duration_ms: 0.089681
      type: 'test'
      ...
    # Subtest: should accept the entry when a remote entry has a plan number baseline
    ok 9 - should accept the entry when a remote entry has a plan number baseline
      ---
      duration_ms: 0.0719
      type: 'test'
      ...
    # Subtest: should refuse the entry when a remote entry has a baseline command
    ok 10 - should refuse the entry when a remote entry has a baseline command
      ---
      duration_ms: 0.057611
      type: 'test'
      ...
    # Subtest: should allow a baseline command on a run entry when the same entry is not remote
    ok 11 - should allow a baseline command on a run entry when the same entry is not remote
      ---
      duration_ms: 0.071939
      type: 'test'
      ...
    # Subtest: should accept every good shape when number has one bound or a change limit with a baseline
    ok 12 - should accept every good shape when number has one bound or a change limit with a baseline
      ---
      duration_ms: 0.249751
      type: 'test'
      ...
    # Subtest: should refuse every broken shape when number is planned
    ok 13 - should refuse every broken shape when number is planned
      ---
      duration_ms: 0.554508
      type: 'test'
      ...
    # Subtest: should list every error at once when several rules break
    ok 14 - should list every error at once when several rules break
      ---
      duration_ms: 0.154133
      type: 'test'
      ...
    1..14
ok 8 - describe and lint the number
  ---
  duration_ms: 7.977477
  type: 'suite'
  ...
# Subtest: the before side of a perf entry
    # Subtest: should give the value when every before-side run prints the same number
    ok 1 - should give the value when every before-side run prints the same number
      ---
      duration_ms: 4.222156
      type: 'test'
      ...
    # Subtest: should name the values when the before-side counts differ
    ok 2 - should name the values when the before-side counts differ
      ---
      duration_ms: 2.277738
      type: 'test'
      ...
    # Subtest: should give an error when the before side has no value
    ok 3 - should give an error when the before side has no value
      ---
      duration_ms: 0.137975
      type: 'test'
      ...
    1..3
ok 9 - the before side of a perf entry
  ---
  duration_ms: 6.940045
  type: 'suite'
  ...
1..9
# tests 58
# suites 9
# pass 58
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 5944.713905
```

## Fuzz
<!-- verify: written by verify.mjs; sha256:d7d8a529f0ddbae7 -->
env: cloud (local shell)
run: node --test skills/verify/fuzz.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Fuzz
```
TAP version 13
# Subtest: should never throw and never accept a plan that misses an item when plans are random (Plan)
ok 1 - should never throw and never accept a plan that misses an item when plans are random (Plan)
  ---
  duration_ms: 17.92837
  type: 'test'
  ...
# Subtest: should pass a node --test run only when the output really holds the preset lines when output is random (Presets, Expect)
ok 2 - should pass a node --test run only when the output really holds the preset lines when output is random (Presets, Expect)
  ---
  duration_ms: 6.917238
  type: 'test'
  ...
# Subtest: should never pass when a text expect is not in the random output or the exit is wrong (Expect)
ok 3 - should never pass when a text expect is not in the random output or the exit is wrong (Expect)
  ---
  duration_ms: 3.338725
  type: 'test'
  ...
# Subtest: should keep every hand-written byte and leave each new section intact when files and outputs are random (Rerun)
ok 4 - should keep every hand-written byte and leave each new section intact when files and outputs are random (Rerun)
  ---
  duration_ms: 57.705781
  type: 'test'
  ...
# Subtest: MannWhitney
    # Subtest: should give a p in (0, 1] when samples are random
    ok 1 - should give a p in (0, 1] when samples are random
      ---
      duration_ms: 46.587333
      type: 'test'
      ...
    # Subtest: should give the brute-force p exactly when samples are small and full of ties
    ok 2 - should give the brute-force p exactly when samples are small and full of ties
      ---
      duration_ms: 16.769455
      type: 'test'
      ...
    1..2
ok 5 - MannWhitney
  ---
  duration_ms: 64.028896
  type: 'suite'
  ...
# Subtest: Claim
    # Subtest: should never throw and keep pass consistent with p when samples and claims are random
    ok 1 - should never throw and keep pass consistent with p when samples and claims are random
      ---
      duration_ms: 46.409822
      type: 'test'
      ...
    1..1
ok 6 - Claim
  ---
  duration_ms: 47.235424
  type: 'suite'
  ...
# Subtest: image seen (ADR 0027)
    # Subtest: should never throw and always refuse a bare word when the seen text is random or a decorated bare word
    ok 1 - should never throw and always refuse a bare word when the seen text is random or a decorated bare word
      ---
      duration_ms: 6.435045
      type: 'test'
      ...
    # Subtest: should always accept the text when it is one line of 20 or more characters, not the want and not a bare word
    ok 2 - should always accept the text when it is one line of 20 or more characters, not the want and not a bare word
      ---
      duration_ms: 8.739378
      type: 'test'
      ...
    # Subtest: should never throw on random ids, paths, wants and kinds when an image entry is checked
    ok 3 - should never throw on random ids, paths, wants and kinds when an image entry is checked
      ---
      duration_ms: 11.737503
      type: 'test'
      ...
    # Subtest: should never throw and match only an exact session, path and hash when read records are random
    ok 4 - should never throw and match only an exact session, path and hash when read records are random
      ---
      duration_ms: 1.191835
      type: 'test'
      ...
    # Subtest: should keep the hash intact and give the waiting section back when withSeen and withoutSeen round trip random sections
    ok 5 - should keep the hash intact and give the waiting section back when withSeen and withoutSeen round trip random sections
      ---
      duration_ms: 82.455151
      type: 'test'
      ...
    1..5
ok 7 - image seen (ADR 0027)
  ---
  duration_ms: 110.979737
  type: 'suite'
  ...
# Subtest: numeric expect fuzz
    # Subtest: should never throw and give a finite value or a not a number error when the captured text is random
    ok 1 - should never throw and give a finite value or a not a number error when the captured text is random
      ---
      duration_ms: 2.632963
      type: 'test'
      ...
    # Subtest: should never throw in plan or judge and never pass a value outside its bounds when number specs and outputs are random
    ok 2 - should never throw in plan or judge and never pass a value outside its bounds when number specs and outputs are random
      ---
      duration_ms: 117.187283
      type: 'test'
      ...
    1..2
ok 8 - numeric expect fuzz
  ---
  duration_ms: 120.071362
  type: 'suite'
  ...
1..8
# tests 14
# suites 4
# pass 14
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 554.206086
```

## Real
<!-- verify: written by verify.mjs; sha256:f0d193bd8c937b86 -->
env: cloud (local shell)
run: bash /mnt/project-files/verify-numeric-expect/realrun/run.sh skills/verify/verify.mjs
result: pass
expect: exit 0; text "wrong sizes fail 2 of 2, right sizes pass 2 of 2"
```
tee: /dev/stderr: No such device or address
== wrong sizes from the issue
{"ok":true,"errors":[],"plan":[{"id":"Kpi","env":"cloud","kind":"run","run":"node kpi.mjs 646418","number":{"from":"/total: ([\\d,]+)/","min":50000000,"max":60000000,"why":"three months at about 600k a day is about 55.8M"},"expectLine":"exit 0; text \"total:\"; number /total: ([\\d,]+)/ in [50,000,000, 60,000,000]; why: three months at about 600k a day is about 55.8M"},{"id":"Merge","env":"cloud","kind":"run","run":"node merge.mjs 587","number":{"from":"/nodes: ([\\d,]+)/","baseline":{"run":"node merge.mjs 6348"},"dropMaxPercent":5,"why":"the merge keeps every source node; the source has about 6,348"},"expectLine":"exit 0; text \"nodes:\"; number /nodes: ([\\d,]+)/; drop <= 5% vs baseline of node merge.mjs 6348; why: the merge keeps every source node; the source has about 6,348"}],"needsAsk":[]}
{"ok":false,"errors":[],"ran":["Kpi","Merge"],"passed":[],"failed":[{"id":"Kpi","why":["number 646,418 is outside [50,000,000, 60,000,000]"]},{"id":"Merge","why":["number 587 is 90.75% below baseline 6,348 (drop limit 5%)"]}],"waiting":[],"needsSeen":[],"verifyFile":"/tmp/tmp.pNctTuXXNX/repo/docs/verify/sizes.md"}
## Kpi
run: node kpi.mjs 646418
result: fail
expect: exit 0; text "total:"; number /total: ([\d,]+)/ in [50,000,000, 60,000,000]; why: three months at about 600k a day is about 55.8M
why: number 646,418 is outside [50,000,000, 60,000,000]
number: 646,418
## Merge
run: node merge.mjs 587
result: fail
expect: exit 0; text "nodes:"; number /nodes: ([\d,]+)/; drop <= 5% vs baseline of node merge.mjs 6348; why: the merge keeps every source node; the source has about 6,348
why: number 587 is 90.75% below baseline 6,348 (drop limit 5%)
number: 587; baseline 6,348; change -90.75%
baseline: try 1 6,348
== right sizes
{"ok":true,"errors":[],"plan":[{"id":"Kpi","env":"cloud","kind":"run","run":"node kpi.mjs 55800000","number":{"from":"/total: ([\\d,]+)/","min":50000000,"max":60000000,"why":"three months at about 600k a day is about 55.8M"},"expectLine":"exit 0; text \"total:\"; number /total: ([\\d,]+)/ in [50,000,000, 60,000,000]; why: three months at about 600k a day is about 55.8M"},{"id":"Merge","env":"cloud","kind":"run","run":"node merge.mjs 6348","number":{"from":"/nodes: ([\\d,]+)/","baseline":{"run":"node merge.mjs 6348"},"dropMaxPercent":5,"why":"the merge keeps every source node; the source has about 6,348"},"expectLine":"exit 0; text \"nodes:\"; number /nodes: ([\\d,]+)/; drop <= 5% vs baseline of node merge.mjs 6348; why: the merge keeps every source node; the source has about 6,348"}],"needsAsk":[]}
{"ok":true,"errors":[],"ran":["Kpi","Merge"],"passed":["Kpi","Merge"],"failed":[],"waiting":[],"needsSeen":[],"verifyFile":"/tmp/tmp.pNctTuXXNX/repo/docs/verify/sizes.md"}
## Kpi
run: node kpi.mjs 55800000
result: pass
expect: exit 0; text "total:"; number /total: ([\d,]+)/ in [50,000,000, 60,000,000]; why: three months at about 600k a day is about 55.8M
number: 55,800,000
## Merge
run: node merge.mjs 6348
result: pass
expect: exit 0; text "nodes:"; number /nodes: ([\d,]+)/; drop <= 5% vs baseline of node merge.mjs 6348; why: the merge keeps every source node; the source has about 6,348
number: 6,348; baseline 6,348; change 0%
baseline: try 1 6,348
verdict: pass (wrong sizes fail 2 of 2, right sizes pass 2 of 2)
```

## Ci
<!-- verify: written by verify.mjs; sha256:97dc4cebe4d10b6e -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/5b225df57195f98c4cb7545d6884923eb7e5d78c/check-runs (check "node 24 on macos-latest")
result: pass
expect: exit 0
```
name: node 24 on macos-latest
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/50984545335/job/157400338898
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:a3f94e4bc53b0a27 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| plan entries that can fail on a number out of range | 0 (not possible) | possible with a numeric expect | Field, Bounds | met |
| plan entries that can fail on a drop against a baseline | 0 (not possible) | possible with dropMaxPercent | Baseline, Change | met |
| existing plans that change result | - | 0 | Compat | met |
| issue cases rebuilt as fixtures that fail | 0 of 2 | 2 of 2 | Cases, Real | met |
