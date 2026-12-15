# Verify: test-quality-guard (ADR 0028)

## Taut
<!-- verify: written by verify.mjs; sha256:a7d3f0ebb61911ee -->
env: cloud (local shell)
run: node --test skills/test-quality/static.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Taut
```
TAP version 13
# Subtest: a tautology on test-local values
    # Subtest: should report Taut with file, line, test name and fix when the actual value is a test-local constant
    ok 1 - should report Taut with file, line, test name and fix when the actual value is a test-local constant
      ---
      duration_ms: 15.514348
      type: 'test'
      ...
    # Subtest: should report Taut when a const in the test body or a Python constant holds the value
    ok 2 - should report Taut when a const in the test body or a Python constant holds the value
      ---
      duration_ms: 17.000938
      type: 'test'
      ...
    # Subtest: should report nothing when the actual value comes from a call into the code
    ok 3 - should report nothing when the actual value comes from a call into the code
      ---
      duration_ms: 1.184105
      type: 'test'
      ...
    # Subtest: should report Taut when the sides are reversed and nothing when a let or a mutable array may change
    ok 4 - should report Taut when the sides are reversed and nothing when a let or a mutable array may change
      ---
      duration_ms: 1.265475
      type: 'test'
      ...
    # Subtest: should follow a property of a local constant and stop at any call when the value goes through a member
    ok 5 - should follow a property of a local constant and stop at any call when the value goes through a member
      ---
      duration_ms: 0.856635
      type: 'test'
      ...
    1..5
ok 1 - a tautology on test-local values
  ---
  duration_ms: 36.897116
  type: 'suite'
  ...
# Subtest: an assert on literals only
    # Subtest: should report Trivial when both sides are literals or an ok takes a literal
    ok 1 - should report Trivial when both sides are literals or an ok takes a literal
      ---
      duration_ms: 0.741557
      type: 'test'
      ...
    # Subtest: should report nothing when one side calls the code
    ok 2 - should report nothing when one side calls the code
      ---
      duration_ms: 0.349264
      type: 'test'
      ...
    # Subtest: should report nothing when a literal actual meets an expected value from the code
    ok 3 - should report nothing when a literal actual meets an expected value from the code
      ---
      duration_ms: 2.628946
      type: 'test'
      ...
    # Subtest: should report nothing when an assert call has no value to compare
    ok 4 - should report nothing when an assert call has no value to compare
      ---
      duration_ms: 0.401335
      type: 'test'
      ...
    # Subtest: should report Trivial with the assert text when both sides are object literals
    ok 5 - should report Trivial with the assert text when both sides are object literals
      ---
      duration_ms: 0.375159
      type: 'test'
      ...
    1..5
ok 2 - an assert on literals only
  ---
  duration_ms: 4.815309
  type: 'suite'
  ...
# Subtest: an imported constant pinned to a literal
    # Subtest: should report Pin when an imported constant or a namespace member is compared with a literal
    ok 1 - should report Pin when an imported constant or a namespace member is compared with a literal
      ---
      duration_ms: 5.606681
      type: 'test'
      ...
    # Subtest: should report nothing when the code result is compared with the imported constant
    ok 2 - should report nothing when the code result is compared with the imported constant
      ---
      duration_ms: 0.286413
      type: 'test'
      ...
    # Subtest: should report nothing when the import is only part of the actual value
    ok 3 - should report nothing when the import is only part of the actual value
      ---
      duration_ms: 0.195411
      type: 'test'
      ...
    1..3
ok 3 - an imported constant pinned to a literal
  ---
  duration_ms: 6.211483
  type: 'suite'
  ...
# Subtest: a literal that copies an imported constant
    # Subtest: should report Copy and name the constant when the expected literal equals its value
    ok 1 - should report Copy and name the consta
... [cut: the output was 9544 chars; the first and last 4000 are kept] ...
s no body
    ok 3 - should report only Skip when a todo test has no body
      ---
      duration_ms: 0.183106
      type: 'test'
      ...
    1..3
ok 5 - a test with no assert
  ---
  duration_ms: 1.220408
  type: 'suite'
  ...
# Subtest: one level of alias and helper
    # Subtest: should follow a local alias and a helper that holds the assert when the value is still a test-local constant
    ok 1 - should follow a local alias and a helper that holds the assert when the value is still a test-local constant
      ---
      duration_ms: 0.63878
      type: 'test'
      ...
    # Subtest: should report nothing when the helper gets a value from the code and counts as the test assert
    ok 2 - should report nothing when the helper gets a value from the code and counts as the test assert
      ---
      duration_ms: 1.801256
      type: 'test'
      ...
    # Subtest: should stop after one level when an alias points at an alias or a helper calls a helper
    ok 3 - should stop after one level when an alias points at an alias or a helper calls a helper
      ---
      duration_ms: 0.51622
      type: 'test'
      ...
    # Subtest: should follow only the named params of a helper and read a missing argument as no value when a call leaves it out
    ok 4 - should follow only the named params of a helper and read a missing argument as no value when a call leaves it out
      ---
      duration_ms: 1.234588
      type: 'test'
      ...
    1..4
ok 6 - one level of alias and helper
  ---
  duration_ms: 4.34686
  type: 'suite'
  ...
# Subtest: only added or edited tests
    # Subtest: should check only the tests whose lines changed when a set of changed lines is given
    ok 1 - should check only the tests whose lines changed when a set of changed lines is given
      ---
      duration_ms: 0.405984
      type: 'test'
      ...
    # Subtest: should check every test when changed is null
    ok 2 - should check every test when changed is null
      ---
      duration_ms: 0.880354
      type: 'test'
      ...
    # Subtest: should report nothing when no line changed and report a mark when only its describe line changed
    ok 3 - should report nothing when no line changed and report a mark when only its describe line changed
      ---
      duration_ms: 1.01362
      type: 'test'
      ...
    # Subtest: should check a test when only its first or its last line changed
    ok 4 - should check a test when only its first or its last line changed
      ---
      duration_ms: 0.449397
      type: 'test'
      ...
    # Subtest: should give no findings when there is no parsed file
    ok 5 - should give no findings when there is no parsed file
      ---
      duration_ms: 0.166752
      type: 'test'
      ...
    1..5
ok 7 - only added or edited tests
  ---
  duration_ms: 3.091622
  type: 'suite'
  ...
# Subtest: the allow tag on a check
    # Subtest: should drop the finding when a valid tag names the check
    ok 1 - should drop the finding when a valid tag names the check
      ---
      duration_ms: 0.651668
      type: 'test'
      ...
    # Subtest: should keep the finding and add AllowId when the tag id is not valid
    ok 2 - should keep the finding and add AllowId when the tag id is not valid
      ---
      duration_ms: 0.292511
      type: 'test'
      ...
    # Subtest: should check the changed test and skip the bad tag when the tag line did not change
    ok 3 - should check the changed test and skip the bad tag when the tag line did not change
      ---
      duration_ms: 0.190532
      type: 'test'
      ...
    # Subtest: should sort a bad tag before the finding when both sit on one line
    ok 4 - should sort a bad tag before the finding when both sit on one line
      ---
      duration_ms: 15.716312
      type: 'test'
      ...
    1..4
ok 8 - the allow tag on a check
  ---
  duration_ms: 16.980482
  type: 'suite'
  ...
1..8
# tests 33
# suites 8
# pass 33
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 278.68484
```

## Pin
<!-- verify: written by verify.mjs; sha256:30df6115d38243a4 -->
env: cloud (local shell)
run: node --test skills/test-quality/static.test.mjs skills/test-quality/parse.test.mjs skills/test-quality/parse.py.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Pin
```
TAP version 13
# Subtest: finding pytest tests
    # Subtest: should give each test function and test method its name, line and end when a module has them
    ok 1 - should give each test function and test method its name, line and end when a module has them
      ---
      duration_ms: 20.396084
      type: 'test'
      ...
    # Subtest: should keep reading when strings hold quotes, hashes and triple quotes over lines
    ok 2 - should keep reading when strings hold quotes, hashes and triple quotes over lines
      ---
      duration_ms: 0.991776
      type: 'test'
      ...
    # Subtest: should give a line error and the tests read so far when a triple quote never closes
    ok 3 - should give a line error and the tests read so far when a triple quote never closes
      ---
      duration_ms: 0.416211
      type: 'test'
      ...
    1..3
ok 1 - finding pytest tests
  ---
  duration_ms: 22.720046
  type: 'suite'
  ...
# Subtest: reading Python asserts
    # Subtest: should split an assert into actual and expected when it compares and read unittest and pytest asserts
    ok 1 - should split an assert into actual and expected when it compares and read unittest and pytest asserts
      ---
      duration_ms: 0.825145
      type: 'test'
      ...
    # Subtest: should list no assert when a test only calls code
    ok 2 - should list no assert when a test only calls code
      ---
      duration_ms: 25.129286
      type: 'test'
      ...
    1..2
ok 2 - reading Python asserts
  ---
  duration_ms: 26.164614
  type: 'suite'
  ...
# Subtest: reading Python marks, catches and mocks
    # Subtest: should list skip and xfail marks from decorators, the class and the body when a test is skipped
    ok 1 - should list skip and xfail marks from decorators, the class and the body when a test is skipped
      ---
      duration_ms: 0.91377
      type: 'test'
      ...
    # Subtest: should give every test the module mark when pytestmark skips the module
    ok 2 - should give every test the module mark when pytestmark skips the module
      ---
      duration_ms: 0.411933
      type: 'test'
      ...
    # Subtest: should count asserts in try and except blocks when a test catches
    ok 3 - should count asserts in try and except blocks when a test catches
      ---
      duration_ms: 6.779963
      type: 'test'
      ...
    # Subtest: should list patch, mocker and monkeypatch targets when a test mocks modules
    ok 4 - should list patch, mocker and monkeypatch targets when a test mocks modules
      ---
      duration_ms: 0.711009
      type: 'test'
      ...
    1..4
ok 3 - reading Python marks, catches and mocks
  ---
  duration_ms: 9.207991
  type: 'suite'
  ...
# Subtest: reading Python imports, constants, helpers and UI use
    # Subtest: should list import, from-import and relative imports with local names when a module imports
    ok 1 - should list import, from-import and relative imports with local names when a module imports
      ---
      duration_ms: 0.519376
      type: 'test'
      ...
    # Subtest: should list module-level literal constants when a module assigns them once
    ok 2 - should list module-level literal constants when a module assigns them once
      ---
      duration_ms: 0.306777
      type: 'test'
      ...
    # Subtest: should list Playwright actions and fixtures and helper functions when a Python test drives a page
    ok 3 - should list Playwright actions and fixtures and helper functions when a Python test drives a page
      ---
      duration_ms: 0.42624
      type: 'test'
      ...
    # Subtest: should read no helper and no test when a def line has no name and parameter list
    ok 4 - should read no helper and no test when a def line has no name and parameter list
      ---
      duration_ms: 6.509459
      type: 'test'
      ...
    # Subtest: should mark a test HTTP only when it calls requests or httpx and has no page
    ok 5 - should mark a test HTTP only when it calls requests or httpx and ha
... [cut: the output was 23330 chars; the first and last 4000 are kept] ...
   ok 3 - should report only Skip when a todo test has no body
      ---
      duration_ms: 0.20074
      type: 'test'
      ...
    1..3
ok 17 - a test with no assert
  ---
  duration_ms: 1.793208
  type: 'suite'
  ...
# Subtest: one level of alias and helper
    # Subtest: should follow a local alias and a helper that holds the assert when the value is still a test-local constant
    ok 1 - should follow a local alias and a helper that holds the assert when the value is still a test-local constant
      ---
      duration_ms: 0.665312
      type: 'test'
      ...
    # Subtest: should report nothing when the helper gets a value from the code and counts as the test assert
    ok 2 - should report nothing when the helper gets a value from the code and counts as the test assert
      ---
      duration_ms: 4.594926
      type: 'test'
      ...
    # Subtest: should stop after one level when an alias points at an alias or a helper calls a helper
    ok 3 - should stop after one level when an alias points at an alias or a helper calls a helper
      ---
      duration_ms: 7.920011
      type: 'test'
      ...
    # Subtest: should follow only the named params of a helper and read a missing argument as no value when a call leaves it out
    ok 4 - should follow only the named params of a helper and read a missing argument as no value when a call leaves it out
      ---
      duration_ms: 0.426348
      type: 'test'
      ...
    1..4
ok 18 - one level of alias and helper
  ---
  duration_ms: 13.763146
  type: 'suite'
  ...
# Subtest: only added or edited tests
    # Subtest: should check only the tests whose lines changed when a set of changed lines is given
    ok 1 - should check only the tests whose lines changed when a set of changed lines is given
      ---
      duration_ms: 0.370552
      type: 'test'
      ...
    # Subtest: should check every test when changed is null
    ok 2 - should check every test when changed is null
      ---
      duration_ms: 0.969621
      type: 'test'
      ...
    # Subtest: should report nothing when no line changed and report a mark when only its describe line changed
    ok 3 - should report nothing when no line changed and report a mark when only its describe line changed
      ---
      duration_ms: 0.496068
      type: 'test'
      ...
    # Subtest: should check a test when only its first or its last line changed
    ok 4 - should check a test when only its first or its last line changed
      ---
      duration_ms: 0.361288
      type: 'test'
      ...
    # Subtest: should give no findings when there is no parsed file
    ok 5 - should give no findings when there is no parsed file
      ---
      duration_ms: 0.077516
      type: 'test'
      ...
    1..5
ok 19 - only added or edited tests
  ---
  duration_ms: 2.423055
  type: 'suite'
  ...
# Subtest: the allow tag on a check
    # Subtest: should drop the finding when a valid tag names the check
    ok 1 - should drop the finding when a valid tag names the check
      ---
      duration_ms: 1.125113
      type: 'test'
      ...
    # Subtest: should keep the finding and add AllowId when the tag id is not valid
    ok 2 - should keep the finding and add AllowId when the tag id is not valid
      ---
      duration_ms: 0.403378
      type: 'test'
      ...
    # Subtest: should check the changed test and skip the bad tag when the tag line did not change
    ok 3 - should check the changed test and skip the bad tag when the tag line did not change
      ---
      duration_ms: 5.950521
      type: 'test'
      ...
    # Subtest: should sort a bad tag before the finding when both sit on one line
    ok 4 - should sort a bad tag before the finding when both sit on one line
      ---
      duration_ms: 12.514178
      type: 'test'
      ...
    1..4
ok 20 - the allow tag on a check
  ---
  duration_ms: 20.138433
  type: 'suite'
  ...
1..20
# tests 80
# suites 20
# pass 80
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 480.610591
```

## Copy
<!-- verify: written by verify.mjs; sha256:c94e9f154863d0a3 -->
env: cloud (local shell)
run: node --test skills/test-quality/static.test.mjs skills/test-quality/parse.test.mjs skills/test-quality/parse.py.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Copy
```
TAP version 13
# Subtest: finding pytest tests
    # Subtest: should give each test function and test method its name, line and end when a module has them
    ok 1 - should give each test function and test method its name, line and end when a module has them
      ---
      duration_ms: 4.802865
      type: 'test'
      ...
    # Subtest: should keep reading when strings hold quotes, hashes and triple quotes over lines
    ok 2 - should keep reading when strings hold quotes, hashes and triple quotes over lines
      ---
      duration_ms: 0.885853
      type: 'test'
      ...
    # Subtest: should give a line error and the tests read so far when a triple quote never closes
    ok 3 - should give a line error and the tests read so far when a triple quote never closes
      ---
      duration_ms: 0.396348
      type: 'test'
      ...
    1..3
ok 1 - finding pytest tests
  ---
  duration_ms: 6.879054
  type: 'suite'
  ...
# Subtest: reading Python asserts
    # Subtest: should split an assert into actual and expected when it compares and read unittest and pytest asserts
    ok 1 - should split an assert into actual and expected when it compares and read unittest and pytest asserts
      ---
      duration_ms: 0.652966
      type: 'test'
      ...
    # Subtest: should list no assert when a test only calls code
    ok 2 - should list no assert when a test only calls code
      ---
      duration_ms: 1.873387
      type: 'test'
      ...
    1..2
ok 2 - reading Python asserts
  ---
  duration_ms: 2.829184
  type: 'suite'
  ...
# Subtest: reading Python marks, catches and mocks
    # Subtest: should list skip and xfail marks from decorators, the class and the body when a test is skipped
    ok 1 - should list skip and xfail marks from decorators, the class and the body when a test is skipped
      ---
      duration_ms: 0.919641
      type: 'test'
      ...
    # Subtest: should give every test the module mark when pytestmark skips the module
    ok 2 - should give every test the module mark when pytestmark skips the module
      ---
      duration_ms: 0.479027
      type: 'test'
      ...
    # Subtest: should count asserts in try and except blocks when a test catches
    ok 3 - should count asserts in try and except blocks when a test catches
      ---
      duration_ms: 0.793333
      type: 'test'
      ...
    # Subtest: should list patch, mocker and monkeypatch targets when a test mocks modules
    ok 4 - should list patch, mocker and monkeypatch targets when a test mocks modules
      ---
      duration_ms: 0.628463
      type: 'test'
      ...
    1..4
ok 3 - reading Python marks, catches and mocks
  ---
  duration_ms: 3.14603
  type: 'suite'
  ...
# Subtest: reading Python imports, constants, helpers and UI use
    # Subtest: should list import, from-import and relative imports with local names when a module imports
    ok 1 - should list import, from-import and relative imports with local names when a module imports
      ---
      duration_ms: 0.414148
      type: 'test'
      ...
    # Subtest: should list module-level literal constants when a module assigns them once
    ok 2 - should list module-level literal constants when a module assigns them once
      ---
      duration_ms: 0.397168
      type: 'test'
      ...
    # Subtest: should list Playwright actions and fixtures and helper functions when a Python test drives a page
    ok 3 - should list Playwright actions and fixtures and helper functions when a Python test drives a page
      ---
      duration_ms: 0.405971
      type: 'test'
      ...
    # Subtest: should read no helper and no test when a def line has no name and parameter list
    ok 4 - should read no helper and no test when a def line has no name and parameter list
      ---
      duration_ms: 0.189327
      type: 'test'
      ...
    # Subtest: should mark a test HTTP only when it calls requests or httpx and has no page
    ok 5 - should mark a test HTTP only when it calls requests or httpx and has n
... [cut: the output was 23324 chars; the first and last 4000 are kept] ...
    ok 3 - should report only Skip when a todo test has no body
      ---
      duration_ms: 0.716293
      type: 'test'
      ...
    1..3
ok 17 - a test with no assert
  ---
  duration_ms: 7.598883
  type: 'suite'
  ...
# Subtest: one level of alias and helper
    # Subtest: should follow a local alias and a helper that holds the assert when the value is still a test-local constant
    ok 1 - should follow a local alias and a helper that holds the assert when the value is still a test-local constant
      ---
      duration_ms: 0.71704
      type: 'test'
      ...
    # Subtest: should report nothing when the helper gets a value from the code and counts as the test assert
    ok 2 - should report nothing when the helper gets a value from the code and counts as the test assert
      ---
      duration_ms: 0.495216
      type: 'test'
      ...
    # Subtest: should stop after one level when an alias points at an alias or a helper calls a helper
    ok 3 - should stop after one level when an alias points at an alias or a helper calls a helper
      ---
      duration_ms: 1.943207
      type: 'test'
      ...
    # Subtest: should follow only the named params of a helper and read a missing argument as no value when a call leaves it out
    ok 4 - should follow only the named params of a helper and read a missing argument as no value when a call leaves it out
      ---
      duration_ms: 0.433672
      type: 'test'
      ...
    1..4
ok 18 - one level of alias and helper
  ---
  duration_ms: 3.753612
  type: 'suite'
  ...
# Subtest: only added or edited tests
    # Subtest: should check only the tests whose lines changed when a set of changed lines is given
    ok 1 - should check only the tests whose lines changed when a set of changed lines is given
      ---
      duration_ms: 0.393768
      type: 'test'
      ...
    # Subtest: should check every test when changed is null
    ok 2 - should check every test when changed is null
      ---
      duration_ms: 3.147987
      type: 'test'
      ...
    # Subtest: should report nothing when no line changed and report a mark when only its describe line changed
    ok 3 - should report nothing when no line changed and report a mark when only its describe line changed
      ---
      duration_ms: 0.523037
      type: 'test'
      ...
    # Subtest: should check a test when only its first or its last line changed
    ok 4 - should check a test when only its first or its last line changed
      ---
      duration_ms: 0.386748
      type: 'test'
      ...
    # Subtest: should give no findings when there is no parsed file
    ok 5 - should give no findings when there is no parsed file
      ---
      duration_ms: 0.097876
      type: 'test'
      ...
    1..5
ok 19 - only added or edited tests
  ---
  duration_ms: 4.708405
  type: 'suite'
  ...
# Subtest: the allow tag on a check
    # Subtest: should drop the finding when a valid tag names the check
    ok 1 - should drop the finding when a valid tag names the check
      ---
      duration_ms: 0.723784
      type: 'test'
      ...
    # Subtest: should keep the finding and add AllowId when the tag id is not valid
    ok 2 - should keep the finding and add AllowId when the tag id is not valid
      ---
      duration_ms: 0.300207
      type: 'test'
      ...
    # Subtest: should check the changed test and skip the bad tag when the tag line did not change
    ok 3 - should check the changed test and skip the bad tag when the tag line did not change
      ---
      duration_ms: 6.078063
      type: 'test'
      ...
    # Subtest: should sort a bad tag before the finding when both sit on one line
    ok 4 - should sort a bad tag before the finding when both sit on one line
      ---
      duration_ms: 16.228905
      type: 'test'
      ...
    1..4
ok 20 - the allow tag on a check
  ---
  duration_ms: 23.502717
  type: 'suite'
  ...
1..20
# tests 80
# suites 20
# pass 80
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 317.910231
```

## NoAssert
<!-- verify: written by verify.mjs; sha256:883b54fd3283a8ac -->
env: cloud (local shell)
run: node --test skills/test-quality/static.test.mjs skills/test-quality/parse.test.mjs skills/test-quality/parse.py.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with NoAssert
```
TAP version 13
# Subtest: finding pytest tests
    # Subtest: should give each test function and test method its name, line and end when a module has them
    ok 1 - should give each test function and test method its name, line and end when a module has them
      ---
      duration_ms: 12.540094
      type: 'test'
      ...
    # Subtest: should keep reading when strings hold quotes, hashes and triple quotes over lines
    ok 2 - should keep reading when strings hold quotes, hashes and triple quotes over lines
      ---
      duration_ms: 3.431346
      type: 'test'
      ...
    # Subtest: should give a line error and the tests read so far when a triple quote never closes
    ok 3 - should give a line error and the tests read so far when a triple quote never closes
      ---
      duration_ms: 0.659549
      type: 'test'
      ...
    1..3
ok 1 - finding pytest tests
  ---
  duration_ms: 17.763992
  type: 'suite'
  ...
# Subtest: reading Python asserts
    # Subtest: should split an assert into actual and expected when it compares and read unittest and pytest asserts
    ok 1 - should split an assert into actual and expected when it compares and read unittest and pytest asserts
      ---
      duration_ms: 0.726721
      type: 'test'
      ...
    # Subtest: should list no assert when a test only calls code
    ok 2 - should list no assert when a test only calls code
      ---
      duration_ms: 5.317587
      type: 'test'
      ...
    1..2
ok 2 - reading Python asserts
  ---
  duration_ms: 6.287892
  type: 'suite'
  ...
# Subtest: reading Python marks, catches and mocks
    # Subtest: should list skip and xfail marks from decorators, the class and the body when a test is skipped
    ok 1 - should list skip and xfail marks from decorators, the class and the body when a test is skipped
      ---
      duration_ms: 1.359952
      type: 'test'
      ...
    # Subtest: should give every test the module mark when pytestmark skips the module
    ok 2 - should give every test the module mark when pytestmark skips the module
      ---
      duration_ms: 0.455755
      type: 'test'
      ...
    # Subtest: should count asserts in try and except blocks when a test catches
    ok 3 - should count asserts in try and except blocks when a test catches
      ---
      duration_ms: 3.897883
      type: 'test'
      ...
    # Subtest: should list patch, mocker and monkeypatch targets when a test mocks modules
    ok 4 - should list patch, mocker and monkeypatch targets when a test mocks modules
      ---
      duration_ms: 0.706189
      type: 'test'
      ...
    1..4
ok 3 - reading Python marks, catches and mocks
  ---
  duration_ms: 6.794963
  type: 'suite'
  ...
# Subtest: reading Python imports, constants, helpers and UI use
    # Subtest: should list import, from-import and relative imports with local names when a module imports
    ok 1 - should list import, from-import and relative imports with local names when a module imports
      ---
      duration_ms: 0.804864
      type: 'test'
      ...
    # Subtest: should list module-level literal constants when a module assigns them once
    ok 2 - should list module-level literal constants when a module assigns them once
      ---
      duration_ms: 0.416497
      type: 'test'
      ...
    # Subtest: should list Playwright actions and fixtures and helper functions when a Python test drives a page
    ok 3 - should list Playwright actions and fixtures and helper functions when a Python test drives a page
      ---
      duration_ms: 0.408984
      type: 'test'
      ...
    # Subtest: should read no helper and no test when a def line has no name and parameter list
    ok 4 - should read no helper and no test when a def line has no name and parameter list
      ---
      duration_ms: 0.182428
      type: 'test'
      ...
    # Subtest: should mark a test HTTP only when it calls requests or httpx and has no page
    ok 5 - should mark a test HTTP only when it calls requests or httpx and ha
... [cut: the output was 23330 chars; the first and last 4000 are kept] ...
y
    ok 3 - should report only Skip when a todo test has no body
      ---
      duration_ms: 0.227486
      type: 'test'
      ...
    1..3
ok 17 - a test with no assert
  ---
  duration_ms: 9.844915
  type: 'suite'
  ...
# Subtest: one level of alias and helper
    # Subtest: should follow a local alias and a helper that holds the assert when the value is still a test-local constant
    ok 1 - should follow a local alias and a helper that holds the assert when the value is still a test-local constant
      ---
      duration_ms: 0.643817
      type: 'test'
      ...
    # Subtest: should report nothing when the helper gets a value from the code and counts as the test assert
    ok 2 - should report nothing when the helper gets a value from the code and counts as the test assert
      ---
      duration_ms: 7.406584
      type: 'test'
      ...
    # Subtest: should stop after one level when an alias points at an alias or a helper calls a helper
    ok 3 - should stop after one level when an alias points at an alias or a helper calls a helper
      ---
      duration_ms: 1.408892
      type: 'test'
      ...
    # Subtest: should follow only the named params of a helper and read a missing argument as no value when a call leaves it out
    ok 4 - should follow only the named params of a helper and read a missing argument as no value when a call leaves it out
      ---
      duration_ms: 0.465023
      type: 'test'
      ...
    1..4
ok 18 - one level of alias and helper
  ---
  duration_ms: 10.136443
  type: 'suite'
  ...
# Subtest: only added or edited tests
    # Subtest: should check only the tests whose lines changed when a set of changed lines is given
    ok 1 - should check only the tests whose lines changed when a set of changed lines is given
      ---
      duration_ms: 0.478355
      type: 'test'
      ...
    # Subtest: should check every test when changed is null
    ok 2 - should check every test when changed is null
      ---
      duration_ms: 0.996197
      type: 'test'
      ...
    # Subtest: should report nothing when no line changed and report a mark when only its describe line changed
    ok 3 - should report nothing when no line changed and report a mark when only its describe line changed
      ---
      duration_ms: 1.057857
      type: 'test'
      ...
    # Subtest: should check a test when only its first or its last line changed
    ok 4 - should check a test when only its first or its last line changed
      ---
      duration_ms: 0.398445
      type: 'test'
      ...
    # Subtest: should give no findings when there is no parsed file
    ok 5 - should give no findings when there is no parsed file
      ---
      duration_ms: 0.08122
      type: 'test'
      ...
    1..5
ok 19 - only added or edited tests
  ---
  duration_ms: 7.2858
  type: 'suite'
  ...
# Subtest: the allow tag on a check
    # Subtest: should drop the finding when a valid tag names the check
    ok 1 - should drop the finding when a valid tag names the check
      ---
      duration_ms: 0.707342
      type: 'test'
      ...
    # Subtest: should keep the finding and add AllowId when the tag id is not valid
    ok 2 - should keep the finding and add AllowId when the tag id is not valid
      ---
      duration_ms: 0.442114
      type: 'test'
      ...
    # Subtest: should check the changed test and skip the bad tag when the tag line did not change
    ok 3 - should check the changed test and skip the bad tag when the tag line did not change
      ---
      duration_ms: 0.283046
      type: 'test'
      ...
    # Subtest: should sort a bad tag before the finding when both sit on one line
    ok 4 - should sort a bad tag before the finding when both sit on one line
      ---
      duration_ms: 20.534917
      type: 'test'
      ...
    1..4
ok 20 - the allow tag on a check
  ---
  duration_ms: 24.29217
  type: 'suite'
  ...
1..20
# tests 80
# suites 20
# pass 80
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 460.364235
```

