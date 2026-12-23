# Verify: review-before-verify (ADR 0034)

## Step
<!-- verify: written by verify.mjs; sha256:e8336ea78f7c6b9d -->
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
      duration_ms: 5568.14907
      type: 'test'
      ...
    # Subtest: should refuse skip and name the skipped field when the run is in review
    ok 2 - should refuse skip and name the skipped field when the run is in review
      ---
      duration_ms: 2546.000754
      type: 'test'
      ...
    # Subtest: should move to review with no mutation result when the quick checks pass with test quality on
    ok 3 - should move to review with no mutation result when the quick checks pass with test quality on
      ---
      duration_ms: 3099.144027
      type: 'test'
      ...
    # Subtest: should stay at tdd when a test is a tautology
    ok 4 - should stay at tdd when a test is a tautology
      ---
      duration_ms: 3371.848291
      type: 'test'
      ...
    # Subtest: should stay at tdd when the pull request body lacks its sections
    ok 5 - should stay at tdd when the pull request body lacks its sections
      ---
      duration_ms: 2158.944837
      type: 'test'
      ...
    # Subtest: should report the record and the quick checks together when both fail out of review
    ok 6 - should report the record and the quick checks together when both fail out of review
      ---
      duration_ms: 3419.212988
      type: 'test'
      ...
    # Subtest: should not start the mutation engine when the record is clean but a quick check fails
    ok 7 - should not start the mutation engine when the record is clean but a quick check fails
      ---
      duration_ms: 3444.547232
      type: 'test'
      ...
    # Subtest: should move to retro with no review check when the run was already at verify
    ok 8 - should move to retro with no review check when the run was already at verify
      ---
      duration_ms: 690.492108
      type: 'test'
      ...
    # Subtest: should ask for no review when the run was already at retro
    ok 9 - should ask for no review when the run was already at retro
      ---
      duration_ms: 620.148792
      type: 'test'
      ...
    # Subtest: should not reach verify when a run that was in tdd has no record
    ok 10 - should not reach verify when a run that was in tdd has no record
      ---
      duration_ms: 3383.590249
      type: 'test'
      ...
    1..10
ok 1 - review step
  ---
  duration_ms: 5569.034717
  type: 'suite'
  ...
# Subtest: should list the steps in the agreed order when the table is read (Order)
ok 2 - should list the steps in the agreed order when the table is read (Order)
  ---
  duration_ms: 2.296339
  type: 'test'
  ...
# Subtest: should move one step at a time when each gate has its evidence (Order, Gate)
ok 3 - should move one step at a time when each gate has its evidence (Order, Gate)
  ---
  duration_ms: 0.406075
  type: 'test'
  ...
# Subtest: should refuse to move on and name the missing evidence when a gate has none (Gate)
ok 4 - should refuse to move on and name the missing evidence when a gate has none (Gate)
  ---
  duration_ms: 0.246814
  type: 'test'
  ...
# Subtest: should need measure.md too when the run was opened for speed or size work (Facts)
ok 5 - should need measure.md too when the run was opened for speed or size work (Facts)
  ---
  duration_ms: 0.15114
  type: 'test'
  ...
# Subtest: should need the user choice on the board when the board itself is valid (Board)
ok 6 - should need the user choice on the board when the board itself is valid (Board)
  ---
  duration_ms: 0.102717
  type: 'test'
  ...
# Subtest: should skip the board only when a user answer gives a reason (ShortPath, Gate)
ok 7 - should skip the board only when a user answer gives a reason (ShortPath, Gate)
  ---
  duration_ms: 0.337159
  type: 'test'
  ...
# Subtest: should never skip the DoD, verify or retro steps when asked to (ShortPath)
ok 8 - should never skip the DoD, verify or retro steps when asked to (ShortPath)
  ---
  duration_ms: 0.148208
  type: 'test'
  ...
# Subtest: should infer the step from repo evidence when the run folder is gone (Resume)
ok 9 - should infer the step from repo evidence when the run folder is gone (Resume)
  ---
  duration_ms: 0.10671
  type: 'test'
  ...
# Subtest: should never resume past a step whose evidence is missing when later evidence exists (Resume)
ok 10 - should never resume past a step whose evidence is missing when later evidence exists (Resume)
  ---
  duration_ms: 0.204658
  type: 'test'
  ...
# Subtest: should refuse to skip any step but the board when the user answer gives a reason (ShortPath, Gate)
ok 11 - should refuse to skip any step but the board when the user answer gives a reason (ShortPath, Gate)
  ---
  duration_ms: 0.385624
  type: 'test'
  ...
# Subtest: should report the gate of each step without moving when gate is asked
ok 12 - should report the gate of each step without moving when gate is asked
  ---
  duration_ms: 0.120527
  type: 'test'
  ...
# Subtest: should read the chosen variant id when the board answer starts with it (Board)
ok 13 - should read the chosen variant id when the board answer starts with it (Board)
  ---
  duration_ms: 0.212243
  type: 'test'
  ...
# Subtest: should mark the run reviewed when it leaves the step review and only then
ok 14 - should mark the run reviewed when it leaves the step review and only then
  ---
  duration_ms: 0.082363
  type: 'test'
  ...
# Subtest: should refuse to leave verify when the evidence holds a review error
ok 15 - should refuse to leave verify when the evidence holds a review error
  ---
  duration_ms: 0.078165
  type: 'test'
  ...
# Subtest: should name the pull request body and the review together when both are wrong in the step review
ok 16 - should name the pull request body and the review together when both are wrong in the step review
  ---
  duration_ms: 0.103125
  type: 'test'
  ...
# Subtest: should name the skipped field of the record when skip is asked in the step review
ok 17 - should name the skipped field of the record when skip is asked in the step review
  ---
  duration_ms: 0.0739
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
# duration_ms 5647.601868
```

## Quick
<!-- verify: written by verify.mjs; sha256:07e0631e4ab10ae6 -->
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
      duration_ms: 5570.56608
      type: 'test'
      ...
    # Subtest: should refuse skip and name the skipped field when the run is in review
    ok 2 - should refuse skip and name the skipped field when the run is in review
      ---
      duration_ms: 2548.723685
      type: 'test'
      ...
    # Subtest: should move to review with no mutation result when the quick checks pass with test quality on
    ok 3 - should move to review with no mutation result when the quick checks pass with test quality on
      ---
      duration_ms: 3127.492819
      type: 'test'
      ...
    # Subtest: should stay at tdd when a test is a tautology
    ok 4 - should stay at tdd when a test is a tautology
      ---
      duration_ms: 3514.153507
      type: 'test'
      ...
    # Subtest: should stay at tdd when the pull request body lacks its sections
    ok 5 - should stay at tdd when the pull request body lacks its sections
      ---
      duration_ms: 2065.314795
      type: 'test'
      ...
    # Subtest: should report the record and the quick checks together when both fail out of review
    ok 6 - should report the record and the quick checks together when both fail out of review
      ---
      duration_ms: 3310.275732
      type: 'test'
      ...
    # Subtest: should not start the mutation engine when the record is clean but a quick check fails
    ok 7 - should not start the mutation engine when the record is clean but a quick check fails
      ---
      duration_ms: 3331.900494
      type: 'test'
      ...
    # Subtest: should move to retro with no review check when the run was already at verify
    ok 8 - should move to retro with no review check when the run was already at verify
      ---
      duration_ms: 683.231083
      type: 'test'
      ...
    # Subtest: should ask for no review when the run was already at retro
    ok 9 - should ask for no review when the run was already at retro
      ---
      duration_ms: 718.817029
      type: 'test'
      ...
    # Subtest: should not reach verify when a run that was in tdd has no record
    ok 10 - should not reach verify when a run that was in tdd has no record
      ---
      duration_ms: 3392.137492
      type: 'test'
      ...
    1..10
ok 1 - review step
  ---
  duration_ms: 5571.506034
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
# duration_ms 5635.26087
```

## Gate
<!-- verify: written by verify.mjs; sha256:53cce32a3679fc07 -->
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
      duration_ms: 5559.06132
      type: 'test'
      ...
    # Subtest: should refuse skip and name the skipped field when the run is in review
    ok 2 - should refuse skip and name the skipped field when the run is in review
      ---
      duration_ms: 2515.002348
      type: 'test'
      ...
    # Subtest: should move to review with no mutation result when the quick checks pass with test quality on
    ok 3 - should move to review with no mutation result when the quick checks pass with test quality on
      ---
      duration_ms: 3249.070382
      type: 'test'
      ...
    # Subtest: should stay at tdd when a test is a tautology
    ok 4 - should stay at tdd when a test is a tautology
      ---
      duration_ms: 3425.052766
      type: 'test'
      ...
    # Subtest: should stay at tdd when the pull request body lacks its sections
    ok 5 - should stay at tdd when the pull request body lacks its sections
      ---
      duration_ms: 2064.589154
      type: 'test'
      ...
    # Subtest: should report the record and the quick checks together when both fail out of review
    ok 6 - should report the record and the quick checks together when both fail out of review
      ---
      duration_ms: 3465.016617
      type: 'test'
      ...
    # Subtest: should not start the mutation engine when the record is clean but a quick check fails
    ok 7 - should not start the mutation engine when the record is clean but a quick check fails
      ---
      duration_ms: 3421.733162
      type: 'test'
      ...
    # Subtest: should move to retro with no review check when the run was already at verify
    ok 8 - should move to retro with no review check when the run was already at verify
      ---
      duration_ms: 755.337545
      type: 'test'
      ...
    # Subtest: should ask for no review when the run was already at retro
    ok 9 - should ask for no review when the run was already at retro
      ---
      duration_ms: 562.590286
      type: 'test'
      ...
    # Subtest: should not reach verify when a run that was in tdd has no record
    ok 10 - should not reach verify when a run that was in tdd has no record
      ---
      duration_ms: 3335.070834
      type: 'test'
      ...
    1..10
ok 1 - review step
  ---
  duration_ms: 5559.967595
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
# duration_ms 5671.852309
```

## Record
<!-- verify: written by verify.mjs; sha256:6a35deb7dbf81a28 -->
env: cloud (local shell)
run: node --test skills/dev-workflow/review.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Record
```
TAP version 13
# Subtest: should return every round in order when the record of one subagent is well formed
ok 1 - should return every round in order when the record of one subagent is well formed
  ---
  duration_ms: 2.01015
  type: 'test'
  ...
# Subtest: should pass when a zero-trust-review record has findings of every state and severity
ok 2 - should pass when a zero-trust-review record has findings of every state and severity
  ---
  duration_ms: 1.553774
  type: 'test'
  ...
