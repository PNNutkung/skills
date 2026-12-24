# Verify: rsi-gate-files (ADR 0039)

## PropFile
<!-- verify: written by verify.mjs; sha256:d77d021978ad3ec7 -->
env: cloud (local shell)
run: node --test tools/exam/change.test.mjs tools/exam/places.test.mjs tools/exam/proposer.e2e.test.mjs tools/exam/verdict.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with PropFile
```
TAP version 13
# Subtest: commits of a change
    # Subtest: should fetch main and a pushed commit when they are only on the remote
    ok 1 - should fetch main and a pushed commit when they are only on the remote
      ---
      duration_ms: 1600.998714
      type: 'test'
      ...
    1..1
ok 1 - commits of a change
  ---
  duration_ms: 1601.89105
  type: 'suite'
  ...
# Subtest: text size and hashes
    # Subtest: should count only the .md text of skills and rules when it measures a commit
    ok 1 - should count only the .md text of skills and rules when it measures a commit
      ---
      duration_ms: 1206.565366
      type: 'test'
      ...
    # Subtest: should count the .md files of the proposer when it measures a commit
    ok 2 - should count the .md files of the proposer when it measures a commit
      ---
      duration_ms: 2477.201849
      type: 'test'
      ...
    # Subtest: should count nothing else of .claude/ when it measures a commit
    ok 3 - should count nothing else of .claude/ when it measures a commit
      ---
      duration_ms: 3025.587543
      type: 'test'
      ...
    # Subtest: should change only the hash of the proposer when its file changes
    ok 4 - should change only the hash of the proposer when its file changes
      ---
      duration_ms: 2579.894416
      type: 'test'
      ...
    # Subtest: should give the hash of the files of the skill and its linked rule when it reads a commit
    ok 5 - should give the hash of the files of the skill and its linked rule when it reads a commit
      ---
      duration_ms: 1110.113663
      type: 'test'
      ...
    1..5
ok 2 - text size and hashes
  ---
  duration_ms: 3786.683983
  type: 'suite'
  ...
# Subtest: files of a change
    # Subtest: should give each file with its state and line counts when a commit adds, edits, deletes and moves files
    ok 1 - should give each file with its state and line counts when a commit adds, edits, deletes and moves files
      ---
      duration_ms: 9349.68356
      type: 'test'
      ...
    # Subtest: should mark a symlink and a submodule as links when a change adds them as wiki pages
    ok 2 - should mark a symlink and a submodule as links when a change adds them as wiki pages
      ---
      duration_ms: 8920.373036
      type: 'test'
      ...
    # Subtest: should tell a change of only the version from any other edit when the plugin file changes
    ok 3 - should tell a change of only the version from any other edit when the plugin file changes
      ---
      duration_ms: 9520.108989
      type: 'test'
      ...
    # Subtest: should throw a usage error when the commit has no common commit with main
    ok 4 - should throw a usage error when the commit has no common commit with main
      ---
      duration_ms: 1660.937035
      type: 'test'
      ...
    # Subtest: should tell a judged path from another one when it matches the patterns
    ok 5 - should tell a judged path from another one when it matches the patterns
      ---
      duration_ms: 1327.509328
      type: 'test'
      ...
    1..5
ok 3 - files of a change
  ---
  duration_ms: 11010.983202
  type: 'suite'
  ...
# Subtest: a loop change
    # Subtest: should give the size and both hashes when a branch makes one skill shorter
    ok 1 - should give the size and both hashes when a branch makes one skill shorter
      ---
      duration_ms: 14782.225417
      type: 'test'
      ...
    # Subtest: should not call a text smaller when it is longer or has the same size
    ok 2 - should not call a text smaller when it is longer or has the same size
      ---
      duration_ms: 12886.630545
      type: 'test'
      ...
    # Subtest: should not take a cut case when its name is no case of main
    ok 3 - should not take a cut case when its name is no case of main
      ---
      duration_ms: 14803.99465
      type: 'test'
      ...
    # Subtest: should give no hashes when the change edits no skill or more than one
    ok 4 - should give no hashes
... [cut: the output was 25270 chars; the first and last 4000 are kept] ...
  ...
# Subtest: replay of 10 real exam tables
    # Subtest: should refuse 5 of 5 damaged skills even when they are shorter and name a case
    ok 1 - should refuse 5 of 5 damaged skills even when they are shorter and name a case
      ---
      duration_ms: 0.549131
      type: 'test'
      ...
    # Subtest: should refuse 5 of 5 copies with no gain when the text is not shorter
    ok 2 - should refuse 5 of 5 copies with no gain when the text is not shorter
      ---
      duration_ms: 3.625559
      type: 'test'
      ...
    # Subtest: should refuse the copies when they are shorter but name no case
    ok 3 - should refuse the copies when they are shorter but name no case
      ---
      duration_ms: 0.316534
      type: 'test'
      ...
    1..3
ok 16 - replay of 10 real exam tables
  ---
  duration_ms: 4.650851
  type: 'suite'
  ...
# Subtest: result comment
    # Subtest: should show the scores in a table and give the same data back when it is read
    ok 1 - should show the scores in a table and give the same data back when it is read
      ---
      duration_ms: 3.198275
      type: 'test'
      ...
    # Subtest: should read a comment of the owner when it has Windows line ends
    ok 2 - should read a comment of the owner when it has Windows line ends
      ---
      duration_ms: 0.271374
      type: 'test'
      ...
    # Subtest: should read a result when it cost nothing and its scores are rounded
    ok 3 - should read a result when it cost nothing and its scores are rounded
      ---
      duration_ms: 0.496747
      type: 'test'
      ...
    # Subtest: should read the comment of a round from before ADR 0039 when it is asked for its commit
    ok 4 - should read the comment of a round from before ADR 0039 when it is asked for its commit
      ---
      duration_ms: 0.427048
      type: 'test'
      ...
    # Subtest: should not take an old comment when it is of another commit or cut short
    ok 5 - should not take an old comment when it is of another commit or cut short
      ---
      duration_ms: 0.359788
      type: 'test'
      ...
    # Subtest: should take the result of an earlier commit when that commit holds the same text
    ok 6 - should take the result of an earlier commit when that commit holds the same text
      ---
      duration_ms: 35.417135
      type: 'test'
      ...
    # Subtest: should take no result and still see an edited one when the text has other commits
    ok 7 - should take no result and still see an edited one when the text has other commits
      ---
      duration_ms: 0.705191
      type: 'test'
      ...
    # Subtest: should give no result when the sender, the commit or the table is wrong
    ok 8 - should give no result when the sender, the commit or the table is wrong
      ---
      duration_ms: 14.233308
      type: 'test'
      ...
    # Subtest: should never throw or pass when the data of a comment is random
    ok 9 - should never throw or pass when the data of a comment is random
      ---
      duration_ms: 35.807495
      type: 'test'
      ...
    # Subtest: should take the oldest whole result when a commit has more than one
    ok 10 - should take the oldest whole result when a commit has more than one
      ---
      duration_ms: 0.424881
      type: 'test'
      ...
    # Subtest: should tell that a result was edited when any result of the commit changed later
    ok 11 - should tell that a result was edited when any result of the commit changed later
      ---
      duration_ms: 0.288254
      type: 'test'
      ...
    # Subtest: should pass over a partial or older result when a whole one of the commit follows
    ok 12 - should pass over a partial or older result when a whole one of the commit follows
      ---
      duration_ms: 0.213234
      type: 'test'
      ...
    1..12
ok 17 - result comment
  ---
  duration_ms: 94.605064
  type: 'suite'
  ...
1..17
# tests 92
# suites 17
# pass 92
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 54750.73312
```