## Trivial
<!-- verify: written by verify.mjs; sha256:e2c2bf075e77c411 -->
env: cloud (local shell)
run: node --test skills/test-quality/static.test.mjs skills/test-quality/parse.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Trivial
```
TAP version 13
# Subtest: finding test blocks in a JS file
    # Subtest: should give each test its name, first line and last line when a file has test, it and specify calls
    ok 1 - should give each test its name, first line and last line when a file has test, it and specify calls
      ---
      duration_ms: 8.396114
      type: 'test'
      ...
    # Subtest: should keep the describe names of a test when tests sit in nested describe blocks
    ok 2 - should keep the describe names of a test when tests sit in nested describe blocks
      ---
      duration_ms: 2.161778
      type: 'test'
      ...
    # Subtest: should read Playwright test.describe and skip a test.step call when a spec uses both
    ok 3 - should read Playwright test.describe and skip a test.step call when a spec uses both
      ---
      duration_ms: 1.024907
      type: 'test'
      ...
    # Subtest: should give no test when the test word is a method, a string or a comment
    ok 4 - should give no test when the test word is a method, a string or a comment
      ---
      duration_ms: 0.820935
      type: 'test'
      ...
    # Subtest: should give an error and no tests when the language is not JS or Python
    ok 5 - should give an error and no tests when the language is not JS or Python
      ---
      duration_ms: 7.04737
      type: 'test'
      ...
    # Subtest: should read the same tests when the language is ts, tsx, jsx, mjs or cjs
    ok 6 - should read the same tests when the language is ts, tsx, jsx, mjs or cjs
      ---
      duration_ms: 0.704469
      type: 'test'
      ...
    1..6
ok 1 - finding test blocks in a JS file
  ---
  duration_ms: 21.492965
  type: 'suite'
  ...
# Subtest: reading asserts
    # Subtest: should list expect, assert and node:assert calls with their actual and expected text when a test asserts
    ok 1 - should list expect, assert and node:assert calls with their actual and expected text when a test asserts
      ---
      duration_ms: 0.709375
      type: 'test'
      ...
    # Subtest: should read chai expect and should chains when a test uses chai
    ok 2 - should read chai expect and should chains when a test uses chai
      ---
      duration_ms: 0.477259
      type: 'test'
      ...
    # Subtest: should take a string or number literal as the actual side when a chai should chain starts on one
    ok 3 - should take a string or number literal as the actual side when a chai should chain starts on one
      ---
      duration_ms: 0.367058
      type: 'test'
      ...
    # Subtest: should list no assert when a test only calls code or has a bare expect with no matcher
    ok 4 - should list no assert when a test only calls code or has a bare expect with no matcher
      ---
      duration_ms: 4.428887
      type: 'test'
      ...
    # Subtest: should not count an assert word inside a string, a comment or a template text when a test has none
    ok 5 - should not count an assert word inside a string, a comment or a template text when a test has none
      ---
      duration_ms: 0.33054
      type: 'test'
      ...
    1..5
ok 2 - reading asserts
  ---
  duration_ms: 6.577737
  type: 'suite'
  ...
# Subtest: reading UI actions and fixtures
    # Subtest: should list Playwright actions and the page fixture when a test drives a page
    ok 1 - should list Playwright actions and the page fixture when a test drives a page
      ---
      duration_ms: 1.282307
      type: 'test'
      ...
    # Subtest: should list Cypress actions and the cy fixture when a test uses cy
    ok 2 - should list Cypress actions and the cy fixture when a test uses cy
      ---
      duration_ms: 0.271691
      type: 'test'
      ...
    # Subtest: should mark a test as HTTP only when it uses request or fetch and no page
    ok 3 - should mark a test as HTTP only when it uses request or fetch and no page
      ---
      duration_ms: 0.307153
      type: 'test'
      ...
    # Subtest: should not mark a test as HTTP only when it uses request
... [cut: the output was 18910 chars; the first and last 4000 are kept] ...
ody
    ok 3 - should report only Skip when a todo test has no body
      ---
      duration_ms: 0.19071
      type: 'test'
      ...
    1..3
ok 13 - a test with no assert
  ---
  duration_ms: 1.787259
  type: 'suite'
  ...
# Subtest: one level of alias and helper
    # Subtest: should follow a local alias and a helper that holds the assert when the value is still a test-local constant
    ok 1 - should follow a local alias and a helper that holds the assert when the value is still a test-local constant
      ---
      duration_ms: 0.671575
      type: 'test'
      ...
    # Subtest: should report nothing when the helper gets a value from the code and counts as the test assert
    ok 2 - should report nothing when the helper gets a value from the code and counts as the test assert
      ---
      duration_ms: 1.391923
      type: 'test'
      ...
    # Subtest: should stop after one level when an alias points at an alias or a helper calls a helper
    ok 3 - should stop after one level when an alias points at an alias or a helper calls a helper
      ---
      duration_ms: 1.223469
      type: 'test'
      ...
    # Subtest: should follow only the named params of a helper and read a missing argument as no value when a call leaves it out
    ok 4 - should follow only the named params of a helper and read a missing argument as no value when a call leaves it out
      ---
      duration_ms: 0.390696
      type: 'test'
      ...
    1..4
ok 14 - one level of alias and helper
  ---
  duration_ms: 3.826933
  type: 'suite'
  ...
# Subtest: only added or edited tests
    # Subtest: should check only the tests whose lines changed when a set of changed lines is given
    ok 1 - should check only the tests whose lines changed when a set of changed lines is given
      ---
      duration_ms: 0.37006
      type: 'test'
      ...
    # Subtest: should check every test when changed is null
    ok 2 - should check every test when changed is null
      ---
      duration_ms: 5.251782
      type: 'test'
      ...
    # Subtest: should report nothing when no line changed and report a mark when only its describe line changed
    ok 3 - should report nothing when no line changed and report a mark when only its describe line changed
      ---
      duration_ms: 0.46319
      type: 'test'
      ...
    # Subtest: should check a test when only its first or its last line changed
    ok 4 - should check a test when only its first or its last line changed
      ---
      duration_ms: 0.386135
      type: 'test'
      ...
    # Subtest: should give no findings when there is no parsed file
    ok 5 - should give no findings when there is no parsed file
      ---
      duration_ms: 0.079578
      type: 'test'
      ...
    1..5
ok 15 - only added or edited tests
  ---
  duration_ms: 6.691859
  type: 'suite'
  ...
# Subtest: the allow tag on a check
    # Subtest: should drop the finding when a valid tag names the check
    ok 1 - should drop the finding when a valid tag names the check
      ---
      duration_ms: 0.555328
      type: 'test'
      ...
    # Subtest: should keep the finding and add AllowId when the tag id is not valid
    ok 2 - should keep the finding and add AllowId when the tag id is not valid
      ---
      duration_ms: 0.65701
      type: 'test'
      ...
    # Subtest: should check the changed test and skip the bad tag when the tag line did not change
    ok 3 - should check the changed test and skip the bad tag when the tag line did not change
      ---
      duration_ms: 4.201976
      type: 'test'
      ...
    # Subtest: should sort a bad tag before the finding when both sit on one line
    ok 4 - should sort a bad tag before the finding when both sit on one line
      ---
      duration_ms: 7.971451
      type: 'test'
      ...
    1..4
ok 16 - the allow tag on a check
  ---
  duration_ms: 13.549478
  type: 'suite'
  ...
1..16
# tests 65
# suites 16
# pass 65
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 344.978563
```

## Skip
<!-- verify: written by verify.mjs; sha256:976827e2e9a47cfb -->
env: cloud (local shell)
run: node --test skills/test-quality/static.cheats.test.mjs skills/test-quality/parse.test.mjs skills/test-quality/parse.py.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Skip
```
TAP version 13
# Subtest: finding pytest tests
    # Subtest: should give each test function and test method its name, line and end when a module has them
    ok 1 - should give each test function and test method its name, line and end when a module has them
      ---
      duration_ms: 5.674307
      type: 'test'
      ...
    # Subtest: should keep reading when strings hold quotes, hashes and triple quotes over lines
    ok 2 - should keep reading when strings hold quotes, hashes and triple quotes over lines
      ---
      duration_ms: 0.952123
      type: 'test'
      ...
    # Subtest: should give a line error and the tests read so far when a triple quote never closes
    ok 3 - should give a line error and the tests read so far when a triple quote never closes
      ---
      duration_ms: 0.405269
      type: 'test'
      ...
    1..3
ok 1 - finding pytest tests
  ---
  duration_ms: 7.864794
  type: 'suite'
  ...
# Subtest: reading Python asserts
    # Subtest: should split an assert into actual and expected when it compares and read unittest and pytest asserts
    ok 1 - should split an assert into actual and expected when it compares and read unittest and pytest asserts
      ---
      duration_ms: 0.61164
      type: 'test'
      ...
    # Subtest: should list no assert when a test only calls code
    ok 2 - should list no assert when a test only calls code
      ---
      duration_ms: 1.809097
      type: 'test'
      ...
    1..2
ok 2 - reading Python asserts
  ---
  duration_ms: 2.624678
  type: 'suite'
  ...
# Subtest: reading Python marks, catches and mocks
    # Subtest: should list skip and xfail marks from decorators, the class and the body when a test is skipped
    ok 1 - should list skip and xfail marks from decorators, the class and the body when a test is skipped
      ---
      duration_ms: 0.941721
      type: 'test'
      ...
    # Subtest: should give every test the module mark when pytestmark skips the module
    ok 2 - should give every test the module mark when pytestmark skips the module
      ---
      duration_ms: 0.418471
      type: 'test'
      ...
    # Subtest: should count asserts in try and except blocks when a test catches
    ok 3 - should count asserts in try and except blocks when a test catches
      ---
      duration_ms: 13.32443
      type: 'test'
      ...
    # Subtest: should list patch, mocker and monkeypatch targets when a test mocks modules
    ok 4 - should list patch, mocker and monkeypatch targets when a test mocks modules
      ---
      duration_ms: 0.679623
      type: 'test'
      ...
    1..4
ok 3 - reading Python marks, catches and mocks
  ---
  duration_ms: 15.694887
  type: 'suite'
  ...
# Subtest: reading Python imports, constants, helpers and UI use
    # Subtest: should list import, from-import and relative imports with local names when a module imports
    ok 1 - should list import, from-import and relative imports with local names when a module imports
      ---
      duration_ms: 0.43085
      type: 'test'
      ...
    # Subtest: should list module-level literal constants when a module assigns them once
    ok 2 - should list module-level literal constants when a module assigns them once
      ---
      duration_ms: 0.303445
      type: 'test'
      ...
    # Subtest: should list Playwright actions and fixtures and helper functions when a Python test drives a page
    ok 3 - should list Playwright actions and fixtures and helper functions when a Python test drives a page
      ---
      duration_ms: 0.438653
      type: 'test'
      ...
    # Subtest: should read no helper and no test when a def line has no name and parameter list
    ok 4 - should read no helper and no test when a def line has no name and parameter list
      ---
      duration_ms: 0.182344
      type: 'test'
      ...
    # Subtest: should mark a test HTTP only when it calls requests or httpx and has no page
    ok 5 - should mark a test HTTP only when it calls requests or httpx and has n
... [cut: the output was 17154 chars; the first and last 4000 are kept] ...
oses that never opened
      ---
      duration_ms: 0.14929
      type: 'test'
      ...
    # Subtest: should give comments with their lines when tokenize reads a file
    ok 4 - should give comments with their lines when tokenize reads a file
      ---
      duration_ms: 0.143202
      type: 'test'
      ...
    # Subtest: should give no tokens and no comments when tokenize gets no text
    ok 5 - should give no tokens and no comments when tokenize gets no text
      ---
      duration_ms: 0.076709
      type: 'test'
      ...
    1..5
ok 12 - reading tricky JS text
  ---
  duration_ms: 1.714046
  type: 'suite'
  ...
# Subtest: a skipped, focused or todo test
    # Subtest: should report Skip on the mark line when a JS test has any mark
    ok 1 - should report Skip on the mark line when a JS test has any mark
      ---
      duration_ms: 8.918485
      type: 'test'
      ...
    # Subtest: should report Skip when a pytest test has a skip or xfail mark, a pytest.skip call or a module mark
    ok 2 - should report Skip when a pytest test has a skip or xfail mark, a pytest.skip call or a module mark
      ---
      duration_ms: 5.468858
      type: 'test'
      ...
    # Subtest: should report nothing when a test has no mark or its option turns the mark off
    ok 3 - should report nothing when a test has no mark or its option turns the mark off
      ---
      duration_ms: 3.861257
      type: 'test'
      ...
    # Subtest: should report a describe mark once per mark line when many tests share it
    ok 4 - should report a describe mark once per mark line when many tests share it
      ---
      duration_ms: 0.752359
      type: 'test'
      ...
    1..4
ok 13 - a skipped, focused or todo test
  ---
  duration_ms: 19.9793
  type: 'suite'
  ...
# Subtest: an assert that a catch swallows
    # Subtest: should report Swallow when the only assert sits in a catch the try never forces
    ok 1 - should report Swallow when the only assert sits in a catch the try never forces
      ---
      duration_ms: 2.941169
      type: 'test'
      ...
    # Subtest: should report Swallow when a try holds the assert and the catch does not rethrow
    ok 2 - should report Swallow when a try holds the assert and the catch does not rethrow
      ---
      duration_ms: 1.090548
      type: 'test'
      ...
    # Subtest: should report nothing when the test uses throws, fails in the try or rethrows
    ok 3 - should report nothing when the test uses throws, fails in the try or rethrows
      ---
      duration_ms: 0.968984
      type: 'test'
      ...
    # Subtest: should report nothing when expect.assertions guards the catch or the try has only a finally
    ok 4 - should report nothing when expect.assertions guards the catch or the try has only a finally
      ---
      duration_ms: 12.605434
      type: 'test'
      ...
    1..4
ok 14 - an assert that a catch swallows
  ---
  duration_ms: 17.99186
  type: 'suite'
  ...
# Subtest: a mock of the module under test
    # Subtest: should report SelfMock when the test mocks or spies on the module its name points at
    ok 1 - should report SelfMock when the test mocks or spies on the module its name points at
      ---
      duration_ms: 5.080163
      type: 'test'
      ...
    # Subtest: should report nothing when the test mocks a dependency of the module under test
    ok 2 - should report nothing when the test mocks a dependency of the module under test
      ---
      duration_ms: 1.236226
      type: 'test'
      ...
    # Subtest: should treat every relative import as the subject when no import matches the test file name
    ok 3 - should treat every relative import as the subject when no import matches the test file name
      ---
      duration_ms: 0.552053
      type: 'test'
      ...
    1..3
ok 15 - a mock of the module under test
  ---
  duration_ms: 7.106261
  type: 'suite'
  ...
1..15
# tests 58
# suites 15
# pass 58
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 304.398967
```

## Swallow
<!-- verify: written by verify.mjs; sha256:cdb06696623cc049 -->
env: cloud (local shell)
run: node --test skills/test-quality/static.cheats.test.mjs skills/test-quality/parse.test.mjs skills/test-quality/parse.py.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Swallow
```
TAP version 13
# Subtest: finding pytest tests
    # Subtest: should give each test function and test method its name, line and end when a module has them
    ok 1 - should give each test function and test method its name, line and end when a module has them
      ---
      duration_ms: 13.845625
      type: 'test'
      ...
    # Subtest: should keep reading when strings hold quotes, hashes and triple quotes over lines
    ok 2 - should keep reading when strings hold quotes, hashes and triple quotes over lines
      ---
      duration_ms: 0.962399
      type: 'test'
      ...
    # Subtest: should give a line error and the tests read so far when a triple quote never closes
    ok 3 - should give a line error and the tests read so far when a triple quote never closes
      ---
      duration_ms: 0.378852
      type: 'test'
      ...
    1..3
ok 1 - finding pytest tests
  ---
  duration_ms: 16.055622
  type: 'suite'
  ...
# Subtest: reading Python asserts
    # Subtest: should split an assert into actual and expected when it compares and read unittest and pytest asserts
    ok 1 - should split an assert into actual and expected when it compares and read unittest and pytest asserts
      ---
      duration_ms: 0.580764
      type: 'test'
      ...
    # Subtest: should list no assert when a test only calls code
    ok 2 - should list no assert when a test only calls code
      ---
      duration_ms: 4.865829
      type: 'test'
      ...
    1..2
ok 2 - reading Python asserts
  ---
  duration_ms: 5.662032
  type: 'suite'
  ...
# Subtest: reading Python marks, catches and mocks
    # Subtest: should list skip and xfail marks from decorators, the class and the body when a test is skipped
    ok 1 - should list skip and xfail marks from decorators, the class and the body when a test is skipped
      ---
      duration_ms: 0.910079
      type: 'test'
      ...
    # Subtest: should give every test the module mark when pytestmark skips the module
    ok 2 - should give every test the module mark when pytestmark skips the module
      ---
      duration_ms: 0.394977
      type: 'test'
      ...
    # Subtest: should count asserts in try and except blocks when a test catches
    ok 3 - should count asserts in try and except blocks when a test catches
      ---
      duration_ms: 7.765628
      type: 'test'
      ...
    # Subtest: should list patch, mocker and monkeypatch targets when a test mocks modules
    ok 4 - should list patch, mocker and monkeypatch targets when a test mocks modules
      ---
      duration_ms: 0.569053
      type: 'test'
      ...
    1..4
ok 3 - reading Python marks, catches and mocks
  ---
  duration_ms: 10.023544
  type: 'suite'
  ...
# Subtest: reading Python imports, constants, helpers and UI use
    # Subtest: should list import, from-import and relative imports with local names when a module imports
    ok 1 - should list import, from-import and relative imports with local names when a module imports
      ---
      duration_ms: 0.385722
      type: 'test'
      ...
    # Subtest: should list module-level literal constants when a module assigns them once
    ok 2 - should list module-level literal constants when a module assigns them once
      ---
      duration_ms: 0.289637
      type: 'test'
      ...
    # Subtest: should list Playwright actions and fixtures and helper functions when a Python test drives a page
    ok 3 - should list Playwright actions and fixtures and helper functions when a Python test drives a page
      ---
      duration_ms: 0.404371
      type: 'test'
      ...
    # Subtest: should read no helper and no test when a def line has no name and parameter list
    ok 4 - should read no helper and no test when a def line has no name and parameter list
      ---
      duration_ms: 0.232295
      type: 'test'
      ...
    # Subtest: should mark a test HTTP only when it calls requests or httpx and has no page
    ok 5 - should mark a test HTTP only when it calls requests or httpx and h
... [cut: the output was 17162 chars; the first and last 4000 are kept] ...
ses that never opened
      ---
      duration_ms: 0.122242
      type: 'test'
      ...
    # Subtest: should give comments with their lines when tokenize reads a file
    ok 4 - should give comments with their lines when tokenize reads a file
      ---
      duration_ms: 0.176316
      type: 'test'
      ...
    # Subtest: should give no tokens and no comments when tokenize gets no text
    ok 5 - should give no tokens and no comments when tokenize gets no text
      ---
      duration_ms: 0.073487
      type: 'test'
      ...
    1..5
ok 12 - reading tricky JS text
  ---
  duration_ms: 1.493199
  type: 'suite'
  ...
# Subtest: a skipped, focused or todo test
    # Subtest: should report Skip on the mark line when a JS test has any mark
    ok 1 - should report Skip on the mark line when a JS test has any mark
      ---
      duration_ms: 12.546045
      type: 'test'
      ...
    # Subtest: should report Skip when a pytest test has a skip or xfail mark, a pytest.skip call or a module mark
    ok 2 - should report Skip when a pytest test has a skip or xfail mark, a pytest.skip call or a module mark
      ---
      duration_ms: 5.025771
      type: 'test'
      ...
    # Subtest: should report nothing when a test has no mark or its option turns the mark off
    ok 3 - should report nothing when a test has no mark or its option turns the mark off
      ---
      duration_ms: 0.411052
      type: 'test'
      ...
    # Subtest: should report a describe mark once per mark line when many tests share it
    ok 4 - should report a describe mark once per mark line when many tests share it
      ---
      duration_ms: 0.426542
      type: 'test'
      ...
    1..4
ok 13 - a skipped, focused or todo test
  ---
  duration_ms: 19.40409
  type: 'suite'
  ...
# Subtest: an assert that a catch swallows
    # Subtest: should report Swallow when the only assert sits in a catch the try never forces
    ok 1 - should report Swallow when the only assert sits in a catch the try never forces
      ---
      duration_ms: 1.167736
      type: 'test'
      ...
    # Subtest: should report Swallow when a try holds the assert and the catch does not rethrow
    ok 2 - should report Swallow when a try holds the assert and the catch does not rethrow
      ---
      duration_ms: 0.625675
      type: 'test'
      ...
    # Subtest: should report nothing when the test uses throws, fails in the try or rethrows
    ok 3 - should report nothing when the test uses throws, fails in the try or rethrows
      ---
      duration_ms: 0.707635
      type: 'test'
      ...
    # Subtest: should report nothing when expect.assertions guards the catch or the try has only a finally
    ok 4 - should report nothing when expect.assertions guards the catch or the try has only a finally
      ---
      duration_ms: 0.463566
      type: 'test'
      ...
    1..4
ok 14 - an assert that a catch swallows
  ---
  duration_ms: 3.20598
  type: 'suite'
  ...
# Subtest: a mock of the module under test
    # Subtest: should report SelfMock when the test mocks or spies on the module its name points at
    ok 1 - should report SelfMock when the test mocks or spies on the module its name points at
      ---
      duration_ms: 3.026663
      type: 'test'
      ...
    # Subtest: should report nothing when the test mocks a dependency of the module under test
    ok 2 - should report nothing when the test mocks a dependency of the module under test
      ---
      duration_ms: 1.036115
      type: 'test'
      ...
    # Subtest: should treat every relative import as the subject when no import matches the test file name
    ok 3 - should treat every relative import as the subject when no import matches the test file name
      ---
      duration_ms: 1.162037
      type: 'test'
      ...
    1..3
ok 15 - a mock of the module under test
  ---
  duration_ms: 5.534141
  type: 'suite'
  ...
1..15
# tests 58
# suites 15
# pass 58
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 238.461265
```