# Subtest: should report an unknown key with its name when the record has one at any level
ok 3 - should report an unknown key with its name when the record has one at any level
  ---
  duration_ms: 0.301482
  type: 'test'
  ...
# Subtest: should name the finding when its severity or state is not one of the allowed values
ok 4 - should name the finding when its severity or state is not one of the allowed values
  ---
  duration_ms: 0.212114
  type: 'test'
  ...
# Subtest: should refuse the second use of an id when two rounds repeat a finding id
ok 5 - should refuse the second use of an id when two rounds repeat a finding id
  ---
  duration_ms: 0.223097
  type: 'test'
  ...
# Subtest: should refuse a skipped round when it also names a reviewer or findings
ok 6 - should refuse a skipped round when it also names a reviewer or findings
  ---
  duration_ms: 0.238395
  type: 'test'
  ...
# Subtest: should return one missing-file error when there is no record
ok 7 - should return one missing-file error when there is no record
  ---
  duration_ms: 1.251447
  type: 'test'
  ...
# Subtest: should refuse the record when it is not readable JSON of the right shape
ok 8 - should refuse the record when it is not readable JSON of the right shape
  ---
  duration_ms: 0.205613
  type: 'test'
  ...
# Subtest: should name the round when it has no reviewer or an empty one
ok 9 - should name the round when it has no reviewer or an empty one
  ---
  duration_ms: 0.310982
  type: 'test'
  ...
# Subtest: should name the round when it has no findings and no clear noFindings mark
ok 10 - should name the round when it has no findings and no clear noFindings mark
  ---
  duration_ms: 0.287635
  type: 'test'
  ...
# Subtest: should refuse the round when noFindings is true beside findings
ok 11 - should refuse the round when noFindings is true beside findings
  ---
  duration_ms: 0.129387
  type: 'test'
  ...
# Subtest: should refuse the reviewed commit when it is not in this branch
ok 12 - should refuse the reviewed commit when it is not in this branch
  ---
  duration_ms: 0.126988
  type: 'test'
  ...
# Subtest: should refuse a fix commit when it does not exist in this branch
ok 13 - should refuse a fix commit when it does not exist in this branch
  ---
  duration_ms: 0.112855
  type: 'test'
  ...
# Subtest: should refuse a commit prefix when two commits of the branch share it
ok 14 - should refuse a commit prefix when two commits of the branch share it
  ---
  duration_ms: 0.11442
  type: 'test'
  ...
# Subtest: should refuse a commit prefix when it is shorter than seven characters
ok 15 - should refuse a commit prefix when it is shorter than seven characters
  ---
  duration_ms: 0.125528
  type: 'test'
  ...
# Subtest: should accept the reviewed commit when it is written as the full sha
ok 16 - should accept the reviewed commit when it is written as the full sha
  ---
  duration_ms: 0.07144
  type: 'test'
  ...
# Subtest: should refuse a later round when its commit is older than the round before it
ok 17 - should refuse a later round when its commit is older than the round before it
  ---
  duration_ms: 0.211432
  type: 'test'
  ...
# Subtest: should refuse an empty list of reviews when the branch has product code
ok 18 - should refuse an empty list of reviews when the branch has product code
  ---
  duration_ms: 0.060218
  type: 'test'
  ...
# Subtest: should pass when the only later product commit is listed as the fix of a finding
ok 19 - should pass when the only later pro
... [cut: the output was 10153 chars; the first and last 4000 are kept] ...
 changes behavior
  ---
  duration_ms: 0.056272
  type: 'test'
  ...
# Subtest: should treat a file as product when its name only looks like docs
ok 30 - should treat a file as product when its name only looks like docs
  ---
  duration_ms: 0.041794
  type: 'test'
  ...
# Subtest: should pass when every severity is closed by a fix commit
ok 31 - should pass when every severity is closed by a fix commit
  ---
  duration_ms: 0.112192
  type: 'test'
  ...
# Subtest: should pass when a critical finding has the saved answer of the user
ok 32 - should pass when a critical finding has the saved answer of the user
  ---
  duration_ms: 0.082222
  type: 'test'
  ...
# Subtest: should name the finding when a finding above low is only kept with a reason
ok 33 - should name the finding when a finding above low is only kept with a reason
  ---
  duration_ms: 0.084031
  type: 'test'
  ...
# Subtest: should name the finding when the proof for its state is missing
ok 34 - should name the finding when the proof for its state is missing
  ---
  duration_ms: 0.227774
  type: 'test'
  ...
# Subtest: should refuse an accepted finding when its answer is not saved or is empty
ok 35 - should refuse an accepted finding when its answer is not saved or is empty
  ---
  duration_ms: 0.119117
  type: 'test'
  ...
# Subtest: should refuse a reason when it is only spaces
ok 36 - should refuse a reason when it is only spaces
  ---
  duration_ms: 0.085462
  type: 'test'
  ...
# Subtest: should pass with a note and no record when only docs and tests changed
ok 37 - should pass with a note and no record when only docs and tests changed
  ---
  duration_ms: 0.130255
  type: 'test'
  ...
# Subtest: should pass when the user saved answer gives a reason to skip
ok 38 - should pass when the user saved answer gives a reason to skip
  ---
  duration_ms: 0.190173
  type: 'test'
  ...
# Subtest: should refuse a skip when the answer is not saved or gives no reason
ok 39 - should refuse a skip when the answer is not saved or gives no reason
  ---
  duration_ms: 0.092353
  type: 'test'
  ...
# Subtest: should still ask for a review when product code comes after the skipped commit
ok 40 - should still ask for a review when product code comes after the skipped commit
  ---
  duration_ms: 0.064456
  type: 'test'
  ...
# Subtest: should stay open when a late product fix gets its own round
ok 41 - should stay open when a late product fix gets its own round
  ---
  duration_ms: 0.068383
  type: 'test'
  ...
# Subtest: should refuse a late product fix when two rounds already passed before it
ok 42 - should refuse a late product fix when two rounds already passed before it
  ---
  duration_ms: 0.063077
  type: 'test'
  ...
# Subtest: should stay open when a late product fix is listed under a finding of an earlier round
ok 43 - should stay open when a late product fix is listed under a finding of an earlier round
  ---
  duration_ms: 0.069537
  type: 'test'
  ...
# Subtest: should refuse the commits of a side branch when it was merged after the review and sorts before the reviewed commit
ok 44 - should refuse the commits of a side branch when it was merged after the review and sorts before the reviewed commit
  ---
  duration_ms: 0.08475
  type: 'test'
  ...
# Subtest: should refuse a fix commit when it changes no file
ok 45 - should refuse a fix commit when it changes no file
  ---
  duration_ms: 0.06112
  type: 'test'
  ...
# Subtest: should say that the branch has no commit of its own when the list is empty
ok 46 - should say that the branch has no commit of its own when the list is empty
  ---
  duration_ms: 0.068832
  type: 'test'
  ...
# Subtest: should say that a commit on the default branch needs no round when a round names one
ok 47 - should say that a commit on the default branch needs no round when a round names one
  ---
  duration_ms: 0.059149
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
# duration_ms 111.442127
```

## Delta
<!-- verify: written by verify.mjs; sha256:e9221fbe4568a161 -->
env: cloud (local shell)
run: node --test skills/dev-workflow/review.test.mjs skills/dev-workflow/branch.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Delta
```
TAP version 13
# Subtest: should list the commits of the branch oldest first when two are on top of main
ok 1 - should list the commits of the branch oldest first when two are on top of main
  ---
  duration_ms: 353.463847
  type: 'test'
  ...
# Subtest: should return an empty list when the branch has no commit of its own
ok 2 - should return an empty list when the branch has no commit of its own
  ---
  duration_ms: 136.522879
  type: 'test'
  ...
# Subtest: should leave out the commits of main and give the merge no files when the merge is clean
ok 3 - should leave out the commits of main and give the merge no files when the merge is clean
  ---
  duration_ms: 496.231773
  type: 'test'
  ...
# Subtest: should list only the conflicted file when a merge was resolved by hand
ok 4 - should list only the conflicted file when a merge was resolved by hand
  ---
  duration_ms: 511.47549
  type: 'test'
  ...
# Subtest: should list a file when the merge edits it although it had no conflict
ok 5 - should list a file when the merge edits it although it had no conflict
  ---
  duration_ms: 646.063223
  type: 'test'
  ...
# Subtest: should list both paths when a commit deletes one file and renames another
ok 6 - should list both paths when a commit deletes one file and renames another
  ---
  duration_ms: 279.534947
  type: 'test'
  ...
# Subtest: should return paths unquoted when they hold spaces and non-ASCII letters
ok 7 - should return paths unquoted when they hold spaces and non-ASCII letters
  ---
  duration_ms: 285.886648
  type: 'test'
  ...
# Subtest: should return the same commits when the user git config changes the output
ok 8 - should return the same commits when the user git config changes the output
  ---
  duration_ms: 988.208251
  type: 'test'
  ...
# Subtest: should return origin/HEAD first when the remote default branch and main both exist
ok 9 - should return origin/HEAD first when the remote default branch and main both exist
  ---
  duration_ms: 48.748135
  type: 'test'
  ...
# Subtest: should return main when there is no remote
ok 10 - should return main when there is no remote
  ---
  duration_ms: 60.560914
  type: 'test'
  ...
# Subtest: should return null when the repo has no default branch
ok 11 - should return null when the repo has no default branch
  ---
  duration_ms: 68.060113
  type: 'test'
  ...
# Subtest: should give no file when a clean merge is read by its sides
ok 12 - should give no file when a clean merge is read by its sides
  ---
  duration_ms: 346.101516
  type: 'test'
  ...
# Subtest: should name each file changed by both sides or by the merge itself when a merge is read by its sides
ok 13 - should name each file changed by both sides or by the merge itself when a merge is read by its sides
  ---
  duration_ms: 327.069664
  type: 'test'
  ...
# Subtest: should name a file when the merge threw away the change of one side
ok 14 - should name a file when the merge threw away the change of one side
  ---
  duration_ms: 385.996358
  type: 'test'
  ...
# Subtest: should name every file that differs from a parent when the two sides share no history
ok 15 - should name every file that differs from a parent when the two sides share no history
  ---
  duration_ms: 200.086755
  type: 'test'
  ...
# Subtest: should list what a merge of three parents brought in when git cannot redo it
ok 16 - should list what a merge of three parents brought in when git cannot redo it
  ---
  duration_ms: 414.159575
  type: 'test'
  ...
# Subtest: should read a merge by its sides when git does not know merge-tree --write-tree
ok 17 - should read a merge by its sides when git does not know merge-tree --write-tree
  ---
  duration_ms: 566.512553
  type: 'test'
  ...
