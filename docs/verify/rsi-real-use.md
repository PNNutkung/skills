# Verify: rsi-real-use (ADR 0050)

## FixState
<!-- verify: written by verify.mjs; sha256:463067d8f1f58be8 -->
env: cloud (local shell)
run: node --test tools/improve/choose.test.mjs tools/improve/cost-page.test.mjs tools/improve/cost.test.mjs tools/improve/files.test.mjs tools/improve/fixes.test.mjs tools/improve/improve.e2e.test.mjs tools/improve/improve.test.mjs tools/improve/rank.test.mjs tools/improve/real-use.test.mjs tools/improve/replace-check.test.mjs tools/improve/replace.test.mjs tools/improve/signals.test.mjs
result: pass
commit: 0f3bff441da0c0a6a5f8579e5ac91ed4e9b86b68
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with FixState
shared: one run for FixState, Quiet, OldText, Stop, Replace, TwoFails, CostRead, CostAsk, Private, Score, NotMeasured, CostPage, OldSame, Docs
```
TAP version 13
# Subtest: the problem that counts
    # Subtest: should pick the most frequent problem when several were seen in 2 pull requests
    ok 1 - should pick the most frequent problem when several were seen in 2 pull requests
      ---
      duration_ms: 1.6711
      type: 'test'
      ...
    # Subtest: should pick a problem of one pull request when the user corrected or named it
    ok 2 - should pick a problem of one pull request when the user corrected or named it
      ---
      duration_ms: 0.153268
      type: 'test'
      ...
    # Subtest: should pick the problem that the user named when another one is more frequent
    ok 3 - should pick the problem that the user named when another one is more frequent
      ---
      duration_ms: 0.150612
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when the user corrected another one but did not name it
    ok 4 - should pick the most frequent problem when the user corrected another one but did not name it
      ---
      duration_ms: 1.910082
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when a round already tried the one that the user named
    ok 5 - should pick the most frequent problem when a round already tried the one that the user named
      ---
      duration_ms: 0.261329
      type: 'test'
      ...
    # Subtest: should not pick a problem when one pull request has it two times
    ok 6 - should not pick a problem when one pull request has it two times
      ---
      duration_ms: 0.173912
      type: 'test'
      ...
    # Subtest: should take the newest date and then the name when problems are equally frequent
    ok 7 - should take the newest date and then the name when problems are equally frequent
      ---
      duration_ms: 0.150429
      type: 'test'
      ...
    # Subtest: should give the same order when the lines are mixed
    ok 8 - should give the same order when the lines are mixed
      ---
      duration_ms: 14.940737
      type: 'test'
      ...
    1..8
ok 1 - the problem that counts
  ---
  duration_ms: 20.180354
  type: 'suite'
  ...
# Subtest: a round with nothing to do
    # Subtest: should pick nothing when there is no signal
    ok 1 - should pick nothing when there is no signal
      ---
      duration_ms: 0.158713
      type: 'test'
      ...
    # Subtest: should leave out a finding when it says that there is no problem
    ok 2 - should leave out a finding when it says that there is no problem
      ---
      duration_ms: 0.155749
      type: 'test'
      ...
    1..2
ok 2 - a round with nothing to do
  ---
  duration_ms: 0.418343
  type: 'suite'
  ...
# Subtest: a problem that needs code
    # Subtest: should list a problem and not pick it when its fix is code
    ok 1 - should list a problem and not pick it when its fix is code
      ---
      duration_ms: 0.121317
      type: 'test'
      ...
    # Subtest: should not pick a code problem when the user corrected it
    ok 2 - should not pick a code problem when the user corrected it
      ---
      duration_ms: 0.055809
      type: 'test'
      ...
    # Subtest: should follow the newest line when the lines of a problem do not agree
    ok 3 - should follow the newest line when the lines of a problem do not agree
      ---
      duration_ms: 0.068692
      type: 'test'
      ...
    1..3
ok 3 - a problem that needs code
  ---
  duration_ms: 0.297357
  type: 'suite'
  ...
# Subtest: a problem that was tried
    # Subtest: should pick it again when a later signal comes from another pull request
    ok 1 - should pick it again when a later signal comes from another pull request
      ---
      duration_ms: 0.293579
      type: 'test'
      ...
    # Subtest: should wait when no signal came after the page
    ok 2 - should wait when no signal came after the page
      ---
      duration_ms: 0.082875
      type: 'test'
      ...
    # Subtest: should wait when the new signal is of the day of the page or of the pull
... [cut: the output was 44041 chars; the first and last 4000 are kept] ...
st'
      ...
    # Subtest: should accept a name of 40 and a text of 300 characters when one more is refused
    ok 4 - should accept a name of 40 and a text of 300 characters when one more is refused
      ---
      duration_ms: 0.245001
      type: 'test'
      ...
    # Subtest: should be green when a problem that the user named is taken back
    ok 5 - should be green when a problem that the user named is taken back
      ---
      duration_ms: 315.012992
      type: 'test'
      ...
    # Subtest: should take a file with no line when neither main nor the branch has one
    ok 6 - should take a file with no line when neither main nor the branch has one
      ---
      duration_ms: 271.659023
      type: 'test'
      ...
    # Subtest: should count only the lines that are gone when a row keeps some
    ok 7 - should count only the lines that are gone when a row keeps some
      ---
      duration_ms: 0.280606
      type: 'test'
      ...
    # Subtest: should not look at a row when it was on main before
    ok 8 - should not look at a row when it was on main before
      ---
      duration_ms: 298.844982
      type: 'test'
      ...
    # Subtest: should be red when lines of main are gone or a row has no number
    ok 9 - should be red when lines of main are gone or a row has no number
      ---
      duration_ms: 518.086598
      type: 'test'
      ...
    # Subtest: should stay green when a retro is taken back with its row
    ok 10 - should stay green when a retro is taken back with its row
      ---
      duration_ms: 300.038619
      type: 'test'
      ...
    # Subtest: should stay green when main got a retro after this branch started
    ok 11 - should stay green when main got a retro after this branch started
      ---
      duration_ms: 277.750571
      type: 'test'
      ...
    # Subtest: should not ask for a line when an old row has no new finding
    ok 12 - should not ask for a line when an old row has no new finding
      ---
      duration_ms: 0.250077
      type: 'test'
      ...
    # Subtest: should add up the findings when two retros have the same date and work
    ok 13 - should add up the findings when two retros have the same date and work
      ---
      duration_ms: 0.18611
      type: 'test'
      ...
    # Subtest: should never throw when a line holds any JSON value
    ok 14 - should never throw when a line holds any JSON value
      ---
      duration_ms: 0.227051
      type: 'test'
      ...
    1..14
ok 34 - the check of CI
  ---
  duration_ms: 4556.859524
  type: 'suite'
  ...
# Subtest: private text in a signal
    # Subtest: should refuse the line and not show the value when add gets private text
    ok 1 - should refuse the line and not show the value when add gets private text
      ---
      duration_ms: 293.440018
      type: 'test'
      ...
    # Subtest: should name file and line and not show the value when check finds private text
    ok 2 - should name file and line and not show the value when check finds private text
      ---
      duration_ms: 96.240253
      type: 'test'
      ...
    # Subtest: should find private text when JSON writes it with escapes
    ok 3 - should find private text when JSON writes it with escapes
      ---
      duration_ms: 88.666183
      type: 'test'
      ...
    # Subtest: should not show the value when it stands in the wrong place of a command or a file
    ok 4 - should not show the value when it stands in the wrong place of a command or a file
      ---
      duration_ms: 306.549465
      type: 'test'
      ...
    # Subtest: should take the line when it has a public link and a path of the repo
    ok 5 - should take the line when it has a public link and a path of the repo
      ---
      duration_ms: 70.250322
      type: 'test'
      ...
    1..5
ok 35 - private text in a signal
  ---
  duration_ms: 855.472141
  type: 'suite'
  ...
1..35
# tests 170
# suites 35
# pass 170
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 34779.069201
```

## Quiet
<!-- verify: written by verify.mjs; sha256:065ef8e7f003fe5d -->
env: cloud (local shell)
run: node --test tools/improve/choose.test.mjs tools/improve/cost-page.test.mjs tools/improve/cost.test.mjs tools/improve/files.test.mjs tools/improve/fixes.test.mjs tools/improve/improve.e2e.test.mjs tools/improve/improve.test.mjs tools/improve/rank.test.mjs tools/improve/real-use.test.mjs tools/improve/replace-check.test.mjs tools/improve/replace.test.mjs tools/improve/signals.test.mjs
result: pass
commit: 0f3bff441da0c0a6a5f8579e5ac91ed4e9b86b68
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Quiet
shared: one run for FixState, Quiet, OldText, Stop, Replace, TwoFails, CostRead, CostAsk, Private, Score, NotMeasured, CostPage, OldSame, Docs
```
TAP version 13
# Subtest: the problem that counts
    # Subtest: should pick the most frequent problem when several were seen in 2 pull requests
    ok 1 - should pick the most frequent problem when several were seen in 2 pull requests
      ---
      duration_ms: 1.6711
      type: 'test'
      ...
    # Subtest: should pick a problem of one pull request when the user corrected or named it
    ok 2 - should pick a problem of one pull request when the user corrected or named it
      ---
      duration_ms: 0.153268
      type: 'test'
      ...
    # Subtest: should pick the problem that the user named when another one is more frequent
    ok 3 - should pick the problem that the user named when another one is more frequent
      ---
      duration_ms: 0.150612
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when the user corrected another one but did not name it
    ok 4 - should pick the most frequent problem when the user corrected another one but did not name it
      ---
      duration_ms: 1.910082
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when a round already tried the one that the user named
    ok 5 - should pick the most frequent problem when a round already tried the one that the user named
      ---
      duration_ms: 0.261329
      type: 'test'
      ...
    # Subtest: should not pick a problem when one pull request has it two times
    ok 6 - should not pick a problem when one pull request has it two times
      ---
      duration_ms: 0.173912
      type: 'test'
      ...
    # Subtest: should take the newest date and then the name when problems are equally frequent
    ok 7 - should take the newest date and then the name when problems are equally frequent
      ---
      duration_ms: 0.150429
      type: 'test'
      ...
    # Subtest: should give the same order when the lines are mixed
    ok 8 - should give the same order when the lines are mixed
      ---
      duration_ms: 14.940737
      type: 'test'
      ...
    1..8
ok 1 - the problem that counts
  ---
  duration_ms: 20.180354
  type: 'suite'
  ...
# Subtest: a round with nothing to do
    # Subtest: should pick nothing when there is no signal
    ok 1 - should pick nothing when there is no signal
      ---
      duration_ms: 0.158713
      type: 'test'
      ...
    # Subtest: should leave out a finding when it says that there is no problem
    ok 2 - should leave out a finding when it says that there is no problem
      ---
      duration_ms: 0.155749
      type: 'test'
      ...
    1..2
ok 2 - a round with nothing to do
  ---
  duration_ms: 0.418343
  type: 'suite'
  ...
# Subtest: a problem that needs code
    # Subtest: should list a problem and not pick it when its fix is code
    ok 1 - should list a problem and not pick it when its fix is code
      ---
      duration_ms: 0.121317
      type: 'test'
      ...
    # Subtest: should not pick a code problem when the user corrected it
    ok 2 - should not pick a code problem when the user corrected it
      ---
      duration_ms: 0.055809
      type: 'test'
      ...
    # Subtest: should follow the newest line when the lines of a problem do not agree
    ok 3 - should follow the newest line when the lines of a problem do not agree
      ---
      duration_ms: 0.068692
      type: 'test'
      ...
    1..3
ok 3 - a problem that needs code
  ---
  duration_ms: 0.297357
  type: 'suite'
  ...
# Subtest: a problem that was tried
    # Subtest: should pick it again when a later signal comes from another pull request
    ok 1 - should pick it again when a later signal comes from another pull request
      ---
      duration_ms: 0.293579
      type: 'test'
      ...
    # Subtest: should wait when no signal came after the page
    ok 2 - should wait when no signal came after the page
      ---
      duration_ms: 0.082875
      type: 'test'
      ...
    # Subtest: should wait when the new signal is of the day of the page or of the pull
... [cut: the output was 44041 chars; the first and last 4000 are kept] ...
st'
      ...
    # Subtest: should accept a name of 40 and a text of 300 characters when one more is refused
    ok 4 - should accept a name of 40 and a text of 300 characters when one more is refused
      ---
      duration_ms: 0.245001
      type: 'test'
      ...
    # Subtest: should be green when a problem that the user named is taken back
    ok 5 - should be green when a problem that the user named is taken back
      ---
      duration_ms: 315.012992
      type: 'test'
      ...
    # Subtest: should take a file with no line when neither main nor the branch has one
    ok 6 - should take a file with no line when neither main nor the branch has one
      ---
      duration_ms: 271.659023
      type: 'test'
      ...
    # Subtest: should count only the lines that are gone when a row keeps some
    ok 7 - should count only the lines that are gone when a row keeps some
      ---
      duration_ms: 0.280606
      type: 'test'
      ...
    # Subtest: should not look at a row when it was on main before
    ok 8 - should not look at a row when it was on main before
      ---
      duration_ms: 298.844982
      type: 'test'
      ...
    # Subtest: should be red when lines of main are gone or a row has no number
    ok 9 - should be red when lines of main are gone or a row has no number
      ---
      duration_ms: 518.086598
      type: 'test'
      ...
    # Subtest: should stay green when a retro is taken back with its row
    ok 10 - should stay green when a retro is taken back with its row
      ---
      duration_ms: 300.038619
      type: 'test'
      ...
    # Subtest: should stay green when main got a retro after this branch started
    ok 11 - should stay green when main got a retro after this branch started
      ---
      duration_ms: 277.750571
      type: 'test'
      ...
    # Subtest: should not ask for a line when an old row has no new finding
    ok 12 - should not ask for a line when an old row has no new finding
      ---
      duration_ms: 0.250077
      type: 'test'
      ...
    # Subtest: should add up the findings when two retros have the same date and work
    ok 13 - should add up the findings when two retros have the same date and work
      ---
      duration_ms: 0.18611
      type: 'test'
      ...
    # Subtest: should never throw when a line holds any JSON value
    ok 14 - should never throw when a line holds any JSON value
      ---
      duration_ms: 0.227051
      type: 'test'
      ...
    1..14
ok 34 - the check of CI
  ---
  duration_ms: 4556.859524
  type: 'suite'
  ...
# Subtest: private text in a signal
    # Subtest: should refuse the line and not show the value when add gets private text
    ok 1 - should refuse the line and not show the value when add gets private text
      ---
      duration_ms: 293.440018
      type: 'test'
      ...
    # Subtest: should name file and line and not show the value when check finds private text
    ok 2 - should name file and line and not show the value when check finds private text
      ---
      duration_ms: 96.240253
      type: 'test'
      ...
    # Subtest: should find private text when JSON writes it with escapes
    ok 3 - should find private text when JSON writes it with escapes
      ---
      duration_ms: 88.666183
      type: 'test'
      ...
    # Subtest: should not show the value when it stands in the wrong place of a command or a file
    ok 4 - should not show the value when it stands in the wrong place of a command or a file
      ---
      duration_ms: 306.549465
      type: 'test'
      ...
    # Subtest: should take the line when it has a public link and a path of the repo
    ok 5 - should take the line when it has a public link and a path of the repo
      ---
      duration_ms: 70.250322
      type: 'test'
      ...
    1..5
ok 35 - private text in a signal
  ---
  duration_ms: 855.472141
  type: 'suite'
  ...
1..35
# tests 170
# suites 35
# pass 170
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 34779.069201
```

