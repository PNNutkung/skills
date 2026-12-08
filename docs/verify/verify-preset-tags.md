# Verify: verify-preset-tags (ADR 0024)

## Tag
<!-- verify: written by verify.mjs; sha256:74de2c92270a57fb -->
env: cloud (local shell)
run: node --test skills/verify/e2e.tags.test.mjs skills/verify/expect.tags.test.mjs skills/verify/tagmap.test.mjs skills/verify/fuzz.tags.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Tag
```
TAP version 13
# Subtest: verify run with tagged should/when tests
    # Subtest: should pass the item when its only test is tagged and named should/when with no id
    ok 1 - should pass the item when its only test is tagged and named should/when with no id
      ---
      duration_ms: 765.916843
      type: 'test'
      ...
    # Subtest: should pass the item when pytest -v prints the tagged python test as passed
    ok 2 - should pass the item when pytest -v prints the tagged python test as passed
      ---
      duration_ms: 594.43184
      type: 'test'
      ...
    # Subtest: should fail the item when the test has no tag and no id
    ok 3 - should fail the item when the test has no tag and no id
      ---
      duration_ms: 710.692609
      type: 'test'
      ...
    # Subtest: should read tags from the test files the branch changed when the command names none
    ok 4 - should read tags from the test files the branch changed when the command names none
      ---
      duration_ms: 626.872449
      type: 'test'
      ...
    # Subtest: should not credit a tagged test the branch did not change when the command names none
    ok 5 - should not credit a tagged test the branch did not change when the command names none
      ---
      duration_ms: 538.581442
      type: 'test'
      ...
    # Subtest: should warn on stderr and in the JSON with the path when a named test file is missing
    ok 6 - should warn on stderr and in the JSON with the path when a named test file is missing
      ---
      duration_ms: 481.011561
      type: 'test'
      ...
    # Subtest: should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
    ok 7 - should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
      ---
      duration_ms: 503.026104
      type: 'test'
      ...
    1..7
ok 1 - verify run with tagged should/when tests
  ---
  duration_ms: 4221.670461
  type: 'suite'
  ...
# Subtest: verify with VERIFY_PRESET_TAG_ENABLED set
    # Subtest: should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
    ok 1 - should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
      ---
      duration_ms: 904.82827
      type: 'test'
      ...
    # Subtest: should pass the item when the id is in the name and the flag is true
    ok 2 - should pass the item when the id is in the name and the flag is true
      ---
      duration_ms: 464.156128
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
    ok 3 - should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
      ---
      duration_ms: 219.355643
      type: 'test'
      ...
    1..3
ok 2 - verify with VERIFY_PRESET_TAG_ENABLED set
  ---
  duration_ms: 1588.748002
  type: 'suite'
  ...
# Subtest: verify record with tagged tests
    # Subtest: should pass a relayed run when the tagged title passes in its output
    ok 1 - should pass a relayed run when the tagged title passes in its output
      ---
      duration_ms: 453.317009
      type: 'test'
      ...
    # Subtest: should fail a relayed run when no passing line holds a tagged title or the id
    ok 2 - should fail a relayed run when no passing line holds a tagged title or the id
      ---
      duration_ms: 539.164829
      type: 'test'
      ...
    1..2
ok 3 - verify record with tagged tests
  ---
  duration_ms: 992.646116
  type: 'suite'
  ...
# Subtest: preset credit from a tagged title
    # Subtest: should pass the item when a tagged title passes in node, pytest, vitest or jest output
    ok 1 - should pass the item when a tagged title passes in node, pytest, vitest or jest output
      ---
      duration_ms: 11.759704
      type: 'test'
      ...
    # Subtest: should fail the item and say named or tagged when no passing test has the id or a tag
    ok 2 - should fail the item and say named or tagged when
... [cut: the output was 14954 chars; the first and last 4000 are kept] ...
.
# Subtest: tagged titles per DoD id
    # Subtest: should map each tagged test title to its id when the files carry tags
    ok 1 - should map each tagged test title to its id when the files carry tags
      ---
      duration_ms: 1.609389
      type: 'test'
      ...
    # Subtest: should map nothing when no test has a tag
    ok 2 - should map nothing when no test has a tag
      ---
      duration_ms: 0.146394
      type: 'test'
      ...
    # Subtest: should credit the id for any kind when the tag kind is happy, fail or edge
    ok 3 - should credit the id for any kind when the tag kind is happy, fail or edge
      ---
      duration_ms: 0.129336
      type: 'test'
      ...
    # Subtest: should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
    ok 4 - should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
      ---
      duration_ms: 0.209848
      type: 'test'
      ...
    # Subtest: should warn with the path and go on when a named file cannot be read
    ok 5 - should warn with the path and go on when a named file cannot be read
      ---
      duration_ms: 0.232486
      type: 'test'
      ...
    # Subtest: should warn with the path when a named file is not a js or py test file
    ok 6 - should warn with the path when a named file is not a js or py test file
      ---
      duration_ms: 5.496371
      type: 'test'
      ...
    # Subtest: should warn about an unreadable file when the caller does not say whether it was named
    ok 7 - should warn about an unreadable file when the caller does not say whether it was named
      ---
      duration_ms: 0.134442
      type: 'test'
      ...
    # Subtest: should warn about nothing unread when no file was named and a tracked file is gone
    ok 8 - should warn about nothing unread when no file was named and a tracked file is gone
      ---
      duration_ms: 0.125101
      type: 'test'
      ...
    # Subtest: should give no tag credit when the tagged title is a template with ${}
    ok 9 - should give no tag credit when the tagged title is a template with ${}
      ---
      duration_ms: 0.11984
      type: 'test'
      ...
    1..9
ok 10 - tagged titles per DoD id
  ---
  duration_ms: 8.595857
  type: 'suite'
  ...
# Subtest: tag map of a real git checkout
    # Subtest: should read the tags of every test file git knows when the command names none and there is no base branch
    ok 1 - should read the tags of every test file git knows when the command names none and there is no base branch
      ---
      duration_ms: 156.873634
      type: 'test'
      ...
    # Subtest: should read only named files and warn about none when the folder is not a git repo
    ok 2 - should read only named files and warn about none when the folder is not a git repo
      ---
      duration_ms: 58.902407
      type: 'test'
      ...
    1..2
ok 11 - tag map of a real git checkout
  ---
  duration_ms: 216.118392
  type: 'suite'
  ...
# Subtest: tag map of a branch
    # Subtest: should not credit an old test of another feature when the command names no file and the id is reused
    ok 1 - should not credit an old test of another feature when the command names no file and the id is reused
      ---
      duration_ms: 506.810425
      type: 'test'
      ...
    # Subtest: should take an untracked test file when the command names its folder
    ok 2 - should take an untracked test file when the command names its folder
      ---
      duration_ms: 179.803991
      type: 'test'
      ...
    # Subtest: should read each file once when the same cache serves two commands
    ok 3 - should read each file once when the same cache serves two commands
      ---
      duration_ms: 33.359409
      type: 'test'
      ...
    1..3
ok 12 - tag map of a branch
  ---
  duration_ms: 721.265631
  type: 'suite'
  ...
1..12
# tests 52
# suites 12
# pass 52
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 6928.464528
```