## SelfMock
<!-- verify: written by verify.mjs; sha256:f79a991f1582d913 -->
env: cloud (local shell)
run: node --test skills/test-quality/static.cheats.test.mjs skills/test-quality/parse.test.mjs skills/test-quality/parse.py.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with SelfMock
```
TAP version 13
# Subtest: finding pytest tests
    # Subtest: should give each test function and test method its name, line and end when a module has them
    ok 1 - should give each test function and test method its name, line and end when a module has them
      ---
      duration_ms: 9.504342
      type: 'test'
      ...
    # Subtest: should keep reading when strings hold quotes, hashes and triple quotes over lines
    ok 2 - should keep reading when strings hold quotes, hashes and triple quotes over lines
      ---
      duration_ms: 1.666045
      type: 'test'
      ...
    # Subtest: should give a line error and the tests read so far when a triple quote never closes
    ok 3 - should give a line error and the tests read so far when a triple quote never closes
      ---
      duration_ms: 0.365937
      type: 'test'
      ...
    1..3
ok 1 - finding pytest tests
  ---
  duration_ms: 12.353895
  type: 'suite'
  ...
# Subtest: reading Python asserts
    # Subtest: should split an assert into actual and expected when it compares and read unittest and pytest asserts
    ok 1 - should split an assert into actual and expected when it compares and read unittest and pytest asserts
      ---
      duration_ms: 0.619086
      type: 'test'
      ...
    # Subtest: should list no assert when a test only calls code
    ok 2 - should list no assert when a test only calls code
      ---
      duration_ms: 1.873485
      type: 'test'
      ...
    1..2
ok 2 - reading Python asserts
  ---
  duration_ms: 2.696869
  type: 'suite'
  ...
# Subtest: reading Python marks, catches and mocks
    # Subtest: should list skip and xfail marks from decorators, the class and the body when a test is skipped
    ok 1 - should list skip and xfail marks from decorators, the class and the body when a test is skipped
      ---
      duration_ms: 0.985367
      type: 'test'
      ...
    # Subtest: should give every test the module mark when pytestmark skips the module
    ok 2 - should give every test the module mark when pytestmark skips the module
      ---
      duration_ms: 4.700116
      type: 'test'
      ...
    # Subtest: should count asserts in try and except blocks when a test catches
    ok 3 - should count asserts in try and except blocks when a test catches
      ---
      duration_ms: 0.697343
      type: 'test'
      ...
    # Subtest: should list patch, mocker and monkeypatch targets when a test mocks modules
    ok 4 - should list patch, mocker and monkeypatch targets when a test mocks modules
      ---
      duration_ms: 0.642139
      type: 'test'
      ...
    1..4
ok 3 - reading Python marks, catches and mocks
  ---
  duration_ms: 7.363421
  type: 'suite'
  ...
# Subtest: reading Python imports, constants, helpers and UI use
    # Subtest: should list import, from-import and relative imports with local names when a module imports
    ok 1 - should list import, from-import and relative imports with local names when a module imports
      ---
      duration_ms: 0.449189
      type: 'test'
      ...
    # Subtest: should list module-level literal constants when a module assigns them once
    ok 2 - should list module-level literal constants when a module assigns them once
      ---
      duration_ms: 0.305737
      type: 'test'
      ...
    # Subtest: should list Playwright actions and fixtures and helper functions when a Python test drives a page
    ok 3 - should list Playwright actions and fixtures and helper functions when a Python test drives a page
      ---
      duration_ms: 0.394842
      type: 'test'
      ...
    # Subtest: should read no helper and no test when a def line has no name and parameter list
    ok 4 - should read no helper and no test when a def line has no name and parameter list
      ---
      duration_ms: 0.196981
      type: 'test'
      ...
    # Subtest: should mark a test HTTP only when it calls requests or httpx and has no page
    ok 5 - should mark a test HTTP only when it calls requests or httpx and has
... [cut: the output was 17167 chars; the first and last 4000 are kept] ...
 that never opened
      ---
      duration_ms: 0.108255
      type: 'test'
      ...
    # Subtest: should give comments with their lines when tokenize reads a file
    ok 4 - should give comments with their lines when tokenize reads a file
      ---
      duration_ms: 0.160704
      type: 'test'
      ...
    # Subtest: should give no tokens and no comments when tokenize gets no text
    ok 5 - should give no tokens and no comments when tokenize gets no text
      ---
      duration_ms: 0.078889
      type: 'test'
      ...
    1..5
ok 12 - reading tricky JS text
  ---
  duration_ms: 5.394257
  type: 'suite'
  ...
# Subtest: a skipped, focused or todo test
    # Subtest: should report Skip on the mark line when a JS test has any mark
    ok 1 - should report Skip on the mark line when a JS test has any mark
      ---
      duration_ms: 36.684436
      type: 'test'
      ...
    # Subtest: should report Skip when a pytest test has a skip or xfail mark, a pytest.skip call or a module mark
    ok 2 - should report Skip when a pytest test has a skip or xfail mark, a pytest.skip call or a module mark
      ---
      duration_ms: 16.393264
      type: 'test'
      ...
    # Subtest: should report nothing when a test has no mark or its option turns the mark off
    ok 3 - should report nothing when a test has no mark or its option turns the mark off
      ---
      duration_ms: 0.444887
      type: 'test'
      ...
    # Subtest: should report a describe mark once per mark line when many tests share it
    ok 4 - should report a describe mark once per mark line when many tests share it
      ---
      duration_ms: 0.419533
      type: 'test'
      ...
    1..4
ok 13 - a skipped, focused or todo test
  ---
  duration_ms: 59.18627
  type: 'suite'
  ...
# Subtest: an assert that a catch swallows
    # Subtest: should report Swallow when the only assert sits in a catch the try never forces
    ok 1 - should report Swallow when the only assert sits in a catch the try never forces
      ---
      duration_ms: 1.153101
      type: 'test'
      ...
    # Subtest: should report Swallow when a try holds the assert and the catch does not rethrow
    ok 2 - should report Swallow when a try holds the assert and the catch does not rethrow
      ---
      duration_ms: 3.607626
      type: 'test'
      ...
    # Subtest: should report nothing when the test uses throws, fails in the try or rethrows
    ok 3 - should report nothing when the test uses throws, fails in the try or rethrows
      ---
      duration_ms: 0.759368
      type: 'test'
      ...
    # Subtest: should report nothing when expect.assertions guards the catch or the try has only a finally
    ok 4 - should report nothing when expect.assertions guards the catch or the try has only a finally
      ---
      duration_ms: 0.538621
      type: 'test'
      ...
    1..4
ok 14 - an assert that a catch swallows
  ---
  duration_ms: 6.318957
  type: 'suite'
  ...
# Subtest: a mock of the module under test
    # Subtest: should report SelfMock when the test mocks or spies on the module its name points at
    ok 1 - should report SelfMock when the test mocks or spies on the module its name points at
      ---
      duration_ms: 11.47375
      type: 'test'
      ...
    # Subtest: should report nothing when the test mocks a dependency of the module under test
    ok 2 - should report nothing when the test mocks a dependency of the module under test
      ---
      duration_ms: 0.732278
      type: 'test'
      ...
    # Subtest: should treat every relative import as the subject when no import matches the test file name
    ok 3 - should treat every relative import as the subject when no import matches the test file name
      ---
      duration_ms: 0.578213
      type: 'test'
      ...
    1..3
ok 15 - a mock of the module under test
  ---
  duration_ms: 13.008007
  type: 'suite'
  ...
1..15
# tests 58
# suites 15
# pass 58
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 319.623288
```

## Alias
<!-- verify: written by verify.mjs; sha256:97b9c5bcc0cf2d33 -->
env: cloud (local shell)
run: node --test skills/test-quality/static.test.mjs skills/test-quality/parse.test.mjs skills/test-quality/parse.py.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Alias
```
TAP version 13
# Subtest: finding pytest tests
    # Subtest: should give each test function and test method its name, line and end when a module has them
    ok 1 - should give each test function and test method its name, line and end when a module has them
      ---
      duration_ms: 4.713881
      type: 'test'
      ...
    # Subtest: should keep reading when strings hold quotes, hashes and triple quotes over lines
    ok 2 - should keep reading when strings hold quotes, hashes and triple quotes over lines
      ---
      duration_ms: 0.860776
      type: 'test'
      ...
    # Subtest: should give a line error and the tests read so far when a triple quote never closes
    ok 3 - should give a line error and the tests read so far when a triple quote never closes
      ---
      duration_ms: 0.306992
      type: 'test'
      ...
    1..3
ok 1 - finding pytest tests
  ---
  duration_ms: 6.721319
  type: 'suite'
  ...
# Subtest: reading Python asserts
    # Subtest: should split an assert into actual and expected when it compares and read unittest and pytest asserts
    ok 1 - should split an assert into actual and expected when it compares and read unittest and pytest asserts
      ---
      duration_ms: 0.725477
      type: 'test'
      ...
    # Subtest: should list no assert when a test only calls code
    ok 2 - should list no assert when a test only calls code
      ---
      duration_ms: 1.527003
      type: 'test'
      ...
    1..2
ok 2 - reading Python asserts
  ---
  duration_ms: 2.448247
  type: 'suite'
  ...
# Subtest: reading Python marks, catches and mocks
    # Subtest: should list skip and xfail marks from decorators, the class and the body when a test is skipped
    ok 1 - should list skip and xfail marks from decorators, the class and the body when a test is skipped
      ---
      duration_ms: 4.616047
      type: 'test'
      ...
    # Subtest: should give every test the module mark when pytestmark skips the module
    ok 2 - should give every test the module mark when pytestmark skips the module
      ---
      duration_ms: 0.415013
      type: 'test'
      ...
    # Subtest: should count asserts in try and except blocks when a test catches
    ok 3 - should count asserts in try and except blocks when a test catches
      ---
      duration_ms: 0.635975
      type: 'test'
      ...
    # Subtest: should list patch, mocker and monkeypatch targets when a test mocks modules
    ok 4 - should list patch, mocker and monkeypatch targets when a test mocks modules
      ---
      duration_ms: 0.574997
      type: 'test'
      ...
    1..4
ok 3 - reading Python marks, catches and mocks
  ---
  duration_ms: 6.518296
  type: 'suite'
  ...
# Subtest: reading Python imports, constants, helpers and UI use
    # Subtest: should list import, from-import and relative imports with local names when a module imports
    ok 1 - should list import, from-import and relative imports with local names when a module imports
      ---
      duration_ms: 0.425361
      type: 'test'
      ...
    # Subtest: should list module-level literal constants when a module assigns them once
    ok 2 - should list module-level literal constants when a module assigns them once
      ---
      duration_ms: 0.289044
      type: 'test'
      ...
    # Subtest: should list Playwright actions and fixtures and helper functions when a Python test drives a page
    ok 3 - should list Playwright actions and fixtures and helper functions when a Python test drives a page
      ---
      duration_ms: 0.34108
      type: 'test'
      ...
    # Subtest: should read no helper and no test when a def line has no name and parameter list
    ok 4 - should read no helper and no test when a def line has no name and parameter list
      ---
      duration_ms: 0.142859
      type: 'test'
      ...
    # Subtest: should mark a test HTTP only when it calls requests or httpx and has no page
    ok 5 - should mark a test HTTP only when it calls requests or httpx and has n
... [cut: the output was 23328 chars; the first and last 4000 are kept] ...

    ok 3 - should report only Skip when a todo test has no body
      ---
      duration_ms: 0.199196
      type: 'test'
      ...
    1..3
ok 17 - a test with no assert
  ---
  duration_ms: 1.758632
  type: 'suite'
  ...
# Subtest: one level of alias and helper
    # Subtest: should follow a local alias and a helper that holds the assert when the value is still a test-local constant
    ok 1 - should follow a local alias and a helper that holds the assert when the value is still a test-local constant
      ---
      duration_ms: 0.640019
      type: 'test'
      ...
    # Subtest: should report nothing when the helper gets a value from the code and counts as the test assert
    ok 2 - should report nothing when the helper gets a value from the code and counts as the test assert
      ---
      duration_ms: 0.618079
      type: 'test'
      ...
    # Subtest: should stop after one level when an alias points at an alias or a helper calls a helper
    ok 3 - should stop after one level when an alias points at an alias or a helper calls a helper
      ---
      duration_ms: 2.072785
      type: 'test'
      ...
    # Subtest: should follow only the named params of a helper and read a missing argument as no value when a call leaves it out
    ok 4 - should follow only the named params of a helper and read a missing argument as no value when a call leaves it out
      ---
      duration_ms: 0.422856
      type: 'test'
      ...
    1..4
ok 18 - one level of alias and helper
  ---
  duration_ms: 3.906089
  type: 'suite'
  ...
# Subtest: only added or edited tests
    # Subtest: should check only the tests whose lines changed when a set of changed lines is given
    ok 1 - should check only the tests whose lines changed when a set of changed lines is given
      ---
      duration_ms: 0.375453
      type: 'test'
      ...
    # Subtest: should check every test when changed is null
    ok 2 - should check every test when changed is null
      ---
      duration_ms: 0.910437
      type: 'test'
      ...
    # Subtest: should report nothing when no line changed and report a mark when only its describe line changed
    ok 3 - should report nothing when no line changed and report a mark when only its describe line changed
      ---
      duration_ms: 0.933286
      type: 'test'
      ...
    # Subtest: should check a test when only its first or its last line changed
    ok 4 - should check a test when only its first or its last line changed
      ---
      duration_ms: 0.422191
      type: 'test'
      ...
    # Subtest: should give no findings when there is no parsed file
    ok 5 - should give no findings when there is no parsed file
      ---
      duration_ms: 0.10082
      type: 'test'
      ...
    1..5
ok 19 - only added or edited tests
  ---
  duration_ms: 2.938479
  type: 'suite'
  ...
# Subtest: the allow tag on a check
    # Subtest: should drop the finding when a valid tag names the check
    ok 1 - should drop the finding when a valid tag names the check
      ---
      duration_ms: 0.610355
      type: 'test'
      ...
    # Subtest: should keep the finding and add AllowId when the tag id is not valid
    ok 2 - should keep the finding and add AllowId when the tag id is not valid
      ---
      duration_ms: 0.28758
      type: 'test'
      ...
    # Subtest: should check the changed test and skip the bad tag when the tag line did not change
    ok 3 - should check the changed test and skip the bad tag when the tag line did not change
      ---
      duration_ms: 3.710058
      type: 'test'
      ...
    # Subtest: should sort a bad tag before the finding when both sit on one line
    ok 4 - should sort a bad tag before the finding when both sit on one line
      ---
      duration_ms: 11.584139
      type: 'test'
      ...
    1..4
ok 20 - the allow tag on a check
  ---
  duration_ms: 16.332424
  type: 'suite'
  ...
1..20
# tests 80
# suites 20
# pass 80
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 327.259071
```

## Order
<!-- verify: written by verify.mjs; sha256:607a1b1082370a67 -->
env: cloud (local shell)
run: node --test skills/test-quality/static.ui.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Order
```
TAP version 13
# Subtest: an assert on the order of sections
    # Subtest: should report Order when a list of many element texts is compared with toEqual, directly or through a const
    ok 1 - should report Order when a list of many element texts is compared with toEqual, directly or through a const
      ---
      duration_ms: 7.422831
      type: 'test'
      ...
    # Subtest: should report Order when a test uses toHaveText of a list, a section by position, an nth-child selector or a whole-page snapshot
    ok 2 - should report Order when a test uses toHaveText of a list, a section by position, an nth-child selector or a whole-page snapshot
      ---
      duration_ms: 4.788568
      type: 'test'
      ...
    # Subtest: should report Order in Cypress and Playwright for Python when they pick or list sections
    ok 3 - should report Order in Cypress and Playwright for Python when they pick or list sections
      ---
      duration_ms: 3.581183
      type: 'test'
      ...
    # Subtest: should report Order when a section locator in a const is picked by position or a mapped list of texts is compared
    ok 4 - should report Order when a section locator in a const is picked by position or a mapped list of texts is compared
      ---
      duration_ms: 0.832912
      type: 'test'
      ...
    # Subtest: should follow the whole chain when calls and properties link the section, and stop at an index, a paren or the end of the test
    ok 5 - should follow the whole chain when calls and properties link the section, and stop at an index, a paren or the end of the test
      ---
      duration_ms: 1.284568
      type: 'test'
      ...
    # Subtest: should report Order only for the role query when a bare role query and a locator with a variable selector are picked by position
    ok 6 - should report Order only for the role query when a bare role query and a locator with a variable selector are picked by position
      ---
      duration_ms: 1.007274
      type: 'test'
      ...
    # Subtest: should report nothing when sections are found by role and name, or a list of items is picked by position
    ok 7 - should report nothing when sections are found by role and name, or a list of items is picked by position
      ---
      duration_ms: 1.199518
      type: 'test'
      ...
    # Subtest: should drop Order when a valid allow tag names a DoD item that asks for the order
    ok 8 - should drop Order when a valid allow tag names a DoD item that asks for the order
      ---
      duration_ms: 0.785668
      type: 'test'
      ...
    1..8
ok 1 - an assert on the order of sections
  ---
  duration_ms: 22.043719
  type: 'suite'
  ...
# Subtest: a UI test that checks state after an action
    # Subtest: should report UiState when a page test does no user action
    ok 1 - should report UiState when a page test does no user action
      ---
      duration_ms: 0.60307
      type: 'test'
      ...
    # Subtest: should report UiState when no assert follows the last action
    ok 2 - should report UiState when no assert follows the last action
      ---
      duration_ms: 0.645886
      type: 'test'
      ...
    # Subtest: should keep the order inside a helper when the helper asserts before or after its own action
    ok 3 - should keep the order inside a helper when the helper asserts before or after its own action
      ---
      duration_ms: 2.342553
      type: 'test'
      ...
    # Subtest: should report nothing when the test acts and then asserts state, also through a helper
    ok 4 - should report nothing when the test acts and then asserts state, also through a helper
      ---
      duration_ms: 0.593009
      type: 'test'
      ...
    # Subtest: should report nothing when a unit test or an HTTP-only test has no user action
    ok 5 - should report nothing when a unit test or an HTTP-only test has no user action
      ---
      duration_ms: 0.689813
      type: 'test'
      ...
    1..5
ok 2 - a UI test that checks state after an action
  ---
  duration_ms: 5.110256
  type: 'suite'
  ...
# Subtest: a smoke test over HTTP
    # Subtest: should report Smoke when an HTTP-only test asserts only the status
    ok 1 - should report Smoke when an HTTP-only test asserts only the status
      ---
      duration_ms: 0.489745
      type: 'test'
      ...
    # Subtest: should report Smoke when every assert of a fetch test reads the status, ok or statusCode
    ok 2 - should report Smoke when every assert of a fetch test reads the status, ok or statusCode
      ---
      duration_ms: 0.381544
      type: 'test'
      ...
    # Subtest: should report nothing when an HTTP-only test also asserts the body, a header or the html
    ok 3 - should report nothing when an HTTP-only test also asserts the body, a header or the html
      ---
      duration_ms: 0.861775
      type: 'test'
      ...
    # Subtest: should report only NoAssert when an HTTP test has no assert, and read Python requests the same way
    ok 4 - should report only NoAssert when an HTTP test has no assert, and read Python requests the same way
      ---
      duration_ms: 0.594696
      type: 'test'
      ...
    1..4
ok 3 - a smoke test over HTTP
  ---
  duration_ms: 2.49187
  type: 'suite'
  ...
1..3
# tests 17
# suites 3
# pass 17
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 126.870796
```

## Ignore
<!-- verify: written by verify.mjs; sha256:f097b27bb67acf21 -->
env: cloud (local shell)
run: node --test skills/test-quality/branch.test.mjs skills/test-quality/parse.test.mjs skills/test-quality/parse.py.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Ignore
```
TAP version 13
# Subtest: reading lcov branch records
    # Subtest: should give each file its branch records with line, block, branch and times taken when lcov has BRDA lines
    ok 1 - should give each file its branch records with line, block, branch and times taken when lcov has BRDA lines
      ---
      duration_ms: 1.973117
      type: 'test'
      ...
    # Subtest: should give no records when the text is not lcov or a BRDA line is broken
    ok 2 - should give no records when the text is not lcov or a BRDA line is broken
      ---
      duration_ms: 4.553581
      type: 'test'
      ...
    # Subtest: should skip a BRDA line when its times taken is not a number
    ok 3 - should skip a BRDA line when its times taken is not a number
      ---
      duration_ms: 0.314519
      type: 'test'
      ...
    # Subtest: should join the records and read CRLF ends and backslash paths when a file shows up twice
    ok 4 - should join the records and read CRLF ends and backslash paths when a file shows up twice
      ---
      duration_ms: 0.271989
      type: 'test'
      ...
    1..4
ok 1 - reading lcov branch records
  ---
  duration_ms: 8.143691
  type: 'suite'
  ...
# Subtest: a hostile lcov file
    # Subtest: should read 50,000 branch records of one file in under a second when the lcov is large
    ok 1 - should read 50,000 branch records of one file in under a second when the lcov is large
      ---
      duration_ms: 236.299053
      type: 'test'
      ...
    1..1
ok 2 - a hostile lcov file
  ---
  duration_ms: 236.438007
  type: 'suite'
  ...
# Subtest: uncovered branches on changed lines
    # Subtest: should list every uncovered branch on a changed line with file, line, block and branch when coverage is under the target
    ok 1 - should list every uncovered branch on a changed line with file, line, block and branch when coverage is under the target
      ---
      duration_ms: 16.803916
      type: 'test'
      ...
    # Subtest: should give 100 and no finding when every branch on the changed lines ran
    ok 2 - should give 100 and no finding when every branch on the changed lines ran
      ---
      duration_ms: 0.29688
      type: 'test'
      ...
    # Subtest: should give 100 when the changed lines hold no branch and ignore uncovered branches on other lines
    ok 3 - should give 100 when the changed lines hold no branch and ignore uncovered branches on other lines
      ---
      duration_ms: 0.189245
      type: 'test'
      ...
    1..3
ok 3 - uncovered branches on changed lines
  ---
  duration_ms: 17.568103
  type: 'suite'
  ...
# Subtest: the branch target
    # Subtest: should pass with the percent when the target is lowered to the coverage or below
    ok 1 - should pass with the percent when the target is lowered to the coverage or below
      ---
      duration_ms: 0.355471
      type: 'test'
      ...
    # Subtest: should list the uncovered branches when the coverage is under a lowered target
    ok 2 - should list the uncovered branches when the coverage is under a lowered target
      ---
      duration_ms: 0.3061
      type: 'test'
      ...
    # Subtest: should take 100 when no target is given and accept the ends 0 and 100
    ok 3 - should take 100 when no target is given and accept the ends 0 and 100
      ---
      duration_ms: 0.194021
      type: 'test'
      ...
    # Subtest: should throw and name the range when the target is not a whole number from 0 to 100
    ok 4 - should throw and name the range when the target is not a whole number from 0 to 100
      ---
      duration_ms: 0.501846
      type: 'test'
      ...
    1..4
ok 4 - the branch target
  ---
  duration_ms: 1.490173
  type: 'suite'
  ...
# Subtest: no branch data for a changed file
    # Subtest: should report NoData with the fix when a changed source file has no branch records
    ok 1 - should report NoData with the fix when a changed source file has no branch records
      ---
      duration_ms: 0.197491
      type: 'test
... [cut: the output was 21104 chars; the first and last 4000 are kept] ...
'
      ...
    # Subtest: should see a rethrow and a fail call when a catch rethrows and the try fails on purpose
    ok 2 - should see a rethrow and a fail call when a catch rethrows and the try fails on purpose
      ---
      duration_ms: 2.571407
      type: 'test'
      ...
    1..2
ok 16 - reading catch blocks
  ---
  duration_ms: 3.945244
  type: 'suite'
  ...
# Subtest: reading mocks
    # Subtest: should list file-level and in-test module mocks with their target when a file mocks modules
    ok 1 - should list file-level and in-test module mocks with their target when a file mocks modules
      ---
      duration_ms: 0.516197
      type: 'test'
      ...
    # Subtest: should name the import spec as target when a test spies on an imported namespace
    ok 2 - should name the import spec as target when a test spies on an imported namespace
      ---
      duration_ms: 0.255867
      type: 'test'
      ...
    1..2
ok 17 - reading mocks
  ---
  duration_ms: 0.865474
  type: 'suite'
  ...
# Subtest: reading imports, constants and helpers
    # Subtest: should list import specs and local names when a file uses import, require and default imports
    ok 1 - should list import specs and local names when a file uses import, require and default imports
      ---
      duration_ms: 0.336696
      type: 'test'
      ...
    # Subtest: should list top-level literal constants with their value when a file declares them
    ok 2 - should list top-level literal constants with their value when a file declares them
      ---
      duration_ms: 0.434025
      type: 'test'
      ...
    # Subtest: should list local helper functions with their asserts and actions when a file defines helpers
    ok 3 - should list local helper functions with their asserts and actions when a file defines helpers
      ---
      duration_ms: 2.588018
      type: 'test'
      ...
    # Subtest: should read no helper and no error when a function header has no parameter list
    ok 4 - should read no helper and no error when a function header has no parameter list
      ---
      duration_ms: 0.220033
      type: 'test'
      ...
    # Subtest: should give a value for a signed number and none for a signed string or name when literalValue reads them
    ok 5 - should give a value for a signed number and none for a signed string or name when literalValue reads them
      ---
      duration_ms: 0.124795
      type: 'test'
      ...
    1..5
ok 18 - reading imports, constants and helpers
  ---
  duration_ms: 3.869799
  type: 'suite'
  ...
# Subtest: reading tricky JS text
    # Subtest: should keep reading after regex literals, template nesting and JSX text when a file has them
    ok 1 - should keep reading after regex literals, template nesting and JSX text when a file has them
      ---
      duration_ms: 0.596851
      type: 'test'
      ...
    # Subtest: should give a line error and the tests read so far when a string or a bracket does not close
    ok 2 - should give a line error and the tests read so far when a string or a bracket does not close
      ---
      duration_ms: 0.31451
      type: 'test'
      ...
    # Subtest: should give an error when a bracket closes that never opened
    ok 3 - should give an error when a bracket closes that never opened
      ---
      duration_ms: 0.154355
      type: 'test'
      ...
    # Subtest: should give comments with their lines when tokenize reads a file
    ok 4 - should give comments with their lines when tokenize reads a file
      ---
      duration_ms: 0.199065
      type: 'test'
      ...
    # Subtest: should give no tokens and no comments when tokenize gets no text
    ok 5 - should give no tokens and no comments when tokenize gets no text
      ---
      duration_ms: 2.326069
      type: 'test'
      ...
    1..5
ok 19 - reading tricky JS text
  ---
  duration_ms: 3.799225
  type: 'suite'
  ...
1..19
# tests 70
# suites 19
# pass 70
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 457.350551
```