## PropExam
<!-- verify: written by verify.mjs; sha256:57f4d76b1a221458 -->
env: cloud (local shell)
run: node --test tools/exam/change.test.mjs tools/exam/places.test.mjs tools/exam/proposer.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with PropExam
```
TAP version 13
# Subtest: commits of a change
    # Subtest: should fetch main and a pushed commit when they are only on the remote
    ok 1 - should fetch main and a pushed commit when they are only on the remote
      ---
      duration_ms: 1616.064298
      type: 'test'
      ...
    1..1
ok 1 - commits of a change
  ---
  duration_ms: 1617.214286
  type: 'suite'
  ...
# Subtest: text size and hashes
    # Subtest: should count only the .md text of skills and rules when it measures a commit
    ok 1 - should count only the .md text of skills and rules when it measures a commit
      ---
      duration_ms: 1208.258078
      type: 'test'
      ...
    # Subtest: should count the .md files of the proposer when it measures a commit
    ok 2 - should count the .md files of the proposer when it measures a commit
      ---
      duration_ms: 2598.403091
      type: 'test'
      ...
    # Subtest: should count nothing else of .claude/ when it measures a commit
    ok 3 - should count nothing else of .claude/ when it measures a commit
      ---
      duration_ms: 3513.065519
      type: 'test'
      ...
    # Subtest: should change only the hash of the proposer when its file changes
    ok 4 - should change only the hash of the proposer when its file changes
      ---
      duration_ms: 3026.732804
      type: 'test'
      ...
    # Subtest: should give the hash of the files of the skill and its linked rule when it reads a commit
    ok 5 - should give the hash of the files of the skill and its linked rule when it reads a commit
      ---
      duration_ms: 1455.867868
      type: 'test'
      ...
    1..5
ok 2 - text size and hashes
  ---
  duration_ms: 4235.353408
  type: 'suite'
  ...
# Subtest: files of a change
    # Subtest: should give each file with its state and line counts when a commit adds, edits, deletes and moves files
    ok 1 - should give each file with its state and line counts when a commit adds, edits, deletes and moves files
      ---
      duration_ms: 9424.677468
      type: 'test'
      ...
    # Subtest: should mark a symlink and a submodule as links when a change adds them as wiki pages
    ok 2 - should mark a symlink and a submodule as links when a change adds them as wiki pages
      ---
      duration_ms: 9033.856393
      type: 'test'
      ...
    # Subtest: should tell a change of only the version from any other edit when the plugin file changes
    ok 3 - should tell a change of only the version from any other edit when the plugin file changes
      ---
      duration_ms: 9402.046473
      type: 'test'
      ...
    # Subtest: should throw a usage error when the commit has no common commit with main
    ok 4 - should throw a usage error when the commit has no common commit with main
      ---
      duration_ms: 1479.613899
      type: 'test'
      ...
    # Subtest: should tell a judged path from another one when it matches the patterns
    ok 5 - should tell a judged path from another one when it matches the patterns
      ---
      duration_ms: 1194.497994
      type: 'test'
      ...
    1..5
ok 3 - files of a change
  ---
  duration_ms: 10904.815156
  type: 'suite'
  ...
# Subtest: a loop change
    # Subtest: should give the size and both hashes when a branch makes one skill shorter
    ok 1 - should give the size and both hashes when a branch makes one skill shorter
      ---
      duration_ms: 14651.77843
      type: 'test'
      ...
    # Subtest: should not call a text smaller when it is longer or has the same size
    ok 2 - should not call a text smaller when it is longer or has the same size
      ---
      duration_ms: 12748.189446
      type: 'test'
      ...
    # Subtest: should not take a cut case when its name is no case of main
    ok 3 - should not take a cut case when its name is no case of main
      ---
      duration_ms: 14421.227271
      type: 'test'
      ...
    # Subtest: should give no hashes when the change edits no skill or more than one
    ok 4 - should give no hash
... [cut: the output was 15282 chars; the first and last 4000 are kept] ...
 ok 2 - should say why when a page is the second one, is on main already or the index changes alone
      ---
      duration_ms: 0.561606
      type: 'test'
      ...
    # Subtest: should refuse the index when it loses more than 3 lines, and any wiki file that is a link
    ok 3 - should refuse the index when it loses more than 3 lines, and any wiki file that is a link
      ---
      duration_ms: 0.350183
      type: 'test'
      ...
    # Subtest: should give each reason one time when two rules are broken
    ok 4 - should give each reason one time when two rules are broken
      ---
      duration_ms: 0.336807
      type: 'test'
      ...
    # Subtest: should take only the pages, the notes and the index as wiki files when the path looks alike
    ok 5 - should take only the pages, the notes and the index as wiki files when the path looks alike
      ---
      duration_ms: 0.362908
      type: 'test'
      ...
    1..5
ok 11 - the wiki files of a loop change
  ---
  duration_ms: 2.986507
  type: 'suite'
  ...
# Subtest: the proposer in the exam
    # Subtest: should score the proposer as one more skill and keep the other rows when its file is in the commit
    ok 1 - should score the proposer as one more skill and keep the other rows when its file is in the commit
      ---
      duration_ms: 3362.129489
      type: 'test'
      ...
    # Subtest: should exit 2 and ask nothing when a skill of the plugin has the name of the proposer
    ok 2 - should exit 2 and ask nothing when a skill of the plugin has the name of the proposer
      ---
      duration_ms: 557.697174
      type: 'test'
      ...
    # Subtest: should exit 2 and ask nothing when the folder of the proposer holds a symlink
    ok 3 - should exit 2 and ask nothing when the folder of the proposer holds a symlink
      ---
      duration_ms: 951.615948
      type: 'test'
      ...
    # Subtest: should know no proposer when the commit has no file of it
    ok 4 - should know no proposer when the commit has no file of it
      ---
      duration_ms: 1713.294226
      type: 'test'
      ...
    # Subtest: should load no other skill of .claude/ when the commit has one
    ok 5 - should load no other skill of .claude/ when the commit has one
      ---
      duration_ms: 1629.705629
      type: 'test'
      ...
    # Subtest: should exit 2 when the proposer is asked for and the commit has none
    ok 6 - should exit 2 when the proposer is asked for and the commit has none
      ---
      duration_ms: 477.918333
      type: 'test'
      ...
    1..6
ok 12 - the proposer in the exam
  ---
  duration_ms: 3363.648319
  type: 'suite'
  ...
# Subtest: the proposer in a round
    # Subtest: should go from the exam to a green check when a loop change makes the proposer shorter
    ok 1 - should go from the exam to a green check when a loop change makes the proposer shorter
      ---
      duration_ms: 23211.467198
      type: 'test'
      ...
    # Subtest: should refuse with no model call when the plugin gets a new version for the proposer
    ok 2 - should refuse with no model call when the plugin gets a new version for the proposer
      ---
      duration_ms: 12363.125419
      type: 'test'
      ...
    # Subtest: should refuse a longer proposer with no model call when the text goes one byte over the cap
    ok 3 - should refuse a longer proposer with no model call when the text goes one byte over the cap
      ---
      duration_ms: 11376.995638
      type: 'test'
      ...
    # Subtest: should make a revert that keeps the plugin version when a merged change of the proposer scores lower
    ok 4 - should make a revert that keeps the plugin version when a merged change of the proposer scores lower
      ---
      duration_ms: 18178.117006
      type: 'test'
      ...
    1..4
ok 13 - the proposer in a round
  ---
  duration_ms: 29589.19799
  type: 'suite'
  ...
1..13
# tests 53
# suites 13
# pass 53
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 54696.759038
```

## PropNone
<!-- verify: written by verify.mjs; sha256:4c3db286b21557e9 -->
env: cloud (local shell)
run: node --test tools/exam/proposer.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with PropNone
```
TAP version 13
# Subtest: the proposer in the exam
    # Subtest: should score the proposer as one more skill and keep the other rows when its file is in the commit
    ok 1 - should score the proposer as one more skill and keep the other rows when its file is in the commit
      ---
      duration_ms: 3118.251066
      type: 'test'
      ...
    # Subtest: should exit 2 and ask nothing when a skill of the plugin has the name of the proposer
    ok 2 - should exit 2 and ask nothing when a skill of the plugin has the name of the proposer
      ---
      duration_ms: 498.428631
      type: 'test'
      ...
    # Subtest: should exit 2 and ask nothing when the folder of the proposer holds a symlink
    ok 3 - should exit 2 and ask nothing when the folder of the proposer holds a symlink
      ---
      duration_ms: 901.383227
      type: 'test'
      ...
    # Subtest: should know no proposer when the commit has no file of it
    ok 4 - should know no proposer when the commit has no file of it
      ---
      duration_ms: 1398.669807
      type: 'test'
      ...
    # Subtest: should load no other skill of .claude/ when the commit has one
    ok 5 - should load no other skill of .claude/ when the commit has one
      ---
      duration_ms: 1126.211209
      type: 'test'
      ...
    # Subtest: should exit 2 when the proposer is asked for and the commit has none
    ok 6 - should exit 2 when the proposer is asked for and the commit has none
      ---
      duration_ms: 645.876716
      type: 'test'
      ...
    1..6
ok 1 - the proposer in the exam
  ---
  duration_ms: 3119.391718
  type: 'suite'
  ...
# Subtest: the proposer in a round
    # Subtest: should go from the exam to a green check when a loop change makes the proposer shorter
    ok 1 - should go from the exam to a green check when a loop change makes the proposer shorter
      ---
      duration_ms: 20474.918556
      type: 'test'
      ...
    # Subtest: should refuse with no model call when the plugin gets a new version for the proposer
    ok 2 - should refuse with no model call when the plugin gets a new version for the proposer
      ---
      duration_ms: 10429.494178
      type: 'test'
      ...
    # Subtest: should refuse a longer proposer with no model call when the text goes one byte over the cap
    ok 3 - should refuse a longer proposer with no model call when the text goes one byte over the cap
      ---
      duration_ms: 9795.653181
      type: 'test'
      ...
    # Subtest: should make a revert that keeps the plugin version when a merged change of the proposer scores lower
    ok 4 - should make a revert that keeps the plugin version when a merged change of the proposer scores lower
      ---
      duration_ms: 16371.484629
      type: 'test'
      ...
    1..4
ok 2 - the proposer in a round
  ---
  duration_ms: 26210.05432
  type: 'suite'
  ...
1..2
# tests 10
# suites 2
# pass 10
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 31459.469098
```

## PropLock
<!-- verify: written by verify.mjs; sha256:6d2dd077d6a628dd -->
env: cloud (local shell)
run: node --test tools/exam/lock.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with PropLock
```
TAP version 13
# Subtest: path globs
    # Subtest: should match any depth for ** and one segment for * when a path is under the glob
    ok 1 - should match any depth for ** and one segment for * when a path is under the glob
      ---
      duration_ms: 1.300629
      type: 'test'
      ...
    # Subtest: should not match when only a part of the path fits the glob
    ok 2 - should not match when only a part of the path fits the glob
      ---
      duration_ms: 0.365918
      type: 'test'
      ...
    # Subtest: should read regex characters as plain text when a glob holds them
    ok 3 - should read regex characters as plain text when a glob holds them
      ---
      duration_ms: 0.260815
      type: 'test'
      ...
    1..3
ok 1 - path globs
  ---
  duration_ms: 3.505945
  type: 'suite'
  ...
# Subtest: lock verdict
    # Subtest: should be ok and list the files sorted when only one side changed
    ok 1 - should be ok and list the files sorted when only one side changed
      ---
      duration_ms: 1.230412
      type: 'test'
      ...
    # Subtest: should not be ok when both sides have a file
    ok 2 - should not be ok when both sides have a file
      ---
      duration_ms: 0.244205
      type: 'test'
      ...
    # Subtest: should count a file as locked only when it matches both globs
    ok 3 - should count a file as locked only when it matches both globs
      ---
      duration_ms: 0.241136
      type: 'test'
      ...
    # Subtest: should give the same answer for any order and swap the sides with the globs when the files are random
    ok 4 - should give the same answer for any order and swap the sides with the globs when the files are random
      ---
      duration_ms: 67.220784
      type: 'test'
      ...
    1..4
ok 2 - lock verdict
  ---
  duration_ms: 69.457401
  type: 'suite'
  ...
# Subtest: lock command line
    # Subtest: should exit 0 with one JSON line when the changed files are on one side
    ok 1 - should exit 0 with one JSON line when the changed files are on one side
      ---
      duration_ms: 77.070361
      type: 'test'
      ...
    # Subtest: should exit 1 and name both files and the fix when a skill and an exam file change together
    ok 2 - should exit 1 and name both files and the fix when a skill and an exam file change together
      ---
      duration_ms: 68.385651
      type: 'test'
      ...
    # Subtest: should exit 0 when only the proposer changes
    ok 3 - should exit 0 when only the proposer changes
      ---
      duration_ms: 53.719024
      type: 'test'
      ...
    # Subtest: should exit 1 when the proposer changes together with its cases or the gate
    ok 4 - should exit 1 when the proposer changes together with its cases or the gate
      ---
      duration_ms: 227.721746
      type: 'test'
      ...
    # Subtest: should not take another skill of .claude/ as judged when it changes with the exam
    ok 5 - should not take another skill of .claude/ as judged when it changes with the exam
      ---
      duration_ms: 77.358928
      type: 'test'
      ...
    # Subtest: should exit 2 when fewer distinct files arrive than GitHub reports
    ok 6 - should exit 2 when fewer distinct files arrive than GitHub reports
      ---
      duration_ms: 197.184276
      type: 'test'
      ...
    # Subtest: should accept more lines than files when a rename gives both paths
    ok 7 - should accept more lines than files when a rename gives both paths
      ---
      duration_ms: 148.852493
      type: 'test'
      ...
    # Subtest: should exit 0 when no file changed and none is expected
    ok 8 - should exit 0 when no file changed and none is expected
      ---
      duration_ms: 88.92198
      type: 'test'
      ...
    # Subtest: should exit 2 when --expect is missing or not a number
    ok 9 - should exit 2 when --expect is missing or not a number
      ---
      duration_ms: 427.556167
      type: 'test'
      ...
    1..9
ok 3 - lock command line
  ---
  duration_ms: 1367.500957
  type: 'suite'
  ...
1..3
# tests 16
# suites 3
# pass 16
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1611.546858
```