## NoTag
<!-- verify: written by verify.mjs; sha256:c1cd347a14e8837d -->
env: cloud (local shell)
run: node --test skills/verify/e2e.tags.test.mjs skills/verify/expect.tags.test.mjs skills/verify/tagmap.test.mjs skills/verify/fuzz.tags.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with NoTag
```
TAP version 13
# Subtest: verify run with tagged should/when tests
    # Subtest: should pass the item when its only test is tagged and named should/when with no id
    ok 1 - should pass the item when its only test is tagged and named should/when with no id
      ---
      duration_ms: 666.757156
      type: 'test'
      ...
    # Subtest: should pass the item when pytest -v prints the tagged python test as passed
    ok 2 - should pass the item when pytest -v prints the tagged python test as passed
      ---
      duration_ms: 581.485724
      type: 'test'
      ...
    # Subtest: should fail the item when the test has no tag and no id
    ok 3 - should fail the item when the test has no tag and no id
      ---
      duration_ms: 616.543569
      type: 'test'
      ...
    # Subtest: should read tags from the test files the branch changed when the command names none
    ok 4 - should read tags from the test files the branch changed when the command names none
      ---
      duration_ms: 637.585955
      type: 'test'
      ...
    # Subtest: should not credit a tagged test the branch did not change when the command names none
    ok 5 - should not credit a tagged test the branch did not change when the command names none
      ---
      duration_ms: 487.841588
      type: 'test'
      ...
    # Subtest: should warn on stderr and in the JSON with the path when a named test file is missing
    ok 6 - should warn on stderr and in the JSON with the path when a named test file is missing
      ---
      duration_ms: 446.493402
      type: 'test'
      ...
    # Subtest: should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
    ok 7 - should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
      ---
      duration_ms: 536.546131
      type: 'test'
      ...
    1..7
ok 1 - verify run with tagged should/when tests
  ---
  duration_ms: 3975.225996
  type: 'suite'
  ...
# Subtest: verify with VERIFY_PRESET_TAG_ENABLED set
    # Subtest: should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
    ok 1 - should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
      ---
      duration_ms: 953.595415
      type: 'test'
      ...
    # Subtest: should pass the item when the id is in the name and the flag is true
    ok 2 - should pass the item when the id is in the name and the flag is true
      ---
      duration_ms: 455.846144
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
    ok 3 - should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
      ---
      duration_ms: 221.584968
      type: 'test'
      ...
    1..3
ok 2 - verify with VERIFY_PRESET_TAG_ENABLED set
  ---
  duration_ms: 1631.376366
  type: 'suite'
  ...
# Subtest: verify record with tagged tests
    # Subtest: should pass a relayed run when the tagged title passes in its output
    ok 1 - should pass a relayed run when the tagged title passes in its output
      ---
      duration_ms: 438.119831
      type: 'test'
      ...
    # Subtest: should fail a relayed run when no passing line holds a tagged title or the id
    ok 2 - should fail a relayed run when no passing line holds a tagged title or the id
      ---
      duration_ms: 488.117126
      type: 'test'
      ...
    1..2
ok 3 - verify record with tagged tests
  ---
  duration_ms: 926.473926
  type: 'suite'
  ...
# Subtest: preset credit from a tagged title
    # Subtest: should pass the item when a tagged title passes in node, pytest, vitest or jest output
    ok 1 - should pass the item when a tagged title passes in node, pytest, vitest or jest output
      ---
      duration_ms: 15.593432
      type: 'test'
      ...
    # Subtest: should fail the item and say named or tagged when no passing test has the id or a tag
    ok 2 - should fail the item and say named or tagged wh
... [cut: the output was 14951 chars; the first and last 4000 are kept] ...
...
# Subtest: tagged titles per DoD id
    # Subtest: should map each tagged test title to its id when the files carry tags
    ok 1 - should map each tagged test title to its id when the files carry tags
      ---
      duration_ms: 1.306148
      type: 'test'
      ...
    # Subtest: should map nothing when no test has a tag
    ok 2 - should map nothing when no test has a tag
      ---
      duration_ms: 0.106327
      type: 'test'
      ...
    # Subtest: should credit the id for any kind when the tag kind is happy, fail or edge
    ok 3 - should credit the id for any kind when the tag kind is happy, fail or edge
      ---
      duration_ms: 4.984916
      type: 'test'
      ...
    # Subtest: should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
    ok 4 - should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
      ---
      duration_ms: 0.235185
      type: 'test'
      ...
    # Subtest: should warn with the path and go on when a named file cannot be read
    ok 5 - should warn with the path and go on when a named file cannot be read
      ---
      duration_ms: 0.210687
      type: 'test'
      ...
    # Subtest: should warn with the path when a named file is not a js or py test file
    ok 6 - should warn with the path when a named file is not a js or py test file
      ---
      duration_ms: 0.07151
      type: 'test'
      ...
    # Subtest: should warn about an unreadable file when the caller does not say whether it was named
    ok 7 - should warn about an unreadable file when the caller does not say whether it was named
      ---
      duration_ms: 0.054865
      type: 'test'
      ...
    # Subtest: should warn about nothing unread when no file was named and a tracked file is gone
    ok 8 - should warn about nothing unread when no file was named and a tracked file is gone
      ---
      duration_ms: 0.045263
      type: 'test'
      ...
    # Subtest: should give no tag credit when the tagged title is a template with ${}
    ok 9 - should give no tag credit when the tagged title is a template with ${}
      ---
      duration_ms: 0.106008
      type: 'test'
      ...
    1..9
ok 10 - tagged titles per DoD id
  ---
  duration_ms: 7.373406
  type: 'suite'
  ...
# Subtest: tag map of a real git checkout
    # Subtest: should read the tags of every test file git knows when the command names none and there is no base branch
    ok 1 - should read the tags of every test file git knows when the command names none and there is no base branch
      ---
      duration_ms: 61.293268
      type: 'test'
      ...
    # Subtest: should read only named files and warn about none when the folder is not a git repo
    ok 2 - should read only named files and warn about none when the folder is not a git repo
      ---
      duration_ms: 87.761835
      type: 'test'
      ...
    1..2
ok 11 - tag map of a real git checkout
  ---
  duration_ms: 149.20686
  type: 'suite'
  ...
# Subtest: tag map of a branch
    # Subtest: should not credit an old test of another feature when the command names no file and the id is reused
    ok 1 - should not credit an old test of another feature when the command names no file and the id is reused
      ---
      duration_ms: 382.279169
      type: 'test'
      ...
    # Subtest: should take an untracked test file when the command names its folder
    ok 2 - should take an untracked test file when the command names its folder
      ---
      duration_ms: 316.517025
      type: 'test'
      ...
    # Subtest: should read each file once when the same cache serves two commands
    ok 3 - should read each file once when the same cache serves two commands
      ---
      duration_ms: 17.631281
      type: 'test'
      ...
    1..3
ok 12 - tag map of a branch
  ---
  duration_ms: 718.769388
  type: 'suite'
  ...
1..12
# tests 52
# suites 12
# pass 52
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 6744.270236
```

