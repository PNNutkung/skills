# Verify: free-numbers (ADR 0051)

## Next
<!-- verify: written by verify.mjs; sha256:72cb9649d92fc81b -->
env: cloud (local shell)
run: node --test skills/definition-of-done/numbers.test.mjs skills/definition-of-done/claims.test.mjs skills/definition-of-done/numbers.cli.test.mjs
result: pass
commit: f9598b3a8ae13b76152c2c9f08b9bfe020d10c4b
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Next
shared: one run for Next, Version, Adr, Given, Offline, Gitlab
```
TAP version 13
# Subtest: claims on GitHub
    # Subtest: should list the default branch, each open request and the folder when all can be read
    ok 1 - should list the default branch, each open request and the folder when all can be read
      ---
      duration_ms: 235.702623
      type: 'test'
      ...
    # Subtest: should count only new ADR files when a request edits, removes or adds other files
    ok 2 - should count only new ADR files when a request edits, removes or adds other files
      ---
      duration_ms: 87.268711
      type: 'test'
      ...
    # Subtest: should read every page when there are over 100 requests or files
    ok 3 - should read every page when there are over 100 requests or files
      ---
      duration_ms: 99.364587
      type: 'test'
      ...
    # Subtest: should leave out the own request when its head is this commit or this branch
    ok 4 - should leave out the own request when its head is this commit or this branch
      ---
      duration_ms: 83.655083
      type: 'test'
      ...
    # Subtest: should see new work on the default branch when it was not fetched before
    ok 5 - should see new work on the default branch when it was not fetched before
      ---
      duration_ms: 197.254906
      type: 'test'
      ...
    # Subtest: should use the name of the default branch when it is not main
    ok 6 - should use the name of the default branch when it is not main
      ---
      duration_ms: 372.172013
      type: 'test'
      ...
    # Subtest: should read the same repo when the remote has an ssh address
    ok 7 - should read the same repo when the remote has an ssh address
      ---
      duration_ms: 114.922821
      type: 'test'
      ...
    # Subtest: should hold no version and miss nothing when the repo has no plugin manifest
    ok 8 - should hold no version and miss nothing when the repo has no plugin manifest
      ---
      duration_ms: 132.035538
      type: 'test'
      ...
    # Subtest: should leave out the own request when the branch pushes to another name or the repo was renamed
    ok 9 - should leave out the own request when the branch pushes to another name or the repo was renamed
      ---
      duration_ms: 245.221267
      type: 'test'
      ...
    # Subtest: should count the request of another person when this branch started from their branch
    ok 10 - should count the request of another person when this branch started from their branch
      ---
      duration_ms: 237.083846
      type: 'test'
      ...
    # Subtest: should see the numbers of all when .adr-dir ends with a slash
    ok 11 - should see the numbers of all when .adr-dir ends with a slash
      ---
      duration_ms: 76.150179
      type: 'test'
      ...
    # Subtest: should fetch with no question for a password when the remote wants one
    ok 12 - should fetch with no question for a password when the remote wants one
      ---
      duration_ms: 114.861328
      type: 'test'
      ...
    1..12
ok 1 - claims on GitHub
  ---
  duration_ms: 1997.304648
  type: 'suite'
  ...
# Subtest: claims when something cannot be read
    # Subtest: should keep the ADR numbers of a request and say so when its version cannot be read
    ok 1 - should keep the ADR numbers of a request and say so when its version cannot be read
      ---
      duration_ms: 389.758307
      type: 'test'
      ...
    # Subtest: should stop asking and say so when the host does not answer in time
    ok 2 - should stop asking and say so when the host does not answer in time
      ---
      duration_ms: 68.096216
      type: 'test'
      ...
    # Subtest: should keep the default branch and the folder and say so when the requests cannot be listed
    ok 3 - should keep the default branch and the folder and say so when the requests cannot be listed
      ---
      duration_ms: 461.350819
      type: 'test'
      ...
    # Subtest: should say so and keep the rest when the files of one request cannot be read
    ok 4 - should say
... [cut: the output was 20606 chars; the first and last 4000 are kept] ...
holders are random
      ---
      duration_ms: 11.972756
      type: 'test'
      ...
    1..5
ok 12 - pick
  ---
  duration_ms: 13.804193
  type: 'suite'
  ...
# Subtest: doubles
    # Subtest: should list each number with its files in order when files share a number
    ok 1 - should list each number with its files in order when files share a number
      ---
      duration_ms: 0.48104
      type: 'test'
      ...
    # Subtest: should list nothing when the numbers differ or a file has no 4-digit number
    ok 2 - should list nothing when the numbers differ or a file has no 4-digit number
      ---
      duration_ms: 0.124659
      type: 'test'
      ...
    # Subtest: should name every file of a shared number once when the names are random
    ok 3 - should name every file of a shared number once when the names are random
      ---
      duration_ms: 5.373391
      type: 'test'
      ...
    1..3
ok 13 - doubles
  ---
  duration_ms: 6.124306
  type: 'suite'
  ...
# Subtest: isShipped
    # Subtest: should say yes when users get the file
    ok 1 - should say yes when users get the file
      ---
      duration_ms: 4.090361
      type: 'test'
      ...
    # Subtest: should say no when the file is a test, a CI check or outside the shipped folders
    ok 2 - should say no when the file is a test, a CI check or outside the shipped folders
      ---
      duration_ms: 0.266525
      type: 'test'
      ...
    1..2
ok 14 - isShipped
  ---
  duration_ms: 4.460473
  type: 'suite'
  ...
# Subtest: judge
    # Subtest: should find nothing when the version is above the base and no number is shared
    ok 1 - should find nothing when the version is above the base and no number is shared
      ---
      duration_ms: 0.281801
      type: 'test'
      ...
    # Subtest: should name the shipped files and the version to take when the version is not above the base
    ok 2 - should name the shipped files and the version to take when the version is not above the base
      ---
      duration_ms: 0.142551
      type: 'test'
      ...
    # Subtest: should count the manifest as a changed file when it changed and its version did not
    ok 3 - should count the manifest as a changed file when it changed and its version did not
      ---
      duration_ms: 0.070965
      type: 'test'
      ...
    # Subtest: should fail when the manifest is the only changed file and the version went down
    ok 4 - should fail when the manifest is the only changed file and the version went down
      ---
      duration_ms: 0.054589
      type: 'test'
      ...
    # Subtest: should say nothing on the version when no shipped file changed or one side has no version
    ok 5 - should say nothing on the version when no shipped file changed or one side has no version
      ---
      duration_ms: 0.212089
      type: 'test'
      ...
    # Subtest: should fail when a shipped file changed and the version is no longer x.y.z
    ok 6 - should fail when a shipped file changed and the version is no longer x.y.z
      ---
      duration_ms: 3.791674
      type: 'test'
      ...
    # Subtest: should name each shared number with its files when ADR files share one
    ok 7 - should name each shared number with its files when ADR files share one
      ---
      duration_ms: 0.248484
      type: 'test'
      ...
    # Subtest: should report the shared number and the version when both are wrong
    ok 8 - should report the shared number and the version when both are wrong
      ---
      duration_ms: 0.097589
      type: 'test'
      ...
    # Subtest: should give one version error at most, and only for a cause, when the input is random
    ok 9 - should give one version error at most, and only for a cause, when the input is random
      ---
      duration_ms: 1.432427
      type: 'test'
      ...
    1..9
ok 15 - judge
  ---
  duration_ms: 6.563627
  type: 'suite'
  ...
1..15
# tests 77
# suites 15
# pass 77
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8804.197455
```

## Version
<!-- verify: written by verify.mjs; sha256:71c74be959095f85 -->
env: cloud (local shell)
run: node --test skills/definition-of-done/numbers.test.mjs skills/definition-of-done/claims.test.mjs skills/definition-of-done/numbers.cli.test.mjs
result: pass
commit: f9598b3a8ae13b76152c2c9f08b9bfe020d10c4b
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Version
shared: one run for Next, Version, Adr, Given, Offline, Gitlab
```
TAP version 13
# Subtest: claims on GitHub
    # Subtest: should list the default branch, each open request and the folder when all can be read
    ok 1 - should list the default branch, each open request and the folder when all can be read
      ---
      duration_ms: 235.702623
      type: 'test'
      ...
    # Subtest: should count only new ADR files when a request edits, removes or adds other files
    ok 2 - should count only new ADR files when a request edits, removes or adds other files
      ---
      duration_ms: 87.268711
      type: 'test'
      ...
    # Subtest: should read every page when there are over 100 requests or files
    ok 3 - should read every page when there are over 100 requests or files
      ---
      duration_ms: 99.364587
      type: 'test'
      ...
    # Subtest: should leave out the own request when its head is this commit or this branch
    ok 4 - should leave out the own request when its head is this commit or this branch
      ---
      duration_ms: 83.655083
      type: 'test'
      ...
    # Subtest: should see new work on the default branch when it was not fetched before
    ok 5 - should see new work on the default branch when it was not fetched before
      ---
      duration_ms: 197.254906
      type: 'test'
      ...
    # Subtest: should use the name of the default branch when it is not main
    ok 6 - should use the name of the default branch when it is not main
      ---
      duration_ms: 372.172013
      type: 'test'
      ...
    # Subtest: should read the same repo when the remote has an ssh address
    ok 7 - should read the same repo when the remote has an ssh address
      ---
      duration_ms: 114.922821
      type: 'test'
      ...
    # Subtest: should hold no version and miss nothing when the repo has no plugin manifest
    ok 8 - should hold no version and miss nothing when the repo has no plugin manifest
      ---
      duration_ms: 132.035538
      type: 'test'
      ...
    # Subtest: should leave out the own request when the branch pushes to another name or the repo was renamed
    ok 9 - should leave out the own request when the branch pushes to another name or the repo was renamed
      ---
      duration_ms: 245.221267
      type: 'test'
      ...
    # Subtest: should count the request of another person when this branch started from their branch
    ok 10 - should count the request of another person when this branch started from their branch
      ---
      duration_ms: 237.083846
      type: 'test'
      ...
    # Subtest: should see the numbers of all when .adr-dir ends with a slash
    ok 11 - should see the numbers of all when .adr-dir ends with a slash
      ---
      duration_ms: 76.150179
      type: 'test'
      ...
    # Subtest: should fetch with no question for a password when the remote wants one
    ok 12 - should fetch with no question for a password when the remote wants one
      ---
      duration_ms: 114.861328
      type: 'test'
      ...
    1..12
ok 1 - claims on GitHub
  ---
  duration_ms: 1997.304648
  type: 'suite'
  ...
# Subtest: claims when something cannot be read
    # Subtest: should keep the ADR numbers of a request and say so when its version cannot be read
    ok 1 - should keep the ADR numbers of a request and say so when its version cannot be read
      ---
      duration_ms: 389.758307
      type: 'test'
      ...
    # Subtest: should stop asking and say so when the host does not answer in time
    ok 2 - should stop asking and say so when the host does not answer in time
      ---
      duration_ms: 68.096216
      type: 'test'
      ...
    # Subtest: should keep the default branch and the folder and say so when the requests cannot be listed
    ok 3 - should keep the default branch and the folder and say so when the requests cannot be listed
      ---
      duration_ms: 461.350819
      type: 'test'
      ...
    # Subtest: should say so and keep the rest when the files of one request cannot be read
    ok 4 - should say
... [cut: the output was 20606 chars; the first and last 4000 are kept] ...
holders are random
      ---
      duration_ms: 11.972756
      type: 'test'
      ...
    1..5
ok 12 - pick
  ---
  duration_ms: 13.804193
  type: 'suite'
  ...
# Subtest: doubles
    # Subtest: should list each number with its files in order when files share a number
    ok 1 - should list each number with its files in order when files share a number
      ---
      duration_ms: 0.48104
      type: 'test'
      ...
    # Subtest: should list nothing when the numbers differ or a file has no 4-digit number
    ok 2 - should list nothing when the numbers differ or a file has no 4-digit number
      ---
      duration_ms: 0.124659
      type: 'test'
      ...
    # Subtest: should name every file of a shared number once when the names are random
    ok 3 - should name every file of a shared number once when the names are random
      ---
      duration_ms: 5.373391
      type: 'test'
      ...
    1..3
ok 13 - doubles
  ---
  duration_ms: 6.124306
  type: 'suite'
  ...
# Subtest: isShipped
    # Subtest: should say yes when users get the file
    ok 1 - should say yes when users get the file
      ---
      duration_ms: 4.090361
      type: 'test'
      ...
    # Subtest: should say no when the file is a test, a CI check or outside the shipped folders
    ok 2 - should say no when the file is a test, a CI check or outside the shipped folders
      ---
      duration_ms: 0.266525
      type: 'test'
      ...
    1..2
ok 14 - isShipped
  ---
  duration_ms: 4.460473
  type: 'suite'
  ...
# Subtest: judge
    # Subtest: should find nothing when the version is above the base and no number is shared
    ok 1 - should find nothing when the version is above the base and no number is shared
      ---
      duration_ms: 0.281801
      type: 'test'
      ...
    # Subtest: should name the shipped files and the version to take when the version is not above the base
    ok 2 - should name the shipped files and the version to take when the version is not above the base
      ---
      duration_ms: 0.142551
      type: 'test'
      ...
    # Subtest: should count the manifest as a changed file when it changed and its version did not
    ok 3 - should count the manifest as a changed file when it changed and its version did not
      ---
      duration_ms: 0.070965
      type: 'test'
      ...
    # Subtest: should fail when the manifest is the only changed file and the version went down
    ok 4 - should fail when the manifest is the only changed file and the version went down
      ---
      duration_ms: 0.054589
      type: 'test'
      ...
    # Subtest: should say nothing on the version when no shipped file changed or one side has no version
    ok 5 - should say nothing on the version when no shipped file changed or one side has no version
      ---
      duration_ms: 0.212089
      type: 'test'
      ...
    # Subtest: should fail when a shipped file changed and the version is no longer x.y.z
    ok 6 - should fail when a shipped file changed and the version is no longer x.y.z
      ---
      duration_ms: 3.791674
      type: 'test'
      ...
    # Subtest: should name each shared number with its files when ADR files share one
    ok 7 - should name each shared number with its files when ADR files share one
      ---
      duration_ms: 0.248484
      type: 'test'
      ...
    # Subtest: should report the shared number and the version when both are wrong
    ok 8 - should report the shared number and the version when both are wrong
      ---
      duration_ms: 0.097589
      type: 'test'
      ...
    # Subtest: should give one version error at most, and only for a cause, when the input is random
    ok 9 - should give one version error at most, and only for a cause, when the input is random
      ---
      duration_ms: 1.432427
      type: 'test'
      ...
    1..9
ok 15 - judge
  ---
  duration_ms: 6.563627
  type: 'suite'
  ...
1..15
# tests 77
# suites 15
# pass 77
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8804.197455
```

