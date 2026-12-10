# Verify: verify-image-seen (ADR 0027)

## Want
<!-- verify: written by verify.mjs; sha256:e9fafa088d84b16b -->
env: cloud (local shell)
run: node --test skills/verify/seen.test.mjs skills/verify/image-seen.test.mjs skills/verify/image-seen.e2e.test.mjs hooks/verify-read.test.mjs skills/verify/plan.test.mjs skills/verify/section.test.mjs skills/verify/fuzz.test.mjs skills/verify/flags.test.mjs skills/verify/shot-png.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Want
```
TAP version 13
# Subtest: verify-read hook records a Read of a planned image
    # Subtest: should append the session, repo path, file hash and time when this session reads a planned image
    ok 1 - should append the session, repo path, file hash and time when this session reads a planned image
      ---
      duration_ms: 67.594978
      type: 'test'
      ...
    # Subtest: should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
    ok 2 - should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
      ---
      duration_ms: 365.089667
      type: 'test'
      ...
    1..2
ok 1 - verify-read hook records a Read of a planned image
  ---
  duration_ms: 433.348941
  type: 'suite'
  ...
# Subtest: verify-read hook ignores other reads
    # Subtest: should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
    ok 1 - should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
      ---
      duration_ms: 478.684496
      type: 'test'
      ...
    # Subtest: should record nothing when another session with no run open reads the image
    ok 2 - should record nothing when another session with no run open reads the image
      ---
      duration_ms: 262.289822
      type: 'test'
      ...
    # Subtest: should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
    ok 3 - should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
      ---
      duration_ms: 118.508063
      type: 'test'
      ...
    # Subtest: should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
    ok 4 - should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
      ---
      duration_ms: 699.664738
      type: 'test'
      ...
    # Subtest: should record nothing and stay silent when the run has no plan.json or a broken one
    ok 5 - should record nothing and stay silent when the run has no plan.json or a broken one
      ---
      duration_ms: 154.264294
      type: 'test'
      ...
    1..5
ok 2 - verify-read hook ignores other reads
  ---
  duration_ms: 1714.009535
  type: 'suite'
  ...
# Subtest: verify-read hook with a broken session marker
    # Subtest: should record nothing and exit 0 silently when the session marker has no run or repo string
    ok 1 - should record nothing and exit 0 silently when the session marker has no run or repo string
      ---
      duration_ms: 774.705406
      type: 'test'
      ...
    1..1
ok 3 - verify-read hook with a broken session marker
  ---
  duration_ms: 774.85291
  type: 'suite'
  ...
# Subtest: verify-read hook flag error
    # Subtest: should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
    ok 1 - should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
      ---
      duration_ms: 116.507402
      type: 'test'
      ...
    # Subtest: should still print the block when the flag is invalid and stdin is not JSON
    ok 2 - should still print the block when the flag is invalid and stdin is not JSON
      ---
      duration_ms: 83.018628
      type: 'test'
      ...
    1..2
ok 4 - verify-read hook flag error
  ---
  duration_ms: 199.696873
  type: 'suite'
  ...
# Subtest: verify-read hook wiring
    # Subtest: should be registered as a PostToolUse hook for Read when hooks.json is read
    ok 1 - should be registered as a PostToolUse hook for Read when hooks.json is read
      ---
      duration_ms: 0.281748
      type: 'test'
      ...
    1..1
ok 5 - verify-read hook wiring
  ---
  duration_ms: 0.382113
  type: 'suite'
  ...
# Subtest: should turn the guard on when VERIFY_GUARD_ENABLED is unset or empty (Guard)
ok 6 - should turn the guard on when VERIFY_GUA
... [cut: the output was 46775 chars; the first and last 4000 are kept] ...
he want when the agent says what it saw
    ok 1 - should accept a one-line text of 20 or more characters that is not the want when the agent says what it saw
      ---
      duration_ms: 0.264464
      type: 'test'
      ...
    # Subtest: should refuse each bare word and text under 20 characters when the text says nothing
    ok 2 - should refuse each bare word and text under 20 characters when the text says nothing
      ---
      duration_ms: 0.19439
      type: 'test'
      ...
    # Subtest: should refuse text equal to want when case and spaces differ only
    ok 3 - should refuse text equal to want when case and spaces differ only
      ---
      duration_ms: 0.061386
      type: 'test'
      ...
    # Subtest: should refuse empty, multi-line and non-string text when seen is given
    ok 4 - should refuse empty, multi-line and non-string text when seen is given
      ---
      duration_ms: 0.063343
      type: 'test'
      ...
    1..4
ok 74 - seen text
  ---
  duration_ms: 0.667262
  type: 'suite'
  ...
# Subtest: read record
    # Subtest: should find the read when one record has this session, path and hash
    ok 1 - should find the read when one record has this session, path and hash
      ---
      duration_ms: 0.10668
      type: 'test'
      ...
    # Subtest: should not find the read when the session, path or hash differs
    ok 2 - should not find the read when the session, path or hash differs
      ---
      duration_ms: 0.11032
      type: 'test'
      ...
    # Subtest: should not find the read when the records are empty, not an array, or hold junk and no session is given
    ok 3 - should not find the read when the records are empty, not an array, or hold junk and no session is given
      ---
      duration_ms: 0.047207
      type: 'test'
      ...
    # Subtest: should name the Read tool, the hook and the flag when the fix is shown
    ok 4 - should name the Read tool, the hook and the flag when the fix is shown
      ---
      duration_ms: 0.083947
      type: 'test'
      ...
    1..4
ok 75 - read record
  ---
  duration_ms: 0.404523
  type: 'suite'
  ...
# Subtest: reads log
    # Subtest: should append one JSON line per read with mode 0600 and read every record back when reads are logged
    ok 1 - should append one JSON line per read with mode 0600 and read every record back when reads are logged
      ---
      duration_ms: 9.535559
      type: 'test'
      ...
    # Subtest: should skip bad lines and give no records when the log is broken or missing
    ok 2 - should skip bad lines and give no records when the log is broken or missing
      ---
      duration_ms: 0.661139
      type: 'test'
      ...
    # Subtest: should give the sha256 hex of the file bytes when a file is hashed
    ok 3 - should give the sha256 hex of the file bytes when a file is hashed
      ---
      duration_ms: 0.842603
      type: 'test'
      ...
    1..3
ok 76 - reads log
  ---
  duration_ms: 11.258154
  type: 'suite'
  ...
# Subtest: SHOT fixture PNG
    # Subtest: should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
    ok 1 - should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
      ---
      duration_ms: 171.407132
      type: 'test'
      ...
    # Subtest: should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
    ok 2 - should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
      ---
      duration_ms: 190.931132
      type: 'test'
      ...
    # Subtest: should reject a PNG when one CRC byte is wrong
    ok 3 - should reject a PNG when one CRC byte is wrong
      ---
      duration_ms: 64.340752
      type: 'test'
      ...
    1..3
ok 77 - SHOT fixture PNG
  ---
  duration_ms: 427.441982
  type: 'suite'
  ...
1..77
# tests 159
# suites 36
# pass 159
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8396.727097
```

