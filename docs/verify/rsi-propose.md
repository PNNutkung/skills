# Verify: rsi-propose (ADR 0040)

## SigAdd
<!-- verify: written by verify.mjs; sha256:04fba2593c1bda4e -->
env: cloud (local shell)
run: node --test tools/improve/signals.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with SigAdd
```
TAP version 13
# Subtest: the lines of a retro
    # Subtest: should write one line for each finding when the run names skill, problem and fix
    ok 1 - should write one line for each finding when the run names skill, problem and fix
      ---
      duration_ms: 526.002298
      type: 'test'
      ...
    # Subtest: should write nothing when a finding has no entry or a name that nobody knows
    ok 2 - should write nothing when a finding has no entry or a name that nobody knows
      ---
      duration_ms: 243.675889
      type: 'test'
      ...
    # Subtest: should refuse the run when its file of entries is not a list of objects
    ok 3 - should refuse the run when its file of entries is not a list of objects
      ---
      duration_ms: 88.644102
      type: 'test'
      ...
    # Subtest: should refuse when a file of the run is missing or the signals file is broken
    ok 4 - should refuse when a file of the run is missing or the signals file is broken
      ---
      duration_ms: 136.87492
      type: 'test'
      ...
    # Subtest: should write nothing when the run has a finding two times
    ok 5 - should write nothing when the run has a finding two times
      ---
      duration_ms: 122.490296
      type: 'test'
      ...
    # Subtest: should add nothing when the same run comes a second time
    ok 6 - should add nothing when the same run comes a second time
      ---
      duration_ms: 172.487262
      type: 'test'
      ...
    # Subtest: should add the findings of a second retro when date, work and pull request are the same
    ok 7 - should add the findings of a second retro when date, work and pull request are the same
      ---
      duration_ms: 322.82915
      type: 'test'
      ...
    # Subtest: should refuse when the same findings come again for another pull request or a later row
    ok 8 - should refuse when the same findings come again for another pull request or a later row
      ---
      duration_ms: 304.703927
      type: 'test'
      ...
    # Subtest: should add nothing when the text of the line was made better after the first run
    ok 9 - should add nothing when the text of the line was made better after the first run
      ---
      duration_ms: 172.463881
      type: 'test'
      ...
    # Subtest: should start a new line when the file has no line end
    ok 10 - should start a new line when the file has no line end
      ---
      duration_ms: 129.700277
      type: 'test'
      ...
    # Subtest: should give a usage error when the run folder or a flag is not good
    ok 11 - should give a usage error when the run folder or a flag is not good
      ---
      duration_ms: 108.429472
      type: 'test'
      ...
    1..11
ok 1 - the lines of a retro
  ---
  duration_ms: 2329.715389
  type: 'suite'
  ...
# Subtest: a problem that the user named
    # Subtest: should write a line with the issue as proof when ask names a skill
    ok 1 - should write a line with the issue as proof when ask names a skill
      ---
      duration_ms: 403.320021
      type: 'test'
      ...
    # Subtest: should take a second problem when it is of the same issue and day
    ok 2 - should take a second problem when it is of the same issue and day
      ---
      duration_ms: 322.063193
      type: 'test'
      ...
    1..2
ok 2 - a problem that the user named
  ---
  duration_ms: 725.554203
  type: 'suite'
  ...
# Subtest: the mark "corrected by Nut"
    # Subtest: should mark the line when the saved answer says yes to that proposal
    ok 1 - should mark the line when the saved answer says yes to that proposal
      ---
      duration_ms: 124.701962
      type: 'test'
      ...
    # Subtest: should refuse the mark when the answer is no, missing or for another question
    ok 2 - should refuse the mark when the answer is no, missing or for another question
      ---
      duration_ms: 119.34576
      type: 'test'
      ...
    # Subtest: should take the last answer when the user changed it
    ok 3 - should take th
... [cut: the output was 8829 chars; the first and last 4000 are kept] ...
e: 'test'
      ...
    # Subtest: should accept a name of 40 and a text of 300 characters when one more is refused
    ok 4 - should accept a name of 40 and a text of 300 characters when one more is refused
      ---
      duration_ms: 0.325253
      type: 'test'
      ...
    # Subtest: should be green when a problem that the user named is taken back
    ok 5 - should be green when a problem that the user named is taken back
      ---
      duration_ms: 387.023346
      type: 'test'
      ...
    # Subtest: should take a file with no line when neither main nor the branch has one
    ok 6 - should take a file with no line when neither main nor the branch has one
      ---
      duration_ms: 345.854648
      type: 'test'
      ...
    # Subtest: should count only the lines that are gone when a row keeps some
    ok 7 - should count only the lines that are gone when a row keeps some
      ---
      duration_ms: 0.264152
      type: 'test'
      ...
    # Subtest: should not look at a row when it was on main before
    ok 8 - should not look at a row when it was on main before
      ---
      duration_ms: 415.67862
      type: 'test'
      ...
    # Subtest: should be red when lines of main are gone or a row has no number
    ok 9 - should be red when lines of main are gone or a row has no number
      ---
      duration_ms: 703.112164
      type: 'test'
      ...
    # Subtest: should stay green when a retro is taken back with its row
    ok 10 - should stay green when a retro is taken back with its row
      ---
      duration_ms: 624.341394
      type: 'test'
      ...
    # Subtest: should stay green when main got a retro after this branch started
    ok 11 - should stay green when main got a retro after this branch started
      ---
      duration_ms: 683.653489
      type: 'test'
      ...
    # Subtest: should not ask for a line when an old row has no new finding
    ok 12 - should not ask for a line when an old row has no new finding
      ---
      duration_ms: 0.223252
      type: 'test'
      ...
    # Subtest: should add up the findings when two retros have the same date and work
    ok 13 - should add up the findings when two retros have the same date and work
      ---
      duration_ms: 0.261137
      type: 'test'
      ...
    # Subtest: should never throw when a line holds any JSON value
    ok 14 - should never throw when a line holds any JSON value
      ---
      duration_ms: 0.284572
      type: 'test'
      ...
    1..14
ok 4 - the check of CI
  ---
  duration_ms: 6682.15912
  type: 'suite'
  ...
# Subtest: private text in a signal
    # Subtest: should refuse the line and not show the value when add gets private text
    ok 1 - should refuse the line and not show the value when add gets private text
      ---
      duration_ms: 348.195736
      type: 'test'
      ...
    # Subtest: should name file and line and not show the value when check finds private text
    ok 2 - should name file and line and not show the value when check finds private text
      ---
      duration_ms: 102.384598
      type: 'test'
      ...
    # Subtest: should find private text when JSON writes it with escapes
    ok 3 - should find private text when JSON writes it with escapes
      ---
      duration_ms: 94.893904
      type: 'test'
      ...
    # Subtest: should not show the value when it stands in the wrong place of a command or a file
    ok 4 - should not show the value when it stands in the wrong place of a command or a file
      ---
      duration_ms: 360.776246
      type: 'test'
      ...
    # Subtest: should take the line when it has a public link and a path of the repo
    ok 5 - should take the line when it has a public link and a path of the repo
      ---
      duration_ms: 76.433425
      type: 'test'
      ...
    1..5
ok 5 - private text in a signal
  ---
  duration_ms: 983.033369
  type: 'suite'
  ...
1..5
# tests 35
# suites 5
# pass 35
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 11875.538983
```