## Adr
<!-- verify: written by verify.mjs; sha256:aac23a0d6ce57697 -->
env: cloud (local shell)
run: node --test skills/definition-of-done/numbers.test.mjs skills/definition-of-done/claims.test.mjs skills/definition-of-done/numbers.cli.test.mjs
result: pass
commit: f9598b3a8ae13b76152c2c9f08b9bfe020d10c4b
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Adr
shared: one run for Next, Version, Adr, Given, Offline, Gitlab
```
TAP version 13
# Subtest: claims on GitHub
    # Subtest: should list the default branch, each open request and the folder when all can be read
    ok 1 - should list the default branch, each open request and the folder when all can be read
      ---
      duration_ms: 235.702623
      type: 'test'
      ...
    # Subtest: should count only new ADR files when a request edits, removes or adds other files
    ok 2 - should count only new ADR files when a request edits, removes or adds other files
      ---
      duration_ms: 87.268711
      type: 'test'
      ...
    # Subtest: should read every page when there are over 100 requests or files
    ok 3 - should read every page when there are over 100 requests or files
      ---
      duration_ms: 99.364587
      type: 'test'
      ...
    # Subtest: should leave out the own request when its head is this commit or this branch
    ok 4 - should leave out the own request when its head is this commit or this branch
      ---
      duration_ms: 83.655083
      type: 'test'
      ...
    # Subtest: should see new work on the default branch when it was not fetched before
    ok 5 - should see new work on the default branch when it was not fetched before
      ---
      duration_ms: 197.254906
      type: 'test'
      ...
    # Subtest: should use the name of the default branch when it is not main
    ok 6 - should use the name of the default branch when it is not main
      ---
      duration_ms: 372.172013
      type: 'test'
      ...
    # Subtest: should read the same repo when the remote has an ssh address
    ok 7 - should read the same repo when the remote has an ssh address
      ---
      duration_ms: 114.922821
      type: 'test'
      ...
    # Subtest: should hold no version and miss nothing when the repo has no plugin manifest
    ok 8 - should hold no version and miss nothing when the repo has no plugin manifest
      ---
      duration_ms: 132.035538
      type: 'test'
      ...
    # Subtest: should leave out the own request when the branch pushes to another name or the repo was renamed
    ok 9 - should leave out the own request when the branch pushes to another name or the repo was renamed
      ---
      duration_ms: 245.221267
      type: 'test'
      ...
    # Subtest: should count the request of another person when this branch started from their branch
    ok 10 - should count the request of another person when this branch started from their branch
      ---
      duration_ms: 237.083846
      type: 'test'
      ...
    # Subtest: should see the numbers of all when .adr-dir ends with a slash
    ok 11 - should see the numbers of all when .adr-dir ends with a slash
      ---
      duration_ms: 76.150179
      type: 'test'
      ...
    # Subtest: should fetch with no question for a password when the remote wants one
    ok 12 - should fetch with no question for a password when the remote wants one
      ---
      duration_ms: 114.861328
      type: 'test'
      ...
    1..12
ok 1 - claims on GitHub
  ---
  duration_ms: 1997.304648
  type: 'suite'
  ...
# Subtest: claims when something cannot be read
    # Subtest: should keep the ADR numbers of a request and say so when its version cannot be read
    ok 1 - should keep the ADR numbers of a request and say so when its version cannot be read
      ---
      duration_ms: 389.758307
      type: 'test'
      ...
    # Subtest: should stop asking and say so when the host does not answer in time
    ok 2 - should stop asking and say so when the host does not answer in time
      ---
      duration_ms: 68.096216
      type: 'test'
      ...
    # Subtest: should keep the default branch and the folder and say so when the requests cannot be listed
    ok 3 - should keep the default branch and the folder and say so when the requests cannot be listed
      ---
      duration_ms: 461.350819
      type: 'test'
      ...
    # Subtest: should say so and keep the rest when the files of one request cannot be read
    ok 4 - should say
... [cut: the output was 20606 chars; the first and last 4000 are kept] ...
holders are random
      ---
      duration_ms: 11.972756
      type: 'test'
      ...
    1..5
ok 12 - pick
  ---
  duration_ms: 13.804193
  type: 'suite'
  ...
# Subtest: doubles
    # Subtest: should list each number with its files in order when files share a number
    ok 1 - should list each number with its files in order when files share a number
      ---
      duration_ms: 0.48104
      type: 'test'
      ...
    # Subtest: should list nothing when the numbers differ or a file has no 4-digit number
    ok 2 - should list nothing when the numbers differ or a file has no 4-digit number
      ---
      duration_ms: 0.124659
      type: 'test'
      ...
    # Subtest: should name every file of a shared number once when the names are random
    ok 3 - should name every file of a shared number once when the names are random
      ---
      duration_ms: 5.373391
      type: 'test'
      ...
    1..3
ok 13 - doubles
  ---
  duration_ms: 6.124306
  type: 'suite'
  ...
# Subtest: isShipped
    # Subtest: should say yes when users get the file
    ok 1 - should say yes when users get the file
      ---
      duration_ms: 4.090361
      type: 'test'
      ...
    # Subtest: should say no when the file is a test, a CI check or outside the shipped folders
    ok 2 - should say no when the file is a test, a CI check or outside the shipped folders
      ---
      duration_ms: 0.266525
      type: 'test'
      ...
    1..2
ok 14 - isShipped
  ---
  duration_ms: 4.460473
  type: 'suite'
  ...
# Subtest: judge
    # Subtest: should find nothing when the version is above the base and no number is shared
    ok 1 - should find nothing when the version is above the base and no number is shared
      ---
      duration_ms: 0.281801
      type: 'test'
      ...
    # Subtest: should name the shipped files and the version to take when the version is not above the base
    ok 2 - should name the shipped files and the version to take when the version is not above the base
      ---
      duration_ms: 0.142551
      type: 'test'
      ...
    # Subtest: should count the manifest as a changed file when it changed and its version did not
    ok 3 - should count the manifest as a changed file when it changed and its version did not
      ---
      duration_ms: 0.070965
      type: 'test'
      ...
    # Subtest: should fail when the manifest is the only changed file and the version went down
    ok 4 - should fail when the manifest is the only changed file and the version went down
      ---
      duration_ms: 0.054589
      type: 'test'
      ...
    # Subtest: should say nothing on the version when no shipped file changed or one side has no version
    ok 5 - should say nothing on the version when no shipped file changed or one side has no version
      ---
      duration_ms: 0.212089
      type: 'test'
      ...
    # Subtest: should fail when a shipped file changed and the version is no longer x.y.z
    ok 6 - should fail when a shipped file changed and the version is no longer x.y.z
      ---
      duration_ms: 3.791674
      type: 'test'
      ...
    # Subtest: should name each shared number with its files when ADR files share one
    ok 7 - should name each shared number with its files when ADR files share one
      ---
      duration_ms: 0.248484
      type: 'test'
      ...
    # Subtest: should report the shared number and the version when both are wrong
    ok 8 - should report the shared number and the version when both are wrong
      ---
      duration_ms: 0.097589
      type: 'test'
      ...
    # Subtest: should give one version error at most, and only for a cause, when the input is random
    ok 9 - should give one version error at most, and only for a cause, when the input is random
      ---
      duration_ms: 1.432427
      type: 'test'
      ...
    1..9
ok 15 - judge
  ---
  duration_ms: 6.563627
  type: 'suite'
  ...
1..15
# tests 77
# suites 15
# pass 77
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8804.197455
```

