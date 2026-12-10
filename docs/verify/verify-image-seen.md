# Verify: verify-image-seen (ADR 0027)

## Want
<!-- verify: written by verify.mjs; sha256:0313c3a4231a8d76 -->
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
      duration_ms: 89.638188
      type: 'test'
      ...
    # Subtest: should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
    ok 2 - should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
      ---
      duration_ms: 317.590093
      type: 'test'
      ...
    1..2
ok 1 - verify-read hook records a Read of a planned image
  ---
  duration_ms: 408.003103
  type: 'suite'
  ...
# Subtest: verify-read hook with a symlinked planned image
    # Subtest: should record the planned path with the target bytes hash when the planned image is a symlink and the Read names it or its target
    ok 1 - should record the planned path with the target bytes hash when the planned image is a symlink and the Read names it or its target
      ---
      duration_ms: 197.28612
      type: 'test'
      ...
    1..1
ok 2 - verify-read hook with a symlinked planned image
  ---
  duration_ms: 197.423627
  type: 'suite'
  ...
# Subtest: verify-read hook ignores other reads
    # Subtest: should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
    ok 1 - should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
      ---
      duration_ms: 533.852217
      type: 'test'
      ...
    # Subtest: should record nothing when another session with no run open reads the image
    ok 2 - should record nothing when another session with no run open reads the image
      ---
      duration_ms: 200.03024
      type: 'test'
      ...
    # Subtest: should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
    ok 3 - should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
      ---
      duration_ms: 169.633808
      type: 'test'
      ...
    # Subtest: should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
    ok 4 - should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
      ---
      duration_ms: 790.643881
      type: 'test'
      ...
    # Subtest: should record nothing and stay silent when the run has no plan.json or a broken one
    ok 5 - should record nothing and stay silent when the run has no plan.json or a broken one
      ---
      duration_ms: 56.647998
      type: 'test'
      ...
    1..5
ok 3 - verify-read hook ignores other reads
  ---
  duration_ms: 1751.240347
  type: 'suite'
  ...
# Subtest: verify-read hook with a broken session marker
    # Subtest: should record nothing and exit 0 silently when the session marker has no run or repo string
    ok 1 - should record nothing and exit 0 silently when the session marker has no run or repo string
      ---
      duration_ms: 814.452305
      type: 'test'
      ...
    1..1
ok 4 - verify-read hook with a broken session marker
  ---
  duration_ms: 814.692932
  type: 'suite'
  ...
# Subtest: verify-read hook flag error
    # Subtest: should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
    ok 1 - should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
      ---
      duration_ms: 236.395996
      type: 'test'
      ...
    # Subtest: should still print the block when the flag is invalid and stdin is not JSON
    ok 2 - should still print the block when the flag is invalid and stdin is not JSON
      ---
      duration_ms: 172.069858
      type: 'test'
      ...
    1..2
ok 5 - verify-read hook flag error
  ---
  duration_ms: 408.62988
... [cut: the output was 49459 chars; the first and last 4000 are kept] ...
 want when the agent says what it saw
    ok 1 - should accept a one-line text of 20 or more characters that is not the want when the agent says what it saw
      ---
      duration_ms: 0.29362
      type: 'test'
      ...
    # Subtest: should refuse each bare word and text under 20 characters when the text says nothing
    ok 2 - should refuse each bare word and text under 20 characters when the text says nothing
      ---
      duration_ms: 6.423122
      type: 'test'
      ...
    # Subtest: should refuse text equal to want when case and spaces differ only
    ok 3 - should refuse text equal to want when case and spaces differ only
      ---
      duration_ms: 0.133852
      type: 'test'
      ...
    # Subtest: should refuse empty, multi-line and non-string text when seen is given
    ok 4 - should refuse empty, multi-line and non-string text when seen is given
      ---
      duration_ms: 0.081956
      type: 'test'
      ...
    1..4
ok 78 - seen text
  ---
  duration_ms: 7.064736
  type: 'suite'
  ...
# Subtest: read record
    # Subtest: should find the read when one record has this session, path and hash
    ok 1 - should find the read when one record has this session, path and hash
      ---
      duration_ms: 0.16339
      type: 'test'
      ...
    # Subtest: should not find the read when the session, path or hash differs
    ok 2 - should not find the read when the session, path or hash differs
      ---
      duration_ms: 0.066788
      type: 'test'
      ...
    # Subtest: should not find the read when the records are empty, not an array, or hold junk and no session is given
    ok 3 - should not find the read when the records are empty, not an array, or hold junk and no session is given
      ---
      duration_ms: 0.084679
      type: 'test'
      ...
    # Subtest: should name the Read tool, the hook and the flag when the fix is shown
    ok 4 - should name the Read tool, the hook and the flag when the fix is shown
      ---
      duration_ms: 0.091484
      type: 'test'
      ...
    1..4
ok 79 - read record
  ---
  duration_ms: 0.474484
  type: 'suite'
  ...
# Subtest: reads log
    # Subtest: should append one JSON line per read with mode 0600 and read every record back when reads are logged
    ok 1 - should append one JSON line per read with mode 0600 and read every record back when reads are logged
      ---
      duration_ms: 0.603105
      type: 'test'
      ...
    # Subtest: should skip bad lines and give no records when the log is broken or missing
    ok 2 - should skip bad lines and give no records when the log is broken or missing
      ---
      duration_ms: 0.285192
      type: 'test'
      ...
    # Subtest: should give the sha256 hex of the file bytes when a file is hashed
    ok 3 - should give the sha256 hex of the file bytes when a file is hashed
      ---
      duration_ms: 0.546768
      type: 'test'
      ...
    1..3
ok 80 - reads log
  ---
  duration_ms: 1.561297
  type: 'suite'
  ...
# Subtest: SHOT fixture PNG
    # Subtest: should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
    ok 1 - should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
      ---
      duration_ms: 158.333179
      type: 'test'
      ...
    # Subtest: should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
    ok 2 - should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
      ---
      duration_ms: 330.562931
      type: 'test'
      ...
    # Subtest: should reject a PNG when one CRC byte is wrong
    ok 3 - should reject a PNG when one CRC byte is wrong
      ---
      duration_ms: 169.080665
      type: 'test'
      ...
    1..3
ok 81 - SHOT fixture PNG
  ---
  duration_ms: 658.677037
  type: 'suite'
  ...
