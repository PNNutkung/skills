# Verify: verify-shared-run (ADR 0043)

## SharedRun
<!-- verify: written by verify.mjs; sha256:b6e3a5cf00d2a94c -->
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
      duration_ms: 405.15935
      type: 'test'
      ...
    # Subtest: should start the command once and fail every item when the shared command exits non-zero
    ok 2 - should start the command once and fail every item when the shared command exits non-zero
      ---
      duration_ms: 739.487127
      type: 'test'
      ...
    # Subtest: should start the command once for the chosen items when --only names a part of the group
    ok 3 - should start the command once for the chosen items when --only names a part of the group
      ---
      duration_ms: 1359.90275
      type: 'test'
      ...
    # Subtest: should start each command once in plan order when the plan mixes two shared commands and one that differs by a space
    ok 4 - should start each command once in plan order when the plan mixes two shared commands and one that differs by a space
      ---
      duration_ms: 1295.99182
      type: 'test'
      ...
    1..4
ok 1 - one start of a shared command
  ---
  duration_ms: 3801.525232
  type: 'suite'
  ...
# Subtest: each item judged alone on the shared output
    # Subtest: should pass each item by its own rule when expect and number rules differ on one output
    ok 1 - should pass each item by its own rule when expect and number rules differ on one output
      ---
      duration_ms: 1215.631972
      type: 'test'
      ...
    # Subtest: should fail only one item when its expect is not in the shared output
    ok 2 - should fail only one item when its expect is not in the shared output
      ---
      duration_ms: 1579.791389
      type: 'test'
      ...
    # Subtest: should fail only the item over its bound when two items check one number
    ok 3 - should fail only the item over its bound when two items check one number
      ---
      duration_ms: 1087.882893
      type: 'test'
      ...
    # Subtest: should pass only the item that wants exit 3 when the shared command exits 3
    ok 4 - should pass only the item that wants exit 3 when the shared command exits 3
      ---
      duration_ms: 1423.99729
      type: 'test'
      ...
    # Subtest: should fail only the item with no passing test of its own when a shared node --test run is judged
    ok 5 - should fail only the item with no passing test of its own when a shared node --test run is judged
      ---
      duration_ms: 1851.808699
      type: 'test'
      ...
# warning: tests.txt: not a js or py test file: tests.txt
# warning: gen.test.mjs: cannot read gen.test.mjs
    # Subtest: should credit only the tags there were before the start when the shared command writes or removes its test file
    ok 6 - should credit only the tags there were before the start when the shared command writes or removes its test file
      ---
      duration_ms: 3658.020254
      type: 'test'
      ...
    # Subtest: should credit the tag of a perf item when another item makes its test file first
    ok 7 - should credit the tag of a perf item when another item makes its test file first
      ---
      duration_ms: 3411.857329
      type: 'test'
      ...
    # Subtest: should fail every item of the group when the shared command is stopped by the timeout
    ok 8 - should fail every item of the group when the shared command is stopped by the timeout
      ---
      duration_ms: 1783.995766
      type: 'test'
      ...
    1..8
ok 2 - each item judged alone on the shared output
  ---
  duration_ms: 16015.769646
  type: 'suite'
  ...
# Subtest: items that never share a run
    # Subtest: should start a flag item three times by itself when plain items have the same command
    ok 1 - should start a flag item three times by itself when plain items have the same command
      ---
      duration_ms: 1035.703795
      typ
... [cut: the output was 12749 chars; the first and last 4000 are kept] ...
n after one start when their repeated command exits non-zero
      ---
      duration_ms: 259.834841
      type: 'test'
      ...
    # Subtest: should keep an old section byte for byte and intact when only other items run again
    ok 3 - should keep an old section byte for byte and intact when only other items run again
      ---
      duration_ms: 431.667798
      type: 'test'
      ...
    1..3
ok 7 - plans and verify files of an older version
  ---
  duration_ms: 956.450679
  type: 'suite'
  ...
# Subtest: entries that may share a run
    # Subtest: should allow sharing when a local run has only expect, exit or number bounds
    ok 1 - should allow sharing when a local run has only expect, exit or number bounds
      ---
      duration_ms: 0.585344
      type: 'test'
      ...
    # Subtest: should refuse sharing when an entry has a flag, an image, a perf target or a number baseline
    ok 2 - should refuse sharing when an entry has a flag, an image, a perf target or a number baseline
      ---
      duration_ms: 0.1464
      type: 'test'
      ...
    # Subtest: should refuse sharing when the entry is not a local run or its number baseline is 0
    ok 3 - should refuse sharing when the entry is not a local run or its number baseline is 0
      ---
      duration_ms: 0.083735
      type: 'test'
      ...
    1..3
ok 8 - entries that may share a run
  ---
  duration_ms: 1.697189
  type: 'suite'
  ...
# Subtest: groups of one run
    # Subtest: should put all entries in one group when 16 entries have the same command
    ok 1 - should put all entries in one group when 16 entries have the same command
      ---
      duration_ms: 0.261293
      type: 'test'
      ...
    # Subtest: should keep entries apart when their commands differ by one space or one letter case
    ok 2 - should keep entries apart when their commands differ by one space or one letter case
      ---
      duration_ms: 0.453399
      type: 'test'
      ...
    # Subtest: should order groups by their first entry when the same commands are mixed in the plan
    ok 3 - should order groups by their first entry when the same commands are mixed in the plan
      ---
      duration_ms: 0.118235
      type: 'test'
      ...
    # Subtest: should group only the plain entries when entries that may not share have the same command
    ok 4 - should group only the plain entries when entries that may not share have the same command
      ---
      duration_ms: 0.159329
      type: 'test'
      ...
    # Subtest: should keep each entry alone when ci and accepted entries have no command
    ok 5 - should keep each entry alone when ci and accepted entries have no command
      ---
      duration_ms: 0.399965
      type: 'test'
      ...
    # Subtest: should give each entry its own group when sharing is off
    ok 6 - should give each entry its own group when sharing is off
      ---
      duration_ms: 2.724118
      type: 'test'
      ...
    1..6
ok 9 - groups of one run
  ---
  duration_ms: 4.505904
  type: 'suite'
  ...
# Subtest: groups of random plans
    # Subtest: should keep every entry exactly once and in plan order when plans are random
    ok 1 - should keep every entry exactly once and in plan order when plans are random
      ---
      duration_ms: 19.288947
      type: 'test'
      ...
    # Subtest: should share only identical commands that may share when plans are random
    ok 2 - should share only identical commands that may share when plans are random
      ---
      duration_ms: 7.482075
      type: 'test'
      ...
    # Subtest: should never make a group of two when sharing is off and plans are random
    ok 3 - should never make a group of two when sharing is off and plans are random
      ---
      duration_ms: 5.513903
      type: 'test'
      ...
    1..3