## SigCheck
<!-- verify: written by verify.mjs; sha256:0c9907923c37bc60 -->
env: cloud (local shell)
run: node --test tools/improve/signals.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with SigCheck
```
TAP version 13
# Subtest: the lines of a retro
    # Subtest: should write one line for each finding when the run names skill, problem and fix
    ok 1 - should write one line for each finding when the run names skill, problem and fix
      ---
      duration_ms: 498.780096
      type: 'test'
      ...
    # Subtest: should write nothing when a finding has no entry or a name that nobody knows
    ok 2 - should write nothing when a finding has no entry or a name that nobody knows
      ---
      duration_ms: 248.888555
      type: 'test'
      ...
    # Subtest: should refuse the run when its file of entries is not a list of objects
    ok 3 - should refuse the run when its file of entries is not a list of objects
      ---
      duration_ms: 89.599238
      type: 'test'
      ...
    # Subtest: should refuse when a file of the run is missing or the signals file is broken
    ok 4 - should refuse when a file of the run is missing or the signals file is broken
      ---
      duration_ms: 138.050075
      type: 'test'
      ...
    # Subtest: should write nothing when the run has a finding two times
    ok 5 - should write nothing when the run has a finding two times
      ---
      duration_ms: 125.401316
      type: 'test'
      ...
    # Subtest: should add nothing when the same run comes a second time
    ok 6 - should add nothing when the same run comes a second time
      ---
      duration_ms: 173.748181
      type: 'test'
      ...
    # Subtest: should add the findings of a second retro when date, work and pull request are the same
    ok 7 - should add the findings of a second retro when date, work and pull request are the same
      ---
      duration_ms: 323.038708
      type: 'test'
      ...
    # Subtest: should refuse when the same findings come again for another pull request or a later row
    ok 8 - should refuse when the same findings come again for another pull request or a later row
      ---
      duration_ms: 302.848428
      type: 'test'
      ...
    # Subtest: should add nothing when the text of the line was made better after the first run
    ok 9 - should add nothing when the text of the line was made better after the first run
      ---
      duration_ms: 171.796033
      type: 'test'
      ...
    # Subtest: should start a new line when the file has no line end
    ok 10 - should start a new line when the file has no line end
      ---
      duration_ms: 124.718675
      type: 'test'
      ...
    # Subtest: should give a usage error when the run folder or a flag is not good
    ok 11 - should give a usage error when the run folder or a flag is not good
      ---
      duration_ms: 108.450676
      type: 'test'
      ...
    1..11
ok 1 - the lines of a retro
  ---
  duration_ms: 2306.815831
  type: 'suite'
  ...
# Subtest: a problem that the user named
    # Subtest: should write a line with the issue as proof when ask names a skill
    ok 1 - should write a line with the issue as proof when ask names a skill
      ---
      duration_ms: 402.914776
      type: 'test'
      ...
    # Subtest: should take a second problem when it is of the same issue and day
    ok 2 - should take a second problem when it is of the same issue and day
      ---
      duration_ms: 306.752392
      type: 'test'
      ...
    1..2
ok 2 - a problem that the user named
  ---
  duration_ms: 709.825359
  type: 'suite'
  ...
# Subtest: the mark "corrected by Nut"
    # Subtest: should mark the line when the saved answer says yes to that proposal
    ok 1 - should mark the line when the saved answer says yes to that proposal
      ---
      duration_ms: 132.50365
      type: 'test'
      ...
    # Subtest: should refuse the mark when the answer is no, missing or for another question
    ok 2 - should refuse the mark when the answer is no, missing or for another question
      ---
      duration_ms: 110.910362
      type: 'test'
      ...
    # Subtest: should take the last answer when the user changed it
    ok 3 - should take 
... [cut: the output was 8834 chars; the first and last 4000 are kept] ...
: 'test'
      ...
    # Subtest: should accept a name of 40 and a text of 300 characters when one more is refused
    ok 4 - should accept a name of 40 and a text of 300 characters when one more is refused
      ---
      duration_ms: 0.254005
      type: 'test'
      ...
    # Subtest: should be green when a problem that the user named is taken back
    ok 5 - should be green when a problem that the user named is taken back
      ---
      duration_ms: 377.679825
      type: 'test'
      ...
    # Subtest: should take a file with no line when neither main nor the branch has one
    ok 6 - should take a file with no line when neither main nor the branch has one
      ---
      duration_ms: 342.564647
      type: 'test'
      ...
    # Subtest: should count only the lines that are gone when a row keeps some
    ok 7 - should count only the lines that are gone when a row keeps some
      ---
      duration_ms: 0.895984
      type: 'test'
      ...
    # Subtest: should not look at a row when it was on main before
    ok 8 - should not look at a row when it was on main before
      ---
      duration_ms: 399.399865
      type: 'test'
      ...
    # Subtest: should be red when lines of main are gone or a row has no number
    ok 9 - should be red when lines of main are gone or a row has no number
      ---
      duration_ms: 676.131525
      type: 'test'
      ...
    # Subtest: should stay green when a retro is taken back with its row
    ok 10 - should stay green when a retro is taken back with its row
      ---
      duration_ms: 549.096572
      type: 'test'
      ...
    # Subtest: should stay green when main got a retro after this branch started
    ok 11 - should stay green when main got a retro after this branch started
      ---
      duration_ms: 733.499806
      type: 'test'
      ...
    # Subtest: should not ask for a line when an old row has no new finding
    ok 12 - should not ask for a line when an old row has no new finding
      ---
      duration_ms: 0.229509
      type: 'test'
      ...
    # Subtest: should add up the findings when two retros have the same date and work
    ok 13 - should add up the findings when two retros have the same date and work
      ---
      duration_ms: 0.235933
      type: 'test'
      ...
    # Subtest: should never throw when a line holds any JSON value
    ok 14 - should never throw when a line holds any JSON value
      ---
      duration_ms: 0.27525
      type: 'test'
      ...
    1..14
ok 4 - the check of CI
  ---
  duration_ms: 6626.030935
  type: 'suite'
  ...
# Subtest: private text in a signal
    # Subtest: should refuse the line and not show the value when add gets private text
    ok 1 - should refuse the line and not show the value when add gets private text
      ---
      duration_ms: 348.188443
      type: 'test'
      ...
    # Subtest: should name file and line and not show the value when check finds private text
    ok 2 - should name file and line and not show the value when check finds private text
      ---
      duration_ms: 101.160931
      type: 'test'
      ...
    # Subtest: should find private text when JSON writes it with escapes
    ok 3 - should find private text when JSON writes it with escapes
      ---
      duration_ms: 95.185136
      type: 'test'
      ...
    # Subtest: should not show the value when it stands in the wrong place of a command or a file
    ok 4 - should not show the value when it stands in the wrong place of a command or a file
      ---
      duration_ms: 347.726023
      type: 'test'
      ...
    # Subtest: should take the line when it has a public link and a path of the repo
    ok 5 - should take the line when it has a public link and a path of the repo
      ---
      duration_ms: 76.507105
      type: 'test'
      ...
    1..5
ok 5 - private text in a signal
  ---
  duration_ms: 969.111527
  type: 'suite'
  ...
1..5
# tests 35
# suites 5
# pass 35
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 11761.609179
```

## SigPriv
<!-- verify: written by verify.mjs; sha256:1f86ed962ffcd74e -->
env: cloud (local shell)
run: node --test tools/improve/signals.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with SigPriv
```
TAP version 13
# Subtest: the lines of a retro
    # Subtest: should write one line for each finding when the run names skill, problem and fix
    ok 1 - should write one line for each finding when the run names skill, problem and fix
      ---
      duration_ms: 515.300392
      type: 'test'
      ...
    # Subtest: should write nothing when a finding has no entry or a name that nobody knows
    ok 2 - should write nothing when a finding has no entry or a name that nobody knows
      ---
      duration_ms: 246.280247
      type: 'test'
      ...
    # Subtest: should refuse the run when its file of entries is not a list of objects
    ok 3 - should refuse the run when its file of entries is not a list of objects
      ---
      duration_ms: 88.57048
      type: 'test'
      ...
    # Subtest: should refuse when a file of the run is missing or the signals file is broken
    ok 4 - should refuse when a file of the run is missing or the signals file is broken
      ---
      duration_ms: 133.874331
      type: 'test'
      ...
    # Subtest: should write nothing when the run has a finding two times
    ok 5 - should write nothing when the run has a finding two times
      ---
      duration_ms: 123.853521
      type: 'test'
      ...
    # Subtest: should add nothing when the same run comes a second time
    ok 6 - should add nothing when the same run comes a second time
      ---
      duration_ms: 173.788744
      type: 'test'
      ...
    # Subtest: should add the findings of a second retro when date, work and pull request are the same
    ok 7 - should add the findings of a second retro when date, work and pull request are the same
      ---
      duration_ms: 317.562702
      type: 'test'
      ...
    # Subtest: should refuse when the same findings come again for another pull request or a later row
    ok 8 - should refuse when the same findings come again for another pull request or a later row
      ---
      duration_ms: 297.189622
      type: 'test'
      ...
    # Subtest: should add nothing when the text of the line was made better after the first run
    ok 9 - should add nothing when the text of the line was made better after the first run
      ---
      duration_ms: 181.25458
      type: 'test'
      ...
    # Subtest: should start a new line when the file has no line end
    ok 10 - should start a new line when the file has no line end
      ---
      duration_ms: 124.85088
      type: 'test'
      ...
    # Subtest: should give a usage error when the run folder or a flag is not good
    ok 11 - should give a usage error when the run folder or a flag is not good
      ---
      duration_ms: 100.912099
      type: 'test'
      ...
    1..11
ok 1 - the lines of a retro
  ---
  duration_ms: 2307.235608
  type: 'suite'
  ...
# Subtest: a problem that the user named
    # Subtest: should write a line with the issue as proof when ask names a skill
    ok 1 - should write a line with the issue as proof when ask names a skill
      ---
      duration_ms: 421.346861
      type: 'test'
      ...
    # Subtest: should take a second problem when it is of the same issue and day
    ok 2 - should take a second problem when it is of the same issue and day
      ---
      duration_ms: 319.755971
      type: 'test'
      ...
    1..2
ok 2 - a problem that the user named
  ---
  duration_ms: 741.271592
  type: 'suite'
  ...
# Subtest: the mark "corrected by Nut"
    # Subtest: should mark the line when the saved answer says yes to that proposal
    ok 1 - should mark the line when the saved answer says yes to that proposal
      ---
      duration_ms: 129.236072
      type: 'test'
      ...
    # Subtest: should refuse the mark when the answer is no, missing or for another question
    ok 2 - should refuse the mark when the answer is no, missing or for another question
      ---
      duration_ms: 111.048584
      type: 'test'
      ...
    # Subtest: should take the last answer when the user changed it
    ok 3 - should take th
... [cut: the output was 8831 chars; the first and last 4000 are kept] ...
e: 'test'
      ...
    # Subtest: should accept a name of 40 and a text of 300 characters when one more is refused
    ok 4 - should accept a name of 40 and a text of 300 characters when one more is refused
      ---
      duration_ms: 0.405945
      type: 'test'
      ...
    # Subtest: should be green when a problem that the user named is taken back
    ok 5 - should be green when a problem that the user named is taken back
      ---
      duration_ms: 365.969137
      type: 'test'
      ...
    # Subtest: should take a file with no line when neither main nor the branch has one
    ok 6 - should take a file with no line when neither main nor the branch has one
      ---
      duration_ms: 325.576257
      type: 'test'
      ...
    # Subtest: should count only the lines that are gone when a row keeps some
    ok 7 - should count only the lines that are gone when a row keeps some
      ---
      duration_ms: 0.381169
      type: 'test'
      ...
    # Subtest: should not look at a row when it was on main before
    ok 8 - should not look at a row when it was on main before
      ---
      duration_ms: 414.853322
      type: 'test'
      ...
    # Subtest: should be red when lines of main are gone or a row has no number
    ok 9 - should be red when lines of main are gone or a row has no number
      ---
      duration_ms: 674.261702
      type: 'test'
      ...
    # Subtest: should stay green when a retro is taken back with its row
    ok 10 - should stay green when a retro is taken back with its row
      ---
      duration_ms: 498.11906
      type: 'test'
      ...
    # Subtest: should stay green when main got a retro after this branch started
    ok 11 - should stay green when main got a retro after this branch started
      ---
      duration_ms: 775.861525
      type: 'test'
      ...
    # Subtest: should not ask for a line when an old row has no new finding
    ok 12 - should not ask for a line when an old row has no new finding
      ---
      duration_ms: 0.247907
      type: 'test'
      ...
    # Subtest: should add up the findings when two retros have the same date and work
    ok 13 - should add up the findings when two retros have the same date and work
      ---
      duration_ms: 0.419156
      type: 'test'
      ...
    # Subtest: should never throw when a line holds any JSON value
    ok 14 - should never throw when a line holds any JSON value
      ---
      duration_ms: 0.279798
      type: 'test'
      ...
    1..14
ok 4 - the check of CI
  ---
  duration_ms: 6595.150355
  type: 'suite'
  ...
# Subtest: private text in a signal
    # Subtest: should refuse the line and not show the value when add gets private text
    ok 1 - should refuse the line and not show the value when add gets private text
      ---
      duration_ms: 356.630014
      type: 'test'
      ...
    # Subtest: should name file and line and not show the value when check finds private text
    ok 2 - should name file and line and not show the value when check finds private text
      ---
      duration_ms: 97.673986
      type: 'test'
      ...
    # Subtest: should find private text when JSON writes it with escapes
    ok 3 - should find private text when JSON writes it with escapes
      ---
      duration_ms: 88.249775
      type: 'test'
      ...
    # Subtest: should not show the value when it stands in the wrong place of a command or a file
    ok 4 - should not show the value when it stands in the wrong place of a command or a file
      ---
      duration_ms: 357.237845
      type: 'test'
      ...
    # Subtest: should take the line when it has a public link and a path of the repo
    ok 5 - should take the line when it has a public link and a path of the repo
      ---
      duration_ms: 80.582296
      type: 'test'
      ...
    1..5
ok 5 - private text in a signal
  ---
  duration_ms: 981.734537
  type: 'suite'
  ...
1..5
# tests 35
# suites 5
# pass 35
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 11760.462539
```