1..81
# tests 166
# suites 40
# pass 166
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 11329.656983
```

## Waiting
<!-- verify: written by verify.mjs; sha256:8ca4a3cb54b1901b -->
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
      duration_ms: 125.228907
      type: 'test'
      ...
    # Subtest: should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
    ok 2 - should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
      ---
      duration_ms: 280.491887
      type: 'test'
      ...
    1..2
ok 1 - verify-read hook records a Read of a planned image
  ---
  duration_ms: 406.378701
  type: 'suite'
  ...
# Subtest: verify-read hook with a symlinked planned image
    # Subtest: should record the planned path with the target bytes hash when the planned image is a symlink and the Read names it or its target
    ok 1 - should record the planned path with the target bytes hash when the planned image is a symlink and the Read names it or its target
      ---
      duration_ms: 234.619759
      type: 'test'
      ...
    1..1
ok 2 - verify-read hook with a symlinked planned image
  ---
  duration_ms: 234.789638
  type: 'suite'
  ...
# Subtest: verify-read hook ignores other reads
    # Subtest: should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
    ok 1 - should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
      ---
      duration_ms: 487.165438
      type: 'test'
      ...
    # Subtest: should record nothing when another session with no run open reads the image
    ok 2 - should record nothing when another session with no run open reads the image
      ---
      duration_ms: 276.229521
      type: 'test'
      ...
    # Subtest: should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
    ok 3 - should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
      ---
      duration_ms: 225.346125
      type: 'test'
      ...
    # Subtest: should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
    ok 4 - should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
      ---
      duration_ms: 838.987021
      type: 'test'
      ...
    # Subtest: should record nothing and stay silent when the run has no plan.json or a broken one
    ok 5 - should record nothing and stay silent when the run has no plan.json or a broken one
      ---
      duration_ms: 127.866198
      type: 'test'
      ...
    1..5
ok 3 - verify-read hook ignores other reads
  ---
  duration_ms: 1956.05091
  type: 'suite'
  ...
# Subtest: verify-read hook with a broken session marker
    # Subtest: should record nothing and exit 0 silently when the session marker has no run or repo string
    ok 1 - should record nothing and exit 0 silently when the session marker has no run or repo string
      ---
      duration_ms: 1079.392482
      type: 'test'
      ...
    1..1
ok 4 - verify-read hook with a broken session marker
  ---
  duration_ms: 1079.657614
  type: 'suite'
  ...
# Subtest: verify-read hook flag error
    # Subtest: should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
    ok 1 - should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
      ---
      duration_ms: 171.792667
      type: 'test'
      ...
    # Subtest: should still print the block when the flag is invalid and stdin is not JSON
    ok 2 - should still print the block when the flag is invalid and stdin is not JSON
      ---
      duration_ms: 74.766335
      type: 'test'
      ...
    1..2
ok 5 - verify-read hook flag error
  ---
  duration_ms: 246.7
... [cut: the output was 49453 chars; the first and last 4000 are kept] ...
he want when the agent says what it saw
    ok 1 - should accept a one-line text of 20 or more characters that is not the want when the agent says what it saw
      ---
      duration_ms: 0.301127
      type: 'test'
      ...
    # Subtest: should refuse each bare word and text under 20 characters when the text says nothing
    ok 2 - should refuse each bare word and text under 20 characters when the text says nothing
      ---
      duration_ms: 0.174413
      type: 'test'
      ...
    # Subtest: should refuse text equal to want when case and spaces differ only
    ok 3 - should refuse text equal to want when case and spaces differ only
      ---
      duration_ms: 0.059045
      type: 'test'
      ...
    # Subtest: should refuse empty, multi-line and non-string text when seen is given
    ok 4 - should refuse empty, multi-line and non-string text when seen is given
      ---
      duration_ms: 0.064285
      type: 'test'
      ...
    1..4
ok 78 - seen text
  ---
  duration_ms: 0.723926
  type: 'suite'
  ...
# Subtest: read record
    # Subtest: should find the read when one record has this session, path and hash
    ok 1 - should find the read when one record has this session, path and hash
      ---
      duration_ms: 0.100523
      type: 'test'
      ...
    # Subtest: should not find the read when the session, path or hash differs
    ok 2 - should not find the read when the session, path or hash differs
      ---
      duration_ms: 0.047045
      type: 'test'
      ...
    # Subtest: should not find the read when the records are empty, not an array, or hold junk and no session is given
    ok 3 - should not find the read when the records are empty, not an array, or hold junk and no session is given
      ---
      duration_ms: 0.0409
      type: 'test'
      ...
    # Subtest: should name the Read tool, the hook and the flag when the fix is shown
    ok 4 - should name the Read tool, the hook and the flag when the fix is shown
      ---
      duration_ms: 0.075407
      type: 'test'
      ...
    1..4
ok 79 - read record
  ---
  duration_ms: 0.319183
  type: 'suite'
  ...
# Subtest: reads log
    # Subtest: should append one JSON line per read with mode 0600 and read every record back when reads are logged
    ok 1 - should append one JSON line per read with mode 0600 and read every record back when reads are logged
      ---
      duration_ms: 0.65772
      type: 'test'
      ...
    # Subtest: should skip bad lines and give no records when the log is broken or missing
    ok 2 - should skip bad lines and give no records when the log is broken or missing
      ---
      duration_ms: 0.344006
      type: 'test'
      ...
    # Subtest: should give the sha256 hex of the file bytes when a file is hashed
    ok 3 - should give the sha256 hex of the file bytes when a file is hashed
      ---
      duration_ms: 0.666883
      type: 'test'
      ...
    1..3
ok 80 - reads log
  ---
  duration_ms: 1.781885
  type: 'suite'
  ...
# Subtest: SHOT fixture PNG
    # Subtest: should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
    ok 1 - should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
      ---
      duration_ms: 95.023954
      type: 'test'
      ...
    # Subtest: should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
    ok 2 - should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
      ---
      duration_ms: 258.817401
      type: 'test'
      ...
    # Subtest: should reject a PNG when one CRC byte is wrong
    ok 3 - should reject a PNG when one CRC byte is wrong
      ---
      duration_ms: 109.073928
      type: 'test'
      ...
    1..3
ok 81 - SHOT fixture PNG
  ---
  duration_ms: 463.682852
  type: 'suite'
  ...
1..81
# tests 166
# suites 40
# pass 166
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 11455.482867
```

## Seen
<!-- verify: written by verify.mjs; sha256:345a571b4e9f314f -->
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
      duration_ms: 119.719596
      type: 'test'
      ...
    # Subtest: should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
    ok 2 - should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
      ---
      duration_ms: 329.71324
      type: 'test'
      ...
    1..2
ok 1 - verify-read hook records a Read of a planned image
  ---
  duration_ms: 450.214583
  type: 'suite'
  ...
# Subtest: verify-read hook with a symlinked planned image
    # Subtest: should record the planned path with the target bytes hash when the planned image is a symlink and the Read names it or its target
    ok 1 - should record the planned path with the target bytes hash when the planned image is a symlink and the Read names it or its target
      ---
      duration_ms: 213.289315
      type: 'test'
      ...
    1..1
ok 2 - verify-read hook with a symlinked planned image
  ---
  duration_ms: 213.399791
  type: 'suite'
  ...
# Subtest: verify-read hook ignores other reads
    # Subtest: should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
    ok 1 - should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
      ---
      duration_ms: 464.736428
      type: 'test'
      ...
    # Subtest: should record nothing when another session with no run open reads the image
    ok 2 - should record nothing when another session with no run open reads the image
      ---
      duration_ms: 274.228466
      type: 'test'
      ...
    # Subtest: should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
    ok 3 - should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
      ---
      duration_ms: 281.581153
      type: 'test'
      ...
    # Subtest: should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
    ok 4 - should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
      ---
      duration_ms: 769.827232
      type: 'test'
      ...
    # Subtest: should record nothing and stay silent when the run has no plan.json or a broken one
    ok 5 - should record nothing and stay silent when the run has no plan.json or a broken one
      ---
      duration_ms: 123.046626
      type: 'test'
      ...
    1..5
ok 3 - verify-read hook ignores other reads
  ---
  duration_ms: 1913.932159
  type: 'suite'
  ...
# Subtest: verify-read hook with a broken session marker
    # Subtest: should record nothing and exit 0 silently when the session marker has no run or repo string
    ok 1 - should record nothing and exit 0 silently when the session marker has no run or repo string
      ---
      duration_ms: 940.522752
      type: 'test'
      ...
    1..1
ok 4 - verify-read hook with a broken session marker
  ---
  duration_ms: 940.780264
  type: 'suite'
  ...
# Subtest: verify-read hook flag error
    # Subtest: should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
    ok 1 - should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
      ---
      duration_ms: 226.931641
      type: 'test'
      ...
    # Subtest: should still print the block when the flag is invalid and stdin is not JSON
    ok 2 - should still print the block when the flag is invalid and stdin is not JSON
      ---
      duration_ms: 140.469505
      type: 'test'
      ...
    1..2
ok 5 - verify-read hook flag error
  ---
  duration_ms: 367.54
... [cut: the output was 49450 chars; the first and last 4000 are kept] ...
the want when the agent says what it saw
    ok 1 - should accept a one-line text of 20 or more characters that is not the want when the agent says what it saw
      ---
      duration_ms: 0.220914
      type: 'test'
      ...
    # Subtest: should refuse each bare word and text under 20 characters when the text says nothing
    ok 2 - should refuse each bare word and text under 20 characters when the text says nothing
      ---
      duration_ms: 0.175149
      type: 'test'
      ...
    # Subtest: should refuse text equal to want when case and spaces differ only
    ok 3 - should refuse text equal to want when case and spaces differ only
      ---
      duration_ms: 0.055577
      type: 'test'
      ...
    # Subtest: should refuse empty, multi-line and non-string text when seen is given
    ok 4 - should refuse empty, multi-line and non-string text when seen is given
      ---
      duration_ms: 0.060825
      type: 'test'
      ...
    1..4
ok 78 - seen text
  ---
  duration_ms: 0.635411
  type: 'suite'
  ...
# Subtest: read record
    # Subtest: should find the read when one record has this session, path and hash
    ok 1 - should find the read when one record has this session, path and hash
      ---
      duration_ms: 0.10204
      type: 'test'
      ...
    # Subtest: should not find the read when the session, path or hash differs
    ok 2 - should not find the read when the session, path or hash differs
      ---
      duration_ms: 0.046962
      type: 'test'
      ...
    # Subtest: should not find the read when the records are empty, not an array, or hold junk and no session is given
    ok 3 - should not find the read when the records are empty, not an array, or hold junk and no session is given
      ---
      duration_ms: 0.038935
      type: 'test'
      ...
    # Subtest: should name the Read tool, the hook and the flag when the fix is shown
    ok 4 - should name the Read tool, the hook and the flag when the fix is shown
      ---
      duration_ms: 0.074228
      type: 'test'
      ...
    1..4
ok 79 - read record
  ---
  duration_ms: 0.314193
  type: 'suite'
  ...
# Subtest: reads log
    # Subtest: should append one JSON line per read with mode 0600 and read every record back when reads are logged
    ok 1 - should append one JSON line per read with mode 0600 and read every record back when reads are logged
      ---
      duration_ms: 0.639677
      type: 'test'
      ...
    # Subtest: should skip bad lines and give no records when the log is broken or missing
    ok 2 - should skip bad lines and give no records when the log is broken or missing
      ---
      duration_ms: 0.252965
      type: 'test'
      ...
    # Subtest: should give the sha256 hex of the file bytes when a file is hashed
    ok 3 - should give the sha256 hex of the file bytes when a file is hashed
      ---
      duration_ms: 0.656394
      type: 'test'
      ...
    1..3
