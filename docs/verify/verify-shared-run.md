# Verify: verify-shared-run (ADR 0043)

## SharedRun
<!-- verify: written by verify.mjs; sha256:720016b6a8d7a5ae -->
env: cloud (local shell)
run: node --test skills/verify/shared.test.mjs skills/verify/shared.run.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with SharedRun
shared: one run for SharedRun, SharedJudge, SharedAlone, SharedNote, FreshCode, OldPlans
```
TAP version 13
# Subtest: one start of a shared command
    # Subtest: should start the command once and pass every item when 16 items have the same command
    ok 1 - should start the command once and pass every item when 16 items have the same command
      ---
      duration_ms: 520.763941
      type: 'test'
      ...
    # Subtest: should start the command once and fail every item when the shared command exits non-zero
    ok 2 - should start the command once and fail every item when the shared command exits non-zero
      ---
      duration_ms: 776.462262
      type: 'test'
      ...
    # Subtest: should start the command once for the chosen items when --only names a part of the group
    ok 3 - should start the command once for the chosen items when --only names a part of the group
      ---
      duration_ms: 1513.527528
      type: 'test'
      ...
    # Subtest: should start each command once in plan order when the plan mixes two shared commands and one that differs by a space
    ok 4 - should start each command once in plan order when the plan mixes two shared commands and one that differs by a space
      ---
      duration_ms: 1399.904531
      type: 'test'
      ...
    1..4
ok 1 - one start of a shared command
  ---
  duration_ms: 4211.960876
  type: 'suite'
  ...
# Subtest: each item judged alone on the shared output
    # Subtest: should pass each item by its own rule when expect and number rules differ on one output
    ok 1 - should pass each item by its own rule when expect and number rules differ on one output
      ---
      duration_ms: 1315.648489
      type: 'test'
      ...
    # Subtest: should fail only one item when its expect is not in the shared output
    ok 2 - should fail only one item when its expect is not in the shared output
      ---
      duration_ms: 1147.754339
      type: 'test'
      ...
    # Subtest: should fail only the item over its bound when two items check one number
    ok 3 - should fail only the item over its bound when two items check one number
      ---
      duration_ms: 1367.829199
      type: 'test'
      ...
    # Subtest: should pass only the item that wants exit 3 when the shared command exits 3
    ok 4 - should pass only the item that wants exit 3 when the shared command exits 3
      ---
      duration_ms: 1327.793976
      type: 'test'
      ...
    # Subtest: should fail only the item with no passing test of its own when a shared node --test run is judged
    ok 5 - should fail only the item with no passing test of its own when a shared node --test run is judged
      ---
      duration_ms: 1804.703506
      type: 'test'
      ...
# warning: tests.txt: not a js or py test file: tests.txt
# warning: gen.test.mjs: cannot read gen.test.mjs
    # Subtest: should credit only the tags there were before the start when the shared command writes or removes its test file
    ok 6 - should credit only the tags there were before the start when the shared command writes or removes its test file
      ---
      duration_ms: 3785.100608
      type: 'test'
      ...
    # Subtest: should credit the tag of a perf item when another item makes its test file first
    ok 7 - should credit the tag of a perf item when another item makes its test file first
      ---
      duration_ms: 3433.622787
      type: 'test'
      ...
    # Subtest: should fail every item of the group when the shared command is stopped by the timeout
    ok 8 - should fail every item of the group when the shared command is stopped by the timeout
      ---
      duration_ms: 1963.939025
      type: 'test'
      ...
    1..8
ok 2 - each item judged alone on the shared output
  ---
  duration_ms: 16147.666097
  type: 'suite'
  ...
# Subtest: items that never share a run
    # Subtest: should start a flag item three times by itself when plain items have the same command
    ok 1 - should start a flag item three times by itself when plain items have the same command
      ---
      duration_ms: 959.83637
      t
... [cut: the output was 12749 chars; the first and last 4000 are kept] ...
lan after one start when their repeated command exits non-zero
      ---
      duration_ms: 254.029689
      type: 'test'
      ...
    # Subtest: should keep an old section byte for byte and intact when only other items run again
    ok 3 - should keep an old section byte for byte and intact when only other items run again
      ---
      duration_ms: 405.988906
      type: 'test'
      ...
    1..3
ok 7 - plans and verify files of an older version
  ---
  duration_ms: 898.472508
  type: 'suite'
  ...
# Subtest: entries that may share a run
    # Subtest: should allow sharing when a local run has only expect, exit or number bounds
    ok 1 - should allow sharing when a local run has only expect, exit or number bounds
      ---
      duration_ms: 1.030573
      type: 'test'
      ...
    # Subtest: should refuse sharing when an entry has a flag, an image, a perf target or a number baseline
    ok 2 - should refuse sharing when an entry has a flag, an image, a perf target or a number baseline
      ---
      duration_ms: 0.310452
      type: 'test'
      ...
    # Subtest: should refuse sharing when the entry is not a local run or its number baseline is 0
    ok 3 - should refuse sharing when the entry is not a local run or its number baseline is 0
      ---
      duration_ms: 0.167319
      type: 'test'
      ...
    1..3
ok 8 - entries that may share a run
  ---
  duration_ms: 2.8714
  type: 'suite'
  ...
# Subtest: groups of one run
    # Subtest: should put all entries in one group when 16 entries have the same command
    ok 1 - should put all entries in one group when 16 entries have the same command
      ---
      duration_ms: 0.509747
      type: 'test'
      ...
    # Subtest: should keep entries apart when their commands differ by one space or one letter case
    ok 2 - should keep entries apart when their commands differ by one space or one letter case
      ---
      duration_ms: 1.135673
      type: 'test'
      ...
    # Subtest: should order groups by their first entry when the same commands are mixed in the plan
    ok 3 - should order groups by their first entry when the same commands are mixed in the plan
      ---
      duration_ms: 0.220149
      type: 'test'
      ...
    # Subtest: should group only the plain entries when entries that may not share have the same command
    ok 4 - should group only the plain entries when entries that may not share have the same command
      ---
      duration_ms: 0.212845
      type: 'test'
      ...
    # Subtest: should keep each entry alone when ci and accepted entries have no command
    ok 5 - should keep each entry alone when ci and accepted entries have no command
      ---
      duration_ms: 0.210753
      type: 'test'
      ...
    # Subtest: should give each entry its own group when sharing is off
    ok 6 - should give each entry its own group when sharing is off
      ---
      duration_ms: 1.030577
      type: 'test'
      ...
    1..6
ok 9 - groups of one run
  ---
  duration_ms: 3.9724
  type: 'suite'
  ...
# Subtest: groups of random plans
    # Subtest: should keep every entry exactly once and in plan order when plans are random
    ok 1 - should keep every entry exactly once and in plan order when plans are random
      ---
      duration_ms: 26.970588
      type: 'test'
      ...
    # Subtest: should share only identical commands that may share when plans are random
    ok 2 - should share only identical commands that may share when plans are random
      ---
      duration_ms: 22.767871
      type: 'test'
      ...
    # Subtest: should never make a group of two when sharing is off and plans are random
    ok 3 - should never make a group of two when sharing is off and plans are random
      ---
      duration_ms: 4.64579
      type: 'test'
      ...
    1..3
ok 10 - groups of random plans
  ---
  duration_ms: 54.639096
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
# duration_ms 28379.152837
```

