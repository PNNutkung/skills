# Verify: rsi-cut-refresh (ADR 0048)

## CutTurn
<!-- verify: written by verify.mjs; sha256:a5075d4e8c6e6dd9 -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: b8259f3d72069fa8efa98437ee5b36b9a3ba2a6e
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with CutTurn
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 1070.851462
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 2202.002632
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1838.655894
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 945.528276
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 947.04402
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 885.652058
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 4039.097643
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1800.318469
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 1162.274313
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 4446.149409
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 608.194853
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 812.143735
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 294.398943
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 1499.448934
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 22553.488528
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the ol
... [cut: the output was 19556 chars; the first and last 4000 are kept] ...
 the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.198759
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.472049
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.187064
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.188195
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.11201
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.093194
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 3.768004
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 1.370555
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.47575
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.244545
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 1.571231
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.187986
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.252676
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 4.411455
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.419183
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.385585
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.869595
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 9.311117
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 9.52473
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
# duration_ms 37029.889949
```

## CutPick
<!-- verify: written by verify.mjs; sha256:0956ce2e1a0cdabd -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: b8259f3d72069fa8efa98437ee5b36b9a3ba2a6e
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with CutPick
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 1070.851462
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 2202.002632
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1838.655894
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 945.528276
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 947.04402
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 885.652058
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 4039.097643
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1800.318469
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 1162.274313
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 4446.149409
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 608.194853
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 812.143735
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 294.398943
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 1499.448934
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 22553.488528
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the ol
... [cut: the output was 19556 chars; the first and last 4000 are kept] ...
 the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.198759
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.472049
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.187064
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.188195
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.11201
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.093194
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 3.768004
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 1.370555
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.47575
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.244545
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 1.571231
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.187986
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.252676
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 4.411455
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.419183
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.385585
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.869595
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 9.311117
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 9.52473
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
# duration_ms 37029.889949
```

## CutMin
<!-- verify: written by verify.mjs; sha256:615afbd640852989 -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: b8259f3d72069fa8efa98437ee5b36b9a3ba2a6e
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with CutMin
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 1070.851462
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 2202.002632
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1838.655894
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 945.528276
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 947.04402
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 885.652058
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 4039.097643
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1800.318469
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 1162.274313
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 4446.149409
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 608.194853
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 812.143735
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 294.398943
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 1499.448934
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 22553.488528
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the ol
... [cut: the output was 19556 chars; the first and last 4000 are kept] ...
 the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.198759
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.472049
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.187064
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.188195
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.11201
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.093194
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 3.768004
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 1.370555
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.47575
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.244545
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 1.571231
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.187986
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.252676
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 4.411455
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.419183
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.385585
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.869595
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 9.311117
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 9.52473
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
# duration_ms 37029.889949
```

## CutCase
<!-- verify: written by verify.mjs; sha256:e629bb5681a9deda -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: b8259f3d72069fa8efa98437ee5b36b9a3ba2a6e
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with CutCase
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 1070.851462
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 2202.002632
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1838.655894
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 945.528276
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 947.04402
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 885.652058
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 4039.097643
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1800.318469
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 1162.274313
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 4446.149409
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 608.194853
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 812.143735
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 294.398943
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 1499.448934
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 22553.488528
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the ol
... [cut: the output was 19556 chars; the first and last 4000 are kept] ...
 the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.198759
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.472049
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.187064
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.188195
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.11201
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.093194
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 3.768004
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 1.370555
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.47575
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.244545
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 1.571231
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.187986
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.252676
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 4.411455
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.419183
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.385585
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.869595
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 9.311117
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 9.52473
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
# duration_ms 37029.889949
```

