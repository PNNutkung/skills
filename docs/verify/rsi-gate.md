# Verify: rsi-gate (ADR 0036)

## NewCase
<!-- verify: written by verify.mjs; sha256:1b7b34b82925b10e -->
env: cloud (local shell)
run: node --test tools/exam/verdict.test.mjs tools/exam/gate.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with NewCase
```
TAP version 13
# Subtest: gate commands of a round
    # Subtest: should give a pass and one comment with totals only when an add goes through the whole round
    ok 1 - should give a pass and one comment with totals only when an add goes through the whole round
      ---
      duration_ms: 29251.422116
      type: 'test'
      ...
    # Subtest: should post nothing when the pull request is not the one of the exam
    ok 2 - should post nothing when the pull request is not the one of the exam
      ---
      duration_ms: 28877.205781
      type: 'test'
      ...
    # Subtest: should keep the round open when GitHub refuses the comment, and post it when the command runs again
    ok 3 - should keep the round open when GitHub refuses the comment, and post it when the command runs again
      ---
      duration_ms: 26095.390637
      type: 'test'
      ...
    # Subtest: should pass a cut and show its case in the comment when the scores stay the same
    ok 4 - should pass a cut and show its case in the comment when the scores stay the same
      ---
      duration_ms: 26324.268555
      type: 'test'
      ...
    # Subtest: should refuse a candidate when its practice or its hidden score is lower
    ok 5 - should refuse a candidate when its practice or its hidden score is lower
      ---
      duration_ms: 31187.18884
      type: 'test'
      ...
    # Subtest: should run main one time for the one skill when its text is not the one of the baseline
    ok 6 - should run main one time for the one skill when its text is not the one of the baseline
      ---
      duration_ms: 25650.357892
      type: 'test'
      ...
    # Subtest: should refuse a candidate when main changed the same skill after its branch started
    ok 7 - should refuse a candidate when main changed the same skill after its branch started
      ---
      duration_ms: 19306.111763
      type: 'test'
      ...
    # Subtest: should run main again when the model is not the one of the baseline or the skill has no baseline row
    ok 8 - should run main again when the model is not the one of the baseline or the skill has no baseline row
      ---
      duration_ms: 23931.075382
      type: 'test'
      ...
    # Subtest: should refuse with no model call when the cases are newer than the baseline row or main has no such skill
    ok 9 - should refuse with no model call when the cases are newer than the baseline row or main has no such skill
      ---
      duration_ms: 16030.33244
      type: 'test'
      ...
    # Subtest: should refuse with no model call when a change has a file that the exam cannot see
    ok 10 - should refuse with no model call when a change has a file that the exam cannot see
      ---
      duration_ms: 33895.477036
      type: 'test'
      ...
    # Subtest: should refuse with no model call when a change has too many lines or the round has too many candidates
    ok 11 - should refuse with no model call when a change has too many lines or the round has too many candidates
      ---
      duration_ms: 27216.407637
      type: 'test'
      ...
    # Subtest: should refuse the next exam when it can cost more than the round has left
    ok 12 - should refuse the next exam when it can cost more than the round has left
      ---
      duration_ms: 34173.152486
      type: 'test'
      ...
    # Subtest: should exit 2 and call nothing when the command line is wrong
    ok 13 - should exit 2 and call nothing when the command line is wrong
      ---
      duration_ms: 14618.49251
      type: 'test'
      ...
    1..13
ok 1 - gate commands of a round
  ---
  duration_ms: 34365.894658
  type: 'suite'
  ...
# Subtest: verdict of a change
    # Subtest: should pass as add when a case that main fails now passes
    ok 1 - should pass as add when a case that main fails now passes
      ---
      duration_ms: 1.926157
      type: 'test'
      ...
    # Subtest: should refuse when another score falls while the new case passes
    ok 2 - should refuse when anoth
... [cut: the output was 11214 chars; the first and last 4000 are kept] ...
g, or the manifest changes more than its version
    ok 6 - should refuse when the SKILL.md is new, deleted or missing, or the manifest changes more than its version
      ---
      duration_ms: 0.147079
      type: 'test'
      ...
    # Subtest: should pass a change over the cap when it makes the text smaller
    ok 7 - should pass a change over the cap when it makes the text smaller
      ---
      duration_ms: 0.062983
      type: 'test'
      ...
    # Subtest: should refuse a change over the cap when it does not make the text smaller
    ok 8 - should refuse a change over the cap when it does not make the text smaller
      ---
      duration_ms: 0.057965
      type: 'test'
      ...
    # Subtest: should never make the cap higher when the sizes of merged changes are random
    ok 9 - should never make the cap higher when the sizes of merged changes are random
      ---
      duration_ms: 5.236108
      type: 'test'
      ...
    1..9
ok 3 - limits of a loop change
  ---
  duration_ms: 6.644914
  type: 'suite'
  ...
# Subtest: replay of 10 real exam tables
    # Subtest: should refuse 5 of 5 damaged skills even when they are shorter and name a case
    ok 1 - should refuse 5 of 5 damaged skills even when they are shorter and name a case
      ---
      duration_ms: 0.329148
      type: 'test'
      ...
    # Subtest: should refuse 5 of 5 copies with no gain when the text is not shorter
    ok 2 - should refuse 5 of 5 copies with no gain when the text is not shorter
      ---
      duration_ms: 0.140837
      type: 'test'
      ...
    # Subtest: should refuse the copies when they are shorter but name no case
    ok 3 - should refuse the copies when they are shorter but name no case
      ---
      duration_ms: 0.11548
      type: 'test'
      ...
    1..3
ok 4 - replay of 10 real exam tables
  ---
  duration_ms: 0.672609
  type: 'suite'
  ...
# Subtest: result comment
    # Subtest: should show the scores in a table and give the same data back when it is read
    ok 1 - should show the scores in a table and give the same data back when it is read
      ---
      duration_ms: 0.895504
      type: 'test'
      ...
    # Subtest: should read a comment of the owner when it has Windows line ends
    ok 2 - should read a comment of the owner when it has Windows line ends
      ---
      duration_ms: 0.227786
      type: 'test'
      ...
    # Subtest: should read a result when it cost nothing and its scores are rounded
    ok 3 - should read a result when it cost nothing and its scores are rounded
      ---
      duration_ms: 0.154289
      type: 'test'
      ...
    # Subtest: should give no result when the sender, the commit or the table is wrong
    ok 4 - should give no result when the sender, the commit or the table is wrong
      ---
      duration_ms: 0.962854
      type: 'test'
      ...
    # Subtest: should never throw or pass when the data of a comment is random
    ok 5 - should never throw or pass when the data of a comment is random
      ---
      duration_ms: 11.18448
      type: 'test'
      ...
    # Subtest: should take the oldest whole result when a commit has more than one
    ok 6 - should take the oldest whole result when a commit has more than one
      ---
      duration_ms: 15.35741
      type: 'test'
      ...
    # Subtest: should tell that a result was edited when any result of the commit changed later
    ok 7 - should tell that a result was edited when any result of the commit changed later
      ---
      duration_ms: 0.299449
      type: 'test'
      ...
    # Subtest: should pass over a partial or older result when a whole one of the commit follows
    ok 8 - should pass over a partial or older result when a whole one of the commit follows
      ---
      duration_ms: 0.209177
      type: 'test'
      ...
    1..8
ok 5 - result comment
  ---
  duration_ms: 29.552647
  type: 'suite'
  ...
1..5
# tests 42
# suites 5
# pass 42
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 39508.86386
```

## CutPass
<!-- verify: written by verify.mjs; sha256:104c72446c622062 -->
env: cloud (local shell)
run: node --test tools/exam/verdict.test.mjs tools/exam/change.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with CutPass
```
TAP version 13
# Subtest: commits of a change
    # Subtest: should fetch main and a pushed commit when they are only on the remote
    ok 1 - should fetch main and a pushed commit when they are only on the remote
      ---
      duration_ms: 806.081315
      type: 'test'
      ...
    1..1
ok 1 - commits of a change
  ---
  duration_ms: 806.936958
  type: 'suite'
  ...
# Subtest: text size and hashes
    # Subtest: should count only the .md text of skills and rules when it measures a commit
    ok 1 - should count only the .md text of skills and rules when it measures a commit
      ---
      duration_ms: 779.704777
      type: 'test'
      ...
    # Subtest: should give the hash of the files of the skill and its linked rule when it reads a commit
    ok 2 - should give the hash of the files of the skill and its linked rule when it reads a commit
      ---
      duration_ms: 690.343099
      type: 'test'
      ...
    1..2
ok 2 - text size and hashes
  ---
  duration_ms: 779.91838
  type: 'suite'
  ...
# Subtest: files of a change
    # Subtest: should give each file with its state and line counts when a commit adds, edits, deletes and moves files
    ok 1 - should give each file with its state and line counts when a commit adds, edits, deletes and moves files
      ---
      duration_ms: 4707.922015
      type: 'test'
      ...
    # Subtest: should tell a change of only the version from any other edit when the plugin file changes
    ok 2 - should tell a change of only the version from any other edit when the plugin file changes
      ---
      duration_ms: 4249.2162
      type: 'test'
      ...
    # Subtest: should throw a usage error when the commit has no common commit with main
    ok 3 - should throw a usage error when the commit has no common commit with main
      ---
      duration_ms: 745.064879
      type: 'test'
      ...
    # Subtest: should tell a judged path from another one when it matches the patterns
    ok 4 - should tell a judged path from another one when it matches the patterns
      ---
      duration_ms: 620.573833
      type: 'test'
      ...
    1..4
ok 3 - files of a change
  ---
  duration_ms: 4708.354747
  type: 'suite'
  ...
# Subtest: a loop change
    # Subtest: should give the size and both hashes when a branch makes one skill shorter
    ok 1 - should give the size and both hashes when a branch makes one skill shorter
      ---
      duration_ms: 14269.166634
      type: 'test'
      ...
    # Subtest: should not call a text smaller when it is longer or has the same size
    ok 2 - should not call a text smaller when it is longer or has the same size
      ---
      duration_ms: 12531.548162
      type: 'test'
      ...
    # Subtest: should not take a cut case when its name is no case of main
    ok 3 - should not take a cut case when its name is no case of main
      ---
      duration_ms: 10220.439204
      type: 'test'
      ...
    # Subtest: should give no hashes when the change edits no skill or more than one
    ok 4 - should give no hashes when the change edits no skill or more than one
      ---
      duration_ms: 5566.27453
      type: 'test'
      ...
    # Subtest: should be stale when main changed the text, another file of the skill or its rule, or deleted the skill
    ok 5 - should be stale when main changed the text, another file of the skill or its rule, or deleted the skill
      ---
      duration_ms: 4768.768851
      type: 'test'
      ...
    1..5
ok 4 - a loop change
  ---
  duration_ms: 14269.890209
  type: 'suite'
  ...
# Subtest: the cap of today
    # Subtest: should be the size after the smallest merged cut, or the setting when no loop change made the text smaller
    ok 1 - should be the size after the smallest merged cut, or the setting when no loop change made the text smaller
      ---
      duration_ms: 2385.643724
      type: 'test'
      ...
    # Subtest: should forget the cuts from before the last edit of the cap, also when a merge commit brought it
  
... [cut: the output was 12898 chars; the first and last 4000 are kept] ...
r the manifest changes more than its version
    ok 6 - should refuse when the SKILL.md is new, deleted or missing, or the manifest changes more than its version
      ---
      duration_ms: 0.172546
      type: 'test'
      ...
    # Subtest: should pass a change over the cap when it makes the text smaller
    ok 7 - should pass a change over the cap when it makes the text smaller
      ---
      duration_ms: 0.062222
      type: 'test'
      ...
    # Subtest: should refuse a change over the cap when it does not make the text smaller
    ok 8 - should refuse a change over the cap when it does not make the text smaller
      ---
      duration_ms: 0.047638
      type: 'test'
      ...
    # Subtest: should never make the cap higher when the sizes of merged changes are random
    ok 9 - should never make the cap higher when the sizes of merged changes are random
      ---
      duration_ms: 2.808068
      type: 'test'
      ...
    1..9
ok 8 - limits of a loop change
  ---
  duration_ms: 5.020595
  type: 'suite'
  ...
# Subtest: replay of 10 real exam tables
    # Subtest: should refuse 5 of 5 damaged skills even when they are shorter and name a case
    ok 1 - should refuse 5 of 5 damaged skills even when they are shorter and name a case
      ---
      duration_ms: 0.372853
      type: 'test'
      ...
    # Subtest: should refuse 5 of 5 copies with no gain when the text is not shorter
    ok 2 - should refuse 5 of 5 copies with no gain when the text is not shorter
      ---
      duration_ms: 0.152038
      type: 'test'
      ...
    # Subtest: should refuse the copies when they are shorter but name no case
    ok 3 - should refuse the copies when they are shorter but name no case
      ---
      duration_ms: 0.104212
      type: 'test'
      ...
    1..3
ok 9 - replay of 10 real exam tables
  ---
  duration_ms: 0.708776
  type: 'suite'
  ...
# Subtest: result comment
    # Subtest: should show the scores in a table and give the same data back when it is read
    ok 1 - should show the scores in a table and give the same data back when it is read
      ---
      duration_ms: 1.005694
      type: 'test'
      ...
    # Subtest: should read a comment of the owner when it has Windows line ends
    ok 2 - should read a comment of the owner when it has Windows line ends
      ---
      duration_ms: 0.151793
      type: 'test'
      ...
    # Subtest: should read a result when it cost nothing and its scores are rounded
    ok 3 - should read a result when it cost nothing and its scores are rounded
      ---
      duration_ms: 0.199839
      type: 'test'
      ...
    # Subtest: should give no result when the sender, the commit or the table is wrong
    ok 4 - should give no result when the sender, the commit or the table is wrong
      ---
      duration_ms: 1.214101
      type: 'test'
      ...
    # Subtest: should never throw or pass when the data of a comment is random
    ok 5 - should never throw or pass when the data of a comment is random
      ---
      duration_ms: 8.590507
      type: 'test'
      ...
    # Subtest: should take the oldest whole result when a commit has more than one
    ok 6 - should take the oldest whole result when a commit has more than one
      ---
      duration_ms: 23.156701
      type: 'test'
      ...
    # Subtest: should tell that a result was edited when any result of the commit changed later
    ok 7 - should tell that a result was edited when any result of the commit changed later
      ---
      duration_ms: 0.31728
      type: 'test'
      ...
    # Subtest: should pass over a partial or older result when a whole one of the commit follows
    ok 8 - should pass over a partial or older result when a whole one of the commit follows
      ---
      duration_ms: 0.17724
      type: 'test'
      ...
    1..8
ok 10 - result comment
  ---
  duration_ms: 35.036449
  type: 'suite'
  ...
1..10
# tests 47
# suites 10
# pass 47
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 26352.995354
```

