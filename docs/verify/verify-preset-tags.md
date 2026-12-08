# Verify: verify-preset-tags (ADR 0024)

## Tag
<!-- verify: written by verify.mjs; sha256:c5de4141c24ae782 -->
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
      duration_ms: 918.928208
      type: 'test'
      ...
    # Subtest: should pass the item when pytest -v prints the tagged python test as passed
    ok 2 - should pass the item when pytest -v prints the tagged python test as passed
      ---
      duration_ms: 513.607969
      type: 'test'
      ...
    # Subtest: should fail the item when the test has no tag and no id
    ok 3 - should fail the item when the test has no tag and no id
      ---
      duration_ms: 597.153221
      type: 'test'
      ...
    # Subtest: should read tags from the test files the branch changed when the command names none
    ok 4 - should read tags from the test files the branch changed when the command names none
      ---
      duration_ms: 596.202851
      type: 'test'
      ...
    # Subtest: should not credit a tagged test the branch did not change when the command names none
    ok 5 - should not credit a tagged test the branch did not change when the command names none
      ---
      duration_ms: 529.280973
      type: 'test'
      ...
    # Subtest: should warn on stderr and in the JSON with the path when a named test file is missing
    ok 6 - should warn on stderr and in the JSON with the path when a named test file is missing
      ---
      duration_ms: 458.771304
      type: 'test'
      ...
    # Subtest: should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
    ok 7 - should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
      ---
      duration_ms: 410.396193
      type: 'test'
      ...
    1..7
ok 1 - verify run with tagged should/when tests
  ---
  duration_ms: 4025.651032
  type: 'suite'
  ...
# Subtest: verify with VERIFY_PRESET_TAG_ENABLED set
    # Subtest: should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
    ok 1 - should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
      ---
      duration_ms: 970.527627
      type: 'test'
      ...
    # Subtest: should pass the item when the id is in the name and the flag is true
    ok 2 - should pass the item when the id is in the name and the flag is true
      ---
      duration_ms: 509.612534
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
    ok 3 - should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
      ---
      duration_ms: 195.575398
      type: 'test'
      ...
    1..3
ok 2 - verify with VERIFY_PRESET_TAG_ENABLED set
  ---
  duration_ms: 1676.068295
  type: 'suite'
  ...
# Subtest: verify record with tagged tests
    # Subtest: should pass a relayed run when the tagged title passes in its output
    ok 1 - should pass a relayed run when the tagged title passes in its output
      ---
      duration_ms: 411.853824
      type: 'test'
      ...
    # Subtest: should fail a relayed run when no passing line holds a tagged title or the id
    ok 2 - should fail a relayed run when no passing line holds a tagged title or the id
      ---
      duration_ms: 429.164954
      type: 'test'
      ...
    1..2
ok 3 - verify record with tagged tests
  ---
  duration_ms: 841.176809
  type: 'suite'
  ...
# Subtest: preset credit from a tagged title
    # Subtest: should pass the item when a tagged title passes in node, pytest, vitest or jest output
    ok 1 - should pass the item when a tagged title passes in node, pytest, vitest or jest output
      ---
      duration_ms: 2.527244
      type: 'test'
      ...
    # Subtest: should fail the item and say named or tagged when no passing test has the id or a tag
    ok 2 - should fail the item and say named or tagged whe
... [cut: the output was 14946 chars; the first and last 4000 are kept] ...

  ...
# Subtest: tagged titles per DoD id
    # Subtest: should map each tagged test title to its id when the files carry tags
    ok 1 - should map each tagged test title to its id when the files carry tags
      ---
      duration_ms: 1.279938
      type: 'test'
      ...
    # Subtest: should map nothing when no test has a tag
    ok 2 - should map nothing when no test has a tag
      ---
      duration_ms: 0.147137
      type: 'test'
      ...
    # Subtest: should credit the id for any kind when the tag kind is happy, fail or edge
    ok 3 - should credit the id for any kind when the tag kind is happy, fail or edge
      ---
      duration_ms: 0.105716
      type: 'test'
      ...
    # Subtest: should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
    ok 4 - should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
      ---
      duration_ms: 0.160415
      type: 'test'
      ...
    # Subtest: should warn with the path and go on when a named file cannot be read
    ok 5 - should warn with the path and go on when a named file cannot be read
      ---
      duration_ms: 0.152494
      type: 'test'
      ...
    # Subtest: should warn with the path when a named file is not a js or py test file
    ok 6 - should warn with the path when a named file is not a js or py test file
      ---
      duration_ms: 0.084293
      type: 'test'
      ...
    # Subtest: should warn about an unreadable file when the caller does not say whether it was named
    ok 7 - should warn about an unreadable file when the caller does not say whether it was named
      ---
      duration_ms: 0.05119
      type: 'test'
      ...
    # Subtest: should warn about nothing unread when no file was named and a tracked file is gone
    ok 8 - should warn about nothing unread when no file was named and a tracked file is gone
      ---
      duration_ms: 0.043402
      type: 'test'
      ...
    # Subtest: should give no tag credit when the tagged title is a template with ${}
    ok 9 - should give no tag credit when the tagged title is a template with ${}
      ---
      duration_ms: 0.056
      type: 'test'
      ...
    1..9
ok 10 - tagged titles per DoD id
  ---
  duration_ms: 2.315825
  type: 'suite'
  ...
# Subtest: tag map of a real git checkout
    # Subtest: should read the tags of every test file git knows when the command names none and there is no base branch
    ok 1 - should read the tags of every test file git knows when the command names none and there is no base branch
      ---
      duration_ms: 64.903168
      type: 'test'
      ...
    # Subtest: should read only named files and warn about none when the folder is not a git repo
    ok 2 - should read only named files and warn about none when the folder is not a git repo
      ---
      duration_ms: 70.417263
      type: 'test'
      ...
    1..2
ok 11 - tag map of a real git checkout
  ---
  duration_ms: 136.047738
  type: 'suite'
  ...
# Subtest: tag map of a branch
    # Subtest: should not credit an old test of another feature when the command names no file and the id is reused
    ok 1 - should not credit an old test of another feature when the command names no file and the id is reused
      ---
      duration_ms: 463.940054
      type: 'test'
      ...
    # Subtest: should take an untracked test file when the command names its folder
    ok 2 - should take an untracked test file when the command names its folder
      ---
      duration_ms: 160.824008
      type: 'test'
      ...
    # Subtest: should read each file once when the same cache serves two commands
    ok 3 - should read each file once when the same cache serves two commands
      ---
      duration_ms: 11.486809
      type: 'test'
      ...
    1..3
