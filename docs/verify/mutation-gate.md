# Verify: mutation-gate (ADR 0011)

## Score
<!-- verify: written by verify.mjs; sha256:1f9db8a962bf518a -->
env: cloud (local shell)
run: node --test skills/mutation/score.test.mjs skills/paired-agent-tdd/tdd.mutation.gates.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Score
```
TAP version 13
# Subtest: should give 100 and pass when every counted mutant is killed or timed out (Score happy)
ok 1 - should give 100 and pass when every counted mutant is killed or timed out (Score happy)
  ---
  duration_ms: 7.127095
  type: 'test'
  ...
# Subtest: should fail at min 100 and pass at min 50 when one of two mutants survives (Score fail)
ok 2 - should fail at min 100 and pass at min 50 when one of two mutants survives (Score fail)
  ---
  duration_ms: 0.189503
  type: 'test'
  ...
# Subtest: should give value null and pass false when no mutant is counted (Score edge)
ok 3 - should give value null and pass false when no mutant is counted (Score edge)
  ---
  duration_ms: 0.118954
  type: 'test'
  ...
# Subtest: should count skipped, inconclusive and unverifiable as not killed when they are in the list (Score)
ok 4 - should count skipped, inconclusive and unverifiable as not killed when they are in the list (Score)
  ---
  duration_ms: 0.073604
  type: 'test'
  ...
# Subtest: should take equivalent mutants out of the score when some survivors are marked equivalent (Score)
ok 5 - should take equivalent mutants out of the score when some survivors are marked equivalent (Score)
  ---
  duration_ms: 0.546661
  type: 'test'
  ...
# Subtest: should not round the value when the fraction is not whole (Score)
ok 6 - should not round the value when the fraction is not whole (Score)
  ---
  duration_ms: 0.128419
  type: 'test'
  ...
# Subtest: should use min 100 when no min is given (Score)
ok 7 - should use min 100 when no min is given (Score)
  ---
  duration_ms: 0.108295
  type: 'test'
  ...
# Subtest: should throw when min is outside 0-100 or not a number (Score)
ok 8 - should throw when min is outside 0-100 or not a number (Score)
  ---
  duration_ms: 0.332217
  type: 'test'
  ...
# Subtest: should agree with an independent oracle when it scores random mutant lists (Score fuzz)
ok 9 - should agree with an independent oracle when it scores random mutant lists (Score fuzz)
  ---
  duration_ms: 22.562555
  type: 'test'
  ...
# Subtest: should pass green when the score reaches PTDD_MUTATION_SCORE_MIN and the mutants not killed are inconclusive (Score happy)
ok 10 - should pass green when the score reaches PTDD_MUTATION_SCORE_MIN and the mutants not killed are inconclusive (Score happy)
  ---
  duration_ms: 489.488337
  type: 'test'
  ...
# Subtest: should fail green at the default min 100 when half the mutants are inconclusive (Score fail)
ok 11 - should fail green at the default min 100 when half the mutants are inconclusive (Score fail)
  ---
  duration_ms: 483.705268
  type: 'test'
  ...
# Subtest: should fail green on a surviving mutant whatever the min when PTDD_MUTATION_SCORE_MIN is 0 or 50 (Score fail)
ok 12 - should fail green on a surviving mutant whatever the min when PTDD_MUTATION_SCORE_MIN is 0 or 50 (Score fail)
  ---
  duration_ms: 1325.368198
  type: 'test'
  ...
# Subtest: should fail green when a mutant survives and PTDD_MUTATION_SCORE_MIN is unset, the default 100 (Score fail)
ok 13 - should fail green when a mutant survives and PTDD_MUTATION_SCORE_MIN is unset, the default 100 (Score fail)
  ---
  duration_ms: 798.42771
  type: 'test'
  ...
# Subtest: should fail green when every mutant is inconclusive, since inconclusive counts as not killed (Score fail)
ok 14 - should fail green when every mutant is inconclusive, since inconclusive counts as not killed (Score fail)
  ---
  duration_ms: 776.275421
  type: 'test'
  ...
# Subtest: should fail green when the mutation budget skips every mutant, since skipped counts as not killed (Score fail)
ok 15 - should fail green when the mutation budget skips every mutant, since skipped counts as not killed (Score fail)
  ---
  duration_ms: 653.218526
  type: 'test'
  ...
# Subtest: should pass green at score 0 when PTDD_MUTATION_SCORE_MIN is 0 and fail it at 51 when the score is 50 (Score edge)
ok 16 - should pass green at score 0 when PTDD_MUTATION_SCORE_MIN is 0 and fail it at 51 when the score is 50 (Score edge)
  ---
  duration_ms: 1808.425944
  type: 'test'
  ...
# Subtest: should pass green when the plan accepts a code file with no mutant by a user answer id (NoMutants happy)
ok 17 - should pass green when the plan accepts a code file with no mutant by a user answer id (NoMutants happy)
  ---
  duration_ms: 292.939189
  type: 'test'
  ...
# Subtest: should fail green and name the file when a changed shell file gets 0 mutants and the plan accepts nothing (NoMutants fail)
ok 18 - should fail green and name the file when a changed shell file gets 0 mutants and the plan accepts nothing (NoMutants fail)
  ---
  duration_ms: 398.051536
  type: 'test'
  ...
# Subtest: should keep data and config files exempt and skip the check at min 0 when a changed file gets 0 mutants (NoMutants edge)
ok 19 - should keep data and config files exempt and skip the check at min 0 when a changed file gets 0 mutants (NoMutants edge)
  ---
  duration_ms: 666.3681
  type: 'test'
  ...
# Subtest: should keep a config file exempt when it gets 0 mutants, and still fail when the accept names another file (NoMutants edge)
ok 20 - should keep a config file exempt when it gets 0 mutants, and still fail when the accept names another file (NoMutants edge)
  ---
  duration_ms: 647.15393
  type: 'test'
  ...
# Subtest: should kill a mutant with an existing test that imports the changed source when green runs the A21 test set (TestSelect happy)
ok 21 - should kill a mutant with an existing test that imports the changed source when green runs the A21 test set (TestSelect happy)
  ---
  duration_ms: 842.887617
  type: 'test'
  ...
# Subtest: should leave a mutant alive when no existing test reaches the changed source (TestSelect fail)
ok 22 - should leave a mutant alive when no existing test reaches the changed source (TestSelect fail)
  ---
  duration_ms: 590.977473
  type: 'test'
  ...
# Subtest: should use an existing test when it reaches the changed source only through another module (TestSelect edge)
ok 23 - should use an existing test when it reaches the changed source only through another module (TestSelect edge)
  ---
  duration_ms: 814.177457
  type: 'test'
  ...
1..23
# tests 23
# suites 0
# pass 23
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 10796.582603
```

## WorkflowGate
<!-- verify: written by verify.mjs; sha256:b4c4cc6b4c566ffa -->
env: cloud (local shell)
run: node skills/dev-workflow/workflow.mjs status && node --test skills/dev-workflow/workflow.mutation.test.mjs skills/dev-workflow/workflow.mutation.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with WorkflowGate; regex /"ok":true,"run":/
```
--- 1/3 WORKFLOW_MUTATION_CHECK_ENABLED unset (default true): exit 0 ---
{"ok":true,"run":"/root/.cache/dev-workflow/skills-d9f431e686d5/mutation-gate","slug":"mutation-gate","step":"tdd","index":4,"resumed":false,"needs":["PR body: missing section \"Why\" (Thai: \"ทำไม (Why)\") (dod.mjs render --pr writes the 4 sections; WORKFLOW_PR_WHY_CHECK_ENABLED=false turns this check off)","PR body: missing section \"Expected outcome\" (Thai: \"ผลที่คาดหวัง (Expected outcome)\") (dod.mjs render --pr writes the 4 sections; WORKFLOW_PR_WHY_CHECK_ENABLED=false turns this check off)","PR body: missing section \"If we do nothing\" (Thai: \"ถ้าไม่ทำจะเสียอะไร (If we do nothing)\") (dod.mjs render --pr writes the 4 sections; WORKFLOW_PR_WHY_CHECK_ENABLED=false turns this check off)","PR body: missing section \"How we know\" (Thai: \"รู้ได้อย่างไรว่าสำเร็จ (How we know)\") (dod.mjs render --pr writes the 4 sections; WORKFLOW_PR_WHY_CHECK_ENABLED=false turns this check off)"],"evidence":{"facts":true,"measure":true,"dod":false,"board":true,"choice":"D","adr":true,"pr":"https://github.com/PNNutkung/skills/pull/47","verify":false,"verifyWarnings":[],"retro":false}}
TAP version 13
# Subtest: should block next from tdd on a survivor and pass once the tests kill it when the flags are unset (flags: defaults) (WorkflowGate happy, WorkflowGate fail, WorkflowRun
... [cut: the output was 8613 chars; the first and last 1283 are kept] ...
 test that imports the changed source when that test did not change (TestSelect happy)
ok 21 - should run an existing test that imports the changed source when that test did not change (TestSelect happy)
  ---
  duration_ms: 480.273648
  type: 'test'
  ...
# Subtest: should run an existing test that reaches the changed source when it imports it through another module (TestSelect edge)
ok 22 - should run an existing test that reaches the changed source when it imports it through another module (TestSelect edge)
  ---
  duration_ms: 413.894592
  type: 'test'
  ...
# Subtest: should leave out existing tests that do not reach a changed source and refuse when the reaching one misses a mutant (TestSelect fail)
ok 23 - should leave out existing tests that do not reach a changed source and refuse when the reaching one misses a mutant (TestSelect fail)
  ---
  duration_ms: 428.728587
  type: 'test'
  ...
# Subtest: should exit 2 naming the fix when a mutation flag value is not valid on any command (Flags fail)
ok 24 - should exit 2 naming the fix when a mutation flag value is not valid on any command (Flags fail)
  ---
  duration_ms: 91.055055
  type: 'test'
  ...
1..24
# tests 24
# suites 0
# pass 24
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 10748.700335
--- 2/3 WORKFLOW_MUTATION_CHECK_ENABLED=false: exit 0 ---
{"ok":true,"run":"/root/.cache/dev-workflow/skills-d9f431e686d5/mutation-gate","slug":"mutation-gate","step":"tdd","index":4,"resumed":false,"needs":["PR body: missing section \"Why\" (Thai: \"ทำไม (Why)\") (dod.mjs render --pr writes the 4 sections; WORKFLOW_PR_WHY_CHECK_ENABLED=false turns this check off)","PR body: missing section \"Expected outcome\" (Thai: \"ผลที่คาดหวัง (Expected outcome)\") (dod.mjs render --pr writes the 4 sections; WORKFLOW_PR_WHY_CHECK_ENABLED=false turns this check off)","PR body: missing section \"If we do nothing\" (Thai: \"ถ้าไม่ทำจะเสียอะไร (If we do nothing)\") (dod.mjs render --pr writes the 4 sections; WORKFLOW_PR_WHY_CHECK_ENABLED=false turns this check off)","PR body: missing section \"How we know\" (Thai: \"รู้ได้อย่างไรว่าสำเร็จ (How we know)\") (dod.mjs render --pr writes the 4 sections; WORKFLOW_PR_WHY_CHECK_ENABLED=false turns this check off)"],"evidence":{"facts":true,"measure":true,"dod":false,"board":true,"choice":"D","adr":true,"pr":"https://github.com/PNNutkung/skills/pull/47","verify":false,"verifyWarnings":[],"retro":false}}
TAP version 13
# Subtest: should block next from tdd on a survivor and pass once the tests kill it when the flags are unset (flags: defaults) (WorkflowGate happy, WorkflowGate fail, WorkflowRun
... [cut: the output was 8610 chars; the first and last 1283 are kept] ...
g test that imports the changed source when that test did not change (TestSelect happy)
ok 21 - should run an existing test that imports the changed source when that test did not change (TestSelect happy)
  ---
  duration_ms: 491.360318
  type: 'test'
  ...
# Subtest: should run an existing test that reaches the changed source when it imports it through another module (TestSelect edge)
ok 22 - should run an existing test that reaches the changed source when it imports it through another module (TestSelect edge)
  ---
  duration_ms: 441.71624
  type: 'test'
  ...
# Subtest: should leave out existing tests that do not reach a changed source and refuse when the reaching one misses a mutant (TestSelect fail)
ok 23 - should leave out existing tests that do not reach a changed source and refuse when the reaching one misses a mutant (TestSelect fail)
  ---
  duration_ms: 365.334518
  type: 'test'
  ...
# Subtest: should exit 2 naming the fix when a mutation flag value is not valid on any command (Flags fail)
ok 24 - should exit 2 naming the fix when a mutation flag value is not valid on any command (Flags fail)
  ---
  duration_ms: 56.433423
  type: 'test'
  ...
1..24
# tests 24
# suites 0
# pass 24
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 11452.424895
--- 3/3 WORKFLOW_MUTATION_CHECK_ENABLED=maybe (invalid): exit 2 ---
{"ok":false,"errors":["WORKFLOW_MUTATION_CHECK_ENABLED=maybe is not valid: use true or false"]}
```