ok 80 - reads log
  ---
  duration_ms: 1.6666
  type: 'suite'
  ...
# Subtest: SHOT fixture PNG
    # Subtest: should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
    ok 1 - should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
      ---
      duration_ms: 51.804347
      type: 'test'
      ...
    # Subtest: should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
    ok 2 - should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
      ---
      duration_ms: 193.014335
      type: 'test'
      ...
    # Subtest: should reject a PNG when one CRC byte is wrong
    ok 3 - should reject a PNG when one CRC byte is wrong
      ---
      duration_ms: 146.274042
      type: 'test'
      ...
    1..3
ok 81 - SHOT fixture PNG
  ---
  duration_ms: 391.84052
  type: 'suite'
  ...
1..81
# tests 166
# suites 40
# pass 166
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 11554.447364
```

## Section
<!-- verify: written by verify.mjs; sha256:daecf69b07f661cc -->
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
      duration_ms: 108.543192
      type: 'test'
      ...
    # Subtest: should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
    ok 2 - should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
      ---
      duration_ms: 358.976292
      type: 'test'
      ...
    1..2
ok 1 - verify-read hook records a Read of a planned image
  ---
  duration_ms: 468.244044
  type: 'suite'
  ...
# Subtest: verify-read hook with a symlinked planned image
    # Subtest: should record the planned path with the target bytes hash when the planned image is a symlink and the Read names it or its target
    ok 1 - should record the planned path with the target bytes hash when the planned image is a symlink and the Read names it or its target
      ---
      duration_ms: 233.476699
      type: 'test'
      ...
    1..1
ok 2 - verify-read hook with a symlinked planned image
  ---
  duration_ms: 233.644329
  type: 'suite'
  ...
# Subtest: verify-read hook ignores other reads
    # Subtest: should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
    ok 1 - should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
      ---
      duration_ms: 633.409183
      type: 'test'
      ...
    # Subtest: should record nothing when another session with no run open reads the image
    ok 2 - should record nothing when another session with no run open reads the image
      ---
      duration_ms: 233.916634
      type: 'test'
      ...
    # Subtest: should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
    ok 3 - should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
      ---
      duration_ms: 189.396622
      type: 'test'
      ...
    # Subtest: should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
    ok 4 - should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
      ---
      duration_ms: 618.941905
      type: 'test'
      ...
    # Subtest: should record nothing and stay silent when the run has no plan.json or a broken one
    ok 5 - should record nothing and stay silent when the run has no plan.json or a broken one
      ---
      duration_ms: 173.337914
      type: 'test'
      ...
    1..5
ok 3 - verify-read hook ignores other reads
  ---
  duration_ms: 1849.465357
  type: 'suite'
  ...
# Subtest: verify-read hook with a broken session marker
    # Subtest: should record nothing and exit 0 silently when the session marker has no run or repo string
    ok 1 - should record nothing and exit 0 silently when the session marker has no run or repo string
      ---
      duration_ms: 919.12272
      type: 'test'
      ...
    1..1
ok 4 - verify-read hook with a broken session marker
  ---
  duration_ms: 919.468097
  type: 'suite'
  ...
# Subtest: verify-read hook flag error
    # Subtest: should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
    ok 1 - should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
      ---
      duration_ms: 120.173234
      type: 'test'
      ...
    # Subtest: should still print the block when the flag is invalid and stdin is not JSON
    ok 2 - should still print the block when the flag is invalid and stdin is not JSON
      ---
      duration_ms: 251.952722
      type: 'test'
      ...
    1..2
ok 5 - verify-read hook flag error
  ---
  duration_ms: 372.32
... [cut: the output was 49470 chars; the first and last 4000 are kept] ...
nt when the agent says what it saw
    ok 1 - should accept a one-line text of 20 or more characters that is not the want when the agent says what it saw
      ---
      duration_ms: 0.274746
      type: 'test'
      ...
    # Subtest: should refuse each bare word and text under 20 characters when the text says nothing
    ok 2 - should refuse each bare word and text under 20 characters when the text says nothing
      ---
      duration_ms: 0.171474
      type: 'test'
      ...
    # Subtest: should refuse text equal to want when case and spaces differ only
    ok 3 - should refuse text equal to want when case and spaces differ only
      ---
      duration_ms: 0.056323
      type: 'test'
      ...
    # Subtest: should refuse empty, multi-line and non-string text when seen is given
    ok 4 - should refuse empty, multi-line and non-string text when seen is given
      ---
      duration_ms: 0.061447
      type: 'test'
      ...
    1..4
ok 78 - seen text
  ---
  duration_ms: 0.645178
  type: 'suite'
  ...
# Subtest: read record
    # Subtest: should find the read when one record has this session, path and hash
    ok 1 - should find the read when one record has this session, path and hash
      ---
      duration_ms: 0.093026
      type: 'test'
      ...
    # Subtest: should not find the read when the session, path or hash differs
    ok 2 - should not find the read when the session, path or hash differs
      ---
      duration_ms: 0.046608
      type: 'test'
      ...
    # Subtest: should not find the read when the records are empty, not an array, or hold junk and no session is given
    ok 3 - should not find the read when the records are empty, not an array, or hold junk and no session is given
      ---
      duration_ms: 0.039256
      type: 'test'
      ...
    # Subtest: should name the Read tool, the hook and the flag when the fix is shown
    ok 4 - should name the Read tool, the hook and the flag when the fix is shown
      ---
      duration_ms: 0.082834
      type: 'test'
      ...
    1..4
ok 79 - read record
  ---
  duration_ms: 0.317404
  type: 'suite'
  ...
# Subtest: reads log
    # Subtest: should append one JSON line per read with mode 0600 and read every record back when reads are logged
    ok 1 - should append one JSON line per read with mode 0600 and read every record back when reads are logged
      ---
      duration_ms: 0.619874
      type: 'test'
      ...
    # Subtest: should skip bad lines and give no records when the log is broken or missing
    ok 2 - should skip bad lines and give no records when the log is broken or missing
      ---
      duration_ms: 0.24187
      type: 'test'
      ...
    # Subtest: should give the sha256 hex of the file bytes when a file is hashed
    ok 3 - should give the sha256 hex of the file bytes when a file is hashed
      ---
      duration_ms: 10.166637
      type: 'test'
      ...
    1..3
ok 80 - reads log
  ---
  duration_ms: 11.173433
  type: 'suite'
  ...
# Subtest: SHOT fixture PNG
    # Subtest: should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
    ok 1 - should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
      ---
      duration_ms: 135.923377
      type: 'test'
      ...
    # Subtest: should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
    ok 2 - should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
      ---
      duration_ms: 199.721082
      type: 'test'
      ...
    # Subtest: should reject a PNG when one CRC byte is wrong
    ok 3 - should reject a PNG when one CRC byte is wrong
      ---
      duration_ms: 126.223528
      type: 'test'
      ...
    1..3
ok 81 - SHOT fixture PNG
  ---
  duration_ms: 462.637757
  type: 'suite'
  ...
1..81
# tests 166
# suites 40
# pass 166
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 11561.126181
```

## Read
<!-- verify: written by verify.mjs; sha256:8146c227e55a8fc9 -->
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
      duration_ms: 117.674287
      type: 'test'
      ...
    # Subtest: should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
    ok 2 - should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
      ---
      duration_ms: 264.022488
      type: 'test'
      ...
    1..2
ok 1 - verify-read hook records a Read of a planned image
  ---
  duration_ms: 382.414822
  type: 'suite'
  ...
# Subtest: verify-read hook with a symlinked planned image
    # Subtest: should record the planned path with the target bytes hash when the planned image is a symlink and the Read names it or its target
    ok 1 - should record the planned path with the target bytes hash when the planned image is a symlink and the Read names it or its target
      ---
      duration_ms: 146.257138
      type: 'test'
      ...
    1..1
ok 2 - verify-read hook with a symlinked planned image
  ---
  duration_ms: 146.398149
  type: 'suite'
  ...
# Subtest: verify-read hook ignores other reads
    # Subtest: should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
    ok 1 - should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
      ---
      duration_ms: 422.167349
      type: 'test'
      ...
    # Subtest: should record nothing when another session with no run open reads the image
    ok 2 - should record nothing when another session with no run open reads the image
      ---
      duration_ms: 175.214421
      type: 'test'
      ...
    # Subtest: should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
    ok 3 - should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
      ---
      duration_ms: 265.544022
      type: 'test'
      ...
    # Subtest: should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
    ok 4 - should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
      ---
      duration_ms: 901.016891
      type: 'test'
      ...
    # Subtest: should record nothing and stay silent when the run has no plan.json or a broken one
    ok 5 - should record nothing and stay silent when the run has no plan.json or a broken one
      ---
      duration_ms: 195.851241
      type: 'test'
      ...
    1..5
ok 3 - verify-read hook ignores other reads
  ---
  duration_ms: 1960.200071
  type: 'suite'
  ...