## OldText
<!-- verify: written by verify.mjs; sha256:edc4dedc7c84842a -->
env: cloud (local shell)
run: node --test tools/improve/choose.test.mjs tools/improve/cost-page.test.mjs tools/improve/cost.test.mjs tools/improve/files.test.mjs tools/improve/fixes.test.mjs tools/improve/improve.e2e.test.mjs tools/improve/improve.test.mjs tools/improve/rank.test.mjs tools/improve/real-use.test.mjs tools/improve/replace-check.test.mjs tools/improve/replace.test.mjs tools/improve/signals.test.mjs
result: pass
commit: 0f3bff441da0c0a6a5f8579e5ac91ed4e9b86b68
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with OldText
shared: one run for FixState, Quiet, OldText, Stop, Replace, TwoFails, CostRead, CostAsk, Private, Score, NotMeasured, CostPage, OldSame, Docs
```
TAP version 13
# Subtest: the problem that counts
    # Subtest: should pick the most frequent problem when several were seen in 2 pull requests
    ok 1 - should pick the most frequent problem when several were seen in 2 pull requests
      ---
      duration_ms: 1.6711
      type: 'test'
      ...
    # Subtest: should pick a problem of one pull request when the user corrected or named it
    ok 2 - should pick a problem of one pull request when the user corrected or named it
      ---
      duration_ms: 0.153268
      type: 'test'
      ...
    # Subtest: should pick the problem that the user named when another one is more frequent
    ok 3 - should pick the problem that the user named when another one is more frequent
      ---
      duration_ms: 0.150612
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when the user corrected another one but did not name it
    ok 4 - should pick the most frequent problem when the user corrected another one but did not name it
      ---
      duration_ms: 1.910082
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when a round already tried the one that the user named
    ok 5 - should pick the most frequent problem when a round already tried the one that the user named
      ---
      duration_ms: 0.261329
      type: 'test'
      ...
    # Subtest: should not pick a problem when one pull request has it two times
    ok 6 - should not pick a problem when one pull request has it two times
      ---
      duration_ms: 0.173912
      type: 'test'
      ...
    # Subtest: should take the newest date and then the name when problems are equally frequent
    ok 7 - should take the newest date and then the name when problems are equally frequent
      ---
      duration_ms: 0.150429
      type: 'test'
      ...
    # Subtest: should give the same order when the lines are mixed
    ok 8 - should give the same order when the lines are mixed
      ---
      duration_ms: 14.940737
      type: 'test'
      ...
    1..8
ok 1 - the problem that counts
  ---
  duration_ms: 20.180354
  type: 'suite'
  ...
# Subtest: a round with nothing to do
    # Subtest: should pick nothing when there is no signal
    ok 1 - should pick nothing when there is no signal
      ---
      duration_ms: 0.158713
      type: 'test'
      ...
    # Subtest: should leave out a finding when it says that there is no problem
    ok 2 - should leave out a finding when it says that there is no problem
      ---
      duration_ms: 0.155749
      type: 'test'
      ...
    1..2
ok 2 - a round with nothing to do
  ---
  duration_ms: 0.418343
  type: 'suite'
  ...
# Subtest: a problem that needs code
    # Subtest: should list a problem and not pick it when its fix is code
    ok 1 - should list a problem and not pick it when its fix is code
      ---
      duration_ms: 0.121317
      type: 'test'
      ...
    # Subtest: should not pick a code problem when the user corrected it
    ok 2 - should not pick a code problem when the user corrected it
      ---
      duration_ms: 0.055809
      type: 'test'
      ...
    # Subtest: should follow the newest line when the lines of a problem do not agree
    ok 3 - should follow the newest line when the lines of a problem do not agree
      ---
      duration_ms: 0.068692
      type: 'test'
      ...
    1..3
ok 3 - a problem that needs code
  ---
  duration_ms: 0.297357
  type: 'suite'
  ...
# Subtest: a problem that was tried
    # Subtest: should pick it again when a later signal comes from another pull request
    ok 1 - should pick it again when a later signal comes from another pull request
      ---
      duration_ms: 0.293579
      type: 'test'
      ...
    # Subtest: should wait when no signal came after the page
    ok 2 - should wait when no signal came after the page
      ---
      duration_ms: 0.082875
      type: 'test'
      ...
    # Subtest: should wait when the new signal is of the day of the page or of the pull
... [cut: the output was 44041 chars; the first and last 4000 are kept] ...
st'
      ...
    # Subtest: should accept a name of 40 and a text of 300 characters when one more is refused
    ok 4 - should accept a name of 40 and a text of 300 characters when one more is refused
      ---
      duration_ms: 0.245001
      type: 'test'
      ...
    # Subtest: should be green when a problem that the user named is taken back
    ok 5 - should be green when a problem that the user named is taken back
      ---
      duration_ms: 315.012992
      type: 'test'
      ...
    # Subtest: should take a file with no line when neither main nor the branch has one
    ok 6 - should take a file with no line when neither main nor the branch has one
      ---
      duration_ms: 271.659023
      type: 'test'
      ...
    # Subtest: should count only the lines that are gone when a row keeps some
    ok 7 - should count only the lines that are gone when a row keeps some
      ---
      duration_ms: 0.280606
      type: 'test'
      ...
    # Subtest: should not look at a row when it was on main before
    ok 8 - should not look at a row when it was on main before
      ---
      duration_ms: 298.844982
      type: 'test'
      ...
    # Subtest: should be red when lines of main are gone or a row has no number
    ok 9 - should be red when lines of main are gone or a row has no number
      ---
      duration_ms: 518.086598
      type: 'test'
      ...
    # Subtest: should stay green when a retro is taken back with its row
    ok 10 - should stay green when a retro is taken back with its row
      ---
      duration_ms: 300.038619
      type: 'test'
      ...
    # Subtest: should stay green when main got a retro after this branch started
    ok 11 - should stay green when main got a retro after this branch started
      ---
      duration_ms: 277.750571
      type: 'test'
      ...
    # Subtest: should not ask for a line when an old row has no new finding
    ok 12 - should not ask for a line when an old row has no new finding
      ---
      duration_ms: 0.250077
      type: 'test'
      ...
    # Subtest: should add up the findings when two retros have the same date and work
    ok 13 - should add up the findings when two retros have the same date and work
      ---
      duration_ms: 0.18611
      type: 'test'
      ...
    # Subtest: should never throw when a line holds any JSON value
    ok 14 - should never throw when a line holds any JSON value
      ---
      duration_ms: 0.227051
      type: 'test'
      ...
    1..14
ok 34 - the check of CI
  ---
  duration_ms: 4556.859524
  type: 'suite'
  ...
# Subtest: private text in a signal
    # Subtest: should refuse the line and not show the value when add gets private text
    ok 1 - should refuse the line and not show the value when add gets private text
      ---
      duration_ms: 293.440018
      type: 'test'
      ...
    # Subtest: should name file and line and not show the value when check finds private text
    ok 2 - should name file and line and not show the value when check finds private text
      ---
      duration_ms: 96.240253
      type: 'test'
      ...
    # Subtest: should find private text when JSON writes it with escapes
    ok 3 - should find private text when JSON writes it with escapes
      ---
      duration_ms: 88.666183
      type: 'test'
      ...
    # Subtest: should not show the value when it stands in the wrong place of a command or a file
    ok 4 - should not show the value when it stands in the wrong place of a command or a file
      ---
      duration_ms: 306.549465
      type: 'test'
      ...
    # Subtest: should take the line when it has a public link and a path of the repo
    ok 5 - should take the line when it has a public link and a path of the repo
      ---
      duration_ms: 70.250322
      type: 'test'
      ...
    1..5
ok 35 - private text in a signal
  ---
  duration_ms: 855.472141
  type: 'suite'
  ...
1..35
# tests 170
# suites 35
# pass 170
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 34779.069201
```

## Stop
<!-- verify: written by verify.mjs; sha256:ad76a840494141ea -->
env: cloud (local shell)
run: node --test tools/improve/choose.test.mjs tools/improve/cost-page.test.mjs tools/improve/cost.test.mjs tools/improve/files.test.mjs tools/improve/fixes.test.mjs tools/improve/improve.e2e.test.mjs tools/improve/improve.test.mjs tools/improve/rank.test.mjs tools/improve/real-use.test.mjs tools/improve/replace-check.test.mjs tools/improve/replace.test.mjs tools/improve/signals.test.mjs
result: pass
commit: 0f3bff441da0c0a6a5f8579e5ac91ed4e9b86b68
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Stop
shared: one run for FixState, Quiet, OldText, Stop, Replace, TwoFails, CostRead, CostAsk, Private, Score, NotMeasured, CostPage, OldSame, Docs
```
TAP version 13
# Subtest: the problem that counts
    # Subtest: should pick the most frequent problem when several were seen in 2 pull requests
    ok 1 - should pick the most frequent problem when several were seen in 2 pull requests
      ---
      duration_ms: 1.6711
      type: 'test'
      ...
    # Subtest: should pick a problem of one pull request when the user corrected or named it
    ok 2 - should pick a problem of one pull request when the user corrected or named it
      ---
      duration_ms: 0.153268
      type: 'test'
      ...
    # Subtest: should pick the problem that the user named when another one is more frequent
    ok 3 - should pick the problem that the user named when another one is more frequent
      ---
      duration_ms: 0.150612
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when the user corrected another one but did not name it
    ok 4 - should pick the most frequent problem when the user corrected another one but did not name it
      ---
      duration_ms: 1.910082
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when a round already tried the one that the user named
    ok 5 - should pick the most frequent problem when a round already tried the one that the user named
      ---
      duration_ms: 0.261329
      type: 'test'
      ...
    # Subtest: should not pick a problem when one pull request has it two times
    ok 6 - should not pick a problem when one pull request has it two times
      ---
      duration_ms: 0.173912
      type: 'test'
      ...
    # Subtest: should take the newest date and then the name when problems are equally frequent
    ok 7 - should take the newest date and then the name when problems are equally frequent
      ---
      duration_ms: 0.150429
      type: 'test'
      ...
    # Subtest: should give the same order when the lines are mixed
    ok 8 - should give the same order when the lines are mixed
      ---
      duration_ms: 14.940737
      type: 'test'
      ...
    1..8
ok 1 - the problem that counts
  ---
  duration_ms: 20.180354
  type: 'suite'
  ...
# Subtest: a round with nothing to do
    # Subtest: should pick nothing when there is no signal
    ok 1 - should pick nothing when there is no signal
      ---
      duration_ms: 0.158713
      type: 'test'
      ...
    # Subtest: should leave out a finding when it says that there is no problem
    ok 2 - should leave out a finding when it says that there is no problem
      ---
      duration_ms: 0.155749
      type: 'test'
      ...
    1..2
ok 2 - a round with nothing to do
  ---
  duration_ms: 0.418343
  type: 'suite'
  ...
# Subtest: a problem that needs code
    # Subtest: should list a problem and not pick it when its fix is code
    ok 1 - should list a problem and not pick it when its fix is code
      ---
      duration_ms: 0.121317
      type: 'test'
      ...
    # Subtest: should not pick a code problem when the user corrected it
    ok 2 - should not pick a code problem when the user corrected it
      ---
      duration_ms: 0.055809
      type: 'test'
      ...
    # Subtest: should follow the newest line when the lines of a problem do not agree
    ok 3 - should follow the newest line when the lines of a problem do not agree
      ---
      duration_ms: 0.068692
      type: 'test'
      ...
    1..3
ok 3 - a problem that needs code
  ---
  duration_ms: 0.297357
  type: 'suite'
  ...
# Subtest: a problem that was tried
    # Subtest: should pick it again when a later signal comes from another pull request
    ok 1 - should pick it again when a later signal comes from another pull request
      ---
      duration_ms: 0.293579
      type: 'test'
      ...
    # Subtest: should wait when no signal came after the page
    ok 2 - should wait when no signal came after the page
      ---
      duration_ms: 0.082875
      type: 'test'
      ...
    # Subtest: should wait when the new signal is of the day of the page or of the pull
... [cut: the output was 44041 chars; the first and last 4000 are kept] ...
st'
      ...
    # Subtest: should accept a name of 40 and a text of 300 characters when one more is refused
    ok 4 - should accept a name of 40 and a text of 300 characters when one more is refused
      ---
      duration_ms: 0.245001
      type: 'test'
      ...
    # Subtest: should be green when a problem that the user named is taken back
    ok 5 - should be green when a problem that the user named is taken back
      ---
      duration_ms: 315.012992
      type: 'test'
      ...
    # Subtest: should take a file with no line when neither main nor the branch has one
    ok 6 - should take a file with no line when neither main nor the branch has one
      ---
      duration_ms: 271.659023
      type: 'test'
      ...
    # Subtest: should count only the lines that are gone when a row keeps some
    ok 7 - should count only the lines that are gone when a row keeps some
      ---
      duration_ms: 0.280606
      type: 'test'
      ...
    # Subtest: should not look at a row when it was on main before
    ok 8 - should not look at a row when it was on main before
      ---
      duration_ms: 298.844982
      type: 'test'
      ...
    # Subtest: should be red when lines of main are gone or a row has no number
    ok 9 - should be red when lines of main are gone or a row has no number
      ---
      duration_ms: 518.086598
      type: 'test'
      ...
    # Subtest: should stay green when a retro is taken back with its row
    ok 10 - should stay green when a retro is taken back with its row
      ---
      duration_ms: 300.038619
      type: 'test'
      ...
    # Subtest: should stay green when main got a retro after this branch started
    ok 11 - should stay green when main got a retro after this branch started
      ---
      duration_ms: 277.750571
      type: 'test'
      ...
    # Subtest: should not ask for a line when an old row has no new finding
    ok 12 - should not ask for a line when an old row has no new finding
      ---
      duration_ms: 0.250077
      type: 'test'
      ...
    # Subtest: should add up the findings when two retros have the same date and work
    ok 13 - should add up the findings when two retros have the same date and work
      ---
      duration_ms: 0.18611
      type: 'test'
      ...
    # Subtest: should never throw when a line holds any JSON value
    ok 14 - should never throw when a line holds any JSON value
      ---
      duration_ms: 0.227051
      type: 'test'
      ...
    1..14
ok 34 - the check of CI
  ---
  duration_ms: 4556.859524
  type: 'suite'
  ...
# Subtest: private text in a signal
    # Subtest: should refuse the line and not show the value when add gets private text
    ok 1 - should refuse the line and not show the value when add gets private text
      ---
      duration_ms: 293.440018
      type: 'test'
      ...
    # Subtest: should name file and line and not show the value when check finds private text
    ok 2 - should name file and line and not show the value when check finds private text
      ---
      duration_ms: 96.240253
      type: 'test'
      ...
    # Subtest: should find private text when JSON writes it with escapes
    ok 3 - should find private text when JSON writes it with escapes
      ---
      duration_ms: 88.666183
      type: 'test'
      ...
    # Subtest: should not show the value when it stands in the wrong place of a command or a file
    ok 4 - should not show the value when it stands in the wrong place of a command or a file
      ---
      duration_ms: 306.549465
      type: 'test'
      ...
    # Subtest: should take the line when it has a public link and a path of the repo
    ok 5 - should take the line when it has a public link and a path of the repo
      ---
      duration_ms: 70.250322
      type: 'test'
      ...
    1..5
ok 35 - private text in a signal
  ---
  duration_ms: 855.472141
  type: 'suite'
  ...
1..35
# tests 170
# suites 35
# pass 170
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 34779.069201
```