## Given
<!-- verify: written by verify.mjs; sha256:8b843dd6a6e4e7ad -->
env: cloud (local shell)
run: node --test skills/definition-of-done/numbers.test.mjs skills/definition-of-done/claims.test.mjs skills/definition-of-done/numbers.cli.test.mjs
result: pass
commit: f9598b3a8ae13b76152c2c9f08b9bfe020d10c4b
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Given
shared: one run for Next, Version, Adr, Given, Offline, Gitlab
```
TAP version 13
# Subtest: claims on GitHub
    # Subtest: should list the default branch, each open request and the folder when all can be read
    ok 1 - should list the default branch, each open request and the folder when all can be read
      ---
      duration_ms: 235.702623
      type: 'test'
      ...
    # Subtest: should count only new ADR files when a request edits, removes or adds other files
    ok 2 - should count only new ADR files when a request edits, removes or adds other files
      ---
      duration_ms: 87.268711
      type: 'test'
      ...
    # Subtest: should read every page when there are over 100 requests or files
    ok 3 - should read every page when there are over 100 requests or files
      ---
      duration_ms: 99.364587
      type: 'test'
      ...
    # Subtest: should leave out the own request when its head is this commit or this branch
    ok 4 - should leave out the own request when its head is this commit or this branch
      ---
      duration_ms: 83.655083
      type: 'test'
      ...
    # Subtest: should see new work on the default branch when it was not fetched before
    ok 5 - should see new work on the default branch when it was not fetched before
      ---
      duration_ms: 197.254906
      type: 'test'
      ...
    # Subtest: should use the name of the default branch when it is not main
    ok 6 - should use the name of the default branch when it is not main
      ---
      duration_ms: 372.172013
      type: 'test'
      ...
    # Subtest: should read the same repo when the remote has an ssh address
    ok 7 - should read the same repo when the remote has an ssh address
      ---
      duration_ms: 114.922821
      type: 'test'
      ...
    # Subtest: should hold no version and miss nothing when the repo has no plugin manifest
    ok 8 - should hold no version and miss nothing when the repo has no plugin manifest
      ---
      duration_ms: 132.035538
      type: 'test'
      ...
    # Subtest: should leave out the own request when the branch pushes to another name or the repo was renamed
    ok 9 - should leave out the own request when the branch pushes to another name or the repo was renamed
      ---
      duration_ms: 245.221267
      type: 'test'
      ...
    # Subtest: should count the request of another person when this branch started from their branch
    ok 10 - should count the request of another person when this branch started from their branch
      ---
      duration_ms: 237.083846
      type: 'test'
      ...
    # Subtest: should see the numbers of all when .adr-dir ends with a slash
    ok 11 - should see the numbers of all when .adr-dir ends with a slash
      ---
      duration_ms: 76.150179
      type: 'test'
      ...
    # Subtest: should fetch with no question for a password when the remote wants one
    ok 12 - should fetch with no question for a password when the remote wants one
      ---
      duration_ms: 114.861328
      type: 'test'
      ...
    1..12
ok 1 - claims on GitHub
  ---
  duration_ms: 1997.304648
  type: 'suite'
  ...
# Subtest: claims when something cannot be read
    # Subtest: should keep the ADR numbers of a request and say so when its version cannot be read
    ok 1 - should keep the ADR numbers of a request and say so when its version cannot be read
      ---
      duration_ms: 389.758307
      type: 'test'
      ...
    # Subtest: should stop asking and say so when the host does not answer in time
    ok 2 - should stop asking and say so when the host does not answer in time
      ---
      duration_ms: 68.096216
      type: 'test'
      ...
    # Subtest: should keep the default branch and the folder and say so when the requests cannot be listed
    ok 3 - should keep the default branch and the folder and say so when the requests cannot be listed
      ---
      duration_ms: 461.350819
      type: 'test'
      ...
    # Subtest: should say so and keep the rest when the files of one request cannot be read
    ok 4 - should say
... [cut: the output was 20606 chars; the first and last 4000 are kept] ...
holders are random
      ---
      duration_ms: 11.972756
      type: 'test'
      ...
    1..5
ok 12 - pick
  ---
  duration_ms: 13.804193
  type: 'suite'
  ...
# Subtest: doubles
    # Subtest: should list each number with its files in order when files share a number
    ok 1 - should list each number with its files in order when files share a number
      ---
      duration_ms: 0.48104
      type: 'test'
      ...
    # Subtest: should list nothing when the numbers differ or a file has no 4-digit number
    ok 2 - should list nothing when the numbers differ or a file has no 4-digit number
      ---
      duration_ms: 0.124659
      type: 'test'
      ...
    # Subtest: should name every file of a shared number once when the names are random
    ok 3 - should name every file of a shared number once when the names are random
      ---
      duration_ms: 5.373391
      type: 'test'
      ...
    1..3
ok 13 - doubles
  ---
  duration_ms: 6.124306
  type: 'suite'
  ...
# Subtest: isShipped
    # Subtest: should say yes when users get the file
    ok 1 - should say yes when users get the file
      ---
      duration_ms: 4.090361
      type: 'test'
      ...
    # Subtest: should say no when the file is a test, a CI check or outside the shipped folders
    ok 2 - should say no when the file is a test, a CI check or outside the shipped folders
      ---
      duration_ms: 0.266525
      type: 'test'
      ...
    1..2
ok 14 - isShipped
  ---
  duration_ms: 4.460473
  type: 'suite'
  ...
# Subtest: judge
    # Subtest: should find nothing when the version is above the base and no number is shared
    ok 1 - should find nothing when the version is above the base and no number is shared
      ---
      duration_ms: 0.281801
      type: 'test'
      ...
    # Subtest: should name the shipped files and the version to take when the version is not above the base
    ok 2 - should name the shipped files and the version to take when the version is not above the base
      ---
      duration_ms: 0.142551
      type: 'test'
      ...
    # Subtest: should count the manifest as a changed file when it changed and its version did not
    ok 3 - should count the manifest as a changed file when it changed and its version did not
      ---
      duration_ms: 0.070965
      type: 'test'
      ...
    # Subtest: should fail when the manifest is the only changed file and the version went down
    ok 4 - should fail when the manifest is the only changed file and the version went down
      ---
      duration_ms: 0.054589
      type: 'test'
      ...
    # Subtest: should say nothing on the version when no shipped file changed or one side has no version
    ok 5 - should say nothing on the version when no shipped file changed or one side has no version
      ---
      duration_ms: 0.212089
      type: 'test'
      ...
    # Subtest: should fail when a shipped file changed and the version is no longer x.y.z
    ok 6 - should fail when a shipped file changed and the version is no longer x.y.z
      ---
      duration_ms: 3.791674
      type: 'test'
      ...
    # Subtest: should name each shared number with its files when ADR files share one
    ok 7 - should name each shared number with its files when ADR files share one
      ---
      duration_ms: 0.248484
      type: 'test'
      ...
    # Subtest: should report the shared number and the version when both are wrong
    ok 8 - should report the shared number and the version when both are wrong
      ---
      duration_ms: 0.097589
      type: 'test'
      ...
    # Subtest: should give one version error at most, and only for a cause, when the input is random
    ok 9 - should give one version error at most, and only for a cause, when the input is random
      ---
      duration_ms: 1.432427
      type: 'test'
      ...
    1..9
ok 15 - judge
  ---
  duration_ms: 6.563627
  type: 'suite'
  ...
1..15
# tests 77
# suites 15
# pass 77
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8804.197455
```

## Row
<!-- verify: written by verify.mjs; sha256:199758bf6ec16440 -->
env: cloud (local shell)
run: node --test skills/definition-of-done/index-row.test.mjs skills/definition-of-done/merge-touches.test.mjs skills/definition-of-done/numbers.cli.test.mjs
result: pass
commit: f9598b3a8ae13b76152c2c9f08b9bfe020d10c4b
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Row
shared: one run for Row, Merge
```
TAP version 13
# Subtest: dropRow
    # Subtest: should take out only the row of the file when the index has it
    ok 1 - should take out only the row of the file when the index has it
      ---
      duration_ms: 0.790769
      type: 'test'
      ...
    # Subtest: should give the same text when the file has no row or there is no index
    ok 2 - should give the same text when the file has no row or there is no index
      ---
      duration_ms: 0.181515
      type: 'test'
      ...
    1..2
ok 1 - dropRow
  ---
  duration_ms: 1.751749
  type: 'suite'
  ...
# Subtest: upsertRow
    # Subtest: should find the index when it starts on the first line
    ok 1 - should find the index when it starts on the first line
      ---
      duration_ms: 8.753074
      type: 'test'
      ...
    # Subtest: should add a new index when the markers are not a whole one
    ok 2 - should add a new index when the markers are not a whole one
      ---
      duration_ms: 0.39381
      type: 'test'
      ...
    # Subtest: should go below the row of other work when both have one number
    ok 3 - should go below the row of other work when both have one number
      ---
      duration_ms: 0.162973
      type: 'test'
      ...
    # Subtest: should keep Windows line ends when it adds a row
    ok 4 - should keep Windows line ends when it adds a row
      ---
      duration_ms: 0.140819
      type: 'test'
      ...
    # Subtest: should leave the cell empty when an entry has no touches
    ok 5 - should leave the cell empty when an entry has no touches
      ---
      duration_ms: 0.161925
      type: 'test'
      ...
    # Subtest: should insert the row in number order when the index does not have it
    ok 6 - should insert the row in number order when the index does not have it
      ---
      duration_ms: 0.35777
      type: 'test'
      ...
    # Subtest: should replace the row where it stands when the index has the file
    ok 7 - should replace the row where it stands when the index has the file
      ---
      duration_ms: 0.236327
      type: 'test'
      ...
    # Subtest: should keep stale, broken and odd rows as they are when another row is written
    ok 8 - should keep stale, broken and odd rows as they are when another row is written
      ---
      duration_ms: 0.280907
      type: 'test'
      ...
    # Subtest: should match the link of the row only when a name is part of other text
    ok 9 - should match the link of the row only when a name is part of other text
      ---
      duration_ms: 0.130507
      type: 'test'
      ...
    # Subtest: should make a new index when the README has none
    ok 10 - should make a new index when the README has none
      ---
      duration_ms: 0.193351
      type: 'test'
      ...
    # Subtest: should write a title as it is when it has a pipe or a replacement sign
    ok 11 - should write a title as it is when it has a pipe or a replacement sign
      ---
      duration_ms: 0.111352
      type: 'test'
      ...
    # Subtest: should keep the line ends when the README has CRLF
    ok 12 - should keep the line ends when the README has CRLF
      ---
      duration_ms: 0.096536
      type: 'test'
      ...
    # Subtest: should build the same index as a full write when random rows come in random order
    ok 13 - should build the same index as a full write when random rows come in random order
      ---
      duration_ms: 39.19986
      type: 'test'
      ...
    1..13
ok 2 - upsertRow
  ---
  duration_ms: 50.786439
  type: 'suite'
  ...
# Subtest: writeIndex with only
    # Subtest: should write only the row of the named ADR when other rows are stale or missing
    ok 1 - should write only the row of the named ADR when other rows are stale or missing
      ---
      duration_ms: 8.569123
      type: 'test'
      ...
    # Subtest: should change nothing when no ADR is named
    ok 2 - should change nothing when no ADR is named
      ---
      duration_ms: 8.925888
      type: 'test'
      ...
    #
... [cut: the output was 13586 chars; the first and last 4000 are kept] ...
.
    1..2
ok 7 - dod.mjs numbers when the pull requests cannot be read
  ---
  duration_ms: 725.283737
  type: 'suite'
  ...
# Subtest: dod.mjs adr
    # Subtest: should write the free number in the name, the title and the index when a pull request holds the next one
    ok 1 - should write the free number in the name, the title and the index when a pull request holds the next one
      ---
      duration_ms: 539.375405
      type: 'test'
      ...
    # Subtest: should take the number after the default branch and say so when gh fails
    ok 2 - should take the number after the default branch and say so when gh fails
      ---
      duration_ms: 368.955055
      type: 'test'
      ...
    # Subtest: should keep the number of the ADR when the same slug is written again
    ok 3 - should keep the number of the ADR when the same slug is written again
      ---
      duration_ms: 328.684547
      type: 'test'
      ...
    # Subtest: should keep the stale and the missing row of other ADRs when it writes and rewrites its own
    ok 4 - should keep the stale and the missing row of other ADRs when it writes and rewrites its own
      ---
      duration_ms: 296.435269
      type: 'test'
      ...
    1..4
ok 8 - dod.mjs adr
  ---
  duration_ms: 1533.817233
  type: 'suite'
  ...
# Subtest: dod.mjs adr --number
    # Subtest: should write the given number in the name, the title and the index when it is free
    ok 1 - should write the given number in the name, the title and the index when it is free
      ---
      duration_ms: 482.907322
      type: 'test'
      ...
    # Subtest: should name the holder and write nothing when the number is taken
    ok 2 - should name the holder and write nothing when the number is taken
      ---
      duration_ms: 954.565817
      type: 'test'
      ...
    # Subtest: should exit 2 and write nothing when the number is not a whole number above 0
    ok 3 - should exit 2 and write nothing when the number is not a whole number above 0
      ---
      duration_ms: 303.753814
      type: 'test'
      ...
    # Subtest: should take its own number and refuse another one when the slug has an ADR
    ok 4 - should take its own number and refuse another one when the slug has an ADR
      ---
      duration_ms: 484.549154
      type: 'test'
      ...
    # Subtest: should accept a number in a gap when nobody holds it
    ok 5 - should accept a number in a gap when nobody holds it
      ---
      duration_ms: 346.498951
      type: 'test'
      ...
    # Subtest: should name the file of a new slug by the number when adrTarget gets one
    ok 6 - should name the file of a new slug by the number when adrTarget gets one
      ---
      duration_ms: 3.198432
      type: 'test'
      ...
    1..6
ok 9 - dod.mjs adr --number
  ---
  duration_ms: 2575.842577
  type: 'suite'
  ...
# Subtest: DOD_FREE_NUMBERS_ENABLED
    # Subtest: should look only at the folder and start no network call when it is false
    ok 1 - should look only at the folder and start no network call when it is false
      ---
      duration_ms: 208.391857
      type: 'test'
      ...
    # Subtest: should let adr take a number of a pull request when it is false
    ok 2 - should let adr take a number of a pull request when it is false
      ---
      duration_ms: 165.074078
      type: 'test'
      ...
    # Subtest: should stop numbers and adr with the fix when the value is not true or false
    ok 3 - should stop numbers and adr with the fix when the value is not true or false
      ---
      duration_ms: 226.609635
      type: 'test'
      ...
    # Subtest: should ask the pull requests when it is true or empty
    ok 4 - should ask the pull requests when it is true or empty
      ---
      duration_ms: 587.310193
      type: 'test'
      ...
    1..4
ok 10 - DOD_FREE_NUMBERS_ENABLED
  ---
  duration_ms: 1187.702269
  type: 'suite'
  ...
1..10
# tests 51
# suites 10
# pass 51
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8605.484524
```