# Subtest: verify-read hook with a broken session marker
    # Subtest: should record nothing and exit 0 silently when the session marker has no run or repo string
    ok 1 - should record nothing and exit 0 silently when the session marker has no run or repo string
      ---
      duration_ms: 997.513793
      type: 'test'
      ...
    1..1
ok 4 - verify-read hook with a broken session marker
  ---
  duration_ms: 997.751771
  type: 'suite'
  ...
# Subtest: verify-read hook flag error
    # Subtest: should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
    ok 1 - should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
      ---
      duration_ms: 124.075375
      type: 'test'
      ...
    # Subtest: should still print the block when the flag is invalid and stdin is not JSON
    ok 2 - should still print the block when the flag is invalid and stdin is not JSON
      ---
      duration_ms: 223.954644
      type: 'test'
      ...
    1..2
ok 5 - verify-read hook flag error
  ---
  duration_ms: 348.1
... [cut: the output was 49468 chars; the first and last 4000 are kept] ...
ant when the agent says what it saw
    ok 1 - should accept a one-line text of 20 or more characters that is not the want when the agent says what it saw
      ---
      duration_ms: 0.243378
      type: 'test'
      ...
    # Subtest: should refuse each bare word and text under 20 characters when the text says nothing
    ok 2 - should refuse each bare word and text under 20 characters when the text says nothing
      ---
      duration_ms: 0.232974
      type: 'test'
      ...
    # Subtest: should refuse text equal to want when case and spaces differ only
    ok 3 - should refuse text equal to want when case and spaces differ only
      ---
      duration_ms: 0.065114
      type: 'test'
      ...
    # Subtest: should refuse empty, multi-line and non-string text when seen is given
    ok 4 - should refuse empty, multi-line and non-string text when seen is given
      ---
      duration_ms: 0.06471
      type: 'test'
      ...
    1..4
ok 78 - seen text
  ---
  duration_ms: 0.695069
  type: 'suite'
  ...
# Subtest: read record
    # Subtest: should find the read when one record has this session, path and hash
    ok 1 - should find the read when one record has this session, path and hash
      ---
      duration_ms: 0.100455
      type: 'test'
      ...
    # Subtest: should not find the read when the session, path or hash differs
    ok 2 - should not find the read when the session, path or hash differs
      ---
      duration_ms: 0.050126
      type: 'test'
      ...
    # Subtest: should not find the read when the records are empty, not an array, or hold junk and no session is given
    ok 3 - should not find the read when the records are empty, not an array, or hold junk and no session is given
      ---
      duration_ms: 0.038167
      type: 'test'
      ...
    # Subtest: should name the Read tool, the hook and the flag when the fix is shown
    ok 4 - should name the Read tool, the hook and the flag when the fix is shown
      ---
      duration_ms: 0.075273
      type: 'test'
      ...
    1..4
ok 79 - read record
  ---
  duration_ms: 0.314545
  type: 'suite'
  ...
# Subtest: reads log
    # Subtest: should append one JSON line per read with mode 0600 and read every record back when reads are logged
    ok 1 - should append one JSON line per read with mode 0600 and read every record back when reads are logged
      ---
      duration_ms: 0.711913
      type: 'test'
      ...
    # Subtest: should skip bad lines and give no records when the log is broken or missing
    ok 2 - should skip bad lines and give no records when the log is broken or missing
      ---
      duration_ms: 0.280206
      type: 'test'
      ...
    # Subtest: should give the sha256 hex of the file bytes when a file is hashed
    ok 3 - should give the sha256 hex of the file bytes when a file is hashed
      ---
      duration_ms: 26.933927
      type: 'test'
      ...
    1..3
ok 80 - reads log
  ---
  duration_ms: 28.065645
  type: 'suite'
  ...
# Subtest: SHOT fixture PNG
    # Subtest: should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
    ok 1 - should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
      ---
      duration_ms: 150.062203
      type: 'test'
      ...
    # Subtest: should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
    ok 2 - should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
      ---
      duration_ms: 227.089122
      type: 'test'
      ...
    # Subtest: should reject a PNG when one CRC byte is wrong
    ok 3 - should reject a PNG when one CRC byte is wrong
      ---
      duration_ms: 70.402845
      type: 'test'
      ...
    1..3
ok 81 - SHOT fixture PNG
  ---
  duration_ms: 448.329863
  type: 'suite'
  ...
1..81
# tests 166
# suites 40
# pass 166
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 10174.577826
```

## NoRecord
<!-- verify: written by verify.mjs; sha256:f5da8608be811538 -->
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
      duration_ms: 71.485028
      type: 'test'
      ...
    # Subtest: should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
    ok 2 - should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
      ---
      duration_ms: 380.700095
      type: 'test'
      ...
    1..2
ok 1 - verify-read hook records a Read of a planned image
  ---
  duration_ms: 453.165699
  type: 'suite'
  ...
# Subtest: verify-read hook with a symlinked planned image
    # Subtest: should record the planned path with the target bytes hash when the planned image is a symlink and the Read names it or its target
    ok 1 - should record the planned path with the target bytes hash when the planned image is a symlink and the Read names it or its target
      ---
      duration_ms: 306.226594
      type: 'test'
      ...
    1..1
ok 2 - verify-read hook with a symlinked planned image
  ---
  duration_ms: 306.422316
  type: 'suite'
  ...
# Subtest: verify-read hook ignores other reads
    # Subtest: should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
    ok 1 - should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
      ---
      duration_ms: 572.256887
      type: 'test'
      ...
    # Subtest: should record nothing when another session with no run open reads the image
    ok 2 - should record nothing when another session with no run open reads the image
      ---
      duration_ms: 233.137593
      type: 'test'
      ...
    # Subtest: should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
    ok 3 - should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
      ---
      duration_ms: 314.285051
      type: 'test'
      ...
    # Subtest: should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
    ok 4 - should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
      ---
      duration_ms: 721.921589
      type: 'test'
      ...
    # Subtest: should record nothing and stay silent when the run has no plan.json or a broken one
    ok 5 - should record nothing and stay silent when the run has no plan.json or a broken one
      ---
      duration_ms: 127.459509
      type: 'test'
      ...
    1..5
ok 3 - verify-read hook ignores other reads
  ---
  duration_ms: 1969.496673
  type: 'suite'
  ...
# Subtest: verify-read hook with a broken session marker
    # Subtest: should record nothing and exit 0 silently when the session marker has no run or repo string
    ok 1 - should record nothing and exit 0 silently when the session marker has no run or repo string
      ---
      duration_ms: 1012.075303
      type: 'test'
      ...
    1..1
ok 4 - verify-read hook with a broken session marker
  ---
  duration_ms: 1012.277771
  type: 'suite'
  ...
# Subtest: verify-read hook flag error
    # Subtest: should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
    ok 1 - should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
      ---
      duration_ms: 119.90932
      type: 'test'
      ...
    # Subtest: should still print the block when the flag is invalid and stdin is not JSON
    ok 2 - should still print the block when the flag is invalid and stdin is not JSON
      ---
      duration_ms: 217.707249
      type: 'test'
      ...
    1..2
ok 5 - verify-read hook flag error
  ---
  duration_ms: 337.7
... [cut: the output was 49454 chars; the first and last 4000 are kept] ...
t the want when the agent says what it saw
    ok 1 - should accept a one-line text of 20 or more characters that is not the want when the agent says what it saw
      ---
      duration_ms: 0.241294
      type: 'test'
      ...
    # Subtest: should refuse each bare word and text under 20 characters when the text says nothing
    ok 2 - should refuse each bare word and text under 20 characters when the text says nothing
      ---
      duration_ms: 0.149182
      type: 'test'
      ...
    # Subtest: should refuse text equal to want when case and spaces differ only
    ok 3 - should refuse text equal to want when case and spaces differ only
      ---
      duration_ms: 0.053017
      type: 'test'
      ...
    # Subtest: should refuse empty, multi-line and non-string text when seen is given
    ok 4 - should refuse empty, multi-line and non-string text when seen is given
      ---
      duration_ms: 0.058364
      type: 'test'
      ...
    1..4
ok 78 - seen text
  ---
  duration_ms: 0.5757
  type: 'suite'
  ...
# Subtest: read record
    # Subtest: should find the read when one record has this session, path and hash
    ok 1 - should find the read when one record has this session, path and hash
      ---
      duration_ms: 0.280853
      type: 'test'
      ...
    # Subtest: should not find the read when the session, path or hash differs
    ok 2 - should not find the read when the session, path or hash differs
      ---
      duration_ms: 0.071
      type: 'test'
      ...
    # Subtest: should not find the read when the records are empty, not an array, or hold junk and no session is given
    ok 3 - should not find the read when the records are empty, not an array, or hold junk and no session is given
      ---
      duration_ms: 0.047317
      type: 'test'
      ...
    # Subtest: should name the Read tool, the hook and the flag when the fix is shown
    ok 4 - should name the Read tool, the hook and the flag when the fix is shown
      ---
      duration_ms: 0.093554
      type: 'test'
      ...
    1..4
ok 79 - read record
  ---
  duration_ms: 12.677653
  type: 'suite'
  ...
# Subtest: reads log
    # Subtest: should append one JSON line per read with mode 0600 and read every record back when reads are logged
    ok 1 - should append one JSON line per read with mode 0600 and read every record back when reads are logged
      ---
      duration_ms: 0.67497
      type: 'test'
      ...
    # Subtest: should skip bad lines and give no records when the log is broken or missing
    ok 2 - should skip bad lines and give no records when the log is broken or missing
      ---
      duration_ms: 0.273331
      type: 'test'
      ...
    # Subtest: should give the sha256 hex of the file bytes when a file is hashed
    ok 3 - should give the sha256 hex of the file bytes when a file is hashed
      ---
      duration_ms: 0.612238
      type: 'test'
      ...
    1..3
ok 80 - reads log
  ---
  duration_ms: 1.697064
  type: 'suite'
  ...
# Subtest: SHOT fixture PNG
    # Subtest: should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
    ok 1 - should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
      ---
      duration_ms: 155.088868
      type: 'test'
      ...
    # Subtest: should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
    ok 2 - should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
      ---
      duration_ms: 203.681762
      type: 'test'
      ...
    # Subtest: should reject a PNG when one CRC byte is wrong
    ok 3 - should reject a PNG when one CRC byte is wrong
      ---
      duration_ms: 60.961173
      type: 'test'
      ...
    1..3
ok 81 - SHOT fixture PNG
  ---
  duration_ms: 420.52027
  type: 'suite'
  ...
1..81
# tests 166
# suites 40
# pass 166
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 10220.769121
```