## CutPage
<!-- verify: written by verify.mjs; sha256:49137319a756608f -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: b8259f3d72069fa8efa98437ee5b36b9a3ba2a6e
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with CutPage
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 1070.851462
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 2202.002632
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1838.655894
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 945.528276
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 947.04402
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 885.652058
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 4039.097643
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1800.318469
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 1162.274313
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 4446.149409
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 608.194853
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 812.143735
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 294.398943
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 1499.448934
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 22553.488528
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the ol
... [cut: the output was 19556 chars; the first and last 4000 are kept] ...
 the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.198759
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.472049
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.187064
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.188195
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.11201
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.093194
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 3.768004
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 1.370555
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.47575
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.244545
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 1.571231
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.187986
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.252676
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 4.411455
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.419183
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.385585
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.869595
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 9.311117
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 9.52473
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
# duration_ms 37029.889949
```

## RefreshDue
<!-- verify: written by verify.mjs; sha256:ee0f2d2f66333f6e -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: b8259f3d72069fa8efa98437ee5b36b9a3ba2a6e
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with RefreshDue
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 1070.851462
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 2202.002632
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1838.655894
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 945.528276
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 947.04402
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 885.652058
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 4039.097643
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1800.318469
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 1162.274313
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 4446.149409
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 608.194853
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 812.143735
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 294.398943
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 1499.448934
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 22553.488528
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the ol
... [cut: the output was 19556 chars; the first and last 4000 are kept] ...
 the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.198759
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.472049
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.187064
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.188195
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.11201
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.093194
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 3.768004
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 1.370555
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.47575
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.244545
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 1.571231
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.187986
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.252676
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 4.411455
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.419183
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.385585
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.869595
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 9.311117
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 9.52473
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
# duration_ms 37029.889949
```

## RefreshPick
<!-- verify: written by verify.mjs; sha256:a3e21efb993d2ef6 -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: b8259f3d72069fa8efa98437ee5b36b9a3ba2a6e
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with RefreshPick
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 1070.851462
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 2202.002632
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1838.655894
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 945.528276
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 947.04402
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 885.652058
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 4039.097643
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1800.318469
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 1162.274313
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 4446.149409
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 608.194853
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 812.143735
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 294.398943
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 1499.448934
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 22553.488528
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the ol
... [cut: the output was 19556 chars; the first and last 4000 are kept] ...
 the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.198759
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.472049
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.187064
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.188195
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.11201
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.093194
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 3.768004
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 1.370555
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.47575
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.244545
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 1.571231
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.187986
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.252676
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 4.411455
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.419183
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.385585
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.869595
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 9.311117
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 9.52473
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
# duration_ms 37029.889949
```

## RefreshMove
<!-- verify: written by verify.mjs; sha256:bbffbb9eaf802beb -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: b8259f3d72069fa8efa98437ee5b36b9a3ba2a6e
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with RefreshMove
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 1070.851462
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 2202.002632
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1838.655894
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 945.528276
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 947.04402
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 885.652058
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 4039.097643
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1800.318469
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 1162.274313
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 4446.149409
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 608.194853
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 812.143735
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 294.398943
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 1499.448934
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 22553.488528
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the ol
... [cut: the output was 19556 chars; the first and last 4000 are kept] ...
 the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.198759
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.472049
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.187064
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.188195
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.11201
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.093194
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 3.768004
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 1.370555
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.47575
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.244545
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 1.571231
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.187986
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.252676
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 4.411455
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.419183
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.385585
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.869595
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 9.311117
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 9.52473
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
# duration_ms 37029.889949
```

