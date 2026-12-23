# Verify: review-before-verify (ADR 0034)

## Step
<!-- verify: written by verify.mjs; sha256:8faaa57ae47025da -->
env: cloud (local shell)
run: node --test skills/dev-workflow/review.e2e.test.mjs skills/dev-workflow/steps.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Step
```
TAP version 13
# Subtest: review step
    # Subtest: should walk tdd, review, verify and retro when each round of review is recorded
    ok 1 - should walk tdd, review, verify and retro when each round of review is recorded
      ---
      duration_ms: 7965.189122
      type: 'test'
      ...
    # Subtest: should refuse skip and name the skipped field when the run is in review
    ok 2 - should refuse skip and name the skipped field when the run is in review
      ---
      duration_ms: 2878.27405
      type: 'test'
      ...
    # Subtest: should move to review with no mutation result when the quick checks pass with test quality on
    ok 3 - should move to review with no mutation result when the quick checks pass with test quality on
      ---
      duration_ms: 5379.297519
      type: 'test'
      ...
    # Subtest: should stay at tdd when a test is a tautology
    ok 4 - should stay at tdd when a test is a tautology
      ---
      duration_ms: 4970.066708
      type: 'test'
      ...
    # Subtest: should stay at tdd when the pull request body lacks its sections
    ok 5 - should stay at tdd when the pull request body lacks its sections
      ---
      duration_ms: 4134.38134
      type: 'test'
      ...
    # Subtest: should report the record and the quick checks together when both fail out of review
    ok 6 - should report the record and the quick checks together when both fail out of review
      ---
      duration_ms: 5032.1632
      type: 'test'
      ...
    # Subtest: should not start the mutation engine when the record is clean but a quick check fails
    ok 7 - should not start the mutation engine when the record is clean but a quick check fails
      ---
      duration_ms: 5066.189454
      type: 'test'
      ...
    # Subtest: should move to retro with no review check when the run was already at verify
    ok 8 - should move to retro with no review check when the run was already at verify
      ---
      duration_ms: 797.539394
      type: 'test'
      ...
    # Subtest: should ask for no review when the run was already at retro
    ok 9 - should ask for no review when the run was already at retro
      ---
      duration_ms: 762.780975
      type: 'test'
      ...
    # Subtest: should not reach verify when a run that was in tdd has no record
    ok 10 - should not reach verify when a run that was in tdd has no record
      ---
      duration_ms: 5249.546515
      type: 'test'
      ...
    1..10
ok 1 - review step
  ---
  duration_ms: 7966.18952
  type: 'suite'
  ...
# Subtest: should list the steps in the agreed order when the table is read (Order)
ok 2 - should list the steps in the agreed order when the table is read (Order)
  ---
  duration_ms: 3.405314
  type: 'test'
  ...
# Subtest: should move one step at a time when each gate has its evidence (Order, Gate)
ok 3 - should move one step at a time when each gate has its evidence (Order, Gate)
  ---
  duration_ms: 0.411094
  type: 'test'
  ...
# Subtest: should refuse to move on and name the missing evidence when a gate has none (Gate)
ok 4 - should refuse to move on and name the missing evidence when a gate has none (Gate)
  ---
  duration_ms: 0.238115
  type: 'test'
  ...
# Subtest: should need measure.md too when the run was opened for speed or size work (Facts)
ok 5 - should need measure.md too when the run was opened for speed or size work (Facts)
  ---
  duration_ms: 0.162452
  type: 'test'
  ...
# Subtest: should need the user choice on the board when the board itself is valid (Board)
ok 6 - should need the user choice on the board when the board itself is valid (Board)
  ---
  duration_ms: 0.110346
  type: 'test'
  ...
# Subtest: should skip the board only when a user answer gives a reason (ShortPath, Gate)
ok 7 - should skip the board only when a user answer gives a reason (ShortPath, Gate)
  ---
  duration_ms: 0.343007
  type: 'test'
  ...
# Subtest: should never skip the DoD, verify or retro steps when asked to (ShortPath)
ok 8 - should never skip the DoD, verify or retro steps when asked to (ShortPath)
  ---
  duration_ms: 0.136516
  type: 'test'
  ...
# Subtest: should infer the step from repo evidence when the run folder is gone (Resume)
ok 9 - should infer the step from repo evidence when the run folder is gone (Resume)
  ---
  duration_ms: 0.120653
  type: 'test'
  ...
# Subtest: should never resume past a step whose evidence is missing when later evidence exists (Resume)
ok 10 - should never resume past a step whose evidence is missing when later evidence exists (Resume)
  ---
  duration_ms: 0.204804
  type: 'test'
  ...
# Subtest: should refuse to skip any step but the board when the user answer gives a reason (ShortPath, Gate)
ok 11 - should refuse to skip any step but the board when the user answer gives a reason (ShortPath, Gate)
  ---
  duration_ms: 0.411532
  type: 'test'
  ...
# Subtest: should report the gate of each step without moving when gate is asked
ok 12 - should report the gate of each step without moving when gate is asked
  ---
  duration_ms: 0.117823
  type: 'test'
  ...
# Subtest: should read the chosen variant id when the board answer starts with it (Board)
ok 13 - should read the chosen variant id when the board answer starts with it (Board)
  ---
  duration_ms: 0.274208
  type: 'test'
  ...
# Subtest: should mark the run reviewed when it leaves the step review and only then
ok 14 - should mark the run reviewed when it leaves the step review and only then
  ---
  duration_ms: 0.111666
  type: 'test'
  ...
# Subtest: should refuse to leave verify when the evidence holds a review error
ok 15 - should refuse to leave verify when the evidence holds a review error
  ---
  duration_ms: 0.19888
  type: 'test'
  ...
# Subtest: should name the pull request body and the review together when both are wrong in the step review
ok 16 - should name the pull request body and the review together when both are wrong in the step review
  ---
  duration_ms: 0.128448
  type: 'test'
  ...
# Subtest: should name the skipped field of the record when skip is asked in the step review
ok 17 - should name the skipped field of the record when skip is asked in the step review
  ---
  duration_ms: 0.068876
  type: 'test'
  ...
1..17
# tests 26
# suites 1
# pass 26
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8037.539385
```

## Quick
<!-- verify: written by verify.mjs; sha256:199a41fe544276be -->
env: cloud (local shell)
run: node --test skills/dev-workflow/review.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Quick
```
TAP version 13
# Subtest: review step
    # Subtest: should walk tdd, review, verify and retro when each round of review is recorded
    ok 1 - should walk tdd, review, verify and retro when each round of review is recorded
      ---
      duration_ms: 8092.62766
      type: 'test'
      ...
    # Subtest: should refuse skip and name the skipped field when the run is in review
    ok 2 - should refuse skip and name the skipped field when the run is in review
      ---
      duration_ms: 3324.875977
      type: 'test'
      ...
    # Subtest: should move to review with no mutation result when the quick checks pass with test quality on
    ok 3 - should move to review with no mutation result when the quick checks pass with test quality on
      ---
      duration_ms: 5634.638151
      type: 'test'
      ...
    # Subtest: should stay at tdd when a test is a tautology
    ok 4 - should stay at tdd when a test is a tautology
      ---
      duration_ms: 5058.032066
      type: 'test'
      ...
    # Subtest: should stay at tdd when the pull request body lacks its sections
    ok 5 - should stay at tdd when the pull request body lacks its sections
      ---
      duration_ms: 4369.286412
      type: 'test'
      ...
    # Subtest: should report the record and the quick checks together when both fail out of review
    ok 6 - should report the record and the quick checks together when both fail out of review
      ---
      duration_ms: 5373.414461
      type: 'test'
      ...
    # Subtest: should not start the mutation engine when the record is clean but a quick check fails
    ok 7 - should not start the mutation engine when the record is clean but a quick check fails
      ---
      duration_ms: 5060.140176
      type: 'test'
      ...
    # Subtest: should move to retro with no review check when the run was already at verify
    ok 8 - should move to retro with no review check when the run was already at verify
      ---
      duration_ms: 819.273786
      type: 'test'
      ...
    # Subtest: should ask for no review when the run was already at retro
    ok 9 - should ask for no review when the run was already at retro
      ---
      duration_ms: 674.737807
      type: 'test'
      ...
    # Subtest: should not reach verify when a run that was in tdd has no record
    ok 10 - should not reach verify when a run that was in tdd has no record
      ---
      duration_ms: 5439.15042
      type: 'test'
      ...
    1..10
ok 1 - review step
  ---
  duration_ms: 8093.758197
  type: 'suite'
  ...
1..1
# tests 10
# suites 1
# pass 10
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8167.189244
```

## Gate
<!-- verify: written by verify.mjs; sha256:d8309acf5fa28292 -->
env: cloud (local shell)
run: node --test skills/dev-workflow/review.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Gate
```
TAP version 13
# Subtest: review step
    # Subtest: should walk tdd, review, verify and retro when each round of review is recorded
    ok 1 - should walk tdd, review, verify and retro when each round of review is recorded
      ---
      duration_ms: 8015.102455
      type: 'test'
      ...
    # Subtest: should refuse skip and name the skipped field when the run is in review
    ok 2 - should refuse skip and name the skipped field when the run is in review
      ---
      duration_ms: 3102.892124
      type: 'test'
      ...
    # Subtest: should move to review with no mutation result when the quick checks pass with test quality on
    ok 3 - should move to review with no mutation result when the quick checks pass with test quality on
      ---
      duration_ms: 5545.743405
      type: 'test'
      ...
    # Subtest: should stay at tdd when a test is a tautology
    ok 4 - should stay at tdd when a test is a tautology
      ---
      duration_ms: 5180.353061
      type: 'test'
      ...
    # Subtest: should stay at tdd when the pull request body lacks its sections
    ok 5 - should stay at tdd when the pull request body lacks its sections
      ---
      duration_ms: 4350.050276
      type: 'test'
      ...
    # Subtest: should report the record and the quick checks together when both fail out of review
    ok 6 - should report the record and the quick checks together when both fail out of review
      ---
      duration_ms: 5207.236259
      type: 'test'
      ...
    # Subtest: should not start the mutation engine when the record is clean but a quick check fails
    ok 7 - should not start the mutation engine when the record is clean but a quick check fails
      ---
      duration_ms: 4924.340715
      type: 'test'
      ...
    # Subtest: should move to retro with no review check when the run was already at verify
    ok 8 - should move to retro with no review check when the run was already at verify
      ---
      duration_ms: 797.579714
      type: 'test'
      ...
    # Subtest: should ask for no review when the run was already at retro
    ok 9 - should ask for no review when the run was already at retro
      ---
      duration_ms: 674.386
      type: 'test'
      ...
    # Subtest: should not reach verify when a run that was in tdd has no record
    ok 10 - should not reach verify when a run that was in tdd has no record
      ---
      duration_ms: 5231.263175
      type: 'test'
      ...
    1..10
ok 1 - review step
  ---
  duration_ms: 8016.128957
  type: 'suite'
  ...
1..1
# tests 10
# suites 1
# pass 10
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8080.553695
```

