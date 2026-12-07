# Verify: verify-preset-tags (ADR 0024)

## Tag
<!-- verify: written by verify.mjs; sha256:c07c3f6afe5b07bf -->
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
      duration_ms: 475.005061
      type: 'test'
      ...
    # Subtest: should pass the item when pytest -v prints the tagged python test as passed
    ok 2 - should pass the item when pytest -v prints the tagged python test as passed
      ---
      duration_ms: 425.876558
      type: 'test'
      ...
    # Subtest: should fail the item when the test has no tag and no id
    ok 3 - should fail the item when the test has no tag and no id
      ---
      duration_ms: 619.127285
      type: 'test'
      ...
    # Subtest: should read tags from every tracked test file when the command names none
    ok 4 - should read tags from every tracked test file when the command names none
      ---
      duration_ms: 585.729285
      type: 'test'
      ...
    # Subtest: should warn on stderr and in the JSON with the path when a named test file is missing
    ok 5 - should warn on stderr and in the JSON with the path when a named test file is missing
      ---
      duration_ms: 454.663298
      type: 'test'
      ...
    # Subtest: should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
    ok 6 - should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
      ---
      duration_ms: 460.104456
      type: 'test'
      ...
    1..6
ok 1 - verify run with tagged should/when tests
  ---
  duration_ms: 3021.853443
  type: 'suite'
  ...
# Subtest: verify with VERIFY_PRESET_TAG_ENABLED set
    # Subtest: should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
    ok 1 - should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
      ---
      duration_ms: 926.643233
      type: 'test'
      ...
    # Subtest: should pass the item when the id is in the name and the flag is true
    ok 2 - should pass the item when the id is in the name and the flag is true
      ---
      duration_ms: 505.992271
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
    ok 3 - should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
      ---
      duration_ms: 172.693636
      type: 'test'
      ...
    1..3
ok 2 - verify with VERIFY_PRESET_TAG_ENABLED set
  ---
  duration_ms: 1605.755855
  type: 'suite'
  ...
# Subtest: verify record with tagged tests
    # Subtest: should pass a relayed run when the tagged title passes in its output
    ok 1 - should pass a relayed run when the tagged title passes in its output
      ---
      duration_ms: 384.224627
      type: 'test'
      ...
    # Subtest: should fail a relayed run when no passing line holds a tagged title or the id
    ok 2 - should fail a relayed run when no passing line holds a tagged title or the id
      ---
      duration_ms: 418.471296
      type: 'test'
      ...
    1..2
ok 3 - verify record with tagged tests
  ---
  duration_ms: 802.836509
  type: 'suite'
  ...
# Subtest: preset credit from a tagged title
    # Subtest: should pass the item when a tagged title passes in node, pytest, vitest or jest output
    ok 1 - should pass the item when a tagged title passes in node, pytest, vitest or jest output
      ---
      duration_ms: 1.957425
      type: 'test'
      ...
    # Subtest: should fail the item and say named or tagged when no passing test has the id or a tag
    ok 2 - should fail the item and say named or tagged when no passing test has the id or a tag
      ---
      duration_ms: 0.284647
      type: 'test'
      ...
    # Subtest: should fail the item when the tagged test failed and only its title is on a fail line
    ok 3 - should fail the item when the tagged test failed and only its title is
... [cut: the output was 12559 chars; the first and last 4000 are kept] ...
acked test files under a folder when the command names a folder
      ---
      duration_ms: 0.167215
      type: 'test'
      ...
    # Subtest: should keep a named test file that git does not track when the command names it
    ok 4 - should keep a named test file that git does not track when the command names it
      ---
      duration_ms: 0.122509
      type: 'test'
      ...
    # Subtest: should not take an option as a file when its value names a test file
    ok 5 - should not take an option as a file when its value names a test file
      ---
      duration_ms: 0.075618
      type: 'test'
      ...
    # Subtest: should strip quotes and a leading ./ when the command quotes a path
    ok 6 - should strip quotes and a leading ./ when the command quotes a path
      ---
      duration_ms: 0.069856
      type: 'test'
      ...
    1..6
ok 9 - test files a preset command names
  ---
  duration_ms: 2.722827
  type: 'suite'
  ...
# Subtest: tagged titles per DoD id
    # Subtest: should map each tagged test title to its id when the files carry tags
    ok 1 - should map each tagged test title to its id when the files carry tags
      ---
      duration_ms: 1.031808
      type: 'test'
      ...
    # Subtest: should map nothing when no test has a tag
    ok 2 - should map nothing when no test has a tag
      ---
      duration_ms: 0.1752
      type: 'test'
      ...
    # Subtest: should credit the id for any kind when the tag kind is happy, fail or edge
    ok 3 - should credit the id for any kind when the tag kind is happy, fail or edge
      ---
      duration_ms: 0.160085
      type: 'test'
      ...
    # Subtest: should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
    ok 4 - should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
      ---
      duration_ms: 0.296296
      type: 'test'
      ...
    # Subtest: should warn with the path and go on when a named file cannot be read
    ok 5 - should warn with the path and go on when a named file cannot be read
      ---
      duration_ms: 0.239233
      type: 'test'
      ...
    # Subtest: should warn with the path when a named file is not a js or py test file
    ok 6 - should warn with the path when a named file is not a js or py test file
      ---
      duration_ms: 0.066961
      type: 'test'
      ...
    # Subtest: should warn about an unreadable file when the caller does not say whether it was named
    ok 7 - should warn about an unreadable file when the caller does not say whether it was named
      ---
      duration_ms: 0.041861
      type: 'test'
      ...
    # Subtest: should warn about nothing unread when no file was named and a tracked file is gone
    ok 8 - should warn about nothing unread when no file was named and a tracked file is gone
      ---
      duration_ms: 0.034344
      type: 'test'
      ...
    # Subtest: should give no tag credit when the tagged title is a template with ${}
    ok 9 - should give no tag credit when the tagged title is a template with ${}
      ---
      duration_ms: 0.090342
      type: 'test'
      ...
    1..9
ok 10 - tagged titles per DoD id
  ---
  duration_ms: 2.975677
  type: 'suite'
  ...
# Subtest: tag map of a real git checkout
    # Subtest: should read the tags of every tracked test file when the command names none
    ok 1 - should read the tags of every tracked test file when the command names none
      ---
      duration_ms: 32.450181
      type: 'test'
      ...
    # Subtest: should read only named files and warn about none when the folder is not a git repo
    ok 2 - should read only named files and warn about none when the folder is not a git repo
      ---
      duration_ms: 9.623245
      type: 'test'
      ...
    1..2
ok 11 - tag map of a real git checkout
  ---
  duration_ms: 42.205175
  type: 'suite'
  ...