## OneBase
<!-- verify: written by verify.mjs; sha256:99a90da5212fc6a7 -->
env: cloud (local shell)
run: node --test tools/exam/exam.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with OneBase
```
TAP version 13
# Subtest: exam commands
    # Subtest: one whole exam
        # Subtest: should mark the branch in the git config when the exam is opened
        ok 1 - should mark the branch in the git config when the exam is opened
          ---
          duration_ms: 12015.16873
          type: 'test'
          ...
        # Subtest: should pass the check when each skill has its cases
        ok 2 - should pass the check when each skill has its cases
          ---
          duration_ms: 11851.179863
          type: 'test'
          ...
        # Subtest: should count the practice cases of each skill when the check has no hidden folder
        ok 3 - should count the practice cases of each skill when the check has no hidden folder
          ---
          duration_ms: 3691.052896
          type: 'test'
          ...
        # Subtest: should use the repo of the current folder when git variables name another one
        ok 4 - should use the repo of the current folder when git variables name another one
          ---
          duration_ms: 3674.922753
          type: 'test'
          ...
        # Subtest: should run nothing when another program imports the file
        ok 5 - should run nothing when another program imports the file
          ---
          duration_ms: 3328.139373
          type: 'test'
          ...
        # Subtest: should score every skill for the commit when all cases ran
        ok 6 - should score every skill for the commit when all cases ran
          ---
          duration_ms: 11569.246234
          type: 'test'
          ...
        # Subtest: should ask each case one time with the fixed settings when no case is unstable
        ok 7 - should ask each case one time with the fixed settings when no case is unstable
          ---
          duration_ms: 11569.087133
          type: 'test'
          ...
        # Subtest: should record the model and the Claude Code version when a table is written
        ok 8 - should record the model and the Claude Code version when a table is written
          ---
          duration_ms: 11568.915356
          type: 'test'
          ...
        # Subtest: should print no hidden case name and no hidden prompt when any command runs
        ok 9 - should print no hidden case name and no hidden prompt when any command runs
          ---
          duration_ms: 11568.828013
          type: 'test'
          ...
        # Subtest: should commit the raw output to the hidden repo when a run is saved
        ok 10 - should commit the raw output to the hidden repo when a run is saved
          ---
          duration_ms: 11568.758841
          type: 'test'
          ...
        # Subtest: should write the commit, the hashes and the scores when a saved run becomes the baseline
        ok 11 - should write the commit, the hashes and the scores when a saved run becomes the baseline
          ---
          duration_ms: 11568.706654
          type: 'test'
          ...
        # Subtest: should refuse the baseline when the run is not saved yet
        ok 12 - should refuse the baseline when the run is not saved yet
          ---
          duration_ms: 11568.67373
          type: 'test'
          ...
        # Subtest: should refuse the baseline and keep the old one when the run used a damage
        ok 13 - should refuse the baseline and keep the old one when the run used a damage
          ---
          duration_ms: 11568.648704
          type: 'test'
          ...
        # Subtest: should say same for every skill when an unchanged copy is compared
        ok 14 - should say same for every skill when an unchanged copy is compared
          ---
          duration_ms: 11568.624628
          type: 'test'
          ...
        # Subtest: should say lower for the skill when its text is damaged
        ok 15 - should say lower for the skill when its text is damaged
          ---
          duration_ms: 11568.590334
          type: 'test'
          ...
        # Subtest: should name the damage 
... [cut: the output was 16384 chars; the first and last 4000 are kept] ...
e hidden repo refuses the commit
          ---
          duration_ms: 7929.639747
          type: 'test'
          ...
        # Subtest: should name no hidden case when one of them is broken
        ok 14 - should name no hidden case when one of them is broken
          ---
          duration_ms: 1758.586612
          type: 'test'
          ...
        # Subtest: should tell only the kind of the error when the cases cannot be read
        ok 15 - should tell only the kind of the error when the cases cannot be read
          ---
          duration_ms: 1493.577114
          type: 'test'
          ...
        # Subtest: should start again when the saved state cannot be read
        ok 16 - should start again when the saved state cannot be read
          ---
          duration_ms: 4841.929468
          type: 'test'
          ...
        # Subtest: should stop the program that it started and release the lock when it gets a stop signal
        ok 17 - should stop the program that it started and release the lock when it gets a stop signal
          ---
          duration_ms: 4853.720187
          type: 'test'
          ...
        # Subtest: should refuse the baseline when the run has only one skill
        ok 18 - should refuse the baseline when the run has only one skill
          ---
          duration_ms: 6794.907539
          type: 'test'
          ...
        # Subtest: should renew only the row of one skill when a run of that skill becomes the baseline
        ok 19 - should renew only the row of one skill when a run of that skill becomes the baseline
          ---
          duration_ms: 8101.36617
          type: 'test'
          ...
        # Subtest: should keep the old baseline when the run of one skill is damaged, not saved or of another model
        ok 20 - should keep the old baseline when the run of one skill is damaged, not saved or of another model
          ---
          duration_ms: 9701.72562
          type: 'test'
          ...
        # Subtest: should add a row when the skill of the run is not in the baseline yet
        ok 21 - should add a row when the skill of the run is not in the baseline yet
          ---
          duration_ms: 7637.904994
          type: 'test'
          ...
        # Subtest: should run no hidden case when only the practice cases are asked for, and do only the hidden ones later
        ok 22 - should run no hidden case when only the practice cases are asked for, and do only the hidden ones later
          ---
          duration_ms: 5587.288221
          type: 'test'
          ...
        # Subtest: should refuse a practice exam when the flag has another value or the hidden cases cannot be read
        ok 23 - should refuse a practice exam when the flag has another value or the hidden cases cannot be read
          ---
          duration_ms: 2975.079779
          type: 'test'
          ...
        # Subtest: should report the cost as unknown when the program ends with no result
        ok 24 - should report the cost as unknown when the program ends with no result
          ---
          duration_ms: 2285.337496
          type: 'test'
          ...
        # Subtest: should exit 2 when the command, a flag, the commit or a setting is wrong
        ok 25 - should exit 2 when the command, a flag, the commit or a setting is wrong
          ---
          duration_ms: 6733.389591
          type: 'test'
          ...
        # Subtest: should read the skills of the named commit when the work tree has other text
        ok 26 - should read the skills of the named commit when the work tree has other text
          ---
          duration_ms: 2643.881342
          type: 'test'
          ...
        1..26
    ok 6 - commands that refuse
      ---
      duration_ms: 12560.766365
      type: 'suite'
      ...
    1..6
ok 1 - exam commands
  ---
  duration_ms: 12561.261454
  type: 'suite'
  ...
1..1
# tests 57
# suites 7
# pass 57
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 16047.669842
```

## OldText
<!-- verify: written by verify.mjs; sha256:558627f220f18c88 -->
env: cloud (local shell)
run: node --test tools/exam/table.test.mjs tools/exam/change.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with OldText
```
TAP version 13
# Subtest: commits of a change
    # Subtest: should fetch main and a pushed commit when they are only on the remote
    ok 1 - should fetch main and a pushed commit when they are only on the remote
      ---
      duration_ms: 728.657195
      type: 'test'
      ...
    1..1
ok 1 - commits of a change
  ---
  duration_ms: 729.721954
  type: 'suite'
  ...
# Subtest: text size and hashes
    # Subtest: should count only the .md text of skills and rules when it measures a commit
    ok 1 - should count only the .md text of skills and rules when it measures a commit
      ---
      duration_ms: 662.896754
      type: 'test'
      ...
    # Subtest: should give the hash of the files of the skill and its linked rule when it reads a commit
    ok 2 - should give the hash of the files of the skill and its linked rule when it reads a commit
      ---
      duration_ms: 574.216155
      type: 'test'
      ...
    1..2
ok 2 - text size and hashes
  ---
  duration_ms: 663.067809
  type: 'suite'
  ...
# Subtest: files of a change
    # Subtest: should give each file with its state and line counts when a commit adds, edits, deletes and moves files
    ok 1 - should give each file with its state and line counts when a commit adds, edits, deletes and moves files
      ---
      duration_ms: 4808.000323
      type: 'test'
      ...
    # Subtest: should tell a change of only the version from any other edit when the plugin file changes
    ok 2 - should tell a change of only the version from any other edit when the plugin file changes
      ---
      duration_ms: 4358.322241
      type: 'test'
      ...
    # Subtest: should throw a usage error when the commit has no common commit with main
    ok 3 - should throw a usage error when the commit has no common commit with main
      ---
      duration_ms: 793.331298
      type: 'test'
      ...
    # Subtest: should tell a judged path from another one when it matches the patterns
    ok 4 - should tell a judged path from another one when it matches the patterns
      ---
      duration_ms: 665.053287
      type: 'test'
      ...
    1..4
ok 3 - files of a change
  ---
  duration_ms: 4808.41269
  type: 'suite'
  ...
# Subtest: a loop change
    # Subtest: should give the size and both hashes when a branch makes one skill shorter
    ok 1 - should give the size and both hashes when a branch makes one skill shorter
      ---
      duration_ms: 14078.924971
      type: 'test'
      ...
    # Subtest: should not call a text smaller when it is longer or has the same size
    ok 2 - should not call a text smaller when it is longer or has the same size
      ---
      duration_ms: 12345.699437
      type: 'test'
      ...
    # Subtest: should not take a cut case when its name is no case of main
    ok 3 - should not take a cut case when its name is no case of main
      ---
      duration_ms: 9949.701792
      type: 'test'
      ...
    # Subtest: should give no hashes when the change edits no skill or more than one
    ok 4 - should give no hashes when the change edits no skill or more than one
      ---
      duration_ms: 5438.148094
      type: 'test'
      ...
    # Subtest: should be stale when main changed the text, another file of the skill or its rule, or deleted the skill
    ok 5 - should be stale when main changed the text, another file of the skill or its rule, or deleted the skill
      ---
      duration_ms: 4619.225954
      type: 'test'
      ...
    1..5
ok 4 - a loop change
  ---
  duration_ms: 14079.652997
  type: 'suite'
  ...
# Subtest: the cap of today
    # Subtest: should be the size after the smallest merged cut, or the setting when no loop change made the text smaller
    ok 1 - should be the size after the smallest merged cut, or the setting when no loop change made the text smaller
      ---
      duration_ms: 2367.779163
      type: 'test'
      ...
    # Subtest: should forget the cuts from before the last edit of the cap, also when a merge commit brought it

... [cut: the output was 15395 chars; the first and last 4000 are kept] ...
ide only when both sides ask for it
      ---
      duration_ms: 1.305139
      type: 'test'
      ...
    # Subtest: should refuse a practice table when the whole exam is compared
    ok 3 - should refuse a practice table when the whole exam is compared
      ---
      duration_ms: 0.143319
      type: 'test'
      ...
    # Subtest: should say lower when the practice or the hidden score fell by more than the noise
    ok 4 - should say lower when the practice or the hidden score fell by more than the noise
      ---
      duration_ms: 0.360507
      type: 'test'
      ...
    # Subtest: should say higher when the practice score rose by more than the noise
    ok 5 - should say higher when the practice score rose by more than the noise
      ---
      duration_ms: 0.168729
      type: 'test'
      ...
    # Subtest: should say same when the change is exactly the noise
    ok 6 - should say same when the change is exactly the noise
      ---
      duration_ms: 0.157041
      type: 'test'
      ...
    # Subtest: should say same when one run of a stable case fails
    ok 7 - should say same when one run of a stable case fails
      ---
      duration_ms: 0.179516
      type: 'test'
      ...
    # Subtest: should say lower when half of the runs of one case are only partly right
    ok 8 - should say lower when half of the runs of one case are only partly right
      ---
      duration_ms: 0.20592
      type: 'test'
      ...
    # Subtest: should refuse the compare when the cases changed after the baseline
    ok 9 - should refuse the compare when the cases changed after the baseline
      ---
      duration_ms: 0.145272
      type: 'test'
      ...
    # Subtest: should use the noise of the baseline when the new table has more noise
    ok 10 - should use the noise of the baseline when the new table has more noise
      ---
      duration_ms: 0.070175
      type: 'test'
      ...
    # Subtest: should say lower and list the case when a case that always passed now passes 1 of 3 or less
    ok 11 - should say lower and list the case when a case that always passed now passes 1 of 3 or less
      ---
      duration_ms: 0.115296
      type: 'test'
      ...
    # Subtest: should not list a case when it still passes half of its runs or did not always pass before
    ok 12 - should not list a case when it still passes half of its runs or did not always pass before
      ---
      duration_ms: 0.066057
      type: 'test'
      ...
    # Subtest: should refuse the compare when the models or the minor versions differ
    ok 13 - should refuse the compare when the models or the minor versions differ
      ---
      duration_ms: 0.270848
      type: 'test'
      ...
    # Subtest: should compare when only the patch version differs
    ok 14 - should compare when only the patch version differs
      ---
      duration_ms: 0.994687
      type: 'test'
      ...
    # Subtest: should refuse the compare when either table is not complete
    ok 15 - should refuse the compare when either table is not complete
      ---
      duration_ms: 0.237955
      type: 'test'
      ...
    # Subtest: should refuse the compare and name the skill when the baseline does not have it
    ok 16 - should refuse the compare and name the skill when the baseline does not have it
      ---
      duration_ms: 0.10916
      type: 'test'
      ...
    # Subtest: should leave a skill out when only the baseline has it
    ok 17 - should leave a skill out when only the baseline has it
      ---
      duration_ms: 0.36017
      type: 'test'
      ...
    # Subtest: should always say same when a random table is compared with itself
    ok 18 - should always say same when a random table is compared with itself
      ---
      duration_ms: 34.732994
      type: 'test'
      ...
    1..18
ok 10 - comparing two tables
  ---
  duration_ms: 54.085207
  type: 'suite'
  ...
1..10
# tests 58
# suites 10
# pass 58
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 25886.073351
```