## Record
<!-- verify: written by verify.mjs; sha256:84bf5098590598c4 -->
env: cloud (local shell)
run: node --test skills/dev-workflow/review.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Record
```
TAP version 13
# Subtest: should return every round in order when the record of one subagent is well formed
ok 1 - should return every round in order when the record of one subagent is well formed
  ---
  duration_ms: 2.747532
  type: 'test'
  ...
# Subtest: should pass when a zero-trust-review record has findings of every state and severity
ok 2 - should pass when a zero-trust-review record has findings of every state and severity
  ---
  duration_ms: 2.475141
  type: 'test'
  ...
# Subtest: should report an unknown key with its name when the record has one at any level
ok 3 - should report an unknown key with its name when the record has one at any level
  ---
  duration_ms: 0.684843
  type: 'test'
  ...
# Subtest: should name the finding when its severity or state is not one of the allowed values
ok 4 - should name the finding when its severity or state is not one of the allowed values
  ---
  duration_ms: 0.225801
  type: 'test'
  ...
# Subtest: should refuse the second use of an id when two rounds repeat a finding id
ok 5 - should refuse the second use of an id when two rounds repeat a finding id
  ---
  duration_ms: 0.224892
  type: 'test'
  ...
# Subtest: should refuse a skipped round when it also names a reviewer or findings
ok 6 - should refuse a skipped round when it also names a reviewer or findings
  ---
  duration_ms: 0.210176
  type: 'test'
  ...
# Subtest: should return one missing-file error when there is no record
ok 7 - should return one missing-file error when there is no record
  ---
  duration_ms: 1.300973
  type: 'test'
  ...
# Subtest: should refuse the record when it is not readable JSON of the right shape
ok 8 - should refuse the record when it is not readable JSON of the right shape
  ---
  duration_ms: 0.177429
  type: 'test'
  ...
# Subtest: should name the round when it has no reviewer or an empty one
ok 9 - should name the round when it has no reviewer or an empty one
  ---
  duration_ms: 0.322376
  type: 'test'
  ...
# Subtest: should name the round when it has no findings and no clear noFindings mark
ok 10 - should name the round when it has no findings and no clear noFindings mark
  ---
  duration_ms: 0.337012
  type: 'test'
  ...
# Subtest: should refuse the round when noFindings is true beside findings
ok 11 - should refuse the round when noFindings is true beside findings
  ---
  duration_ms: 0.147428
  type: 'test'
  ...
# Subtest: should refuse the reviewed commit when it is not in this branch
ok 12 - should refuse the reviewed commit when it is not in this branch
  ---
  duration_ms: 0.130353
  type: 'test'
  ...
# Subtest: should refuse a fix commit when it does not exist in this branch
ok 13 - should refuse a fix commit when it does not exist in this branch
  ---
  duration_ms: 0.1599
  type: 'test'
  ...
# Subtest: should refuse a commit prefix when two commits of the branch share it
ok 14 - should refuse a commit prefix when two commits of the branch share it
  ---
  duration_ms: 0.127173
  type: 'test'
  ...
# Subtest: should refuse a commit prefix when it is shorter than seven characters
ok 15 - should refuse a commit prefix when it is shorter than seven characters
  ---
  duration_ms: 0.08274
  type: 'test'
  ...
# Subtest: should accept the reviewed commit when it is written as the full sha
ok 16 - should accept the reviewed commit when it is written as the full sha
  ---
  duration_ms: 0.067949
  type: 'test'
  ...
# Subtest: should refuse a later round when its commit is older than the round before it
ok 17 - should refuse a later round when its commit is older than the round before it
  ---
  duration_ms: 0.200757
  type: 'test'
  ...
# Subtest: should refuse an empty list of reviews when the branch has product code
ok 18 - should refuse an empty list of reviews when the branch has product code
  ---
  duration_ms: 0.059553
  type: 'test'
  ...
# Subtest: should pass when the only later product commit is listed as the fix of a finding
ok 19 - should pass when the only later pro
... [cut: the output was 10149 chars; the first and last 4000 are kept] ...
it changes behavior
  ---
  duration_ms: 0.06139
  type: 'test'
  ...
# Subtest: should treat a file as product when its name only looks like docs
ok 30 - should treat a file as product when its name only looks like docs
  ---
  duration_ms: 0.047238
  type: 'test'
  ...
# Subtest: should pass when every severity is closed by a fix commit
ok 31 - should pass when every severity is closed by a fix commit
  ---
  duration_ms: 0.110518
  type: 'test'
  ...
# Subtest: should pass when a critical finding has the saved answer of the user
ok 32 - should pass when a critical finding has the saved answer of the user
  ---
  duration_ms: 0.1206
  type: 'test'
  ...
# Subtest: should name the finding when a finding above low is only kept with a reason
ok 33 - should name the finding when a finding above low is only kept with a reason
  ---
  duration_ms: 0.097039
  type: 'test'
  ...
# Subtest: should name the finding when the proof for its state is missing
ok 34 - should name the finding when the proof for its state is missing
  ---
  duration_ms: 0.126899
  type: 'test'
  ...
# Subtest: should refuse an accepted finding when its answer is not saved or is empty
ok 35 - should refuse an accepted finding when its answer is not saved or is empty
  ---
  duration_ms: 0.112183
  type: 'test'
  ...
# Subtest: should refuse a reason when it is only spaces
ok 36 - should refuse a reason when it is only spaces
  ---
  duration_ms: 0.677649
  type: 'test'
  ...
# Subtest: should pass with a note and no record when only docs and tests changed
ok 37 - should pass with a note and no record when only docs and tests changed
  ---
  duration_ms: 0.126053
  type: 'test'
  ...
# Subtest: should pass when the user saved answer gives a reason to skip
ok 38 - should pass when the user saved answer gives a reason to skip
  ---
  duration_ms: 0.143213
  type: 'test'
  ...
# Subtest: should refuse a skip when the answer is not saved or gives no reason
ok 39 - should refuse a skip when the answer is not saved or gives no reason
  ---
  duration_ms: 0.071267
  type: 'test'
  ...
# Subtest: should still ask for a review when product code comes after the skipped commit
ok 40 - should still ask for a review when product code comes after the skipped commit
  ---
  duration_ms: 0.056479
  type: 'test'
  ...
# Subtest: should stay open when a late product fix gets its own round
ok 41 - should stay open when a late product fix gets its own round
  ---
  duration_ms: 0.064651
  type: 'test'
  ...
# Subtest: should refuse a late product fix when two rounds already passed before it
ok 42 - should refuse a late product fix when two rounds already passed before it
  ---
  duration_ms: 0.061386
  type: 'test'
  ...
# Subtest: should stay open when a late product fix is listed under a finding of an earlier round
ok 43 - should stay open when a late product fix is listed under a finding of an earlier round
  ---
  duration_ms: 0.068079
  type: 'test'
  ...
# Subtest: should refuse the commits of a side branch when it was merged after the review and sorts before the reviewed commit
ok 44 - should refuse the commits of a side branch when it was merged after the review and sorts before the reviewed commit
  ---
  duration_ms: 0.087327
  type: 'test'
  ...
# Subtest: should refuse a fix commit when it changes no file
ok 45 - should refuse a fix commit when it changes no file
  ---
  duration_ms: 0.061987
  type: 'test'
  ...
# Subtest: should say that the branch has no commit of its own when the list is empty
ok 46 - should say that the branch has no commit of its own when the list is empty
  ---
  duration_ms: 0.113557
  type: 'test'
  ...
# Subtest: should say that a commit on the default branch needs no round when a round names one
ok 47 - should say that a commit on the default branch needs no round when a round names one
  ---
  duration_ms: 0.06758
  type: 'test'
  ...
1..47
# tests 47
# suites 0
# pass 47
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 132.616874
```