## Replace
<!-- verify: written by verify.mjs; sha256:6017d25cc7ab6268 -->
env: cloud (local shell)
run: node --test tools/improve/choose.test.mjs tools/improve/cost-page.test.mjs tools/improve/cost.test.mjs tools/improve/files.test.mjs tools/improve/fixes.test.mjs tools/improve/improve.e2e.test.mjs tools/improve/improve.test.mjs tools/improve/rank.test.mjs tools/improve/real-use.test.mjs tools/improve/replace-check.test.mjs tools/improve/replace.test.mjs tools/improve/signals.test.mjs
result: pass
commit: 0f3bff441da0c0a6a5f8579e5ac91ed4e9b86b68
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Replace
shared: one run for FixState, Quiet, OldText, Stop, Replace, TwoFails, CostRead, CostAsk, Private, Score, NotMeasured, CostPage, OldSame, Docs
```
TAP version 13
# Subtest: the problem that counts
    # Subtest: should pick the most frequent problem when several were seen in 2 pull requests
    ok 1 - should pick the most frequent problem when several were seen in 2 pull requests
      ---
      duration_ms: 1.6711
      type: 'test'
      ...
    # Subtest: should pick a problem of one pull request when the user corrected or named it
    ok 2 - should pick a problem of one pull request when the user corrected or named it
      ---
      duration_ms: 0.153268
      type: 'test'
      ...
    # Subtest: should pick the problem that the user named when another one is more frequent
    ok 3 - should pick the problem that the user named when another one is more frequent
      ---
      duration_ms: 0.150612
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when the user corrected another one but did not name it
    ok 4 - should pick the most frequent problem when the user corrected another one but did not name it
      ---
      duration_ms: 1.910082
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when a round already tried the one that the user named
    ok 5 - should pick the most frequent problem when a round already tried the one that the user named
      ---
      duration_ms: 0.261329
      type: 'test'
      ...
    # Subtest: should not pick a problem when one pull request has it two times
    ok 6 - should not pick a problem when one pull request has it two times
      ---
      duration_ms: 0.173912
      type: 'test'
      ...
    # Subtest: should take the newest date and then the name when problems are equally frequent
    ok 7 - should take the newest date and then the name when problems are equally frequent
      ---
      duration_ms: 0.150429
      type: 'test'
      ...
    # Subtest: should give the same order when the lines are mixed
    ok 8 - should give the same order when the lines are mixed
      ---
      duration_ms: 14.940737
      type: 'test'
      ...
    1..8
ok 1 - the problem that counts
  ---
  duration_ms: 20.180354
  type: 'suite'
  ...
# Subtest: a round with nothing to do
    # Subtest: should pick nothing when there is no signal
    ok 1 - should pick nothing when there is no signal
      ---
      duration_ms: 0.158713
      type: 'test'
      ...
    # Subtest: should leave out a finding when it says that there is no problem
    ok 2 - should leave out a finding when it says that there is no problem
      ---
      duration_ms: 0.155749
      type: 'test'
      ...
    1..2
ok 2 - a round with nothing to do
  ---
  duration_ms: 0.418343
  type: 'suite'
  ...
# Subtest: a problem that needs code
    # Subtest: should list a problem and not pick it when its fix is code
    ok 1 - should list a problem and not pick it when its fix is code
      ---
      duration_ms: 0.121317
      type: 'test'
      ...
    # Subtest: should not pick a code problem when the user corrected it
    ok 2 - should not pick a code problem when the user corrected it
      ---
      duration_ms: 0.055809
      type: 'test'
      ...
    # Subtest: should follow the newest line when the lines of a problem do not agree
    ok 3 - should follow the newest line when the lines of a problem do not agree
      ---
      duration_ms: 0.068692
      type: 'test'
      ...
    1..3
ok 3 - a problem that needs code
  ---
  duration_ms: 0.297357
  type: 'suite'
  ...
# Subtest: a problem that was tried
    # Subtest: should pick it again when a later signal comes from another pull request
    ok 1 - should pick it again when a later signal comes from another pull request
      ---
      duration_ms: 0.293579
      type: 'test'
      ...
    # Subtest: should wait when no signal came after the page
    ok 2 - should wait when no signal came after the page
      ---
      duration_ms: 0.082875
      type: 'test'
      ...
    # Subtest: should wait when the new signal is of the day of the page or of the pull
... [cut: the output was 44041 chars; the first and last 4000 are kept] ...
st'
      ...
    # Subtest: should accept a name of 40 and a text of 300 characters when one more is refused
    ok 4 - should accept a name of 40 and a text of 300 characters when one more is refused
      ---
      duration_ms: 0.245001
      type: 'test'
      ...
    # Subtest: should be green when a problem that the user named is taken back
    ok 5 - should be green when a problem that the user named is taken back
      ---
      duration_ms: 315.012992
      type: 'test'
      ...
    # Subtest: should take a file with no line when neither main nor the branch has one
    ok 6 - should take a file with no line when neither main nor the branch has one
      ---
      duration_ms: 271.659023
      type: 'test'
      ...
    # Subtest: should count only the lines that are gone when a row keeps some
    ok 7 - should count only the lines that are gone when a row keeps some
      ---
      duration_ms: 0.280606
      type: 'test'
      ...
    # Subtest: should not look at a row when it was on main before
    ok 8 - should not look at a row when it was on main before
      ---
      duration_ms: 298.844982
      type: 'test'
      ...
    # Subtest: should be red when lines of main are gone or a row has no number
    ok 9 - should be red when lines of main are gone or a row has no number
      ---
      duration_ms: 518.086598
      type: 'test'
      ...
    # Subtest: should stay green when a retro is taken back with its row
    ok 10 - should stay green when a retro is taken back with its row
      ---
      duration_ms: 300.038619
      type: 'test'
      ...
    # Subtest: should stay green when main got a retro after this branch started
    ok 11 - should stay green when main got a retro after this branch started
      ---
      duration_ms: 277.750571
      type: 'test'
      ...
    # Subtest: should not ask for a line when an old row has no new finding
    ok 12 - should not ask for a line when an old row has no new finding
      ---
      duration_ms: 0.250077
      type: 'test'
      ...
    # Subtest: should add up the findings when two retros have the same date and work
    ok 13 - should add up the findings when two retros have the same date and work
      ---
      duration_ms: 0.18611
      type: 'test'
      ...
    # Subtest: should never throw when a line holds any JSON value
    ok 14 - should never throw when a line holds any JSON value
      ---
      duration_ms: 0.227051
      type: 'test'
      ...
    1..14
ok 34 - the check of CI
  ---
  duration_ms: 4556.859524
  type: 'suite'
  ...
# Subtest: private text in a signal
    # Subtest: should refuse the line and not show the value when add gets private text
    ok 1 - should refuse the line and not show the value when add gets private text
      ---
      duration_ms: 293.440018
      type: 'test'
      ...
    # Subtest: should name file and line and not show the value when check finds private text
    ok 2 - should name file and line and not show the value when check finds private text
      ---
      duration_ms: 96.240253
      type: 'test'
      ...
    # Subtest: should find private text when JSON writes it with escapes
    ok 3 - should find private text when JSON writes it with escapes
      ---
      duration_ms: 88.666183
      type: 'test'
      ...
    # Subtest: should not show the value when it stands in the wrong place of a command or a file
    ok 4 - should not show the value when it stands in the wrong place of a command or a file
      ---
      duration_ms: 306.549465
      type: 'test'
      ...
    # Subtest: should take the line when it has a public link and a path of the repo
    ok 5 - should take the line when it has a public link and a path of the repo
      ---
      duration_ms: 70.250322
      type: 'test'
      ...
    1..5
ok 35 - private text in a signal
  ---
  duration_ms: 855.472141
  type: 'suite'
  ...
1..35
# tests 170
# suites 35
# pass 170
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 34779.069201
```

## TwoFails
<!-- verify: written by verify.mjs; sha256:c6677023887abef2 -->
env: cloud (local shell)
run: node --test tools/improve/choose.test.mjs tools/improve/cost-page.test.mjs tools/improve/cost.test.mjs tools/improve/files.test.mjs tools/improve/fixes.test.mjs tools/improve/improve.e2e.test.mjs tools/improve/improve.test.mjs tools/improve/rank.test.mjs tools/improve/real-use.test.mjs tools/improve/replace-check.test.mjs tools/improve/replace.test.mjs tools/improve/signals.test.mjs
result: pass
commit: 0f3bff441da0c0a6a5f8579e5ac91ed4e9b86b68
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with TwoFails
shared: one run for FixState, Quiet, OldText, Stop, Replace, TwoFails, CostRead, CostAsk, Private, Score, NotMeasured, CostPage, OldSame, Docs
```
TAP version 13
# Subtest: the problem that counts
    # Subtest: should pick the most frequent problem when several were seen in 2 pull requests
    ok 1 - should pick the most frequent problem when several were seen in 2 pull requests
      ---
      duration_ms: 1.6711
      type: 'test'
      ...
    # Subtest: should pick a problem of one pull request when the user corrected or named it
    ok 2 - should pick a problem of one pull request when the user corrected or named it
      ---
      duration_ms: 0.153268
      type: 'test'
      ...
    # Subtest: should pick the problem that the user named when another one is more frequent
    ok 3 - should pick the problem that the user named when another one is more frequent
      ---
      duration_ms: 0.150612
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when the user corrected another one but did not name it
    ok 4 - should pick the most frequent problem when the user corrected another one but did not name it
      ---
      duration_ms: 1.910082
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when a round already tried the one that the user named
    ok 5 - should pick the most frequent problem when a round already tried the one that the user named
      ---
      duration_ms: 0.261329
      type: 'test'
      ...
    # Subtest: should not pick a problem when one pull request has it two times
    ok 6 - should not pick a problem when one pull request has it two times
      ---
      duration_ms: 0.173912
      type: 'test'
      ...
    # Subtest: should take the newest date and then the name when problems are equally frequent
    ok 7 - should take the newest date and then the name when problems are equally frequent
      ---
      duration_ms: 0.150429
      type: 'test'
      ...
    # Subtest: should give the same order when the lines are mixed
    ok 8 - should give the same order when the lines are mixed
      ---
      duration_ms: 14.940737
      type: 'test'
      ...
    1..8
ok 1 - the problem that counts
  ---
  duration_ms: 20.180354
  type: 'suite'
  ...
# Subtest: a round with nothing to do
    # Subtest: should pick nothing when there is no signal
    ok 1 - should pick nothing when there is no signal
      ---
      duration_ms: 0.158713
      type: 'test'
      ...
    # Subtest: should leave out a finding when it says that there is no problem
    ok 2 - should leave out a finding when it says that there is no problem
      ---
      duration_ms: 0.155749
      type: 'test'
      ...
    1..2
ok 2 - a round with nothing to do
  ---
  duration_ms: 0.418343
  type: 'suite'
  ...
# Subtest: a problem that needs code
    # Subtest: should list a problem and not pick it when its fix is code
    ok 1 - should list a problem and not pick it when its fix is code
      ---
      duration_ms: 0.121317
      type: 'test'
      ...
    # Subtest: should not pick a code problem when the user corrected it
    ok 2 - should not pick a code problem when the user corrected it
      ---
      duration_ms: 0.055809
      type: 'test'
      ...
    # Subtest: should follow the newest line when the lines of a problem do not agree
    ok 3 - should follow the newest line when the lines of a problem do not agree
      ---
      duration_ms: 0.068692
      type: 'test'
      ...
    1..3
ok 3 - a problem that needs code
  ---
  duration_ms: 0.297357
  type: 'suite'
  ...
# Subtest: a problem that was tried
    # Subtest: should pick it again when a later signal comes from another pull request
    ok 1 - should pick it again when a later signal comes from another pull request
      ---
      duration_ms: 0.293579
      type: 'test'
      ...
    # Subtest: should wait when no signal came after the page
    ok 2 - should wait when no signal came after the page
      ---
      duration_ms: 0.082875
      type: 'test'
      ...
    # Subtest: should wait when the new signal is of the day of the page or of the pull
... [cut: the output was 44041 chars; the first and last 4000 are kept] ...
st'
      ...
    # Subtest: should accept a name of 40 and a text of 300 characters when one more is refused
    ok 4 - should accept a name of 40 and a text of 300 characters when one more is refused
      ---
      duration_ms: 0.245001
      type: 'test'
      ...
    # Subtest: should be green when a problem that the user named is taken back
    ok 5 - should be green when a problem that the user named is taken back
      ---
      duration_ms: 315.012992
      type: 'test'
      ...
    # Subtest: should take a file with no line when neither main nor the branch has one
    ok 6 - should take a file with no line when neither main nor the branch has one
      ---
      duration_ms: 271.659023
      type: 'test'
      ...
    # Subtest: should count only the lines that are gone when a row keeps some
    ok 7 - should count only the lines that are gone when a row keeps some
      ---
      duration_ms: 0.280606
      type: 'test'
      ...
    # Subtest: should not look at a row when it was on main before
    ok 8 - should not look at a row when it was on main before
      ---
      duration_ms: 298.844982
      type: 'test'
      ...
    # Subtest: should be red when lines of main are gone or a row has no number
    ok 9 - should be red when lines of main are gone or a row has no number
      ---
      duration_ms: 518.086598
      type: 'test'
      ...
    # Subtest: should stay green when a retro is taken back with its row
    ok 10 - should stay green when a retro is taken back with its row
      ---
      duration_ms: 300.038619
      type: 'test'
      ...
    # Subtest: should stay green when main got a retro after this branch started
    ok 11 - should stay green when main got a retro after this branch started
      ---
      duration_ms: 277.750571
      type: 'test'
      ...
    # Subtest: should not ask for a line when an old row has no new finding
    ok 12 - should not ask for a line when an old row has no new finding
      ---
      duration_ms: 0.250077
      type: 'test'
      ...
    # Subtest: should add up the findings when two retros have the same date and work
    ok 13 - should add up the findings when two retros have the same date and work
      ---
      duration_ms: 0.18611
      type: 'test'
      ...
    # Subtest: should never throw when a line holds any JSON value
    ok 14 - should never throw when a line holds any JSON value
      ---
      duration_ms: 0.227051
      type: 'test'
      ...
    1..14
ok 34 - the check of CI
  ---
  duration_ms: 4556.859524
  type: 'suite'
  ...
# Subtest: private text in a signal
    # Subtest: should refuse the line and not show the value when add gets private text
    ok 1 - should refuse the line and not show the value when add gets private text
      ---
      duration_ms: 293.440018
      type: 'test'
      ...
    # Subtest: should name file and line and not show the value when check finds private text
    ok 2 - should name file and line and not show the value when check finds private text
      ---
      duration_ms: 96.240253
      type: 'test'
      ...
    # Subtest: should find private text when JSON writes it with escapes
    ok 3 - should find private text when JSON writes it with escapes
      ---
      duration_ms: 88.666183
      type: 'test'
      ...
    # Subtest: should not show the value when it stands in the wrong place of a command or a file
    ok 4 - should not show the value when it stands in the wrong place of a command or a file
      ---
      duration_ms: 306.549465
      type: 'test'
      ...
    # Subtest: should take the line when it has a public link and a path of the repo
    ok 5 - should take the line when it has a public link and a path of the repo
      ---
      duration_ms: 70.250322
      type: 'test'
      ...
    1..5
ok 35 - private text in a signal
  ---
  duration_ms: 855.472141
  type: 'suite'
  ...
1..35
# tests 170
# suites 35
# pass 170
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 34779.069201
```