ok 12 - tag map of a branch
  ---
  duration_ms: 636.718026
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
# duration_ms 6686.09507
```

## NoTag
<!-- verify: written by verify.mjs; sha256:5ad0e2ae0e20de86 -->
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
      duration_ms: 736.128444
      type: 'test'
      ...
    # Subtest: should pass the item when pytest -v prints the tagged python test as passed
    ok 2 - should pass the item when pytest -v prints the tagged python test as passed
      ---
      duration_ms: 574.888028
      type: 'test'
      ...
    # Subtest: should fail the item when the test has no tag and no id
    ok 3 - should fail the item when the test has no tag and no id
      ---
      duration_ms: 573.892033
      type: 'test'
      ...
    # Subtest: should read tags from the test files the branch changed when the command names none
    ok 4 - should read tags from the test files the branch changed when the command names none
      ---
      duration_ms: 583.794876
      type: 'test'
      ...
    # Subtest: should not credit a tagged test the branch did not change when the command names none
    ok 5 - should not credit a tagged test the branch did not change when the command names none
      ---
      duration_ms: 591.320351
      type: 'test'
      ...
    # Subtest: should warn on stderr and in the JSON with the path when a named test file is missing
    ok 6 - should warn on stderr and in the JSON with the path when a named test file is missing
      ---
      duration_ms: 443.117636
      type: 'test'
      ...
    # Subtest: should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
    ok 7 - should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
      ---
      duration_ms: 453.401536
      type: 'test'
      ...
    1..7
ok 1 - verify run with tagged should/when tests
  ---
  duration_ms: 3957.908201
  type: 'suite'
  ...
# Subtest: verify with VERIFY_PRESET_TAG_ENABLED set
    # Subtest: should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
    ok 1 - should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
      ---
      duration_ms: 943.042588
      type: 'test'
      ...
    # Subtest: should pass the item when the id is in the name and the flag is true
    ok 2 - should pass the item when the id is in the name and the flag is true
      ---
      duration_ms: 518.488263
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
    ok 3 - should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
      ---
      duration_ms: 179.642124
      type: 'test'
      ...
    1..3
ok 2 - verify with VERIFY_PRESET_TAG_ENABLED set
  ---
  duration_ms: 1641.522951
  type: 'suite'
  ...
# Subtest: verify record with tagged tests
    # Subtest: should pass a relayed run when the tagged title passes in its output
    ok 1 - should pass a relayed run when the tagged title passes in its output
      ---
      duration_ms: 372.726866
      type: 'test'
      ...
    # Subtest: should fail a relayed run when no passing line holds a tagged title or the id
    ok 2 - should fail a relayed run when no passing line holds a tagged title or the id
      ---
      duration_ms: 420.815961
      type: 'test'
      ...
    1..2
ok 3 - verify record with tagged tests
  ---
  duration_ms: 793.686735
  type: 'suite'
  ...
# Subtest: preset credit from a tagged title
    # Subtest: should pass the item when a tagged title passes in node, pytest, vitest or jest output
    ok 1 - should pass the item when a tagged title passes in node, pytest, vitest or jest output
      ---
      duration_ms: 8.124936
      type: 'test'
      ...
    # Subtest: should fail the item and say named or tagged when no passing test has the id or a tag
    ok 2 - should fail the item and say named or tagged whe
... [cut: the output was 14948 chars; the first and last 4000 are kept] ...
...
# Subtest: tagged titles per DoD id
    # Subtest: should map each tagged test title to its id when the files carry tags
    ok 1 - should map each tagged test title to its id when the files carry tags
      ---
      duration_ms: 1.241322
      type: 'test'
      ...
    # Subtest: should map nothing when no test has a tag
    ok 2 - should map nothing when no test has a tag
      ---
      duration_ms: 0.109587
      type: 'test'
      ...
    # Subtest: should credit the id for any kind when the tag kind is happy, fail or edge
    ok 3 - should credit the id for any kind when the tag kind is happy, fail or edge
      ---
      duration_ms: 0.099443
      type: 'test'
      ...
    # Subtest: should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
    ok 4 - should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
      ---
      duration_ms: 0.146659
      type: 'test'
      ...
    # Subtest: should warn with the path and go on when a named file cannot be read
    ok 5 - should warn with the path and go on when a named file cannot be read
      ---
      duration_ms: 0.152555
      type: 'test'
      ...
    # Subtest: should warn with the path when a named file is not a js or py test file
    ok 6 - should warn with the path when a named file is not a js or py test file
      ---
      duration_ms: 0.093587
      type: 'test'
      ...
    # Subtest: should warn about an unreadable file when the caller does not say whether it was named
    ok 7 - should warn about an unreadable file when the caller does not say whether it was named
      ---
      duration_ms: 0.066676
      type: 'test'
      ...
    # Subtest: should warn about nothing unread when no file was named and a tracked file is gone
    ok 8 - should warn about nothing unread when no file was named and a tracked file is gone
      ---
      duration_ms: 0.053947
      type: 'test'
      ...
    # Subtest: should give no tag credit when the tagged title is a template with ${}
    ok 9 - should give no tag credit when the tagged title is a template with ${}
      ---
      duration_ms: 0.069351
      type: 'test'
      ...
    1..9
ok 10 - tagged titles per DoD id
  ---
  duration_ms: 2.240001
  type: 'suite'
  ...
# Subtest: tag map of a real git checkout
    # Subtest: should read the tags of every test file git knows when the command names none and there is no base branch
    ok 1 - should read the tags of every test file git knows when the command names none and there is no base branch
      ---
      duration_ms: 72.887989
      type: 'test'
      ...
    # Subtest: should read only named files and warn about none when the folder is not a git repo
    ok 2 - should read only named files and warn about none when the folder is not a git repo
      ---
      duration_ms: 48.922271
      type: 'test'
      ...
    1..2
ok 11 - tag map of a real git checkout
  ---
  duration_ms: 121.938277
  type: 'suite'
  ...
# Subtest: tag map of a branch
    # Subtest: should not credit an old test of another feature when the command names no file and the id is reused
    ok 1 - should not credit an old test of another feature when the command names no file and the id is reused
      ---
      duration_ms: 445.392602
      type: 'test'
      ...
    # Subtest: should take an untracked test file when the command names its folder
    ok 2 - should take an untracked test file when the command names its folder
      ---
      duration_ms: 151.263544
      type: 'test'
      ...
    # Subtest: should read each file once when the same cache serves two commands
    ok 3 - should read each file once when the same cache serves two commands
      ---
      duration_ms: 22.016266
      type: 'test'
      ...
    1..3
ok 12 - tag map of a branch
  ---
  duration_ms: 618.860913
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
# duration_ms 6541.8727
```

## Files
<!-- verify: written by verify.mjs; sha256:e1e0a91dbc55ea24 -->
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
      duration_ms: 804.664084
      type: 'test'
      ...
    # Subtest: should pass the item when pytest -v prints the tagged python test as passed
    ok 2 - should pass the item when pytest -v prints the tagged python test as passed
      ---
      duration_ms: 488.234126
      type: 'test'
      ...
    # Subtest: should fail the item when the test has no tag and no id
    ok 3 - should fail the item when the test has no tag and no id
      ---
      duration_ms: 576.703324
      type: 'test'
      ...
    # Subtest: should read tags from the test files the branch changed when the command names none
    ok 4 - should read tags from the test files the branch changed when the command names none
      ---
      duration_ms: 678.589933
      type: 'test'
      ...
    # Subtest: should not credit a tagged test the branch did not change when the command names none
    ok 5 - should not credit a tagged test the branch did not change when the command names none
      ---
      duration_ms: 559.058085
      type: 'test'
      ...
    # Subtest: should warn on stderr and in the JSON with the path when a named test file is missing
    ok 6 - should warn on stderr and in the JSON with the path when a named test file is missing
      ---
      duration_ms: 493.922044
      type: 'test'
      ...
    # Subtest: should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
    ok 7 - should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
      ---
      duration_ms: 456.099143
      type: 'test'
      ...
    1..7
ok 1 - verify run with tagged should/when tests
  ---
  duration_ms: 4058.573119
  type: 'suite'
  ...
# Subtest: verify with VERIFY_PRESET_TAG_ENABLED set
    # Subtest: should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
    ok 1 - should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
      ---
      duration_ms: 893.134417
      type: 'test'
      ...
    # Subtest: should pass the item when the id is in the name and the flag is true
    ok 2 - should pass the item when the id is in the name and the flag is true
      ---
      duration_ms: 463.915047
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
    ok 3 - should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
      ---
      duration_ms: 200.901706
      type: 'test'
      ...
    1..3
ok 2 - verify with VERIFY_PRESET_TAG_ENABLED set
  ---
  duration_ms: 1558.281978
  type: 'suite'
  ...