## Delta
<!-- verify: written by verify.mjs; sha256:86cbd60c1df30e20 -->
env: cloud (local shell)
run: node --test skills/dev-workflow/review.test.mjs skills/dev-workflow/branch.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Delta
```
TAP version 13
# Subtest: should list the commits of the branch oldest first when two are on top of main
ok 1 - should list the commits of the branch oldest first when two are on top of main
  ---
  duration_ms: 481.508855
  type: 'test'
  ...
# Subtest: should return an empty list when the branch has no commit of its own
ok 2 - should return an empty list when the branch has no commit of its own
  ---
  duration_ms: 107.87578
  type: 'test'
  ...
# Subtest: should leave out the commits of main and give the merge no files when the merge is clean
ok 3 - should leave out the commits of main and give the merge no files when the merge is clean
  ---
  duration_ms: 617.572647
  type: 'test'
  ...
# Subtest: should list only the conflicted file when a merge was resolved by hand
ok 4 - should list only the conflicted file when a merge was resolved by hand
  ---
  duration_ms: 535.260413
  type: 'test'
  ...
# Subtest: should list a file when the merge edits it although it had no conflict
ok 5 - should list a file when the merge edits it although it had no conflict
  ---
  duration_ms: 543.073921
  type: 'test'
  ...
# Subtest: should list both paths when a commit deletes one file and renames another
ok 6 - should list both paths when a commit deletes one file and renames another
  ---
  duration_ms: 300.41052
  type: 'test'
  ...
# Subtest: should return paths unquoted when they hold spaces and non-ASCII letters
ok 7 - should return paths unquoted when they hold spaces and non-ASCII letters
  ---
  duration_ms: 274.244506
  type: 'test'
  ...
# Subtest: should return the same commits when the user git config changes the output
ok 8 - should return the same commits when the user git config changes the output
  ---
  duration_ms: 931.189913
  type: 'test'
  ...
# Subtest: should return origin/HEAD first when the remote default branch and main both exist
ok 9 - should return origin/HEAD first when the remote default branch and main both exist
  ---
  duration_ms: 76.398634
  type: 'test'
  ...
# Subtest: should return main when there is no remote
ok 10 - should return main when there is no remote
  ---
  duration_ms: 84.590117
  type: 'test'
  ...
# Subtest: should return null when the repo has no default branch
ok 11 - should return null when the repo has no default branch
  ---
  duration_ms: 140.975083
  type: 'test'
  ...
# Subtest: should give no file when a clean merge is read by its sides
ok 12 - should give no file when a clean merge is read by its sides
  ---
  duration_ms: 1085.798997
  type: 'test'
  ...
# Subtest: should name each file changed by both sides or by the merge itself when a merge is read by its sides
ok 13 - should name each file changed by both sides or by the merge itself when a merge is read by its sides
  ---
  duration_ms: 679.48799
  type: 'test'
  ...
# Subtest: should name a file when the merge threw away the change of one side
ok 14 - should name a file when the merge threw away the change of one side
  ---
  duration_ms: 436.820714
  type: 'test'
  ...
# Subtest: should name every file that differs from a parent when the two sides share no history
ok 15 - should name every file that differs from a parent when the two sides share no history
  ---
  duration_ms: 252.576589
  type: 'test'
  ...
# Subtest: should list what a merge of three parents brought in when git cannot redo it
ok 16 - should list what a merge of three parents brought in when git cannot redo it
  ---
  duration_ms: 522.634049
  type: 'test'
  ...
# Subtest: should read a merge by its sides when git does not know merge-tree --write-tree
ok 17 - should read a merge by its sides when git does not know merge-tree --write-tree
  ---
  duration_ms: 506.069035
  type: 'test'
  ...
# Subtest: should list the file when one side deleted it and the merge kept the changed one
ok 18 - should list the file when one side deleted it and the merge kept the changed one
  ---
  duration_ms: 518.844787
  type: 'test'
  ...
# Subtest: should list the file 
... [cut: the output was 14774 chars; the first and last 4000 are kept] ...
changes behavior
  ---
  duration_ms: 0.058339
  type: 'test'
  ...
# Subtest: should treat a file as product when its name only looks like docs
ok 51 - should treat a file as product when its name only looks like docs
  ---
  duration_ms: 0.045113
  type: 'test'
  ...
# Subtest: should pass when every severity is closed by a fix commit
ok 52 - should pass when every severity is closed by a fix commit
  ---
  duration_ms: 3.071176
  type: 'test'
  ...
# Subtest: should pass when a critical finding has the saved answer of the user
ok 53 - should pass when a critical finding has the saved answer of the user
  ---
  duration_ms: 0.183758
  type: 'test'
  ...
# Subtest: should name the finding when a finding above low is only kept with a reason
ok 54 - should name the finding when a finding above low is only kept with a reason
  ---
  duration_ms: 0.128428
  type: 'test'
  ...
# Subtest: should name the finding when the proof for its state is missing
ok 55 - should name the finding when the proof for its state is missing
  ---
  duration_ms: 0.198721
  type: 'test'
  ...
# Subtest: should refuse an accepted finding when its answer is not saved or is empty
ok 56 - should refuse an accepted finding when its answer is not saved or is empty
  ---
  duration_ms: 0.126551
  type: 'test'
  ...
# Subtest: should refuse a reason when it is only spaces
ok 57 - should refuse a reason when it is only spaces
  ---
  duration_ms: 0.174515
  type: 'test'
  ...
# Subtest: should pass with a note and no record when only docs and tests changed
ok 58 - should pass with a note and no record when only docs and tests changed
  ---
  duration_ms: 0.111215
  type: 'test'
  ...
# Subtest: should pass when the user saved answer gives a reason to skip
ok 59 - should pass when the user saved answer gives a reason to skip
  ---
  duration_ms: 0.141036
  type: 'test'
  ...
# Subtest: should refuse a skip when the answer is not saved or gives no reason
ok 60 - should refuse a skip when the answer is not saved or gives no reason
  ---
  duration_ms: 0.074072
  type: 'test'
  ...
# Subtest: should still ask for a review when product code comes after the skipped commit
ok 61 - should still ask for a review when product code comes after the skipped commit
  ---
  duration_ms: 0.05953
  type: 'test'
  ...
# Subtest: should stay open when a late product fix gets its own round
ok 62 - should stay open when a late product fix gets its own round
  ---
  duration_ms: 0.079136
  type: 'test'
  ...
# Subtest: should refuse a late product fix when two rounds already passed before it
ok 63 - should refuse a late product fix when two rounds already passed before it
  ---
  duration_ms: 0.095441
  type: 'test'
  ...
# Subtest: should stay open when a late product fix is listed under a finding of an earlier round
ok 64 - should stay open when a late product fix is listed under a finding of an earlier round
  ---
  duration_ms: 0.08346
  type: 'test'
  ...
# Subtest: should refuse the commits of a side branch when it was merged after the review and sorts before the reviewed commit
ok 65 - should refuse the commits of a side branch when it was merged after the review and sorts before the reviewed commit
  ---
  duration_ms: 0.114668
  type: 'test'
  ...
# Subtest: should refuse a fix commit when it changes no file
ok 66 - should refuse a fix commit when it changes no file
  ---
  duration_ms: 0.068555
  type: 'test'
  ...
# Subtest: should say that the branch has no commit of its own when the list is empty
ok 67 - should say that the branch has no commit of its own when the list is empty
  ---
  duration_ms: 0.084063
  type: 'test'
  ...
# Subtest: should say that a commit on the default branch needs no round when a round names one
ok 68 - should say that a commit on the default branch needs no round when a round names one
  ---
  duration_ms: 0.065646
  type: 'test'
  ...
1..68
# tests 68
# suites 0
# pass 68
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 9986.425594
```

## Merge
<!-- verify: written by verify.mjs; sha256:4dc51233415df629 -->
env: cloud (local shell)
run: node --test skills/dev-workflow/branch.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Merge
```
TAP version 13
# Subtest: should list the commits of the branch oldest first when two are on top of main
ok 1 - should list the commits of the branch oldest first when two are on top of main
  ---
  duration_ms: 234.267671
  type: 'test'
  ...
# Subtest: should return an empty list when the branch has no commit of its own
ok 2 - should return an empty list when the branch has no commit of its own
  ---
  duration_ms: 80.688271
  type: 'test'
  ...
# Subtest: should leave out the commits of main and give the merge no files when the merge is clean
ok 3 - should leave out the commits of main and give the merge no files when the merge is clean
  ---
  duration_ms: 258.858728
  type: 'test'
  ...
# Subtest: should list only the conflicted file when a merge was resolved by hand
ok 4 - should list only the conflicted file when a merge was resolved by hand
  ---
  duration_ms: 275.705684
  type: 'test'
  ...
# Subtest: should list a file when the merge edits it although it had no conflict
ok 5 - should list a file when the merge edits it although it had no conflict
  ---
  duration_ms: 404.909388
  type: 'test'
  ...
# Subtest: should list both paths when a commit deletes one file and renames another
ok 6 - should list both paths when a commit deletes one file and renames another
  ---
  duration_ms: 220.441511
  type: 'test'
  ...
# Subtest: should return paths unquoted when they hold spaces and non-ASCII letters
ok 7 - should return paths unquoted when they hold spaces and non-ASCII letters
  ---
  duration_ms: 240.824287
  type: 'test'
  ...
# Subtest: should return the same commits when the user git config changes the output
ok 8 - should return the same commits when the user git config changes the output
  ---
  duration_ms: 735.710251
  type: 'test'
  ...
# Subtest: should return origin/HEAD first when the remote default branch and main both exist
ok 9 - should return origin/HEAD first when the remote default branch and main both exist
  ---
  duration_ms: 75.661366
  type: 'test'
  ...
# Subtest: should return main when there is no remote
ok 10 - should return main when there is no remote
  ---
  duration_ms: 92.321893
  type: 'test'
  ...
# Subtest: should return null when the repo has no default branch
ok 11 - should return null when the repo has no default branch
  ---
  duration_ms: 114.66563
  type: 'test'
  ...
# Subtest: should give no file when a clean merge is read by its sides
ok 12 - should give no file when a clean merge is read by its sides
  ---
  duration_ms: 602.842204
  type: 'test'
  ...
# Subtest: should name each file changed by both sides or by the merge itself when a merge is read by its sides
ok 13 - should name each file changed by both sides or by the merge itself when a merge is read by its sides
  ---
  duration_ms: 757.775769
  type: 'test'
  ...
# Subtest: should name a file when the merge threw away the change of one side
ok 14 - should name a file when the merge threw away the change of one side
  ---
  duration_ms: 839.962492
  type: 'test'
  ...
# Subtest: should name every file that differs from a parent when the two sides share no history
ok 15 - should name every file that differs from a parent when the two sides share no history
  ---
  duration_ms: 460.820912
  type: 'test'
  ...
# Subtest: should list what a merge of three parents brought in when git cannot redo it
ok 16 - should list what a merge of three parents brought in when git cannot redo it
  ---
  duration_ms: 742.920968
  type: 'test'
  ...
# Subtest: should read a merge by its sides when git does not know merge-tree --write-tree
ok 17 - should read a merge by its sides when git does not know merge-tree --write-tree
  ---
  duration_ms: 832.396949
  type: 'test'
  ...
# Subtest: should list the file when one side deleted it and the merge kept the changed one
ok 18 - should list the file when one side deleted it and the merge kept the changed one
  ---
  duration_ms: 849.993386
  type: 'test'
  ...
# Subtest: should list the file when both sides changed a binary file and the merge kept ours
ok 19 - should list the file when both sides changed a binary file and the merge kept ours
  ---
  duration_ms: 957.514958
  type: 'test'
  ...
# Subtest: should list the file when a merge with two bases was edited by hand
ok 20 - should list the file when a merge with two bases was edited by hand
  ---
  duration_ms: 969.499377
  type: 'test'
  ...
# Subtest: should list a submodule when its ignore setting hides it from git diff
ok 21 - should list a submodule when its ignore setting hides it from git diff
  ---
  duration_ms: 430.474727
  type: 'test'
  ...
1..21
# tests 21
# suites 0
# pass 21
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 10280.165599
```