## SharedJudge
<!-- verify: written by verify.mjs; sha256:5475f109b41b0c13 -->
env: cloud (local shell)
run: node --test skills/verify/shared.test.mjs skills/verify/shared.run.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with SharedJudge
shared: one run for SharedRun, SharedJudge, SharedAlone, SharedNote, FreshCode, OldPlans
```
TAP version 13
# Subtest: one start of a shared command
    # Subtest: should start the command once and pass every item when 16 items have the same command
    ok 1 - should start the command once and pass every item when 16 items have the same command
      ---
      duration_ms: 520.763941
      type: 'test'
      ...
    # Subtest: should start the command once and fail every item when the shared command exits non-zero
    ok 2 - should start the command once and fail every item when the shared command exits non-zero
      ---
      duration_ms: 776.462262
      type: 'test'
      ...
    # Subtest: should start the command once for the chosen items when --only names a part of the group
    ok 3 - should start the command once for the chosen items when --only names a part of the group
      ---
      duration_ms: 1513.527528
      type: 'test'
      ...
    # Subtest: should start each command once in plan order when the plan mixes two shared commands and one that differs by a space
    ok 4 - should start each command once in plan order when the plan mixes two shared commands and one that differs by a space
      ---
      duration_ms: 1399.904531
      type: 'test'
      ...
    1..4
ok 1 - one start of a shared command
  ---
  duration_ms: 4211.960876
  type: 'suite'
  ...
# Subtest: each item judged alone on the shared output
    # Subtest: should pass each item by its own rule when expect and number rules differ on one output
    ok 1 - should pass each item by its own rule when expect and number rules differ on one output
      ---
      duration_ms: 1315.648489
      type: 'test'
      ...
    # Subtest: should fail only one item when its expect is not in the shared output
    ok 2 - should fail only one item when its expect is not in the shared output
      ---
      duration_ms: 1147.754339
      type: 'test'
      ...
    # Subtest: should fail only the item over its bound when two items check one number
    ok 3 - should fail only the item over its bound when two items check one number
      ---
      duration_ms: 1367.829199
      type: 'test'
      ...
    # Subtest: should pass only the item that wants exit 3 when the shared command exits 3
    ok 4 - should pass only the item that wants exit 3 when the shared command exits 3
      ---
      duration_ms: 1327.793976
      type: 'test'
      ...
    # Subtest: should fail only the item with no passing test of its own when a shared node --test run is judged
    ok 5 - should fail only the item with no passing test of its own when a shared node --test run is judged
      ---
      duration_ms: 1804.703506
      type: 'test'
      ...
# warning: tests.txt: not a js or py test file: tests.txt
# warning: gen.test.mjs: cannot read gen.test.mjs
    # Subtest: should credit only the tags there were before the start when the shared command writes or removes its test file
    ok 6 - should credit only the tags there were before the start when the shared command writes or removes its test file
      ---
      duration_ms: 3785.100608
      type: 'test'
      ...
    # Subtest: should credit the tag of a perf item when another item makes its test file first
    ok 7 - should credit the tag of a perf item when another item makes its test file first
      ---
      duration_ms: 3433.622787
      type: 'test'
      ...
    # Subtest: should fail every item of the group when the shared command is stopped by the timeout
    ok 8 - should fail every item of the group when the shared command is stopped by the timeout
      ---
      duration_ms: 1963.939025
      type: 'test'
      ...
    1..8
ok 2 - each item judged alone on the shared output
  ---
  duration_ms: 16147.666097
  type: 'suite'
  ...
# Subtest: items that never share a run
    # Subtest: should start a flag item three times by itself when plain items have the same command
    ok 1 - should start a flag item three times by itself when plain items have the same command
      ---
      duration_ms: 959.83637
      t
... [cut: the output was 12749 chars; the first and last 4000 are kept] ...
lan after one start when their repeated command exits non-zero
      ---
      duration_ms: 254.029689
      type: 'test'
      ...
    # Subtest: should keep an old section byte for byte and intact when only other items run again
    ok 3 - should keep an old section byte for byte and intact when only other items run again
      ---
      duration_ms: 405.988906
      type: 'test'
      ...
    1..3
ok 7 - plans and verify files of an older version
  ---
  duration_ms: 898.472508
  type: 'suite'
  ...
# Subtest: entries that may share a run
    # Subtest: should allow sharing when a local run has only expect, exit or number bounds
    ok 1 - should allow sharing when a local run has only expect, exit or number bounds
      ---
      duration_ms: 1.030573
      type: 'test'
      ...
    # Subtest: should refuse sharing when an entry has a flag, an image, a perf target or a number baseline
    ok 2 - should refuse sharing when an entry has a flag, an image, a perf target or a number baseline
      ---
      duration_ms: 0.310452
      type: 'test'
      ...
    # Subtest: should refuse sharing when the entry is not a local run or its number baseline is 0
    ok 3 - should refuse sharing when the entry is not a local run or its number baseline is 0
      ---
      duration_ms: 0.167319
      type: 'test'
      ...
    1..3
ok 8 - entries that may share a run
  ---
  duration_ms: 2.8714
  type: 'suite'
  ...
# Subtest: groups of one run
    # Subtest: should put all entries in one group when 16 entries have the same command
    ok 1 - should put all entries in one group when 16 entries have the same command
      ---
      duration_ms: 0.509747
      type: 'test'
      ...
    # Subtest: should keep entries apart when their commands differ by one space or one letter case
    ok 2 - should keep entries apart when their commands differ by one space or one letter case
      ---
      duration_ms: 1.135673
      type: 'test'
      ...
    # Subtest: should order groups by their first entry when the same commands are mixed in the plan
    ok 3 - should order groups by their first entry when the same commands are mixed in the plan
      ---
      duration_ms: 0.220149
      type: 'test'
      ...
    # Subtest: should group only the plain entries when entries that may not share have the same command
    ok 4 - should group only the plain entries when entries that may not share have the same command
      ---
      duration_ms: 0.212845
      type: 'test'
      ...
    # Subtest: should keep each entry alone when ci and accepted entries have no command
    ok 5 - should keep each entry alone when ci and accepted entries have no command
      ---
      duration_ms: 0.210753
      type: 'test'
      ...
    # Subtest: should give each entry its own group when sharing is off
    ok 6 - should give each entry its own group when sharing is off
      ---
      duration_ms: 1.030577
      type: 'test'
      ...
    1..6
ok 9 - groups of one run
  ---
  duration_ms: 3.9724
  type: 'suite'
  ...
# Subtest: groups of random plans
    # Subtest: should keep every entry exactly once and in plan order when plans are random
    ok 1 - should keep every entry exactly once and in plan order when plans are random
      ---
      duration_ms: 26.970588
      type: 'test'
      ...
    # Subtest: should share only identical commands that may share when plans are random
    ok 2 - should share only identical commands that may share when plans are random
      ---
      duration_ms: 22.767871
      type: 'test'
      ...
    # Subtest: should never make a group of two when sharing is off and plans are random
    ok 3 - should never make a group of two when sharing is off and plans are random
      ---
      duration_ms: 4.64579
      type: 'test'
      ...
    1..3
ok 10 - groups of random plans
  ---
  duration_ms: 54.639096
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
# duration_ms 28379.152837
```