ok 10 - groups of random plans
  ---
  duration_ms: 32.485095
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
# duration_ms 27953.323586
```

## SharedJudge
<!-- verify: written by verify.mjs; sha256:9a32323cde93ccb7 -->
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
      duration_ms: 405.15935
      type: 'test'
      ...
    # Subtest: should start the command once and fail every item when the shared command exits non-zero
    ok 2 - should start the command once and fail every item when the shared command exits non-zero
      ---
      duration_ms: 739.487127
      type: 'test'
      ...
    # Subtest: should start the command once for the chosen items when --only names a part of the group
    ok 3 - should start the command once for the chosen items when --only names a part of the group
      ---
      duration_ms: 1359.90275
      type: 'test'
      ...
    # Subtest: should start each command once in plan order when the plan mixes two shared commands and one that differs by a space
    ok 4 - should start each command once in plan order when the plan mixes two shared commands and one that differs by a space
      ---
      duration_ms: 1295.99182
      type: 'test'
      ...
    1..4
ok 1 - one start of a shared command
  ---
  duration_ms: 3801.525232
  type: 'suite'
  ...
# Subtest: each item judged alone on the shared output
    # Subtest: should pass each item by its own rule when expect and number rules differ on one output
    ok 1 - should pass each item by its own rule when expect and number rules differ on one output
      ---
      duration_ms: 1215.631972
      type: 'test'
      ...
    # Subtest: should fail only one item when its expect is not in the shared output
    ok 2 - should fail only one item when its expect is not in the shared output
      ---
      duration_ms: 1579.791389
      type: 'test'
      ...
    # Subtest: should fail only the item over its bound when two items check one number
    ok 3 - should fail only the item over its bound when two items check one number
      ---
      duration_ms: 1087.882893
      type: 'test'
      ...
    # Subtest: should pass only the item that wants exit 3 when the shared command exits 3
    ok 4 - should pass only the item that wants exit 3 when the shared command exits 3
      ---
      duration_ms: 1423.99729
      type: 'test'
      ...
    # Subtest: should fail only the item with no passing test of its own when a shared node --test run is judged
    ok 5 - should fail only the item with no passing test of its own when a shared node --test run is judged
      ---
      duration_ms: 1851.808699
      type: 'test'
      ...
# warning: tests.txt: not a js or py test file: tests.txt
# warning: gen.test.mjs: cannot read gen.test.mjs
    # Subtest: should credit only the tags there were before the start when the shared command writes or removes its test file
    ok 6 - should credit only the tags there were before the start when the shared command writes or removes its test file
      ---
      duration_ms: 3658.020254
      type: 'test'
      ...
    # Subtest: should credit the tag of a perf item when another item makes its test file first
    ok 7 - should credit the tag of a perf item when another item makes its test file first
      ---
      duration_ms: 3411.857329
      type: 'test'
      ...
    # Subtest: should fail every item of the group when the shared command is stopped by the timeout
    ok 8 - should fail every item of the group when the shared command is stopped by the timeout
      ---
      duration_ms: 1783.995766
      type: 'test'
      ...
    1..8
ok 2 - each item judged alone on the shared output
  ---
  duration_ms: 16015.769646
  type: 'suite'
  ...
# Subtest: items that never share a run
    # Subtest: should start a flag item three times by itself when plain items have the same command
    ok 1 - should start a flag item three times by itself when plain items have the same command
      ---
      duration_ms: 1035.703795
      typ
... [cut: the output was 12749 chars; the first and last 4000 are kept] ...
n after one start when their repeated command exits non-zero
      ---
      duration_ms: 259.834841
      type: 'test'
      ...
    # Subtest: should keep an old section byte for byte and intact when only other items run again
    ok 3 - should keep an old section byte for byte and intact when only other items run again
      ---
      duration_ms: 431.667798
      type: 'test'
      ...
    1..3
ok 7 - plans and verify files of an older version
  ---
  duration_ms: 956.450679
  type: 'suite'
  ...
# Subtest: entries that may share a run
    # Subtest: should allow sharing when a local run has only expect, exit or number bounds
    ok 1 - should allow sharing when a local run has only expect, exit or number bounds
      ---
      duration_ms: 0.585344
      type: 'test'
      ...
    # Subtest: should refuse sharing when an entry has a flag, an image, a perf target or a number baseline
    ok 2 - should refuse sharing when an entry has a flag, an image, a perf target or a number baseline
      ---
      duration_ms: 0.1464
      type: 'test'
      ...
    # Subtest: should refuse sharing when the entry is not a local run or its number baseline is 0
    ok 3 - should refuse sharing when the entry is not a local run or its number baseline is 0
      ---
      duration_ms: 0.083735
      type: 'test'
      ...
    1..3
ok 8 - entries that may share a run
  ---
  duration_ms: 1.697189
  type: 'suite'
  ...
# Subtest: groups of one run
    # Subtest: should put all entries in one group when 16 entries have the same command
    ok 1 - should put all entries in one group when 16 entries have the same command
      ---
      duration_ms: 0.261293
      type: 'test'
      ...
    # Subtest: should keep entries apart when their commands differ by one space or one letter case
    ok 2 - should keep entries apart when their commands differ by one space or one letter case
      ---
      duration_ms: 0.453399
      type: 'test'
      ...
    # Subtest: should order groups by their first entry when the same commands are mixed in the plan
    ok 3 - should order groups by their first entry when the same commands are mixed in the plan
      ---
      duration_ms: 0.118235
      type: 'test'
      ...
    # Subtest: should group only the plain entries when entries that may not share have the same command
    ok 4 - should group only the plain entries when entries that may not share have the same command
      ---
      duration_ms: 0.159329
      type: 'test'
      ...
    # Subtest: should keep each entry alone when ci and accepted entries have no command
    ok 5 - should keep each entry alone when ci and accepted entries have no command
      ---
      duration_ms: 0.399965
      type: 'test'
      ...
    # Subtest: should give each entry its own group when sharing is off
    ok 6 - should give each entry its own group when sharing is off
      ---
      duration_ms: 2.724118
      type: 'test'
      ...
    1..6
ok 9 - groups of one run
  ---
  duration_ms: 4.505904
  type: 'suite'
  ...
# Subtest: groups of random plans
    # Subtest: should keep every entry exactly once and in plan order when plans are random
    ok 1 - should keep every entry exactly once and in plan order when plans are random
      ---
      duration_ms: 19.288947
      type: 'test'
      ...
    # Subtest: should share only identical commands that may share when plans are random
    ok 2 - should share only identical commands that may share when plans are random
      ---
      duration_ms: 7.482075
      type: 'test'
      ...
    # Subtest: should never make a group of two when sharing is off and plans are random
    ok 3 - should never make a group of two when sharing is off and plans are random
      ---
      duration_ms: 5.513903
      type: 'test'
      ...
    1..3
ok 10 - groups of random plans
  ---
  duration_ms: 32.485095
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
# duration_ms 27953.323586
```

## SharedAlone
<!-- verify: written by verify.mjs; sha256:07b5c840422d714d -->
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
      duration_ms: 405.15935
      type: 'test'
      ...
    # Subtest: should start the command once and fail every item when the shared command exits non-zero
    ok 2 - should start the command once and fail every item when the shared command exits non-zero
      ---
      duration_ms: 739.487127
      type: 'test'
      ...
    # Subtest: should start the command once for the chosen items when --only names a part of the group
    ok 3 - should start the command once for the chosen items when --only names a part of the group
      ---
      duration_ms: 1359.90275
      type: 'test'
      ...
    # Subtest: should start each command once in plan order when the plan mixes two shared commands and one that differs by a space
    ok 4 - should start each command once in plan order when the plan mixes two shared commands and one that differs by a space
      ---
      duration_ms: 1295.99182
      type: 'test'
      ...
    1..4
ok 1 - one start of a shared command
  ---
  duration_ms: 3801.525232
  type: 'suite'
  ...
# Subtest: each item judged alone on the shared output
    # Subtest: should pass each item by its own rule when expect and number rules differ on one output
    ok 1 - should pass each item by its own rule when expect and number rules differ on one output
      ---
      duration_ms: 1215.631972
      type: 'test'
      ...
    # Subtest: should fail only one item when its expect is not in the shared output
    ok 2 - should fail only one item when its expect is not in the shared output
      ---
      duration_ms: 1579.791389
      type: 'test'
      ...
    # Subtest: should fail only the item over its bound when two items check one number
    ok 3 - should fail only the item over its bound when two items check one number
      ---
      duration_ms: 1087.882893
      type: 'test'
      ...
    # Subtest: should pass only the item that wants exit 3 when the shared command exits 3
    ok 4 - should pass only the item that wants exit 3 when the shared command exits 3
      ---
      duration_ms: 1423.99729
      type: 'test'
      ...
    # Subtest: should fail only the item with no passing test of its own when a shared node --test run is judged
    ok 5 - should fail only the item with no passing test of its own when a shared node --test run is judged
      ---
      duration_ms: 1851.808699
      type: 'test'
      ...