## WorkflowRuns
<!-- verify: written by verify.mjs; sha256:7eaf19da3ecae607 -->
env: cloud (local shell)
run: node --test skills/dev-workflow/workflow.mutation.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with WorkflowRuns
```
TAP version 13
# Subtest: should move tdd to verify and write RUN/mutation.json when every mutant is killed (WorkflowGate happy, WorkflowRuns happy)
ok 1 - should move tdd to verify and write RUN/mutation.json when every mutant is killed (WorkflowGate happy, WorkflowRuns happy)
  ---
  duration_ms: 380.518457
  type: 'test'
  ...
# Subtest: should refuse tdd to verify and list each survivor when a mutant survives (WorkflowGate fail, WorkflowRuns fail)
ok 2 - should refuse tdd to verify and list each survivor when a mutant survives (WorkflowGate fail, WorkflowRuns fail)
  ---
  duration_ms: 333.453553
  type: 'test'
  ...
# Subtest: should keep the test command in the run and reuse it when a later next has no --test-cmd (WorkflowRuns happy)
ok 3 - should keep the test command in the run and reuse it when a later next has no --test-cmd (WorkflowRuns happy)
  ---
  duration_ms: 994.729985
  type: 'test'
  ...
# Subtest: should refuse and name --test-cmd when the first next from tdd gives no test command (WorkflowRuns fail)
ok 4 - should refuse and name --test-cmd when the first next from tdd gives no test command (WorkflowRuns fail)
  ---
  duration_ms: 123.14453
  type: 'test'
  ...
# Subtest: should exit 2 naming {file} when the test command has no {file} placeholder (WorkflowRuns edge)
ok 5 - should exit 2 naming {file} when the test command has no {file} placeholder (WorkflowRuns edge)
  ---
  duration_ms: 68.105774
  type: 'test'
  ...
# Subtest: should ignore a mutation.json the agent wrote and refuse a score option when an agent tries to supply the score (WorkflowRuns edge)
ok 6 - should ignore a mutation.json the agent wrote and refuse a score option when an agent tries to supply the score (WorkflowRuns edge)
  ---
  duration_ms: 458.64747
  type: 'test'
  ...
# Subtest: should refuse a surviving mutant whatever WORKFLOW_MUTATION_SCORE_MIN says when it is 0 or 50 (WorkflowGate edge, Flags)
ok 7 - should refuse a surviving mutant whatever WORKFLOW_MUTATION_SCORE_MIN says when it is 0 or 50 (WorkflowGate edge, Flags)
  ---
  duration_ms: 1131.757648
  type: 'test'
  ...
# Subtest: should let WORKFLOW_MUTATION_SCORE_MIN decide when no mutant survives but none is killed (WorkflowGate edge, Flags)
ok 8 - should let WORKFLOW_MUTATION_SCORE_MIN decide when no mutant survives but none is killed (WorkflowGate edge, Flags)
  ---
  duration_ms: 772.627965
  type: 'test'
  ...
# Subtest: should move tdd to verify with no mutation run and no --test-cmd when WORKFLOW_MUTATION_CHECK_ENABLED is false (WorkflowGate edge, Flags)
ok 9 - should move tdd to verify with no mutation run and no --test-cmd when WORKFLOW_MUTATION_CHECK_ENABLED is false (WorkflowGate edge, Flags)
  ---
  duration_ms: 74.364566
  type: 'test'
  ...
# Subtest: should still need the pull request when every mutant is killed (WorkflowGate edge)
ok 10 - should still need the pull request when every mutant is killed (WorkflowGate edge)
  ---
  duration_ms: 421.783657
  type: 'test'
  ...
# Subtest: should move tdd to verify when the branch changes no source file (WorkflowGate edge)
ok 11 - should move tdd to verify when the branch changes no source file (WorkflowGate edge)
  ---
  duration_ms: 82.813274
  type: 'test'
  ...
# Subtest: should mutate only the changed lines since the merge base when main moved on after the branch (WorkflowRuns edge)
ok 12 - should mutate only the changed lines since the merge base when main moved on after the branch (WorkflowRuns edge)
  ---
  duration_ms: 613.251905
  type: 'test'
  ...
# Subtest: should pass when the run folder marks every survivor equivalent in RUN/mutation-equivalent.json (WorkflowGate happy)
ok 13 - should pass when the run folder marks every survivor equivalent in RUN/mutation-equivalent.json (WorkflowGate happy)
  ---
  duration_ms: 760.940155
  type: 'test'
  ...
# Subtest: should read the paired-agent-tdd run equivalent file when next names that run with --ptdd-run (WorkflowGate happy)
ok 14 - should read the paired-agent-tdd run equivalent file when next names that run with --ptdd-run (WorkflowGate happy)
  ---
  duration_ms: 771.49687
  type: 'test'
  ...
# Subtest: should fall back to RUN/mutation-equivalent.json when the named paired-agent-tdd run has no equivalent file (WorkflowGate edge)
ok 15 - should fall back to RUN/mutation-equivalent.json when the named paired-agent-tdd run has no equivalent file (WorkflowGate edge)
  ---
  duration_ms: 829.512818
  type: 'test'
  ...
# Subtest: should still refuse when the equivalent marks name other mutants than the survivors (WorkflowGate fail)
ok 16 - should still refuse when the equivalent marks name other mutants than the survivors (WorkflowGate fail)
  ---
  duration_ms: 872.222603
  type: 'test'
  ...
# Subtest: should run an existing test that imports the changed source when that test did not change (TestSelect happy)
ok 17 - should run an existing test that imports the changed source when that test did not change (TestSelect happy)
  ---
  duration_ms: 571.059469
  type: 'test'
  ...
# Subtest: should run an existing test that reaches the changed source when it imports it through another module (TestSelect edge)
ok 18 - should run an existing test that reaches the changed source when it imports it through another module (TestSelect edge)
  ---
  duration_ms: 472.884105
  type: 'test'
  ...
# Subtest: should leave out existing tests that do not reach a changed source and refuse when the reaching one misses a mutant (TestSelect fail)
ok 19 - should leave out existing tests that do not reach a changed source and refuse when the reaching one misses a mutant (TestSelect fail)
  ---
  duration_ms: 433.776202
  type: 'test'
  ...
# Subtest: should exit 2 naming the fix when a mutation flag value is not valid on any command (Flags fail)
ok 20 - should exit 2 naming the fix when a mutation flag value is not valid on any command (Flags fail)
  ---
  duration_ms: 56.335307
  type: 'test'
  ...
1..20
# tests 20
# suites 0
# pass 20
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 10299.350661
```

## TestSelect
<!-- verify: written by verify.mjs; sha256:cb18ea879e89d374 -->
env: cloud (local shell)
run: node --test skills/mutation/select.test.mjs skills/paired-agent-tdd/tdd.mutation.gates.test.mjs skills/dev-workflow/workflow.mutation.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with TestSelect
```
TAP version 13
# Subtest: should move tdd to verify and write RUN/mutation.json when every mutant is killed (WorkflowGate happy, WorkflowRuns happy)
ok 1 - should move tdd to verify and write RUN/mutation.json when every mutant is killed (WorkflowGate happy, WorkflowRuns happy)
  ---
  duration_ms: 435.346764
  type: 'test'
  ...
# Subtest: should refuse tdd to verify and list each survivor when a mutant survives (WorkflowGate fail, WorkflowRuns fail)
ok 2 - should refuse tdd to verify and list each survivor when a mutant survives (WorkflowGate fail, WorkflowRuns fail)
  ---
  duration_ms: 410.706328
  type: 'test'
  ...
# Subtest: should keep the test command in the run and reuse it when a later next has no --test-cmd (WorkflowRuns happy)
ok 3 - should keep the test command in the run and reuse it when a later next has no --test-cmd (WorkflowRuns happy)
  ---
  duration_ms: 1260.425899
  type: 'test'
  ...
# Subtest: should refuse and name --test-cmd when the first next from tdd gives no test command (WorkflowRuns fail)
ok 4 - should refuse and name --test-cmd when the first next from tdd gives no test command (WorkflowRuns fail)
  ---
  duration_ms: 116.289323
  type: 'test'
  ...
# Subtest: should exit 2 naming {file} when the test command has no {file} placeholder (WorkflowRuns edge)
ok 5 - should exit 2 naming {file} when the test command has no {file} placeholder (WorkflowRuns edge)
  ---
  duration_ms: 127.705462
  type: 'test'
  ...
# Subtest: should ignore a mutation.json the agent wrote and refuse a score option when an agent tries to supply the score (WorkflowRuns edge)
ok 6 - should ignore a mutation.json the agent wrote and refuse a score option when an agent tries to supply the score (WorkflowRuns edge)
  ---
  duration_ms: 647.884914
  type: 'test'
  ...
# Subtest: should refuse a surviving mutant whatever WORKFLOW_MUTATION_SCORE_MIN says when it is 0 or 50 (WorkflowGate edge, Flags)
ok 7 - should refuse a surviving mutant whatever WORKFLOW_MUTATION_SCORE_MIN says when it is 0 or 50 (WorkflowGate edge, Flags)
  ---
  duration_ms: 1133.127309
  type: 'test'
  ...
# Subtest: should let WORKFLOW_MUTATION_SCORE_MIN decide when no mutant survives but none is killed (WorkflowGate edge, Flags)
ok 8 - should let WORKFLOW_MUTATION_SCORE_MIN decide when no mutant survives but none is killed (WorkflowGate edge, Flags)
  ---
  duration_ms: 1118.794431
  type: 'test'
  ...
# Subtest: should move tdd to verify with no mutation run and no --test-cmd when WORKFLOW_MUTATION_CHECK_ENABLED is false (WorkflowGate edge, Flags)
ok 9 - should move tdd to verify with no mutation run and no --test-cmd when WORKFLOW_MUTATION_CHECK_ENABLED is false (WorkflowGate edge, Flags)
  ---
  duration_ms: 148.191426
  type: 'test'
  ...
# Subtest: should still need the pull request when every mutant is killed (WorkflowGate edge)
ok 10 - should still need the pull request when every mutant is killed (WorkflowGate edge)
  ---
  duration_ms: 482.511543
  type: 'test'
  ...
# Subtest: should move tdd to verify when the branch changes no source file (WorkflowGate edge)
ok 11 - should move tdd to verify when the branch changes no source file (WorkflowGate edge)
  ---
  duration_ms: 103.853347
  type: 'test'
  ...
# Subtest: should mutate only the changed lines since the merge base when main moved on after the branch (WorkflowRuns edge)
ok 12 - should mutate only the changed lines since the merge base when main moved on after the branch (WorkflowRuns edge)
  ---
  duration_ms: 557.291049
  type: 'test'
  ...
# Subtest: should pass when the run folder marks every survivor equivalent in RUN/mutation-equivalent.json (WorkflowGate happy)
ok 13 - should pass when the run folder marks every survivor equivalent in RUN/mutation-equivalent.json (WorkflowGate happy)
  ---
  duration_ms: 1011.115616
  type: 'test'
  ...
# Subtest: should read the paired-agent-tdd run equivalent file when next names that run with --ptdd-run (WorkflowGate happy)
ok 14 - should read th
... [cut: the output was 14627 chars; the first and last 4000 are kept] ...
happy)
  ---
  duration_ms: 578.659842
  type: 'test'
  ...
# Subtest: should fail green at the default min 100 when half the mutants are inconclusive (Score fail)
ok 37 - should fail green at the default min 100 when half the mutants are inconclusive (Score fail)
  ---
  duration_ms: 659.953288
  type: 'test'
  ...
# Subtest: should fail green on a surviving mutant whatever the min when PTDD_MUTATION_SCORE_MIN is 0 or 50 (Score fail)
ok 38 - should fail green on a surviving mutant whatever the min when PTDD_MUTATION_SCORE_MIN is 0 or 50 (Score fail)
  ---
  duration_ms: 1672.325951
  type: 'test'
  ...
# Subtest: should fail green when a mutant survives and PTDD_MUTATION_SCORE_MIN is unset, the default 100 (Score fail)
ok 39 - should fail green when a mutant survives and PTDD_MUTATION_SCORE_MIN is unset, the default 100 (Score fail)
  ---
  duration_ms: 917.200456
  type: 'test'
  ...
# Subtest: should fail green when every mutant is inconclusive, since inconclusive counts as not killed (Score fail)
ok 40 - should fail green when every mutant is inconclusive, since inconclusive counts as not killed (Score fail)
  ---
  duration_ms: 895.314922
  type: 'test'
  ...
# Subtest: should fail green when the mutation budget skips every mutant, since skipped counts as not killed (Score fail)
ok 41 - should fail green when the mutation budget skips every mutant, since skipped counts as not killed (Score fail)
  ---
  duration_ms: 732.48308
  type: 'test'
  ...
# Subtest: should pass green at score 0 when PTDD_MUTATION_SCORE_MIN is 0 and fail it at 51 when the score is 50 (Score edge)
ok 42 - should pass green at score 0 when PTDD_MUTATION_SCORE_MIN is 0 and fail it at 51 when the score is 50 (Score edge)
  ---
  duration_ms: 2180.484061
  type: 'test'
  ...
# Subtest: should pass green when the plan accepts a code file with no mutant by a user answer id (NoMutants happy)
ok 43 - should pass green when the plan accepts a code file with no mutant by a user answer id (NoMutants happy)
  ---
  duration_ms: 421.719354
  type: 'test'
  ...
# Subtest: should fail green and name the file when a changed shell file gets 0 mutants and the plan accepts nothing (NoMutants fail)
ok 44 - should fail green and name the file when a changed shell file gets 0 mutants and the plan accepts nothing (NoMutants fail)
  ---
  duration_ms: 358.240626
  type: 'test'
  ...
# Subtest: should keep data and config files exempt and skip the check at min 0 when a changed file gets 0 mutants (NoMutants edge)
ok 45 - should keep data and config files exempt and skip the check at min 0 when a changed file gets 0 mutants (NoMutants edge)
  ---
  duration_ms: 899.960143
  type: 'test'
  ...
# Subtest: should keep a config file exempt when it gets 0 mutants, and still fail when the accept names another file (NoMutants edge)
ok 46 - should keep a config file exempt when it gets 0 mutants, and still fail when the accept names another file (NoMutants edge)
  ---
  duration_ms: 858.653159
  type: 'test'
  ...
# Subtest: should kill a mutant with an existing test that imports the changed source when green runs the A21 test set (TestSelect happy)
ok 47 - should kill a mutant with an existing test that imports the changed source when green runs the A21 test set (TestSelect happy)
  ---
  duration_ms: 962.364426
  type: 'test'
  ...
# Subtest: should leave a mutant alive when no existing test reaches the changed source (TestSelect fail)
ok 48 - should leave a mutant alive when no existing test reaches the changed source (TestSelect fail)
  ---
  duration_ms: 735.033122
  type: 'test'
  ...
# Subtest: should use an existing test when it reaches the changed source only through another module (TestSelect edge)
ok 49 - should use an existing test when it reaches the changed source only through another module (TestSelect edge)
  ---
  duration_ms: 583.274335
  type: 'test'
  ...
1..49
# tests 49
# suites 0
# pass 49
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 12588.377279
```