## SeenText
<!-- verify: written by verify.mjs; sha256:7b25ba8de69c305b -->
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
      duration_ms: 78.275176
      type: 'test'
      ...
    # Subtest: should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
    ok 2 - should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
      ---
      duration_ms: 312.147673
      type: 'test'
      ...
    1..2
ok 1 - verify-read hook records a Read of a planned image
  ---
  duration_ms: 391.091998
  type: 'suite'
  ...
# Subtest: verify-read hook with a symlinked planned image
    # Subtest: should record the planned path with the target bytes hash when the planned image is a symlink and the Read names it or its target
    ok 1 - should record the planned path with the target bytes hash when the planned image is a symlink and the Read names it or its target
      ---
      duration_ms: 235.806548
      type: 'test'
      ...
    1..1
ok 2 - verify-read hook with a symlinked planned image
  ---
  duration_ms: 235.944104
  type: 'suite'
  ...
# Subtest: verify-read hook ignores other reads
    # Subtest: should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
    ok 1 - should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
      ---
      duration_ms: 604.01772
      type: 'test'
      ...
    # Subtest: should record nothing when another session with no run open reads the image
    ok 2 - should record nothing when another session with no run open reads the image
      ---
      duration_ms: 294.978142
      type: 'test'
      ...
    # Subtest: should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
    ok 3 - should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
      ---
      duration_ms: 253.324732
      type: 'test'
      ...
    # Subtest: should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
    ok 4 - should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
      ---
      duration_ms: 511.762615
      type: 'test'
      ...
    # Subtest: should record nothing and stay silent when the run has no plan.json or a broken one
    ok 5 - should record nothing and stay silent when the run has no plan.json or a broken one
      ---
      duration_ms: 164.449016
      type: 'test'
      ...
    1..5
ok 3 - verify-read hook ignores other reads
  ---
  duration_ms: 1829.007628
  type: 'suite'
  ...
# Subtest: verify-read hook with a broken session marker
    # Subtest: should record nothing and exit 0 silently when the session marker has no run or repo string
    ok 1 - should record nothing and exit 0 silently when the session marker has no run or repo string
      ---
      duration_ms: 1344.979156
      type: 'test'
      ...
    1..1
ok 4 - verify-read hook with a broken session marker
  ---
  duration_ms: 1345.232725
  type: 'suite'
  ...
# Subtest: verify-read hook flag error
    # Subtest: should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
    ok 1 - should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
      ---
      duration_ms: 139.427884
      type: 'test'
      ...
    # Subtest: should still print the block when the flag is invalid and stdin is not JSON
    ok 2 - should still print the block when the flag is invalid and stdin is not JSON
      ---
      duration_ms: 142.115725
      type: 'test'
      ...
    1..2
ok 5 - verify-read hook flag error
  ---
  duration_ms: 281.6
... [cut: the output was 49453 chars; the first and last 4000 are kept] ...
he want when the agent says what it saw
    ok 1 - should accept a one-line text of 20 or more characters that is not the want when the agent says what it saw
      ---
      duration_ms: 0.654431
      type: 'test'
      ...
    # Subtest: should refuse each bare word and text under 20 characters when the text says nothing
    ok 2 - should refuse each bare word and text under 20 characters when the text says nothing
      ---
      duration_ms: 0.419168
      type: 'test'
      ...
    # Subtest: should refuse text equal to want when case and spaces differ only
    ok 3 - should refuse text equal to want when case and spaces differ only
      ---
      duration_ms: 0.107232
      type: 'test'
      ...
    # Subtest: should refuse empty, multi-line and non-string text when seen is given
    ok 4 - should refuse empty, multi-line and non-string text when seen is given
      ---
      duration_ms: 0.100842
      type: 'test'
      ...
    1..4
ok 78 - seen text
  ---
  duration_ms: 6.878274
  type: 'suite'
  ...
# Subtest: read record
    # Subtest: should find the read when one record has this session, path and hash
    ok 1 - should find the read when one record has this session, path and hash
      ---
      duration_ms: 0.14777
      type: 'test'
      ...
    # Subtest: should not find the read when the session, path or hash differs
    ok 2 - should not find the read when the session, path or hash differs
      ---
      duration_ms: 0.057151
      type: 'test'
      ...
    # Subtest: should not find the read when the records are empty, not an array, or hold junk and no session is given
    ok 3 - should not find the read when the records are empty, not an array, or hold junk and no session is given
      ---
      duration_ms: 0.041106
      type: 'test'
      ...
    # Subtest: should name the Read tool, the hook and the flag when the fix is shown
    ok 4 - should name the Read tool, the hook and the flag when the fix is shown
      ---
      duration_ms: 0.0812
      type: 'test'
      ...
    1..4
ok 79 - read record
  ---
  duration_ms: 0.433821
  type: 'suite'
  ...
# Subtest: reads log
    # Subtest: should append one JSON line per read with mode 0600 and read every record back when reads are logged
    ok 1 - should append one JSON line per read with mode 0600 and read every record back when reads are logged
      ---
      duration_ms: 0.618634
      type: 'test'
      ...
    # Subtest: should skip bad lines and give no records when the log is broken or missing
    ok 2 - should skip bad lines and give no records when the log is broken or missing
      ---
      duration_ms: 0.258487
      type: 'test'
      ...
    # Subtest: should give the sha256 hex of the file bytes when a file is hashed
    ok 3 - should give the sha256 hex of the file bytes when a file is hashed
      ---
      duration_ms: 0.470964
      type: 'test'
      ...
    1..3
ok 80 - reads log
  ---
  duration_ms: 1.464428
  type: 'suite'
  ...
# Subtest: SHOT fixture PNG
    # Subtest: should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
    ok 1 - should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
      ---
      duration_ms: 130.302612
      type: 'test'
      ...
    # Subtest: should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
    ok 2 - should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
      ---
      duration_ms: 166.405958
      type: 'test'
      ...
    # Subtest: should reject a PNG when one CRC byte is wrong
    ok 3 - should reject a PNG when one CRC byte is wrong
      ---
      duration_ms: 113.030392
      type: 'test'
      ...
    1..3
ok 81 - SHOT fixture PNG
  ---
  duration_ms: 410.50948
  type: 'suite'
  ...