## Waiting
<!-- verify: written by verify.mjs; sha256:9199690f46fce6ab -->
env: cloud (local shell)
run: node --test skills/verify/seen.test.mjs skills/verify/image-seen.test.mjs skills/verify/image-seen.e2e.test.mjs hooks/verify-read.test.mjs skills/verify/plan.test.mjs skills/verify/section.test.mjs skills/verify/fuzz.test.mjs skills/verify/flags.test.mjs skills/verify/shot-png.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Waiting
```
TAP version 13
# Subtest: verify-read hook records a Read of a planned image
    # Subtest: should append the session, repo path, file hash and time when this session reads a planned image
    ok 1 - should append the session, repo path, file hash and time when this session reads a planned image
      ---
      duration_ms: 96.36803
      type: 'test'
      ...
    # Subtest: should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
    ok 2 - should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
      ---
      duration_ms: 220.219377
      type: 'test'
      ...
    1..2
ok 1 - verify-read hook records a Read of a planned image
  ---
  duration_ms: 317.304433
  type: 'suite'
  ...
# Subtest: verify-read hook ignores other reads
    # Subtest: should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
    ok 1 - should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
      ---
      duration_ms: 594.788129
      type: 'test'
      ...
    # Subtest: should record nothing when another session with no run open reads the image
    ok 2 - should record nothing when another session with no run open reads the image
      ---
      duration_ms: 254.084313
      type: 'test'
      ...
    # Subtest: should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
    ok 3 - should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
      ---
      duration_ms: 235.203276
      type: 'test'
      ...
    # Subtest: should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
    ok 4 - should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
      ---
      duration_ms: 824.872517
      type: 'test'
      ...
    # Subtest: should record nothing and stay silent when the run has no plan.json or a broken one
    ok 5 - should record nothing and stay silent when the run has no plan.json or a broken one
      ---
      duration_ms: 113.413442
      type: 'test'
      ...
    1..5
ok 2 - verify-read hook ignores other reads
  ---
  duration_ms: 2022.869854
  type: 'suite'
  ...
# Subtest: verify-read hook with a broken session marker
    # Subtest: should record nothing and exit 0 silently when the session marker has no run or repo string
    ok 1 - should record nothing and exit 0 silently when the session marker has no run or repo string
      ---
      duration_ms: 926.75172
      type: 'test'
      ...
    1..1
ok 3 - verify-read hook with a broken session marker
  ---
  duration_ms: 926.892268
  type: 'suite'
  ...
# Subtest: verify-read hook flag error
    # Subtest: should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
    ok 1 - should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
      ---
      duration_ms: 65.847845
      type: 'test'
      ...
    # Subtest: should still print the block when the flag is invalid and stdin is not JSON
    ok 2 - should still print the block when the flag is invalid and stdin is not JSON
      ---
      duration_ms: 141.177299
      type: 'test'
      ...
    1..2
ok 4 - verify-read hook flag error
  ---
  duration_ms: 207.174638
  type: 'suite'
  ...
# Subtest: verify-read hook wiring
    # Subtest: should be registered as a PostToolUse hook for Read when hooks.json is read
    ok 1 - should be registered as a PostToolUse hook for Read when hooks.json is read
      ---
      duration_ms: 2.045359
      type: 'test'
      ...
    1..1
ok 5 - verify-read hook wiring
  ---
  duration_ms: 2.170606
  type: 'suite'
  ...
# Subtest: should turn the guard on when VERIFY_GUARD_ENABLED is unset or empty (Guard)
ok 6 - should turn the guard on when VERIFY_GUAR
... [cut: the output was 46769 chars; the first and last 4000 are kept] ...
want when the agent says what it saw
    ok 1 - should accept a one-line text of 20 or more characters that is not the want when the agent says what it saw
      ---
      duration_ms: 0.226187
      type: 'test'
      ...
    # Subtest: should refuse each bare word and text under 20 characters when the text says nothing
    ok 2 - should refuse each bare word and text under 20 characters when the text says nothing
      ---
      duration_ms: 0.154411
      type: 'test'
      ...
    # Subtest: should refuse text equal to want when case and spaces differ only
    ok 3 - should refuse text equal to want when case and spaces differ only
      ---
      duration_ms: 0.051961
      type: 'test'
      ...
    # Subtest: should refuse empty, multi-line and non-string text when seen is given
    ok 4 - should refuse empty, multi-line and non-string text when seen is given
      ---
      duration_ms: 0.058005
      type: 'test'
      ...
    1..4
ok 74 - seen text
  ---
  duration_ms: 0.569947
  type: 'suite'
  ...
# Subtest: read record
    # Subtest: should find the read when one record has this session, path and hash
    ok 1 - should find the read when one record has this session, path and hash
      ---
      duration_ms: 0.094399
      type: 'test'
      ...
    # Subtest: should not find the read when the session, path or hash differs
    ok 2 - should not find the read when the session, path or hash differs
      ---
      duration_ms: 0.097685
      type: 'test'
      ...
    # Subtest: should not find the read when the records are empty, not an array, or hold junk and no session is given
    ok 3 - should not find the read when the records are empty, not an array, or hold junk and no session is given
      ---
      duration_ms: 0.044512
      type: 'test'
      ...
    # Subtest: should name the Read tool, the hook and the flag when the fix is shown
    ok 4 - should name the Read tool, the hook and the flag when the fix is shown
      ---
      duration_ms: 0.077696
      type: 'test'
      ...
    1..4
ok 75 - read record
  ---
  duration_ms: 0.368415
  type: 'suite'
  ...
# Subtest: reads log
    # Subtest: should append one JSON line per read with mode 0600 and read every record back when reads are logged
    ok 1 - should append one JSON line per read with mode 0600 and read every record back when reads are logged
      ---
      duration_ms: 0.549206
      type: 'test'
      ...
    # Subtest: should skip bad lines and give no records when the log is broken or missing
    ok 2 - should skip bad lines and give no records when the log is broken or missing
      ---
      duration_ms: 0.329696
      type: 'test'
      ...
    # Subtest: should give the sha256 hex of the file bytes when a file is hashed
    ok 3 - should give the sha256 hex of the file bytes when a file is hashed
      ---
      duration_ms: 0.534834
      type: 'test'
      ...
    1..3
ok 76 - reads log
  ---
  duration_ms: 1.529379
  type: 'suite'
  ...
# Subtest: SHOT fixture PNG
    # Subtest: should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
    ok 1 - should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
      ---
      duration_ms: 105.058429
      type: 'test'
      ...
    # Subtest: should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
    ok 2 - should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
      ---
      duration_ms: 112.725093
      type: 'test'
      ...
    # Subtest: should reject a PNG when one CRC byte is wrong
    ok 3 - should reject a PNG when one CRC byte is wrong
      ---
      duration_ms: 133.379358
      type: 'test'
      ...
    1..3
ok 77 - SHOT fixture PNG
  ---
  duration_ms: 351.898309
  type: 'suite'
  ...
1..77
# tests 159
# suites 36
# pass 159
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8425.910991
```

## Seen
<!-- verify: written by verify.mjs; sha256:a4235a73b9c03fef -->
env: cloud (local shell)
run: node --test skills/verify/seen.test.mjs skills/verify/image-seen.test.mjs skills/verify/image-seen.e2e.test.mjs hooks/verify-read.test.mjs skills/verify/plan.test.mjs skills/verify/section.test.mjs skills/verify/fuzz.test.mjs skills/verify/flags.test.mjs skills/verify/shot-png.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Seen
```
TAP version 13
# Subtest: verify-read hook records a Read of a planned image
    # Subtest: should append the session, repo path, file hash and time when this session reads a planned image
    ok 1 - should append the session, repo path, file hash and time when this session reads a planned image
      ---
      duration_ms: 106.920583
      type: 'test'
      ...
    # Subtest: should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
    ok 2 - should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
      ---
      duration_ms: 288.109663
      type: 'test'
      ...
    1..2
ok 1 - verify-read hook records a Read of a planned image
  ---
  duration_ms: 395.698027
  type: 'suite'
  ...
# Subtest: verify-read hook ignores other reads
    # Subtest: should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
    ok 1 - should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
      ---
      duration_ms: 470.675985
      type: 'test'
      ...
    # Subtest: should record nothing when another session with no run open reads the image
    ok 2 - should record nothing when another session with no run open reads the image
      ---
      duration_ms: 238.125119
      type: 'test'
      ...
    # Subtest: should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
    ok 3 - should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
      ---
      duration_ms: 399.67361
      type: 'test'
      ...
    # Subtest: should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
    ok 4 - should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
      ---
      duration_ms: 764.638983
      type: 'test'
      ...
    # Subtest: should record nothing and stay silent when the run has no plan.json or a broken one
    ok 5 - should record nothing and stay silent when the run has no plan.json or a broken one
      ---
      duration_ms: 160.917249
      type: 'test'
      ...
    1..5
ok 2 - verify-read hook ignores other reads
  ---
  duration_ms: 2037.71829
  type: 'suite'
  ...
# Subtest: verify-read hook with a broken session marker
    # Subtest: should record nothing and exit 0 silently when the session marker has no run or repo string
    ok 1 - should record nothing and exit 0 silently when the session marker has no run or repo string
      ---
      duration_ms: 891.508982
      type: 'test'
      ...
    1..1
ok 3 - verify-read hook with a broken session marker
  ---
  duration_ms: 891.692438
  type: 'suite'
  ...
# Subtest: verify-read hook flag error
    # Subtest: should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
    ok 1 - should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
      ---
      duration_ms: 156.530018
      type: 'test'
      ...
    # Subtest: should still print the block when the flag is invalid and stdin is not JSON
    ok 2 - should still print the block when the flag is invalid and stdin is not JSON
      ---
      duration_ms: 148.643637
      type: 'test'
      ...
    1..2
ok 4 - verify-read hook flag error
  ---
  duration_ms: 305.355766
  type: 'suite'
  ...
# Subtest: verify-read hook wiring
    # Subtest: should be registered as a PostToolUse hook for Read when hooks.json is read
    ok 1 - should be registered as a PostToolUse hook for Read when hooks.json is read
      ---
      duration_ms: 0.340463
      type: 'test'
      ...
    1..1
ok 5 - verify-read hook wiring
  ---
  duration_ms: 0.445754
  type: 'suite'
  ...
# Subtest: should turn the guard on when VERIFY_GUARD_ENABLED is unset or empty (Guard)
ok 6 - should turn the guard on when VERIFY_GU
... [cut: the output was 46766 chars; the first and last 4000 are kept] ...
e want when the agent says what it saw
    ok 1 - should accept a one-line text of 20 or more characters that is not the want when the agent says what it saw
      ---
      duration_ms: 0.211314
      type: 'test'
      ...
    # Subtest: should refuse each bare word and text under 20 characters when the text says nothing
    ok 2 - should refuse each bare word and text under 20 characters when the text says nothing
      ---
      duration_ms: 0.145404
      type: 'test'
      ...
    # Subtest: should refuse text equal to want when case and spaces differ only
    ok 3 - should refuse text equal to want when case and spaces differ only
      ---
      duration_ms: 0.049307
      type: 'test'
      ...
    # Subtest: should refuse empty, multi-line and non-string text when seen is given
    ok 4 - should refuse empty, multi-line and non-string text when seen is given
      ---
      duration_ms: 0.056852
      type: 'test'
      ...
    1..4
ok 74 - seen text
  ---
  duration_ms: 0.531171
  type: 'suite'
  ...
# Subtest: read record
    # Subtest: should find the read when one record has this session, path and hash
    ok 1 - should find the read when one record has this session, path and hash
      ---
      duration_ms: 0.150007
      type: 'test'
      ...
    # Subtest: should not find the read when the session, path or hash differs
    ok 2 - should not find the read when the session, path or hash differs
      ---
      duration_ms: 0.051556
      type: 'test'
      ...
    # Subtest: should not find the read when the records are empty, not an array, or hold junk and no session is given
    ok 3 - should not find the read when the records are empty, not an array, or hold junk and no session is given
      ---
      duration_ms: 0.039821
      type: 'test'
      ...
    # Subtest: should name the Read tool, the hook and the flag when the fix is shown
    ok 4 - should name the Read tool, the hook and the flag when the fix is shown
      ---
      duration_ms: 0.074169
      type: 'test'
      ...
    1..4
ok 75 - read record
  ---
  duration_ms: 0.36577
  type: 'suite'
  ...
# Subtest: reads log
    # Subtest: should append one JSON line per read with mode 0600 and read every record back when reads are logged
    ok 1 - should append one JSON line per read with mode 0600 and read every record back when reads are logged
      ---
      duration_ms: 0.524173
      type: 'test'
      ...
    # Subtest: should skip bad lines and give no records when the log is broken or missing
    ok 2 - should skip bad lines and give no records when the log is broken or missing
      ---
      duration_ms: 0.430865
      type: 'test'
      ...
    # Subtest: should give the sha256 hex of the file bytes when a file is hashed
    ok 3 - should give the sha256 hex of the file bytes when a file is hashed
      ---
      duration_ms: 0.547077
      type: 'test'
      ...
    1..3
ok 76 - reads log
  ---
  duration_ms: 1.622592
  type: 'suite'
  ...
# Subtest: SHOT fixture PNG
    # Subtest: should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
    ok 1 - should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
      ---
      duration_ms: 103.170044
      type: 'test'
      ...
    # Subtest: should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
    ok 2 - should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
      ---
      duration_ms: 323.010232
      type: 'test'
      ...
    # Subtest: should reject a PNG when one CRC byte is wrong
    ok 3 - should reject a PNG when one CRC byte is wrong
      ---
      duration_ms: 48.451198
      type: 'test'
      ...
    1..3
ok 77 - SHOT fixture PNG
  ---
  duration_ms: 491.417738
  type: 'suite'
  ...
1..77
# tests 159
# suites 36
# pass 159
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8411.295855
```