## OffByAnswer
<!-- verify: written by verify.mjs; sha256:ceb058e4d46b0292 -->
env: cloud (local shell)
run: node --test skills/paired-agent-tdd/tdd.mutation.plan.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with OffByAnswer
```
TAP version 13
# Subtest: should accept every valid value of the three mutation flags when plan reads them (Flags happy)
ok 1 - should accept every valid value of the three mutation flags when plan reads them (Flags happy)
  ---
  duration_ms: 410.629634
  type: 'test'
  ...
# Subtest: should stop plan with exit 2 and name the fix when a mutation flag value is not valid (Flags fail)
ok 2 - should stop plan with exit 2 and name the fix when a mutation flag value is not valid (Flags fail)
  ---
  duration_ms: 144.977906
  type: 'test'
  ...
# Subtest: should read an empty value as the default and ignore case and spaces when a mutation flag is set (Flags edge)
ok 3 - should read an empty value as the default and ignore case and spaces when a mutation flag is set (Flags edge)
  ---
  duration_ms: 503.099403
  type: 'test'
  ...
# Subtest: should turn the test writer on by default when PTDD_TEST_WRITER_ENABLED is unset, so a fast plan needs the ADR Interface (Flags edge)
ok 4 - should turn the test writer on by default when PTDD_TEST_WRITER_ENABLED is unset, so a fast plan needs the ADR Interface (Flags edge)
  ---
  duration_ms: 170.26401
  type: 'test'
  ...
# Subtest: should accept mutation.off and skip the mutants when it holds a user answer id string (OffByAnswer happy)
ok 5 - should accept mutation.off and skip the mutants when it holds a user answer id string (OffByAnswer happy)
  ---
  duration_ms: 389.168534
  type: 'test'
  ...
# Subtest: should stop plan with exit 2 and the answer-id form when mutation.off is true (OffByAnswer fail)
ok 6 - should stop plan with exit 2 and the answer-id form when mutation.off is true (OffByAnswer fail)
  ---
  duration_ms: 6.401702
  type: 'test'
  ...
# Subtest: should stop plan when mutation.off is a value that is not an answer id string (OffByAnswer edge)
ok 7 - should stop plan when mutation.off is a value that is not an answer id string (OffByAnswer edge)
  ---
  duration_ms: 95.658923
  type: 'test'
  ...
# Subtest: should plan a fast run with the test writer on when the ADR has an Interface section (Interface happy)
ok 8 - should plan a fast run with the test writer on when the ADR has an Interface section (Interface happy)
  ---
  duration_ms: 87.686979
  type: 'test'
  ...
# Subtest: should stop plan naming the Interface section when the test writer is on and the ADR has none (Interface fail)
ok 9 - should stop plan naming the Interface section when the test writer is on and the ADR has none (Interface fail)
  ---
  duration_ms: 46.144617
  type: 'test'
  ...
# Subtest: should plan without an Interface section when the test writer is off (Interface edge)
ok 10 - should plan without an Interface section when the test writer is off (Interface edge)
  ---
  duration_ms: 79.020193
  type: 'test'
  ...
# Subtest: should stop a fast plan with an inline dod[] and name both fixes when the test writer is on (Interface fail)
ok 11 - should stop a fast plan with an inline dod[] and name both fixes when the test writer is on (Interface fail)
  ---
  duration_ms: 43.220609
  type: 'test'
  ...
# Subtest: should stop plan when the ADR has an Interface heading with no text under it (Interface edge)
ok 12 - should stop plan when the ADR has an Interface heading with no text under it (Interface edge)
  ---
  duration_ms: 83.347606
  type: 'test'
  ...
# Subtest: should never stop a paired plan for the Interface when the test writer is on (Interface edge)
ok 13 - should never stop a paired plan for the Interface when the test writer is on (Interface edge)
  ---
  duration_ms: 75.690279
  type: 'test'
  ...
1..13
# tests 13
# suites 0
# pass 13
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 2249.567387
```

## NoMutants
<!-- verify: written by verify.mjs; sha256:60c2b901ec3ab29c -->
env: cloud (local shell)
run: node --test skills/paired-agent-tdd/tdd.mutation.gates.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with NoMutants
```
TAP version 13
# Subtest: should pass green when the score reaches PTDD_MUTATION_SCORE_MIN and the mutants not killed are inconclusive (Score happy)
ok 1 - should pass green when the score reaches PTDD_MUTATION_SCORE_MIN and the mutants not killed are inconclusive (Score happy)
  ---
  duration_ms: 692.127995
  type: 'test'
  ...
# Subtest: should fail green at the default min 100 when half the mutants are inconclusive (Score fail)
ok 2 - should fail green at the default min 100 when half the mutants are inconclusive (Score fail)
  ---
  duration_ms: 498.229559
  type: 'test'
  ...
# Subtest: should fail green on a surviving mutant whatever the min when PTDD_MUTATION_SCORE_MIN is 0 or 50 (Score fail)
ok 3 - should fail green on a surviving mutant whatever the min when PTDD_MUTATION_SCORE_MIN is 0 or 50 (Score fail)
  ---
  duration_ms: 966.86797
  type: 'test'
  ...
# Subtest: should fail green when a mutant survives and PTDD_MUTATION_SCORE_MIN is unset, the default 100 (Score fail)
ok 4 - should fail green when a mutant survives and PTDD_MUTATION_SCORE_MIN is unset, the default 100 (Score fail)
  ---
  duration_ms: 932.097752
  type: 'test'
  ...
# Subtest: should fail green when every mutant is inconclusive, since inconclusive counts as not killed (Score fail)
ok 5 - should fail green when every mutant is inconclusive, since inconclusive counts as not killed (Score fail)
  ---
  duration_ms: 782.002233
  type: 'test'
  ...
# Subtest: should fail green when the mutation budget skips every mutant, since skipped counts as not killed (Score fail)
ok 6 - should fail green when the mutation budget skips every mutant, since skipped counts as not killed (Score fail)
  ---
  duration_ms: 741.057959
  type: 'test'
  ...
# Subtest: should pass green at score 0 when PTDD_MUTATION_SCORE_MIN is 0 and fail it at 51 when the score is 50 (Score edge)
ok 7 - should pass green at score 0 when PTDD_MUTATION_SCORE_MIN is 0 and fail it at 51 when the score is 50 (Score edge)
  ---
  duration_ms: 2231.668727
  type: 'test'
  ...
# Subtest: should pass green when the plan accepts a code file with no mutant by a user answer id (NoMutants happy)
ok 8 - should pass green when the plan accepts a code file with no mutant by a user answer id (NoMutants happy)
  ---
  duration_ms: 501.4466
  type: 'test'
  ...
# Subtest: should fail green and name the file when a changed shell file gets 0 mutants and the plan accepts nothing (NoMutants fail)
ok 9 - should fail green and name the file when a changed shell file gets 0 mutants and the plan accepts nothing (NoMutants fail)
  ---
  duration_ms: 514.584343
  type: 'test'
  ...
# Subtest: should keep data and config files exempt and skip the check at min 0 when a changed file gets 0 mutants (NoMutants edge)
ok 10 - should keep data and config files exempt and skip the check at min 0 when a changed file gets 0 mutants (NoMutants edge)
  ---
  duration_ms: 831.826721
  type: 'test'
  ...
# Subtest: should keep a config file exempt when it gets 0 mutants, and still fail when the accept names another file (NoMutants edge)
ok 11 - should keep a config file exempt when it gets 0 mutants, and still fail when the accept names another file (NoMutants edge)
  ---
  duration_ms: 815.91572
  type: 'test'
  ...
# Subtest: should kill a mutant with an existing test that imports the changed source when green runs the A21 test set (TestSelect happy)
ok 12 - should kill a mutant with an existing test that imports the changed source when green runs the A21 test set (TestSelect happy)
  ---
  duration_ms: 905.450031
  type: 'test'
  ...
# Subtest: should leave a mutant alive when no existing test reaches the changed source (TestSelect fail)
ok 13 - should leave a mutant alive when no existing test reaches the changed source (TestSelect fail)
  ---
  duration_ms: 867.227608
  type: 'test'
  ...
# Subtest: should use an existing test when it reaches the changed source only through another module (TestSelect edge)
ok 14 - should use an existing test when it reaches the changed source only through another module (TestSelect edge)
  ---
  duration_ms: 837.183181
  type: 'test'
  ...
1..14
# tests 14
# suites 0
# pass 14
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 12307.375054
```

## ToolsIssue
<!-- verify: written by verify.mjs; sha256:cbf3c1158ad4c3ad -->
env: cloud (local shell)
run: gh api repos/PNNutkung/skills/issues/53 --jq '"#" + (.number|tostring) + " " + .state + ": " + .title'
result: pass
expect: exit 0; regex /^#53 open: Use Stryker \(JS\/TS\) and mutmut \(Python\) as optional mutators/m
```
#53 open: Use Stryker (JS/TS) and mutmut (Python) as optional mutators in the mutation gate
```