## Files
<!-- verify: written by verify.mjs; sha256:622a017c745d64a9 -->
env: cloud (local shell)
run: node --test skills/verify/e2e.tags.test.mjs skills/verify/expect.tags.test.mjs skills/verify/tagmap.test.mjs skills/verify/fuzz.tags.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Files
```
TAP version 13
# Subtest: verify run with tagged should/when tests
    # Subtest: should pass the item when its only test is tagged and named should/when with no id
    ok 1 - should pass the item when its only test is tagged and named should/when with no id
      ---
      duration_ms: 827.683995
      type: 'test'
      ...
    # Subtest: should pass the item when pytest -v prints the tagged python test as passed
    ok 2 - should pass the item when pytest -v prints the tagged python test as passed
      ---
      duration_ms: 682.478226
      type: 'test'
      ...
    # Subtest: should fail the item when the test has no tag and no id
    ok 3 - should fail the item when the test has no tag and no id
      ---
      duration_ms: 633.200187
      type: 'test'
      ...
    # Subtest: should read tags from the test files the branch changed when the command names none
    ok 4 - should read tags from the test files the branch changed when the command names none
      ---
      duration_ms: 600.785515
      type: 'test'
      ...
    # Subtest: should not credit a tagged test the branch did not change when the command names none
    ok 5 - should not credit a tagged test the branch did not change when the command names none
      ---
      duration_ms: 521.817739
      type: 'test'
      ...
    # Subtest: should warn on stderr and in the JSON with the path when a named test file is missing
    ok 6 - should warn on stderr and in the JSON with the path when a named test file is missing
      ---
      duration_ms: 517.842398
      type: 'test'
      ...
    # Subtest: should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
    ok 7 - should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
      ---
      duration_ms: 575.887778
      type: 'test'
      ...
    1..7
ok 1 - verify run with tagged should/when tests
  ---
  duration_ms: 4361.005494
  type: 'suite'
  ...
# Subtest: verify with VERIFY_PRESET_TAG_ENABLED set
    # Subtest: should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
    ok 1 - should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
      ---
      duration_ms: 911.427587
      type: 'test'
      ...
    # Subtest: should pass the item when the id is in the name and the flag is true
    ok 2 - should pass the item when the id is in the name and the flag is true
      ---
      duration_ms: 459.748461
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
    ok 3 - should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
      ---
      duration_ms: 204.437531
      type: 'test'
      ...
    1..3
ok 2 - verify with VERIFY_PRESET_TAG_ENABLED set
  ---
  duration_ms: 1576.086357
  type: 'suite'
  ...
# Subtest: verify record with tagged tests
    # Subtest: should pass a relayed run when the tagged title passes in its output
    ok 1 - should pass a relayed run when the tagged title passes in its output
      ---
      duration_ms: 430.120025
      type: 'test'
      ...
    # Subtest: should fail a relayed run when no passing line holds a tagged title or the id
    ok 2 - should fail a relayed run when no passing line holds a tagged title or the id
      ---
      duration_ms: 587.083338
      type: 'test'
      ...
    1..2
ok 3 - verify record with tagged tests
  ---
  duration_ms: 1017.356746
  type: 'suite'
  ...
# Subtest: preset credit from a tagged title
    # Subtest: should pass the item when a tagged title passes in node, pytest, vitest or jest output
    ok 1 - should pass the item when a tagged title passes in node, pytest, vitest or jest output
      ---
      duration_ms: 15.670161
      type: 'test'
      ...
    # Subtest: should fail the item and say named or tagged when no passing test has the id or a tag
    ok 2 - should fail the item and say named or tagged w
... [cut: the output was 14959 chars; the first and last 4000 are kept] ...
.
# Subtest: tagged titles per DoD id
    # Subtest: should map each tagged test title to its id when the files carry tags
    ok 1 - should map each tagged test title to its id when the files carry tags
      ---
      duration_ms: 1.464502
      type: 'test'
      ...
    # Subtest: should map nothing when no test has a tag
    ok 2 - should map nothing when no test has a tag
      ---
      duration_ms: 0.106241
      type: 'test'
      ...
    # Subtest: should credit the id for any kind when the tag kind is happy, fail or edge
    ok 3 - should credit the id for any kind when the tag kind is happy, fail or edge
      ---
      duration_ms: 0.167639
      type: 'test'
      ...
    # Subtest: should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
    ok 4 - should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
      ---
      duration_ms: 0.193404
      type: 'test'
      ...
    # Subtest: should warn with the path and go on when a named file cannot be read
    ok 5 - should warn with the path and go on when a named file cannot be read
      ---
      duration_ms: 0.317144
      type: 'test'
      ...
    # Subtest: should warn with the path when a named file is not a js or py test file
    ok 6 - should warn with the path when a named file is not a js or py test file
      ---
      duration_ms: 0.12253
      type: 'test'
      ...
    # Subtest: should warn about an unreadable file when the caller does not say whether it was named
    ok 7 - should warn about an unreadable file when the caller does not say whether it was named
      ---
      duration_ms: 0.094223
      type: 'test'
      ...
    # Subtest: should warn about nothing unread when no file was named and a tracked file is gone
    ok 8 - should warn about nothing unread when no file was named and a tracked file is gone
      ---
      duration_ms: 0.091914
      type: 'test'
      ...
    # Subtest: should give no tag credit when the tagged title is a template with ${}
    ok 9 - should give no tag credit when the tagged title is a template with ${}
      ---
      duration_ms: 0.085234
      type: 'test'
      ...
    1..9
ok 10 - tagged titles per DoD id
  ---
  duration_ms: 6.346983
  type: 'suite'
  ...
# Subtest: tag map of a real git checkout
    # Subtest: should read the tags of every test file git knows when the command names none and there is no base branch
    ok 1 - should read the tags of every test file git knows when the command names none and there is no base branch
      ---
      duration_ms: 108.876391
      type: 'test'
      ...
    # Subtest: should read only named files and warn about none when the folder is not a git repo
    ok 2 - should read only named files and warn about none when the folder is not a git repo
      ---
      duration_ms: 36.643186
      type: 'test'
      ...
    1..2
ok 11 - tag map of a real git checkout
  ---
  duration_ms: 145.634814
  type: 'suite'
  ...
# Subtest: tag map of a branch
    # Subtest: should not credit an old test of another feature when the command names no file and the id is reused
    ok 1 - should not credit an old test of another feature when the command names no file and the id is reused
      ---
      duration_ms: 432.518597
      type: 'test'
      ...
    # Subtest: should take an untracked test file when the command names its folder
    ok 2 - should take an untracked test file when the command names its folder
      ---
      duration_ms: 299.968539
      type: 'test'
      ...
    # Subtest: should read each file once when the same cache serves two commands
    ok 3 - should read each file once when the same cache serves two commands
      ---
      duration_ms: 18.014546
      type: 'test'
      ...
    1..3
ok 12 - tag map of a branch
  ---
  duration_ms: 750.682536
  type: 'suite'
  ...
1..12
# tests 52
# suites 12
# pass 52
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 7061.623539
```

## Copy
<!-- verify: written by verify.mjs; sha256:efd9ff4b4ac388e0 -->
env: cloud (local shell)
run: node --test rules/checks/copies.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Copy
```
TAP version 13
# Subtest: verify keeps byte copies of the paired-agent-tdd tag modules
    # Subtest: should list the tag modules of paired-agent-tdd with their verify copies when the check starts
    ok 1 - should list the tag modules of paired-agent-tdd with their verify copies when the check starts
      ---
      duration_ms: 3.636549
      type: 'test'
      ...
    # Subtest: should find no diff when this repo is checked
    ok 2 - should find no diff when this repo is checked
      ---
      duration_ms: 1.001051
      type: 'test'
      ...
    # Subtest: should name the pair when a copy differs from its source
    ok 3 - should name the pair when a copy differs from its source
      ---
      duration_ms: 1.009694
      type: 'test'
      ...
    # Subtest: should name the pair when the copy or the source is missing
    ok 4 - should name the pair when the copy or the source is missing
      ---
      duration_ms: 1.923068
      type: 'test'
      ...
    # Subtest: should exit 1 and print the cp fix when the CLI finds a diff
    ok 5 - should exit 1 and print the cp fix when the CLI finds a diff
      ---
      duration_ms: 67.435445
      type: 'test'
      ...
    # Subtest: should check this repo and print ok JSON when the CLI gets no argument
    ok 6 - should check this repo and print ok JSON when the CLI gets no argument
      ---
      duration_ms: 46.576163
      type: 'test'
      ...
    # Subtest: should print nothing and set no exit code when another module imports the check
    ok 7 - should print nothing and set no exit code when another module imports the check
      ---
      duration_ms: 113.385187
      type: 'test'
      ...
    # Subtest: should return exit 2 with the usage when an argument is unknown or --root has no value
    ok 8 - should return exit 2 with the usage when an argument is unknown or --root has no value
      ---
      duration_ms: 0.278935
      type: 'test'
      ...
    # Subtest: should return exit 1 with the cp fix when main checks a root whose copy differs
    ok 9 - should return exit 1 with the cp fix when main checks a root whose copy differs
      ---
      duration_ms: 0.590547
      type: 'test'
      ...
    # Subtest: should exit 0 when the CLI finds the copies the same
    ok 10 - should exit 0 when the CLI finds the copies the same
      ---
      duration_ms: 104.199474
      type: 'test'
      ...
    1..10
ok 1 - verify keeps byte copies of the paired-agent-tdd tag modules
  ---
  duration_ms: 341.587763
  type: 'suite'
  ...
1..1
# tests 10
# suites 1
# pass 10
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 495.704928
```

## Flag
<!-- verify: written by verify.mjs; sha256:2d6f3b6d7989a0d3 -->
env: cloud (local shell)
run: node /mnt/project-files/verify-preset-tags/verify/tag-demo.mjs
result: pass
expect: exit 0; regex /^tags (on: AC1 pass|off: AC1 fail)$/m
```
--- 1/3 VERIFY_PRESET_TAG_ENABLED unset (default true): exit 0 ---
tags on: AC1 pass
pytest: AC2 pass
--- 2/3 VERIFY_PRESET_TAG_ENABLED=false: exit 0 ---
tags off: AC1 fail
pytest: AC2 fail
--- 3/3 VERIFY_PRESET_TAG_ENABLED=maybe (invalid): exit 2 ---
{"ok":false,"errors":["VERIFY_PRESET_TAG_ENABLED=maybe is not valid: use true or false"]}
```