## PracticeMax
<!-- verify: written by verify.mjs; sha256:2f80e168a9225fb1 -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: b8259f3d72069fa8efa98437ee5b36b9a3ba2a6e
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with PracticeMax
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 1070.851462
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 2202.002632
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1838.655894
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 945.528276
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 947.04402
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 885.652058
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 4039.097643
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1800.318469
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 1162.274313
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 4446.149409
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 608.194853
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 812.143735
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 294.398943
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 1499.448934
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 22553.488528
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the ol
... [cut: the output was 19556 chars; the first and last 4000 are kept] ...
 the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.198759
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.472049
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.187064
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.188195
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.11201
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.093194
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 3.768004
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 1.370555
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.47575
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.244545
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 1.571231
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.187986
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.252676
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 4.411455
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.419183
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.385585
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.869595
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 9.311117
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 9.52473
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
# duration_ms 37029.889949
```

## Secret
<!-- verify: written by verify.mjs; sha256:86483b6b7e617e80 -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: b8259f3d72069fa8efa98437ee5b36b9a3ba2a6e
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Secret
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 1070.851462
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 2202.002632
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1838.655894
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 945.528276
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 947.04402
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 885.652058
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 4039.097643
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1800.318469
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 1162.274313
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 4446.149409
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 608.194853
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 812.143735
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 294.398943
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 1499.448934
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 22553.488528
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the ol
... [cut: the output was 19556 chars; the first and last 4000 are kept] ...
 the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.198759
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.472049
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.187064
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.188195
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.11201
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.093194
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 3.768004
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 1.370555
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.47575
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.244545
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 1.571231
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.187986
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.252676
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 4.411455
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.419183
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.385585
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.869595
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 9.311117
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 9.52473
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
# duration_ms 37029.889949
```

## OneTurn
<!-- verify: written by verify.mjs; sha256:cdccc1027ac6116d -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: b8259f3d72069fa8efa98437ee5b36b9a3ba2a6e
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with OneTurn
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 1070.851462
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 2202.002632
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1838.655894
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 945.528276
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 947.04402
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 885.652058
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 4039.097643
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1800.318469
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 1162.274313
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 4446.149409
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 608.194853
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 812.143735
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 294.398943
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 1499.448934
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 22553.488528
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the ol
... [cut: the output was 19556 chars; the first and last 4000 are kept] ...
 the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.198759
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.472049
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.187064
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.188195
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.11201
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.093194
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 3.768004
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 1.370555
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.47575
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.244545
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 1.571231
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.187986
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.252676
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 4.411455
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.419183
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.385585
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.869595
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 9.311117
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 9.52473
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
# duration_ms 37029.889949
```

## Broken
<!-- verify: written by verify.mjs; sha256:5555417ddef494fe -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: b8259f3d72069fa8efa98437ee5b36b9a3ba2a6e
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Broken
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 1070.851462
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 2202.002632
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1838.655894
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 945.528276
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 947.04402
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 885.652058
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 4039.097643
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1800.318469
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 1162.274313
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 4446.149409
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 608.194853
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 812.143735
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 294.398943
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 1499.448934
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 22553.488528
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the ol
... [cut: the output was 19556 chars; the first and last 4000 are kept] ...
 the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.198759
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.472049
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.187064
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.188195
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.11201
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.093194
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 3.768004
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 1.370555
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.47575
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.244545
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 1.571231
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.187986
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.252676
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 4.411455
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.419183
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.385585
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.869595
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 9.311117
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 9.52473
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
# duration_ms 37029.889949
```

## OldSame
<!-- verify: written by verify.mjs; sha256:eda0b6ab0d620701 -->
env: cloud (local shell)
run: git diff --stat --exit-code origin/main -- tools/exam/exam.e2e.test.mjs 'tools/exam/gate*' tools/exam/bare.mjs tools/exam/bare.e2e.test.mjs tools/exam/proposer.e2e.test.mjs tools/exam/table.mjs && echo 'the old exam tests and the gate have no change' && for f in exam/exam.e2e exam/bare.e2e exam/proposer.e2e improve/cut-page improve/improve; do node tools/$f.test.mjs | grep -E '^# (tests|pass|fail) ' | paste -sd ' ' || exit 1; done
result: pass
commit: b8259f3d72069fa8efa98437ee5b36b9a3ba2a6e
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
<!-- verify: written by verify.mjs; sha256:854d1c1fea82c63b -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/b8259f3d72069fa8efa98437ee5b36b9a3ba2a6e/check-runs (check "node 24 on ubuntu-latest (shard 1/3)")
result: pass
commit: b8259f3d72069fa8efa98437ee5b36b9a3ba2a6e
expect: exit 0
```
name: node 24 on ubuntu-latest (shard 1/3)
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/51956033123/job/160638467780
```

