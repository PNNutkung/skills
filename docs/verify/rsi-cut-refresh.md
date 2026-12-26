# Verify: rsi-cut-refresh (ADR 0048)

## CutTurn
<!-- verify: written by verify.mjs; sha256:fb812cdf92faaefc -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: 8d0e78728800716193a2c71fedd77eb6f31fb7c3
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with CutTurn
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 864.80968
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 1594.341597
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1436.30589
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 741.866557
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 810.541214
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 719.82882
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 3527.028126
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1321.695721
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 976.533735
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 3261.01788
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 471.086944
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 641.605419
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 225.321207
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 969.424278
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 17562.931815
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the oldest c
... [cut: the output was 19542 chars; the first and last 4000 are kept] ...
the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.183042
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.236108
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.188512
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.168981
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.118608
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.075705
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 3.255562
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 0.464691
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.216464
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.19734
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 0.88666
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.100196
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.254427
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 2.382179
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.337418
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.377387
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.794016
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 7.190703
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 7.253781
  type: 'suite'
  ...
1..13
# tests 73
# suites 13
# pass 73
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 27813.658093
```

## CutPick
<!-- verify: written by verify.mjs; sha256:0a3db95270286ab2 -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: 8d0e78728800716193a2c71fedd77eb6f31fb7c3
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with CutPick
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 864.80968
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 1594.341597
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1436.30589
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 741.866557
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 810.541214
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 719.82882
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 3527.028126
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1321.695721
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 976.533735
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 3261.01788
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 471.086944
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 641.605419
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 225.321207
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 969.424278
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 17562.931815
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the oldest c
... [cut: the output was 19542 chars; the first and last 4000 are kept] ...
the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.183042
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.236108
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.188512
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.168981
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.118608
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.075705
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 3.255562
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 0.464691
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.216464
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.19734
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 0.88666
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.100196
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.254427
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 2.382179
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.337418
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.377387
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.794016
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 7.190703
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 7.253781
  type: 'suite'
  ...
1..13
# tests 73
# suites 13
# pass 73
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 27813.658093
```

## CutMin
<!-- verify: written by verify.mjs; sha256:051c8537f1f680f2 -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: 8d0e78728800716193a2c71fedd77eb6f31fb7c3
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with CutMin
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 864.80968
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 1594.341597
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1436.30589
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 741.866557
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 810.541214
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 719.82882
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 3527.028126
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1321.695721
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 976.533735
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 3261.01788
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 471.086944
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 641.605419
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 225.321207
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 969.424278
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 17562.931815
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the oldest c
... [cut: the output was 19542 chars; the first and last 4000 are kept] ...
the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.183042
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.236108
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.188512
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.168981
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.118608
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.075705
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 3.255562
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 0.464691
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.216464
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.19734
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 0.88666
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.100196
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.254427
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 2.382179
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.337418
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.377387
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.794016
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 7.190703
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 7.253781
  type: 'suite'
  ...
1..13
# tests 73
# suites 13
# pass 73
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 27813.658093
```

## CutCase
<!-- verify: written by verify.mjs; sha256:a19fe2d7d03a7a55 -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: 8d0e78728800716193a2c71fedd77eb6f31fb7c3
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with CutCase
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 864.80968
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 1594.341597
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1436.30589
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 741.866557
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 810.541214
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 719.82882
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 3527.028126
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1321.695721
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 976.533735
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 3261.01788
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 471.086944
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 641.605419
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 225.321207
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 969.424278
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 17562.931815
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the oldest c
... [cut: the output was 19542 chars; the first and last 4000 are kept] ...
the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.183042
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.236108
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.188512
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.168981
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.118608
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.075705
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 3.255562
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 0.464691
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.216464
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.19734
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 0.88666
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.100196
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.254427
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 2.382179
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.337418
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.377387
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.794016
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 7.190703
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 7.253781
  type: 'suite'
  ...
1..13
# tests 73
# suites 13
# pass 73
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 27813.658093
```