## Section
<!-- verify: written by verify.mjs; sha256:5a0649bc9576924f -->
env: cloud (local shell)
run: node --test skills/verify/seen.test.mjs skills/verify/image-seen.test.mjs skills/verify/image-seen.e2e.test.mjs hooks/verify-read.test.mjs skills/verify/plan.test.mjs skills/verify/section.test.mjs skills/verify/fuzz.test.mjs skills/verify/flags.test.mjs skills/verify/shot-png.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Section
```
TAP version 13
# Subtest: verify-read hook records a Read of a planned image
    # Subtest: should append the session, repo path, file hash and time when this session reads a planned image
    ok 1 - should append the session, repo path, file hash and time when this session reads a planned image
      ---
      duration_ms: 156.997463
      type: 'test'
      ...
    # Subtest: should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
    ok 2 - should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
      ---
      duration_ms: 317.190359
      type: 'test'
      ...
    1..2
ok 1 - verify-read hook records a Read of a planned image
  ---
  duration_ms: 474.804916
  type: 'suite'
  ...
# Subtest: verify-read hook ignores other reads
    # Subtest: should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
    ok 1 - should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
      ---
      duration_ms: 479.161773
      type: 'test'
      ...
    # Subtest: should record nothing when another session with no run open reads the image
    ok 2 - should record nothing when another session with no run open reads the image
      ---
      duration_ms: 276.851453
      type: 'test'
      ...
    # Subtest: should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
    ok 3 - should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
      ---
      duration_ms: 160.916091
      type: 'test'
      ...
    # Subtest: should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
    ok 4 - should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
      ---
      duration_ms: 689.157004
      type: 'test'
      ...
    # Subtest: should record nothing and stay silent when the run has no plan.json or a broken one
    ok 5 - should record nothing and stay silent when the run has no plan.json or a broken one
      ---
      duration_ms: 85.688049
      type: 'test'
      ...
    1..5
ok 2 - verify-read hook ignores other reads
  ---
  duration_ms: 1692.424664
  type: 'suite'
  ...
# Subtest: verify-read hook with a broken session marker
    # Subtest: should record nothing and exit 0 silently when the session marker has no run or repo string
    ok 1 - should record nothing and exit 0 silently when the session marker has no run or repo string
      ---
      duration_ms: 825.682826
      type: 'test'
      ...
    1..1
ok 3 - verify-read hook with a broken session marker
  ---
  duration_ms: 825.836877
  type: 'suite'
  ...
# Subtest: verify-read hook flag error
    # Subtest: should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
    ok 1 - should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
      ---
      duration_ms: 149.719947
      type: 'test'
      ...
    # Subtest: should still print the block when the flag is invalid and stdin is not JSON
    ok 2 - should still print the block when the flag is invalid and stdin is not JSON
      ---
      duration_ms: 103.949658
      type: 'test'
      ...
    1..2
ok 4 - verify-read hook flag error
  ---
  duration_ms: 253.833315
  type: 'suite'
  ...
# Subtest: verify-read hook wiring
    # Subtest: should be registered as a PostToolUse hook for Read when hooks.json is read
    ok 1 - should be registered as a PostToolUse hook for Read when hooks.json is read
      ---
      duration_ms: 0.311652
      type: 'test'
      ...
    1..1
ok 5 - verify-read hook wiring
  ---
  duration_ms: 0.451433
  type: 'suite'
  ...
# Subtest: should turn the guard on when VERIFY_GUARD_ENABLED is unset or empty (Guard)
ok 6 - should turn the guard on when VERIFY_G
... [cut: the output was 46773 chars; the first and last 4000 are kept] ...
e want when the agent says what it saw
    ok 1 - should accept a one-line text of 20 or more characters that is not the want when the agent says what it saw
      ---
      duration_ms: 0.220222
      type: 'test'
      ...
    # Subtest: should refuse each bare word and text under 20 characters when the text says nothing
    ok 2 - should refuse each bare word and text under 20 characters when the text says nothing
      ---
      duration_ms: 0.155181
      type: 'test'
      ...
    # Subtest: should refuse text equal to want when case and spaces differ only
    ok 3 - should refuse text equal to want when case and spaces differ only
      ---
      duration_ms: 0.052126
      type: 'test'
      ...
    # Subtest: should refuse empty, multi-line and non-string text when seen is given
    ok 4 - should refuse empty, multi-line and non-string text when seen is given
      ---
      duration_ms: 0.057756
      type: 'test'
      ...
    1..4
ok 74 - seen text
  ---
  duration_ms: 0.563059
  type: 'suite'
  ...
# Subtest: read record
    # Subtest: should find the read when one record has this session, path and hash
    ok 1 - should find the read when one record has this session, path and hash
      ---
      duration_ms: 0.094957
      type: 'test'
      ...
    # Subtest: should not find the read when the session, path or hash differs
    ok 2 - should not find the read when the session, path or hash differs
      ---
      duration_ms: 0.101832
      type: 'test'
      ...
    # Subtest: should not find the read when the records are empty, not an array, or hold junk and no session is given
    ok 3 - should not find the read when the records are empty, not an array, or hold junk and no session is given
      ---
      duration_ms: 0.047855
      type: 'test'
      ...
    # Subtest: should name the Read tool, the hook and the flag when the fix is shown
    ok 4 - should name the Read tool, the hook and the flag when the fix is shown
      ---
      duration_ms: 4.792731
      type: 'test'
      ...
    1..4
ok 75 - read record
  ---
  duration_ms: 5.116166
  type: 'suite'
  ...
# Subtest: reads log
    # Subtest: should append one JSON line per read with mode 0600 and read every record back when reads are logged
    ok 1 - should append one JSON line per read with mode 0600 and read every record back when reads are logged
      ---
      duration_ms: 0.531537
      type: 'test'
      ...
    # Subtest: should skip bad lines and give no records when the log is broken or missing
    ok 2 - should skip bad lines and give no records when the log is broken or missing
      ---
      duration_ms: 0.250499
      type: 'test'
      ...
    # Subtest: should give the sha256 hex of the file bytes when a file is hashed
    ok 3 - should give the sha256 hex of the file bytes when a file is hashed
      ---
      duration_ms: 0.619531
      type: 'test'
      ...
    1..3
ok 76 - reads log
  ---
  duration_ms: 1.53952
  type: 'suite'
  ...
# Subtest: SHOT fixture PNG
    # Subtest: should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
    ok 1 - should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
      ---
      duration_ms: 92.538013
      type: 'test'
      ...
    # Subtest: should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
    ok 2 - should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
      ---
      duration_ms: 230.639244
      type: 'test'
      ...
    # Subtest: should reject a PNG when one CRC byte is wrong
    ok 3 - should reject a PNG when one CRC byte is wrong
      ---
      duration_ms: 158.385111
      type: 'test'
      ...
    1..3
ok 77 - SHOT fixture PNG
  ---
  duration_ms: 494.724198
  type: 'suite'
  ...
1..77
# tests 159
# suites 36
# pass 159
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8822.871648
```