## FinalFull
<!-- verify: written by verify.mjs; sha256:93f0d80f3b74b0fb -->
env: cloud (local shell)
run: node -e "import('./skills/paired-agent-tdd/flags.mjs').then(m=>{try{console.log('ptdd mutation flags:',JSON.stringify(m.mutationFlags(process.env)))}catch(e){console.error(e.message);process.exit(2)}})" && env -u PTDD_MUTATION_MAX node --test skills/paired-agent-tdd/tdd.mutation.final.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with FinalFull; regex /^ptdd mutation flags: \{"scoreMin":\d+,"max":(null|\d+),"testWriter":(true|false)\}$/m
```
--- 1/3 PTDD_MUTATION_MAX unset (default unlimited): exit 0 ---
ptdd mutation flags: {"scoreMin":100,"max":null,"testWriter":true}
TAP version 13
# Subtest: should pass final and run only the mutants green did not kill when every changed line is pinned (FinalFull happy)
ok 1 - should pass final and run only the mutants green did not kill when every changed line is pinned (FinalFull happy)
  ---
  duration_ms: 1514.081373
  type: 'test'
  ...
# Subtest: should fail final when a changed line that green did not sample has a surviving mutant (FinalFull fail)
ok 2 - should fail final when a changed line that green did not sample has a surviving mutant (FinalFull fail)
  ---
  duration_ms: 1701.260942
  type: 'test'
  ...
# Subtest: should cap the final mutants at PTDD_MUTATION_MAX when it is a number (FinalFull edge)
ok 3 - should cap the final mutants at PTDD_MUTATION_MAX when it is a number (FinalFull edge)
  ---
  duration_ms: 1470.641871
  type: 'test'
  ...
# Subtest: should run every mutant at final with no time limit when the green budget skipped them all (FinalNoLimit happy)
ok 4 - should run every mutant at final with no time limit when the green budget skipped them all (FinalNoLimit happy)
  ---
  duration_ms: 1496.01055
  type: 'test'
  ...
# Subtest: should fail final on a survivor when the green budget skipped every m
... [cut: the output was 3111 chars; the first and last 1283 are kept] ...
/mutation-equivalent.json and pass final when the judge marks the survivor equivalent (EquivJudge happy)
ok 7 - should write the mark into RUN/mutation-equivalent.json and pass final when the judge marks the survivor equivalent (EquivJudge happy)
  ---
  duration_ms: 1361.836073
  type: 'test'
  ...
# Subtest: should refuse the mark and write nothing when the id is not a survivor or the reason is under 20 characters (EquivJudge fail)
ok 8 - should refuse the mark and write nothing when the id is not a survivor or the reason is under 20 characters (EquivJudge fail)
  ---
  duration_ms: 894.063528
  type: 'test'
  ...
# Subtest: should stop applying a mark when the marked line changes, since the mutant id changes with it (EquivJudge edge)
ok 9 - should stop applying a mark when the marked line changes, since the mutant id changes with it (EquivJudge edge)
  ---
  duration_ms: 1477.579188
  type: 'test'
  ...
# Subtest: should check the mark against the green result when no final has run yet (EquivJudge edge)
ok 10 - should check the mark against the green result when no final has run yet (EquivJudge edge)
  ---
  duration_ms: 893.890014
  type: 'test'
  ...
1..10
# tests 10
# suites 0
# pass 10
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 13634.390626
--- 2/3 PTDD_MUTATION_MAX=12: exit 0 ---
ptdd mutation flags: {"scoreMin":100,"max":12,"testWriter":true}
TAP version 13
# Subtest: should pass final and run only the mutants green did not kill when every changed line is pinned (FinalFull happy)
ok 1 - should pass final and run only the mutants green did not kill when every changed line is pinned (FinalFull happy)
  ---
  duration_ms: 1591.659043
  type: 'test'
  ...
# Subtest: should fail final when a changed line that green did not sample has a surviving mutant (FinalFull fail)
ok 2 - should fail final when a changed line that green did not sample has a surviving mutant (FinalFull fail)
  ---
  duration_ms: 1621.125037
  type: 'test'
  ...
# Subtest: should cap the final mutants at PTDD_MUTATION_MAX when it is a number (FinalFull edge)
ok 3 - should cap the final mutants at PTDD_MUTATION_MAX when it is a number (FinalFull edge)
  ---
  duration_ms: 1660.020204
  type: 'test'
  ...
# Subtest: should run every mutant at final with no time limit when the green budget skipped them all (FinalNoLimit happy)
ok 4 - should run every mutant at final with no time limit when the green budget skipped them all (FinalNoLimit happy)
  ---
  duration_ms: 1444.742556
  type: 'test'
  ...
# Subtest: should fail final on a survivor when the green budget skipped every mu
... [cut: the output was 3110 chars; the first and last 1283 are kept] ...
mutation-equivalent.json and pass final when the judge marks the survivor equivalent (EquivJudge happy)
ok 7 - should write the mark into RUN/mutation-equivalent.json and pass final when the judge marks the survivor equivalent (EquivJudge happy)
  ---
  duration_ms: 1140.145273
  type: 'test'
  ...
# Subtest: should refuse the mark and write nothing when the id is not a survivor or the reason is under 20 characters (EquivJudge fail)
ok 8 - should refuse the mark and write nothing when the id is not a survivor or the reason is under 20 characters (EquivJudge fail)
  ---
  duration_ms: 973.661941
  type: 'test'
  ...
# Subtest: should stop applying a mark when the marked line changes, since the mutant id changes with it (EquivJudge edge)
ok 9 - should stop applying a mark when the marked line changes, since the mutant id changes with it (EquivJudge edge)
  ---
  duration_ms: 1553.469547
  type: 'test'
  ...
# Subtest: should check the mark against the green result when no final has run yet (EquivJudge edge)
ok 10 - should check the mark against the green result when no final has run yet (EquivJudge edge)
  ---
  duration_ms: 1081.838343
  type: 'test'
  ...
1..10
# tests 10
# suites 0
# pass 10
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 13969.583038
--- 3/3 PTDD_MUTATION_MAX=maybe (invalid): exit 2 ---
PTDD_MUTATION_MAX=maybe is not valid: use a whole number above 0, or unlimited
```

## FinalNoLimit
<!-- verify: written by verify.mjs; sha256:9595b75f15fa992a -->
env: cloud (local shell)
run: node --test skills/paired-agent-tdd/tdd.mutation.final.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with FinalNoLimit
```
TAP version 13
# Subtest: should pass final and run only the mutants green did not kill when every changed line is pinned (FinalFull happy)
ok 1 - should pass final and run only the mutants green did not kill when every changed line is pinned (FinalFull happy)
  ---
  duration_ms: 1697.322222
  type: 'test'
  ...
# Subtest: should fail final when a changed line that green did not sample has a surviving mutant (FinalFull fail)
ok 2 - should fail final when a changed line that green did not sample has a surviving mutant (FinalFull fail)
  ---
  duration_ms: 1636.667624
  type: 'test'
  ...
# Subtest: should cap the final mutants at PTDD_MUTATION_MAX when it is a number (FinalFull edge)
ok 3 - should cap the final mutants at PTDD_MUTATION_MAX when it is a number (FinalFull edge)
  ---
  duration_ms: 1587.16883
  type: 'test'
  ...
# Subtest: should run every mutant at final with no time limit when the green budget skipped them all (FinalNoLimit happy)
ok 4 - should run every mutant at final with no time limit when the green budget skipped them all (FinalNoLimit happy)
  ---
  duration_ms: 1755.924876
  type: 'test'
  ...
# Subtest: should fail final on a survivor when the green budget skipped every mutant (FinalNoLimit fail)
ok 5 - should fail final on a survivor when the green budget skipped every mutant (FinalNoLimit fail)
  ---
  duration_ms: 1505.947652
  type: 'test'
  ...
# Subtest: should run every mutant at final when PTDD_MUTATION_MAX is unlimited and the plan sets a small green max (FinalNoLimit edge)
ok 6 - should run every mutant at final when PTDD_MUTATION_MAX is unlimited and the plan sets a small green max (FinalNoLimit edge)
  ---
  duration_ms: 1504.61017
  type: 'test'
  ...
# Subtest: should write the mark into RUN/mutation-equivalent.json and pass final when the judge marks the survivor equivalent (EquivJudge happy)
ok 7 - should write the mark into RUN/mutation-equivalent.json and pass final when the judge marks the survivor equivalent (EquivJudge happy)
  ---
  duration_ms: 1239.538813
  type: 'test'
  ...
# Subtest: should refuse the mark and write nothing when the id is not a survivor or the reason is under 20 characters (EquivJudge fail)
ok 8 - should refuse the mark and write nothing when the id is not a survivor or the reason is under 20 characters (EquivJudge fail)
  ---
  duration_ms: 1065.345765
  type: 'test'
  ...
# Subtest: should stop applying a mark when the marked line changes, since the mutant id changes with it (EquivJudge edge)
ok 9 - should stop applying a mark when the marked line changes, since the mutant id changes with it (EquivJudge edge)
  ---
  duration_ms: 1452.173845
  type: 'test'
  ...
# Subtest: should check the mark against the green result when no final has run yet (EquivJudge edge)
ok 10 - should check the mark against the green result when no final has run yet (EquivJudge edge)
  ---
  duration_ms: 874.930062
  type: 'test'
  ...
1..10
# tests 10
# suites 0
# pass 10
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 14402.889489
```

## FinalSpeed
<!-- verify: written by verify.mjs; sha256:3fd5da1f3579f49f -->
env: cloud (local shell)
run: node --test skills/mutation/engine.runner.test.mjs skills/mutation/engine.test.mjs skills/mutation/reuse.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with FinalSpeed
```
TAP version 13
# Subtest: should keep a tree after a run that ended cleanly and extract a new one after a run that did not when one worker runs every mutant (Module happy)
ok 1 - should keep a tree after a run that ended cleanly and extract a new one after a run that did not when one worker runs every mutant (Module happy)
  ---
  duration_ms: 1329.698267
  type: 'test'
  ...
# Subtest: should give the runner a 120 second timeout and start one tree when timeout is not set and only one mutant runs (Module edge)
ok 2 - should give the runner a 120 second timeout and start one tree when timeout is not set and only one mutant runs (Module edge)
  ---
  duration_ms: 156.799655
  type: 'test'
  ...
# Subtest: should run mutants until the clock passes the budget and skip the rest when budgetStrict is false (FinalSpeed edge)
ok 3 - should run mutants until the clock passes the budget and skip the rest when budgetStrict is false (FinalSpeed edge)
  ---
  duration_ms: 184.930242
  type: 'test'
  ...
# Subtest: should stop the running mutant at the deadline when budgetStrict is not set (FinalSpeed fail)
ok 4 - should stop the running mutant at the deadline when budgetStrict is not set (FinalSpeed fail)
  ---
  duration_ms: 701.371924
  type: 'test'
  ...
# Subtest: should carry by, run and quote of the earlier verdict when a reused mutant is reported killed (FinalSpeed happy)
ok 5 - should carry by, run and quote of the earlier verdict when a reused mutant is reported killed (FinalSpeed happy)
  ---
  duration_ms: 522.554479
  type: 'test'
  ...
# Subtest: should ignore an earlier Result whose mutants are not a list when reuse names it (FinalSpeed edge)
ok 6 - should ignore an earlier Result whose mutants are not a list when reuse names it (FinalSpeed edge)
  ---
  duration_ms: 346.37623
  type: 'test'
  ...
# Subtest: should report each mutant once with a count that ends at the total when onProgress is a function
ok 7 - should report each mutant once with a count that ends at the total when onProgress is a function
  ---
  duration_ms: 272.362447
  type: 'test'
  ...
# Subtest: should report reused mutants too when reuse gives every verdict
ok 8 - should report reused mutants too when reuse gives every verdict
  ---
  duration_ms: 650.2031
  type: 'test'
  ...
# Subtest: should refuse onProgress when it is not a function
ok 9 - should refuse onProgress when it is not a function
  ---
  duration_ms: 104.284289
  type: 'test'
  ...
# Subtest: should kill the mutants of the tested line and report the untested line as survivors when it runs on a change (Module happy)
ok 10 - should kill the mutants of the tested line and report the untested line as survivors when it runs on a change (Module happy)
  ---
  duration_ms: 2277.667969
  type: 'test'
  ...
# Subtest: should pass when the score reaches scoreMin and fail just above it (Module edge)
ok 11 - should pass when the score reaches scoreMin and fail just above it (Module edge)
  ---
  duration_ms: 2779.048807
  type: 'test'
  ...
# Subtest: should run a mutant only against the tests whose imports reach its file when select is imports (FinalSpeed happy)
ok 12 - should run a mutant only against the tests whose imports reach its file when select is imports (FinalSpeed happy)
  ---
  duration_ms: 2057.252988
  type: 'test'
  ...
# Subtest: should throw a UsageError naming the first option that is not valid when runMutation gets bad options (Module fail)
ok 13 - should throw a UsageError naming the first option that is not valid when runMutation gets bad options (Module fail)
  ---
  duration_ms: 1.595158
  type: 'test'
  ...
# Subtest: should resolve with available 0 and a reason when the change holds nothing (Module edge)
ok 14 - should resolve with available 0 and a reason when the change holds nothing (Module edge)
  ---
  duration_ms: 93.788349
  type: 'test'
  ...
# Subtest: should not run again a mutant an earlier Result killed on the same bytes when reuse names that Result (FinalSpeed happy)
ok 15 - should not run again a mutant an earlier Result killed on the same bytes when reuse names that Result (FinalSpeed happy)
  ---
  duration_ms: 2095.064032
  type: 'test'
  ...
# Subtest: should run every mutant again when the mutated file changed since the earlier Result (FinalSpeed fail)
ok 16 - should run every mutant again when the mutated file changed since the earlier Result (FinalSpeed fail)
  ---
  duration_ms: 2043.06132
  type: 'test'
  ...
# Subtest: should reuse nothing when the earlier Result had the mutant survive or time out (FinalSpeed edge)
ok 17 - should reuse nothing when the earlier Result had the mutant survive or time out (FinalSpeed edge)
  ---
  duration_ms: 1971.034174
  type: 'test'
  ...
1..17
# tests 17
# suites 0
# pass 17
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 7339.707248
```