# warning: tests.txt: not a js or py test file: tests.txt
# warning: gen.test.mjs: cannot read gen.test.mjs
    # Subtest: should credit only the tags there were before the start when the shared command writes or removes its test file
    ok 6 - should credit only the tags there were before the start when the shared command writes or removes its test file
      ---
      duration_ms: 3658.020254
      type: 'test'
      ...
    # Subtest: should credit the tag of a perf item when another item makes its test file first
    ok 7 - should credit the tag of a perf item when another item makes its test file first
      ---
      duration_ms: 3411.857329
      type: 'test'
      ...
    # Subtest: should fail every item of the group when the shared command is stopped by the timeout
    ok 8 - should fail every item of the group when the shared command is stopped by the timeout
      ---
      duration_ms: 1783.995766
      type: 'test'
      ...
    1..8
ok 2 - each item judged alone on the shared output
  ---
  duration_ms: 16015.769646
  type: 'suite'
  ...
# Subtest: items that never share a run
    # Subtest: should start a flag item three times by itself when plain items have the same command
    ok 1 - should start a flag item three times by itself when plain items have the same command
      ---
      duration_ms: 1035.703795
      typ
... [cut: the output was 12749 chars; the first and last 4000 are kept] ...
n after one start when their repeated command exits non-zero
      ---
      duration_ms: 259.834841
      type: 'test'
      ...
    # Subtest: should keep an old section byte for byte and intact when only other items run again
    ok 3 - should keep an old section byte for byte and intact when only other items run again
      ---
      duration_ms: 431.667798
      type: 'test'
      ...
    1..3
ok 7 - plans and verify files of an older version
  ---
  duration_ms: 956.450679
  type: 'suite'
  ...
# Subtest: entries that may share a run
    # Subtest: should allow sharing when a local run has only expect, exit or number bounds
    ok 1 - should allow sharing when a local run has only expect, exit or number bounds
      ---
      duration_ms: 0.585344
      type: 'test'
      ...
    # Subtest: should refuse sharing when an entry has a flag, an image, a perf target or a number baseline
    ok 2 - should refuse sharing when an entry has a flag, an image, a perf target or a number baseline
      ---
      duration_ms: 0.1464
      type: 'test'
      ...
    # Subtest: should refuse sharing when the entry is not a local run or its number baseline is 0
    ok 3 - should refuse sharing when the entry is not a local run or its number baseline is 0
      ---
      duration_ms: 0.083735
      type: 'test'
      ...
    1..3
ok 8 - entries that may share a run
  ---
  duration_ms: 1.697189
  type: 'suite'
  ...
# Subtest: groups of one run
    # Subtest: should put all entries in one group when 16 entries have the same command
    ok 1 - should put all entries in one group when 16 entries have the same command
      ---
      duration_ms: 0.261293
      type: 'test'
      ...
    # Subtest: should keep entries apart when their commands differ by one space or one letter case
    ok 2 - should keep entries apart when their commands differ by one space or one letter case
      ---
      duration_ms: 0.453399
      type: 'test'
      ...
    # Subtest: should order groups by their first entry when the same commands are mixed in the plan
    ok 3 - should order groups by their first entry when the same commands are mixed in the plan
      ---
      duration_ms: 0.118235
      type: 'test'
      ...
    # Subtest: should group only the plain entries when entries that may not share have the same command
    ok 4 - should group only the plain entries when entries that may not share have the same command
      ---
      duration_ms: 0.159329
      type: 'test'
      ...
    # Subtest: should keep each entry alone when ci and accepted entries have no command
    ok 5 - should keep each entry alone when ci and accepted entries have no command
      ---
      duration_ms: 0.399965
      type: 'test'
      ...
    # Subtest: should give each entry its own group when sharing is off
    ok 6 - should give each entry its own group when sharing is off
      ---
      duration_ms: 2.724118
      type: 'test'
      ...
    1..6
ok 9 - groups of one run
  ---
  duration_ms: 4.505904
  type: 'suite'
  ...
# Subtest: groups of random plans
    # Subtest: should keep every entry exactly once and in plan order when plans are random
    ok 1 - should keep every entry exactly once and in plan order when plans are random
      ---
      duration_ms: 19.288947
      type: 'test'
      ...
    # Subtest: should share only identical commands that may share when plans are random
    ok 2 - should share only identical commands that may share when plans are random
      ---
      duration_ms: 7.482075
      type: 'test'
      ...
    # Subtest: should never make a group of two when sharing is off and plans are random
    ok 3 - should never make a group of two when sharing is off and plans are random
      ---
      duration_ms: 5.513903
      type: 'test'
      ...
    1..3