# Subtest: should list the file when one side deleted it and the merge kept the changed one
ok 18 - should list the file when one side deleted it and the merge kept the changed one
  ---
  duration_ms: 690.672993
  type: 'test'
  ...
# Subtest: should list the file 
... [cut: the output was 14779 chars; the first and last 4000 are kept] ...
changes behavior
  ---
  duration_ms: 0.054532
  type: 'test'
  ...
# Subtest: should treat a file as product when its name only looks like docs
ok 51 - should treat a file as product when its name only looks like docs
  ---
  duration_ms: 0.043608
  type: 'test'
  ...
# Subtest: should pass when every severity is closed by a fix commit
ok 52 - should pass when every severity is closed by a fix commit
  ---
  duration_ms: 0.113213
  type: 'test'
  ...
# Subtest: should pass when a critical finding has the saved answer of the user
ok 53 - should pass when a critical finding has the saved answer of the user
  ---
  duration_ms: 0.082568
  type: 'test'
  ...
# Subtest: should name the finding when a finding above low is only kept with a reason
ok 54 - should name the finding when a finding above low is only kept with a reason
  ---
  duration_ms: 0.097424
  type: 'test'
  ...
# Subtest: should name the finding when the proof for its state is missing
ok 55 - should name the finding when the proof for its state is missing
  ---
  duration_ms: 0.114654
  type: 'test'
  ...
# Subtest: should refuse an accepted finding when its answer is not saved or is empty
ok 56 - should refuse an accepted finding when its answer is not saved or is empty
  ---
  duration_ms: 0.104152
  type: 'test'
  ...
# Subtest: should refuse a reason when it is only spaces
ok 57 - should refuse a reason when it is only spaces
  ---
  duration_ms: 0.643131
  type: 'test'
  ...
# Subtest: should pass with a note and no record when only docs and tests changed
ok 58 - should pass with a note and no record when only docs and tests changed
  ---
  duration_ms: 0.130035
  type: 'test'
  ...
# Subtest: should pass when the user saved answer gives a reason to skip
ok 59 - should pass when the user saved answer gives a reason to skip
  ---
  duration_ms: 0.137086
  type: 'test'
  ...
# Subtest: should refuse a skip when the answer is not saved or gives no reason
ok 60 - should refuse a skip when the answer is not saved or gives no reason
  ---
  duration_ms: 0.072434
  type: 'test'
  ...
# Subtest: should still ask for a review when product code comes after the skipped commit
ok 61 - should still ask for a review when product code comes after the skipped commit
  ---
  duration_ms: 0.059304
  type: 'test'
  ...
# Subtest: should stay open when a late product fix gets its own round
ok 62 - should stay open when a late product fix gets its own round
  ---
  duration_ms: 0.083746
  type: 'test'
  ...
# Subtest: should refuse a late product fix when two rounds already passed before it
ok 63 - should refuse a late product fix when two rounds already passed before it
  ---
  duration_ms: 0.12473
  type: 'test'
  ...
# Subtest: should stay open when a late product fix is listed under a finding of an earlier round
ok 64 - should stay open when a late product fix is listed under a finding of an earlier round
  ---
  duration_ms: 0.088297
  type: 'test'
  ...
# Subtest: should refuse the commits of a side branch when it was merged after the review and sorts before the reviewed commit
ok 65 - should refuse the commits of a side branch when it was merged after the review and sorts before the reviewed commit
  ---
  duration_ms: 0.092991
  type: 'test'
  ...
# Subtest: should refuse a fix commit when it changes no file
ok 66 - should refuse a fix commit when it changes no file
  ---
  duration_ms: 0.06304
  type: 'test'
  ...
# Subtest: should say that the branch has no commit of its own when the list is empty
ok 67 - should say that the branch has no commit of its own when the list is empty
  ---
  duration_ms: 0.079453
  type: 'test'
  ...
# Subtest: should say that a commit on the default branch needs no round when a round names one
ok 68 - should say that a commit on the default branch needs no round when a round names one
  ---
  duration_ms: 0.068991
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
# duration_ms 8735.719507
```

## Merge
<!-- verify: written by verify.mjs; sha256:684011d309fffa13 -->
env: cloud (local shell)
run: node --test skills/dev-workflow/branch.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Merge
```
TAP version 13
# Subtest: should list the commits of the branch oldest first when two are on top of main
ok 1 - should list the commits of the branch oldest first when two are on top of main
  ---
  duration_ms: 277.509629
  type: 'test'
  ...
# Subtest: should return an empty list when the branch has no commit of its own
ok 2 - should return an empty list when the branch has no commit of its own
  ---
  duration_ms: 98.122878
  type: 'test'
  ...
# Subtest: should leave out the commits of main and give the merge no files when the merge is clean
ok 3 - should leave out the commits of main and give the merge no files when the merge is clean
  ---
  duration_ms: 284.923891
  type: 'test'
  ...
# Subtest: should list only the conflicted file when a merge was resolved by hand
ok 4 - should list only the conflicted file when a merge was resolved by hand
  ---
  duration_ms: 388.735276
  type: 'test'
  ...
# Subtest: should list a file when the merge edits it although it had no conflict
ok 5 - should list a file when the merge edits it although it had no conflict
  ---
  duration_ms: 358.717068
  type: 'test'
  ...
# Subtest: should list both paths when a commit deletes one file and renames another
ok 6 - should list both paths when a commit deletes one file and renames another
  ---
  duration_ms: 227.32554
  type: 'test'
  ...
# Subtest: should return paths unquoted when they hold spaces and non-ASCII letters
ok 7 - should return paths unquoted when they hold spaces and non-ASCII letters
  ---
  duration_ms: 226.836234
  type: 'test'
  ...
# Subtest: should return the same commits when the user git config changes the output
ok 8 - should return the same commits when the user git config changes the output
  ---
  duration_ms: 711.945845
  type: 'test'
  ...
# Subtest: should return origin/HEAD first when the remote default branch and main both exist
ok 9 - should return origin/HEAD first when the remote default branch and main both exist
  ---
  duration_ms: 68.144057
  type: 'test'
  ...
# Subtest: should return main when there is no remote
ok 10 - should return main when there is no remote
  ---
  duration_ms: 70.548864
  type: 'test'
  ...
# Subtest: should return null when the repo has no default branch
ok 11 - should return null when the repo has no default branch
  ---
  duration_ms: 85.350336
  type: 'test'
  ...
# Subtest: should give no file when a clean merge is read by its sides
ok 12 - should give no file when a clean merge is read by its sides
  ---
  duration_ms: 367.159887
  type: 'test'
  ...
# Subtest: should name each file changed by both sides or by the merge itself when a merge is read by its sides
ok 13 - should name each file changed by both sides or by the merge itself when a merge is read by its sides
  ---
  duration_ms: 494.058185
  type: 'test'
  ...
# Subtest: should name a file when the merge threw away the change of one side
ok 14 - should name a file when the merge threw away the change of one side
  ---
  duration_ms: 500.859764
  type: 'test'
  ...
# Subtest: should name every file that differs from a parent when the two sides share no history
ok 15 - should name every file that differs from a parent when the two sides share no history
  ---
  duration_ms: 319.259648
  type: 'test'
  ...
# Subtest: should list what a merge of three parents brought in when git cannot redo it
ok 16 - should list what a merge of three parents brought in when git cannot redo it
  ---
  duration_ms: 598.722673
  type: 'test'
  ...
# Subtest: should read a merge by its sides when git does not know merge-tree --write-tree
ok 17 - should read a merge by its sides when git does not know merge-tree --write-tree
  ---
  duration_ms: 779.307206
  type: 'test'
  ...
# Subtest: should list the file when one side deleted it and the merge kept the changed one
ok 18 - should list the file when one side deleted it and the merge kept the changed one
  ---
  duration_ms: 731.908387
  type: 'test'
  ...
# Subtest: should list the file when both sides changed a binary file and the merge kept ours
ok 19 - should list the file when both sides changed a binary file and the merge kept ours
  ---
  duration_ms: 814.210325
  type: 'test'
  ...
# Subtest: should list the file when a merge with two bases was edited by hand
ok 20 - should list the file when a merge with two bases was edited by hand
  ---
  duration_ms: 796.012757
  type: 'test'
  ...
# Subtest: should list a submodule when its ignore setting hides it from git diff
ok 21 - should list a submodule when its ignore setting hides it from git diff
  ---
  duration_ms: 183.566945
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
# duration_ms 8446.400978
```

## DocFiles
<!-- verify: written by verify.mjs; sha256:a90df1e742e869b0 -->
env: cloud (local shell)
run: node --test skills/dev-workflow/review.test.mjs skills/dev-workflow/workflow.review.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with DocFiles
```
TAP version 13
# Subtest: should return every round in order when the record of one subagent is well formed
ok 1 - should return every round in order when the record of one subagent is well formed
  ---
  duration_ms: 2.171309
  type: 'test'
  ...
# Subtest: should pass when a zero-trust-review record has findings of every state and severity
ok 2 - should pass when a zero-trust-review record has findings of every state and severity
  ---
  duration_ms: 1.448133
  type: 'test'
  ...
# Subtest: should report an unknown key with its name when the record has one at any level
ok 3 - should report an unknown key with its name when the record has one at any level
  ---
  duration_ms: 0.307241
  type: 'test'
  ...
# Subtest: should name the finding when its severity or state is not one of the allowed values
ok 4 - should name the finding when its severity or state is not one of the allowed values
  ---
  duration_ms: 0.222103
  type: 'test'
  ...
# Subtest: should refuse the second use of an id when two rounds repeat a finding id
ok 5 - should refuse the second use of an id when two rounds repeat a finding id
  ---
  duration_ms: 0.217538
  type: 'test'
  ...
# Subtest: should refuse a skipped round when it also names a reviewer or findings
ok 6 - should refuse a skipped round when it also names a reviewer or findings
  ---
  duration_ms: 0.557679
  type: 'test'
  ...
# Subtest: should return one missing-file error when there is no record
ok 7 - should return one missing-file error when there is no record
  ---
  duration_ms: 1.285677
  type: 'test'
  ...
# Subtest: should refuse the record when it is not readable JSON of the right shape
ok 8 - should refuse the record when it is not readable JSON of the right shape
  ---
  duration_ms: 0.204808
  type: 'test'
  ...
# Subtest: should name the round when it has no reviewer or an empty one
ok 9 - should name the round when it has no reviewer or an empty one
  ---
  duration_ms: 0.322207
  type: 'test'
  ...