## Merge
<!-- verify: written by verify.mjs; sha256:b2649c5ea4bf0131 -->
env: cloud (local shell)
run: node --test skills/definition-of-done/index-row.test.mjs skills/definition-of-done/merge-touches.test.mjs skills/definition-of-done/numbers.cli.test.mjs
result: pass
commit: f9598b3a8ae13b76152c2c9f08b9bfe020d10c4b
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Merge
shared: one run for Row, Merge
```
TAP version 13
# Subtest: dropRow
    # Subtest: should take out only the row of the file when the index has it
    ok 1 - should take out only the row of the file when the index has it
      ---
      duration_ms: 0.790769
      type: 'test'
      ...
    # Subtest: should give the same text when the file has no row or there is no index
    ok 2 - should give the same text when the file has no row or there is no index
      ---
      duration_ms: 0.181515
      type: 'test'
      ...
    1..2
ok 1 - dropRow
  ---
  duration_ms: 1.751749
  type: 'suite'
  ...
# Subtest: upsertRow
    # Subtest: should find the index when it starts on the first line
    ok 1 - should find the index when it starts on the first line
      ---
      duration_ms: 8.753074
      type: 'test'
      ...
    # Subtest: should add a new index when the markers are not a whole one
    ok 2 - should add a new index when the markers are not a whole one
      ---
      duration_ms: 0.39381
      type: 'test'
      ...
    # Subtest: should go below the row of other work when both have one number
    ok 3 - should go below the row of other work when both have one number
      ---
      duration_ms: 0.162973
      type: 'test'
      ...
    # Subtest: should keep Windows line ends when it adds a row
    ok 4 - should keep Windows line ends when it adds a row
      ---
      duration_ms: 0.140819
      type: 'test'
      ...
    # Subtest: should leave the cell empty when an entry has no touches
    ok 5 - should leave the cell empty when an entry has no touches
      ---
      duration_ms: 0.161925
      type: 'test'
      ...
    # Subtest: should insert the row in number order when the index does not have it
    ok 6 - should insert the row in number order when the index does not have it
      ---
      duration_ms: 0.35777
      type: 'test'
      ...
    # Subtest: should replace the row where it stands when the index has the file
    ok 7 - should replace the row where it stands when the index has the file
      ---
      duration_ms: 0.236327
      type: 'test'
      ...
    # Subtest: should keep stale, broken and odd rows as they are when another row is written
    ok 8 - should keep stale, broken and odd rows as they are when another row is written
      ---
      duration_ms: 0.280907
      type: 'test'
      ...
    # Subtest: should match the link of the row only when a name is part of other text
    ok 9 - should match the link of the row only when a name is part of other text
      ---
      duration_ms: 0.130507
      type: 'test'
      ...
    # Subtest: should make a new index when the README has none
    ok 10 - should make a new index when the README has none
      ---
      duration_ms: 0.193351
      type: 'test'
      ...
    # Subtest: should write a title as it is when it has a pipe or a replacement sign
    ok 11 - should write a title as it is when it has a pipe or a replacement sign
      ---
      duration_ms: 0.111352
      type: 'test'
      ...
    # Subtest: should keep the line ends when the README has CRLF
    ok 12 - should keep the line ends when the README has CRLF
      ---
      duration_ms: 0.096536
      type: 'test'
      ...
    # Subtest: should build the same index as a full write when random rows come in random order
    ok 13 - should build the same index as a full write when random rows come in random order
      ---
      duration_ms: 39.19986
      type: 'test'
      ...
    1..13
ok 2 - upsertRow
  ---
  duration_ms: 50.786439
  type: 'suite'
  ...
# Subtest: writeIndex with only
    # Subtest: should write only the row of the named ADR when other rows are stale or missing
    ok 1 - should write only the row of the named ADR when other rows are stale or missing
      ---
      duration_ms: 8.569123
      type: 'test'
      ...
    # Subtest: should change nothing when no ADR is named
    ok 2 - should change nothing when no ADR is named
      ---
      duration_ms: 8.925888
      type: 'test'
      ...
    #
... [cut: the output was 13586 chars; the first and last 4000 are kept] ...
.
    1..2
ok 7 - dod.mjs numbers when the pull requests cannot be read
  ---
  duration_ms: 725.283737
  type: 'suite'
  ...
# Subtest: dod.mjs adr
    # Subtest: should write the free number in the name, the title and the index when a pull request holds the next one
    ok 1 - should write the free number in the name, the title and the index when a pull request holds the next one
      ---
      duration_ms: 539.375405
      type: 'test'
      ...
    # Subtest: should take the number after the default branch and say so when gh fails
    ok 2 - should take the number after the default branch and say so when gh fails
      ---
      duration_ms: 368.955055
      type: 'test'
      ...
    # Subtest: should keep the number of the ADR when the same slug is written again
    ok 3 - should keep the number of the ADR when the same slug is written again
      ---
      duration_ms: 328.684547
      type: 'test'
      ...
    # Subtest: should keep the stale and the missing row of other ADRs when it writes and rewrites its own
    ok 4 - should keep the stale and the missing row of other ADRs when it writes and rewrites its own
      ---
      duration_ms: 296.435269
      type: 'test'
      ...
    1..4
ok 8 - dod.mjs adr
  ---
  duration_ms: 1533.817233
  type: 'suite'
  ...
# Subtest: dod.mjs adr --number
    # Subtest: should write the given number in the name, the title and the index when it is free
    ok 1 - should write the given number in the name, the title and the index when it is free
      ---
      duration_ms: 482.907322
      type: 'test'
      ...
    # Subtest: should name the holder and write nothing when the number is taken
    ok 2 - should name the holder and write nothing when the number is taken
      ---
      duration_ms: 954.565817
      type: 'test'
      ...
    # Subtest: should exit 2 and write nothing when the number is not a whole number above 0
    ok 3 - should exit 2 and write nothing when the number is not a whole number above 0
      ---
      duration_ms: 303.753814
      type: 'test'
      ...
    # Subtest: should take its own number and refuse another one when the slug has an ADR
    ok 4 - should take its own number and refuse another one when the slug has an ADR
      ---
      duration_ms: 484.549154
      type: 'test'
      ...
    # Subtest: should accept a number in a gap when nobody holds it
    ok 5 - should accept a number in a gap when nobody holds it
      ---
      duration_ms: 346.498951
      type: 'test'
      ...
    # Subtest: should name the file of a new slug by the number when adrTarget gets one
    ok 6 - should name the file of a new slug by the number when adrTarget gets one
      ---
      duration_ms: 3.198432
      type: 'test'
      ...
    1..6
ok 9 - dod.mjs adr --number
  ---
  duration_ms: 2575.842577
  type: 'suite'
  ...
# Subtest: DOD_FREE_NUMBERS_ENABLED
    # Subtest: should look only at the folder and start no network call when it is false
    ok 1 - should look only at the folder and start no network call when it is false
      ---
      duration_ms: 208.391857
      type: 'test'
      ...
    # Subtest: should let adr take a number of a pull request when it is false
    ok 2 - should let adr take a number of a pull request when it is false
      ---
      duration_ms: 165.074078
      type: 'test'
      ...
    # Subtest: should stop numbers and adr with the fix when the value is not true or false
    ok 3 - should stop numbers and adr with the fix when the value is not true or false
      ---
      duration_ms: 226.609635
      type: 'test'
      ...
    # Subtest: should ask the pull requests when it is true or empty
    ok 4 - should ask the pull requests when it is true or empty
      ---
      duration_ms: 587.310193
      type: 'test'
      ...
    1..4
ok 10 - DOD_FREE_NUMBERS_ENABLED
  ---
  duration_ms: 1187.702269
  type: 'suite'
  ...
1..10
# tests 51
# suites 10
# pass 51
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8605.484524
```

## Renumber
<!-- verify: written by verify.mjs; sha256:e86c21bd859f6f84 -->
env: cloud (local shell)
run: node --test skills/definition-of-done/renumber.test.mjs skills/definition-of-done/renumber-conflict.test.mjs
result: pass
commit: f9598b3a8ae13b76152c2c9f08b9bfe020d10c4b
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Renumber
shared: one run for Renumber, Raise, Conflict
```
TAP version 13
# Subtest: a merge of main stopped on the index and the manifest
    # Subtest: should resolve and stage both files when the branch changed only its row and the version
    ok 1 - should resolve and stage both files when the branch changed only its row and the version
      ---
      duration_ms: 315.885626
      type: 'test'
      ...
    # Subtest: should raise the version and resolve the index when both sides took the same version and the manifest merged clean
    ok 2 - should raise the version and resolve the index when both sides took the same version and the manifest merged clean
      ---
      duration_ms: 207.446395
      type: 'test'
      ...
    # Subtest: should resolve the index and keep the number when the ADR of the branch already has a free one
    ok 3 - should resolve the index and keep the number when the ADR of the branch already has a free one
      ---
      duration_ms: 255.491695
      type: 'test'
      ...
    # Subtest: should resolve the manifest when the branch has no ADR
    ok 4 - should resolve the manifest when the branch has no ADR
      ---
      duration_ms: 248.077359
      type: 'test'
      ...
    1..4
ok 1 - a merge of main stopped on the index and the manifest
  ---
  duration_ms: 1028.390053
  type: 'suite'
  ...
# Subtest: a merge of main stopped on the version alone
    # Subtest: should keep the version of the branch when it is free
    ok 1 - should keep the version of the branch when it is free
      ---
      duration_ms: 210.992546
      type: 'test'
      ...
    # Subtest: should step above the merged side when the claims do not know its version
    ok 2 - should step above the merged side when the claims do not know its version
      ---
      duration_ms: 171.384687
      type: 'test'
      ...
    1..2
ok 2 - a merge of main stopped on the version alone
  ---
  duration_ms: 382.579885
  type: 'suite'
  ...
# Subtest: a merge of main stopped on more than the row and the version
    # Subtest: should leave both files in conflict when one side has no version or there is no common text
    ok 1 - should leave both files in conflict when one side has no version or there is no common text
      ---
      duration_ms: 341.08607
      type: 'test'
      ...
    # Subtest: should leave the file as it is and name it when a file of other work is in conflict
    ok 2 - should leave the file as it is and name it when a file of other work is in conflict
      ---
      duration_ms: 244.416063
      type: 'test'
      ...
    # Subtest: should leave the index in conflict and name it when the branch also changed another row
    ok 3 - should leave the index in conflict and name it when the branch also changed another row
      ---
      duration_ms: 157.613309
      type: 'test'
      ...
    # Subtest: should leave the manifest in conflict and name it when the branch also changed the description
    ok 4 - should leave the manifest in conflict and name it when the branch also changed the description
      ---
      duration_ms: 187.620412
      type: 'test'
      ...
    1..4
ok 3 - a merge of main stopped on more than the row and the version
  ---
  duration_ms: 931.51341
  type: 'suite'
  ...
# Subtest: what a stopped merge must not change
    # Subtest: should leave each line that the merged side or the base has when the merge stopped
    ok 1 - should leave each line that the merged side or the base has when the merge stopped
      ---
      duration_ms: 203.014377
      type: 'test'
      ...
    # Subtest: should leave the lines and the ADR of main when the merged branch is not main
    ok 2 - should leave the lines and the ADR of main when the merged branch is not main
      ---
      duration_ms: 235.596697
      type: 'test'
      ...
    # Subtest: should leave a file in conflict byte for byte when a line of the base in it names the number
    ok 3 - should leave a file in conflict byte for byte when a line of the base in it names the number
      ---
      dur
... [cut: the output was 15443 chars; the first and last 4000 are kept] ...
   type: 'test'
      ...
    # Subtest: should follow the file name when it has letters outside ASCII
    ok 10 - should follow the file name when it has letters outside ASCII
      ---
      duration_ms: 110.502561
      type: 'test'
      ...
    # Subtest: should keep the saved questions, answers and quotes of the ADR when they name the number
    ok 11 - should keep the saved questions, answers and quotes of the ADR when they name the number
      ---
      duration_ms: 120.31544
      type: 'test'
      ...
    1..11
ok 8 - only the lines of the branch change
  ---
  duration_ms: 1477.563356
  type: 'suite'
  ...
# Subtest: another pull request took the plugin version of the branch
    # Subtest: should take the same kind of step above main when main has the version of the branch
    ok 1 - should take the same kind of step above main when main has the version of the branch
      ---
      duration_ms: 239.887412
      type: 'test'
      ...
    # Subtest: should give no text when only a part inside the manifest has a version
    ok 2 - should give no text when only a part inside the manifest has a version
      ---
      duration_ms: 0.196327
      type: 'test'
      ...
    # Subtest: should keep the kind of step when the branch has not committed its version
    ok 3 - should keep the kind of step when the branch has not committed its version
      ---
      duration_ms: 56.576359
      type: 'test'
      ...
    # Subtest: should keep the kind of step of the branch when a finished merge took the version of main
    ok 4 - should keep the kind of step of the branch when a finished merge took the version of main
      ---
      duration_ms: 146.673954
      type: 'test'
      ...
    # Subtest: should step above the highest held version when an open pull request has a higher one
    ok 5 - should step above the highest held version when an open pull request has a higher one
      ---
      duration_ms: 95.083683
      type: 'test'
      ...
    # Subtest: should keep the version when it is above each held one as numbers
    ok 6 - should keep the version when it is above each held one as numbers
      ---
      duration_ms: 77.596801
      type: 'test'
      ...
    # Subtest: should take a patch step above main when the branch changed a shipped file and raised no version
    ok 7 - should take a patch step above main when the branch changed a shipped file and raised no version
      ---
      duration_ms: 185.77538
      type: 'test'
      ...
    # Subtest: should leave the version alone when the branch changed no shipped file and raised no version
    ok 8 - should leave the version alone when the branch changed no shipped file and raised no version
      ---
      duration_ms: 103.858172
      type: 'test'
      ...
    # Subtest: should change only the version of the plugin when a part before it has the same one
    ok 9 - should change only the version of the plugin when a part before it has the same one
      ---
      duration_ms: 105.868889
      type: 'test'
      ...
    # Subtest: should still move the ADR when the repo has no plugin manifest
    ok 10 - should still move the ADR when the repo has no plugin manifest
      ---
      duration_ms: 147.612708
      type: 'test'
      ...
    # Subtest: should keep the new mention in the manifest when the same run raises the version
    ok 11 - should keep the new mention in the manifest when the same run raises the version
      ---
      duration_ms: 169.600565
      type: 'test'
      ...
    # Subtest: should move the ADR and raise the version in one run when both are taken
    ok 12 - should move the ADR and raise the version in one run when both are taken
      ---
      duration_ms: 131.666756
      type: 'test'
      ...
    1..12
ok 9 - another pull request took the plugin version of the branch
  ---
  duration_ms: 1461.093317
  type: 'suite'
  ...
1..9
# tests 54
# suites 9
# pass 54
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 5495.402051
```