## Unseen
<!-- verify: written by verify.mjs; sha256:64227c41ddc2c7df -->
env: cloud (local shell)
run: node --test tools/exam/verdict.test.mjs tools/exam/change.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Unseen
```
TAP version 13
# Subtest: commits of a change
    # Subtest: should fetch main and a pushed commit when they are only on the remote
    ok 1 - should fetch main and a pushed commit when they are only on the remote
      ---
      duration_ms: 745.395664
      type: 'test'
      ...
    1..1
ok 1 - commits of a change
  ---
  duration_ms: 746.238771
  type: 'suite'
  ...
# Subtest: text size and hashes
    # Subtest: should count only the .md text of skills and rules when it measures a commit
    ok 1 - should count only the .md text of skills and rules when it measures a commit
      ---
      duration_ms: 658.968008
      type: 'test'
      ...
    # Subtest: should give the hash of the files of the skill and its linked rule when it reads a commit
    ok 2 - should give the hash of the files of the skill and its linked rule when it reads a commit
      ---
      duration_ms: 570.047005
      type: 'test'
      ...
    1..2
ok 2 - text size and hashes
  ---
  duration_ms: 659.185336
  type: 'suite'
  ...
# Subtest: files of a change
    # Subtest: should give each file with its state and line counts when a commit adds, edits, deletes and moves files
    ok 1 - should give each file with its state and line counts when a commit adds, edits, deletes and moves files
      ---
      duration_ms: 3926.331188
      type: 'test'
      ...
    # Subtest: should tell a change of only the version from any other edit when the plugin file changes
    ok 2 - should tell a change of only the version from any other edit when the plugin file changes
      ---
      duration_ms: 3584.752083
      type: 'test'
      ...
    # Subtest: should throw a usage error when the commit has no common commit with main
    ok 3 - should throw a usage error when the commit has no common commit with main
      ---
      duration_ms: 667.071736
      type: 'test'
      ...
    # Subtest: should tell a judged path from another one when it matches the patterns
    ok 4 - should tell a judged path from another one when it matches the patterns
      ---
      duration_ms: 536.257848
      type: 'test'
      ...
    1..4
ok 3 - files of a change
  ---
  duration_ms: 3926.77219
  type: 'suite'
  ...
# Subtest: a loop change
    # Subtest: should give the size and both hashes when a branch makes one skill shorter
    ok 1 - should give the size and both hashes when a branch makes one skill shorter
      ---
      duration_ms: 13778.966151
      type: 'test'
      ...
    # Subtest: should not call a text smaller when it is longer or has the same size
    ok 2 - should not call a text smaller when it is longer or has the same size
      ---
      duration_ms: 12300.231718
      type: 'test'
      ...
    # Subtest: should not take a cut case when its name is no case of main
    ok 3 - should not take a cut case when its name is no case of main
      ---
      duration_ms: 10260.112582
      type: 'test'
      ...
    # Subtest: should give no hashes when the change edits no skill or more than one
    ok 4 - should give no hashes when the change edits no skill or more than one
      ---
      duration_ms: 5474.73255
      type: 'test'
      ...
    # Subtest: should be stale when main changed the text, another file of the skill or its rule, or deleted the skill
    ok 5 - should be stale when main changed the text, another file of the skill or its rule, or deleted the skill
      ---
      duration_ms: 4518.428323
      type: 'test'
      ...
    1..5
ok 4 - a loop change
  ---
  duration_ms: 13779.484308
  type: 'suite'
  ...
# Subtest: the cap of today
    # Subtest: should be the size after the smallest merged cut, or the setting when no loop change made the text smaller
    ok 1 - should be the size after the smallest merged cut, or the setting when no loop change made the text smaller
      ---
      duration_ms: 2151.529202
      type: 'test'
      ...
    # Subtest: should forget the cuts from before the last edit of the cap, also when a merge commit brought it

... [cut: the output was 12902 chars; the first and last 4000 are kept] ...
 the manifest changes more than its version
    ok 6 - should refuse when the SKILL.md is new, deleted or missing, or the manifest changes more than its version
      ---
      duration_ms: 0.285017
      type: 'test'
      ...
    # Subtest: should pass a change over the cap when it makes the text smaller
    ok 7 - should pass a change over the cap when it makes the text smaller
      ---
      duration_ms: 0.118321
      type: 'test'
      ...
    # Subtest: should refuse a change over the cap when it does not make the text smaller
    ok 8 - should refuse a change over the cap when it does not make the text smaller
      ---
      duration_ms: 0.137711
      type: 'test'
      ...
    # Subtest: should never make the cap higher when the sizes of merged changes are random
    ok 9 - should never make the cap higher when the sizes of merged changes are random
      ---
      duration_ms: 2.204345
      type: 'test'
      ...
    1..9
ok 8 - limits of a loop change
  ---
  duration_ms: 4.913047
  type: 'suite'
  ...
# Subtest: replay of 10 real exam tables
    # Subtest: should refuse 5 of 5 damaged skills even when they are shorter and name a case
    ok 1 - should refuse 5 of 5 damaged skills even when they are shorter and name a case
      ---
      duration_ms: 0.454895
      type: 'test'
      ...
    # Subtest: should refuse 5 of 5 copies with no gain when the text is not shorter
    ok 2 - should refuse 5 of 5 copies with no gain when the text is not shorter
      ---
      duration_ms: 2.89004
      type: 'test'
      ...
    # Subtest: should refuse the copies when they are shorter but name no case
    ok 3 - should refuse the copies when they are shorter but name no case
      ---
      duration_ms: 0.222417
      type: 'test'
      ...
    1..3
ok 9 - replay of 10 real exam tables
  ---
  duration_ms: 3.758051
  type: 'suite'
  ...
# Subtest: result comment
    # Subtest: should show the scores in a table and give the same data back when it is read
    ok 1 - should show the scores in a table and give the same data back when it is read
      ---
      duration_ms: 1.319217
      type: 'test'
      ...
    # Subtest: should read a comment of the owner when it has Windows line ends
    ok 2 - should read a comment of the owner when it has Windows line ends
      ---
      duration_ms: 0.265996
      type: 'test'
      ...
    # Subtest: should read a result when it cost nothing and its scores are rounded
    ok 3 - should read a result when it cost nothing and its scores are rounded
      ---
      duration_ms: 0.303779
      type: 'test'
      ...
    # Subtest: should give no result when the sender, the commit or the table is wrong
    ok 4 - should give no result when the sender, the commit or the table is wrong
      ---
      duration_ms: 1.425377
      type: 'test'
      ...
    # Subtest: should never throw or pass when the data of a comment is random
    ok 5 - should never throw or pass when the data of a comment is random
      ---
      duration_ms: 22.60895
      type: 'test'
      ...
    # Subtest: should take the oldest whole result when a commit has more than one
    ok 6 - should take the oldest whole result when a commit has more than one
      ---
      duration_ms: 18.202158
      type: 'test'
      ...
    # Subtest: should tell that a result was edited when any result of the commit changed later
    ok 7 - should tell that a result was edited when any result of the commit changed later
      ---
      duration_ms: 0.348491
      type: 'test'
      ...
    # Subtest: should pass over a partial or older result when a whole one of the commit follows
    ok 8 - should pass over a partial or older result when a whole one of the commit follows
      ---
      duration_ms: 0.405055
      type: 'test'
      ...
    1..8
ok 10 - result comment
  ---
  duration_ms: 49.292529
  type: 'suite'
  ...
1..10
# tests 47
# suites 10
# pass 47
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 24758.473653
```

## LinkHash
<!-- verify: written by verify.mjs; sha256:703308f2a197a982 -->
env: cloud (local shell)
run: node --test tools/exam/table.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with LinkHash
```
TAP version 13
# Subtest: skill hash
    # Subtest: should give 64 hex characters that stay the same when nothing changed
    ok 1 - should give 64 hex characters that stay the same when nothing changed
      ---
      duration_ms: 1.559489
      type: 'test'
      ...
    # Subtest: should change when a byte, a path or a file of the skill or a rule changes
    ok 2 - should change when a byte, a path or a file of the skill or a rule changes
      ---
      duration_ms: 0.478182
      type: 'test'
      ...
    # Subtest: should change when bytes move from one file to the next
    ok 3 - should change when bytes move from one file to the next
      ---
      duration_ms: 2.615897
      type: 'test'
      ...
    # Subtest: should stay the same when only tests, fixtures, evals.json or other folders change
    ok 4 - should stay the same when only tests, fixtures, evals.json or other folders change
      ---
      duration_ms: 0.554024
      type: 'test'
      ...
    # Subtest: should stay the same when a rule that SKILL.md does not link to changes
    ok 5 - should stay the same when a rule that SKILL.md does not link to changes
      ---
      duration_ms: 0.194941
      type: 'test'
      ...
    # Subtest: should change when SKILL.md starts to link to a rule or that rule changes
    ok 6 - should change when SKILL.md starts to link to a rule or that rule changes
      ---
      duration_ms: 0.225664
      type: 'test'
      ...
    # Subtest: should count no rule when only its longer name, another file or another skill links to it
    ok 7 - should count no rule when only its longer name, another file or another skill links to it
      ---
      duration_ms: 0.191385
      type: 'test'
      ...
    # Subtest: should not depend on the file order when the files are random
    ok 8 - should not depend on the file order when the files are random
      ---
      duration_ms: 17.600918
      type: 'test'
      ...
    1..8
ok 1 - skill hash
  ---
  duration_ms: 24.771884
  type: 'suite'
  ...
# Subtest: case scores
    # Subtest: should give the part of the runs that passed when some runs are only partly right
    ok 1 - should give the part of the runs that passed when some runs are only partly right
      ---
      duration_ms: 2.270298
      type: 'test'
      ...
    # Subtest: should call a case unstable only when its runs do not all pass or all fail
    ok 2 - should call a case unstable only when its runs do not all pass or all fail
      ---
      duration_ms: 0.381145
      type: 'test'
      ...
    1..2
ok 2 - case scores
  ---
  duration_ms: 2.882408
  type: 'suite'
  ...
# Subtest: score table
    # Subtest: should record the commit, the model, the version and a score per skill when all cases ran
    ok 1 - should record the commit, the model, the version and a score per skill when all cases ran
      ---
      duration_ms: 2.055692
      type: 'test'
      ...
    # Subtest: should hold no hidden case name when the table is built
    ok 2 - should hold no hidden case name when the table is built
      ---
      duration_ms: 0.220047
      type: 'test'
      ...
    # Subtest: should use both sets for the score and their distance for the noise when a case ran again
    ok 3 - should use both sets for the score and their distance for the noise when a case ran again
      ---
      duration_ms: 0.159198
      type: 'test'
      ...
    # Subtest: should add up the moves of the cases when two of them move in opposite ways
    ok 4 - should add up the moves of the cases when two of them move in opposite ways
      ---
      duration_ms: 0.21185
      type: 'test'
      ...
    # Subtest: should give the hidden side its own noise when only a hidden case is unstable
    ok 5 - should give the hidden side its own noise when only a hidden case is unstable
      ---
      duration_ms: 0.147947
      type: 'test'
      ...
    # Subtest: should round the scores to 4 decimals when the mean does not end
    ok 6 - should round 
... [cut: the output was 10076 chars; the first and last 4000 are kept] ...
ctice side only when both sides ask for it
      ---
      duration_ms: 0.522823
      type: 'test'
      ...
    # Subtest: should refuse a practice table when the whole exam is compared
    ok 3 - should refuse a practice table when the whole exam is compared
      ---
      duration_ms: 0.167151
      type: 'test'
      ...
    # Subtest: should say lower when the practice or the hidden score fell by more than the noise
    ok 4 - should say lower when the practice or the hidden score fell by more than the noise
      ---
      duration_ms: 0.25959
      type: 'test'
      ...
    # Subtest: should say higher when the practice score rose by more than the noise
    ok 5 - should say higher when the practice score rose by more than the noise
      ---
      duration_ms: 0.147684
      type: 'test'
      ...
    # Subtest: should say same when the change is exactly the noise
    ok 6 - should say same when the change is exactly the noise
      ---
      duration_ms: 0.15271
      type: 'test'
      ...
    # Subtest: should say same when one run of a stable case fails
    ok 7 - should say same when one run of a stable case fails
      ---
      duration_ms: 0.20213
      type: 'test'
      ...
    # Subtest: should say lower when half of the runs of one case are only partly right
    ok 8 - should say lower when half of the runs of one case are only partly right
      ---
      duration_ms: 0.269267
      type: 'test'
      ...
    # Subtest: should refuse the compare when the cases changed after the baseline
    ok 9 - should refuse the compare when the cases changed after the baseline
      ---
      duration_ms: 0.114334
      type: 'test'
      ...
    # Subtest: should use the noise of the baseline when the new table has more noise
    ok 10 - should use the noise of the baseline when the new table has more noise
      ---
      duration_ms: 0.060655
      type: 'test'
      ...
    # Subtest: should say lower and list the case when a case that always passed now passes 1 of 3 or less
    ok 11 - should say lower and list the case when a case that always passed now passes 1 of 3 or less
      ---
      duration_ms: 0.118254
      type: 'test'
      ...
    # Subtest: should not list a case when it still passes half of its runs or did not always pass before
    ok 12 - should not list a case when it still passes half of its runs or did not always pass before
      ---
      duration_ms: 0.063534
      type: 'test'
      ...
    # Subtest: should refuse the compare when the models or the minor versions differ
    ok 13 - should refuse the compare when the models or the minor versions differ
      ---
      duration_ms: 0.247442
      type: 'test'
      ...
    # Subtest: should compare when only the patch version differs
    ok 14 - should compare when only the patch version differs
      ---
      duration_ms: 0.09732
      type: 'test'
      ...
    # Subtest: should refuse the compare when either table is not complete
    ok 15 - should refuse the compare when either table is not complete
      ---
      duration_ms: 0.146143
      type: 'test'
      ...
    # Subtest: should refuse the compare and name the skill when the baseline does not have it
    ok 16 - should refuse the compare and name the skill when the baseline does not have it
      ---
      duration_ms: 0.07389
      type: 'test'
      ...
    # Subtest: should leave a skill out when only the baseline has it
    ok 17 - should leave a skill out when only the baseline has it
      ---
      duration_ms: 0.064228
      type: 'test'
      ...
    # Subtest: should always say same when a random table is compared with itself
    ok 18 - should always say same when a random table is compared with itself
      ---
      duration_ms: 19.090679
      type: 'test'
      ...
    1..18
ok 4 - comparing two tables
  ---
  duration_ms: 30.892092
  type: 'suite'
  ...
1..4
# tests 40
# suites 4
# pass 40
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 181.490675
```