## TestWriter
<!-- verify: written by verify.mjs; sha256:49c9b5637fbbdc03 -->
env: cloud (local shell)
run: node -e "import('./skills/paired-agent-tdd/flags.mjs').then(m=>{try{console.log('ptdd mutation flags:',JSON.stringify(m.mutationFlags(process.env)))}catch(e){console.error(e.message);process.exit(2)}})" && node --test skills/paired-agent-tdd/tdd.mutation.writer.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with TestWriter; regex /^ptdd mutation flags: \{"scoreMin":\d+,"max":(null|\d+),"testWriter":(true|false)\}$/m
```
--- 1/3 PTDD_TEST_WRITER_ENABLED unset (default true): exit 0 ---
ptdd mutation flags: {"scoreMin":100,"max":null,"testWriter":true}
TAP version 13
# Subtest: should give the judge a type with no Edit or Write and the test writer and code driver a maker type when the nodes are generated (EquivJudge edge)
ok 1 - should give the judge a type with no Edit or Write and the test writer and code driver a maker type when the nodes are generated (EquivJudge edge)
  ---
  duration_ms: 0.753521
  type: 'test'
  ...
# Subtest: should size the test-writer, code-driver and judge prompts when the dry run plans a fast run with the test writer on (TestWriter happy)
ok 2 - should size the test-writer, code-driver and judge prompts when the dry run plans a fast run with the test writer on (TestWriter happy)
  ---
  duration_ms: 194.11926
  type: 'test'
  ...
# Subtest: should run the test writer before the code driver and no tdd-driver when fast mode has the test writer on (TestWriter happy)
ok 3 - should run the test writer before the code driver and no tdd-driver when fast mode has the test writer on (TestWriter happy)
  ---
  duration_ms: 110.174404
  type: 'test'
  ...
# Subtest: should start no code driver when the test writer returns nothing (TestWriter fail)
ok 4 - should start no code driver when the test writer returns nothing (TestWrit
... [cut: the output was 5764 chars; the first and last 1283 are kept] ...
n it fixes a wrong test (WriterSees edge)
  ---
  duration_ms: 66.252809
  type: 'test'
  ...
# Subtest: should give the next code driver the reason when the test writer rejects a testWrong note (TestsOwned happy)
ok 16 - should give the next code driver the reason when the test writer rejects a testWrong note (TestsOwned happy)
  ---
  duration_ms: 70.509258
  type: 'test'
  ...
# Subtest: should run the judge on the survivors and run final again when the final gate is not ok (EquivJudge happy)
ok 17 - should run the judge on the survivors and run final again when the final gate is not ok (EquivJudge happy)
  ---
  duration_ms: 73.325462
  type: 'test'
  ...
# Subtest: should send an unmarked survivor back to the test writer when the judge does not mark it (EquivJudge fail)
ok 18 - should send an unmarked survivor back to the test writer when the judge does not mark it (EquivJudge fail)
  ---
  duration_ms: 57.76414
  type: 'test'
  ...
# Subtest: should spawn no judge when the final gate has no survivor (EquivJudge edge)
ok 19 - should spawn no judge when the final gate has no survivor (EquivJudge edge)
  ---
  duration_ms: 84.941891
  type: 'test'
  ...
1..19
# tests 19
# suites 0
# pass 19
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 7188.859344
--- 2/3 PTDD_TEST_WRITER_ENABLED=false: exit 0 ---
ptdd mutation flags: {"scoreMin":100,"max":null,"testWriter":false}
TAP version 13
# Subtest: should give the judge a type with no Edit or Write and the test writer and code driver a maker type when the nodes are generated (EquivJudge edge)
ok 1 - should give the judge a type with no Edit or Write and the test writer and code driver a maker type when the nodes are generated (EquivJudge edge)
  ---
  duration_ms: 0.652841
  type: 'test'
  ...
# Subtest: should size the test-writer, code-driver and judge prompts when the dry run plans a fast run with the test writer on (TestWriter happy)
ok 2 - should size the test-writer, code-driver and judge prompts when the dry run plans a fast run with the test writer on (TestWriter happy)
  ---
  duration_ms: 180.720005
  type: 'test'
  ...
# Subtest: should run the test writer before the code driver and no tdd-driver when fast mode has the test writer on (TestWriter happy)
ok 3 - should run the test writer before the code driver and no tdd-driver when fast mode has the test writer on (TestWriter happy)
  ---
  duration_ms: 133.999944
  type: 'test'
  ...
# Subtest: should start no code driver when the test writer returns nothing (TestWriter fail)
ok 4 - should start no code driver when the test writer returns nothing (TestWr
... [cut: the output was 5768 chars; the first and last 1283 are kept] ...
 it fixes a wrong test (WriterSees edge)
  ---
  duration_ms: 55.419235
  type: 'test'
  ...
# Subtest: should give the next code driver the reason when the test writer rejects a testWrong note (TestsOwned happy)
ok 16 - should give the next code driver the reason when the test writer rejects a testWrong note (TestsOwned happy)
  ---
  duration_ms: 58.379587
  type: 'test'
  ...
# Subtest: should run the judge on the survivors and run final again when the final gate is not ok (EquivJudge happy)
ok 17 - should run the judge on the survivors and run final again when the final gate is not ok (EquivJudge happy)
  ---
  duration_ms: 58.720447
  type: 'test'
  ...
# Subtest: should send an unmarked survivor back to the test writer when the judge does not mark it (EquivJudge fail)
ok 18 - should send an unmarked survivor back to the test writer when the judge does not mark it (EquivJudge fail)
  ---
  duration_ms: 67.586812
  type: 'test'
  ...
# Subtest: should spawn no judge when the final gate has no survivor (EquivJudge edge)
ok 19 - should spawn no judge when the final gate has no survivor (EquivJudge edge)
  ---
  duration_ms: 64.464592
  type: 'test'
  ...
1..19
# tests 19
# suites 0
# pass 19
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 7013.025491
--- 3/3 PTDD_TEST_WRITER_ENABLED=maybe (invalid): exit 2 ---
PTDD_TEST_WRITER_ENABLED=maybe is not valid: use true or false
```

## TestsOwned
<!-- verify: written by verify.mjs; sha256:a70b671a1b73a640 -->
env: cloud (local shell)
run: node --test skills/paired-agent-tdd/tdd.mutation.writer.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with TestsOwned
```
TAP version 13
# Subtest: should give the judge a type with no Edit or Write and the test writer and code driver a maker type when the nodes are generated (EquivJudge edge)
ok 1 - should give the judge a type with no Edit or Write and the test writer and code driver a maker type when the nodes are generated (EquivJudge edge)
  ---
  duration_ms: 0.687885
  type: 'test'
  ...
# Subtest: should size the test-writer, code-driver and judge prompts when the dry run plans a fast run with the test writer on (TestWriter happy)
ok 2 - should size the test-writer, code-driver and judge prompts when the dry run plans a fast run with the test writer on (TestWriter happy)
  ---
  duration_ms: 166.151755
  type: 'test'
  ...
# Subtest: should run the test writer before the code driver and no tdd-driver when fast mode has the test writer on (TestWriter happy)
ok 3 - should run the test writer before the code driver and no tdd-driver when fast mode has the test writer on (TestWriter happy)
  ---
  duration_ms: 95.486721
  type: 'test'
  ...
# Subtest: should start no code driver when the test writer returns nothing (TestWriter fail)
ok 4 - should start no code driver when the test writer returns nothing (TestWriter fail)
  ---
  duration_ms: 60.183099
  type: 'test'
  ...
# Subtest: should keep the one tdd-driver when PTDD_TEST_WRITER_ENABLED is false (TestWriter edge)
ok 5 - should keep the one tdd-driver when PTDD_TEST_WRITER_ENABLED is false (TestWriter edge)
  ---
  duration_ms: 65.976586
  type: 'test'
  ...
# Subtest: should send the testWrong note of the code driver to the test writer, which runs red --rewrite, when a test is wrong (TestsOwned happy)
ok 6 - should send the testWrong note of the code driver to the test writer, which runs red --rewrite, when a test is wrong (TestsOwned happy)
  ---
  duration_ms: 64.56001
  type: 'test'
  ...
# Subtest: should never tell the code driver to edit a test or run green --retest when the test writer is on (TestsOwned fail)
ok 7 - should never tell the code driver to edit a test or run green --retest when the test writer is on (TestsOwned fail)
  ---
  duration_ms: 56.084183
  type: 'test'
  ...
# Subtest: should call the test writer once when the code driver returns no testWrong note (TestsOwned edge)
ok 8 - should call the test writer once when the code driver returns no testWrong note (TestsOwned edge)
  ---
  duration_ms: 78.982621
  type: 'test'
  ...
# Subtest: should take the fixed test of the test writer as the new RED reference when red runs with --rewrite (TestsOwned happy)
ok 9 - should take the fixed test of the test writer as the new RED reference when red runs with --rewrite (TestsOwned happy)
  ---
  duration_ms: 1404.044973
  type: 'test'
  ...
# Subtest: should refuse green --retest when the test writer is on (TestsOwned fail)
ok 10 - should refuse green --retest when the test writer is on (TestsOwned fail)
  ---
  duration_ms: 805.580288
  type: 'test'
  ...
# Subtest: should re-baseline RED with red --rewrite when the test writer is off too (TestsOwned edge)
ok 11 - should re-baseline RED with red --rewrite when the test writer is off too (TestsOwned edge)
  ---
  duration_ms: 1013.681733
  type: 'test'
  ...
# Subtest: should fail red --rewrite when the rewritten test already passes, and allow green --retest when the test writer is off (TestsOwned edge)
ok 12 - should fail red --rewrite when the rewritten test already passes, and allow green --retest when the test writer is off (TestsOwned edge)
  ---
  duration_ms: 1569.847788
  type: 'test'
  ...
# Subtest: should give the test writer the DoD, the group files, the base and the ADR Interface when it starts (WriterSees happy)
ok 13 - should give the test writer the DoD, the group files, the base and the ADR Interface when it starts (WriterSees happy)
  ---
  duration_ms: 62.454421
  type: 'test'
  ...
# Subtest: should keep the notes and source of the code driver out of every test writer prompt when a testWrong note comes back (WriterSees fail)
ok 14 - should keep the notes and source of the code driver out of every test writer prompt when a testWrong note comes back (WriterSees fail)
  ---
  duration_ms: 80.015815
  type: 'test'
  ...
# Subtest: should still give the test writer the DoD and the ADR Interface when it fixes a wrong test (WriterSees edge)
ok 15 - should still give the test writer the DoD and the ADR Interface when it fixes a wrong test (WriterSees edge)
  ---
  duration_ms: 104.415528
  type: 'test'
  ...
# Subtest: should give the next code driver the reason when the test writer rejects a testWrong note (TestsOwned happy)
ok 16 - should give the next code driver the reason when the test writer rejects a testWrong note (TestsOwned happy)
  ---
  duration_ms: 120.512921
  type: 'test'
  ...
# Subtest: should run the judge on the survivors and run final again when the final gate is not ok (EquivJudge happy)
ok 17 - should run the judge on the survivors and run final again when the final gate is not ok (EquivJudge happy)
  ---
  duration_ms: 85.523991
  type: 'test'
  ...
# Subtest: should send an unmarked survivor back to the test writer when the judge does not mark it (EquivJudge fail)
ok 18 - should send an unmarked survivor back to the test writer when the judge does not mark it (EquivJudge fail)
  ---
  duration_ms: 68.107625
  type: 'test'
  ...
# Subtest: should spawn no judge when the final gate has no survivor (EquivJudge edge)
ok 19 - should spawn no judge when the final gate has no survivor (EquivJudge edge)
  ---
  duration_ms: 70.02665
  type: 'test'
  ...
1..19
# tests 19
# suites 0
# pass 19
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 6174.779544
```