## Raise
<!-- verify: written by verify.mjs; sha256:5285ce9b996684b4 -->
env: cloud (local shell)
run: node --test skills/definition-of-done/renumber.test.mjs skills/definition-of-done/renumber-conflict.test.mjs
result: pass
commit: f9598b3a8ae13b76152c2c9f08b9bfe020d10c4b
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Raise
shared: one run for Renumber, Raise, Conflict
```
TAP version 13
# Subtest: a merge of main stopped on the index and the manifest
    # Subtest: should resolve and stage both files when the branch changed only its row and the version
    ok 1 - should resolve and stage both files when the branch changed only its row and the version
      ---
      duration_ms: 315.885626
      type: 'test'
      ...
    # Subtest: should raise the version and resolve the index when both sides took the same version and the manifest merged clean
    ok 2 - should raise the version and resolve the index when both sides took the same version and the manifest merged clean
      ---
      duration_ms: 207.446395
      type: 'test'
      ...
    # Subtest: should resolve the index and keep the number when the ADR of the branch already has a free one
    ok 3 - should resolve the index and keep the number when the ADR of the branch already has a free one
      ---
      duration_ms: 255.491695
      type: 'test'
      ...
    # Subtest: should resolve the manifest when the branch has no ADR
    ok 4 - should resolve the manifest when the branch has no ADR
      ---
      duration_ms: 248.077359
      type: 'test'
      ...
    1..4
ok 1 - a merge of main stopped on the index and the manifest
  ---
  duration_ms: 1028.390053
  type: 'suite'
  ...
# Subtest: a merge of main stopped on the version alone
    # Subtest: should keep the version of the branch when it is free
    ok 1 - should keep the version of the branch when it is free
      ---
      duration_ms: 210.992546
      type: 'test'
      ...
    # Subtest: should step above the merged side when the claims do not know its version
    ok 2 - should step above the merged side when the claims do not know its version
      ---
      duration_ms: 171.384687
      type: 'test'
      ...
    1..2
ok 2 - a merge of main stopped on the version alone
  ---
  duration_ms: 382.579885
  type: 'suite'
  ...
# Subtest: a merge of main stopped on more than the row and the version
    # Subtest: should leave both files in conflict when one side has no version or there is no common text
    ok 1 - should leave both files in conflict when one side has no version or there is no common text
      ---
      duration_ms: 341.08607
      type: 'test'
      ...
    # Subtest: should leave the file as it is and name it when a file of other work is in conflict
    ok 2 - should leave the file as it is and name it when a file of other work is in conflict
      ---
      duration_ms: 244.416063
      type: 'test'
      ...
    # Subtest: should leave the index in conflict and name it when the branch also changed another row
    ok 3 - should leave the index in conflict and name it when the branch also changed another row
      ---
      duration_ms: 157.613309
      type: 'test'
      ...
    # Subtest: should leave the manifest in conflict and name it when the branch also changed the description
    ok 4 - should leave the manifest in conflict and name it when the branch also changed the description
      ---
      duration_ms: 187.620412
      type: 'test'
      ...
    1..4
ok 3 - a merge of main stopped on more than the row and the version
  ---
  duration_ms: 931.51341
  type: 'suite'
  ...
# Subtest: what a stopped merge must not change
    # Subtest: should leave each line that the merged side or the base has when the merge stopped
    ok 1 - should leave each line that the merged side or the base has when the merge stopped
      ---
      duration_ms: 203.014377
      type: 'test'
      ...
    # Subtest: should leave the lines and the ADR of main when the merged branch is not main
    ok 2 - should leave the lines and the ADR of main when the merged branch is not main
      ---
      duration_ms: 235.596697
      type: 'test'
      ...
    # Subtest: should leave a file in conflict byte for byte when a line of the base in it names the number
    ok 3 - should leave a file in conflict byte for byte when a line of the base in it names the number
      ---
      dur
... [cut: the output was 15443 chars; the first and last 4000 are kept] ...
   type: 'test'
      ...
    # Subtest: should follow the file name when it has letters outside ASCII
    ok 10 - should follow the file name when it has letters outside ASCII
      ---
      duration_ms: 110.502561
      type: 'test'
      ...
    # Subtest: should keep the saved questions, answers and quotes of the ADR when they name the number
    ok 11 - should keep the saved questions, answers and quotes of the ADR when they name the number
      ---
      duration_ms: 120.31544
      type: 'test'
      ...
    1..11
ok 8 - only the lines of the branch change
  ---
  duration_ms: 1477.563356
  type: 'suite'
  ...
# Subtest: another pull request took the plugin version of the branch
    # Subtest: should take the same kind of step above main when main has the version of the branch
    ok 1 - should take the same kind of step above main when main has the version of the branch
      ---
      duration_ms: 239.887412
      type: 'test'
      ...
    # Subtest: should give no text when only a part inside the manifest has a version
    ok 2 - should give no text when only a part inside the manifest has a version
      ---
      duration_ms: 0.196327
      type: 'test'
      ...
    # Subtest: should keep the kind of step when the branch has not committed its version
    ok 3 - should keep the kind of step when the branch has not committed its version
      ---
      duration_ms: 56.576359
      type: 'test'
      ...
    # Subtest: should keep the kind of step of the branch when a finished merge took the version of main
    ok 4 - should keep the kind of step of the branch when a finished merge took the version of main
      ---
      duration_ms: 146.673954
      type: 'test'
      ...
    # Subtest: should step above the highest held version when an open pull request has a higher one
    ok 5 - should step above the highest held version when an open pull request has a higher one
      ---
      duration_ms: 95.083683
      type: 'test'
      ...
    # Subtest: should keep the version when it is above each held one as numbers
    ok 6 - should keep the version when it is above each held one as numbers
      ---
      duration_ms: 77.596801
      type: 'test'
      ...
    # Subtest: should take a patch step above main when the branch changed a shipped file and raised no version
    ok 7 - should take a patch step above main when the branch changed a shipped file and raised no version
      ---
      duration_ms: 185.77538
      type: 'test'
      ...
    # Subtest: should leave the version alone when the branch changed no shipped file and raised no version
    ok 8 - should leave the version alone when the branch changed no shipped file and raised no version
      ---
      duration_ms: 103.858172
      type: 'test'
      ...
    # Subtest: should change only the version of the plugin when a part before it has the same one
    ok 9 - should change only the version of the plugin when a part before it has the same one
      ---
      duration_ms: 105.868889
      type: 'test'
      ...
    # Subtest: should still move the ADR when the repo has no plugin manifest
    ok 10 - should still move the ADR when the repo has no plugin manifest
      ---
      duration_ms: 147.612708
      type: 'test'
      ...
    # Subtest: should keep the new mention in the manifest when the same run raises the version
    ok 11 - should keep the new mention in the manifest when the same run raises the version
      ---
      duration_ms: 169.600565
      type: 'test'
      ...
    # Subtest: should move the ADR and raise the version in one run when both are taken
    ok 12 - should move the ADR and raise the version in one run when both are taken
      ---
      duration_ms: 131.666756
      type: 'test'
      ...
    1..12
ok 9 - another pull request took the plugin version of the branch
  ---
  duration_ms: 1461.093317
  type: 'suite'
  ...
1..9
# tests 54
# suites 9
# pass 54
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 5495.402051
```