ok 10 - groups of random plans
  ---
  duration_ms: 32.485095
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
# duration_ms 27953.323586
```

## SharedNote
<!-- verify: written by verify.mjs; sha256:d0cf8a313d8cf28f -->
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
      duration_ms: 405.15935
      type: 'test'
      ...
    # Subtest: should start the command once and fail every item when the shared command exits non-zero
    ok 2 - should start the command once and fail every item when the shared command exits non-zero
      ---
      duration_ms: 739.487127
      type: 'test'
      ...
    # Subtest: should start the command once for the chosen items when --only names a part of the group
    ok 3 - should start the command once for the chosen items when --only names a part of the group
      ---
      duration_ms: 1359.90275
      type: 'test'
      ...
    # Subtest: should start each command once in plan order when the plan mixes two shared commands and one that differs by a space
    ok 4 - should start each command once in plan order when the plan mixes two shared commands and one that differs by a space
      ---
      duration_ms: 1295.99182
      type: 'test'
      ...
    1..4
ok 1 - one start of a shared command
  ---
  duration_ms: 3801.525232
  type: 'suite'
  ...
# Subtest: each item judged alone on the shared output
    # Subtest: should pass each item by its own rule when expect and number rules differ on one output
    ok 1 - should pass each item by its own rule when expect and number rules differ on one output
      ---
      duration_ms: 1215.631972
      type: 'test'
      ...
    # Subtest: should fail only one item when its expect is not in the shared output
    ok 2 - should fail only one item when its expect is not in the shared output
      ---
      duration_ms: 1579.791389
      type: 'test'
      ...
    # Subtest: should fail only the item over its bound when two items check one number
    ok 3 - should fail only the item over its bound when two items check one number
      ---
      duration_ms: 1087.882893
      type: 'test'
      ...
    # Subtest: should pass only the item that wants exit 3 when the shared command exits 3
    ok 4 - should pass only the item that wants exit 3 when the shared command exits 3
      ---
      duration_ms: 1423.99729
      type: 'test'
      ...
    # Subtest: should fail only the item with no passing test of its own when a shared node --test run is judged
    ok 5 - should fail only the item with no passing test of its own when a shared node --test run is judged
      ---
      duration_ms: 1851.808699
      type: 'test'
      ...
# warning: tests.txt: not a js or py test file: tests.txt
# warning: gen.test.mjs: cannot read gen.test.mjs
    # Subtest: should credit only the tags there were before the start when the shared command writes or removes its test file
    ok 6 - should credit only the tags there were before the start when the shared command writes or removes its test file
      ---
      duration_ms: 3658.020254
      type: 'test'
      ...
    # Subtest: should credit the tag of a perf item when another item makes its test file first
    ok 7 - should credit the tag of a perf item when another item makes its test file first
      ---
      duration_ms: 3411.857329
      type: 'test'
      ...
    # Subtest: should fail every item of the group when the shared command is stopped by the timeout
    ok 8 - should fail every item of the group when the shared command is stopped by the timeout
      ---
      duration_ms: 1783.995766
      type: 'test'
      ...
    1..8
ok 2 - each item judged alone on the shared output
  ---
  duration_ms: 16015.769646
  type: 'suite'
  ...
# Subtest: items that never share a run
    # Subtest: should start a flag item three times by itself when plain items have the same command
    ok 1 - should start a flag item three times by itself when plain items have the same command
      ---
      duration_ms: 1035.703795
      typ
... [cut: the output was 12749 chars; the first and last 4000 are kept] ...
n after one start when their repeated command exits non-zero
      ---
      duration_ms: 259.834841
      type: 'test'
      ...
    # Subtest: should keep an old section byte for byte and intact when only other items run again
    ok 3 - should keep an old section byte for byte and intact when only other items run again
      ---
      duration_ms: 431.667798
      type: 'test'
      ...
    1..3
ok 7 - plans and verify files of an older version
  ---
  duration_ms: 956.450679
  type: 'suite'
  ...
# Subtest: entries that may share a run
    # Subtest: should allow sharing when a local run has only expect, exit or number bounds
    ok 1 - should allow sharing when a local run has only expect, exit or number bounds
      ---
      duration_ms: 0.585344
      type: 'test'
      ...
    # Subtest: should refuse sharing when an entry has a flag, an image, a perf target or a number baseline
    ok 2 - should refuse sharing when an entry has a flag, an image, a perf target or a number baseline
      ---
      duration_ms: 0.1464
      type: 'test'
      ...
    # Subtest: should refuse sharing when the entry is not a local run or its number baseline is 0
    ok 3 - should refuse sharing when the entry is not a local run or its number baseline is 0
      ---
      duration_ms: 0.083735
      type: 'test'
      ...
    1..3
ok 8 - entries that may share a run
  ---
  duration_ms: 1.697189
  type: 'suite'
  ...
# Subtest: groups of one run
    # Subtest: should put all entries in one group when 16 entries have the same command
    ok 1 - should put all entries in one group when 16 entries have the same command
      ---
      duration_ms: 0.261293
      type: 'test'
      ...
    # Subtest: should keep entries apart when their commands differ by one space or one letter case
    ok 2 - should keep entries apart when their commands differ by one space or one letter case
      ---
      duration_ms: 0.453399
      type: 'test'
      ...
    # Subtest: should order groups by their first entry when the same commands are mixed in the plan
    ok 3 - should order groups by their first entry when the same commands are mixed in the plan
      ---
      duration_ms: 0.118235
      type: 'test'
      ...
    # Subtest: should group only the plain entries when entries that may not share have the same command
    ok 4 - should group only the plain entries when entries that may not share have the same command
      ---
      duration_ms: 0.159329
      type: 'test'
      ...
    # Subtest: should keep each entry alone when ci and accepted entries have no command
    ok 5 - should keep each entry alone when ci and accepted entries have no command
      ---
      duration_ms: 0.399965
      type: 'test'
      ...
    # Subtest: should give each entry its own group when sharing is off
    ok 6 - should give each entry its own group when sharing is off
      ---
      duration_ms: 2.724118
      type: 'test'
      ...
    1..6
ok 9 - groups of one run
  ---
  duration_ms: 4.505904
  type: 'suite'
  ...
# Subtest: groups of random plans
    # Subtest: should keep every entry exactly once and in plan order when plans are random
    ok 1 - should keep every entry exactly once and in plan order when plans are random
      ---
      duration_ms: 19.288947
      type: 'test'
      ...
    # Subtest: should share only identical commands that may share when plans are random
    ok 2 - should share only identical commands that may share when plans are random
      ---
      duration_ms: 7.482075
      type: 'test'
      ...
    # Subtest: should never make a group of two when sharing is off and plans are random
    ok 3 - should never make a group of two when sharing is off and plans are random
      ---
      duration_ms: 5.513903
      type: 'test'
      ...
    1..3
ok 10 - groups of random plans
  ---
  duration_ms: 32.485095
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
# duration_ms 27953.323586
```

## FreshCode
<!-- verify: written by verify.mjs; sha256:f2bf44161cd9e3bf -->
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
      duration_ms: 405.15935
      type: 'test'
      ...
    # Subtest: should start the command once and fail every item when the shared command exits non-zero
    ok 2 - should start the command once and fail every item when the shared command exits non-zero
      ---
      duration_ms: 739.487127
      type: 'test'
      ...
    # Subtest: should start the command once for the chosen items when --only names a part of the group
    ok 3 - should start the command once for the chosen items when --only names a part of the group
      ---
      duration_ms: 1359.90275
      type: 'test'
      ...
    # Subtest: should start each command once in plan order when the plan mixes two shared commands and one that differs by a space
    ok 4 - should start each command once in plan order when the plan mixes two shared commands and one that differs by a space
      ---
      duration_ms: 1295.99182
      type: 'test'
      ...
    1..4
ok 1 - one start of a shared command
  ---
  duration_ms: 3801.525232
  type: 'suite'
  ...
# Subtest: each item judged alone on the shared output
    # Subtest: should pass each item by its own rule when expect and number rules differ on one output
    ok 1 - should pass each item by its own rule when expect and number rules differ on one output
      ---
      duration_ms: 1215.631972
      type: 'test'
      ...
    # Subtest: should fail only one item when its expect is not in the shared output
    ok 2 - should fail only one item when its expect is not in the shared output
      ---
      duration_ms: 1579.791389
      type: 'test'
      ...
    # Subtest: should fail only the item over its bound when two items check one number
    ok 3 - should fail only the item over its bound when two items check one number
      ---
      duration_ms: 1087.882893
      type: 'test'
      ...
    # Subtest: should pass only the item that wants exit 3 when the shared command exits 3
    ok 4 - should pass only the item that wants exit 3 when the shared command exits 3
      ---
      duration_ms: 1423.99729
      type: 'test'
      ...
    # Subtest: should fail only the item with no passing test of its own when a shared node --test run is judged
    ok 5 - should fail only the item with no passing test of its own when a shared node --test run is judged
      ---
      duration_ms: 1851.808699
      type: 'test'
      ...
# warning: tests.txt: not a js or py test file: tests.txt
# warning: gen.test.mjs: cannot read gen.test.mjs
    # Subtest: should credit only the tags there were before the start when the shared command writes or removes its test file
    ok 6 - should credit only the tags there were before the start when the shared command writes or removes its test file
      ---
      duration_ms: 3658.020254
      type: 'test'
      ...
    # Subtest: should credit the tag of a perf item when another item makes its test file first
    ok 7 - should credit the tag of a perf item when another item makes its test file first
      ---
      duration_ms: 3411.857329
      type: 'test'
      ...
    # Subtest: should fail every item of the group when the shared command is stopped by the timeout
    ok 8 - should fail every item of the group when the shared command is stopped by the timeout
      ---
      duration_ms: 1783.995766
      type: 'test'
      ...
    1..8
ok 2 - each item judged alone on the shared output
  ---
  duration_ms: 16015.769646
  type: 'suite'
  ...
# Subtest: items that never share a run
    # Subtest: should start a flag item three times by itself when plain items have the same command
    ok 1 - should start a flag item three times by itself when plain items have the same command
      ---
      duration_ms: 1035.703795
      typ
... [cut: the output was 12749 chars; the first and last 4000 are kept] ...
n after one start when their repeated command exits non-zero
      ---
      duration_ms: 259.834841
      type: 'test'
      ...
    # Subtest: should keep an old section byte for byte and intact when only other items run again
    ok 3 - should keep an old section byte for byte and intact when only other items run again
      ---
      duration_ms: 431.667798
      type: 'test'
      ...
    1..3
ok 7 - plans and verify files of an older version
  ---
  duration_ms: 956.450679
  type: 'suite'
  ...