# Subtest: verify record with tagged tests
    # Subtest: should pass a relayed run when the tagged title passes in its output
    ok 1 - should pass a relayed run when the tagged title passes in its output
      ---
      duration_ms: 403.956968
      type: 'test'
      ...
    # Subtest: should fail a relayed run when no passing line holds a tagged title or the id
    ok 2 - should fail a relayed run when no passing line holds a tagged title or the id
      ---
      duration_ms: 408.796405
      type: 'test'
      ...
    1..2
ok 3 - verify record with tagged tests
  ---
  duration_ms: 812.905308
  type: 'suite'
  ...
# Subtest: preset credit from a tagged title
    # Subtest: should pass the item when a tagged title passes in node, pytest, vitest or jest output
    ok 1 - should pass the item when a tagged title passes in node, pytest, vitest or jest output
      ---
      duration_ms: 14.712747
      type: 'test'
      ...
    # Subtest: should fail the item and say named or tagged when no passing test has the id or a tag
    ok 2 - should fail the item and say named or tagged wh
... [cut: the output was 14949 chars; the first and last 4000 are kept] ...
e'
  ...
# Subtest: tagged titles per DoD id
    # Subtest: should map each tagged test title to its id when the files carry tags
    ok 1 - should map each tagged test title to its id when the files carry tags
      ---
      duration_ms: 1.250662
      type: 'test'
      ...
    # Subtest: should map nothing when no test has a tag
    ok 2 - should map nothing when no test has a tag
      ---
      duration_ms: 0.096035
      type: 'test'
      ...
    # Subtest: should credit the id for any kind when the tag kind is happy, fail or edge
    ok 3 - should credit the id for any kind when the tag kind is happy, fail or edge
      ---
      duration_ms: 0.088571
      type: 'test'
      ...
    # Subtest: should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
    ok 4 - should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
      ---
      duration_ms: 0.19674
      type: 'test'
      ...
    # Subtest: should warn with the path and go on when a named file cannot be read
    ok 5 - should warn with the path and go on when a named file cannot be read
      ---
      duration_ms: 0.158845
      type: 'test'
      ...
    # Subtest: should warn with the path when a named file is not a js or py test file
    ok 6 - should warn with the path when a named file is not a js or py test file
      ---
      duration_ms: 5.471675
      type: 'test'
      ...
    # Subtest: should warn about an unreadable file when the caller does not say whether it was named
    ok 7 - should warn about an unreadable file when the caller does not say whether it was named
      ---
      duration_ms: 0.111243
      type: 'test'
      ...
    # Subtest: should warn about nothing unread when no file was named and a tracked file is gone
    ok 8 - should warn about nothing unread when no file was named and a tracked file is gone
      ---
      duration_ms: 0.10015
      type: 'test'
      ...
    # Subtest: should give no tag credit when the tagged title is a template with ${}
    ok 9 - should give no tag credit when the tagged title is a template with ${}
      ---
      duration_ms: 0.099283
      type: 'test'
      ...
    1..9
ok 10 - tagged titles per DoD id
  ---
  duration_ms: 7.8267
  type: 'suite'
  ...
# Subtest: tag map of a real git checkout
    # Subtest: should read the tags of every test file git knows when the command names none and there is no base branch
    ok 1 - should read the tags of every test file git knows when the command names none and there is no base branch
      ---
      duration_ms: 75.340787
      type: 'test'
      ...
    # Subtest: should read only named files and warn about none when the folder is not a git repo
    ok 2 - should read only named files and warn about none when the folder is not a git repo
      ---
      duration_ms: 42.477
      type: 'test'
      ...
    1..2
ok 11 - tag map of a real git checkout
  ---
  duration_ms: 117.945761
  type: 'suite'
  ...
# Subtest: tag map of a branch
    # Subtest: should not credit an old test of another feature when the command names no file and the id is reused
    ok 1 - should not credit an old test of another feature when the command names no file and the id is reused
      ---
      duration_ms: 430.915391
      type: 'test'
      ...
    # Subtest: should take an untracked test file when the command names its folder
    ok 2 - should take an untracked test file when the command names its folder
      ---
      duration_ms: 231.846339
      type: 'test'
      ...
    # Subtest: should read each file once when the same cache serves two commands
    ok 3 - should read each file once when the same cache serves two commands
      ---
      duration_ms: 22.543074
      type: 'test'
      ...
    1..3