## Read
<!-- verify: written by verify.mjs; sha256:361a231808e8ba75 -->
env: cloud (local shell)
run: node --test skills/verify/seen.test.mjs skills/verify/image-seen.test.mjs skills/verify/image-seen.e2e.test.mjs hooks/verify-read.test.mjs skills/verify/plan.test.mjs skills/verify/section.test.mjs skills/verify/fuzz.test.mjs skills/verify/flags.test.mjs skills/verify/shot-png.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Read
```
TAP version 13
# Subtest: verify-read hook records a Read of a planned image
    # Subtest: should append the session, repo path, file hash and time when this session reads a planned image
    ok 1 - should append the session, repo path, file hash and time when this session reads a planned image
      ---
      duration_ms: 101.349022
      type: 'test'
      ...
    # Subtest: should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
    ok 2 - should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
      ---
      duration_ms: 273.363933
      type: 'test'
      ...
    1..2
ok 1 - verify-read hook records a Read of a planned image
  ---
  duration_ms: 375.468973
  type: 'suite'
  ...
# Subtest: verify-read hook ignores other reads
    # Subtest: should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
    ok 1 - should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
      ---
      duration_ms: 595.340527
      type: 'test'
      ...
    # Subtest: should record nothing when another session with no run open reads the image
    ok 2 - should record nothing when another session with no run open reads the image
      ---
      duration_ms: 197.119324
      type: 'test'
      ...
    # Subtest: should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
    ok 3 - should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
      ---
      duration_ms: 176.588417
      type: 'test'
      ...
    # Subtest: should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
    ok 4 - should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
      ---
      duration_ms: 618.225503
      type: 'test'
      ...
    # Subtest: should record nothing and stay silent when the run has no plan.json or a broken one
    ok 5 - should record nothing and stay silent when the run has no plan.json or a broken one
      ---
      duration_ms: 97.029038
      type: 'test'
      ...
    1..5
ok 2 - verify-read hook ignores other reads
  ---
  duration_ms: 1684.805622
  type: 'suite'
  ...
# Subtest: verify-read hook with a broken session marker
    # Subtest: should record nothing and exit 0 silently when the session marker has no run or repo string
    ok 1 - should record nothing and exit 0 silently when the session marker has no run or repo string
      ---
      duration_ms: 587.372683
      type: 'test'
      ...
    1..1
ok 3 - verify-read hook with a broken session marker
  ---
  duration_ms: 587.497151
  type: 'suite'
  ...
# Subtest: verify-read hook flag error
    # Subtest: should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
    ok 1 - should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
      ---
      duration_ms: 153.684801
      type: 'test'
      ...
    # Subtest: should still print the block when the flag is invalid and stdin is not JSON
    ok 2 - should still print the block when the flag is invalid and stdin is not JSON
      ---
      duration_ms: 74.027477
      type: 'test'
      ...
    1..2
ok 4 - verify-read hook flag error
  ---
  duration_ms: 227.850716
  type: 'suite'
  ...
# Subtest: verify-read hook wiring
    # Subtest: should be registered as a PostToolUse hook for Read when hooks.json is read
    ok 1 - should be registered as a PostToolUse hook for Read when hooks.json is read
      ---
      duration_ms: 0.234174
      type: 'test'
      ...
    1..1
ok 5 - verify-read hook wiring
  ---
  duration_ms: 0.311904
  type: 'suite'
  ...
# Subtest: should turn the guard on when VERIFY_GUARD_ENABLED is unset or empty (Guard)
ok 6 - should turn the guard on when VERIFY_GU
... [cut: the output was 46771 chars; the first and last 4000 are kept] ...
e want when the agent says what it saw
    ok 1 - should accept a one-line text of 20 or more characters that is not the want when the agent says what it saw
      ---
      duration_ms: 0.34523
      type: 'test'
      ...
    # Subtest: should refuse each bare word and text under 20 characters when the text says nothing
    ok 2 - should refuse each bare word and text under 20 characters when the text says nothing
      ---
      duration_ms: 0.227426
      type: 'test'
      ...
    # Subtest: should refuse text equal to want when case and spaces differ only
    ok 3 - should refuse text equal to want when case and spaces differ only
      ---
      duration_ms: 0.143246
      type: 'test'
      ...
    # Subtest: should refuse empty, multi-line and non-string text when seen is given
    ok 4 - should refuse empty, multi-line and non-string text when seen is given
      ---
      duration_ms: 0.096163
      type: 'test'
      ...
    1..4
ok 74 - seen text
  ---
  duration_ms: 0.928199
  type: 'suite'
  ...
# Subtest: read record
    # Subtest: should find the read when one record has this session, path and hash
    ok 1 - should find the read when one record has this session, path and hash
      ---
      duration_ms: 8.610549
      type: 'test'
      ...
    # Subtest: should not find the read when the session, path or hash differs
    ok 2 - should not find the read when the session, path or hash differs
      ---
      duration_ms: 0.129852
      type: 'test'
      ...
    # Subtest: should not find the read when the records are empty, not an array, or hold junk and no session is given
    ok 3 - should not find the read when the records are empty, not an array, or hold junk and no session is given
      ---
      duration_ms: 0.070682
      type: 'test'
      ...
    # Subtest: should name the Read tool, the hook and the flag when the fix is shown
    ok 4 - should name the Read tool, the hook and the flag when the fix is shown
      ---
      duration_ms: 0.103823
      type: 'test'
      ...
    1..4
ok 75 - read record
  ---
  duration_ms: 9.026262
  type: 'suite'
  ...
# Subtest: reads log
    # Subtest: should append one JSON line per read with mode 0600 and read every record back when reads are logged
    ok 1 - should append one JSON line per read with mode 0600 and read every record back when reads are logged
      ---
      duration_ms: 0.626869
      type: 'test'
      ...
    # Subtest: should skip bad lines and give no records when the log is broken or missing
    ok 2 - should skip bad lines and give no records when the log is broken or missing
      ---
      duration_ms: 0.421623
      type: 'test'
      ...
    # Subtest: should give the sha256 hex of the file bytes when a file is hashed
    ok 3 - should give the sha256 hex of the file bytes when a file is hashed
      ---
      duration_ms: 8.210615
      type: 'test'
      ...
    1..3
ok 76 - reads log
  ---
  duration_ms: 9.405983
  type: 'suite'
  ...
# Subtest: SHOT fixture PNG
    # Subtest: should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
    ok 1 - should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
      ---
      duration_ms: 99.883954
      type: 'test'
      ...
    # Subtest: should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
    ok 2 - should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
      ---
      duration_ms: 210.025773
      type: 'test'
      ...
    # Subtest: should reject a PNG when one CRC byte is wrong
    ok 3 - should reject a PNG when one CRC byte is wrong
      ---
      duration_ms: 106.071137
      type: 'test'
      ...
    1..3
ok 77 - SHOT fixture PNG
  ---
  duration_ms: 416.725046
  type: 'suite'
  ...
1..77
# tests 159
# suites 36
# pass 159
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8301.713151
```

## NoRecord
<!-- verify: written by verify.mjs; sha256:89e7c8a2c953e952 -->
env: cloud (local shell)
run: node --test skills/verify/seen.test.mjs skills/verify/image-seen.test.mjs skills/verify/image-seen.e2e.test.mjs hooks/verify-read.test.mjs skills/verify/plan.test.mjs skills/verify/section.test.mjs skills/verify/fuzz.test.mjs skills/verify/flags.test.mjs skills/verify/shot-png.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with NoRecord
```
TAP version 13
# Subtest: verify-read hook records a Read of a planned image
    # Subtest: should append the session, repo path, file hash and time when this session reads a planned image
    ok 1 - should append the session, repo path, file hash and time when this session reads a planned image
      ---
      duration_ms: 183.006222
      type: 'test'
      ...
    # Subtest: should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
    ok 2 - should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
      ---
      duration_ms: 263.998494
      type: 'test'
      ...
    1..2
ok 1 - verify-read hook records a Read of a planned image
  ---
  duration_ms: 447.77799
  type: 'suite'
  ...
# Subtest: verify-read hook ignores other reads
    # Subtest: should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
    ok 1 - should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
      ---
      duration_ms: 432.474974
      type: 'test'
      ...
    # Subtest: should record nothing when another session with no run open reads the image
    ok 2 - should record nothing when another session with no run open reads the image
      ---
      duration_ms: 321.084365
      type: 'test'
      ...
    # Subtest: should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
    ok 3 - should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
      ---
      duration_ms: 151.554584
      type: 'test'
      ...
    # Subtest: should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
    ok 4 - should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
      ---
      duration_ms: 557.928745
      type: 'test'
      ...
    # Subtest: should record nothing and stay silent when the run has no plan.json or a broken one
    ok 5 - should record nothing and stay silent when the run has no plan.json or a broken one
      ---
      duration_ms: 68.189715
      type: 'test'
      ...
    1..5
ok 2 - verify-read hook ignores other reads
  ---
  duration_ms: 1531.759151
  type: 'suite'
  ...
# Subtest: verify-read hook with a broken session marker
    # Subtest: should record nothing and exit 0 silently when the session marker has no run or repo string
    ok 1 - should record nothing and exit 0 silently when the session marker has no run or repo string
      ---
      duration_ms: 715.387393
      type: 'test'
      ...
    1..1
ok 3 - verify-read hook with a broken session marker
  ---
  duration_ms: 715.550792
  type: 'suite'
  ...
# Subtest: verify-read hook flag error
    # Subtest: should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
    ok 1 - should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
      ---
      duration_ms: 93.183708
      type: 'test'
      ...
    # Subtest: should still print the block when the flag is invalid and stdin is not JSON
    ok 2 - should still print the block when the flag is invalid and stdin is not JSON
      ---
      duration_ms: 114.092504
      type: 'test'
      ...
    1..2
ok 4 - verify-read hook flag error
  ---
  duration_ms: 207.457633
  type: 'suite'
  ...
# Subtest: verify-read hook wiring
    # Subtest: should be registered as a PostToolUse hook for Read when hooks.json is read
    ok 1 - should be registered as a PostToolUse hook for Read when hooks.json is read
      ---
      duration_ms: 0.215169
      type: 'test'
      ...
    1..1
ok 5 - verify-read hook wiring
  ---
  duration_ms: 0.286535
  type: 'suite'
  ...
# Subtest: should turn the guard on when VERIFY_GUARD_ENABLED is unset or empty (Guard)
ok 6 - should turn the guard on when VERIFY_GUA
... [cut: the output was 46757 chars; the first and last 4000 are kept] ...
 want when the agent says what it saw
    ok 1 - should accept a one-line text of 20 or more characters that is not the want when the agent says what it saw
      ---
      duration_ms: 0.370737
      type: 'test'
      ...
    # Subtest: should refuse each bare word and text under 20 characters when the text says nothing
    ok 2 - should refuse each bare word and text under 20 characters when the text says nothing
      ---
      duration_ms: 0.179005
      type: 'test'
      ...
    # Subtest: should refuse text equal to want when case and spaces differ only
    ok 3 - should refuse text equal to want when case and spaces differ only
      ---
      duration_ms: 0.07127
      type: 'test'
      ...
    # Subtest: should refuse empty, multi-line and non-string text when seen is given
    ok 4 - should refuse empty, multi-line and non-string text when seen is given
      ---
      duration_ms: 0.066808
      type: 'test'
      ...
    1..4
ok 74 - seen text
  ---
  duration_ms: 0.781404
  type: 'suite'
  ...
# Subtest: read record
    # Subtest: should find the read when one record has this session, path and hash
    ok 1 - should find the read when one record has this session, path and hash
      ---
      duration_ms: 13.68573
      type: 'test'
      ...
    # Subtest: should not find the read when the session, path or hash differs
    ok 2 - should not find the read when the session, path or hash differs
      ---
      duration_ms: 0.108522
      type: 'test'
      ...
    # Subtest: should not find the read when the records are empty, not an array, or hold junk and no session is given
    ok 3 - should not find the read when the records are empty, not an array, or hold junk and no session is given
      ---
      duration_ms: 0.069074
      type: 'test'
      ...
    # Subtest: should name the Read tool, the hook and the flag when the fix is shown
    ok 4 - should name the Read tool, the hook and the flag when the fix is shown
      ---
      duration_ms: 0.119387
      type: 'test'
      ...
    1..4
ok 75 - read record
  ---
  duration_ms: 14.083739
  type: 'suite'
  ...
# Subtest: reads log
    # Subtest: should append one JSON line per read with mode 0600 and read every record back when reads are logged
    ok 1 - should append one JSON line per read with mode 0600 and read every record back when reads are logged
      ---
      duration_ms: 0.672423
      type: 'test'
      ...
    # Subtest: should skip bad lines and give no records when the log is broken or missing
    ok 2 - should skip bad lines and give no records when the log is broken or missing
      ---
      duration_ms: 0.288241
      type: 'test'
      ...
    # Subtest: should give the sha256 hex of the file bytes when a file is hashed
    ok 3 - should give the sha256 hex of the file bytes when a file is hashed
      ---
      duration_ms: 0.626141
      type: 'test'
      ...
    1..3
ok 76 - reads log
  ---
  duration_ms: 1.734261
  type: 'suite'
  ...
# Subtest: SHOT fixture PNG
    # Subtest: should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
    ok 1 - should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
      ---
      duration_ms: 132.014018
      type: 'test'
      ...
    # Subtest: should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
    ok 2 - should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
      ---
      duration_ms: 283.626288
      type: 'test'
      ...
    # Subtest: should reject a PNG when one CRC byte is wrong
    ok 3 - should reject a PNG when one CRC byte is wrong
      ---
      duration_ms: 99.301654
      type: 'test'
      ...
    1..3
ok 77 - SHOT fixture PNG
  ---
  duration_ms: 519.914129
  type: 'suite'
  ...
1..77
# tests 159
# suites 36
# pass 159
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8009.059562
```