1..81
# tests 166
# suites 40
# pass 166
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 10078.850069
```

## Kinds
<!-- verify: written by verify.mjs; sha256:7ae969246d489fa8 -->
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
      duration_ms: 130.096491
      type: 'test'
      ...
    # Subtest: should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
    ok 2 - should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
      ---
      duration_ms: 360.496602
      type: 'test'
      ...
    1..2
ok 1 - verify-read hook records a Read of a planned image
  ---
  duration_ms: 510.710259
  type: 'suite'
  ...
# Subtest: verify-read hook with a symlinked planned image
    # Subtest: should record the planned path with the target bytes hash when the planned image is a symlink and the Read names it or its target
    ok 1 - should record the planned path with the target bytes hash when the planned image is a symlink and the Read names it or its target
      ---
      duration_ms: 304.909866
      type: 'test'
      ...
    1..1
ok 2 - verify-read hook with a symlinked planned image
  ---
  duration_ms: 305.045333
  type: 'suite'
  ...
# Subtest: verify-read hook ignores other reads
    # Subtest: should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
    ok 1 - should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
      ---
      duration_ms: 527.868774
      type: 'test'
      ...
    # Subtest: should record nothing when another session with no run open reads the image
    ok 2 - should record nothing when another session with no run open reads the image
      ---
      duration_ms: 241.609414
      type: 'test'
      ...
    # Subtest: should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
    ok 3 - should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
      ---
      duration_ms: 214.036624
      type: 'test'
      ...
    # Subtest: should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
    ok 4 - should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
      ---
      duration_ms: 746.050558
      type: 'test'
      ...
    # Subtest: should record nothing and stay silent when the run has no plan.json or a broken one
    ok 5 - should record nothing and stay silent when the run has no plan.json or a broken one
      ---
      duration_ms: 63.273901
      type: 'test'
      ...
    1..5
ok 3 - verify-read hook ignores other reads
  ---
  duration_ms: 1793.374675
  type: 'suite'
  ...
# Subtest: verify-read hook with a broken session marker
    # Subtest: should record nothing and exit 0 silently when the session marker has no run or repo string
    ok 1 - should record nothing and exit 0 silently when the session marker has no run or repo string
      ---
      duration_ms: 821.042119
      type: 'test'
      ...
    1..1
ok 4 - verify-read hook with a broken session marker
  ---
  duration_ms: 821.304424
  type: 'suite'
  ...
# Subtest: verify-read hook flag error
    # Subtest: should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
    ok 1 - should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
      ---
      duration_ms: 139.846034
      type: 'test'
      ...
    # Subtest: should still print the block when the flag is invalid and stdin is not JSON
    ok 2 - should still print the block when the flag is invalid and stdin is not JSON
      ---
      duration_ms: 196.797441
      type: 'test'
      ...
    1..2
ok 5 - verify-read hook flag error
  ---
  duration_ms: 336.79
... [cut: the output was 49461 chars; the first and last 4000 are kept] ...
want when the agent says what it saw
    ok 1 - should accept a one-line text of 20 or more characters that is not the want when the agent says what it saw
      ---
      duration_ms: 0.283445
      type: 'test'
      ...
    # Subtest: should refuse each bare word and text under 20 characters when the text says nothing
    ok 2 - should refuse each bare word and text under 20 characters when the text says nothing
      ---
      duration_ms: 0.168677
      type: 'test'
      ...
    # Subtest: should refuse text equal to want when case and spaces differ only
    ok 3 - should refuse text equal to want when case and spaces differ only
      ---
      duration_ms: 0.055198
      type: 'test'
      ...
    # Subtest: should refuse empty, multi-line and non-string text when seen is given
    ok 4 - should refuse empty, multi-line and non-string text when seen is given
      ---
      duration_ms: 0.058685
      type: 'test'
      ...
    1..4
ok 78 - seen text
  ---
  duration_ms: 0.654636
  type: 'suite'
  ...
# Subtest: read record
    # Subtest: should find the read when one record has this session, path and hash
    ok 1 - should find the read when one record has this session, path and hash
      ---
      duration_ms: 0.098015
      type: 'test'
      ...
    # Subtest: should not find the read when the session, path or hash differs
    ok 2 - should not find the read when the session, path or hash differs
      ---
      duration_ms: 0.098745
      type: 'test'
      ...
    # Subtest: should not find the read when the records are empty, not an array, or hold junk and no session is given
    ok 3 - should not find the read when the records are empty, not an array, or hold junk and no session is given
      ---
      duration_ms: 0.050626
      type: 'test'
      ...
    # Subtest: should name the Read tool, the hook and the flag when the fix is shown
    ok 4 - should name the Read tool, the hook and the flag when the fix is shown
      ---
      duration_ms: 0.078138
      type: 'test'
      ...
    1..4
ok 79 - read record
  ---
  duration_ms: 0.37972
  type: 'suite'
  ...
# Subtest: reads log
    # Subtest: should append one JSON line per read with mode 0600 and read every record back when reads are logged
    ok 1 - should append one JSON line per read with mode 0600 and read every record back when reads are logged
      ---
      duration_ms: 0.648439
      type: 'test'
      ...
    # Subtest: should skip bad lines and give no records when the log is broken or missing
    ok 2 - should skip bad lines and give no records when the log is broken or missing
      ---
      duration_ms: 0.352899
      type: 'test'
      ...
    # Subtest: should give the sha256 hex of the file bytes when a file is hashed
    ok 3 - should give the sha256 hex of the file bytes when a file is hashed
      ---
      duration_ms: 16.910084
      type: 'test'
      ...
    1..3
ok 80 - reads log
  ---
  duration_ms: 18.088262
  type: 'suite'
  ...
# Subtest: SHOT fixture PNG
    # Subtest: should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
    ok 1 - should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
      ---
      duration_ms: 130.404962
      type: 'test'
      ...
    # Subtest: should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
    ok 2 - should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
      ---
      duration_ms: 135.44992
      type: 'test'
      ...
    # Subtest: should reject a PNG when one CRC byte is wrong
    ok 3 - should reject a PNG when one CRC byte is wrong
      ---
      duration_ms: 117.183418
      type: 'test'
      ...
    1..3
ok 81 - SHOT fixture PNG
  ---
  duration_ms: 383.81234
  type: 'suite'
  ...
1..81
# tests 166
# suites 40
# pass 166
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 10023.090845
```

## Stale
<!-- verify: written by verify.mjs; sha256:90a1fffc627bd9dd -->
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
      duration_ms: 96.11812
      type: 'test'
      ...
    # Subtest: should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
    ok 2 - should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
      ---
      duration_ms: 206.995061
      type: 'test'
      ...
    1..2
ok 1 - verify-read hook records a Read of a planned image
  ---
  duration_ms: 303.717689
  type: 'suite'
  ...
# Subtest: verify-read hook with a symlinked planned image
    # Subtest: should record the planned path with the target bytes hash when the planned image is a symlink and the Read names it or its target
    ok 1 - should record the planned path with the target bytes hash when the planned image is a symlink and the Read names it or its target
      ---
      duration_ms: 138.619062
      type: 'test'
      ...
    1..1
ok 2 - verify-read hook with a symlinked planned image
  ---
  duration_ms: 138.747689
  type: 'suite'
  ...
# Subtest: verify-read hook ignores other reads
    # Subtest: should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
    ok 1 - should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
      ---
      duration_ms: 274.480943
      type: 'test'
      ...
    # Subtest: should record nothing when another session with no run open reads the image
    ok 2 - should record nothing when another session with no run open reads the image
      ---
      duration_ms: 146.531893
      type: 'test'
      ...
    # Subtest: should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
    ok 3 - should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
      ---
      duration_ms: 85.229942
      type: 'test'
      ...
    # Subtest: should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
    ok 4 - should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
      ---
      duration_ms: 649.542597
      type: 'test'
      ...
    # Subtest: should record nothing and stay silent when the run has no plan.json or a broken one
    ok 5 - should record nothing and stay silent when the run has no plan.json or a broken one
      ---
      duration_ms: 86.011512
      type: 'test'
      ...
    1..5
ok 3 - verify-read hook ignores other reads
  ---
  duration_ms: 1242.184384
  type: 'suite'
  ...
# Subtest: verify-read hook with a broken session marker
    # Subtest: should record nothing and exit 0 silently when the session marker has no run or repo string
    ok 1 - should record nothing and exit 0 silently when the session marker has no run or repo string
      ---
      duration_ms: 523.18783
      type: 'test'
      ...
    1..1
ok 4 - verify-read hook with a broken session marker
  ---
  duration_ms: 523.408641
  type: 'suite'
  ...
# Subtest: verify-read hook flag error
    # Subtest: should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
    ok 1 - should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
      ---
      duration_ms: 104.372799
      type: 'test'
      ...
    # Subtest: should still print the block when the flag is invalid and stdin is not JSON
    ok 2 - should still print the block when the flag is invalid and stdin is not JSON
      ---
      duration_ms: 112.731929
      type: 'test'
      ...
    1..2
ok 5 - verify-read hook flag error
  ---
  duration_ms: 217.232221
... [cut: the output was 49440 chars; the first and last 4000 are kept] ...
he want when the agent says what it saw
    ok 1 - should accept a one-line text of 20 or more characters that is not the want when the agent says what it saw
      ---
      duration_ms: 25.235751
      type: 'test'
      ...
    # Subtest: should refuse each bare word and text under 20 characters when the text says nothing
    ok 2 - should refuse each bare word and text under 20 characters when the text says nothing
      ---
      duration_ms: 0.293553
      type: 'test'
      ...
    # Subtest: should refuse text equal to want when case and spaces differ only
    ok 3 - should refuse text equal to want when case and spaces differ only
      ---
      duration_ms: 0.077194
      type: 'test'
      ...
    # Subtest: should refuse empty, multi-line and non-string text when seen is given
    ok 4 - should refuse empty, multi-line and non-string text when seen is given
      ---
      duration_ms: 0.080131
      type: 'test'
      ...
    1..4
ok 78 - seen text
  ---
  duration_ms: 25.810364
  type: 'suite'
  ...