## CostRead
<!-- verify: written by verify.mjs; sha256:bc90d8e837278b4e -->
env: cloud (local shell)
run: node --test tools/improve/choose.test.mjs tools/improve/cost-page.test.mjs tools/improve/cost.test.mjs tools/improve/files.test.mjs tools/improve/fixes.test.mjs tools/improve/improve.e2e.test.mjs tools/improve/improve.test.mjs tools/improve/rank.test.mjs tools/improve/real-use.test.mjs tools/improve/replace-check.test.mjs tools/improve/replace.test.mjs tools/improve/signals.test.mjs
result: pass
commit: 0f3bff441da0c0a6a5f8579e5ac91ed4e9b86b68
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with CostRead
shared: one run for FixState, Quiet, OldText, Stop, Replace, TwoFails, CostRead, CostAsk, Private, Score, NotMeasured, CostPage, OldSame, Docs
```
TAP version 13
# Subtest: the problem that counts
    # Subtest: should pick the most frequent problem when several were seen in 2 pull requests
    ok 1 - should pick the most frequent problem when several were seen in 2 pull requests
      ---
      duration_ms: 1.6711
      type: 'test'
      ...
    # Subtest: should pick a problem of one pull request when the user corrected or named it
    ok 2 - should pick a problem of one pull request when the user corrected or named it
      ---
      duration_ms: 0.153268
      type: 'test'
      ...
    # Subtest: should pick the problem that the user named when another one is more frequent
    ok 3 - should pick the problem that the user named when another one is more frequent
      ---
      duration_ms: 0.150612
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when the user corrected another one but did not name it
    ok 4 - should pick the most frequent problem when the user corrected another one but did not name it
      ---
      duration_ms: 1.910082
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when a round already tried the one that the user named
    ok 5 - should pick the most frequent problem when a round already tried the one that the user named
      ---
      duration_ms: 0.261329
      type: 'test'
      ...
    # Subtest: should not pick a problem when one pull request has it two times
    ok 6 - should not pick a problem when one pull request has it two times
      ---
      duration_ms: 0.173912
      type: 'test'
      ...
    # Subtest: should take the newest date and then the name when problems are equally frequent
    ok 7 - should take the newest date and then the name when problems are equally frequent
      ---
      duration_ms: 0.150429
      type: 'test'
      ...
    # Subtest: should give the same order when the lines are mixed
    ok 8 - should give the same order when the lines are mixed
      ---
      duration_ms: 14.940737
      type: 'test'
      ...
    1..8
ok 1 - the problem that counts
  ---
  duration_ms: 20.180354
  type: 'suite'
  ...
# Subtest: a round with nothing to do
    # Subtest: should pick nothing when there is no signal
    ok 1 - should pick nothing when there is no signal
      ---
      duration_ms: 0.158713
      type: 'test'
      ...
    # Subtest: should leave out a finding when it says that there is no problem
    ok 2 - should leave out a finding when it says that there is no problem
      ---
      duration_ms: 0.155749
      type: 'test'
      ...
    1..2
ok 2 - a round with nothing to do
  ---
  duration_ms: 0.418343
  type: 'suite'
  ...
# Subtest: a problem that needs code
    # Subtest: should list a problem and not pick it when its fix is code
    ok 1 - should list a problem and not pick it when its fix is code
      ---
      duration_ms: 0.121317
      type: 'test'
      ...
    # Subtest: should not pick a code problem when the user corrected it
    ok 2 - should not pick a code problem when the user corrected it
      ---
      duration_ms: 0.055809
      type: 'test'
      ...
    # Subtest: should follow the newest line when the lines of a problem do not agree
    ok 3 - should follow the newest line when the lines of a problem do not agree
      ---
      duration_ms: 0.068692
      type: 'test'
      ...
    1..3
ok 3 - a problem that needs code
  ---
  duration_ms: 0.297357
  type: 'suite'
  ...
# Subtest: a problem that was tried
    # Subtest: should pick it again when a later signal comes from another pull request
    ok 1 - should pick it again when a later signal comes from another pull request
      ---
      duration_ms: 0.293579
      type: 'test'
      ...
    # Subtest: should wait when no signal came after the page
    ok 2 - should wait when no signal came after the page
      ---
      duration_ms: 0.082875
      type: 'test'
      ...
    # Subtest: should wait when the new signal is of the day of the page or of the pull
... [cut: the output was 44041 chars; the first and last 4000 are kept] ...
st'
      ...
    # Subtest: should accept a name of 40 and a text of 300 characters when one more is refused
    ok 4 - should accept a name of 40 and a text of 300 characters when one more is refused
      ---
      duration_ms: 0.245001
      type: 'test'
      ...
    # Subtest: should be green when a problem that the user named is taken back
    ok 5 - should be green when a problem that the user named is taken back
      ---
      duration_ms: 315.012992
      type: 'test'
      ...
    # Subtest: should take a file with no line when neither main nor the branch has one
    ok 6 - should take a file with no line when neither main nor the branch has one
      ---
      duration_ms: 271.659023
      type: 'test'
      ...
    # Subtest: should count only the lines that are gone when a row keeps some
    ok 7 - should count only the lines that are gone when a row keeps some
      ---
      duration_ms: 0.280606
      type: 'test'
      ...
    # Subtest: should not look at a row when it was on main before
    ok 8 - should not look at a row when it was on main before
      ---
      duration_ms: 298.844982
      type: 'test'
      ...
    # Subtest: should be red when lines of main are gone or a row has no number
    ok 9 - should be red when lines of main are gone or a row has no number
      ---
      duration_ms: 518.086598
      type: 'test'
      ...
    # Subtest: should stay green when a retro is taken back with its row
    ok 10 - should stay green when a retro is taken back with its row
      ---
      duration_ms: 300.038619
      type: 'test'
      ...
    # Subtest: should stay green when main got a retro after this branch started
    ok 11 - should stay green when main got a retro after this branch started
      ---
      duration_ms: 277.750571
      type: 'test'
      ...
    # Subtest: should not ask for a line when an old row has no new finding
    ok 12 - should not ask for a line when an old row has no new finding
      ---
      duration_ms: 0.250077
      type: 'test'
      ...
    # Subtest: should add up the findings when two retros have the same date and work
    ok 13 - should add up the findings when two retros have the same date and work
      ---
      duration_ms: 0.18611
      type: 'test'
      ...
    # Subtest: should never throw when a line holds any JSON value
    ok 14 - should never throw when a line holds any JSON value
      ---
      duration_ms: 0.227051
      type: 'test'
      ...
    1..14
ok 34 - the check of CI
  ---
  duration_ms: 4556.859524
  type: 'suite'
  ...
# Subtest: private text in a signal
    # Subtest: should refuse the line and not show the value when add gets private text
    ok 1 - should refuse the line and not show the value when add gets private text
      ---
      duration_ms: 293.440018
      type: 'test'
      ...
    # Subtest: should name file and line and not show the value when check finds private text
    ok 2 - should name file and line and not show the value when check finds private text
      ---
      duration_ms: 96.240253
      type: 'test'
      ...
    # Subtest: should find private text when JSON writes it with escapes
    ok 3 - should find private text when JSON writes it with escapes
      ---
      duration_ms: 88.666183
      type: 'test'
      ...
    # Subtest: should not show the value when it stands in the wrong place of a command or a file
    ok 4 - should not show the value when it stands in the wrong place of a command or a file
      ---
      duration_ms: 306.549465
      type: 'test'
      ...
    # Subtest: should take the line when it has a public link and a path of the repo
    ok 5 - should take the line when it has a public link and a path of the repo
      ---
      duration_ms: 70.250322
      type: 'test'
      ...
    1..5
ok 35 - private text in a signal
  ---
  duration_ms: 855.472141
  type: 'suite'
  ...
1..35
# tests 170
# suites 35
# pass 170
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 34779.069201
```

## CostAsk
<!-- verify: written by verify.mjs; sha256:3dd59fbcdd5c9d30 -->
env: cloud (local shell)
run: node --test tools/improve/choose.test.mjs tools/improve/cost-page.test.mjs tools/improve/cost.test.mjs tools/improve/files.test.mjs tools/improve/fixes.test.mjs tools/improve/improve.e2e.test.mjs tools/improve/improve.test.mjs tools/improve/rank.test.mjs tools/improve/real-use.test.mjs tools/improve/replace-check.test.mjs tools/improve/replace.test.mjs tools/improve/signals.test.mjs
result: pass
commit: 0f3bff441da0c0a6a5f8579e5ac91ed4e9b86b68
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with CostAsk
shared: one run for FixState, Quiet, OldText, Stop, Replace, TwoFails, CostRead, CostAsk, Private, Score, NotMeasured, CostPage, OldSame, Docs
```
TAP version 13
# Subtest: the problem that counts
    # Subtest: should pick the most frequent problem when several were seen in 2 pull requests
    ok 1 - should pick the most frequent problem when several were seen in 2 pull requests
      ---
      duration_ms: 1.6711
      type: 'test'
      ...
    # Subtest: should pick a problem of one pull request when the user corrected or named it
    ok 2 - should pick a problem of one pull request when the user corrected or named it
      ---
      duration_ms: 0.153268
      type: 'test'
      ...
    # Subtest: should pick the problem that the user named when another one is more frequent
    ok 3 - should pick the problem that the user named when another one is more frequent
      ---
      duration_ms: 0.150612
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when the user corrected another one but did not name it
    ok 4 - should pick the most frequent problem when the user corrected another one but did not name it
      ---
      duration_ms: 1.910082
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when a round already tried the one that the user named
    ok 5 - should pick the most frequent problem when a round already tried the one that the user named
      ---
      duration_ms: 0.261329
      type: 'test'
      ...
    # Subtest: should not pick a problem when one pull request has it two times
    ok 6 - should not pick a problem when one pull request has it two times
      ---
      duration_ms: 0.173912
      type: 'test'
      ...
    # Subtest: should take the newest date and then the name when problems are equally frequent
    ok 7 - should take the newest date and then the name when problems are equally frequent
      ---
      duration_ms: 0.150429
      type: 'test'
      ...
    # Subtest: should give the same order when the lines are mixed
    ok 8 - should give the same order when the lines are mixed
      ---
      duration_ms: 14.940737
      type: 'test'
      ...
    1..8
ok 1 - the problem that counts
  ---
  duration_ms: 20.180354
  type: 'suite'
  ...
# Subtest: a round with nothing to do
    # Subtest: should pick nothing when there is no signal
    ok 1 - should pick nothing when there is no signal
      ---
      duration_ms: 0.158713
      type: 'test'
      ...
    # Subtest: should leave out a finding when it says that there is no problem
    ok 2 - should leave out a finding when it says that there is no problem
      ---
      duration_ms: 0.155749
      type: 'test'
      ...
    1..2
ok 2 - a round with nothing to do
  ---
  duration_ms: 0.418343
  type: 'suite'
  ...
# Subtest: a problem that needs code
    # Subtest: should list a problem and not pick it when its fix is code
    ok 1 - should list a problem and not pick it when its fix is code
      ---
      duration_ms: 0.121317
      type: 'test'
      ...
    # Subtest: should not pick a code problem when the user corrected it
    ok 2 - should not pick a code problem when the user corrected it
      ---
      duration_ms: 0.055809
      type: 'test'
      ...
    # Subtest: should follow the newest line when the lines of a problem do not agree
    ok 3 - should follow the newest line when the lines of a problem do not agree
      ---
      duration_ms: 0.068692
      type: 'test'
      ...
    1..3
ok 3 - a problem that needs code
  ---
  duration_ms: 0.297357
  type: 'suite'
  ...
# Subtest: a problem that was tried
    # Subtest: should pick it again when a later signal comes from another pull request
    ok 1 - should pick it again when a later signal comes from another pull request
      ---
      duration_ms: 0.293579
      type: 'test'
      ...
    # Subtest: should wait when no signal came after the page
    ok 2 - should wait when no signal came after the page
      ---
      duration_ms: 0.082875
      type: 'test'
      ...
    # Subtest: should wait when the new signal is of the day of the page or of the pull
... [cut: the output was 44041 chars; the first and last 4000 are kept] ...
st'
      ...
    # Subtest: should accept a name of 40 and a text of 300 characters when one more is refused
    ok 4 - should accept a name of 40 and a text of 300 characters when one more is refused
      ---
      duration_ms: 0.245001
      type: 'test'
      ...
    # Subtest: should be green when a problem that the user named is taken back
    ok 5 - should be green when a problem that the user named is taken back
      ---
      duration_ms: 315.012992
      type: 'test'
      ...
    # Subtest: should take a file with no line when neither main nor the branch has one
    ok 6 - should take a file with no line when neither main nor the branch has one
      ---
      duration_ms: 271.659023
      type: 'test'
      ...
    # Subtest: should count only the lines that are gone when a row keeps some
    ok 7 - should count only the lines that are gone when a row keeps some
      ---
      duration_ms: 0.280606
      type: 'test'
      ...
    # Subtest: should not look at a row when it was on main before
    ok 8 - should not look at a row when it was on main before
      ---
      duration_ms: 298.844982
      type: 'test'
      ...
    # Subtest: should be red when lines of main are gone or a row has no number
    ok 9 - should be red when lines of main are gone or a row has no number
      ---
      duration_ms: 518.086598
      type: 'test'
      ...
    # Subtest: should stay green when a retro is taken back with its row
    ok 10 - should stay green when a retro is taken back with its row
      ---
      duration_ms: 300.038619
      type: 'test'
      ...
    # Subtest: should stay green when main got a retro after this branch started
    ok 11 - should stay green when main got a retro after this branch started
      ---
      duration_ms: 277.750571
      type: 'test'
      ...
    # Subtest: should not ask for a line when an old row has no new finding
    ok 12 - should not ask for a line when an old row has no new finding
      ---
      duration_ms: 0.250077
      type: 'test'
      ...
    # Subtest: should add up the findings when two retros have the same date and work
    ok 13 - should add up the findings when two retros have the same date and work
      ---
      duration_ms: 0.18611
      type: 'test'
      ...
    # Subtest: should never throw when a line holds any JSON value
    ok 14 - should never throw when a line holds any JSON value
      ---
      duration_ms: 0.227051
      type: 'test'
      ...
    1..14
ok 34 - the check of CI
  ---
  duration_ms: 4556.859524
  type: 'suite'
  ...
# Subtest: private text in a signal
    # Subtest: should refuse the line and not show the value when add gets private text
    ok 1 - should refuse the line and not show the value when add gets private text
      ---
      duration_ms: 293.440018
      type: 'test'
      ...
    # Subtest: should name file and line and not show the value when check finds private text
    ok 2 - should name file and line and not show the value when check finds private text
      ---
      duration_ms: 96.240253
      type: 'test'
      ...
    # Subtest: should find private text when JSON writes it with escapes
    ok 3 - should find private text when JSON writes it with escapes
      ---
      duration_ms: 88.666183
      type: 'test'
      ...
    # Subtest: should not show the value when it stands in the wrong place of a command or a file
    ok 4 - should not show the value when it stands in the wrong place of a command or a file
      ---
      duration_ms: 306.549465
      type: 'test'
      ...
    # Subtest: should take the line when it has a public link and a path of the repo
    ok 5 - should take the line when it has a public link and a path of the repo
      ---
      duration_ms: 70.250322
      type: 'test'
      ...
    1..5
ok 35 - private text in a signal
  ---
  duration_ms: 855.472141
  type: 'suite'
  ...
1..35
# tests 170
# suites 35
# pass 170
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 34779.069201
```