## SharedAlone
<!-- verify: written by verify.mjs; sha256:2b46962e91dd95ae -->
env: cloud (local shell)
run: node --test skills/verify/shared.test.mjs skills/verify/shared.run.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with SharedAlone
shared: one run for SharedRun, SharedJudge, SharedAlone, SharedNote, FreshCode, OldPlans
```
TAP version 13
# Subtest: one start of a shared command
    # Subtest: should start the command once and pass every item when 16 items have the same command
    ok 1 - should start the command once and pass every item when 16 items have the same command
      ---
      duration_ms: 520.763941
      type: 'test'
      ...
    # Subtest: should start the command once and fail every item when the shared command exits non-zero
    ok 2 - should start the command once and fail every item when the shared command exits non-zero
      ---
      duration_ms: 776.462262
      type: 'test'
      ...
    # Subtest: should start the command once for the chosen items when --only names a part of the group
    ok 3 - should start the command once for the chosen items when --only names a part of the group
      ---
      duration_ms: 1513.527528
      type: 'test'
      ...
    # Subtest: should start each command once in plan order when the plan mixes two shared commands and one that differs by a space
    ok 4 - should start each command once in plan order when the plan mixes two shared commands and one that differs by a space
      ---
      duration_ms: 1399.904531
      type: 'test'
      ...
    1..4
ok 1 - one start of a shared command
  ---
  duration_ms: 4211.960876
  type: 'suite'
  ...
# Subtest: each item judged alone on the shared output
    # Subtest: should pass each item by its own rule when expect and number rules differ on one output
    ok 1 - should pass each item by its own rule when expect and number rules differ on one output
      ---
      duration_ms: 1315.648489
      type: 'test'
      ...
    # Subtest: should fail only one item when its expect is not in the shared output
    ok 2 - should fail only one item when its expect is not in the shared output
      ---
      duration_ms: 1147.754339
      type: 'test'
      ...
    # Subtest: should fail only the item over its bound when two items check one number
    ok 3 - should fail only the item over its bound when two items check one number
      ---
      duration_ms: 1367.829199
      type: 'test'
      ...
    # Subtest: should pass only the item that wants exit 3 when the shared command exits 3
    ok 4 - should pass only the item that wants exit 3 when the shared command exits 3
      ---
      duration_ms: 1327.793976
      type: 'test'
      ...
    # Subtest: should fail only the item with no passing test of its own when a shared node --test run is judged
    ok 5 - should fail only the item with no passing test of its own when a shared node --test run is judged
      ---
      duration_ms: 1804.703506
      type: 'test'
      ...
# warning: tests.txt: not a js or py test file: tests.txt
# warning: gen.test.mjs: cannot read gen.test.mjs
    # Subtest: should credit only the tags there were before the start when the shared command writes or removes its test file
    ok 6 - should credit only the tags there were before the start when the shared command writes or removes its test file
      ---
      duration_ms: 3785.100608
      type: 'test'
      ...
    # Subtest: should credit the tag of a perf item when another item makes its test file first
    ok 7 - should credit the tag of a perf item when another item makes its test file first
      ---
      duration_ms: 3433.622787
      type: 'test'
      ...
    # Subtest: should fail every item of the group when the shared command is stopped by the timeout
    ok 8 - should fail every item of the group when the shared command is stopped by the timeout
      ---
      duration_ms: 1963.939025
      type: 'test'
      ...
    1..8
ok 2 - each item judged alone on the shared output
  ---
  duration_ms: 16147.666097
  type: 'suite'
  ...
# Subtest: items that never share a run
    # Subtest: should start a flag item three times by itself when plain items have the same command
    ok 1 - should start a flag item three times by itself when plain items have the same command
      ---
      duration_ms: 959.83637
      t
... [cut: the output was 12749 chars; the first and last 4000 are kept] ...
lan after one start when their repeated command exits non-zero
      ---
      duration_ms: 254.029689
      type: 'test'
      ...
    # Subtest: should keep an old section byte for byte and intact when only other items run again
    ok 3 - should keep an old section byte for byte and intact when only other items run again
      ---
      duration_ms: 405.988906
      type: 'test'
      ...
    1..3
ok 7 - plans and verify files of an older version
  ---
  duration_ms: 898.472508
  type: 'suite'
  ...
# Subtest: entries that may share a run
    # Subtest: should allow sharing when a local run has only expect, exit or number bounds
    ok 1 - should allow sharing when a local run has only expect, exit or number bounds
      ---
      duration_ms: 1.030573
      type: 'test'
      ...
    # Subtest: should refuse sharing when an entry has a flag, an image, a perf target or a number baseline
    ok 2 - should refuse sharing when an entry has a flag, an image, a perf target or a number baseline
      ---
      duration_ms: 0.310452
      type: 'test'
      ...
    # Subtest: should refuse sharing when the entry is not a local run or its number baseline is 0
    ok 3 - should refuse sharing when the entry is not a local run or its number baseline is 0
      ---
      duration_ms: 0.167319
      type: 'test'
      ...
    1..3
ok 8 - entries that may share a run
  ---
  duration_ms: 2.8714
  type: 'suite'
  ...
# Subtest: groups of one run
    # Subtest: should put all entries in one group when 16 entries have the same command
    ok 1 - should put all entries in one group when 16 entries have the same command
      ---
      duration_ms: 0.509747
      type: 'test'
      ...
    # Subtest: should keep entries apart when their commands differ by one space or one letter case
    ok 2 - should keep entries apart when their commands differ by one space or one letter case
      ---
      duration_ms: 1.135673
      type: 'test'
      ...
    # Subtest: should order groups by their first entry when the same commands are mixed in the plan
    ok 3 - should order groups by their first entry when the same commands are mixed in the plan
      ---
      duration_ms: 0.220149
      type: 'test'
      ...
    # Subtest: should group only the plain entries when entries that may not share have the same command
    ok 4 - should group only the plain entries when entries that may not share have the same command
      ---
      duration_ms: 0.212845
      type: 'test'
      ...
    # Subtest: should keep each entry alone when ci and accepted entries have no command
    ok 5 - should keep each entry alone when ci and accepted entries have no command
      ---
      duration_ms: 0.210753
      type: 'test'
      ...
    # Subtest: should give each entry its own group when sharing is off
    ok 6 - should give each entry its own group when sharing is off
      ---
      duration_ms: 1.030577
      type: 'test'
      ...
    1..6
ok 9 - groups of one run
  ---
  duration_ms: 3.9724
  type: 'suite'
  ...
# Subtest: groups of random plans
    # Subtest: should keep every entry exactly once and in plan order when plans are random
    ok 1 - should keep every entry exactly once and in plan order when plans are random
      ---
      duration_ms: 26.970588
      type: 'test'
      ...
    # Subtest: should share only identical commands that may share when plans are random
    ok 2 - should share only identical commands that may share when plans are random
      ---
      duration_ms: 22.767871
      type: 'test'
      ...
    # Subtest: should never make a group of two when sharing is off and plans are random
    ok 3 - should never make a group of two when sharing is off and plans are random
      ---
      duration_ms: 4.64579
      type: 'test'
      ...
    1..3
ok 10 - groups of random plans
  ---
  duration_ms: 54.639096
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
# duration_ms 28379.152837
```

## SharedNote
<!-- verify: written by verify.mjs; sha256:69fc6708d4992f0f -->
env: cloud (local shell)
run: node --test skills/verify/shared.test.mjs skills/verify/shared.run.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with SharedNote
shared: one run for SharedRun, SharedJudge, SharedAlone, SharedNote, FreshCode, OldPlans
```
TAP version 13
# Subtest: one start of a shared command
    # Subtest: should start the command once and pass every item when 16 items have the same command
    ok 1 - should start the command once and pass every item when 16 items have the same command
      ---
      duration_ms: 520.763941
      type: 'test'
      ...
    # Subtest: should start the command once and fail every item when the shared command exits non-zero
    ok 2 - should start the command once and fail every item when the shared command exits non-zero
      ---
      duration_ms: 776.462262
      type: 'test'
      ...
    # Subtest: should start the command once for the chosen items when --only names a part of the group
    ok 3 - should start the command once for the chosen items when --only names a part of the group
      ---
      duration_ms: 1513.527528
      type: 'test'
      ...
    # Subtest: should start each command once in plan order when the plan mixes two shared commands and one that differs by a space
    ok 4 - should start each command once in plan order when the plan mixes two shared commands and one that differs by a space
      ---
      duration_ms: 1399.904531
      type: 'test'
      ...
    1..4
ok 1 - one start of a shared command
  ---
  duration_ms: 4211.960876
  type: 'suite'
  ...
# Subtest: each item judged alone on the shared output
    # Subtest: should pass each item by its own rule when expect and number rules differ on one output
    ok 1 - should pass each item by its own rule when expect and number rules differ on one output
      ---
      duration_ms: 1315.648489
      type: 'test'
      ...
    # Subtest: should fail only one item when its expect is not in the shared output
    ok 2 - should fail only one item when its expect is not in the shared output
      ---
      duration_ms: 1147.754339
      type: 'test'
      ...
    # Subtest: should fail only the item over its bound when two items check one number
    ok 3 - should fail only the item over its bound when two items check one number
      ---
      duration_ms: 1367.829199
      type: 'test'
      ...
    # Subtest: should pass only the item that wants exit 3 when the shared command exits 3
    ok 4 - should pass only the item that wants exit 3 when the shared command exits 3
      ---
      duration_ms: 1327.793976
      type: 'test'
      ...
    # Subtest: should fail only the item with no passing test of its own when a shared node --test run is judged
    ok 5 - should fail only the item with no passing test of its own when a shared node --test run is judged
      ---
      duration_ms: 1804.703506
      type: 'test'
      ...
# warning: tests.txt: not a js or py test file: tests.txt
# warning: gen.test.mjs: cannot read gen.test.mjs
    # Subtest: should credit only the tags there were before the start when the shared command writes or removes its test file
    ok 6 - should credit only the tags there were before the start when the shared command writes or removes its test file
      ---
      duration_ms: 3785.100608
      type: 'test'
      ...
    # Subtest: should credit the tag of a perf item when another item makes its test file first
    ok 7 - should credit the tag of a perf item when another item makes its test file first
      ---
      duration_ms: 3433.622787
      type: 'test'
      ...
    # Subtest: should fail every item of the group when the shared command is stopped by the timeout
    ok 8 - should fail every item of the group when the shared command is stopped by the timeout
      ---
      duration_ms: 1963.939025
      type: 'test'
      ...
    1..8
ok 2 - each item judged alone on the shared output
  ---
  duration_ms: 16147.666097
  type: 'suite'
  ...
# Subtest: items that never share a run
    # Subtest: should start a flag item three times by itself when plain items have the same command
    ok 1 - should start a flag item three times by itself when plain items have the same command
      ---
      duration_ms: 959.83637
      t
... [cut: the output was 12749 chars; the first and last 4000 are kept] ...
lan after one start when their repeated command exits non-zero
      ---
      duration_ms: 254.029689
      type: 'test'
      ...
    # Subtest: should keep an old section byte for byte and intact when only other items run again
    ok 3 - should keep an old section byte for byte and intact when only other items run again
      ---
      duration_ms: 405.988906
      type: 'test'
      ...
    1..3
ok 7 - plans and verify files of an older version
  ---
  duration_ms: 898.472508
  type: 'suite'
  ...
# Subtest: entries that may share a run
    # Subtest: should allow sharing when a local run has only expect, exit or number bounds
    ok 1 - should allow sharing when a local run has only expect, exit or number bounds
      ---
      duration_ms: 1.030573
      type: 'test'
      ...
    # Subtest: should refuse sharing when an entry has a flag, an image, a perf target or a number baseline
    ok 2 - should refuse sharing when an entry has a flag, an image, a perf target or a number baseline
      ---
      duration_ms: 0.310452
      type: 'test'
      ...
    # Subtest: should refuse sharing when the entry is not a local run or its number baseline is 0
    ok 3 - should refuse sharing when the entry is not a local run or its number baseline is 0
      ---
      duration_ms: 0.167319
      type: 'test'
      ...
    1..3
ok 8 - entries that may share a run
  ---
  duration_ms: 2.8714
  type: 'suite'
  ...
# Subtest: groups of one run
    # Subtest: should put all entries in one group when 16 entries have the same command
    ok 1 - should put all entries in one group when 16 entries have the same command
      ---
      duration_ms: 0.509747
      type: 'test'
      ...
    # Subtest: should keep entries apart when their commands differ by one space or one letter case
    ok 2 - should keep entries apart when their commands differ by one space or one letter case
      ---
      duration_ms: 1.135673
      type: 'test'
      ...
    # Subtest: should order groups by their first entry when the same commands are mixed in the plan
    ok 3 - should order groups by their first entry when the same commands are mixed in the plan
      ---
      duration_ms: 0.220149
      type: 'test'
      ...
    # Subtest: should group only the plain entries when entries that may not share have the same command
    ok 4 - should group only the plain entries when entries that may not share have the same command
      ---
      duration_ms: 0.212845
      type: 'test'
      ...
    # Subtest: should keep each entry alone when ci and accepted entries have no command
    ok 5 - should keep each entry alone when ci and accepted entries have no command
      ---
      duration_ms: 0.210753
      type: 'test'
      ...
    # Subtest: should give each entry its own group when sharing is off
    ok 6 - should give each entry its own group when sharing is off
      ---
      duration_ms: 1.030577
      type: 'test'
      ...
    1..6
ok 9 - groups of one run
  ---
  duration_ms: 3.9724
  type: 'suite'
  ...
# Subtest: groups of random plans
    # Subtest: should keep every entry exactly once and in plan order when plans are random
    ok 1 - should keep every entry exactly once and in plan order when plans are random
      ---
      duration_ms: 26.970588
      type: 'test'
      ...
    # Subtest: should share only identical commands that may share when plans are random
    ok 2 - should share only identical commands that may share when plans are random
      ---
      duration_ms: 22.767871
      type: 'test'
      ...
    # Subtest: should never make a group of two when sharing is off and plans are random
    ok 3 - should never make a group of two when sharing is off and plans are random
      ---
      duration_ms: 4.64579
      type: 'test'
      ...
    1..3
ok 10 - groups of random plans
  ---
  duration_ms: 54.639096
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
# duration_ms 28379.152837
```