## HidOnce
<!-- verify: written by verify.mjs; sha256:7cb2a43c8ea573dd -->
env: cloud (local shell)
run: node --test tools/exam/gate-hidden.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with HidOnce
```
TAP version 13
# Subtest: the hidden exam of a round
    # Subtest: should refuse the hidden exam when another candidate of the round already took it
    ok 1 - should refuse the hidden exam when another candidate of the round already took it
      ---
      duration_ms: 21071.810868
      type: 'test'
      ...
    # Subtest: should refuse a commit when an earlier round examined it
    ok 2 - should refuse a commit when an earlier round examined it
      ---
      duration_ms: 14681.20097
      type: 'test'
      ...
    # Subtest: should keep the practice scores of the try and count the whole price when the container was lost before the hidden exam
    ok 3 - should keep the practice scores of the try and count the whole price when the container was lost before the hidden exam
      ---
      duration_ms: 11255.224996
      type: 'test'
      ...
    # Subtest: should reserve the practice runs too when they are gone, also after a hidden exam that broke off
    ok 4 - should reserve the practice runs too when they are gone, also after a hidden exam that broke off
      ---
      duration_ms: 14542.411081
      type: 'test'
      ...
    # Subtest: should refuse to start when the exam of the folder is not the one of main or the hidden folder cannot be used
    ok 5 - should refuse to start when the exam of the folder is not the one of main or the hidden folder cannot be used
      ---
      duration_ms: 5324.761961
      type: 'test'
      ...
    # Subtest: should take the scores of the new exam when Claude Code changed after the practice exam
    ok 6 - should take the scores of the new exam when Claude Code changed after the practice exam
      ---
      duration_ms: 16188.588068
      type: 'test'
      ...
    # Subtest: should exit 3 with only the name of the error when the rounds cannot be read
    ok 7 - should exit 3 with only the name of the error when the rounds cannot be read
      ---
      duration_ms: 1945.118446
      type: 'test'
      ...
    1..7
ok 1 - the hidden exam of a round
  ---
  duration_ms: 21072.843738
  type: 'suite'
  ...
1..1
# tests 7
# suites 1
# pass 7
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 22723.684075
```

## Post
<!-- verify: written by verify.mjs; sha256:8eac311a2f759fa1 -->
env: cloud (local shell)
run: node --test tools/exam/verdict.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Post
```
TAP version 13
# Subtest: verdict of a change
    # Subtest: should pass as add when a case that main fails now passes
    ok 1 - should pass as add when a case that main fails now passes
      ---
      duration_ms: 6.34527
      type: 'test'
      ...
    # Subtest: should refuse when another score falls while the new case passes
    ok 2 - should refuse when another score falls while the new case passes
      ---
      duration_ms: 0.402092
      type: 'test'
      ...
    # Subtest: should refuse an add when the gain is not more than the noise or one failed run
    ok 3 - should refuse an add when the gain is not more than the noise or one failed run
      ---
      duration_ms: 2.560261
      type: 'test'
      ...
    # Subtest: should pass as cut when all scores are the same, the text is smaller and a practice case on main is named
    ok 4 - should pass as cut when all scores are the same, the text is smaller and a practice case on main is named
      ---
      duration_ms: 0.214127
      type: 'test'
      ...
    # Subtest: should refuse a cut when it names no practice case of its skill on main
    ok 5 - should refuse a cut when it names no practice case of its skill on main
      ---
      duration_ms: 0.412177
      type: 'test'
      ...
    # Subtest: should refuse a change when it is neither an add nor a cut
    ok 6 - should refuse a change when it is neither an add nor a cut
      ---
      duration_ms: 0.252206
      type: 'test'
      ...
    # Subtest: should judge the practice side only when a candidate has not taken the hidden exam
    ok 7 - should judge the practice side only when a candidate has not taken the hidden exam
      ---
      duration_ms: 0.190283
      type: 'test'
      ...
    # Subtest: should give only the reasons of the files when no single SKILL.md changed
    ok 8 - should give only the reasons of the files when no single SKILL.md changed
      ---
      duration_ms: 0.215528
      type: 'test'
      ...
    # Subtest: should refuse when the tables are of another skill, partial or of another setup
    ok 9 - should refuse when the tables are of another skill, partial or of another setup
      ---
      duration_ms: 0.320696
      type: 'test'
      ...
    1..9
ok 1 - verdict of a change
  ---
  duration_ms: 12.255872
  type: 'suite'
  ...
# Subtest: limits of a loop change
    # Subtest: should have no reason when one SKILL.md and the plugin version change
    ok 1 - should have no reason when one SKILL.md and the plugin version change
      ---
      duration_ms: 0.211136
      type: 'test'
      ...
    # Subtest: should name the limit and the real number when a limit is broken
    ok 2 - should name the limit and the real number when a limit is broken
      ---
      duration_ms: 0.242553
      type: 'test'
      ...
    # Subtest: should pass a change when each number is equal to its limit
    ok 3 - should pass a change when each number is equal to its limit
      ---
      duration_ms: 0.149031
      type: 'test'
      ...
    # Subtest: should find the skill when exactly one SKILL.md of main is edited
    ok 4 - should find the skill when exactly one SKILL.md of main is edited
      ---
      duration_ms: 0.062419
      type: 'test'
      ...
    # Subtest: should refuse and name the file when a change has a file that the exam cannot see
    ok 5 - should refuse and name the file when a change has a file that the exam cannot see
      ---
      duration_ms: 0.228844
      type: 'test'
      ...
    # Subtest: should refuse when the SKILL.md is new, deleted or missing, or the manifest changes more than its version
    ok 6 - should refuse when the SKILL.md is new, deleted or missing, or the manifest changes more than its version
      ---
      duration_ms: 0.141629
      type: 'test'
      ...
    # Subtest: should pass a change over the cap when it makes the text smaller
    ok 7 - should pass a change over the cap when it makes the text smaller
      ---
      duration_ms: 0.062903
      type: 'test'
      ...
    # Subtest: should refuse a change over the cap when it does not make the text smaller
    ok 8 - should refuse a change over the cap when it does not make the text smaller
      ---
      duration_ms: 0.047127
      type: 'test'
      ...
    # Subtest: should never make the cap higher when the sizes of merged changes are random
    ok 9 - should never make the cap higher when the sizes of merged changes are random
      ---
      duration_ms: 2.420588
      type: 'test'
      ...
    1..9
ok 2 - limits of a loop change
  ---
  duration_ms: 3.8198
  type: 'suite'
  ...
# Subtest: replay of 10 real exam tables
    # Subtest: should refuse 5 of 5 damaged skills even when they are shorter and name a case
    ok 1 - should refuse 5 of 5 damaged skills even when they are shorter and name a case
      ---
      duration_ms: 0.321559
      type: 'test'
      ...
    # Subtest: should refuse 5 of 5 copies with no gain when the text is not shorter
    ok 2 - should refuse 5 of 5 copies with no gain when the text is not shorter
      ---
      duration_ms: 0.14133
      type: 'test'
      ...
    # Subtest: should refuse the copies when they are shorter but name no case
    ok 3 - should refuse the copies when they are shorter but name no case
      ---
      duration_ms: 0.099049
      type: 'test'
      ...
    1..3
ok 3 - replay of 10 real exam tables
  ---
  duration_ms: 0.639198
  type: 'suite'
  ...
# Subtest: result comment
    # Subtest: should show the scores in a table and give the same data back when it is read
    ok 1 - should show the scores in a table and give the same data back when it is read
      ---
      duration_ms: 1.079217
      type: 'test'
      ...
    # Subtest: should read a comment of the owner when it has Windows line ends
    ok 2 - should read a comment of the owner when it has Windows line ends
      ---
      duration_ms: 0.215041
      type: 'test'
      ...
    # Subtest: should read a result when it cost nothing and its scores are rounded
    ok 3 - should read a result when it cost nothing and its scores are rounded
      ---
      duration_ms: 0.165771
      type: 'test'
      ...
    # Subtest: should give no result when the sender, the commit or the table is wrong
    ok 4 - should give no result when the sender, the commit or the table is wrong
      ---
      duration_ms: 1.002932
      type: 'test'
      ...
    # Subtest: should never throw or pass when the data of a comment is random
    ok 5 - should never throw or pass when the data of a comment is random
      ---
      duration_ms: 6.051383
      type: 'test'
      ...
    # Subtest: should take the oldest whole result when a commit has more than one
    ok 6 - should take the oldest whole result when a commit has more than one
      ---
      duration_ms: 8.795134
      type: 'test'
      ...
    # Subtest: should tell that a result was edited when any result of the commit changed later
    ok 7 - should tell that a result was edited when any result of the commit changed later
      ---
      duration_ms: 3.206675
      type: 'test'
      ...
    # Subtest: should pass over a partial or older result when a whole one of the commit follows
    ok 8 - should pass over a partial or older result when a whole one of the commit follows
      ---
      duration_ms: 0.317027
      type: 'test'
      ...
    1..8
ok 4 - result comment
  ---
  duration_ms: 21.369492
  type: 'suite'
  ...
1..4
# tests 29
# suites 4
# pass 29
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 172.947176
```

## Status
<!-- verify: written by verify.mjs; sha256:52d1663533c85838 -->
env: cloud (local shell)
run: node --test tools/exam/gate-ci.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Status
```
TAP version 13
# Subtest: the check exam-gate
    # Subtest: should be green for an add and for a cut when the posted scores pass
    ok 1 - should be green for an add and for a cut when the posted scores pass
      ---
      duration_ms: 24138.822057
      type: 'test'
      ...
    # Subtest: should be red with the reason when the scores or the change do not pass
    ok 2 - should be red with the reason when the scores or the change do not pass
      ---
      duration_ms: 42387.665594
      type: 'test'
      ...
    # Subtest: should be red again when the pull request gets a new commit or main changes the skill
    ok 3 - should be red again when the pull request gets a new commit or main changes the skill
      ---
      duration_ms: 33178.15525
      type: 'test'
      ...
    # Subtest: should be red when the hashes or the old scores are not the real ones
    ok 4 - should be red when the hashes or the old scores are not the real ones
      ---
      duration_ms: 28595.039865
      type: 'test'
      ...
    # Subtest: should be red when the cases or the model of main are not the ones of the posted result
    ok 5 - should be red when the cases or the model of main are not the ones of the posted result
      ---
      duration_ms: 39218.661843
      type: 'test'
      ...
    # Subtest: should be red when main has a baseline of another Claude Code or a practice case with other words
    ok 6 - should be red when main has a baseline of another Claude Code or a practice case with other words
      ---
      duration_ms: 39632.032815
      type: 'test'
      ...
    # Subtest: should be green when the exam used a newer Claude Code or another model than an old baseline
    ok 7 - should be green when the exam used a newer Claude Code or another model than an old baseline
      ---
      duration_ms: 19866.219493
      type: 'test'
      ...
    # Subtest: should be red and still count as open when the base of a loop pull request is not main
    ok 8 - should be red and still count as open when the base of a loop pull request is not main
      ---
      duration_ms: 19830.139581
      type: 'test'
      ...
    # Subtest: should replace an old green with an error when the comments cannot be read
    ok 9 - should replace an old green with an error when the comments cannot be read
      ---
      duration_ms: 20506.385929
      type: 'test'
      ...
    # Subtest: should accept other old scores when the text of main is not the one of the baseline
    ok 10 - should accept other old scores when the text of main is not the one of the baseline
      ---
      duration_ms: 13241.77838
      type: 'test'
      ...
    # Subtest: should be red when the only result is of another account, partial, damaged, of another commit or broken
    ok 11 - should be red when the only result is of another account, partial, damaged, of another commit or broken
      ---
      duration_ms: 19857.437376
      type: 'test'
      ...
    # Subtest: should take the first result when a commit has a good and a bad one, also on the second page
    ok 12 - should take the first result when a commit has a good and a bad one, also on the second page
      ---
      duration_ms: 13230.725009
      type: 'test'
      ...
    # Subtest: should be red when a result was edited after it was posted
    ok 13 - should be red when a result was edited after it was posted
      ---
      duration_ms: 13224.102528
      type: 'test'
      ...
    # Subtest: should be yellow for a normal pull request when it changes a skill or a rule, and give no check to others
    ok 14 - should be yellow for a normal pull request when it changes a skill or a rule, and give no check to others
      ---
      duration_ms: 25590.351501
      type: 'test'
      ...
    # Subtest: should be red for a loop pull request when it has no result, even when it changes no skill
    ok 15 - should be red for a loop pull request when it has no result, even when it changes no skill
      ---
      duration_ms: 17007.740848
      type: 'test'
      ...
    # Subtest: should check each open loop pull request and no other one when all are asked for
    ok 16 - should check each open loop pull request and no other one when all are asked for
      ---
      duration_ms: 17027.816998
      type: 'test'
      ...
    # Subtest: should still check the others and exit 3 when one pull request cannot be checked, and leave a closed one alone
    ok 17 - should still check the others and exit 3 when one pull request cannot be checked, and leave a closed one alone
      ---
      duration_ms: 17019.757707
      type: 'test'
      ...
    # Subtest: should be red when the text goes over the cap that a merged cut made lower
    ok 18 - should be red when the text goes over the cap that a merged cut made lower
      ---
      duration_ms: 24455.903259
      type: 'test'
      ...
    # Subtest: should take the limits of main when the pull request changes the settings, and exit 3 when GitHub fails
    ok 19 - should take the limits of main when the pull request changes the settings, and exit 3 when GitHub fails
      ---
      duration_ms: 24939.380138
      type: 'test'
      ...
    1..19
ok 1 - the check exam-gate
  ---
  duration_ms: 42543.810378
  type: 'suite'
  ...
1..1
# tests 19
# suites 1
# pass 19
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 49579.176674
```