## Private
<!-- verify: written by verify.mjs; sha256:605a9fb9dd91e016 -->
env: cloud (local shell)
run: node --test tools/improve/choose.test.mjs tools/improve/cost-page.test.mjs tools/improve/cost.test.mjs tools/improve/files.test.mjs tools/improve/fixes.test.mjs tools/improve/improve.e2e.test.mjs tools/improve/improve.test.mjs tools/improve/rank.test.mjs tools/improve/real-use.test.mjs tools/improve/replace-check.test.mjs tools/improve/replace.test.mjs tools/improve/signals.test.mjs
result: pass
commit: 0f3bff441da0c0a6a5f8579e5ac91ed4e9b86b68
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Private
shared: one run for FixState, Quiet, OldText, Stop, Replace, TwoFails, CostRead, CostAsk, Private, Score, NotMeasured, CostPage, OldSame, Docs
```
TAP version 13
# Subtest: the problem that counts
    # Subtest: should pick the most frequent problem when several were seen in 2 pull requests
    ok 1 - should pick the most frequent problem when several were seen in 2 pull requests
      ---
      duration_ms: 1.6711
      type: 'test'
      ...
    # Subtest: should pick a problem of one pull request when the user corrected or named it
    ok 2 - should pick a problem of one pull request when the user corrected or named it
      ---
      duration_ms: 0.153268
      type: 'test'
      ...
    # Subtest: should pick the problem that the user named when another one is more frequent
    ok 3 - should pick the problem that the user named when another one is more frequent
      ---
      duration_ms: 0.150612
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when the user corrected another one but did not name it
    ok 4 - should pick the most frequent problem when the user corrected another one but did not name it
      ---
      duration_ms: 1.910082
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when a round already tried the one that the user named
    ok 5 - should pick the most frequent problem when a round already tried the one that the user named
      ---
      duration_ms: 0.261329
      type: 'test'
      ...
    # Subtest: should not pick a problem when one pull request has it two times
    ok 6 - should not pick a problem when one pull request has it two times
      ---
      duration_ms: 0.173912
      type: 'test'
      ...
    # Subtest: should take the newest date and then the name when problems are equally frequent
    ok 7 - should take the newest date and then the name when problems are equally frequent
      ---
      duration_ms: 0.150429
      type: 'test'
      ...
    # Subtest: should give the same order when the lines are mixed
    ok 8 - should give the same order when the lines are mixed
      ---
      duration_ms: 14.940737
      type: 'test'
      ...
    1..8
ok 1 - the problem that counts
  ---
  duration_ms: 20.180354
  type: 'suite'
  ...
# Subtest: a round with nothing to do
    # Subtest: should pick nothing when there is no signal
    ok 1 - should pick nothing when there is no signal
      ---
      duration_ms: 0.158713
      type: 'test'
      ...
    # Subtest: should leave out a finding when it says that there is no problem
    ok 2 - should leave out a finding when it says that there is no problem
      ---
      duration_ms: 0.155749
      type: 'test'
      ...
    1..2
ok 2 - a round with nothing to do
  ---
  duration_ms: 0.418343
  type: 'suite'
  ...
# Subtest: a problem that needs code
    # Subtest: should list a problem and not pick it when its fix is code
    ok 1 - should list a problem and not pick it when its fix is code
      ---
      duration_ms: 0.121317
      type: 'test'
      ...
    # Subtest: should not pick a code problem when the user corrected it
    ok 2 - should not pick a code problem when the user corrected it
      ---
      duration_ms: 0.055809
      type: 'test'
      ...
    # Subtest: should follow the newest line when the lines of a problem do not agree
    ok 3 - should follow the newest line when the lines of a problem do not agree
      ---
      duration_ms: 0.068692
      type: 'test'
      ...
    1..3
ok 3 - a problem that needs code
  ---
  duration_ms: 0.297357
  type: 'suite'
  ...
# Subtest: a problem that was tried
    # Subtest: should pick it again when a later signal comes from another pull request
    ok 1 - should pick it again when a later signal comes from another pull request
      ---
      duration_ms: 0.293579
      type: 'test'
      ...
    # Subtest: should wait when no signal came after the page
    ok 2 - should wait when no signal came after the page
      ---
      duration_ms: 0.082875
      type: 'test'
      ...
    # Subtest: should wait when the new signal is of the day of the page or of the pull
... [cut: the output was 44041 chars; the first and last 4000 are kept] ...
st'
      ...
    # Subtest: should accept a name of 40 and a text of 300 characters when one more is refused
    ok 4 - should accept a name of 40 and a text of 300 characters when one more is refused
      ---
      duration_ms: 0.245001
      type: 'test'
      ...
    # Subtest: should be green when a problem that the user named is taken back
    ok 5 - should be green when a problem that the user named is taken back
      ---
      duration_ms: 315.012992
      type: 'test'
      ...
    # Subtest: should take a file with no line when neither main nor the branch has one
    ok 6 - should take a file with no line when neither main nor the branch has one
      ---
      duration_ms: 271.659023
      type: 'test'
      ...
    # Subtest: should count only the lines that are gone when a row keeps some
    ok 7 - should count only the lines that are gone when a row keeps some
      ---
      duration_ms: 0.280606
      type: 'test'
      ...
    # Subtest: should not look at a row when it was on main before
    ok 8 - should not look at a row when it was on main before
      ---
      duration_ms: 298.844982
      type: 'test'
      ...
    # Subtest: should be red when lines of main are gone or a row has no number
    ok 9 - should be red when lines of main are gone or a row has no number
      ---
      duration_ms: 518.086598
      type: 'test'
      ...
    # Subtest: should stay green when a retro is taken back with its row
    ok 10 - should stay green when a retro is taken back with its row
      ---
      duration_ms: 300.038619
      type: 'test'
      ...
    # Subtest: should stay green when main got a retro after this branch started
    ok 11 - should stay green when main got a retro after this branch started
      ---
      duration_ms: 277.750571
      type: 'test'
      ...
    # Subtest: should not ask for a line when an old row has no new finding
    ok 12 - should not ask for a line when an old row has no new finding
      ---
      duration_ms: 0.250077
      type: 'test'
      ...
    # Subtest: should add up the findings when two retros have the same date and work
    ok 13 - should add up the findings when two retros have the same date and work
      ---
      duration_ms: 0.18611
      type: 'test'
      ...
    # Subtest: should never throw when a line holds any JSON value
    ok 14 - should never throw when a line holds any JSON value
      ---
      duration_ms: 0.227051
      type: 'test'
      ...
    1..14
ok 34 - the check of CI
  ---
  duration_ms: 4556.859524
  type: 'suite'
  ...
# Subtest: private text in a signal
    # Subtest: should refuse the line and not show the value when add gets private text
    ok 1 - should refuse the line and not show the value when add gets private text
      ---
      duration_ms: 293.440018
      type: 'test'
      ...
    # Subtest: should name file and line and not show the value when check finds private text
    ok 2 - should name file and line and not show the value when check finds private text
      ---
      duration_ms: 96.240253
      type: 'test'
      ...
    # Subtest: should find private text when JSON writes it with escapes
    ok 3 - should find private text when JSON writes it with escapes
      ---
      duration_ms: 88.666183
      type: 'test'
      ...
    # Subtest: should not show the value when it stands in the wrong place of a command or a file
    ok 4 - should not show the value when it stands in the wrong place of a command or a file
      ---
      duration_ms: 306.549465
      type: 'test'
      ...
    # Subtest: should take the line when it has a public link and a path of the repo
    ok 5 - should take the line when it has a public link and a path of the repo
      ---
      duration_ms: 70.250322
      type: 'test'
      ...
    1..5
ok 35 - private text in a signal
  ---
  duration_ms: 855.472141
  type: 'suite'
  ...
1..35
# tests 170
# suites 35
# pass 170
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 34779.069201
```

## Score
<!-- verify: written by verify.mjs; sha256:9d7a0c68ca9ef0ff -->
env: cloud (local shell)
run: node --test tools/improve/choose.test.mjs tools/improve/cost-page.test.mjs tools/improve/cost.test.mjs tools/improve/files.test.mjs tools/improve/fixes.test.mjs tools/improve/improve.e2e.test.mjs tools/improve/improve.test.mjs tools/improve/rank.test.mjs tools/improve/real-use.test.mjs tools/improve/replace-check.test.mjs tools/improve/replace.test.mjs tools/improve/signals.test.mjs
result: pass
commit: 0f3bff441da0c0a6a5f8579e5ac91ed4e9b86b68
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Score
shared: one run for FixState, Quiet, OldText, Stop, Replace, TwoFails, CostRead, CostAsk, Private, Score, NotMeasured, CostPage, OldSame, Docs
```
TAP version 13
# Subtest: the problem that counts
    # Subtest: should pick the most frequent problem when several were seen in 2 pull requests
    ok 1 - should pick the most frequent problem when several were seen in 2 pull requests
      ---
      duration_ms: 1.6711
      type: 'test'
      ...
    # Subtest: should pick a problem of one pull request when the user corrected or named it
    ok 2 - should pick a problem of one pull request when the user corrected or named it
      ---
      duration_ms: 0.153268
      type: 'test'
      ...
    # Subtest: should pick the problem that the user named when another one is more frequent
    ok 3 - should pick the problem that the user named when another one is more frequent
      ---
      duration_ms: 0.150612
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when the user corrected another one but did not name it
    ok 4 - should pick the most frequent problem when the user corrected another one but did not name it
      ---
      duration_ms: 1.910082
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when a round already tried the one that the user named
    ok 5 - should pick the most frequent problem when a round already tried the one that the user named
      ---
      duration_ms: 0.261329
      type: 'test'
      ...
    # Subtest: should not pick a problem when one pull request has it two times
    ok 6 - should not pick a problem when one pull request has it two times
      ---
      duration_ms: 0.173912
      type: 'test'
      ...
    # Subtest: should take the newest date and then the name when problems are equally frequent
    ok 7 - should take the newest date and then the name when problems are equally frequent
      ---
      duration_ms: 0.150429
      type: 'test'
      ...
    # Subtest: should give the same order when the lines are mixed
    ok 8 - should give the same order when the lines are mixed
      ---
      duration_ms: 14.940737
      type: 'test'
      ...
    1..8
ok 1 - the problem that counts
  ---
  duration_ms: 20.180354
  type: 'suite'
  ...
# Subtest: a round with nothing to do
    # Subtest: should pick nothing when there is no signal
    ok 1 - should pick nothing when there is no signal
      ---
      duration_ms: 0.158713
      type: 'test'
      ...
    # Subtest: should leave out a finding when it says that there is no problem
    ok 2 - should leave out a finding when it says that there is no problem
      ---
      duration_ms: 0.155749
      type: 'test'
      ...
    1..2
ok 2 - a round with nothing to do
  ---
  duration_ms: 0.418343
  type: 'suite'
  ...
# Subtest: a problem that needs code
    # Subtest: should list a problem and not pick it when its fix is code
    ok 1 - should list a problem and not pick it when its fix is code
      ---
      duration_ms: 0.121317
      type: 'test'
      ...
    # Subtest: should not pick a code problem when the user corrected it
    ok 2 - should not pick a code problem when the user corrected it
      ---
      duration_ms: 0.055809
      type: 'test'
      ...
    # Subtest: should follow the newest line when the lines of a problem do not agree
    ok 3 - should follow the newest line when the lines of a problem do not agree
      ---
      duration_ms: 0.068692
      type: 'test'
      ...
    1..3
ok 3 - a problem that needs code
  ---
  duration_ms: 0.297357
  type: 'suite'
  ...
# Subtest: a problem that was tried
    # Subtest: should pick it again when a later signal comes from another pull request
    ok 1 - should pick it again when a later signal comes from another pull request
      ---
      duration_ms: 0.293579
      type: 'test'
      ...
    # Subtest: should wait when no signal came after the page
    ok 2 - should wait when no signal came after the page
      ---
      duration_ms: 0.082875
      type: 'test'
      ...
    # Subtest: should wait when the new signal is of the day of the page or of the pull
... [cut: the output was 44041 chars; the first and last 4000 are kept] ...
st'
      ...
    # Subtest: should accept a name of 40 and a text of 300 characters when one more is refused
    ok 4 - should accept a name of 40 and a text of 300 characters when one more is refused
      ---
      duration_ms: 0.245001
      type: 'test'
      ...
    # Subtest: should be green when a problem that the user named is taken back
    ok 5 - should be green when a problem that the user named is taken back
      ---
      duration_ms: 315.012992
      type: 'test'
      ...
    # Subtest: should take a file with no line when neither main nor the branch has one
    ok 6 - should take a file with no line when neither main nor the branch has one
      ---
      duration_ms: 271.659023
      type: 'test'
      ...
    # Subtest: should count only the lines that are gone when a row keeps some
    ok 7 - should count only the lines that are gone when a row keeps some
      ---
      duration_ms: 0.280606
      type: 'test'
      ...
    # Subtest: should not look at a row when it was on main before
    ok 8 - should not look at a row when it was on main before
      ---
      duration_ms: 298.844982
      type: 'test'
      ...
    # Subtest: should be red when lines of main are gone or a row has no number
    ok 9 - should be red when lines of main are gone or a row has no number
      ---
      duration_ms: 518.086598
      type: 'test'
      ...
    # Subtest: should stay green when a retro is taken back with its row
    ok 10 - should stay green when a retro is taken back with its row
      ---
      duration_ms: 300.038619
      type: 'test'
      ...
    # Subtest: should stay green when main got a retro after this branch started
    ok 11 - should stay green when main got a retro after this branch started
      ---
      duration_ms: 277.750571
      type: 'test'
      ...
    # Subtest: should not ask for a line when an old row has no new finding
    ok 12 - should not ask for a line when an old row has no new finding
      ---
      duration_ms: 0.250077
      type: 'test'
      ...
    # Subtest: should add up the findings when two retros have the same date and work
    ok 13 - should add up the findings when two retros have the same date and work
      ---
      duration_ms: 0.18611
      type: 'test'
      ...
    # Subtest: should never throw when a line holds any JSON value
    ok 14 - should never throw when a line holds any JSON value
      ---
      duration_ms: 0.227051
      type: 'test'
      ...
    1..14
ok 34 - the check of CI
  ---
  duration_ms: 4556.859524
  type: 'suite'
  ...
# Subtest: private text in a signal
    # Subtest: should refuse the line and not show the value when add gets private text
    ok 1 - should refuse the line and not show the value when add gets private text
      ---
      duration_ms: 293.440018
      type: 'test'
      ...
    # Subtest: should name file and line and not show the value when check finds private text
    ok 2 - should name file and line and not show the value when check finds private text
      ---
      duration_ms: 96.240253
      type: 'test'
      ...
    # Subtest: should find private text when JSON writes it with escapes
    ok 3 - should find private text when JSON writes it with escapes
      ---
      duration_ms: 88.666183
      type: 'test'
      ...
    # Subtest: should not show the value when it stands in the wrong place of a command or a file
    ok 4 - should not show the value when it stands in the wrong place of a command or a file
      ---
      duration_ms: 306.549465
      type: 'test'
      ...
    # Subtest: should take the line when it has a public link and a path of the repo
    ok 5 - should take the line when it has a public link and a path of the repo
      ---
      duration_ms: 70.250322
      type: 'test'
      ...
    1..5
ok 35 - private text in a signal
  ---
  duration_ms: 855.472141
  type: 'suite'
  ...
1..35
# tests 170
# suites 35
# pass 170
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 34779.069201
```