# Subtest: read record
    # Subtest: should find the read when one record has this session, path and hash
    ok 1 - should find the read when one record has this session, path and hash
      ---
      duration_ms: 0.12318
      type: 'test'
      ...
    # Subtest: should not find the read when the session, path or hash differs
    ok 2 - should not find the read when the session, path or hash differs
      ---
      duration_ms: 0.060027
      type: 'test'
      ...
    # Subtest: should not find the read when the records are empty, not an array, or hold junk and no session is given
    ok 3 - should not find the read when the records are empty, not an array, or hold junk and no session is given
      ---
      duration_ms: 0.045299
      type: 'test'
      ...
    # Subtest: should name the Read tool, the hook and the flag when the fix is shown
    ok 4 - should name the Read tool, the hook and the flag when the fix is shown
      ---
      duration_ms: 0.13848
      type: 'test'
      ...
    1..4
ok 79 - read record
  ---
  duration_ms: 0.428654
  type: 'suite'
  ...
# Subtest: reads log
    # Subtest: should append one JSON line per read with mode 0600 and read every record back when reads are logged
    ok 1 - should append one JSON line per read with mode 0600 and read every record back when reads are logged
      ---
      duration_ms: 0.638723
      type: 'test'
      ...
    # Subtest: should skip bad lines and give no records when the log is broken or missing
    ok 2 - should skip bad lines and give no records when the log is broken or missing
      ---
      duration_ms: 0.358289
      type: 'test'
      ...
    # Subtest: should give the sha256 hex of the file bytes when a file is hashed
    ok 3 - should give the sha256 hex of the file bytes when a file is hashed
      ---
      duration_ms: 0.937897
      type: 'test'
      ...
    1..3
ok 80 - reads log
  ---
  duration_ms: 11.949341
  type: 'suite'
  ...
# Subtest: SHOT fixture PNG
    # Subtest: should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
    ok 1 - should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
      ---
      duration_ms: 64.9053
      type: 'test'
      ...
    # Subtest: should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
    ok 2 - should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
      ---
      duration_ms: 245.434397
      type: 'test'
      ...
    # Subtest: should reject a PNG when one CRC byte is wrong
    ok 3 - should reject a PNG when one CRC byte is wrong
      ---
      duration_ms: 75.847286
      type: 'test'
      ...
    1..3
ok 81 - SHOT fixture PNG
  ---
  duration_ms: 387.097376
  type: 'suite'
  ...
1..81
# tests 166
# suites 40
# pass 166
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 7927.437163
```

## Empty
<!-- verify: written by verify.mjs; sha256:6bd9ad5d8feae95c -->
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
      duration_ms: 105.180431
      type: 'test'
      ...
    # Subtest: should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
    ok 2 - should resolve a relative path from cwd and a symlinked path to the real file when the Read names them so
      ---
      duration_ms: 221.071711
      type: 'test'
      ...
    1..2
ok 1 - verify-read hook records a Read of a planned image
  ---
  duration_ms: 330.323307
  type: 'suite'
  ...
# Subtest: verify-read hook with a symlinked planned image
    # Subtest: should record the planned path with the target bytes hash when the planned image is a symlink and the Read names it or its target
    ok 1 - should record the planned path with the target bytes hash when the planned image is a symlink and the Read names it or its target
      ---
      duration_ms: 131.043792
      type: 'test'
      ...
    1..1
ok 2 - verify-read hook with a symlinked planned image
  ---
  duration_ms: 131.170932
  type: 'suite'
  ...
# Subtest: verify-read hook ignores other reads
    # Subtest: should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
    ok 1 - should record nothing when the file is not a planned image, outside the repo, missing, or the tool is not Read
      ---
      duration_ms: 396.718969
      type: 'test'
      ...
    # Subtest: should record nothing when another session with no run open reads the image
    ok 2 - should record nothing when another session with no run open reads the image
      ---
      duration_ms: 141.822342
      type: 'test'
      ...
    # Subtest: should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
    ok 3 - should record nothing when VERIFY_IMAGE_SEEN_ENABLED is false and record when VERIFY_GUARD_ENABLED is false
      ---
      duration_ms: 177.498562
      type: 'test'
      ...
    # Subtest: should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
    ok 4 - should exit 0 with no output when stdin is not JSON, a field is missing or no run is open
      ---
      duration_ms: 791.596645
      type: 'test'
      ...
    # Subtest: should record nothing and stay silent when the run has no plan.json or a broken one
    ok 5 - should record nothing and stay silent when the run has no plan.json or a broken one
      ---
      duration_ms: 70.411568
      type: 'test'
      ...
    1..5
ok 3 - verify-read hook ignores other reads
  ---
  duration_ms: 1582.881731
  type: 'suite'
  ...
# Subtest: verify-read hook with a broken session marker
    # Subtest: should record nothing and exit 0 silently when the session marker has no run or repo string
    ok 1 - should record nothing and exit 0 silently when the session marker has no run or repo string
      ---
      duration_ms: 505.433371
      type: 'test'
      ...
    1..1
ok 4 - verify-read hook with a broken session marker
  ---
  duration_ms: 505.618527
  type: 'suite'
  ...
# Subtest: verify-read hook flag error
    # Subtest: should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
    ok 1 - should print a PostToolUse block naming the flag and value when VERIFY_IMAGE_SEEN_ENABLED is invalid
      ---
      duration_ms: 74.91443
      type: 'test'
      ...
    # Subtest: should still print the block when the flag is invalid and stdin is not JSON
    ok 2 - should still print the block when the flag is invalid and stdin is not JSON
      ---
      duration_ms: 97.81117
      type: 'test'
      ...
    1..2
ok 5 - verify-read hook flag error
  ---
  duration_ms: 172.858395
... [cut: the output was 49436 chars; the first and last 4000 are kept] ...
he want when the agent says what it saw
    ok 1 - should accept a one-line text of 20 or more characters that is not the want when the agent says what it saw
      ---
      duration_ms: 0.215093
      type: 'test'
      ...
    # Subtest: should refuse each bare word and text under 20 characters when the text says nothing
    ok 2 - should refuse each bare word and text under 20 characters when the text says nothing
      ---
      duration_ms: 0.142773
      type: 'test'
      ...
    # Subtest: should refuse text equal to want when case and spaces differ only
    ok 3 - should refuse text equal to want when case and spaces differ only
      ---
      duration_ms: 0.059322
      type: 'test'
      ...
    # Subtest: should refuse empty, multi-line and non-string text when seen is given
    ok 4 - should refuse empty, multi-line and non-string text when seen is given
      ---
      duration_ms: 0.059018
      type: 'test'
      ...
    1..4
ok 78 - seen text
  ---
  duration_ms: 0.549236
  type: 'suite'
  ...
# Subtest: read record
    # Subtest: should find the read when one record has this session, path and hash
    ok 1 - should find the read when one record has this session, path and hash
      ---
      duration_ms: 0.090065
      type: 'test'
      ...
    # Subtest: should not find the read when the session, path or hash differs
    ok 2 - should not find the read when the session, path or hash differs
      ---
      duration_ms: 0.100175
      type: 'test'
      ...
    # Subtest: should not find the read when the records are empty, not an array, or hold junk and no session is given
    ok 3 - should not find the read when the records are empty, not an array, or hold junk and no session is given
      ---
      duration_ms: 0.045805
      type: 'test'
      ...
    # Subtest: should name the Read tool, the hook and the flag when the fix is shown
    ok 4 - should name the Read tool, the hook and the flag when the fix is shown
      ---
      duration_ms: 0.074045
      type: 'test'
      ...
    1..4
ok 79 - read record
  ---
  duration_ms: 0.363904
  type: 'suite'
  ...
# Subtest: reads log
    # Subtest: should append one JSON line per read with mode 0600 and read every record back when reads are logged
    ok 1 - should append one JSON line per read with mode 0600 and read every record back when reads are logged
      ---
      duration_ms: 0.471239
      type: 'test'
      ...
    # Subtest: should skip bad lines and give no records when the log is broken or missing
    ok 2 - should skip bad lines and give no records when the log is broken or missing
      ---
      duration_ms: 0.294747
      type: 'test'
      ...
    # Subtest: should give the sha256 hex of the file bytes when a file is hashed
    ok 3 - should give the sha256 hex of the file bytes when a file is hashed
      ---
      duration_ms: 0.52055
      type: 'test'
      ...
    1..3
ok 80 - reads log
  ---
  duration_ms: 1.387484
  type: 'suite'
  ...
# Subtest: SHOT fixture PNG
    # Subtest: should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
    ok 1 - should write a PNG with a valid signature, chunk lengths and CRCs, IHDR, IDAT rows and IEND last when the script runs
      ---
      duration_ms: 143.648402
      type: 'test'
      ...
    # Subtest: should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
    ok 2 - should write 0 bytes when --empty is given and a valid 64x32 PNG when no size is given
      ---
      duration_ms: 144.34161
      type: 'test'
      ...
    # Subtest: should reject a PNG when one CRC byte is wrong
    ok 3 - should reject a PNG when one CRC byte is wrong
      ---
      duration_ms: 51.674139
      type: 'test'
      ...
    1..3
ok 81 - SHOT fixture PNG
  ---
  duration_ms: 340.384957
  type: 'suite'
  ...
1..81
# tests 166
# suites 40
# pass 166
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 7794.855049
```