## UiState
<!-- verify: written by verify.mjs; sha256:8e72183446fc891c -->
env: cloud (local shell)
run: node --test skills/test-quality/static.ui.test.mjs skills/test-quality/parse.test.mjs skills/test-quality/parse.py.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with UiState
```
TAP version 13
# Subtest: finding pytest tests
    # Subtest: should give each test function and test method its name, line and end when a module has them
    ok 1 - should give each test function and test method its name, line and end when a module has them
      ---
      duration_ms: 28.892574
      type: 'test'
      ...
    # Subtest: should keep reading when strings hold quotes, hashes and triple quotes over lines
    ok 2 - should keep reading when strings hold quotes, hashes and triple quotes over lines
      ---
      duration_ms: 0.839406
      type: 'test'
      ...
    # Subtest: should give a line error and the tests read so far when a triple quote never closes
    ok 3 - should give a line error and the tests read so far when a triple quote never closes
      ---
      duration_ms: 0.336988
      type: 'test'
      ...
    1..3
ok 1 - finding pytest tests
  ---
  duration_ms: 30.960271
  type: 'suite'
  ...
# Subtest: reading Python asserts
    # Subtest: should split an assert into actual and expected when it compares and read unittest and pytest asserts
    ok 1 - should split an assert into actual and expected when it compares and read unittest and pytest asserts
      ---
      duration_ms: 0.614583
      type: 'test'
      ...
    # Subtest: should list no assert when a test only calls code
    ok 2 - should list no assert when a test only calls code
      ---
      duration_ms: 0.420695
      type: 'test'
      ...
    1..2
ok 2 - reading Python asserts
  ---
  duration_ms: 18.323506
  type: 'suite'
  ...
# Subtest: reading Python marks, catches and mocks
    # Subtest: should list skip and xfail marks from decorators, the class and the body when a test is skipped
    ok 1 - should list skip and xfail marks from decorators, the class and the body when a test is skipped
      ---
      duration_ms: 0.850027
      type: 'test'
      ...
    # Subtest: should give every test the module mark when pytestmark skips the module
    ok 2 - should give every test the module mark when pytestmark skips the module
      ---
      duration_ms: 0.383394
      type: 'test'
      ...
    # Subtest: should count asserts in try and except blocks when a test catches
    ok 3 - should count asserts in try and except blocks when a test catches
      ---
      duration_ms: 2.563374
      type: 'test'
      ...
    # Subtest: should list patch, mocker and monkeypatch targets when a test mocks modules
    ok 4 - should list patch, mocker and monkeypatch targets when a test mocks modules
      ---
      duration_ms: 0.67245
      type: 'test'
      ...
    1..4
ok 3 - reading Python marks, catches and mocks
  ---
  duration_ms: 4.765295
  type: 'suite'
  ...
# Subtest: reading Python imports, constants, helpers and UI use
    # Subtest: should list import, from-import and relative imports with local names when a module imports
    ok 1 - should list import, from-import and relative imports with local names when a module imports
      ---
      duration_ms: 0.42562
      type: 'test'
      ...
    # Subtest: should list module-level literal constants when a module assigns them once
    ok 2 - should list module-level literal constants when a module assigns them once
      ---
      duration_ms: 0.319884
      type: 'test'
      ...
    # Subtest: should list Playwright actions and fixtures and helper functions when a Python test drives a page
    ok 3 - should list Playwright actions and fixtures and helper functions when a Python test drives a page
      ---
      duration_ms: 0.35278
      type: 'test'
      ...
    # Subtest: should read no helper and no test when a def line has no name and parameter list
    ok 4 - should read no helper and no test when a def line has no name and parameter list
      ---
      duration_ms: 0.184289
      type: 'test'
      ...
    # Subtest: should mark a test HTTP only when it calls requests or httpx and has no page
    ok 5 - should mark a test HTTP only when it calls requests or httpx and has 
... [cut: the output was 19131 chars; the first and last 4000 are kept] ...
hen calls and properties link the section, and stop at an index, a paren or the end of the test
    ok 5 - should follow the whole chain when calls and properties link the section, and stop at an index, a paren or the end of the test
      ---
      duration_ms: 5.370056
      type: 'test'
      ...
    # Subtest: should report Order only for the role query when a bare role query and a locator with a variable selector are picked by position
    ok 6 - should report Order only for the role query when a bare role query and a locator with a variable selector are picked by position
      ---
      duration_ms: 1.220668
      type: 'test'
      ...
    # Subtest: should report nothing when sections are found by role and name, or a list of items is picked by position
    ok 7 - should report nothing when sections are found by role and name, or a list of items is picked by position
      ---
      duration_ms: 1.781532
      type: 'test'
      ...
    # Subtest: should drop Order when a valid allow tag names a DoD item that asks for the order
    ok 8 - should drop Order when a valid allow tag names a DoD item that asks for the order
      ---
      duration_ms: 2.919058
      type: 'test'
      ...
    1..8
ok 13 - an assert on the order of sections
  ---
  duration_ms: 78.8331
  type: 'suite'
  ...
# Subtest: a UI test that checks state after an action
    # Subtest: should report UiState when a page test does no user action
    ok 1 - should report UiState when a page test does no user action
      ---
      duration_ms: 0.648893
      type: 'test'
      ...
    # Subtest: should report UiState when no assert follows the last action
    ok 2 - should report UiState when no assert follows the last action
      ---
      duration_ms: 0.701955
      type: 'test'
      ...
    # Subtest: should keep the order inside a helper when the helper asserts before or after its own action
    ok 3 - should keep the order inside a helper when the helper asserts before or after its own action
      ---
      duration_ms: 4.899104
      type: 'test'
      ...
    # Subtest: should report nothing when the test acts and then asserts state, also through a helper
    ok 4 - should report nothing when the test acts and then asserts state, also through a helper
      ---
      duration_ms: 5.103901
      type: 'test'
      ...
    # Subtest: should report nothing when a unit test or an HTTP-only test has no user action
    ok 5 - should report nothing when a unit test or an HTTP-only test has no user action
      ---
      duration_ms: 0.84105
      type: 'test'
      ...
    1..5
ok 14 - a UI test that checks state after an action
  ---
  duration_ms: 12.498081
  type: 'suite'
  ...
# Subtest: a smoke test over HTTP
    # Subtest: should report Smoke when an HTTP-only test asserts only the status
    ok 1 - should report Smoke when an HTTP-only test asserts only the status
      ---
      duration_ms: 3.007438
      type: 'test'
      ...
    # Subtest: should report Smoke when every assert of a fetch test reads the status, ok or statusCode
    ok 2 - should report Smoke when every assert of a fetch test reads the status, ok or statusCode
      ---
      duration_ms: 0.456202
      type: 'test'
      ...
    # Subtest: should report nothing when an HTTP-only test also asserts the body, a header or the html
    ok 3 - should report nothing when an HTTP-only test also asserts the body, a header or the html
      ---
      duration_ms: 0.752153
      type: 'test'
      ...
    # Subtest: should report only NoAssert when an HTTP test has no assert, and read Python requests the same way
    ok 4 - should report only NoAssert when an HTTP test has no assert, and read Python requests the same way
      ---
      duration_ms: 1.524369
      type: 'test'
      ...
    1..4
ok 15 - a smoke test over HTTP
  ---
  duration_ms: 5.901737
  type: 'suite'
  ...
1..15
# tests 64
# suites 15
# pass 64
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 340.549622
```

## Smoke
<!-- verify: written by verify.mjs; sha256:7afde360ae1c8075 -->
env: cloud (local shell)
run: node --test skills/test-quality/static.ui.test.mjs skills/test-quality/parse.test.mjs skills/test-quality/parse.py.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Smoke
```
TAP version 13
# Subtest: finding pytest tests
    # Subtest: should give each test function and test method its name, line and end when a module has them
    ok 1 - should give each test function and test method its name, line and end when a module has them
      ---
      duration_ms: 9.197982
      type: 'test'
      ...
    # Subtest: should keep reading when strings hold quotes, hashes and triple quotes over lines
    ok 2 - should keep reading when strings hold quotes, hashes and triple quotes over lines
      ---
      duration_ms: 0.828983
      type: 'test'
      ...
    # Subtest: should give a line error and the tests read so far when a triple quote never closes
    ok 3 - should give a line error and the tests read so far when a triple quote never closes
      ---
      duration_ms: 0.388008
      type: 'test'
      ...
    1..3
ok 1 - finding pytest tests
  ---
  duration_ms: 13.382013
  type: 'suite'
  ...
# Subtest: reading Python asserts
    # Subtest: should split an assert into actual and expected when it compares and read unittest and pytest asserts
    ok 1 - should split an assert into actual and expected when it compares and read unittest and pytest asserts
      ---
      duration_ms: 0.606326
      type: 'test'
      ...
    # Subtest: should list no assert when a test only calls code
    ok 2 - should list no assert when a test only calls code
      ---
      duration_ms: 8.425099
      type: 'test'
      ...
    1..2
ok 2 - reading Python asserts
  ---
  duration_ms: 9.249707
  type: 'suite'
  ...
# Subtest: reading Python marks, catches and mocks
    # Subtest: should list skip and xfail marks from decorators, the class and the body when a test is skipped
    ok 1 - should list skip and xfail marks from decorators, the class and the body when a test is skipped
      ---
      duration_ms: 0.940017
      type: 'test'
      ...
    # Subtest: should give every test the module mark when pytestmark skips the module
    ok 2 - should give every test the module mark when pytestmark skips the module
      ---
      duration_ms: 0.39089
      type: 'test'
      ...
    # Subtest: should count asserts in try and except blocks when a test catches
    ok 3 - should count asserts in try and except blocks when a test catches
      ---
      duration_ms: 6.699679
      type: 'test'
      ...
    # Subtest: should list patch, mocker and monkeypatch targets when a test mocks modules
    ok 4 - should list patch, mocker and monkeypatch targets when a test mocks modules
      ---
      duration_ms: 0.701655
      type: 'test'
      ...
    1..4
ok 3 - reading Python marks, catches and mocks
  ---
  duration_ms: 9.06708
  type: 'suite'
  ...
# Subtest: reading Python imports, constants, helpers and UI use
    # Subtest: should list import, from-import and relative imports with local names when a module imports
    ok 1 - should list import, from-import and relative imports with local names when a module imports
      ---
      duration_ms: 0.477919
      type: 'test'
      ...
    # Subtest: should list module-level literal constants when a module assigns them once
    ok 2 - should list module-level literal constants when a module assigns them once
      ---
      duration_ms: 0.29968
      type: 'test'
      ...
    # Subtest: should list Playwright actions and fixtures and helper functions when a Python test drives a page
    ok 3 - should list Playwright actions and fixtures and helper functions when a Python test drives a page
      ---
      duration_ms: 0.425782
      type: 'test'
      ...
    # Subtest: should read no helper and no test when a def line has no name and parameter list
    ok 4 - should read no helper and no test when a def line has no name and parameter list
      ---
      duration_ms: 0.164282
      type: 'test'
      ...
    # Subtest: should mark a test HTTP only when it calls requests or httpx and has no page
    ok 5 - should mark a test HTTP only when it calls requests or httpx and has no
... [cut: the output was 19134 chars; the first and last 4000 are kept] ...
hen calls and properties link the section, and stop at an index, a paren or the end of the test
    ok 5 - should follow the whole chain when calls and properties link the section, and stop at an index, a paren or the end of the test
      ---
      duration_ms: 1.326607
      type: 'test'
      ...
    # Subtest: should report Order only for the role query when a bare role query and a locator with a variable selector are picked by position
    ok 6 - should report Order only for the role query when a bare role query and a locator with a variable selector are picked by position
      ---
      duration_ms: 9.2413
      type: 'test'
      ...
    # Subtest: should report nothing when sections are found by role and name, or a list of items is picked by position
    ok 7 - should report nothing when sections are found by role and name, or a list of items is picked by position
      ---
      duration_ms: 0.641975
      type: 'test'
      ...
    # Subtest: should drop Order when a valid allow tag names a DoD item that asks for the order
    ok 8 - should drop Order when a valid allow tag names a DoD item that asks for the order
      ---
      duration_ms: 0.795694
      type: 'test'
      ...
    1..8
ok 13 - an assert on the order of sections
  ---
  duration_ms: 58.504642
  type: 'suite'
  ...
# Subtest: a UI test that checks state after an action
    # Subtest: should report UiState when a page test does no user action
    ok 1 - should report UiState when a page test does no user action
      ---
      duration_ms: 0.71311
      type: 'test'
      ...
    # Subtest: should report UiState when no assert follows the last action
    ok 2 - should report UiState when no assert follows the last action
      ---
      duration_ms: 0.582501
      type: 'test'
      ...
    # Subtest: should keep the order inside a helper when the helper asserts before or after its own action
    ok 3 - should keep the order inside a helper when the helper asserts before or after its own action
      ---
      duration_ms: 9.435489
      type: 'test'
      ...
    # Subtest: should report nothing when the test acts and then asserts state, also through a helper
    ok 4 - should report nothing when the test acts and then asserts state, also through a helper
      ---
      duration_ms: 0.471541
      type: 'test'
      ...
    # Subtest: should report nothing when a unit test or an HTTP-only test has no user action
    ok 5 - should report nothing when a unit test or an HTTP-only test has no user action
      ---
      duration_ms: 0.714123
      type: 'test'
      ...
    1..5
ok 14 - a UI test that checks state after an action
  ---
  duration_ms: 12.196187
  type: 'suite'
  ...
# Subtest: a smoke test over HTTP
    # Subtest: should report Smoke when an HTTP-only test asserts only the status
    ok 1 - should report Smoke when an HTTP-only test asserts only the status
      ---
      duration_ms: 1.046566
      type: 'test'
      ...
    # Subtest: should report Smoke when every assert of a fetch test reads the status, ok or statusCode
    ok 2 - should report Smoke when every assert of a fetch test reads the status, ok or statusCode
      ---
      duration_ms: 0.391765
      type: 'test'
      ...
    # Subtest: should report nothing when an HTTP-only test also asserts the body, a header or the html
    ok 3 - should report nothing when an HTTP-only test also asserts the body, a header or the html
      ---
      duration_ms: 2.502402
      type: 'test'
      ...
    # Subtest: should report only NoAssert when an HTTP test has no assert, and read Python requests the same way
    ok 4 - should report only NoAssert when an HTTP test has no assert, and read Python requests the same way
      ---
      duration_ms: 0.651205
      type: 'test'
      ...
    1..4
ok 15 - a smoke test over HTTP
  ---
  duration_ms: 4.758124
  type: 'suite'
  ...
1..15
# tests 64
# suites 15
# pass 64
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 358.189588
```

## Fuzz
<!-- verify: written by verify.mjs; sha256:990c28c48d32c03d -->
env: cloud (local shell)
run: node --test skills/test-quality/parse.fuzz.test.mjs skills/test-quality/parse.test.mjs skills/test-quality/parse.py.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Fuzz
```
TAP version 13
# Subtest: random test source
    # Subtest: should return tests or a named error with a line when the JS input is random fragments
    ok 1 - should return tests or a named error with a line when the JS input is random fragments
      ---
      duration_ms: 154.856113
      type: 'test'
      ...
    # Subtest: should return tests or a named error with a line when the Python input is random fragments
    ok 2 - should return tests or a named error with a line when the Python input is random fragments
      ---
      duration_ms: 60.1385
      type: 'test'
      ...
    # Subtest: should give a named error when a real test file is cut or mutated
    ok 3 - should give a named error when a real test file is cut or mutated
      ---
      duration_ms: 561.770901
      type: 'test'
      ...
    # Subtest: should give well-formed findings and never throw when the static checks read random and mutated files
    ok 4 - should give well-formed findings and never throw when the static checks read random and mutated files
      ---
      duration_ms: 362.272369
      type: 'test'
      ...
    # Subtest: should not throw when the input is not text, is empty or is deeply nested
    ok 5 - should not throw when the input is not text, is empty or is deeply nested
      ---
      duration_ms: 116.817454
      type: 'test'
      ...
    1..5
ok 1 - random test source
  ---
  duration_ms: 1258.38069
  type: 'suite'
  ...
# Subtest: finding pytest tests
    # Subtest: should give each test function and test method its name, line and end when a module has them
    ok 1 - should give each test function and test method its name, line and end when a module has them
      ---
      duration_ms: 9.406902
      type: 'test'
      ...
    # Subtest: should keep reading when strings hold quotes, hashes and triple quotes over lines
    ok 2 - should keep reading when strings hold quotes, hashes and triple quotes over lines
      ---
      duration_ms: 1.096497
      type: 'test'
      ...
    # Subtest: should give a line error and the tests read so far when a triple quote never closes
    ok 3 - should give a line error and the tests read so far when a triple quote never closes
      ---
      duration_ms: 0.81439
      type: 'test'
      ...
    1..3
ok 2 - finding pytest tests
  ---
  duration_ms: 13.435493
  type: 'suite'
  ...
# Subtest: reading Python asserts
    # Subtest: should split an assert into actual and expected when it compares and read unittest and pytest asserts
    ok 1 - should split an assert into actual and expected when it compares and read unittest and pytest asserts
      ---
      duration_ms: 0.592805
      type: 'test'
      ...
    # Subtest: should list no assert when a test only calls code
    ok 2 - should list no assert when a test only calls code
      ---
      duration_ms: 0.37571
      type: 'test'
      ...
    1..2
ok 3 - reading Python asserts
  ---
  duration_ms: 2.650576
  type: 'suite'
  ...
# Subtest: reading Python marks, catches and mocks
    # Subtest: should list skip and xfail marks from decorators, the class and the body when a test is skipped
    ok 1 - should list skip and xfail marks from decorators, the class and the body when a test is skipped
      ---
      duration_ms: 1.116449
      type: 'test'
      ...
    # Subtest: should give every test the module mark when pytestmark skips the module
    ok 2 - should give every test the module mark when pytestmark skips the module
      ---
      duration_ms: 0.580063
      type: 'test'
      ...
    # Subtest: should count asserts in try and except blocks when a test catches
    ok 3 - should count asserts in try and except blocks when a test catches
      ---
      duration_ms: 2.339299
      type: 'test'
      ...
    # Subtest: should list patch, mocker and monkeypatch targets when a test mocks modules
    ok 4 - should list patch, mocker and monkeypatch targets when a test mocks modules
      ---
      duration_ms: 0.761619
      ty
... [cut: the output was 15324 chars; the first and last 4000 are kept] ...
t'
      ...
    # Subtest: should see a rethrow and a fail call when a catch rethrows and the try fails on purpose
    ok 2 - should see a rethrow and a fail call when a catch rethrows and the try fails on purpose
      ---
      duration_ms: 0.765017
      type: 'test'
      ...
    1..2
ok 10 - reading catch blocks
  ---
  duration_ms: 4.776413
  type: 'suite'
  ...
# Subtest: reading mocks
    # Subtest: should list file-level and in-test module mocks with their target when a file mocks modules
    ok 1 - should list file-level and in-test module mocks with their target when a file mocks modules
      ---
      duration_ms: 0.749052
      type: 'test'
      ...
    # Subtest: should name the import spec as target when a test spies on an imported namespace
    ok 2 - should name the import spec as target when a test spies on an imported namespace
      ---
      duration_ms: 0.40185
      type: 'test'
      ...
    1..2
ok 11 - reading mocks
  ---
  duration_ms: 1.283398
  type: 'suite'
  ...
# Subtest: reading imports, constants and helpers
    # Subtest: should list import specs and local names when a file uses import, require and default imports
    ok 1 - should list import specs and local names when a file uses import, require and default imports
      ---
      duration_ms: 0.420095
      type: 'test'
      ...
    # Subtest: should list top-level literal constants with their value when a file declares them
    ok 2 - should list top-level literal constants with their value when a file declares them
      ---
      duration_ms: 0.451187
      type: 'test'
      ...
    # Subtest: should list local helper functions with their asserts and actions when a file defines helpers
    ok 3 - should list local helper functions with their asserts and actions when a file defines helpers
      ---
      duration_ms: 1.498797
      type: 'test'
      ...
    # Subtest: should read no helper and no error when a function header has no parameter list
    ok 4 - should read no helper and no error when a function header has no parameter list
      ---
      duration_ms: 0.261562
      type: 'test'
      ...
    # Subtest: should give a value for a signed number and none for a signed string or name when literalValue reads them
    ok 5 - should give a value for a signed number and none for a signed string or name when literalValue reads them
      ---
      duration_ms: 0.20881
      type: 'test'
      ...
    1..5
ok 12 - reading imports, constants and helpers
  ---
  duration_ms: 3.035089
  type: 'suite'
  ...
# Subtest: reading tricky JS text
    # Subtest: should keep reading after regex literals, template nesting and JSX text when a file has them
    ok 1 - should keep reading after regex literals, template nesting and JSX text when a file has them
      ---
      duration_ms: 2.30806
      type: 'test'
      ...
    # Subtest: should give a line error and the tests read so far when a string or a bracket does not close
    ok 2 - should give a line error and the tests read so far when a string or a bracket does not close
      ---
      duration_ms: 0.393301
      type: 'test'
      ...
    # Subtest: should give an error when a bracket closes that never opened
    ok 3 - should give an error when a bracket closes that never opened
      ---
      duration_ms: 0.161184
      type: 'test'
      ...
    # Subtest: should give comments with their lines when tokenize reads a file
    ok 4 - should give comments with their lines when tokenize reads a file
      ---
      duration_ms: 0.264992
      type: 'test'
      ...
    # Subtest: should give no tokens and no comments when tokenize gets no text
    ok 5 - should give no tokens and no comments when tokenize gets no text
      ---
      duration_ms: 0.110289
      type: 'test'
      ...
    1..5
ok 13 - reading tricky JS text
  ---
  duration_ms: 3.445729
  type: 'suite'
  ...
1..13
# tests 52
# suites 13
# pass 52
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1445.892133
```