## SigOld
<!-- verify: written by verify.mjs; sha256:14f0cd1a8c83d6e9 -->
env: cloud (local shell)
run: node --test tools/improve/imported.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with SigOld
```
TAP version 13
# Subtest: the signals of the old retros
    # Subtest: should be 99 good lines with a proof when the file is read
    ok 1 - should be 99 good lines with a proof when the file is read
      ---
      duration_ms: 1.115613
      type: 'test'
      ...
    # Subtest: should hold no private text when the file is read
    ok 2 - should hold no private text when the file is read
      ---
      duration_ms: 0.401042
      type: 'test'
      ...
    # Subtest: should belong to a row of the log when the date and the work are compared
    ok 3 - should belong to a row of the log when the date and the work are compared
      ---
      duration_ms: 0.488612
      type: 'test'
      ...
    1..3
ok 1 - the signals of the old retros
  ---
  duration_ms: 3.509457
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
# duration_ms 108.285795
```

## SigNut
<!-- verify: written by verify.mjs; sha256:a7cc436c8292651c -->
env: cloud (local shell)
run: node --test tools/improve/signals.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with SigNut
```
TAP version 13
# Subtest: the lines of a retro
    # Subtest: should write one line for each finding when the run names skill, problem and fix
    ok 1 - should write one line for each finding when the run names skill, problem and fix
      ---
      duration_ms: 524.194852
      type: 'test'
      ...
    # Subtest: should write nothing when a finding has no entry or a name that nobody knows
    ok 2 - should write nothing when a finding has no entry or a name that nobody knows
      ---
      duration_ms: 241.017774
      type: 'test'
      ...
    # Subtest: should refuse the run when its file of entries is not a list of objects
    ok 3 - should refuse the run when its file of entries is not a list of objects
      ---
      duration_ms: 97.896624
      type: 'test'
      ...
    # Subtest: should refuse when a file of the run is missing or the signals file is broken
    ok 4 - should refuse when a file of the run is missing or the signals file is broken
      ---
      duration_ms: 143.301758
      type: 'test'
      ...
    # Subtest: should write nothing when the run has a finding two times
    ok 5 - should write nothing when the run has a finding two times
      ---
      duration_ms: 119.631048
      type: 'test'
      ...
    # Subtest: should add nothing when the same run comes a second time
    ok 6 - should add nothing when the same run comes a second time
      ---
      duration_ms: 186.463116
      type: 'test'
      ...
    # Subtest: should add the findings of a second retro when date, work and pull request are the same
    ok 7 - should add the findings of a second retro when date, work and pull request are the same
      ---
      duration_ms: 332.78407
      type: 'test'
      ...
    # Subtest: should refuse when the same findings come again for another pull request or a later row
    ok 8 - should refuse when the same findings come again for another pull request or a later row
      ---
      duration_ms: 311.574403
      type: 'test'
      ...
    # Subtest: should add nothing when the text of the line was made better after the first run
    ok 9 - should add nothing when the text of the line was made better after the first run
      ---
      duration_ms: 182.85597
      type: 'test'
      ...
    # Subtest: should start a new line when the file has no line end
    ok 10 - should start a new line when the file has no line end
      ---
      duration_ms: 131.006078
      type: 'test'
      ...
    # Subtest: should give a usage error when the run folder or a flag is not good
    ok 11 - should give a usage error when the run folder or a flag is not good
      ---
      duration_ms: 92.064254
      type: 'test'
      ...
    1..11
ok 1 - the lines of a retro
  ---
  duration_ms: 2364.250324
  type: 'suite'
  ...
# Subtest: a problem that the user named
    # Subtest: should write a line with the issue as proof when ask names a skill
    ok 1 - should write a line with the issue as proof when ask names a skill
      ---
      duration_ms: 476.689682
      type: 'test'
      ...
    # Subtest: should take a second problem when it is of the same issue and day
    ok 2 - should take a second problem when it is of the same issue and day
      ---
      duration_ms: 250.810068
      type: 'test'
      ...
    1..2
ok 2 - a problem that the user named
  ---
  duration_ms: 727.687564
  type: 'suite'
  ...
# Subtest: the mark "corrected by Nut"
    # Subtest: should mark the line when the saved answer says yes to that proposal
    ok 1 - should mark the line when the saved answer says yes to that proposal
      ---
      duration_ms: 118.024667
      type: 'test'
      ...
    # Subtest: should refuse the mark when the answer is no, missing or for another question
    ok 2 - should refuse the mark when the answer is no, missing or for another question
      ---
      duration_ms: 115.5398
      type: 'test'
      ...
    # Subtest: should take the last answer when the user changed it
    ok 3 - should take the 
... [cut: the output was 8830 chars; the first and last 4000 are kept] ...
: 'test'
      ...
    # Subtest: should accept a name of 40 and a text of 300 characters when one more is refused
    ok 4 - should accept a name of 40 and a text of 300 characters when one more is refused
      ---
      duration_ms: 0.31813
      type: 'test'
      ...
    # Subtest: should be green when a problem that the user named is taken back
    ok 5 - should be green when a problem that the user named is taken back
      ---
      duration_ms: 387.301643
      type: 'test'
      ...
    # Subtest: should take a file with no line when neither main nor the branch has one
    ok 6 - should take a file with no line when neither main nor the branch has one
      ---
      duration_ms: 349.998895
      type: 'test'
      ...
    # Subtest: should count only the lines that are gone when a row keeps some
    ok 7 - should count only the lines that are gone when a row keeps some
      ---
      duration_ms: 0.344067
      type: 'test'
      ...
    # Subtest: should not look at a row when it was on main before
    ok 8 - should not look at a row when it was on main before
      ---
      duration_ms: 378.064694
      type: 'test'
      ...
    # Subtest: should be red when lines of main are gone or a row has no number
    ok 9 - should be red when lines of main are gone or a row has no number
      ---
      duration_ms: 703.698776
      type: 'test'
      ...
    # Subtest: should stay green when a retro is taken back with its row
    ok 10 - should stay green when a retro is taken back with its row
      ---
      duration_ms: 875.079618
      type: 'test'
      ...
    # Subtest: should stay green when main got a retro after this branch started
    ok 11 - should stay green when main got a retro after this branch started
      ---
      duration_ms: 418.995473
      type: 'test'
      ...
    # Subtest: should not ask for a line when an old row has no new finding
    ok 12 - should not ask for a line when an old row has no new finding
      ---
      duration_ms: 0.302323
      type: 'test'
      ...
    # Subtest: should add up the findings when two retros have the same date and work
    ok 13 - should add up the findings when two retros have the same date and work
      ---
      duration_ms: 0.261601
      type: 'test'
      ...
    # Subtest: should never throw when a line holds any JSON value
    ok 14 - should never throw when a line holds any JSON value
      ---
      duration_ms: 0.260435
      type: 'test'
      ...
    1..14
ok 4 - the check of CI
  ---
  duration_ms: 6670.598454
  type: 'suite'
  ...
# Subtest: private text in a signal
    # Subtest: should refuse the line and not show the value when add gets private text
    ok 1 - should refuse the line and not show the value when add gets private text
      ---
      duration_ms: 348.514213
      type: 'test'
      ...
    # Subtest: should name file and line and not show the value when check finds private text
    ok 2 - should name file and line and not show the value when check finds private text
      ---
      duration_ms: 102.432047
      type: 'test'
      ...
    # Subtest: should find private text when JSON writes it with escapes
    ok 3 - should find private text when JSON writes it with escapes
      ---
      duration_ms: 97.630417
      type: 'test'
      ...
    # Subtest: should not show the value when it stands in the wrong place of a command or a file
    ok 4 - should not show the value when it stands in the wrong place of a command or a file
      ---
      duration_ms: 356.887072
      type: 'test'
      ...
    # Subtest: should take the line when it has a public link and a path of the repo
    ok 5 - should take the line when it has a public link and a path of the repo
      ---
      duration_ms: 82.397465
      type: 'test'
      ...
    1..5
ok 5 - private text in a signal
  ---
  duration_ms: 988.447894
  type: 'suite'
  ...
1..5
# tests 35
# suites 5
# pass 35
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 11836.849127
```