## WriterSees
<!-- verify: written by verify.mjs; sha256:c423cfe1f6e21c9b -->
env: cloud (local shell)
run: node --test skills/paired-agent-tdd/tdd.mutation.writer.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with WriterSees
```
TAP version 13
# Subtest: should give the judge a type with no Edit or Write and the test writer and code driver a maker type when the nodes are generated (EquivJudge edge)
ok 1 - should give the judge a type with no Edit or Write and the test writer and code driver a maker type when the nodes are generated (EquivJudge edge)
  ---
  duration_ms: 0.724953
  type: 'test'
  ...
# Subtest: should size the test-writer, code-driver and judge prompts when the dry run plans a fast run with the test writer on (TestWriter happy)
ok 2 - should size the test-writer, code-driver and judge prompts when the dry run plans a fast run with the test writer on (TestWriter happy)
  ---
  duration_ms: 106.030687
  type: 'test'
  ...
# Subtest: should run the test writer before the code driver and no tdd-driver when fast mode has the test writer on (TestWriter happy)
ok 3 - should run the test writer before the code driver and no tdd-driver when fast mode has the test writer on (TestWriter happy)
  ---
  duration_ms: 81.999103
  type: 'test'
  ...
# Subtest: should start no code driver when the test writer returns nothing (TestWriter fail)
ok 4 - should start no code driver when the test writer returns nothing (TestWriter fail)
  ---
  duration_ms: 50.739314
  type: 'test'
  ...
# Subtest: should keep the one tdd-driver when PTDD_TEST_WRITER_ENABLED is false (TestWriter edge)
ok 5 - should keep the one tdd-driver when PTDD_TEST_WRITER_ENABLED is false (TestWriter edge)
  ---
  duration_ms: 61.872225
  type: 'test'
  ...
# Subtest: should send the testWrong note of the code driver to the test writer, which runs red --rewrite, when a test is wrong (TestsOwned happy)
ok 6 - should send the testWrong note of the code driver to the test writer, which runs red --rewrite, when a test is wrong (TestsOwned happy)
  ---
  duration_ms: 67.120727
  type: 'test'
  ...
# Subtest: should never tell the code driver to edit a test or run green --retest when the test writer is on (TestsOwned fail)
ok 7 - should never tell the code driver to edit a test or run green --retest when the test writer is on (TestsOwned fail)
  ---
  duration_ms: 65.021592
  type: 'test'
  ...
# Subtest: should call the test writer once when the code driver returns no testWrong note (TestsOwned edge)
ok 8 - should call the test writer once when the code driver returns no testWrong note (TestsOwned edge)
  ---
  duration_ms: 52.538013
  type: 'test'
  ...
# Subtest: should take the fixed test of the test writer as the new RED reference when red runs with --rewrite (TestsOwned happy)
ok 9 - should take the fixed test of the test writer as the new RED reference when red runs with --rewrite (TestsOwned happy)
  ---
  duration_ms: 995.508685
  type: 'test'
  ...
# Subtest: should refuse green --retest when the test writer is on (TestsOwned fail)
ok 10 - should refuse green --retest when the test writer is on (TestsOwned fail)
  ---
  duration_ms: 567.133231
  type: 'test'
  ...
# Subtest: should re-baseline RED with red --rewrite when the test writer is off too (TestsOwned edge)
ok 11 - should re-baseline RED with red --rewrite when the test writer is off too (TestsOwned edge)
  ---
  duration_ms: 968.340754
  type: 'test'
  ...
# Subtest: should fail red --rewrite when the rewritten test already passes, and allow green --retest when the test writer is off (TestsOwned edge)
ok 12 - should fail red --rewrite when the rewritten test already passes, and allow green --retest when the test writer is off (TestsOwned edge)
  ---
  duration_ms: 1291.712517
  type: 'test'
  ...
# Subtest: should give the test writer the DoD, the group files, the base and the ADR Interface when it starts (WriterSees happy)
ok 13 - should give the test writer the DoD, the group files, the base and the ADR Interface when it starts (WriterSees happy)
  ---
  duration_ms: 37.217167
  type: 'test'
  ...
# Subtest: should keep the notes and source of the code driver out of every test writer prompt when a testWrong note comes back (WriterSees fail)
ok 14 - should keep the notes and source of the code driver out of every test writer prompt when a testWrong note comes back (WriterSees fail)
  ---
  duration_ms: 45.822091
  type: 'test'
  ...
# Subtest: should still give the test writer the DoD and the ADR Interface when it fixes a wrong test (WriterSees edge)
ok 15 - should still give the test writer the DoD and the ADR Interface when it fixes a wrong test (WriterSees edge)
  ---
  duration_ms: 39.042057
  type: 'test'
  ...
# Subtest: should give the next code driver the reason when the test writer rejects a testWrong note (TestsOwned happy)
ok 16 - should give the next code driver the reason when the test writer rejects a testWrong note (TestsOwned happy)
  ---
  duration_ms: 40.143561
  type: 'test'
  ...
# Subtest: should run the judge on the survivors and run final again when the final gate is not ok (EquivJudge happy)
ok 17 - should run the judge on the survivors and run final again when the final gate is not ok (EquivJudge happy)
  ---
  duration_ms: 40.335401
  type: 'test'
  ...
# Subtest: should send an unmarked survivor back to the test writer when the judge does not mark it (EquivJudge fail)
ok 18 - should send an unmarked survivor back to the test writer when the judge does not mark it (EquivJudge fail)
  ---
  duration_ms: 44.40213
  type: 'test'
  ...
# Subtest: should spawn no judge when the final gate has no survivor (EquivJudge edge)
ok 19 - should spawn no judge when the final gate has no survivor (EquivJudge edge)
  ---
  duration_ms: 60.810888
  type: 'test'
  ...
1..19
# tests 19
# suites 0
# pass 19
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 4746.164503
```

## Interface
<!-- verify: written by verify.mjs; sha256:7baffdb29fdbff66 -->
env: cloud (local shell)
run: node --test skills/paired-agent-tdd/tdd.mutation.plan.test.mjs skills/definition-of-done/adr.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Interface
```
TAP version 13
# Subtest: should parse each question with its options, pros, cons and recommendation when questions.md is well formed
ok 1 - should parse each question with its options, pros, cons and recommendation when questions.md is well formed
  ---
  duration_ms: 2.93187
  type: 'test'
  ...
# Subtest: should render an English ADR with touches, quoted context, decisions with trade-offs and a hashed DoD section when the sources are complete
ok 2 - should render an English ADR with touches, quoted context, decisions with trade-offs and a hashed DoD section when the sources are complete
  ---
  duration_ms: 1.589435
  type: 'test'
  ...
# Subtest: should cite the accepting answer when an item is an accepted assumption
ok 3 - should cite the accepting answer when an item is an accepted assumption
  ---
  duration_ms: 0.436226
  type: 'test'
  ...
# Subtest: should refuse to render when touches is missing or an answer has no saved question with pros and cons
ok 4 - should refuse to render when touches is missing or an answer has no saved question with pros and cons
  ---
  duration_ms: 0.627887
  type: 'test'
  ...
# Subtest: should say no single option was picked when the answer is free text
ok 5 - should say no single option was picked when the answer is free text
  ---
  duration_ms: 0.363315
  type: 'test'
  ...
# Subtest: should pass checkAdr and parse the items and required sections when the ADR is as rendered
ok 6 - should pass checkAdr and parse the items and required sections when the ADR is as rendered
  ---
  duration_ms: 2.619545
  type: 'test'
  ...
# Subtest: should still pass checkAdr when the agent rewrites the prose around the labeled lines
ok 7 - should still pass checkAdr when the agent rewrites the prose around the labeled lines
  ---
  duration_ms: 0.5554
  type: 'test'
  ...
# Subtest: should fail checkAdr with a clear message when the file has no Definition of done section
ok 8 - should fail checkAdr with a clear message when the file has no Definition of done section
  ---
  duration_ms: 0.139269
  type: 'test'
  ...
# Subtest: should fail checkAdr when the Definition of done section is edited by hand
ok 9 - should fail checkAdr when the Definition of done section is edited by hand
  ---
  duration_ms: 3.513758
  type: 'test'
  ...
# Subtest: should fail checkAdr when a cited decision loses its answer, an option loses its con, or a ref points nowhere
ok 10 - should fail checkAdr when a cited decision loses its answer, an option loses its con, or a ref points nowhere
  ---
  duration_ms: 0.764447
  type: 'test'
  ...
# Subtest: should fail checkAdr when a spec quote is no longer at its line in the repo
ok 11 - should fail checkAdr when a spec quote is no longer at its line in the repo
  ---
  duration_ms: 0.451749
  type: 'test'
  ...
# Subtest: should pass checkAdrSources when every quote, question, option, pro and con survives the rewrite
ok 12 - should pass checkAdrSources when every quote, question, option, pro and con survives the rewrite
  ---
  duration_ms: 2.349186
  type: 'test'
  ...
# Subtest: should fail checkAdrSources when the agent drops or rewords a pro, con or answer
ok 13 - should fail checkAdrSources when the agent drops or rewords a pro, con or answer
  ---
  duration_ms: 2.275517
  type: 'test'
  ...
# Subtest: should fail checkAdrSources when the DoD section no longer matches the DoD
ok 14 - should fail checkAdrSources when the DoD section no longer matches the DoD
  ---
  duration_ms: 1.675861
  type: 'test'
  ...
# Subtest: should write an empty \#\# Interface heading after the decisions and before the DoD section when dod.mjs adr renders a draft (Interface happy)
ok 15 - should write an empty \#\# Interface heading after the decisions and before the DoD section when dod.mjs adr renders a draft (Interface happy)
  ---
  duration_ms: 1.536474
  type: 'test'
  ...
# Subtest: should pass checkAdr and checkAdrSources when the draft has the empty Interface heading (Interface happy)
ok
... [cut: the output was 12550 chars; the first and last 4000 are kept] ...
21
  type: 'test'
  ...
# Subtest: should leave a run alone when questions.md holds no question yet, or answers.md is empty or missing
ok 36 - should leave a run alone when questions.md holds no question yet, or answers.md is empty or missing
  ---
  duration_ms: 0.149968
  type: 'test'
  ...
# Subtest: should accept every valid value of the three mutation flags when plan reads them (Flags happy)
ok 37 - should accept every valid value of the three mutation flags when plan reads them (Flags happy)
  ---
  duration_ms: 360.736813
  type: 'test'
  ...
# Subtest: should stop plan with exit 2 and name the fix when a mutation flag value is not valid (Flags fail)
ok 38 - should stop plan with exit 2 and name the fix when a mutation flag value is not valid (Flags fail)
  ---
  duration_ms: 169.052783
  type: 'test'
  ...
# Subtest: should read an empty value as the default and ignore case and spaces when a mutation flag is set (Flags edge)
ok 39 - should read an empty value as the default and ignore case and spaces when a mutation flag is set (Flags edge)
  ---
  duration_ms: 396.781057
  type: 'test'
  ...
# Subtest: should turn the test writer on by default when PTDD_TEST_WRITER_ENABLED is unset, so a fast plan needs the ADR Interface (Flags edge)
ok 40 - should turn the test writer on by default when PTDD_TEST_WRITER_ENABLED is unset, so a fast plan needs the ADR Interface (Flags edge)
  ---
  duration_ms: 164.314794
  type: 'test'
  ...
# Subtest: should accept mutation.off and skip the mutants when it holds a user answer id string (OffByAnswer happy)
ok 41 - should accept mutation.off and skip the mutants when it holds a user answer id string (OffByAnswer happy)
  ---
  duration_ms: 425.691053
  type: 'test'
  ...
# Subtest: should stop plan with exit 2 and the answer-id form when mutation.off is true (OffByAnswer fail)
ok 42 - should stop plan with exit 2 and the answer-id form when mutation.off is true (OffByAnswer fail)
  ---
  duration_ms: 21.226555
  type: 'test'
  ...
# Subtest: should stop plan when mutation.off is a value that is not an answer id string (OffByAnswer edge)
ok 43 - should stop plan when mutation.off is a value that is not an answer id string (OffByAnswer edge)
  ---
  duration_ms: 111.577279
  type: 'test'
  ...
# Subtest: should plan a fast run with the test writer on when the ADR has an Interface section (Interface happy)
ok 44 - should plan a fast run with the test writer on when the ADR has an Interface section (Interface happy)
  ---
  duration_ms: 90.610784
  type: 'test'
  ...
# Subtest: should stop plan naming the Interface section when the test writer is on and the ADR has none (Interface fail)
ok 45 - should stop plan naming the Interface section when the test writer is on and the ADR has none (Interface fail)
  ---
  duration_ms: 87.104831
  type: 'test'
  ...
# Subtest: should plan without an Interface section when the test writer is off (Interface edge)
ok 46 - should plan without an Interface section when the test writer is off (Interface edge)
  ---
  duration_ms: 97.462492
  type: 'test'
  ...
# Subtest: should stop a fast plan with an inline dod[] and name both fixes when the test writer is on (Interface fail)
ok 47 - should stop a fast plan with an inline dod[] and name both fixes when the test writer is on (Interface fail)
  ---
  duration_ms: 35.655509
  type: 'test'
  ...
# Subtest: should stop plan when the ADR has an Interface heading with no text under it (Interface edge)
ok 48 - should stop plan when the ADR has an Interface heading with no text under it (Interface edge)
  ---
  duration_ms: 76.926298
  type: 'test'
  ...
# Subtest: should never stop a paired plan for the Interface when the test writer is on (Interface edge)
ok 49 - should never stop a paired plan for the Interface when the test writer is on (Interface edge)
  ---
  duration_ms: 75.523867
  type: 'test'
  ...
1..49
# tests 49
# suites 0
# pass 49
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 2301.90814
```