## PropShip
<!-- verify: written by verify.mjs; sha256:5991a54224afae65 -->
env: cloud (local shell)
run: node --test tools/exam/noship.test.mjs tools/exam/places.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with PropShip
```
TAP version 13
# Subtest: what the plugin ships
    # Subtest: should not name the exam when the plugin manifest and its hooks are read
    ok 1 - should not name the exam when the plugin manifest and its hooks are read
      ---
      duration_ms: 1.126166
      type: 'test'
      ...
    # Subtest: should have no exam skill and no exam hook when the shipped folders are listed
    ok 2 - should have no exam skill and no exam hook when the shipped folders are listed
      ---
      duration_ms: 1.632474
      type: 'test'
      ...
    # Subtest: should have no exam flag when the README is read
    ok 3 - should have no exam flag when the README is read
      ---
      duration_ms: 0.328031
      type: 'test'
      ...
    # Subtest: should ship no proposer when the folders of the plugin are listed
    ok 4 - should ship no proposer when the folders of the plugin are listed
      ---
      duration_ms: 0.199061
      type: 'test'
      ...
    # Subtest: should hide each skill of .claude/skills/ from npx when it has a SKILL.md
    ok 5 - should hide each skill of .claude/skills/ from npx when it has a SKILL.md
      ---
      duration_ms: 0.141351
      type: 'test'
      ...
    # Subtest: should still hold the 57 old cases when the evals.json files are counted
    ok 6 - should still hold the 57 old cases when the evals.json files are counted
      ---
      duration_ms: 0.474351
      type: 'test'
      ...
    1..6
ok 1 - what the plugin ships
  ---
  duration_ms: 5.028565
  type: 'suite'
  ...
# Subtest: what CI runs
    # Subtest: should never start a real eval or hold a model key when any workflow is read
    ok 1 - should never start a real eval or hold a model key when any workflow is read
      ---
      duration_ms: 4.150119
      type: 'test'
      ...
    # Subtest: should use the fake claude and the fake gh when an end-to-end test of the exam starts a program
    ok 2 - should use the fake claude and the fake gh when an end-to-end test of the exam starts a program
      ---
      duration_ms: 2.754067
      type: 'test'
      ...
    # Subtest: should stop with an error when the exam gives the fake claude a flag that the tests do not know
    ok 3 - should stop with an error when the exam gives the fake claude a flag that the tests do not know
      ---
      duration_ms: 0.251282
      type: 'test'
      ...
    1..3
ok 2 - what CI runs
  ---
  duration_ms: 7.463655
  type: 'suite'
  ...
# Subtest: the workflows that judge a pull request
    # Subtest: should start from main and set their own check when the test workflow of a pull request starts
    ok 1 - should start from main and set their own check when the test workflow of a pull request starts
      ---
      duration_ms: 4.404474
      type: 'test'
      ...
    # Subtest: should judge again when a comment changes or main moves
    ok 2 - should judge again when a comment changes or main moves
      ---
      duration_ms: 7.664371
      type: 'test'
      ...
    # Subtest: should be able to write only commit statuses when their permissions are read
    ok 3 - should be able to write only commit statuses when their permissions are read
      ---
      duration_ms: 0.472932
      type: 'test'
      ...
    # Subtest: should never check out the pull request or put its text into a script when their steps are read
    ok 4 - should never check out the pull request or put its text into a script when their steps are read
      ---
      duration_ms: 0.206772
      type: 'test'
      ...
    1..4
ok 3 - the workflows that judge a pull request
  ---
  duration_ms: 12.958133
  type: 'suite'
  ...
# Subtest: the folder of a skill
    # Subtest: should find the skill of a SKILL.md when it is in skills/ or is the proposer
    ok 1 - should find the skill of a SKILL.md when it is in skills/ or is the proposer
      ---
      duration_ms: 2.82227
      type: 'test'
      ...
    # Subtest: should find no skill when the path is another file or another folder of .claude/
    ok 2 - should find no skill when the path is another file or another folder of .claude/
      ---
      duration_ms: 0.271827
      type: 'test'
      ...
    # Subtest: should throw a usage error when a skill of the plugin has the name of the proposer
    ok 3 - should throw a usage error when a skill of the plugin has the name of the proposer
      ---
      duration_ms: 0.594617
      type: 'test'
      ...
    # Subtest: should give the path of the repo when a file of the temporary plugin belongs to the proposer
    ok 4 - should give the path of the repo when a file of the temporary plugin belongs to the proposer
      ---
      duration_ms: 0.263897
      type: 'test'
      ...
    1..4
ok 4 - the folder of a skill
  ---
  duration_ms: 12.045418
  type: 'suite'
  ...
# Subtest: the internal mark of a skill
    # Subtest: should see the mark when the metadata of the front matter has it
    ok 1 - should see the mark when the metadata of the front matter has it
      ---
      duration_ms: 1.549576
      type: 'test'
      ...
    # Subtest: should not see the mark when it is false, in the body or under another key
    ok 2 - should not see the mark when it is false, in the body or under another key
      ---
      duration_ms: 0.24757
      type: 'test'
      ...
    1..2
ok 5 - the internal mark of a skill
  ---
  duration_ms: 2.039775
  type: 'suite'
  ...
# Subtest: the wiki files of a loop change
    # Subtest: should have no reason when one new page comes with its index line and one work note
    ok 1 - should have no reason when one new page comes with its index line and one work note
      ---
      duration_ms: 3.501926
      type: 'test'
      ...
    # Subtest: should say why when a page is the second one, is on main already or the index changes alone
    ok 2 - should say why when a page is the second one, is on main already or the index changes alone
      ---
      duration_ms: 0.64297
      type: 'test'
      ...
    # Subtest: should refuse the index when it loses more than 3 lines, and any wiki file that is a link
    ok 3 - should refuse the index when it loses more than 3 lines, and any wiki file that is a link
      ---
      duration_ms: 0.395464
      type: 'test'
      ...
    # Subtest: should give each reason one time when two rules are broken
    ok 4 - should give each reason one time when two rules are broken
      ---
      duration_ms: 0.299426
      type: 'test'
      ...
    # Subtest: should take only the pages, the notes and the index as wiki files when the path looks alike
    ok 5 - should take only the pages, the notes and the index as wiki files when the path looks alike
      ---
      duration_ms: 3.356276
      type: 'test'
      ...
    1..5
ok 6 - the wiki files of a loop change
  ---
  duration_ms: 8.738105
  type: 'suite'
  ...
1..6
# tests 24
# suites 6
# pass 24
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 219.919793
```

## WikiPage
<!-- verify: written by verify.mjs; sha256:44231a8f0cf43ed6 -->
env: cloud (local shell)
run: node --test tools/exam/change.test.mjs tools/exam/gate-wiki.e2e.test.mjs tools/exam/places.test.mjs tools/exam/verdict.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with WikiPage
```
TAP version 13
# Subtest: commits of a change
    # Subtest: should fetch main and a pushed commit when they are only on the remote
    ok 1 - should fetch main and a pushed commit when they are only on the remote
      ---
      duration_ms: 1283.518628
      type: 'test'
      ...
    1..1
ok 1 - commits of a change
  ---
  duration_ms: 1284.328851
  type: 'suite'
  ...
# Subtest: text size and hashes
    # Subtest: should count only the .md text of skills and rules when it measures a commit
    ok 1 - should count only the .md text of skills and rules when it measures a commit
      ---
      duration_ms: 706.214037
      type: 'test'
      ...
    # Subtest: should count the .md files of the proposer when it measures a commit
    ok 2 - should count the .md files of the proposer when it measures a commit
      ---
      duration_ms: 2963.444455
      type: 'test'
      ...
    # Subtest: should count nothing else of .claude/ when it measures a commit
    ok 3 - should count nothing else of .claude/ when it measures a commit
      ---
      duration_ms: 4101.837797
      type: 'test'
      ...
    # Subtest: should change only the hash of the proposer when its file changes
    ok 4 - should change only the hash of the proposer when its file changes
      ---
      duration_ms: 3785.214639
      type: 'test'
      ...
    # Subtest: should give the hash of the files of the skill and its linked rule when it reads a commit
    ok 5 - should give the hash of the files of the skill and its linked rule when it reads a commit
      ---
      duration_ms: 1409.770933
      type: 'test'
      ...
    1..5
ok 2 - text size and hashes
  ---
  duration_ms: 4491.681359
  type: 'suite'
  ...
# Subtest: files of a change
    # Subtest: should give each file with its state and line counts when a commit adds, edits, deletes and moves files
    ok 1 - should give each file with its state and line counts when a commit adds, edits, deletes and moves files
      ---
      duration_ms: 9555.783263
      type: 'test'
      ...
    # Subtest: should mark a symlink and a submodule as links when a change adds them as wiki pages
    ok 2 - should mark a symlink and a submodule as links when a change adds them as wiki pages
      ---
      duration_ms: 8901.059397
      type: 'test'
      ...
    # Subtest: should tell a change of only the version from any other edit when the plugin file changes
    ok 3 - should tell a change of only the version from any other edit when the plugin file changes
      ---
      duration_ms: 9396.385935
      type: 'test'
      ...
    # Subtest: should throw a usage error when the commit has no common commit with main
    ok 4 - should throw a usage error when the commit has no common commit with main
      ---
      duration_ms: 1623.157663
      type: 'test'
      ...
    # Subtest: should tell a judged path from another one when it matches the patterns
    ok 5 - should tell a judged path from another one when it matches the patterns
      ---
      duration_ms: 1378.950424
      type: 'test'
      ...
    1..5
ok 3 - files of a change
  ---
  duration_ms: 11179.407786
  type: 'suite'
  ...
# Subtest: a loop change
    # Subtest: should give the size and both hashes when a branch makes one skill shorter
    ok 1 - should give the size and both hashes when a branch makes one skill shorter
      ---
      duration_ms: 16808.255572
      type: 'test'
      ...
    # Subtest: should not call a text smaller when it is longer or has the same size
    ok 2 - should not call a text smaller when it is longer or has the same size
      ---
      duration_ms: 14908.161697
      type: 'test'
      ...
    # Subtest: should not take a cut case when its name is no case of main
    ok 3 - should not take a cut case when its name is no case of main
      ---
      duration_ms: 16767.956298
      type: 'test'
      ...
    # Subtest: should give no hashes when the change edits no skill or more than one
    ok 4 - should give no hash
... [cut: the output was 25362 chars; the first and last 4000 are kept] ...
'
  ...
# Subtest: replay of 10 real exam tables
    # Subtest: should refuse 5 of 5 damaged skills even when they are shorter and name a case
    ok 1 - should refuse 5 of 5 damaged skills even when they are shorter and name a case
      ---
      duration_ms: 4.634566
      type: 'test'
      ...
    # Subtest: should refuse 5 of 5 copies with no gain when the text is not shorter
    ok 2 - should refuse 5 of 5 copies with no gain when the text is not shorter
      ---
      duration_ms: 0.319243
      type: 'test'
      ...
    # Subtest: should refuse the copies when they are shorter but name no case
    ok 3 - should refuse the copies when they are shorter but name no case
      ---
      duration_ms: 0.219474
      type: 'test'
      ...
    1..3
ok 17 - replay of 10 real exam tables
  ---
  duration_ms: 5.317571
  type: 'suite'
  ...
# Subtest: result comment
    # Subtest: should show the scores in a table and give the same data back when it is read
    ok 1 - should show the scores in a table and give the same data back when it is read
      ---
      duration_ms: 1.302999
      type: 'test'
      ...
    # Subtest: should read a comment of the owner when it has Windows line ends
    ok 2 - should read a comment of the owner when it has Windows line ends
      ---
      duration_ms: 0.269687
      type: 'test'
      ...
    # Subtest: should read a result when it cost nothing and its scores are rounded
    ok 3 - should read a result when it cost nothing and its scores are rounded
      ---
      duration_ms: 0.261499
      type: 'test'
      ...
    # Subtest: should read the comment of a round from before ADR 0039 when it is asked for its commit
    ok 4 - should read the comment of a round from before ADR 0039 when it is asked for its commit
      ---
      duration_ms: 0.302167
      type: 'test'
      ...
    # Subtest: should not take an old comment when it is of another commit or cut short
    ok 5 - should not take an old comment when it is of another commit or cut short
      ---
      duration_ms: 0.329465
      type: 'test'
      ...
    # Subtest: should take the result of an earlier commit when that commit holds the same text
    ok 6 - should take the result of an earlier commit when that commit holds the same text
      ---
      duration_ms: 32.793683
      type: 'test'
      ...
    # Subtest: should take no result and still see an edited one when the text has other commits
    ok 7 - should take no result and still see an edited one when the text has other commits
      ---
      duration_ms: 0.596064
      type: 'test'
      ...
    # Subtest: should give no result when the sender, the commit or the table is wrong
    ok 8 - should give no result when the sender, the commit or the table is wrong
      ---
      duration_ms: 6.074468
      type: 'test'
      ...
    # Subtest: should never throw or pass when the data of a comment is random
    ok 9 - should never throw or pass when the data of a comment is random
      ---
      duration_ms: 54.97187
      type: 'test'
      ...
    # Subtest: should take the oldest whole result when a commit has more than one
    ok 10 - should take the oldest whole result when a commit has more than one
      ---
      duration_ms: 0.405223
      type: 'test'
      ...
    # Subtest: should tell that a result was edited when any result of the commit changed later
    ok 11 - should tell that a result was edited when any result of the commit changed later
      ---
      duration_ms: 0.291685
      type: 'test'
      ...
    # Subtest: should pass over a partial or older result when a whole one of the commit follows
    ok 12 - should pass over a partial or older result when a whole one of the commit follows
      ---
      duration_ms: 0.262936
      type: 'test'
      ...
    1..12
ok 18 - result comment
  ---
  duration_ms: 98.383282
  type: 'suite'
  ...
1..18
# tests 92
# suites 18
# pass 92
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 63975.99421
```