## SeenText
<!-- verify: written by verify.mjs; sha256:fe71eff0202a5bed -->
env: cloud (local shell)
run: node --test skills/verify/seen.test.mjs skills/verify/image-seen.test.mjs skills/verify/image-seen.e2e.test.mjs hooks/verify-read.test.mjs skills/verify/plan.test.mjs skills/verify/section.test.mjs skills/verify/fuzz.test.mjs skills/verify/flags.test.mjs skills/verify/shot-png.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with SeenText
```
TAP version 13
# Subtest: verify-read hook records a Read of a planned image
    # Subtest: should append the session, repo path, file hash and time when this session reads a planned image
    ok 1 - should append the session, repo path, file hash and time when this session reads a planned image
      ---
      duration_ms: 161.654998
      type: 'test'
      ...
    # Subtest: should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
    ok 2 - should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
      ---
      duration_ms: 333.486081
      type: 'test'
      ...
    1..2
ok 1 - verify-read hook records a Read of a planned image
  ---
  duration_ms: 495.953169
  type: 'suite'
  ...
# Subtest: verify-read hook ignores other reads
    # Subtest: should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
    ok 1 - should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
      ---
      duration_ms: 442.324196
      type: 'test'
      ...
    # Subtest: should record nothing when another session with no run open reads the image
    ok 2 - should record nothing when another session with no run open reads the image
      ---
      duration_ms: 193.497532
      type: 'test'
      ...
    # Subtest: should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
    ok 3 - should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
      ---
      duration_ms: 160.064367
      type: 'test'
      ...
    # Subtest: should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
    ok 4 - should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
      ---
      duration_ms: 762.591026
      type: 'test'
      ...
    # Subtest: should record nothing and stay silent when the run has no plan.json or a broken one
    ok 5 - should record nothing and stay silent when the run has no plan.json or a broken one
      ---
      duration_ms: 150.121705
      type: 'test'
      ...
    1..5
ok 2 - verify-read hook ignores other reads
  ---
  duration_ms: 1709.108726
  type: 'suite'
  ...
# Subtest: verify-read hook with a broken session marker
    # Subtest: should record nothing and exit 0 silently when the session marker has no run or repo string
    ok 1 - should record nothing and exit 0 silently when the session marker has no run or repo string
      ---
      duration_ms: 719.574135
      type: 'test'
      ...
    1..1
ok 3 - verify-read hook with a broken session marker
  ---
  duration_ms: 719.733807
  type: 'suite'
  ...
# Subtest: verify-read hook flag error
    # Subtest: should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
    ok 1 - should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
      ---
      duration_ms: 67.97008
      type: 'test'
      ...
    # Subtest: should still print the block when the flag is invalid and stdin is not JSON
    ok 2 - should still print the block when the flag is invalid and stdin is not JSON
      ---
      duration_ms: 74.99944
      type: 'test'
      ...
    1..2
ok 4 - verify-read hook flag error
  ---
  duration_ms: 143.128288
  type: 'suite'
  ...
# Subtest: verify-read hook wiring
    # Subtest: should be registered as a PostToolUse hook for Read when hooks.json is read
    ok 1 - should be registered as a PostToolUse hook for Read when hooks.json is read
      ---
      duration_ms: 0.242842
      type: 'test'
      ...
    1..1
ok 5 - verify-read hook wiring
  ---
  duration_ms: 0.360941
  type: 'suite'
  ...
# Subtest: should turn the guard on when VERIFY_GUARD_ENABLED is unset or empty (Guard)
ok 6 - should turn the guard on when VERIFY_GUAR
... [cut: the output was 46776 chars; the first and last 4000 are kept] ...
 want when the agent says what it saw
    ok 1 - should accept a one-line text of 20 or more characters that is not the want when the agent says what it saw
      ---
      duration_ms: 3.940381
      type: 'test'
      ...
    # Subtest: should refuse each bare word and text under 20 characters when the text says nothing
    ok 2 - should refuse each bare word and text under 20 characters when the text says nothing
      ---
      duration_ms: 0.313098
      type: 'test'
      ...
    # Subtest: should refuse text equal to want when case and spaces differ only
    ok 3 - should refuse text equal to want when case and spaces differ only
      ---
      duration_ms: 0.069999
      type: 'test'
      ...
    # Subtest: should refuse empty, multi-line and non-string text when seen is given
    ok 4 - should refuse empty, multi-line and non-string text when seen is given
      ---
      duration_ms: 0.066905
      type: 'test'
      ...
    1..4
ok 74 - seen text
  ---
  duration_ms: 4.508008
  type: 'suite'
  ...
# Subtest: read record
    # Subtest: should find the read when one record has this session, path and hash
    ok 1 - should find the read when one record has this session, path and hash
      ---
      duration_ms: 0.103046
      type: 'test'
      ...
    # Subtest: should not find the read when the session, path or hash differs
    ok 2 - should not find the read when the session, path or hash differs
      ---
      duration_ms: 0.047158
      type: 'test'
      ...
    # Subtest: should not find the read when the records are empty, not an array, or hold junk and no session is given
    ok 3 - should not find the read when the records are empty, not an array, or hold junk and no session is given
      ---
      duration_ms: 0.038398
      type: 'test'
      ...
    # Subtest: should name the Read tool, the hook and the flag when the fix is shown
    ok 4 - should name the Read tool, the hook and the flag when the fix is shown
      ---
      duration_ms: 0.071713
      type: 'test'
      ...
    1..4
ok 75 - read record
  ---
  duration_ms: 0.313425
  type: 'suite'
  ...
# Subtest: reads log
    # Subtest: should append one JSON line per read with mode 0600 and read every record back when reads are logged
    ok 1 - should append one JSON line per read with mode 0600 and read every record back when reads are logged
      ---
      duration_ms: 1.525722
      type: 'test'
      ...
    # Subtest: should skip bad lines and give no records when the log is broken or missing
    ok 2 - should skip bad lines and give no records when the log is broken or missing
      ---
      duration_ms: 0.285707
      type: 'test'
      ...
    # Subtest: should give the sha256 hex of the file bytes when a file is hashed
    ok 3 - should give the sha256 hex of the file bytes when a file is hashed
      ---
      duration_ms: 2.690743
      type: 'test'
      ...
    1..3
ok 76 - reads log
  ---
  duration_ms: 4.632536
  type: 'suite'
  ...
# Subtest: SHOT fixture PNG
    # Subtest: should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
    ok 1 - should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
      ---
      duration_ms: 125.063342
      type: 'test'
      ...
    # Subtest: should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
    ok 2 - should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
      ---
      duration_ms: 151.519336
      type: 'test'
      ...
    # Subtest: should reject a PNG when one CRC byte is wrong
    ok 3 - should reject a PNG when one CRC byte is wrong
      ---
      duration_ms: 94.431676
      type: 'test'
      ...
    1..3
ok 77 - SHOT fixture PNG
  ---
  duration_ms: 371.750744
  type: 'suite'
  ...
1..77
# tests 159
# suites 36
# pass 159
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8267.824982
```