## Lang
<!-- verify: written by verify.mjs; sha256:85f236419cdefa78 -->
env: cloud (local shell)
run: node --test skills/test-quality/static.fixtures.test.mjs skills/test-quality/parse.corpus.test.mjs skills/test-quality/select.test.mjs skills/test-quality/cli.test.mjs skills/test-quality/parse.test.mjs skills/test-quality/parse.py.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Lang
```
TAP version 13
# Subtest: the flags
    # Subtest: should read every flag when the command line is complete
    ok 1 - should read every flag when the command line is complete
      ---
      duration_ms: 1.783757
      type: 'test'
      ...
    # Subtest: should run static, branch and blank by default and add kill when a mutation file is given
    ok 2 - should run static, branch and blank by default and add kill when a mutation file is given
      ---
      duration_ms: 6.678202
      type: 'test'
      ...
    # Subtest: should throw a usage error naming the flag when a flag is missing, unknown or bad
    ok 3 - should throw a usage error naming the flag when a flag is missing, unknown or bad
      ---
      duration_ms: 0.809102
      type: 'test'
      ...
    1..3
ok 1 - the flags
  ---
  duration_ms: 10.357787
  type: 'suite'
  ...
# Subtest: the ADRs that cover a change
    # Subtest: should match across folders for **, inside one folder for * and one character for ? when a glob is read
    ok 1 - should match across folders for **, inside one folder for * and one character for ? when a glob is read
      ---
      duration_ms: 0.814409
      type: 'test'
      ...
    # Subtest: should pick an ADR when its front-matter touches match a changed file
    ok 2 - should pick an ADR when its front-matter touches match a changed file
      ---
      duration_ms: 197.153817
      type: 'test'
      ...
    # Subtest: should give no ADR when the repo has no docs/adr folder
    ok 3 - should give no ADR when the repo has no docs/adr folder
      ---
      duration_ms: 180.004306
      type: 'test'
      ...
    # Subtest: should leave out an ADR when its front matter has no touches list
    ok 4 - should leave out an ADR when its front matter has no touches list
      ---
      duration_ms: 157.666166
      type: 'test'
      ...
    1..4
ok 2 - the ADRs that cover a change
  ---
  duration_ms: 536.171924
  type: 'suite'
  ...
# Subtest: the constants of imported sources
    # Subtest: should read the literal constants when a test imports relative JS modules or Python modules
    ok 1 - should read the literal constants when a test imports relative JS modules or Python modules
      ---
      duration_ms: 113.762347
      type: 'test'
      ...
    # Subtest: should skip an import when it leaves the repo or names a test file
    ok 2 - should skip an import when it leaves the repo or names a test file
      ---
      duration_ms: 124.373083
      type: 'test'
      ...
    1..2
ok 3 - the constants of imported sources
  ---
  duration_ms: 238.508665
  type: 'suite'
  ...
# Subtest: the import graph of the kill stage
    # Subtest: should say a test reaches a source only when the mutation skill import graph lists the test
    ok 1 - should say a test reaches a source only when the mutation skill import graph lists the test
      ---
      duration_ms: 0.363227
      type: 'test'
      ...
    1..1
ok 4 - the import graph of the kill stage
  ---
  duration_ms: 0.46937
  type: 'suite'
  ...
# Subtest: the tests the kill stage runs
    # Subtest: should leave out a test with a valid Kill allow tag and note it when the answer id is valid
    ok 1 - should leave out a test with a valid Kill allow tag and note it when the answer id is valid
      ---
      duration_ms: 0.731246
      type: 'test'
      ...
    # Subtest: should keep every test when no allow id is valid
    ok 2 - should keep every test when no allow id is valid
      ---
      duration_ms: 0.219831
      type: 'test'
      ...
    1..2
ok 5 - the tests the kill stage runs
  ---
  duration_ms: 1.178559
  type: 'suite'
  ...
# Subtest: main in this process
    # Subtest: should exit 1 and list each finding with file, line, check and fix when an added test is a tautology
    ok 1 - should exit 1 and list each finding with file, line, check and fix when an added test is a tautology
      ---
      duration_ms: 138.66316
      type: 'test'
      ...
    # Subtest: should 
... [cut: the output was 29998 chars; the first and last 4000 are kept] ...
de it
      ---
      duration_ms: 0.329518
      type: 'test'
      ...
    # Subtest: should leave the tests on both sides untouched when the deleted lines sat between them
    ok 2 - should leave the tests on both sides untouched when the deleted lines sat between them
      ---
      duration_ms: 0.24926
      type: 'test'
      ...
    # Subtest: should count a test as edited when the lines deleted sat right after its first line
    ok 3 - should count a test as edited when the lines deleted sat right after its first line
      ---
      duration_ms: 0.101595
      type: 'test'
      ...
    # Subtest: should give the changed lines as they are when nothing was deleted
    ok 4 - should give the changed lines as they are when nothing was deleted
      ---
      duration_ms: 0.069183
      type: 'test'
      ...
    1..4
ok 23 - the lines of an edited test
  ---
  duration_ms: 6.755846
  type: 'suite'
  ...
# Subtest: the change set of a branch
    # Subtest: should list the committed, uncommitted and untracked test and source lines when the branch changes them
    ok 1 - should list the committed, uncommitted and untracked test and source lines when the branch changes them
      ---
      duration_ms: 258.980543
      type: 'test'
      ...
    # Subtest: should list a test file with its deletion points when the branch only deletes lines in it
    ok 2 - should list a test file with its deletion points when the branch only deletes lines in it
      ---
      duration_ms: 228.232163
      type: 'test'
      ...
    # Subtest: should name a changed test file in another language as not checked when the branch adds it
    ok 3 - should name a changed test file in another language as not checked when the branch adds it
      ---
      duration_ms: 207.421691
      type: 'test'
      ...
    # Subtest: should leave out deleted files, docs and sources in other languages when the branch changes them
    ok 4 - should leave out deleted files, docs and sources in other languages when the branch changes them
      ---
      duration_ms: 261.301117
      type: 'test'
      ...
    # Subtest: should leave out an untracked nested repo when the work tree holds one (a git worktree or clone inside the repo)
    ok 5 - should leave out an untracked nested repo when the work tree holds one (a git worktree or clone inside the repo)
      ---
      duration_ms: 139.650296
      type: 'test'
      ...
    # Subtest: should throw a usage error when the base ref does not exist
    ok 6 - should throw a usage error when the base ref does not exist
      ---
      duration_ms: 133.174601
      type: 'test'
      ...
    1..6
ok 24 - the change set of a branch
  ---
  duration_ms: 1229.25659
  type: 'suite'
  ...
# Subtest: fixture files with planted cheats
    # Subtest: should find every planted cheat and nothing else when the JS fixture is checked
    ok 1 - should find every planted cheat and nothing else when the JS fixture is checked
      ---
      duration_ms: 14.899256
      type: 'test'
      ...
    # Subtest: should find every planted cheat and nothing else when the Python fixture is checked
    ok 2 - should find every planted cheat and nothing else when the Python fixture is checked
      ---
      duration_ms: 8.784738
      type: 'test'
      ...
    # Subtest: should check only the changed test when one line of the fixture changed
    ok 3 - should check only the changed test when one line of the fixture changed
      ---
      duration_ms: 3.13632
      type: 'test'
      ...
    # Subtest: should give no findings and keep the parse error when the file cannot be read
    ok 4 - should give no findings and keep the parse error when the file cannot be read
      ---
      duration_ms: 0.525664
      type: 'test'
      ...
    1..4
ok 25 - fixture files with planted cheats
  ---
  duration_ms: 28.602479
  type: 'suite'
  ...
1..25
# tests 105
# suites 25
# pass 105
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 3465.430055
```

## Allow
<!-- verify: written by verify.mjs; sha256:339b4ecb3fee9a04 -->
env: cloud (local shell)
run: node --test skills/test-quality/allow.test.mjs skills/test-quality/static.test.mjs skills/test-quality/blank.test.mjs skills/test-quality/cli.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Allow
```
TAP version 13
# Subtest: valid ids from the ADR
    # Subtest: should give the DoD item ids and the answer ids when an ADR has both
    ok 1 - should give the DoD item ids and the answer ids when an ADR has both
      ---
      duration_ms: 14.774826
      type: 'test'
      ...
    # Subtest: should read table rows and join the ids of many ADRs when the DoD is a table
    ok 2 - should read table rows and join the ids of many ADRs when the DoD is a table
      ---
      duration_ms: 0.292604
      type: 'test'
      ...
    # Subtest: should give no ids when there is no ADR or the ADR has no DoD and no answers
    ok 3 - should give no ids when there is no ADR or the ADR has no DoD and no answers
      ---
      duration_ms: 0.121278
      type: 'test'
      ...
    1..3
ok 1 - valid ids from the ADR
  ---
  duration_ms: 16.115306
  type: 'suite'
  ...
# Subtest: reading allow tags
    # Subtest: should give each tag with its check, id and line when JS and Python comments hold tags
    ok 1 - should give each tag with its check, id and line when JS and Python comments hold tags
      ---
      duration_ms: 6.048815
      type: 'test'
      ...
    # Subtest: should mark the tag unknown when it names no known check and skip comments that are no tags
    ok 2 - should mark the tag unknown when it names no known check and skip comments that are no tags
      ---
      duration_ms: 0.515801
      type: 'test'
      ...
    1..2
ok 2 - reading allow tags
  ---
  duration_ms: 6.76899
  type: 'suite'
  ...
# Subtest: where a tag counts
    # Subtest: should allow a check when a valid tag sits in the comment block above the line or at the end of it
    ok 1 - should allow a check when a valid tag sits in the comment block above the line or at the end of it
      ---
      duration_ms: 0.536135
      type: 'test'
      ...
    # Subtest: should not allow a check when the tag names another check, an invalid id or sits past a blank or code line
    ok 2 - should not allow a check when the tag names another check, an invalid id or sits past a blank or code line
      ---
      duration_ms: 1.021094
      type: 'test'
      ...
    # Subtest: should report AllowId when a tag on a changed line has an unknown id or check
    ok 3 - should report AllowId when a tag on a changed line has an unknown id or check
      ---
      duration_ms: 19.19558
      type: 'test'
      ...
    # Subtest: should not report a bad tag when its line is not changed
    ok 4 - should not report a bad tag when its line is not changed
      ---
      duration_ms: 0.544324
      type: 'test'
      ...
    1..4
ok 3 - where a tag counts
  ---
  duration_ms: 21.787152
  type: 'suite'
  ...
# Subtest: e2e files
    # Subtest: should call a file e2e when a test takes a page, request, browser or context fixture or uses cy
    ok 1 - should call a file e2e when a test takes a page, request, browser or context fixture or uses cy
      ---
      duration_ms: 7.761261
      type: 'test'
      ...
    # Subtest: should not call a file e2e when its tests take no browser or app fixture
    ok 2 - should not call a file e2e when its tests take no browser or app fixture
      ---
      duration_ms: 9.112065
      type: 'test'
      ...
    # Subtest: should not call a pytest file e2e when a test takes the built-in request fixture
    ok 3 - should not call a pytest file e2e when a test takes the built-in request fixture
      ---
      duration_ms: 0.940878
      type: 'test'
      ...
    # Subtest: should skip the run and start nothing when the file is e2e
    ok 4 - should skip the run and start nothing when the file is e2e
      ---
      duration_ms: 6.794945
      type: 'test'
      ...
    1..4
ok 4 - e2e files
  ---
  duration_ms: 25.761628
  type: 'suite'
  ...
# Subtest: jest and vitest runs
    # Subtest: should skip the run with the reason when no stub config can be made for jest
    ok 1 - should skip the run with the reason when no stub config can be made for jest
... [cut: the output was 26706 chars; the first and last 4000 are kept] ...
   ok 3 - should report only Skip when a todo test has no body
      ---
      duration_ms: 0.250361
      type: 'test'
      ...
    1..3
ok 21 - a test with no assert
  ---
  duration_ms: 2.174631
  type: 'suite'
  ...
# Subtest: one level of alias and helper
    # Subtest: should follow a local alias and a helper that holds the assert when the value is still a test-local constant
    ok 1 - should follow a local alias and a helper that holds the assert when the value is still a test-local constant
      ---
      duration_ms: 0.680098
      type: 'test'
      ...
    # Subtest: should report nothing when the helper gets a value from the code and counts as the test assert
    ok 2 - should report nothing when the helper gets a value from the code and counts as the test assert
      ---
      duration_ms: 3.682483
      type: 'test'
      ...
    # Subtest: should stop after one level when an alias points at an alias or a helper calls a helper
    ok 3 - should stop after one level when an alias points at an alias or a helper calls a helper
      ---
      duration_ms: 2.191814
      type: 'test'
      ...
    # Subtest: should follow only the named params of a helper and read a missing argument as no value when a call leaves it out
    ok 4 - should follow only the named params of a helper and read a missing argument as no value when a call leaves it out
      ---
      duration_ms: 0.453056
      type: 'test'
      ...
    1..4
ok 22 - one level of alias and helper
  ---
  duration_ms: 7.189901
  type: 'suite'
  ...
# Subtest: only added or edited tests
    # Subtest: should check only the tests whose lines changed when a set of changed lines is given
    ok 1 - should check only the tests whose lines changed when a set of changed lines is given
      ---
      duration_ms: 0.424489
      type: 'test'
      ...
    # Subtest: should check every test when changed is null
    ok 2 - should check every test when changed is null
      ---
      duration_ms: 1.087993
      type: 'test'
      ...
    # Subtest: should report nothing when no line changed and report a mark when only its describe line changed
    ok 3 - should report nothing when no line changed and report a mark when only its describe line changed
      ---
      duration_ms: 0.606284
      type: 'test'
      ...
    # Subtest: should check a test when only its first or its last line changed
    ok 4 - should check a test when only its first or its last line changed
      ---
      duration_ms: 0.401357
      type: 'test'
      ...
    # Subtest: should give no findings when there is no parsed file
    ok 5 - should give no findings when there is no parsed file
      ---
      duration_ms: 0.07796
      type: 'test'
      ...
    1..5
ok 23 - only added or edited tests
  ---
  duration_ms: 2.757766
  type: 'suite'
  ...
# Subtest: the allow tag on a check
    # Subtest: should drop the finding when a valid tag names the check
    ok 1 - should drop the finding when a valid tag names the check
      ---
      duration_ms: 0.557909
      type: 'test'
      ...
    # Subtest: should keep the finding and add AllowId when the tag id is not valid
    ok 2 - should keep the finding and add AllowId when the tag id is not valid
      ---
      duration_ms: 0.339238
      type: 'test'
      ...
    # Subtest: should check the changed test and skip the bad tag when the tag line did not change
    ok 3 - should check the changed test and skip the bad tag when the tag line did not change
      ---
      duration_ms: 9.442294
      type: 'test'
      ...
    # Subtest: should sort a bad tag before the finding when both sit on one line
    ok 4 - should sort a bad tag before the finding when both sit on one line
      ---
      duration_ms: 20.910399
      type: 'test'
      ...
    1..4
ok 24 - the allow tag on a check
  ---
  duration_ms: 31.431115
  type: 'suite'
  ...
1..24
# tests 91
# suites 24
# pass 91
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 4496.882405
```

## Branch
<!-- verify: written by verify.mjs; sha256:2db9b14dcc0f78b9 -->
env: cloud (local shell)
run: node --test skills/test-quality/branch.test.mjs skills/test-quality/cli.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Branch
```
TAP version 13
# Subtest: reading lcov branch records
    # Subtest: should give each file its branch records with line, block, branch and times taken when lcov has BRDA lines
    ok 1 - should give each file its branch records with line, block, branch and times taken when lcov has BRDA lines
      ---
      duration_ms: 1.523658
      type: 'test'
      ...
    # Subtest: should give no records when the text is not lcov or a BRDA line is broken
    ok 2 - should give no records when the text is not lcov or a BRDA line is broken
      ---
      duration_ms: 20.370093
      type: 'test'
      ...
    # Subtest: should skip a BRDA line when its times taken is not a number
    ok 3 - should skip a BRDA line when its times taken is not a number
      ---
      duration_ms: 0.133642
      type: 'test'
      ...
    # Subtest: should join the records and read CRLF ends and backslash paths when a file shows up twice
    ok 4 - should join the records and read CRLF ends and backslash paths when a file shows up twice
      ---
      duration_ms: 0.161796
      type: 'test'
      ...
    1..4
ok 1 - reading lcov branch records
  ---
  duration_ms: 23.189544
  type: 'suite'
  ...
# Subtest: a hostile lcov file
    # Subtest: should read 50,000 branch records of one file in under a second when the lcov is large
    ok 1 - should read 50,000 branch records of one file in under a second when the lcov is large
      ---
      duration_ms: 264.86506
      type: 'test'
      ...
    1..1
ok 2 - a hostile lcov file
  ---
  duration_ms: 265.017247
  type: 'suite'
  ...
# Subtest: uncovered branches on changed lines
    # Subtest: should list every uncovered branch on a changed line with file, line, block and branch when coverage is under the target
    ok 1 - should list every uncovered branch on a changed line with file, line, block and branch when coverage is under the target
      ---
      duration_ms: 28.983107
      type: 'test'
      ...
    # Subtest: should give 100 and no finding when every branch on the changed lines ran
    ok 2 - should give 100 and no finding when every branch on the changed lines ran
      ---
      duration_ms: 1.689039
      type: 'test'
      ...
    # Subtest: should give 100 when the changed lines hold no branch and ignore uncovered branches on other lines
    ok 3 - should give 100 when the changed lines hold no branch and ignore uncovered branches on other lines
      ---
      duration_ms: 0.274884
      type: 'test'
      ...
    1..3
ok 3 - uncovered branches on changed lines
  ---
  duration_ms: 32.466979
  type: 'suite'
  ...
# Subtest: the branch target
    # Subtest: should pass with the percent when the target is lowered to the coverage or below
    ok 1 - should pass with the percent when the target is lowered to the coverage or below
      ---
      duration_ms: 0.449981
      type: 'test'
      ...
    # Subtest: should list the uncovered branches when the coverage is under a lowered target
    ok 2 - should list the uncovered branches when the coverage is under a lowered target
      ---
      duration_ms: 4.017772
      type: 'test'
      ...
    # Subtest: should take 100 when no target is given and accept the ends 0 and 100
    ok 3 - should take 100 when no target is given and accept the ends 0 and 100
      ---
      duration_ms: 0.283456
      type: 'test'
      ...
    # Subtest: should throw and name the range when the target is not a whole number from 0 to 100
    ok 4 - should throw and name the range when the target is not a whole number from 0 to 100
      ---
      duration_ms: 0.597311
      type: 'test'
      ...
    1..4
ok 4 - the branch target
  ---
  duration_ms: 6.630249
  type: 'suite'
  ...
# Subtest: no branch data for a changed file
    # Subtest: should report NoData with the fix when a changed source file has no branch records
    ok 1 - should report NoData with the fix when a changed source file has no branch records
      ---
      duration_ms: 0.281189
      type: '
... [cut: the output was 14550 chars; the first and last 4000 are kept] ...

      ...
    # Subtest: should keep every test when no allow id is valid
    ok 2 - should keep every test when no allow id is valid
      ---
      duration_ms: 0.16451
      type: 'test'
      ...
    1..2
ok 12 - the tests the kill stage runs
  ---
  duration_ms: 0.874929
  type: 'suite'
  ...
# Subtest: main in this process
    # Subtest: should exit 1 and list each finding with file, line, check and fix when an added test is a tautology
    ok 1 - should exit 1 and list each finding with file, line, check and fix when an added test is a tautology
      ---
      duration_ms: 130.518692
      type: 'test'
      ...
    # Subtest: should exit 0 when the tautology is in a test the branch did not touch
    ok 2 - should exit 0 when the tautology is in a test the branch did not touch
      ---
      duration_ms: 134.598491
      type: 'test'
      ...
    # Subtest: should flag a test with no assert when the branch deletes the only assert of an existing test
    ok 3 - should flag a test with no assert when the branch deletes the only assert of an existing test
      ---
      duration_ms: 234.372167
      type: 'test'
      ...
    # Subtest: should exit 0 when the branch deletes a whole test between two untouched tautologies
    ok 4 - should exit 0 when the branch deletes a whole test between two untouched tautologies
      ---
      duration_ms: 235.950796
      type: 'test'
      ...
    # Subtest: should exit 2 with the error when the base is not a ref
    ok 5 - should exit 2 with the error when the base is not a ref
      ---
      duration_ms: 104.08608
      type: 'test'
      ...
    # Subtest: should exit 2 with a usage line when cli.mjs or tq.mjs is started with no command
    ok 6 - should exit 2 with a usage line when cli.mjs or tq.mjs is started with no command
      ---
      duration_ms: 111.516597
      type: 'test'
      ...
    # Subtest: should give 100 percent without running the cover command when no source line changed
    ok 7 - should give 100 percent without running the cover command when no source line changed
      ---
      duration_ms: 117.69709
      type: 'test'
      ...
    # Subtest: should pass an allow tag only when its id is in the ADR that covers the file
    ok 8 - should pass an allow tag only when its id is in the ADR that covers the file
      ---
      duration_ms: 192.259257
      type: 'test'
      ...
    # Subtest: should exit 2 naming the flag when --repo does not exist or the --mutation file cannot be read
    ok 9 - should exit 2 naming the flag when --repo does not exist or the --mutation file cannot be read
      ---
      duration_ms: 147.498475
      type: 'test'
      ...
    # Subtest: should list a test file as skipped with the reason when its runner gets no stub config
    ok 10 - should list a test file as skipped with the reason when its runner gets no stub config
      ---
      duration_ms: 131.599486
      type: 'test'
      ...
    # Subtest: should let a changed source file with no branch data pass only when it carries a NoData tag with an answer id of the ADR
    ok 11 - should let a changed source file with no branch data pass only when it carries a NoData tag with an answer id of the ADR
      ---
      duration_ms: 152.845329
      type: 'test'
      ...
    # Subtest: should resolve a linked cwd to its real path when main runs in this process
    ok 12 - should resolve a linked cwd to its real path when main runs in this process
      ---
      duration_ms: 123.532894
      type: 'test'
      ...
    # Subtest: should name a test file in another language as not checked when the branch adds it
    ok 13 - should name a test file in another language as not checked when the branch adds it
      ---
      duration_ms: 106.831918
      type: 'test'
      ...
    1..13
ok 13 - main in this process
  ---
  duration_ms: 1924.191319
  type: 'suite'
  ...
1..13
# tests 48
# suites 13
# pass 48
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 3026.687485
```

## Blank
<!-- verify: written by verify.mjs; sha256:d4db9a38906026fd -->
env: cloud (local shell)
run: node --test skills/test-quality/blank.test.mjs skills/test-quality/blank.int.test.mjs skills/test-quality/stub-loader.test.mjs skills/test-quality/stub-py.test.mjs skills/test-quality/runner-stub.test.mjs skills/test-quality/cli.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Blank
```
TAP version 13
# Subtest: a node --test file
    # Subtest: should flag the tests that still pass and not the real test when the sources are stubs
    ok 1 - should flag the tests that still pass and not the real test when the sources are stubs
      ---
      duration_ms: 273.688267
      type: 'test'
      ...
    # Subtest: should give no finding when every test uses the code
    ok 2 - should give no finding when every test uses the code
      ---
      duration_ms: 243.730932
      type: 'test'
      ...
    # Subtest: should give no finding when the real tests use a source in a helpers folder or with config in its name
    ok 3 - should give no finding when the real tests use a source in a helpers folder or with config in its name
      ---
      duration_ms: 270.195252
      type: 'test'
      ...
    # Subtest: should flag every passing test when the file imports no source module
    ok 4 - should flag every passing test when the file imports no source module
      ---
      duration_ms: 307.571505
      type: 'test'
      ...
    # Subtest: should decide by the exit code and say so when the runner has no per-test report
    ok 5 - should decide by the exit code and say so when the runner has no per-test report
      ---
      duration_ms: 164.303377
      type: 'test'
      ...
    1..5
ok 1 - a node --test file
  ---
  duration_ms: 1261.040308
  type: 'suite'
  ...
# Subtest: a pytest file
    # Subtest: should flag the tautology and not the real test when the sources are stubs
    ok 1 - should flag the tautology and not the real test when the sources are stubs
      ---
      duration_ms: 515.250039
      type: 'test'
      ...
    1..1
ok 2 - a pytest file
  ---
  duration_ms: 515.547279
  type: 'suite'
  ...
# Subtest: e2e files
    # Subtest: should call a file e2e when a test takes a page, request, browser or context fixture or uses cy
    ok 1 - should call a file e2e when a test takes a page, request, browser or context fixture or uses cy
      ---
      duration_ms: 21.783849
      type: 'test'
      ...
    # Subtest: should not call a file e2e when its tests take no browser or app fixture
    ok 2 - should not call a file e2e when its tests take no browser or app fixture
      ---
      duration_ms: 0.931768
      type: 'test'
      ...
    # Subtest: should not call a pytest file e2e when a test takes the built-in request fixture
    ok 3 - should not call a pytest file e2e when a test takes the built-in request fixture
      ---
      duration_ms: 0.863971
      type: 'test'
      ...
    # Subtest: should skip the run and start nothing when the file is e2e
    ok 4 - should skip the run and start nothing when the file is e2e
      ---
      duration_ms: 13.324094
      type: 'test'
      ...
    1..4
ok 3 - e2e files
  ---
  duration_ms: 37.879143
  type: 'suite'
  ...
# Subtest: jest and vitest runs
    # Subtest: should skip the run with the reason when no stub config can be made for jest
    ok 1 - should skip the run with the reason when no stub config can be made for jest
      ---
      duration_ms: 257.42475
      type: 'test'
      ...
    # Subtest: should run the command with the generated config and no Node loader when the command runs vitest
    ok 2 - should run the command with the generated config and no Node loader when the command runs vitest
      ---
      duration_ms: 258.976202
      type: 'test'
      ...
    1..2
ok 4 - jest and vitest runs
  ---
  duration_ms: 516.899463
  type: 'suite'
  ...
# Subtest: the per-test reporter of a runner
    # Subtest: should add a junit or json report to node --test, vitest, jest and pytest commands when the runner supports one
    ok 1 - should add a junit or json report to node --test, vitest, jest and pytest commands when the runner supports one
      ---
      duration_ms: 0.4633
      type: 'test'
      ...
    # Subtest: should quote the report path when it holds a space or a dollar sign
    ok 2 - should quote the report path when it holds
... [cut: the output was 30799 chars; the first and last 4000 are kept] ...
set
      ---
      duration_ms: 0.302901
      type: 'test'
      ...
    # Subtest: should pass an import through unchanged when it is bare, a helper or the root is not set
    ok 2 - should pass an import through unchanged when it is bare, a helper or the root is not set
      ---
      duration_ms: 0.139758
      type: 'test'
      ...
    # Subtest: should mark only the files TQ_STUB_FILES lists when the variable is set
    ok 3 - should mark only the files TQ_STUB_FILES lists when the variable is set
      ---
      duration_ms: 0.450624
      type: 'test'
      ...
    # Subtest: should wait for an async next resolve when the hooks run off the main thread
    ok 4 - should wait for an async next resolve when the hooks run off the main thread
      ---
      duration_ms: 0.202125
      type: 'test'
      ...
    # Subtest: should load stub source with the names of the module and its star re-exports when the url is marked
    ok 5 - should load stub source with the names of the module and its star re-exports when the url is marked
      ---
      duration_ms: 1.044317
      type: 'test'
      ...
    # Subtest: should hand the url to the next load hook when it is not marked
    ok 6 - should hand the url to the next load hook when it is not marked
      ---
      duration_ms: 0.103222
      type: 'test'
      ...
    1..6
ok 26 - the resolve and load hooks
  ---
  duration_ms: 2.440079
  type: 'suite'
  ...
# Subtest: a node process started with the loader
    # Subtest: should give stubs for imported and required sources and real modules for helpers when TQ_STUB_ROOT is set
    ok 1 - should give stubs for imported and required sources and real modules for helpers when TQ_STUB_ROOT is set
      ---
      duration_ms: 49.94686
      type: 'test'
      ...
    # Subtest: should load the real modules when TQ_STUB_ROOT is not set at startup, even when the process sets it later
    ok 2 - should load the real modules when TQ_STUB_ROOT is not set at startup, even when the process sets it later
      ---
      duration_ms: 56.060778
      type: 'test'
      ...
    # Subtest: should give stubs through module.register when node has no module.registerHooks
    ok 3 - should give stubs through module.register when node has no module.registerHooks
      ---
      duration_ms: 128.261393
      type: 'test'
      ...
    1..3
ok 27 - a node process started with the loader
  ---
  duration_ms: 244.27452
  type: 'suite'
  ...
# Subtest: the python stub finder
    # Subtest: should give stubs that raise TQ_STUB for repo sources and real modules for tests and the standard library when TQ_STUB_ROOT is set
    ok 1 - should give stubs that raise TQ_STUB for repo sources and real modules for tests and the standard library when TQ_STUB_ROOT is set
      ---
      duration_ms: 101.365505
      type: 'test'
      ...
    # Subtest: should load the real modules when TQ_STUB_ROOT is not set
    ok 2 - should load the real modules when TQ_STUB_ROOT is not set
      ---
      duration_ms: 89.351468
      type: 'test'
      ...
    # Subtest: should load the builtin module when a repo file has the name of a builtin module
    ok 3 - should load the builtin module when a repo file has the name of a builtin module
      ---
      duration_ms: 269.734758
      type: 'test'
      ...
    # Subtest: should stub a source when it sits in a helpers folder or has config in its name
    ok 4 - should stub a source when it sits in a helpers folder or has config in its name
      ---
      duration_ms: 109.341012
      type: 'test'
      ...
    # Subtest: should stub only the listed files when TQ_STUB_FILES names some
    ok 5 - should stub only the listed files when TQ_STUB_FILES names some
      ---
      duration_ms: 111.17583
      type: 'test'
      ...
    1..5
ok 28 - the python stub finder
  ---
  duration_ms: 684.66454
  type: 'suite'
  ...
1..28
# tests 103
# suites 28
# pass 101
# fail 0
# cancelled 0
# skipped 2
# todo 0
# duration_ms 3722.661656
```