## WikiMore
<!-- verify: written by verify.mjs; sha256:a8030c31a8343a36 -->
env: cloud (local shell)
run: node --test tools/exam/change.test.mjs tools/exam/gate-wiki.e2e.test.mjs tools/exam/places.test.mjs tools/exam/verdict.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with WikiMore
```
TAP version 13
# Subtest: commits of a change
    # Subtest: should fetch main and a pushed commit when they are only on the remote
    ok 1 - should fetch main and a pushed commit when they are only on the remote
      ---
      duration_ms: 1143.965883
      type: 'test'
      ...
    1..1
ok 1 - commits of a change
  ---
  duration_ms: 1144.962798
  type: 'suite'
  ...
# Subtest: text size and hashes
    # Subtest: should count only the .md text of skills and rules when it measures a commit
    ok 1 - should count only the .md text of skills and rules when it measures a commit
      ---
      duration_ms: 810.663099
      type: 'test'
      ...
    # Subtest: should count the .md files of the proposer when it measures a commit
    ok 2 - should count the .md files of the proposer when it measures a commit
      ---
      duration_ms: 2896.293896
      type: 'test'
      ...
    # Subtest: should count nothing else of .claude/ when it measures a commit
    ok 3 - should count nothing else of .claude/ when it measures a commit
      ---
      duration_ms: 3632.189935
      type: 'test'
      ...
    # Subtest: should change only the hash of the proposer when its file changes
    ok 4 - should change only the hash of the proposer when its file changes
      ---
      duration_ms: 3235.206226
      type: 'test'
      ...
    # Subtest: should give the hash of the files of the skill and its linked rule when it reads a commit
    ok 5 - should give the hash of the files of the skill and its linked rule when it reads a commit
      ---
      duration_ms: 1025.106818
      type: 'test'
      ...
    1..5
ok 2 - text size and hashes
  ---
  duration_ms: 4046.117792
  type: 'suite'
  ...
# Subtest: files of a change
    # Subtest: should give each file with its state and line counts when a commit adds, edits, deletes and moves files
    ok 1 - should give each file with its state and line counts when a commit adds, edits, deletes and moves files
      ---
      duration_ms: 6059.193518
      type: 'test'
      ...
    # Subtest: should mark a symlink and a submodule as links when a change adds them as wiki pages
    ok 2 - should mark a symlink and a submodule as links when a change adds them as wiki pages
      ---
      duration_ms: 5653.562055
      type: 'test'
      ...
    # Subtest: should tell a change of only the version from any other edit when the plugin file changes
    ok 3 - should tell a change of only the version from any other edit when the plugin file changes
      ---
      duration_ms: 5911.14472
      type: 'test'
      ...
    # Subtest: should throw a usage error when the commit has no common commit with main
    ok 4 - should throw a usage error when the commit has no common commit with main
      ---
      duration_ms: 1075.723717
      type: 'test'
      ...
    # Subtest: should tell a judged path from another one when it matches the patterns
    ok 5 - should tell a judged path from another one when it matches the patterns
      ---
      duration_ms: 905.488471
      type: 'test'
      ...
    1..5
ok 3 - files of a change
  ---
  duration_ms: 7135.337307
  type: 'suite'
  ...
# Subtest: a loop change
    # Subtest: should give the size and both hashes when a branch makes one skill shorter
    ok 1 - should give the size and both hashes when a branch makes one skill shorter
      ---
      duration_ms: 14650.204366
      type: 'test'
      ...
    # Subtest: should not call a text smaller when it is longer or has the same size
    ok 2 - should not call a text smaller when it is longer or has the same size
      ---
      duration_ms: 14310.053323
      type: 'test'
      ...
    # Subtest: should not take a cut case when its name is no case of main
    ok 3 - should not take a cut case when its name is no case of main
      ---
      duration_ms: 20413.72464
      type: 'test'
      ...
    # Subtest: should give no hashes when the change edits no skill or more than one
    ok 4 - should give no hashes w
... [cut: the output was 25368 chars; the first and last 4000 are kept] ...
te'
  ...
# Subtest: replay of 10 real exam tables
    # Subtest: should refuse 5 of 5 damaged skills even when they are shorter and name a case
    ok 1 - should refuse 5 of 5 damaged skills even when they are shorter and name a case
      ---
      duration_ms: 4.721437
      type: 'test'
      ...
    # Subtest: should refuse 5 of 5 copies with no gain when the text is not shorter
    ok 2 - should refuse 5 of 5 copies with no gain when the text is not shorter
      ---
      duration_ms: 0.850205
      type: 'test'
      ...
    # Subtest: should refuse the copies when they are shorter but name no case
    ok 3 - should refuse the copies when they are shorter but name no case
      ---
      duration_ms: 0.238222
      type: 'test'
      ...
    1..3
ok 17 - replay of 10 real exam tables
  ---
  duration_ms: 5.969079
  type: 'suite'
  ...
# Subtest: result comment
    # Subtest: should show the scores in a table and give the same data back when it is read
    ok 1 - should show the scores in a table and give the same data back when it is read
      ---
      duration_ms: 1.694718
      type: 'test'
      ...
    # Subtest: should read a comment of the owner when it has Windows line ends
    ok 2 - should read a comment of the owner when it has Windows line ends
      ---
      duration_ms: 1.14106
      type: 'test'
      ...
    # Subtest: should read a result when it cost nothing and its scores are rounded
    ok 3 - should read a result when it cost nothing and its scores are rounded
      ---
      duration_ms: 0.405305
      type: 'test'
      ...
    # Subtest: should read the comment of a round from before ADR 0039 when it is asked for its commit
    ok 4 - should read the comment of a round from before ADR 0039 when it is asked for its commit
      ---
      duration_ms: 0.313106
      type: 'test'
      ...
    # Subtest: should not take an old comment when it is of another commit or cut short
    ok 5 - should not take an old comment when it is of another commit or cut short
      ---
      duration_ms: 0.323801
      type: 'test'
      ...
    # Subtest: should take the result of an earlier commit when that commit holds the same text
    ok 6 - should take the result of an earlier commit when that commit holds the same text
      ---
      duration_ms: 17.43971
      type: 'test'
      ...
    # Subtest: should take no result and still see an edited one when the text has other commits
    ok 7 - should take no result and still see an edited one when the text has other commits
      ---
      duration_ms: 0.462807
      type: 'test'
      ...
    # Subtest: should give no result when the sender, the commit or the table is wrong
    ok 8 - should give no result when the sender, the commit or the table is wrong
      ---
      duration_ms: 7.782107
      type: 'test'
      ...
    # Subtest: should never throw or pass when the data of a comment is random
    ok 9 - should never throw or pass when the data of a comment is random
      ---
      duration_ms: 22.73994
      type: 'test'
      ...
    # Subtest: should take the oldest whole result when a commit has more than one
    ok 10 - should take the oldest whole result when a commit has more than one
      ---
      duration_ms: 0.260955
      type: 'test'
      ...
    # Subtest: should tell that a result was edited when any result of the commit changed later
    ok 11 - should tell that a result was edited when any result of the commit changed later
      ---
      duration_ms: 0.168889
      type: 'test'
      ...
    # Subtest: should pass over a partial or older result when a whole one of the commit follows
    ok 12 - should pass over a partial or older result when a whole one of the commit follows
      ---
      duration_ms: 0.196123
      type: 'test'
      ...
    1..12
ok 18 - result comment
  ---
  duration_ms: 53.366767
  type: 'suite'
  ...
1..18
# tests 92
# suites 18
# pass 92
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 65529.14238
```