1..11
# tests 43
# suites 11
# pass 43
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 5641.944917
```

## NoTag
<!-- verify: written by verify.mjs; sha256:c9b0627287901065 -->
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
      duration_ms: 528.910403
      type: 'test'
      ...
    # Subtest: should pass the item when pytest -v prints the tagged python test as passed
    ok 2 - should pass the item when pytest -v prints the tagged python test as passed
      ---
      duration_ms: 356.658157
      type: 'test'
      ...
    # Subtest: should fail the item when the test has no tag and no id
    ok 3 - should fail the item when the test has no tag and no id
      ---
      duration_ms: 678.422324
      type: 'test'
      ...
    # Subtest: should read tags from every tracked test file when the command names none
    ok 4 - should read tags from every tracked test file when the command names none
      ---
      duration_ms: 561.577758
      type: 'test'
      ...
    # Subtest: should warn on stderr and in the JSON with the path when a named test file is missing
    ok 5 - should warn on stderr and in the JSON with the path when a named test file is missing
      ---
      duration_ms: 466.833484
      type: 'test'
      ...
    # Subtest: should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
    ok 6 - should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
      ---
      duration_ms: 454.880672
      type: 'test'
      ...
    1..6
ok 1 - verify run with tagged should/when tests
  ---
  duration_ms: 3048.854212
  type: 'suite'
  ...
# Subtest: verify with VERIFY_PRESET_TAG_ENABLED set
    # Subtest: should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
    ok 1 - should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
      ---
      duration_ms: 941.407164
      type: 'test'
      ...
    # Subtest: should pass the item when the id is in the name and the flag is true
    ok 2 - should pass the item when the id is in the name and the flag is true
      ---
      duration_ms: 449.472762
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
    ok 3 - should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
      ---
      duration_ms: 184.323275
      type: 'test'
      ...
    1..3
ok 2 - verify with VERIFY_PRESET_TAG_ENABLED set
  ---
  duration_ms: 1576.151023
  type: 'suite'
  ...
# Subtest: verify record with tagged tests
    # Subtest: should pass a relayed run when the tagged title passes in its output
    ok 1 - should pass a relayed run when the tagged title passes in its output
      ---
      duration_ms: 437.756168
      type: 'test'
      ...
    # Subtest: should fail a relayed run when no passing line holds a tagged title or the id
    ok 2 - should fail a relayed run when no passing line holds a tagged title or the id
      ---
      duration_ms: 387.74007
      type: 'test'
      ...
    1..2
ok 3 - verify record with tagged tests
  ---
  duration_ms: 825.686678
  type: 'suite'
  ...
# Subtest: preset credit from a tagged title
    # Subtest: should pass the item when a tagged title passes in node, pytest, vitest or jest output
    ok 1 - should pass the item when a tagged title passes in node, pytest, vitest or jest output
      ---
      duration_ms: 9.916878
      type: 'test'
      ...
    # Subtest: should fail the item and say named or tagged when no passing test has the id or a tag
    ok 2 - should fail the item and say named or tagged when no passing test has the id or a tag
      ---
      duration_ms: 0.311764
      type: 'test'
      ...
    # Subtest: should fail the item when the tagged test failed and only its title is on a fail line
    ok 3 - should fail the item when the tagged test failed and only its title is 
... [cut: the output was 12562 chars; the first and last 4000 are kept] ...
ed test files under a folder when the command names a folder
      ---
      duration_ms: 0.175504
      type: 'test'
      ...
    # Subtest: should keep a named test file that git does not track when the command names it
    ok 4 - should keep a named test file that git does not track when the command names it
      ---
      duration_ms: 0.151615
      type: 'test'
      ...
    # Subtest: should not take an option as a file when its value names a test file
    ok 5 - should not take an option as a file when its value names a test file
      ---
      duration_ms: 0.105345
      type: 'test'
      ...
    # Subtest: should strip quotes and a leading ./ when the command quotes a path
    ok 6 - should strip quotes and a leading ./ when the command quotes a path
      ---
      duration_ms: 0.12774
      type: 'test'
      ...
    1..6
ok 9 - test files a preset command names
  ---
  duration_ms: 4.436075
  type: 'suite'
  ...
# Subtest: tagged titles per DoD id
    # Subtest: should map each tagged test title to its id when the files carry tags
    ok 1 - should map each tagged test title to its id when the files carry tags
      ---
      duration_ms: 5.574533
      type: 'test'
      ...
    # Subtest: should map nothing when no test has a tag
    ok 2 - should map nothing when no test has a tag
      ---
      duration_ms: 0.275874
      type: 'test'
      ...
    # Subtest: should credit the id for any kind when the tag kind is happy, fail or edge
    ok 3 - should credit the id for any kind when the tag kind is happy, fail or edge
      ---
      duration_ms: 0.352287
      type: 'test'
      ...
    # Subtest: should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
    ok 4 - should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
      ---
      duration_ms: 1.967813
      type: 'test'
      ...
    # Subtest: should warn with the path and go on when a named file cannot be read
    ok 5 - should warn with the path and go on when a named file cannot be read
      ---
      duration_ms: 0.254577
      type: 'test'
      ...
    # Subtest: should warn with the path when a named file is not a js or py test file
    ok 6 - should warn with the path when a named file is not a js or py test file
      ---
      duration_ms: 0.150032
      type: 'test'
      ...
    # Subtest: should warn about an unreadable file when the caller does not say whether it was named
    ok 7 - should warn about an unreadable file when the caller does not say whether it was named
      ---
      duration_ms: 0.094655
      type: 'test'
      ...
    # Subtest: should warn about nothing unread when no file was named and a tracked file is gone
    ok 8 - should warn about nothing unread when no file was named and a tracked file is gone
      ---
      duration_ms: 0.060836
      type: 'test'
      ...
    # Subtest: should give no tag credit when the tagged title is a template with ${}
    ok 9 - should give no tag credit when the tagged title is a template with ${}
      ---
      duration_ms: 0.167218
      type: 'test'
      ...
    1..9
ok 10 - tagged titles per DoD id
  ---
  duration_ms: 10.216914
  type: 'suite'
  ...
# Subtest: tag map of a real git checkout
    # Subtest: should read the tags of every tracked test file when the command names none
    ok 1 - should read the tags of every tracked test file when the command names none
      ---
      duration_ms: 32.994979
      type: 'test'
      ...
    # Subtest: should read only named files and warn about none when the folder is not a git repo
    ok 2 - should read only named files and warn about none when the folder is not a git repo
      ---
      duration_ms: 20.729349
      type: 'test'
      ...
    1..2
ok 11 - tag map of a real git checkout
  ---
  duration_ms: 53.853011
  type: 'suite'
  ...
1..11
# tests 43
# suites 11
# pass 43
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 5591.815395
```

## Files
<!-- verify: written by verify.mjs; sha256:288b34ba015adf41 -->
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
      duration_ms: 599.811764
      type: 'test'
      ...
    # Subtest: should pass the item when pytest -v prints the tagged python test as passed
    ok 2 - should pass the item when pytest -v prints the tagged python test as passed
      ---
      duration_ms: 383.579548
      type: 'test'
      ...
    # Subtest: should fail the item when the test has no tag and no id
    ok 3 - should fail the item when the test has no tag and no id
      ---
      duration_ms: 653.359738
      type: 'test'
      ...
    # Subtest: should read tags from every tracked test file when the command names none
    ok 4 - should read tags from every tracked test file when the command names none
      ---
      duration_ms: 575.423832
      type: 'test'
      ...
    # Subtest: should warn on stderr and in the JSON with the path when a named test file is missing
    ok 5 - should warn on stderr and in the JSON with the path when a named test file is missing
      ---
      duration_ms: 465.348825
      type: 'test'
      ...
    # Subtest: should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
    ok 6 - should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
      ---
      duration_ms: 435.898834
      type: 'test'
      ...
    1..6
ok 1 - verify run with tagged should/when tests
  ---
  duration_ms: 3114.667351
  type: 'suite'
  ...
# Subtest: verify with VERIFY_PRESET_TAG_ENABLED set
    # Subtest: should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
    ok 1 - should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
      ---
      duration_ms: 904.84595
      type: 'test'
      ...
    # Subtest: should pass the item when the id is in the name and the flag is true
    ok 2 - should pass the item when the id is in the name and the flag is true
      ---
      duration_ms: 457.42271
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
    ok 3 - should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
      ---
      duration_ms: 193.257377
      type: 'test'
      ...
    1..3
ok 2 - verify with VERIFY_PRESET_TAG_ENABLED set
  ---
  duration_ms: 1556.056167
  type: 'suite'
  ...
# Subtest: verify record with tagged tests
    # Subtest: should pass a relayed run when the tagged title passes in its output
    ok 1 - should pass a relayed run when the tagged title passes in its output
      ---
      duration_ms: 379.733102
      type: 'test'
      ...
    # Subtest: should fail a relayed run when no passing line holds a tagged title or the id
    ok 2 - should fail a relayed run when no passing line holds a tagged title or the id
      ---
      duration_ms: 437.861526
      type: 'test'
      ...
    1..2
ok 3 - verify record with tagged tests
  ---
  duration_ms: 817.777664
  type: 'suite'
  ...