## FreshCode
<!-- verify: written by verify.mjs; sha256:ec708fe07d27735e -->
env: cloud (local shell)
run: node --test skills/verify/shared.test.mjs skills/verify/shared.run.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with FreshCode
shared: one run for SharedRun, SharedJudge, SharedAlone, SharedNote, FreshCode, OldPlans
```
TAP version 13
# Subtest: one start of a shared command
    # Subtest: should start the command once and pass every item when 16 items have the same command
    ok 1 - should start the command once and pass every item when 16 items have the same command
      ---
      duration_ms: 520.763941
      type: 'test'
      ...
    # Subtest: should start the command once and fail every item when the shared command exits non-zero
    ok 2 - should start the command once and fail every item when the shared command exits non-zero
      ---
      duration_ms: 776.462262
      type: 'test'
      ...
    # Subtest: should start the command once for the chosen items when --only names a part of the group
    ok 3 - should start the command once for the chosen items when --only names a part of the group
      ---
      duration_ms: 1513.527528
      type: 'test'
      ...
    # Subtest: should start each command once in plan order when the plan mixes two shared commands and one that differs by a space
    ok 4 - should start each command once in plan order when the plan mixes two shared commands and one that differs by a space
      ---
      duration_ms: 1399.904531
      type: 'test'
      ...
    1..4
ok 1 - one start of a shared command
  ---
  duration_ms: 4211.960876
  type: 'suite'
  ...
# Subtest: each item judged alone on the shared output
    # Subtest: should pass each item by its own rule when expect and number rules differ on one output
    ok 1 - should pass each item by its own rule when expect and number rules differ on one output
      ---
      duration_ms: 1315.648489
      type: 'test'
      ...
    # Subtest: should fail only one item when its expect is not in the shared output
    ok 2 - should fail only one item when its expect is not in the shared output
      ---
      duration_ms: 1147.754339
      type: 'test'
      ...
    # Subtest: should fail only the item over its bound when two items check one number
    ok 3 - should fail only the item over its bound when two items check one number
      ---
      duration_ms: 1367.829199
      type: 'test'
      ...
    # Subtest: should pass only the item that wants exit 3 when the shared command exits 3
    ok 4 - should pass only the item that wants exit 3 when the shared command exits 3
      ---
      duration_ms: 1327.793976
      type: 'test'
      ...
    # Subtest: should fail only the item with no passing test of its own when a shared node --test run is judged
    ok 5 - should fail only the item with no passing test of its own when a shared node --test run is judged
      ---
      duration_ms: 1804.703506
      type: 'test'
      ...
# warning: tests.txt: not a js or py test file: tests.txt
# warning: gen.test.mjs: cannot read gen.test.mjs
    # Subtest: should credit only the tags there were before the start when the shared command writes or removes its test file
    ok 6 - should credit only the tags there were before the start when the shared command writes or removes its test file
      ---
      duration_ms: 3785.100608
      type: 'test'
      ...
    # Subtest: should credit the tag of a perf item when another item makes its test file first
    ok 7 - should credit the tag of a perf item when another item makes its test file first
      ---
      duration_ms: 3433.622787
      type: 'test'
      ...
    # Subtest: should fail every item of the group when the shared command is stopped by the timeout
    ok 8 - should fail every item of the group when the shared command is stopped by the timeout
      ---
      duration_ms: 1963.939025
      type: 'test'
      ...
    1..8
ok 2 - each item judged alone on the shared output
  ---
  duration_ms: 16147.666097
  type: 'suite'
  ...
# Subtest: items that never share a run
    # Subtest: should start a flag item three times by itself when plain items have the same command
    ok 1 - should start a flag item three times by itself when plain items have the same command
      ---
      duration_ms: 959.83637
      t
... [cut: the output was 12749 chars; the first and last 4000 are kept] ...
lan after one start when their repeated command exits non-zero
      ---
      duration_ms: 254.029689
      type: 'test'
      ...
    # Subtest: should keep an old section byte for byte and intact when only other items run again
    ok 3 - should keep an old section byte for byte and intact when only other items run again
      ---
      duration_ms: 405.988906
      type: 'test'
      ...
    1..3
ok 7 - plans and verify files of an older version
  ---
  duration_ms: 898.472508
  type: 'suite'
  ...
# Subtest: entries that may share a run
    # Subtest: should allow sharing when a local run has only expect, exit or number bounds
    ok 1 - should allow sharing when a local run has only expect, exit or number bounds
      ---
      duration_ms: 1.030573
      type: 'test'
      ...
    # Subtest: should refuse sharing when an entry has a flag, an image, a perf target or a number baseline
    ok 2 - should refuse sharing when an entry has a flag, an image, a perf target or a number baseline
      ---
      duration_ms: 0.310452
      type: 'test'
      ...
    # Subtest: should refuse sharing when the entry is not a local run or its number baseline is 0
    ok 3 - should refuse sharing when the entry is not a local run or its number baseline is 0
      ---
      duration_ms: 0.167319
      type: 'test'
      ...
    1..3
ok 8 - entries that may share a run
  ---
  duration_ms: 2.8714
  type: 'suite'
  ...
# Subtest: groups of one run
    # Subtest: should put all entries in one group when 16 entries have the same command
    ok 1 - should put all entries in one group when 16 entries have the same command
      ---
      duration_ms: 0.509747
      type: 'test'
      ...
    # Subtest: should keep entries apart when their commands differ by one space or one letter case
    ok 2 - should keep entries apart when their commands differ by one space or one letter case
      ---
      duration_ms: 1.135673
      type: 'test'
      ...
    # Subtest: should order groups by their first entry when the same commands are mixed in the plan
    ok 3 - should order groups by their first entry when the same commands are mixed in the plan
      ---
      duration_ms: 0.220149
      type: 'test'
      ...
    # Subtest: should group only the plain entries when entries that may not share have the same command
    ok 4 - should group only the plain entries when entries that may not share have the same command
      ---
      duration_ms: 0.212845
      type: 'test'
      ...
    # Subtest: should keep each entry alone when ci and accepted entries have no command
    ok 5 - should keep each entry alone when ci and accepted entries have no command
      ---
      duration_ms: 0.210753
      type: 'test'
      ...
    # Subtest: should give each entry its own group when sharing is off
    ok 6 - should give each entry its own group when sharing is off
      ---
      duration_ms: 1.030577
      type: 'test'
      ...
    1..6
ok 9 - groups of one run
  ---
  duration_ms: 3.9724
  type: 'suite'
  ...
# Subtest: groups of random plans
    # Subtest: should keep every entry exactly once and in plan order when plans are random
    ok 1 - should keep every entry exactly once and in plan order when plans are random
      ---
      duration_ms: 26.970588
      type: 'test'
      ...
    # Subtest: should share only identical commands that may share when plans are random
    ok 2 - should share only identical commands that may share when plans are random
      ---
      duration_ms: 22.767871
      type: 'test'
      ...
    # Subtest: should never make a group of two when sharing is off and plans are random
    ok 3 - should never make a group of two when sharing is off and plans are random
      ---
      duration_ms: 4.64579
      type: 'test'
      ...
    1..3
ok 10 - groups of random plans
  ---
  duration_ms: 54.639096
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
# duration_ms 28379.152837
```