# Subtest: entries that may share a run
    # Subtest: should allow sharing when a local run has only expect, exit or number bounds
    ok 1 - should allow sharing when a local run has only expect, exit or number bounds
      ---
      duration_ms: 0.585344
      type: 'test'
      ...
    # Subtest: should refuse sharing when an entry has a flag, an image, a perf target or a number baseline
    ok 2 - should refuse sharing when an entry has a flag, an image, a perf target or a number baseline
      ---
      duration_ms: 0.1464
      type: 'test'
      ...
    # Subtest: should refuse sharing when the entry is not a local run or its number baseline is 0
    ok 3 - should refuse sharing when the entry is not a local run or its number baseline is 0
      ---
      duration_ms: 0.083735
      type: 'test'
      ...
    1..3
ok 8 - entries that may share a run
  ---
  duration_ms: 1.697189
  type: 'suite'
  ...
# Subtest: groups of one run
    # Subtest: should put all entries in one group when 16 entries have the same command
    ok 1 - should put all entries in one group when 16 entries have the same command
      ---
      duration_ms: 0.261293
      type: 'test'
      ...
    # Subtest: should keep entries apart when their commands differ by one space or one letter case
    ok 2 - should keep entries apart when their commands differ by one space or one letter case
      ---
      duration_ms: 0.453399
      type: 'test'
      ...
    # Subtest: should order groups by their first entry when the same commands are mixed in the plan
    ok 3 - should order groups by their first entry when the same commands are mixed in the plan
      ---
      duration_ms: 0.118235
      type: 'test'
      ...
    # Subtest: should group only the plain entries when entries that may not share have the same command
    ok 4 - should group only the plain entries when entries that may not share have the same command
      ---
      duration_ms: 0.159329
      type: 'test'
      ...
    # Subtest: should keep each entry alone when ci and accepted entries have no command
    ok 5 - should keep each entry alone when ci and accepted entries have no command
      ---
      duration_ms: 0.399965
      type: 'test'
      ...
    # Subtest: should give each entry its own group when sharing is off
    ok 6 - should give each entry its own group when sharing is off
      ---
      duration_ms: 2.724118
      type: 'test'
      ...
    1..6
ok 9 - groups of one run
  ---
  duration_ms: 4.505904
  type: 'suite'
  ...
# Subtest: groups of random plans
    # Subtest: should keep every entry exactly once and in plan order when plans are random
    ok 1 - should keep every entry exactly once and in plan order when plans are random
      ---
      duration_ms: 19.288947
      type: 'test'
      ...
    # Subtest: should share only identical commands that may share when plans are random
    ok 2 - should share only identical commands that may share when plans are random
      ---
      duration_ms: 7.482075
      type: 'test'
      ...
    # Subtest: should never make a group of two when sharing is off and plans are random
    ok 3 - should never make a group of two when sharing is off and plans are random
      ---
      duration_ms: 5.513903
      type: 'test'
      ...
    1..3
ok 10 - groups of random plans
  ---
  duration_ms: 32.485095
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
# duration_ms 27953.323586
```

## OldPlans
<!-- verify: written by verify.mjs; sha256:37d8173176a7a2e4 -->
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
      duration_ms: 405.15935
      type: 'test'
      ...
    # Subtest: should start the command once and fail every item when the shared command exits non-zero
    ok 2 - should start the command once and fail every item when the shared command exits non-zero
      ---
      duration_ms: 739.487127
      type: 'test'
      ...
    # Subtest: should start the command once for the chosen items when --only names a part of the group
    ok 3 - should start the command once for the chosen items when --only names a part of the group
      ---
      duration_ms: 1359.90275
      type: 'test'
      ...
    # Subtest: should start each command once in plan order when the plan mixes two shared commands and one that differs by a space
    ok 4 - should start each command once in plan order when the plan mixes two shared commands and one that differs by a space
      ---
      duration_ms: 1295.99182
      type: 'test'
      ...
    1..4
ok 1 - one start of a shared command
  ---
  duration_ms: 3801.525232
  type: 'suite'
  ...
# Subtest: each item judged alone on the shared output
    # Subtest: should pass each item by its own rule when expect and number rules differ on one output
    ok 1 - should pass each item by its own rule when expect and number rules differ on one output
      ---
      duration_ms: 1215.631972
      type: 'test'
      ...
    # Subtest: should fail only one item when its expect is not in the shared output
    ok 2 - should fail only one item when its expect is not in the shared output
      ---
      duration_ms: 1579.791389
      type: 'test'
      ...
    # Subtest: should fail only the item over its bound when two items check one number
    ok 3 - should fail only the item over its bound when two items check one number
      ---
      duration_ms: 1087.882893
      type: 'test'
      ...
    # Subtest: should pass only the item that wants exit 3 when the shared command exits 3
    ok 4 - should pass only the item that wants exit 3 when the shared command exits 3
      ---
      duration_ms: 1423.99729
      type: 'test'
      ...
    # Subtest: should fail only the item with no passing test of its own when a shared node --test run is judged
    ok 5 - should fail only the item with no passing test of its own when a shared node --test run is judged
      ---
      duration_ms: 1851.808699
      type: 'test'
      ...
# warning: tests.txt: not a js or py test file: tests.txt
# warning: gen.test.mjs: cannot read gen.test.mjs
    # Subtest: should credit only the tags there were before the start when the shared command writes or removes its test file
    ok 6 - should credit only the tags there were before the start when the shared command writes or removes its test file
      ---
      duration_ms: 3658.020254
      type: 'test'
      ...
    # Subtest: should credit the tag of a perf item when another item makes its test file first
    ok 7 - should credit the tag of a perf item when another item makes its test file first
      ---
      duration_ms: 3411.857329
      type: 'test'
      ...
    # Subtest: should fail every item of the group when the shared command is stopped by the timeout
    ok 8 - should fail every item of the group when the shared command is stopped by the timeout
      ---
      duration_ms: 1783.995766
      type: 'test'
      ...
    1..8
ok 2 - each item judged alone on the shared output
  ---
  duration_ms: 16015.769646
  type: 'suite'
  ...
# Subtest: items that never share a run
    # Subtest: should start a flag item three times by itself when plain items have the same command
    ok 1 - should start a flag item three times by itself when plain items have the same command
      ---
      duration_ms: 1035.703795
      typ
... [cut: the output was 12749 chars; the first and last 4000 are kept] ...
n after one start when their repeated command exits non-zero
      ---
      duration_ms: 259.834841
      type: 'test'
      ...
    # Subtest: should keep an old section byte for byte and intact when only other items run again
    ok 3 - should keep an old section byte for byte and intact when only other items run again
      ---
      duration_ms: 431.667798
      type: 'test'
      ...
    1..3
ok 7 - plans and verify files of an older version
  ---
  duration_ms: 956.450679
  type: 'suite'
  ...
# Subtest: entries that may share a run
    # Subtest: should allow sharing when a local run has only expect, exit or number bounds
    ok 1 - should allow sharing when a local run has only expect, exit or number bounds
      ---
      duration_ms: 0.585344
      type: 'test'
      ...
    # Subtest: should refuse sharing when an entry has a flag, an image, a perf target or a number baseline
    ok 2 - should refuse sharing when an entry has a flag, an image, a perf target or a number baseline
      ---
      duration_ms: 0.1464
      type: 'test'
      ...
    # Subtest: should refuse sharing when the entry is not a local run or its number baseline is 0
    ok 3 - should refuse sharing when the entry is not a local run or its number baseline is 0
      ---
      duration_ms: 0.083735
      type: 'test'
      ...
    1..3
ok 8 - entries that may share a run
  ---
  duration_ms: 1.697189
  type: 'suite'
  ...
# Subtest: groups of one run
    # Subtest: should put all entries in one group when 16 entries have the same command
    ok 1 - should put all entries in one group when 16 entries have the same command
      ---
      duration_ms: 0.261293
      type: 'test'
      ...
    # Subtest: should keep entries apart when their commands differ by one space or one letter case
    ok 2 - should keep entries apart when their commands differ by one space or one letter case
      ---
      duration_ms: 0.453399
      type: 'test'
      ...
    # Subtest: should order groups by their first entry when the same commands are mixed in the plan
    ok 3 - should order groups by their first entry when the same commands are mixed in the plan
      ---
      duration_ms: 0.118235
      type: 'test'
      ...
    # Subtest: should group only the plain entries when entries that may not share have the same command
    ok 4 - should group only the plain entries when entries that may not share have the same command
      ---
      duration_ms: 0.159329
      type: 'test'
      ...
    # Subtest: should keep each entry alone when ci and accepted entries have no command
    ok 5 - should keep each entry alone when ci and accepted entries have no command
      ---
      duration_ms: 0.399965
      type: 'test'
      ...
    # Subtest: should give each entry its own group when sharing is off
    ok 6 - should give each entry its own group when sharing is off
      ---
      duration_ms: 2.724118
      type: 'test'
      ...
    1..6
ok 9 - groups of one run
  ---
  duration_ms: 4.505904
  type: 'suite'
  ...
# Subtest: groups of random plans
    # Subtest: should keep every entry exactly once and in plan order when plans are random
    ok 1 - should keep every entry exactly once and in plan order when plans are random
      ---
      duration_ms: 19.288947
      type: 'test'
      ...
    # Subtest: should share only identical commands that may share when plans are random
    ok 2 - should share only identical commands that may share when plans are random
      ---
      duration_ms: 7.482075
      type: 'test'
      ...
    # Subtest: should never make a group of two when sharing is off and plans are random
    ok 3 - should never make a group of two when sharing is off and plans are random
      ---
      duration_ms: 5.513903
      type: 'test'
      ...
    1..3
ok 10 - groups of random plans
  ---
  duration_ms: 32.485095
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
# duration_ms 27953.323586
```