# Subtest: preset credit from a tagged title
    # Subtest: should pass the item when a tagged title passes in node, pytest, vitest or jest output
    ok 1 - should pass the item when a tagged title passes in node, pytest, vitest or jest output
      ---
      duration_ms: 10.291769
      type: 'test'
      ...
    # Subtest: should fail the item and say named or tagged when no passing test has the id or a tag
    ok 2 - should fail the item and say named or tagged when no passing test has the id or a tag
      ---
      duration_ms: 0.26059
      type: 'test'
      ...
    # Subtest: should fail the item when the tagged test failed and only its title is on a fail line
    ok 3 - should fail the item when the tagged test failed and only its title is o
... [cut: the output was 12562 chars; the first and last 4000 are kept] ...
cked test files under a folder when the command names a folder
      ---
      duration_ms: 0.133767
      type: 'test'
      ...
    # Subtest: should keep a named test file that git does not track when the command names it
    ok 4 - should keep a named test file that git does not track when the command names it
      ---
      duration_ms: 0.114729
      type: 'test'
      ...
    # Subtest: should not take an option as a file when its value names a test file
    ok 5 - should not take an option as a file when its value names a test file
      ---
      duration_ms: 0.07638
      type: 'test'
      ...
    # Subtest: should strip quotes and a leading ./ when the command quotes a path
    ok 6 - should strip quotes and a leading ./ when the command quotes a path
      ---
      duration_ms: 0.071145
      type: 'test'
      ...
    1..6
ok 9 - test files a preset command names
  ---
  duration_ms: 7.737109
  type: 'suite'
  ...
# Subtest: tagged titles per DoD id
    # Subtest: should map each tagged test title to its id when the files carry tags
    ok 1 - should map each tagged test title to its id when the files carry tags
      ---
      duration_ms: 1.104085
      type: 'test'
      ...
    # Subtest: should map nothing when no test has a tag
    ok 2 - should map nothing when no test has a tag
      ---
      duration_ms: 0.211486
      type: 'test'
      ...
    # Subtest: should credit the id for any kind when the tag kind is happy, fail or edge
    ok 3 - should credit the id for any kind when the tag kind is happy, fail or edge
      ---
      duration_ms: 0.312107
      type: 'test'
      ...
    # Subtest: should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
    ok 4 - should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
      ---
      duration_ms: 0.346671
      type: 'test'
      ...
    # Subtest: should warn with the path and go on when a named file cannot be read
    ok 5 - should warn with the path and go on when a named file cannot be read
      ---
      duration_ms: 1.432696
      type: 'test'
      ...
    # Subtest: should warn with the path when a named file is not a js or py test file
    ok 6 - should warn with the path when a named file is not a js or py test file
      ---
      duration_ms: 0.10108
      type: 'test'
      ...
    # Subtest: should warn about an unreadable file when the caller does not say whether it was named
    ok 7 - should warn about an unreadable file when the caller does not say whether it was named
      ---
      duration_ms: 0.043039
      type: 'test'
      ...
    # Subtest: should warn about nothing unread when no file was named and a tracked file is gone
    ok 8 - should warn about nothing unread when no file was named and a tracked file is gone
      ---
      duration_ms: 0.035273
      type: 'test'
      ...
    # Subtest: should give no tag credit when the tagged title is a template with ${}
    ok 9 - should give no tag credit when the tagged title is a template with ${}
      ---
      duration_ms: 0.098559
      type: 'test'
      ...
    1..9
ok 10 - tagged titles per DoD id
  ---
  duration_ms: 8.115561
  type: 'suite'
  ...
# Subtest: tag map of a real git checkout
    # Subtest: should read the tags of every tracked test file when the command names none
    ok 1 - should read the tags of every tracked test file when the command names none
      ---
      duration_ms: 32.380039
      type: 'test'
      ...
    # Subtest: should read only named files and warn about none when the folder is not a git repo
    ok 2 - should read only named files and warn about none when the folder is not a git repo
      ---
      duration_ms: 15.606268
      type: 'test'
      ...
    1..2
ok 11 - tag map of a real git checkout
  ---
  duration_ms: 48.108967
  type: 'suite'
  ...