## DocFiles
<!-- verify: written by verify.mjs; sha256:2eeb9f57ed6a6486 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/d741f8852c3400da8c65543fb133595b63ef6d35/check-runs (check "node 26 on macos-latest")
result: pass
expect: exit 0
```
name: node 26 on macos-latest
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/51360336313/job/158727327376
```

## Findings
<!-- verify: written by verify.mjs; sha256:52d2427d3b705f8e -->
env: cloud (local shell)
run: node --test skills/dev-workflow/review.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Findings
```
TAP version 13
# Subtest: should return every round in order when the record of one subagent is well formed
ok 1 - should return every round in order when the record of one subagent is well formed
  ---
  duration_ms: 2.863582
  type: 'test'
  ...
# Subtest: should pass when a zero-trust-review record has findings of every state and severity
ok 2 - should pass when a zero-trust-review record has findings of every state and severity
  ---
  duration_ms: 2.11871
  type: 'test'
  ...
# Subtest: should report an unknown key with its name when the record has one at any level
ok 3 - should report an unknown key with its name when the record has one at any level
  ---
  duration_ms: 0.484537
  type: 'test'
  ...
# Subtest: should name the finding when its severity or state is not one of the allowed values
ok 4 - should name the finding when its severity or state is not one of the allowed values
  ---
  duration_ms: 0.288442
  type: 'test'
  ...
# Subtest: should refuse the second use of an id when two rounds repeat a finding id
ok 5 - should refuse the second use of an id when two rounds repeat a finding id
  ---
  duration_ms: 0.344046
  type: 'test'
  ...
# Subtest: should refuse a skipped round when it also names a reviewer or findings
ok 6 - should refuse a skipped round when it also names a reviewer or findings
  ---
  duration_ms: 0.309289
  type: 'test'
  ...
# Subtest: should return one missing-file error when there is no record
ok 7 - should return one missing-file error when there is no record
  ---
  duration_ms: 1.757245
  type: 'test'
  ...
# Subtest: should refuse the record when it is not readable JSON of the right shape
ok 8 - should refuse the record when it is not readable JSON of the right shape
  ---
  duration_ms: 0.283409
  type: 'test'
  ...
# Subtest: should name the round when it has no reviewer or an empty one
ok 9 - should name the round when it has no reviewer or an empty one
  ---
  duration_ms: 0.489365
  type: 'test'
  ...
# Subtest: should name the round when it has no findings and no clear noFindings mark
ok 10 - should name the round when it has no findings and no clear noFindings mark
  ---
  duration_ms: 0.432243
  type: 'test'
  ...
# Subtest: should refuse the round when noFindings is true beside findings
ok 11 - should refuse the round when noFindings is true beside findings
  ---
  duration_ms: 0.235643
  type: 'test'
  ...
# Subtest: should refuse the reviewed commit when it is not in this branch
ok 12 - should refuse the reviewed commit when it is not in this branch
  ---
  duration_ms: 0.204347
  type: 'test'
  ...
# Subtest: should refuse a fix commit when it does not exist in this branch
ok 13 - should refuse a fix commit when it does not exist in this branch
  ---
  duration_ms: 0.168469
  type: 'test'
  ...
# Subtest: should refuse a commit prefix when two commits of the branch share it
ok 14 - should refuse a commit prefix when two commits of the branch share it
  ---
  duration_ms: 0.215953
  type: 'test'
  ...
# Subtest: should refuse a commit prefix when it is shorter than seven characters
ok 15 - should refuse a commit prefix when it is shorter than seven characters
  ---
  duration_ms: 0.136687
  type: 'test'
  ...
# Subtest: should accept the reviewed commit when it is written as the full sha
ok 16 - should accept the reviewed commit when it is written as the full sha
  ---
  duration_ms: 0.16078
  type: 'test'
  ...
# Subtest: should refuse a later round when its commit is older than the round before it
ok 17 - should refuse a later round when its commit is older than the round before it
  ---
  duration_ms: 0.409383
  type: 'test'
  ...
# Subtest: should refuse an empty list of reviews when the branch has product code
ok 18 - should refuse an empty list of reviews when the branch has product code
  ---
  duration_ms: 0.108727
  type: 'test'
  ...
# Subtest: should pass when the only later product commit is listed as the fix of a finding
ok 19 - should pass when the only later pr
... [cut: the output was 10150 chars; the first and last 4000 are kept] ...
en it changes behavior
  ---
  duration_ms: 0.081177
  type: 'test'
  ...
# Subtest: should treat a file as product when its name only looks like docs
ok 30 - should treat a file as product when its name only looks like docs
  ---
  duration_ms: 0.066373
  type: 'test'
  ...
# Subtest: should pass when every severity is closed by a fix commit
ok 31 - should pass when every severity is closed by a fix commit
  ---
  duration_ms: 0.17004
  type: 'test'
  ...
# Subtest: should pass when a critical finding has the saved answer of the user
ok 32 - should pass when a critical finding has the saved answer of the user
  ---
  duration_ms: 0.179767
  type: 'test'
  ...
# Subtest: should name the finding when a finding above low is only kept with a reason
ok 33 - should name the finding when a finding above low is only kept with a reason
  ---
  duration_ms: 0.157119
  type: 'test'
  ...
# Subtest: should name the finding when the proof for its state is missing
ok 34 - should name the finding when the proof for its state is missing
  ---
  duration_ms: 0.182964
  type: 'test'
  ...
# Subtest: should refuse an accepted finding when its answer is not saved or is empty
ok 35 - should refuse an accepted finding when its answer is not saved or is empty
  ---
  duration_ms: 0.144336
  type: 'test'
  ...
# Subtest: should refuse a reason when it is only spaces
ok 36 - should refuse a reason when it is only spaces
  ---
  duration_ms: 0.092984
  type: 'test'
  ...
# Subtest: should pass with a note and no record when only docs and tests changed
ok 37 - should pass with a note and no record when only docs and tests changed
  ---
  duration_ms: 0.233816
  type: 'test'
  ...
# Subtest: should pass when the user saved answer gives a reason to skip
ok 38 - should pass when the user saved answer gives a reason to skip
  ---
  duration_ms: 0.2269
  type: 'test'
  ...
# Subtest: should refuse a skip when the answer is not saved or gives no reason
ok 39 - should refuse a skip when the answer is not saved or gives no reason
  ---
  duration_ms: 0.114853
  type: 'test'
  ...
# Subtest: should still ask for a review when product code comes after the skipped commit
ok 40 - should still ask for a review when product code comes after the skipped commit
  ---
  duration_ms: 0.089474
  type: 'test'
  ...
# Subtest: should stay open when a late product fix gets its own round
ok 41 - should stay open when a late product fix gets its own round
  ---
  duration_ms: 0.13548
  type: 'test'
  ...
# Subtest: should refuse a late product fix when two rounds already passed before it
ok 42 - should refuse a late product fix when two rounds already passed before it
  ---
  duration_ms: 0.1102
  type: 'test'
  ...
# Subtest: should stay open when a late product fix is listed under a finding of an earlier round
ok 43 - should stay open when a late product fix is listed under a finding of an earlier round
  ---
  duration_ms: 0.11086
  type: 'test'
  ...
# Subtest: should refuse the commits of a side branch when it was merged after the review and sorts before the reviewed commit
ok 44 - should refuse the commits of a side branch when it was merged after the review and sorts before the reviewed commit
  ---
  duration_ms: 0.171348
  type: 'test'
  ...
# Subtest: should refuse a fix commit when it changes no file
ok 45 - should refuse a fix commit when it changes no file
  ---
  duration_ms: 0.113106
  type: 'test'
  ...
# Subtest: should say that the branch has no commit of its own when the list is empty
ok 46 - should say that the branch has no commit of its own when the list is empty
  ---
  duration_ms: 0.106032
  type: 'test'
  ...
# Subtest: should say that a commit on the default branch needs no round when a round names one
ok 47 - should say that a commit on the default branch needs no round when a round names one
  ---
  duration_ms: 0.092674
  type: 'test'
  ...
1..47
# tests 47
# suites 0
# pass 47
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 149.158393
```