## Kill
<!-- verify: written by verify.mjs; sha256:0aff122f88d1f302 -->
env: cloud (local shell)
run: node --test skills/test-quality/kill.test.mjs skills/test-quality/kill.int.test.mjs skills/test-quality/results.test.mjs skills/test-quality/cli.test.mjs skills/qa-sweep/quality.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Kill
```
TAP version 13
# Subtest: a sweep with cover in findings.json
    # Subtest: should run static, branch, blank and kill and pass when the written unit test is clean
    ok 1 - should run static, branch, blank and kill and pass when the written unit test is clean
      ---
      duration_ms: 1058.662381
      type: 'test'
      ...
    # Subtest: should list the finding with file:line, check and fix when the written test asserts a test-local constant
    ok 2 - should list the finding with file:line, check and fix when the written test asserts a test-local constant
      ---
      duration_ms: 1474.275841
      type: 'test'
      ...
    # Subtest: should stop with the missing field named when cover is set and testCmd or mutation is not
    ok 3 - should stop with the missing field named when cover is set and testCmd or mutation is not
      ---
      duration_ms: 295.776187
      type: 'test'
      ...
    1..3
ok 1 - a sweep with cover in findings.json
  ---
  duration_ms: 2831.878527
  type: 'suite'
  ...
# Subtest: a sweep without cover
    # Subtest: should run only static and say why when findings.json has no cover
    ok 1 - should run only static and say why when findings.json has no cover
      ---
      duration_ms: 173.476619
      type: 'test'
      ...
    1..1
ok 2 - a sweep without cover
  ---
  duration_ms: 173.706578
  type: 'suite'
  ...
# Subtest: a sweep whose written test is not a unit test
    # Subtest: should run only static on it when its finding is an integration gap
    ok 1 - should run only static on it when its finding is an integration gap
      ---
      duration_ms: 103.529079
      type: 'test'
      ...
    1..1
ok 3 - a sweep whose written test is not a unit test
  ---
  duration_ms: 103.660468
  type: 'suite'
  ...
# Subtest: the flags
    # Subtest: should run nothing and say it is off when QA_TEST_QUALITY_CHECK_ENABLED is false
    ok 1 - should run nothing and say it is off when QA_TEST_QUALITY_CHECK_ENABLED is false
      ---
      duration_ms: 70.119017
      type: 'test'
      ...
    # Subtest: should check against the branch target of QA_BRANCH_COVERAGE_MIN when the flag is set
    ok 2 - should check against the branch target of QA_BRANCH_COVERAGE_MIN when the flag is set
      ---
      duration_ms: 1045.273304
      type: 'test'
      ...
    # Subtest: should throw the fix when a flag value is not valid
    ok 3 - should throw the fix when a flag value is not valid
      ---
      duration_ms: 36.730599
      type: 'test'
      ...
    1..3
ok 4 - the flags
  ---
  duration_ms: 1152.450603
  type: 'suite'
  ...
# Subtest: a missing test-quality skill
    # Subtest: should stop with the install command, never a skip, when the skill is not found
    ok 1 - should stop with the install command, never a skip, when the skill is not found
      ---
      duration_ms: 24.837652
      type: 'test'
      ...
    # Subtest: should stop with the install command when the paired-agent-tdd skill is not found
    ok 2 - should stop with the install command when the paired-agent-tdd skill is not found
      ---
      duration_ms: 31.547688
      type: 'test'
      ...
    # Subtest: should stop with the error of the check when the kill stage cannot load the mutation skill
    ok 3 - should stop with the error of the check when the kill stage cannot load the mutation skill
      ---
      duration_ms: 300.988524
      type: 'test'
      ...
    1..3
ok 5 - a missing test-quality skill
  ---
  duration_ms: 357.895311
  type: 'suite'
  ...
# Subtest: the tests_written entries
    # Subtest: should skip an entry with no path and check the others when one entry has an empty path
    ok 1 - should skip an entry with no path and check the others when one entry has an empty path
      ---
      duration_ms: 92.746195
      type: 'test'
      ...
    # Subtest: should pass with only static and say why when findings.json lists no test written and no finding
    ok 2 - should pass with only static and say w
... [cut: the output was 33261 chars; the first and last 4000 are kept] ...
or a path-like classname when pytest or vitest wrote the XML
      ---
      duration_ms: 0.677843
      type: 'test'
      ...
    # Subtest: should keep a failure, skip suite-level elements and read numeric entities when the XML has them
    ok 3 - should keep a failure, skip suite-level elements and read numeric entities when the XML has them
      ---
      duration_ms: 0.35659
      type: 'test'
      ...
    # Subtest: should give no results when the XML is empty or holds no test case
    ok 4 - should give no results when the XML is empty or holds no test case
      ---
      duration_ms: 0.331759
      type: 'test'
      ...
    # Subtest: should give an empty name and file when a test case has no name and a classname that is not a path
    ok 5 - should give an empty name and file when a test case has no name and a classname that is not a path
      ---
      duration_ms: 0.191075
      type: 'test'
      ...
    1..5
ok 22 - JUnit XML
  ---
  duration_ms: 15.112412
  type: 'suite'
  ...
# Subtest: a JUnit report with comments
    # Subtest: should leave out a test case inside a comment when the comment starts the report
    ok 1 - should leave out a test case inside a comment when the comment starts the report
      ---
      duration_ms: 7.054614
      type: 'test'
      ...
    # Subtest: should end a comment only at a --> after its opening when the comment starts with <!-->
    ok 2 - should end a comment only at a --> after its opening when the comment starts with <!-->
      ---
      duration_ms: 0.261531
      type: 'test'
      ...
    # Subtest: should read the attributes after a comment when the comment sits inside a testcase tag
    ok 3 - should read the attributes after a comment when the comment sits inside a testcase tag
      ---
      duration_ms: 0.219878
      type: 'test'
      ...
    1..3
ok 23 - a JUnit report with comments
  ---
  duration_ms: 7.779693
  type: 'suite'
  ...
# Subtest: a hostile JUnit report
    # Subtest: should read 50,000 unclosed comments in under a second and keep the test cases before them when the report has them
    ok 1 - should read 50,000 unclosed comments in under a second and keep the test cases before them when the report has them
      ---
      duration_ms: 8.321715
      type: 'test'
      ...
    # Subtest: should read 50,000 unclosed CDATA sections in under a second and keep the test cases before them when the report has them
    ok 2 - should read 50,000 unclosed CDATA sections in under a second and keep the test cases before them when the report has them
      ---
      duration_ms: 1.390395
      type: 'test'
      ...
    1..2
ok 24 - a hostile JUnit report
  ---
  duration_ms: 9.934945
  type: 'suite'
  ...
# Subtest: jest and vitest JSON
    # Subtest: should give each assertion result its title, file and status when jest --json wrote the report
    ok 1 - should give each assertion result its title, file and status when jest --json wrote the report
      ---
      duration_ms: 0.328731
      type: 'test'
      ...
    # Subtest: should throw a usage error when the format is unknown or the JSON cannot be read
    ok 2 - should throw a usage error when the format is unknown or the JSON cannot be read
      ---
      duration_ms: 6.125483
      type: 'test'
      ...
    # Subtest: should give no results when the JSON has no test results
    ok 3 - should give no results when the JSON has no test results
      ---
      duration_ms: 0.198189
      type: 'test'
      ...
    # Subtest: should take the full name, else an empty name and file, when a report entry has no title or no file
    ok 4 - should take the full name, else an empty name and file, when a report entry has no title or no file
      ---
      duration_ms: 0.101319
      type: 'test'
      ...
    1..4
ok 25 - jest and vitest JSON
  ---
  duration_ms: 6.895122
  type: 'suite'
  ...
1..25
# tests 115
# suites 25
# pass 115
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 7556.569069
```

## Scope
<!-- verify: written by verify.mjs; sha256:877a06d4cc19f3f1 -->
env: cloud (local shell)
run: node --test skills/test-quality/select.test.mjs skills/test-quality/allow.test.mjs skills/test-quality/static.test.mjs skills/test-quality/blank.test.mjs skills/test-quality/cli.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Scope
```
TAP version 13
# Subtest: valid ids from the ADR
    # Subtest: should give the DoD item ids and the answer ids when an ADR has both
    ok 1 - should give the DoD item ids and the answer ids when an ADR has both
      ---
      duration_ms: 1.511723
      type: 'test'
      ...
    # Subtest: should read table rows and join the ids of many ADRs when the DoD is a table
    ok 2 - should read table rows and join the ids of many ADRs when the DoD is a table
      ---
      duration_ms: 0.235522
      type: 'test'
      ...
    # Subtest: should give no ids when there is no ADR or the ADR has no DoD and no answers
    ok 3 - should give no ids when there is no ADR or the ADR has no DoD and no answers
      ---
      duration_ms: 0.132098
      type: 'test'
      ...
    1..3
ok 1 - valid ids from the ADR
  ---
  duration_ms: 2.789828
  type: 'suite'
  ...
# Subtest: reading allow tags
    # Subtest: should give each tag with its check, id and line when JS and Python comments hold tags
    ok 1 - should give each tag with its check, id and line when JS and Python comments hold tags
      ---
      duration_ms: 4.086564
      type: 'test'
      ...
    # Subtest: should mark the tag unknown when it names no known check and skip comments that are no tags
    ok 2 - should mark the tag unknown when it names no known check and skip comments that are no tags
      ---
      duration_ms: 0.724794
      type: 'test'
      ...
    1..2
ok 2 - reading allow tags
  ---
  duration_ms: 5.134255
  type: 'suite'
  ...
# Subtest: where a tag counts
    # Subtest: should allow a check when a valid tag sits in the comment block above the line or at the end of it
    ok 1 - should allow a check when a valid tag sits in the comment block above the line or at the end of it
      ---
      duration_ms: 0.612134
      type: 'test'
      ...
    # Subtest: should not allow a check when the tag names another check, an invalid id or sits past a blank or code line
    ok 2 - should not allow a check when the tag names another check, an invalid id or sits past a blank or code line
      ---
      duration_ms: 0.299543
      type: 'test'
      ...
    # Subtest: should report AllowId when a tag on a changed line has an unknown id or check
    ok 3 - should report AllowId when a tag on a changed line has an unknown id or check
      ---
      duration_ms: 2.292962
      type: 'test'
      ...
    # Subtest: should not report a bad tag when its line is not changed
    ok 4 - should not report a bad tag when its line is not changed
      ---
      duration_ms: 0.24753
      type: 'test'
      ...
    1..4
ok 3 - where a tag counts
  ---
  duration_ms: 3.897466
  type: 'suite'
  ...
# Subtest: e2e files
    # Subtest: should call a file e2e when a test takes a page, request, browser or context fixture or uses cy
    ok 1 - should call a file e2e when a test takes a page, request, browser or context fixture or uses cy
      ---
      duration_ms: 4.492443
      type: 'test'
      ...
    # Subtest: should not call a file e2e when its tests take no browser or app fixture
    ok 2 - should not call a file e2e when its tests take no browser or app fixture
      ---
      duration_ms: 0.845906
      type: 'test'
      ...
    # Subtest: should not call a pytest file e2e when a test takes the built-in request fixture
    ok 3 - should not call a pytest file e2e when a test takes the built-in request fixture
      ---
      duration_ms: 0.751259
      type: 'test'
      ...
    # Subtest: should skip the run and start nothing when the file is e2e
    ok 4 - should skip the run and start nothing when the file is e2e
      ---
      duration_ms: 1.523885
      type: 'test'
      ...
    1..4
ok 4 - e2e files
  ---
  duration_ms: 25.086904
  type: 'suite'
  ...
# Subtest: jest and vitest runs
    # Subtest: should skip the run with the reason when no stub config can be made for jest
    ok 1 - should skip the run with the reason when no stub config can be made for jest
  
... [cut: the output was 31807 chars; the first and last 4000 are kept] ...
  ok 3 - should report only Skip when a todo test has no body
      ---
      duration_ms: 0.251839
      type: 'test'
      ...
    1..3
ok 25 - a test with no assert
  ---
  duration_ms: 3.4935
  type: 'suite'
  ...
# Subtest: one level of alias and helper
    # Subtest: should follow a local alias and a helper that holds the assert when the value is still a test-local constant
    ok 1 - should follow a local alias and a helper that holds the assert when the value is still a test-local constant
      ---
      duration_ms: 0.638523
      type: 'test'
      ...
    # Subtest: should report nothing when the helper gets a value from the code and counts as the test assert
    ok 2 - should report nothing when the helper gets a value from the code and counts as the test assert
      ---
      duration_ms: 1.243189
      type: 'test'
      ...
    # Subtest: should stop after one level when an alias points at an alias or a helper calls a helper
    ok 3 - should stop after one level when an alias points at an alias or a helper calls a helper
      ---
      duration_ms: 2.103222
      type: 'test'
      ...
    # Subtest: should follow only the named params of a helper and read a missing argument as no value when a call leaves it out
    ok 4 - should follow only the named params of a helper and read a missing argument as no value when a call leaves it out
      ---
      duration_ms: 0.386368
      type: 'test'
      ...
    1..4
ok 26 - one level of alias and helper
  ---
  duration_ms: 4.523997
  type: 'suite'
  ...
# Subtest: only added or edited tests
    # Subtest: should check only the tests whose lines changed when a set of changed lines is given
    ok 1 - should check only the tests whose lines changed when a set of changed lines is given
      ---
      duration_ms: 0.412481
      type: 'test'
      ...
    # Subtest: should check every test when changed is null
    ok 2 - should check every test when changed is null
      ---
      duration_ms: 1.706921
      type: 'test'
      ...
    # Subtest: should report nothing when no line changed and report a mark when only its describe line changed
    ok 3 - should report nothing when no line changed and report a mark when only its describe line changed
      ---
      duration_ms: 1.616068
      type: 'test'
      ...
    # Subtest: should check a test when only its first or its last line changed
    ok 4 - should check a test when only its first or its last line changed
      ---
      duration_ms: 0.458977
      type: 'test'
      ...
    # Subtest: should give no findings when there is no parsed file
    ok 5 - should give no findings when there is no parsed file
      ---
      duration_ms: 0.113217
      type: 'test'
      ...
    1..5
ok 27 - only added or edited tests
  ---
  duration_ms: 4.466444
  type: 'suite'
  ...
# Subtest: the allow tag on a check
    # Subtest: should drop the finding when a valid tag names the check
    ok 1 - should drop the finding when a valid tag names the check
      ---
      duration_ms: 0.528722
      type: 'test'
      ...
    # Subtest: should keep the finding and add AllowId when the tag id is not valid
    ok 2 - should keep the finding and add AllowId when the tag id is not valid
      ---
      duration_ms: 0.332098
      type: 'test'
      ...
    # Subtest: should check the changed test and skip the bad tag when the tag line did not change
    ok 3 - should check the changed test and skip the bad tag when the tag line did not change
      ---
      duration_ms: 7.107402
      type: 'test'
      ...
    # Subtest: should sort a bad tag before the finding when both sit on one line
    ok 4 - should sort a bad tag before the finding when both sit on one line
      ---
      duration_ms: 17.454029
      type: 'test'
      ...
    1..4
ok 28 - the allow tag on a check
  ---
  duration_ms: 25.563621
  type: 'suite'
  ...
1..28
# tests 109
# suites 28
# pass 109
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 3977.116244
```

## Rule
<!-- verify: written by verify.mjs; sha256:dd2b81f24d79369b -->
env: cloud (local shell)
run: node --test skills/paired-agent-tdd/tdd.quality.test.mjs skills/paired-agent-tdd/workflow.mut-writer.test.mjs rules/checks/rule-enforcers.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Rule
```
TAP version 13
# Subtest: should accept a path, a folder, a path\#symbol and a ratchet id when each exists (EnfRef)
ok 1 - should accept a path, a folder, a path\#symbol and a ratchet id when each exists (EnfRef)
  ---
  duration_ms: 8.413676
  type: 'test'
  ...
# Subtest: should give a reason when the enforcer path does not exist
ok 2 - should give a reason when the enforcer path does not exist
  ---
  duration_ms: 4.888179
  type: 'test'
  ...
# Subtest: should give a reason when the symbol is not in the file or the file is missing
ok 3 - should give a reason when the symbol is not in the file or the file is missing
  ---
  duration_ms: 2.682885
  type: 'test'
  ...
# Subtest: should give a reason when the ratchet id is not in .ratchet.json rules (EnfRef)
ok 4 - should give a reason when the ratchet id is not in .ratchet.json rules (EnfRef)
  ---
  duration_ms: 8.070805
  type: 'test'
  ...
# Subtest: should give a reason when the enforcer is not a string, is absolute or leaves the repo
ok 5 - should give a reason when the enforcer is not a string, is absolute or leaves the repo
  ---
  duration_ms: 4.48928
  type: 'test'
  ...
# Subtest: should find no violations when every bullet has an id and every entry is valid
ok 6 - should find no violations when every bullet has an id and every entry is valid
  ---
  duration_ms: 10.232607
  type: 'test'
  ...
# Subtest: should report the line when a rule bullet has no id
ok 7 - should report the line when a rule bullet has no id
  ---
  duration_ms: 0.986286
  type: 'test'
  ...
# Subtest: should report the line when an id is not lowercase kebab or has another stem
ok 8 - should report the line when an id is not lowercase kebab or has another stem
  ---
  duration_ms: 5.017759
  type: 'test'
  ...
# Subtest: should report the line when one id is used twice in a file
ok 9 - should report the line when one id is used twice in a file
  ---
  duration_ms: 1.003958
  type: 'test'
  ...
# Subtest: should report an id with no entry when a rule file has an id rules/enforcers.json lacks (PerBullet, CheckRefuse)
ok 10 - should report an id with no entry when a rule file has an id rules/enforcers.json lacks (PerBullet, CheckRefuse)
  ---
  duration_ms: 0.966764
  type: 'test'
  ...
# Subtest: should report an entry with no bullet when rules/enforcers.json names an id no rule file has (PerBullet, CheckRefuse)
ok 11 - should report an entry with no bullet when rules/enforcers.json names an id no rule file has (PerBullet, CheckRefuse)
  ---
  duration_ms: 0.783844
  type: 'test'
  ...
# Subtest: should report the status when it is not enforced, partial or judgment (EnfFile, CheckRefuse)
ok 12 - should report the status when it is not enforced, partial or judgment (EnfFile, CheckRefuse)
  ---
  duration_ms: 17.777182
  type: 'test'
  ...
# Subtest: should report an enforced entry when it lists no enforcer (EnfFile, CheckRefuse)
ok 13 - should report an enforced entry when it lists no enforcer (EnfFile, CheckRefuse)
  ---
  duration_ms: 0.668663
  type: 'test'
  ...
# Subtest: should report a judgment or partial entry when it has no reason (EnfFile, CheckRefuse)
ok 14 - should report a judgment or partial entry when it has no reason (EnfFile, CheckRefuse)
  ---
  duration_ms: 3.064412
  type: 'test'
  ...
# Subtest: should report each bad enforcer ref with its reason when a path, symbol or ratchet id is missing (EnfRef, CheckRefuse)
ok 15 - should report each bad enforcer ref with its reason when a path, symbol or ratchet id is missing (EnfRef, CheckRefuse)
  ---
  duration_ms: 2.227543
  type: 'test'
  ...
# Subtest: should report a missing rules/enforcers.json when a rule file exists
ok 16 - should report a missing rules/enforcers.json when a rule file exists
  ---
  duration_ms: 0.746249
  type: 'test'
  ...
# Subtest: should return the violations sorted when there are several
ok 17 - should return the violations sorted when there are several
  ---
  duration_ms: 0.691215
  type: 'test'
  ...
#
... [cut: the output was 19192 chars; the first and last 4000 are kept] ...
 no repair is left
  ---
  duration_ms: 0.400754
  type: 'test'
  ...
# Subtest: should record the files, the matrix and a merged writer RED stage of the group when the test writer finishes
ok 47 - should record the files, the matrix and a merged writer RED stage of the group when the test writer finishes
  ---
  duration_ms: 0.361517
  type: 'test'
  ...
# Subtest: should send a testWrong note to the test writer cut to 120 and 400 characters and the rejection back to the code driver when a test is wrong
ok 48 - should send a testWrong note to the test writer cut to 120 and 400 characters and the rejection back to the code driver when a test is wrong
  ---
  duration_ms: 6.820116
  type: 'test'
  ...
# Subtest: should keep the old matrix when the test writer answers a testWrong note with no matrix
ok 49 - should keep the old matrix when the test writer answers a testWrong note with no matrix
  ---
  duration_ms: 0.479896
  type: 'test'
  ...
# Subtest: should block the group after the rounds with the open note cut at 200 characters when the code driver keeps returning one
ok 50 - should block the group after the rounds with the open note cut at 200 characters when the code driver keeps returning one
  ---
  duration_ms: 10.781209
  type: 'test'
  ...
# Subtest: should pause the group when the repair budget is spent and the code driver returns a testWrong note
ok 51 - should pause the group when the repair budget is spent and the code driver returns a testWrong note
  ---
  duration_ms: 0.660743
  type: 'test'
  ...
# Subtest: should fail the group with the reason when the test writer returns nothing for a testWrong note
ok 52 - should fail the group with the reason when the test writer returns nothing for a testWrong note
  ---
  duration_ms: 0.430974
  type: 'test'
  ...
# Subtest: should fail the group with the reason when the code driver returns nothing after the test writer answered its note
ok 53 - should fail the group with the reason when the code driver returns nothing after the test writer answered its note
  ---
  duration_ms: 0.426938
  type: 'test'
  ...
# Subtest: should fail the group with the reason when the first code driver returns nothing
ok 54 - should fail the group with the reason when the first code driver returns nothing
  ---
  duration_ms: 3.483167
  type: 'test'
  ...
# Subtest: should block the group when only one kind of DoD pair is missing or only unusable rows exist and no repair is left
ok 55 - should block the group when only one kind of DoD pair is missing or only unusable rows exist and no repair is left
  ---
  duration_ms: 0.701932
  type: 'test'
  ...
# Subtest: should cut the uncovered-pairs reason at 200 characters when the test writer leaves many unusable rows and no repair is left
ok 56 - should cut the uncovered-pairs reason at 200 characters when the test writer leaves many unusable rows and no repair is left
  ---
  duration_ms: 7.756499
  type: 'test'
  ...
# Subtest: the test design rule in the prompts
    # Subtest: should link rules/test-design.md once when the test writer writes the tests of a group
    ok 1 - should link rules/test-design.md once when the test writer writes the tests of a group
      ---
      duration_ms: 0.455575
      type: 'test'
      ...
    # Subtest: should link rules/test-design.md once when the RED navigator judges the tests of a group
    ok 2 - should link rules/test-design.md once when the RED navigator judges the tests of a group
      ---
      duration_ms: 0.645976
      type: 'test'
      ...
    # Subtest: should leave the link out of both prompts when the args carry no testQuality
    ok 3 - should leave the link out of both prompts when the args carry no testQuality
      ---
      duration_ms: 5.561242
      type: 'test'
      ...
    1..3
ok 57 - the test design rule in the prompts
  ---
  duration_ms: 6.988095
  type: 'suite'
  ...
1..57
# tests 70
# suites 4
# pass 70
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 7267.448901
```