## Kinds
<!-- verify: written by verify.mjs; sha256:219b7b1e8a31517d -->
env: cloud (local shell)
run: node --test skills/verify/seen.test.mjs skills/verify/image-seen.test.mjs skills/verify/image-seen.e2e.test.mjs hooks/verify-read.test.mjs skills/verify/plan.test.mjs skills/verify/section.test.mjs skills/verify/fuzz.test.mjs skills/verify/flags.test.mjs skills/verify/shot-png.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Kinds
```
TAP version 13
# Subtest: verify-read hook records a Read of a planned image
    # Subtest: should append the session, repo path, file hash and time when this session reads a planned image
    ok 1 - should append the session, repo path, file hash and time when this session reads a planned image
      ---
      duration_ms: 129.109838
      type: 'test'
      ...
    # Subtest: should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
    ok 2 - should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
      ---
      duration_ms: 224.670259
      type: 'test'
      ...
    1..2
ok 1 - verify-read hook records a Read of a planned image
  ---
  duration_ms: 354.405821
  type: 'suite'
  ...
# Subtest: verify-read hook ignores other reads
    # Subtest: should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
    ok 1 - should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
      ---
      duration_ms: 603.324716
      type: 'test'
      ...
    # Subtest: should record nothing when another session with no run open reads the image
    ok 2 - should record nothing when another session with no run open reads the image
      ---
      duration_ms: 332.614118
      type: 'test'
      ...
    # Subtest: should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
    ok 3 - should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
      ---
      duration_ms: 189.602981
      type: 'test'
      ...
    # Subtest: should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
    ok 4 - should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
      ---
      duration_ms: 887.796684
      type: 'test'
      ...
    # Subtest: should record nothing and stay silent when the run has no plan.json or a broken one
    ok 5 - should record nothing and stay silent when the run has no plan.json or a broken one
      ---
      duration_ms: 134.098125
      type: 'test'
      ...
    1..5
ok 2 - verify-read hook ignores other reads
  ---
  duration_ms: 2147.951761
  type: 'suite'
  ...
# Subtest: verify-read hook with a broken session marker
    # Subtest: should record nothing and exit 0 silently when the session marker has no run or repo string
    ok 1 - should record nothing and exit 0 silently when the session marker has no run or repo string
      ---
      duration_ms: 828.838148
      type: 'test'
      ...
    1..1
ok 3 - verify-read hook with a broken session marker
  ---
  duration_ms: 828.97235
  type: 'suite'
  ...
# Subtest: verify-read hook flag error
    # Subtest: should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
    ok 1 - should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
      ---
      duration_ms: 164.441808
      type: 'test'
      ...
    # Subtest: should still print the block when the flag is invalid and stdin is not JSON
    ok 2 - should still print the block when the flag is invalid and stdin is not JSON
      ---
      duration_ms: 107.51117
      type: 'test'
      ...
    1..2
ok 4 - verify-read hook flag error
  ---
  duration_ms: 272.102455
  type: 'suite'
  ...
# Subtest: verify-read hook wiring
    # Subtest: should be registered as a PostToolUse hook for Read when hooks.json is read
    ok 1 - should be registered as a PostToolUse hook for Read when hooks.json is read
      ---
      duration_ms: 0.312463
      type: 'test'
      ...
    1..1
ok 5 - verify-read hook wiring
  ---
  duration_ms: 0.47597
  type: 'suite'
  ...
# Subtest: should turn the guard on when VERIFY_GUARD_ENABLED is unset or empty (Guard)
ok 6 - should turn the guard on when VERIFY_GUA
... [cut: the output was 46759 chars; the first and last 4000 are kept] ...
e want when the agent says what it saw
    ok 1 - should accept a one-line text of 20 or more characters that is not the want when the agent says what it saw
      ---
      duration_ms: 0.206089
      type: 'test'
      ...
    # Subtest: should refuse each bare word and text under 20 characters when the text says nothing
    ok 2 - should refuse each bare word and text under 20 characters when the text says nothing
      ---
      duration_ms: 0.141062
      type: 'test'
      ...
    # Subtest: should refuse text equal to want when case and spaces differ only
    ok 3 - should refuse text equal to want when case and spaces differ only
      ---
      duration_ms: 0.050622
      type: 'test'
      ...
    # Subtest: should refuse empty, multi-line and non-string text when seen is given
    ok 4 - should refuse empty, multi-line and non-string text when seen is given
      ---
      duration_ms: 0.057446
      type: 'test'
      ...
    1..4
ok 74 - seen text
  ---
  duration_ms: 0.524496
  type: 'suite'
  ...
# Subtest: read record
    # Subtest: should find the read when one record has this session, path and hash
    ok 1 - should find the read when one record has this session, path and hash
      ---
      duration_ms: 0.136953
      type: 'test'
      ...
    # Subtest: should not find the read when the session, path or hash differs
    ok 2 - should not find the read when the session, path or hash differs
      ---
      duration_ms: 0.057404
      type: 'test'
      ...
    # Subtest: should not find the read when the records are empty, not an array, or hold junk and no session is given
    ok 3 - should not find the read when the records are empty, not an array, or hold junk and no session is given
      ---
      duration_ms: 0.042171
      type: 'test'
      ...
    # Subtest: should name the Read tool, the hook and the flag when the fix is shown
    ok 4 - should name the Read tool, the hook and the flag when the fix is shown
      ---
      duration_ms: 0.074287
      type: 'test'
      ...
    1..4
ok 75 - read record
  ---
  duration_ms: 0.363225
  type: 'suite'
  ...
# Subtest: reads log
    # Subtest: should append one JSON line per read with mode 0600 and read every record back when reads are logged
    ok 1 - should append one JSON line per read with mode 0600 and read every record back when reads are logged
      ---
      duration_ms: 0.510124
      type: 'test'
      ...
    # Subtest: should skip bad lines and give no records when the log is broken or missing
    ok 2 - should skip bad lines and give no records when the log is broken or missing
      ---
      duration_ms: 0.288847
      type: 'test'
      ...
    # Subtest: should give the sha256 hex of the file bytes when a file is hashed
    ok 3 - should give the sha256 hex of the file bytes when a file is hashed
      ---
      duration_ms: 0.624321
      type: 'test'
      ...
    1..3
ok 76 - reads log
  ---
  duration_ms: 5.587918
  type: 'suite'
  ...
# Subtest: SHOT fixture PNG
    # Subtest: should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
    ok 1 - should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
      ---
      duration_ms: 80.639105
      type: 'test'
      ...
    # Subtest: should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
    ok 2 - should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
      ---
      duration_ms: 115.988588
      type: 'test'
      ...
    # Subtest: should reject a PNG when one CRC byte is wrong
    ok 3 - should reject a PNG when one CRC byte is wrong
      ---
      duration_ms: 66.333276
      type: 'test'
      ...
    1..3
ok 77 - SHOT fixture PNG
  ---
  duration_ms: 270.395535
  type: 'suite'
  ...
1..77
# tests 159
# suites 36
# pass 159
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8234.610798
```