## OldPlans
<!-- verify: written by verify.mjs; sha256:3938f39bc5d05a58 -->
env: cloud (local shell)
run: node --test skills/verify/shared.test.mjs skills/verify/shared.run.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with OldPlans
shared: one run for SharedRun, SharedJudge, SharedAlone, SharedNote, FreshCode, OldPlans
```
TAP version 13
# Subtest: one start of a shared command
    # Subtest: should start the command once and pass every item when 16 items have the same command
    ok 1 - should start the command once and pass every item when 16 items have the same command
      ---
      duration_ms: 520.763941
      type: 'test'
      ...
    # Subtest: should start the command once and fail every item when the shared command exits non-zero
    ok 2 - should start the command once and fail every item when the shared command exits non-zero
      ---
      duration_ms: 776.462262
      type: 'test'
      ...
    # Subtest: should start the command once for the chosen items when --only names a part of the group
    ok 3 - should start the command once for the chosen items when --only names a part of the group
      ---
      duration_ms: 1513.527528
      type: 'test'
      ...
    # Subtest: should start each command once in plan order when the plan mixes two shared commands and one that differs by a space
    ok 4 - should start each command once in plan order when the plan mixes two shared commands and one that differs by a space
      ---
      duration_ms: 1399.904531
      type: 'test'
      ...
    1..4
ok 1 - one start of a shared command
  ---
  duration_ms: 4211.960876
  type: 'suite'
  ...
# Subtest: each item judged alone on the shared output
    # Subtest: should pass each item by its own rule when expect and number rules differ on one output
    ok 1 - should pass each item by its own rule when expect and number rules differ on one output
      ---
      duration_ms: 1315.648489
      type: 'test'
      ...
    # Subtest: should fail only one item when its expect is not in the shared output
    ok 2 - should fail only one item when its expect is not in the shared output
      ---
      duration_ms: 1147.754339
      type: 'test'
      ...
    # Subtest: should fail only the item over its bound when two items check one number
    ok 3 - should fail only the item over its bound when two items check one number
      ---
      duration_ms: 1367.829199
      type: 'test'
      ...
    # Subtest: should pass only the item that wants exit 3 when the shared command exits 3
    ok 4 - should pass only the item that wants exit 3 when the shared command exits 3
      ---
      duration_ms: 1327.793976
      type: 'test'
      ...
    # Subtest: should fail only the item with no passing test of its own when a shared node --test run is judged
    ok 5 - should fail only the item with no passing test of its own when a shared node --test run is judged
      ---
      duration_ms: 1804.703506
      type: 'test'
      ...
# warning: tests.txt: not a js or py test file: tests.txt
# warning: gen.test.mjs: cannot read gen.test.mjs
    # Subtest: should credit only the tags there were before the start when the shared command writes or removes its test file
    ok 6 - should credit only the tags there were before the start when the shared command writes or removes its test file
      ---
      duration_ms: 3785.100608
      type: 'test'
      ...
    # Subtest: should credit the tag of a perf item when another item makes its test file first
    ok 7 - should credit the tag of a perf item when another item makes its test file first
      ---
      duration_ms: 3433.622787
      type: 'test'
      ...
    # Subtest: should fail every item of the group when the shared command is stopped by the timeout
    ok 8 - should fail every item of the group when the shared command is stopped by the timeout
      ---
      duration_ms: 1963.939025
      type: 'test'
      ...
    1..8
ok 2 - each item judged alone on the shared output
  ---
  duration_ms: 16147.666097
  type: 'suite'
  ...
# Subtest: items that never share a run
    # Subtest: should start a flag item three times by itself when plain items have the same command
    ok 1 - should start a flag item three times by itself when plain items have the same command
      ---
      duration_ms: 959.83637
      t
... [cut: the output was 12749 chars; the first and last 4000 are kept] ...
lan after one start when their repeated command exits non-zero
      ---
      duration_ms: 254.029689
      type: 'test'
      ...
    # Subtest: should keep an old section byte for byte and intact when only other items run again
    ok 3 - should keep an old section byte for byte and intact when only other items run again
      ---
      duration_ms: 405.988906
      type: 'test'
      ...
    1..3
ok 7 - plans and verify files of an older version
  ---
  duration_ms: 898.472508
  type: 'suite'
  ...
# Subtest: entries that may share a run
    # Subtest: should allow sharing when a local run has only expect, exit or number bounds
    ok 1 - should allow sharing when a local run has only expect, exit or number bounds
      ---
      duration_ms: 1.030573
      type: 'test'
      ...
    # Subtest: should refuse sharing when an entry has a flag, an image, a perf target or a number baseline
    ok 2 - should refuse sharing when an entry has a flag, an image, a perf target or a number baseline
      ---
      duration_ms: 0.310452
      type: 'test'
      ...
    # Subtest: should refuse sharing when the entry is not a local run or its number baseline is 0
    ok 3 - should refuse sharing when the entry is not a local run or its number baseline is 0
      ---
      duration_ms: 0.167319
      type: 'test'
      ...
    1..3
ok 8 - entries that may share a run
  ---
  duration_ms: 2.8714
  type: 'suite'
  ...
# Subtest: groups of one run
    # Subtest: should put all entries in one group when 16 entries have the same command
    ok 1 - should put all entries in one group when 16 entries have the same command
      ---
      duration_ms: 0.509747
      type: 'test'
      ...
    # Subtest: should keep entries apart when their commands differ by one space or one letter case
    ok 2 - should keep entries apart when their commands differ by one space or one letter case
      ---
      duration_ms: 1.135673
      type: 'test'
      ...
    # Subtest: should order groups by their first entry when the same commands are mixed in the plan
    ok 3 - should order groups by their first entry when the same commands are mixed in the plan
      ---
      duration_ms: 0.220149
      type: 'test'
      ...
    # Subtest: should group only the plain entries when entries that may not share have the same command
    ok 4 - should group only the plain entries when entries that may not share have the same command
      ---
      duration_ms: 0.212845
      type: 'test'
      ...
    # Subtest: should keep each entry alone when ci and accepted entries have no command
    ok 5 - should keep each entry alone when ci and accepted entries have no command
      ---
      duration_ms: 0.210753
      type: 'test'
      ...
    # Subtest: should give each entry its own group when sharing is off
    ok 6 - should give each entry its own group when sharing is off
      ---
      duration_ms: 1.030577
      type: 'test'
      ...
    1..6
ok 9 - groups of one run
  ---
  duration_ms: 3.9724
  type: 'suite'
  ...
# Subtest: groups of random plans
    # Subtest: should keep every entry exactly once and in plan order when plans are random
    ok 1 - should keep every entry exactly once and in plan order when plans are random
      ---
      duration_ms: 26.970588
      type: 'test'
      ...
    # Subtest: should share only identical commands that may share when plans are random
    ok 2 - should share only identical commands that may share when plans are random
      ---
      duration_ms: 22.767871
      type: 'test'
      ...
    # Subtest: should never make a group of two when sharing is off and plans are random
    ok 3 - should never make a group of two when sharing is off and plans are random
      ---
      duration_ms: 4.64579
      type: 'test'
      ...
    1..3
ok 10 - groups of random plans
  ---
  duration_ms: 54.639096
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
# duration_ms 28379.152837
```