## E2eSkip
<!-- verify: written by verify.mjs; sha256:46d555071a697db4 -->
env: cloud (local shell)
run: node --test skills/test-quality/blank.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with E2eSkip
```
TAP version 13
# Subtest: e2e files
    # Subtest: should call a file e2e when a test takes a page, request, browser or context fixture or uses cy
    ok 1 - should call a file e2e when a test takes a page, request, browser or context fixture or uses cy
      ---
      duration_ms: 6.664049
      type: 'test'
      ...
    # Subtest: should not call a file e2e when its tests take no browser or app fixture
    ok 2 - should not call a file e2e when its tests take no browser or app fixture
      ---
      duration_ms: 3.242331
      type: 'test'
      ...
    # Subtest: should not call a pytest file e2e when a test takes the built-in request fixture
    ok 3 - should not call a pytest file e2e when a test takes the built-in request fixture
      ---
      duration_ms: 0.821754
      type: 'test'
      ...
    # Subtest: should skip the run and start nothing when the file is e2e
    ok 4 - should skip the run and start nothing when the file is e2e
      ---
      duration_ms: 1.230588
      type: 'test'
      ...
    1..4
ok 1 - e2e files
  ---
  duration_ms: 13.791606
  type: 'suite'
  ...
# Subtest: jest and vitest runs
    # Subtest: should skip the run with the reason when no stub config can be made for jest
    ok 1 - should skip the run with the reason when no stub config can be made for jest
      ---
      duration_ms: 163.305451
      type: 'test'
      ...
    # Subtest: should run the command with the generated config and no Node loader when the command runs vitest
    ok 2 - should run the command with the generated config and no Node loader when the command runs vitest
      ---
      duration_ms: 222.515246
      type: 'test'
      ...
    1..2
ok 2 - jest and vitest runs
  ---
  duration_ms: 386.197035
  type: 'suite'
  ...
# Subtest: the per-test reporter of a runner
    # Subtest: should add a junit or json report to node --test, vitest, jest and pytest commands when the runner supports one
    ok 1 - should add a junit or json report to node --test, vitest, jest and pytest commands when the runner supports one
      ---
      duration_ms: 0.447591
      type: 'test'
      ...
    # Subtest: should quote the report path when it holds a space or a dollar sign
    ok 2 - should quote the report path when it holds a space or a dollar sign
      ---
      duration_ms: 0.15783
      type: 'test'
      ...
    # Subtest: should give no report when the runner is unknown
    ok 3 - should give no report when the runner is unknown
      ---
      duration_ms: 0.215264
      type: 'test'
      ...
    1..3
ok 3 - the per-test reporter of a runner
  ---
  duration_ms: 1.197786
  type: 'suite'
  ...
# Subtest: the stub environment
    # Subtest: should add the stub loader to NODE_OPTIONS and set the root when the file is JS
    ok 1 - should add the stub loader to NODE_OPTIONS and set the root when the file is JS
      ---
      duration_ms: 0.290492
      type: 'test'
      ...
    # Subtest: should put the stub folder first on PYTHONPATH and stop bytecode writes when the file is Python
    ok 2 - should put the stub folder first on PYTHONPATH and stop bytecode writes when the file is Python
      ---
      duration_ms: 0.145098
      type: 'test'
      ...
    # Subtest: should drop NODE_TEST_CONTEXT when the check itself runs inside node --test
    ok 3 - should drop NODE_TEST_CONTEXT when the check itself runs inside node --test
      ---
      duration_ms: 0.068056
      type: 'test'
      ...
    1..3
ok 4 - the stub environment
  ---
  duration_ms: 0.587354
  type: 'suite'
  ...
# Subtest: a shell run
    # Subtest: should stop the whole process group and give no exit code when the run passes its timeout
    ok 1 - should stop the whole process group and give no exit code when the run passes its timeout
      ---
      duration_ms: 1008.579724
      type: 'test'
      ...
    # Subtest: should give the exit code when the command ends in time
    ok 2 - should give the exit code when the command ends in time
      ---
      duration_ms: 6.558948
      type: 'test'
      ...
    # Subtest: should end quietly when the group is gone by the time the hard kill comes
    ok 3 - should end quietly when the group is gone by the time the hard kill comes
      ---
      duration_ms: 310.457313
      type: 'test'
      ...
    1..3
ok 5 - a shell run
  ---
  duration_ms: 1325.918291
  type: 'suite'
  ...
# Subtest: a signal to the process while a run is live
    # Subtest: should kill the run's process group, remove the temp folder and end by SIGTERM when the process gets SIGTERM
    ok 1 - should kill the run's process group, remove the temp folder and end by SIGTERM when the process gets SIGTERM
      ---
      duration_ms: 242.036471
      type: 'test'
      ...
    # Subtest: should kill the run's process group, remove the temp folder and end by SIGINT when the process gets SIGINT
    ok 2 - should kill the run's process group, remove the temp folder and end by SIGINT when the process gets SIGINT
      ---
      duration_ms: 191.615908
      type: 'test'
      ...
    # Subtest: should leave no signal handler behind when the runs and temp folders are done
    ok 3 - should leave no signal handler behind when the runs and temp folders are done
      ---
      duration_ms: 7.551467
      type: 'test'
      ...
    # Subtest: should remove the temp folder and raise the signal again when the run group is already gone and no other handler is left
    ok 4 - should remove the temp folder and raise the signal again when the run group is already gone and no other handler is left
      ---
      duration_ms: 4.77136
      type: 'test'
      ...
    # Subtest: should keep the signal handler while another temp folder is live when one temp folder is dropped
    ok 5 - should keep the signal handler while another temp folder is live when one temp folder is dropped
      ---
      duration_ms: 1.452202
      type: 'test'
      ...
    1..5
ok 6 - a signal to the process while a run is live
  ---
  duration_ms: 447.841272
  type: 'suite'
  ...
# Subtest: findings from per-test results
    # Subtest: should give one Blank finding per test that still passes when the stubs are in
    ok 1 - should give one Blank finding per test that still passes when the stubs are in
      ---
      duration_ms: 1.114258
      type: 'test'
      ...
    # Subtest: should leave out a passing test when its lines did not change
    ok 2 - should leave out a passing test when its lines did not change
      ---
      duration_ms: 0.241749
      type: 'test'
      ...
    # Subtest: should leave out a passing test when an allow tag with a valid id sits above it, and keep it when the id is not valid
    ok 3 - should leave out a passing test when an allow tag with a valid id sits above it, and keep it when the id is not valid
      ---
      duration_ms: 4.709639
      type: 'test'
      ...
    # Subtest: should match a parametrized pytest case to its test when the report adds the parameters
    ok 4 - should match a parametrized pytest case to its test when the report adds the parameters
      ---
      duration_ms: 0.674978
      type: 'test'
      ...
    1..4
ok 7 - findings from per-test results
  ---
  duration_ms: 6.890799
  type: 'suite'
  ...
1..7
# tests 24
# suites 7
# pass 24
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 2350.668658
```

## Flags
<!-- verify: written by verify.mjs; sha256:34d6228b7f7a6860 -->
env: cloud (local shell)
run: node /mnt/project-files/test-quality-guard/verify/flag-demo.mjs
result: pass
expect: exit 0; regex /^qa-sweep: test-quality (on, 1 finding\(s\): Taut calc\.test\.mjs:7|off, 0 findings)$/m
```
--- 1/3 QA_TEST_QUALITY_CHECK_ENABLED unset (default true): exit 0 ---
PTDD_TEST_QUALITY_CHECK_ENABLED: check on
WORKFLOW_TEST_QUALITY_CHECK_ENABLED: check on
qa-sweep: test-quality on, 1 finding(s): Taut calc.test.mjs:7
--- 2/3 QA_TEST_QUALITY_CHECK_ENABLED=false: exit 0 ---
PTDD_TEST_QUALITY_CHECK_ENABLED: check off
WORKFLOW_TEST_QUALITY_CHECK_ENABLED: check off
qa-sweep: test-quality off, 0 findings
--- 3/3 QA_TEST_QUALITY_CHECK_ENABLED=maybe (invalid): exit 2 ---
PTDD_TEST_QUALITY_CHECK_ENABLED=maybe is not valid: use true or false
WORKFLOW_TEST_QUALITY_CHECK_ENABLED=maybe is not valid: use true or false
QA_TEST_QUALITY_CHECK_ENABLED=maybe is not valid: use true or false
```

## BranchMin
<!-- verify: written by verify.mjs; sha256:03111cc51542818e -->
env: cloud (local shell)
run: node --test skills/test-quality/branch.test.mjs skills/dev-workflow/flags.test.mjs skills/dev-workflow/workflow.tq.test.mjs skills/paired-agent-tdd/flags.test.mjs skills/paired-agent-tdd/quality.test.mjs skills/qa-sweep/flags.test.mjs skills/qa-sweep/quality.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with BranchMin
```
TAP version 13
# Subtest: should keep the guard on when WORKFLOW_GUARD_ENABLED is unset or empty
ok 1 - should keep the guard on when WORKFLOW_GUARD_ENABLED is unset or empty
  ---
  duration_ms: 3.19921
  type: 'test'
  ...
# Subtest: should read true and false in any case when the flag is set
ok 2 - should read true and false in any case when the flag is set
  ---
  duration_ms: 1.87623
  type: 'test'
  ...
# Subtest: should throw a FlagError naming the fix when the value is not true or false
ok 3 - should throw a FlagError naming the fix when the value is not true or false
  ---
  duration_ms: 0.640511
  type: 'test'
  ...
# Subtest: should keep the verify env check on when WORKFLOW_VERIFY_ENV_CHECK_ENABLED is unset, and read true or false (Flag)
ok 4 - should keep the verify env check on when WORKFLOW_VERIFY_ENV_CHECK_ENABLED is unset, and read true or false (Flag)
  ---
  duration_ms: 0.235139
  type: 'test'
  ...
# Subtest: should throw a FlagError naming the fix when WORKFLOW_VERIFY_ENV_CHECK_ENABLED is not true or false (Flag)
ok 5 - should throw a FlagError naming the fix when WORKFLOW_VERIFY_ENV_CHECK_ENABLED is not true or false (Flag)
  ---
  duration_ms: 0.470453
  type: 'test'
  ...
# Subtest: should keep the mutation check on at min 100 when WORKFLOW_MUTATION_CHECK_ENABLED and WORKFLOW_MUTATION_SCORE_MIN are unset or empty (Flags happy)
ok 6 - should keep the mutation check on at min 100 when WORKFLOW_MUTATION_CHECK_ENABLED and WORKFLOW_MUTATION_SCORE_MIN are unset or empty (Flags happy)
  ---
  duration_ms: 0.619292
  type: 'test'
  ...
# Subtest: should read true or false in any case and a whole number from 0 to 100 when the mutation flags are set (Flags happy)
ok 7 - should read true or false in any case and a whole number from 0 to 100 when the mutation flags are set (Flags happy)
  ---
  duration_ms: 0.288711
  type: 'test'
  ...
# Subtest: should throw a FlagError naming the fix when WORKFLOW_MUTATION_CHECK_ENABLED is not true or false (Flags fail)
ok 8 - should throw a FlagError naming the fix when WORKFLOW_MUTATION_CHECK_ENABLED is not true or false (Flags fail)
  ---
  duration_ms: 1.944432
  type: 'test'
  ...
# Subtest: should throw a FlagError naming the fix when WORKFLOW_MUTATION_SCORE_MIN is not a whole number from 0 to 100 (Flags fail, Flags edge)
ok 9 - should throw a FlagError naming the fix when WORKFLOW_MUTATION_SCORE_MIN is not a whole number from 0 to 100 (Flags fail, Flags edge)
  ---
  duration_ms: 0.409416
  type: 'test'
  ...
# Subtest: should keep the code-made board page on when WORKFLOW_BOARD_HTML_ENABLED is unset, and read true or false
ok 10 - should keep the code-made board page on when WORKFLOW_BOARD_HTML_ENABLED is unset, and read true or false
  ---
  duration_ms: 2.79036
  type: 'test'
  ...
# Subtest: the test-quality flags
    # Subtest: should keep the test-quality check on at a branch target of 100 when the flags are unset or empty
    ok 1 - should keep the test-quality check on at a branch target of 100 when the flags are unset or empty
      ---
      duration_ms: 0.194798
      type: 'test'
      ...
    # Subtest: should read true or false in any case and a whole number from 0 to 100 when the flags are set
    ok 2 - should read true or false in any case and a whole number from 0 to 100 when the flags are set
      ---
      duration_ms: 2.452632
      type: 'test'
      ...
    # Subtest: should throw a FlagError naming the fix when WORKFLOW_TEST_QUALITY_CHECK_ENABLED is not true or false
    ok 3 - should throw a FlagError naming the fix when WORKFLOW_TEST_QUALITY_CHECK_ENABLED is not true or false
      ---
      duration_ms: 1.559154
      type: 'test'
      ...
    # Subtest: should throw a FlagError naming the fix when WORKFLOW_BRANCH_COVERAGE_MIN is not a whole number from 0 to 100
    ok 4 - should throw a FlagError naming the fix when WORKFLOW_BRANCH_COVERAGE_MIN is not a whole number from 0 to 100
      ---
      duration_ms: 0.22799
      type: 'test'
      
... [cut: the output was 31720 chars; the first and last 4000 are kept] ...
6
      type: 'test'
      ...
    # Subtest: should throw and name the range when the target is not a whole number from 0 to 100
    ok 4 - should throw and name the range when the target is not a whole number from 0 to 100
      ---
      duration_ms: 0.490464
      type: 'test'
      ...
    1..4
ok 49 - the branch target
  ---
  duration_ms: 1.416872
  type: 'suite'
  ...
# Subtest: no branch data for a changed file
    # Subtest: should report NoData with the fix when a changed source file has no branch records
    ok 1 - should report NoData with the fix when a changed source file has no branch records
      ---
      duration_ms: 9.332727
      type: 'test'
      ...
    # Subtest: should not report NoData when the file has branch records or no changed line
    ok 2 - should not report NoData when the file has branch records or no changed line
      ---
      duration_ms: 0.35513
      type: 'test'
      ...
    # Subtest: should report NoData for every changed file when the lcov is empty, whatever the target
    ok 3 - should report NoData for every changed file when the lcov is empty, whatever the target
      ---
      duration_ms: 0.171851
      type: 'test'
      ...
    1..3
ok 50 - no branch data for a changed file
  ---
  duration_ms: 10.016193
  type: 'suite'
  ...
# Subtest: an owner answer that lets a file with no branch data pass
    # Subtest: should list the NoData tags of a source file with their line and id when the file carries them
    ok 1 - should list the NoData tags of a source file with their line and id when the file carries them
      ---
      duration_ms: 1.949786
      type: 'test'
      ...
    # Subtest: should not report NoData when the file carries a tag with a valid answer id anywhere in it
    ok 2 - should not report NoData when the file carries a tag with a valid answer id anywhere in it
      ---
      duration_ms: 4.684925
      type: 'test'
      ...
    # Subtest: should keep NoData and report AllowId on a changed tag line when the id is a DoD item id or not in the ADR
    ok 3 - should keep NoData and report AllowId on a changed tag line when the id is a DoD item id or not in the ADR
      ---
      duration_ms: 0.270419
      type: 'test'
      ...
    # Subtest: should still report the uncovered branches when a file with branch records carries a valid tag
    ok 4 - should still report the uncovered branches when a file with branch records carries a valid tag
      ---
      duration_ms: 0.121794
      type: 'test'
      ...
    1..4
ok 51 - an owner answer that lets a file with no branch data pass
  ---
  duration_ms: 7.226318
  type: 'suite'
  ...
# Subtest: coverage-ignore comments on changed lines
    # Subtest: should list each ignore comment with its line, kind and the allow tags in reach when a file has them
    ok 1 - should list each ignore comment with its line, kind and the allow tags in reach when a file has them
      ---
      duration_ms: 1.029386
      type: 'test'
      ...
    # Subtest: should report Ignore when an ignore comment on a changed line has no valid allow tag
    ok 2 - should report Ignore when an ignore comment on a changed line has no valid allow tag
      ---
      duration_ms: 6.224766
      type: 'test'
      ...
    # Subtest: should sort findings by file and then by line when Ignore and Branch findings mix
    ok 3 - should sort findings by file and then by line when Ignore and Branch findings mix
      ---
      duration_ms: 0.150793
      type: 'test'
      ...
    # Subtest: should not report Ignore when the tag id is valid or the comment line did not change
    ok 4 - should not report Ignore when the tag id is valid or the comment line did not change
      ---
      duration_ms: 0.275906
      type: 'test'
      ...
    1..4
ok 52 - coverage-ignore comments on changed lines
  ---
  duration_ms: 7.810952
  type: 'suite'
  ...
1..52
# tests 103
# suites 28
# pass 103
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 11047.232157
```

## NoData
<!-- verify: written by verify.mjs; sha256:7cf8ad9c41c6ba01 -->
env: cloud (local shell)
run: node --test skills/test-quality/branch.test.mjs skills/test-quality/cli.test.mjs skills/dev-workflow/workflow.tq.test.mjs skills/paired-agent-tdd/quality.test.mjs skills/qa-sweep/quality.test.mjs skills/qa-sweep/findings.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with NoData
```
TAP version 13
# Subtest: the check out of tdd on a clean change
    # Subtest: should move tdd to verify and write RUN/test-quality.json with every stage when the tests are clean
    ok 1 - should move tdd to verify and write RUN/test-quality.json with every stage when the tests are clean
      ---
      duration_ms: 1401.513325
      type: 'test'
      ...
    1..1
ok 1 - the check out of tdd on a clean change
  ---
  duration_ms: 1402.540408
  type: 'suite'
  ...
# Subtest: the check out of tdd on a tautology
    # Subtest: should keep the run at tdd and list each finding with file:line, check and fix when a test asserts a test-local constant
    ok 1 - should keep the run at tdd and list each finding with file:line, check and fix when a test asserts a test-local constant
      ---
      duration_ms: 1435.994543
      type: 'test'
      ...
    # Subtest: should list the step error, the finding and the waiting mutation gate, and note kill as not run yet, when the step itself is not done
    ok 2 - should list the step error, the finding and the waiting mutation gate, and note kill as not run yet, when the step itself is not done
      ---
      duration_ms: 658.184076
      type: 'test'
      ...
    1..2
ok 2 - the check out of tdd on a tautology
  ---
  duration_ms: 2094.628091
  type: 'suite'
  ...
# Subtest: the branch target
    # Subtest: should name each uncovered branch when the tests leave one side of a changed branch unrun
    ok 1 - should name each uncovered branch when the tests leave one side of a changed branch unrun
      ---
      duration_ms: 559.283476
      type: 'test'
      ...
    # Subtest: should pass the same change when WORKFLOW_BRANCH_COVERAGE_MIN lowers the target under its percent
    ok 2 - should pass the same change when WORKFLOW_BRANCH_COVERAGE_MIN lowers the target under its percent
      ---
      duration_ms: 688.570731
      type: 'test'
      ...
    1..2
ok 3 - the branch target
  ---
  duration_ms: 1248.202756
  type: 'suite'
  ...
# Subtest: the cover command
    # Subtest: should exit 2 naming --cover-cmd and write nothing when the run has no cover command
    ok 1 - should exit 2 naming --cover-cmd and write nothing when the run has no cover command
      ---
      duration_ms: 131.863698
      type: 'test'
      ...
    # Subtest: should keep the cover command in the run and reuse it when a later next has none
    ok 2 - should keep the cover command in the run and reuse it when a later next has none
      ---
      duration_ms: 2430.104118
      type: 'test'
      ...
    # Subtest: should exit 2 with the fix when --cover-cmd has no {out}
    ok 3 - should exit 2 with the fix when --cover-cmd has no {out}
      ---
      duration_ms: 148.870299
      type: 'test'
      ...
    # Subtest: should keep the run at tdd with a NoData finding when the cover command writes no lcov
    ok 4 - should keep the run at tdd with a NoData finding when the cover command writes no lcov
      ---
      duration_ms: 1051.720182
      type: 'test'
      ...
    1..4
ok 4 - the cover command
  ---
  duration_ms: 3763.346058
  type: 'suite'
  ...
# Subtest: the flags and the sibling skill
    # Subtest: should say the check is off and write no test-quality.json when WORKFLOW_TEST_QUALITY_CHECK_ENABLED is false
    ok 1 - should say the check is off and write no test-quality.json when WORKFLOW_TEST_QUALITY_CHECK_ENABLED is false
      ---
      duration_ms: 465.41243
      type: 'test'
      ...
    # Subtest: should exit 2 with the fix when a test-quality flag value is not valid
    ok 2 - should exit 2 with the fix when a test-quality flag value is not valid
      ---
      duration_ms: 141.756848
      type: 'test'
      ...
    # Subtest: should keep the run at tdd and name how to install the skill when the test-quality folder is missing
    ok 3 - should keep the run at tdd and name how to install the skill when the test-quality folder is missing
      ---
      duration_ms: 487.423198
      type
... [cut: the output was 36098 chars; the first and last 4000 are kept] ...
   ...
    # Subtest: should keep every test when no allow id is valid
    ok 2 - should keep every test when no allow id is valid
      ---
      duration_ms: 6.563025
      type: 'test'
      ...
    1..2
ok 57 - the tests the kill stage runs
  ---
  duration_ms: 7.447363
  type: 'suite'
  ...
# Subtest: main in this process
    # Subtest: should exit 1 and list each finding with file, line, check and fix when an added test is a tautology
    ok 1 - should exit 1 and list each finding with file, line, check and fix when an added test is a tautology
      ---
      duration_ms: 216.249189
      type: 'test'
      ...
    # Subtest: should exit 0 when the tautology is in a test the branch did not touch
    ok 2 - should exit 0 when the tautology is in a test the branch did not touch
      ---
      duration_ms: 167.6626
      type: 'test'
      ...
    # Subtest: should flag a test with no assert when the branch deletes the only assert of an existing test
    ok 3 - should flag a test with no assert when the branch deletes the only assert of an existing test
      ---
      duration_ms: 418.289074
      type: 'test'
      ...
    # Subtest: should exit 0 when the branch deletes a whole test between two untouched tautologies
    ok 4 - should exit 0 when the branch deletes a whole test between two untouched tautologies
      ---
      duration_ms: 318.295757
      type: 'test'
      ...
    # Subtest: should exit 2 with the error when the base is not a ref
    ok 5 - should exit 2 with the error when the base is not a ref
      ---
      duration_ms: 166.632715
      type: 'test'
      ...
    # Subtest: should exit 2 with a usage line when cli.mjs or tq.mjs is started with no command
    ok 6 - should exit 2 with a usage line when cli.mjs or tq.mjs is started with no command
      ---
      duration_ms: 188.163572
      type: 'test'
      ...
    # Subtest: should give 100 percent without running the cover command when no source line changed
    ok 7 - should give 100 percent without running the cover command when no source line changed
      ---
      duration_ms: 193.346608
      type: 'test'
      ...
    # Subtest: should pass an allow tag only when its id is in the ADR that covers the file
    ok 8 - should pass an allow tag only when its id is in the ADR that covers the file
      ---
      duration_ms: 235.635084
      type: 'test'
      ...
    # Subtest: should exit 2 naming the flag when --repo does not exist or the --mutation file cannot be read
    ok 9 - should exit 2 naming the flag when --repo does not exist or the --mutation file cannot be read
      ---
      duration_ms: 194.372174
      type: 'test'
      ...
    # Subtest: should list a test file as skipped with the reason when its runner gets no stub config
    ok 10 - should list a test file as skipped with the reason when its runner gets no stub config
      ---
      duration_ms: 232.250695
      type: 'test'
      ...
    # Subtest: should let a changed source file with no branch data pass only when it carries a NoData tag with an answer id of the ADR
    ok 11 - should let a changed source file with no branch data pass only when it carries a NoData tag with an answer id of the ADR
      ---
      duration_ms: 254.002614
      type: 'test'
      ...
    # Subtest: should resolve a linked cwd to its real path when main runs in this process
    ok 12 - should resolve a linked cwd to its real path when main runs in this process
      ---
      duration_ms: 147.374187
      type: 'test'
      ...
    # Subtest: should name a test file in another language as not checked when the branch adds it
    ok 13 - should name a test file in another language as not checked when the branch adds it
      ---
      duration_ms: 184.725766
      type: 'test'
      ...
    1..13
ok 58 - main in this process
  ---
  duration_ms: 2917.716728
  type: 'suite'
  ...
1..58
# tests 125
# suites 33
# pass 125
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 11370.935197
```

## Baseline
<!-- verify: written by verify.mjs; sha256:75097bd8f7a86492 -->
env: cloud (local shell)
run: sh /mnt/project-files/test-quality-guard/verify/dogfood.sh
result: pass
expect: exit 0; regex /^findings per check: none; total 0; branch 100% of 100%/m
```
{"ok":true,"findings":[],"skipped":[],"notChecked":["skills/test-quality/fixtures/test_cheats.py.txt"],"notes":[],"branch":{"pct":100,"min":100}}
findings per check: none; total 0; branch 100% of 100%; not checked: skills/test-quality/fixtures/test_cheats.py.txt
```