1..11
# tests 43
# suites 11
# pass 43
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 5634.583034
```

## Copy
<!-- verify: written by verify.mjs; sha256:34fa7fff8fa3bef0 -->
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
      duration_ms: 0.987518
      type: 'test'
      ...
    # Subtest: should find no diff when this repo is checked
    ok 2 - should find no diff when this repo is checked
      ---
      duration_ms: 0.384156
      type: 'test'
      ...
    # Subtest: should name the pair when a copy differs from its source
    ok 3 - should name the pair when a copy differs from its source
      ---
      duration_ms: 0.868382
      type: 'test'
      ...
    # Subtest: should name the pair when the copy or the source is missing
    ok 4 - should name the pair when the copy or the source is missing
      ---
      duration_ms: 0.714377
      type: 'test'
      ...
    # Subtest: should exit 1 and print the cp fix when the CLI finds a diff
    ok 5 - should exit 1 and print the cp fix when the CLI finds a diff
      ---
      duration_ms: 71.495802
      type: 'test'
      ...
    # Subtest: should check this repo and print ok JSON when the CLI gets no argument
    ok 6 - should check this repo and print ok JSON when the CLI gets no argument
      ---
      duration_ms: 86.356643
      type: 'test'
      ...
    # Subtest: should print nothing and set no exit code when another module imports the check
    ok 7 - should print nothing and set no exit code when another module imports the check
      ---
      duration_ms: 98.332543
      type: 'test'
      ...
    # Subtest: should return exit 2 with the usage when an argument is unknown or --root has no value
    ok 8 - should return exit 2 with the usage when an argument is unknown or --root has no value
      ---
      duration_ms: 0.348135
      type: 'test'
      ...
    # Subtest: should return exit 1 with the cp fix when main checks a root whose copy differs
    ok 9 - should return exit 1 with the cp fix when main checks a root whose copy differs
      ---
      duration_ms: 0.633494
      type: 'test'
      ...
    # Subtest: should exit 0 when the CLI finds the copies the same
    ok 10 - should exit 0 when the CLI finds the copies the same
      ---
      duration_ms: 60.779209
      type: 'test'
      ...
    1..10
ok 1 - verify keeps byte copies of the paired-agent-tdd tag modules
  ---
  duration_ms: 322.379515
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
# duration_ms 426.225276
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
<!-- verify: written by verify.mjs; sha256:9a766fcbbf54155e -->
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
      duration_ms: 553.489155
      type: 'test'
      ...
    # Subtest: should pass the item when pytest -v prints the tagged python test as passed
    ok 2 - should pass the item when pytest -v prints the tagged python test as passed
      ---
      duration_ms: 397.275745
      type: 'test'
      ...
    # Subtest: should fail the item when the test has no tag and no id
    ok 3 - should fail the item when the test has no tag and no id
      ---
      duration_ms: 437.121364
      type: 'test'
      ...
    # Subtest: should read tags from every tracked test file when the command names none
    ok 4 - should read tags from every tracked test file when the command names none
      ---
      duration_ms: 481.435992
      type: 'test'
      ...
    # Subtest: should warn on stderr and in the JSON with the path when a named test file is missing
    ok 5 - should warn on stderr and in the JSON with the path when a named test file is missing
      ---
      duration_ms: 477.459034
      type: 'test'
      ...
    # Subtest: should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
    ok 6 - should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
      ---
      duration_ms: 478.563456
      type: 'test'
      ...
    1..6
ok 1 - verify run with tagged should/when tests
  ---
  duration_ms: 2826.675749
  type: 'suite'
  ...
# Subtest: verify with VERIFY_PRESET_TAG_ENABLED set
    # Subtest: should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
    ok 1 - should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
      ---
      duration_ms: 888.733614
      type: 'test'
      ...
    # Subtest: should pass the item when the id is in the name and the flag is true
    ok 2 - should pass the item when the id is in the name and the flag is true
      ---
      duration_ms: 560.846934
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
    ok 3 - should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
      ---
      duration_ms: 210.827363
      type: 'test'
      ...
    1..3
ok 2 - verify with VERIFY_PRESET_TAG_ENABLED set
  ---
  duration_ms: 1660.96351
  type: 'suite'
  ...
# Subtest: verify record with tagged tests
    # Subtest: should pass a relayed run when the tagged title passes in its output
    ok 1 - should pass a relayed run when the tagged title passes in its output
      ---
      duration_ms: 397.220981
      type: 'test'
      ...
    # Subtest: should fail a relayed run when no passing line holds a tagged title or the id
    ok 2 - should fail a relayed run when no passing line holds a tagged title or the id
      ---
      duration_ms: 465.675408
      type: 'test'
      ...
    1..2
ok 3 - verify record with tagged tests
  ---
  duration_ms: 863.041457
  type: 'suite'
  ...
# Subtest: preset credit from a tagged title
    # Subtest: should pass the item when a tagged title passes in node, pytest, vitest or jest output
    ok 1 - should pass the item when a tagged title passes in node, pytest, vitest or jest output
      ---
      duration_ms: 5.622549
      type: 'test'
      ...
    # Subtest: should fail the item and say named or tagged when no passing test has the id or a tag
    ok 2 - should fail the item and say named or tagged when no passing test has the id or a tag
      ---
      duration_ms: 0.442921
      type: 'test'
      ...
    # Subtest: should fail the item when the tagged test failed and only its title is on a fail line
    ok 3 - should fail the item when the tagged test failed and only its title is 
... [cut: the output was 12562 chars; the first and last 4000 are kept] ...
d test files under a folder when the command names a folder
      ---
      duration_ms: 0.178145
      type: 'test'
      ...
    # Subtest: should keep a named test file that git does not track when the command names it
    ok 4 - should keep a named test file that git does not track when the command names it
      ---
      duration_ms: 0.162693
      type: 'test'
      ...
    # Subtest: should not take an option as a file when its value names a test file
    ok 5 - should not take an option as a file when its value names a test file
      ---
      duration_ms: 0.139648
      type: 'test'
      ...
    # Subtest: should strip quotes and a leading ./ when the command quotes a path
    ok 6 - should strip quotes and a leading ./ when the command quotes a path
      ---
      duration_ms: 4.328362
      type: 'test'
      ...
    1..6
ok 9 - test files a preset command names
  ---
  duration_ms: 12.966344
  type: 'suite'
  ...
# Subtest: tagged titles per DoD id
    # Subtest: should map each tagged test title to its id when the files carry tags
    ok 1 - should map each tagged test title to its id when the files carry tags
      ---
      duration_ms: 1.608695
      type: 'test'
      ...
    # Subtest: should map nothing when no test has a tag
    ok 2 - should map nothing when no test has a tag
      ---
      duration_ms: 0.284331
      type: 'test'
      ...
    # Subtest: should credit the id for any kind when the tag kind is happy, fail or edge
    ok 3 - should credit the id for any kind when the tag kind is happy, fail or edge
      ---
      duration_ms: 0.358672
      type: 'test'
      ...
    # Subtest: should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
    ok 4 - should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
      ---
      duration_ms: 0.373582
      type: 'test'
      ...
    # Subtest: should warn with the path and go on when a named file cannot be read
    ok 5 - should warn with the path and go on when a named file cannot be read
      ---
      duration_ms: 5.314918
      type: 'test'
      ...
    # Subtest: should warn with the path when a named file is not a js or py test file
    ok 6 - should warn with the path when a named file is not a js or py test file
      ---
      duration_ms: 0.188396
      type: 'test'
      ...
    # Subtest: should warn about an unreadable file when the caller does not say whether it was named
    ok 7 - should warn about an unreadable file when the caller does not say whether it was named
      ---
      duration_ms: 0.089528
      type: 'test'
      ...
    # Subtest: should warn about nothing unread when no file was named and a tracked file is gone
    ok 8 - should warn about nothing unread when no file was named and a tracked file is gone
      ---
      duration_ms: 0.067226
      type: 'test'
      ...
    # Subtest: should give no tag credit when the tagged title is a template with ${}
    ok 9 - should give no tag credit when the tagged title is a template with ${}
      ---
      duration_ms: 0.176849
      type: 'test'
      ...
    1..9
ok 10 - tagged titles per DoD id
  ---
  duration_ms: 8.850162
  type: 'suite'
  ...
# Subtest: tag map of a real git checkout
    # Subtest: should read the tags of every tracked test file when the command names none
    ok 1 - should read the tags of every tracked test file when the command names none
      ---
      duration_ms: 67.422161
      type: 'test'
      ...
    # Subtest: should read only named files and warn about none when the folder is not a git repo
    ok 2 - should read only named files and warn about none when the folder is not a git repo
      ---
      duration_ms: 17.968967
      type: 'test'
      ...
    1..2
ok 11 - tag map of a real git checkout
  ---
  duration_ms: 85.557579
  type: 'suite'
  ...
1..11
# tests 43
# suites 11
# pass 43
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 5434.433112
```

## Kind
<!-- verify: written by verify.mjs; sha256:748da71e4b7bb3ac -->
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
      duration_ms: 582.90629
      type: 'test'
      ...
    # Subtest: should pass the item when pytest -v prints the tagged python test as passed
    ok 2 - should pass the item when pytest -v prints the tagged python test as passed
      ---
      duration_ms: 295.922113
      type: 'test'
      ...
    # Subtest: should fail the item when the test has no tag and no id
    ok 3 - should fail the item when the test has no tag and no id
      ---
      duration_ms: 529.181889
      type: 'test'
      ...
    # Subtest: should read tags from every tracked test file when the command names none
    ok 4 - should read tags from every tracked test file when the command names none
      ---
      duration_ms: 483.510866
      type: 'test'
      ...
    # Subtest: should warn on stderr and in the JSON with the path when a named test file is missing
    ok 5 - should warn on stderr and in the JSON with the path when a named test file is missing
      ---
      duration_ms: 438.352009
      type: 'test'
      ...
    # Subtest: should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
    ok 6 - should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
      ---
      duration_ms: 564.021179
      type: 'test'
      ...
    1..6
ok 1 - verify run with tagged should/when tests
  ---
  duration_ms: 2895.107307
  type: 'suite'
  ...
# Subtest: verify with VERIFY_PRESET_TAG_ENABLED set
    # Subtest: should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
    ok 1 - should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
      ---
      duration_ms: 1036.586997
      type: 'test'
      ...
    # Subtest: should pass the item when the id is in the name and the flag is true
    ok 2 - should pass the item when the id is in the name and the flag is true
      ---
      duration_ms: 534.556891
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
    ok 3 - should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
      ---
      duration_ms: 196.181266
      type: 'test'
      ...
    1..3
ok 2 - verify with VERIFY_PRESET_TAG_ENABLED set
  ---
  duration_ms: 1767.982254
  type: 'suite'
  ...
# Subtest: verify record with tagged tests
    # Subtest: should pass a relayed run when the tagged title passes in its output
    ok 1 - should pass a relayed run when the tagged title passes in its output
      ---
      duration_ms: 443.166418
      type: 'test'
      ...
    # Subtest: should fail a relayed run when no passing line holds a tagged title or the id
    ok 2 - should fail a relayed run when no passing line holds a tagged title or the id
      ---
      duration_ms: 427.933243
      type: 'test'
      ...
    1..2
ok 3 - verify record with tagged tests
  ---
  duration_ms: 871.432919
  type: 'suite'
  ...
# Subtest: preset credit from a tagged title
    # Subtest: should pass the item when a tagged title passes in node, pytest, vitest or jest output
    ok 1 - should pass the item when a tagged title passes in node, pytest, vitest or jest output
      ---
      duration_ms: 15.293617
      type: 'test'
      ...
    # Subtest: should fail the item and say named or tagged when no passing test has the id or a tag
    ok 2 - should fail the item and say named or tagged when no passing test has the id or a tag
      ---
      duration_ms: 0.491322
      type: 'test'
      ...
    # Subtest: should fail the item when the tagged test failed and only its title is on a fail line
    ok 3 - should fail the item when the tagged test failed and only its title i