## TimeTogether
<!-- verify: written by verify.mjs; sha256:fd5c1b8066422b6e -->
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
  duration_ms: 1.558715
  type: 'test'
  ...
# Subtest: should read a number, unlimited in any case, and an empty value as the default when the flags are set
ok 2 - should read a number, unlimited in any case, and an empty value as the default when the flags are set
  ---
  duration_ms: 0.201467
  type: 'test'
  ...
# Subtest: should throw a FlagError naming the fix when a flag value is not valid
ok 3 - should throw a FlagError naming the fix when a flag value is not valid
  ---
  duration_ms: 0.48449
  type: 'test'
  ...
# Subtest: should never throw anything but a FlagError when the warn level is random (WarnFlag fuzz)
ok 4 - should never throw anything but a FlagError when the warn level is random (WarnFlag fuzz)
  ---
  duration_ms: 3.239413
  type: 'test'
  ...
# Subtest: should warn about a file over the warn level and not one at it when every file is under the cap
ok 5 - should warn about a file over the warn level and not one at it when every file is under the cap
  ---
  duration_ms: 0.698991
  type: 'test'
  ...
# Subtest: should escape the file name the way GitHub reads workflow commands when it holds %, :, a comma or a line break (WarnFlag)
ok 6 - should escape the file name the way GitHub reads workflow commands when it holds %, :, a comma or a line break (WarnFlag)
  ---
  duration_ms: 0.096723
  type: 'test'
  ...
# Subtest: should pass and list the slowest files when every file and the suite are under their caps
ok 7 - should pass and list the slowest files when every file and the suite are under their caps
  ---
  duration_ms: 0.125597
  type: 'test'
  ...
# Subtest: should fail naming the file and the suite when either takes longer than its cap
ok 8 - should fail naming the file and the suite when either takes longer than its cap
  ---
  duration_ms: 0.120833
  type: 'test'
  ...
# Subtest: should never fail when both caps are unlimited, and skip the suite cap when the run line is missing
ok 9 - should never fail when both caps are unlimited, and skip the suite cap when the run line is missing
  ---
  duration_ms: 0.212007
  type: 'test'
  ...
# Subtest: should throw when a timings line is not JSON, and ignore blank lines and lines of another shape
ok 10 - should throw when a timings line is not JSON, and ignore blank lines and lines of another shape
  ---
  duration_ms: 0.262684
  type: 'test'
  ...
# Subtest: should exit 0, 1 or 2 when the CLI reads timings under the caps, over a cap, or with a flag that is not valid
ok 11 - should exit 0, 1 or 2 when the CLI reads timings under the caps, over a cap, or with a flag that is not valid
  ---
  duration_ms: 174.206696
  type: 'test'
  ...
# Subtest: should exit 0 with a warning on stderr when a file is over the warn level, and 1 when another is over the cap
ok 12 - should exit 0 with a warning on stderr when a file is over the warn level, and 1 when another is over the cap
  ---
  duration_ms: 302.505351
  type: 'test'
  ...
# Subtest: should exit 2 when the timings file is missing, empty or the arguments are wrong
ok 13 - should exit 2 when the timings file is missing, empty or the arguments are wrong
  ---
  duration_ms: 193.013619
  type: 'test'
  ...
# Subtest: should write one line per test file and one for the run when node --test runs it as a reporter
ok 14 - should write one line per test file and one for the run when node --test runs it as a reporter
  ---
  duration_ms: 548.238426
  type: 'test'
  ...
# Subtest: should warn about the suite over 100 s by default, and read a number or unlimited when the suite warn level is set (SuiteWarn)
ok 15 - should warn about the suite over 100 s by default, and read a number or unlimited when the suite warn level is set (SuiteWarn)
  ---
  duration_ms: 0.297358
  type: 'test'
  ...
# Subtest: sh
... [cut: the output was 12475 chars; the first and last 4000 are kept] ...
r core when jobs is left out
        ok 3 - should run at most one file per core when jobs is left out
          ---
          duration_ms: 861.500832
          type: 'test'
          ...
        # Subtest: should return the times in the order of the files when the first file ends last
        ok 4 - should return the times in the order of the files when the first file ends last
          ---
          duration_ms: 112.835916
          type: 'test'
          ...
        # Subtest: should run a file again alone after all others ended when it failed beside them
        ok 5 - should run a file again alone after all others ended when it failed beside them
          ---
          duration_ms: 697.419022
          type: 'test'
          ...
        # Subtest: should return only the last time when a file passed the lowest set level in the first round
        ok 6 - should return only the last time when a file passed the lowest set level in the first round
          ---
          duration_ms: 1472.547076
          type: 'test'
          ...
        # Subtest: should run only the killed file again when a signal stopped it in the first round
        ok 7 - should run only the killed file again when a signal stopped it in the first round
          ---
          duration_ms: 100.868502
          type: 'test'
          ...
        # Subtest: should not refuse a file when it is over the cap beside others and under it alone
        ok 8 - should not refuse a file when it is over the cap beside others and under it alone
          ---
          duration_ms: 1375.940668
          type: 'test'
          ...
        # Subtest: should still refuse a file when it is over the cap alone too
        ok 9 - should still refuse a file when it is over the cap alone too
          ---
          duration_ms: 2659.925587
          type: 'test'
          ...
        # Subtest: should give one time and no refusal when a fast file fails both times
        ok 10 - should give one time and no refusal when a fast file fails both times
          ---
          duration_ms: 63.956293
          type: 'test'
          ...
        # Subtest: should still refuse a slow file when its run alone fails fast on what the first run left behind
        ok 11 - should still refuse a slow file when its run alone fails fast on what the first run left behind
          ---
          duration_ms: 1396.095731
          type: 'test'
          ...
        # Subtest: should keep the time of the run alone when that run fails too and took longer
        ok 12 - should keep the time of the run alone when that run fails too and took longer
          ---
          duration_ms: 671.961147
          type: 'test'
          ...
        # Subtest: should run the files one at a time when jobs is not a number above 0
        ok 13 - should run the files one at a time when jobs is not a number above 0
          ---
          duration_ms: 2522.013927
          type: 'test'
          ...
        # Subtest: should time a slow passing file once when no level is set
        ok 14 - should time a slow passing file once when no level is set
          ---
          duration_ms: 253.455719
          type: 'test'
          ...
        1..14
    ok 5 - changed test files timed side by side
      ---
      duration_ms: 5454.040835
      type: 'suite'
      ...
    1..5