## Flags
<!-- verify: written by verify.mjs; sha256:428dee2de5d3426c -->
env: cloud (local shell)
run: node --test skills/paired-agent-tdd/tdd.mutation.plan.test.mjs skills/dev-workflow/workflow.mutation.e2e.test.mjs skills/dev-workflow/docs.test.mjs skills/dev-workflow/workflow.mutation.test.mjs skills/dev-workflow/flags.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Flags
```
TAP version 13
# Subtest: should keep SKILL.md short with the dev-workflow name and a quoted description when SKILL.md changes (Skill, Name)
ok 1 - should keep SKILL.md short with the dev-workflow name and a quoted description when SKILL.md changes (Skill, Name)
  ---
  duration_ms: 0.801767
  type: 'test'
  ...
# Subtest: should document every CLI command and name only commands that exist when SKILL.md shows one
ok 2 - should document every CLI command and name only commands that exist when SKILL.md shows one
  ---
  duration_ms: 0.405836
  type: 'test'
  ...
# Subtest: should describe the steps in order with the never-skipped ones when SKILL.md lists them (Order, ShortPath)
ok 3 - should describe the steps in order with the never-skipped ones when SKILL.md lists them (Order, ShortPath)
  ---
  duration_ms: 0.63421
  type: 'test'
  ...
# Subtest: should name the subagent for each kind of work when SKILL.md says who does what (Subagents)
ok 4 - should name the subagent for each kind of work when SKILL.md says who does what (Subagents)
  ---
  duration_ms: 0.113076
  type: 'test'
  ...
# Subtest: should require a mermaid diagram when it fits and two or more variants when SKILL.md describes the board (Board, Variants)
ok 5 - should require a mermaid diagram when it fits and two or more variants when SKILL.md describes the board (Board, Variants)
  ---
  duration_ms: 0.07926
  type: 'test'
  ...
# Subtest: should link files that exist when SKILL.md links a relative path
ok 6 - should link files that exist when SKILL.md links a relative path
  ---
  duration_ms: 0.164318
  type: 'test'
  ...
# Subtest: should document the flag in SKILL.md, the README Flags table and rules/README when flags change
ok 7 - should document the flag in SKILL.md, the README Flags table and rules/README when flags change
  ---
  duration_ms: 0.268084
  type: 'test'
  ...
# Subtest: should register the hook and list the skill when the plugin ships it (Skill)
ok 8 - should register the hook and list the skill when the plugin ships it (Skill)
  ---
  duration_ms: 0.343663
  type: 'test'
  ...
# Subtest: should keep evals for the main paths when evals.json lists them
ok 9 - should keep evals for the main paths when evals.json lists them
  ---
  duration_ms: 0.258272
  type: 'test'
  ...
# Subtest: should list a test tagged with the item when docs/verify/dev-workflow.md has a section for it (Verify)
ok 10 - should list a test tagged with the item when docs/verify/dev-workflow.md has a section for it (Verify)
  ---
  duration_ms: 1.992402
  type: 'test'
  ...
# Subtest: should tell the agent to write an Interface section with a diagram into the ADR when SKILL.md describes step 3 (Interface happy)
ok 11 - should tell the agent to write an Interface section with a diagram into the ADR when SKILL.md describes step 3 (Interface happy)
  ---
  duration_ms: 0.167057
  type: 'test'
  ...
# Subtest: should document next --test-cmd and the mutation gate when SKILL.md describes step 4 (WorkflowGate happy, WorkflowRuns happy)
ok 12 - should document next --test-cmd and the mutation gate when SKILL.md describes step 4 (WorkflowGate happy, WorkflowRuns happy)
  ---
  duration_ms: 0.073395
  type: 'test'
  ...
# Subtest: should document both mutation flags with their defaults in SKILL.md and the README Flags table when the flags exist (Flags happy)
ok 13 - should document both mutation flags with their defaults in SKILL.md and the README Flags table when the flags exist (Flags happy)
  ---
  duration_ms: 0.178672
  type: 'test'
  ...
# Subtest: should keep the guard on when WORKFLOW_GUARD_ENABLED is unset or empty
ok 14 - should keep the guard on when WORKFLOW_GUARD_ENABLED is unset or empty
  ---
  duration_ms: 1.51424
  type: 'test'
  ...
# Subtest: should read true and false in any case when the flag is set
ok 15 - should read true and false in any case when the flag is set
  ---
  duration_ms: 0.154593
  type: 'test'
  ...
# Subtest: should throw a FlagError naming the 
... [cut: the output was 17171 chars; the first and last 4000 are kept] ...
851
  type: 'test'
  ...
# Subtest: should exit 2 naming the fix when a mutation flag value is not valid on any command (Flags fail)
ok 46 - should exit 2 naming the fix when a mutation flag value is not valid on any command (Flags fail)
  ---
  duration_ms: 31.335939
  type: 'test'
  ...
# Subtest: should accept every valid value of the three mutation flags when plan reads them (Flags happy)
ok 47 - should accept every valid value of the three mutation flags when plan reads them (Flags happy)
  ---
  duration_ms: 657.467108
  type: 'test'
  ...
# Subtest: should stop plan with exit 2 and name the fix when a mutation flag value is not valid (Flags fail)
ok 48 - should stop plan with exit 2 and name the fix when a mutation flag value is not valid (Flags fail)
  ---
  duration_ms: 297.419195
  type: 'test'
  ...
# Subtest: should read an empty value as the default and ignore case and spaces when a mutation flag is set (Flags edge)
ok 49 - should read an empty value as the default and ignore case and spaces when a mutation flag is set (Flags edge)
  ---
  duration_ms: 327.689828
  type: 'test'
  ...
# Subtest: should turn the test writer on by default when PTDD_TEST_WRITER_ENABLED is unset, so a fast plan needs the ADR Interface (Flags edge)
ok 50 - should turn the test writer on by default when PTDD_TEST_WRITER_ENABLED is unset, so a fast plan needs the ADR Interface (Flags edge)
  ---
  duration_ms: 169.904285
  type: 'test'
  ...
# Subtest: should accept mutation.off and skip the mutants when it holds a user answer id string (OffByAnswer happy)
ok 51 - should accept mutation.off and skip the mutants when it holds a user answer id string (OffByAnswer happy)
  ---
  duration_ms: 455.293275
  type: 'test'
  ...
# Subtest: should stop plan with exit 2 and the answer-id form when mutation.off is true (OffByAnswer fail)
ok 52 - should stop plan with exit 2 and the answer-id form when mutation.off is true (OffByAnswer fail)
  ---
  duration_ms: 12.124599
  type: 'test'
  ...
# Subtest: should stop plan when mutation.off is a value that is not an answer id string (OffByAnswer edge)
ok 53 - should stop plan when mutation.off is a value that is not an answer id string (OffByAnswer edge)
  ---
  duration_ms: 112.149535
  type: 'test'
  ...
# Subtest: should plan a fast run with the test writer on when the ADR has an Interface section (Interface happy)
ok 54 - should plan a fast run with the test writer on when the ADR has an Interface section (Interface happy)
  ---
  duration_ms: 110.980166
  type: 'test'
  ...
# Subtest: should stop plan naming the Interface section when the test writer is on and the ADR has none (Interface fail)
ok 55 - should stop plan naming the Interface section when the test writer is on and the ADR has none (Interface fail)
  ---
  duration_ms: 44.046065
  type: 'test'
  ...
# Subtest: should plan without an Interface section when the test writer is off (Interface edge)
ok 56 - should plan without an Interface section when the test writer is off (Interface edge)
  ---
  duration_ms: 92.332576
  type: 'test'
  ...
# Subtest: should stop a fast plan with an inline dod[] and name both fixes when the test writer is on (Interface fail)
ok 57 - should stop a fast plan with an inline dod[] and name both fixes when the test writer is on (Interface fail)
  ---
  duration_ms: 85.876682
  type: 'test'
  ...
# Subtest: should stop plan when the ADR has an Interface heading with no text under it (Interface edge)
ok 58 - should stop plan when the ADR has an Interface heading with no text under it (Interface edge)
  ---
  duration_ms: 194.621428
  type: 'test'
  ...
# Subtest: should never stop a paired plan for the Interface when the test writer is on (Interface edge)
ok 59 - should never stop a paired plan for the Interface when the test writer is on (Interface edge)
  ---
  duration_ms: 115.973108
  type: 'test'
  ...
1..59
# tests 59
# suites 0
# pass 59
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 6620.972607
```

## RealRun
<!-- verify: written by verify.mjs; sha256:09e92cbda87fcf25 -->
env: nut-wsl (accepted)
run: (none: accepted by the user)
result: accepted A23
expect: exit 0
```
A23: C: Skip RealRun (Nut, decision card, 2026-12-01 03:47 UTC): "No real-agent run. The verify file records it as accepted by your answer; the risk is untested agent prompts."
```