ok 12 - tag map of a branch
  ---
  duration_ms: 685.868385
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
# duration_ms 6538.183504
```

## Copy
<!-- verify: written by verify.mjs; sha256:f983e4e4430bca77 -->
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
      duration_ms: 5.942915
      type: 'test'
      ...
    # Subtest: should find no diff when this repo is checked
    ok 2 - should find no diff when this repo is checked
      ---
      duration_ms: 0.917378
      type: 'test'
      ...
    # Subtest: should name the pair when a copy differs from its source
    ok 3 - should name the pair when a copy differs from its source
      ---
      duration_ms: 0.996606
      type: 'test'
      ...
    # Subtest: should name the pair when the copy or the source is missing
    ok 4 - should name the pair when the copy or the source is missing
      ---
      duration_ms: 1.889161
      type: 'test'
      ...
    # Subtest: should exit 1 and print the cp fix when the CLI finds a diff
    ok 5 - should exit 1 and print the cp fix when the CLI finds a diff
      ---
      duration_ms: 77.146225
      type: 'test'
      ...
    # Subtest: should check this repo and print ok JSON when the CLI gets no argument
    ok 6 - should check this repo and print ok JSON when the CLI gets no argument
      ---
      duration_ms: 49.571571
      type: 'test'
      ...
    # Subtest: should print nothing and set no exit code when another module imports the check
    ok 7 - should print nothing and set no exit code when another module imports the check
      ---
      duration_ms: 97.443056
      type: 'test'
      ...
    # Subtest: should return exit 2 with the usage when an argument is unknown or --root has no value
    ok 8 - should return exit 2 with the usage when an argument is unknown or --root has no value
      ---
      duration_ms: 0.320461
      type: 'test'
      ...
    # Subtest: should return exit 1 with the cp fix when main checks a root whose copy differs
    ok 9 - should return exit 1 with the cp fix when main checks a root whose copy differs
      ---
      duration_ms: 0.863828
      type: 'test'
      ...
    # Subtest: should exit 0 when the CLI finds the copies the same
    ok 10 - should exit 0 when the CLI finds the copies the same
      ---
      duration_ms: 61.234969
      type: 'test'
      ...
    1..10
ok 1 - verify keeps byte copies of the paired-agent-tdd tag modules
  ---
  duration_ms: 297.749578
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
# duration_ms 469.994716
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
<!-- verify: written by verify.mjs; sha256:ec38841ea6945a96 -->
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
      duration_ms: 541.834872
      type: 'test'
      ...
    # Subtest: should pass the item when pytest -v prints the tagged python test as passed
    ok 2 - should pass the item when pytest -v prints the tagged python test as passed
      ---
      duration_ms: 359.1575
      type: 'test'
      ...
    # Subtest: should fail the item when the test has no tag and no id
    ok 3 - should fail the item when the test has no tag and no id
      ---
      duration_ms: 483.196281
      type: 'test'
      ...
    # Subtest: should read tags from the test files the branch changed when the command names none
    ok 4 - should read tags from the test files the branch changed when the command names none
      ---
      duration_ms: 613.809796
      type: 'test'
      ...
    # Subtest: should not credit a tagged test the branch did not change when the command names none
    ok 5 - should not credit a tagged test the branch did not change when the command names none
      ---
      duration_ms: 539.628363
      type: 'test'
      ...
    # Subtest: should warn on stderr and in the JSON with the path when a named test file is missing
    ok 6 - should warn on stderr and in the JSON with the path when a named test file is missing
      ---
      duration_ms: 527.381908
      type: 'test'
      ...
    # Subtest: should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
    ok 7 - should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
      ---
      duration_ms: 521.171988
      type: 'test'
      ...
    1..7
ok 1 - verify run with tagged should/when tests
  ---
  duration_ms: 3592.147346
  type: 'suite'
  ...
# Subtest: verify with VERIFY_PRESET_TAG_ENABLED set
    # Subtest: should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
    ok 1 - should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
      ---
      duration_ms: 865.70178
      type: 'test'
      ...
    # Subtest: should pass the item when the id is in the name and the flag is true
    ok 2 - should pass the item when the id is in the name and the flag is true
      ---
      duration_ms: 553.498109
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
    ok 3 - should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
      ---
      duration_ms: 325.797981
      type: 'test'
      ...
    1..3
ok 2 - verify with VERIFY_PRESET_TAG_ENABLED set
  ---
  duration_ms: 1745.392184
  type: 'suite'
  ...
# Subtest: verify record with tagged tests
    # Subtest: should pass a relayed run when the tagged title passes in its output
    ok 1 - should pass a relayed run when the tagged title passes in its output
      ---
      duration_ms: 481.602448
      type: 'test'
      ...
    # Subtest: should fail a relayed run when no passing line holds a tagged title or the id
    ok 2 - should fail a relayed run when no passing line holds a tagged title or the id
      ---
      duration_ms: 471.65484
      type: 'test'
      ...
    1..2
ok 3 - verify record with tagged tests
  ---
  duration_ms: 953.404542
  type: 'suite'
  ...
# Subtest: preset credit from a tagged title
    # Subtest: should pass the item when a tagged title passes in node, pytest, vitest or jest output
    ok 1 - should pass the item when a tagged title passes in node, pytest, vitest or jest output
      ---
      duration_ms: 3.12144
      type: 'test'
      ...
    # Subtest: should fail the item and say named or tagged when no passing test has the id or a tag
    ok 2 - should fail the item and say named or tagged when no 
... [cut: the output was 14944 chars; the first and last 4000 are kept] ...
..
# Subtest: tagged titles per DoD id
    # Subtest: should map each tagged test title to its id when the files carry tags
    ok 1 - should map each tagged test title to its id when the files carry tags
      ---
      duration_ms: 1.383042
      type: 'test'
      ...
    # Subtest: should map nothing when no test has a tag
    ok 2 - should map nothing when no test has a tag
      ---
      duration_ms: 0.106398
      type: 'test'
      ...
    # Subtest: should credit the id for any kind when the tag kind is happy, fail or edge
    ok 3 - should credit the id for any kind when the tag kind is happy, fail or edge
      ---
      duration_ms: 0.094001
      type: 'test'
      ...
    # Subtest: should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
    ok 4 - should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
      ---
      duration_ms: 0.152638
      type: 'test'
      ...
    # Subtest: should warn with the path and go on when a named file cannot be read
    ok 5 - should warn with the path and go on when a named file cannot be read
      ---
      duration_ms: 0.187651
      type: 'test'
      ...
    # Subtest: should warn with the path when a named file is not a js or py test file
    ok 6 - should warn with the path when a named file is not a js or py test file
      ---
      duration_ms: 0.123958
      type: 'test'
      ...
    # Subtest: should warn about an unreadable file when the caller does not say whether it was named
    ok 7 - should warn about an unreadable file when the caller does not say whether it was named
      ---
      duration_ms: 0.064204
      type: 'test'
      ...
    # Subtest: should warn about nothing unread when no file was named and a tracked file is gone
    ok 8 - should warn about nothing unread when no file was named and a tracked file is gone
      ---
      duration_ms: 0.049389
      type: 'test'
      ...
    # Subtest: should give no tag credit when the tagged title is a template with ${}
    ok 9 - should give no tag credit when the tagged title is a template with ${}
      ---
      duration_ms: 0.067673
      type: 'test'
      ...
    1..9
ok 10 - tagged titles per DoD id
  ---
  duration_ms: 2.459932
  type: 'suite'
  ...
# Subtest: tag map of a real git checkout
    # Subtest: should read the tags of every test file git knows when the command names none and there is no base branch
    ok 1 - should read the tags of every test file git knows when the command names none and there is no base branch
      ---
      duration_ms: 75.396469
      type: 'test'
      ...
    # Subtest: should read only named files and warn about none when the folder is not a git repo
    ok 2 - should read only named files and warn about none when the folder is not a git repo
      ---
      duration_ms: 22.235434
      type: 'test'
      ...
    1..2
ok 11 - tag map of a real git checkout
  ---
  duration_ms: 97.748361
  type: 'suite'
  ...
# Subtest: tag map of a branch
    # Subtest: should not credit an old test of another feature when the command names no file and the id is reused
    ok 1 - should not credit an old test of another feature when the command names no file and the id is reused
      ---
      duration_ms: 321.281069
      type: 'test'
      ...
    # Subtest: should take an untracked test file when the command names its folder
    ok 2 - should take an untracked test file when the command names its folder
      ---
      duration_ms: 170.476212
      type: 'test'
      ...
    # Subtest: should read each file once when the same cache serves two commands
    ok 3 - should read each file once when the same cache serves two commands
      ---
      duration_ms: 21.183168
      type: 'test'
      ...
    1..3
ok 12 - tag map of a branch
  ---
  duration_ms: 513.567226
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
# duration_ms 6433.469791
```

## Kind
<!-- verify: written by verify.mjs; sha256:0d58321ee17d8ade -->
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
      duration_ms: 699.943852
      type: 'test'
      ...
    # Subtest: should pass the item when pytest -v prints the tagged python test as passed
    ok 2 - should pass the item when pytest -v prints the tagged python test as passed
      ---
      duration_ms: 410.334587
      type: 'test'
      ...
    # Subtest: should fail the item when the test has no tag and no id
    ok 3 - should fail the item when the test has no tag and no id
      ---
      duration_ms: 499.491168
      type: 'test'
      ...
    # Subtest: should read tags from the test files the branch changed when the command names none
    ok 4 - should read tags from the test files the branch changed when the command names none
      ---
      duration_ms: 652.297822
      type: 'test'
      ...
    # Subtest: should not credit a tagged test the branch did not change when the command names none
    ok 5 - should not credit a tagged test the branch did not change when the command names none
      ---
      duration_ms: 496.056046
      type: 'test'
      ...
    # Subtest: should warn on stderr and in the JSON with the path when a named test file is missing
    ok 6 - should warn on stderr and in the JSON with the path when a named test file is missing
      ---
      duration_ms: 444.232152
      type: 'test'
      ...
    # Subtest: should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
    ok 7 - should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
      ---
      duration_ms: 526.405378
      type: 'test'
      ...
    1..7
ok 1 - verify run with tagged should/when tests
  ---
  duration_ms: 3730.219534
  type: 'suite'
  ...
# Subtest: verify with VERIFY_PRESET_TAG_ENABLED set
    # Subtest: should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
    ok 1 - should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
      ---
      duration_ms: 844.785547
      type: 'test'
      ...
    # Subtest: should pass the item when the id is in the name and the flag is true
    ok 2 - should pass the item when the id is in the name and the flag is true
      ---
      duration_ms: 428.859317
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
    ok 3 - should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
      ---
      duration_ms: 173.730054
      type: 'test'
      ...
    1..3
ok 2 - verify with VERIFY_PRESET_TAG_ENABLED set
  ---
  duration_ms: 1447.706293
  type: 'suite'
  ...
# Subtest: verify record with tagged tests
    # Subtest: should pass a relayed run when the tagged title passes in its output
    ok 1 - should pass a relayed run when the tagged title passes in its output
      ---
      duration_ms: 397.702936
      type: 'test'
      ...
    # Subtest: should fail a relayed run when no passing line holds a tagged title or the id
    ok 2 - should fail a relayed run when no passing line holds a tagged title or the id
      ---
      duration_ms: 409.226206
      type: 'test'
      ...
    1..2