## Skip
<!-- verify: written by verify.mjs; sha256:8382d57fd30f789d -->
env: cloud (local shell)
run: node --test skills/dev-workflow/review.test.mjs skills/dev-workflow/review.e2e.test.mjs skills/dev-workflow/workflow.review.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Skip
```
TAP version 13
# Subtest: review step
    # Subtest: should walk tdd, review, verify and retro when each round of review is recorded
    ok 1 - should walk tdd, review, verify and retro when each round of review is recorded
      ---
      duration_ms: 8296.27078
      type: 'test'
      ...
    # Subtest: should refuse skip and name the skipped field when the run is in review
    ok 2 - should refuse skip and name the skipped field when the run is in review
      ---
      duration_ms: 2103.196277
      type: 'test'
      ...
    # Subtest: should move to review with no mutation result when the quick checks pass with test quality on
    ok 3 - should move to review with no mutation result when the quick checks pass with test quality on
      ---
      duration_ms: 4454.425872
      type: 'test'
      ...
    # Subtest: should stay at tdd when a test is a tautology
    ok 4 - should stay at tdd when a test is a tautology
      ---
      duration_ms: 4000.308042
      type: 'test'
      ...
    # Subtest: should stay at tdd when the pull request body lacks its sections
    ok 5 - should stay at tdd when the pull request body lacks its sections
      ---
      duration_ms: 3504.732561
      type: 'test'
      ...
    # Subtest: should report the record and the quick checks together when both fail out of review
    ok 6 - should report the record and the quick checks together when both fail out of review
      ---
      duration_ms: 3882.962913
      type: 'test'
      ...
    # Subtest: should not start the mutation engine when the record is clean but a quick check fails
    ok 7 - should not start the mutation engine when the record is clean but a quick check fails
      ---
      duration_ms: 3913.851994
      type: 'test'
      ...
    # Subtest: should move to retro with no review check when the run was already at verify
    ok 8 - should move to retro with no review check when the run was already at verify
      ---
      duration_ms: 463.781466
      type: 'test'
      ...
    # Subtest: should ask for no review when the run was already at retro
    ok 9 - should ask for no review when the run was already at retro
      ---
      duration_ms: 454.563878
      type: 'test'
      ...
    # Subtest: should not reach verify when a run that was in tdd has no record
    ok 10 - should not reach verify when a run that was in tdd has no record
      ---
      duration_ms: 4334.887526
      type: 'test'
      ...
    1..10
ok 1 - review step
  ---
  duration_ms: 8297.2023
  type: 'suite'
  ...
# Subtest: should return every round in order when the record of one subagent is well formed
ok 2 - should return every round in order when the record of one subagent is well formed
  ---
  duration_ms: 4.430982
  type: 'test'
  ...
# Subtest: should pass when a zero-trust-review record has findings of every state and severity
ok 3 - should pass when a zero-trust-review record has findings of every state and severity
  ---
  duration_ms: 8.780838
  type: 'test'
  ...
# Subtest: should report an unknown key with its name when the record has one at any level
ok 4 - should report an unknown key with its name when the record has one at any level
  ---
  duration_ms: 0.449576
  type: 'test'
  ...
# Subtest: should name the finding when its severity or state is not one of the allowed values
ok 5 - should name the finding when its severity or state is not one of the allowed values
  ---
  duration_ms: 0.294301
  type: 'test'
  ...
# Subtest: should refuse the second use of an id when two rounds repeat a finding id
ok 6 - should refuse the second use of an id when two rounds repeat a finding id
  ---
  duration_ms: 0.327363
  type: 'test'
  ...
# Subtest: should refuse a skipped round when it also names a reviewer or findings
ok 7 - should refuse a skipped round when it also names a reviewer or findings
  ---
  duration_ms: 4.724441
  type: 'test'
  ...
# Subtest: should return one missing-file error when there is no record
ok 8 - should return one m
... [cut: the output was 14100 chars; the first and last 4000 are kept] ...
n_ms: 0.104165
  type: 'test'
  ...
# Subtest: should pass with a note and no record when only docs and tests changed
ok 38 - should pass with a note and no record when only docs and tests changed
  ---
  duration_ms: 0.188884
  type: 'test'
  ...
# Subtest: should pass when the user saved answer gives a reason to skip
ok 39 - should pass when the user saved answer gives a reason to skip
  ---
  duration_ms: 0.210858
  type: 'test'
  ...
# Subtest: should refuse a skip when the answer is not saved or gives no reason
ok 40 - should refuse a skip when the answer is not saved or gives no reason
  ---
  duration_ms: 0.110952
  type: 'test'
  ...
# Subtest: should still ask for a review when product code comes after the skipped commit
ok 41 - should still ask for a review when product code comes after the skipped commit
  ---
  duration_ms: 0.089571
  type: 'test'
  ...
# Subtest: should stay open when a late product fix gets its own round
ok 42 - should stay open when a late product fix gets its own round
  ---
  duration_ms: 0.154221
  type: 'test'
  ...
# Subtest: should refuse a late product fix when two rounds already passed before it
ok 43 - should refuse a late product fix when two rounds already passed before it
  ---
  duration_ms: 0.114031
  type: 'test'
  ...
# Subtest: should stay open when a late product fix is listed under a finding of an earlier round
ok 44 - should stay open when a late product fix is listed under a finding of an earlier round
  ---
  duration_ms: 0.138573
  type: 'test'
  ...
# Subtest: should refuse the commits of a side branch when it was merged after the review and sorts before the reviewed commit
ok 45 - should refuse the commits of a side branch when it was merged after the review and sorts before the reviewed commit
  ---
  duration_ms: 0.135703
  type: 'test'
  ...
# Subtest: should refuse a fix commit when it changes no file
ok 46 - should refuse a fix commit when it changes no file
  ---
  duration_ms: 2.169759
  type: 'test'
  ...
# Subtest: should say that the branch has no commit of its own when the list is empty
ok 47 - should say that the branch has no commit of its own when the list is empty
  ---
  duration_ms: 0.178069
  type: 'test'
  ...
# Subtest: should say that a commit on the default branch needs no round when a round names one
ok 48 - should say that a commit on the default branch needs no round when a round names one
  ---
  duration_ms: 0.172323
  type: 'test'
  ...
# Subtest: should name the refs it tried when the repo has no default branch
ok 49 - should name the refs it tried when the repo has no default branch
  ---
  duration_ms: 231.789389
  type: 'test'
  ...
# Subtest: should say it cannot read the commits when HEAD has no commit yet
ok 50 - should say it cannot read the commits when HEAD has no commit yet
  ---
  duration_ms: 239.125146
  type: 'test'
  ...
# Subtest: should say why the record cannot be read when the branch changes product code
ok 51 - should say why the record cannot be read when the branch changes product code
  ---
  duration_ms: 770.675881
  type: 'test'
  ...
# Subtest: should need no record, not even a readable one, when the branch changes only a test and docs
ok 52 - should need no record, not even a readable one, when the branch changes only a test and docs
  ---
  duration_ms: 3162.874191
  type: 'test'
  ...
# Subtest: should leave review on a skipped round when answers.md holds the reason of the user
ok 53 - should leave review on a skipped round when answers.md holds the reason of the user
  ---
  duration_ms: 1892.097628
  type: 'test'
  ...
# Subtest: should ask for a review of a later commit at verify when the run came through review, and not when it did not
ok 54 - should ask for a review of a later commit at verify when the run came through review, and not when it did not
  ---
  duration_ms: 1840.117445
  type: 'test'
  ...
1..54
# tests 63
# suites 1
# pass 63
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8394.75378
```

## Refuse
<!-- verify: written by verify.mjs; sha256:eb9848b3cbeb5ffa -->
env: cloud (local shell)
run: node --test skills/dev-workflow/review.test.mjs skills/dev-workflow/workflow.review.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Refuse
```
TAP version 13
# Subtest: should return every round in order when the record of one subagent is well formed
ok 1 - should return every round in order when the record of one subagent is well formed
  ---
  duration_ms: 3.144044
  type: 'test'
  ...
# Subtest: should pass when a zero-trust-review record has findings of every state and severity
ok 2 - should pass when a zero-trust-review record has findings of every state and severity
  ---
  duration_ms: 1.63206
  type: 'test'
  ...
# Subtest: should report an unknown key with its name when the record has one at any level
ok 3 - should report an unknown key with its name when the record has one at any level
  ---
  duration_ms: 0.292983
  type: 'test'
  ...
# Subtest: should name the finding when its severity or state is not one of the allowed values
ok 4 - should name the finding when its severity or state is not one of the allowed values
  ---
  duration_ms: 0.25303
  type: 'test'
  ...
# Subtest: should refuse the second use of an id when two rounds repeat a finding id
ok 5 - should refuse the second use of an id when two rounds repeat a finding id
  ---
  duration_ms: 0.235461
  type: 'test'
  ...
# Subtest: should refuse a skipped round when it also names a reviewer or findings
ok 6 - should refuse a skipped round when it also names a reviewer or findings
  ---
  duration_ms: 0.190899
  type: 'test'
  ...
# Subtest: should return one missing-file error when there is no record
ok 7 - should return one missing-file error when there is no record
  ---
  duration_ms: 0.271729
  type: 'test'
  ...
# Subtest: should refuse the record when it is not readable JSON of the right shape
ok 8 - should refuse the record when it is not readable JSON of the right shape
  ---
  duration_ms: 0.182792
  type: 'test'
  ...
# Subtest: should name the round when it has no reviewer or an empty one
ok 9 - should name the round when it has no reviewer or an empty one
  ---
  duration_ms: 0.274821
  type: 'test'
  ...
# Subtest: should name the round when it has no findings and no clear noFindings mark
ok 10 - should name the round when it has no findings and no clear noFindings mark
  ---
  duration_ms: 0.306212
  type: 'test'
  ...
# Subtest: should refuse the round when noFindings is true beside findings
ok 11 - should refuse the round when noFindings is true beside findings
  ---
  duration_ms: 0.138695
  type: 'test'
  ...
# Subtest: should refuse the reviewed commit when it is not in this branch
ok 12 - should refuse the reviewed commit when it is not in this branch
  ---
  duration_ms: 0.131474
  type: 'test'
  ...
# Subtest: should refuse a fix commit when it does not exist in this branch
ok 13 - should refuse a fix commit when it does not exist in this branch
  ---
  duration_ms: 0.111441
  type: 'test'
  ...
# Subtest: should refuse a commit prefix when two commits of the branch share it
ok 14 - should refuse a commit prefix when two commits of the branch share it
  ---
  duration_ms: 0.108753
  type: 'test'
  ...
# Subtest: should refuse a commit prefix when it is shorter than seven characters
ok 15 - should refuse a commit prefix when it is shorter than seven characters
  ---
  duration_ms: 0.114069
  type: 'test'
  ...
# Subtest: should accept the reviewed commit when it is written as the full sha
ok 16 - should accept the reviewed commit when it is written as the full sha
  ---
  duration_ms: 0.079457
  type: 'test'
  ...
# Subtest: should refuse a later round when its commit is older than the round before it
ok 17 - should refuse a later round when its commit is older than the round before it
  ---
  duration_ms: 0.217623
  type: 'test'
  ...
# Subtest: should refuse an empty list of reviews when the branch has product code
ok 18 - should refuse an empty list of reviews when the branch has product code
  ---
  duration_ms: 0.063297
  type: 'test'
  ...
# Subtest: should pass when the only later product commit is listed as the fix of a finding
ok 19 - should pass when the only later pr
... [cut: the output was 11583 chars; the first and last 4000 are kept] ...
n_ms: 0.647818
  type: 'test'
  ...
# Subtest: should pass with a note and no record when only docs and tests changed
ok 37 - should pass with a note and no record when only docs and tests changed
  ---
  duration_ms: 0.170779
  type: 'test'
  ...
# Subtest: should pass when the user saved answer gives a reason to skip
ok 38 - should pass when the user saved answer gives a reason to skip
  ---
  duration_ms: 0.154187
  type: 'test'
  ...
# Subtest: should refuse a skip when the answer is not saved or gives no reason
ok 39 - should refuse a skip when the answer is not saved or gives no reason
  ---
  duration_ms: 0.081893
  type: 'test'
  ...
# Subtest: should still ask for a review when product code comes after the skipped commit
ok 40 - should still ask for a review when product code comes after the skipped commit
  ---
  duration_ms: 0.060765
  type: 'test'
  ...
# Subtest: should stay open when a late product fix gets its own round
ok 41 - should stay open when a late product fix gets its own round
  ---
  duration_ms: 0.068365
  type: 'test'
  ...
# Subtest: should refuse a late product fix when two rounds already passed before it
ok 42 - should refuse a late product fix when two rounds already passed before it
  ---
  duration_ms: 0.063309
  type: 'test'
  ...
# Subtest: should stay open when a late product fix is listed under a finding of an earlier round
ok 43 - should stay open when a late product fix is listed under a finding of an earlier round
  ---
  duration_ms: 0.070366
  type: 'test'
  ...
# Subtest: should refuse the commits of a side branch when it was merged after the review and sorts before the reviewed commit
ok 44 - should refuse the commits of a side branch when it was merged after the review and sorts before the reviewed commit
  ---
  duration_ms: 0.084626
  type: 'test'
  ...
# Subtest: should refuse a fix commit when it changes no file
ok 45 - should refuse a fix commit when it changes no file
  ---
  duration_ms: 0.059628
  type: 'test'
  ...
# Subtest: should say that the branch has no commit of its own when the list is empty
ok 46 - should say that the branch has no commit of its own when the list is empty
  ---
  duration_ms: 0.065171
  type: 'test'
  ...
# Subtest: should say that a commit on the default branch needs no round when a round names one
ok 47 - should say that a commit on the default branch needs no round when a round names one
  ---
  duration_ms: 0.099094
  type: 'test'
  ...
# Subtest: should name the refs it tried when the repo has no default branch
ok 48 - should name the refs it tried when the repo has no default branch
  ---
  duration_ms: 192.344476
  type: 'test'
  ...
# Subtest: should say it cannot read the commits when HEAD has no commit yet
ok 49 - should say it cannot read the commits when HEAD has no commit yet
  ---
  duration_ms: 174.037075
  type: 'test'
  ...
# Subtest: should say why the record cannot be read when the branch changes product code
ok 50 - should say why the record cannot be read when the branch changes product code
  ---
  duration_ms: 495.669666
  type: 'test'
  ...
# Subtest: should need no record, not even a readable one, when the branch changes only a test and docs
ok 51 - should need no record, not even a readable one, when the branch changes only a test and docs
  ---
  duration_ms: 1271.910229
  type: 'test'
  ...
# Subtest: should leave review on a skipped round when answers.md holds the reason of the user
ok 52 - should leave review on a skipped round when answers.md holds the reason of the user
  ---
  duration_ms: 1896.29639
  type: 'test'
  ...
# Subtest: should ask for a review of a later commit at verify when the run came through review, and not when it did not
ok 53 - should ask for a review of a later commit at verify when the run came through review, and not when it did not
  ---
  duration_ms: 1560.071351
  type: 'test'
  ...
1..53
# tests 53
# suites 0
# pass 53
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 5718.980529
```