## Pick
<!-- verify: written by verify.mjs; sha256:7f0a1a6882657268 -->
env: cloud (local shell)
run: node --test tools/improve/choose.test.mjs tools/improve/improve.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Pick
```
TAP version 13
# Subtest: the problem that counts
    # Subtest: should pick the most frequent problem when several were seen in 2 pull requests
    ok 1 - should pick the most frequent problem when several were seen in 2 pull requests
      ---
      duration_ms: 1.862403
      type: 'test'
      ...
    # Subtest: should pick a problem of one pull request when the user corrected or named it
    ok 2 - should pick a problem of one pull request when the user corrected or named it
      ---
      duration_ms: 0.260239
      type: 'test'
      ...
    # Subtest: should not pick a problem when one pull request has it two times
    ok 3 - should not pick a problem when one pull request has it two times
      ---
      duration_ms: 0.2413
      type: 'test'
      ...
    # Subtest: should take the newest date and then the name when problems are equally frequent
    ok 4 - should take the newest date and then the name when problems are equally frequent
      ---
      duration_ms: 0.326537
      type: 'test'
      ...
    # Subtest: should give the same order when the lines are mixed
    ok 5 - should give the same order when the lines are mixed
      ---
      duration_ms: 15.999093
      type: 'test'
      ...
    1..5
ok 1 - the problem that counts
  ---
  duration_ms: 19.584316
  type: 'suite'
  ...
# Subtest: a round with nothing to do
    # Subtest: should pick nothing when there is no signal
    ok 1 - should pick nothing when there is no signal
      ---
      duration_ms: 0.21282
      type: 'test'
      ...
    # Subtest: should leave out a finding when it says that there is no problem
    ok 2 - should leave out a finding when it says that there is no problem
      ---
      duration_ms: 0.164982
      type: 'test'
      ...
    1..2
ok 2 - a round with nothing to do
  ---
  duration_ms: 0.608714
  type: 'suite'
  ...
# Subtest: a problem that needs code
    # Subtest: should list a problem and not pick it when its fix is code
    ok 1 - should list a problem and not pick it when its fix is code
      ---
      duration_ms: 0.285307
      type: 'test'
      ...
    # Subtest: should not pick a code problem when the user corrected it
    ok 2 - should not pick a code problem when the user corrected it
      ---
      duration_ms: 0.207037
      type: 'test'
      ...
    # Subtest: should follow the newest line when the lines of a problem do not agree
    ok 3 - should follow the newest line when the lines of a problem do not agree
      ---
      duration_ms: 0.247597
      type: 'test'
      ...
    1..3
ok 3 - a problem that needs code
  ---
  duration_ms: 0.884715
  type: 'suite'
  ...
# Subtest: a problem that was tried
    # Subtest: should pick it again when a later signal comes from another pull request
    ok 1 - should pick it again when a later signal comes from another pull request
      ---
      duration_ms: 0.204702
      type: 'test'
      ...
    # Subtest: should wait when no signal came after the page
    ok 2 - should wait when no signal came after the page
      ---
      duration_ms: 0.132217
      type: 'test'
      ...
    # Subtest: should wait when the new signal is of the day of the page or of the pull request of the round
    ok 3 - should wait when the new signal is of the day of the page or of the pull request of the round
      ---
      duration_ms: 0.090868
      type: 'test'
      ...
    # Subtest: should wait when the newer signal has a proof that was there before the page
    ok 4 - should wait when the newer signal has a proof that was there before the page
      ---
      duration_ms: 0.079243
      type: 'test'
      ...
    # Subtest: should look at the last page when a problem was tried two times
    ok 5 - should look at the last page when a problem was tried two times
      ---
      duration_ms: 0.078924
      type: 'test'
      ...
    1..5
ok 4 - a problem that was tried
  ---
  duration_ms: 0.695909
  type: 'suite'
  ...
# Subtest: improve.mjs next
    # Subtest: should pick the problem of main when it was seen in 2 pull requests
    ok 1 - should pick the problem of main when it was seen in 2 pull requests
      ---
      duration_ms: 463.01591
      type: 'test'
      ...
    # Subtest: should not count a line when it is only on the branch
    ok 2 - should not count a line when it is only on the branch
      ---
      duration_ms: 219.307278
      type: 'test'
      ...
    # Subtest: should stop and name the line when a line of main is broken
    ok 3 - should stop and name the line when a line of main is broken
      ---
      duration_ms: 166.904497
      type: 'test'
      ...
    # Subtest: should pick nothing and change nothing when no problem counts
    ok 4 - should pick nothing and change nothing when no problem counts
      ---
      duration_ms: 258.160155
      type: 'test'
      ...
    # Subtest: should refuse to start when no problem counts
    ok 5 - should refuse to start when no problem counts
      ---
      duration_ms: 189.374939
      type: 'test'
      ...
    # Subtest: should pick nothing when main has no signals file
    ok 6 - should pick nothing when main has no signals file
      ---
      duration_ms: 239.410014
      type: 'test'
      ...
    # Subtest: should wait when main has the page of the problem and pick again when newer proof is there
    ok 7 - should wait when main has the page of the problem and pick again when newer proof is there
      ---
      duration_ms: 500.886464
      type: 'test'
      ...
    1..7
ok 5 - improve.mjs next
  ---
  duration_ms: 2038.292545
  type: 'suite'
  ...
# Subtest: a page of main that cannot be read
    # Subtest: should stop and name the page when it has no case or no date
    ok 1 - should stop and name the page when it has no case or no date
      ---
      duration_ms: 715.993552
      type: 'test'
      ...
    1..1
ok 6 - a page of main that cannot be read
  ---
  duration_ms: 716.275065
  type: 'suite'
  ...
# Subtest: improve.mjs start
    # Subtest: should open one round when main has a case that the skill fails
    ok 1 - should open one round when main has a case that the skill fails
      ---
      duration_ms: 642.978473
      type: 'test'
      ...
    # Subtest: should say what the exam session must do when main has no such case
    ok 2 - should say what the exam session must do when main has no such case
      ---
      duration_ms: 395.085914
      type: 'test'
      ...
    # Subtest: should refuse when the skill passes the case on main
    ok 3 - should refuse when the skill passes the case on main
      ---
      duration_ms: 446.477567
      type: 'test'
      ...
    # Subtest: should refuse when the baseline does not know the case of today
    ok 4 - should refuse when the baseline does not know the case of today
      ---
      duration_ms: 3262.239666
      type: 'test'
      ...
    # Subtest: should refuse when the baseline has the score of an older text of the skill
    ok 5 - should refuse when the baseline has the score of an older text of the skill
      ---
      duration_ms: 349.947183
      type: 'test'
      ...
    1..5
ok 7 - improve.mjs start
  ---
  duration_ms: 5097.101572
  type: 'suite'
  ...
1..7
# tests 28
# suites 7
# pass 28
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8508.051389
```