## Bad
<!-- verify: written by verify.mjs; sha256:4074adfa832478f4 -->
env: cloud (local shell)
run: node --test skills/verify/e2e.tags.test.mjs skills/verify/expect.tags.test.mjs skills/verify/tagmap.test.mjs skills/verify/fuzz.tags.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Bad
```
TAP version 13
# Subtest: verify run with tagged should/when tests
    # Subtest: should pass the item when its only test is tagged and named should/when with no id
    ok 1 - should pass the item when its only test is tagged and named should/when with no id
      ---
      duration_ms: 576.968285
      type: 'test'
      ...
    # Subtest: should pass the item when pytest -v prints the tagged python test as passed
    ok 2 - should pass the item when pytest -v prints the tagged python test as passed
      ---
      duration_ms: 372.645587
      type: 'test'
      ...
    # Subtest: should fail the item when the test has no tag and no id
    ok 3 - should fail the item when the test has no tag and no id
      ---
      duration_ms: 481.149507
      type: 'test'
      ...
    # Subtest: should read tags from the test files the branch changed when the command names none
    ok 4 - should read tags from the test files the branch changed when the command names none
      ---
      duration_ms: 722.263608
      type: 'test'
      ...
    # Subtest: should not credit a tagged test the branch did not change when the command names none
    ok 5 - should not credit a tagged test the branch did not change when the command names none
      ---
      duration_ms: 532.340777
      type: 'test'
      ...
    # Subtest: should warn on stderr and in the JSON with the path when a named test file is missing
    ok 6 - should warn on stderr and in the JSON with the path when a named test file is missing
      ---
      duration_ms: 466.957947
      type: 'test'
      ...
    # Subtest: should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
    ok 7 - should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
      ---
      duration_ms: 477.210574
      type: 'test'
      ...
    1..7
ok 1 - verify run with tagged should/when tests
  ---
  duration_ms: 3630.70899
  type: 'suite'
  ...
# Subtest: verify with VERIFY_PRESET_TAG_ENABLED set
    # Subtest: should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
    ok 1 - should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
      ---
      duration_ms: 904.706421
      type: 'test'
      ...
    # Subtest: should pass the item when the id is in the name and the flag is true
    ok 2 - should pass the item when the id is in the name and the flag is true
      ---
      duration_ms: 701.798599
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
    ok 3 - should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
      ---
      duration_ms: 286.857047
      type: 'test'
      ...
    1..3
ok 2 - verify with VERIFY_PRESET_TAG_ENABLED set
  ---
  duration_ms: 1893.955004
  type: 'suite'
  ...
# Subtest: verify record with tagged tests
    # Subtest: should pass a relayed run when the tagged title passes in its output
    ok 1 - should pass a relayed run when the tagged title passes in its output
      ---
      duration_ms: 463.387652
      type: 'test'
      ...
    # Subtest: should fail a relayed run when no passing line holds a tagged title or the id
    ok 2 - should fail a relayed run when no passing line holds a tagged title or the id
      ---
      duration_ms: 489.511813
      type: 'test'
      ...
    1..2
ok 3 - verify record with tagged tests
  ---
  duration_ms: 953.035564
  type: 'suite'
  ...
# Subtest: preset credit from a tagged title
    # Subtest: should pass the item when a tagged title passes in node, pytest, vitest or jest output
    ok 1 - should pass the item when a tagged title passes in node, pytest, vitest or jest output
      ---
      duration_ms: 3.821825
      type: 'test'
      ...
    # Subtest: should fail the item and say named or tagged when no passing test has the id or a tag
    ok 2 - should fail the item and say named or tagged when
... [cut: the output was 14948 chars; the first and last 4000 are kept] ...
  ...
# Subtest: tagged titles per DoD id
    # Subtest: should map each tagged test title to its id when the files carry tags
    ok 1 - should map each tagged test title to its id when the files carry tags
      ---
      duration_ms: 1.524144
      type: 'test'
      ...
    # Subtest: should map nothing when no test has a tag
    ok 2 - should map nothing when no test has a tag
      ---
      duration_ms: 0.118214
      type: 'test'
      ...
    # Subtest: should credit the id for any kind when the tag kind is happy, fail or edge
    ok 3 - should credit the id for any kind when the tag kind is happy, fail or edge
      ---
      duration_ms: 0.103133
      type: 'test'
      ...
    # Subtest: should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
    ok 4 - should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
      ---
      duration_ms: 0.160566
      type: 'test'
      ...
    # Subtest: should warn with the path and go on when a named file cannot be read
    ok 5 - should warn with the path and go on when a named file cannot be read
      ---
      duration_ms: 0.162306
      type: 'test'
      ...
    # Subtest: should warn with the path when a named file is not a js or py test file
    ok 6 - should warn with the path when a named file is not a js or py test file
      ---
      duration_ms: 0.06109
      type: 'test'
      ...
    # Subtest: should warn about an unreadable file when the caller does not say whether it was named
    ok 7 - should warn about an unreadable file when the caller does not say whether it was named
      ---
      duration_ms: 0.04749
      type: 'test'
      ...
    # Subtest: should warn about nothing unread when no file was named and a tracked file is gone
    ok 8 - should warn about nothing unread when no file was named and a tracked file is gone
      ---
      duration_ms: 0.097651
      type: 'test'
      ...
    # Subtest: should give no tag credit when the tagged title is a template with ${}
    ok 9 - should give no tag credit when the tagged title is a template with ${}
      ---
      duration_ms: 0.067097
      type: 'test'
      ...
    1..9
ok 10 - tagged titles per DoD id
  ---
  duration_ms: 2.563142
  type: 'suite'
  ...
# Subtest: tag map of a real git checkout
    # Subtest: should read the tags of every test file git knows when the command names none and there is no base branch
    ok 1 - should read the tags of every test file git knows when the command names none and there is no base branch
      ---
      duration_ms: 72.49878
      type: 'test'
      ...
    # Subtest: should read only named files and warn about none when the folder is not a git repo
    ok 2 - should read only named files and warn about none when the folder is not a git repo
      ---
      duration_ms: 29.691768
      type: 'test'
      ...
    1..2
ok 11 - tag map of a real git checkout
  ---
  duration_ms: 102.299403
  type: 'suite'
  ...
# Subtest: tag map of a branch
    # Subtest: should not credit an old test of another feature when the command names no file and the id is reused
    ok 1 - should not credit an old test of another feature when the command names no file and the id is reused
      ---
      duration_ms: 335.519222
      type: 'test'
      ...
    # Subtest: should take an untracked test file when the command names its folder
    ok 2 - should take an untracked test file when the command names its folder
      ---
      duration_ms: 181.289654
      type: 'test'
      ...
    # Subtest: should read each file once when the same cache serves two commands
    ok 3 - should read each file once when the same cache serves two commands
      ---
      duration_ms: 27.114797
      type: 'test'
      ...
    1..3
ok 12 - tag map of a branch
  ---
  duration_ms: 544.123363
  type: 'suite'
  ...
1..12
# tests 52
# suites 12
# pass 52
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 6568.11987
```