... [cut: the output was 12563 chars; the first and last 4000 are kept] ...
tracked test files under a folder when the command names a folder
      ---
      duration_ms: 0.173652
      type: 'test'
      ...
    # Subtest: should keep a named test file that git does not track when the command names it
    ok 4 - should keep a named test file that git does not track when the command names it
      ---
      duration_ms: 0.127959
      type: 'test'
      ...
    # Subtest: should not take an option as a file when its value names a test file
    ok 5 - should not take an option as a file when its value names a test file
      ---
      duration_ms: 0.07931
      type: 'test'
      ...
    # Subtest: should strip quotes and a leading ./ when the command quotes a path
    ok 6 - should strip quotes and a leading ./ when the command quotes a path
      ---
      duration_ms: 0.070215
      type: 'test'
      ...
    1..6
ok 9 - test files a preset command names
  ---
  duration_ms: 2.898249
  type: 'suite'
  ...
# Subtest: tagged titles per DoD id
    # Subtest: should map each tagged test title to its id when the files carry tags
    ok 1 - should map each tagged test title to its id when the files carry tags
      ---
      duration_ms: 1.082808
      type: 'test'
      ...
    # Subtest: should map nothing when no test has a tag
    ok 2 - should map nothing when no test has a tag
      ---
      duration_ms: 0.1843
      type: 'test'
      ...
    # Subtest: should credit the id for any kind when the tag kind is happy, fail or edge
    ok 3 - should credit the id for any kind when the tag kind is happy, fail or edge
      ---
      duration_ms: 0.230716
      type: 'test'
      ...
    # Subtest: should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
    ok 4 - should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
      ---
      duration_ms: 0.369614
      type: 'test'
      ...
    # Subtest: should warn with the path and go on when a named file cannot be read
    ok 5 - should warn with the path and go on when a named file cannot be read
      ---
      duration_ms: 0.144846
      type: 'test'
      ...
    # Subtest: should warn with the path when a named file is not a js or py test file
    ok 6 - should warn with the path when a named file is not a js or py test file
      ---
      duration_ms: 0.206073
      type: 'test'
      ...
    # Subtest: should warn about an unreadable file when the caller does not say whether it was named
    ok 7 - should warn about an unreadable file when the caller does not say whether it was named
      ---
      duration_ms: 0.065945
      type: 'test'
      ...
    # Subtest: should warn about nothing unread when no file was named and a tracked file is gone
    ok 8 - should warn about nothing unread when no file was named and a tracked file is gone
      ---
      duration_ms: 0.039431
      type: 'test'
      ...
    # Subtest: should give no tag credit when the tagged title is a template with ${}
    ok 9 - should give no tag credit when the tagged title is a template with ${}
      ---
      duration_ms: 0.123281
      type: 'test'
      ...
    1..9
ok 10 - tagged titles per DoD id
  ---
  duration_ms: 3.815863
  type: 'suite'
  ...
# Subtest: tag map of a real git checkout
    # Subtest: should read the tags of every tracked test file when the command names none
    ok 1 - should read the tags of every tracked test file when the command names none
      ---
      duration_ms: 53.015349
      type: 'test'
      ...
    # Subtest: should read only named files and warn about none when the folder is not a git repo
    ok 2 - should read only named files and warn about none when the folder is not a git repo
      ---
      duration_ms: 9.87559
      type: 'test'
      ...
    1..2
ok 11 - tag map of a real git checkout
  ---
  duration_ms: 63.005449
  type: 'suite'
  ...
1..11
# tests 43
# suites 11
# pass 43
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 5617.971394
```

## Path
<!-- verify: written by verify.mjs; sha256:ea7b7cfb6dd2d055 -->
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
      duration_ms: 523.636648
      type: 'test'
      ...
    # Subtest: should pass the item when pytest -v prints the tagged python test as passed
    ok 2 - should pass the item when pytest -v prints the tagged python test as passed
      ---
      duration_ms: 319.881286
      type: 'test'
      ...
    # Subtest: should fail the item when the test has no tag and no id
    ok 3 - should fail the item when the test has no tag and no id
      ---
      duration_ms: 417.529782
      type: 'test'
      ...
    # Subtest: should read tags from every tracked test file when the command names none
    ok 4 - should read tags from every tracked test file when the command names none
      ---
      duration_ms: 549.89156
      type: 'test'
      ...
    # Subtest: should warn on stderr and in the JSON with the path when a named test file is missing
    ok 5 - should warn on stderr and in the JSON with the path when a named test file is missing
      ---
      duration_ms: 494.188337
      type: 'test'
      ...
    # Subtest: should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
    ok 6 - should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
      ---
      duration_ms: 557.462329
      type: 'test'
      ...
    1..6
ok 1 - verify run with tagged should/when tests
  ---
  duration_ms: 2863.787368
  type: 'suite'
  ...
# Subtest: verify with VERIFY_PRESET_TAG_ENABLED set
    # Subtest: should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
    ok 1 - should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
      ---
      duration_ms: 984.428327
      type: 'test'
      ...
    # Subtest: should pass the item when the id is in the name and the flag is true
    ok 2 - should pass the item when the id is in the name and the flag is true
      ---
      duration_ms: 499.332698
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
    ok 3 - should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
      ---
      duration_ms: 247.830133
      type: 'test'
      ...
    1..3
ok 2 - verify with VERIFY_PRESET_TAG_ENABLED set
  ---
  duration_ms: 1732.134194
  type: 'suite'
  ...
# Subtest: verify record with tagged tests
    # Subtest: should pass a relayed run when the tagged title passes in its output
    ok 1 - should pass a relayed run when the tagged title passes in its output
      ---
      duration_ms: 451.339616
      type: 'test'
      ...
    # Subtest: should fail a relayed run when no passing line holds a tagged title or the id
    ok 2 - should fail a relayed run when no passing line holds a tagged title or the id
      ---
      duration_ms: 420.718308
      type: 'test'
      ...
    1..2
ok 3 - verify record with tagged tests
  ---
  duration_ms: 872.307967
  type: 'suite'
  ...
# Subtest: preset credit from a tagged title
    # Subtest: should pass the item when a tagged title passes in node, pytest, vitest or jest output
    ok 1 - should pass the item when a tagged title passes in node, pytest, vitest or jest output
      ---
      duration_ms: 6.246139
      type: 'test'
      ...
    # Subtest: should fail the item and say named or tagged when no passing test has the id or a tag
    ok 2 - should fail the item and say named or tagged when no passing test has the id or a tag
      ---
      duration_ms: 0.295069
      type: 'test'
      ...
    # Subtest: should fail the item when the tagged test failed and only its title is on a fail line
    ok 3 - should fail the item when the tagged test failed and only its title is 
... [cut: the output was 12562 chars; the first and last 4000 are kept] ...
ked test files under a folder when the command names a folder
      ---
      duration_ms: 0.140424
      type: 'test'
      ...
    # Subtest: should keep a named test file that git does not track when the command names it
    ok 4 - should keep a named test file that git does not track when the command names it
      ---
      duration_ms: 0.117685
      type: 'test'
      ...
    # Subtest: should not take an option as a file when its value names a test file
    ok 5 - should not take an option as a file when its value names a test file
      ---
      duration_ms: 0.080325
      type: 'test'
      ...
    # Subtest: should strip quotes and a leading ./ when the command quotes a path
    ok 6 - should strip quotes and a leading ./ when the command quotes a path
      ---
      duration_ms: 0.071276
      type: 'test'
      ...
    1..6
ok 9 - test files a preset command names
  ---
  duration_ms: 3.018258
  type: 'suite'
  ...
# Subtest: tagged titles per DoD id
    # Subtest: should map each tagged test title to its id when the files carry tags
    ok 1 - should map each tagged test title to its id when the files carry tags
      ---
      duration_ms: 5.379235
      type: 'test'
      ...
    # Subtest: should map nothing when no test has a tag
    ok 2 - should map nothing when no test has a tag
      ---
      duration_ms: 0.200061
      type: 'test'
      ...
    # Subtest: should credit the id for any kind when the tag kind is happy, fail or edge
    ok 3 - should credit the id for any kind when the tag kind is happy, fail or edge
      ---
      duration_ms: 0.170158
      type: 'test'
      ...
    # Subtest: should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
    ok 4 - should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
      ---
      duration_ms: 0.321365
      type: 'test'
      ...
    # Subtest: should warn with the path and go on when a named file cannot be read
    ok 5 - should warn with the path and go on when a named file cannot be read
      ---
      duration_ms: 0.151974
      type: 'test'
      ...
    # Subtest: should warn with the path when a named file is not a js or py test file
    ok 6 - should warn with the path when a named file is not a js or py test file
      ---
      duration_ms: 0.148182
      type: 'test'
      ...
    # Subtest: should warn about an unreadable file when the caller does not say whether it was named
    ok 7 - should warn about an unreadable file when the caller does not say whether it was named
      ---
      duration_ms: 0.054422
      type: 'test'
      ...
    # Subtest: should warn about nothing unread when no file was named and a tracked file is gone
    ok 8 - should warn about nothing unread when no file was named and a tracked file is gone
      ---
      duration_ms: 0.043286
      type: 'test'
      ...
    # Subtest: should give no tag credit when the tagged title is a template with ${}
    ok 9 - should give no tag credit when the tagged title is a template with ${}
      ---
      duration_ms: 0.112883
      type: 'test'
      ...
    1..9
ok 10 - tagged titles per DoD id
  ---
  duration_ms: 7.634828
  type: 'suite'
  ...
# Subtest: tag map of a real git checkout
    # Subtest: should read the tags of every tracked test file when the command names none
    ok 1 - should read the tags of every tracked test file when the command names none
      ---
      duration_ms: 49.559621
      type: 'test'
      ...
    # Subtest: should read only named files and warn about none when the folder is not a git repo
    ok 2 - should read only named files and warn about none when the folder is not a git repo
      ---
      duration_ms: 7.589006
      type: 'test'
      ...
    1..2
ok 11 - tag map of a real git checkout
  ---
  duration_ms: 57.259289
  type: 'suite'
  ...
1..11
# tests 43
# suites 11
# pass 43
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 5637.689205
```