ok 3 - verify record with tagged tests
  ---
  duration_ms: 807.079056
  type: 'suite'
  ...
# Subtest: preset credit from a tagged title
    # Subtest: should pass the item when a tagged title passes in node, pytest, vitest or jest output
    ok 1 - should pass the item when a tagged title passes in node, pytest, vitest or jest output
      ---
      duration_ms: 2.636165
      type: 'test'
      ...
    # Subtest: should fail the item and say named or tagged when no passing test has the id or a tag
    ok 2 - should fail the item and say named or tagged whe
... [cut: the output was 14947 chars; the first and last 4000 are kept] ...
 ...
# Subtest: tagged titles per DoD id
    # Subtest: should map each tagged test title to its id when the files carry tags
    ok 1 - should map each tagged test title to its id when the files carry tags
      ---
      duration_ms: 1.269715
      type: 'test'
      ...
    # Subtest: should map nothing when no test has a tag
    ok 2 - should map nothing when no test has a tag
      ---
      duration_ms: 0.096854
      type: 'test'
      ...
    # Subtest: should credit the id for any kind when the tag kind is happy, fail or edge
    ok 3 - should credit the id for any kind when the tag kind is happy, fail or edge
      ---
      duration_ms: 0.091359
      type: 'test'
      ...
    # Subtest: should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
    ok 4 - should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
      ---
      duration_ms: 0.145456
      type: 'test'
      ...
    # Subtest: should warn with the path and go on when a named file cannot be read
    ok 5 - should warn with the path and go on when a named file cannot be read
      ---
      duration_ms: 0.146101
      type: 'test'
      ...
    # Subtest: should warn with the path when a named file is not a js or py test file
    ok 6 - should warn with the path when a named file is not a js or py test file
      ---
      duration_ms: 0.094189
      type: 'test'
      ...
    # Subtest: should warn about an unreadable file when the caller does not say whether it was named
    ok 7 - should warn about an unreadable file when the caller does not say whether it was named
      ---
      duration_ms: 0.05816
      type: 'test'
      ...
    # Subtest: should warn about nothing unread when no file was named and a tracked file is gone
    ok 8 - should warn about nothing unread when no file was named and a tracked file is gone
      ---
      duration_ms: 0.045353
      type: 'test'
      ...
    # Subtest: should give no tag credit when the tagged title is a template with ${}
    ok 9 - should give no tag credit when the tagged title is a template with ${}
      ---
      duration_ms: 0.072573
      type: 'test'
      ...
    1..9
ok 10 - tagged titles per DoD id
  ---
  duration_ms: 2.265038
  type: 'suite'
  ...
# Subtest: tag map of a real git checkout
    # Subtest: should read the tags of every test file git knows when the command names none and there is no base branch
    ok 1 - should read the tags of every test file git knows when the command names none and there is no base branch
      ---
      duration_ms: 95.902311
      type: 'test'
      ...
    # Subtest: should read only named files and warn about none when the folder is not a git repo
    ok 2 - should read only named files and warn about none when the folder is not a git repo
      ---
      duration_ms: 89.55925
      type: 'test'
      ...
    1..2
ok 11 - tag map of a real git checkout
  ---
  duration_ms: 185.596948
  type: 'suite'
  ...
# Subtest: tag map of a branch
    # Subtest: should not credit an old test of another feature when the command names no file and the id is reused
    ok 1 - should not credit an old test of another feature when the command names no file and the id is reused
      ---
      duration_ms: 404.616875
      type: 'test'
      ...
    # Subtest: should take an untracked test file when the command names its folder
    ok 2 - should take an untracked test file when the command names its folder
      ---
      duration_ms: 230.038721
      type: 'test'
      ...
    # Subtest: should read each file once when the same cache serves two commands
    ok 3 - should read each file once when the same cache serves two commands
      ---
      duration_ms: 19.462518
      type: 'test'
      ...
    1..3
ok 12 - tag map of a branch
  ---
  duration_ms: 654.31523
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
# duration_ms 6165.721156
```

## Path
<!-- verify: written by verify.mjs; sha256:df80c1d326d5a55c -->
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
      duration_ms: 763.014393
      type: 'test'
      ...
    # Subtest: should pass the item when pytest -v prints the tagged python test as passed
    ok 2 - should pass the item when pytest -v prints the tagged python test as passed
      ---
      duration_ms: 418.806889
      type: 'test'
      ...
    # Subtest: should fail the item when the test has no tag and no id
    ok 3 - should fail the item when the test has no tag and no id
      ---
      duration_ms: 467.375647
      type: 'test'
      ...
    # Subtest: should read tags from the test files the branch changed when the command names none
    ok 4 - should read tags from the test files the branch changed when the command names none
      ---
      duration_ms: 667.040664
      type: 'test'
      ...
    # Subtest: should not credit a tagged test the branch did not change when the command names none
    ok 5 - should not credit a tagged test the branch did not change when the command names none
      ---
      duration_ms: 519.333443
      type: 'test'
      ...
    # Subtest: should warn on stderr and in the JSON with the path when a named test file is missing
    ok 6 - should warn on stderr and in the JSON with the path when a named test file is missing
      ---
      duration_ms: 432.453243
      type: 'test'
      ...
    # Subtest: should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
    ok 7 - should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
      ---
      duration_ms: 465.988057
      type: 'test'
      ...
    1..7
ok 1 - verify run with tagged should/when tests
  ---
  duration_ms: 3735.309285
  type: 'suite'
  ...
# Subtest: verify with VERIFY_PRESET_TAG_ENABLED set
    # Subtest: should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
    ok 1 - should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
      ---
      duration_ms: 817.773949
      type: 'test'
      ...
    # Subtest: should pass the item when the id is in the name and the flag is true
    ok 2 - should pass the item when the id is in the name and the flag is true
      ---
      duration_ms: 463.76223
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
    ok 3 - should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
      ---
      duration_ms: 205.343826
      type: 'test'
      ...
    1..3
ok 2 - verify with VERIFY_PRESET_TAG_ENABLED set
  ---
  duration_ms: 1487.217031
  type: 'suite'
  ...
# Subtest: verify record with tagged tests
    # Subtest: should pass a relayed run when the tagged title passes in its output
    ok 1 - should pass a relayed run when the tagged title passes in its output
      ---
      duration_ms: 373.186095
      type: 'test'
      ...
    # Subtest: should fail a relayed run when no passing line holds a tagged title or the id
    ok 2 - should fail a relayed run when no passing line holds a tagged title or the id
      ---
      duration_ms: 429.17402
      type: 'test'
      ...
    1..2
ok 3 - verify record with tagged tests
  ---
  duration_ms: 802.497406
  type: 'suite'
  ...
# Subtest: preset credit from a tagged title
    # Subtest: should pass the item when a tagged title passes in node, pytest, vitest or jest output
    ok 1 - should pass the item when a tagged title passes in node, pytest, vitest or jest output
      ---
      duration_ms: 2.842022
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
      duration_ms: 1.513416
      type: 'test'
      ...
    # Subtest: should map nothing when no test has a tag
    ok 2 - should map nothing when no test has a tag
      ---
      duration_ms: 0.123578
      type: 'test'
      ...
    # Subtest: should credit the id for any kind when the tag kind is happy, fail or edge
    ok 3 - should credit the id for any kind when the tag kind is happy, fail or edge
      ---
      duration_ms: 0.100337
      type: 'test'
      ...
    # Subtest: should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
    ok 4 - should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
      ---
      duration_ms: 0.157726
      type: 'test'
      ...
    # Subtest: should warn with the path and go on when a named file cannot be read
    ok 5 - should warn with the path and go on when a named file cannot be read
      ---
      duration_ms: 0.159367
      type: 'test'
      ...
    # Subtest: should warn with the path when a named file is not a js or py test file
    ok 6 - should warn with the path when a named file is not a js or py test file
      ---
      duration_ms: 0.125049
      type: 'test'
      ...
    # Subtest: should warn about an unreadable file when the caller does not say whether it was named
    ok 7 - should warn about an unreadable file when the caller does not say whether it was named
      ---
      duration_ms: 0.06673
      type: 'test'
      ...
    # Subtest: should warn about nothing unread when no file was named and a tracked file is gone
    ok 8 - should warn about nothing unread when no file was named and a tracked file is gone
      ---
      duration_ms: 0.057115
      type: 'test'
      ...
    # Subtest: should give no tag credit when the tagged title is a template with ${}
    ok 9 - should give no tag credit when the tagged title is a template with ${}
      ---
      duration_ms: 0.074901
      type: 'test'
      ...
    1..9
ok 10 - tagged titles per DoD id
  ---
  duration_ms: 2.63687
  type: 'suite'
  ...
# Subtest: tag map of a real git checkout
    # Subtest: should read the tags of every test file git knows when the command names none and there is no base branch
    ok 1 - should read the tags of every test file git knows when the command names none and there is no base branch
      ---
      duration_ms: 114.192805
      type: 'test'
      ...
    # Subtest: should read only named files and warn about none when the folder is not a git repo
    ok 2 - should read only named files and warn about none when the folder is not a git repo
      ---
      duration_ms: 55.43663
      type: 'test'
      ...
    1..2
ok 11 - tag map of a real git checkout
  ---
  duration_ms: 173.267861
  type: 'suite'
  ...
# Subtest: tag map of a branch
    # Subtest: should not credit an old test of another feature when the command names no file and the id is reused
    ok 1 - should not credit an old test of another feature when the command names no file and the id is reused
      ---
      duration_ms: 358.09898
      type: 'test'
      ...
    # Subtest: should take an untracked test file when the command names its folder
    ok 2 - should take an untracked test file when the command names its folder
      ---
      duration_ms: 173.247799
      type: 'test'
      ...
    # Subtest: should read each file once when the same cache serves two commands
    ok 3 - should read each file once when the same cache serves two commands
      ---
      duration_ms: 34.591187
      type: 'test'
      ...
    1..3
ok 12 - tag map of a branch
  ---
  duration_ms: 566.207361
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
# duration_ms 6130.285307
```