# Subtest: should name the round when it has no findings and no clear noFindings mark
ok 10 - should name the round when it has no findings and no clear noFindings mark
  ---
  duration_ms: 0.278079
  type: 'test'
  ...
# Subtest: should refuse the round when noFindings is true beside findings
ok 11 - should refuse the round when noFindings is true beside findings
  ---
  duration_ms: 0.128718
  type: 'test'
  ...
# Subtest: should refuse the reviewed commit when it is not in this branch
ok 12 - should refuse the reviewed commit when it is not in this branch
  ---
  duration_ms: 0.124772
  type: 'test'
  ...
# Subtest: should refuse a fix commit when it does not exist in this branch
ok 13 - should refuse a fix commit when it does not exist in this branch
  ---
  duration_ms: 0.140003
  type: 'test'
  ...
# Subtest: should refuse a commit prefix when two commits of the branch share it
ok 14 - should refuse a commit prefix when two commits of the branch share it
  ---
  duration_ms: 0.12162
  type: 'test'
  ...
# Subtest: should refuse a commit prefix when it is shorter than seven characters
ok 15 - should refuse a commit prefix when it is shorter than seven characters
  ---
  duration_ms: 0.091315
  type: 'test'
  ...
# Subtest: should accept the reviewed commit when it is written as the full sha
ok 16 - should accept the reviewed commit when it is written as the full sha
  ---
  duration_ms: 0.068317
  type: 'test'
  ...
# Subtest: should refuse a later round when its commit is older than the round before it
ok 17 - should refuse a later round when its commit is older than the round before it
  ---
  duration_ms: 0.188426
  type: 'test'
  ...
# Subtest: should refuse an empty list of reviews when the branch has product code
ok 18 - should refuse an empty list of reviews when the branch has product code
  ---
  duration_ms: 0.058339
  type: 'test'
  ...
# Subtest: should pass when the only later product commit is listed as the fix of a finding
ok 19 - should pass when the only later p
... [cut: the output was 11580 chars; the first and last 4000 are kept] ...
ation_ms: 0.173175
  type: 'test'
  ...
# Subtest: should pass with a note and no record when only docs and tests changed
ok 37 - should pass with a note and no record when only docs and tests changed
  ---
  duration_ms: 0.10911
  type: 'test'
  ...
# Subtest: should pass when the user saved answer gives a reason to skip
ok 38 - should pass when the user saved answer gives a reason to skip
  ---
  duration_ms: 0.308319
  type: 'test'
  ...
# Subtest: should refuse a skip when the answer is not saved or gives no reason
ok 39 - should refuse a skip when the answer is not saved or gives no reason
  ---
  duration_ms: 0.089179
  type: 'test'
  ...
# Subtest: should still ask for a review when product code comes after the skipped commit
ok 40 - should still ask for a review when product code comes after the skipped commit
  ---
  duration_ms: 0.062134
  type: 'test'
  ...
# Subtest: should stay open when a late product fix gets its own round
ok 41 - should stay open when a late product fix gets its own round
  ---
  duration_ms: 0.06923
  type: 'test'
  ...
# Subtest: should refuse a late product fix when two rounds already passed before it
ok 42 - should refuse a late product fix when two rounds already passed before it
  ---
  duration_ms: 0.061939
  type: 'test'
  ...
# Subtest: should stay open when a late product fix is listed under a finding of an earlier round
ok 43 - should stay open when a late product fix is listed under a finding of an earlier round
  ---
  duration_ms: 0.069807
  type: 'test'
  ...
# Subtest: should refuse the commits of a side branch when it was merged after the review and sorts before the reviewed commit
ok 44 - should refuse the commits of a side branch when it was merged after the review and sorts before the reviewed commit
  ---
  duration_ms: 0.086157
  type: 'test'
  ...
# Subtest: should refuse a fix commit when it changes no file
ok 45 - should refuse a fix commit when it changes no file
  ---
  duration_ms: 0.083465
  type: 'test'
  ...
# Subtest: should say that the branch has no commit of its own when the list is empty
ok 46 - should say that the branch has no commit of its own when the list is empty
  ---
  duration_ms: 0.084034
  type: 'test'
  ...
# Subtest: should say that a commit on the default branch needs no round when a round names one
ok 47 - should say that a commit on the default branch needs no round when a round names one
  ---
  duration_ms: 0.074345
  type: 'test'
  ...
# Subtest: should name the refs it tried when the repo has no default branch
ok 48 - should name the refs it tried when the repo has no default branch
  ---
  duration_ms: 116.525196
  type: 'test'
  ...
# Subtest: should say it cannot read the commits when HEAD has no commit yet
ok 49 - should say it cannot read the commits when HEAD has no commit yet
  ---
  duration_ms: 170.464573
  type: 'test'
  ...
# Subtest: should say why the record cannot be read when the branch changes product code
ok 50 - should say why the record cannot be read when the branch changes product code
  ---
  duration_ms: 328.731636
  type: 'test'
  ...
# Subtest: should need no record, not even a readable one, when the branch changes only a test and docs
ok 51 - should need no record, not even a readable one, when the branch changes only a test and docs
  ---
  duration_ms: 488.081929
  type: 'test'
  ...
# Subtest: should leave review on a skipped round when answers.md holds the reason of the user
ok 52 - should leave review on a skipped round when answers.md holds the reason of the user
  ---
  duration_ms: 658.011761
  type: 'test'
  ...
# Subtest: should ask for a review of a later commit at verify when the run came through review, and not when it did not
ok 53 - should ask for a review of a later commit at verify when the run came through review, and not when it did not
  ---
  duration_ms: 835.493386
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
# duration_ms 2686.968157
```

## Findings
<!-- verify: written by verify.mjs; sha256:7dd4f831ecaeb296 -->
env: cloud (local shell)
run: node --test skills/dev-workflow/review.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Findings
```
TAP version 13
# Subtest: should return every round in order when the record of one subagent is well formed
ok 1 - should return every round in order when the record of one subagent is well formed
  ---
  duration_ms: 1.907761
  type: 'test'
  ...
# Subtest: should pass when a zero-trust-review record has findings of every state and severity
ok 2 - should pass when a zero-trust-review record has findings of every state and severity
  ---
  duration_ms: 5.193157
  type: 'test'
  ...
# Subtest: should report an unknown key with its name when the record has one at any level
ok 3 - should report an unknown key with its name when the record has one at any level
  ---
  duration_ms: 0.337496
  type: 'test'
  ...
# Subtest: should name the finding when its severity or state is not one of the allowed values
ok 4 - should name the finding when its severity or state is not one of the allowed values
  ---
  duration_ms: 0.235872
  type: 'test'
  ...
# Subtest: should refuse the second use of an id when two rounds repeat a finding id
ok 5 - should refuse the second use of an id when two rounds repeat a finding id
  ---
  duration_ms: 0.287777
  type: 'test'
  ...
# Subtest: should refuse a skipped round when it also names a reviewer or findings
ok 6 - should refuse a skipped round when it also names a reviewer or findings
  ---
  duration_ms: 0.200625
  type: 'test'
  ...
# Subtest: should return one missing-file error when there is no record
ok 7 - should return one missing-file error when there is no record
  ---
  duration_ms: 3.397034
  type: 'test'
  ...
# Subtest: should refuse the record when it is not readable JSON of the right shape
ok 8 - should refuse the record when it is not readable JSON of the right shape
  ---
  duration_ms: 0.254443
  type: 'test'
  ...
# Subtest: should name the round when it has no reviewer or an empty one
ok 9 - should name the round when it has no reviewer or an empty one
  ---
  duration_ms: 0.278102
  type: 'test'
  ...
# Subtest: should name the round when it has no findings and no clear noFindings mark
ok 10 - should name the round when it has no findings and no clear noFindings mark
  ---
  duration_ms: 0.264012
  type: 'test'
  ...
# Subtest: should refuse the round when noFindings is true beside findings
ok 11 - should refuse the round when noFindings is true beside findings
  ---
  duration_ms: 0.130557
  type: 'test'
  ...
# Subtest: should refuse the reviewed commit when it is not in this branch
ok 12 - should refuse the reviewed commit when it is not in this branch
  ---
  duration_ms: 0.163881
  type: 'test'
  ...
# Subtest: should refuse a fix commit when it does not exist in this branch
ok 13 - should refuse a fix commit when it does not exist in this branch
  ---
  duration_ms: 0.120157
  type: 'test'
  ...
# Subtest: should refuse a commit prefix when two commits of the branch share it
ok 14 - should refuse a commit prefix when two commits of the branch share it
  ---
  duration_ms: 0.106628
  type: 'test'
  ...
# Subtest: should refuse a commit prefix when it is shorter than seven characters
ok 15 - should refuse a commit prefix when it is shorter than seven characters
  ---
  duration_ms: 0.071814
  type: 'test'
  ...
# Subtest: should accept the reviewed commit when it is written as the full sha
ok 16 - should accept the reviewed commit when it is written as the full sha
  ---
  duration_ms: 0.062611
  type: 'test'
  ...
# Subtest: should refuse a later round when its commit is older than the round before it
ok 17 - should refuse a later round when its commit is older than the round before it
  ---
  duration_ms: 0.187184
  type: 'test'
  ...
# Subtest: should refuse an empty list of reviews when the branch has product code
ok 18 - should refuse an empty list of reviews when the branch has product code
  ---
  duration_ms: 0.058703
  type: 'test'
  ...
# Subtest: should pass when the only later product commit is listed as the fix of a finding
ok 19 - should pass when the only later 
... [cut: the output was 10154 chars; the first and last 4000 are kept] ...
it changes behavior
  ---
  duration_ms: 0.05241
  type: 'test'
  ...
# Subtest: should treat a file as product when its name only looks like docs
ok 30 - should treat a file as product when its name only looks like docs
  ---
  duration_ms: 0.056709
  type: 'test'
  ...
# Subtest: should pass when every severity is closed by a fix commit
ok 31 - should pass when every severity is closed by a fix commit
  ---
  duration_ms: 0.404378
  type: 'test'
  ...
# Subtest: should pass when a critical finding has the saved answer of the user
ok 32 - should pass when a critical finding has the saved answer of the user
  ---
  duration_ms: 0.103888
  type: 'test'
  ...
# Subtest: should name the finding when a finding above low is only kept with a reason
ok 33 - should name the finding when a finding above low is only kept with a reason
  ---
  duration_ms: 0.096952
  type: 'test'
  ...
# Subtest: should name the finding when the proof for its state is missing
ok 34 - should name the finding when the proof for its state is missing
  ---
  duration_ms: 0.118397
  type: 'test'
  ...