## CutPage
<!-- verify: written by verify.mjs; sha256:8eeb8d168254b9de -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: 8d0e78728800716193a2c71fedd77eb6f31fb7c3
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with CutPage
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 864.80968
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 1594.341597
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1436.30589
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 741.866557
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 810.541214
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 719.82882
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 3527.028126
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1321.695721
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 976.533735
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 3261.01788
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 471.086944
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 641.605419
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 225.321207
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 969.424278
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 17562.931815
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the oldest c
... [cut: the output was 19542 chars; the first and last 4000 are kept] ...
the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.183042
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.236108
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.188512
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.168981
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.118608
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.075705
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 3.255562
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 0.464691
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.216464
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.19734
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 0.88666
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.100196
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.254427
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 2.382179
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.337418
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.377387
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.794016
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 7.190703
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 7.253781
  type: 'suite'
  ...
1..13
# tests 73
# suites 13
# pass 73
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 27813.658093
```

## RefreshDue
<!-- verify: written by verify.mjs; sha256:d867b6fd71435665 -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: 8d0e78728800716193a2c71fedd77eb6f31fb7c3
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with RefreshDue
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 864.80968
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 1594.341597
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1436.30589
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 741.866557
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 810.541214
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 719.82882
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 3527.028126
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1321.695721
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 976.533735
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 3261.01788
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 471.086944
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 641.605419
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 225.321207
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 969.424278
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 17562.931815
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the oldest c
... [cut: the output was 19542 chars; the first and last 4000 are kept] ...
the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.183042
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.236108
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.188512
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.168981
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.118608
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.075705
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 3.255562
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 0.464691
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.216464
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.19734
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 0.88666
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.100196
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.254427
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 2.382179
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.337418
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.377387
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.794016
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 7.190703
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 7.253781
  type: 'suite'
  ...
1..13
# tests 73
# suites 13
# pass 73
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 27813.658093
```

## RefreshPick
<!-- verify: written by verify.mjs; sha256:5558e6ef196cfc50 -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: 8d0e78728800716193a2c71fedd77eb6f31fb7c3
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with RefreshPick
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 864.80968
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 1594.341597
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1436.30589
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 741.866557
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 810.541214
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 719.82882
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 3527.028126
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1321.695721
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 976.533735
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 3261.01788
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 471.086944
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 641.605419
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 225.321207
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 969.424278
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 17562.931815
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the oldest c
... [cut: the output was 19542 chars; the first and last 4000 are kept] ...
the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.183042
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.236108
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.188512
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.168981
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.118608
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.075705
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 3.255562
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 0.464691
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.216464
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.19734
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 0.88666
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.100196
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.254427
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 2.382179
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.337418
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.377387
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.794016
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 7.190703
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 7.253781
  type: 'suite'
  ...
1..13
# tests 73
# suites 13
# pass 73
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 27813.658093
```

## RefreshMove
<!-- verify: written by verify.mjs; sha256:113b2585eefee43c -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: 8d0e78728800716193a2c71fedd77eb6f31fb7c3
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with RefreshMove
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 864.80968
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 1594.341597
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1436.30589
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 741.866557
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 810.541214
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 719.82882
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 3527.028126
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1321.695721
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 976.533735
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 3261.01788
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 471.086944
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 641.605419
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 225.321207
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 969.424278
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 17562.931815
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the oldest c
... [cut: the output was 19542 chars; the first and last 4000 are kept] ...
the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.183042
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.236108
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.188512
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.168981
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.118608
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.075705
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 3.255562
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 0.464691
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.216464
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.19734
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 0.88666
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.100196
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.254427
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 2.382179
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.337418
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.377387
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.794016
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 7.190703
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 7.253781
  type: 'suite'
  ...
1..13
# tests 73
# suites 13
# pass 73
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 27813.658093
```

## PracticeMax
<!-- verify: written by verify.mjs; sha256:860c78ae382b04e7 -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: 8d0e78728800716193a2c71fedd77eb6f31fb7c3
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with PracticeMax
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 864.80968
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 1594.341597
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1436.30589
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 741.866557
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 810.541214
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 719.82882
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 3527.028126
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1321.695721
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 976.533735
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 3261.01788
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 471.086944
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 641.605419
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 225.321207
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 969.424278
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 17562.931815
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the oldest c
... [cut: the output was 19542 chars; the first and last 4000 are kept] ...
the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.183042
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.236108
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.188512
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.168981
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.118608
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.075705
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 3.255562
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 0.464691
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.216464
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.19734
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 0.88666
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.100196
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.254427
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 2.382179
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.337418
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.377387
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.794016
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 7.190703
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 7.253781
  type: 'suite'
  ...