## TimeTogether
<!-- verify: written by verify.mjs; sha256:2e3f7169608488a5 -->
env: cloud (local shell)
run: node --test rules/checks/test-time.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with TimeTogether
shared: one run for TimeTogether, TimeAlone, TimeSame
```
TAP version 13
# Subtest: should use 30 s per file, 120 s for the suite and warn over 20 s a file when no flag is set
ok 1 - should use 30 s per file, 120 s for the suite and warn over 20 s a file when no flag is set
  ---
  duration_ms: 1.421378
  type: 'test'
  ...
# Subtest: should read a number, unlimited in any case, and an empty value as the default when the flags are set
ok 2 - should read a number, unlimited in any case, and an empty value as the default when the flags are set
  ---
  duration_ms: 0.310651
  type: 'test'
  ...
# Subtest: should throw a FlagError naming the fix when a flag value is not valid
ok 3 - should throw a FlagError naming the fix when a flag value is not valid
  ---
  duration_ms: 0.526135
  type: 'test'
  ...
# Subtest: should never throw anything but a FlagError when the warn level is random (WarnFlag fuzz)
ok 4 - should never throw anything but a FlagError when the warn level is random (WarnFlag fuzz)
  ---
  duration_ms: 3.702852
  type: 'test'
  ...
# Subtest: should warn about a file over the warn level and not one at it when every file is under the cap
ok 5 - should warn about a file over the warn level and not one at it when every file is under the cap
  ---
  duration_ms: 0.791253
  type: 'test'
  ...
# Subtest: should escape the file name the way GitHub reads workflow commands when it holds %, :, a comma or a line break (WarnFlag)
ok 6 - should escape the file name the way GitHub reads workflow commands when it holds %, :, a comma or a line break (WarnFlag)
  ---
  duration_ms: 0.112224
  type: 'test'
  ...
# Subtest: should pass and list the slowest files when every file and the suite are under their caps
ok 7 - should pass and list the slowest files when every file and the suite are under their caps
  ---
  duration_ms: 0.140195
  type: 'test'
  ...
# Subtest: should fail naming the file and the suite when either takes longer than its cap
ok 8 - should fail naming the file and the suite when either takes longer than its cap
  ---
  duration_ms: 0.144476
  type: 'test'
  ...
# Subtest: should never fail when both caps are unlimited, and skip the suite cap when the run line is missing
ok 9 - should never fail when both caps are unlimited, and skip the suite cap when the run line is missing
  ---
  duration_ms: 0.251423
  type: 'test'
  ...
# Subtest: should throw when a timings line is not JSON, and ignore blank lines and lines of another shape
ok 10 - should throw when a timings line is not JSON, and ignore blank lines and lines of another shape
  ---
  duration_ms: 0.337508
  type: 'test'
  ...
# Subtest: should exit 0, 1 or 2 when the CLI reads timings under the caps, over a cap, or with a flag that is not valid
ok 11 - should exit 0, 1 or 2 when the CLI reads timings under the caps, over a cap, or with a flag that is not valid
  ---
  duration_ms: 225.810161
  type: 'test'
  ...
# Subtest: should exit 0 with a warning on stderr when a file is over the warn level, and 1 when another is over the cap
ok 12 - should exit 0 with a warning on stderr when a file is over the warn level, and 1 when another is over the cap
  ---
  duration_ms: 417.210296
  type: 'test'
  ...
# Subtest: should exit 2 when the timings file is missing, empty or the arguments are wrong
ok 13 - should exit 2 when the timings file is missing, empty or the arguments are wrong
  ---
  duration_ms: 377.329503
  type: 'test'
  ...
# Subtest: should write one line per test file and one for the run when node --test runs it as a reporter
ok 14 - should write one line per test file and one for the run when node --test runs it as a reporter
  ---
  duration_ms: 743.827928
  type: 'test'
  ...
# Subtest: should warn about the suite over 100 s by default, and read a number or unlimited when the suite warn level is set (SuiteWarn)
ok 15 - should warn about the suite over 100 s by default, and read a number or unlimited when the suite warn level is set (SuiteWarn)
  ---
  duration_ms: 0.344619
  type: 'test'
  ...
# Subtest: s
... [cut: the output was 12267 chars; the first and last 4000 are kept] ...
un more files at once than jobs allows when there are more files than jobs
          ---
          duration_ms: 3498.666643
          type: 'test'
          ...
        # Subtest: should run at most one file per core when jobs is left out
        ok 3 - should run at most one file per core when jobs is left out
          ---
          duration_ms: 911.937245
          type: 'test'
          ...
        # Subtest: should return the times in the order of the files when the first file ends last
        ok 4 - should return the times in the order of the files when the first file ends last
          ---
          duration_ms: 221.958708
          type: 'test'
          ...
        # Subtest: should run a file again alone after all others ended when it failed beside them
        ok 5 - should run a file again alone after all others ended when it failed beside them
          ---
          duration_ms: 727.806139
          type: 'test'
          ...
        # Subtest: should return only the last time when a file passed the lowest set level in the first round
        ok 6 - should return only the last time when a file passed the lowest set level in the first round
          ---
          duration_ms: 1472.754888
          type: 'test'
          ...
        # Subtest: should run only the killed file again when a signal stopped it in the first round
        ok 7 - should run only the killed file again when a signal stopped it in the first round
          ---
          duration_ms: 70.457314
          type: 'test'
          ...
        # Subtest: should not refuse a file when it is over the cap beside others and under it alone
        ok 8 - should not refuse a file when it is over the cap beside others and under it alone
          ---
          duration_ms: 1376.063259
          type: 'test'
          ...
        # Subtest: should still refuse a file when it is over the cap alone too
        ok 9 - should still refuse a file when it is over the cap alone too
          ---
          duration_ms: 2689.39978
          type: 'test'
          ...
        # Subtest: should give one time and no refusal when a fast file fails both times
        ok 10 - should give one time and no refusal when a fast file fails both times
          ---
          duration_ms: 95.98531
          type: 'test'
          ...
        # Subtest: should still refuse a slow file when its run alone fails fast on what the first run left behind
        ok 11 - should still refuse a slow file when its run alone fails fast on what the first run left behind
          ---
          duration_ms: 1414.478404
          type: 'test'
          ...
        # Subtest: should keep the time of the run alone when that run fails too and took longer
        ok 12 - should keep the time of the run alone when that run fails too and took longer
          ---
          duration_ms: 691.785396
          type: 'test'
          ...
        # Subtest: should run the files one at a time when jobs is not a number above 0
        ok 13 - should run the files one at a time when jobs is not a number above 0
          ---
          duration_ms: 2491.985918
          type: 'test'
          ...
        # Subtest: should time a slow passing file once when no level is set
        ok 14 - should time a slow passing file once when no level is set
          ---
          duration_ms: 269.25182
          type: 'test'
          ...
        1..14
    ok 5 - changed test files timed side by side
      ---
      duration_ms: 5499.428516
      type: 'suite'
      ...
    1..5
ok 25 - the per-file time cap at a workflow gate
  ---
  duration_ms: 12054.295629
  type: 'suite'
  ...
# Subtest: should time a passing file again only when it took more than the lowest set level
ok 26 - should time a passing file again only when it took more than the lowest set level
  ---
  duration_ms: 29.554913
  type: 'test'
  ...
1..26
# tests 43
# suites 2
# pass 43
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 17521.303759
```