## Whole
<!-- verify: written by verify.mjs; sha256:f8e0d59afa4cae19 -->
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
      duration_ms: 564.194322
      type: 'test'
      ...
    # Subtest: should pass the item when pytest -v prints the tagged python test as passed
    ok 2 - should pass the item when pytest -v prints the tagged python test as passed
      ---
      duration_ms: 355.152878
      type: 'test'
      ...
    # Subtest: should fail the item when the test has no tag and no id
    ok 3 - should fail the item when the test has no tag and no id
      ---
      duration_ms: 484.703861
      type: 'test'
      ...
    # Subtest: should read tags from every tracked test file when the command names none
    ok 4 - should read tags from every tracked test file when the command names none
      ---
      duration_ms: 516.172745
      type: 'test'
      ...
    # Subtest: should warn on stderr and in the JSON with the path when a named test file is missing
    ok 5 - should warn on stderr and in the JSON with the path when a named test file is missing
      ---
      duration_ms: 492.912635
      type: 'test'
      ...
    # Subtest: should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
    ok 6 - should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
      ---
      duration_ms: 578.012841
      type: 'test'
      ...
    1..6
ok 1 - verify run with tagged should/when tests
  ---
  duration_ms: 3002.793983
  type: 'suite'
  ...
# Subtest: verify with VERIFY_PRESET_TAG_ENABLED set
    # Subtest: should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
    ok 1 - should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
      ---
      duration_ms: 973.964398
      type: 'test'
      ...
    # Subtest: should pass the item when the id is in the name and the flag is true
    ok 2 - should pass the item when the id is in the name and the flag is true
      ---
      duration_ms: 495.178573
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
    ok 3 - should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
      ---
      duration_ms: 222.918392
      type: 'test'
      ...
    1..3
ok 2 - verify with VERIFY_PRESET_TAG_ENABLED set
  ---
  duration_ms: 1692.696231
  type: 'suite'
  ...
# Subtest: verify record with tagged tests
    # Subtest: should pass a relayed run when the tagged title passes in its output
    ok 1 - should pass a relayed run when the tagged title passes in its output
      ---
      duration_ms: 468.9334
      type: 'test'
      ...
    # Subtest: should fail a relayed run when no passing line holds a tagged title or the id
    ok 2 - should fail a relayed run when no passing line holds a tagged title or the id
      ---
      duration_ms: 415.580253
      type: 'test'
      ...
    1..2
ok 3 - verify record with tagged tests
  ---
  duration_ms: 884.74311
  type: 'suite'
  ...
# Subtest: preset credit from a tagged title
    # Subtest: should pass the item when a tagged title passes in node, pytest, vitest or jest output
    ok 1 - should pass the item when a tagged title passes in node, pytest, vitest or jest output
      ---
      duration_ms: 2.092336
      type: 'test'
      ...
    # Subtest: should fail the item and say named or tagged when no passing test has the id or a tag
    ok 2 - should fail the item and say named or tagged when no passing test has the id or a tag
      ---
      duration_ms: 0.295133
      type: 'test'
      ...
    # Subtest: should fail the item when the tagged test failed and only its title is on a fail line
    ok 3 - should fail the item when the tagged test failed and only its title is on
... [cut: the output was 12561 chars; the first and last 4000 are kept] ...
ked test files under a folder when the command names a folder
      ---
      duration_ms: 0.170962
      type: 'test'
      ...
    # Subtest: should keep a named test file that git does not track when the command names it
    ok 4 - should keep a named test file that git does not track when the command names it
      ---
      duration_ms: 0.127554
      type: 'test'
      ...
    # Subtest: should not take an option as a file when its value names a test file
    ok 5 - should not take an option as a file when its value names a test file
      ---
      duration_ms: 2.024149
      type: 'test'
      ...
    # Subtest: should strip quotes and a leading ./ when the command quotes a path
    ok 6 - should strip quotes and a leading ./ when the command quotes a path
      ---
      duration_ms: 0.123433
      type: 'test'
      ...
    1..6
ok 9 - test files a preset command names
  ---
  duration_ms: 6.071559
  type: 'suite'
  ...
# Subtest: tagged titles per DoD id
    # Subtest: should map each tagged test title to its id when the files carry tags
    ok 1 - should map each tagged test title to its id when the files carry tags
      ---
      duration_ms: 1.215171
      type: 'test'
      ...
    # Subtest: should map nothing when no test has a tag
    ok 2 - should map nothing when no test has a tag
      ---
      duration_ms: 0.217883
      type: 'test'
      ...
    # Subtest: should credit the id for any kind when the tag kind is happy, fail or edge
    ok 3 - should credit the id for any kind when the tag kind is happy, fail or edge
      ---
      duration_ms: 0.17381
      type: 'test'
      ...
    # Subtest: should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
    ok 4 - should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
      ---
      duration_ms: 0.258823
      type: 'test'
      ...
    # Subtest: should warn with the path and go on when a named file cannot be read
    ok 5 - should warn with the path and go on when a named file cannot be read
      ---
      duration_ms: 6.580232
      type: 'test'
      ...
    # Subtest: should warn with the path when a named file is not a js or py test file
    ok 6 - should warn with the path when a named file is not a js or py test file
      ---
      duration_ms: 0.133714
      type: 'test'
      ...
    # Subtest: should warn about an unreadable file when the caller does not say whether it was named
    ok 7 - should warn about an unreadable file when the caller does not say whether it was named
      ---
      duration_ms: 0.052539
      type: 'test'
      ...
    # Subtest: should warn about nothing unread when no file was named and a tracked file is gone
    ok 8 - should warn about nothing unread when no file was named and a tracked file is gone
      ---
      duration_ms: 0.038598
      type: 'test'
      ...
    # Subtest: should give no tag credit when the tagged title is a template with ${}
    ok 9 - should give no tag credit when the tagged title is a template with ${}
      ---
      duration_ms: 0.125926
      type: 'test'
      ...
    1..9