## Flag
<!-- verify: written by verify.mjs; sha256:fed79c08a9f464dc -->
env: cloud (local shell)
run: node skills/verify/verify.mjs claims --base origin/main
result: pass
expect: exit 0; regex /"base":"origin\/main"/
```
--- 1/3 VERIFY_IMAGE_SEEN_ENABLED unset (default true): exit 0 ---
{"ok":true,"base":"origin/main","flags":[{"name":"VERIFY_IMAGE_SEEN_ENABLED","file":"README.md"},{"name":"VERIFY_GUARD_ENABLED","file":"docs/adr/0027-verify-image-seen.md"},{"name":"VERIFY_REVIEW_HTML_ENABLED","file":"docs/verify/verify-image-seen.md"},{"name":"SEEN_MIN","file":"docs/verify/verify-image-seen.md"}],"options":[{"name":"--test","file":"hooks/verify-guard.test.mjs"},{"name":"--id","file":"hooks/verify-guard.test.mjs"},{"name":"--text","file":"hooks/verify-guard.test.mjs"},{"name":"--empty","file":"skills/verify/fixture.mjs"},{"name":"--slug","file":"skills/verify/image-seen.e2e.test.mjs"},{"name":"--only","file":"skills/verify/image-seen.e2e.test.mjs"},{"name":"--base","file":"skills/verify/image-seen.e2e.test.mjs"},{"name":"--from","file":"skills/verify/image-seen.e2e.test.mjs"},{"name":"--exit","file":"skills/verify/image-seen.e2e.test.mjs"},{"name":"--repo","file":"skills/verify/verify.mjs"},{"name":"--dod","file":"skills/verify/verify.mjs"},{"name":"--file","file":"skills/verify/verify.mjs"}],"configKeys":[{"key":"version","file":".claude-plugin/plugin.json"},{"key":"rule","file":".ratchet.json"},{"key":"file","file":".ratchet.json"},{"key":"from","file":".ratchet.json"},{"key":"to","file":".ratchet.json"},{"key":"reason","file":".ratchet.json"},{"key":"time","file":".ratchet.json"},{"key":"matcher","file":"hooks/hooks.json"},{"key":"hooks","file":"hooks/hooks.json"},{"key":"type","file":"hooks/hooks.json"},{"key":"command","file":"hooks/hooks.json"},{"key":"timeout","file":"hooks/hooks.json"}],"next":"ask the user to confirm each claim; save the answers in answers.md and the claims in claims.json"}
--- 2/3 VERIFY_IMAGE_SEEN_ENABLED=false: exit 0 ---
{"ok":true,"base":"origin/main","flags":[{"name":"VERIFY_IMAGE_SEEN_ENABLED","file":"README.md"},{"name":"VERIFY_GUARD_ENABLED","file":"docs/adr/0027-verify-image-seen.md"},{"name":"VERIFY_REVIEW_HTML_ENABLED","file":"docs/verify/verify-image-seen.md"},{"name":"SEEN_MIN","file":"docs/verify/verify-image-seen.md"}],"options":[{"name":"--test","file":"hooks/verify-guard.test.mjs"},{"name":"--id","file":"hooks/verify-guard.test.mjs"},{"name":"--text","file":"hooks/verify-guard.test.mjs"},{"name":"--empty","file":"skills/verify/fixture.mjs"},{"name":"--slug","file":"skills/verify/image-seen.e2e.test.mjs"},{"name":"--only","file":"skills/verify/image-seen.e2e.test.mjs"},{"name":"--base","file":"skills/verify/image-seen.e2e.test.mjs"},{"name":"--from","file":"skills/verify/image-seen.e2e.test.mjs"},{"name":"--exit","file":"skills/verify/image-seen.e2e.test.mjs"},{"name":"--repo","file":"skills/verify/verify.mjs"},{"name":"--dod","file":"skills/verify/verify.mjs"},{"name":"--file","file":"skills/verify/verify.mjs"}],"configKeys":[{"key":"version","file":".claude-plugin/plugin.json"},{"key":"rule","file":".ratchet.json"},{"key":"file","file":".ratchet.json"},{"key":"from","file":".ratchet.json"},{"key":"to","file":".ratchet.json"},{"key":"reason","file":".ratchet.json"},{"key":"time","file":".ratchet.json"},{"key":"matcher","file":"hooks/hooks.json"},{"key":"hooks","file":"hooks/hooks.json"},{"key":"type","file":"hooks/hooks.json"},{"key":"command","file":"hooks/hooks.json"},{"key":"timeout","file":"hooks/hooks.json"}],"next":"ask the user to confirm each claim; save the answers in answers.md and the claims in claims.json"}
--- 3/3 VERIFY_IMAGE_SEEN_ENABLED=maybe (invalid): exit 2 ---
{"ok":false,"errors":["VERIFY_IMAGE_SEEN_ENABLED=maybe is not valid: use true or false"]}
```

## Real
<!-- verify: written by verify.mjs; sha256:e4a8c597336ce58c -->
env: cloud (local shell)
run: bash /mnt/project-files/verify-image-seen/realrun/run.sh
result: pass
expect: exit 0; regex /^check: verify-read hook recorded the Read$/m
```
workdir: /tmp/realrun-6lvV
--- 4-run.json (indented)
    {"ok":false,"errors":[],"ran":["Shot"],"passed":[],"failed":[],"waiting":[],"needsSeen":[{"id":"Shot","image":"out/kpi.png","want":"the tile reads Orders, last 3 months and the value 55.8M","next":"node \"/home/user/skills/skills/verify/verify.mjs\" seen --id Shot --text \"<what the image shows>\""}],"verifyFile":"/tmp/realrun-6lvV/repo/docs/verify/kpi.md","translate":"/root/.cache/verify/repo-9479c6dc6c1d/kpi/kpi.th.md","pageWarning":"no page yet: write /root/.cache/verify/repo-9479c6dc6c1d/kpi/kpi.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again"}
    exit=1

--- 5-seen-before-read.json (indented)
    {"ok":false,"id":"Shot","errors":["Shot: this session has no Read of out/kpi.png as it is now: open out/kpi.png with the Read tool while the plugin hook verify-read is on, then run seen again; or set VERIFY_IMAGE_SEEN_ENABLED=false for the old behaviour"]}
    exit=1

--- 7-seen.json (indented)
    {"ok":true,"id":"Shot","result":"pass","verifyFile":"/tmp/realrun-6lvV/repo/docs/verify/kpi.md"}
    exit=0

--- 8-status.json (indented)
    {"ok":true,"run":"/root/.cache/verify/repo-9479c6dc6c1d/kpi","slug":"kpi","verifyFile":"/tmp/realrun-6lvV/repo/docs/verify/kpi.md","items":[{"id":"Shot","result":"pass","intact":true}],"errors":[],"staleSeen":[]}
    exit=0

--- kpi.md (indented)
    # Verify: kpi (ADR 0001)
    
    ## Shot
    <!-- verify: written by verify.mjs; sha256:8a1c939ba091db32 -->
    env: cloud (local shell)
    run: node shot.cjs
    result: pass
    expect: exit 0; text "saved out/kpi.png"
    image: out/kpi.png
    want: the tile reads Orders, last 3 months and the value 55.8M
    image-sha256: 9599cb0605b194c0bd4b1bbd3dd3e5f4dd225e1f90cd6307fbf73ff7ed983e45
    seen: A white tile with a small grey title reading Orders, last 3 months and a large bold value 55.8M
    ```
    saved out/kpi.png
    ```
    

--- reads.jsonl
{"session":"77474659-e1d7-4060-bd46-c0869f35fd75","path":"out/kpi.png","sha256":"9599cb0605b194c0bd4b1bbd3dd3e5f4dd225e1f90cd6307fbf73ff7ed983e45","time":"2026-12-10T10:19:09.424Z"}
check: run left Shot waiting with exit 1
check: seen before Read refused
check: transcript has a real Read of out/kpi.png
check: verify-read hook recorded the Read
check: seen after Read accepted
check: section has result pass, want and seen
verdict: pass
```

## Ci
<!-- verify: written by verify.mjs; sha256:013220e98371da05 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/d62dd14a8b3351f2a34fa28cb0de2f73e89bd27a/check-runs (check "node 26 on ubuntu-latest")
result: pass
expect: exit 0
```
name: node 26 on ubuntu-latest
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/48523618232/job/149072688250
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:01a3a6352538295f -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| image: items that pass with no written look at the image | all of them | 0 (when VERIFY_IMAGE_SEEN_ENABLED=true) | Waiting, Seen, Read, Real | met |
| image: items whose verify section says what the image shows | 0 | all | Section, Want, Seen | met |