# Subtest: should refuse an accepted finding when its answer is not saved or is empty
ok 35 - should refuse an accepted finding when its answer is not saved or is empty
  ---
  duration_ms: 0.103369
  type: 'test'
  ...
# Subtest: should refuse a reason when it is only spaces
ok 36 - should refuse a reason when it is only spaces
  ---
  duration_ms: 0.063179
  type: 'test'
  ...
# Subtest: should pass with a note and no record when only docs and tests changed
ok 37 - should pass with a note and no record when only docs and tests changed
  ---
  duration_ms: 0.151458
  type: 'test'
  ...
# Subtest: should pass when the user saved answer gives a reason to skip
ok 38 - should pass when the user saved answer gives a reason to skip
  ---
  duration_ms: 0.155187
  type: 'test'
  ...
# Subtest: should refuse a skip when the answer is not saved or gives no reason
ok 39 - should refuse a skip when the answer is not saved or gives no reason
  ---
  duration_ms: 0.094203
  type: 'test'
  ...
# Subtest: should still ask for a review when product code comes after the skipped commit
ok 40 - should still ask for a review when product code comes after the skipped commit
  ---
  duration_ms: 0.06368
  type: 'test'
  ...
# Subtest: should stay open when a late product fix gets its own round
ok 41 - should stay open when a late product fix gets its own round
  ---
  duration_ms: 0.068552
  type: 'test'
  ...
# Subtest: should refuse a late product fix when two rounds already passed before it
ok 42 - should refuse a late product fix when two rounds already passed before it
  ---
  duration_ms: 1.711618
  type: 'test'
  ...
# Subtest: should stay open when a late product fix is listed under a finding of an earlier round
ok 43 - should stay open when a late product fix is listed under a finding of an earlier round
  ---
  duration_ms: 0.206217
  type: 'test'
  ...
# Subtest: should refuse the commits of a side branch when it was merged after the review and sorts before the reviewed commit
ok 44 - should refuse the commits of a side branch when it was merged after the review and sorts before the reviewed commit
  ---
  duration_ms: 0.14947
  type: 'test'
  ...
# Subtest: should refuse a fix commit when it changes no file
ok 45 - should refuse a fix commit when it changes no file
  ---
  duration_ms: 0.08313
  type: 'test'
  ...
# Subtest: should say that the branch has no commit of its own when the list is empty
ok 46 - should say that the branch has no commit of its own when the list is empty
  ---
  duration_ms: 0.077438
  type: 'test'
  ...
# Subtest: should say that a commit on the default branch needs no round when a round names one
ok 47 - should say that a commit on the default branch needs no round when a round names one
  ---
  duration_ms: 0.067185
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
# duration_ms 123.286995
```

## Skip
<!-- verify: written by verify.mjs; sha256:724cd8fd2e4efde2 -->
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
      duration_ms: 4962.998028
      type: 'test'
      ...
    # Subtest: should refuse skip and name the skipped field when the run is in review
    ok 2 - should refuse skip and name the skipped field when the run is in review
      ---
      duration_ms: 1531.358549
      type: 'test'
      ...
    # Subtest: should move to review with no mutation result when the quick checks pass with test quality on
    ok 3 - should move to review with no mutation result when the quick checks pass with test quality on
      ---
      duration_ms: 2102.038657
      type: 'test'
      ...
    # Subtest: should stay at tdd when a test is a tautology
    ok 4 - should stay at tdd when a test is a tautology
      ---
      duration_ms: 2201.508945
      type: 'test'
      ...
    # Subtest: should stay at tdd when the pull request body lacks its sections
    ok 5 - should stay at tdd when the pull request body lacks its sections
      ---
      duration_ms: 1251.182635
      type: 'test'
      ...
    # Subtest: should report the record and the quick checks together when both fail out of review
    ok 6 - should report the record and the quick checks together when both fail out of review
      ---
      duration_ms: 2195.856302
      type: 'test'
      ...
    # Subtest: should not start the mutation engine when the record is clean but a quick check fails
    ok 7 - should not start the mutation engine when the record is clean but a quick check fails
      ---
      duration_ms: 1974.982266
      type: 'test'
      ...
    # Subtest: should move to retro with no review check when the run was already at verify
    ok 8 - should move to retro with no review check when the run was already at verify
      ---
      duration_ms: 330.237195
      type: 'test'
      ...
    # Subtest: should ask for no review when the run was already at retro
    ok 9 - should ask for no review when the run was already at retro
      ---
      duration_ms: 283.437105
      type: 'test'
      ...
    # Subtest: should not reach verify when a run that was in tdd has no record
    ok 10 - should not reach verify when a run that was in tdd has no record
      ---
      duration_ms: 2017.971929
      type: 'test'
      ...
    1..10
ok 1 - review step
  ---
  duration_ms: 4963.92067
  type: 'suite'
  ...
# Subtest: should return every round in order when the record of one subagent is well formed
ok 2 - should return every round in order when the record of one subagent is well formed
  ---
  duration_ms: 2.056059
  type: 'test'
  ...
# Subtest: should pass when a zero-trust-review record has findings of every state and severity
ok 3 - should pass when a zero-trust-review record has findings of every state and severity
  ---
  duration_ms: 1.472964
  type: 'test'
  ...
# Subtest: should report an unknown key with its name when the record has one at any level
ok 4 - should report an unknown key with its name when the record has one at any level
  ---
  duration_ms: 0.323298
  type: 'test'
  ...
# Subtest: should name the finding when its severity or state is not one of the allowed values
ok 5 - should name the finding when its severity or state is not one of the allowed values
  ---
  duration_ms: 0.205953
  type: 'test'
  ...
# Subtest: should refuse the second use of an id when two rounds repeat a finding id
ok 6 - should refuse the second use of an id when two rounds repeat a finding id
  ---
  duration_ms: 0.209953
  type: 'test'
  ...
# Subtest: should refuse a skipped round when it also names a reviewer or findings
ok 7 - should refuse a skipped round when it also names a reviewer or findings
  ---
  duration_ms: 0.17828
  type: 'test'
  ...
# Subtest: should return one missing-file error when there is no record
ok 8 - should return one 
... [cut: the output was 14108 chars; the first and last 4000 are kept] ...
on_ms: 0.072322
  type: 'test'
  ...
# Subtest: should pass with a note and no record when only docs and tests changed
ok 38 - should pass with a note and no record when only docs and tests changed
  ---
  duration_ms: 0.210054
  type: 'test'
  ...
# Subtest: should pass when the user saved answer gives a reason to skip
ok 39 - should pass when the user saved answer gives a reason to skip
  ---
  duration_ms: 0.185391
  type: 'test'
  ...
# Subtest: should refuse a skip when the answer is not saved or gives no reason
ok 40 - should refuse a skip when the answer is not saved or gives no reason
  ---
  duration_ms: 0.436399
  type: 'test'
  ...
# Subtest: should still ask for a review when product code comes after the skipped commit
ok 41 - should still ask for a review when product code comes after the skipped commit
  ---
  duration_ms: 0.077396
  type: 'test'
  ...
# Subtest: should stay open when a late product fix gets its own round
ok 42 - should stay open when a late product fix gets its own round
  ---
  duration_ms: 0.075867
  type: 'test'
  ...
# Subtest: should refuse a late product fix when two rounds already passed before it
ok 43 - should refuse a late product fix when two rounds already passed before it
  ---
  duration_ms: 0.065296
  type: 'test'
  ...
# Subtest: should stay open when a late product fix is listed under a finding of an earlier round
ok 44 - should stay open when a late product fix is listed under a finding of an earlier round
  ---
  duration_ms: 0.121431
  type: 'test'
  ...
# Subtest: should refuse the commits of a side branch when it was merged after the review and sorts before the reviewed commit
ok 45 - should refuse the commits of a side branch when it was merged after the review and sorts before the reviewed commit
  ---
  duration_ms: 0.097068
  type: 'test'
  ...
# Subtest: should refuse a fix commit when it changes no file
ok 46 - should refuse a fix commit when it changes no file
  ---
  duration_ms: 0.064039
  type: 'test'
  ...
# Subtest: should say that the branch has no commit of its own when the list is empty
ok 47 - should say that the branch has no commit of its own when the list is empty
  ---
  duration_ms: 0.071778
  type: 'test'
  ...
# Subtest: should say that a commit on the default branch needs no round when a round names one
ok 48 - should say that a commit on the default branch needs no round when a round names one
  ---
  duration_ms: 0.057369
  type: 'test'
  ...
# Subtest: should name the refs it tried when the repo has no default branch
ok 49 - should name the refs it tried when the repo has no default branch
  ---
  duration_ms: 139.767368
  type: 'test'
  ...
# Subtest: should say it cannot read the commits when HEAD has no commit yet
ok 50 - should say it cannot read the commits when HEAD has no commit yet
  ---
  duration_ms: 173.704305
  type: 'test'
  ...
# Subtest: should say why the record cannot be read when the branch changes product code
ok 51 - should say why the record cannot be read when the branch changes product code
  ---
  duration_ms: 606.879679
  type: 'test'
  ...
# Subtest: should need no record, not even a readable one, when the branch changes only a test and docs
ok 52 - should need no record, not even a readable one, when the branch changes only a test and docs
  ---
  duration_ms: 1029.381331
  type: 'test'
  ...
# Subtest: should leave review on a skipped round when answers.md holds the reason of the user
ok 53 - should leave review on a skipped round when answers.md holds the reason of the user
  ---
  duration_ms: 788.298158
  type: 'test'
  ...
# Subtest: should ask for a review of a later commit at verify when the run came through review, and not when it did not
ok 54 - should ask for a review of a later commit at verify when the run came through review, and not when it did not
  ---
  duration_ms: 743.031909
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
# duration_ms 5038.245438
```