## Kind
<!-- verify: written by verify.mjs; sha256:db876193e7d7b1ee -->
env: cloud (local shell)
run: node --test skills/verify/e2e.tags.test.mjs skills/verify/expect.tags.test.mjs skills/verify/tagmap.test.mjs skills/verify/fuzz.tags.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Kind
```
TAP version 13
# Subtest: verify run with tagged should/when tests
    # Subtest: should pass the item when its only test is tagged and named should/when with no id
    ok 1 - should pass the item when its only test is tagged and named should/when with no id
      ---
      duration_ms: 618.304303
      type: 'test'
      ...
    # Subtest: should pass the item when pytest -v prints the tagged python test as passed
    ok 2 - should pass the item when pytest -v prints the tagged python test as passed
      ---
      duration_ms: 498.374872
      type: 'test'
      ...
    # Subtest: should fail the item when the test has no tag and no id
    ok 3 - should fail the item when the test has no tag and no id
      ---
      duration_ms: 529.86806
      type: 'test'
      ...
    # Subtest: should read tags from the test files the branch changed when the command names none
    ok 4 - should read tags from the test files the branch changed when the command names none
      ---
      duration_ms: 634.450427
      type: 'test'
      ...
    # Subtest: should not credit a tagged test the branch did not change when the command names none
    ok 5 - should not credit a tagged test the branch did not change when the command names none
      ---
      duration_ms: 472.280071
      type: 'test'
      ...
    # Subtest: should warn on stderr and in the JSON with the path when a named test file is missing
    ok 6 - should warn on stderr and in the JSON with the path when a named test file is missing
      ---
      duration_ms: 476.219765
      type: 'test'
      ...
    # Subtest: should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
    ok 7 - should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
      ---
      duration_ms: 529.624239
      type: 'test'
      ...
    1..7
ok 1 - verify run with tagged should/when tests
  ---
  duration_ms: 3760.522653
  type: 'suite'
  ...
# Subtest: verify with VERIFY_PRESET_TAG_ENABLED set
    # Subtest: should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
    ok 1 - should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
      ---
      duration_ms: 945.849359
      type: 'test'
      ...
    # Subtest: should pass the item when the id is in the name and the flag is true
    ok 2 - should pass the item when the id is in the name and the flag is true
      ---
      duration_ms: 442.003973
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
    ok 3 - should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
      ---
      duration_ms: 220.953999
      type: 'test'
      ...
    1..3
ok 2 - verify with VERIFY_PRESET_TAG_ENABLED set
  ---
  duration_ms: 1609.18579
  type: 'suite'
  ...
# Subtest: verify record with tagged tests
    # Subtest: should pass a relayed run when the tagged title passes in its output
    ok 1 - should pass a relayed run when the tagged title passes in its output
      ---
      duration_ms: 368.563243
      type: 'test'
      ...
    # Subtest: should fail a relayed run when no passing line holds a tagged title or the id
    ok 2 - should fail a relayed run when no passing line holds a tagged title or the id
      ---
      duration_ms: 397.188169
      type: 'test'
      ...
    1..2
ok 3 - verify record with tagged tests
  ---
  duration_ms: 765.915512
  type: 'suite'
  ...
# Subtest: preset credit from a tagged title
    # Subtest: should pass the item when a tagged title passes in node, pytest, vitest or jest output
    ok 1 - should pass the item when a tagged title passes in node, pytest, vitest or jest output
      ---
      duration_ms: 4.087699
      type: 'test'
      ...
    # Subtest: should fail the item and say named or tagged when no passing test has the id or a tag
    ok 2 - should fail the item and say named or tagged when 
... [cut: the output was 14951 chars; the first and last 4000 are kept] ...
..
# Subtest: tagged titles per DoD id
    # Subtest: should map each tagged test title to its id when the files carry tags
    ok 1 - should map each tagged test title to its id when the files carry tags
      ---
      duration_ms: 5.32466
      type: 'test'
      ...
    # Subtest: should map nothing when no test has a tag
    ok 2 - should map nothing when no test has a tag
      ---
      duration_ms: 0.110199
      type: 'test'
      ...
    # Subtest: should credit the id for any kind when the tag kind is happy, fail or edge
    ok 3 - should credit the id for any kind when the tag kind is happy, fail or edge
      ---
      duration_ms: 0.091888
      type: 'test'
      ...
    # Subtest: should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
    ok 4 - should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
      ---
      duration_ms: 0.139852
      type: 'test'
      ...
    # Subtest: should warn with the path and go on when a named file cannot be read
    ok 5 - should warn with the path and go on when a named file cannot be read
      ---
      duration_ms: 0.141806
      type: 'test'
      ...
    # Subtest: should warn with the path when a named file is not a js or py test file
    ok 6 - should warn with the path when a named file is not a js or py test file
      ---
      duration_ms: 0.050868
      type: 'test'
      ...
    # Subtest: should warn about an unreadable file when the caller does not say whether it was named
    ok 7 - should warn about an unreadable file when the caller does not say whether it was named
      ---
      duration_ms: 0.042247
      type: 'test'
      ...
    # Subtest: should warn about nothing unread when no file was named and a tracked file is gone
    ok 8 - should warn about nothing unread when no file was named and a tracked file is gone
      ---
      duration_ms: 0.071549
      type: 'test'
      ...
    # Subtest: should give no tag credit when the tagged title is a template with ${}
    ok 9 - should give no tag credit when the tagged title is a template with ${}
      ---
      duration_ms: 0.066321
      type: 'test'
      ...
    1..9
ok 10 - tagged titles per DoD id
  ---
  duration_ms: 6.240667
  type: 'suite'
  ...
# Subtest: tag map of a real git checkout
    # Subtest: should read the tags of every test file git knows when the command names none and there is no base branch
    ok 1 - should read the tags of every test file git knows when the command names none and there is no base branch
      ---
      duration_ms: 121.508886
      type: 'test'
      ...
    # Subtest: should read only named files and warn about none when the folder is not a git repo
    ok 2 - should read only named files and warn about none when the folder is not a git repo
      ---
      duration_ms: 73.90252
      type: 'test'
      ...
    1..2
ok 11 - tag map of a real git checkout
  ---
  duration_ms: 195.550753
  type: 'suite'
  ...
# Subtest: tag map of a branch
    # Subtest: should not credit an old test of another feature when the command names no file and the id is reused
    ok 1 - should not credit an old test of another feature when the command names no file and the id is reused
      ---
      duration_ms: 303.309476
      type: 'test'
      ...
    # Subtest: should take an untracked test file when the command names its folder
    ok 2 - should take an untracked test file when the command names its folder
      ---
      duration_ms: 178.208724
      type: 'test'
      ...
    # Subtest: should read each file once when the same cache serves two commands
    ok 3 - should read each file once when the same cache serves two commands
      ---
      duration_ms: 33.451771
      type: 'test'
      ...
    1..3
ok 12 - tag map of a branch
  ---
  duration_ms: 515.201959
  type: 'suite'
  ...
1..12
# tests 52
# suites 12
# pass 52
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 6291.400576
```

## Path
<!-- verify: written by verify.mjs; sha256:a6af2d6002208636 -->
env: cloud (local shell)
run: node --test skills/verify/e2e.tags.test.mjs skills/verify/expect.tags.test.mjs skills/verify/tagmap.test.mjs skills/verify/fuzz.tags.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Path
```
TAP version 13
# Subtest: verify run with tagged should/when tests
    # Subtest: should pass the item when its only test is tagged and named should/when with no id
    ok 1 - should pass the item when its only test is tagged and named should/when with no id
      ---
      duration_ms: 723.94016
      type: 'test'
      ...
    # Subtest: should pass the item when pytest -v prints the tagged python test as passed
    ok 2 - should pass the item when pytest -v prints the tagged python test as passed
      ---
      duration_ms: 369.096172
      type: 'test'
      ...
    # Subtest: should fail the item when the test has no tag and no id
    ok 3 - should fail the item when the test has no tag and no id
      ---
      duration_ms: 580.555788
      type: 'test'
      ...
    # Subtest: should read tags from the test files the branch changed when the command names none
    ok 4 - should read tags from the test files the branch changed when the command names none
      ---
      duration_ms: 693.893368
      type: 'test'
      ...
    # Subtest: should not credit a tagged test the branch did not change when the command names none
    ok 5 - should not credit a tagged test the branch did not change when the command names none
      ---
      duration_ms: 556.375326
      type: 'test'
      ...
    # Subtest: should warn on stderr and in the JSON with the path when a named test file is missing
    ok 6 - should warn on stderr and in the JSON with the path when a named test file is missing
      ---
      duration_ms: 429.922744
      type: 'test'
      ...
    # Subtest: should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
    ok 7 - should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
      ---
      duration_ms: 493.962079
      type: 'test'
      ...
    1..7
ok 1 - verify run with tagged should/when tests
  ---
  duration_ms: 3849.05929
  type: 'suite'
  ...
# Subtest: verify with VERIFY_PRESET_TAG_ENABLED set
    # Subtest: should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
    ok 1 - should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
      ---
      duration_ms: 902.02547
      type: 'test'
      ...
    # Subtest: should pass the item when the id is in the name and the flag is true
    ok 2 - should pass the item when the id is in the name and the flag is true
      ---
      duration_ms: 544.452551
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
    ok 3 - should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
      ---
      duration_ms: 222.776745
      type: 'test'
      ...
    1..3
ok 2 - verify with VERIFY_PRESET_TAG_ENABLED set
  ---
  duration_ms: 1669.695229
  type: 'suite'
  ...
# Subtest: verify record with tagged tests
    # Subtest: should pass a relayed run when the tagged title passes in its output
    ok 1 - should pass a relayed run when the tagged title passes in its output
      ---
      duration_ms: 398.337125
      type: 'test'
      ...
    # Subtest: should fail a relayed run when no passing line holds a tagged title or the id
    ok 2 - should fail a relayed run when no passing line holds a tagged title or the id
      ---
      duration_ms: 485.532651
      type: 'test'
      ...
    1..2
ok 3 - verify record with tagged tests
  ---
  duration_ms: 883.999289
  type: 'suite'
  ...
# Subtest: preset credit from a tagged title
    # Subtest: should pass the item when a tagged title passes in node, pytest, vitest or jest output
    ok 1 - should pass the item when a tagged title passes in node, pytest, vitest or jest output
      ---
      duration_ms: 2.451939
      type: 'test'
      ...
    # Subtest: should fail the item and say named or tagged when no passing test has the id or a tag
    ok 2 - should fail the item and say named or tagged when n
... [cut: the output was 14948 chars; the first and last 4000 are kept] ...
..
# Subtest: tagged titles per DoD id
    # Subtest: should map each tagged test title to its id when the files carry tags
    ok 1 - should map each tagged test title to its id when the files carry tags
      ---
      duration_ms: 1.329584
      type: 'test'
      ...
    # Subtest: should map nothing when no test has a tag
    ok 2 - should map nothing when no test has a tag
      ---
      duration_ms: 0.105486
      type: 'test'
      ...
    # Subtest: should credit the id for any kind when the tag kind is happy, fail or edge
    ok 3 - should credit the id for any kind when the tag kind is happy, fail or edge
      ---
      duration_ms: 0.086601
      type: 'test'
      ...
    # Subtest: should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
    ok 4 - should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
      ---
      duration_ms: 0.157861
      type: 'test'
      ...
    # Subtest: should warn with the path and go on when a named file cannot be read
    ok 5 - should warn with the path and go on when a named file cannot be read
      ---
      duration_ms: 0.138698
      type: 'test'
      ...
    # Subtest: should warn with the path when a named file is not a js or py test file
    ok 6 - should warn with the path when a named file is not a js or py test file
      ---
      duration_ms: 0.051386
      type: 'test'
      ...
    # Subtest: should warn about an unreadable file when the caller does not say whether it was named
    ok 7 - should warn about an unreadable file when the caller does not say whether it was named
      ---
      duration_ms: 0.042133
      type: 'test'
      ...
    # Subtest: should warn about nothing unread when no file was named and a tracked file is gone
    ok 8 - should warn about nothing unread when no file was named and a tracked file is gone
      ---
      duration_ms: 0.084257
      type: 'test'
      ...
    # Subtest: should give no tag credit when the tagged title is a template with ${}
    ok 9 - should give no tag credit when the tagged title is a template with ${}
      ---
      duration_ms: 0.058581
      type: 'test'
      ...
    1..9
ok 10 - tagged titles per DoD id
  ---
  duration_ms: 2.242388
  type: 'suite'
  ...
# Subtest: tag map of a real git checkout
    # Subtest: should read the tags of every test file git knows when the command names none and there is no base branch
    ok 1 - should read the tags of every test file git knows when the command names none and there is no base branch
      ---
      duration_ms: 100.886915
      type: 'test'
      ...
    # Subtest: should read only named files and warn about none when the folder is not a git repo
    ok 2 - should read only named files and warn about none when the folder is not a git repo
      ---
      duration_ms: 77.83777
      type: 'test'
      ...
    1..2
ok 11 - tag map of a real git checkout
  ---
  duration_ms: 178.871094
  type: 'suite'
  ...
# Subtest: tag map of a branch
    # Subtest: should not credit an old test of another feature when the command names no file and the id is reused
    ok 1 - should not credit an old test of another feature when the command names no file and the id is reused
      ---
      duration_ms: 432.758229
      type: 'test'
      ...
    # Subtest: should take an untracked test file when the command names its folder
    ok 2 - should take an untracked test file when the command names its folder
      ---
      duration_ms: 145.726408
      type: 'test'
      ...
    # Subtest: should read each file once when the same cache serves two commands
    ok 3 - should read each file once when the same cache serves two commands
      ---
      duration_ms: 16.498514
      type: 'test'
      ...
    1..3
ok 12 - tag map of a branch
  ---
  duration_ms: 595.17701
  type: 'suite'
  ...
1..12
# tests 52
# suites 12
# pass 52
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 6617.021571
```