## NotMeasured
<!-- verify: written by verify.mjs; sha256:fe8704c6dceace46 -->
env: cloud (local shell)
run: node --test tools/improve/choose.test.mjs tools/improve/cost-page.test.mjs tools/improve/cost.test.mjs tools/improve/files.test.mjs tools/improve/fixes.test.mjs tools/improve/improve.e2e.test.mjs tools/improve/improve.test.mjs tools/improve/rank.test.mjs tools/improve/real-use.test.mjs tools/improve/replace-check.test.mjs tools/improve/replace.test.mjs tools/improve/signals.test.mjs
result: pass
commit: 0f3bff441da0c0a6a5f8579e5ac91ed4e9b86b68
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with NotMeasured
shared: one run for FixState, Quiet, OldText, Stop, Replace, TwoFails, CostRead, CostAsk, Private, Score, NotMeasured, CostPage, OldSame, Docs
```
TAP version 13
# Subtest: the problem that counts
    # Subtest: should pick the most frequent problem when several were seen in 2 pull requests
    ok 1 - should pick the most frequent problem when several were seen in 2 pull requests
      ---
      duration_ms: 1.6711
      type: 'test'
      ...
    # Subtest: should pick a problem of one pull request when the user corrected or named it
    ok 2 - should pick a problem of one pull request when the user corrected or named it
      ---
      duration_ms: 0.153268
      type: 'test'
      ...
    # Subtest: should pick the problem that the user named when another one is more frequent
    ok 3 - should pick the problem that the user named when another one is more frequent
      ---
      duration_ms: 0.150612
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when the user corrected another one but did not name it
    ok 4 - should pick the most frequent problem when the user corrected another one but did not name it
      ---
      duration_ms: 1.910082
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when a round already tried the one that the user named
    ok 5 - should pick the most frequent problem when a round already tried the one that the user named
      ---
      duration_ms: 0.261329
      type: 'test'
      ...
    # Subtest: should not pick a problem when one pull request has it two times
    ok 6 - should not pick a problem when one pull request has it two times
      ---
      duration_ms: 0.173912
      type: 'test'
      ...
    # Subtest: should take the newest date and then the name when problems are equally frequent
    ok 7 - should take the newest date and then the name when problems are equally frequent
      ---
      duration_ms: 0.150429
      type: 'test'
      ...
    # Subtest: should give the same order when the lines are mixed
    ok 8 - should give the same order when the lines are mixed
      ---
      duration_ms: 14.940737
      type: 'test'
      ...
    1..8
ok 1 - the problem that counts
  ---
  duration_ms: 20.180354
  type: 'suite'
  ...
# Subtest: a round with nothing to do
    # Subtest: should pick nothing when there is no signal
    ok 1 - should pick nothing when there is no signal
      ---
      duration_ms: 0.158713
      type: 'test'
      ...
    # Subtest: should leave out a finding when it says that there is no problem
    ok 2 - should leave out a finding when it says that there is no problem
      ---
      duration_ms: 0.155749
      type: 'test'
      ...
    1..2
ok 2 - a round with nothing to do
  ---
  duration_ms: 0.418343
  type: 'suite'
  ...
# Subtest: a problem that needs code
    # Subtest: should list a problem and not pick it when its fix is code
    ok 1 - should list a problem and not pick it when its fix is code
      ---
      duration_ms: 0.121317
      type: 'test'
      ...
    # Subtest: should not pick a code problem when the user corrected it
    ok 2 - should not pick a code problem when the user corrected it
      ---
      duration_ms: 0.055809
      type: 'test'
      ...
    # Subtest: should follow the newest line when the lines of a problem do not agree
    ok 3 - should follow the newest line when the lines of a problem do not agree
      ---
      duration_ms: 0.068692
      type: 'test'
      ...
    1..3
ok 3 - a problem that needs code
  ---
  duration_ms: 0.297357
  type: 'suite'
  ...
# Subtest: a problem that was tried
    # Subtest: should pick it again when a later signal comes from another pull request
    ok 1 - should pick it again when a later signal comes from another pull request
      ---
      duration_ms: 0.293579
      type: 'test'
      ...
    # Subtest: should wait when no signal came after the page
    ok 2 - should wait when no signal came after the page
      ---
      duration_ms: 0.082875
      type: 'test'
      ...
    # Subtest: should wait when the new signal is of the day of the page or of the pull
... [cut: the output was 44041 chars; the first and last 4000 are kept] ...
st'
      ...
    # Subtest: should accept a name of 40 and a text of 300 characters when one more is refused
    ok 4 - should accept a name of 40 and a text of 300 characters when one more is refused
      ---
      duration_ms: 0.245001
      type: 'test'
      ...
    # Subtest: should be green when a problem that the user named is taken back
    ok 5 - should be green when a problem that the user named is taken back
      ---
      duration_ms: 315.012992
      type: 'test'
      ...
    # Subtest: should take a file with no line when neither main nor the branch has one
    ok 6 - should take a file with no line when neither main nor the branch has one
      ---
      duration_ms: 271.659023
      type: 'test'
      ...
    # Subtest: should count only the lines that are gone when a row keeps some
    ok 7 - should count only the lines that are gone when a row keeps some
      ---
      duration_ms: 0.280606
      type: 'test'
      ...
    # Subtest: should not look at a row when it was on main before
    ok 8 - should not look at a row when it was on main before
      ---
      duration_ms: 298.844982
      type: 'test'
      ...
    # Subtest: should be red when lines of main are gone or a row has no number
    ok 9 - should be red when lines of main are gone or a row has no number
      ---
      duration_ms: 518.086598
      type: 'test'
      ...
    # Subtest: should stay green when a retro is taken back with its row
    ok 10 - should stay green when a retro is taken back with its row
      ---
      duration_ms: 300.038619
      type: 'test'
      ...
    # Subtest: should stay green when main got a retro after this branch started
    ok 11 - should stay green when main got a retro after this branch started
      ---
      duration_ms: 277.750571
      type: 'test'
      ...
    # Subtest: should not ask for a line when an old row has no new finding
    ok 12 - should not ask for a line when an old row has no new finding
      ---
      duration_ms: 0.250077
      type: 'test'
      ...
    # Subtest: should add up the findings when two retros have the same date and work
    ok 13 - should add up the findings when two retros have the same date and work
      ---
      duration_ms: 0.18611
      type: 'test'
      ...
    # Subtest: should never throw when a line holds any JSON value
    ok 14 - should never throw when a line holds any JSON value
      ---
      duration_ms: 0.227051
      type: 'test'
      ...
    1..14
ok 34 - the check of CI
  ---
  duration_ms: 4556.859524
  type: 'suite'
  ...
# Subtest: private text in a signal
    # Subtest: should refuse the line and not show the value when add gets private text
    ok 1 - should refuse the line and not show the value when add gets private text
      ---
      duration_ms: 293.440018
      type: 'test'
      ...
    # Subtest: should name file and line and not show the value when check finds private text
    ok 2 - should name file and line and not show the value when check finds private text
      ---
      duration_ms: 96.240253
      type: 'test'
      ...
    # Subtest: should find private text when JSON writes it with escapes
    ok 3 - should find private text when JSON writes it with escapes
      ---
      duration_ms: 88.666183
      type: 'test'
      ...
    # Subtest: should not show the value when it stands in the wrong place of a command or a file
    ok 4 - should not show the value when it stands in the wrong place of a command or a file
      ---
      duration_ms: 306.549465
      type: 'test'
      ...
    # Subtest: should take the line when it has a public link and a path of the repo
    ok 5 - should take the line when it has a public link and a path of the repo
      ---
      duration_ms: 70.250322
      type: 'test'
      ...
    1..5
ok 35 - private text in a signal
  ---
  duration_ms: 855.472141
  type: 'suite'
  ...
1..35
# tests 170
# suites 35
# pass 170
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 34779.069201
```