ok 25 - the per-file time cap at a workflow gate
  ---
  duration_ms: 12037.737789
  type: 'suite'
  ...
# Subtest: should give each file its own time when the clock gives exact times
ok 26 - should give each file its own time when the clock gives exact times
  ---
  duration_ms: 27.700685
  type: 'test'
  ...
# Subtest: should time a passing file again only when it took more than the lowest set level
ok 27 - should time a passing file again only when it took more than the lowest set level
  ---
  duration_ms: 31.97825
  type: 'test'
  ...
1..27
# tests 44
# suites 2
# pass 44
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 16779.179205
```

## TimeAlone
<!-- verify: written by verify.mjs; sha256:56b78cf799d707ee -->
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
  duration_ms: 1.558715
  type: 'test'
  ...
# Subtest: should read a number, unlimited in any case, and an empty value as the default when the flags are set
ok 2 - should read a number, unlimited in any case, and an empty value as the default when the flags are set
  ---
  duration_ms: 0.201467
  type: 'test'
  ...
# Subtest: should throw a FlagError naming the fix when a flag value is not valid
ok 3 - should throw a FlagError naming the fix when a flag value is not valid
  ---
  duration_ms: 0.48449
  type: 'test'
  ...
# Subtest: should never throw anything but a FlagError when the warn level is random (WarnFlag fuzz)
ok 4 - should never throw anything but a FlagError when the warn level is random (WarnFlag fuzz)
  ---
  duration_ms: 3.239413
  type: 'test'
  ...
# Subtest: should warn about a file over the warn level and not one at it when every file is under the cap
ok 5 - should warn about a file over the warn level and not one at it when every file is under the cap
  ---
  duration_ms: 0.698991
  type: 'test'
  ...
# Subtest: should escape the file name the way GitHub reads workflow commands when it holds %, :, a comma or a line break (WarnFlag)
ok 6 - should escape the file name the way GitHub reads workflow commands when it holds %, :, a comma or a line break (WarnFlag)
  ---
  duration_ms: 0.096723
  type: 'test'
  ...
# Subtest: should pass and list the slowest files when every file and the suite are under their caps
ok 7 - should pass and list the slowest files when every file and the suite are under their caps
  ---
  duration_ms: 0.125597
  type: 'test'
  ...
# Subtest: should fail naming the file and the suite when either takes longer than its cap
ok 8 - should fail naming the file and the suite when either takes longer than its cap
  ---
  duration_ms: 0.120833
  type: 'test'
  ...
# Subtest: should never fail when both caps are unlimited, and skip the suite cap when the run line is missing
ok 9 - should never fail when both caps are unlimited, and skip the suite cap when the run line is missing
  ---
  duration_ms: 0.212007
  type: 'test'
  ...
# Subtest: should throw when a timings line is not JSON, and ignore blank lines and lines of another shape
ok 10 - should throw when a timings line is not JSON, and ignore blank lines and lines of another shape
  ---
  duration_ms: 0.262684
  type: 'test'
  ...
# Subtest: should exit 0, 1 or 2 when the CLI reads timings under the caps, over a cap, or with a flag that is not valid
ok 11 - should exit 0, 1 or 2 when the CLI reads timings under the caps, over a cap, or with a flag that is not valid
  ---
  duration_ms: 174.206696
  type: 'test'
  ...
# Subtest: should exit 0 with a warning on stderr when a file is over the warn level, and 1 when another is over the cap
ok 12 - should exit 0 with a warning on stderr when a file is over the warn level, and 1 when another is over the cap
  ---
  duration_ms: 302.505351
  type: 'test'
  ...
# Subtest: should exit 2 when the timings file is missing, empty or the arguments are wrong
ok 13 - should exit 2 when the timings file is missing, empty or the arguments are wrong
  ---
  duration_ms: 193.013619
  type: 'test'
  ...
# Subtest: should write one line per test file and one for the run when node --test runs it as a reporter
ok 14 - should write one line per test file and one for the run when node --test runs it as a reporter
  ---
  duration_ms: 548.238426
  type: 'test'
  ...
# Subtest: should warn about the suite over 100 s by default, and read a number or unlimited when the suite warn level is set (SuiteWarn)
ok 15 - should warn about the suite over 100 s by default, and read a number or unlimited when the suite warn level is set (SuiteWarn)
  ---
  duration_ms: 0.297358
  type: 'test'
  ...
# Subtest: sh
... [cut: the output was 12475 chars; the first and last 4000 are kept] ...
r core when jobs is left out
        ok 3 - should run at most one file per core when jobs is left out
          ---
          duration_ms: 861.500832
          type: 'test'
          ...
        # Subtest: should return the times in the order of the files when the first file ends last
        ok 4 - should return the times in the order of the files when the first file ends last
          ---
          duration_ms: 112.835916
          type: 'test'
          ...
        # Subtest: should run a file again alone after all others ended when it failed beside them
        ok 5 - should run a file again alone after all others ended when it failed beside them
          ---
          duration_ms: 697.419022
          type: 'test'
          ...
        # Subtest: should return only the last time when a file passed the lowest set level in the first round
        ok 6 - should return only the last time when a file passed the lowest set level in the first round
          ---
          duration_ms: 1472.547076
          type: 'test'
          ...
        # Subtest: should run only the killed file again when a signal stopped it in the first round
        ok 7 - should run only the killed file again when a signal stopped it in the first round
          ---
          duration_ms: 100.868502
          type: 'test'
          ...
        # Subtest: should not refuse a file when it is over the cap beside others and under it alone
        ok 8 - should not refuse a file when it is over the cap beside others and under it alone
          ---
          duration_ms: 1375.940668
          type: 'test'
          ...
        # Subtest: should still refuse a file when it is over the cap alone too
        ok 9 - should still refuse a file when it is over the cap alone too
          ---
          duration_ms: 2659.925587
          type: 'test'
          ...
        # Subtest: should give one time and no refusal when a fast file fails both times
        ok 10 - should give one time and no refusal when a fast file fails both times
          ---
          duration_ms: 63.956293
          type: 'test'
          ...
        # Subtest: should still refuse a slow file when its run alone fails fast on what the first run left behind
        ok 11 - should still refuse a slow file when its run alone fails fast on what the first run left behind
          ---
          duration_ms: 1396.095731
          type: 'test'
          ...
        # Subtest: should keep the time of the run alone when that run fails too and took longer
        ok 12 - should keep the time of the run alone when that run fails too and took longer
          ---
          duration_ms: 671.961147
          type: 'test'
          ...
        # Subtest: should run the files one at a time when jobs is not a number above 0
        ok 13 - should run the files one at a time when jobs is not a number above 0
          ---
          duration_ms: 2522.013927
          type: 'test'
          ...
        # Subtest: should time a slow passing file once when no level is set
        ok 14 - should time a slow passing file once when no level is set
          ---
          duration_ms: 253.455719
          type: 'test'
          ...
        1..14
    ok 5 - changed test files timed side by side
      ---
      duration_ms: 5454.040835
      type: 'suite'
      ...
    1..5
ok 25 - the per-file time cap at a workflow gate
  ---
  duration_ms: 12037.737789
  type: 'suite'
  ...
# Subtest: should give each file its own time when the clock gives exact times
ok 26 - should give each file its own time when the clock gives exact times
  ---
  duration_ms: 27.700685
  type: 'test'
  ...
# Subtest: should time a passing file again only when it took more than the lowest set level
ok 27 - should time a passing file again only when it took more than the lowest set level
  ---
  duration_ms: 31.97825
  type: 'test'
  ...
1..27
# tests 44
# suites 2
# pass 44
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 16779.179205
```