## Whole
<!-- verify: written by verify.mjs; sha256:d254a82957c30331 -->
env: cloud (local shell)
run: node --test skills/verify/e2e.tags.test.mjs skills/verify/expect.tags.test.mjs skills/verify/tagmap.test.mjs skills/verify/fuzz.tags.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Whole
```
TAP version 13
# Subtest: verify run with tagged should/when tests
    # Subtest: should pass the item when its only test is tagged and named should/when with no id
    ok 1 - should pass the item when its only test is tagged and named should/when with no id
      ---
      duration_ms: 660.992994
      type: 'test'
      ...
    # Subtest: should pass the item when pytest -v prints the tagged python test as passed
    ok 2 - should pass the item when pytest -v prints the tagged python test as passed
      ---
      duration_ms: 402.753899
      type: 'test'
      ...
    # Subtest: should fail the item when the test has no tag and no id
    ok 3 - should fail the item when the test has no tag and no id
      ---
      duration_ms: 527.275949
      type: 'test'
      ...
    # Subtest: should read tags from the test files the branch changed when the command names none
    ok 4 - should read tags from the test files the branch changed when the command names none
      ---
      duration_ms: 676.267873
      type: 'test'
      ...
    # Subtest: should not credit a tagged test the branch did not change when the command names none
    ok 5 - should not credit a tagged test the branch did not change when the command names none
      ---
      duration_ms: 450.748322
      type: 'test'
      ...
    # Subtest: should warn on stderr and in the JSON with the path when a named test file is missing
    ok 6 - should warn on stderr and in the JSON with the path when a named test file is missing
      ---
      duration_ms: 542.18804
      type: 'test'
      ...
    # Subtest: should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
    ok 7 - should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
      ---
      duration_ms: 451.887805
      type: 'test'
      ...
    1..7
ok 1 - verify run with tagged should/when tests
  ---
  duration_ms: 3713.379705
  type: 'suite'
  ...
# Subtest: verify with VERIFY_PRESET_TAG_ENABLED set
    # Subtest: should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
    ok 1 - should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
      ---
      duration_ms: 1018.112886
      type: 'test'
      ...
    # Subtest: should pass the item when the id is in the name and the flag is true
    ok 2 - should pass the item when the id is in the name and the flag is true
      ---
      duration_ms: 440.579221
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
    ok 3 - should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
      ---
      duration_ms: 261.415734
      type: 'test'
      ...
    1..3
ok 2 - verify with VERIFY_PRESET_TAG_ENABLED set
  ---
  duration_ms: 1720.482665
  type: 'suite'
  ...
# Subtest: verify record with tagged tests
    # Subtest: should pass a relayed run when the tagged title passes in its output
    ok 1 - should pass a relayed run when the tagged title passes in its output
      ---
      duration_ms: 403.145655
      type: 'test'
      ...
    # Subtest: should fail a relayed run when no passing line holds a tagged title or the id
    ok 2 - should fail a relayed run when no passing line holds a tagged title or the id
      ---
      duration_ms: 430.912437
      type: 'test'
      ...
    1..2
ok 3 - verify record with tagged tests
  ---
  duration_ms: 834.201026
  type: 'suite'
  ...
# Subtest: preset credit from a tagged title
    # Subtest: should pass the item when a tagged title passes in node, pytest, vitest or jest output
    ok 1 - should pass the item when a tagged title passes in node, pytest, vitest or jest output
      ---
      duration_ms: 7.175848
      type: 'test'
      ...
    # Subtest: should fail the item and say named or tagged when no passing test has the id or a tag
    ok 2 - should fail the item and say named or tagged whe
... [cut: the output was 14952 chars; the first and last 4000 are kept] ...
.
# Subtest: tagged titles per DoD id
    # Subtest: should map each tagged test title to its id when the files carry tags
    ok 1 - should map each tagged test title to its id when the files carry tags
      ---
      duration_ms: 1.808422
      type: 'test'
      ...
    # Subtest: should map nothing when no test has a tag
    ok 2 - should map nothing when no test has a tag
      ---
      duration_ms: 0.171362
      type: 'test'
      ...
    # Subtest: should credit the id for any kind when the tag kind is happy, fail or edge
    ok 3 - should credit the id for any kind when the tag kind is happy, fail or edge
      ---
      duration_ms: 0.155385
      type: 'test'
      ...
    # Subtest: should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
    ok 4 - should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
      ---
      duration_ms: 0.251742
      type: 'test'
      ...
    # Subtest: should warn with the path and go on when a named file cannot be read
    ok 5 - should warn with the path and go on when a named file cannot be read
      ---
      duration_ms: 0.305712
      type: 'test'
      ...
    # Subtest: should warn with the path when a named file is not a js or py test file
    ok 6 - should warn with the path when a named file is not a js or py test file
      ---
      duration_ms: 0.264945
      type: 'test'
      ...
    # Subtest: should warn about an unreadable file when the caller does not say whether it was named
    ok 7 - should warn about an unreadable file when the caller does not say whether it was named
      ---
      duration_ms: 0.163209
      type: 'test'
      ...
    # Subtest: should warn about nothing unread when no file was named and a tracked file is gone
    ok 8 - should warn about nothing unread when no file was named and a tracked file is gone
      ---
      duration_ms: 0.099688
      type: 'test'
      ...
    # Subtest: should give no tag credit when the tagged title is a template with ${}
    ok 9 - should give no tag credit when the tagged title is a template with ${}
      ---
      duration_ms: 0.110752
      type: 'test'
      ...
    1..9
ok 10 - tagged titles per DoD id
  ---
  duration_ms: 5.40041
  type: 'suite'
  ...
# Subtest: tag map of a real git checkout
    # Subtest: should read the tags of every test file git knows when the command names none and there is no base branch
    ok 1 - should read the tags of every test file git knows when the command names none and there is no base branch
      ---
      duration_ms: 118.130792
      type: 'test'
      ...
    # Subtest: should read only named files and warn about none when the folder is not a git repo
    ok 2 - should read only named files and warn about none when the folder is not a git repo
      ---
      duration_ms: 51.165224
      type: 'test'
      ...
    1..2
ok 11 - tag map of a real git checkout
  ---
  duration_ms: 169.419036
  type: 'suite'
  ...
# Subtest: tag map of a branch
    # Subtest: should not credit an old test of another feature when the command names no file and the id is reused
    ok 1 - should not credit an old test of another feature when the command names no file and the id is reused
      ---
      duration_ms: 360.374055
      type: 'test'
      ...
    # Subtest: should take an untracked test file when the command names its folder
    ok 2 - should take an untracked test file when the command names its folder
      ---
      duration_ms: 167.938581
      type: 'test'
      ...
    # Subtest: should read each file once when the same cache serves two commands
    ok 3 - should read each file once when the same cache serves two commands
      ---
      duration_ms: 20.003258
      type: 'test'
      ...
    1..3
ok 12 - tag map of a branch
  ---
  duration_ms: 548.515015
  type: 'suite'
  ...
1..12
# tests 52
# suites 12
# pass 52
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 6411.305048
```