## CostPage
<!-- verify: written by verify.mjs; sha256:68d11de5a43ff66f -->
env: cloud (local shell)
run: node --test tools/improve/choose.test.mjs tools/improve/cost-page.test.mjs tools/improve/cost.test.mjs tools/improve/files.test.mjs tools/improve/fixes.test.mjs tools/improve/improve.e2e.test.mjs tools/improve/improve.test.mjs tools/improve/rank.test.mjs tools/improve/real-use.test.mjs tools/improve/replace-check.test.mjs tools/improve/replace.test.mjs tools/improve/signals.test.mjs
result: pass
commit: 0f3bff441da0c0a6a5f8579e5ac91ed4e9b86b68
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with CostPage
shared: one run for FixState, Quiet, OldText, Stop, Replace, TwoFails, CostRead, CostAsk, Private, Score, NotMeasured, CostPage, OldSame, Docs
```
TAP version 13
# Subtest: the problem that counts
    # Subtest: should pick the most frequent problem when several were seen in 2 pull requests
    ok 1 - should pick the most frequent problem when several were seen in 2 pull requests
      ---
      duration_ms: 1.6711
      type: 'test'
      ...
    # Subtest: should pick a problem of one pull request when the user corrected or named it
    ok 2 - should pick a problem of one pull request when the user corrected or named it
      ---
      duration_ms: 0.153268
      type: 'test'
      ...
    # Subtest: should pick the problem that the user named when another one is more frequent
    ok 3 - should pick the problem that the user named when another one is more frequent
      ---
      duration_ms: 0.150612
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when the user corrected another one but did not name it
    ok 4 - should pick the most frequent problem when the user corrected another one but did not name it
      ---
      duration_ms: 1.910082
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when a round already tried the one that the user named
    ok 5 - should pick the most frequent problem when a round already tried the one that the user named
      ---
      duration_ms: 0.261329
      type: 'test'
      ...
    # Subtest: should not pick a problem when one pull request has it two times
    ok 6 - should not pick a problem when one pull request has it two times
      ---
      duration_ms: 0.173912
      type: 'test'
      ...
    # Subtest: should take the newest date and then the name when problems are equally frequent
    ok 7 - should take the newest date and then the name when problems are equally frequent
      ---
      duration_ms: 0.150429
      type: 'test'
      ...
    # Subtest: should give the same order when the lines are mixed
    ok 8 - should give the same order when the lines are mixed
      ---
      duration_ms: 14.940737
      type: 'test'
      ...
    1..8
ok 1 - the problem that counts
  ---
  duration_ms: 20.180354
  type: 'suite'
  ...
# Subtest: a round with nothing to do
    # Subtest: should pick nothing when there is no signal
    ok 1 - should pick nothing when there is no signal
      ---
      duration_ms: 0.158713
      type: 'test'
      ...
    # Subtest: should leave out a finding when it says that there is no problem
    ok 2 - should leave out a finding when it says that there is no problem
      ---
      duration_ms: 0.155749
      type: 'test'
      ...
    1..2
ok 2 - a round with nothing to do
  ---
  duration_ms: 0.418343
  type: 'suite'
  ...
# Subtest: a problem that needs code
    # Subtest: should list a problem and not pick it when its fix is code
    ok 1 - should list a problem and not pick it when its fix is code
      ---
      duration_ms: 0.121317
      type: 'test'
      ...
    # Subtest: should not pick a code problem when the user corrected it
    ok 2 - should not pick a code problem when the user corrected it
      ---
      duration_ms: 0.055809
      type: 'test'
      ...
    # Subtest: should follow the newest line when the lines of a problem do not agree
    ok 3 - should follow the newest line when the lines of a problem do not agree
      ---
      duration_ms: 0.068692
      type: 'test'
      ...
    1..3
ok 3 - a problem that needs code
  ---
  duration_ms: 0.297357
  type: 'suite'
  ...
# Subtest: a problem that was tried
    # Subtest: should pick it again when a later signal comes from another pull request
    ok 1 - should pick it again when a later signal comes from another pull request
      ---
      duration_ms: 0.293579
      type: 'test'
      ...
    # Subtest: should wait when no signal came after the page
    ok 2 - should wait when no signal came after the page
      ---
      duration_ms: 0.082875
      type: 'test'
      ...
    # Subtest: should wait when the new signal is of the day of the page or of the pull
... [cut: the output was 44041 chars; the first and last 4000 are kept] ...
st'
      ...
    # Subtest: should accept a name of 40 and a text of 300 characters when one more is refused
    ok 4 - should accept a name of 40 and a text of 300 characters when one more is refused
      ---
      duration_ms: 0.245001
      type: 'test'
      ...
    # Subtest: should be green when a problem that the user named is taken back
    ok 5 - should be green when a problem that the user named is taken back
      ---
      duration_ms: 315.012992
      type: 'test'
      ...
    # Subtest: should take a file with no line when neither main nor the branch has one
    ok 6 - should take a file with no line when neither main nor the branch has one
      ---
      duration_ms: 271.659023
      type: 'test'
      ...
    # Subtest: should count only the lines that are gone when a row keeps some
    ok 7 - should count only the lines that are gone when a row keeps some
      ---
      duration_ms: 0.280606
      type: 'test'
      ...
    # Subtest: should not look at a row when it was on main before
    ok 8 - should not look at a row when it was on main before
      ---
      duration_ms: 298.844982
      type: 'test'
      ...
    # Subtest: should be red when lines of main are gone or a row has no number
    ok 9 - should be red when lines of main are gone or a row has no number
      ---
      duration_ms: 518.086598
      type: 'test'
      ...
    # Subtest: should stay green when a retro is taken back with its row
    ok 10 - should stay green when a retro is taken back with its row
      ---
      duration_ms: 300.038619
      type: 'test'
      ...
    # Subtest: should stay green when main got a retro after this branch started
    ok 11 - should stay green when main got a retro after this branch started
      ---
      duration_ms: 277.750571
      type: 'test'
      ...
    # Subtest: should not ask for a line when an old row has no new finding
    ok 12 - should not ask for a line when an old row has no new finding
      ---
      duration_ms: 0.250077
      type: 'test'
      ...
    # Subtest: should add up the findings when two retros have the same date and work
    ok 13 - should add up the findings when two retros have the same date and work
      ---
      duration_ms: 0.18611
      type: 'test'
      ...
    # Subtest: should never throw when a line holds any JSON value
    ok 14 - should never throw when a line holds any JSON value
      ---
      duration_ms: 0.227051
      type: 'test'
      ...
    1..14
ok 34 - the check of CI
  ---
  duration_ms: 4556.859524
  type: 'suite'
  ...
# Subtest: private text in a signal
    # Subtest: should refuse the line and not show the value when add gets private text
    ok 1 - should refuse the line and not show the value when add gets private text
      ---
      duration_ms: 293.440018
      type: 'test'
      ...
    # Subtest: should name file and line and not show the value when check finds private text
    ok 2 - should name file and line and not show the value when check finds private text
      ---
      duration_ms: 96.240253
      type: 'test'
      ...
    # Subtest: should find private text when JSON writes it with escapes
    ok 3 - should find private text when JSON writes it with escapes
      ---
      duration_ms: 88.666183
      type: 'test'
      ...
    # Subtest: should not show the value when it stands in the wrong place of a command or a file
    ok 4 - should not show the value when it stands in the wrong place of a command or a file
      ---
      duration_ms: 306.549465
      type: 'test'
      ...
    # Subtest: should take the line when it has a public link and a path of the repo
    ok 5 - should take the line when it has a public link and a path of the repo
      ---
      duration_ms: 70.250322
      type: 'test'
      ...
    1..5
ok 35 - private text in a signal
  ---
  duration_ms: 855.472141
  type: 'suite'
  ...
1..35
# tests 170
# suites 35
# pass 170
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 34779.069201
```

## OldSame
<!-- verify: written by verify.mjs; sha256:6f7e7c7b39f7aee5 -->
env: cloud (local shell)
run: node --test tools/improve/choose.test.mjs tools/improve/cost-page.test.mjs tools/improve/cost.test.mjs tools/improve/files.test.mjs tools/improve/fixes.test.mjs tools/improve/improve.e2e.test.mjs tools/improve/improve.test.mjs tools/improve/rank.test.mjs tools/improve/real-use.test.mjs tools/improve/replace-check.test.mjs tools/improve/replace.test.mjs tools/improve/signals.test.mjs
result: pass
commit: 0f3bff441da0c0a6a5f8579e5ac91ed4e9b86b68
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with OldSame
shared: one run for FixState, Quiet, OldText, Stop, Replace, TwoFails, CostRead, CostAsk, Private, Score, NotMeasured, CostPage, OldSame, Docs
```
TAP version 13
# Subtest: the problem that counts
    # Subtest: should pick the most frequent problem when several were seen in 2 pull requests
    ok 1 - should pick the most frequent problem when several were seen in 2 pull requests
      ---
      duration_ms: 1.6711
      type: 'test'
      ...
    # Subtest: should pick a problem of one pull request when the user corrected or named it
    ok 2 - should pick a problem of one pull request when the user corrected or named it
      ---
      duration_ms: 0.153268
      type: 'test'
      ...
    # Subtest: should pick the problem that the user named when another one is more frequent
    ok 3 - should pick the problem that the user named when another one is more frequent
      ---
      duration_ms: 0.150612
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when the user corrected another one but did not name it
    ok 4 - should pick the most frequent problem when the user corrected another one but did not name it
      ---
      duration_ms: 1.910082
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when a round already tried the one that the user named
    ok 5 - should pick the most frequent problem when a round already tried the one that the user named
      ---
      duration_ms: 0.261329
      type: 'test'
      ...
    # Subtest: should not pick a problem when one pull request has it two times
    ok 6 - should not pick a problem when one pull request has it two times
      ---
      duration_ms: 0.173912
      type: 'test'
      ...
    # Subtest: should take the newest date and then the name when problems are equally frequent
    ok 7 - should take the newest date and then the name when problems are equally frequent
      ---
      duration_ms: 0.150429
      type: 'test'
      ...
    # Subtest: should give the same order when the lines are mixed
    ok 8 - should give the same order when the lines are mixed
      ---
      duration_ms: 14.940737
      type: 'test'
      ...
    1..8
ok 1 - the problem that counts
  ---
  duration_ms: 20.180354
  type: 'suite'
  ...
# Subtest: a round with nothing to do
    # Subtest: should pick nothing when there is no signal
    ok 1 - should pick nothing when there is no signal
      ---
      duration_ms: 0.158713
      type: 'test'
      ...
    # Subtest: should leave out a finding when it says that there is no problem
    ok 2 - should leave out a finding when it says that there is no problem
      ---
      duration_ms: 0.155749
      type: 'test'
      ...
    1..2
ok 2 - a round with nothing to do
  ---
  duration_ms: 0.418343
  type: 'suite'
  ...
# Subtest: a problem that needs code
    # Subtest: should list a problem and not pick it when its fix is code
    ok 1 - should list a problem and not pick it when its fix is code
      ---
      duration_ms: 0.121317
      type: 'test'
      ...
    # Subtest: should not pick a code problem when the user corrected it
    ok 2 - should not pick a code problem when the user corrected it
      ---
      duration_ms: 0.055809
      type: 'test'
      ...
    # Subtest: should follow the newest line when the lines of a problem do not agree
    ok 3 - should follow the newest line when the lines of a problem do not agree
      ---
      duration_ms: 0.068692
      type: 'test'
      ...
    1..3
ok 3 - a problem that needs code
  ---
  duration_ms: 0.297357
  type: 'suite'
  ...
# Subtest: a problem that was tried
    # Subtest: should pick it again when a later signal comes from another pull request
    ok 1 - should pick it again when a later signal comes from another pull request
      ---
      duration_ms: 0.293579
      type: 'test'
      ...
    # Subtest: should wait when no signal came after the page
    ok 2 - should wait when no signal came after the page
      ---
      duration_ms: 0.082875
      type: 'test'
      ...
    # Subtest: should wait when the new signal is of the day of the page or of the pull
... [cut: the output was 44041 chars; the first and last 4000 are kept] ...
st'
      ...
    # Subtest: should accept a name of 40 and a text of 300 characters when one more is refused
    ok 4 - should accept a name of 40 and a text of 300 characters when one more is refused
      ---
      duration_ms: 0.245001
      type: 'test'
      ...
    # Subtest: should be green when a problem that the user named is taken back
    ok 5 - should be green when a problem that the user named is taken back
      ---
      duration_ms: 315.012992
      type: 'test'
      ...
    # Subtest: should take a file with no line when neither main nor the branch has one
    ok 6 - should take a file with no line when neither main nor the branch has one
      ---
      duration_ms: 271.659023
      type: 'test'
      ...
    # Subtest: should count only the lines that are gone when a row keeps some
    ok 7 - should count only the lines that are gone when a row keeps some
      ---
      duration_ms: 0.280606
      type: 'test'
      ...
    # Subtest: should not look at a row when it was on main before
    ok 8 - should not look at a row when it was on main before
      ---
      duration_ms: 298.844982
      type: 'test'
      ...
    # Subtest: should be red when lines of main are gone or a row has no number
    ok 9 - should be red when lines of main are gone or a row has no number
      ---
      duration_ms: 518.086598
      type: 'test'
      ...
    # Subtest: should stay green when a retro is taken back with its row
    ok 10 - should stay green when a retro is taken back with its row
      ---
      duration_ms: 300.038619
      type: 'test'
      ...
    # Subtest: should stay green when main got a retro after this branch started
    ok 11 - should stay green when main got a retro after this branch started
      ---
      duration_ms: 277.750571
      type: 'test'
      ...
    # Subtest: should not ask for a line when an old row has no new finding
    ok 12 - should not ask for a line when an old row has no new finding
      ---
      duration_ms: 0.250077
      type: 'test'
      ...
    # Subtest: should add up the findings when two retros have the same date and work
    ok 13 - should add up the findings when two retros have the same date and work
      ---
      duration_ms: 0.18611
      type: 'test'
      ...
    # Subtest: should never throw when a line holds any JSON value
    ok 14 - should never throw when a line holds any JSON value
      ---
      duration_ms: 0.227051
      type: 'test'
      ...
    1..14
ok 34 - the check of CI
  ---
  duration_ms: 4556.859524
  type: 'suite'
  ...
# Subtest: private text in a signal
    # Subtest: should refuse the line and not show the value when add gets private text
    ok 1 - should refuse the line and not show the value when add gets private text
      ---
      duration_ms: 293.440018
      type: 'test'
      ...
    # Subtest: should name file and line and not show the value when check finds private text
    ok 2 - should name file and line and not show the value when check finds private text
      ---
      duration_ms: 96.240253
      type: 'test'
      ...
    # Subtest: should find private text when JSON writes it with escapes
    ok 3 - should find private text when JSON writes it with escapes
      ---
      duration_ms: 88.666183
      type: 'test'
      ...
    # Subtest: should not show the value when it stands in the wrong place of a command or a file
    ok 4 - should not show the value when it stands in the wrong place of a command or a file
      ---
      duration_ms: 306.549465
      type: 'test'
      ...
    # Subtest: should take the line when it has a public link and a path of the repo
    ok 5 - should take the line when it has a public link and a path of the repo
      ---
      duration_ms: 70.250322
      type: 'test'
      ...
    1..5
ok 35 - private text in a signal
  ---
  duration_ms: 855.472141
  type: 'suite'
  ...
1..35
# tests 170
# suites 35
# pass 170
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 34779.069201
```

