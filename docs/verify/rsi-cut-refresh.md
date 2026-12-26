# Verify: rsi-cut-refresh (ADR 0048)

## CutTurn
<!-- verify: written by verify.mjs; sha256:63a3528fe0a564c7 -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: ba9ab26d88b8ee77b0cd0c037b938d1aa5a34bd6
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with CutTurn
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 964.12508
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 1919.822478
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1750.981267
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 974.409032
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 891.769999
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 834.197942
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 3964.776242
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1539.927087
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 1087.837524
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 3871.550398
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 492.604397
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 702.729103
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 262.467487
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 1235.430695
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 20494.170037
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the old
... [cut: the output was 19548 chars; the first and last 4000 are kept] ...
 the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.215255
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.250289
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.197074
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.18132
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.109292
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.074594
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 5.17678
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 0.727863
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.229283
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.26637
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 1.452268
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.230386
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.720446
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 5.051796
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.415072
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.384907
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.869506
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 6.913372
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 6.976566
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
# duration_ms 32762.689582
```

## CutPick
<!-- verify: written by verify.mjs; sha256:a5e3a9154c01a37f -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: ba9ab26d88b8ee77b0cd0c037b938d1aa5a34bd6
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with CutPick
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 964.12508
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 1919.822478
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1750.981267
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 974.409032
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 891.769999
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 834.197942
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 3964.776242
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1539.927087
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 1087.837524
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 3871.550398
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 492.604397
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 702.729103
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 262.467487
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 1235.430695
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 20494.170037
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the old
... [cut: the output was 19548 chars; the first and last 4000 are kept] ...
 the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.215255
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.250289
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.197074
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.18132
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.109292
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.074594
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 5.17678
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 0.727863
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.229283
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.26637
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 1.452268
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.230386
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.720446
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 5.051796
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.415072
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.384907
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.869506
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 6.913372
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 6.976566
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
# duration_ms 32762.689582
```

## CutMin
<!-- verify: written by verify.mjs; sha256:75c3777293a7b861 -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: ba9ab26d88b8ee77b0cd0c037b938d1aa5a34bd6
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with CutMin
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 964.12508
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 1919.822478
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1750.981267
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 974.409032
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 891.769999
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 834.197942
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 3964.776242
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1539.927087
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 1087.837524
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 3871.550398
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 492.604397
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 702.729103
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 262.467487
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 1235.430695
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 20494.170037
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the old
... [cut: the output was 19548 chars; the first and last 4000 are kept] ...
 the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.215255
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.250289
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.197074
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.18132
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.109292
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.074594
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 5.17678
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 0.727863
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.229283
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.26637
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 1.452268
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.230386
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.720446
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 5.051796
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.415072
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.384907
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.869506
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 6.913372
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 6.976566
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
# duration_ms 32762.689582
```

## CutCase
<!-- verify: written by verify.mjs; sha256:743835cf25f9f68d -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: ba9ab26d88b8ee77b0cd0c037b938d1aa5a34bd6
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with CutCase
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 964.12508
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 1919.822478
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1750.981267
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 974.409032
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 891.769999
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 834.197942
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 3964.776242
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1539.927087
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 1087.837524
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 3871.550398
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 492.604397
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 702.729103
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 262.467487
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 1235.430695
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 20494.170037
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the old
... [cut: the output was 19548 chars; the first and last 4000 are kept] ...
 the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.215255
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.250289
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.197074
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.18132
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.109292
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.074594
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 5.17678
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 0.727863
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.229283
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.26637
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 1.452268
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.230386
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.720446
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 5.051796
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.415072
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.384907
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.869506
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 6.913372
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 6.976566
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
# duration_ms 32762.689582
```