## Late
<!-- verify: written by verify.mjs; sha256:29ebc4dd49e3f495 -->
env: cloud (local shell)
run: node --test skills/dev-workflow/review.e2e.test.mjs skills/dev-workflow/workflow.review.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Late
```
TAP version 13
# Subtest: review step
    # Subtest: should walk tdd, review, verify and retro when each round of review is recorded
    ok 1 - should walk tdd, review, verify and retro when each round of review is recorded
      ---
      duration_ms: 8715.999157
      type: 'test'
      ...
    # Subtest: should refuse skip and name the skipped field when the run is in review
    ok 2 - should refuse skip and name the skipped field when the run is in review
      ---
      duration_ms: 3245.696015
      type: 'test'
      ...
    # Subtest: should move to review with no mutation result when the quick checks pass with test quality on
    ok 3 - should move to review with no mutation result when the quick checks pass with test quality on
      ---
      duration_ms: 4871.177174
      type: 'test'
      ...
    # Subtest: should stay at tdd when a test is a tautology
    ok 4 - should stay at tdd when a test is a tautology
      ---
      duration_ms: 4391.459437
      type: 'test'
      ...
    # Subtest: should stay at tdd when the pull request body lacks its sections
    ok 5 - should stay at tdd when the pull request body lacks its sections
      ---
      duration_ms: 3820.591839
      type: 'test'
      ...
    # Subtest: should report the record and the quick checks together when both fail out of review
    ok 6 - should report the record and the quick checks together when both fail out of review
      ---
      duration_ms: 4575.342562
      type: 'test'
      ...
    # Subtest: should not start the mutation engine when the record is clean but a quick check fails
    ok 7 - should not start the mutation engine when the record is clean but a quick check fails
      ---
      duration_ms: 4105.347152
      type: 'test'
      ...
    # Subtest: should move to retro with no review check when the run was already at verify
    ok 8 - should move to retro with no review check when the run was already at verify
      ---
      duration_ms: 802.329805
      type: 'test'
      ...
    # Subtest: should ask for no review when the run was already at retro
    ok 9 - should ask for no review when the run was already at retro
      ---
      duration_ms: 752.422905
      type: 'test'
      ...
    # Subtest: should not reach verify when a run that was in tdd has no record
    ok 10 - should not reach verify when a run that was in tdd has no record
      ---
      duration_ms: 4590.578226
      type: 'test'
      ...
    1..10
ok 1 - review step
  ---
  duration_ms: 8719.408488
  type: 'suite'
  ...
# Subtest: should name the refs it tried when the repo has no default branch
ok 2 - should name the refs it tried when the repo has no default branch
  ---
  duration_ms: 274.728187
  type: 'test'
  ...
# Subtest: should say it cannot read the commits when HEAD has no commit yet
ok 3 - should say it cannot read the commits when HEAD has no commit yet
  ---
  duration_ms: 370.750344
  type: 'test'
  ...
# Subtest: should say why the record cannot be read when the branch changes product code
ok 4 - should say why the record cannot be read when the branch changes product code
  ---
  duration_ms: 1232.162352
  type: 'test'
  ...
# Subtest: should need no record, not even a readable one, when the branch changes only a test and docs
ok 5 - should need no record, not even a readable one, when the branch changes only a test and docs
  ---
  duration_ms: 3160.248665
  type: 'test'
  ...
# Subtest: should leave review on a skipped round when answers.md holds the reason of the user
ok 6 - should leave review on a skipped round when answers.md holds the reason of the user
  ---
  duration_ms: 1748.907654
  type: 'test'
  ...
# Subtest: should ask for a review of a later commit at verify when the run came through review, and not when it did not
ok 7 - should ask for a review of a later commit at verify when the run came through review, and not when it did not
  ---
  duration_ms: 1930.481306
  type: 'test'
  ...
1..7
# tests 16
# suites 1
# pass 16
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8858.791433
```

## OldRuns
<!-- verify: written by verify.mjs; sha256:daaa1a99a233d08b -->
env: cloud (local shell)
run: node --test skills/dev-workflow/review.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with OldRuns
```
TAP version 13
# Subtest: review step
    # Subtest: should walk tdd, review, verify and retro when each round of review is recorded
    ok 1 - should walk tdd, review, verify and retro when each round of review is recorded
      ---
      duration_ms: 5716.228494
      type: 'test'
      ...
    # Subtest: should refuse skip and name the skipped field when the run is in review
    ok 2 - should refuse skip and name the skipped field when the run is in review
      ---
      duration_ms: 2202.059739
      type: 'test'
      ...
    # Subtest: should move to review with no mutation result when the quick checks pass with test quality on
    ok 3 - should move to review with no mutation result when the quick checks pass with test quality on
      ---
      duration_ms: 3630.151573
      type: 'test'
      ...
    # Subtest: should stay at tdd when a test is a tautology
    ok 4 - should stay at tdd when a test is a tautology
      ---
      duration_ms: 3332.326184
      type: 'test'
      ...
    # Subtest: should stay at tdd when the pull request body lacks its sections
    ok 5 - should stay at tdd when the pull request body lacks its sections
      ---
      duration_ms: 2912.014096
      type: 'test'
      ...
    # Subtest: should report the record and the quick checks together when both fail out of review
    ok 6 - should report the record and the quick checks together when both fail out of review
      ---
      duration_ms: 3243.425842
      type: 'test'
      ...
    # Subtest: should not start the mutation engine when the record is clean but a quick check fails
    ok 7 - should not start the mutation engine when the record is clean but a quick check fails
      ---
      duration_ms: 3238.34865
      type: 'test'
      ...
    # Subtest: should move to retro with no review check when the run was already at verify
    ok 8 - should move to retro with no review check when the run was already at verify
      ---
      duration_ms: 559.076102
      type: 'test'
      ...
    # Subtest: should ask for no review when the run was already at retro
    ok 9 - should ask for no review when the run was already at retro
      ---
      duration_ms: 475.611388
      type: 'test'
      ...
    # Subtest: should not reach verify when a run that was in tdd has no record
    ok 10 - should not reach verify when a run that was in tdd has no record
      ---
      duration_ms: 3254.426739
      type: 'test'
      ...
    1..10
ok 1 - review step
  ---
  duration_ms: 5717.445785
  type: 'suite'
  ...
1..1
# tests 10
# suites 1
# pass 10
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 5847.095839
```