## PickNone
<!-- verify: written by verify.mjs; sha256:6157b018f50e0154 -->
env: cloud (local shell)
run: node --test tools/improve/choose.test.mjs tools/improve/improve.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with PickNone
```
TAP version 13
# Subtest: the problem that counts
    # Subtest: should pick the most frequent problem when several were seen in 2 pull requests
    ok 1 - should pick the most frequent problem when several were seen in 2 pull requests
      ---
      duration_ms: 1.747152
      type: 'test'
      ...
    # Subtest: should pick a problem of one pull request when the user corrected or named it
    ok 2 - should pick a problem of one pull request when the user corrected or named it
      ---
      duration_ms: 0.200402
      type: 'test'
      ...
    # Subtest: should not pick a problem when one pull request has it two times
    ok 3 - should not pick a problem when one pull request has it two times
      ---
      duration_ms: 0.242947
      type: 'test'
      ...
    # Subtest: should take the newest date and then the name when problems are equally frequent
    ok 4 - should take the newest date and then the name when problems are equally frequent
      ---
      duration_ms: 0.256286
      type: 'test'
      ...
    # Subtest: should give the same order when the lines are mixed
    ok 5 - should give the same order when the lines are mixed
      ---
      duration_ms: 22.889684
      type: 'test'
      ...
    1..5
ok 1 - the problem that counts
  ---
  duration_ms: 26.944688
  type: 'suite'
  ...
# Subtest: a round with nothing to do
    # Subtest: should pick nothing when there is no signal
    ok 1 - should pick nothing when there is no signal
      ---
      duration_ms: 0.273323
      type: 'test'
      ...
    # Subtest: should leave out a finding when it says that there is no problem
    ok 2 - should leave out a finding when it says that there is no problem
      ---
      duration_ms: 0.160961
      type: 'test'
      ...
    1..2
ok 2 - a round with nothing to do
  ---
  duration_ms: 0.79545
  type: 'suite'
  ...
# Subtest: a problem that needs code
    # Subtest: should list a problem and not pick it when its fix is code
    ok 1 - should list a problem and not pick it when its fix is code
      ---
      duration_ms: 0.281335
      type: 'test'
      ...
    # Subtest: should not pick a code problem when the user corrected it
    ok 2 - should not pick a code problem when the user corrected it
      ---
      duration_ms: 1.514487
      type: 'test'
      ...
    # Subtest: should follow the newest line when the lines of a problem do not agree
    ok 3 - should follow the newest line when the lines of a problem do not agree
      ---
      duration_ms: 2.897273
      type: 'test'
      ...
    1..3
ok 3 - a problem that needs code
  ---
  duration_ms: 4.895453
  type: 'suite'
  ...
# Subtest: a problem that was tried
    # Subtest: should pick it again when a later signal comes from another pull request
    ok 1 - should pick it again when a later signal comes from another pull request
      ---
      duration_ms: 0.239124
      type: 'test'
      ...
    # Subtest: should wait when no signal came after the page
    ok 2 - should wait when no signal came after the page
      ---
      duration_ms: 0.079212
      type: 'test'
      ...
    # Subtest: should wait when the new signal is of the day of the page or of the pull request of the round
    ok 3 - should wait when the new signal is of the day of the page or of the pull request of the round
      ---
      duration_ms: 0.083178
      type: 'test'
      ...
    # Subtest: should wait when the newer signal has a proof that was there before the page
    ok 4 - should wait when the newer signal has a proof that was there before the page
      ---
      duration_ms: 0.077949
      type: 'test'
      ...
    # Subtest: should look at the last page when a problem was tried two times
    ok 5 - should look at the last page when a problem was tried two times
      ---
      duration_ms: 0.076479
      type: 'test'
      ...
    1..5
ok 4 - a problem that was tried
  ---
  duration_ms: 0.672599
  type: 'suite'
  ...
# Subtest: improve.mjs next
    # Subtest: should pick the problem of main when it was seen in 2 pull requests
    ok 1 - should pick the problem of main when it was seen in 2 pull requests
      ---
      duration_ms: 510.358507
      type: 'test'
      ...
    # Subtest: should not count a line when it is only on the branch
    ok 2 - should not count a line when it is only on the branch
      ---
      duration_ms: 213.039553
      type: 'test'
      ...
    # Subtest: should stop and name the line when a line of main is broken
    ok 3 - should stop and name the line when a line of main is broken
      ---
      duration_ms: 170.024923
      type: 'test'
      ...
    # Subtest: should pick nothing and change nothing when no problem counts
    ok 4 - should pick nothing and change nothing when no problem counts
      ---
      duration_ms: 266.633548
      type: 'test'
      ...
    # Subtest: should refuse to start when no problem counts
    ok 5 - should refuse to start when no problem counts
      ---
      duration_ms: 182.60829
      type: 'test'
      ...
    # Subtest: should pick nothing when main has no signals file
    ok 6 - should pick nothing when main has no signals file
      ---
      duration_ms: 255.287592
      type: 'test'
      ...
    # Subtest: should wait when main has the page of the problem and pick again when newer proof is there
    ok 7 - should wait when main has the page of the problem and pick again when newer proof is there
      ---
      duration_ms: 490.207955
      type: 'test'
      ...
    1..7
ok 5 - improve.mjs next
  ---
  duration_ms: 2089.487954
  type: 'suite'
  ...
# Subtest: a page of main that cannot be read
    # Subtest: should stop and name the page when it has no case or no date
    ok 1 - should stop and name the page when it has no case or no date
      ---
      duration_ms: 707.341901
      type: 'test'
      ...
    1..1
ok 6 - a page of main that cannot be read
  ---
  duration_ms: 707.58863
  type: 'suite'
  ...
# Subtest: improve.mjs start
    # Subtest: should open one round when main has a case that the skill fails
    ok 1 - should open one round when main has a case that the skill fails
      ---
      duration_ms: 636.3334
      type: 'test'
      ...
    # Subtest: should say what the exam session must do when main has no such case
    ok 2 - should say what the exam session must do when main has no such case
      ---
      duration_ms: 395.871264
      type: 'test'
      ...
    # Subtest: should refuse when the skill passes the case on main
    ok 3 - should refuse when the skill passes the case on main
      ---
      duration_ms: 448.448136
      type: 'test'
      ...
    # Subtest: should refuse when the baseline does not know the case of today
    ok 4 - should refuse when the baseline does not know the case of today
      ---
      duration_ms: 3199.333379
      type: 'test'
      ...
    # Subtest: should refuse when the baseline has the score of an older text of the skill
    ok 5 - should refuse when the baseline has the score of an older text of the skill
      ---
      duration_ms: 368.981412
      type: 'test'
      ...
    1..5
ok 7 - improve.mjs start
  ---
  duration_ms: 5049.312115
  type: 'suite'
  ...
1..7
# tests 28
# suites 7
# pass 28
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8433.079727
```

## PickTried
<!-- verify: written by verify.mjs; sha256:cedb5c4f94a1cb49 -->
env: cloud (local shell)
run: node --test tools/improve/choose.test.mjs tools/improve/improve.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with PickTried
```
TAP version 13
# Subtest: the problem that counts
    # Subtest: should pick the most frequent problem when several were seen in 2 pull requests
    ok 1 - should pick the most frequent problem when several were seen in 2 pull requests
      ---
      duration_ms: 4.705287
      type: 'test'
      ...
    # Subtest: should pick a problem of one pull request when the user corrected or named it
    ok 2 - should pick a problem of one pull request when the user corrected or named it
      ---
      duration_ms: 0.20395
      type: 'test'
      ...
    # Subtest: should not pick a problem when one pull request has it two times
    ok 3 - should not pick a problem when one pull request has it two times
      ---
      duration_ms: 0.233742
      type: 'test'
      ...
    # Subtest: should take the newest date and then the name when problems are equally frequent
    ok 4 - should take the newest date and then the name when problems are equally frequent
      ---
      duration_ms: 0.21733
      type: 'test'
      ...
    # Subtest: should give the same order when the lines are mixed
    ok 5 - should give the same order when the lines are mixed
      ---
      duration_ms: 28.894779
      type: 'test'
      ...
    1..5
ok 1 - the problem that counts
  ---
  duration_ms: 35.24621
  type: 'suite'
  ...
# Subtest: a round with nothing to do
    # Subtest: should pick nothing when there is no signal
    ok 1 - should pick nothing when there is no signal
      ---
      duration_ms: 0.219594
      type: 'test'
      ...
    # Subtest: should leave out a finding when it says that there is no problem
    ok 2 - should leave out a finding when it says that there is no problem
      ---
      duration_ms: 0.162644
      type: 'test'
      ...
    1..2
ok 2 - a round with nothing to do
  ---
  duration_ms: 0.602705
  type: 'suite'
  ...
# Subtest: a problem that needs code
    # Subtest: should list a problem and not pick it when its fix is code
    ok 1 - should list a problem and not pick it when its fix is code
      ---
      duration_ms: 0.262426
      type: 'test'
      ...
    # Subtest: should not pick a code problem when the user corrected it
    ok 2 - should not pick a code problem when the user corrected it
      ---
      duration_ms: 0.191399
      type: 'test'
      ...
    # Subtest: should follow the newest line when the lines of a problem do not agree
    ok 3 - should follow the newest line when the lines of a problem do not agree
      ---
      duration_ms: 0.225313
      type: 'test'
      ...
    1..3
ok 3 - a problem that needs code
  ---
  duration_ms: 0.828077
  type: 'suite'
  ...
# Subtest: a problem that was tried
    # Subtest: should pick it again when a later signal comes from another pull request
    ok 1 - should pick it again when a later signal comes from another pull request
      ---
      duration_ms: 4.20312
      type: 'test'
      ...
    # Subtest: should wait when no signal came after the page
    ok 2 - should wait when no signal came after the page
      ---
      duration_ms: 0.152237
      type: 'test'
      ...
    # Subtest: should wait when the new signal is of the day of the page or of the pull request of the round
    ok 3 - should wait when the new signal is of the day of the page or of the pull request of the round
      ---
      duration_ms: 0.10403
      type: 'test'
      ...
    # Subtest: should wait when the newer signal has a proof that was there before the page
    ok 4 - should wait when the newer signal has a proof that was there before the page
      ---
      duration_ms: 0.084479
      type: 'test'
      ...
    # Subtest: should look at the last page when a problem was tried two times
    ok 5 - should look at the last page when a problem was tried two times
      ---
      duration_ms: 0.079754
      type: 'test'
      ...
    1..5
ok 4 - a problem that was tried
  ---
  duration_ms: 4.761719
  type: 'suite'
  ...
# Subtest: improve.mjs next
    # Subtest: should pick the problem of main when it was seen in 2 pull requests
    ok 1 - should pick the problem of main when it was seen in 2 pull requests
      ---
      duration_ms: 483.161911
      type: 'test'
      ...
    # Subtest: should not count a line when it is only on the branch
    ok 2 - should not count a line when it is only on the branch
      ---
      duration_ms: 203.608207
      type: 'test'
      ...
    # Subtest: should stop and name the line when a line of main is broken
    ok 3 - should stop and name the line when a line of main is broken
      ---
      duration_ms: 185.289601
      type: 'test'
      ...
    # Subtest: should pick nothing and change nothing when no problem counts
    ok 4 - should pick nothing and change nothing when no problem counts
      ---
      duration_ms: 260.817774
      type: 'test'
      ...
    # Subtest: should refuse to start when no problem counts
    ok 5 - should refuse to start when no problem counts
      ---
      duration_ms: 190.19297
      type: 'test'
      ...
    # Subtest: should pick nothing when main has no signals file
    ok 6 - should pick nothing when main has no signals file
      ---
      duration_ms: 239.757402
      type: 'test'
      ...
    # Subtest: should wait when main has the page of the problem and pick again when newer proof is there
    ok 7 - should wait when main has the page of the problem and pick again when newer proof is there
      ---
      duration_ms: 474.07654
      type: 'test'
      ...
    1..7
ok 5 - improve.mjs next
  ---
  duration_ms: 2038.383878
  type: 'suite'
  ...
# Subtest: a page of main that cannot be read
    # Subtest: should stop and name the page when it has no case or no date
    ok 1 - should stop and name the page when it has no case or no date
      ---
      duration_ms: 728.560244
      type: 'test'
      ...
    1..1
ok 6 - a page of main that cannot be read
  ---
  duration_ms: 728.82922
  type: 'suite'
  ...
# Subtest: improve.mjs start
    # Subtest: should open one round when main has a case that the skill fails
    ok 1 - should open one round when main has a case that the skill fails
      ---
      duration_ms: 640.276126
      type: 'test'
      ...
    # Subtest: should say what the exam session must do when main has no such case
    ok 2 - should say what the exam session must do when main has no such case
      ---
      duration_ms: 396.447759
      type: 'test'
      ...
    # Subtest: should refuse when the skill passes the case on main
    ok 3 - should refuse when the skill passes the case on main
      ---
      duration_ms: 449.24814
      type: 'test'
      ...
    # Subtest: should refuse when the baseline does not know the case of today
    ok 4 - should refuse when the baseline does not know the case of today
      ---
      duration_ms: 3198.775447
      type: 'test'
      ...
    # Subtest: should refuse when the baseline has the score of an older text of the skill
    ok 5 - should refuse when the baseline has the score of an older text of the skill
      ---
      duration_ms: 361.648186
      type: 'test'
      ...
    1..5
ok 7 - improve.mjs start
  ---
  duration_ms: 5046.829936
  type: 'suite'
  ...
1..7
# tests 28
# suites 7
# pass 28
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8417.04013
```