## Refuse
<!-- verify: written by verify.mjs; sha256:91a1582734b6d855 -->
env: cloud (local shell)
run: node --test skills/dev-workflow/review.test.mjs skills/dev-workflow/workflow.review.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Refuse
```
TAP version 13
# Subtest: should return every round in order when the record of one subagent is well formed
ok 1 - should return every round in order when the record of one subagent is well formed
  ---
  duration_ms: 3.345138
  type: 'test'
  ...
# Subtest: should pass when a zero-trust-review record has findings of every state and severity
ok 2 - should pass when a zero-trust-review record has findings of every state and severity
  ---
  duration_ms: 1.535114
  type: 'test'
  ...
# Subtest: should report an unknown key with its name when the record has one at any level
ok 3 - should report an unknown key with its name when the record has one at any level
  ---
  duration_ms: 0.6907
  type: 'test'
  ...
# Subtest: should name the finding when its severity or state is not one of the allowed values
ok 4 - should name the finding when its severity or state is not one of the allowed values
  ---
  duration_ms: 0.229135
  type: 'test'
  ...
# Subtest: should refuse the second use of an id when two rounds repeat a finding id
ok 5 - should refuse the second use of an id when two rounds repeat a finding id
  ---
  duration_ms: 0.26338
  type: 'test'
  ...
# Subtest: should refuse a skipped round when it also names a reviewer or findings
ok 6 - should refuse a skipped round when it also names a reviewer or findings
  ---
  duration_ms: 3.738402
  type: 'test'
  ...
# Subtest: should return one missing-file error when there is no record
ok 7 - should return one missing-file error when there is no record
  ---
  duration_ms: 0.248629
  type: 'test'
  ...
# Subtest: should refuse the record when it is not readable JSON of the right shape
ok 8 - should refuse the record when it is not readable JSON of the right shape
  ---
  duration_ms: 0.16601
  type: 'test'
  ...
# Subtest: should name the round when it has no reviewer or an empty one
ok 9 - should name the round when it has no reviewer or an empty one
  ---
  duration_ms: 0.271695
  type: 'test'
  ...
# Subtest: should name the round when it has no findings and no clear noFindings mark
ok 10 - should name the round when it has no findings and no clear noFindings mark
  ---
  duration_ms: 0.301231
  type: 'test'
  ...
# Subtest: should refuse the round when noFindings is true beside findings
ok 11 - should refuse the round when noFindings is true beside findings
  ---
  duration_ms: 0.138656
  type: 'test'
  ...
# Subtest: should refuse the reviewed commit when it is not in this branch
ok 12 - should refuse the reviewed commit when it is not in this branch
  ---
  duration_ms: 0.125201
  type: 'test'
  ...
# Subtest: should refuse a fix commit when it does not exist in this branch
ok 13 - should refuse a fix commit when it does not exist in this branch
  ---
  duration_ms: 0.108229
  type: 'test'
  ...
# Subtest: should refuse a commit prefix when two commits of the branch share it
ok 14 - should refuse a commit prefix when two commits of the branch share it
  ---
  duration_ms: 0.105896
  type: 'test'
  ...
# Subtest: should refuse a commit prefix when it is shorter than seven characters
ok 15 - should refuse a commit prefix when it is shorter than seven characters
  ---
  duration_ms: 0.072808
  type: 'test'
  ...
# Subtest: should accept the reviewed commit when it is written as the full sha
ok 16 - should accept the reviewed commit when it is written as the full sha
  ---
  duration_ms: 0.076563
  type: 'test'
  ...
# Subtest: should refuse a later round when its commit is older than the round before it
ok 17 - should refuse a later round when its commit is older than the round before it
  ---
  duration_ms: 0.228331
  type: 'test'
  ...
# Subtest: should refuse an empty list of reviews when the branch has product code
ok 18 - should refuse an empty list of reviews when the branch has product code
  ---
  duration_ms: 0.072161
  type: 'test'
  ...
# Subtest: should pass when the only later product commit is listed as the fix of a finding
ok 19 - should pass when the only later prod
... [cut: the output was 11581 chars; the first and last 4000 are kept] ...
tion_ms: 0.124951
  type: 'test'
  ...
# Subtest: should pass with a note and no record when only docs and tests changed
ok 37 - should pass with a note and no record when only docs and tests changed
  ---
  duration_ms: 0.095723
  type: 'test'
  ...
# Subtest: should pass when the user saved answer gives a reason to skip
ok 38 - should pass when the user saved answer gives a reason to skip
  ---
  duration_ms: 0.170826
  type: 'test'
  ...
# Subtest: should refuse a skip when the answer is not saved or gives no reason
ok 39 - should refuse a skip when the answer is not saved or gives no reason
  ---
  duration_ms: 0.079396
  type: 'test'
  ...
# Subtest: should still ask for a review when product code comes after the skipped commit
ok 40 - should still ask for a review when product code comes after the skipped commit
  ---
  duration_ms: 0.063923
  type: 'test'
  ...
# Subtest: should stay open when a late product fix gets its own round
ok 41 - should stay open when a late product fix gets its own round
  ---
  duration_ms: 0.067917
  type: 'test'
  ...
# Subtest: should refuse a late product fix when two rounds already passed before it
ok 42 - should refuse a late product fix when two rounds already passed before it
  ---
  duration_ms: 0.06359
  type: 'test'
  ...
# Subtest: should stay open when a late product fix is listed under a finding of an earlier round
ok 43 - should stay open when a late product fix is listed under a finding of an earlier round
  ---
  duration_ms: 0.072914
  type: 'test'
  ...
# Subtest: should refuse the commits of a side branch when it was merged after the review and sorts before the reviewed commit
ok 44 - should refuse the commits of a side branch when it was merged after the review and sorts before the reviewed commit
  ---
  duration_ms: 0.091449
  type: 'test'
  ...
# Subtest: should refuse a fix commit when it changes no file
ok 45 - should refuse a fix commit when it changes no file
  ---
  duration_ms: 0.063049
  type: 'test'
  ...
# Subtest: should say that the branch has no commit of its own when the list is empty
ok 46 - should say that the branch has no commit of its own when the list is empty
  ---
  duration_ms: 0.066114
  type: 'test'
  ...
# Subtest: should say that a commit on the default branch needs no round when a round names one
ok 47 - should say that a commit on the default branch needs no round when a round names one
  ---
  duration_ms: 0.070651
  type: 'test'
  ...
# Subtest: should name the refs it tried when the repo has no default branch
ok 48 - should name the refs it tried when the repo has no default branch
  ---
  duration_ms: 129.112737
  type: 'test'
  ...
# Subtest: should say it cannot read the commits when HEAD has no commit yet
ok 49 - should say it cannot read the commits when HEAD has no commit yet
  ---
  duration_ms: 135.812778
  type: 'test'
  ...
# Subtest: should say why the record cannot be read when the branch changes product code
ok 50 - should say why the record cannot be read when the branch changes product code
  ---
  duration_ms: 351.186923
  type: 'test'
  ...
# Subtest: should need no record, not even a readable one, when the branch changes only a test and docs
ok 51 - should need no record, not even a readable one, when the branch changes only a test and docs
  ---
  duration_ms: 475.192875
  type: 'test'
  ...
# Subtest: should leave review on a skipped round when answers.md holds the reason of the user
ok 52 - should leave review on a skipped round when answers.md holds the reason of the user
  ---
  duration_ms: 710.064051
  type: 'test'
  ...
# Subtest: should ask for a review of a later commit at verify when the run came through review, and not when it did not
ok 53 - should ask for a review of a later commit at verify when the run came through review, and not when it did not
  ---
  duration_ms: 905.592532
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
# duration_ms 2823.918418
```

## Late
<!-- verify: written by verify.mjs; sha256:da15aed39794cf04 -->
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
      duration_ms: 5242.582512
      type: 'test'
      ...
    # Subtest: should refuse skip and name the skipped field when the run is in review
    ok 2 - should refuse skip and name the skipped field when the run is in review
      ---
      duration_ms: 1649.448236
      type: 'test'
      ...
    # Subtest: should move to review with no mutation result when the quick checks pass with test quality on
    ok 3 - should move to review with no mutation result when the quick checks pass with test quality on
      ---
      duration_ms: 2113.72477
      type: 'test'
      ...
    # Subtest: should stay at tdd when a test is a tautology
    ok 4 - should stay at tdd when a test is a tautology
      ---
      duration_ms: 2262.271641
      type: 'test'
      ...
    # Subtest: should stay at tdd when the pull request body lacks its sections
    ok 5 - should stay at tdd when the pull request body lacks its sections
      ---
      duration_ms: 1333.706441
      type: 'test'
      ...
    # Subtest: should report the record and the quick checks together when both fail out of review
    ok 6 - should report the record and the quick checks together when both fail out of review
      ---
      duration_ms: 2214.419261
      type: 'test'
      ...
    # Subtest: should not start the mutation engine when the record is clean but a quick check fails
    ok 7 - should not start the mutation engine when the record is clean but a quick check fails
      ---
      duration_ms: 2210.118012
      type: 'test'
      ...
    # Subtest: should move to retro with no review check when the run was already at verify
    ok 8 - should move to retro with no review check when the run was already at verify
      ---
      duration_ms: 441.777125
      type: 'test'
      ...
    # Subtest: should ask for no review when the run was already at retro
    ok 9 - should ask for no review when the run was already at retro
      ---
      duration_ms: 349.575192
      type: 'test'
      ...
    # Subtest: should not reach verify when a run that was in tdd has no record
    ok 10 - should not reach verify when a run that was in tdd has no record
      ---
      duration_ms: 2154.784811
      type: 'test'
      ...
    1..10
ok 1 - review step
  ---
  duration_ms: 5243.726
  type: 'suite'
  ...
# Subtest: should name the refs it tried when the repo has no default branch
ok 2 - should name the refs it tried when the repo has no default branch
  ---
  duration_ms: 161.740675
  type: 'test'
  ...
# Subtest: should say it cannot read the commits when HEAD has no commit yet
ok 3 - should say it cannot read the commits when HEAD has no commit yet
  ---
  duration_ms: 202.628859
  type: 'test'
  ...
# Subtest: should say why the record cannot be read when the branch changes product code
ok 4 - should say why the record cannot be read when the branch changes product code
  ---
  duration_ms: 573.69725
  type: 'test'
  ...
# Subtest: should need no record, not even a readable one, when the branch changes only a test and docs
ok 5 - should need no record, not even a readable one, when the branch changes only a test and docs
  ---
  duration_ms: 1091.778348
  type: 'test'
  ...
# Subtest: should leave review on a skipped round when answers.md holds the reason of the user
ok 6 - should leave review on a skipped round when answers.md holds the reason of the user
  ---
  duration_ms: 1088.00057
  type: 'test'
  ...