## TimeAlone
<!-- verify: written by verify.mjs; sha256:c7d06d0414803d61 -->
env: cloud (local shell)
run: node --test rules/checks/test-time.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with TimeAlone
shared: one run for TimeTogether, TimeAlone, TimeSame
```
TAP version 13
# Subtest: should use 30 s per file, 120 s for the suite and warn over 20 s a file when no flag is set
ok 1 - should use 30 s per file, 120 s for the suite and warn over 20 s a file when no flag is set
  ---
  duration_ms: 1.421378
  type: 'test'
  ...
# Subtest: should read a number, unlimited in any case, and an empty value as the default when the flags are set
ok 2 - should read a number, unlimited in any case, and an empty value as the default when the flags are set
  ---
  duration_ms: 0.310651
  type: 'test'
  ...
# Subtest: should throw a FlagError naming the fix when a flag value is not valid
ok 3 - should throw a FlagError naming the fix when a flag value is not valid
  ---
  duration_ms: 0.526135
  type: 'test'
  ...
# Subtest: should never throw anything but a FlagError when the warn level is random (WarnFlag fuzz)
ok 4 - should never throw anything but a FlagError when the warn level is random (WarnFlag fuzz)
  ---
  duration_ms: 3.702852
  type: 'test'
  ...
# Subtest: should warn about a file over the warn level and not one at it when every file is under the cap
ok 5 - should warn about a file over the warn level and not one at it when every file is under the cap
  ---
  duration_ms: 0.791253
  type: 'test'
  ...
# Subtest: should escape the file name the way GitHub reads workflow commands when it holds %, :, a comma or a line break (WarnFlag)
ok 6 - should escape the file name the way GitHub reads workflow commands when it holds %, :, a comma or a line break (WarnFlag)
  ---
  duration_ms: 0.112224
  type: 'test'
  ...
# Subtest: should pass and list the slowest files when every file and the suite are under their caps
ok 7 - should pass and list the slowest files when every file and the suite are under their caps
  ---
  duration_ms: 0.140195
  type: 'test'
  ...
# Subtest: should fail naming the file and the suite when either takes longer than its cap
ok 8 - should fail naming the file and the suite when either takes longer than its cap
  ---
  duration_ms: 0.144476
  type: 'test'
  ...
# Subtest: should never fail when both caps are unlimited, and skip the suite cap when the run line is missing
ok 9 - should never fail when both caps are unlimited, and skip the suite cap when the run line is missing
  ---
  duration_ms: 0.251423
  type: 'test'
  ...
# Subtest: should throw when a timings line is not JSON, and ignore blank lines and lines of another shape
ok 10 - should throw when a timings line is not JSON, and ignore blank lines and lines of another shape
  ---
  duration_ms: 0.337508
  type: 'test'
  ...
# Subtest: should exit 0, 1 or 2 when the CLI reads timings under the caps, over a cap, or with a flag that is not valid
ok 11 - should exit 0, 1 or 2 when the CLI reads timings under the caps, over a cap, or with a flag that is not valid
  ---
  duration_ms: 225.810161
  type: 'test'
  ...
# Subtest: should exit 0 with a warning on stderr when a file is over the warn level, and 1 when another is over the cap
ok 12 - should exit 0 with a warning on stderr when a file is over the warn level, and 1 when another is over the cap
  ---
  duration_ms: 417.210296
  type: 'test'
  ...
# Subtest: should exit 2 when the timings file is missing, empty or the arguments are wrong
ok 13 - should exit 2 when the timings file is missing, empty or the arguments are wrong
  ---
  duration_ms: 377.329503
  type: 'test'
  ...
# Subtest: should write one line per test file and one for the run when node --test runs it as a reporter
ok 14 - should write one line per test file and one for the run when node --test runs it as a reporter
  ---
  duration_ms: 743.827928
  type: 'test'
  ...
# Subtest: should warn about the suite over 100 s by default, and read a number or unlimited when the suite warn level is set (SuiteWarn)
ok 15 - should warn about the suite over 100 s by default, and read a number or unlimited when the suite warn level is set (SuiteWarn)
  ---
  duration_ms: 0.344619
  type: 'test'
  ...
# Subtest: s
... [cut: the output was 12267 chars; the first and last 4000 are kept] ...
un more files at once than jobs allows when there are more files than jobs
          ---
          duration_ms: 3498.666643
          type: 'test'
          ...
        # Subtest: should run at most one file per core when jobs is left out
        ok 3 - should run at most one file per core when jobs is left out
          ---
          duration_ms: 911.937245
          type: 'test'
          ...
        # Subtest: should return the times in the order of the files when the first file ends last
        ok 4 - should return the times in the order of the files when the first file ends last
          ---
          duration_ms: 221.958708
          type: 'test'
          ...
        # Subtest: should run a file again alone after all others ended when it failed beside them
        ok 5 - should run a file again alone after all others ended when it failed beside them
          ---
          duration_ms: 727.806139
          type: 'test'
          ...
        # Subtest: should return only the last time when a file passed the lowest set level in the first round
        ok 6 - should return only the last time when a file passed the lowest set level in the first round
          ---
          duration_ms: 1472.754888
          type: 'test'
          ...
        # Subtest: should run only the killed file again when a signal stopped it in the first round
        ok 7 - should run only the killed file again when a signal stopped it in the first round
          ---
          duration_ms: 70.457314
          type: 'test'
          ...
        # Subtest: should not refuse a file when it is over the cap beside others and under it alone
        ok 8 - should not refuse a file when it is over the cap beside others and under it alone
          ---
          duration_ms: 1376.063259
          type: 'test'
          ...
        # Subtest: should still refuse a file when it is over the cap alone too
        ok 9 - should still refuse a file when it is over the cap alone too
          ---
          duration_ms: 2689.39978
          type: 'test'
          ...
        # Subtest: should give one time and no refusal when a fast file fails both times
        ok 10 - should give one time and no refusal when a fast file fails both times
          ---
          duration_ms: 95.98531
          type: 'test'
          ...
        # Subtest: should still refuse a slow file when its run alone fails fast on what the first run left behind
        ok 11 - should still refuse a slow file when its run alone fails fast on what the first run left behind
          ---
          duration_ms: 1414.478404
          type: 'test'
          ...
        # Subtest: should keep the time of the run alone when that run fails too and took longer
        ok 12 - should keep the time of the run alone when that run fails too and took longer
          ---
          duration_ms: 691.785396
          type: 'test'
          ...
        # Subtest: should run the files one at a time when jobs is not a number above 0
        ok 13 - should run the files one at a time when jobs is not a number above 0
          ---
          duration_ms: 2491.985918
          type: 'test'
          ...
        # Subtest: should time a slow passing file once when no level is set
        ok 14 - should time a slow passing file once when no level is set
          ---
          duration_ms: 269.25182
          type: 'test'
          ...
        1..14
    ok 5 - changed test files timed side by side
      ---
      duration_ms: 5499.428516
      type: 'suite'
      ...
    1..5
ok 25 - the per-file time cap at a workflow gate
  ---
  duration_ms: 12054.295629
  type: 'suite'
  ...
# Subtest: should time a passing file again only when it took more than the lowest set level
ok 26 - should time a passing file again only when it took more than the lowest set level
  ---
  duration_ms: 29.554913
  type: 'test'
  ...
1..26
# tests 43
# suites 2
# pass 43
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 17521.303759
```