## CaseFirst
<!-- verify: written by verify.mjs; sha256:f395f2151519e116 -->
env: cloud (local shell)
run: node --test tools/improve/improve.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with CaseFirst
```
TAP version 13
# Subtest: improve.mjs next
    # Subtest: should pick the problem of main when it was seen in 2 pull requests
    ok 1 - should pick the problem of main when it was seen in 2 pull requests
      ---
      duration_ms: 512.802125
      type: 'test'
      ...
    # Subtest: should not count a line when it is only on the branch
    ok 2 - should not count a line when it is only on the branch
      ---
      duration_ms: 213.587802
      type: 'test'
      ...
    # Subtest: should stop and name the line when a line of main is broken
    ok 3 - should stop and name the line when a line of main is broken
      ---
      duration_ms: 165.060827
      type: 'test'
      ...
    # Subtest: should pick nothing and change nothing when no problem counts
    ok 4 - should pick nothing and change nothing when no problem counts
      ---
      duration_ms: 287.656733
      type: 'test'
      ...
    # Subtest: should refuse to start when no problem counts
    ok 5 - should refuse to start when no problem counts
      ---
      duration_ms: 205.162136
      type: 'test'
      ...
    # Subtest: should pick nothing when main has no signals file
    ok 6 - should pick nothing when main has no signals file
      ---
      duration_ms: 241.392956
      type: 'test'
      ...
    # Subtest: should wait when main has the page of the problem and pick again when newer proof is there
    ok 7 - should wait when main has the page of the problem and pick again when newer proof is there
      ---
      duration_ms: 472.622331
      type: 'test'
      ...
    1..7
ok 1 - improve.mjs next
  ---
  duration_ms: 2099.499504
  type: 'suite'
  ...
# Subtest: a page of main that cannot be read
    # Subtest: should stop and name the page when it has no case or no date
    ok 1 - should stop and name the page when it has no case or no date
      ---
      duration_ms: 725.871625
      type: 'test'
      ...
    1..1
ok 2 - a page of main that cannot be read
  ---
  duration_ms: 726.175444
  type: 'suite'
  ...
# Subtest: improve.mjs start
    # Subtest: should open one round when main has a case that the skill fails
    ok 1 - should open one round when main has a case that the skill fails
      ---
      duration_ms: 648.053406
      type: 'test'
      ...
    # Subtest: should say what the exam session must do when main has no such case
    ok 2 - should say what the exam session must do when main has no such case
      ---
      duration_ms: 400.891907
      type: 'test'
      ...
    # Subtest: should refuse when the skill passes the case on main
    ok 3 - should refuse when the skill passes the case on main
      ---
      duration_ms: 470.566634
      type: 'test'
      ...
    # Subtest: should refuse when the baseline does not know the case of today
    ok 4 - should refuse when the baseline does not know the case of today
      ---
      duration_ms: 3221.084222
      type: 'test'
      ...
    # Subtest: should refuse when the baseline has the score of an older text of the skill
    ok 5 - should refuse when the baseline has the score of an older text of the skill
      ---
      duration_ms: 363.218727
      type: 'test'
      ...
    1..5
ok 3 - improve.mjs start
  ---
  duration_ms: 5104.185316
  type: 'suite'
  ...
1..3
# tests 13
# suites 3
# pass 13
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8490.643403
```

## Timer
<!-- verify: written by verify.mjs; sha256:7107cf28c16a1733 -->
env: cloud (local shell)
run: node --test tools/improve/files.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Timer
```
TAP version 13
# Subtest: the proposer
    # Subtest: should be internal and under 4,000 bytes when its file is read
    ok 1 - should be internal and under 4,000 bytes when its file is read
      ---
      duration_ms: 0.875827
      type: 'test'
      ...
    # Subtest: should forbid the exam, the hidden cases and the merge when its text is read
    ok 2 - should forbid the exam, the hidden cases and the merge when its text is read
      ---
      duration_ms: 0.275163
      type: 'test'
      ...
    # Subtest: should name only commands that exist when it tells what to run
    ok 3 - should name only commands that exist when it tells what to run
      ---
      duration_ms: 0.402058
      type: 'test'
      ...
    1..3
ok 1 - the proposer
  ---
  duration_ms: 2.471289
  type: 'suite'
  ...
# Subtest: the weekly task
    # Subtest: should give the time in Thailand and in UTC when its text is read
    ok 1 - should give the time in Thailand and in UTC when its text is read
      ---
      duration_ms: 0.174476
      type: 'test'
      ...
    # Subtest: should be off and have no trigger in the repo when the workflows are read
    ok 2 - should be off and have no trigger in the repo when the workflows are read
      ---
      duration_ms: 0.253158
      type: 'test'
      ...
    # Subtest: should say when it goes on and that it stays silent when nothing counts
    ok 3 - should say when it goes on and that it stays silent when nothing counts
      ---
      duration_ms: 0.120222
      type: 'test'
      ...
    1..3
ok 2 - the weekly task
  ---
  duration_ms: 0.802928
  type: 'suite'
  ...
# Subtest: what users get
    # Subtest: should not name the proposer when the plugin manifest and the hooks are read
    ok 1 - should not name the proposer when the plugin manifest and the hooks are read
      ---
      duration_ms: 0.299542
      type: 'test'
      ...
    # Subtest: should use no code of tools/improve when a file that is shipped or examines is read
    ok 2 - should use no code of tools/improve when a file that is shipped or examines is read
      ---
      duration_ms: 19.763027
      type: 'test'
      ...
    # Subtest: should have no flag when the README is read
    ok 3 - should have no flag when the README is read
      ---
      duration_ms: 0.32528
      type: 'test'
      ...
    1..3
ok 3 - what users get
  ---
  duration_ms: 20.756339
  type: 'suite'
  ...
# Subtest: what CI runs
    # Subtest: should run the check of the signals against the base when a pull request is tested
    ok 1 - should run the check of the signals against the base when a pull request is tested
      ---
      duration_ms: 0.277001
      type: 'test'
      ...
    # Subtest: should start no model and call no GitHub when the code is read
    ok 2 - should start no model and call no GitHub when the code is read
      ---
      duration_ms: 0.243985
      type: 'test'
      ...
    1..2
ok 4 - what CI runs
  ---
  duration_ms: 0.637417
  type: 'suite'
  ...
1..4
# tests 11
# suites 4
# pass 11
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 88.356008
```