## Conflict
<!-- verify: written by verify.mjs; sha256:7c42121582ac815a -->
env: cloud (local shell)
run: node --test skills/definition-of-done/renumber.test.mjs skills/definition-of-done/renumber-conflict.test.mjs
result: pass
commit: f9598b3a8ae13b76152c2c9f08b9bfe020d10c4b
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Conflict
shared: one run for Renumber, Raise, Conflict
```
TAP version 13
# Subtest: a merge of main stopped on the index and the manifest
    # Subtest: should resolve and stage both files when the branch changed only its row and the version
    ok 1 - should resolve and stage both files when the branch changed only its row and the version
      ---
      duration_ms: 315.885626
      type: 'test'
      ...
    # Subtest: should raise the version and resolve the index when both sides took the same version and the manifest merged clean
    ok 2 - should raise the version and resolve the index when both sides took the same version and the manifest merged clean
      ---
      duration_ms: 207.446395
      type: 'test'
      ...
    # Subtest: should resolve the index and keep the number when the ADR of the branch already has a free one
    ok 3 - should resolve the index and keep the number when the ADR of the branch already has a free one
      ---
      duration_ms: 255.491695
      type: 'test'
      ...
    # Subtest: should resolve the manifest when the branch has no ADR
    ok 4 - should resolve the manifest when the branch has no ADR
      ---
      duration_ms: 248.077359
      type: 'test'
      ...
    1..4
ok 1 - a merge of main stopped on the index and the manifest
  ---
  duration_ms: 1028.390053
  type: 'suite'
  ...
# Subtest: a merge of main stopped on the version alone
    # Subtest: should keep the version of the branch when it is free
    ok 1 - should keep the version of the branch when it is free
      ---
      duration_ms: 210.992546
      type: 'test'
      ...
    # Subtest: should step above the merged side when the claims do not know its version
    ok 2 - should step above the merged side when the claims do not know its version
      ---
      duration_ms: 171.384687
      type: 'test'
      ...
    1..2
ok 2 - a merge of main stopped on the version alone
  ---
  duration_ms: 382.579885
  type: 'suite'
  ...
# Subtest: a merge of main stopped on more than the row and the version
    # Subtest: should leave both files in conflict when one side has no version or there is no common text
    ok 1 - should leave both files in conflict when one side has no version or there is no common text
      ---
      duration_ms: 341.08607
      type: 'test'
      ...
    # Subtest: should leave the file as it is and name it when a file of other work is in conflict
    ok 2 - should leave the file as it is and name it when a file of other work is in conflict
      ---
      duration_ms: 244.416063
      type: 'test'
      ...
    # Subtest: should leave the index in conflict and name it when the branch also changed another row
    ok 3 - should leave the index in conflict and name it when the branch also changed another row
      ---
      duration_ms: 157.613309
      type: 'test'
      ...
    # Subtest: should leave the manifest in conflict and name it when the branch also changed the description
    ok 4 - should leave the manifest in conflict and name it when the branch also changed the description
      ---
      duration_ms: 187.620412
      type: 'test'
      ...
    1..4
ok 3 - a merge of main stopped on more than the row and the version
  ---
  duration_ms: 931.51341
  type: 'suite'
  ...
# Subtest: what a stopped merge must not change
    # Subtest: should leave each line that the merged side or the base has when the merge stopped
    ok 1 - should leave each line that the merged side or the base has when the merge stopped
      ---
      duration_ms: 203.014377
      type: 'test'
      ...
    # Subtest: should leave the lines and the ADR of main when the merged branch is not main
    ok 2 - should leave the lines and the ADR of main when the merged branch is not main
      ---
      duration_ms: 235.596697
      type: 'test'
      ...
    # Subtest: should leave a file in conflict byte for byte when a line of the base in it names the number
    ok 3 - should leave a file in conflict byte for byte when a line of the base in it names the number
      ---
      dur
... [cut: the output was 15443 chars; the first and last 4000 are kept] ...
   type: 'test'
      ...
    # Subtest: should follow the file name when it has letters outside ASCII
    ok 10 - should follow the file name when it has letters outside ASCII
      ---
      duration_ms: 110.502561
      type: 'test'
      ...
    # Subtest: should keep the saved questions, answers and quotes of the ADR when they name the number
    ok 11 - should keep the saved questions, answers and quotes of the ADR when they name the number
      ---
      duration_ms: 120.31544
      type: 'test'
      ...
    1..11
ok 8 - only the lines of the branch change
  ---
  duration_ms: 1477.563356
  type: 'suite'
  ...
# Subtest: another pull request took the plugin version of the branch
    # Subtest: should take the same kind of step above main when main has the version of the branch
    ok 1 - should take the same kind of step above main when main has the version of the branch
      ---
      duration_ms: 239.887412
      type: 'test'
      ...
    # Subtest: should give no text when only a part inside the manifest has a version
    ok 2 - should give no text when only a part inside the manifest has a version
      ---
      duration_ms: 0.196327
      type: 'test'
      ...
    # Subtest: should keep the kind of step when the branch has not committed its version
    ok 3 - should keep the kind of step when the branch has not committed its version
      ---
      duration_ms: 56.576359
      type: 'test'
      ...
    # Subtest: should keep the kind of step of the branch when a finished merge took the version of main
    ok 4 - should keep the kind of step of the branch when a finished merge took the version of main
      ---
      duration_ms: 146.673954
      type: 'test'
      ...
    # Subtest: should step above the highest held version when an open pull request has a higher one
    ok 5 - should step above the highest held version when an open pull request has a higher one
      ---
      duration_ms: 95.083683
      type: 'test'
      ...
    # Subtest: should keep the version when it is above each held one as numbers
    ok 6 - should keep the version when it is above each held one as numbers
      ---
      duration_ms: 77.596801
      type: 'test'
      ...
    # Subtest: should take a patch step above main when the branch changed a shipped file and raised no version
    ok 7 - should take a patch step above main when the branch changed a shipped file and raised no version
      ---
      duration_ms: 185.77538
      type: 'test'
      ...
    # Subtest: should leave the version alone when the branch changed no shipped file and raised no version
    ok 8 - should leave the version alone when the branch changed no shipped file and raised no version
      ---
      duration_ms: 103.858172
      type: 'test'
      ...
    # Subtest: should change only the version of the plugin when a part before it has the same one
    ok 9 - should change only the version of the plugin when a part before it has the same one
      ---
      duration_ms: 105.868889
      type: 'test'
      ...
    # Subtest: should still move the ADR when the repo has no plugin manifest
    ok 10 - should still move the ADR when the repo has no plugin manifest
      ---
      duration_ms: 147.612708
      type: 'test'
      ...
    # Subtest: should keep the new mention in the manifest when the same run raises the version
    ok 11 - should keep the new mention in the manifest when the same run raises the version
      ---
      duration_ms: 169.600565
      type: 'test'
      ...
    # Subtest: should move the ADR and raise the version in one run when both are taken
    ok 12 - should move the ADR and raise the version in one run when both are taken
      ---
      duration_ms: 131.666756
      type: 'test'
      ...
    1..12
ok 9 - another pull request took the plugin version of the branch
  ---
  duration_ms: 1461.093317
  type: 'suite'
  ...
1..9
# tests 54
# suites 9
# pass 54
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 5495.402051
```

## Double
<!-- verify: written by verify.mjs; sha256:502e35879c283598 -->
env: cloud (local shell)
run: node --test rules/checks/numbers.test.mjs
result: pass
commit: f9598b3a8ae13b76152c2c9f08b9bfe020d10c4b
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Double
shared: one run for Double, Red
```
TAP version 13
# Subtest: two files of the ADR folder have one number
    # Subtest: should fail and name both files when a branch adds a number that is there
    ok 1 - should fail and name both files when a branch adds a number that is there
      ---
      duration_ms: 149.818164
      type: 'test'
      ...
    # Subtest: should pass when each ADR has its own number
    ok 2 - should pass when each ADR has its own number
      ---
      duration_ms: 106.30781
      type: 'test'
      ...
    # Subtest: should give one error for each number in rising order when two numbers are used more than once
    ok 3 - should give one error for each number in rising order when two numbers are used more than once
      ---
      duration_ms: 127.406405
      type: 'test'
      ...
    # Subtest: should pass when the other files of the folder have no four digit number
    ok 4 - should pass when the other files of the folder have no four digit number
      ---
      duration_ms: 109.208003
      type: 'test'
      ...
    # Subtest: should read the folder that .adr-dir names when the repo has one
    ok 5 - should read the folder that .adr-dir names when the repo has one
      ---
      duration_ms: 119.687802
      type: 'test'
      ...
    # Subtest: should fail when the doubled number is already on the default branch
    ok 6 - should fail when the doubled number is already on the default branch
      ---
      duration_ms: 128.457899
      type: 'test'
      ...
    1..6
ok 1 - two files of the ADR folder have one number
  ---
  duration_ms: 742.952035
  type: 'suite'
  ...
# Subtest: a branch changes a shipped file
    # Subtest: should fail with the version to take when the version is the one of the default branch
    ok 1 - should fail with the version to take when the version is the one of the default branch
      ---
      duration_ms: 104.315931
      type: 'test'
      ...
    # Subtest: should name one file and count the others when the branch changes a file of each shipped folder
    ok 2 - should name one file and count the others when the branch changes a file of each shipped folder
      ---
      duration_ms: 109.454142
      type: 'test'
      ...
    # Subtest: should pass when the version goes up, also from one digit to two
    ok 3 - should pass when the version goes up, also from one digit to two
      ---
      duration_ms: 231.689884
      type: 'test'
      ...
    # Subtest: should compare with the tip of the default branch when it took the version after the fork
    ok 4 - should compare with the tip of the default branch when it took the version after the fork
      ---
      duration_ms: 137.791733
      type: 'test'
      ...
    # Subtest: should fail when the branch changes only the description in the manifest
    ok 5 - should fail when the branch changes only the description in the manifest
      ---
      duration_ms: 101.07396
      type: 'test'
      ...
    # Subtest: should fail when the version goes down
    ok 6 - should fail when the version goes down
      ---
      duration_ms: 93.344854
      type: 'test'
      ...
    # Subtest: should fail when the version of the branch is missing or not x.y.z
    ok 7 - should fail when the version of the branch is missing or not x.y.z
      ---
      duration_ms: 208.927508
      type: 'test'
      ...
    # Subtest: should print one line for each error when a file name holds a line break
    ok 8 - should print one line for each error when a file name holds a line break
      ---
      duration_ms: 109.014666
      type: 'test'
      ...
    # Subtest: should give both errors when a number is doubled too
    ok 9 - should give both errors when a number is doubled too
      ---
      duration_ms: 97.038088
      type: 'test'
      ...
    # Subtest: should exit 2 and say why when an argument is unknown, has no value or names a base that is not there
    ok 10 - should exit 2 and say why when an argument is unknown, has no value or names a base that is not there
      ---
      duration_ms: 218.57279
      type: 'test'
      ...
    # Subtest: should run in one CI job against the base of the pull request when the test workflow runs
    ok 11 - should run in one CI job against the base of the pull request when the test workflow runs
      ---
      duration_ms: 0.542486
      type: 'test'
      ...
    1..11
ok 2 - a branch changes a shipped file
  ---
  duration_ms: 1412.585406
  type: 'suite'
  ...
# Subtest: a branch changes nothing that users get
    # Subtest: should pass when a pull request has only docs, tests, CI tools and exam files
    ok 1 - should pass when a pull request has only docs, tests, CI tools and exam files
      ---
      duration_ms: 94.576847
      type: 'test'
      ...
    # Subtest: should name only the shipped file when the pull request also changes one
    ok 2 - should name only the shipped file when the pull request also changes one
      ---
      duration_ms: 92.345243
      type: 'test'
      ...
    # Subtest: should pass when the commit is the tip of the default branch
    ok 3 - should pass when the commit is the tip of the default branch
      ---
      duration_ms: 147.577887
      type: 'test'
      ...
    # Subtest: should pass when a docs branch is behind a default branch with a higher version
    ok 4 - should pass when a docs branch is behind a default branch with a higher version
      ---
      duration_ms: 111.415012
      type: 'test'
      ...
    # Subtest: should pass when only the default branch changed a shipped file after the fork
    ok 5 - should pass when only the default branch changed a shipped file after the fork
      ---
      duration_ms: 131.084945
      type: 'test'
      ...
    # Subtest: should report only the commit that raised no version when each commit of a history is checked
    ok 6 - should report only the commit that raised no version when each commit of a history is checked
      ---
      duration_ms: 419.970371
      type: 'test'
      ...
    # Subtest: should pass when a side has no plugin manifest
    ok 7 - should pass when a side has no plugin manifest
      ---
      duration_ms: 226.75006
      type: 'test'
      ...
    # Subtest: should give the same answer when the root is a linked folder
    ok 8 - should give the same answer when the root is a linked folder
      ---
      duration_ms: 100.021235
      type: 'test'
      ...
    1..8
ok 3 - a branch changes nothing that users get
  ---
  duration_ms: 1324.264965
  type: 'suite'
  ...
1..3
# tests 25
# suites 3
# pass 25
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 4011.49613
```