# Subtest: should ask for a review of a later commit at verify when the run came through review, and not when it did not
ok 7 - should ask for a review of a later commit at verify when the run came through review, and not when it did not
  ---
  duration_ms: 916.102027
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
# duration_ms 5318.009462
```

## OldRuns
<!-- verify: written by verify.mjs; sha256:0efa60ab32b87505 -->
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
      duration_ms: 4158.205992
      type: 'test'
      ...
    # Subtest: should refuse skip and name the skipped field when the run is in review
    ok 2 - should refuse skip and name the skipped field when the run is in review
      ---
      duration_ms: 1789.007707
      type: 'test'
      ...
    # Subtest: should move to review with no mutation result when the quick checks pass with test quality on
    ok 3 - should move to review with no mutation result when the quick checks pass with test quality on
      ---
      duration_ms: 2238.282558
      type: 'test'
      ...
    # Subtest: should stay at tdd when a test is a tautology
    ok 4 - should stay at tdd when a test is a tautology
      ---
      duration_ms: 2326.904687
      type: 'test'
      ...
    # Subtest: should stay at tdd when the pull request body lacks its sections
    ok 5 - should stay at tdd when the pull request body lacks its sections
      ---
      duration_ms: 1339.728163
      type: 'test'
      ...
    # Subtest: should report the record and the quick checks together when both fail out of review
    ok 6 - should report the record and the quick checks together when both fail out of review
      ---
      duration_ms: 2150.133638
      type: 'test'
      ...
    # Subtest: should not start the mutation engine when the record is clean but a quick check fails
    ok 7 - should not start the mutation engine when the record is clean but a quick check fails
      ---
      duration_ms: 2140.697424
      type: 'test'
      ...
    # Subtest: should move to retro with no review check when the run was already at verify
    ok 8 - should move to retro with no review check when the run was already at verify
      ---
      duration_ms: 481.610248
      type: 'test'
      ...
    # Subtest: should ask for no review when the run was already at retro
    ok 9 - should ask for no review when the run was already at retro
      ---
      duration_ms: 534.577204
      type: 'test'
      ...
    # Subtest: should not reach verify when a run that was in tdd has no record
    ok 10 - should not reach verify when a run that was in tdd has no record
      ---
      duration_ms: 1971.827613
      type: 'test'
      ...
    1..10
ok 1 - review step
  ---
  duration_ms: 4159.180643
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
# duration_ms 4243.185813
```

## Resume
<!-- verify: written by verify.mjs; sha256:f42f31624096cffe -->
env: cloud (local shell)
run: node --test skills/dev-workflow/workflow.test.mjs skills/dev-workflow/steps.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Resume
```
TAP version 13
# Subtest: should list the steps in the agreed order when the table is read (Order)
ok 1 - should list the steps in the agreed order when the table is read (Order)
  ---
  duration_ms: 2.169818
  type: 'test'
  ...
# Subtest: should move one step at a time when each gate has its evidence (Order, Gate)
ok 2 - should move one step at a time when each gate has its evidence (Order, Gate)
  ---
  duration_ms: 1.46473
  type: 'test'
  ...
# Subtest: should refuse to move on and name the missing evidence when a gate has none (Gate)
ok 3 - should refuse to move on and name the missing evidence when a gate has none (Gate)
  ---
  duration_ms: 0.298131
  type: 'test'
  ...
# Subtest: should need measure.md too when the run was opened for speed or size work (Facts)
ok 4 - should need measure.md too when the run was opened for speed or size work (Facts)
  ---
  duration_ms: 0.163235
  type: 'test'
  ...
# Subtest: should need the user choice on the board when the board itself is valid (Board)
ok 5 - should need the user choice on the board when the board itself is valid (Board)
  ---
  duration_ms: 0.114816
  type: 'test'
  ...
# Subtest: should skip the board only when a user answer gives a reason (ShortPath, Gate)
ok 6 - should skip the board only when a user answer gives a reason (ShortPath, Gate)
  ---
  duration_ms: 0.312917
  type: 'test'
  ...
# Subtest: should never skip the DoD, verify or retro steps when asked to (ShortPath)
ok 7 - should never skip the DoD, verify or retro steps when asked to (ShortPath)
  ---
  duration_ms: 0.135346
  type: 'test'
  ...
# Subtest: should infer the step from repo evidence when the run folder is gone (Resume)
ok 8 - should infer the step from repo evidence when the run folder is gone (Resume)
  ---
  duration_ms: 0.098772
  type: 'test'
  ...
# Subtest: should never resume past a step whose evidence is missing when later evidence exists (Resume)
ok 9 - should never resume past a step whose evidence is missing when later evidence exists (Resume)
  ---
  duration_ms: 0.193706
  type: 'test'
  ...
# Subtest: should refuse to skip any step but the board when the user answer gives a reason (ShortPath, Gate)
ok 10 - should refuse to skip any step but the board when the user answer gives a reason (ShortPath, Gate)
  ---
  duration_ms: 0.325865
  type: 'test'
  ...
# Subtest: should report the gate of each step without moving when gate is asked
ok 11 - should report the gate of each step without moving when gate is asked
  ---
  duration_ms: 0.114933
  type: 'test'
  ...
# Subtest: should read the chosen variant id when the board answer starts with it (Board)
ok 12 - should read the chosen variant id when the board answer starts with it (Board)
  ---
  duration_ms: 0.199914
  type: 'test'
  ...
# Subtest: should mark the run reviewed when it leaves the step review and only then
ok 13 - should mark the run reviewed when it leaves the step review and only then
  ---
  duration_ms: 0.078978
  type: 'test'
  ...
# Subtest: should refuse to leave verify when the evidence holds a review error
ok 14 - should refuse to leave verify when the evidence holds a review error
  ---
  duration_ms: 0.074124
  type: 'test'
  ...
# Subtest: should name the pull request body and the review together when both are wrong in the step review
ok 15 - should name the pull request body and the review together when both are wrong in the step review
  ---
  duration_ms: 0.107484
  type: 'test'
  ...
# Subtest: should name the skipped field of the record when skip is asked in the step review
ok 16 - should name the skipped field of the record when skip is asked in the step review
  ---
  duration_ms: 0.057879
  type: 'test'
  ...
# Subtest: should walk every step to done when each gate gets its evidence (Order, Gate, Board, Verify, RetroFirst)
ok 17 - should walk every step to done when each gate gets its evidence (Order, Gate, Board, Verify, RetroFirst)
  ---
  duration_ms: 631.337531
  type: 'test'
  ...
# Subtest: should resume at the step the repo shows when the run folder is gone (Resume)
ok 18 - should resume at the step the repo shows when the run folder is gone (Resume)
  ---
  duration_ms: 258.088464
  type: 'test'
  ...
# Subtest: should skip the board and refuse to skip the DoD when a saved answer gives a reason (ShortPath)
ok 19 - should skip the board and refuse to skip the DoD when a saved answer gives a reason (ShortPath)
  ---
  duration_ms: 160.77693
  type: 'test'
  ...
# Subtest: should exit 2 or 1 when given a bad slug, an unknown command, a second open or a bad flag
ok 20 - should exit 2 or 1 when given a bad slug, an unknown command, a second open or a bad flag
  ---
  duration_ms: 160.408191
  type: 'test'
  ...
# Subtest: should pass the DoD gate only when the real dod.mjs check passes in an open DoD session (Gate, integration)
ok 21 - should pass the DoD gate only when the real dod.mjs check passes in an open DoD session (Gate, integration)
  ---
  duration_ms: 392.562242
  type: 'test'
  ...
# Subtest: should keep the run folder under the cache and write nothing in the repo when a run opens (RunDir, RunCache)
ok 22 - should keep the run folder under the cache and write nothing in the repo when a run opens (RunDir, RunCache)
  ---
  duration_ms: 230.874282
  type: 'test'
  ...
# Subtest: should read the same evidence from any folder when --dod was given as a relative path (Gate, Board)
ok 23 - should read the same evidence from any folder when --dod was given as a relative path (Gate, Board)
  ---
  duration_ms: 175.357699
  type: 'test'
  ...
# Subtest: should keep run folders apart per repo and slug when two repos share a name
ok 24 - should keep run folders apart per repo and slug when two repos share a name
  ---
  duration_ms: 3.01966
  type: 'test'
  ...
# Subtest: should give the same run folder and dod path spawned and in-process when the cwd is a linked folder
ok 25 - should give the same run folder and dod path spawned and in-process when the cwd is a linked folder
  ---
  duration_ms: 343.529931
  type: 'test'
  ...
# Subtest: should refuse tdd -> review and name the sections when the PR body lacks them, read through gh (WorkflowPr)
ok 26 - should refuse tdd -> review and name the sections when the PR body lacks them, read through gh (WorkflowPr)
  ---
  duration_ms: 153.99715
  type: 'test'
  ...
# Subtest: should move on without reading the body when WORKFLOW_PR_WHY_CHECK_ENABLED is false (WorkflowPr)
ok 27 - should move on without reading the body when WORKFLOW_PR_WHY_CHECK_ENABLED is false (WorkflowPr)
  ---
  duration_ms: 133.796288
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
# duration_ms 2823.38858
```