1..13
# tests 73
# suites 13
# pass 73
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 27813.658093
```

## Secret
<!-- verify: written by verify.mjs; sha256:9e78459b3604b24d -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: 8d0e78728800716193a2c71fedd77eb6f31fb7c3
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Secret
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 864.80968
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 1594.341597
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1436.30589
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 741.866557
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 810.541214
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 719.82882
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 3527.028126
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1321.695721
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 976.533735
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 3261.01788
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 471.086944
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 641.605419
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 225.321207
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 969.424278
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 17562.931815
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the oldest c
... [cut: the output was 19542 chars; the first and last 4000 are kept] ...
the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.183042
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.236108
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.188512
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.168981
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.118608
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.075705
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 3.255562
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 0.464691
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.216464
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.19734
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 0.88666
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.100196
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.254427
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 2.382179
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.337418
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.377387
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.794016
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 7.190703
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 7.253781
  type: 'suite'
  ...
1..13
# tests 73
# suites 13
# pass 73
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 27813.658093
```

## OneTurn
<!-- verify: written by verify.mjs; sha256:c531ad59054dba23 -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: 8d0e78728800716193a2c71fedd77eb6f31fb7c3
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with OneTurn
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 864.80968
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 1594.341597
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1436.30589
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 741.866557
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 810.541214
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 719.82882
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 3527.028126
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1321.695721
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 976.533735
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 3261.01788
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 471.086944
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 641.605419
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 225.321207
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 969.424278
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 17562.931815
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the oldest c
... [cut: the output was 19542 chars; the first and last 4000 are kept] ...
the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.183042
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.236108
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.188512
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.168981
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.118608
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.075705
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 3.255562
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 0.464691
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.216464
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.19734
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 0.88666
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.100196
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.254427
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 2.382179
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.337418
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.377387
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.794016
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 7.190703
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 7.253781
  type: 'suite'
  ...
1..13
# tests 73
# suites 13
# pass 73
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 27813.658093
```

## Broken
<!-- verify: written by verify.mjs; sha256:f458bb1f19c34f5c -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: 8d0e78728800716193a2c71fedd77eb6f31fb7c3
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Broken
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 864.80968
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 1594.341597
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1436.30589
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 741.866557
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 810.541214
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 719.82882
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 3527.028126
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1321.695721
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 976.533735
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 3261.01788
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 471.086944
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 641.605419
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 225.321207
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 969.424278
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 17562.931815
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the oldest c
... [cut: the output was 19542 chars; the first and last 4000 are kept] ...
the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.183042
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.236108
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.188512
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.168981
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.118608
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.075705
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 3.255562
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 0.464691
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.216464
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.19734
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 0.88666
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.100196
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.254427
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 2.382179
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.337418
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.377387
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.794016
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 7.190703
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 7.253781
  type: 'suite'
  ...
1..13
# tests 73
# suites 13
# pass 73
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 27813.658093
```