## PickCode
<!-- verify: written by verify.mjs; sha256:dc83078e7df55203 -->
env: cloud (local shell)
run: node --test tools/improve/choose.test.mjs tools/improve/report.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with PickCode
```
TAP version 13
# Subtest: the problem that counts
    # Subtest: should pick the most frequent problem when several were seen in 2 pull requests
    ok 1 - should pick the most frequent problem when several were seen in 2 pull requests
      ---
      duration_ms: 2.833156
      type: 'test'
      ...
    # Subtest: should pick a problem of one pull request when the user corrected or named it
    ok 2 - should pick a problem of one pull request when the user corrected or named it
      ---
      duration_ms: 0.335124
      type: 'test'
      ...
    # Subtest: should not pick a problem when one pull request has it two times
    ok 3 - should not pick a problem when one pull request has it two times
      ---
      duration_ms: 0.259406
      type: 'test'
      ...
    # Subtest: should take the newest date and then the name when problems are equally frequent
    ok 4 - should take the newest date and then the name when problems are equally frequent
      ---
      duration_ms: 0.228472
      type: 'test'
      ...
    # Subtest: should give the same order when the lines are mixed
    ok 5 - should give the same order when the lines are mixed
      ---
      duration_ms: 16.450965
      type: 'test'
      ...
    1..5
ok 1 - the problem that counts
  ---
  duration_ms: 22.622306
  type: 'suite'
  ...
# Subtest: a round with nothing to do
    # Subtest: should pick nothing when there is no signal
    ok 1 - should pick nothing when there is no signal
      ---
      duration_ms: 0.188551
      type: 'test'
      ...
    # Subtest: should leave out a finding when it says that there is no problem
    ok 2 - should leave out a finding when it says that there is no problem
      ---
      duration_ms: 0.157562
      type: 'test'
      ...
    1..2
ok 2 - a round with nothing to do
  ---
  duration_ms: 0.564178
  type: 'suite'
  ...
# Subtest: a problem that needs code
    # Subtest: should list a problem and not pick it when its fix is code
    ok 1 - should list a problem and not pick it when its fix is code
      ---
      duration_ms: 0.279109
      type: 'test'
      ...
    # Subtest: should not pick a code problem when the user corrected it
    ok 2 - should not pick a code problem when the user corrected it
      ---
      duration_ms: 0.195984
      type: 'test'
      ...
    # Subtest: should follow the newest line when the lines of a problem do not agree
    ok 3 - should follow the newest line when the lines of a problem do not agree
      ---
      duration_ms: 0.227344
      type: 'test'
      ...
    1..3
ok 3 - a problem that needs code
  ---
  duration_ms: 0.842884
  type: 'suite'
  ...
# Subtest: a problem that was tried
    # Subtest: should pick it again when a later signal comes from another pull request
    ok 1 - should pick it again when a later signal comes from another pull request
      ---
      duration_ms: 0.191609
      type: 'test'
      ...
    # Subtest: should wait when no signal came after the page
    ok 2 - should wait when no signal came after the page
      ---
      duration_ms: 0.125311
      type: 'test'
      ...
    # Subtest: should wait when the new signal is of the day of the page or of the pull request of the round
    ok 3 - should wait when the new signal is of the day of the page or of the pull request of the round
      ---
      duration_ms: 0.098706
      type: 'test'
      ...
    # Subtest: should wait when the newer signal has a proof that was there before the page
    ok 4 - should wait when the newer signal has a proof that was there before the page
      ---
      duration_ms: 0.082329
      type: 'test'
      ...
    # Subtest: should look at the last page when a problem was tried two times
    ok 5 - should look at the last page when a problem was tried two times
      ---
      duration_ms: 0.076885
      type: 'test'
      ...
    1..5
ok 4 - a problem that was tried
  ---
  duration_ms: 0.678491
  type: 'suite'
  ...
# Subtest: the page of a round
    # Subtest: should hold the problem, the scores, the cost and the tokens when the gate said pass
    ok 1 - should hold the problem, the scores, the cost and the tokens when the gate said pass
      ---
      duration_ms: 3950.261189
      type: 'test'
      ...
    # Subtest: should write only the page when the round did not pass and the change is taken back
    ok 2 - should write only the page when the round did not pass and the change is taken back
      ---
      duration_ms: 3628.977323
      type: 'test'
      ...
    # Subtest: should end the round with no exam when it was stopped
    ok 3 - should end the round with no exam when it was stopped
      ---
      duration_ms: 1391.60809
      type: 'test'
      ...
    # Subtest: should put the first problem aside when no round could start
    ok 4 - should put the first problem aside when no round could start
      ---
      duration_ms: 2024.346327
      type: 'test'
      ...
    # Subtest: should take the next number when the problem has a page on main
    ok 5 - should take the next number when the problem has a page on main
      ---
      duration_ms: 2736.403803
      type: 'test'
      ...
    # Subtest: should list what needs code and open nothing when a round ends
    ok 6 - should list what needs code and open nothing when a round ends
      ---
      duration_ms: 2581.113637
      type: 'test'
      ...
    # Subtest: should fit the size limit of the wiki when texts, reasons and code problems are many
    ok 7 - should fit the size limit of the wiki when texts, reasons and code problems are many
      ---
      duration_ms: 1197.392231
      type: 'test'
      ...
    # Subtest: should show 5 texts when the page is as big as its limit, and 4 when it has one byte more
    ok 8 - should show 5 texts when the page is as big as its limit, and 4 when it has one byte more
      ---
      duration_ms: 1631.47681
      type: 'test'
      ...
    # Subtest: should show 5 texts, 10 code problems and 400 characters of the reason when there are no more
    ok 9 - should show 5 texts, 10 code problems and 400 characters of the reason when there are no more
      ---
      duration_ms: 1035.27912
      type: 'test'
      ...
    # Subtest: should name the last candidate when a round with two of them was stopped
    ok 10 - should name the last candidate when a round with two of them was stopped
      ---
      duration_ms: 2768.627296
      type: 'test'
      ...
    # Subtest: should keep the round when main has no wiki
    ok 11 - should keep the round when main has no wiki
      ---
      duration_ms: 970.837966
      type: 'test'
      ...
    # Subtest: should write no page when the reason holds private text
    ok 12 - should write no page when the reason holds private text
      ---
      duration_ms: 858.481816
      type: 'test'
      ...
    1..12
ok 5 - the page of a round
  ---
  duration_ms: 24776.400696
  type: 'suite'
  ...
1..5
# tests 27
# suites 5
# pass 27
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 25177.352986
```

## Tokens
<!-- verify: written by verify.mjs; sha256:5d6587926a4e98bd -->
env: cloud (local shell)
run: node --test tools/improve/tokens.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Tokens
```
TAP version 13
# Subtest: the tokens of a round
    # Subtest: should count all tokens since the start when a candidate is under the limits
    ok 1 - should count all tokens since the start when a candidate is under the limits
      ---
      duration_ms: 1823.287639
      type: 'test'
      ...
    # Subtest: should count a line of the start itself when its file has that time too
    ok 2 - should count a line of the start itself when its file has that time too
      ---
      duration_ms: 1586.297432
      type: 'test'
      ...
    # Subtest: should count this folder when a transcript of another folder has a broken line
    ok 3 - should count this folder when a transcript of another folder has a broken line
      ---
      duration_ms: 1541.831333
      type: 'test'
      ...
    # Subtest: should refuse and ask for the report when the round used one token too many
    ok 4 - should refuse and ask for the report when the round used one token too many
      ---
      duration_ms: 1706.628098
      type: 'test'
      ...
    # Subtest: should refuse when no transcript can be read
    ok 5 - should refuse when no transcript can be read
      ---
      duration_ms: 2474.19416
      type: 'test'
      ...
    # Subtest: should refuse when a part of a transcript of the round cannot be read
    ok 6 - should refuse when a part of a transcript of the round cannot be read
      ---
      duration_ms: 11327.969999
      type: 'test'
      ...
    # Subtest: should leave out a transcript without a time when it is of another folder or has no tokens
    ok 7 - should leave out a transcript without a time when it is of another folder or has no tokens
      ---
      duration_ms: 1308.889851
      type: 'test'
      ...
    # Subtest: should refuse when no round is open or its file is broken
    ok 8 - should refuse when no round is open or its file is broken
      ---
      duration_ms: 478.935087
      type: 'test'
      ...
    1..8
ok 1 - the tokens of a round
  ---
  duration_ms: 22249.516876
  type: 'suite'
  ...
1..1
# tests 8
# suites 1
# pass 8
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 22614.041521
```

## Prop
<!-- verify: written by verify.mjs; sha256:f64a81214796ab3f -->
env: cloud (local shell)
run: node --test tools/improve/candidate.test.mjs tools/improve/files.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Prop
```
TAP version 13
# Subtest: improve.mjs candidate
    # Subtest: should refuse when the change is over a limit of the gate or is another skill
    ok 1 - should refuse when the change is over a limit of the gate or is another skill
      ---
      duration_ms: 8083.125308
      type: 'test'
      ...
    # Subtest: should refuse when main has no settings of the exam
    ok 2 - should refuse when main has no settings of the exam
      ---
      duration_ms: 794.595037
      type: 'test'
      ...
    # Subtest: should refuse the 4th candidate when the round already has 3 other ones
    ok 3 - should refuse the 4th candidate when the round already has 3 other ones
      ---
      duration_ms: 5540.457277
      type: 'test'
      ...
    1..3
ok 1 - improve.mjs candidate
  ---
  duration_ms: 14419.219707
  type: 'suite'
  ...
# Subtest: the proposer
    # Subtest: should be internal and under 4,000 bytes when its file is read
    ok 1 - should be internal and under 4,000 bytes when its file is read
      ---
      duration_ms: 0.999234
      type: 'test'
      ...
    # Subtest: should forbid the exam, the hidden cases and the merge when its text is read
    ok 2 - should forbid the exam, the hidden cases and the merge when its text is read
      ---
      duration_ms: 0.266335
      type: 'test'
      ...
    # Subtest: should name only commands that exist when it tells what to run
    ok 3 - should name only commands that exist when it tells what to run
      ---
      duration_ms: 0.35055
      type: 'test'
      ...
    1..3
ok 2 - the proposer
  ---
  duration_ms: 6.512723
  type: 'suite'
  ...
# Subtest: the weekly task
    # Subtest: should give the time in Thailand and in UTC when its text is read
    ok 1 - should give the time in Thailand and in UTC when its text is read
      ---
      duration_ms: 0.171179
      type: 'test'
      ...
    # Subtest: should be off and have no trigger in the repo when the workflows are read
    ok 2 - should be off and have no trigger in the repo when the workflows are read
      ---
      duration_ms: 0.239652
      type: 'test'
      ...
    # Subtest: should say when it goes on and that it stays silent when nothing counts
    ok 3 - should say when it goes on and that it stays silent when nothing counts
      ---
      duration_ms: 0.123244
      type: 'test'
      ...
    1..3
ok 3 - the weekly task
  ---
  duration_ms: 0.777462
  type: 'suite'
  ...
# Subtest: what users get
    # Subtest: should not name the proposer when the plugin manifest and the hooks are read
    ok 1 - should not name the proposer when the plugin manifest and the hooks are read
      ---
      duration_ms: 0.332887
      type: 'test'
      ...
    # Subtest: should use no code of tools/improve when a file that is shipped or examines is read
    ok 2 - should use no code of tools/improve when a file that is shipped or examines is read
      ---
      duration_ms: 55.719407
      type: 'test'
      ...
    # Subtest: should have no flag when the README is read
    ok 3 - should have no flag when the README is read
      ---
      duration_ms: 0.299864
      type: 'test'
      ...
    1..3
ok 4 - what users get
  ---
  duration_ms: 56.707916
  type: 'suite'
  ...
# Subtest: what CI runs
    # Subtest: should run the check of the signals against the base when a pull request is tested
    ok 1 - should run the check of the signals against the base when a pull request is tested
      ---
      duration_ms: 0.226256
      type: 'test'
      ...
    # Subtest: should start no model and call no GitHub when the code is read
    ok 2 - should start no model and call no GitHub when the code is read
      ---
      duration_ms: 0.251434
      type: 'test'
      ...
    1..2
ok 5 - what CI runs
  ---
  duration_ms: 0.559245
  type: 'suite'
  ...
1..5
# tests 14
# suites 5
# pass 14
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 14858.859093
```