## Red
<!-- verify: written by verify.mjs; sha256:5716707d3c4d1945 -->
env: cloud (local shell)
run: node --test rules/checks/numbers.test.mjs
result: pass
commit: f9598b3a8ae13b76152c2c9f08b9bfe020d10c4b
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Red
shared: one run for Double, Red
```
TAP version 13
# Subtest: two files of the ADR folder have one number
    # Subtest: should fail and name both files when a branch adds a number that is there
    ok 1 - should fail and name both files when a branch adds a number that is there
      ---
      duration_ms: 149.818164
      type: 'test'
      ...
    # Subtest: should pass when each ADR has its own number
    ok 2 - should pass when each ADR has its own number
      ---
      duration_ms: 106.30781
      type: 'test'
      ...
    # Subtest: should give one error for each number in rising order when two numbers are used more than once
    ok 3 - should give one error for each number in rising order when two numbers are used more than once
      ---
      duration_ms: 127.406405
      type: 'test'
      ...
    # Subtest: should pass when the other files of the folder have no four digit number
    ok 4 - should pass when the other files of the folder have no four digit number
      ---
      duration_ms: 109.208003
      type: 'test'
      ...
    # Subtest: should read the folder that .adr-dir names when the repo has one
    ok 5 - should read the folder that .adr-dir names when the repo has one
      ---
      duration_ms: 119.687802
      type: 'test'
      ...
    # Subtest: should fail when the doubled number is already on the default branch
    ok 6 - should fail when the doubled number is already on the default branch
      ---
      duration_ms: 128.457899
      type: 'test'
      ...
    1..6
ok 1 - two files of the ADR folder have one number
  ---
  duration_ms: 742.952035
  type: 'suite'
  ...
# Subtest: a branch changes a shipped file
    # Subtest: should fail with the version to take when the version is the one of the default branch
    ok 1 - should fail with the version to take when the version is the one of the default branch
      ---
      duration_ms: 104.315931
      type: 'test'
      ...
    # Subtest: should name one file and count the others when the branch changes a file of each shipped folder
    ok 2 - should name one file and count the others when the branch changes a file of each shipped folder
      ---
      duration_ms: 109.454142
      type: 'test'
      ...
    # Subtest: should pass when the version goes up, also from one digit to two
    ok 3 - should pass when the version goes up, also from one digit to two
      ---
      duration_ms: 231.689884
      type: 'test'
      ...
    # Subtest: should compare with the tip of the default branch when it took the version after the fork
    ok 4 - should compare with the tip of the default branch when it took the version after the fork
      ---
      duration_ms: 137.791733
      type: 'test'
      ...
    # Subtest: should fail when the branch changes only the description in the manifest
    ok 5 - should fail when the branch changes only the description in the manifest
      ---
      duration_ms: 101.07396
      type: 'test'
      ...
    # Subtest: should fail when the version goes down
    ok 6 - should fail when the version goes down
      ---
      duration_ms: 93.344854
      type: 'test'
      ...
    # Subtest: should fail when the version of the branch is missing or not x.y.z
    ok 7 - should fail when the version of the branch is missing or not x.y.z
      ---
      duration_ms: 208.927508
      type: 'test'
      ...
    # Subtest: should print one line for each error when a file name holds a line break
    ok 8 - should print one line for each error when a file name holds a line break
      ---
      duration_ms: 109.014666
      type: 'test'
      ...
    # Subtest: should give both errors when a number is doubled too
    ok 9 - should give both errors when a number is doubled too
      ---
      duration_ms: 97.038088
      type: 'test'
      ...
    # Subtest: should exit 2 and say why when an argument is unknown, has no value or names a base that is not there
    ok 10 - should exit 2 and say why when an argument is unknown, has no value or names a base that is not there
      ---
      duration_ms: 218.57279
      type: 'test'
      ...
    # Subtest: should run in one CI job against the base of the pull request when the test workflow runs
    ok 11 - should run in one CI job against the base of the pull request when the test workflow runs
      ---
      duration_ms: 0.542486
      type: 'test'
      ...
    1..11
ok 2 - a branch changes a shipped file
  ---
  duration_ms: 1412.585406
  type: 'suite'
  ...
# Subtest: a branch changes nothing that users get
    # Subtest: should pass when a pull request has only docs, tests, CI tools and exam files
    ok 1 - should pass when a pull request has only docs, tests, CI tools and exam files
      ---
      duration_ms: 94.576847
      type: 'test'
      ...
    # Subtest: should name only the shipped file when the pull request also changes one
    ok 2 - should name only the shipped file when the pull request also changes one
      ---
      duration_ms: 92.345243
      type: 'test'
      ...
    # Subtest: should pass when the commit is the tip of the default branch
    ok 3 - should pass when the commit is the tip of the default branch
      ---
      duration_ms: 147.577887
      type: 'test'
      ...
    # Subtest: should pass when a docs branch is behind a default branch with a higher version
    ok 4 - should pass when a docs branch is behind a default branch with a higher version
      ---
      duration_ms: 111.415012
      type: 'test'
      ...
    # Subtest: should pass when only the default branch changed a shipped file after the fork
    ok 5 - should pass when only the default branch changed a shipped file after the fork
      ---
      duration_ms: 131.084945
      type: 'test'
      ...
    # Subtest: should report only the commit that raised no version when each commit of a history is checked
    ok 6 - should report only the commit that raised no version when each commit of a history is checked
      ---
      duration_ms: 419.970371
      type: 'test'
      ...
    # Subtest: should pass when a side has no plugin manifest
    ok 7 - should pass when a side has no plugin manifest
      ---
      duration_ms: 226.75006
      type: 'test'
      ...
    # Subtest: should give the same answer when the root is a linked folder
    ok 8 - should give the same answer when the root is a linked folder
      ---
      duration_ms: 100.021235
      type: 'test'
      ...
    1..8
ok 3 - a branch changes nothing that users get
  ---
  duration_ms: 1324.264965
  type: 'suite'
  ...
1..3
# tests 25
# suites 3
# pass 25
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 4011.49613
```

## Quiet
<!-- verify: written by verify.mjs; sha256:fe2abbc0802fa48d -->
env: cloud (local shell)
run: bash /root/.cache/verify/skills-d9f431e686d5/free-numbers/replay.sh
result: pass
commit: f9598b3a8ae13b76152c2c9f08b9bfe020d10c4b
expect: exit 0; regex /^680175c [^\n]*#148[^\n]*\ncommits checked: 45$/m
```
680175c Signals and a proposer (RSI loop, PR 3b) (#148): {"ok":false,"errors":["the plugin version 2.36.0 is not above 2.36.0 of the default branch, and this branch changes files that users get (rules/enforcers.json, 1 more): take 2.36.1 or higher. Run: node skills/definition-of-done/dod.mjs renumber"]}
commits checked: 45
```

## Offline
<!-- verify: written by verify.mjs; sha256:a3b4aa84c497c003 -->
env: cloud (local shell)
run: node --test skills/definition-of-done/numbers.test.mjs skills/definition-of-done/claims.test.mjs skills/definition-of-done/numbers.cli.test.mjs
result: pass
commit: f9598b3a8ae13b76152c2c9f08b9bfe020d10c4b
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Offline
shared: one run for Next, Version, Adr, Given, Offline, Gitlab
```
TAP version 13
# Subtest: claims on GitHub
    # Subtest: should list the default branch, each open request and the folder when all can be read
    ok 1 - should list the default branch, each open request and the folder when all can be read
      ---
      duration_ms: 235.702623
      type: 'test'
      ...
    # Subtest: should count only new ADR files when a request edits, removes or adds other files
    ok 2 - should count only new ADR files when a request edits, removes or adds other files
      ---
      duration_ms: 87.268711
      type: 'test'
      ...
    # Subtest: should read every page when there are over 100 requests or files
    ok 3 - should read every page when there are over 100 requests or files
      ---
      duration_ms: 99.364587
      type: 'test'
      ...
    # Subtest: should leave out the own request when its head is this commit or this branch
    ok 4 - should leave out the own request when its head is this commit or this branch
      ---
      duration_ms: 83.655083
      type: 'test'
      ...
    # Subtest: should see new work on the default branch when it was not fetched before
    ok 5 - should see new work on the default branch when it was not fetched before
      ---
      duration_ms: 197.254906
      type: 'test'
      ...
    # Subtest: should use the name of the default branch when it is not main
    ok 6 - should use the name of the default branch when it is not main
      ---
      duration_ms: 372.172013
      type: 'test'
      ...
    # Subtest: should read the same repo when the remote has an ssh address
    ok 7 - should read the same repo when the remote has an ssh address
      ---
      duration_ms: 114.922821
      type: 'test'
      ...
    # Subtest: should hold no version and miss nothing when the repo has no plugin manifest
    ok 8 - should hold no version and miss nothing when the repo has no plugin manifest
      ---
      duration_ms: 132.035538
      type: 'test'
      ...
    # Subtest: should leave out the own request when the branch pushes to another name or the repo was renamed
    ok 9 - should leave out the own request when the branch pushes to another name or the repo was renamed
      ---
      duration_ms: 245.221267
      type: 'test'
      ...
    # Subtest: should count the request of another person when this branch started from their branch
    ok 10 - should count the request of another person when this branch started from their branch
      ---
      duration_ms: 237.083846
      type: 'test'
      ...
    # Subtest: should see the numbers of all when .adr-dir ends with a slash
    ok 11 - should see the numbers of all when .adr-dir ends with a slash
      ---
      duration_ms: 76.150179
      type: 'test'
      ...
    # Subtest: should fetch with no question for a password when the remote wants one
    ok 12 - should fetch with no question for a password when the remote wants one
      ---
      duration_ms: 114.861328
      type: 'test'
      ...
    1..12
ok 1 - claims on GitHub
  ---
  duration_ms: 1997.304648
  type: 'suite'
  ...
# Subtest: claims when something cannot be read
    # Subtest: should keep the ADR numbers of a request and say so when its version cannot be read
    ok 1 - should keep the ADR numbers of a request and say so when its version cannot be read
      ---
      duration_ms: 389.758307
      type: 'test'
      ...
    # Subtest: should stop asking and say so when the host does not answer in time
    ok 2 - should stop asking and say so when the host does not answer in time
      ---
      duration_ms: 68.096216
      type: 'test'
      ...
    # Subtest: should keep the default branch and the folder and say so when the requests cannot be listed
    ok 3 - should keep the default branch and the folder and say so when the requests cannot be listed
      ---
      duration_ms: 461.350819
      type: 'test'
      ...
    # Subtest: should say so and keep the rest when the files of one request cannot be read
    ok 4 - should say
... [cut: the output was 20606 chars; the first and last 4000 are kept] ...
holders are random
      ---
      duration_ms: 11.972756
      type: 'test'
      ...
    1..5
ok 12 - pick
  ---
  duration_ms: 13.804193
  type: 'suite'
  ...
# Subtest: doubles
    # Subtest: should list each number with its files in order when files share a number
    ok 1 - should list each number with its files in order when files share a number
      ---
      duration_ms: 0.48104
      type: 'test'
      ...
    # Subtest: should list nothing when the numbers differ or a file has no 4-digit number
    ok 2 - should list nothing when the numbers differ or a file has no 4-digit number
      ---
      duration_ms: 0.124659
      type: 'test'
      ...
    # Subtest: should name every file of a shared number once when the names are random
    ok 3 - should name every file of a shared number once when the names are random
      ---
      duration_ms: 5.373391
      type: 'test'
      ...
    1..3
ok 13 - doubles
  ---
  duration_ms: 6.124306
  type: 'suite'
  ...
# Subtest: isShipped
    # Subtest: should say yes when users get the file
    ok 1 - should say yes when users get the file
      ---
      duration_ms: 4.090361
      type: 'test'
      ...
    # Subtest: should say no when the file is a test, a CI check or outside the shipped folders
    ok 2 - should say no when the file is a test, a CI check or outside the shipped folders
      ---
      duration_ms: 0.266525
      type: 'test'
      ...
    1..2
ok 14 - isShipped
  ---
  duration_ms: 4.460473
  type: 'suite'
  ...
# Subtest: judge
    # Subtest: should find nothing when the version is above the base and no number is shared
    ok 1 - should find nothing when the version is above the base and no number is shared
      ---
      duration_ms: 0.281801
      type: 'test'
      ...
    # Subtest: should name the shipped files and the version to take when the version is not above the base
    ok 2 - should name the shipped files and the version to take when the version is not above the base
      ---
      duration_ms: 0.142551
      type: 'test'
      ...
    # Subtest: should count the manifest as a changed file when it changed and its version did not
    ok 3 - should count the manifest as a changed file when it changed and its version did not
      ---
      duration_ms: 0.070965
      type: 'test'
      ...
    # Subtest: should fail when the manifest is the only changed file and the version went down
    ok 4 - should fail when the manifest is the only changed file and the version went down
      ---
      duration_ms: 0.054589
      type: 'test'
      ...
    # Subtest: should say nothing on the version when no shipped file changed or one side has no version
    ok 5 - should say nothing on the version when no shipped file changed or one side has no version
      ---
      duration_ms: 0.212089
      type: 'test'
      ...
    # Subtest: should fail when a shipped file changed and the version is no longer x.y.z
    ok 6 - should fail when a shipped file changed and the version is no longer x.y.z
      ---
      duration_ms: 3.791674
      type: 'test'
      ...
    # Subtest: should name each shared number with its files when ADR files share one
    ok 7 - should name each shared number with its files when ADR files share one
      ---
      duration_ms: 0.248484
      type: 'test'
      ...
    # Subtest: should report the shared number and the version when both are wrong
    ok 8 - should report the shared number and the version when both are wrong
      ---
      duration_ms: 0.097589
      type: 'test'
      ...
    # Subtest: should give one version error at most, and only for a cause, when the input is random
    ok 9 - should give one version error at most, and only for a cause, when the input is random
      ---
      duration_ms: 1.432427
      type: 'test'
      ...
    1..9
ok 15 - judge
  ---
  duration_ms: 6.563627
  type: 'suite'
  ...
1..15
# tests 77
# suites 15
# pass 77
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8804.197455
```