## PageAfter
<!-- verify: written by verify.mjs; sha256:10d4146c051480d9 -->
env: cloud (local shell)
run: node --test tools/exam/change.test.mjs tools/exam/gate-hidden.e2e.test.mjs tools/exam/gate-wiki.e2e.test.mjs tools/exam/verdict.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with PageAfter
```
TAP version 13
# Subtest: commits of a change
    # Subtest: should fetch main and a pushed commit when they are only on the remote
    ok 1 - should fetch main and a pushed commit when they are only on the remote
      ---
      duration_ms: 1423.538577
      type: 'test'
      ...
    1..1
ok 1 - commits of a change
  ---
  duration_ms: 1424.595085
  type: 'suite'
  ...
# Subtest: text size and hashes
    # Subtest: should count only the .md text of skills and rules when it measures a commit
    ok 1 - should count only the .md text of skills and rules when it measures a commit
      ---
      duration_ms: 1464.206064
      type: 'test'
      ...
    # Subtest: should count the .md files of the proposer when it measures a commit
    ok 2 - should count the .md files of the proposer when it measures a commit
      ---
      duration_ms: 5026.810783
      type: 'test'
      ...
    # Subtest: should count nothing else of .claude/ when it measures a commit
    ok 3 - should count nothing else of .claude/ when it measures a commit
      ---
      duration_ms: 6181.109429
      type: 'test'
      ...
    # Subtest: should change only the hash of the proposer when its file changes
    ok 4 - should change only the hash of the proposer when its file changes
      ---
      duration_ms: 5514.655406
      type: 'test'
      ...
    # Subtest: should give the hash of the files of the skill and its linked rule when it reads a commit
    ok 5 - should give the hash of the files of the skill and its linked rule when it reads a commit
      ---
      duration_ms: 1786.74012
      type: 'test'
      ...
    1..5
ok 2 - text size and hashes
  ---
  duration_ms: 6979.140385
  type: 'suite'
  ...
# Subtest: files of a change
    # Subtest: should give each file with its state and line counts when a commit adds, edits, deletes and moves files
    ok 1 - should give each file with its state and line counts when a commit adds, edits, deletes and moves files
      ---
      duration_ms: 13365.949796
      type: 'test'
      ...
    # Subtest: should mark a symlink and a submodule as links when a change adds them as wiki pages
    ok 2 - should mark a symlink and a submodule as links when a change adds them as wiki pages
      ---
      duration_ms: 12538.99705
      type: 'test'
      ...
    # Subtest: should tell a change of only the version from any other edit when the plugin file changes
    ok 3 - should tell a change of only the version from any other edit when the plugin file changes
      ---
      duration_ms: 13644.793214
      type: 'test'
      ...
    # Subtest: should throw a usage error when the commit has no common commit with main
    ok 4 - should throw a usage error when the commit has no common commit with main
      ---
      duration_ms: 2591.945582
      type: 'test'
      ...
    # Subtest: should tell a judged path from another one when it matches the patterns
    ok 5 - should tell a judged path from another one when it matches the patterns
      ---
      duration_ms: 2203.947094
      type: 'test'
      ...
    1..5
ok 3 - files of a change
  ---
  duration_ms: 15958.340859
  type: 'suite'
  ...
# Subtest: a loop change
    # Subtest: should give the size and both hashes when a branch makes one skill shorter
    ok 1 - should give the size and both hashes when a branch makes one skill shorter
      ---
      duration_ms: 28591.275818
      type: 'test'
      ...
    # Subtest: should not call a text smaller when it is longer or has the same size
    ok 2 - should not call a text smaller when it is longer or has the same size
      ---
      duration_ms: 25581.245665
      type: 'test'
      ...
    # Subtest: should not take a cut case when its name is no case of main
    ok 3 - should not take a cut case when its name is no case of main
      ---
      duration_ms: 32208.438624
      type: 'test'
      ...
    # Subtest: should give no hashes when the change edits no skill or more than one
    ok 4 - should give no ha
... [cut: the output was 25101 chars; the first and last 4000 are kept] ...
e'
  ...
# Subtest: replay of 10 real exam tables
    # Subtest: should refuse 5 of 5 damaged skills even when they are shorter and name a case
    ok 1 - should refuse 5 of 5 damaged skills even when they are shorter and name a case
      ---
      duration_ms: 0.676862
      type: 'test'
      ...
    # Subtest: should refuse 5 of 5 copies with no gain when the text is not shorter
    ok 2 - should refuse 5 of 5 copies with no gain when the text is not shorter
      ---
      duration_ms: 0.278522
      type: 'test'
      ...
    # Subtest: should refuse the copies when they are shorter but name no case
    ok 3 - should refuse the copies when they are shorter but name no case
      ---
      duration_ms: 0.322359
      type: 'test'
      ...
    1..3
ok 15 - replay of 10 real exam tables
  ---
  duration_ms: 1.42795
  type: 'suite'
  ...
# Subtest: result comment
    # Subtest: should show the scores in a table and give the same data back when it is read
    ok 1 - should show the scores in a table and give the same data back when it is read
      ---
      duration_ms: 1.353815
      type: 'test'
      ...
    # Subtest: should read a comment of the owner when it has Windows line ends
    ok 2 - should read a comment of the owner when it has Windows line ends
      ---
      duration_ms: 0.292602
      type: 'test'
      ...
    # Subtest: should read a result when it cost nothing and its scores are rounded
    ok 3 - should read a result when it cost nothing and its scores are rounded
      ---
      duration_ms: 0.279223
      type: 'test'
      ...
    # Subtest: should read the comment of a round from before ADR 0039 when it is asked for its commit
    ok 4 - should read the comment of a round from before ADR 0039 when it is asked for its commit
      ---
      duration_ms: 0.303728
      type: 'test'
      ...
    # Subtest: should not take an old comment when it is of another commit or cut short
    ok 5 - should not take an old comment when it is of another commit or cut short
      ---
      duration_ms: 0.34684
      type: 'test'
      ...
    # Subtest: should take the result of an earlier commit when that commit holds the same text
    ok 6 - should take the result of an earlier commit when that commit holds the same text
      ---
      duration_ms: 11.134573
      type: 'test'
      ...
    # Subtest: should take no result and still see an edited one when the text has other commits
    ok 7 - should take no result and still see an edited one when the text has other commits
      ---
      duration_ms: 0.349456
      type: 'test'
      ...
    # Subtest: should give no result when the sender, the commit or the table is wrong
    ok 8 - should give no result when the sender, the commit or the table is wrong
      ---
      duration_ms: 0.961874
      type: 'test'
      ...
    # Subtest: should never throw or pass when the data of a comment is random
    ok 9 - should never throw or pass when the data of a comment is random
      ---
      duration_ms: 8.540499
      type: 'test'
      ...
    # Subtest: should take the oldest whole result when a commit has more than one
    ok 10 - should take the oldest whole result when a commit has more than one
      ---
      duration_ms: 0.229081
      type: 'test'
      ...
    # Subtest: should tell that a result was edited when any result of the commit changed later
    ok 11 - should tell that a result was edited when any result of the commit changed later
      ---
      duration_ms: 0.159089
      type: 'test'
      ...
    # Subtest: should pass over a partial or older result when a whole one of the commit follows
    ok 12 - should pass over a partial or older result when a whole one of the commit follows
      ---
      duration_ms: 0.129383
      type: 'test'
      ...
    1..12
ok 16 - result comment
  ---
  duration_ms: 24.454807
  type: 'suite'
  ...
1..16
# tests 91
# suites 16
# pass 91
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 95725.693213
```

## Room
<!-- verify: written by verify.mjs; sha256:0a325f0c585d0dbc -->
env: cloud (local shell)
run: node --test tools/exam/gate-wiki.e2e.test.mjs tools/exam/settings.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Room
```
TAP version 13
# Subtest: the wiki page of a round
    # Subtest: should post and be green with no second exam when the page comes in a later commit
    ok 1 - should post and be green with no second exam when the page comes in a later commit
      ---
      duration_ms: 26098.412905
      type: 'test'
      ...
    # Subtest: should post nothing when the text changes after the exam, also when the change is taken back
    ok 2 - should post nothing when the text changes after the exam, also when the change is taken back
      ---
      duration_ms: 19093.331706
      type: 'test'
      ...
    # Subtest: should be red when the text changes after the comment, and when an old page changes
    ok 3 - should be red when the text changes after the comment, and when an old page changes
      ---
      duration_ms: 22707.76329
      type: 'test'
      ...
    # Subtest: should pass the exam when the page is in the commit of the change
    ok 4 - should pass the exam when the page is in the commit of the change
      ---
      duration_ms: 19363.409729
      type: 'test'
      ...
    # Subtest: should keep the page and take back only the text when the merged change scores lower
    ok 5 - should keep the page and take back only the text when the merged change scores lower
      ---
      duration_ms: 18362.815381
      type: 'test'
      ...
    # Subtest: should refuse before the first model call when a change has two pages or another file of docs/
    ok 6 - should refuse before the first model call when a change has two pages or another file of docs/
      ---
      duration_ms: 10520.533052
      type: 'test'
      ...
    1..6
ok 1 - the wiki page of a round
  ---
  duration_ms: 41327.8113
  type: 'suite'
  ...
# Subtest: the room for an add
    # Subtest: should take an add and tell the free bytes at the start when it uses all of them
    ok 1 - should take an add and tell the free bytes at the start when it uses all of them
      ---
      duration_ms: 9873.062248
      type: 'test'
      ...
    # Subtest: should refuse an add with no model call when it is one byte over the cap
    ok 2 - should refuse an add with no model call when it is one byte over the cap
      ---
      duration_ms: 7648.040658
      type: 'test'
      ...
    # Subtest: should give the room back when a cut was merged
    ok 3 - should give the room back when a cut was merged
      ---
      duration_ms: 5833.815948
      type: 'test'
      ...
    1..3
ok 2 - the room for an add
  ---
  duration_ms: 9873.594493
  type: 'suite'
  ...
# Subtest: a usage limit in a round
    # Subtest: should exit 3 with the reason, keep the round open and go on when the same command runs again
    ok 1 - should exit 3 with the reason, keep the round open and go on when the same command runs again
      ---
      duration_ms: 9167.427917
      type: 'test'
      ...
    1..1
ok 3 - a usage limit in a round
  ---
  duration_ms: 9167.946175
  type: 'suite'
  ...
# Subtest: exam settings
    # Subtest: should name one fixed model and lock the exam files when this repo is read
    ok 1 - should name one fixed model and lock the exam files when this repo is read
      ---
      duration_ms: 3.61644
      type: 'test'
      ...
    # Subtest: should hold the limits of a loop round and the text cap when this repo is read
    ok 2 - should hold the limits of a loop round and the text cap when this repo is read
      ---
      duration_ms: 1.159171
      type: 'test'
      ...
    # Subtest: should leave 2,000 bytes for an add and judge the text of the proposer when this repo is read
    ok 3 - should leave 2,000 bytes for an add and judge the text of the proposer when this repo is read
      ---
      duration_ms: 0.432897
      type: 'test'
      ...
    # Subtest: should throw naming loop when one of its limits is missing, unknown or out of range
    ok 4 - should throw naming loop when one of its limits is missing, unknown or out of range
      ---
      duration_ms: 3.796761
      type: 'test'
      ...
    # Subtest: should return every key as written when all keys are valid
    ok 5 - should return every key as written when all keys are valid
      ---
      duration_ms: 2.969015
      type: 'test'
      ...
    # Subtest: should throw naming the key when a required key is missing
    ok 6 - should throw naming the key when a required key is missing
      ---
      duration_ms: 9.151904
      type: 'test'
      ...
    # Subtest: should throw naming the key when a key is unknown
    ok 7 - should throw naming the key when a key is unknown
      ---
      duration_ms: 0.385144
      type: 'test'
      ...
    # Subtest: should throw naming the key when a value has the wrong type or range
    ok 8 - should throw naming the key when a value has the wrong type or range
      ---
      duration_ms: 6.25349
      type: 'test'
      ...
    # Subtest: should accept the limits when concurrency is 1 or 8 and the counts are 1
    ok 9 - should accept the limits when concurrency is 1 or 8 and the counts are 1
      ---
      duration_ms: 0.776213
      type: 'test'
      ...
    # Subtest: should throw a SettingsError when the file is missing, not JSON or not an object
    ok 10 - should throw a SettingsError when the file is missing, not JSON or not an object
      ---
      duration_ms: 5.885297
      type: 'test'
      ...
    1..10
ok 4 - exam settings
  ---
  duration_ms: 36.134274
  type: 'suite'
  ...
1..4
# tests 20
# suites 4
# pass 20
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 65345.54145
```