## Whole
<!-- verify: written by verify.mjs; sha256:7b808b77cf357524 -->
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
      duration_ms: 827.116444
      type: 'test'
      ...
    # Subtest: should pass the item when pytest -v prints the tagged python test as passed
    ok 2 - should pass the item when pytest -v prints the tagged python test as passed
      ---
      duration_ms: 332.762442
      type: 'test'
      ...
    # Subtest: should fail the item when the test has no tag and no id
    ok 3 - should fail the item when the test has no tag and no id
      ---
      duration_ms: 506.021665
      type: 'test'
      ...
    # Subtest: should read tags from the test files the branch changed when the command names none
    ok 4 - should read tags from the test files the branch changed when the command names none
      ---
      duration_ms: 609.473809
      type: 'test'
      ...
    # Subtest: should not credit a tagged test the branch did not change when the command names none
    ok 5 - should not credit a tagged test the branch did not change when the command names none
      ---
      duration_ms: 479.704908
      type: 'test'
      ...
    # Subtest: should warn on stderr and in the JSON with the path when a named test file is missing
    ok 6 - should warn on stderr and in the JSON with the path when a named test file is missing
      ---
      duration_ms: 402.852967
      type: 'test'
      ...
    # Subtest: should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
    ok 7 - should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
      ---
      duration_ms: 449.927216
      type: 'test'
      ...
    1..7
ok 1 - verify run with tagged should/when tests
  ---
  duration_ms: 3609.151913
  type: 'suite'
  ...
# Subtest: verify with VERIFY_PRESET_TAG_ENABLED set
    # Subtest: should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
    ok 1 - should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
      ---
      duration_ms: 813.681766
      type: 'test'
      ...
    # Subtest: should pass the item when the id is in the name and the flag is true
    ok 2 - should pass the item when the id is in the name and the flag is true
      ---
      duration_ms: 439.794954
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
    ok 3 - should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
      ---
      duration_ms: 168.572084
      type: 'test'
      ...
    1..3
ok 2 - verify with VERIFY_PRESET_TAG_ENABLED set
  ---
  duration_ms: 1422.357018
  type: 'suite'
  ...
# Subtest: verify record with tagged tests
    # Subtest: should pass a relayed run when the tagged title passes in its output
    ok 1 - should pass a relayed run when the tagged title passes in its output
      ---
      duration_ms: 414.915552
      type: 'test'
      ...
    # Subtest: should fail a relayed run when no passing line holds a tagged title or the id
    ok 2 - should fail a relayed run when no passing line holds a tagged title or the id
      ---
      duration_ms: 420.508158
      type: 'test'
      ...
    1..2
ok 3 - verify record with tagged tests
  ---
  duration_ms: 835.570837
  type: 'suite'
  ...
# Subtest: preset credit from a tagged title
    # Subtest: should pass the item when a tagged title passes in node, pytest, vitest or jest output
    ok 1 - should pass the item when a tagged title passes in node, pytest, vitest or jest output
      ---
      duration_ms: 9.058038
      type: 'test'
      ...
    # Subtest: should fail the item and say named or tagged when no passing test has the id or a tag
    ok 2 - should fail the item and say named or tagged whe
... [cut: the output was 14949 chars; the first and last 4000 are kept] ...

  ...
# Subtest: tagged titles per DoD id
    # Subtest: should map each tagged test title to its id when the files carry tags
    ok 1 - should map each tagged test title to its id when the files carry tags
      ---
      duration_ms: 4.615832
      type: 'test'
      ...
    # Subtest: should map nothing when no test has a tag
    ok 2 - should map nothing when no test has a tag
      ---
      duration_ms: 0.216362
      type: 'test'
      ...
    # Subtest: should credit the id for any kind when the tag kind is happy, fail or edge
    ok 3 - should credit the id for any kind when the tag kind is happy, fail or edge
      ---
      duration_ms: 0.174741
      type: 'test'
      ...
    # Subtest: should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
    ok 4 - should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
      ---
      duration_ms: 0.317075
      type: 'test'
      ...
    # Subtest: should warn with the path and go on when a named file cannot be read
    ok 5 - should warn with the path and go on when a named file cannot be read
      ---
      duration_ms: 0.404052
      type: 'test'
      ...
    # Subtest: should warn with the path when a named file is not a js or py test file
    ok 6 - should warn with the path when a named file is not a js or py test file
      ---
      duration_ms: 0.13551
      type: 'test'
      ...
    # Subtest: should warn about an unreadable file when the caller does not say whether it was named
    ok 7 - should warn about an unreadable file when the caller does not say whether it was named
      ---
      duration_ms: 0.08847
      type: 'test'
      ...
    # Subtest: should warn about nothing unread when no file was named and a tracked file is gone
    ok 8 - should warn about nothing unread when no file was named and a tracked file is gone
      ---
      duration_ms: 0.104065
      type: 'test'
      ...
    # Subtest: should give no tag credit when the tagged title is a template with ${}
    ok 9 - should give no tag credit when the tagged title is a template with ${}
      ---
      duration_ms: 0.178494
      type: 'test'
      ...
    1..9
ok 10 - tagged titles per DoD id
  ---
  duration_ms: 8.31142
  type: 'suite'
  ...
# Subtest: tag map of a real git checkout
    # Subtest: should read the tags of every test file git knows when the command names none and there is no base branch
    ok 1 - should read the tags of every test file git knows when the command names none and there is no base branch
      ---
      duration_ms: 179.906655
      type: 'test'
      ...
    # Subtest: should read only named files and warn about none when the folder is not a git repo
    ok 2 - should read only named files and warn about none when the folder is not a git repo
      ---
      duration_ms: 50.106565
      type: 'test'
      ...
    1..2