## Gitlab
<!-- verify: written by verify.mjs; sha256:4673a8434c170dc2 -->
env: cloud (local shell)
run: node --test skills/definition-of-done/numbers.test.mjs skills/definition-of-done/claims.test.mjs skills/definition-of-done/numbers.cli.test.mjs
result: pass
commit: f9598b3a8ae13b76152c2c9f08b9bfe020d10c4b
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Gitlab
shared: one run for Next, Version, Adr, Given, Offline, Gitlab
```
TAP version 13
# Subtest: claims on GitHub
    # Subtest: should list the default branch, each open request and the folder when all can be read
    ok 1 - should list the default branch, each open request and the folder when all can be read
      ---
      duration_ms: 235.702623
      type: 'test'
      ...
    # Subtest: should count only new ADR files when a request edits, removes or adds other files
    ok 2 - should count only new ADR files when a request edits, removes or adds other files
      ---
      duration_ms: 87.268711
      type: 'test'
      ...
    # Subtest: should read every page when there are over 100 requests or files
    ok 3 - should read every page when there are over 100 requests or files
      ---
      duration_ms: 99.364587
      type: 'test'
      ...
    # Subtest: should leave out the own request when its head is this commit or this branch
    ok 4 - should leave out the own request when its head is this commit or this branch
      ---
      duration_ms: 83.655083
      type: 'test'
      ...
    # Subtest: should see new work on the default branch when it was not fetched before
    ok 5 - should see new work on the default branch when it was not fetched before
      ---
      duration_ms: 197.254906
      type: 'test'
      ...
    # Subtest: should use the name of the default branch when it is not main
    ok 6 - should use the name of the default branch when it is not main
      ---
      duration_ms: 372.172013
      type: 'test'
      ...
    # Subtest: should read the same repo when the remote has an ssh address
    ok 7 - should read the same repo when the remote has an ssh address
      ---
      duration_ms: 114.922821
      type: 'test'
      ...
    # Subtest: should hold no version and miss nothing when the repo has no plugin manifest
    ok 8 - should hold no version and miss nothing when the repo has no plugin manifest
      ---
      duration_ms: 132.035538
      type: 'test'
      ...
    # Subtest: should leave out the own request when the branch pushes to another name or the repo was renamed
    ok 9 - should leave out the own request when the branch pushes to another name or the repo was renamed
      ---
      duration_ms: 245.221267
      type: 'test'
      ...
    # Subtest: should count the request of another person when this branch started from their branch
    ok 10 - should count the request of another person when this branch started from their branch
      ---
      duration_ms: 237.083846
      type: 'test'
      ...
    # Subtest: should see the numbers of all when .adr-dir ends with a slash
    ok 11 - should see the numbers of all when .adr-dir ends with a slash
      ---
      duration_ms: 76.150179
      type: 'test'
      ...
    # Subtest: should fetch with no question for a password when the remote wants one
    ok 12 - should fetch with no question for a password when the remote wants one
      ---
      duration_ms: 114.861328
      type: 'test'
      ...
    1..12
ok 1 - claims on GitHub
  ---
  duration_ms: 1997.304648
  type: 'suite'
  ...
# Subtest: claims when something cannot be read
    # Subtest: should keep the ADR numbers of a request and say so when its version cannot be read
    ok 1 - should keep the ADR numbers of a request and say so when its version cannot be read
      ---
      duration_ms: 389.758307
      type: 'test'
      ...
    # Subtest: should stop asking and say so when the host does not answer in time
    ok 2 - should stop asking and say so when the host does not answer in time
      ---
      duration_ms: 68.096216
      type: 'test'
      ...
    # Subtest: should keep the default branch and the folder and say so when the requests cannot be listed
    ok 3 - should keep the default branch and the folder and say so when the requests cannot be listed
      ---
      duration_ms: 461.350819
      type: 'test'
      ...
    # Subtest: should say so and keep the rest when the files of one request cannot be read
    ok 4 - should say
... [cut: the output was 20606 chars; the first and last 4000 are kept] ...
holders are random
      ---
      duration_ms: 11.972756
      type: 'test'
      ...
    1..5
ok 12 - pick
  ---
  duration_ms: 13.804193
  type: 'suite'
  ...
# Subtest: doubles
    # Subtest: should list each number with its files in order when files share a number
    ok 1 - should list each number with its files in order when files share a number
      ---
      duration_ms: 0.48104
      type: 'test'
      ...
    # Subtest: should list nothing when the numbers differ or a file has no 4-digit number
    ok 2 - should list nothing when the numbers differ or a file has no 4-digit number
      ---
      duration_ms: 0.124659
      type: 'test'
      ...
    # Subtest: should name every file of a shared number once when the names are random
    ok 3 - should name every file of a shared number once when the names are random
      ---
      duration_ms: 5.373391
      type: 'test'
      ...
    1..3
ok 13 - doubles
  ---
  duration_ms: 6.124306
  type: 'suite'
  ...
# Subtest: isShipped
    # Subtest: should say yes when users get the file
    ok 1 - should say yes when users get the file
      ---
      duration_ms: 4.090361
      type: 'test'
      ...
    # Subtest: should say no when the file is a test, a CI check or outside the shipped folders
    ok 2 - should say no when the file is a test, a CI check or outside the shipped folders
      ---
      duration_ms: 0.266525
      type: 'test'
      ...
    1..2
ok 14 - isShipped
  ---
  duration_ms: 4.460473
  type: 'suite'
  ...
# Subtest: judge
    # Subtest: should find nothing when the version is above the base and no number is shared
    ok 1 - should find nothing when the version is above the base and no number is shared
      ---
      duration_ms: 0.281801
      type: 'test'
      ...
    # Subtest: should name the shipped files and the version to take when the version is not above the base
    ok 2 - should name the shipped files and the version to take when the version is not above the base
      ---
      duration_ms: 0.142551
      type: 'test'
      ...
    # Subtest: should count the manifest as a changed file when it changed and its version did not
    ok 3 - should count the manifest as a changed file when it changed and its version did not
      ---
      duration_ms: 0.070965
      type: 'test'
      ...
    # Subtest: should fail when the manifest is the only changed file and the version went down
    ok 4 - should fail when the manifest is the only changed file and the version went down
      ---
      duration_ms: 0.054589
      type: 'test'
      ...
    # Subtest: should say nothing on the version when no shipped file changed or one side has no version
    ok 5 - should say nothing on the version when no shipped file changed or one side has no version
      ---
      duration_ms: 0.212089
      type: 'test'
      ...
    # Subtest: should fail when a shipped file changed and the version is no longer x.y.z
    ok 6 - should fail when a shipped file changed and the version is no longer x.y.z
      ---
      duration_ms: 3.791674
      type: 'test'
      ...
    # Subtest: should name each shared number with its files when ADR files share one
    ok 7 - should name each shared number with its files when ADR files share one
      ---
      duration_ms: 0.248484
      type: 'test'
      ...
    # Subtest: should report the shared number and the version when both are wrong
    ok 8 - should report the shared number and the version when both are wrong
      ---
      duration_ms: 0.097589
      type: 'test'
      ...
    # Subtest: should give one version error at most, and only for a cause, when the input is random
    ok 9 - should give one version error at most, and only for a cause, when the input is random
      ---
      duration_ms: 1.432427
      type: 'test'
      ...
    1..9
ok 15 - judge
  ---
  duration_ms: 6.563627
  type: 'suite'
  ...
1..15
# tests 77
# suites 15
# pass 77
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8804.197455
```

## Flag
<!-- verify: written by verify.mjs; sha256:db8db062a48f50e1 -->
env: cloud (local shell)
run: node skills/definition-of-done/dod.mjs numbers
result: pass
commit: f9598b3a8ae13b76152c2c9f08b9bfe020d10c4b
expect: exit 0; regex /"adr":\d+,"version":\{"patch":"\d+\.\d+\.\d+"/
```
--- 1/3 DOD_FREE_NUMBERS_ENABLED unset (default true): exit 0 ---
{"ok":true,"adr":52,"version":{"patch":"2.46.1","minor":"2.47.0","major":"3.0.0"},"held":{"adr":[{"n":1,"by":"main"},{"n":2,"by":"main"},{"n":3,"by":"main"},{"n":4,"by":"main"},{"n":5,"by":"main"},{"n":6,"by":"main"},{"n":7,"by":"main"},{"n":8,"by":"main"},{"n":9,"by":"main"},{"n":10,"by":"main"},{"n":11,"by":"main"},{"n":12,"by":"main"},{"n":13,"by":"main"},{"n":14,"by":"main"},{"n":15,"by":"main"},{"n":17,"by":"main"},{"n":18,"by":"main"},{"n":19,"by":"main"},{"n":20,"by":"main"},{"n":21,"by":"main"},{"n":22,"by":"main"},{"n":23,"by":"main"},{"n":24,"by":"main"},{"n":25,"by":"main"},{"n":26,"by":"main"},{"n":27,"by":"main"},{"n":28,"by":"main"},{"n":29,"by":"main"},{"n":30,"by":"main"},{"n":31,"by":"main"},{"n":32,"by":"main"},{"n":33,"by":"main"},{"n":34,"by":"main"},{"n":35,"by":"main"},{"n":36,"by":"main"},{"n":37,"by":"main"},{"n":38,"by":"main"},{"n":39,"by":"main"},{"n":40,"by":"main"},{"n":41,"by":"main"},{"n":42,"by":"main"},{"n":43,"by":"main"},{"n":44,"by":"main"},{"n":45,"by":"main"},{"n":46,"by":"main"},{"n":47,"by":"main"},{"n":48,"by":"main"},{"n":49,"by":"main"},{"n":50,"by":"#188"},{"n":51,"by":"local"}],"version":[{"version":"2.45.0","by":"main"},{"version":"2.46.0","by":"local"}]}}
--- 2/3 DOD_FREE_NUMBERS_ENABLED=false: exit 0 ---
{"ok":true,"adr":52,"version":{"patch":"2.46.1","minor":"2.47.0","major":"3.0.0"},"held":{"adr":[{"n":1,"by":"local"},{"n":2,"by":"local"},{"n":3,"by":"local"},{"n":4,"by":"local"},{"n":5,"by":"local"},{"n":6,"by":"local"},{"n":7,"by":"local"},{"n":8,"by":"local"},{"n":9,"by":"local"},{"n":10,"by":"local"},{"n":11,"by":"local"},{"n":12,"by":"local"},{"n":13,"by":"local"},{"n":14,"by":"local"},{"n":15,"by":"local"},{"n":17,"by":"local"},{"n":18,"by":"local"},{"n":19,"by":"local"},{"n":20,"by":"local"},{"n":21,"by":"local"},{"n":22,"by":"local"},{"n":23,"by":"local"},{"n":24,"by":"local"},{"n":25,"by":"local"},{"n":26,"by":"local"},{"n":27,"by":"local"},{"n":28,"by":"local"},{"n":29,"by":"local"},{"n":30,"by":"local"},{"n":31,"by":"local"},{"n":32,"by":"local"},{"n":33,"by":"local"},{"n":34,"by":"local"},{"n":35,"by":"local"},{"n":36,"by":"local"},{"n":37,"by":"local"},{"n":38,"by":"local"},{"n":39,"by":"local"},{"n":40,"by":"local"},{"n":41,"by":"local"},{"n":42,"by":"local"},{"n":43,"by":"local"},{"n":44,"by":"local"},{"n":45,"by":"local"},{"n":46,"by":"local"},{"n":47,"by":"local"},{"n":48,"by":"local"},{"n":49,"by":"local"},{"n":51,"by":"local"}],"version":[{"version":"2.46.0","by":"local"}]}}
--- 3/3 DOD_FREE_NUMBERS_ENABLED=maybe (invalid): exit 2 ---
dod: DOD_FREE_NUMBERS_ENABLED=maybe is not valid: use true or false
```

## Docs
<!-- verify: written by verify.mjs; sha256:26706dd93e46fb09 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/f9598b3a8ae13b76152c2c9f08b9bfe020d10c4b/check-runs (check "node 22 on ubuntu-latest")
result: pass
commit: f9598b3a8ae13b76152c2c9f08b9bfe020d10c4b
expect: exit 0
```
name: node 22 on ubuntu-latest
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/52584970372/job/162711628864
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:60be42161ba4085d -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| ADR number clashes that reach the default branch | possible (no check) | 0: CI fails on a duplicate number | Double | met |
| ADR files or index rows of other work changed by the ADR tools | possible (ADR 0030 row, ADR 0031 file) | 0 | Row, Merge | met |
| hand renumbering after a clash | done by hand | 0: one command | Next, Adr, Renumber, Raise, Conflict | met |
| pull requests that change a skill and reach the default branch with an old plugin version | possible (no check) | 0: CI fails | Version, Red | met |