## Resume
<!-- verify: written by verify.mjs; sha256:0402d81790f87ca0 -->
env: cloud (local shell)
run: node --test skills/dev-workflow/workflow.test.mjs skills/dev-workflow/steps.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Resume
```
TAP version 13
# Subtest: should list the steps in the agreed order when the table is read (Order)
ok 1 - should list the steps in the agreed order when the table is read (Order)
  ---
  duration_ms: 6.740517
  type: 'test'
  ...
# Subtest: should move one step at a time when each gate has its evidence (Order, Gate)
ok 2 - should move one step at a time when each gate has its evidence (Order, Gate)
  ---
  duration_ms: 0.436606
  type: 'test'
  ...
# Subtest: should refuse to move on and name the missing evidence when a gate has none (Gate)
ok 3 - should refuse to move on and name the missing evidence when a gate has none (Gate)
  ---
  duration_ms: 0.344626
  type: 'test'
  ...
# Subtest: should need measure.md too when the run was opened for speed or size work (Facts)
ok 4 - should need measure.md too when the run was opened for speed or size work (Facts)
  ---
  duration_ms: 0.173435
  type: 'test'
  ...
# Subtest: should need the user choice on the board when the board itself is valid (Board)
ok 5 - should need the user choice on the board when the board itself is valid (Board)
  ---
  duration_ms: 0.135055
  type: 'test'
  ...
# Subtest: should skip the board only when a user answer gives a reason (ShortPath, Gate)
ok 6 - should skip the board only when a user answer gives a reason (ShortPath, Gate)
  ---
  duration_ms: 0.359752
  type: 'test'
  ...
# Subtest: should never skip the DoD, verify or retro steps when asked to (ShortPath)
ok 7 - should never skip the DoD, verify or retro steps when asked to (ShortPath)
  ---
  duration_ms: 0.149396
  type: 'test'
  ...
# Subtest: should infer the step from repo evidence when the run folder is gone (Resume)
ok 8 - should infer the step from repo evidence when the run folder is gone (Resume)
  ---
  duration_ms: 0.109312
  type: 'test'
  ...
# Subtest: should never resume past a step whose evidence is missing when later evidence exists (Resume)
ok 9 - should never resume past a step whose evidence is missing when later evidence exists (Resume)
  ---
  duration_ms: 0.976117
  type: 'test'
  ...
# Subtest: should refuse to skip any step but the board when the user answer gives a reason (ShortPath, Gate)
ok 10 - should refuse to skip any step but the board when the user answer gives a reason (ShortPath, Gate)
  ---
  duration_ms: 0.539805
  type: 'test'
  ...
# Subtest: should report the gate of each step without moving when gate is asked
ok 11 - should report the gate of each step without moving when gate is asked
  ---
  duration_ms: 0.153342
  type: 'test'
  ...
# Subtest: should read the chosen variant id when the board answer starts with it (Board)
ok 12 - should read the chosen variant id when the board answer starts with it (Board)
  ---
  duration_ms: 0.271837
  type: 'test'
  ...
# Subtest: should mark the run reviewed when it leaves the step review and only then
ok 13 - should mark the run reviewed when it leaves the step review and only then
  ---
  duration_ms: 0.15175
  type: 'test'
  ...
# Subtest: should refuse to leave verify when the evidence holds a review error
ok 14 - should refuse to leave verify when the evidence holds a review error
  ---
  duration_ms: 0.104178
  type: 'test'
  ...
# Subtest: should name the pull request body and the review together when both are wrong in the step review
ok 15 - should name the pull request body and the review together when both are wrong in the step review
  ---
  duration_ms: 0.18967
  type: 'test'
  ...
# Subtest: should name the skipped field of the record when skip is asked in the step review
ok 16 - should name the skipped field of the record when skip is asked in the step review
  ---
  duration_ms: 0.08843
  type: 'test'
  ...
# Subtest: should walk every step to done when each gate gets its evidence (Order, Gate, Board, Verify, RetroFirst)
ok 17 - should walk every step to done when each gate gets its evidence (Order, Gate, Board, Verify, RetroFirst)
  ---
  duration_ms: 1256.020188
  type: 'test'
  ...
# Subtest: should resume at the step the repo shows when the run folder is gone (Resume)
ok 18 - should resume at the step the repo shows when the run folder is gone (Resume)
  ---
  duration_ms: 190.722234
  type: 'test'
  ...
# Subtest: should skip the board and refuse to skip the DoD when a saved answer gives a reason (ShortPath)
ok 19 - should skip the board and refuse to skip the DoD when a saved answer gives a reason (ShortPath)
  ---
  duration_ms: 173.665699
  type: 'test'
  ...
# Subtest: should exit 2 or 1 when given a bad slug, an unknown command, a second open or a bad flag
ok 20 - should exit 2 or 1 when given a bad slug, an unknown command, a second open or a bad flag
  ---
  duration_ms: 113.429267
  type: 'test'
  ...
# Subtest: should pass the DoD gate only when the real dod.mjs check passes in an open DoD session (Gate, integration)
ok 21 - should pass the DoD gate only when the real dod.mjs check passes in an open DoD session (Gate, integration)
  ---
  duration_ms: 287.535185
  type: 'test'
  ...
# Subtest: should keep the run folder under the cache and write nothing in the repo when a run opens (RunDir, RunCache)
ok 22 - should keep the run folder under the cache and write nothing in the repo when a run opens (RunDir, RunCache)
  ---
  duration_ms: 179.597342
  type: 'test'
  ...
# Subtest: should read the same evidence from any folder when --dod was given as a relative path (Gate, Board)
ok 23 - should read the same evidence from any folder when --dod was given as a relative path (Gate, Board)
  ---
  duration_ms: 132.308877
  type: 'test'
  ...
# Subtest: should keep run folders apart per repo and slug when two repos share a name
ok 24 - should keep run folders apart per repo and slug when two repos share a name
  ---
  duration_ms: 0.481089
  type: 'test'
  ...
# Subtest: should give the same run folder and dod path spawned and in-process when the cwd is a linked folder
ok 25 - should give the same run folder and dod path spawned and in-process when the cwd is a linked folder
  ---
  duration_ms: 353.715937
  type: 'test'
  ...
# Subtest: should refuse tdd -> review and name the sections when the PR body lacks them, read through gh (WorkflowPr)
ok 26 - should refuse tdd -> review and name the sections when the PR body lacks them, read through gh (WorkflowPr)
  ---
  duration_ms: 335.102666
  type: 'test'
  ...
# Subtest: should move on without reading the body when WORKFLOW_PR_WHY_CHECK_ENABLED is false (WorkflowPr)
ok 27 - should move on without reading the body when WORKFLOW_PR_WHY_CHECK_ENABLED is false (WorkflowPr)
  ---
  duration_ms: 233.004281
  type: 'test'
  ...
1..27
# tests 27
# suites 0
# pass 27
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 3470.450612
```

## NoFlag
<!-- verify: written by verify.mjs; sha256:529e291dc6254197 -->
env: cloud (local shell)
run: node --test skills/dev-workflow/docs.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with NoFlag
```
TAP version 13
# Subtest: should keep the dev-workflow name and a quoted description when SKILL.md changes
ok 1 - should keep the dev-workflow name and a quoted description when SKILL.md changes
  ---
  duration_ms: 1.088232
  type: 'test'
  ...
# Subtest: should wait for a CI rerun with wait-for.mjs --ci in the background or PR events when step 6 needs several CI runs
ok 2 - should wait for a CI rerun with wait-for.mjs --ci in the background or PR events when step 6 needs several CI runs
  ---
  duration_ms: 0.329125
  type: 'test'
  ...
# Subtest: should not tell the agent to set a reminder by time or to sleep when CI reruns are waited on
ok 3 - should not tell the agent to set a reminder by time or to sleep when CI reruns are waited on
  ---
  duration_ms: 0.156005
  type: 'test'
  ...
# Subtest: should document every CLI command and name only commands that exist when SKILL.md shows one
ok 4 - should document every CLI command and name only commands that exist when SKILL.md shows one
  ---
  duration_ms: 0.472454
  type: 'test'
  ...
# Subtest: should describe the steps in order with the never-skipped ones when SKILL.md lists them (Order, ShortPath)
ok 5 - should describe the steps in order with the never-skipped ones when SKILL.md lists them (Order, ShortPath)
  ---
  duration_ms: 0.752404
  type: 'test'
  ...
# Subtest: should name the subagent for each kind of work when SKILL.md says who does what (Subagents)
ok 6 - should name the subagent for each kind of work when SKILL.md says who does what (Subagents)
  ---
  duration_ms: 4.329319
  type: 'test'
  ...
# Subtest: should require a mermaid diagram when it fits and two or more variants when SKILL.md describes the board (Board, Variants)
ok 7 - should require a mermaid diagram when it fits and two or more variants when SKILL.md describes the board (Board, Variants)
  ---
  duration_ms: 0.146285
  type: 'test'
  ...
# Subtest: should link files that exist when SKILL.md links a relative path
ok 8 - should link files that exist when SKILL.md links a relative path
  ---
  duration_ms: 0.392744
  type: 'test'
  ...
# Subtest: should document the flag in SKILL.md, the README Flags table and rules/README when flags change
ok 9 - should document the flag in SKILL.md, the README Flags table and rules/README when flags change
  ---
  duration_ms: 4.64745
  type: 'test'
  ...
# Subtest: should register the hook and list the skill when the plugin ships it (Skill)
ok 10 - should register the hook and list the skill when the plugin ships it (Skill)
  ---
  duration_ms: 1.345741
  type: 'test'
  ...
# Subtest: should keep evals for the main paths when evals.json lists them
ok 11 - should keep evals for the main paths when evals.json lists them
  ---
  duration_ms: 0.293712
  type: 'test'
  ...
# Subtest: should list a test tagged with the item when docs/verify/dev-workflow.md has a section for it (Verify)
ok 12 - should list a test tagged with the item when docs/verify/dev-workflow.md has a section for it (Verify)
  ---
  duration_ms: 1.475466
  type: 'test'
  ...
# Subtest: should tell the agent to write an Interface section with a diagram into the ADR when SKILL.md describes step 3 (Interface happy)
ok 13 - should tell the agent to write an Interface section with a diagram into the ADR when SKILL.md describes step 3 (Interface happy)
  ---
  duration_ms: 0.181285
  type: 'test'
  ...
# Subtest: should document next --test-cmd and the mutation gate when SKILL.md describes step 4 (WorkflowGate happy, WorkflowRuns happy)
ok 14 - should document next --test-cmd and the mutation gate when SKILL.md describes step 4 (WorkflowGate happy, WorkflowRuns happy)
  ---
  duration_ms: 0.142997
  type: 'test'
  ...
# Subtest: should document both mutation flags with their defaults in SKILL.md and the README Flags table when the flags exist (Flags happy)
ok 15 - should document both mutation flags with their defaults in SKILL.md and the README Flags table when the flags exist (Flags happy)
  ---
  duration_ms: 0.218878
  type: 'test'
  ...
# Subtest: should document the review record, the skip and the later round when SKILL.md describes step 5
ok 16 - should document the review record, the skip and the later round when SKILL.md describes step 5
  ---
  duration_ms: 0.142309
  type: 'test'
  ...
# Subtest: should name an earlier plugin version and no flag when the README says how to turn the review step off
ok 17 - should name an earlier plugin version and no flag when the README says how to turn the review step off
  ---
  duration_ms: 0.123295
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
# duration_ms 126.55667
```