## Stale
<!-- verify: written by verify.mjs; sha256:18138251360a204d -->
env: cloud (local shell)
run: node --test skills/verify/seen.test.mjs skills/verify/image-seen.test.mjs skills/verify/image-seen.e2e.test.mjs hooks/verify-read.test.mjs skills/verify/plan.test.mjs skills/verify/section.test.mjs skills/verify/fuzz.test.mjs skills/verify/flags.test.mjs skills/verify/shot-png.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Stale
```
TAP version 13
# Subtest: verify-read hook records a Read of a planned image
    # Subtest: should append the session, repo path, file hash and time when this session reads a planned image
    ok 1 - should append the session, repo path, file hash and time when this session reads a planned image
      ---
      duration_ms: 35.836375
      type: 'test'
      ...
    # Subtest: should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
    ok 2 - should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
      ---
      duration_ms: 151.165551
      type: 'test'
      ...
    1..2
ok 1 - verify-read hook records a Read of a planned image
  ---
  duration_ms: 187.625229
  type: 'suite'
  ...
# Subtest: verify-read hook ignores other reads
    # Subtest: should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
    ok 1 - should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
      ---
      duration_ms: 339.902155
      type: 'test'
      ...
    # Subtest: should record nothing when another session with no run open reads the image
    ok 2 - should record nothing when another session with no run open reads the image
      ---
      duration_ms: 88.500921
      type: 'test'
      ...
    # Subtest: should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
    ok 3 - should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
      ---
      duration_ms: 168.50825
      type: 'test'
      ...
    # Subtest: should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
    ok 4 - should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
      ---
      duration_ms: 345.937002
      type: 'test'
      ...
    # Subtest: should record nothing and stay silent when the run has no plan.json or a broken one
    ok 5 - should record nothing and stay silent when the run has no plan.json or a broken one
      ---
      duration_ms: 77.787272
      type: 'test'
      ...
    1..5
ok 2 - verify-read hook ignores other reads
  ---
  duration_ms: 1021.159544
  type: 'suite'
  ...
# Subtest: verify-read hook with a broken session marker
    # Subtest: should record nothing and exit 0 silently when the session marker has no run or repo string
    ok 1 - should record nothing and exit 0 silently when the session marker has no run or repo string
      ---
      duration_ms: 496.407003
      type: 'test'
      ...
    1..1
ok 3 - verify-read hook with a broken session marker
  ---
  duration_ms: 496.557327
  type: 'suite'
  ...
# Subtest: verify-read hook flag error
    # Subtest: should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
    ok 1 - should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
      ---
      duration_ms: 107.320417
      type: 'test'
      ...
    # Subtest: should still print the block when the flag is invalid and stdin is not JSON
    ok 2 - should still print the block when the flag is invalid and stdin is not JSON
      ---
      duration_ms: 48.298795
      type: 'test'
      ...
    1..2
ok 4 - verify-read hook flag error
  ---
  duration_ms: 155.771778
  type: 'suite'
  ...
# Subtest: verify-read hook wiring
    # Subtest: should be registered as a PostToolUse hook for Read when hooks.json is read
    ok 1 - should be registered as a PostToolUse hook for Read when hooks.json is read
      ---
      duration_ms: 0.277424
      type: 'test'
      ...
    1..1
ok 5 - verify-read hook wiring
  ---
  duration_ms: 0.411055
  type: 'suite'
  ...
# Subtest: should turn the guard on when VERIFY_GUARD_ENABLED is unset or empty (Guard)
ok 6 - should turn the guard on when VERIFY_GUARD
... [cut: the output was 46758 chars; the first and last 4000 are kept] ...
 want when the agent says what it saw
    ok 1 - should accept a one-line text of 20 or more characters that is not the want when the agent says what it saw
      ---
      duration_ms: 0.376071
      type: 'test'
      ...
    # Subtest: should refuse each bare word and text under 20 characters when the text says nothing
    ok 2 - should refuse each bare word and text under 20 characters when the text says nothing
      ---
      duration_ms: 0.229941
      type: 'test'
      ...
    # Subtest: should refuse text equal to want when case and spaces differ only
    ok 3 - should refuse text equal to want when case and spaces differ only
      ---
      duration_ms: 0.078749
      type: 'test'
      ...
    # Subtest: should refuse empty, multi-line and non-string text when seen is given
    ok 4 - should refuse empty, multi-line and non-string text when seen is given
      ---
      duration_ms: 0.087082
      type: 'test'
      ...
    1..4
ok 74 - seen text
  ---
  duration_ms: 0.889732
  type: 'suite'
  ...
# Subtest: read record
    # Subtest: should find the read when one record has this session, path and hash
    ok 1 - should find the read when one record has this session, path and hash
      ---
      duration_ms: 0.133287
      type: 'test'
      ...
    # Subtest: should not find the read when the session, path or hash differs
    ok 2 - should not find the read when the session, path or hash differs
      ---
      duration_ms: 0.068742
      type: 'test'
      ...
    # Subtest: should not find the read when the records are empty, not an array, or hold junk and no session is given
    ok 3 - should not find the read when the records are empty, not an array, or hold junk and no session is given
      ---
      duration_ms: 0.118191
      type: 'test'
      ...
    # Subtest: should name the Read tool, the hook and the flag when the fix is shown
    ok 4 - should name the Read tool, the hook and the flag when the fix is shown
      ---
      duration_ms: 1.332388
      type: 'test'
      ...
    1..4
ok 75 - read record
  ---
  duration_ms: 1.930081
  type: 'suite'
  ...
# Subtest: reads log
    # Subtest: should append one JSON line per read with mode 0600 and read every record back when reads are logged
    ok 1 - should append one JSON line per read with mode 0600 and read every record back when reads are logged
      ---
      duration_ms: 0.863165
      type: 'test'
      ...
    # Subtest: should skip bad lines and give no records when the log is broken or missing
    ok 2 - should skip bad lines and give no records when the log is broken or missing
      ---
      duration_ms: 0.388387
      type: 'test'
      ...
    # Subtest: should give the sha256 hex of the file bytes when a file is hashed
    ok 3 - should give the sha256 hex of the file bytes when a file is hashed
      ---
      duration_ms: 0.799532
      type: 'test'
      ...
    1..3
ok 76 - reads log
  ---
  duration_ms: 4.790841
  type: 'suite'
  ...
# Subtest: SHOT fixture PNG
    # Subtest: should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
    ok 1 - should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
      ---
      duration_ms: 115.278708
      type: 'test'
      ...
    # Subtest: should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
    ok 2 - should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
      ---
      duration_ms: 179.430381
      type: 'test'
      ...
    # Subtest: should reject a PNG when one CRC byte is wrong
    ok 3 - should reject a PNG when one CRC byte is wrong
      ---
      duration_ms: 77.753441
      type: 'test'
      ...
    1..3
ok 77 - SHOT fixture PNG
  ---
  duration_ms: 373.136743
  type: 'suite'
  ...
1..77
# tests 159
# suites 36
# pass 159
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 6873.830959
```

## Empty
<!-- verify: written by verify.mjs; sha256:c4ea8b8d02db9b1a -->
env: cloud (local shell)
run: node --test skills/verify/seen.test.mjs skills/verify/image-seen.test.mjs skills/verify/image-seen.e2e.test.mjs hooks/verify-read.test.mjs skills/verify/plan.test.mjs skills/verify/section.test.mjs skills/verify/fuzz.test.mjs skills/verify/flags.test.mjs skills/verify/shot-png.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Empty
```
TAP version 13
# Subtest: verify-read hook records a Read of a planned image
    # Subtest: should append the session, repo path, file hash and time when this session reads a planned image
    ok 1 - should append the session, repo path, file hash and time when this session reads a planned image
      ---
      duration_ms: 68.799446
      type: 'test'
      ...
    # Subtest: should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
    ok 2 - should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
      ---
      duration_ms: 233.700157
      type: 'test'
      ...
    1..2
ok 1 - verify-read hook records a Read of a planned image
  ---
  duration_ms: 303.272752
  type: 'suite'
  ...
# Subtest: verify-read hook ignores other reads
    # Subtest: should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
    ok 1 - should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
      ---
      duration_ms: 348.976695
      type: 'test'
      ...
    # Subtest: should record nothing when another session with no run open reads the image
    ok 2 - should record nothing when another session with no run open reads the image
      ---
      duration_ms: 188.229893
      type: 'test'
      ...
    # Subtest: should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
    ok 3 - should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
      ---
      duration_ms: 82.028537
      type: 'test'
      ...
    # Subtest: should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
    ok 4 - should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
      ---
      duration_ms: 716.708659
      type: 'test'
      ...
    # Subtest: should record nothing and stay silent when the run has no plan.json or a broken one
    ok 5 - should record nothing and stay silent when the run has no plan.json or a broken one
      ---
      duration_ms: 67.48816
      type: 'test'
      ...
    1..5
ok 2 - verify-read hook ignores other reads
  ---
  duration_ms: 1409.461113
  type: 'suite'
  ...
# Subtest: verify-read hook with a broken session marker
    # Subtest: should record nothing and exit 0 silently when the session marker has no run or repo string
    ok 1 - should record nothing and exit 0 silently when the session marker has no run or repo string
      ---
      duration_ms: 650.986773
      type: 'test'
      ...
    1..1
ok 3 - verify-read hook with a broken session marker
  ---
  duration_ms: 651.108136
  type: 'suite'
  ...
# Subtest: verify-read hook flag error
    # Subtest: should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
    ok 1 - should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
      ---
      duration_ms: 84.466747
      type: 'test'
      ...
    # Subtest: should still print the block when the flag is invalid and stdin is not JSON
    ok 2 - should still print the block when the flag is invalid and stdin is not JSON
      ---
      duration_ms: 66.095226
      type: 'test'
      ...
    1..2
ok 4 - verify-read hook flag error
  ---
  duration_ms: 150.702653
  type: 'suite'
  ...
# Subtest: verify-read hook wiring
    # Subtest: should be registered as a PostToolUse hook for Read when hooks.json is read
    ok 1 - should be registered as a PostToolUse hook for Read when hooks.json is read
      ---
      duration_ms: 0.3196
      type: 'test'
      ...
    1..1
ok 5 - verify-read hook wiring
  ---
  duration_ms: 0.410119
  type: 'suite'
  ...
# Subtest: should turn the guard on when VERIFY_GUARD_ENABLED is unset or empty (Guard)
ok 6 - should turn the guard on when VERIFY_GUARD_EN
... [cut: the output was 46751 chars; the first and last 4000 are kept] ...
e want when the agent says what it saw
    ok 1 - should accept a one-line text of 20 or more characters that is not the want when the agent says what it saw
      ---
      duration_ms: 0.222556
      type: 'test'
      ...
    # Subtest: should refuse each bare word and text under 20 characters when the text says nothing
    ok 2 - should refuse each bare word and text under 20 characters when the text says nothing
      ---
      duration_ms: 0.145744
      type: 'test'
      ...
    # Subtest: should refuse text equal to want when case and spaces differ only
    ok 3 - should refuse text equal to want when case and spaces differ only
      ---
      duration_ms: 0.106595
      type: 'test'
      ...
    # Subtest: should refuse empty, multi-line and non-string text when seen is given
    ok 4 - should refuse empty, multi-line and non-string text when seen is given
      ---
      duration_ms: 0.067913
      type: 'test'
      ...
    1..4
ok 74 - seen text
  ---
  duration_ms: 0.627738
  type: 'suite'
  ...
# Subtest: read record
    # Subtest: should find the read when one record has this session, path and hash
    ok 1 - should find the read when one record has this session, path and hash
      ---
      duration_ms: 0.093884
      type: 'test'
      ...
    # Subtest: should not find the read when the session, path or hash differs
    ok 2 - should not find the read when the session, path or hash differs
      ---
      duration_ms: 0.046942
      type: 'test'
      ...
    # Subtest: should not find the read when the records are empty, not an array, or hold junk and no session is given
    ok 3 - should not find the read when the records are empty, not an array, or hold junk and no session is given
      ---
      duration_ms: 0.037703
      type: 'test'
      ...
    # Subtest: should name the Read tool, the hook and the flag when the fix is shown
    ok 4 - should name the Read tool, the hook and the flag when the fix is shown
      ---
      duration_ms: 0.071433
      type: 'test'
      ...
    1..4
ok 75 - read record
  ---
  duration_ms: 0.301724
  type: 'suite'
  ...
# Subtest: reads log
    # Subtest: should append one JSON line per read with mode 0600 and read every record back when reads are logged
    ok 1 - should append one JSON line per read with mode 0600 and read every record back when reads are logged
      ---
      duration_ms: 0.575933
      type: 'test'
      ...
    # Subtest: should skip bad lines and give no records when the log is broken or missing
    ok 2 - should skip bad lines and give no records when the log is broken or missing
      ---
      duration_ms: 0.250659
      type: 'test'
      ...
    # Subtest: should give the sha256 hex of the file bytes when a file is hashed
    ok 3 - should give the sha256 hex of the file bytes when a file is hashed
      ---
      duration_ms: 0.494643
      type: 'test'
      ...
    1..3
ok 76 - reads log
  ---
  duration_ms: 1.417283
  type: 'suite'
  ...
# Subtest: SHOT fixture PNG
    # Subtest: should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
    ok 1 - should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
      ---
      duration_ms: 95.070676
      type: 'test'
      ...
    # Subtest: should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
    ok 2 - should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
      ---
      duration_ms: 119.82363
      type: 'test'
      ...
    # Subtest: should reject a PNG when one CRC byte is wrong
    ok 3 - should reject a PNG when one CRC byte is wrong
      ---
      duration_ms: 108.592826
      type: 'test'
      ...
    1..3
ok 77 - SHOT fixture PNG
  ---
  duration_ms: 324.350483
  type: 'suite'
  ...
1..77
# tests 159
# suites 36
# pass 159
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 6751.041884
```