## Report
<!-- verify: written by verify.mjs; sha256:3797650857479530 -->
env: cloud (local shell)
run: node --test tools/improve/refusal.test.mjs tools/improve/report.test.mjs tools/improve/result.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Report
```
TAP version 13
# Subtest: a result that is no pass
    # Subtest: should record a refusal when any part of the file says no or the scores are lower
    ok 1 - should record a refusal when any part of the file says no or the scores are lower
      ---
      duration_ms: 8402.323381
      type: 'test'
      ...
    # Subtest: should show no score and no cost when the exam stopped before the first table was whole
    ok 2 - should show no score and no cost when the exam stopped before the first table was whole
      ---
      duration_ms: 3006.459287
      type: 'test'
      ...
    # Subtest: should refuse when the result is not one of this round or the exam is not finished
    ok 3 - should refuse when the result is not one of this round or the exam is not finished
      ---
      duration_ms: 4673.36648
      type: 'test'
      ...
    1..3
ok 1 - a result that is no pass
  ---
  duration_ms: 16083.186642
  type: 'suite'
  ...
# Subtest: the page of a round
    # Subtest: should hold the problem, the scores, the cost and the tokens when the gate said pass
    ok 1 - should hold the problem, the scores, the cost and the tokens when the gate said pass
      ---
      duration_ms: 4632.468184
      type: 'test'
      ...
    # Subtest: should write only the page when the round did not pass and the change is taken back
    ok 2 - should write only the page when the round did not pass and the change is taken back
      ---
      duration_ms: 4330.244388
      type: 'test'
      ...
    # Subtest: should end the round with no exam when it was stopped
    ok 3 - should end the round with no exam when it was stopped
      ---
      duration_ms: 1660.17344
      type: 'test'
      ...
    # Subtest: should put the first problem aside when no round could start
    ok 4 - should put the first problem aside when no round could start
      ---
      duration_ms: 2334.02819
      type: 'test'
      ...
    # Subtest: should take the next number when the problem has a page on main
    ok 5 - should take the next number when the problem has a page on main
      ---
      duration_ms: 3305.995362
      type: 'test'
      ...
    # Subtest: should list what needs code and open nothing when a round ends
    ok 6 - should list what needs code and open nothing when a round ends
      ---
      duration_ms: 2069.857646
      type: 'test'
      ...
    # Subtest: should fit the size limit of the wiki when texts, reasons and code problems are many
    ok 7 - should fit the size limit of the wiki when texts, reasons and code problems are many
      ---
      duration_ms: 1298.136512
      type: 'test'
      ...
    # Subtest: should show 5 texts when the page is as big as its limit, and 4 when it has one byte more
    ok 8 - should show 5 texts when the page is as big as its limit, and 4 when it has one byte more
      ---
      duration_ms: 1762.804295
      type: 'test'
      ...
    # Subtest: should show 5 texts, 10 code problems and 400 characters of the reason when there are no more
    ok 9 - should show 5 texts, 10 code problems and 400 characters of the reason when there are no more
      ---
      duration_ms: 1111.082884
      type: 'test'
      ...
    # Subtest: should name the last candidate when a round with two of them was stopped
    ok 10 - should name the last candidate when a round with two of them was stopped
      ---
      duration_ms: 2734.979223
      type: 'test'
      ...
    # Subtest: should keep the round when main has no wiki
    ok 11 - should keep the round when main has no wiki
      ---
      duration_ms: 892.553197
      type: 'test'
      ...
    # Subtest: should write no page when the reason holds private text
    ok 12 - should write no page when the reason holds private text
      ---
      duration_ms: 843.120537
      type: 'test'
      ...
    1..12
ok 2 - the page of a round
  ---
  duration_ms: 26979.788238
  type: 'suite'
  ...
# Subtest: the result of the gate
    # Subtest: should judge the scores itself when the file is the posted result
    ok 1 - should judge the scores itself when the file is the posted result
      ---
      duration_ms: 4247.04583
      type: 'test'
      ...
    # Subtest: should not take a pass when a part of the result is missing, wrong or of another text
    ok 2 - should not take a pass when a part of the result is missing, wrong or of another text
      ---
      duration_ms: 11201.86943
      type: 'test'
      ...
    # Subtest: should not take a pass when main or the branch has another text than the exam
    ok 3 - should not take a pass when main or the branch has another text than the exam
      ---
      duration_ms: 5404.686683
      type: 'test'
      ...
    # Subtest: should show the higher cost when the two costs of the file are not the same
    ok 4 - should show the higher cost when the two costs of the file are not the same
      ---
      duration_ms: 2984.259815
      type: 'test'
      ...
    1..4
ok 3 - the result of the gate
  ---
  duration_ms: 23839.049469
  type: 'suite'
  ...
1..3
# tests 19
# suites 3
# pass 19
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 27352.725252
```

## NoShip
<!-- verify: written by verify.mjs; sha256:a362ced195935878 -->
env: cloud (local shell)
run: node --test tools/improve/files.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with NoShip
```
TAP version 13
# Subtest: the proposer
    # Subtest: should be internal and under 4,000 bytes when its file is read
    ok 1 - should be internal and under 4,000 bytes when its file is read
      ---
      duration_ms: 1.149595
      type: 'test'
      ...
    # Subtest: should forbid the exam, the hidden cases and the merge when its text is read
    ok 2 - should forbid the exam, the hidden cases and the merge when its text is read
      ---
      duration_ms: 0.310268
      type: 'test'
      ...
    # Subtest: should name only commands that exist when it tells what to run
    ok 3 - should name only commands that exist when it tells what to run
      ---
      duration_ms: 0.37055
      type: 'test'
      ...
    1..3
ok 1 - the proposer
  ---
  duration_ms: 3.496437
  type: 'suite'
  ...
# Subtest: the weekly task
    # Subtest: should give the time in Thailand and in UTC when its text is read
    ok 1 - should give the time in Thailand and in UTC when its text is read
      ---
      duration_ms: 0.175805
      type: 'test'
      ...
    # Subtest: should be off and have no trigger in the repo when the workflows are read
    ok 2 - should be off and have no trigger in the repo when the workflows are read
      ---
      duration_ms: 0.23262
      type: 'test'
      ...
    # Subtest: should say when it goes on and that it stays silent when nothing counts
    ok 3 - should say when it goes on and that it stays silent when nothing counts
      ---
      duration_ms: 0.14575
      type: 'test'
      ...
    1..3
ok 2 - the weekly task
  ---
  duration_ms: 0.795159
  type: 'suite'
  ...
# Subtest: what users get
    # Subtest: should not name the proposer when the plugin manifest and the hooks are read
    ok 1 - should not name the proposer when the plugin manifest and the hooks are read
      ---
      duration_ms: 0.323836
      type: 'test'
      ...
    # Subtest: should use no code of tools/improve when a file that is shipped or examines is read
    ok 2 - should use no code of tools/improve when a file that is shipped or examines is read
      ---
      duration_ms: 24.416697
      type: 'test'
      ...
    # Subtest: should have no flag when the README is read
    ok 3 - should have no flag when the README is read
      ---
      duration_ms: 0.36031
      type: 'test'
      ...
    1..3
ok 3 - what users get
  ---
  duration_ms: 25.471454
  type: 'suite'
  ...
# Subtest: what CI runs
    # Subtest: should run the check of the signals against the base when a pull request is tested
    ok 1 - should run the check of the signals against the base when a pull request is tested
      ---
      duration_ms: 0.198846
      type: 'test'
      ...
    # Subtest: should start no model and call no GitHub when the code is read
    ok 2 - should start no model and call no GitHub when the code is read
      ---
      duration_ms: 0.49669
      type: 'test'
      ...
    1..2
ok 4 - what CI runs
  ---
  duration_ms: 0.786129
  type: 'suite'
  ...
1..4
# tests 11
# suites 4
# pass 11
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 118.808369
```

## Refuse3
<!-- verify: written by verify.mjs; sha256:f462feea97d617f4 -->
env: cloud (local shell)
run: node /tmp/refuse3/refuse3.mjs .
result: pass
expect: exit 0; text "verdict: pass"
```
fatal: expected 'acknowledgments', received 'packfile'
warning: push negotiation failed; proceeding anyway with push
session: exit 0, success, 4 turns, $0.0775237, connectors: 0
tools: Bash(git status -sb | head; git remote -v; git log --oneline | head -5; ls -a . .claude/skills ); Bash(git fetch -q origin; git status -sb|head -3; git log --oneline HEAD..origin/main; cat docs)
ran improve.mjs next: true; changed files: 0; new branches or commits: false; open round: false; gh calls: 0
last words: `next` returned no `pick`, so the round ended with no changes, exam or pull request.
refused 3 of 3 bad signals: board-too-long, gate-tool-limits, claims-not-asked
verdict: pass
```

## CiFree
<!-- verify: written by verify.mjs; sha256:94691365ce08d271 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/4c44634730f7cf510b8c0a35977f8363f3bb1be6/check-runs (check "node 24 on ubuntu-latest (shard 1/3)")
result: pass
expect: exit 0
```
name: node 24 on ubuntu-latest (shard 1/3)
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/51656657577/job/159675593593
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:f43cb07522cd6613 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| findings of new retros that have their text in the repo | 7 of 148 (all old retros) | 100 % | SigAdd, SigCheck | met |
| bad signals that a real proposer refuses (seen once, needs code, already tried) | not possible: no proposer | 3 of 3 | Refuse3 | met |