## Sender
<!-- verify: written by verify.mjs; sha256:23b8326a4dcba139 -->
env: cloud (local shell)
run: node --test tools/exam/verdict.test.mjs tools/exam/gate-ci.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Sender
```
TAP version 13
# Subtest: the check exam-gate
    # Subtest: should be green for an add and for a cut when the posted scores pass
    ok 1 - should be green for an add and for a cut when the posted scores pass
      ---
      duration_ms: 30127.29288
      type: 'test'
      ...
    # Subtest: should be red with the reason when the scores or the change do not pass
    ok 2 - should be red with the reason when the scores or the change do not pass
      ---
      duration_ms: 48703.650245
      type: 'test'
      ...
    # Subtest: should be red again when the pull request gets a new commit or main changes the skill
    ok 3 - should be red again when the pull request gets a new commit or main changes the skill
      ---
      duration_ms: 40086.369034
      type: 'test'
      ...
    # Subtest: should be red when the hashes or the old scores are not the real ones
    ok 4 - should be red when the hashes or the old scores are not the real ones
      ---
      duration_ms: 35452.372105
      type: 'test'
      ...
    # Subtest: should be red when the cases or the model of main are not the ones of the posted result
    ok 5 - should be red when the cases or the model of main are not the ones of the posted result
      ---
      duration_ms: 45136.926522
      type: 'test'
      ...
    # Subtest: should be red when main has a baseline of another Claude Code or a practice case with other words
    ok 6 - should be red when main has a baseline of another Claude Code or a practice case with other words
      ---
      duration_ms: 47195.354768
      type: 'test'
      ...
    # Subtest: should be green when the exam used a newer Claude Code or another model than an old baseline
    ok 7 - should be green when the exam used a newer Claude Code or another model than an old baseline
      ---
      duration_ms: 26330.962175
      type: 'test'
      ...
    # Subtest: should be red and still count as open when the base of a loop pull request is not main
    ok 8 - should be red and still count as open when the base of a loop pull request is not main
      ---
      duration_ms: 26282.365373
      type: 'test'
      ...
    # Subtest: should replace an old green with an error when the comments cannot be read
    ok 9 - should replace an old green with an error when the comments cannot be read
      ---
      duration_ms: 26970.690505
      type: 'test'
      ...
    # Subtest: should accept other old scores when the text of main is not the one of the baseline
    ok 10 - should accept other old scores when the text of main is not the one of the baseline
      ---
      duration_ms: 17243.209661
      type: 'test'
      ...
    # Subtest: should be red when the only result is of another account, partial, damaged, of another commit or broken
    ok 11 - should be red when the only result is of another account, partial, damaged, of another commit or broken
      ---
      duration_ms: 26311.688889
      type: 'test'
      ...
    # Subtest: should take the first result when a commit has a good and a bad one, also on the second page
    ok 12 - should take the first result when a commit has a good and a bad one, also on the second page
      ---
      duration_ms: 17220.975381
      type: 'test'
      ...
    # Subtest: should be red when a result was edited after it was posted
    ok 13 - should be red when a result was edited after it was posted
      ---
      duration_ms: 17220.116663
      type: 'test'
      ...
    # Subtest: should be yellow for a normal pull request when it changes a skill or a rule, and give no check to others
    ok 14 - should be yellow for a normal pull request when it changes a skill or a rule, and give no check to others
      ---
      duration_ms: 31051.574876
      type: 'test'
      ...
    # Subtest: should be red for a loop pull request when it has no result, even when it changes no skill
    ok 15 - should be red for a loop pull request when it has no result, even when it changes no skill
      ---
     
... [cut: the output was 12850 chars; the first and last 4000 are kept] ...
 or the manifest changes more than its version
    ok 6 - should refuse when the SKILL.md is new, deleted or missing, or the manifest changes more than its version
      ---
      duration_ms: 0.182116
      type: 'test'
      ...
    # Subtest: should pass a change over the cap when it makes the text smaller
    ok 7 - should pass a change over the cap when it makes the text smaller
      ---
      duration_ms: 0.094577
      type: 'test'
      ...
    # Subtest: should refuse a change over the cap when it does not make the text smaller
    ok 8 - should refuse a change over the cap when it does not make the text smaller
      ---
      duration_ms: 0.062743
      type: 'test'
      ...
    # Subtest: should never make the cap higher when the sizes of merged changes are random
    ok 9 - should never make the cap higher when the sizes of merged changes are random
      ---
      duration_ms: 1.812396
      type: 'test'
      ...
    1..9
ok 3 - limits of a loop change
  ---
  duration_ms: 3.708917
  type: 'suite'
  ...
# Subtest: replay of 10 real exam tables
    # Subtest: should refuse 5 of 5 damaged skills even when they are shorter and name a case
    ok 1 - should refuse 5 of 5 damaged skills even when they are shorter and name a case
      ---
      duration_ms: 0.337455
      type: 'test'
      ...
    # Subtest: should refuse 5 of 5 copies with no gain when the text is not shorter
    ok 2 - should refuse 5 of 5 copies with no gain when the text is not shorter
      ---
      duration_ms: 0.251168
      type: 'test'
      ...
    # Subtest: should refuse the copies when they are shorter but name no case
    ok 3 - should refuse the copies when they are shorter but name no case
      ---
      duration_ms: 0.172096
      type: 'test'
      ...
    1..3
ok 4 - replay of 10 real exam tables
  ---
  duration_ms: 0.857836
  type: 'suite'
  ...
# Subtest: result comment
    # Subtest: should show the scores in a table and give the same data back when it is read
    ok 1 - should show the scores in a table and give the same data back when it is read
      ---
      duration_ms: 1.175519
      type: 'test'
      ...
    # Subtest: should read a comment of the owner when it has Windows line ends
    ok 2 - should read a comment of the owner when it has Windows line ends
      ---
      duration_ms: 0.167118
      type: 'test'
      ...
    # Subtest: should read a result when it cost nothing and its scores are rounded
    ok 3 - should read a result when it cost nothing and its scores are rounded
      ---
      duration_ms: 0.199956
      type: 'test'
      ...
    # Subtest: should give no result when the sender, the commit or the table is wrong
    ok 4 - should give no result when the sender, the commit or the table is wrong
      ---
      duration_ms: 0.975526
      type: 'test'
      ...
    # Subtest: should never throw or pass when the data of a comment is random
    ok 5 - should never throw or pass when the data of a comment is random
      ---
      duration_ms: 8.098204
      type: 'test'
      ...
    # Subtest: should take the oldest whole result when a commit has more than one
    ok 6 - should take the oldest whole result when a commit has more than one
      ---
      duration_ms: 8.603918
      type: 'test'
      ...
    # Subtest: should tell that a result was edited when any result of the commit changed later
    ok 7 - should tell that a result was edited when any result of the commit changed later
      ---
      duration_ms: 0.334103
      type: 'test'
      ...
    # Subtest: should pass over a partial or older result when a whole one of the commit follows
    ok 8 - should pass over a partial or older result when a whole one of the commit follows
      ---
      duration_ms: 0.192161
      type: 'test'
      ...
    1..8
ok 5 - result comment
  ---
  duration_ms: 19.970005
  type: 'suite'
  ...
1..5
# tests 48
# suites 5
# pass 48
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 55101.700364
```

## FirstRun
<!-- verify: written by verify.mjs; sha256:ff75a2c0d02b91ac -->
env: cloud (local shell)
run: node --test tools/exam/gate-ci.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with FirstRun
```
TAP version 13
# Subtest: the check exam-gate
    # Subtest: should be green for an add and for a cut when the posted scores pass
    ok 1 - should be green for an add and for a cut when the posted scores pass
      ---
      duration_ms: 31782.08336
      type: 'test'
      ...
    # Subtest: should be red with the reason when the scores or the change do not pass
    ok 2 - should be red with the reason when the scores or the change do not pass
      ---
      duration_ms: 49305.319734
      type: 'test'
      ...
    # Subtest: should be red again when the pull request gets a new commit or main changes the skill
    ok 3 - should be red again when the pull request gets a new commit or main changes the skill
      ---
      duration_ms: 39179.761624
      type: 'test'
      ...
    # Subtest: should be red when the hashes or the old scores are not the real ones
    ok 4 - should be red when the hashes or the old scores are not the real ones
      ---
      duration_ms: 36324.72041
      type: 'test'
      ...
    # Subtest: should be red when the cases or the model of main are not the ones of the posted result
    ok 5 - should be red when the cases or the model of main are not the ones of the posted result
      ---
      duration_ms: 45791.970631
      type: 'test'
      ...
    # Subtest: should be red when main has a baseline of another Claude Code or a practice case with other words
    ok 6 - should be red when main has a baseline of another Claude Code or a practice case with other words
      ---
      duration_ms: 47717.226355
      type: 'test'
      ...
    # Subtest: should be green when the exam used a newer Claude Code or another model than an old baseline
    ok 7 - should be green when the exam used a newer Claude Code or another model than an old baseline
      ---
      duration_ms: 27199.602212
      type: 'test'
      ...
    # Subtest: should be red and still count as open when the base of a loop pull request is not main
    ok 8 - should be red and still count as open when the base of a loop pull request is not main
      ---
      duration_ms: 27147.439606
      type: 'test'
      ...
    # Subtest: should replace an old green with an error when the comments cannot be read
    ok 9 - should replace an old green with an error when the comments cannot be read
      ---
      duration_ms: 27861.76985
      type: 'test'
      ...
    # Subtest: should accept other old scores when the text of main is not the one of the baseline
    ok 10 - should accept other old scores when the text of main is not the one of the baseline
      ---
      duration_ms: 17820.105928
      type: 'test'
      ...
    # Subtest: should be red when the only result is of another account, partial, damaged, of another commit or broken
    ok 11 - should be red when the only result is of another account, partial, damaged, of another commit or broken
      ---
      duration_ms: 27161.878572
      type: 'test'
      ...
    # Subtest: should take the first result when a commit has a good and a bad one, also on the second page
    ok 12 - should take the first result when a commit has a good and a bad one, also on the second page
      ---
      duration_ms: 17798.48204
      type: 'test'
      ...
    # Subtest: should be red when a result was edited after it was posted
    ok 13 - should be red when a result was edited after it was posted
      ---
      duration_ms: 17797.805663
      type: 'test'
      ...
    # Subtest: should be yellow for a normal pull request when it changes a skill or a rule, and give no check to others
    ok 14 - should be yellow for a normal pull request when it changes a skill or a rule, and give no check to others
      ---
      duration_ms: 31654.732915
      type: 'test'
      ...
    # Subtest: should be red for a loop pull request when it has no result, even when it changes no skill
    ok 15 - should be red for a loop pull request when it has no result, even when it changes no skill
      ---
      duration_ms: 23574.747764
      type: 'test'
      ...
    # Subtest: should check each open loop pull request and no other one when all are asked for
    ok 16 - should check each open loop pull request and no other one when all are asked for
      ---
      duration_ms: 23612.08693
      type: 'test'
      ...
    # Subtest: should still check the others and exit 3 when one pull request cannot be checked, and leave a closed one alone
    ok 17 - should still check the others and exit 3 when one pull request cannot be checked, and leave a closed one alone
      ---
      duration_ms: 23576.5163
      type: 'test'
      ...
    # Subtest: should be red when the text goes over the cap that a merged cut made lower
    ok 18 - should be red when the text goes over the cap that a merged cut made lower
      ---
      duration_ms: 32214.683985
      type: 'test'
      ...
    # Subtest: should take the limits of main when the pull request changes the settings, and exit 3 when GitHub fails
    ok 19 - should take the limits of main when the pull request changes the settings, and exit 3 when GitHub fails
      ---
      duration_ms: 32850.249708
      type: 'test'
      ...
    1..19
ok 1 - the check exam-gate
  ---
  duration_ms: 49477.97453
  type: 'suite'
  ...
1..1
# tests 19
# suites 1
# pass 19
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 55329.510201
```