ok 10 - tagged titles per DoD id
  ---
  duration_ms: 9.083688
  type: 'suite'
  ...
# Subtest: tag map of a real git checkout
    # Subtest: should read the tags of every tracked test file when the command names none
    ok 1 - should read the tags of every tracked test file when the command names none
      ---
      duration_ms: 31.921715
      type: 'test'
      ...
    # Subtest: should read only named files and warn about none when the folder is not a git repo
    ok 2 - should read only named files and warn about none when the folder is not a git repo
      ---
      duration_ms: 12.695651
      type: 'test'
      ...
    1..2
ok 11 - tag map of a real git checkout
  ---
  duration_ms: 44.742425
  type: 'suite'
  ...
1..11
# tests 43
# suites 11
# pass 43
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 5685.872231
```

## Record
<!-- verify: written by verify.mjs; sha256:b4eebd7f9b855eec -->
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
      duration_ms: 520.410963
      type: 'test'
      ...
    # Subtest: should pass the item when pytest -v prints the tagged python test as passed
    ok 2 - should pass the item when pytest -v prints the tagged python test as passed
      ---
      duration_ms: 354.887317
      type: 'test'
      ...
    # Subtest: should fail the item when the test has no tag and no id
    ok 3 - should fail the item when the test has no tag and no id
      ---
      duration_ms: 535.991526
      type: 'test'
      ...
    # Subtest: should read tags from every tracked test file when the command names none
    ok 4 - should read tags from every tracked test file when the command names none
      ---
      duration_ms: 515.392668
      type: 'test'
      ...
    # Subtest: should warn on stderr and in the JSON with the path when a named test file is missing
    ok 5 - should warn on stderr and in the JSON with the path when a named test file is missing
      ---
      duration_ms: 488.857125
      type: 'test'
      ...
    # Subtest: should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
    ok 6 - should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
      ---
      duration_ms: 440.279638
      type: 'test'
      ...
    1..6
ok 1 - verify run with tagged should/when tests
  ---
  duration_ms: 2856.887197
  type: 'suite'
  ...
# Subtest: verify with VERIFY_PRESET_TAG_ENABLED set
    # Subtest: should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
    ok 1 - should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
      ---
      duration_ms: 950.505443
      type: 'test'
      ...
    # Subtest: should pass the item when the id is in the name and the flag is true
    ok 2 - should pass the item when the id is in the name and the flag is true
      ---
      duration_ms: 550.148896
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
    ok 3 - should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
      ---
      duration_ms: 213.429215
      type: 'test'
      ...
    1..3
ok 2 - verify with VERIFY_PRESET_TAG_ENABLED set
  ---
  duration_ms: 1714.738716
  type: 'suite'
  ...
# Subtest: verify record with tagged tests
    # Subtest: should pass a relayed run when the tagged title passes in its output
    ok 1 - should pass a relayed run when the tagged title passes in its output
      ---
      duration_ms: 387.633693
      type: 'test'
      ...
    # Subtest: should fail a relayed run when no passing line holds a tagged title or the id
    ok 2 - should fail a relayed run when no passing line holds a tagged title or the id
      ---
      duration_ms: 296.358808
      type: 'test'
      ...
    1..2
ok 3 - verify record with tagged tests
  ---
  duration_ms: 684.160615
  type: 'suite'
  ...
# Subtest: preset credit from a tagged title
    # Subtest: should pass the item when a tagged title passes in node, pytest, vitest or jest output
    ok 1 - should pass the item when a tagged title passes in node, pytest, vitest or jest output
      ---
      duration_ms: 2.223337
      type: 'test'
      ...
    # Subtest: should fail the item and say named or tagged when no passing test has the id or a tag
    ok 2 - should fail the item and say named or tagged when no passing test has the id or a tag
      ---
      duration_ms: 0.520074
      type: 'test'
      ...
    # Subtest: should fail the item when the tagged test failed and only its title is on a fail line
    ok 3 - should fail the item when the tagged test failed and only its title is
... [cut: the output was 12564 chars; the first and last 4000 are kept] ...
ked test files under a folder when the command names a folder
      ---
      duration_ms: 0.14483
      type: 'test'
      ...
    # Subtest: should keep a named test file that git does not track when the command names it
    ok 4 - should keep a named test file that git does not track when the command names it
      ---
      duration_ms: 0.116519
      type: 'test'
      ...
    # Subtest: should not take an option as a file when its value names a test file
    ok 5 - should not take an option as a file when its value names a test file
      ---
      duration_ms: 0.077607
      type: 'test'
      ...
    # Subtest: should strip quotes and a leading ./ when the command quotes a path
    ok 6 - should strip quotes and a leading ./ when the command quotes a path
      ---
      duration_ms: 0.067394
      type: 'test'
      ...
    1..6
ok 9 - test files a preset command names
  ---
  duration_ms: 7.065798
  type: 'suite'
  ...
# Subtest: tagged titles per DoD id
    # Subtest: should map each tagged test title to its id when the files carry tags
    ok 1 - should map each tagged test title to its id when the files carry tags
      ---
      duration_ms: 1.089699
      type: 'test'
      ...
    # Subtest: should map nothing when no test has a tag
    ok 2 - should map nothing when no test has a tag
      ---
      duration_ms: 0.240105
      type: 'test'
      ...
    # Subtest: should credit the id for any kind when the tag kind is happy, fail or edge
    ok 3 - should credit the id for any kind when the tag kind is happy, fail or edge
      ---
      duration_ms: 24.331409
      type: 'test'
      ...
    # Subtest: should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
    ok 4 - should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
      ---
      duration_ms: 0.785621
      type: 'test'
      ...
    # Subtest: should warn with the path and go on when a named file cannot be read
    ok 5 - should warn with the path and go on when a named file cannot be read
      ---
      duration_ms: 0.29349
      type: 'test'
      ...
    # Subtest: should warn with the path when a named file is not a js or py test file
    ok 6 - should warn with the path when a named file is not a js or py test file
      ---
      duration_ms: 0.258834
      type: 'test'
      ...
    # Subtest: should warn about an unreadable file when the caller does not say whether it was named
    ok 7 - should warn about an unreadable file when the caller does not say whether it was named
      ---
      duration_ms: 0.05992
      type: 'test'
      ...
    # Subtest: should warn about nothing unread when no file was named and a tracked file is gone
    ok 8 - should warn about nothing unread when no file was named and a tracked file is gone
      ---
      duration_ms: 0.041115
      type: 'test'
      ...
    # Subtest: should give no tag credit when the tagged title is a template with ${}
    ok 9 - should give no tag credit when the tagged title is a template with ${}
      ---
      duration_ms: 0.220963
      type: 'test'
      ...
    1..9
ok 10 - tagged titles per DoD id
  ---
  duration_ms: 38.562303
  type: 'suite'
  ...
# Subtest: tag map of a real git checkout
    # Subtest: should read the tags of every tracked test file when the command names none
    ok 1 - should read the tags of every tracked test file when the command names none
      ---
      duration_ms: 69.723924
      type: 'test'
      ...
    # Subtest: should read only named files and warn about none when the folder is not a git repo
    ok 2 - should read only named files and warn about none when the folder is not a git repo
      ---
      duration_ms: 10.653414
      type: 'test'
      ...
    1..2
ok 11 - tag map of a real git checkout
  ---
  duration_ms: 80.512892
  type: 'suite'
  ...
1..11
# tests 43
# suites 11
# pass 43
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 5323.587067
```