## OldSame
<!-- verify: written by verify.mjs; sha256:8689c45c76f063c3 -->
env: cloud (local shell)
run: git diff --stat --exit-code origin/main -- tools/exam/exam.e2e.test.mjs 'tools/exam/gate*' tools/exam/bare.mjs tools/exam/bare.e2e.test.mjs tools/exam/proposer.e2e.test.mjs tools/exam/table.mjs && echo 'the old exam tests and the gate have no change' && for f in exam/exam.e2e exam/bare.e2e exam/proposer.e2e improve/cut-page improve/improve; do node tools/$f.test.mjs | grep -E '^# (tests|pass|fail) ' | paste -sd ' ' || exit 1; done
result: pass
commit: 8d0e78728800716193a2c71fedd77eb6f31fb7c3
expect: exit 0; regex /^the old exam tests and the gate have no change\n(?:# tests \d+ # pass [1-9]\d* # fail 0\n?){5}/
```
the old exam tests and the gate have no change
# tests 63 # pass 63 # fail 0
# tests 30 # pass 30 # fail 0
# tests 10 # pass 10 # fail 0
# tests 9 # pass 9 # fail 0
# tests 13 # pass 13 # fail 0
```

## CiFree
<!-- verify: written by verify.mjs; sha256:f4db3c8d7e23e543 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/8d0e78728800716193a2c71fedd77eb6f31fb7c3/check-runs (check "node 24 on ubuntu-latest (shard 1/3)")
result: pass
commit: 8d0e78728800716193a2c71fedd77eb6f31fb7c3
expect: exit 0
```
name: node 24 on ubuntu-latest (shard 1/3)
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/51918905141/job/160521239104
```

## Docs
<!-- verify: written by verify.mjs; sha256:bb3e6afa5ca13d24 -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: 8d0e78728800716193a2c71fedd77eb6f31fb7c3
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Docs
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 864.80968
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 1594.341597
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1436.30589
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 741.866557
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 810.541214
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 719.82882
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 3527.028126
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1321.695721
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 976.533735
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 3261.01788
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 471.086944
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 641.605419
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 225.321207
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 969.424278
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 17562.931815
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the oldest c
... [cut: the output was 19542 chars; the first and last 4000 are kept] ...
the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.183042
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.236108
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.188512
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.168981
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.118608
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.075705
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 3.255562
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 0.464691
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.216464
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.19734
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 0.88666
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.100196
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.254427
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 2.382179
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.337418
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.377387
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.794016
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 7.190703
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 7.253781
  type: 'suite'
  ...
1..13
# tests 73
# suites 13
# pass 73
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 27813.658093
```

## Real
<!-- verify: written by verify.mjs; sha256:713ff3b3e8822649 -->
env: cloud (local shell)
run: node tools/exam/exam.mjs bare-check && node tools/exam/exam.mjs table-check --file tools/exam/baseline.json && git diff --name-status origin/main -- 'evals/*/prompt.md' && node -e 'const r = f => JSON.parse(require("fs").readFileSync("tools/exam/" + f)), b = r("bare.json"), t = r("baseline.json"), d = r("refresh.json"), names = Object.keys(d.skills), h = Object.values(b.hidden), rows = names.map(s => t.skills[s]); console.log("refreshed skills " + names.length + "; hidden cases " + names.map(s => b.hidden[s].cases).join(" ") + "; weak hidden " + h.reduce((n, x) => n + x.weak, 0) + "; weak practice " + Object.values(b.practice).filter(x => x.passed > 1).length + "; rows with score 1 in both sets " + rows.filter(x => x.practice.score === 1 && x.hidden.score === 1).length)' && grep -o '23.43 USD' docs/wiki/log/2026-12-26-nut--project-thread-3xvop3.md
result: pass
commit: 8d0e78728800716193a2c71fedd77eb6f31fb7c3
expect: exit 0; text "refreshed skills 5; hidden cases 2 2 2 2 2; weak hidden 0; weak practice 0; rows with score 1 in both sets 5"
```
{"ok":true,"weak":[],"missing":[],"reason":null}
{"ok":true,"stale":[]}
M	evals/ai-code-delivery/leaf-depth/prompt.md
A	evals/definition-of-done/item-ids/prompt.md
A	evals/dev-workflow/env-names/prompt.md
A	evals/paired-agent-tdd/missing-field/prompt.md
M	evals/retro/where-it-goes/prompt.md
A	evals/test-quality/branch-findings/prompt.md
A	evals/verify/accepted-miss/prompt.md
M	evals/zero-trust-review/old-hazard/prompt.md
refreshed skills 5; hidden cases 2 2 2 2 2; weak hidden 0; weak practice 0; rows with score 1 in both sets 5
23.43 USD
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:81ce9357acf68bc3 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| bytes over the text cap that start a cut round | nothing starts one | 1 byte over the cap | CutTurn | met |
| skills that get a new hidden case each month | 0 | 5 | RefreshPick, Real | met |