## TimeSame
<!-- verify: written by verify.mjs; sha256:aeba4c98d6e4b924 -->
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
  duration_ms: 1.558715
  type: 'test'
  ...
# Subtest: should read a number, unlimited in any case, and an empty value as the default when the flags are set
ok 2 - should read a number, unlimited in any case, and an empty value as the default when the flags are set
  ---
  duration_ms: 0.201467
  type: 'test'
  ...
# Subtest: should throw a FlagError naming the fix when a flag value is not valid
ok 3 - should throw a FlagError naming the fix when a flag value is not valid
  ---
  duration_ms: 0.48449
  type: 'test'
  ...
# Subtest: should never throw anything but a FlagError when the warn level is random (WarnFlag fuzz)
ok 4 - should never throw anything but a FlagError when the warn level is random (WarnFlag fuzz)
  ---
  duration_ms: 3.239413
  type: 'test'
  ...
# Subtest: should warn about a file over the warn level and not one at it when every file is under the cap
ok 5 - should warn about a file over the warn level and not one at it when every file is under the cap
  ---
  duration_ms: 0.698991
  type: 'test'
  ...
# Subtest: should escape the file name the way GitHub reads workflow commands when it holds %, :, a comma or a line break (WarnFlag)
ok 6 - should escape the file name the way GitHub reads workflow commands when it holds %, :, a comma or a line break (WarnFlag)
  ---
  duration_ms: 0.096723
  type: 'test'
  ...
# Subtest: should pass and list the slowest files when every file and the suite are under their caps
ok 7 - should pass and list the slowest files when every file and the suite are under their caps
  ---
  duration_ms: 0.125597
  type: 'test'
  ...
# Subtest: should fail naming the file and the suite when either takes longer than its cap
ok 8 - should fail naming the file and the suite when either takes longer than its cap
  ---
  duration_ms: 0.120833
  type: 'test'
  ...
# Subtest: should never fail when both caps are unlimited, and skip the suite cap when the run line is missing
ok 9 - should never fail when both caps are unlimited, and skip the suite cap when the run line is missing
  ---
  duration_ms: 0.212007
  type: 'test'
  ...
# Subtest: should throw when a timings line is not JSON, and ignore blank lines and lines of another shape
ok 10 - should throw when a timings line is not JSON, and ignore blank lines and lines of another shape
  ---
  duration_ms: 0.262684
  type: 'test'
  ...
# Subtest: should exit 0, 1 or 2 when the CLI reads timings under the caps, over a cap, or with a flag that is not valid
ok 11 - should exit 0, 1 or 2 when the CLI reads timings under the caps, over a cap, or with a flag that is not valid
  ---
  duration_ms: 174.206696
  type: 'test'
  ...
# Subtest: should exit 0 with a warning on stderr when a file is over the warn level, and 1 when another is over the cap
ok 12 - should exit 0 with a warning on stderr when a file is over the warn level, and 1 when another is over the cap
  ---
  duration_ms: 302.505351
  type: 'test'
  ...
# Subtest: should exit 2 when the timings file is missing, empty or the arguments are wrong
ok 13 - should exit 2 when the timings file is missing, empty or the arguments are wrong
  ---
  duration_ms: 193.013619
  type: 'test'
  ...
# Subtest: should write one line per test file and one for the run when node --test runs it as a reporter
ok 14 - should write one line per test file and one for the run when node --test runs it as a reporter
  ---
  duration_ms: 548.238426
  type: 'test'
  ...
# Subtest: should warn about the suite over 100 s by default, and read a number or unlimited when the suite warn level is set (SuiteWarn)
ok 15 - should warn about the suite over 100 s by default, and read a number or unlimited when the suite warn level is set (SuiteWarn)
  ---
  duration_ms: 0.297358
  type: 'test'
  ...
# Subtest: sh
... [cut: the output was 12475 chars; the first and last 4000 are kept] ...
r core when jobs is left out
        ok 3 - should run at most one file per core when jobs is left out
          ---
          duration_ms: 861.500832
          type: 'test'
          ...
        # Subtest: should return the times in the order of the files when the first file ends last
        ok 4 - should return the times in the order of the files when the first file ends last
          ---
          duration_ms: 112.835916
          type: 'test'
          ...
        # Subtest: should run a file again alone after all others ended when it failed beside them
        ok 5 - should run a file again alone after all others ended when it failed beside them
          ---
          duration_ms: 697.419022
          type: 'test'
          ...
        # Subtest: should return only the last time when a file passed the lowest set level in the first round
        ok 6 - should return only the last time when a file passed the lowest set level in the first round
          ---
          duration_ms: 1472.547076
          type: 'test'
          ...
        # Subtest: should run only the killed file again when a signal stopped it in the first round
        ok 7 - should run only the killed file again when a signal stopped it in the first round
          ---
          duration_ms: 100.868502
          type: 'test'
          ...
        # Subtest: should not refuse a file when it is over the cap beside others and under it alone
        ok 8 - should not refuse a file when it is over the cap beside others and under it alone
          ---
          duration_ms: 1375.940668
          type: 'test'
          ...
        # Subtest: should still refuse a file when it is over the cap alone too
        ok 9 - should still refuse a file when it is over the cap alone too
          ---
          duration_ms: 2659.925587
          type: 'test'
          ...
        # Subtest: should give one time and no refusal when a fast file fails both times
        ok 10 - should give one time and no refusal when a fast file fails both times
          ---
          duration_ms: 63.956293
          type: 'test'
          ...
        # Subtest: should still refuse a slow file when its run alone fails fast on what the first run left behind
        ok 11 - should still refuse a slow file when its run alone fails fast on what the first run left behind
          ---
          duration_ms: 1396.095731
          type: 'test'
          ...
        # Subtest: should keep the time of the run alone when that run fails too and took longer
        ok 12 - should keep the time of the run alone when that run fails too and took longer
          ---
          duration_ms: 671.961147
          type: 'test'
          ...
        # Subtest: should run the files one at a time when jobs is not a number above 0
        ok 13 - should run the files one at a time when jobs is not a number above 0
          ---
          duration_ms: 2522.013927
          type: 'test'
          ...
        # Subtest: should time a slow passing file once when no level is set
        ok 14 - should time a slow passing file once when no level is set
          ---
          duration_ms: 253.455719
          type: 'test'
          ...
        1..14
    ok 5 - changed test files timed side by side
      ---
      duration_ms: 5454.040835
      type: 'suite'
      ...
    1..5
ok 25 - the per-file time cap at a workflow gate
  ---
  duration_ms: 12037.737789
  type: 'suite'
  ...
# Subtest: should give each file its own time when the clock gives exact times
ok 26 - should give each file its own time when the clock gives exact times
  ---
  duration_ms: 27.700685
  type: 'test'
  ...
# Subtest: should time a passing file again only when it took more than the lowest set level
ok 27 - should time a passing file again only when it took more than the lowest set level
  ---
  duration_ms: 31.97825
  type: 'test'
  ...
1..27
# tests 44
# suites 2
# pass 44
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 16779.179205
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
<!-- verify: written by verify.mjs; sha256:038ec269c3b11e0d -->
env: cloud (local shell)
run: node docs/verify/verify-shared-run/trial.mjs --base 970cf28
result: pass
expect: exit 0; regex /^verify, 16 items with one command, after: 1 start\(s\), 16 passed/m
```
cores: 4; before = 970cf28, after = the work tree
verify, 16 items with one command, before: 16 start(s), 16 passed, 24.2 s
timing check, 4 test files, before: 1 at the same time, 9.3 s
verify, 16 items with one command, after: 1 start(s), 16 passed, 4.4 s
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