ok 11 - tag map of a real git checkout
  ---
  duration_ms: 230.365
  type: 'suite'
  ...
# Subtest: tag map of a branch
    # Subtest: should not credit an old test of another feature when the command names no file and the id is reused
    ok 1 - should not credit an old test of another feature when the command names no file and the id is reused
      ---
      duration_ms: 354.369719
      type: 'test'
      ...
    # Subtest: should take an untracked test file when the command names its folder
    ok 2 - should take an untracked test file when the command names its folder
      ---
      duration_ms: 141.436301
      type: 'test'
      ...
    # Subtest: should read each file once when the same cache serves two commands
    ok 3 - should read each file once when the same cache serves two commands
      ---
      duration_ms: 10.064235
      type: 'test'
      ...
    1..3
ok 12 - tag map of a branch
  ---
  duration_ms: 506.055658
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
# duration_ms 6075.358879
```

## Record
<!-- verify: written by verify.mjs; sha256:1d7622069c2debc6 -->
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
      duration_ms: 579.452112
      type: 'test'
      ...
    # Subtest: should pass the item when pytest -v prints the tagged python test as passed
    ok 2 - should pass the item when pytest -v prints the tagged python test as passed
      ---
      duration_ms: 431.248847
      type: 'test'
      ...
    # Subtest: should fail the item when the test has no tag and no id
    ok 3 - should fail the item when the test has no tag and no id
      ---
      duration_ms: 523.9321
      type: 'test'
      ...
    # Subtest: should read tags from the test files the branch changed when the command names none
    ok 4 - should read tags from the test files the branch changed when the command names none
      ---
      duration_ms: 556.317438
      type: 'test'
      ...
    # Subtest: should not credit a tagged test the branch did not change when the command names none
    ok 5 - should not credit a tagged test the branch did not change when the command names none
      ---
      duration_ms: 455.372696
      type: 'test'
      ...
    # Subtest: should warn on stderr and in the JSON with the path when a named test file is missing
    ok 6 - should warn on stderr and in the JSON with the path when a named test file is missing
      ---
      duration_ms: 432.722973
      type: 'test'
      ...
    # Subtest: should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
    ok 7 - should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
      ---
      duration_ms: 430.407481
      type: 'test'
      ...
    1..7
ok 1 - verify run with tagged should/when tests
  ---
  duration_ms: 3414.957529
  type: 'suite'
  ...
# Subtest: verify with VERIFY_PRESET_TAG_ENABLED set
    # Subtest: should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
    ok 1 - should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
      ---
      duration_ms: 818.797406
      type: 'test'
      ...
    # Subtest: should pass the item when the id is in the name and the flag is true
    ok 2 - should pass the item when the id is in the name and the flag is true
      ---
      duration_ms: 430.552401
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
    ok 3 - should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
      ---
      duration_ms: 177.663568
      type: 'test'
      ...
    1..3
ok 2 - verify with VERIFY_PRESET_TAG_ENABLED set
  ---
  duration_ms: 1427.355957
  type: 'suite'
  ...
# Subtest: verify record with tagged tests
    # Subtest: should pass a relayed run when the tagged title passes in its output
    ok 1 - should pass a relayed run when the tagged title passes in its output
      ---
      duration_ms: 462.201065
      type: 'test'
      ...
    # Subtest: should fail a relayed run when no passing line holds a tagged title or the id
    ok 2 - should fail a relayed run when no passing line holds a tagged title or the id
      ---
      duration_ms: 343.001841
      type: 'test'
      ...
    1..2
ok 3 - verify record with tagged tests
  ---
  duration_ms: 805.360435
  type: 'suite'
  ...
# Subtest: preset credit from a tagged title
    # Subtest: should pass the item when a tagged title passes in node, pytest, vitest or jest output
    ok 1 - should pass the item when a tagged title passes in node, pytest, vitest or jest output
      ---
      duration_ms: 3.864737
      type: 'test'
      ...
    # Subtest: should fail the item and say named or tagged when no passing test has the id or a tag
    ok 2 - should fail the item and say named or tagged when 
... [cut: the output was 14948 chars; the first and last 4000 are kept] ...
..
# Subtest: tagged titles per DoD id
    # Subtest: should map each tagged test title to its id when the files carry tags
    ok 1 - should map each tagged test title to its id when the files carry tags
      ---
      duration_ms: 1.509486
      type: 'test'
      ...
    # Subtest: should map nothing when no test has a tag
    ok 2 - should map nothing when no test has a tag
      ---
      duration_ms: 0.139157
      type: 'test'
      ...
    # Subtest: should credit the id for any kind when the tag kind is happy, fail or edge
    ok 3 - should credit the id for any kind when the tag kind is happy, fail or edge
      ---
      duration_ms: 0.116229
      type: 'test'
      ...
    # Subtest: should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
    ok 4 - should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
      ---
      duration_ms: 0.168101
      type: 'test'
      ...
    # Subtest: should warn with the path and go on when a named file cannot be read
    ok 5 - should warn with the path and go on when a named file cannot be read
      ---
      duration_ms: 0.166615
      type: 'test'
      ...
    # Subtest: should warn with the path when a named file is not a js or py test file
    ok 6 - should warn with the path when a named file is not a js or py test file
      ---
      duration_ms: 0.069475
      type: 'test'
      ...
    # Subtest: should warn about an unreadable file when the caller does not say whether it was named
    ok 7 - should warn about an unreadable file when the caller does not say whether it was named
      ---
      duration_ms: 0.100062
      type: 'test'
      ...
    # Subtest: should warn about nothing unread when no file was named and a tracked file is gone
    ok 8 - should warn about nothing unread when no file was named and a tracked file is gone
      ---
      duration_ms: 0.062681
      type: 'test'
      ...
    # Subtest: should give no tag credit when the tagged title is a template with ${}
    ok 9 - should give no tag credit when the tagged title is a template with ${}
      ---
      duration_ms: 0.076002
      type: 'test'
      ...
    1..9
ok 10 - tagged titles per DoD id
  ---
  duration_ms: 2.666309
  type: 'suite'
  ...
# Subtest: tag map of a real git checkout
    # Subtest: should read the tags of every test file git knows when the command names none and there is no base branch
    ok 1 - should read the tags of every test file git knows when the command names none and there is no base branch
      ---
      duration_ms: 80.046522
      type: 'test'
      ...
    # Subtest: should read only named files and warn about none when the folder is not a git repo
    ok 2 - should read only named files and warn about none when the folder is not a git repo
      ---
      duration_ms: 33.166276
      type: 'test'
      ...
    1..2
ok 11 - tag map of a real git checkout
  ---
  duration_ms: 113.525326
  type: 'suite'
  ...
# Subtest: tag map of a branch
    # Subtest: should not credit an old test of another feature when the command names no file and the id is reused
    ok 1 - should not credit an old test of another feature when the command names no file and the id is reused
      ---
      duration_ms: 301.662497
      type: 'test'
      ...
    # Subtest: should take an untracked test file when the command names its folder
    ok 2 - should take an untracked test file when the command names its folder
      ---
      duration_ms: 163.718124
      type: 'test'
      ...
    # Subtest: should read each file once when the same cache serves two commands
    ok 3 - should read each file once when the same cache serves two commands
      ---
      duration_ms: 19.178266
      type: 'test'
      ...
    1..3
ok 12 - tag map of a branch
  ---
  duration_ms: 484.767811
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
# duration_ms 5750.41972
```