## Lcov
<!-- verify: written by verify.mjs; sha256:564168f09770717d -->
env: cloud (local shell)
run: node --test skills/test-quality/branch.test.mjs skills/dev-workflow/workflow.tq.test.mjs skills/dev-workflow/workflow.tq.e2e.test.mjs skills/paired-agent-tdd/gates.test.mjs skills/paired-agent-tdd/tdd.quality.test.mjs skills/paired-agent-tdd/tdd.quality.green.test.mjs skills/qa-sweep/quality.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Lcov
```
TAP version 13
# Subtest: should block next from tdd on a tautology and pass once the test is clean when the flags are unset
ok 1 - should block next from tdd on a tautology and pass once the test is clean when the flags are unset
  ---
  duration_ms: 3778.847929
  type: 'test'
  ...
# Subtest: should exit 2 naming --cover-cmd when the flags are unset and no cover command was given
ok 2 - should exit 2 naming --cover-cmd when the flags are unset and no cover command was given
  ---
  duration_ms: 418.038333
  type: 'test'
  ...
# Subtest: should print that the check is off and write no result when WORKFLOW_TEST_QUALITY_CHECK_ENABLED is false
ok 3 - should print that the check is off and write no result when WORKFLOW_TEST_QUALITY_CHECK_ENABLED is false
  ---
  duration_ms: 1137.148252
  type: 'test'
  ...
# Subtest: should exit 2 with the fix when a test-quality flag value is not valid
ok 4 - should exit 2 with the fix when a test-quality flag value is not valid
  ---
  duration_ms: 687.613116
  type: 'test'
  ...
# Subtest: the check out of tdd on a clean change
    # Subtest: should move tdd to verify and write RUN/test-quality.json with every stage when the tests are clean
    ok 1 - should move tdd to verify and write RUN/test-quality.json with every stage when the tests are clean
      ---
      duration_ms: 1989.861121
      type: 'test'
      ...
    1..1
ok 5 - the check out of tdd on a clean change
  ---
  duration_ms: 1990.888905
  type: 'suite'
  ...
# Subtest: the check out of tdd on a tautology
    # Subtest: should keep the run at tdd and list each finding with file:line, check and fix when a test asserts a test-local constant
    ok 1 - should keep the run at tdd and list each finding with file:line, check and fix when a test asserts a test-local constant
      ---
      duration_ms: 1828.907471
      type: 'test'
      ...
    # Subtest: should list the step error, the finding and the waiting mutation gate, and note kill as not run yet, when the step itself is not done
    ok 2 - should list the step error, the finding and the waiting mutation gate, and note kill as not run yet, when the step itself is not done
      ---
      duration_ms: 614.412761
      type: 'test'
      ...
    1..2
ok 6 - the check out of tdd on a tautology
  ---
  duration_ms: 2443.76371
  type: 'suite'
  ...
# Subtest: the branch target
    # Subtest: should name each uncovered branch when the tests leave one side of a changed branch unrun
    ok 1 - should name each uncovered branch when the tests leave one side of a changed branch unrun
      ---
      duration_ms: 796.56531
      type: 'test'
      ...
    # Subtest: should pass the same change when WORKFLOW_BRANCH_COVERAGE_MIN lowers the target under its percent
    ok 2 - should pass the same change when WORKFLOW_BRANCH_COVERAGE_MIN lowers the target under its percent
      ---
      duration_ms: 546.898678
      type: 'test'
      ...
    1..2
ok 7 - the branch target
  ---
  duration_ms: 1343.858852
  type: 'suite'
  ...
# Subtest: the cover command
    # Subtest: should exit 2 naming --cover-cmd and write nothing when the run has no cover command
    ok 1 - should exit 2 naming --cover-cmd and write nothing when the run has no cover command
      ---
      duration_ms: 232.779116
      type: 'test'
      ...
    # Subtest: should keep the cover command in the run and reuse it when a later next has none
    ok 2 - should keep the cover command in the run and reuse it when a later next has none
      ---
      duration_ms: 3695.954468
      type: 'test'
      ...
    # Subtest: should exit 2 with the fix when --cover-cmd has no {out}
    ok 3 - should exit 2 with the fix when --cover-cmd has no {out}
      ---
      duration_ms: 311.076131
      type: 'test'
      ...
    # Subtest: should keep the run at tdd with a NoData finding when the cover command writes no lcov
    ok 4 - should keep the run at tdd with a NoData finding when the cover command writes no lcov
      ---
      d
... [cut: the output was 36145 chars; the first and last 4000 are kept] ...
83
      type: 'test'
      ...
    # Subtest: should throw and name the range when the target is not a whole number from 0 to 100
    ok 4 - should throw and name the range when the target is not a whole number from 0 to 100
      ---
      duration_ms: 0.442336
      type: 'test'
      ...
    1..4
ok 59 - the branch target
  ---
  duration_ms: 1.455238
  type: 'suite'
  ...
# Subtest: no branch data for a changed file
    # Subtest: should report NoData with the fix when a changed source file has no branch records
    ok 1 - should report NoData with the fix when a changed source file has no branch records
      ---
      duration_ms: 0.209229
      type: 'test'
      ...
    # Subtest: should not report NoData when the file has branch records or no changed line
    ok 2 - should not report NoData when the file has branch records or no changed line
      ---
      duration_ms: 0.170914
      type: 'test'
      ...
    # Subtest: should report NoData for every changed file when the lcov is empty, whatever the target
    ok 3 - should report NoData for every changed file when the lcov is empty, whatever the target
      ---
      duration_ms: 0.080522
      type: 'test'
      ...
    1..3
ok 60 - no branch data for a changed file
  ---
  duration_ms: 0.538538
  type: 'suite'
  ...
# Subtest: an owner answer that lets a file with no branch data pass
    # Subtest: should list the NoData tags of a source file with their line and id when the file carries them
    ok 1 - should list the NoData tags of a source file with their line and id when the file carries them
      ---
      duration_ms: 3.01788
      type: 'test'
      ...
    # Subtest: should not report NoData when the file carries a tag with a valid answer id anywhere in it
    ok 2 - should not report NoData when the file carries a tag with a valid answer id anywhere in it
      ---
      duration_ms: 0.225398
      type: 'test'
      ...
    # Subtest: should keep NoData and report AllowId on a changed tag line when the id is a DoD item id or not in the ADR
    ok 3 - should keep NoData and report AllowId on a changed tag line when the id is a DoD item id or not in the ADR
      ---
      duration_ms: 0.150146
      type: 'test'
      ...
    # Subtest: should still report the uncovered branches when a file with branch records carries a valid tag
    ok 4 - should still report the uncovered branches when a file with branch records carries a valid tag
      ---
      duration_ms: 0.136636
      type: 'test'
      ...
    1..4
ok 61 - an owner answer that lets a file with no branch data pass
  ---
  duration_ms: 3.665344
  type: 'suite'
  ...
# Subtest: coverage-ignore comments on changed lines
    # Subtest: should list each ignore comment with its line, kind and the allow tags in reach when a file has them
    ok 1 - should list each ignore comment with its line, kind and the allow tags in reach when a file has them
      ---
      duration_ms: 1.004471
      type: 'test'
      ...
    # Subtest: should report Ignore when an ignore comment on a changed line has no valid allow tag
    ok 2 - should report Ignore when an ignore comment on a changed line has no valid allow tag
      ---
      duration_ms: 0.385796
      type: 'test'
      ...
    # Subtest: should sort findings by file and then by line when Ignore and Branch findings mix
    ok 3 - should sort findings by file and then by line when Ignore and Branch findings mix
      ---
      duration_ms: 0.121805
      type: 'test'
      ...
    # Subtest: should not report Ignore when the tag id is valid or the comment line did not change
    ok 4 - should not report Ignore when the tag id is valid or the comment line did not change
      ---
      duration_ms: 0.182964
      type: 'test'
      ...
    1..4
ok 62 - coverage-ignore comments on changed lines
  ---
  duration_ms: 1.804062
  type: 'suite'
  ...
1..62
# tests 121
# suites 28
# pass 121
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 22920.661342
```

## Where
<!-- verify: written by verify.mjs; sha256:db1a897f3768e166 -->
env: cloud (local shell)
run: node --test skills/dev-workflow/workflow.tq.test.mjs skills/dev-workflow/workflow.tq.e2e.test.mjs skills/paired-agent-tdd/quality.test.mjs skills/paired-agent-tdd/tdd.quality.test.mjs skills/paired-agent-tdd/tdd.quality.green.test.mjs skills/qa-sweep/quality.test.mjs skills/qa-sweep/findings.test.mjs skills/qa-sweep/e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Where
```
TAP version 13
# Subtest: should block next from tdd on a tautology and pass once the test is clean when the flags are unset
ok 1 - should block next from tdd on a tautology and pass once the test is clean when the flags are unset
  ---
  duration_ms: 3419.362277
  type: 'test'
  ...
# Subtest: should exit 2 naming --cover-cmd when the flags are unset and no cover command was given
ok 2 - should exit 2 naming --cover-cmd when the flags are unset and no cover command was given
  ---
  duration_ms: 312.063239
  type: 'test'
  ...
# Subtest: should print that the check is off and write no result when WORKFLOW_TEST_QUALITY_CHECK_ENABLED is false
ok 3 - should print that the check is off and write no result when WORKFLOW_TEST_QUALITY_CHECK_ENABLED is false
  ---
  duration_ms: 859.025534
  type: 'test'
  ...
# Subtest: should exit 2 with the fix when a test-quality flag value is not valid
ok 4 - should exit 2 with the fix when a test-quality flag value is not valid
  ---
  duration_ms: 712.656559
  type: 'test'
  ...
# Subtest: the check out of tdd on a clean change
    # Subtest: should move tdd to verify and write RUN/test-quality.json with every stage when the tests are clean
    ok 1 - should move tdd to verify and write RUN/test-quality.json with every stage when the tests are clean
      ---
      duration_ms: 1697.636563
      type: 'test'
      ...
    1..1
ok 5 - the check out of tdd on a clean change
  ---
  duration_ms: 1698.571242
  type: 'suite'
  ...
# Subtest: the check out of tdd on a tautology
    # Subtest: should keep the run at tdd and list each finding with file:line, check and fix when a test asserts a test-local constant
    ok 1 - should keep the run at tdd and list each finding with file:line, check and fix when a test asserts a test-local constant
      ---
      duration_ms: 1570.956134
      type: 'test'
      ...
    # Subtest: should list the step error, the finding and the waiting mutation gate, and note kill as not run yet, when the step itself is not done
    ok 2 - should list the step error, the finding and the waiting mutation gate, and note kill as not run yet, when the step itself is not done
      ---
      duration_ms: 616.90477
      type: 'test'
      ...
    1..2
ok 6 - the check out of tdd on a tautology
  ---
  duration_ms: 2188.31672
  type: 'suite'
  ...
# Subtest: the branch target
    # Subtest: should name each uncovered branch when the tests leave one side of a changed branch unrun
    ok 1 - should name each uncovered branch when the tests leave one side of a changed branch unrun
      ---
      duration_ms: 657.153137
      type: 'test'
      ...
    # Subtest: should pass the same change when WORKFLOW_BRANCH_COVERAGE_MIN lowers the target under its percent
    ok 2 - should pass the same change when WORKFLOW_BRANCH_COVERAGE_MIN lowers the target under its percent
      ---
      duration_ms: 694.615889
      type: 'test'
      ...
    1..2
ok 7 - the branch target
  ---
  duration_ms: 1352.108075
  type: 'suite'
  ...
# Subtest: the cover command
    # Subtest: should exit 2 naming --cover-cmd and write nothing when the run has no cover command
    ok 1 - should exit 2 naming --cover-cmd and write nothing when the run has no cover command
      ---
      duration_ms: 133.655102
      type: 'test'
      ...
    # Subtest: should keep the cover command in the run and reuse it when a later next has none
    ok 2 - should keep the cover command in the run and reuse it when a later next has none
      ---
      duration_ms: 3507.874508
      type: 'test'
      ...
    # Subtest: should exit 2 with the fix when --cover-cmd has no {out}
    ok 3 - should exit 2 with the fix when --cover-cmd has no {out}
      ---
      duration_ms: 289.48166
      type: 'test'
      ...
    # Subtest: should keep the run at tdd with a NoData finding when the cover command writes no lcov
    ok 4 - should keep the run at tdd with a NoData finding when the cover command writes no lcov
      ---
      dur
... [cut: the output was 30278 chars; the first and last 4000 are kept] ...
static and say why when findings.json has no cover
      ---
      duration_ms: 95.742392
      type: 'test'
      ...
    1..1
ok 51 - a sweep without cover
  ---
  duration_ms: 95.92992
  type: 'suite'
  ...
# Subtest: a sweep whose written test is not a unit test
    # Subtest: should run only static on it when its finding is an integration gap
    ok 1 - should run only static on it when its finding is an integration gap
      ---
      duration_ms: 99.280098
      type: 'test'
      ...
    1..1
ok 52 - a sweep whose written test is not a unit test
  ---
  duration_ms: 99.446852
  type: 'suite'
  ...
# Subtest: the flags
    # Subtest: should run nothing and say it is off when QA_TEST_QUALITY_CHECK_ENABLED is false
    ok 1 - should run nothing and say it is off when QA_TEST_QUALITY_CHECK_ENABLED is false
      ---
      duration_ms: 30.663041
      type: 'test'
      ...
    # Subtest: should check against the branch target of QA_BRANCH_COVERAGE_MIN when the flag is set
    ok 2 - should check against the branch target of QA_BRANCH_COVERAGE_MIN when the flag is set
      ---
      duration_ms: 524.497265
      type: 'test'
      ...
    # Subtest: should throw the fix when a flag value is not valid
    ok 3 - should throw the fix when a flag value is not valid
      ---
      duration_ms: 36.033413
      type: 'test'
      ...
    1..3
ok 53 - the flags
  ---
  duration_ms: 591.587954
  type: 'suite'
  ...
# Subtest: a missing test-quality skill
    # Subtest: should stop with the install command, never a skip, when the skill is not found
    ok 1 - should stop with the install command, never a skip, when the skill is not found
      ---
      duration_ms: 36.464924
      type: 'test'
      ...
    # Subtest: should stop with the install command when the paired-agent-tdd skill is not found
    ok 2 - should stop with the install command when the paired-agent-tdd skill is not found
      ---
      duration_ms: 29.705377
      type: 'test'
      ...
    # Subtest: should stop with the error of the check when the kill stage cannot load the mutation skill
    ok 3 - should stop with the error of the check when the kill stage cannot load the mutation skill
      ---
      duration_ms: 272.03472
      type: 'test'
      ...
    1..3
ok 54 - a missing test-quality skill
  ---
  duration_ms: 338.607652
  type: 'suite'
  ...
# Subtest: the tests_written entries
    # Subtest: should skip an entry with no path and check the others when one entry has an empty path
    ok 1 - should skip an entry with no path and check the others when one entry has an empty path
      ---
      duration_ms: 96.632561
      type: 'test'
      ...
    # Subtest: should pass with only static and say why when findings.json lists no test written and no finding
    ok 2 - should pass with only static and say why when findings.json lists no test written and no finding
      ---
      duration_ms: 37.863005
      type: 'test'
      ...
    # Subtest: should run only static when findings.json has cover but no finding to give a written test its tier
    ok 3 - should run only static when findings.json has cover but no finding to give a written test its tier
      ---
      duration_ms: 101.010803
      type: 'test'
      ...
    # Subtest: should read the mutants of an absolute mutation path and of a file that lists none when findings.json names both
    ok 4 - should read the mutants of an absolute mutation path and of a file that lists none when findings.json names both
      ---
      duration_ms: 526.950511
      type: 'test'
      ...
    # Subtest: should give the error when a written path is outside the repo
    ok 5 - should give the error when a written path is outside the repo
      ---
      duration_ms: 44.926045
      type: 'test'
      ...
    1..5
ok 55 - the tests_written entries
  ---
  duration_ms: 807.747373
  type: 'suite'
  ...
1..55
# tests 106
# suites 24
# pass 106
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 26159.491578
```

## Fail
<!-- verify: written by verify.mjs; sha256:dd3ca62d9611ef04 -->
env: cloud (local shell)
run: node --test skills/test-quality/cli.e2e.test.mjs skills/test-quality/cli.test.mjs skills/dev-workflow/workflow.tq.test.mjs skills/paired-agent-tdd/gates.test.mjs skills/paired-agent-tdd/quality.test.mjs skills/qa-sweep/quality.test.mjs skills/qa-sweep/findings.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Fail
```
TAP version 13
# Subtest: the check out of tdd on a clean change
    # Subtest: should move tdd to verify and write RUN/test-quality.json with every stage when the tests are clean
    ok 1 - should move tdd to verify and write RUN/test-quality.json with every stage when the tests are clean
      ---
      duration_ms: 1762.554091
      type: 'test'
      ...
    1..1
ok 1 - the check out of tdd on a clean change
  ---
  duration_ms: 1763.688593
  type: 'suite'
  ...
# Subtest: the check out of tdd on a tautology
    # Subtest: should keep the run at tdd and list each finding with file:line, check and fix when a test asserts a test-local constant
    ok 1 - should keep the run at tdd and list each finding with file:line, check and fix when a test asserts a test-local constant
      ---
      duration_ms: 1672.856977
      type: 'test'
      ...
    # Subtest: should list the step error, the finding and the waiting mutation gate, and note kill as not run yet, when the step itself is not done
    ok 2 - should list the step error, the finding and the waiting mutation gate, and note kill as not run yet, when the step itself is not done
      ---
      duration_ms: 628.25746
      type: 'test'
      ...
    1..2
ok 2 - the check out of tdd on a tautology
  ---
  duration_ms: 2301.551368
  type: 'suite'
  ...
# Subtest: the branch target
    # Subtest: should name each uncovered branch when the tests leave one side of a changed branch unrun
    ok 1 - should name each uncovered branch when the tests leave one side of a changed branch unrun
      ---
      duration_ms: 684.951659
      type: 'test'
      ...
    # Subtest: should pass the same change when WORKFLOW_BRANCH_COVERAGE_MIN lowers the target under its percent
    ok 2 - should pass the same change when WORKFLOW_BRANCH_COVERAGE_MIN lowers the target under its percent
      ---
      duration_ms: 551.754495
      type: 'test'
      ...
    1..2
ok 3 - the branch target
  ---
  duration_ms: 1237.082707
  type: 'suite'
  ...
# Subtest: the cover command
    # Subtest: should exit 2 naming --cover-cmd and write nothing when the run has no cover command
    ok 1 - should exit 2 naming --cover-cmd and write nothing when the run has no cover command
      ---
      duration_ms: 142.33069
      type: 'test'
      ...
    # Subtest: should keep the cover command in the run and reuse it when a later next has none
    ok 2 - should keep the cover command in the run and reuse it when a later next has none
      ---
      duration_ms: 2922.959668
      type: 'test'
      ...
    # Subtest: should exit 2 with the fix when --cover-cmd has no {out}
    ok 3 - should exit 2 with the fix when --cover-cmd has no {out}
      ---
      duration_ms: 205.786058
      type: 'test'
      ...
    # Subtest: should keep the run at tdd with a NoData finding when the cover command writes no lcov
    ok 4 - should keep the run at tdd with a NoData finding when the cover command writes no lcov
      ---
      duration_ms: 1166.577427
      type: 'test'
      ...
    1..4
ok 4 - the cover command
  ---
  duration_ms: 4438.434678
  type: 'suite'
  ...
# Subtest: the flags and the sibling skill
    # Subtest: should say the check is off and write no test-quality.json when WORKFLOW_TEST_QUALITY_CHECK_ENABLED is false
    ok 1 - should say the check is off and write no test-quality.json when WORKFLOW_TEST_QUALITY_CHECK_ENABLED is false
      ---
      duration_ms: 620.979988
      type: 'test'
      ...
    # Subtest: should exit 2 with the fix when a test-quality flag value is not valid
    ok 2 - should exit 2 with the fix when a test-quality flag value is not valid
      ---
      duration_ms: 211.055546
      type: 'test'
      ...
    # Subtest: should keep the run at tdd and name how to install the skill when the test-quality folder is missing
    ok 3 - should keep the run at tdd and name how to install the skill when the test-quality folder is missing
      ---
      duration_ms: 605.448603
      type:
... [cut: the output was 38714 chars; the first and last 4000 are kept] ...
   ...
    # Subtest: should keep every test when no allow id is valid
    ok 2 - should keep every test when no allow id is valid
      ---
      duration_ms: 0.164222
      type: 'test'
      ...
    1..2
ok 83 - the tests the kill stage runs
  ---
  duration_ms: 0.850314
  type: 'suite'
  ...
# Subtest: main in this process
    # Subtest: should exit 1 and list each finding with file, line, check and fix when an added test is a tautology
    ok 1 - should exit 1 and list each finding with file, line, check and fix when an added test is a tautology
      ---
      duration_ms: 229.924216
      type: 'test'
      ...
    # Subtest: should exit 0 when the tautology is in a test the branch did not touch
    ok 2 - should exit 0 when the tautology is in a test the branch did not touch
      ---
      duration_ms: 177.759241
      type: 'test'
      ...
    # Subtest: should flag a test with no assert when the branch deletes the only assert of an existing test
    ok 3 - should flag a test with no assert when the branch deletes the only assert of an existing test
      ---
      duration_ms: 347.311797
      type: 'test'
      ...
    # Subtest: should exit 0 when the branch deletes a whole test between two untouched tautologies
    ok 4 - should exit 0 when the branch deletes a whole test between two untouched tautologies
      ---
      duration_ms: 301.280319
      type: 'test'
      ...
    # Subtest: should exit 2 with the error when the base is not a ref
    ok 5 - should exit 2 with the error when the base is not a ref
      ---
      duration_ms: 129.6478
      type: 'test'
      ...
    # Subtest: should exit 2 with a usage line when cli.mjs or tq.mjs is started with no command
    ok 6 - should exit 2 with a usage line when cli.mjs or tq.mjs is started with no command
      ---
      duration_ms: 176.361886
      type: 'test'
      ...
    # Subtest: should give 100 percent without running the cover command when no source line changed
    ok 7 - should give 100 percent without running the cover command when no source line changed
      ---
      duration_ms: 134.047363
      type: 'test'
      ...
    # Subtest: should pass an allow tag only when its id is in the ADR that covers the file
    ok 8 - should pass an allow tag only when its id is in the ADR that covers the file
      ---
      duration_ms: 189.251966
      type: 'test'
      ...
    # Subtest: should exit 2 naming the flag when --repo does not exist or the --mutation file cannot be read
    ok 9 - should exit 2 naming the flag when --repo does not exist or the --mutation file cannot be read
      ---
      duration_ms: 141.554319
      type: 'test'
      ...
    # Subtest: should list a test file as skipped with the reason when its runner gets no stub config
    ok 10 - should list a test file as skipped with the reason when its runner gets no stub config
      ---
      duration_ms: 170.399692
      type: 'test'
      ...
    # Subtest: should let a changed source file with no branch data pass only when it carries a NoData tag with an answer id of the ADR
    ok 11 - should let a changed source file with no branch data pass only when it carries a NoData tag with an answer id of the ADR
      ---
      duration_ms: 209.693539
      type: 'test'
      ...
    # Subtest: should resolve a linked cwd to its real path when main runs in this process
    ok 12 - should resolve a linked cwd to its real path when main runs in this process
      ---
      duration_ms: 160.346649
      type: 'test'
      ...
    # Subtest: should name a test file in another language as not checked when the branch adds it
    ok 13 - should name a test file in another language as not checked when the branch adds it
      ---
      duration_ms: 151.141546
      type: 'test'
      ...
    1..13
ok 84 - main in this process
  ---
  duration_ms: 2519.819033
  type: 'suite'
  ...
1..84
# tests 140
# suites 29
# pass 140
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 16158.021596
```

## Ci
<!-- verify: written by verify.mjs; sha256:23c2e156d7925fa7 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/9be4724d6799bdb35d75ac67b791c70ae723902f/check-runs (check "node 24 on ubuntu-latest (shard 1/2)")
result: pass
expect: exit 0
```
name: node 24 on ubuntu-latest (shard 1/2)
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/49475373518/job/152305738194
```

## Dogfood

Baseline (A16): the test-quality check over the tests this branch adds or edits, run by the Baseline item above (`--stage static,branch,blank`, the cover and test commands the dev-workflow run keeps, `--branch-min 100`, `--base origin/main`) at 9be4724:

| Check | Flagged tests |
|---|---|
| Taut, Pin, Copy, NoAssert, Trivial, Skip, Swallow, SelfMock, Order, UiState, Smoke, AllowId | 0 |
| Branch (changed source lines) | 0 (100 % of the branches ran) |
| NoData, Ignore | 0 |
| Blank | 0 |

Not checked (Lang): `skills/test-quality/fixtures/test_cheats.py.txt`, a fixture, not a test file. The same run at c9d4dac found 1: `TQ Branch skills/test-quality/blank.mjs:75` (the catch of the group kill in the signal handler ran only in a child process, which a signal ends before it writes coverage); 2ebd92e and 9be4724 add an in-process test for it. Kill is not in this count: it needs the mutation gate's result, and `workflow.mjs next` runs it.

Mutation re-run after the zero-trust review fixes (7e1f5d5..de0f804): the 7 changed sources (blank, branch, cli, kill, results, select, stub-loader) against every tracked test, reusing the gate's kills: 415 mutants, 391 killed, 3 timeouts, 7 marked equivalent before, 14 survived. c9d4dac adds tests that kill 8 of them (results.mjs 19, 21 x3, 24; select.mjs 60; stub-loader.mjs 29; blank.mjs 82); 6 are marked equivalent with reasons in the run's mutation-equivalent.json (blank.mjs 21, 102, 115: the marks from before on moved lines; results.mjs 22 x2: b is never 0; stub-loader.mjs 56: an order key only).

CI on 9be4724 (the Ci item reads one check run): all 9 check runs completed with success (node 22, 24 shard 1/2 and 2/2, 26 and 24 via asdf on ubuntu-latest; node 22, 24, 26 on macos-latest; node 24 in WSL on windows-latest).

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:ca970ffd3de260c4 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| added or edited tests on a branch with a flagged pattern (tautology, cheat, order) that reach a passing gate | not measured: no check exists | 0 | Taut, Pin, Copy, NoAssert, Trivial, Skip, Swallow, SelfMock, Order, Blank, Kill | met |
| branches on changed source lines with no test that reach a passing gate | not measured: coverage is lines only, 80 % | 0 | Branch, NoData, Ignore | met |