## Flag
<!-- verify: written by verify.mjs; sha256:cc8445d4b17095e9 -->
env: cloud (local shell)
run: node skills/verify/verify.mjs claims --base origin/main
result: pass
expect: exit 0; regex /"base":"origin\/main"/
```
--- 1/3 VERIFY_IMAGE_SEEN_ENABLED unset (default true): exit 0 ---
{"ok":true,"base":"origin/main","flags":[{"name":"VERIFY_IMAGE_SEEN_ENABLED","file":"README.md"},{"name":"VERIFY_GUARD_ENABLED","file":"docs/adr/0027-verify-image-seen.md"},{"name":"VERIFY_REVIEW_HTML_ENABLED","file":"skills/verify/flags.mjs"},{"name":"SEEN_MIN","file":"skills/verify/fuzz.test.mjs"}],"options":[{"name":"--empty","file":"skills/verify/fixture.mjs"},{"name":"--slug","file":"skills/verify/image-seen.e2e.test.mjs"},{"name":"--id","file":"skills/verify/image-seen.e2e.test.mjs"},{"name":"--text","file":"skills/verify/image-seen.e2e.test.mjs"},{"name":"--only","file":"skills/verify/image-seen.e2e.test.mjs"},{"name":"--base","file":"skills/verify/image-seen.e2e.test.mjs"},{"name":"--from","file":"skills/verify/image-seen.e2e.test.mjs"},{"name":"--exit","file":"skills/verify/image-seen.e2e.test.mjs"},{"name":"--test","file":"skills/verify/section.test.mjs"},{"name":"--repo","file":"skills/verify/verify.mjs"},{"name":"--dod","file":"skills/verify/verify.mjs"},{"name":"--file","file":"skills/verify/verify.mjs"}],"configKeys":[{"key":"version","file":".claude-plugin/plugin.json"},{"key":"rule","file":".ratchet.json"},{"key":"file","file":".ratchet.json"},{"key":"from","file":".ratchet.json"},{"key":"to","file":".ratchet.json"},{"key":"reason","file":".ratchet.json"},{"key":"time","file":".ratchet.json"},{"key":"matcher","file":"hooks/hooks.json"},{"key":"hooks","file":"hooks/hooks.json"},{"key":"type","file":"hooks/hooks.json"},{"key":"command","file":"hooks/hooks.json"},{"key":"timeout","file":"hooks/hooks.json"}],"next":"ask the user to confirm each claim; save the answers in answers.md and the claims in claims.json"}
--- 2/3 VERIFY_IMAGE_SEEN_ENABLED=false: exit 0 ---
{"ok":true,"base":"origin/main","flags":[{"name":"VERIFY_IMAGE_SEEN_ENABLED","file":"README.md"},{"name":"VERIFY_GUARD_ENABLED","file":"docs/adr/0027-verify-image-seen.md"},{"name":"VERIFY_REVIEW_HTML_ENABLED","file":"skills/verify/flags.mjs"},{"name":"SEEN_MIN","file":"skills/verify/fuzz.test.mjs"}],"options":[{"name":"--empty","file":"skills/verify/fixture.mjs"},{"name":"--slug","file":"skills/verify/image-seen.e2e.test.mjs"},{"name":"--id","file":"skills/verify/image-seen.e2e.test.mjs"},{"name":"--text","file":"skills/verify/image-seen.e2e.test.mjs"},{"name":"--only","file":"skills/verify/image-seen.e2e.test.mjs"},{"name":"--base","file":"skills/verify/image-seen.e2e.test.mjs"},{"name":"--from","file":"skills/verify/image-seen.e2e.test.mjs"},{"name":"--exit","file":"skills/verify/image-seen.e2e.test.mjs"},{"name":"--test","file":"skills/verify/section.test.mjs"},{"name":"--repo","file":"skills/verify/verify.mjs"},{"name":"--dod","file":"skills/verify/verify.mjs"},{"name":"--file","file":"skills/verify/verify.mjs"}],"configKeys":[{"key":"version","file":".claude-plugin/plugin.json"},{"key":"rule","file":".ratchet.json"},{"key":"file","file":".ratchet.json"},{"key":"from","file":".ratchet.json"},{"key":"to","file":".ratchet.json"},{"key":"reason","file":".ratchet.json"},{"key":"time","file":".ratchet.json"},{"key":"matcher","file":"hooks/hooks.json"},{"key":"hooks","file":"hooks/hooks.json"},{"key":"type","file":"hooks/hooks.json"},{"key":"command","file":"hooks/hooks.json"},{"key":"timeout","file":"hooks/hooks.json"}],"next":"ask the user to confirm each claim; save the answers in answers.md and the claims in claims.json"}
--- 3/3 VERIFY_IMAGE_SEEN_ENABLED=maybe (invalid): exit 2 ---
{"ok":false,"errors":["VERIFY_IMAGE_SEEN_ENABLED=maybe is not valid: use true or false"]}
```

## Real
<!-- verify: written by verify.mjs; sha256:457dec40deee1acf -->
env: cloud (local shell)
run: bash /mnt/project-files/verify-image-seen/realrun/run.sh
result: pass
expect: exit 0; regex /^check: verify-read hook recorded the Read$/m
```
workdir: /tmp/realrun-KjPN
--- 4-run.json (indented)
    {"ok":false,"errors":[],"ran":["Shot"],"passed":[],"failed":[],"waiting":[],"needsSeen":[{"id":"Shot","image":"out/kpi.png","want":"the tile reads Orders, last 3 months and the value 55.8M","next":"node \"/home/user/skills/skills/verify/verify.mjs\" seen --id Shot --text \"<what the image shows>\""}],"verifyFile":"/tmp/realrun-KjPN/repo/docs/verify/kpi.md","translate":"/root/.cache/verify/repo-a182f48f1390/kpi/kpi.th.md","pageWarning":"no page yet: write /root/.cache/verify/repo-a182f48f1390/kpi/kpi.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again"}
    exit=1

--- 5-seen-before-read.json (indented)
    {"ok":false,"id":"Shot","errors":["Shot: this session has no Read of out/kpi.png as it is now: open out/kpi.png with the Read tool while the plugin hook verify-read is on, then run seen again; or set VERIFY_IMAGE_SEEN_ENABLED=false for the old behaviour"]}
    exit=1

--- 7-seen.json (indented)
    {"ok":true,"id":"Shot","result":"pass","verifyFile":"/tmp/realrun-KjPN/repo/docs/verify/kpi.md"}
    exit=0

--- 8-status.json (indented)
    {"ok":true,"run":"/root/.cache/verify/repo-a182f48f1390/kpi","slug":"kpi","verifyFile":"/tmp/realrun-KjPN/repo/docs/verify/kpi.md","items":[{"id":"Shot","result":"pass","intact":true}],"errors":[],"staleSeen":[]}
    exit=0

--- kpi.md (indented)
    # Verify: kpi (ADR 0001)
    
    ## Shot
    <!-- verify: written by verify.mjs; sha256:1788710d5c7dbc5b -->
    env: cloud (local shell)
    run: node shot.cjs
    result: pass
    expect: exit 0; text "saved out/kpi.png"
    image: out/kpi.png
    want: the tile reads Orders, last 3 months and the value 55.8M
    image-sha256: 9599cb0605b194c0bd4b1bbd3dd3e5f4dd225e1f90cd6307fbf73ff7ed983e45
    seen: A bordered tile with small grey title 'Orders, last 3 months' and a large bold number 55.8M
    ```
    saved out/kpi.png
    ```
    

--- reads.jsonl
{"session":"a24e472a-46f3-490f-9f29-f0361b0dfa07","path":"out/kpi.png","sha256":"9599cb0605b194c0bd4b1bbd3dd3e5f4dd225e1f90cd6307fbf73ff7ed983e45","time":"2026-12-10T10:06:15.996Z"}
check: run left Shot waiting with exit 1
check: seen before Read refused
check: transcript has a real Read of out/kpi.png
check: verify-read hook recorded the Read
check: seen after Read accepted
check: section has result pass, want and seen
verdict: pass
```

## Ci
<!-- verify: written by verify.mjs; sha256:2f492b92d1b7facf -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/088f9aa21645f3c66360e1445042abe9a386e139/check-runs (check "node 26 on ubuntu-latest")
result: pass
expect: exit 0
```
name: node 26 on ubuntu-latest
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/48519779332/job/149059177350
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:01a3a6352538295f -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| image: items that pass with no written look at the image | all of them | 0 (when VERIFY_IMAGE_SEEN_ENABLED=true) | Waiting, Seen, Read, Real | met |
| image: items whose verify section says what the image shows | 0 | all | Section, Want, Seen | met |