## EquivJudge
<!-- verify: written by verify.mjs; sha256:9a47e784e11e3a31 -->
env: cloud (local shell)
run: node --test skills/mutation/equivalent.test.mjs skills/paired-agent-tdd/tdd.mutation.final.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with EquivJudge
```
TAP version 13
# Subtest: should write a schema 1 file holding the mark when a survivor is marked with a long enough reason (EquivJudge happy)
ok 1 - should write a schema 1 file holding the mark when a survivor is marked with a long enough reason (EquivJudge happy)
  ---
  duration_ms: 3.798318
  type: 'test'
  ...
# Subtest: should refuse and leave the file unchanged when a marked id is not a survivor of the result (EquivJudge fail)
ok 2 - should refuse and leave the file unchanged when a marked id is not a survivor of the result (EquivJudge fail)
  ---
  duration_ms: 5.080379
  type: 'test'
  ...
# Subtest: should refuse a reason of 19 characters and accept one of 20 when the reason is checked (EquivJudge edge)
ok 3 - should refuse a reason of 19 characters and accept one of 20 when the reason is checked (EquivJudge edge)
  ---
  duration_ms: 2.50931
  type: 'test'
  ...
# Subtest: should keep earlier marks when a second call adds more (EquivJudge)
ok 4 - should keep earlier marks when a second call adds more (EquivJudge)
  ---
  duration_ms: 4.785994
  type: 'test'
  ...
# Subtest: should give no marks when the file does not exist (EquivJudge)
ok 5 - should give no marks when the file does not exist (EquivJudge)
  ---
  duration_ms: 3.996254
  type: 'test'
  ...
# Subtest: should throw when the file is not a schema 1 marks document (EquivJudge)
ok 6 - should throw when the file is not a schema 1 marks document (EquivJudge)
  ---
  duration_ms: 11.638227
  type: 'test'
  ...
# Subtest: should mark a survivor equivalent only while its id matches when marks are applied (EquivJudge)
ok 7 - should mark a survivor equivalent only while its id matches when marks are applied (EquivJudge)
  ---
  duration_ms: 0.152757
  type: 'test'
  ...
# Subtest: should return exactly the marks of a valid document and throw on any other when it parses random JSON (EquivJudge fuzz)
ok 8 - should return exactly the marks of a valid document and throw on any other when it parses random JSON (EquivJudge fuzz)
  ---
  duration_ms: 45.719286
  type: 'test'
  ...
# Subtest: should return every mark in the file when marks are added (EquivJudge happy)
ok 9 - should return every mark in the file when marks are added (EquivJudge happy)
  ---
  duration_ms: 9.381856
  type: 'test'
  ...
# Subtest: should name the expected shape when the document or a mark is null (EquivJudge fail)
ok 10 - should name the expected shape when the document or a mark is null (EquivJudge fail)
  ---
  duration_ms: 5.23771
  type: 'test'
  ...
# Subtest: should pass final and run only the mutants green did not kill when every changed line is pinned (FinalFull happy)
ok 11 - should pass final and run only the mutants green did not kill when every changed line is pinned (FinalFull happy)
  ---
  duration_ms: 1023.700259
  type: 'test'
  ...
# Subtest: should fail final when a changed line that green did not sample has a surviving mutant (FinalFull fail)
ok 12 - should fail final when a changed line that green did not sample has a surviving mutant (FinalFull fail)
  ---
  duration_ms: 704.04
  type: 'test'
  ...
# Subtest: should cap the final mutants at PTDD_MUTATION_MAX when it is a number (FinalFull edge)
ok 13 - should cap the final mutants at PTDD_MUTATION_MAX when it is a number (FinalFull edge)
  ---
  duration_ms: 501.721406
  type: 'test'
  ...
# Subtest: should run every mutant at final with no time limit when the green budget skipped them all (FinalNoLimit happy)
ok 14 - should run every mutant at final with no time limit when the green budget skipped them all (FinalNoLimit happy)
  ---
  duration_ms: 530.980131
  type: 'test'
  ...
# Subtest: should fail final on a survivor when the green budget skipped every mutant (FinalNoLimit fail)
ok 15 - should fail final on a survivor when the green budget skipped every mutant (FinalNoLimit fail)
  ---
  duration_ms: 537.14899
  type: 'test'
  ...
# Subtest: should run every mutant at final when PTDD_MUTATION_MAX is unlimited and the plan sets a small green max (FinalNoLimit edge)
ok 16 - should run every mutant at final when PTDD_MUTATION_MAX is unlimited and the plan sets a small green max (FinalNoLimit edge)
  ---
  duration_ms: 498.369722
  type: 'test'
  ...
# Subtest: should write the mark into RUN/mutation-equivalent.json and pass final when the judge marks the survivor equivalent (EquivJudge happy)
ok 17 - should write the mark into RUN/mutation-equivalent.json and pass final when the judge marks the survivor equivalent (EquivJudge happy)
  ---
  duration_ms: 515.273847
  type: 'test'
  ...
# Subtest: should refuse the mark and write nothing when the id is not a survivor or the reason is under 20 characters (EquivJudge fail)
ok 18 - should refuse the mark and write nothing when the id is not a survivor or the reason is under 20 characters (EquivJudge fail)
  ---
  duration_ms: 379.329057
  type: 'test'
  ...
# Subtest: should stop applying a mark when the marked line changes, since the mutant id changes with it (EquivJudge edge)
ok 19 - should stop applying a mark when the marked line changes, since the mutant id changes with it (EquivJudge edge)
  ---
  duration_ms: 484.041192
  type: 'test'
  ...
# Subtest: should check the mark against the green result when no final has run yet (EquivJudge edge)
ok 20 - should check the mark against the green result when no final has run yet (EquivJudge edge)
  ---
  duration_ms: 390.554467
  type: 'test'
  ...
1..20
# tests 20
# suites 0
# pass 20
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 5710.365572
```

## EquivSkip
<!-- verify: written by verify.mjs; sha256:5d0fd14a0822ffe9 -->
env: cloud (local shell)
run: node --test skills/mutation/mutants.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with EquivSkip
```
TAP version 13
# Subtest: should generate the same mutants with the same ids as the zero-trust-review generator did when the line holds no regex (Module edge)
ok 1 - should generate the same mutants with the same ids as the zero-trust-review generator did when the line holds no regex (Module edge)
  ---
  duration_ms: 5.874577
  type: 'test'
  ...
# Subtest: should export EQUIV_SKIP as an empty list when no pattern has a test proving it equivalent (EquivSkip happy)
ok 2 - should export EQUIV_SKIP as an empty list when no pattern has a test proving it equivalent (EquivSkip happy)
  ---
  duration_ms: 0.168105
  type: 'test'
  ...
# Subtest: should mutate a digit inside a regex character class when the edit matches other inputs (EquivSkip fail)
ok 3 - should mutate a digit inside a regex character class when the edit matches other inputs (EquivSkip fail)
  ---
  duration_ms: 0.613499
  type: 'test'
  ...
# Subtest: should give the regex-class mutant the usual id (hash of file, line, op and new line) when the skip list is empty (EquivSkip edge)
ok 4 - should give the regex-class mutant the usual id (hash of file, line, op and new line) when the skip list is empty (EquivSkip edge)
  ---
  duration_ms: 0.192293
  type: 'test'
  ...
# Subtest: should drop exactly the listed op on matching lines and keep every other mutant and id when skip lists a pattern (EquivSkip happy)
ok 5 - should drop exactly the listed op on matching lines and keep every other mutant and id when skip lists a pattern (EquivSkip happy)
  ---
  duration_ms: 0.370217
  type: 'test'
  ...
# Subtest: should drop nothing when the listed pattern names an op other than the one on the matching line (EquivSkip fail)
ok 6 - should drop nothing when the listed pattern names an op other than the one on the matching line (EquivSkip fail)
  ---
  duration_ms: 0.266899
  type: 'test'
  ...
# Subtest: should equal the default output when skip is an empty list (EquivSkip edge)
ok 7 - should equal the default output when skip is an empty list (EquivSkip edge)
  ---
  duration_ms: 0.29288
  type: 'test'
  ...
# Subtest: should emit at most six mutants for a line in operator priority order when the line offers more (Generator edge)
ok 8 - should emit at most six mutants for a line in operator priority order when the line offers more (Generator edge)
  ---
  duration_ms: 0.237244
  type: 'test'
  ...
# Subtest: should not mutate the slash of a trailing line comment when code ends right before it (Generator edge)
ok 9 - should not mutate the slash of a trailing line comment when code ends right before it (Generator edge)
  ---
  duration_ms: 0.251374
  type: 'test'
  ...
# Subtest: should keep an operator inside a string untouched and still mutate the code after it when the string holds escapes (Generator happy)
ok 10 - should keep an operator inside a string untouched and still mutate the code after it when the string holds escapes (Generator happy)
  ---
  duration_ms: 0.324365
  type: 'test'
  ...
# Subtest: should not emit return-none for a line that already returns null when a comment or spacing follows (Generator edge)
ok 11 - should not emit return-none for a line that already returns null when a comment or spacing follows (Generator edge)
  ---
  duration_ms: 1.427521
  type: 'test'
  ...
# Subtest: should not split a longer symbolic operator that holds <= or >= when the line is Scala (Generator edge)
ok 12 - should not split a longer symbolic operator that holds <= or >= when the line is Scala (Generator edge)
  ---
  duration_ms: 0.220676
  type: 'test'
  ...
# Subtest: should mutate the code on and after a line when that line holds a whole one-line triple-quoted string (Generator edge)
ok 13 - should mutate the code on and after a line when that line holds a whole one-line triple-quoted string (Generator edge)
  ---
  duration_ms: 0.501457
  type: 'test'
  ...
# Subtest: should mutate the last line when the text has no trailing newline (Generator edge)
ok 14 - should mutate the last line when the text has no trailing newline (Generator edge)
  ---
  duration_ms: 0.067773
  type: 'test'
  ...
# Subtest: should emit nothing for a decorator line when the file is Python (Generator edge)
ok 15 - should emit nothing for a decorator line when the file is Python (Generator edge)
  ---
  duration_ms: 0.068484
  type: 'test'
  ...
# Subtest: should accept a range starting at line 1 and refuse one starting at 0 or with no numbers when --files is parsed (Generator edge)
ok 16 - should accept a range starting at line 1 and refuse one starting at 0 or with no numbers when --files is parsed (Generator edge)
  ---
  duration_ms: 0.353009
  type: 'test'
  ...
# Subtest: should order sampled mutants by file and then by line as a number when lines pass 999999 or one path extends another (Generator edge)
ok 17 - should order sampled mutants by file and then by line as a number when lines pass 999999 or one path extends another (Generator edge)
  ---
  duration_ms: 0.100361
  type: 'test'
  ...
# Subtest: should blank a trailing comment with spaces and keep the line length when the line has a // or \# comment (Mask happy)
ok 18 - should blank a trailing comment with spaces and keep the line length when the line has a // or \# comment (Mask happy)
  ---
  duration_ms: 0.147884
  type: 'test'
  ...
# Subtest: should fill string contents and keep the line length when a string is closed or holds an escape (Mask happy)
ok 19 - should fill string contents and keep the line length when a string is closed or holds an escape (Mask happy)
  ---
  duration_ms: 0.06376
  type: 'test'
  ...
# Subtest: should keep the line length when a string is left open at the end of the line (Mask edge)
ok 20 - should keep the line length when a string is left open at the end of the line (Mask edge)
  ---
  duration_ms: 0.092576
  type: 'test'
  ...
# Subtest: should keep the line length when the line ends in a backslash inside or outside a string (Mask edge)
ok 21 - should keep the line length when the line ends in a backslash inside or outside a string (Mask edge)
  ---
  duration_ms: 0.054058
  type: 'test'
  ...
# Subtest: should keep a string open when a backslash escapes the quote that ends the line (Mask edge)
ok 22 - should keep a string open when a backslash escapes the quote that ends the line (Mask edge)
  ---
  duration_ms: 0.049199
  type: 'test'
  ...
1..22
# tests 22
# suites 0
# pass 22
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 127.754311
```

## Module
<!-- verify: written by verify.mjs; sha256:c3fdf029f95aed5b -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/74741e39909e1d4b70c57d237b00d9a692b894a6/check-runs (check "node 24 on ubuntu-latest")
result: pass
expect: exit 0
```
name: node 24 on ubuntu-latest
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/46568800845/job/142374437389
```


## Dogfood
Not written by verify.mjs: the mutation gate run on this branch itself, `node skills/mutation/cli.mjs --repo . --base origin/main --head HEAD --cmd 'node --test {file}' --runner skills/paired-agent-tdd/direct-run.mjs --tests <every *.test.mjs> --max unlimited --budget none --equivalent mutation-equivalent.json` (cloud container, 4 cores, node 22). Result files are in the project files (dog7.json, dog8.json, dog9.json).

| Run | Head | Mutants | Killed | Equivalent | Survived | Score | Wall time |
|---|---|---|---|---|---|---|---|
| dog7 (old test list: no phase 2-3 tests) | 511f6b4 | 794 | 579 | 7 | 208 | 73.6% | 10,962 s |
| dog8 (every test file, after 10 new test files) | eba9509 | 797 | 768 | 5 | 24 | 97.0% | 3,737 s |
| dog9 (helpers in fixtures/, 2 more tests, judge marks, `--reuse dog8.json`) | 74741e3 | 776 | 762 | 14 | 0 | 100% | 870 s |

FinalSpeed steps, each measured before and after on the same input (79 mutants of select/score/equivalent.mjs against 11 test files): test order (shortest baseline first, last killer first) 138 s -> 19 s with the same verdicts; `--reuse` of an earlier Result skipped 760 of 776 mutants in dog9.

RealRun on [nut-wsl] was skipped by Nut's answer A23 (2026-12-01): no real-agent run; the test writer and judge prompts were tested only with canned agents.