## Docs
<!-- verify: written by verify.mjs; sha256:6a2f49cfd730ff5e -->
env: cloud (local shell)
run: node --test skills/dev-workflow/docs.test.mjs && node rules/checks/skill-size.mjs && wc -c skills/dev-workflow/SKILL.md && grep '"version": "2.34.0"' .claude-plugin/plugin.json
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Docs; text ""version": "2.34.0""
```
TAP version 13
# Subtest: should keep the dev-workflow name and a quoted description when SKILL.md changes
ok 1 - should keep the dev-workflow name and a quoted description when SKILL.md changes
  ---
  duration_ms: 1.845644
  type: 'test'
  ...
# Subtest: should wait for a CI rerun with wait-for.mjs --ci in the background or PR events when step 6 needs several CI runs
ok 2 - should wait for a CI rerun with wait-for.mjs --ci in the background or PR events when step 6 needs several CI runs
  ---
  duration_ms: 0.394955
  type: 'test'
  ...
# Subtest: should not tell the agent to set a reminder by time or to sleep when CI reruns are waited on
ok 3 - should not tell the agent to set a reminder by time or to sleep when CI reruns are waited on
  ---
  duration_ms: 0.18348
  type: 'test'
  ...
# Subtest: should document every CLI command and name only commands that exist when SKILL.md shows one
ok 4 - should document every CLI command and name only commands that exist when SKILL.md shows one
  ---
  duration_ms: 0.546399
  type: 'test'
  ...
# Subtest: should describe the steps in order with the never-skipped ones when SKILL.md lists them (Order, ShortPath)
ok 5 - should describe the steps in order with the never-skipped ones when SKILL.md lists them (Order, ShortPath)
  ---
  duration_ms: 0.800362
  type: 'test'
  ...
# Subtest: should name the subagent for each kind of work when SKILL.md says who does what (Subagents)
ok 6 - should name the subagent for each kind of work when SKILL.md says who does what (Subagents)
  ---
  duration_ms: 0.263194
  type: 'test'
  ...
# Subtest: should require a mermaid diagram when it fits and two or more variants when SKILL.md describes the board (Board, Variants)
ok 7 - should require a mermaid diagram when it fits and two or more variants when SKILL.md describes the board (Board, Variants)
  ---
  duration_ms: 0.102766
  type: 'test'
  ...
# Subtest: should link files that exist when SKILL.md links a relative path
ok 8 - should link files that exist when SKILL.md links a relative path
  ---
  duration_ms: 0.375776
  type: 'test'
  ...
# Subtest: should document the flag in SKILL.md, the README Flags table and rules/README when flags change
ok 9 - should document the flag in SKILL.md, the README Flags table and rules/README when flags change
  ---
  duration_ms: 8.413495
  type: 'test'
  ...
# Subtest: should register the hook and list the skill when the plugin ships it (Skill)
ok 10 - should register the hook and list the skill when the plugin ships it (Skill)
  ---
  duration_ms: 4.48386
  type: 'test'
  ...
# Subtest: should keep evals for the main paths when evals.json lists them
ok 11 - should keep evals for the main paths when evals.json lists them
  ---
  duration_ms: 0.252445
  type: 'test'
  ...
# Subtest: should list a test tagged with the item when docs/verify/dev-workflow.md has a section for it (Verify)
ok 12 - should list a test tagged with the item when docs/verify/dev-workflow.md has a section for it (Verify)
  ---
  duration_ms: 1.913111
  type: 'test'
  ...
# Subtest: should tell the agent to write an Interface section with a diagram into the ADR when SKILL.md describes step 3 (Interface happy)
ok 13 - should tell the agent to write an Interface section with a diagram into the ADR when SKILL.md describes step 3 (Interface happy)
  ---
  duration_ms: 0.246631
  type: 'test'
  ...
# Subtest: should document next --test-cmd and the mutation gate when SKILL.md describes step 4 (WorkflowGate happy, WorkflowRuns happy)
ok 14 - should document next --test-cmd and the mutation gate when SKILL.md describes step 4 (WorkflowGate happy, WorkflowRuns happy)
  ---
  duration_ms: 0.164214
  type: 'test'
  ...
# Subtest: should document both mutation flags with their defaults in SKILL.md and the README Flags table when the flags exist (Flags happy)
ok 15 - should document both mutation flags with their defaults in SKILL.md and the README Flags table when the flags exist (Flags happy)
  ---
  duration_ms: 0.210101
  type: 'test'
  ...
# Subtest: should document the review record, the skip and the later round when SKILL.md describes step 5
ok 16 - should document the review record, the skip and the later round when SKILL.md describes step 5
  ---
  duration_ms: 0.142065
  type: 'test'
  ...
# Subtest: should name an earlier plugin version and no flag when the README says how to turn the review step off
ok 17 - should name an earlier plugin version and no flag when the README says how to turn the review step off
  ---
  duration_ms: 0.193799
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
# duration_ms 164.196669
skills/definition-of-done/SKILL.md has 125 bytes of room under its 16000 cap: move the next long text into a reference file linked from SKILL.md
skills/paired-agent-tdd/SKILL.md has 1071 bytes of room under its 14000 cap: move the next long text into plan-json.md or probes.md
skills/zero-trust-review/SKILL.md has 1077 bytes of room under its 16000 cap: move the next long text into report.md or checklist.md
{"ok":true,"errors":[],"warnings":["skills/definition-of-done/SKILL.md has 125 bytes of room under its 16000 cap: move the next long text into a reference file linked from SKILL.md","skills/paired-agent-tdd/SKILL.md has 1071 bytes of room under its 14000 cap: move the next long text into plan-json.md or probes.md","skills/zero-trust-review/SKILL.md has 1077 bytes of room under its 16000 cap: move the next long text into report.md or checklist.md"],"checked":["ai-code-delivery","branch-summary","definition-of-done","dev-workflow","mutation","paired-agent-tdd","qa-sweep","retro","review-page","test-quality","ticket-writer","verify","work-summary-deck","zero-trust-review"]}
13984 skills/dev-workflow/SKILL.md
  "version": "2.34.0",
```

## NoRerun
<!-- verify: written by verify.mjs; sha256:212083f0b2ebbde7 -->
env: cloud (local shell)
run: node /root/.cache/verify/skills-d9f431e686d5/review-before-verify/norerun.mjs
result: pass
expect: exit 0; regex /mutation gate runs repeated because of review fixes: 0\nverify runs repeated because of review fixes: 0/
```
review rounds: 122172b (8 findings), 804c07a (5 findings), e45fa13 (4 findings), 4f45a88 (1 findings); fix commits: fc9f0e0, f28f7b0, 26cdc29, 425c633
mutation gate run 2026-12-23T04:34:06Z; commits since the one before: first run; first run: 142 of 143 mutants killed, 11 test findings; only tests changed after it
mutation gate run 2026-12-23T04:54:25Z; commits since the one before: fc47451; second run, because of the first run's surviving mutant and test findings (not a review fix): passed
verify run 2026-12-23T05:07:06Z; commits since the one before: first run; first run
verify run 2026-12-23T05:51:06.515Z; commits since the one before: d9ac825; again, because the Ci item waited for a macOS runner
mutation gate run 2026-12-23T06:27:25Z; commits since the one before: d9ac825, 804c07a, f28f7b0 (review fix), 1a72576, e45fa13, 26cdc29 (review fix); P1-P3 of the retro were added to this pull request, so new code: 8 surviving mutants and 2 test findings
mutation gate run 2026-12-23T07:13:44Z; commits since the one before: 6a72bf7, f8b16b6, 4f45a88, 425c633 (review fix); again, because of the surviving mutants of the run before it (the one review finding fixed between them was low and did not cause the run)
verify run 2026-12-23T07:28:27Z; commits since the one before: 804c07a, f28f7b0 (review fix), 1a72576, e45fa13, 26cdc29 (review fix), 6a72bf7, f8b16b6, 4f45a88, 425c633 (review fix); again, because P1-P3 of the retro were added to this pull request
mutation gate runs repeated because of review fixes: 0
verify runs repeated because of review fixes: 0
```

## Ci
<!-- verify: written by verify.mjs; sha256:94bcdf0f1e8164fc -->
env: ci (accepted)
run: (none: accepted by the user)
result: accepted A19 (target missed)
expect: exit 0
```
A19: A: merge โดยไม่รอ macOS (Node 24 on macOS is not tested with the last code; GitHub had no free macOS runner)
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:f81ee59a787a98c4 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| verify runs repeated because review fixes came after verify | 1 full rerun + 1 CI round (PR #54) | 0 | Gate, NoRerun | met |
| mutation gate runs repeated because of review fixes | 1 (PR #114), 1 (PR #117) | 0 | Gate, NoRerun | met |