## CutPage
<!-- verify: written by verify.mjs; sha256:7e1f8d77df497ad0 -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: ba9ab26d88b8ee77b0cd0c037b938d1aa5a34bd6
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with CutPage
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 964.12508
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 1919.822478
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1750.981267
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 974.409032
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 891.769999
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 834.197942
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 3964.776242
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1539.927087
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 1087.837524
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 3871.550398
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 492.604397
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 702.729103
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 262.467487
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 1235.430695
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 20494.170037
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the old
... [cut: the output was 19548 chars; the first and last 4000 are kept] ...
 the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.215255
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.250289
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.197074
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.18132
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.109292
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.074594
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 5.17678
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 0.727863
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.229283
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.26637
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 1.452268
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.230386
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.720446
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 5.051796
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.415072
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.384907
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.869506
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 6.913372
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 6.976566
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
# duration_ms 32762.689582
```

## RefreshDue
<!-- verify: written by verify.mjs; sha256:8f936a70b71242b6 -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: ba9ab26d88b8ee77b0cd0c037b938d1aa5a34bd6
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with RefreshDue
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 964.12508
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 1919.822478
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1750.981267
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 974.409032
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 891.769999
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 834.197942
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 3964.776242
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1539.927087
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 1087.837524
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 3871.550398
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 492.604397
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 702.729103
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 262.467487
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 1235.430695
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 20494.170037
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the old
... [cut: the output was 19548 chars; the first and last 4000 are kept] ...
 the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.215255
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.250289
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.197074
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.18132
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.109292
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.074594
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 5.17678
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 0.727863
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.229283
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.26637
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 1.452268
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.230386
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.720446
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 5.051796
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.415072
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.384907
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.869506
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 6.913372
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 6.976566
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
# duration_ms 32762.689582
```

## RefreshPick
<!-- verify: written by verify.mjs; sha256:fc750f78ca092422 -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: ba9ab26d88b8ee77b0cd0c037b938d1aa5a34bd6
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with RefreshPick
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 964.12508
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 1919.822478
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1750.981267
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 974.409032
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 891.769999
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 834.197942
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 3964.776242
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1539.927087
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 1087.837524
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 3871.550398
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 492.604397
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 702.729103
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 262.467487
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 1235.430695
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 20494.170037
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the old
... [cut: the output was 19548 chars; the first and last 4000 are kept] ...
 the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.215255
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.250289
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.197074
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.18132
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.109292
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.074594
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 5.17678
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 0.727863
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.229283
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.26637
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 1.452268
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.230386
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.720446
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 5.051796
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.415072
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.384907
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.869506
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 6.913372
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 6.976566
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
# duration_ms 32762.689582
```

## RefreshMove
<!-- verify: written by verify.mjs; sha256:96072f7aa821dc22 -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: ba9ab26d88b8ee77b0cd0c037b938d1aa5a34bd6
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with RefreshMove
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 964.12508
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 1919.822478
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1750.981267
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 974.409032
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 891.769999
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 834.197942
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 3964.776242
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1539.927087
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 1087.837524
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 3871.550398
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 492.604397
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 702.729103
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 262.467487
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 1235.430695
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 20494.170037
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the old
... [cut: the output was 19548 chars; the first and last 4000 are kept] ...
 the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.215255
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.250289
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.197074
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.18132
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.109292
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.074594
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 5.17678
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 0.727863
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.229283
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.26637
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 1.452268
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.230386
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.720446
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 5.051796
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.415072
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.384907
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.869506
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 6.913372
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 6.976566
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
# duration_ms 32762.689582
```

## PracticeMax
<!-- verify: written by verify.mjs; sha256:7884ad900868353e -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: ba9ab26d88b8ee77b0cd0c037b938d1aa5a34bd6
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with PracticeMax
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 964.12508
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 1919.822478
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1750.981267
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 974.409032
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 891.769999
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 834.197942
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 3964.776242
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1539.927087
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 1087.837524
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 3871.550398
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 492.604397
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 702.729103
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 262.467487
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 1235.430695
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 20494.170037
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the old
... [cut: the output was 19548 chars; the first and last 4000 are kept] ...
 the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.215255
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.250289
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.197074
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.18132
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.109292
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.074594
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 5.17678
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 0.727863
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.229283
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.26637
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 1.452268
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.230386
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.720446
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 5.051796
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.415072
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.384907
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.869506
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 6.913372
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 6.976566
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
# duration_ms 32762.689582
```

## Secret
<!-- verify: written by verify.mjs; sha256:dc12a8c7aee3df89 -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: ba9ab26d88b8ee77b0cd0c037b938d1aa5a34bd6
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Secret
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 964.12508
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 1919.822478
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1750.981267
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 974.409032
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 891.769999
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 834.197942
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 3964.776242
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1539.927087
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 1087.837524
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 3871.550398
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 492.604397
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 702.729103
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 262.467487
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 1235.430695
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 20494.170037
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the old
... [cut: the output was 19548 chars; the first and last 4000 are kept] ...
 the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.215255
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.250289
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.197074
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.18132
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.109292
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.074594
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 5.17678
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 0.727863
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.229283
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.26637
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 1.452268
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.230386
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.720446
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 5.051796
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.415072
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.384907
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.869506
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 6.913372
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 6.976566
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
# duration_ms 32762.689582
```