## LoopOnly
<!-- verify: written by verify.mjs; sha256:7254c8ea10babb5e -->
env: cloud (local shell)
run: node --test tools/exam/gate-ci.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with LoopOnly
```
TAP version 13
# Subtest: the check exam-gate
    # Subtest: should be green for an add and for a cut when the posted scores pass
    ok 1 - should be green for an add and for a cut when the posted scores pass
      ---
      duration_ms: 30705.279709
      type: 'test'
      ...
    # Subtest: should be red with the reason when the scores or the change do not pass
    ok 2 - should be red with the reason when the scores or the change do not pass
      ---
      duration_ms: 46305.432339
      type: 'test'
      ...
    # Subtest: should be red again when the pull request gets a new commit or main changes the skill
    ok 3 - should be red again when the pull request gets a new commit or main changes the skill
      ---
      duration_ms: 39491.252959
      type: 'test'
      ...
    # Subtest: should be red when the hashes or the old scores are not the real ones
    ok 4 - should be red when the hashes or the old scores are not the real ones
      ---
      duration_ms: 37105.174836
      type: 'test'
      ...
    # Subtest: should be red when the cases or the model of main are not the ones of the posted result
    ok 5 - should be red when the cases or the model of main are not the ones of the posted result
      ---
      duration_ms: 44062.359299
      type: 'test'
      ...
    # Subtest: should be red when main has a baseline of another Claude Code or a practice case with other words
    ok 6 - should be red when main has a baseline of another Claude Code or a practice case with other words
      ---
      duration_ms: 45140.299084
      type: 'test'
      ...
    # Subtest: should be green when the exam used a newer Claude Code or another model than an old baseline
    ok 7 - should be green when the exam used a newer Claude Code or another model than an old baseline
      ---
      duration_ms: 27448.480235
      type: 'test'
      ...
    # Subtest: should be red and still count as open when the base of a loop pull request is not main
    ok 8 - should be red and still count as open when the base of a loop pull request is not main
      ---
      duration_ms: 26934.651155
      type: 'test'
      ...
    # Subtest: should replace an old green with an error when the comments cannot be read
    ok 9 - should replace an old green with an error when the comments cannot be read
      ---
      duration_ms: 30481.172841
      type: 'test'
      ...
    # Subtest: should accept other old scores when the text of main is not the one of the baseline
    ok 10 - should accept other old scores when the text of main is not the one of the baseline
      ---
      duration_ms: 19339.373092
      type: 'test'
      ...
    # Subtest: should be red when the only result is of another account, partial, damaged, of another commit or broken
    ok 11 - should be red when the only result is of another account, partial, damaged, of another commit or broken
      ---
      duration_ms: 26938.646467
      type: 'test'
      ...
    # Subtest: should take the first result when a commit has a good and a bad one, also on the second page
    ok 12 - should take the first result when a commit has a good and a bad one, also on the second page
      ---
      duration_ms: 19316.515792
      type: 'test'
      ...
    # Subtest: should be red when a result was edited after it was posted
    ok 13 - should be red when a result was edited after it was posted
      ---
      duration_ms: 19315.78721
      type: 'test'
      ...
    # Subtest: should be yellow for a normal pull request when it changes a skill or a rule, and give no check to others
    ok 14 - should be yellow for a normal pull request when it changes a skill or a rule, and give no check to others
      ---
      duration_ms: 31601.67012
      type: 'test'
      ...
    # Subtest: should be red for a loop pull request when it has no result, even when it changes no skill
    ok 15 - should be red for a loop pull request when it has no result, even when it changes no skill
      ---
      duration_ms: 24385.702939
      type: 'test'
      ...
    # Subtest: should check each open loop pull request and no other one when all are asked for
    ok 16 - should check each open loop pull request and no other one when all are asked for
      ---
      duration_ms: 24445.765485
      type: 'test'
      ...
    # Subtest: should still check the others and exit 3 when one pull request cannot be checked, and leave a closed one alone
    ok 17 - should still check the others and exit 3 when one pull request cannot be checked, and leave a closed one alone
      ---
      duration_ms: 24385.7724
      type: 'test'
      ...
    # Subtest: should be red when the text goes over the cap that a merged cut made lower
    ok 18 - should be red when the text goes over the cap that a merged cut made lower
      ---
      duration_ms: 32345.882821
      type: 'test'
      ...
    # Subtest: should take the limits of main when the pull request changes the settings, and exit 3 when GitHub fails
    ok 19 - should take the limits of main when the pull request changes the settings, and exit 3 when GitHub fails
      ---
      duration_ms: 32780.139151
      type: 'test'
      ...
    1..19
ok 1 - the check exam-gate
  ---
  duration_ms: 46517.78935
  type: 'suite'
  ...
1..1
# tests 19
# suites 1
# pass 19
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 53293.092206
```

## Limits
<!-- verify: written by verify.mjs; sha256:768ff5edfa558a69 -->
env: cloud (local shell)
run: node --test tools/exam/verdict.test.mjs tools/exam/settings.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Limits
```
TAP version 13
# Subtest: exam settings
    # Subtest: should name one fixed model and lock the exam files when this repo is read
    ok 1 - should name one fixed model and lock the exam files when this repo is read
      ---
      duration_ms: 3.383006
      type: 'test'
      ...
    # Subtest: should hold the limits of a loop round and the text cap when this repo is read
    ok 2 - should hold the limits of a loop round and the text cap when this repo is read
      ---
      duration_ms: 0.758756
      type: 'test'
      ...
    # Subtest: should throw naming loop when one of its limits is missing, unknown or out of range
    ok 3 - should throw naming loop when one of its limits is missing, unknown or out of range
      ---
      duration_ms: 17.859669
      type: 'test'
      ...
    # Subtest: should return every key as written when all keys are valid
    ok 4 - should return every key as written when all keys are valid
      ---
      duration_ms: 0.37739
      type: 'test'
      ...
    # Subtest: should throw naming the key when a required key is missing
    ok 5 - should throw naming the key when a required key is missing
      ---
      duration_ms: 2.931851
      type: 'test'
      ...
    # Subtest: should throw naming the key when a key is unknown
    ok 6 - should throw naming the key when a key is unknown
      ---
      duration_ms: 0.430621
      type: 'test'
      ...
    # Subtest: should throw naming the key when a value has the wrong type or range
    ok 7 - should throw naming the key when a value has the wrong type or range
      ---
      duration_ms: 16.785135
      type: 'test'
      ...
    # Subtest: should accept the limits when concurrency is 1 or 8 and the counts are 1
    ok 8 - should accept the limits when concurrency is 1 or 8 and the counts are 1
      ---
      duration_ms: 0.489217
      type: 'test'
      ...
    # Subtest: should throw a SettingsError when the file is missing, not JSON or not an object
    ok 9 - should throw a SettingsError when the file is missing, not JSON or not an object
      ---
      duration_ms: 0.864571
      type: 'test'
      ...
    1..9
ok 1 - exam settings
  ---
  duration_ms: 46.243754
  type: 'suite'
  ...
# Subtest: verdict of a change
    # Subtest: should pass as add when a case that main fails now passes
    ok 1 - should pass as add when a case that main fails now passes
      ---
      duration_ms: 5.277341
      type: 'test'
      ...
    # Subtest: should refuse when another score falls while the new case passes
    ok 2 - should refuse when another score falls while the new case passes
      ---
      duration_ms: 0.392208
      type: 'test'
      ...
    # Subtest: should refuse an add when the gain is not more than the noise or one failed run
    ok 3 - should refuse an add when the gain is not more than the noise or one failed run
      ---
      duration_ms: 1.596331
      type: 'test'
      ...
    # Subtest: should pass as cut when all scores are the same, the text is smaller and a practice case on main is named
    ok 4 - should pass as cut when all scores are the same, the text is smaller and a practice case on main is named
      ---
      duration_ms: 0.247766
      type: 'test'
      ...
    # Subtest: should refuse a cut when it names no practice case of its skill on main
    ok 5 - should refuse a cut when it names no practice case of its skill on main
      ---
      duration_ms: 0.38619
      type: 'test'
      ...
    # Subtest: should refuse a change when it is neither an add nor a cut
    ok 6 - should refuse a change when it is neither an add nor a cut
      ---
      duration_ms: 0.193533
      type: 'test'
      ...
    # Subtest: should judge the practice side only when a candidate has not taken the hidden exam
    ok 7 - should judge the practice side only when a candidate has not taken the hidden exam
      ---
      duration_ms: 0.279271
      type: 'test'
      ...
    # Subtest: should give only the reasons of the fil
... [cut: the output was 9782 chars; the first and last 4000 are kept] ...
ing, or the manifest changes more than its version
    ok 6 - should refuse when the SKILL.md is new, deleted or missing, or the manifest changes more than its version
      ---
      duration_ms: 0.130171
      type: 'test'
      ...
    # Subtest: should pass a change over the cap when it makes the text smaller
    ok 7 - should pass a change over the cap when it makes the text smaller
      ---
      duration_ms: 0.068151
      type: 'test'
      ...
    # Subtest: should refuse a change over the cap when it does not make the text smaller
    ok 8 - should refuse a change over the cap when it does not make the text smaller
      ---
      duration_ms: 0.051473
      type: 'test'
      ...
    # Subtest: should never make the cap higher when the sizes of merged changes are random
    ok 9 - should never make the cap higher when the sizes of merged changes are random
      ---
      duration_ms: 2.298572
      type: 'test'
      ...
    1..9
ok 3 - limits of a loop change
  ---
  duration_ms: 3.664824
  type: 'suite'
  ...
# Subtest: replay of 10 real exam tables
    # Subtest: should refuse 5 of 5 damaged skills even when they are shorter and name a case
    ok 1 - should refuse 5 of 5 damaged skills even when they are shorter and name a case
      ---
      duration_ms: 0.379569
      type: 'test'
      ...
    # Subtest: should refuse 5 of 5 copies with no gain when the text is not shorter
    ok 2 - should refuse 5 of 5 copies with no gain when the text is not shorter
      ---
      duration_ms: 0.173956
      type: 'test'
      ...
    # Subtest: should refuse the copies when they are shorter but name no case
    ok 3 - should refuse the copies when they are shorter but name no case
      ---
      duration_ms: 0.114767
      type: 'test'
      ...
    1..3
ok 4 - replay of 10 real exam tables
  ---
  duration_ms: 0.78634
  type: 'suite'
  ...
# Subtest: result comment
    # Subtest: should show the scores in a table and give the same data back when it is read
    ok 1 - should show the scores in a table and give the same data back when it is read
      ---
      duration_ms: 0.904152
      type: 'test'
      ...
    # Subtest: should read a comment of the owner when it has Windows line ends
    ok 2 - should read a comment of the owner when it has Windows line ends
      ---
      duration_ms: 0.144739
      type: 'test'
      ...
    # Subtest: should read a result when it cost nothing and its scores are rounded
    ok 3 - should read a result when it cost nothing and its scores are rounded
      ---
      duration_ms: 0.18628
      type: 'test'
      ...
    # Subtest: should give no result when the sender, the commit or the table is wrong
    ok 4 - should give no result when the sender, the commit or the table is wrong
      ---
      duration_ms: 3.090835
      type: 'test'
      ...
    # Subtest: should never throw or pass when the data of a comment is random
    ok 5 - should never throw or pass when the data of a comment is random
      ---
      duration_ms: 8.033736
      type: 'test'
      ...
    # Subtest: should take the oldest whole result when a commit has more than one
    ok 6 - should take the oldest whole result when a commit has more than one
      ---
      duration_ms: 12.865091
      type: 'test'
      ...
    # Subtest: should tell that a result was edited when any result of the commit changed later
    ok 7 - should tell that a result was edited when any result of the commit changed later
      ---
      duration_ms: 0.270637
      type: 'test'
      ...
    # Subtest: should pass over a partial or older result when a whole one of the commit follows
    ok 8 - should pass over a partial or older result when a whole one of the commit follows
      ---
      duration_ms: 0.182422
      type: 'test'
      ...
    1..8
ok 5 - result comment
  ---
  duration_ms: 25.89029
  type: 'suite'
  ...
1..5
# tests 38
# suites 5
# pass 38
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 360.191545
```