## Name
<!-- verify: written by verify.mjs; sha256:819d0fd5f1a72cab -->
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
      duration_ms: 438.990711
      type: 'test'
      ...
    # Subtest: should pass the item when pytest -v prints the tagged python test as passed
    ok 2 - should pass the item when pytest -v prints the tagged python test as passed
      ---
      duration_ms: 275.85849
      type: 'test'
      ...
    # Subtest: should fail the item when the test has no tag and no id
    ok 3 - should fail the item when the test has no tag and no id
      ---
      duration_ms: 363.829769
      type: 'test'
      ...
    # Subtest: should read tags from the test files the branch changed when the command names none
    ok 4 - should read tags from the test files the branch changed when the command names none
      ---
      duration_ms: 474.347587
      type: 'test'
      ...
    # Subtest: should not credit a tagged test the branch did not change when the command names none
    ok 5 - should not credit a tagged test the branch did not change when the command names none
      ---
      duration_ms: 412.275261
      type: 'test'
      ...
    # Subtest: should warn on stderr and in the JSON with the path when a named test file is missing
    ok 6 - should warn on stderr and in the JSON with the path when a named test file is missing
      ---
      duration_ms: 439.407006
      type: 'test'
      ...
    # Subtest: should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
    ok 7 - should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
      ---
      duration_ms: 389.029516
      type: 'test'
      ...
    1..7
ok 1 - verify run with tagged should/when tests
  ---
  duration_ms: 2795.08415
  type: 'suite'
  ...
# Subtest: verify with VERIFY_PRESET_TAG_ENABLED set
    # Subtest: should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
    ok 1 - should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
      ---
      duration_ms: 714.154037
      type: 'test'
      ...
    # Subtest: should pass the item when the id is in the name and the flag is true
    ok 2 - should pass the item when the id is in the name and the flag is true
      ---
      duration_ms: 392.285546
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
    ok 3 - should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
      ---
      duration_ms: 161.452584
      type: 'test'
      ...
    1..3
ok 2 - verify with VERIFY_PRESET_TAG_ENABLED set
  ---
  duration_ms: 1268.585282
  type: 'suite'
  ...
# Subtest: verify record with tagged tests
    # Subtest: should pass a relayed run when the tagged title passes in its output
    ok 1 - should pass a relayed run when the tagged title passes in its output
      ---
      duration_ms: 339.239372
      type: 'test'
      ...
    # Subtest: should fail a relayed run when no passing line holds a tagged title or the id
    ok 2 - should fail a relayed run when no passing line holds a tagged title or the id
      ---
      duration_ms: 312.002157
      type: 'test'
      ...
    1..2
ok 3 - verify record with tagged tests
  ---
  duration_ms: 651.397928
  type: 'suite'
  ...
# Subtest: preset credit from a tagged title
    # Subtest: should pass the item when a tagged title passes in node, pytest, vitest or jest output
    ok 1 - should pass the item when a tagged title passes in node, pytest, vitest or jest output
      ---
      duration_ms: 14.679203
      type: 'test'
      ...
    # Subtest: should fail the item and say named or tagged when no passing test has the id or a tag
    ok 2 - should fail the item and say named or tagged when
... [cut: the output was 14945 chars; the first and last 4000 are kept] ...
 ...
# Subtest: tagged titles per DoD id
    # Subtest: should map each tagged test title to its id when the files carry tags
    ok 1 - should map each tagged test title to its id when the files carry tags
      ---
      duration_ms: 1.273415
      type: 'test'
      ...
    # Subtest: should map nothing when no test has a tag
    ok 2 - should map nothing when no test has a tag
      ---
      duration_ms: 0.103911
      type: 'test'
      ...
    # Subtest: should credit the id for any kind when the tag kind is happy, fail or edge
    ok 3 - should credit the id for any kind when the tag kind is happy, fail or edge
      ---
      duration_ms: 0.097138
      type: 'test'
      ...
    # Subtest: should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
    ok 4 - should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
      ---
      duration_ms: 0.157409
      type: 'test'
      ...
    # Subtest: should warn with the path and go on when a named file cannot be read
    ok 5 - should warn with the path and go on when a named file cannot be read
      ---
      duration_ms: 0.153852
      type: 'test'
      ...
    # Subtest: should warn with the path when a named file is not a js or py test file
    ok 6 - should warn with the path when a named file is not a js or py test file
      ---
      duration_ms: 0.057516
      type: 'test'
      ...
    # Subtest: should warn about an unreadable file when the caller does not say whether it was named
    ok 7 - should warn about an unreadable file when the caller does not say whether it was named
      ---
      duration_ms: 0.046591
      type: 'test'
      ...
    # Subtest: should warn about nothing unread when no file was named and a tracked file is gone
    ok 8 - should warn about nothing unread when no file was named and a tracked file is gone
      ---
      duration_ms: 0.05616
      type: 'test'
      ...
    # Subtest: should give no tag credit when the tagged title is a template with ${}
    ok 9 - should give no tag credit when the tagged title is a template with ${}
      ---
      duration_ms: 0.101681
      type: 'test'
      ...
    1..9
ok 10 - tagged titles per DoD id
  ---
  duration_ms: 2.260942
  type: 'suite'
  ...
# Subtest: tag map of a real git checkout
    # Subtest: should read the tags of every test file git knows when the command names none and there is no base branch
    ok 1 - should read the tags of every test file git knows when the command names none and there is no base branch
      ---
      duration_ms: 56.61578
      type: 'test'
      ...
    # Subtest: should read only named files and warn about none when the folder is not a git repo
    ok 2 - should read only named files and warn about none when the folder is not a git repo
      ---
      duration_ms: 29.129857
      type: 'test'
      ...
    1..2
ok 11 - tag map of a real git checkout
  ---
  duration_ms: 85.857134
  type: 'suite'
  ...
# Subtest: tag map of a branch
    # Subtest: should not credit an old test of another feature when the command names no file and the id is reused
    ok 1 - should not credit an old test of another feature when the command names no file and the id is reused
      ---
      duration_ms: 198.805027
      type: 'test'
      ...
    # Subtest: should take an untracked test file when the command names its folder
    ok 2 - should take an untracked test file when the command names its folder
      ---
      duration_ms: 115.415828
      type: 'test'
      ...
    # Subtest: should read each file once when the same cache serves two commands
    ok 3 - should read each file once when the same cache serves two commands
      ---
      duration_ms: 13.503629
      type: 'test'
      ...
    1..3
ok 12 - tag map of a branch
  ---
  duration_ms: 327.935568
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
# duration_ms 4780.358706
```

## Docs
<!-- verify: written by verify.mjs; sha256:10968bad2f8e7682 -->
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
      duration_ms: 2.161333
      type: 'test'
      ...
    # Subtest: should not tell agents to put the id in the test name when SKILL.md or the naming rule changes
    ok 2 - should not tell agents to put the id in the test name when SKILL.md or the naming rule changes
      ---
      duration_ms: 0.168757
      type: 'test'
      ...
    # Subtest: should list the flag in SKILL.md and the README flags table when the preset tag flag exists
    ok 3 - should list the flag in SKILL.md and the README flags table when the preset tag flag exists
      ---
      duration_ms: 0.219706
      type: 'test'
      ...
    1..3
ok 1 - docs for tagged tests in scenario groups
  ---
  duration_ms: 8.04753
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
# duration_ms 126.276334
```

## Ci
<!-- verify: written by verify.mjs; sha256:02c198a9e49d4941 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/aacb3c935adb353e19ee4f1d1cfe416990dc238d/check-runs (check "node 24 on ubuntu-latest (shard 1/2)")
result: fail
expect: exit 0
why: gh api failed: gh: No commit found for SHA: aacb3c935adb353e19ee4f1d1cfe416990dc238d (HTTP 422)
```

```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:279bc782e22431c7 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| DoD items a preset can pass when every test is named should ... when ... with a // <Id> / <kind> tag and no id in the name | 0 | all of them | Tag, Files | met |
| tests that need an id suffix only for verify | every test verify relies on | 0 | Tag, Name | met |