## Record
<!-- verify: written by verify.mjs; sha256:8a8bb5ae128e93f2 -->
env: cloud (local shell)
run: node --test skills/verify/e2e.tags.test.mjs skills/verify/expect.tags.test.mjs skills/verify/tagmap.test.mjs skills/verify/fuzz.tags.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Record
```
TAP version 13
# Subtest: verify run with tagged should/when tests
    # Subtest: should pass the item when its only test is tagged and named should/when with no id
    ok 1 - should pass the item when its only test is tagged and named should/when with no id
      ---
      duration_ms: 518.954832
      type: 'test'
      ...
    # Subtest: should pass the item when pytest -v prints the tagged python test as passed
    ok 2 - should pass the item when pytest -v prints the tagged python test as passed
      ---
      duration_ms: 391.799716
      type: 'test'
      ...
    # Subtest: should fail the item when the test has no tag and no id
    ok 3 - should fail the item when the test has no tag and no id
      ---
      duration_ms: 471.010395
      type: 'test'
      ...
    # Subtest: should read tags from the test files the branch changed when the command names none
    ok 4 - should read tags from the test files the branch changed when the command names none
      ---
      duration_ms: 658.572548
      type: 'test'
      ...
    # Subtest: should not credit a tagged test the branch did not change when the command names none
    ok 5 - should not credit a tagged test the branch did not change when the command names none
      ---
      duration_ms: 619.31851
      type: 'test'
      ...
    # Subtest: should warn on stderr and in the JSON with the path when a named test file is missing
    ok 6 - should warn on stderr and in the JSON with the path when a named test file is missing
      ---
      duration_ms: 500.093042
      type: 'test'
      ...
    # Subtest: should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
    ok 7 - should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
      ---
      duration_ms: 485.428299
      type: 'test'
      ...
    1..7
ok 1 - verify run with tagged should/when tests
  ---
  duration_ms: 3646.477739
  type: 'suite'
  ...
# Subtest: verify with VERIFY_PRESET_TAG_ENABLED set
    # Subtest: should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
    ok 1 - should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
      ---
      duration_ms: 806.108032
      type: 'test'
      ...
    # Subtest: should pass the item when the id is in the name and the flag is true
    ok 2 - should pass the item when the id is in the name and the flag is true
      ---
      duration_ms: 582.569123
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
    ok 3 - should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
      ---
      duration_ms: 177.801796
      type: 'test'
      ...
    1..3
ok 2 - verify with VERIFY_PRESET_TAG_ENABLED set
  ---
  duration_ms: 1566.842951
  type: 'suite'
  ...
# Subtest: verify record with tagged tests
    # Subtest: should pass a relayed run when the tagged title passes in its output
    ok 1 - should pass a relayed run when the tagged title passes in its output
      ---
      duration_ms: 361.795326
      type: 'test'
      ...
    # Subtest: should fail a relayed run when no passing line holds a tagged title or the id
    ok 2 - should fail a relayed run when no passing line holds a tagged title or the id
      ---
      duration_ms: 330.296466
      type: 'test'
      ...
    1..2
ok 3 - verify record with tagged tests
  ---
  duration_ms: 692.298336
  type: 'suite'
  ...
# Subtest: preset credit from a tagged title
    # Subtest: should pass the item when a tagged title passes in node, pytest, vitest or jest output
    ok 1 - should pass the item when a tagged title passes in node, pytest, vitest or jest output
      ---
      duration_ms: 10.059987
      type: 'test'
      ...
    # Subtest: should fail the item and say named or tagged when no passing test has the id or a tag
    ok 2 - should fail the item and say named or tagged whe
... [cut: the output was 14943 chars; the first and last 4000 are kept] ...
'
  ...
# Subtest: tagged titles per DoD id
    # Subtest: should map each tagged test title to its id when the files carry tags
    ok 1 - should map each tagged test title to its id when the files carry tags
      ---
      duration_ms: 2.918096
      type: 'test'
      ...
    # Subtest: should map nothing when no test has a tag
    ok 2 - should map nothing when no test has a tag
      ---
      duration_ms: 0.171153
      type: 'test'
      ...
    # Subtest: should credit the id for any kind when the tag kind is happy, fail or edge
    ok 3 - should credit the id for any kind when the tag kind is happy, fail or edge
      ---
      duration_ms: 0.16609
      type: 'test'
      ...
    # Subtest: should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
    ok 4 - should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
      ---
      duration_ms: 0.310097
      type: 'test'
      ...
    # Subtest: should warn with the path and go on when a named file cannot be read
    ok 5 - should warn with the path and go on when a named file cannot be read
      ---
      duration_ms: 0.29675
      type: 'test'
      ...
    # Subtest: should warn with the path when a named file is not a js or py test file
    ok 6 - should warn with the path when a named file is not a js or py test file
      ---
      duration_ms: 0.119634
      type: 'test'
      ...
    # Subtest: should warn about an unreadable file when the caller does not say whether it was named
    ok 7 - should warn about an unreadable file when the caller does not say whether it was named
      ---
      duration_ms: 0.095709
      type: 'test'
      ...
    # Subtest: should warn about nothing unread when no file was named and a tracked file is gone
    ok 8 - should warn about nothing unread when no file was named and a tracked file is gone
      ---
      duration_ms: 0.07684
      type: 'test'
      ...
    # Subtest: should give no tag credit when the tagged title is a template with ${}
    ok 9 - should give no tag credit when the tagged title is a template with ${}
      ---
      duration_ms: 0.098618
      type: 'test'
      ...
    1..9
ok 10 - tagged titles per DoD id
  ---
  duration_ms: 4.686082
  type: 'suite'
  ...
# Subtest: tag map of a real git checkout
    # Subtest: should read the tags of every test file git knows when the command names none and there is no base branch
    ok 1 - should read the tags of every test file git knows when the command names none and there is no base branch
      ---
      duration_ms: 84.740322
      type: 'test'
      ...
    # Subtest: should read only named files and warn about none when the folder is not a git repo
    ok 2 - should read only named files and warn about none when the folder is not a git repo
      ---
      duration_ms: 46.979975
      type: 'test'
      ...
    1..2
ok 11 - tag map of a real git checkout
  ---
  duration_ms: 131.857035
  type: 'suite'
  ...
# Subtest: tag map of a branch
    # Subtest: should not credit an old test of another feature when the command names no file and the id is reused
    ok 1 - should not credit an old test of another feature when the command names no file and the id is reused
      ---
      duration_ms: 372.357157
      type: 'test'
      ...
    # Subtest: should take an untracked test file when the command names its folder
    ok 2 - should take an untracked test file when the command names its folder
      ---
      duration_ms: 126.20994
      type: 'test'
      ...
    # Subtest: should read each file once when the same cache serves two commands
    ok 3 - should read each file once when the same cache serves two commands
      ---
      duration_ms: 19.30026
      type: 'test'
      ...
    1..3
ok 12 - tag map of a branch
  ---
  duration_ms: 524.702162
  type: 'suite'
  ...
1..12
# tests 52
# suites 12
# pass 52
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 5983.46441
```