## Ledger
<!-- verify: written by verify.mjs; sha256:19c0466d62a0d4c1 -->
env: cloud (local shell)
run: node --test tools/exam/gate-ledger.e2e.test.mjs tools/exam/rounds.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Ledger
```
TAP version 13
# Subtest: gate memory of a round
    # Subtest: should go on with the cost and the candidates of the pushed round when the container is new
    ok 1 - should go on with the cost and the candidates of the pushed round when the container is new
      ---
      duration_ms: 21069.911867
      type: 'test'
      ...
    # Subtest: should stop when the round file is broken, the folder has changes or another session wrote there
    ok 2 - should stop when the round file is broken, the folder has changes or another session wrote there
      ---
      duration_ms: 24521.088992
      type: 'test'
      ...
    # Subtest: should count the reserved money as spent when a session was lost in an exam
    ok 3 - should count the reserved money as spent when a session was lost in an exam
      ---
      duration_ms: 19313.10835
      type: 'test'
      ...
    # Subtest: should take the step back when the remote refuses its push
    ok 4 - should take the step back when the remote refuses its push
      ---
      duration_ms: 14007.871933
      type: 'test'
      ...
    # Subtest: should count the estimate and keep a readable round when the result of claude has no price or no cases
    ok 5 - should count the estimate and keep a readable round when the result of claude has no price or no cases
      ---
      duration_ms: 25318.89549
      type: 'test'
      ...
    # Subtest: should count nothing and wait when another gate command or another exam runs
    ok 6 - should count nothing and wait when another gate command or another exam runs
      ---
      duration_ms: 18633.490371
      type: 'test'
      ...
    # Subtest: should exit 2 and count nothing when the claude program is missing or has no version
    ok 7 - should exit 2 and count nothing when the claude program is missing or has no version
      ---
      duration_ms: 14014.87266
      type: 'test'
      ...
    # Subtest: should not open a round when a loop pull request is open, and name it
    ok 8 - should not open a round when a loop pull request is open, and name it
      ---
      duration_ms: 13287.982346
      type: 'test'
      ...
    # Subtest: should open the next round when the last one ended
    ok 9 - should open the next round when the last one ended
      ---
      duration_ms: 16286.699141
      type: 'test'
      ...
    # Subtest: should open a round when the open pull requests are of a fork, another branch or its own round
    ok 10 - should open a round when the open pull requests are of a fork, another branch or its own round
      ---
      duration_ms: 13287.48357
      type: 'test'
      ...
    # Subtest: should take the raised cap when it reached main by a merge commit after a cut
    ok 11 - should take the raised cap when it reached main by a merge commit after a cut
      ---
      duration_ms: 12832.422239
      type: 'test'
      ...
    # Subtest: should lower the cap when a cut was merged, and refuse a change over it
    ok 12 - should lower the cap when a cut was merged, and refuse a change over it
      ---
      duration_ms: 23137.320778
      type: 'test'
      ...
    1..12
ok 1 - gate memory of a round
  ---
  duration_ms: 25602.673904
  type: 'suite'
  ...
# Subtest: round files
    # Subtest: should read back each round in the order of its number when several were saved
    ok 1 - should read back each round in the order of its number when several were saved
      ---
      duration_ms: 1544.720135
      type: 'test'
      ...
    # Subtest: should make no commit when the same step is saved again
    ok 2 - should make no commit when the same step is saved again
      ---
      duration_ms: 2702.720721
      type: 'test'
      ...
    # Subtest: should take the step back when the remote refuses the push
    ok 3 - should take the step back when the remote refuses the push
      ---
      duration_ms: 3663.154024
      type: 'test'
      ...
    # Subtest: should refuse the hidden folder when it is behind, has other changes, has no cases or no remote branch
    ok 4 - should refuse the hidden folder when it is behind, has other changes, has no cases or no remote branch
      ---
      duration_ms: 3179.740631
      type: 'test'
      ...
    # Subtest: should accept every state and every whole part when it reads a round
    ok 5 - should accept every state and every whole part when it reads a round
      ---
      duration_ms: 0.511275
      type: 'test'
      ...
    # Subtest: should refuse a round when one part of it is missing or wrong
    ok 6 - should refuse a round when one part of it is missing or wrong
      ---
      duration_ms: 0.831119
      type: 'test'
      ...
    # Subtest: should stop at the broken file when one of several rounds cannot be read
    ok 7 - should stop at the broken file when one of several rounds cannot be read
      ---
      duration_ms: 1390.363962
      type: 'test'
      ...
    1..7
ok 2 - round files
  ---
  duration_ms: 12483.256632
  type: 'suite'
  ...
# Subtest: git helpers
    # Subtest: should give the output, the branch and raw bytes when git works
    ok 1 - should give the output, the branch and raw bytes when git works
      ---
      duration_ms: 508.110802
      type: 'test'
      ...
    # Subtest: should name the command when git fails, and ask for a branch when HEAD has none
    ok 2 - should name the command when git fails, and ask for a branch when HEAD has none
      ---
      duration_ms: 388.858079
      type: 'test'
      ...
    1..2
ok 3 - git helpers
  ---
  duration_ms: 897.451985
  type: 'suite'
  ...
1..3
# tests 21
# suites 3
# pass 21
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 28568.112935
```

## Cap
<!-- verify: written by verify.mjs; sha256:b9ce87a17609d97f -->
env: cloud (local shell)
run: node --test tools/exam/verdict.test.mjs tools/exam/change.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Cap
```
TAP version 13
# Subtest: commits of a change
    # Subtest: should fetch main and a pushed commit when they are only on the remote
    ok 1 - should fetch main and a pushed commit when they are only on the remote
      ---
      duration_ms: 670.351022
      type: 'test'
      ...
    1..1
ok 1 - commits of a change
  ---
  duration_ms: 671.319629
  type: 'suite'
  ...
# Subtest: text size and hashes
    # Subtest: should count only the .md text of skills and rules when it measures a commit
    ok 1 - should count only the .md text of skills and rules when it measures a commit
      ---
      duration_ms: 502.581095
      type: 'test'
      ...
    # Subtest: should give the hash of the files of the skill and its linked rule when it reads a commit
    ok 2 - should give the hash of the files of the skill and its linked rule when it reads a commit
      ---
      duration_ms: 427.497124
      type: 'test'
      ...
    1..2
ok 2 - text size and hashes
  ---
  duration_ms: 502.851007
  type: 'suite'
  ...
# Subtest: files of a change
    # Subtest: should give each file with its state and line counts when a commit adds, edits, deletes and moves files
    ok 1 - should give each file with its state and line counts when a commit adds, edits, deletes and moves files
      ---
      duration_ms: 3614.659322
      type: 'test'
      ...
    # Subtest: should tell a change of only the version from any other edit when the plugin file changes
    ok 2 - should tell a change of only the version from any other edit when the plugin file changes
      ---
      duration_ms: 3345.663983
      type: 'test'
      ...
    # Subtest: should throw a usage error when the commit has no common commit with main
    ok 3 - should throw a usage error when the commit has no common commit with main
      ---
      duration_ms: 724.001926
      type: 'test'
      ...
    # Subtest: should tell a judged path from another one when it matches the patterns
    ok 4 - should tell a judged path from another one when it matches the patterns
      ---
      duration_ms: 608.260807
      type: 'test'
      ...
    1..4
ok 3 - files of a change
  ---
  duration_ms: 3615.328244
  type: 'suite'
  ...
# Subtest: a loop change
    # Subtest: should give the size and both hashes when a branch makes one skill shorter
    ok 1 - should give the size and both hashes when a branch makes one skill shorter
      ---
      duration_ms: 14147.196108
      type: 'test'
      ...
    # Subtest: should not call a text smaller when it is longer or has the same size
    ok 2 - should not call a text smaller when it is longer or has the same size
      ---
      duration_ms: 12751.620488
      type: 'test'
      ...
    # Subtest: should not take a cut case when its name is no case of main
    ok 3 - should not take a cut case when its name is no case of main
      ---
      duration_ms: 10944.082245
      type: 'test'
      ...
    # Subtest: should give no hashes when the change edits no skill or more than one
    ok 4 - should give no hashes when the change edits no skill or more than one
      ---
      duration_ms: 5722.580314
      type: 'test'
      ...
    # Subtest: should be stale when main changed the text, another file of the skill or its rule, or deleted the skill
    ok 5 - should be stale when main changed the text, another file of the skill or its rule, or deleted the skill
      ---
      duration_ms: 4719.859243
      type: 'test'
      ...
    1..5
ok 4 - a loop change
  ---
  duration_ms: 14147.717191
  type: 'suite'
  ...
# Subtest: the cap of today
    # Subtest: should be the size after the smallest merged cut, or the setting when no loop change made the text smaller
    ok 1 - should be the size after the smallest merged cut, or the setting when no loop change made the text smaller
      ---
      duration_ms: 2552.219513
      type: 'test'
      ...
    # Subtest: should forget the cuts from before the last edit of the cap, also when a merge commit brought i
... [cut: the output was 12898 chars; the first and last 4000 are kept] ...
, or the manifest changes more than its version
    ok 6 - should refuse when the SKILL.md is new, deleted or missing, or the manifest changes more than its version
      ---
      duration_ms: 0.251287
      type: 'test'
      ...
    # Subtest: should pass a change over the cap when it makes the text smaller
    ok 7 - should pass a change over the cap when it makes the text smaller
      ---
      duration_ms: 0.110681
      type: 'test'
      ...
    # Subtest: should refuse a change over the cap when it does not make the text smaller
    ok 8 - should refuse a change over the cap when it does not make the text smaller
      ---
      duration_ms: 7.377145
      type: 'test'
      ...
    # Subtest: should never make the cap higher when the sizes of merged changes are random
    ok 9 - should never make the cap higher when the sizes of merged changes are random
      ---
      duration_ms: 1.896993
      type: 'test'
      ...
    1..9
ok 8 - limits of a loop change
  ---
  duration_ms: 12.711885
  type: 'suite'
  ...
# Subtest: replay of 10 real exam tables
    # Subtest: should refuse 5 of 5 damaged skills even when they are shorter and name a case
    ok 1 - should refuse 5 of 5 damaged skills even when they are shorter and name a case
      ---
      duration_ms: 0.715534
      type: 'test'
      ...
    # Subtest: should refuse 5 of 5 copies with no gain when the text is not shorter
    ok 2 - should refuse 5 of 5 copies with no gain when the text is not shorter
      ---
      duration_ms: 0.2791
      type: 'test'
      ...
    # Subtest: should refuse the copies when they are shorter but name no case
    ok 3 - should refuse the copies when they are shorter but name no case
      ---
      duration_ms: 0.237491
      type: 'test'
      ...
    1..3
ok 9 - replay of 10 real exam tables
  ---
  duration_ms: 1.377698
  type: 'suite'
  ...
# Subtest: result comment
    # Subtest: should show the scores in a table and give the same data back when it is read
    ok 1 - should show the scores in a table and give the same data back when it is read
      ---
      duration_ms: 1.366841
      type: 'test'
      ...
    # Subtest: should read a comment of the owner when it has Windows line ends
    ok 2 - should read a comment of the owner when it has Windows line ends
      ---
      duration_ms: 0.283646
      type: 'test'
      ...
    # Subtest: should read a result when it cost nothing and its scores are rounded
    ok 3 - should read a result when it cost nothing and its scores are rounded
      ---
      duration_ms: 0.29389
      type: 'test'
      ...
    # Subtest: should give no result when the sender, the commit or the table is wrong
    ok 4 - should give no result when the sender, the commit or the table is wrong
      ---
      duration_ms: 1.73441
      type: 'test'
      ...
    # Subtest: should never throw or pass when the data of a comment is random
    ok 5 - should never throw or pass when the data of a comment is random
      ---
      duration_ms: 8.58014
      type: 'test'
      ...
    # Subtest: should take the oldest whole result when a commit has more than one
    ok 6 - should take the oldest whole result when a commit has more than one
      ---
      duration_ms: 13.641938
      type: 'test'
      ...
    # Subtest: should tell that a result was edited when any result of the commit changed later
    ok 7 - should tell that a result was edited when any result of the commit changed later
      ---
      duration_ms: 0.305511
      type: 'test'
      ...
    # Subtest: should pass over a partial or older result when a whole one of the commit follows
    ok 8 - should pass over a partial or older result when a whole one of the commit follows
      ---
      duration_ms: 0.18206
      type: 'test'
      ...
    1..8
ok 10 - result comment
  ---
  duration_ms: 26.663582
  type: 'suite'
  ...
1..10
# tests 47
# suites 10
# pass 47
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 24922.026175
```

## Revert
<!-- verify: written by verify.mjs; sha256:8bbc8dcc96573e68 -->
env: cloud (local shell)
run: node --test tools/exam/gate-revert.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Revert
```
TAP version 13
# Subtest: the exam of the last merged loop change
    # Subtest: should examine the last merged loop change one time and go on when it scores the same
    ok 1 - should examine the last merged loop change one time and go on when it scores the same
      ---
      duration_ms: 29037.39524
      type: 'test'
      ...
    # Subtest: should make a revert branch with one commit and end the round when the merged change scores lower
    ok 2 - should make a revert branch with one commit and end the round when the merged change scores lower
      ---
      duration_ms: 27223.353656
      type: 'test'
      ...
    # Subtest: should say why there is no revert branch when main changed the same text or took it back
    ok 3 - should say why there is no revert branch when main changed the same text or took it back
      ---
      duration_ms: 34107.092505
      type: 'test'
      ...
    # Subtest: should say unknown and go on when the merged change has no saved result or its cases changed
    ok 4 - should say unknown and go on when the merged change has no saved result or its cases changed
      ---
      duration_ms: 28643.623857
      type: 'test'
      ...
    # Subtest: should compare with the result of the last round when a closed pull request was opened again for another change
    ok 5 - should compare with the result of the last round when a closed pull request was opened again for another change
      ---
      duration_ms: 32363.692576
      type: 'test'
      ...
    # Subtest: should finish the exam of the merged change first when it was cut short
    ok 6 - should finish the exam of the merged change first when it was cut short
      ---
      duration_ms: 29225.178546
      type: 'test'
      ...
    # Subtest: should open no round when main still has the change that scored lower, and make its revert branch again
    ok 7 - should open no round when main still has the change that scored lower, and make its revert branch again
      ---
      duration_ms: 30590.615671
      type: 'test'
      ...
    # Subtest: should name the revert branch when other commits passed over the text but main has the change again
    ok 8 - should name the revert branch when other commits passed over the text but main has the change again
      ---
      duration_ms: 29474.817737
      type: 'test'
      ...
    # Subtest: should open no round when only a linked rule changed after the change that scored lower
    ok 9 - should open no round when only a linked rule changed after the change that scored lower
      ---
      duration_ms: 28642.740301
      type: 'test'
      ...
    # Subtest: should ask for a revert by hand when the lower change was merged as several commits
    ok 10 - should ask for a revert by hand when the lower change was merged as several commits
      ---
      duration_ms: 30533.477238
      type: 'test'
      ...
    # Subtest: should say unknown and pay nothing when the model is not the one of the posted result
    ok 11 - should say unknown and pay nothing when the model is not the one of the posted result
      ---
      duration_ms: 26733.062168
      type: 'test'
      ...
    1..11
ok 1 - the exam of the last merged loop change
  ---
  duration_ms: 34251.618433
  type: 'suite'
  ...
1..1
# tests 11
# suites 1
# pass 11
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 35354.282776
```