## Name
<!-- verify: written by verify.mjs; sha256:a4221d5f52954f17 -->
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
      duration_ms: 457.858874
      type: 'test'
      ...
    # Subtest: should pass the item when pytest -v prints the tagged python test as passed
    ok 2 - should pass the item when pytest -v prints the tagged python test as passed
      ---
      duration_ms: 267.924367
      type: 'test'
      ...
    # Subtest: should fail the item when the test has no tag and no id
    ok 3 - should fail the item when the test has no tag and no id
      ---
      duration_ms: 342.055263
      type: 'test'
      ...
    # Subtest: should read tags from every tracked test file when the command names none
    ok 4 - should read tags from every tracked test file when the command names none
      ---
      duration_ms: 359.03863
      type: 'test'
      ...
    # Subtest: should warn on stderr and in the JSON with the path when a named test file is missing
    ok 5 - should warn on stderr and in the JSON with the path when a named test file is missing
      ---
      duration_ms: 373.353414
      type: 'test'
      ...
    # Subtest: should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
    ok 6 - should list a bad tag in the JSON warnings and still pass the item when another test has a good tag
      ---
      duration_ms: 359.957364
      type: 'test'
      ...
    1..6
ok 1 - verify run with tagged should/when tests
  ---
  duration_ms: 2161.414308
  type: 'suite'
  ...
# Subtest: verify with VERIFY_PRESET_TAG_ENABLED set
    # Subtest: should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
    ok 1 - should credit only the id in the name when VERIFY_PRESET_TAG_ENABLED is false
      ---
      duration_ms: 711.831357
      type: 'test'
      ...
    # Subtest: should pass the item when the id is in the name and the flag is true
    ok 2 - should pass the item when the id is in the name and the flag is true
      ---
      duration_ms: 332.329169
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
    ok 3 - should exit 2 and name the flag and value when VERIFY_PRESET_TAG_ENABLED is invalid
      ---
      duration_ms: 205.75239
      type: 'test'
      ...
    1..3
ok 2 - verify with VERIFY_PRESET_TAG_ENABLED set
  ---
  duration_ms: 1250.374485
  type: 'suite'
  ...
# Subtest: verify record with tagged tests
    # Subtest: should pass a relayed run when the tagged title passes in its output
    ok 1 - should pass a relayed run when the tagged title passes in its output
      ---
      duration_ms: 386.618213
      type: 'test'
      ...
    # Subtest: should fail a relayed run when no passing line holds a tagged title or the id
    ok 2 - should fail a relayed run when no passing line holds a tagged title or the id
      ---
      duration_ms: 305.121764
      type: 'test'
      ...
    1..2
ok 3 - verify record with tagged tests
  ---
  duration_ms: 691.996118
  type: 'suite'
  ...
# Subtest: preset credit from a tagged title
    # Subtest: should pass the item when a tagged title passes in node, pytest, vitest or jest output
    ok 1 - should pass the item when a tagged title passes in node, pytest, vitest or jest output
      ---
      duration_ms: 15.207396
      type: 'test'
      ...
    # Subtest: should fail the item and say named or tagged when no passing test has the id or a tag
    ok 2 - should fail the item and say named or tagged when no passing test has the id or a tag
      ---
      duration_ms: 0.523605
      type: 'test'
      ...
    # Subtest: should fail the item when the tagged test failed and only its title is on a fail line
    ok 3 - should fail the item when the tagged test failed and only its title is 
... [cut: the output was 12559 chars; the first and last 4000 are kept] ...
tracked test files under a folder when the command names a folder
      ---
      duration_ms: 0.2342
      type: 'test'
      ...
    # Subtest: should keep a named test file that git does not track when the command names it
    ok 4 - should keep a named test file that git does not track when the command names it
      ---
      duration_ms: 0.182752
      type: 'test'
      ...
    # Subtest: should not take an option as a file when its value names a test file
    ok 5 - should not take an option as a file when its value names a test file
      ---
      duration_ms: 0.126936
      type: 'test'
      ...
    # Subtest: should strip quotes and a leading ./ when the command quotes a path
    ok 6 - should strip quotes and a leading ./ when the command quotes a path
      ---
      duration_ms: 0.103553
      type: 'test'
      ...
    1..6
ok 9 - test files a preset command names
  ---
  duration_ms: 4.164432
  type: 'suite'
  ...
# Subtest: tagged titles per DoD id
    # Subtest: should map each tagged test title to its id when the files carry tags
    ok 1 - should map each tagged test title to its id when the files carry tags
      ---
      duration_ms: 1.716173
      type: 'test'
      ...
    # Subtest: should map nothing when no test has a tag
    ok 2 - should map nothing when no test has a tag
      ---
      duration_ms: 0.282589
      type: 'test'
      ...
    # Subtest: should credit the id for any kind when the tag kind is happy, fail or edge
    ok 3 - should credit the id for any kind when the tag kind is happy, fail or edge
      ---
      duration_ms: 0.385094
      type: 'test'
      ...
    # Subtest: should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
    ok 4 - should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong
      ---
      duration_ms: 0.393154
      type: 'test'
      ...
    # Subtest: should warn with the path and go on when a named file cannot be read
    ok 5 - should warn with the path and go on when a named file cannot be read
      ---
      duration_ms: 1.379598
      type: 'test'
      ...
    # Subtest: should warn with the path when a named file is not a js or py test file
    ok 6 - should warn with the path when a named file is not a js or py test file
      ---
      duration_ms: 0.132365
      type: 'test'
      ...
    # Subtest: should warn about an unreadable file when the caller does not say whether it was named
    ok 7 - should warn about an unreadable file when the caller does not say whether it was named
      ---
      duration_ms: 0.067548
      type: 'test'
      ...
    # Subtest: should warn about nothing unread when no file was named and a tracked file is gone
    ok 8 - should warn about nothing unread when no file was named and a tracked file is gone
      ---
      duration_ms: 0.053577
      type: 'test'
      ...
    # Subtest: should give no tag credit when the tagged title is a template with ${}
    ok 9 - should give no tag credit when the tagged title is a template with ${}
      ---
      duration_ms: 0.14526
      type: 'test'
      ...
    1..9
ok 10 - tagged titles per DoD id
  ---
  duration_ms: 4.989897
  type: 'suite'
  ...
# Subtest: tag map of a real git checkout
    # Subtest: should read the tags of every tracked test file when the command names none
    ok 1 - should read the tags of every tracked test file when the command names none
      ---
      duration_ms: 25.975162
      type: 'test'
      ...
    # Subtest: should read only named files and warn about none when the folder is not a git repo
    ok 2 - should read only named files and warn about none when the folder is not a git repo
      ---
      duration_ms: 9.29159
      type: 'test'
      ...
    1..2
ok 11 - tag map of a real git checkout
  ---
  duration_ms: 35.407919
  type: 'suite'
  ...
1..11
# tests 43
# suites 11
# pass 43
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 4252.575431
```

## Docs
<!-- verify: written by verify.mjs; sha256:5e88a6c65b673cc3 -->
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
      duration_ms: 3.519142
      type: 'test'
      ...
    # Subtest: should not tell agents to put the id in the test name when SKILL.md or the naming rule changes
    ok 2 - should not tell agents to put the id in the test name when SKILL.md or the naming rule changes
      ---
      duration_ms: 0.208825
      type: 'test'
      ...
    # Subtest: should list the flag in SKILL.md and the README flags table when the preset tag flag exists
    ok 3 - should list the flag in SKILL.md and the README flags table when the preset tag flag exists
      ---
      duration_ms: 0.188594
      type: 'test'
      ...
    1..3
ok 1 - docs for tagged tests in scenario groups
  ---
  duration_ms: 4.779505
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
# duration_ms 107.931999
```

## Ci
<!-- verify: written by verify.mjs; sha256:69420f37f48298a3 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/6ad2d36868866e65dc4dfc204a2e4403b2a636f9/check-runs (check "node 24 on ubuntu-latest (shard 1/2)")
result: pass
expect: exit 0
```
name: node 24 on ubuntu-latest (shard 1/2)
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/47775518163/job/146481739498
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:279bc782e22431c7 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| DoD items a preset can pass when every test is named should ... when ... with a // <Id> / <kind> tag and no id in the name | 0 | all of them | Tag, Files | met |
| tests that need an id suffix only for verify | every test verify relies on | 0 | Tag, Name | met |