## RoomProp
<!-- verify: written by verify.mjs; sha256:76ab1f1679678a73 -->
env: cloud (local shell)
run: node --test tools/exam/change.test.mjs tools/exam/proposer.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with RoomProp
```
TAP version 13
# Subtest: commits of a change
    # Subtest: should fetch main and a pushed commit when they are only on the remote
    ok 1 - should fetch main and a pushed commit when they are only on the remote
      ---
      duration_ms: 1908.396549
      type: 'test'
      ...
    1..1
ok 1 - commits of a change
  ---
  duration_ms: 1909.548373
  type: 'suite'
  ...
# Subtest: text size and hashes
    # Subtest: should count only the .md text of skills and rules when it measures a commit
    ok 1 - should count only the .md text of skills and rules when it measures a commit
      ---
      duration_ms: 1250.434872
      type: 'test'
      ...
    # Subtest: should count the .md files of the proposer when it measures a commit
    ok 2 - should count the .md files of the proposer when it measures a commit
      ---
      duration_ms: 3014.830721
      type: 'test'
      ...
    # Subtest: should count nothing else of .claude/ when it measures a commit
    ok 3 - should count nothing else of .claude/ when it measures a commit
      ---
      duration_ms: 3793.782937
      type: 'test'
      ...
    # Subtest: should change only the hash of the proposer when its file changes
    ok 4 - should change only the hash of the proposer when its file changes
      ---
      duration_ms: 3308.507279
      type: 'test'
      ...
    # Subtest: should give the hash of the files of the skill and its linked rule when it reads a commit
    ok 5 - should give the hash of the files of the skill and its linked rule when it reads a commit
      ---
      duration_ms: 1320.541593
      type: 'test'
      ...
    1..5
ok 2 - text size and hashes
  ---
  duration_ms: 4559.225348
  type: 'suite'
  ...
# Subtest: files of a change
    # Subtest: should give each file with its state and line counts when a commit adds, edits, deletes and moves files
    ok 1 - should give each file with its state and line counts when a commit adds, edits, deletes and moves files
      ---
      duration_ms: 9425.137608
      type: 'test'
      ...
    # Subtest: should mark a symlink and a submodule as links when a change adds them as wiki pages
    ok 2 - should mark a symlink and a submodule as links when a change adds them as wiki pages
      ---
      duration_ms: 8925.446176
      type: 'test'
      ...
    # Subtest: should tell a change of only the version from any other edit when the plugin file changes
    ok 3 - should tell a change of only the version from any other edit when the plugin file changes
      ---
      duration_ms: 9679.050938
      type: 'test'
      ...
    # Subtest: should throw a usage error when the commit has no common commit with main
    ok 4 - should throw a usage error when the commit has no common commit with main
      ---
      duration_ms: 1919.535308
      type: 'test'
      ...
    # Subtest: should tell a judged path from another one when it matches the patterns
    ok 5 - should tell a judged path from another one when it matches the patterns
      ---
      duration_ms: 1610.568051
      type: 'test'
      ...
    1..5
ok 3 - files of a change
  ---
  duration_ms: 11345.099679
  type: 'suite'
  ...
# Subtest: a loop change
    # Subtest: should give the size and both hashes when a branch makes one skill shorter
    ok 1 - should give the size and both hashes when a branch makes one skill shorter
      ---
      duration_ms: 15919.436622
      type: 'test'
      ...
    # Subtest: should not call a text smaller when it is longer or has the same size
    ok 2 - should not call a text smaller when it is longer or has the same size
      ---
      duration_ms: 14418.61851
      type: 'test'
      ...
    # Subtest: should not take a cut case when its name is no case of main
    ok 3 - should not take a cut case when its name is no case of main
      ---
      duration_ms: 17903.869377
      type: 'test'
      ...
    # Subtest: should give no hashes when the change edits no skill or more than one
    ok 4 - should give no hash
... [cut: the output was 12074 chars; the first and last 4000 are kept] ...
Subtest: should give the sorted case names of one skill when main has several
    ok 1 - should give the sorted case names of one skill when main has several
      ---
      duration_ms: 3361.814938
      type: 'test'
      ...
    # Subtest: should call a case newer when the row of its own skill is still the old one
    ok 2 - should call a case newer when the row of its own skill is still the old one
      ---
      duration_ms: 3396.19542
      type: 'test'
      ...
    # Subtest: should not call a case newer when it came before the first baseline
    ok 3 - should not call a case newer when it came before the first baseline
      ---
      duration_ms: 1087.172595
      type: 'test'
      ...
    # Subtest: should see the text of a commit on main when only other files changed
    ok 4 - should see the text of a commit on main when only other files changed
      ---
      duration_ms: 424.799611
      type: 'test'
      ...
    1..4
ok 8 - the exam on main
  ---
  duration_ms: 3786.762813
  type: 'suite'
  ...
# Subtest: the proposer in the exam
    # Subtest: should score the proposer as one more skill and keep the other rows when its file is in the commit
    ok 1 - should score the proposer as one more skill and keep the other rows when its file is in the commit
      ---
      duration_ms: 3951.31627
      type: 'test'
      ...
    # Subtest: should exit 2 and ask nothing when a skill of the plugin has the name of the proposer
    ok 2 - should exit 2 and ask nothing when a skill of the plugin has the name of the proposer
      ---
      duration_ms: 649.726585
      type: 'test'
      ...
    # Subtest: should exit 2 and ask nothing when the folder of the proposer holds a symlink
    ok 3 - should exit 2 and ask nothing when the folder of the proposer holds a symlink
      ---
      duration_ms: 1204.849058
      type: 'test'
      ...
    # Subtest: should know no proposer when the commit has no file of it
    ok 4 - should know no proposer when the commit has no file of it
      ---
      duration_ms: 1710.957729
      type: 'test'
      ...
    # Subtest: should load no other skill of .claude/ when the commit has one
    ok 5 - should load no other skill of .claude/ when the commit has one
      ---
      duration_ms: 1214.997153
      type: 'test'
      ...
    # Subtest: should exit 2 when the proposer is asked for and the commit has none
    ok 6 - should exit 2 when the proposer is asked for and the commit has none
      ---
      duration_ms: 445.951887
      type: 'test'
      ...
    1..6
ok 9 - the proposer in the exam
  ---
  duration_ms: 3954.25686
  type: 'suite'
  ...
# Subtest: the proposer in a round
    # Subtest: should go from the exam to a green check when a loop change makes the proposer shorter
    ok 1 - should go from the exam to a green check when a loop change makes the proposer shorter
      ---
      duration_ms: 23831.529915
      type: 'test'
      ...
    # Subtest: should refuse with no model call when the plugin gets a new version for the proposer
    ok 2 - should refuse with no model call when the plugin gets a new version for the proposer
      ---
      duration_ms: 13209.550933
      type: 'test'
      ...
    # Subtest: should refuse a longer proposer with no model call when the text goes one byte over the cap
    ok 3 - should refuse a longer proposer with no model call when the text goes one byte over the cap
      ---
      duration_ms: 12374.235331
      type: 'test'
      ...
    # Subtest: should make a revert that keeps the plugin version when a merged change of the proposer scores lower
    ok 4 - should make a revert that keeps the plugin version when a merged change of the proposer scores lower
      ---
      duration_ms: 19627.940915
      type: 'test'
      ...
    1..4
ok 10 - the proposer in a round
  ---
  duration_ms: 32067.487923
  type: 'suite'
  ...
1..10
# tests 42
# suites 10
# pass 42
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 65602.806165
```