## OneTurn
<!-- verify: written by verify.mjs; sha256:32132c7841549adf -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: ba9ab26d88b8ee77b0cd0c037b938d1aa5a34bd6
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with OneTurn
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 964.12508
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 1919.822478
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1750.981267
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 974.409032
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 891.769999
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 834.197942
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 3964.776242
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1539.927087
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 1087.837524
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 3871.550398
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 492.604397
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 702.729103
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 262.467487
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 1235.430695
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 20494.170037
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the old
... [cut: the output was 19548 chars; the first and last 4000 are kept] ...
 the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.215255
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.250289
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.197074
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.18132
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.109292
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.074594
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 5.17678
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 0.727863
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.229283
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.26637
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 1.452268
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.230386
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.720446
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 5.051796
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.415072
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.384907
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.869506
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 6.913372
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 6.976566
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
# duration_ms 32762.689582
```

## Broken
<!-- verify: written by verify.mjs; sha256:66c2d4e81f6facfa -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: ba9ab26d88b8ee77b0cd0c037b938d1aa5a34bd6
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Broken
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 964.12508
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 1919.822478
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1750.981267
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 974.409032
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 891.769999
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 834.197942
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 3964.776242
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1539.927087
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 1087.837524
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 3871.550398
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 492.604397
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 702.729103
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 262.467487
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 1235.430695
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 20494.170037
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the old
... [cut: the output was 19548 chars; the first and last 4000 are kept] ...
 the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.215255
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.250289
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.197074
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.18132
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.109292
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.074594
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 5.17678
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 0.727863
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.229283
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.26637
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 1.452268
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.230386
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.720446
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 5.051796
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.415072
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.384907
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.869506
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 6.913372
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 6.976566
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
# duration_ms 32762.689582
```

## OldSame
<!-- verify: written by verify.mjs; sha256:0875450f0c6fe63f -->
env: cloud (local shell)
run: git diff --stat --exit-code origin/main -- tools/exam/exam.e2e.test.mjs 'tools/exam/gate*' tools/exam/bare.mjs tools/exam/bare.e2e.test.mjs tools/exam/proposer.e2e.test.mjs tools/exam/table.mjs && echo 'the old exam tests and the gate have no change' && for f in exam/exam.e2e exam/bare.e2e exam/proposer.e2e improve/cut-page improve/improve; do node tools/$f.test.mjs | grep -E '^# (tests|pass|fail) ' | paste -sd ' ' || exit 1; done
result: pass
commit: ba9ab26d88b8ee77b0cd0c037b938d1aa5a34bd6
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
<!-- verify: written by verify.mjs; sha256:32fe7e273e46c5c8 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/ba9ab26d88b8ee77b0cd0c037b938d1aa5a34bd6/check-runs (check "node 24 on ubuntu-latest (shard 1/3)")
result: pass
commit: ba9ab26d88b8ee77b0cd0c037b938d1aa5a34bd6
expect: exit 0
```
name: node 24 on ubuntu-latest (shard 1/3)
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/51947404009/job/160611499762
```

## Docs
<!-- verify: written by verify.mjs; sha256:1656ed382a55a325 -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: ba9ab26d88b8ee77b0cd0c037b938d1aa5a34bd6
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Docs
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 964.12508
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 1919.822478
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1750.981267
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 974.409032
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 891.769999
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 834.197942
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 3964.776242
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1539.927087
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 1087.837524
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 3871.550398
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 492.604397
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 702.729103
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 262.467487
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 1235.430695
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 20494.170037
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the old
... [cut: the output was 19548 chars; the first and last 4000 are kept] ...
 the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.215255
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.250289
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.197074
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.18132
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.109292
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.074594
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 5.17678
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 0.727863
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.229283
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.26637
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 1.452268
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.230386
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.720446
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 5.051796
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.415072
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.384907
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.869506
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 6.913372
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 6.976566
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
# duration_ms 32762.689582
```

## Real
<!-- verify: written by verify.mjs; sha256:bdb0f8fc3710b4a1 -->
env: cloud (accepted)
run: (none: accepted by the user)
result: accepted A1 (target missed)
commit: ba9ab26d88b8ee77b0cd0c037b938d1aa5a34bd6
expect: exit 0
```
A1: Merge เลย สอบทีหลัง
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:74119b6e5fdd6f2e -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| bytes over the text cap that start a cut round | nothing starts one | 1 byte over the cap | CutTurn | met |
| skills that get a new hidden case each month | 0 | 5 | RefreshPick, Real | not met (accepted) |