## Docs
<!-- verify: written by verify.mjs; sha256:59e5554823cb3136 -->
env: cloud (local shell)
run: node --test tools/improve/turn.test.mjs tools/improve/cut.test.mjs tools/improve/cut-candidate.test.mjs tools/improve/cut-page.test.mjs tools/improve/files.test.mjs tools/exam/refresh.test.mjs tools/exam/refresh.e2e.test.mjs
result: pass
commit: b8259f3d72069fa8efa98437ee5b36b9a3ba2a6e
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Docs
shared: one run for CutTurn, CutPick, CutMin, CutCase, CutPage, RefreshDue, RefreshPick, RefreshMove, PracticeMax, Secret, OneTurn, Broken, Docs
```
TAP version 13
# Subtest: exam.mjs refresh
    # Subtest: should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
    ok 1 - should swap the new case for the oldest hidden one and write the day when the skill has 1 hidden case
      ---
      duration_ms: 1070.851462
      type: 'test'
      ...
    # Subtest: should refuse when the oldest hidden case has the name of a practice case or git does not know its age
    ok 2 - should refuse when the oldest hidden case has the name of a practice case or git does not know its age
      ---
      duration_ms: 2202.002632
      type: 'test'
      ...
    # Subtest: should move the case of the oldest commit when there are more, and move none when there is none
    ok 3 - should move the case of the oldest commit when there are more, and move none when there is none
      ---
      duration_ms: 1838.655894
      type: 'test'
      ...
    # Subtest: should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
    ok 4 - should remove the oldest practice case when the skill gets a 6th one, and touch no other skill
      ---
      duration_ms: 945.528276
      type: 'test'
      ...
    # Subtest: should keep only the solved case when a passed page of this skill names it
    ok 5 - should keep only the solved case when a passed page of this skill names it
      ---
      duration_ms: 947.04402
      type: 'test'
      ...
    # Subtest: should have more than 5 cases when each older one was solved
    ok 6 - should have more than 5 cases when each older one was solved
      ---
      duration_ms: 885.652058
      type: 'test'
      ...
    # Subtest: should change nothing when the skill, the name, the prompt or the format of the new case is wrong
    ok 7 - should change nothing when the skill, the name, the prompt or the format of the new case is wrong
      ---
      duration_ms: 4039.097643
      type: 'test'
      ...
    # Subtest: should change nothing when a folder has other changes, a text is private or the file of the days is broken
    ok 8 - should change nothing when a folder has other changes, a text is private or the file of the days is broken
      ---
      duration_ms: 1800.318469
      type: 'test'
      ...
    # Subtest: should refuse when a folder is no git repo or git never saw the prompt of a case
    ok 9 - should refuse when a folder is no git repo or git never saw the prompt of a case
      ---
      duration_ms: 1162.274313
      type: 'test'
      ...
    # Subtest: should refuse when git ignores a case at its new place or a file is there already
    ok 10 - should refuse when git ignores a case at its new place or a file is there already
      ---
      duration_ms: 4446.149409
      type: 'test'
      ...
    # Subtest: should take the copies back when a copy fails
    ok 11 - should take the copies back when a copy fails
      ---
      duration_ms: 608.194853
      type: 'test'
      ...
    # Subtest: should name no case that is still hidden when it prints the result and changes this repo
    ok 12 - should name no case that is still hidden when it prints the result and changes this repo
      ---
      duration_ms: 812.143735
      type: 'test'
      ...
    # Subtest: should say only the kind of the error when a file of a hidden case cannot be read
    ok 13 - should say only the kind of the error when a file of a hidden case cannot be read
      ---
      duration_ms: 294.398943
      type: 'test'
      ...
    # Subtest: should do 2 skills one after the other when only the days file has changes
    ok 14 - should do 2 skills one after the other when only the days file has changes
      ---
      duration_ms: 1499.448934
      type: 'test'
      ...
    1..14
ok 1 - exam.mjs refresh
  ---
  duration_ms: 22553.488528
  type: 'suite'
  ...
# Subtest: refresh.mjs
    # Subtest: should put the oldest case first and use the name when the age is the same
    ok 1 - should put the ol
... [cut: the output was 19556 chars; the first and last 4000 are kept] ...
 the text is not over the cap and only 1 round had an exam
    ok 2 - should be a problem when the text is not over the cap and only 1 round had an exam
      ---
      duration_ms: 0.198759
      type: 'test'
      ...
    # Subtest: should use the time of day when rounds of one day are compared
    ok 3 - should use the time of day when rounds of one day are compared
      ---
      duration_ms: 0.472049
      type: 'test'
      ...
    # Subtest: should name the largest skill when no text had a cut round
    ok 4 - should name the largest skill when no text had a cut round
      ---
      duration_ms: 0.187064
      type: 'test'
      ...
    # Subtest: should go to the next skill when the text of today had a cut round
    ok 5 - should go to the next skill when the text of today had a cut round
      ---
      duration_ms: 0.188195
      type: 'test'
      ...
    # Subtest: should be a problem again when no skill is left, and leave out a skill with no case
    ok 6 - should be a problem again when no skill is left, and leave out a skill with no case
      ---
      duration_ms: 0.11201
      type: 'test'
      ...
    # Subtest: should round the largest size down when 95% is not a whole number
    ok 7 - should round the largest size down when 95% is not a whole number
      ---
      duration_ms: 0.093194
      type: 'test'
      ...
    1..7
ok 10 - the turn of a cut
  ---
  duration_ms: 3.768004
  type: 'suite'
  ...
# Subtest: the turn of a refresh
    # Subtest: should come before a cut and a problem when the month has no refresh
    ok 1 - should come before a cut and a problem when the month has no refresh
      ---
      duration_ms: 1.370555
      type: 'test'
      ...
    # Subtest: should not be a refresh when 5 skills had one in this month
    ok 2 - should not be a refresh when 5 skills had one in this month
      ---
      duration_ms: 0.47575
      type: 'test'
      ...
    # Subtest: should follow the month in UTC when the day changes
    ok 3 - should follow the month in UTC when the day changes
      ---
      duration_ms: 0.244545
      type: 'test'
      ...
    # Subtest: should name 5 skills with the oldest refresh first when more are open
    ok 4 - should name 5 skills with the oldest refresh first when more are open
      ---
      duration_ms: 1.571231
      type: 'test'
      ...
    # Subtest: should not count a finding that needs no work when it sorts the skills
    ok 5 - should not count a finding that needs no work when it sorts the skills
      ---
      duration_ms: 0.187986
      type: 'test'
      ...
    # Subtest: should list each problem one time with its newest text when a skill has many signals and 2 cut pages
    ok 6 - should list each problem one time with its newest text when a skill has many signals and 2 cut pages
      ---
      duration_ms: 0.252676
      type: 'test'
      ...
    1..6
ok 11 - the turn of a refresh
  ---
  duration_ms: 4.411455
  type: 'suite'
  ...
# Subtest: the rules with no case
    # Subtest: should give the same rules when they are written to a page and read again
    ok 1 - should give the same rules when they are written to a page and read again
      ---
      duration_ms: 0.419183
      type: 'test'
      ...
    # Subtest: should refuse the list when it is empty, too long or has a long line
    ok 2 - should refuse the list when it is empty, too long or has a long line
      ---
      duration_ms: 0.385585
      type: 'test'
      ...
    1..2
ok 12 - the rules with no case
  ---
  duration_ms: 0.869595
  type: 'suite'
  ...
# Subtest: any input
    # Subtest: should name exactly one kind of turn when the state is random
    ok 1 - should name exactly one kind of turn when the state is random
      ---
      duration_ms: 9.311117
      type: 'test'
      ...
    1..1
ok 13 - any input
  ---
  duration_ms: 9.52473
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
# duration_ms 37029.889949
```

## Real
<!-- verify: written by verify.mjs; sha256:cdcce6b8dea77044 -->
env: cloud (accepted)
run: (none: accepted by the user)
result: accepted A1 (target missed)
commit: b8259f3d72069fa8efa98437ee5b36b9a3ba2a6e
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