## Docs
<!-- verify: written by verify.mjs; sha256:d0a32d5cb25b13f6 -->
env: cloud (local shell)
run: node --test tools/improve/choose.test.mjs tools/improve/cost-page.test.mjs tools/improve/cost.test.mjs tools/improve/files.test.mjs tools/improve/fixes.test.mjs tools/improve/improve.e2e.test.mjs tools/improve/improve.test.mjs tools/improve/rank.test.mjs tools/improve/real-use.test.mjs tools/improve/replace-check.test.mjs tools/improve/replace.test.mjs tools/improve/signals.test.mjs
result: pass
commit: 0f3bff441da0c0a6a5f8579e5ac91ed4e9b86b68
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Docs
shared: one run for FixState, Quiet, OldText, Stop, Replace, TwoFails, CostRead, CostAsk, Private, Score, NotMeasured, CostPage, OldSame, Docs
```
TAP version 13
# Subtest: the problem that counts
    # Subtest: should pick the most frequent problem when several were seen in 2 pull requests
    ok 1 - should pick the most frequent problem when several were seen in 2 pull requests
      ---
      duration_ms: 1.6711
      type: 'test'
      ...
    # Subtest: should pick a problem of one pull request when the user corrected or named it
    ok 2 - should pick a problem of one pull request when the user corrected or named it
      ---
      duration_ms: 0.153268
      type: 'test'
      ...
    # Subtest: should pick the problem that the user named when another one is more frequent
    ok 3 - should pick the problem that the user named when another one is more frequent
      ---
      duration_ms: 0.150612
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when the user corrected another one but did not name it
    ok 4 - should pick the most frequent problem when the user corrected another one but did not name it
      ---
      duration_ms: 1.910082
      type: 'test'
      ...
    # Subtest: should pick the most frequent problem when a round already tried the one that the user named
    ok 5 - should pick the most frequent problem when a round already tried the one that the user named
      ---
      duration_ms: 0.261329
      type: 'test'
      ...
    # Subtest: should not pick a problem when one pull request has it two times
    ok 6 - should not pick a problem when one pull request has it two times
      ---
      duration_ms: 0.173912
      type: 'test'
      ...
    # Subtest: should take the newest date and then the name when problems are equally frequent
    ok 7 - should take the newest date and then the name when problems are equally frequent
      ---
      duration_ms: 0.150429
      type: 'test'
      ...
    # Subtest: should give the same order when the lines are mixed
    ok 8 - should give the same order when the lines are mixed
      ---
      duration_ms: 14.940737
      type: 'test'
      ...
    1..8
ok 1 - the problem that counts
  ---
  duration_ms: 20.180354
  type: 'suite'
  ...
# Subtest: a round with nothing to do
    # Subtest: should pick nothing when there is no signal
    ok 1 - should pick nothing when there is no signal
      ---
      duration_ms: 0.158713
      type: 'test'
      ...
    # Subtest: should leave out a finding when it says that there is no problem
    ok 2 - should leave out a finding when it says that there is no problem
      ---
      duration_ms: 0.155749
      type: 'test'
      ...
    1..2
ok 2 - a round with nothing to do
  ---
  duration_ms: 0.418343
  type: 'suite'
  ...
# Subtest: a problem that needs code
    # Subtest: should list a problem and not pick it when its fix is code
    ok 1 - should list a problem and not pick it when its fix is code
      ---
      duration_ms: 0.121317
      type: 'test'
      ...
    # Subtest: should not pick a code problem when the user corrected it
    ok 2 - should not pick a code problem when the user corrected it
      ---
      duration_ms: 0.055809
      type: 'test'
      ...
    # Subtest: should follow the newest line when the lines of a problem do not agree
    ok 3 - should follow the newest line when the lines of a problem do not agree
      ---
      duration_ms: 0.068692
      type: 'test'
      ...
    1..3
ok 3 - a problem that needs code
  ---
  duration_ms: 0.297357
  type: 'suite'
  ...
# Subtest: a problem that was tried
    # Subtest: should pick it again when a later signal comes from another pull request
    ok 1 - should pick it again when a later signal comes from another pull request
      ---
      duration_ms: 0.293579
      type: 'test'
      ...
    # Subtest: should wait when no signal came after the page
    ok 2 - should wait when no signal came after the page
      ---
      duration_ms: 0.082875
      type: 'test'
      ...
    # Subtest: should wait when the new signal is of the day of the page or of the pull
... [cut: the output was 44041 chars; the first and last 4000 are kept] ...
st'
      ...
    # Subtest: should accept a name of 40 and a text of 300 characters when one more is refused
    ok 4 - should accept a name of 40 and a text of 300 characters when one more is refused
      ---
      duration_ms: 0.245001
      type: 'test'
      ...
    # Subtest: should be green when a problem that the user named is taken back
    ok 5 - should be green when a problem that the user named is taken back
      ---
      duration_ms: 315.012992
      type: 'test'
      ...
    # Subtest: should take a file with no line when neither main nor the branch has one
    ok 6 - should take a file with no line when neither main nor the branch has one
      ---
      duration_ms: 271.659023
      type: 'test'
      ...
    # Subtest: should count only the lines that are gone when a row keeps some
    ok 7 - should count only the lines that are gone when a row keeps some
      ---
      duration_ms: 0.280606
      type: 'test'
      ...
    # Subtest: should not look at a row when it was on main before
    ok 8 - should not look at a row when it was on main before
      ---
      duration_ms: 298.844982
      type: 'test'
      ...
    # Subtest: should be red when lines of main are gone or a row has no number
    ok 9 - should be red when lines of main are gone or a row has no number
      ---
      duration_ms: 518.086598
      type: 'test'
      ...
    # Subtest: should stay green when a retro is taken back with its row
    ok 10 - should stay green when a retro is taken back with its row
      ---
      duration_ms: 300.038619
      type: 'test'
      ...
    # Subtest: should stay green when main got a retro after this branch started
    ok 11 - should stay green when main got a retro after this branch started
      ---
      duration_ms: 277.750571
      type: 'test'
      ...
    # Subtest: should not ask for a line when an old row has no new finding
    ok 12 - should not ask for a line when an old row has no new finding
      ---
      duration_ms: 0.250077
      type: 'test'
      ...
    # Subtest: should add up the findings when two retros have the same date and work
    ok 13 - should add up the findings when two retros have the same date and work
      ---
      duration_ms: 0.18611
      type: 'test'
      ...
    # Subtest: should never throw when a line holds any JSON value
    ok 14 - should never throw when a line holds any JSON value
      ---
      duration_ms: 0.227051
      type: 'test'
      ...
    1..14
ok 34 - the check of CI
  ---
  duration_ms: 4556.859524
  type: 'suite'
  ...
# Subtest: private text in a signal
    # Subtest: should refuse the line and not show the value when add gets private text
    ok 1 - should refuse the line and not show the value when add gets private text
      ---
      duration_ms: 293.440018
      type: 'test'
      ...
    # Subtest: should name file and line and not show the value when check finds private text
    ok 2 - should name file and line and not show the value when check finds private text
      ---
      duration_ms: 96.240253
      type: 'test'
      ...
    # Subtest: should find private text when JSON writes it with escapes
    ok 3 - should find private text when JSON writes it with escapes
      ---
      duration_ms: 88.666183
      type: 'test'
      ...
    # Subtest: should not show the value when it stands in the wrong place of a command or a file
    ok 4 - should not show the value when it stands in the wrong place of a command or a file
      ---
      duration_ms: 306.549465
      type: 'test'
      ...
    # Subtest: should take the line when it has a public link and a path of the repo
    ok 5 - should take the line when it has a public link and a path of the repo
      ---
      duration_ms: 70.250322
      type: 'test'
      ...
    1..5
ok 35 - private text in a signal
  ---
  duration_ms: 855.472141
  type: 'suite'
  ...
1..35
# tests 170
# suites 35
# pass 170
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 34779.069201
```

## CiFree
<!-- verify: written by verify.mjs; sha256:8a741047cd0f30ee -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/0f3bff441da0c0a6a5f8579e5ac91ed4e9b86b68/check-runs (check "node 24 on ubuntu-latest (shard 1/3)")
result: pass
commit: 0f3bff441da0c0a6a5f8579e5ac91ed4e9b86b68
expect: exit 0
```
name: node 24 on ubuntu-latest (shard 1/3)
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/52594744125/job/162745076906
```

## Real
<!-- verify: written by verify.mjs; sha256:93ebd4248a691d80 -->
env: cloud (local shell)
run: node tools/improve/improve.mjs next && echo measured cases of this work: $(grep '"work":"nut/project-thread-3xvop3"' docs/retro/signals.jsonl | grep -c '"minutes":[1-9]')
result: pass
commit: 0f3bff441da0c0a6a5f8579e5ac91ed4e9b86b68
expect: exit 0; regex /"problem":"slow-test-file"[^}]*"state":"(watching|solved|came back)"[\s\S]*"problem":"large-input-untested"[^}]*"state":"(watching|solved|came back)"[\s\S]*measured cases of this work: [1-9]/
```
{"ok":true,"pick":{"problem":"review-finds-more","skill":"dev-workflow","fix":"text","times":20,"date":"2026-12-29","seen":[{"text":"the independent review found two untested branches in checkReport; no mutation run caught them because paired-agent-tdd could not run here (no Workflow tool)","proof":"https://github.com/PNNutkung/skills/pull/29"},{"text":"the guard hook parsed every dev-workflow flag (readFlags), so a bad WORKFLOW_VERIFY_ENV_CHECK_ENABLED denied all tools even with the guard off; only the independent review caught it","proof":"https://github.com/PNNutkung/skills/pull/27"},{"text":"the layout guard missed Promise.all of two spawnSync-based runs (found by the independent review, not by a test)","proof":"https://github.com/PNNutkung/skills/pull/34"},{"text":"zero-trust review found 5 bugs after the dogfood run reached 100%; no test pinned them","proof":"https://github.com/PNNutkung/skills/pull/47"},{"text":"replacing fixed sleeps with polling weakened the zproc cap check; only the independent review caught it (planted bug: 0 of 5 runs failed)","proof":"https://github.com/PNNutkung/skills/pull/60"},{"text":"the #50 fix changed the in-turn path (small ZT_TEST_PROCESS_MAX) too and lost reuse there; no test covered it, the independent review found it","proof":"https://github.com/PNNutkung/skills/pull/64"},{"text":"tests missed two ways an ADR can hold the Interface (a second filled Interface heading, a ## line in the frontmatter); only the independent review found them","proof":"https://github.com/PNNutkung/skills/pull/76"},{"text":"the CI test asserted warnings [] although A6 says a warning never fails CI; only the independent review caught it","proof":"https://github.com/PNNutkung/skills/pull/74"},{"text":"an independent review found 4 guard gaps (forged Read records, status trusting plan.json, flag-off sections, symlinked images) after DoD and TDD passed","proof":"https://github.com/PNNutkung/skills/pull/90"},{"text":"the independent review found 4 hook bugs (bash -c --, function bodies, a false deny, gaps in a regex) that the TDD tests and the mutation gate did not catch","proof":"https://github.com/PNNutkung/skills/pull/100"},{"text":"a CRLF bug reached the independent review: no test reads a verify file through both readers, and the fuzz test compares two callers of one shared module","proof":"https://github.com/PNNutkung/skills/pull/99"},{"text":"The independent review found 2 bugs that let a wrong number pass or a right one fail, after TDD, the full suite and the TDD mutation run were green","proof":"https://github.com/PNNutkung/skills/pull/114"},{"text":"The design read a merge with git show --remerge-diff after a test with text conflicts only; the review found that it hides a conflict closed by keeping one side whole. Fixed before the mutation gate, so no long run was repeated","proof":"https://github.com/PNNutkung/skills/pull/121"},{"text":"Three new text scans were quadratic (up to 94 s on 1 MB); only the reviewer found them, in two rounds","proof":"https://github.com/PNNutkung/skills/pull/129"},{"text":"the first independent review found 17 problems in the finished code, 5 of them high; its tests had passed","proof":"https://github.com/PNNutkung/skills/pull/148"},{"text":"4 independent reviews found 25 problems in the finished code, 12 of them in the reader of shell commands; its example tests had passed","proof":"https://github.com/PNNutkung/skills/pull/145"},{"text":"the independent review found 25 problems (5 of them high) in 3 rounds after the tests were written; many were forms of a merge command or states that the code did not know","proof":"https://github.com/PNNutkung/skills/pull/167"},{"text":"the independent review found 15 problems (1 high) after the tests were written; a stop judged the cases of today and not the ones that made the saved result","proof":"https://github.com/PNNutkung/skills/pull/168"},{"text":"the independent review found 12 problems (1 high) after the tests were written; the wa
... [cut: the output was 12458 chars; the first and last 4000 are kept] ...
ithub.com/PNNutkung/skills/pull/24"},{"problem":"linked-paths","skill":"none","times":1,"proof":"https://github.com/PNNutkung/skills/pull/24"},{"problem":"guard-fix-unfixed","skill":"verify","times":1,"proof":"https://github.com/PNNutkung/skills/pull/22"},{"problem":"real-run-kit","skill":"none","times":1,"proof":"https://github.com/PNNutkung/skills/pull/22"}],"waiting":[{"problem":"slow-test-file","skill":"dev-workflow","times":3,"proof":"https://github.com/PNNutkung/skills/issues/157","why":"watching the merged fix: 7 of 62 quiet works"},{"problem":"measure-not-alone","skill":"verify","times":1,"proof":"https://github.com/PNNutkung/skills/pull/177","why":"seen in one pull request"},{"problem":"trial-script-late","skill":"verify","times":1,"proof":"https://github.com/PNNutkung/skills/pull/167","why":"seen in one pull request"},{"problem":"comparison-has-no-direction","skill":"definition-of-done","times":1,"proof":"https://github.com/PNNutkung/skills/pull/152","why":"seen in one pull request"},{"problem":"large-input-untested","skill":"paired-agent-tdd","times":1,"proof":"https://github.com/PNNutkung/skills/issues/164","why":"watching the merged fix: 7 of 123 quiet works"},{"problem":"second-run-leftovers","skill":"definition-of-done","times":1,"proof":"https://github.com/PNNutkung/skills/pull/156","why":"seen in one pull request"},{"problem":"code-changed-for-mutant","skill":"mutation","times":1,"proof":"https://github.com/PNNutkung/skills/pull/128","why":"seen in one pull request"},{"problem":"options-miss-reuse","skill":"definition-of-done","times":1,"proof":"https://github.com/PNNutkung/skills/pull/99","why":"seen in one pull request"},{"problem":"shell-edit","skill":"paired-agent-tdd","times":1,"proof":"https://github.com/PNNutkung/skills/pull/100","why":"seen in one pull request"},{"problem":"facts-search-narrow","skill":"definition-of-done","times":1,"proof":"https://github.com/PNNutkung/skills/pull/74","why":"seen in one pull request"},{"problem":"shared-worktree-edit","skill":"paired-agent-tdd","times":1,"proof":"https://github.com/PNNutkung/skills/pull/74","why":"seen in one pull request"},{"problem":"stale-main","skill":"dev-workflow","times":1,"proof":"https://github.com/PNNutkung/skills/pull/64","why":"seen in one pull request"},{"problem":"dirty-before-run","skill":"verify","times":1,"proof":"https://github.com/PNNutkung/skills/pull/57","why":"seen in one pull request"},{"problem":"dod-version-drift","skill":"definition-of-done","times":1,"proof":"https://github.com/PNNutkung/skills/pull/57","why":"seen in one pull request"},{"problem":"wrong-test-command","skill":"paired-agent-tdd","times":1,"proof":"https://github.com/PNNutkung/skills/pull/57","why":"seen in one pull request"},{"problem":"ci-not-watched","skill":"dev-workflow","times":1,"proof":"https://github.com/PNNutkung/skills/pull/34","why":"seen in one pull request"},{"problem":"adr-touches-missed","skill":"definition-of-done","times":1,"proof":"https://github.com/PNNutkung/skills/pull/29","why":"seen in one pull request"},{"problem":"no-short-tdd-path","skill":"dev-workflow","times":1,"proof":"https://github.com/PNNutkung/skills/pull/27","why":"seen in one pull request"},{"problem":"mutation-languages","skill":"mutation","times":1,"proof":"https://github.com/PNNutkung/skills/pull/24","why":"seen in one pull request"},{"problem":"repeated-reads","skill":"paired-agent-tdd","times":1,"proof":"https://github.com/PNNutkung/skills/pull/24","why":"seen in one pull request"}],"rankBy":"count","fixes":[{"problem":"slow-test-file","skill":"dev-workflow","pr":"https://github.com/PNNutkung/skills/pull/161","state":"watching","quiet":7,"needed":62},{"problem":"large-input-untested","skill":"paired-agent-tdd","pr":"https://github.com/PNNutkung/skills/pull/166","state":"watching","quiet":7,"needed":123}],"turn":{"kind":"cut","why":"the text on main is 13374 bytes over its cap","skill":"definition-of-done","bytes":15988,"bytesMax":15188}}
measured cases of this work: 2
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:1b2ef79a31417b3f -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| merged fixes with a state from real work | 0 of 2 | 2 of 2 | FixState, Real | met |
| new problems of a retro with measured minutes and tokens | 0 | 1 or more | CostRead, Real | met |