## NoFlag
<!-- verify: written by verify.mjs; sha256:04c4435c92d0c327 -->
env: cloud (local shell)
run: node --test skills/dev-workflow/docs.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with NoFlag
```
TAP version 13
# Subtest: should keep the dev-workflow name and a quoted description when SKILL.md changes
ok 1 - should keep the dev-workflow name and a quoted description when SKILL.md changes
  ---
  duration_ms: 0.912905
  type: 'test'
  ...
# Subtest: should wait for a CI rerun with wait-for.mjs --ci in the background or PR events when step 6 needs several CI runs
ok 2 - should wait for a CI rerun with wait-for.mjs --ci in the background or PR events when step 6 needs several CI runs
  ---
  duration_ms: 0.266712
  type: 'test'
  ...
# Subtest: should not tell the agent to set a reminder by time or to sleep when CI reruns are waited on
ok 3 - should not tell the agent to set a reminder by time or to sleep when CI reruns are waited on
  ---
  duration_ms: 0.194289
  type: 'test'
  ...
# Subtest: should document every CLI command and name only commands that exist when SKILL.md shows one
ok 4 - should document every CLI command and name only commands that exist when SKILL.md shows one
  ---
  duration_ms: 0.489614
  type: 'test'
  ...
# Subtest: should describe the steps in order with the never-skipped ones when SKILL.md lists them (Order, ShortPath)
ok 5 - should describe the steps in order with the never-skipped ones when SKILL.md lists them (Order, ShortPath)
  ---
  duration_ms: 0.745065
  type: 'test'
  ...
# Subtest: should name the subagent for each kind of work when SKILL.md says who does what (Subagents)
ok 6 - should name the subagent for each kind of work when SKILL.md says who does what (Subagents)
  ---
  duration_ms: 0.226172
  type: 'test'
  ...
# Subtest: should require a mermaid diagram when it fits and two or more variants when SKILL.md describes the board (Board, Variants)
ok 7 - should require a mermaid diagram when it fits and two or more variants when SKILL.md describes the board (Board, Variants)
  ---
  duration_ms: 0.090784
  type: 'test'
  ...
# Subtest: should link files that exist when SKILL.md links a relative path
ok 8 - should link files that exist when SKILL.md links a relative path
  ---
  duration_ms: 0.299932
  type: 'test'
  ...
# Subtest: should document the flag in SKILL.md, the README Flags table and rules/README when flags change
ok 9 - should document the flag in SKILL.md, the README Flags table and rules/README when flags change
  ---
  duration_ms: 1.53902
  type: 'test'
  ...
# Subtest: should register the hook and list the skill when the plugin ships it (Skill)
ok 10 - should register the hook and list the skill when the plugin ships it (Skill)
  ---
  duration_ms: 0.70393
  type: 'test'
  ...
# Subtest: should keep evals for the main paths when evals.json lists them
ok 11 - should keep evals for the main paths when evals.json lists them
  ---
  duration_ms: 0.228965
  type: 'test'
  ...
# Subtest: should list a test tagged with the item when docs/verify/dev-workflow.md has a section for it (Verify)
ok 12 - should list a test tagged with the item when docs/verify/dev-workflow.md has a section for it (Verify)
  ---
  duration_ms: 1.067567
  type: 'test'
  ...
# Subtest: should tell the agent to write an Interface section with a diagram into the ADR when SKILL.md describes step 3 (Interface happy)
ok 13 - should tell the agent to write an Interface section with a diagram into the ADR when SKILL.md describes step 3 (Interface happy)
  ---
  duration_ms: 0.163347
  type: 'test'
  ...
# Subtest: should document next --test-cmd and the mutation gate when SKILL.md describes step 4 (WorkflowGate happy, WorkflowRuns happy)
ok 14 - should document next --test-cmd and the mutation gate when SKILL.md describes step 4 (WorkflowGate happy, WorkflowRuns happy)
  ---
  duration_ms: 0.097973
  type: 'test'
  ...
# Subtest: should document both mutation flags with their defaults in SKILL.md and the README Flags table when the flags exist (Flags happy)
ok 15 - should document both mutation flags with their defaults in SKILL.md and the README Flags table when the flags exist (Flags happy)
  ---
  duration_ms: 0.178361
  type: 'test'
  ...
# Subtest: should document the review record, the skip and the later round when SKILL.md describes step 5
ok 16 - should document the review record, the skip and the later round when SKILL.md describes step 5
  ---
  duration_ms: 0.146268
  type: 'test'
  ...
# Subtest: should name an earlier plugin version and no flag when the README says how to turn the review step off
ok 17 - should name an earlier plugin version and no flag when the README says how to turn the review step off
  ---
  duration_ms: 0.107881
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
# duration_ms 78.411668
```

## Docs
<!-- verify: written by verify.mjs; sha256:18cbd9e8c8a42560 -->
env: cloud (local shell)
run: node --test skills/dev-workflow/docs.test.mjs && node rules/checks/skill-size.mjs && wc -c skills/dev-workflow/SKILL.md && grep '"version": "2.34.0"' .claude-plugin/plugin.json
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Docs; text ""version": "2.34.0""
```
TAP version 13
# Subtest: should keep the dev-workflow name and a quoted description when SKILL.md changes
ok 1 - should keep the dev-workflow name and a quoted description when SKILL.md changes
  ---
  duration_ms: 0.963958
  type: 'test'
  ...
# Subtest: should wait for a CI rerun with wait-for.mjs --ci in the background or PR events when step 6 needs several CI runs
ok 2 - should wait for a CI rerun with wait-for.mjs --ci in the background or PR events when step 6 needs several CI runs
  ---
  duration_ms: 0.312553
  type: 'test'
  ...
# Subtest: should not tell the agent to set a reminder by time or to sleep when CI reruns are waited on
ok 3 - should not tell the agent to set a reminder by time or to sleep when CI reruns are waited on
  ---
  duration_ms: 0.178827
  type: 'test'
  ...
# Subtest: should document every CLI command and name only commands that exist when SKILL.md shows one
ok 4 - should document every CLI command and name only commands that exist when SKILL.md shows one
  ---
  duration_ms: 0.475146
  type: 'test'
  ...
# Subtest: should describe the steps in order with the never-skipped ones when SKILL.md lists them (Order, ShortPath)
ok 5 - should describe the steps in order with the never-skipped ones when SKILL.md lists them (Order, ShortPath)
  ---
  duration_ms: 0.738217
  type: 'test'
  ...
# Subtest: should name the subagent for each kind of work when SKILL.md says who does what (Subagents)
ok 6 - should name the subagent for each kind of work when SKILL.md says who does what (Subagents)
  ---
  duration_ms: 0.188644
  type: 'test'
  ...
# Subtest: should require a mermaid diagram when it fits and two or more variants when SKILL.md describes the board (Board, Variants)
ok 7 - should require a mermaid diagram when it fits and two or more variants when SKILL.md describes the board (Board, Variants)
  ---
  duration_ms: 0.088317
  type: 'test'
  ...
# Subtest: should link files that exist when SKILL.md links a relative path
ok 8 - should link files that exist when SKILL.md links a relative path
  ---
  duration_ms: 0.316438
  type: 'test'
  ...
# Subtest: should document the flag in SKILL.md, the README Flags table and rules/README when flags change
ok 9 - should document the flag in SKILL.md, the README Flags table and rules/README when flags change
  ---
  duration_ms: 1.544848
  type: 'test'
  ...
# Subtest: should register the hook and list the skill when the plugin ships it (Skill)
ok 10 - should register the hook and list the skill when the plugin ships it (Skill)
  ---
  duration_ms: 0.688083
  type: 'test'
  ...
# Subtest: should keep evals for the main paths when evals.json lists them
ok 11 - should keep evals for the main paths when evals.json lists them
  ---
  duration_ms: 0.281723
  type: 'test'
  ...
# Subtest: should list a test tagged with the item when docs/verify/dev-workflow.md has a section for it (Verify)
ok 12 - should list a test tagged with the item when docs/verify/dev-workflow.md has a section for it (Verify)
  ---
  duration_ms: 1.233269
  type: 'test'
  ...
# Subtest: should tell the agent to write an Interface section with a diagram into the ADR when SKILL.md describes step 3 (Interface happy)
ok 13 - should tell the agent to write an Interface section with a diagram into the ADR when SKILL.md describes step 3 (Interface happy)
  ---
  duration_ms: 0.180827
  type: 'test'
  ...
# Subtest: should document next --test-cmd and the mutation gate when SKILL.md describes step 4 (WorkflowGate happy, WorkflowRuns happy)
ok 14 - should document next --test-cmd and the mutation gate when SKILL.md describes step 4 (WorkflowGate happy, WorkflowRuns happy)
  ---
  duration_ms: 0.150142
  type: 'test'
  ...
# Subtest: should document both mutation flags with their defaults in SKILL.md and the README Flags table when the flags exist (Flags happy)
ok 15 - should document both mutation flags with their defaults in SKILL.md and the README Flags table when the flags exist (Flags happy)
  ---
  duration_ms: 0.218468
  type: 'test'
  ...
# Subtest: should document the review record, the skip and the later round when SKILL.md describes step 5
ok 16 - should document the review record, the skip and the later round when SKILL.md describes step 5
  ---
  duration_ms: 0.14253
  type: 'test'
  ...
# Subtest: should name an earlier plugin version and no flag when the README says how to turn the review step off
ok 17 - should name an earlier plugin version and no flag when the README says how to turn the review step off
  ---
  duration_ms: 0.111977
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
# duration_ms 74.987223
skills/definition-of-done/SKILL.md has 125 bytes of room under its 16000 cap: move the next long text into a reference file linked from SKILL.md
skills/dev-workflow/SKILL.md has 3 bytes of room under its 16000 cap: move the next long text into a reference file linked from SKILL.md
skills/paired-agent-tdd/SKILL.md has 1071 bytes of room under its 14000 cap: move the next long text into plan-json.md or probes.md
skills/zero-trust-review/SKILL.md has 1077 bytes of room under its 16000 cap: move the next long text into report.md or checklist.md
{"ok":true,"errors":[],"warnings":["skills/definition-of-done/SKILL.md has 125 bytes of room under its 16000 cap: move the next long text into a reference file linked from SKILL.md","skills/dev-workflow/SKILL.md has 3 bytes of room under its 16000 cap: move the next long text into a reference file linked from SKILL.md","skills/paired-agent-tdd/SKILL.md has 1071 bytes of room under its 14000 cap: move the next long text into plan-json.md or probes.md","skills/zero-trust-review/SKILL.md has 1077 bytes of room under its 16000 cap: move the next long text into report.md or checklist.md"],"checked":["ai-code-delivery","branch-summary","definition-of-done","dev-workflow","mutation","paired-agent-tdd","qa-sweep","retro","review-page","test-quality","ticket-writer","verify","work-summary-deck","zero-trust-review"]}
15997 skills/dev-workflow/SKILL.md
  "version": "2.34.0",
```

## NoRerun
<!-- verify: written by verify.mjs; sha256:c3bee1f1ac3ef344 -->
env: cloud (local shell)
run: node /root/.cache/verify/skills-d9f431e686d5/review-before-verify/norerun.mjs
result: pass
expect: exit 0; regex /mutation gate runs repeated because of review fixes: 0\nverify runs repeated because of review fixes: 0/
```
review rounds: 122172b (8 findings); fix commits: fc9f0e0; last fix 2026-12-23T04:27:59.000Z
mutation gate run 2026-12-23T04:34:06Z after the last review fix: true; first run: 142 of 143 mutants killed, 11 test findings; only tests changed after it
mutation gate run 2026-12-23T04:54:25Z after the last review fix: true; second run, because of the first run's surviving mutant and test findings (not a review fix): passed
verify run 2026-12-23T05:07:06Z after the last review fix: true; first run
mutation gate runs repeated because of review fixes: 0
verify runs repeated because of review fixes: 0
```

## Ci
<!-- verify: written by verify.mjs; sha256:ec65fed965a4a20e -->
env: ci (local shell)
run: gh api "repos/PNNutkung/skills/commits/$(git rev-parse HEAD)/check-runs?per_page=100" --jq '"\([.check_runs[]|select(.conclusion=="success")]|length) of \(.check_runs|length) jobs green"'
result: fail
expect: exit 0; regex /^9 of 9 jobs green$/m
why: output does not match /^9 of 9 jobs green$/m
```
7 of 9 jobs green
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:f81ee59a787a98c4 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| verify runs repeated because review fixes came after verify | 1 full rerun + 1 CI round (PR #54) | 0 | Gate, NoRerun | met |
| mutation gate runs repeated because of review fixes | 1 (PR #114), 1 (PR #117) | 0 | Gate, NoRerun | met |