## UseLimit
<!-- verify: written by verify.mjs; sha256:32e669e7c6a6e039 -->
env: cloud (local shell)
run: node --test tools/exam/exam.e2e.test.mjs tools/exam/gate-wiki.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with UseLimit
```
TAP version 13
# Subtest: exam commands
    # Subtest: one whole exam
        # Subtest: should mark the branch in the git config when the exam is opened
        ok 1 - should mark the branch in the git config when the exam is opened
          ---
          duration_ms: 13639.069967
          type: 'test'
          ...
        # Subtest: should pass the check when each skill has its cases
        ok 2 - should pass the check when each skill has its cases
          ---
          duration_ms: 13380.837065
          type: 'test'
          ...
        # Subtest: should count the practice cases of each skill when the check has no hidden folder
        ok 3 - should count the practice cases of each skill when the check has no hidden folder
          ---
          duration_ms: 650.975936
          type: 'test'
          ...
        # Subtest: should use the repo of the current folder when git variables name another one
        ok 4 - should use the repo of the current folder when git variables name another one
          ---
          duration_ms: 650.744027
          type: 'test'
          ...
        # Subtest: should run nothing when another program imports the file
        ok 5 - should run nothing when another program imports the file
          ---
          duration_ms: 675.246004
          type: 'test'
          ...
        # Subtest: should score every skill for the commit when all cases ran
        ok 6 - should score every skill for the commit when all cases ran
          ---
          duration_ms: 11403.359761
          type: 'test'
          ...
        # Subtest: should ask each case one time with the fixed settings when no case is unstable
        ok 7 - should ask each case one time with the fixed settings when no case is unstable
          ---
          duration_ms: 0.808208
          type: 'test'
          ...
        # Subtest: should record the model and the Claude Code version when a table is written
        ok 8 - should record the model and the Claude Code version when a table is written
          ---
          duration_ms: 0.653321
          type: 'test'
          ...
        # Subtest: should print no hidden case name and no hidden prompt when any command runs
        ok 9 - should print no hidden case name and no hidden prompt when any command runs
          ---
          duration_ms: 0.619142
          type: 'test'
          ...
        # Subtest: should commit the raw output to the hidden repo when a run is saved
        ok 10 - should commit the raw output to the hidden repo when a run is saved
          ---
          duration_ms: 624.07745
          type: 'test'
          ...
        # Subtest: should write the commit, the hashes and the scores when a saved run becomes the baseline
        ok 11 - should write the commit, the hashes and the scores when a saved run becomes the baseline
          ---
          duration_ms: 624.259348
          type: 'test'
          ...
        # Subtest: should refuse the baseline when the run is not saved yet
        ok 12 - should refuse the baseline when the run is not saved yet
          ---
          duration_ms: 620.612139
          type: 'test'
          ...
        # Subtest: should refuse the baseline and keep the old one when the run used a damage
        ok 13 - should refuse the baseline and keep the old one when the run used a damage
          ---
          duration_ms: 183.489417
          type: 'test'
          ...
        # Subtest: should say same for every skill when an unchanged copy is compared
        ok 14 - should say same for every skill when an unchanged copy is compared
          ---
          duration_ms: 183.613789
          type: 'test'
          ...
        # Subtest: should say lower for the skill when its text is damaged
        ok 15 - should say lower for the skill when its text is damaged
          ---
          duration_ms: 183.676598
          type: 'test'
          ...
        # Subtest: should name the damage in the commit when a damag
... [cut: the output was 21048 chars; the first and last 4000 are kept] ...
s with no result
        ok 24 - should report the cost as unknown when the program ends with no result
          ---
          duration_ms: 1258.825302
          type: 'test'
          ...
        # Subtest: should exit 2 when the command, a flag, the commit or a setting is wrong
        ok 25 - should exit 2 when the command, a flag, the commit or a setting is wrong
          ---
          duration_ms: 2740.839903
          type: 'test'
          ...
        # Subtest: should read the skills of the named commit when the work tree has other text
        ok 26 - should read the skills of the named commit when the work tree has other text
          ---
          duration_ms: 1115.624337
          type: 'test'
          ...
        1..26
    ok 6 - commands that refuse
      ---
      duration_ms: 25928.294978
      type: 'suite'
      ...
    1..6
ok 1 - exam commands
  ---
  duration_ms: 40378.248857
  type: 'suite'
  ...
# Subtest: the wiki page of a round
    # Subtest: should post and be green with no second exam when the page comes in a later commit
    ok 1 - should post and be green with no second exam when the page comes in a later commit
      ---
      duration_ms: 42184.229803
      type: 'test'
      ...
    # Subtest: should post nothing when the text changes after the exam, also when the change is taken back
    ok 2 - should post nothing when the text changes after the exam, also when the change is taken back
      ---
      duration_ms: 33074.335182
      type: 'test'
      ...
    # Subtest: should be red when the text changes after the comment, and when an old page changes
    ok 3 - should be red when the text changes after the comment, and when an old page changes
      ---
      duration_ms: 39202.138902
      type: 'test'
      ...
    # Subtest: should pass the exam when the page is in the commit of the change
    ok 4 - should pass the exam when the page is in the commit of the change
      ---
      duration_ms: 17993.263925
      type: 'test'
      ...
    # Subtest: should keep the page and take back only the text when the merged change scores lower
    ok 5 - should keep the page and take back only the text when the merged change scores lower
      ---
      duration_ms: 13910.41314
      type: 'test'
      ...
    # Subtest: should refuse before the first model call when a change has two pages or another file of docs/
    ok 6 - should refuse before the first model call when a change has two pages or another file of docs/
      ---
      duration_ms: 8197.176646
      type: 'test'
      ...
    1..6
ok 2 - the wiki page of a round
  ---
  duration_ms: 53443.851229
  type: 'suite'
  ...
# Subtest: the room for an add
    # Subtest: should take an add and tell the free bytes at the start when it uses all of them
    ok 1 - should take an add and tell the free bytes at the start when it uses all of them
      ---
      duration_ms: 3942.309015
      type: 'test'
      ...
    # Subtest: should refuse an add with no model call when it is one byte over the cap
    ok 2 - should refuse an add with no model call when it is one byte over the cap
      ---
      duration_ms: 2714.306223
      type: 'test'
      ...
    # Subtest: should give the room back when a cut was merged
    ok 3 - should give the room back when a cut was merged
      ---
      duration_ms: 2061.785513
      type: 'test'
      ...
    1..3
ok 3 - the room for an add
  ---
  duration_ms: 3942.844653
  type: 'suite'
  ...
# Subtest: a usage limit in a round
    # Subtest: should exit 3 with the reason, keep the round open and go on when the same command runs again
    ok 1 - should exit 3 with the reason, keep the round open and go on when the same command runs again
      ---
      duration_ms: 4817.432072
      type: 'test'
      ...
    1..1
ok 4 - a usage limit in a round
  ---
  duration_ms: 4817.741516
  type: 'suite'
  ...
1..4
# tests 73
# suites 10
# pass 73
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 63374.682307
```

## UseOther
<!-- verify: written by verify.mjs; sha256:eb0affd8a3d8b142 -->
env: cloud (local shell)
run: node --test tools/exam/exam.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with UseOther
```
TAP version 13
# Subtest: exam commands
    # Subtest: one whole exam
        # Subtest: should mark the branch in the git config when the exam is opened
        ok 1 - should mark the branch in the git config when the exam is opened
          ---
          duration_ms: 12611.246732
          type: 'test'
          ...
        # Subtest: should pass the check when each skill has its cases
        ok 2 - should pass the check when each skill has its cases
          ---
          duration_ms: 12444.210554
          type: 'test'
          ...
        # Subtest: should count the practice cases of each skill when the check has no hidden folder
        ok 3 - should count the practice cases of each skill when the check has no hidden folder
          ---
          duration_ms: 801.594982
          type: 'test'
          ...
        # Subtest: should use the repo of the current folder when git variables name another one
        ok 4 - should use the repo of the current folder when git variables name another one
          ---
          duration_ms: 914.847768
          type: 'test'
          ...
        # Subtest: should run nothing when another program imports the file
        ok 5 - should run nothing when another program imports the file
          ---
          duration_ms: 416.633619
          type: 'test'
          ...
        # Subtest: should score every skill for the commit when all cases ran
        ok 6 - should score every skill for the commit when all cases ran
          ---
          duration_ms: 10296.724141
          type: 'test'
          ...
        # Subtest: should ask each case one time with the fixed settings when no case is unstable
        ok 7 - should ask each case one time with the fixed settings when no case is unstable
          ---
          duration_ms: 0.77859
          type: 'test'
          ...
        # Subtest: should record the model and the Claude Code version when a table is written
        ok 8 - should record the model and the Claude Code version when a table is written
          ---
          duration_ms: 0.654305
          type: 'test'
          ...
        # Subtest: should print no hidden case name and no hidden prompt when any command runs
        ok 9 - should print no hidden case name and no hidden prompt when any command runs
          ---
          duration_ms: 5.01102
          type: 'test'
          ...
        # Subtest: should commit the raw output to the hidden repo when a run is saved
        ok 10 - should commit the raw output to the hidden repo when a run is saved
          ---
          duration_ms: 543.597151
          type: 'test'
          ...
        # Subtest: should write the commit, the hashes and the scores when a saved run becomes the baseline
        ok 11 - should write the commit, the hashes and the scores when a saved run becomes the baseline
          ---
          duration_ms: 543.793833
          type: 'test'
          ...
        # Subtest: should refuse the baseline when the run is not saved yet
        ok 12 - should refuse the baseline when the run is not saved yet
          ---
          duration_ms: 539.383788
          type: 'test'
          ...
        # Subtest: should refuse the baseline and keep the old one when the run used a damage
        ok 13 - should refuse the baseline and keep the old one when the run used a damage
          ---
          duration_ms: 89.551538
          type: 'test'
          ...
        # Subtest: should say same for every skill when an unchanged copy is compared
        ok 14 - should say same for every skill when an unchanged copy is compared
          ---
          duration_ms: 89.551651
          type: 'test'
          ...
        # Subtest: should say lower for the skill when its text is damaged
        ok 15 - should say lower for the skill when its text is damaged
          ---
          duration_ms: 89.518742
          type: 'test'
          ...
        # Subtest: should name the damage in the commit when a damaged r
... [cut: the output was 18079 chars; the first and last 4000 are kept] ...
en the hidden repo refuses the commit
          ---
          duration_ms: 2709.051982
          type: 'test'
          ...
        # Subtest: should name no hidden case when one of them is broken
        ok 14 - should name no hidden case when one of them is broken
          ---
          duration_ms: 289.746006
          type: 'test'
          ...
        # Subtest: should tell only the kind of the error when the cases cannot be read
        ok 15 - should tell only the kind of the error when the cases cannot be read
          ---
          duration_ms: 327.541042
          type: 'test'
          ...
        # Subtest: should start again when the saved state cannot be read
        ok 16 - should start again when the saved state cannot be read
          ---
          duration_ms: 1648.190167
          type: 'test'
          ...
        # Subtest: should stop the program that it started and release the lock when it gets a stop signal
        ok 17 - should stop the program that it started and release the lock when it gets a stop signal
          ---
          duration_ms: 1560.251534
          type: 'test'
          ...
        # Subtest: should refuse the baseline when the run has only one skill
        ok 18 - should refuse the baseline when the run has only one skill
          ---
          duration_ms: 2201.580999
          type: 'test'
          ...
        # Subtest: should renew only the row of one skill when a run of that skill becomes the baseline
        ok 19 - should renew only the row of one skill when a run of that skill becomes the baseline
          ---
          duration_ms: 3524.900403
          type: 'test'
          ...
        # Subtest: should keep the old baseline when the run of one skill is damaged, not saved or of another model
        ok 20 - should keep the old baseline when the run of one skill is damaged, not saved or of another model
          ---
          duration_ms: 5154.216159
          type: 'test'
          ...
        # Subtest: should add a row when the skill of the run is not in the baseline yet
        ok 21 - should add a row when the skill of the run is not in the baseline yet
          ---
          duration_ms: 3214.12067
          type: 'test'
          ...
        # Subtest: should run no hidden case when only the practice cases are asked for, and do only the hidden ones later
        ok 22 - should run no hidden case when only the practice cases are asked for, and do only the hidden ones later
          ---
          duration_ms: 1905.863438
          type: 'test'
          ...
        # Subtest: should refuse a practice exam when the flag has another value or the hidden cases cannot be read
        ok 23 - should refuse a practice exam when the flag has another value or the hidden cases cannot be read
          ---
          duration_ms: 564.413845
          type: 'test'
          ...
        # Subtest: should report the cost as unknown when the program ends with no result
        ok 24 - should report the cost as unknown when the program ends with no result
          ---
          duration_ms: 833.01553
          type: 'test'
          ...
        # Subtest: should exit 2 when the command, a flag, the commit or a setting is wrong
        ok 25 - should exit 2 when the command, a flag, the commit or a setting is wrong
          ---
          duration_ms: 1636.058169
          type: 'test'
          ...
        # Subtest: should read the skills of the named commit when the work tree has other text
        ok 26 - should read the skills of the named commit when the work tree has other text
          ---
          duration_ms: 634.150172
          type: 'test'
          ...
        1..26
    ok 6 - commands that refuse
      ---
      duration_ms: 14326.198505
      type: 'suite'
      ...
    1..6
ok 1 - exam commands
  ---
  duration_ms: 27575.717064
  type: 'suite'
  ...
1..1
# tests 63
# suites 7
# pass 63
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 29637.406567
```