## Name
<!-- verify: written by verify.mjs; sha256:9f0d81cdab92a681 -->
env: cloud (local shell)
run: node --test skills/verify/e2e.tags.test.mjs skills/verify/expect.tags.test.mjs skills/verify/tagmap.test.mjs skills/verify/fuzz.tags.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Name
```
TAP version 13
# Subtest: verify run with tagged should/when tests
    # Subtest: should pass the item when its only test is tagged and named should/when with no id
    ok 1 - should pass the item when its only test is tagged and named should/when with no id
      ---
      duration_ms: 554.326002
      type: 'test'
      ...
    # Subtest: should pass the item when pytest -v prints the tagged python test as passed
    ok 2 - should pass the item when pytest -v prints the tagged python test as passed
      ---
      duration_ms: 285.046811
      type: 'test'
      ...
    # Subtest: should fail the item when the test has no tag and no id
    ok 3 - should fail the item when the test has no tag and no id
      ---
      duration_ms: 359.833339
      type: 'test'
      ...
    # Subtest: should read tags from the test files the branch changed when the command names none
    ok 4 - should read tags from the test files the branch changed when the command names none
      ---
      duration_ms: 458.300046
      type: 'test'
      ...
    # Subtest: should not credit a tagged test the branch did not change when the command names none
    ok 5 - should not credit a tagged test the branch did not change when the command names none
      ---
      duration_ms: 380.358915
      type: 'test'
      ...
    # Subtest: should warn on stderr and in the JSON with the path when a named test file is missing
    ok 6 - should warn on stderr and in the JSON with the path when a named test file is missing
      ---
      duration_ms: 382.131914
      type: 'test'
      ...
    # Subtest: should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
    ok 7 - should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
      ---
      duration_ms: 362.785272
      type: 'test'
      ...
    1..7
ok 1 - verify run with tagged should/when tests
  ---
  duration_ms: 2784.035256
  type: 'suite'
  ...
# Subtest: verify with VERIFY_PRESET_TAG_ENABLED set
    # Subtest: should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
    ok 1 - should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
      ---
      duration_ms: 673.723661
      type: 'test'
      ...
    # Subtest: should pass the item when the id is in the name and the flag is true
    ok 2 - should pass the item when the id is in the name and the flag is true
      ---
      duration_ms: 392.060859
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
    ok 3 - should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
      ---
      duration_ms: 158.729938
      type: 'test'
      ...
    1..3
ok 2 - verify with VERIFY_PRESET_TAG_ENABLED set
  ---
  duration_ms: 1224.969063
  type: 'suite'
  ...
# Subtest: verify record with tagged tests
    # Subtest: should pass a relayed run when the tagged title passes in its output
    ok 1 - should pass a relayed run when the tagged title passes in its output
      ---
      duration_ms: 315.197907
      type: 'test'
      ...
    # Subtest: should fail a relayed run when no passing line holds a tagged title or the id
    ok 2 - should fail a relayed run when no passing line holds a tagged title or the id
      ---
      duration_ms: 326.851957
      type: 'test'
      ...
    1..2
ok 3 - verify record with tagged tests
  ---
  duration_ms: 642.186918
  type: 'suite'
  ...
# Subtest: preset credit from a tagged title
    # Subtest: should pass the item when a tagged title passes in node, pytest, vitest or jest output
    ok 1 - should pass the item when a tagged title passes in node, pytest, vitest or jest output
      ---
      duration_ms: 6.680248
      type: 'test'
      ...
    # Subtest: should fail the item and say named or tagged when no passing test has the id or a tag
    ok 2 - should fail the item and say named or tagged whe
... [cut: the output was 14951 chars; the first and last 4000 are kept] ...
.
# Subtest: tagged titles per DoD id
    # Subtest: should map each tagged test title to its id when the files carry tags
    ok 1 - should map each tagged test title to its id when the files carry tags
      ---
      duration_ms: 1.282068
      type: 'test'
      ...
    # Subtest: should map nothing when no test has a tag
    ok 2 - should map nothing when no test has a tag
      ---
      duration_ms: 0.102681
      type: 'test'
      ...
    # Subtest: should credit the id for any kind when the tag kind is happy, fail or edge
    ok 3 - should credit the id for any kind when the tag kind is happy, fail or edge
      ---
      duration_ms: 0.090152
      type: 'test'
      ...
    # Subtest: should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
    ok 4 - should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
      ---
      duration_ms: 0.147255
      type: 'test'
      ...
    # Subtest: should warn with the path and go on when a named file cannot be read
    ok 5 - should warn with the path and go on when a named file cannot be read
      ---
      duration_ms: 0.148463
      type: 'test'
      ...
    # Subtest: should warn with the path when a named file is not a js or py test file
    ok 6 - should warn with the path when a named file is not a js or py test file
      ---
      duration_ms: 0.056579
      type: 'test'
      ...
    # Subtest: should warn about an unreadable file when the caller does not say whether it was named
    ok 7 - should warn about an unreadable file when the caller does not say whether it was named
      ---
      duration_ms: 0.042573
      type: 'test'
      ...
    # Subtest: should warn about nothing unread when no file was named and a tracked file is gone
    ok 8 - should warn about nothing unread when no file was named and a tracked file is gone
      ---
      duration_ms: 0.038553
      type: 'test'
      ...
    # Subtest: should give no tag credit when the tagged title is a template with ${}
    ok 9 - should give no tag credit when the tagged title is a template with ${}
      ---
      duration_ms: 0.121989
      type: 'test'
      ...
    1..9
ok 10 - tagged titles per DoD id
  ---
  duration_ms: 2.242055
  type: 'suite'
  ...
# Subtest: tag map of a real git checkout
    # Subtest: should read the tags of every test file git knows when the command names none and there is no base branch
    ok 1 - should read the tags of every test file git knows when the command names none and there is no base branch
      ---
      duration_ms: 104.537164
      type: 'test'
      ...
    # Subtest: should read only named files and warn about none when the folder is not a git repo
    ok 2 - should read only named files and warn about none when the folder is not a git repo
      ---
      duration_ms: 38.971208
      type: 'test'
      ...
    1..2
ok 11 - tag map of a real git checkout
  ---
  duration_ms: 143.616926
  type: 'suite'
  ...
# Subtest: tag map of a branch
    # Subtest: should not credit an old test of another feature when the command names no file and the id is reused
    ok 1 - should not credit an old test of another feature when the command names no file and the id is reused
      ---
      duration_ms: 325.605531
      type: 'test'
      ...
    # Subtest: should take an untracked test file when the command names its folder
    ok 2 - should take an untracked test file when the command names its folder
      ---
      duration_ms: 94.439399
      type: 'test'
      ...
    # Subtest: should read each file once when the same cache serves two commands
    ok 3 - should read each file once when the same cache serves two commands
      ---
      duration_ms: 13.802763
      type: 'test'
      ...
    1..3
ok 12 - tag map of a branch
  ---
  duration_ms: 434.030082
  type: 'suite'
  ...
1..12
# tests 52
# suites 12
# pass 52
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 4710.389875
```

## Docs
<!-- verify: written by verify.mjs; sha256:beeaaef56de1ef5f -->
env: cloud (local shell)
run: node --test skills/verify/docs.tags.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Docs
```
TAP version 13
# Subtest: docs for tagged tests in scenario groups
    # Subtest: should show a describe group with a tagged should/when test when SKILL.md explains the presets
    ok 1 - should show a describe group with a tagged should/when test when SKILL.md explains the presets
      ---
      duration_ms: 2.296092
      type: 'test'
      ...
    # Subtest: should not tell agents to put the id in the test name when SKILL.md or the naming rule changes
    ok 2 - should not tell agents to put the id in the test name when SKILL.md or the naming rule changes
      ---
      duration_ms: 0.216095
      type: 'test'
      ...
    # Subtest: should list the flag in SKILL.md and the README flags table when the preset tag flag exists
    ok 3 - should list the flag in SKILL.md and the README flags table when the preset tag flag exists
      ---
      duration_ms: 0.258743
      type: 'test'
      ...
    1..3
ok 1 - docs for tagged tests in scenario groups
  ---
  duration_ms: 3.823528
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
# duration_ms 81.599816
```

## Ci
<!-- verify: written by verify.mjs; sha256:e6fdde64008839e5 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/7e39a495a888db66cb3ad855cb42d1bba7d1d0b3/check-runs (check "node 24 on ubuntu-latest (shard 1/2)")
result: pass
expect: exit 0
```
name: node 24 on ubuntu-latest (shard 1/2)
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/47979587566/job/147185492459
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:279bc782e22431c7 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| DoD items a preset can pass when every test is named should ... when ... with a // <Id> / <kind> tag and no id in the name | 0 | all of them | Tag, Files | met |
| tests that need an id suffix only for verify | every test verify relies on | 0 | Tag, Name | met |