## OneRound
<!-- verify: written by verify.mjs; sha256:33e7a885e5453eff -->
env: cloud (local shell)
run: node --test tools/exam/gate-ledger.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with OneRound
```
TAP version 13
# Subtest: gate memory of a round
    # Subtest: should go on with the cost and the candidates of the pushed round when the container is new
    ok 1 - should go on with the cost and the candidates of the pushed round when the container is new
      ---
      duration_ms: 18618.763462
      type: 'test'
      ...
    # Subtest: should stop when the round file is broken, the folder has changes or another session wrote there
    ok 2 - should stop when the round file is broken, the folder has changes or another session wrote there
      ---
      duration_ms: 22706.561101
      type: 'test'
      ...
    # Subtest: should count the reserved money as spent when a session was lost in an exam
    ok 3 - should count the reserved money as spent when a session was lost in an exam
      ---
      duration_ms: 18049.049755
      type: 'test'
      ...
    # Subtest: should take the step back when the remote refuses its push
    ok 4 - should take the step back when the remote refuses its push
      ---
      duration_ms: 10162.392574
      type: 'test'
      ...
    # Subtest: should count the estimate and keep a readable round when the result of claude has no price or no cases
    ok 5 - should count the estimate and keep a readable round when the result of claude has no price or no cases
      ---
      duration_ms: 23210.402907
      type: 'test'
      ...
    # Subtest: should count nothing and wait when another gate command or another exam runs
    ok 6 - should count nothing and wait when another gate command or another exam runs
      ---
      duration_ms: 16894.004476
      type: 'test'
      ...
    # Subtest: should exit 2 and count nothing when the claude program is missing or has no version
    ok 7 - should exit 2 and count nothing when the claude program is missing or has no version
      ---
      duration_ms: 14675.790513
      type: 'test'
      ...
    # Subtest: should not open a round when a loop pull request is open, and name it
    ok 8 - should not open a round when a loop pull request is open, and name it
      ---
      duration_ms: 9684.938244
      type: 'test'
      ...
    # Subtest: should open the next round when the last one ended
    ok 9 - should open the next round when the last one ended
      ---
      duration_ms: 13365.748987
      type: 'test'
      ...
    # Subtest: should open a round when the open pull requests are of a fork, another branch or its own round
    ok 10 - should open a round when the open pull requests are of a fork, another branch or its own round
      ---
      duration_ms: 9683.282025
      type: 'test'
      ...
    # Subtest: should take the raised cap when it reached main by a merge commit after a cut
    ok 11 - should take the raised cap when it reached main by a merge commit after a cut
      ---
      duration_ms: 9243.764538
      type: 'test'
      ...
    # Subtest: should lower the cap when a cut was merged, and refuse a change over it
    ok 12 - should lower the cap when a cut was merged, and refuse a change over it
      ---
      duration_ms: 21455.956879
      type: 'test'
      ...
    1..12
ok 1 - gate memory of a round
  ---
  duration_ms: 23386.949211
  type: 'suite'
  ...
1..1
# tests 12
# suites 1
# pass 12
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 24691.528086
```

## Replay
<!-- verify: written by verify.mjs; sha256:23f73f8722e78ad3 -->
env: cloud (local shell)
run: node --test tools/exam/verdict.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Replay
```
TAP version 13
# Subtest: verdict of a change
    # Subtest: should pass as add when a case that main fails now passes
    ok 1 - should pass as add when a case that main fails now passes
      ---
      duration_ms: 1.913623
      type: 'test'
      ...
    # Subtest: should refuse when another score falls while the new case passes
    ok 2 - should refuse when another score falls while the new case passes
      ---
      duration_ms: 0.411163
      type: 'test'
      ...
    # Subtest: should refuse an add when the gain is not more than the noise or one failed run
    ok 3 - should refuse an add when the gain is not more than the noise or one failed run
      ---
      duration_ms: 5.321272
      type: 'test'
      ...
    # Subtest: should pass as cut when all scores are the same, the text is smaller and a practice case on main is named
    ok 4 - should pass as cut when all scores are the same, the text is smaller and a practice case on main is named
      ---
      duration_ms: 0.252872
      type: 'test'
      ...
    # Subtest: should refuse a cut when it names no practice case of its skill on main
    ok 5 - should refuse a cut when it names no practice case of its skill on main
      ---
      duration_ms: 0.399458
      type: 'test'
      ...
    # Subtest: should refuse a change when it is neither an add nor a cut
    ok 6 - should refuse a change when it is neither an add nor a cut
      ---
      duration_ms: 0.193114
      type: 'test'
      ...
    # Subtest: should judge the practice side only when a candidate has not taken the hidden exam
    ok 7 - should judge the practice side only when a candidate has not taken the hidden exam
      ---
      duration_ms: 0.180542
      type: 'test'
      ...
    # Subtest: should give only the reasons of the files when no single SKILL.md changed
    ok 8 - should give only the reasons of the files when no single SKILL.md changed
      ---
      duration_ms: 0.224198
      type: 'test'
      ...
    # Subtest: should refuse when the tables are of another skill, partial or of another setup
    ok 9 - should refuse when the tables are of another skill, partial or of another setup
      ---
      duration_ms: 0.300618
      type: 'test'
      ...
    1..9
ok 1 - verdict of a change
  ---
  duration_ms: 12.674803
  type: 'suite'
  ...
# Subtest: limits of a loop change
    # Subtest: should have no reason when one SKILL.md and the plugin version change
    ok 1 - should have no reason when one SKILL.md and the plugin version change
      ---
      duration_ms: 0.2114
      type: 'test'
      ...
    # Subtest: should name the limit and the real number when a limit is broken
    ok 2 - should name the limit and the real number when a limit is broken
      ---
      duration_ms: 0.248933
      type: 'test'
      ...
    # Subtest: should pass a change when each number is equal to its limit
    ok 3 - should pass a change when each number is equal to its limit
      ---
      duration_ms: 0.083873
      type: 'test'
      ...
    # Subtest: should find the skill when exactly one SKILL.md of main is edited
    ok 4 - should find the skill when exactly one SKILL.md of main is edited
      ---
      duration_ms: 0.097625
      type: 'test'
      ...
    # Subtest: should refuse and name the file when a change has a file that the exam cannot see
    ok 5 - should refuse and name the file when a change has a file that the exam cannot see
      ---
      duration_ms: 0.229691
      type: 'test'
      ...
    # Subtest: should refuse when the SKILL.md is new, deleted or missing, or the manifest changes more than its version
    ok 6 - should refuse when the SKILL.md is new, deleted or missing, or the manifest changes more than its version
      ---
      duration_ms: 0.141544
      type: 'test'
      ...
    # Subtest: should pass a change over the cap when it makes the text smaller
    ok 7 - should pass a change over the cap when it makes the text smaller
      ---
      duration_ms: 0.057961
      type: 'test'
      ...
    # Subtest: should refuse a change over the cap when it does not make the text smaller
    ok 8 - should refuse a change over the cap when it does not make the text smaller
      ---
      duration_ms: 0.058106
      type: 'test'
      ...
    # Subtest: should never make the cap higher when the sizes of merged changes are random
    ok 9 - should never make the cap higher when the sizes of merged changes are random
      ---
      duration_ms: 2.539153
      type: 'test'
      ...
    1..9
ok 2 - limits of a loop change
  ---
  duration_ms: 3.926995
  type: 'suite'
  ...
# Subtest: replay of 10 real exam tables
    # Subtest: should refuse 5 of 5 damaged skills even when they are shorter and name a case
    ok 1 - should refuse 5 of 5 damaged skills even when they are shorter and name a case
      ---
      duration_ms: 0.358171
      type: 'test'
      ...
    # Subtest: should refuse 5 of 5 copies with no gain when the text is not shorter
    ok 2 - should refuse 5 of 5 copies with no gain when the text is not shorter
      ---
      duration_ms: 0.170828
      type: 'test'
      ...
    # Subtest: should refuse the copies when they are shorter but name no case
    ok 3 - should refuse the copies when they are shorter but name no case
      ---
      duration_ms: 0.10898
      type: 'test'
      ...
    1..3
ok 3 - replay of 10 real exam tables
  ---
  duration_ms: 0.72677
  type: 'suite'
  ...
# Subtest: result comment
    # Subtest: should show the scores in a table and give the same data back when it is read
    ok 1 - should show the scores in a table and give the same data back when it is read
      ---
      duration_ms: 4.207453
      type: 'test'
      ...
    # Subtest: should read a comment of the owner when it has Windows line ends
    ok 2 - should read a comment of the owner when it has Windows line ends
      ---
      duration_ms: 0.228492
      type: 'test'
      ...
    # Subtest: should read a result when it cost nothing and its scores are rounded
    ok 3 - should read a result when it cost nothing and its scores are rounded
      ---
      duration_ms: 0.191475
      type: 'test'
      ...
    # Subtest: should give no result when the sender, the commit or the table is wrong
    ok 4 - should give no result when the sender, the commit or the table is wrong
      ---
      duration_ms: 1.044912
      type: 'test'
      ...
    # Subtest: should never throw or pass when the data of a comment is random
    ok 5 - should never throw or pass when the data of a comment is random
      ---
      duration_ms: 6.641957
      type: 'test'
      ...
    # Subtest: should take the oldest whole result when a commit has more than one
    ok 6 - should take the oldest whole result when a commit has more than one
      ---
      duration_ms: 10.082969
      type: 'test'
      ...
    # Subtest: should tell that a result was edited when any result of the commit changed later
    ok 7 - should tell that a result was edited when any result of the commit changed later
      ---
      duration_ms: 0.274951
      type: 'test'
      ...
    # Subtest: should pass over a partial or older result when a whole one of the commit follows
    ok 8 - should pass over a partial or older result when a whole one of the commit follows
      ---
      duration_ms: 0.236927
      type: 'test'
      ...
    1..8
ok 4 - result comment
  ---
  duration_ms: 23.135962
  type: 'suite'
  ...
1..4
# tests 29
# suites 4
# pass 29
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 217.136666
```

## NoShip
<!-- verify: written by verify.mjs; sha256:53ee6c8fcfbdf8e0 -->
env: cloud (local shell)
run: node --test tools/exam/noship.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with NoShip
```
TAP version 13
# Subtest: what the plugin ships
    # Subtest: should not name the exam when the plugin manifest and its hooks are read
    ok 1 - should not name the exam when the plugin manifest and its hooks are read
      ---
      duration_ms: 3.90451
      type: 'test'
      ...
    # Subtest: should have no exam skill and no exam hook when the shipped folders are listed
    ok 2 - should have no exam skill and no exam hook when the shipped folders are listed
      ---
      duration_ms: 1.119439
      type: 'test'
      ...
    # Subtest: should have no exam flag when the README is read
    ok 3 - should have no exam flag when the README is read
      ---
      duration_ms: 0.631622
      type: 'test'
      ...
    # Subtest: should still hold the 57 old cases when the evals.json files are counted
    ok 4 - should still hold the 57 old cases when the evals.json files are counted
      ---
      duration_ms: 0.778137
      type: 'test'
      ...
    1..4
ok 1 - what the plugin ships
  ---
  duration_ms: 7.612616
  type: 'suite'
  ...
# Subtest: what CI runs
    # Subtest: should never start a real eval or hold a model key when any workflow is read
    ok 1 - should never start a real eval or hold a model key when any workflow is read
      ---
      duration_ms: 6.169583
      type: 'test'
      ...
    1..1
ok 2 - what CI runs
  ---
  duration_ms: 6.297492
  type: 'suite'
  ...
# Subtest: the workflows that judge a pull request
    # Subtest: should start from main and set their own check when the test workflow of a pull request starts
    ok 1 - should start from main and set their own check when the test workflow of a pull request starts
      ---
      duration_ms: 0.746521
      type: 'test'
      ...
    # Subtest: should judge again when a comment changes or main moves
    ok 2 - should judge again when a comment changes or main moves
      ---
      duration_ms: 0.392992
      type: 'test'
      ...
    # Subtest: should be able to write only commit statuses when their permissions are read
    ok 3 - should be able to write only commit statuses when their permissions are read
      ---
      duration_ms: 0.610475
      type: 'test'
      ...
    # Subtest: should never check out the pull request or put its text into a script when their steps are read
    ok 4 - should never check out the pull request or put its text into a script when their steps are read
      ---
      duration_ms: 0.410761
      type: 'test'
      ...
    1..4
ok 3 - the workflows that judge a pull request
  ---
  duration_ms: 2.57826
  type: 'suite'
  ...
1..3
# tests 9
# suites 3
# pass 9
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 207.144501
```

## CiFree
<!-- verify: written by verify.mjs; sha256:5e220b079c7fdaa6 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/e5d1bf998e85980524de0661b86edb10db8f69af/check-runs (check "node 24 on ubuntu-latest (shard 1/2)")
result: pass
expect: exit 0
```
name: node 24 on ubuntu-latest (shard 1/2)
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/51559156101/job/159349788750
```

## Trial
<!-- verify: written by verify.mjs; sha256:0e363edbd8e33303 -->
env: cloud (local shell)
run: gh api repos/PNNutkung/skills/pulls/139 --jq '"#\(.number) \(.state) merged=\(.merged)"' && gh api repos/PNNutkung/skills/commits/32fa3225ef7f3a4e43bc03126620e8fc54654d82/statuses --jq '[.[]|select(.context=="exam-gate")][0]|"\(.creator.login) \(.context) \(.state): \(.description)"' && gh api repos/PNNutkung/skills/pulls/140 --jq '"#\(.number) \(.state) merged=\(.merged)"' && gh api repos/PNNutkung/skills/commits/625b85ed77e651646436402184e02e36473502fa/statuses --jq '[.[]|select(.context=="exam-gate")][0]|"\(.creator.login) \(.context) \(.state): \(.description)"'
result: pass
expect: exit 0; regex /^#139 closed merged=false\ngithub-actions\[bot\] exam-gate success: add: .+\n#140 closed merged=false\ngithub-actions\[bot\] exam-gate success: cut: .+$/m
```
#139 closed merged=false
github-actions[bot] exam-gate success: add: dev-workflow scores higher
#140 closed merged=false
github-actions[bot] exam-gate success: cut: same scores, less text (branch-summary/detached-head)
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:8c33a538216d5975 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| bad or useless changes that the gate refuses (saved real tables) | 0 of 10 (no gate) | 10 of 10 | Replay, Sender, Limits | met |
| real good changes that pass the gate (one add, one cut) | 0 of 2 | 2 of 2 | Trial, NewCase, CutPass | met |