## OldData
<!-- verify: written by verify.mjs; sha256:0dff2bf5180948b4 -->
env: cloud (local shell)
run: node --test tools/exam/table.test.mjs tools/exam/verdict.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with OldData
```
TAP version 13
# Subtest: the hash of a skill from before ADR 0039
    # Subtest: should be the same value when a skill of skills/ has the same files
    ok 1 - should be the same value when a skill of skills/ has the same files
      ---
      duration_ms: 4.376269
      type: 'test'
      ...
    1..1
ok 1 - the hash of a skill from before ADR 0039
  ---
  duration_ms: 8.288282
  type: 'suite'
  ...
# Subtest: skill hash
    # Subtest: should give 64 hex characters that stay the same when nothing changed
    ok 1 - should give 64 hex characters that stay the same when nothing changed
      ---
      duration_ms: 8.221719
      type: 'test'
      ...
    # Subtest: should change when a byte, a path or a file of the skill or a rule changes
    ok 2 - should change when a byte, a path or a file of the skill or a rule changes
      ---
      duration_ms: 0.812965
      type: 'test'
      ...
    # Subtest: should change when bytes move from one file to the next
    ok 3 - should change when bytes move from one file to the next
      ---
      duration_ms: 0.384317
      type: 'test'
      ...
    # Subtest: should stay the same when only tests, fixtures, evals.json or other folders change
    ok 4 - should stay the same when only tests, fixtures, evals.json or other folders change
      ---
      duration_ms: 0.427018
      type: 'test'
      ...
    # Subtest: should stay the same when a rule that SKILL.md does not link to changes
    ok 5 - should stay the same when a rule that SKILL.md does not link to changes
      ---
      duration_ms: 0.235512
      type: 'test'
      ...
    # Subtest: should change when SKILL.md starts to link to a rule or that rule changes
    ok 6 - should change when SKILL.md starts to link to a rule or that rule changes
      ---
      duration_ms: 0.355423
      type: 'test'
      ...
    # Subtest: should count no rule when only its longer name, another file or another skill links to it
    ok 7 - should count no rule when only its longer name, another file or another skill links to it
      ---
      duration_ms: 0.461619
      type: 'test'
      ...
    # Subtest: should not depend on the file order when the files are random
    ok 8 - should not depend on the file order when the files are random
      ---
      duration_ms: 71.594644
      type: 'test'
      ...
    1..8
ok 2 - skill hash
  ---
  duration_ms: 83.370167
  type: 'suite'
  ...
# Subtest: case scores
    # Subtest: should give the part of the runs that passed when some runs are only partly right
    ok 1 - should give the part of the runs that passed when some runs are only partly right
      ---
      duration_ms: 1.541804
      type: 'test'
      ...
    # Subtest: should call a case unstable only when its runs do not all pass or all fail
    ok 2 - should call a case unstable only when its runs do not all pass or all fail
      ---
      duration_ms: 0.176509
      type: 'test'
      ...
    1..2
ok 3 - case scores
  ---
  duration_ms: 1.889259
  type: 'suite'
  ...
# Subtest: score table
    # Subtest: should record the commit, the model, the version and a score per skill when all cases ran
    ok 1 - should record the commit, the model, the version and a score per skill when all cases ran
      ---
      duration_ms: 1.66821
      type: 'test'
      ...
    # Subtest: should hold no hidden case name when the table is built
    ok 2 - should hold no hidden case name when the table is built
      ---
      duration_ms: 0.374563
      type: 'test'
      ...
    # Subtest: should use both sets for the score and their distance for the noise when a case ran again
    ok 3 - should use both sets for the score and their distance for the noise when a case ran again
      ---
      duration_ms: 4.559582
      type: 'test'
      ...
    # Subtest: should add up the moves of the cases when two of them move in opposite ways
    ok 4 - should add up the moves of the cases when two of them move in opposite ways
      ---
      duration_ms: 0
... [cut: the output was 20445 chars; the first and last 4000 are kept] ...
e: 'suite'
  ...
# Subtest: replay of 10 real exam tables
    # Subtest: should refuse 5 of 5 damaged skills even when they are shorter and name a case
    ok 1 - should refuse 5 of 5 damaged skills even when they are shorter and name a case
      ---
      duration_ms: 0.46328
      type: 'test'
      ...
    # Subtest: should refuse 5 of 5 copies with no gain when the text is not shorter
    ok 2 - should refuse 5 of 5 copies with no gain when the text is not shorter
      ---
      duration_ms: 0.182973
      type: 'test'
      ...
    # Subtest: should refuse the copies when they are shorter but name no case
    ok 3 - should refuse the copies when they are shorter but name no case
      ---
      duration_ms: 0.143833
      type: 'test'
      ...
    1..3
ok 8 - replay of 10 real exam tables
  ---
  duration_ms: 0.906327
  type: 'suite'
  ...
# Subtest: result comment
    # Subtest: should show the scores in a table and give the same data back when it is read
    ok 1 - should show the scores in a table and give the same data back when it is read
      ---
      duration_ms: 1.036285
      type: 'test'
      ...
    # Subtest: should read a comment of the owner when it has Windows line ends
    ok 2 - should read a comment of the owner when it has Windows line ends
      ---
      duration_ms: 0.292923
      type: 'test'
      ...
    # Subtest: should read a result when it cost nothing and its scores are rounded
    ok 3 - should read a result when it cost nothing and its scores are rounded
      ---
      duration_ms: 0.214549
      type: 'test'
      ...
    # Subtest: should read the comment of a round from before ADR 0039 when it is asked for its commit
    ok 4 - should read the comment of a round from before ADR 0039 when it is asked for its commit
      ---
      duration_ms: 0.266453
      type: 'test'
      ...
    # Subtest: should not take an old comment when it is of another commit or cut short
    ok 5 - should not take an old comment when it is of another commit or cut short
      ---
      duration_ms: 0.270633
      type: 'test'
      ...
    # Subtest: should take the result of an earlier commit when that commit holds the same text
    ok 6 - should take the result of an earlier commit when that commit holds the same text
      ---
      duration_ms: 11.1878
      type: 'test'
      ...
    # Subtest: should take no result and still see an edited one when the text has other commits
    ok 7 - should take no result and still see an edited one when the text has other commits
      ---
      duration_ms: 0.474397
      type: 'test'
      ...
    # Subtest: should give no result when the sender, the commit or the table is wrong
    ok 8 - should give no result when the sender, the commit or the table is wrong
      ---
      duration_ms: 1.008968
      type: 'test'
      ...
    # Subtest: should never throw or pass when the data of a comment is random
    ok 9 - should never throw or pass when the data of a comment is random
      ---
      duration_ms: 10.191342
      type: 'test'
      ...
    # Subtest: should take the oldest whole result when a commit has more than one
    ok 10 - should take the oldest whole result when a commit has more than one
      ---
      duration_ms: 0.3899
      type: 'test'
      ...
    # Subtest: should tell that a result was edited when any result of the commit changed later
    ok 11 - should tell that a result was edited when any result of the commit changed later
      ---
      duration_ms: 0.379263
      type: 'test'
      ...
    # Subtest: should pass over a partial or older result when a whole one of the commit follows
    ok 12 - should pass over a partial or older result when a whole one of the commit follows
      ---
      duration_ms: 0.304474
      type: 'test'
      ...
    1..12
ok 9 - result comment
  ---
  duration_ms: 26.467395
  type: 'suite'
  ...
1..9
# tests 80
# suites 9
# pass 80
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 436.454473
```

## Real
<!-- verify: written by verify.mjs; sha256:188c5bd53a1a6bfa -->
env: cloud (local shell)
run: node /tmp/exam-real/show.mjs 37f5ca61288598110a3e5a7982b75454dbd09b4a
result: pass
expect: exit 0; regex /^improve: exit 0, complete true, practice 1 in 9 runs, hidden 1 in 6 runs, .*\nverify: exit 0, complete true, practice 1 in 9 runs, .*\ncost of the real runs: \$[0-4]\.\d\d$/m
```
improve: exit 0, complete true, practice 1 in 9 runs, hidden 1 in 6 runs, $1.32
verify: exit 0, complete true, practice 1 in 9 runs, hidden not asked, $1.13
cost of the real runs: $2.45
```

## CiFree
<!-- verify: written by verify.mjs; sha256:430c1e5a995a32ef -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/7c6875fd60167436a90b1d939c6aefa6f9424336/check-runs (check "node 24 on ubuntu-latest (shard 1/2)")
result: pass
expect: exit 0
```
name: node 24 on ubuntu-latest (shard 1/2)
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/51598400744/job/159480955664
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:53bbd51db78acf55 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| kinds of loop change that the gate can judge: an edit of the proposer, a change with its wiki page, an "add" that makes the text longer | 0 of 3 | 3 of 3 | PropFile, WikiPage, Room | met |
| skills that the exam still starts after a usage limit error | 6 (exam of PR #129) | 0 | UseLimit | met |