## TimeSame
<!-- verify: written by verify.mjs; sha256:bbe216a8b92b45de -->
env: cloud (local shell)
run: node --test rules/checks/test-time.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with TimeSame
shared: one run for TimeTogether, TimeAlone, TimeSame
```
TAP version 13
# Subtest: should use 30 s per file, 120 s for the suite and warn over 20 s a file when no flag is set
ok 1 - should use 30 s per file, 120 s for the suite and warn over 20 s a file when no flag is set
  ---
  duration_ms: 1.421378
  type: 'test'
  ...
# Subtest: should read a number, unlimited in any case, and an empty value as the default when the flags are set
ok 2 - should read a number, unlimited in any case, and an empty value as the default when the flags are set
  ---
  duration_ms: 0.310651
  type: 'test'
  ...
# Subtest: should throw a FlagError naming the fix when a flag value is not valid
ok 3 - should throw a FlagError naming the fix when a flag value is not valid
  ---
  duration_ms: 0.526135
  type: 'test'
  ...
# Subtest: should never throw anything but a FlagError when the warn level is random (WarnFlag fuzz)
ok 4 - should never throw anything but a FlagError when the warn level is random (WarnFlag fuzz)
  ---
  duration_ms: 3.702852
  type: 'test'
  ...
# Subtest: should warn about a file over the warn level and not one at it when every file is under the cap
ok 5 - should warn about a file over the warn level and not one at it when every file is under the cap
  ---
  duration_ms: 0.791253
  type: 'test'
  ...
# Subtest: should escape the file name the way GitHub reads workflow commands when it holds %, :, a comma or a line break (WarnFlag)
ok 6 - should escape the file name the way GitHub reads workflow commands when it holds %, :, a comma or a line break (WarnFlag)
  ---
  duration_ms: 0.112224
  type: 'test'
  ...
# Subtest: should pass and list the slowest files when every file and the suite are under their caps
ok 7 - should pass and list the slowest files when every file and the suite are under their caps
  ---
  duration_ms: 0.140195
  type: 'test'
  ...
# Subtest: should fail naming the file and the suite when either takes longer than its cap
ok 8 - should fail naming the file and the suite when either takes longer than its cap
  ---
  duration_ms: 0.144476
  type: 'test'
  ...
# Subtest: should never fail when both caps are unlimited, and skip the suite cap when the run line is missing
ok 9 - should never fail when both caps are unlimited, and skip the suite cap when the run line is missing
  ---
  duration_ms: 0.251423
  type: 'test'
  ...
# Subtest: should throw when a timings line is not JSON, and ignore blank lines and lines of another shape
ok 10 - should throw when a timings line is not JSON, and ignore blank lines and lines of another shape
  ---
  duration_ms: 0.337508
  type: 'test'
  ...
# Subtest: should exit 0, 1 or 2 when the CLI reads timings under the caps, over a cap, or with a flag that is not valid
ok 11 - should exit 0, 1 or 2 when the CLI reads timings under the caps, over a cap, or with a flag that is not valid
  ---
  duration_ms: 225.810161
  type: 'test'
  ...
# Subtest: should exit 0 with a warning on stderr when a file is over the warn level, and 1 when another is over the cap
ok 12 - should exit 0 with a warning on stderr when a file is over the warn level, and 1 when another is over the cap
  ---
  duration_ms: 417.210296
  type: 'test'
  ...
# Subtest: should exit 2 when the timings file is missing, empty or the arguments are wrong
ok 13 - should exit 2 when the timings file is missing, empty or the arguments are wrong
  ---
  duration_ms: 377.329503
  type: 'test'
  ...
# Subtest: should write one line per test file and one for the run when node --test runs it as a reporter
ok 14 - should write one line per test file and one for the run when node --test runs it as a reporter
  ---
  duration_ms: 743.827928
  type: 'test'
  ...
# Subtest: should warn about the suite over 100 s by default, and read a number or unlimited when the suite warn level is set (SuiteWarn)
ok 15 - should warn about the suite over 100 s by default, and read a number or unlimited when the suite warn level is set (SuiteWarn)
  ---
  duration_ms: 0.344619
  type: 'test'
  ...
# Subtest: s
... [cut: the output was 12267 chars; the first and last 4000 are kept] ...
un more files at once than jobs allows when there are more files than jobs
          ---
          duration_ms: 3498.666643
          type: 'test'
          ...
        # Subtest: should run at most one file per core when jobs is left out
        ok 3 - should run at most one file per core when jobs is left out
          ---
          duration_ms: 911.937245
          type: 'test'
          ...
        # Subtest: should return the times in the order of the files when the first file ends last
        ok 4 - should return the times in the order of the files when the first file ends last
          ---
          duration_ms: 221.958708
          type: 'test'
          ...
        # Subtest: should run a file again alone after all others ended when it failed beside them
        ok 5 - should run a file again alone after all others ended when it failed beside them
          ---
          duration_ms: 727.806139
          type: 'test'
          ...
        # Subtest: should return only the last time when a file passed the lowest set level in the first round
        ok 6 - should return only the last time when a file passed the lowest set level in the first round
          ---
          duration_ms: 1472.754888
          type: 'test'
          ...
        # Subtest: should run only the killed file again when a signal stopped it in the first round
        ok 7 - should run only the killed file again when a signal stopped it in the first round
          ---
          duration_ms: 70.457314
          type: 'test'
          ...
        # Subtest: should not refuse a file when it is over the cap beside others and under it alone
        ok 8 - should not refuse a file when it is over the cap beside others and under it alone
          ---
          duration_ms: 1376.063259
          type: 'test'
          ...
        # Subtest: should still refuse a file when it is over the cap alone too
        ok 9 - should still refuse a file when it is over the cap alone too
          ---
          duration_ms: 2689.39978
          type: 'test'
          ...
        # Subtest: should give one time and no refusal when a fast file fails both times
        ok 10 - should give one time and no refusal when a fast file fails both times
          ---
          duration_ms: 95.98531
          type: 'test'
          ...
        # Subtest: should still refuse a slow file when its run alone fails fast on what the first run left behind
        ok 11 - should still refuse a slow file when its run alone fails fast on what the first run left behind
          ---
          duration_ms: 1414.478404
          type: 'test'
          ...
        # Subtest: should keep the time of the run alone when that run fails too and took longer
        ok 12 - should keep the time of the run alone when that run fails too and took longer
          ---
          duration_ms: 691.785396
          type: 'test'
          ...
        # Subtest: should run the files one at a time when jobs is not a number above 0
        ok 13 - should run the files one at a time when jobs is not a number above 0
          ---
          duration_ms: 2491.985918
          type: 'test'
          ...
        # Subtest: should time a slow passing file once when no level is set
        ok 14 - should time a slow passing file once when no level is set
          ---
          duration_ms: 269.25182
          type: 'test'
          ...
        1..14
    ok 5 - changed test files timed side by side
      ---
      duration_ms: 5499.428516
      type: 'suite'
      ...
    1..5
ok 25 - the per-file time cap at a workflow gate
  ---
  duration_ms: 12054.295629
  type: 'suite'
  ...
# Subtest: should time a passing file again only when it took more than the lowest set level
ok 26 - should time a passing file again only when it took more than the lowest set level
  ---
  duration_ms: 29.554913
  type: 'test'
  ...
1..26
# tests 43
# suites 2
# pass 43
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 17521.303759
```

## SharedFlag
<!-- verify: written by verify.mjs; sha256:1caec81a4e40908a -->
env: cloud (local shell)
run: node docs/verify/verify-shared-run/trial.mjs --flag
result: pass
expect: exit 0; regex /^verdict: pass$/m
```
--- 1/3 VERIFY_SHARED_RUN_ENABLED unset (default true): exit 0 ---
3 items, shared runs on: 1 start(s), 3 passed
verdict: pass
--- 2/3 VERIFY_SHARED_RUN_ENABLED=false: exit 0 ---
3 items, shared runs off: 3 start(s), 3 passed
verdict: pass
--- 3/3 VERIFY_SHARED_RUN_ENABLED=maybe (invalid): exit 2 ---
{"ok":false,"errors":["VERIFY_SHARED_RUN_ENABLED=maybe is not valid: use true or false"]}
```

## Trial
<!-- verify: written by verify.mjs; sha256:2eb95197e5f8e41a -->
env: cloud (local shell)
run: node docs/verify/verify-shared-run/trial.mjs --base 970cf28
result: pass
expect: exit 0; regex /^verify, 16 items with one command, after: 1 start\(s\), 16 passed/m
```
cores: 4; before = 970cf28, after = the work tree
verify, 16 items with one command, before: 16 start(s), 16 passed, 24.4 s
timing check, 4 test files, before: 1 at the same time, 9.3 s
verify, 16 items with one command, after: 1 start(s), 16 passed, 4.8 s
timing check, 4 test files, after: 4 at the same time, 0.1 s
verdict: pass
```

## Ci
<!-- verify: written by verify.mjs; sha256:29b71688f5001702 -->
env: ci (local shell)
run: node docs/verify/verify-shared-run/ci.mjs
result: pass
expect: exit 0; regex /^green test jobs: 10 of 10; not green: none$/m
```
commit 3baa6edbaf377b27c9adc53d7aa368908ec05da3
node 22 on ubuntu-latest: completed, success
node 24 on ubuntu-latest (shard 2/3): completed, success
node 26 on macos-latest: completed, success
node 24 on ubuntu-latest (shard 1/3): completed, success
node 26 on ubuntu-latest: completed, success
node 24 on macos-latest: completed, success
node 24 on ubuntu-latest (shard 3/3): completed, success
node 22 on macos-latest: completed, success
node 24 via asdf on ubuntu-latest: completed, success
node 24 in WSL on windows-latest: completed, success
status exam-lock: success, skills and their exam are not changed together
status exam-gate: pending, not examined
green test jobs: 10 of 10; not green: none
verdict: pass
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:bd55431dc7e7d487 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| starts of a command that 16 DoD items share, in one verify.mjs run | 16 | 1 | SharedRun, Trial | met |
| changed test files that the timing check runs at the same time on 4 cores | 1 | 4 | TimeTogether | met |
