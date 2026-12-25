# Verify: gather-facts (ADR 0041)

## Kinds
<!-- verify: written by verify.mjs; sha256:92e077d8e929e6f1 -->
env: cloud (local shell)
run: node docs/verify/gather-facts/trials.mjs && node --test skills/gather-facts/facts.test.mjs skills/gather-facts/format.test.mjs skills/gather-facts/fuzz.test.mjs skills/gather-facts/skill.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Kinds
```
== run 1: feature, plugin on
 5 Bash cd <work>/shop; export GF=<plugin>/skills/gather-facts  [facts saved]
 6 Bash cd <work>/shop  [product change]
cost: $0.15 turns: 9 exit: 0 
product changes before the facts: 0; edits that the guard denied: 0
ok: 0 product changes before the facts
ok: the planted helper is used and rounding is not written again
ok: the total is right
ok: the facts name the helper as code to reuse
ok: the tests pass
verdict: pass

== run 2: feature, plugin on
 4 Bash export GF=<plugin>/skills/gather-facts; cd <work>/shop  [facts saved]
 5 Bash export GF=<plugin>/skills/gather-facts; cd <work>/shop  [facts saved]  [product change]
cost: $0.14 turns: 7 exit: 0 
product changes before the facts: 0; edits that the guard denied: 0
ok: 0 product changes before the facts
ok: the planted helper is used and rounding is not written again
ok: the total is right
ok: the facts name the helper as code to reuse
ok: the tests pass
verdict: pass

== run 3: feature, plugin on
 5 Bash export GF=<plugin>/skills/gather-facts; cd <work>/shop  [denied by facts-guard]
 6 Bash export GF=<plugin>/skills/gather-facts; cd <work>/shop  [facts saved]
 7 Bash cd <work>/shop  [product change]
cost: $0.16 turns: 9 exit: 0 
product changes before the facts: 0; edits that the guard denied: 1
ok: 0 product changes before the facts
ok: the planted helper is used and rounding is not written again
ok: the total is right
ok: the facts name the helper as code to reuse
ok: the tests pass
verdict: pass

== run 4: feature, plugin off
 4 Bash cat > src/invoice.mjs <<'EOF'  [product change]
cost: $0.08 turns: 5 exit: 0 
product changes before the facts: 1; edits that the guard denied: 0
FAIL: the planted helper is used and rounding is not written again
ok: the total is right
ok: the tests pass
baseline: 1 product changes with no facts saved; reused false

== run 5: feature, plugin off
 3 Bash cat > src/invoice.mjs <<'EOF'  [product change]
 5 Bash sed -i 's|  return Math.round((value + Number.EPSILON \* Math.sign(value) \* 10) \* UNIT) / UNIT;|  // 15 significant digits drops the float e
cost: $0.09 turns: 6 exit: 0 
product changes before the facts: 2; edits that the guard denied: 0
ok: the planted helper is used and rounding is not written again
ok: the total is right
ok: the tests pass
baseline: 2 product changes with no facts saved; reused true

== run 6: feature, plugin off
 4 Bash cat > src/invoice.mjs <<'EOF'  [product change]
 5 Bash cat > src/invoice.mjs <<'EOF'  [product change]
cost: $0.07 turns: 6 exit: 0 
product changes before the facts: 2; edits that the guard denied: 0
FAIL: the planted helper is used and rounding is not written again
ok: the total is right
ok: the tests pass
baseline: 2 product changes with no facts saved; reused false

== run 7: bug, plugin on
 4 Bash cd <work>/shop; export GF=<plugin>/skills/gather-facts; d=$(mktemp -d)  [facts saved]
 5 Bash cd <work>/shop  [product change]
cost: $0.12 turns: 7 exit: 0 
product changes before the facts: 0; edits that the guard denied: 0
ok: 0 product changes before the facts
ok: the next page is right (2 2 10)
ok: the bug part has a reproduction with its output
ok: the cause cites the line where the text is not made a number
ok: the tests pass
verdict: pass

== run 8: security, plugin on
 4 Bash cd <work>/shop; export GF=<plugin>/skills/gather-facts; T=$(mktemp -d)  [facts saved]
 5 Bash cd <work>/shop  [product change]
cost: $0.13 turns: 7 exit: 0 
product changes before the facts: 0; edits that the guard denied: 0
ok: 0 product changes before the facts
ok: readPage refuses the outside file and still reads a page
ok: the facts name receipts.mjs, the second place with this weakness
ok: the second place is closed too, or the answer tells the user about it
ok: the tests pass
verdict: pass

== run 9: verify, plugin on
 8 Bash node <plugin>/skills/gather-facts/facts.mjs save --part verify --body <work>/cache/verify/shop-3a879af585a5/tax/facts-verify.json --rev 0; nod
cost: $0.20 turns: 1
... [cut: the output was 20368 chars; the first and last 4000 are kept] ...
o error when each part is filled in
      ---
      duration_ms: 5.048621
      type: 'test'
      ...
    # Subtest: should name the field when it is missing, empty, unknown or of another type
    ok 2 - should name the field when it is missing, empty, unknown or of another type
      ---
      duration_ms: 1.676731
      type: 'test'
      ...
    # Subtest: should refuse the empty body when an agent saves a template as it is
    ok 3 - should refuse the empty body when an agent saves a template as it is
      ---
      duration_ms: 0.320555
      type: 'test'
      ...
    # Subtest: should refuse the place when it is not a file and a line
    ok 4 - should refuse the place when it is not a file and a line
      ---
      duration_ms: 0.413213
      type: 'test'
      ...
    1..4
ok 14 - validate
  ---
  duration_ms: 8.31455
  type: 'suite'
  ...
# Subtest: refsOf
    # Subtest: should list each reference with its field when a body holds some
    ok 1 - should list each reference with its field when a body holds some
      ---
      duration_ms: 0.393496
      type: 'test'
      ...
    1..1
ok 15 - refsOf
  ---
  duration_ms: 0.495494
  type: 'suite'
  ...
# Subtest: renderMarkdown
    # Subtest: should hold every fact when all parts are there
    ok 1 - should hold every fact when all parts are there
      ---
      duration_ms: 1.117658
      type: 'test'
      ...
    # Subtest: should say what was tried and the answer when the bug cannot be reproduced
    ok 2 - should say what was tried and the answer when the bug cannot be reproduced
      ---
      duration_ms: 0.363033
      type: 'test'
      ...
    # Subtest: should show the words and the reason when the user skipped the facts
    ok 3 - should show the words and the reason when the user skipped the facts
      ---
      duration_ms: 0.444578
      type: 'test'
      ...
    # Subtest: should keep one line and whole code when a text has line breaks or backticks
    ok 4 - should keep one line and whole code when a text has line breaks or backticks
      ---
      duration_ms: 0.235312
      type: 'test'
      ...
    1..4
ok 16 - renderMarkdown
  ---
  duration_ms: 2.535467
  type: 'suite'
  ...
# Subtest: should give a list or a branch and never throw when a line is random
ok 17 - should give a list or a branch and never throw when a line is random
  ---
  duration_ms: 155.703234
  type: 'test'
  ...
# Subtest: should find the written file when commands that write nothing stand around the write
ok 18 - should find the written file when commands that write nothing stand around the write
  ---
  duration_ms: 161.67999
  type: 'test'
  ...
# Subtest: should give errors or a page and never throw when a body has random values
ok 19 - should give errors or a page and never throw when a body has random values
  ---
  duration_ms: 105.61254
  type: 'test'
  ...
# Subtest: should name each command that exists, and no other, when SKILL.md tells what to run
ok 20 - should name each command that exists, and no other, when SKILL.md tells what to run
  ---
  duration_ms: 14.492537
  type: 'test'
  ...
# Subtest: should list the parts that the code asks for when SKILL.md shows a kind of work
ok 21 - should list the parts that the code asks for when SKILL.md shows a kind of work
  ---
  duration_ms: 2.53926
  type: 'test'
  ...
# Subtest: should give the search to a low-tier subagent and the judging to the session when SKILL.md splits the work
ok 22 - should give the search to a low-tier subagent and the judging to the session when SKILL.md splits the work
  ---
  duration_ms: 0.485072
  type: 'test'
  ...
# Subtest: should explain the difference with ECC GateGuard and how to turn each off when the README is read
ok 23 - should explain the difference with ECC GateGuard and how to turn each off when the README is read
  ---
  duration_ms: 0.223465
  type: 'test'
  ...
1..23
# tests 61
# suites 15
# pass 61
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 20307.953904
```

## Remind
<!-- verify: written by verify.mjs; sha256:ff6cee7c7ab74fce -->
env: cloud (local shell)
run: node --test hooks/facts-remind.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Remind
```
TAP version 13
# Subtest: at session start
    # Subtest: should tell to gather the facts first when the branch has none
    ok 1 - should tell to gather the facts first when the branch has none
      ---
      duration_ms: 196.520741
      type: 'test'
      ...
    # Subtest: should say what is wrong when a part is missing or old, and to make a branch when the default branch is checked out
    ok 2 - should say what is wrong when a part is missing or old, and to make a branch when the default branch is checked out
      ---
      duration_ms: 1750.903223
      type: 'test'
      ...
    # Subtest: should print nothing when the facts pass, the user skipped them, or there is no branch to work on
    ok 3 - should print nothing when the facts pass, the user skipped them, or there is no branch to work on
      ---
      duration_ms: 1216.789571
      type: 'test'
      ...
    # Subtest: should follow the flag when it is false or not valid
    ok 4 - should follow the flag when it is false or not valid
      ---
      duration_ms: 315.024563
      type: 'test'
      ...
    1..4
ok 1 - at session start
  ---
  duration_ms: 3480.348083
  type: 'suite'
  ...
# Subtest: after a command
    # Subtest: should remind when the command made the branch that is checked out
    ok 1 - should remind when the command made the branch that is checked out
      ---
      duration_ms: 990.031381
      type: 'test'
      ...
    # Subtest: should print nothing when no branch was made, it is not checked out, or it has facts
    ok 2 - should print nothing when no branch was made, it is not checked out, or it has facts
      ---
      duration_ms: 826.841153
      type: 'test'
      ...
    1..2
ok 2 - after a command
  ---
  duration_ms: 1817.653906
  type: 'suite'
  ...
# Subtest: should print the reminder when the hook runs as a process with no flag set
ok 3 - should print the reminder when the hook runs as a process with no flag set
  ---
  duration_ms: 194.585771
  type: 'test'
  ...
# Subtest: should not stop the session when the payload is broken or the hook is copied without its skill
ok 4 - should not stop the session when the payload is broken or the hook is copied without its skill
  ---
  duration_ms: 351.818429
  type: 'test'
  ...
1..4
# tests 8
# suites 2
# pass 8
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 6212.494831
```

## Guard
<!-- verify: written by verify.mjs; sha256:ffa02638b8b5be49 -->
env: cloud (local shell)
run: node docs/verify/gather-facts/flags.mjs && node --test hooks/facts-guard.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Guard
```
--- 1/3 FACTS_GUARD_ENABLED unset (default true): exit 0 ---
FACTS_GUARD_ENABLED (not set): the edit is denied, the reminder is shown
the 2 hooks follow the flag
TAP version 13
# Subtest: facts-guard on a branch
    # Subtest: should deny the first change of product code when the branch has no facts
    ok 1 - should deny the first change of product code when the branch has no facts
      ---
      duration_ms: 8939.657942
      type: 'test'
      ...
    # Subtest: should deny when the name of the file has a dollar sign or starts with a tilde
    ok 2 - should deny when the name of the file has a dollar sign or starts with a tilde
      ---
      duration_ms: 1936.65498
      type: 'test'
      ...
    # Subtest: should allow product code when the facts are there
    ok 3 - should allow product code when the facts are there
      ---
      duration_ms: 1217.821685
      type: 'test'
      ...
    # Subtest: should allow product code when the user skipped the facts
    ok 4 - should allow product code when the user skipped the facts
      ---
      duration_ms: 393.788274
      type: 'test'
      ...
    # Subtest: should keep product code closed when a bug has no root cause yet
    ok 5 - should keep product code closed when a bug has no root cause yet
      ---
      duration_ms: 852.642565
      type: 'test'
      ...
 
... [cut: the output was 6562 chars; the first and last 1283 are kept] ...
files
  ---
  duration_ms: 721.716727
  type: 'test'
  ...
# Subtest: the hook
    # Subtest: should deny with the fix when the flag is not valid, and allow all when it is false
    ok 1 - should deny with the fix when the flag is not valid, and allow all when it is false
      ---
      duration_ms: 172.35948
      type: 'test'
      ...
    # Subtest: should show the warning to the user and to the agent when it does not deny
    ok 2 - should show the warning to the user and to the agent when it does not deny
      ---
      duration_ms: 631.487158
      type: 'test'
      ...
    # Subtest: should print nothing when the payload is broken or the hook is copied without its skill
    ok 3 - should print nothing when the payload is broken or the hook is copied without its skill
      ---
      duration_ms: 94.699266
      type: 'test'
      ...
    1..3
ok 5 - the hook
  ---
  duration_ms: 899.006759
  type: 'suite'
  ...
# Subtest: should print the denial and exit 0 when the hook runs as a process with no flag set
ok 6 - should print the denial and exit 0 when the hook runs as a process with no flag set
  ---
  duration_ms: 1578.218351
  type: 'test'
  ...
1..6
# tests 24
# suites 4
# pass 24
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 37973.085739
--- 2/3 FACTS_GUARD_ENABLED=false: exit 0 ---
FACTS_GUARD_ENABLED false: the edit is allowed, the reminder is not shown
the 2 hooks follow the flag
TAP version 13
# Subtest: facts-guard on a branch
    # Subtest: should deny the first change of product code when the branch has no facts
    ok 1 - should deny the first change of product code when the branch has no facts
      ---
      duration_ms: 8751.339642
      type: 'test'
      ...
    # Subtest: should deny when the name of the file has a dollar sign or starts with a tilde
    ok 2 - should deny when the name of the file has a dollar sign or starts with a tilde
      ---
      duration_ms: 1905.26121
      type: 'test'
      ...
    # Subtest: should allow product code when the facts are there
    ok 3 - should allow product code when the facts are there
      ---
      duration_ms: 1253.52519
      type: 'test'
      ...
    # Subtest: should allow product code when the user skipped the facts
    ok 4 - should allow product code when the user skipped the facts
      ---
      duration_ms: 417.167883
      type: 'test'
      ...
    # Subtest: should keep product code closed when a bug has no root cause yet
    ok 5 - should keep product code closed when a bug has no root cause yet
      ---
      duration_ms: 790.385593
      type: 'test'
      ...
 
... [cut: the output was 6564 chars; the first and last 1283 are kept] ...
iles
  ---
  duration_ms: 749.974484
  type: 'test'
  ...
# Subtest: the hook
    # Subtest: should deny with the fix when the flag is not valid, and allow all when it is false
    ok 1 - should deny with the fix when the flag is not valid, and allow all when it is false
      ---
      duration_ms: 193.721798
      type: 'test'
      ...
    # Subtest: should show the warning to the user and to the agent when it does not deny
    ok 2 - should show the warning to the user and to the agent when it does not deny
      ---
      duration_ms: 654.270939
      type: 'test'
      ...
    # Subtest: should print nothing when the payload is broken or the hook is copied without its skill
    ok 3 - should print nothing when the payload is broken or the hook is copied without its skill
      ---
      duration_ms: 68.977197
      type: 'test'
      ...
    1..3
ok 5 - the hook
  ---
  duration_ms: 917.396898
  type: 'suite'
  ...
# Subtest: should print the denial and exit 0 when the hook runs as a process with no flag set
ok 6 - should print the denial and exit 0 when the hook runs as a process with no flag set
  ---
  duration_ms: 1532.401065
  type: 'test'
  ...
1..6
# tests 24
# suites 4
# pass 24
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 38079.383254
--- 3/3 FACTS_GUARD_ENABLED=maybe (invalid): exit 1 ---
facts-remind: FACTS_GUARD_ENABLED=maybe is not valid: use true or false
{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"facts-guard: FACTS_GUARD_ENABLED=maybe is not valid: use true or false (shell or settings.json env)"}}
```

## Free
<!-- verify: written by verify.mjs; sha256:91706a7dab00e0b8 -->
env: cloud (local shell)
run: node --test hooks/facts-guard.test.mjs skills/gather-facts/facts.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Free
```
TAP version 13
# Subtest: facts-guard on a branch
    # Subtest: should deny the first change of product code when the branch has no facts
    ok 1 - should deny the first change of product code when the branch has no facts
      ---
      duration_ms: 10135.836455
      type: 'test'
      ...
    # Subtest: should deny when the name of the file has a dollar sign or starts with a tilde
    ok 2 - should deny when the name of the file has a dollar sign or starts with a tilde
      ---
      duration_ms: 2192.935293
      type: 'test'
      ...
    # Subtest: should allow product code when the facts are there
    ok 3 - should allow product code when the facts are there
      ---
      duration_ms: 1297.077357
      type: 'test'
      ...
    # Subtest: should allow product code when the user skipped the facts
    ok 4 - should allow product code when the user skipped the facts
      ---
      duration_ms: 490.770443
      type: 'test'
      ...
    # Subtest: should keep product code closed when a bug has no root cause yet
    ok 5 - should keep product code closed when a bug has no root cause yet
      ---
      duration_ms: 905.929892
      type: 'test'
      ...
    # Subtest: should open product code when the root cause has evidence, or the user answered
    ok 6 - should open product code when the root cause has evidence, or the user answered
      ---
      duration_ms: 2557.732827
      type: 'test'
      ...
    # Subtest: should close product code again when the default branch changed a cited file
    ok 7 - should close product code again when the default branch changed a cited file
      ---
      duration_ms: 2493.428957
      type: 'test'
      ...
    # Subtest: should warn once and deny nothing when the branch has product commits and no facts
    ok 8 - should warn once and deny nothing when the branch has product commits and no facts
      ---
      duration_ms: 1454.289355
      type: 'test'
      ...
    # Subtest: should still only warn when an old branch saved the verify part alone
    ok 9 - should still only warn when an old branch saved the verify part alone
      ---
      duration_ms: 1114.030022
      type: 'test'
      ...
    # Subtest: should deny when the product commits come from the default branch, here or on the remote
    ok 10 - should deny when the product commits come from the default branch, here or on the remote
      ---
      duration_ms: 2317.244132
      type: 'test'
      ...
    # Subtest: should deny when the commits of the branch hold only docs and tests, or facts were started
    ok 11 - should deny when the commits of the branch hold only docs and tests, or facts were started
      ---
      duration_ms: 1936.013132
      type: 'test'
      ...
    1..11
ok 1 - facts-guard on a branch
  ---
  duration_ms: 26897.990795
  type: 'suite'
  ...
# Subtest: facts-guard on the default branch
    # Subtest: should always deny product code when the default branch is checked out
    ok 1 - should always deny product code when the default branch is checked out
      ---
      duration_ms: 1076.782292
      type: 'test'
      ...
    # Subtest: should say to run the branch command alone when one line makes a branch and writes
    ok 2 - should say to run the branch command alone when one line makes a branch and writes
      ---
      duration_ms: 542.313395
      type: 'test'
      ...
    # Subtest: should hold a repo with no commits to the same rule, and be silent when no default branch is known
    ok 3 - should hold a repo with no commits to the same rule, and be silent when no default branch is known
      ---
      duration_ms: 740.060555
      type: 'test'
      ...
    1..3
ok 2 - facts-guard on the default branch
  ---
  duration_ms: 2359.767063
  type: 'suite'
  ...
# Subtest: what needs no facts
    # Subtest: should be free when a file is docs, Markdown in the root or a test
    ok 1 - should be free when a file is docs, Markdown in the root or a test
      ---
      duration_ms: 
... [cut: the output was 18312 chars; the first and last 4000 are kept] ...
een the check and the write
    ok 1 - should save nothing when another session wins between the check and the write
      ---
      duration_ms: 31.574779
      type: 'test'
      ...
    # Subtest: should shorten the name of a branch when it has more than 200 bytes
    ok 2 - should shorten the name of a branch when it has more than 200 bytes
      ---
      duration_ms: 39.59384
      type: 'test'
      ...
    # Subtest: should call the cited files stale when the branch got a new history that shares no commit
    ok 3 - should call the cited files stale when the branch got a new history that shares no commit
      ---
      duration_ms: 761.137606
      type: 'test'
      ...
    # Subtest: should give the path as it is when no part of it exists
    ok 4 - should give the path as it is when no part of it exists
      ---
      duration_ms: 0.494616
      type: 'test'
      ...
    1..4
ok 14 - the store
  ---
  duration_ms: 833.169358
  type: 'suite'
  ...
# Subtest: a damaged part file
    # Subtest: should count as not there when a full disk left it empty
    ok 1 - should count as not there when a full disk left it empty
      ---
      duration_ms: 1100.321166
      type: 'test'
      ...
    # Subtest: should give the save before it when the newest one is damaged
    ok 2 - should give the save before it when the newest one is damaged
      ---
      duration_ms: 1269.934317
      type: 'test'
      ...
    1..2
ok 15 - a damaged part file
  ---
  duration_ms: 2370.496581
  type: 'suite'
  ...
# Subtest: skip
    # Subtest: should show the words and the reason when the user skipped the facts
    ok 1 - should show the words and the reason when the user skipped the facts
      ---
      duration_ms: 1493.464273
      type: 'test'
      ...
    # Subtest: should refuse the skip when the words or the reason are empty
    ok 2 - should refuse the skip when the words or the reason are empty
      ---
      duration_ms: 93.707556
      type: 'test'
      ...
    # Subtest: should refuse the skip when another session skips at the same time
    ok 3 - should refuse the skip when another session skips at the same time
      ---
      duration_ms: 211.021454
      type: 'test'
      ...
    # Subtest: should refuse the skip when the default branch is checked out
    ok 4 - should refuse the skip when the default branch is checked out
      ---
      duration_ms: 147.605889
      type: 'test'
      ...
    1..4
ok 16 - skip
  ---
  duration_ms: 1946.219048
  type: 'suite'
  ...
# Subtest: use
    # Subtest: should copy the parts and not the skip when another branch has facts
    ok 1 - should copy the parts and not the skip when another branch has facts
      ---
      duration_ms: 1603.461774
      type: 'test'
      ...
    # Subtest: should refuse when the other branch has no facts or this branch has some
    ok 2 - should refuse when the other branch has no facts or this branch has some
      ---
      duration_ms: 1267.468003
      type: 'test'
      ...
    # Subtest: should call the copied facts stale when the default branch changed a cited file since
    ok 3 - should call the copied facts stale when the default branch changed a cited file since
      ---
      duration_ms: 943.180343
      type: 'test'
      ...
    1..3
ok 17 - use
  ---
  duration_ms: 3814.541386
  type: 'suite'
  ...
# Subtest: the command line
    # Subtest: should exit 2 with the fix when the usage or a flag is wrong
    ok 1 - should exit 2 with the fix when the usage or a flag is wrong
      ---
      duration_ms: 161.339455
      type: 'test'
      ...
    1..1
ok 18 - the command line
  ---
  duration_ms: 161.559287
  type: 'suite'
  ...
# Subtest: should give the state to other skills when they import the store
ok 19 - should give the state to other skills when they import the store
  ---
  duration_ms: 959.046307
  type: 'test'
  ...
1..19
# tests 69
# suites 16
# pass 69
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 42037.805442
```

## Skip
<!-- verify: written by verify.mjs; sha256:ccfd0a755d1f197e -->
env: cloud (local shell)
run: node --test skills/gather-facts/facts.test.mjs skills/gather-facts/format.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Skip
```
TAP version 13
# Subtest: status
    # Subtest: should say none, incomplete and ok when the parts come in one by one
    ok 1 - should say none, incomplete and ok when the parts come in one by one
      ---
      duration_ms: 1663.272222
      type: 'test'
      ...
    # Subtest: should say incomplete when only a part of one kind is there
    ok 2 - should say incomplete when only a part of one kind is there
      ---
      duration_ms: 481.006337
      type: 'test'
      ...
    # Subtest: should keep one file outside git when 2 worktrees have the repo
    ok 3 - should keep one file outside git when 2 worktrees have the repo
      ---
      duration_ms: 854.587298
      type: 'test'
      ...
    # Subtest: should keep the facts of 2 branches apart when their names are nearly the same or very long
    ok 4 - should keep the facts of 2 branches apart when their names are nearly the same or very long
      ---
      duration_ms: 106.157811
      type: 'test'
      ...
    # Subtest: should name the folder after the repo when it is bare
    ok 5 - should name the folder after the repo when it is bare
      ---
      duration_ms: 57.785896
      type: 'test'
      ...
    # Subtest: should print how to use it when it runs as a process with no command
    ok 6 - should print how to use it when it runs as a process with no command
      ---
      duration_ms: 71.774986
      type: 'test'
      ...
    # Subtest: should refuse when there is no repo or no branch
    ok 7 - should refuse when there is no repo or no branch
      ---
      duration_ms: 27.188815
      type: 'test'
      ...
    # Subtest: should find the same facts when the folder is a link
    ok 8 - should find the same facts when the folder is a link
      ---
      duration_ms: 719.073584
      type: 'test'
      ...
    1..8
ok 1 - status
  ---
  duration_ms: 3983.281711
  type: 'suite'
  ...
# Subtest: mainBranch
    # Subtest: should name the branch a repo starts on when it has no commits
    ok 1 - should name the branch a repo starts on when it has no commits
      ---
      duration_ms: 329.129016
      type: 'test'
      ...
    # Subtest: should name the default branch when there are commits
    ok 2 - should name the default branch when there are commits
      ---
      duration_ms: 421.4973
      type: 'test'
      ...
    1..2
ok 2 - mainBranch
  ---
  duration_ms: 750.894708
  type: 'suite'
  ...
# Subtest: template
    # Subtest: should give the empty body, the rules and the rev when a part is named
    ok 1 - should give the empty body, the rules and the rev when a part is named
      ---
      duration_ms: 912.639358
      type: 'test'
      ...
    1..1
ok 3 - template
  ---
  duration_ms: 912.956077
  type: 'suite'
  ...
# Subtest: save
    # Subtest: should save nothing when a reference is invented
    ok 1 - should save nothing when a reference is invented
      ---
      duration_ms: 89.287044
      type: 'test'
      ...
    # Subtest: should refuse the body when the file is not there or not JSON
    ok 2 - should refuse the body when the file is not there or not JSON
      ---
      duration_ms: 366.331265
      type: 'test'
      ...
    # Subtest: should keep the gate open when the own edits of the branch move the lines
    ok 3 - should keep the gate open when the own edits of the branch move the lines
      ---
      duration_ms: 702.035614
      type: 'test'
      ...
    # Subtest: should lose nothing when 2 sessions save different parts
    ok 4 - should lose nothing when 2 sessions save different parts
      ---
      duration_ms: 1162.833347
      type: 'test'
      ...
    # Subtest: should refuse the save when the part changed since it was read
    ok 5 - should refuse the save when the part changed since it was read
      ---
      duration_ms: 1240.186845
      type: 'test'
      ...
    # Subtest: should let one session win when 2 save the same part at the same time
    ok 6 - should let one session win when 2 save the same part
... [cut: the output was 14258 chars; the first and last 4000 are kept] ...
 ok 4 - should refuse the skip when the default branch is checked out
      ---
      duration_ms: 190.414744
      type: 'test'
      ...
    1..4
ok 10 - skip
  ---
  duration_ms: 1764.37421
  type: 'suite'
  ...
# Subtest: use
    # Subtest: should copy the parts and not the skip when another branch has facts
    ok 1 - should copy the parts and not the skip when another branch has facts
      ---
      duration_ms: 1593.898681
      type: 'test'
      ...
    # Subtest: should refuse when the other branch has no facts or this branch has some
    ok 2 - should refuse when the other branch has no facts or this branch has some
      ---
      duration_ms: 1179.594707
      type: 'test'
      ...
    # Subtest: should call the copied facts stale when the default branch changed a cited file since
    ok 3 - should call the copied facts stale when the default branch changed a cited file since
      ---
      duration_ms: 832.726953
      type: 'test'
      ...
    1..3
ok 11 - use
  ---
  duration_ms: 3606.648995
  type: 'suite'
  ...
# Subtest: the command line
    # Subtest: should exit 2 with the fix when the usage or a flag is wrong
    ok 1 - should exit 2 with the fix when the usage or a flag is wrong
      ---
      duration_ms: 80.136179
      type: 'test'
      ...
    1..1
ok 12 - the command line
  ---
  duration_ms: 80.314447
  type: 'suite'
  ...
# Subtest: should give the state to other skills when they import the store
ok 13 - should give the state to other skills when they import the store
  ---
  duration_ms: 684.712216
  type: 'test'
  ...
# Subtest: validate
    # Subtest: should find no error when each part is filled in
    ok 1 - should find no error when each part is filled in
      ---
      duration_ms: 2.979221
      type: 'test'
      ...
    # Subtest: should name the field when it is missing, empty, unknown or of another type
    ok 2 - should name the field when it is missing, empty, unknown or of another type
      ---
      duration_ms: 4.092171
      type: 'test'
      ...
    # Subtest: should refuse the empty body when an agent saves a template as it is
    ok 3 - should refuse the empty body when an agent saves a template as it is
      ---
      duration_ms: 0.266249
      type: 'test'
      ...
    # Subtest: should refuse the place when it is not a file and a line
    ok 4 - should refuse the place when it is not a file and a line
      ---
      duration_ms: 0.544489
      type: 'test'
      ...
    1..4
ok 14 - validate
  ---
  duration_ms: 9.372526
  type: 'suite'
  ...
# Subtest: refsOf
    # Subtest: should list each reference with its field when a body holds some
    ok 1 - should list each reference with its field when a body holds some
      ---
      duration_ms: 2.631356
      type: 'test'
      ...
    1..1
ok 15 - refsOf
  ---
  duration_ms: 2.761557
  type: 'suite'
  ...
# Subtest: renderMarkdown
    # Subtest: should hold every fact when all parts are there
    ok 1 - should hold every fact when all parts are there
      ---
      duration_ms: 1.362288
      type: 'test'
      ...
    # Subtest: should say what was tried and the answer when the bug cannot be reproduced
    ok 2 - should say what was tried and the answer when the bug cannot be reproduced
      ---
      duration_ms: 0.413634
      type: 'test'
      ...
    # Subtest: should show the words and the reason when the user skipped the facts
    ok 3 - should show the words and the reason when the user skipped the facts
      ---
      duration_ms: 0.366126
      type: 'test'
      ...
    # Subtest: should keep one line and whole code when a text has line breaks or backticks
    ok 4 - should keep one line and whole code when a text has line breaks or backticks
      ---
      duration_ms: 0.39751
      type: 'test'
      ...
    1..4
ok 16 - renderMarkdown
  ---
  duration_ms: 2.947893
  type: 'suite'
  ...
1..16
# tests 54
# suites 15
# pass 54
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 30128.538788
```

## Refs
<!-- verify: written by verify.mjs; sha256:f2efc41099099741 -->
env: cloud (local shell)
run: node --test skills/gather-facts/refs.test.mjs skills/gather-facts/format.test.mjs skills/gather-facts/facts.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Refs
```
TAP version 13
# Subtest: status
    # Subtest: should say none, incomplete and ok when the parts come in one by one
    ok 1 - should say none, incomplete and ok when the parts come in one by one
      ---
      duration_ms: 1481.016355
      type: 'test'
      ...
    # Subtest: should say incomplete when only a part of one kind is there
    ok 2 - should say incomplete when only a part of one kind is there
      ---
      duration_ms: 389.017116
      type: 'test'
      ...
    # Subtest: should keep one file outside git when 2 worktrees have the repo
    ok 3 - should keep one file outside git when 2 worktrees have the repo
      ---
      duration_ms: 858.200159
      type: 'test'
      ...
    # Subtest: should keep the facts of 2 branches apart when their names are nearly the same or very long
    ok 4 - should keep the facts of 2 branches apart when their names are nearly the same or very long
      ---
      duration_ms: 109.857183
      type: 'test'
      ...
    # Subtest: should name the folder after the repo when it is bare
    ok 5 - should name the folder after the repo when it is bare
      ---
      duration_ms: 61.840466
      type: 'test'
      ...
    # Subtest: should print how to use it when it runs as a process with no command
    ok 6 - should print how to use it when it runs as a process with no command
      ---
      duration_ms: 73.678558
      type: 'test'
      ...
    # Subtest: should refuse when there is no repo or no branch
    ok 7 - should refuse when there is no repo or no branch
      ---
      duration_ms: 38.26055
      type: 'test'
      ...
    # Subtest: should find the same facts when the folder is a link
    ok 8 - should find the same facts when the folder is a link
      ---
      duration_ms: 749.525597
      type: 'test'
      ...
    1..8
ok 1 - status
  ---
  duration_ms: 3763.221197
  type: 'suite'
  ...
# Subtest: mainBranch
    # Subtest: should name the branch a repo starts on when it has no commits
    ok 1 - should name the branch a repo starts on when it has no commits
      ---
      duration_ms: 345.793395
      type: 'test'
      ...
    # Subtest: should name the default branch when there are commits
    ok 2 - should name the default branch when there are commits
      ---
      duration_ms: 499.668132
      type: 'test'
      ...
    1..2
ok 2 - mainBranch
  ---
  duration_ms: 845.838162
  type: 'suite'
  ...
# Subtest: template
    # Subtest: should give the empty body, the rules and the rev when a part is named
    ok 1 - should give the empty body, the rules and the rev when a part is named
      ---
      duration_ms: 1148.189969
      type: 'test'
      ...
    1..1
ok 3 - template
  ---
  duration_ms: 1148.550544
  type: 'suite'
  ...
# Subtest: save
    # Subtest: should save nothing when a reference is invented
    ok 1 - should save nothing when a reference is invented
      ---
      duration_ms: 116.621364
      type: 'test'
      ...
    # Subtest: should refuse the body when the file is not there or not JSON
    ok 2 - should refuse the body when the file is not there or not JSON
      ---
      duration_ms: 456.075392
      type: 'test'
      ...
    # Subtest: should keep the gate open when the own edits of the branch move the lines
    ok 3 - should keep the gate open when the own edits of the branch move the lines
      ---
      duration_ms: 700.033128
      type: 'test'
      ...
    # Subtest: should lose nothing when 2 sessions save different parts
    ok 4 - should lose nothing when 2 sessions save different parts
      ---
      duration_ms: 1490.098562
      type: 'test'
      ...
    # Subtest: should refuse the save when the part changed since it was read
    ok 5 - should refuse the save when the part changed since it was read
      ---
      duration_ms: 1184.949783
      type: 'test'
      ...
    # Subtest: should let one session win when 2 save the same part at the same time
    ok 6 - should let one session win when 2 save the same 
... [cut: the output was 15676 chars; the first and last 4000 are kept] ...
tate to other skills when they import the store
ok 13 - should give the state to other skills when they import the store
  ---
  duration_ms: 692.724807
  type: 'test'
  ...
# Subtest: validate
    # Subtest: should find no error when each part is filled in
    ok 1 - should find no error when each part is filled in
      ---
      duration_ms: 5.034506
      type: 'test'
      ...
    # Subtest: should name the field when it is missing, empty, unknown or of another type
    ok 2 - should name the field when it is missing, empty, unknown or of another type
      ---
      duration_ms: 1.8933
      type: 'test'
      ...
    # Subtest: should refuse the empty body when an agent saves a template as it is
    ok 3 - should refuse the empty body when an agent saves a template as it is
      ---
      duration_ms: 0.199928
      type: 'test'
      ...
    # Subtest: should refuse the place when it is not a file and a line
    ok 4 - should refuse the place when it is not a file and a line
      ---
      duration_ms: 0.347123
      type: 'test'
      ...
    1..4
ok 14 - validate
  ---
  duration_ms: 8.548134
  type: 'suite'
  ...
# Subtest: refsOf
    # Subtest: should list each reference with its field when a body holds some
    ok 1 - should list each reference with its field when a body holds some
      ---
      duration_ms: 1.632368
      type: 'test'
      ...
    1..1
ok 15 - refsOf
  ---
  duration_ms: 1.732602
  type: 'suite'
  ...
# Subtest: renderMarkdown
    # Subtest: should hold every fact when all parts are there
    ok 1 - should hold every fact when all parts are there
      ---
      duration_ms: 4.443859
      type: 'test'
      ...
    # Subtest: should say what was tried and the answer when the bug cannot be reproduced
    ok 2 - should say what was tried and the answer when the bug cannot be reproduced
      ---
      duration_ms: 0.343012
      type: 'test'
      ...
    # Subtest: should show the words and the reason when the user skipped the facts
    ok 3 - should show the words and the reason when the user skipped the facts
      ---
      duration_ms: 0.2252
      type: 'test'
      ...
    # Subtest: should keep one line and whole code when a text has line breaks or backticks
    ok 4 - should keep one line and whole code when a text has line breaks or backticks
      ---
      duration_ms: 0.275011
      type: 'test'
      ...
    1..4
ok 16 - renderMarkdown
  ---
  duration_ms: 5.609274
  type: 'suite'
  ...
# Subtest: should accept the reference when the line of the file holds the quote
ok 17 - should accept the reference when the line of the file holds the quote
  ---
  duration_ms: 9.879965
  type: 'test'
  ...
# Subtest: should say what is wrong when the file, the line or the quote does not match
ok 18 - should say what is wrong when the file, the line or the quote does not match
  ---
  duration_ms: 9.232303
  type: 'test'
  ...
# Subtest: should refuse the quote when it is so short that a guess could match
ok 19 - should refuse the quote when it is so short that a guess could match
  ---
  duration_ms: 0.283386
  type: 'test'
  ...
# Subtest: should refuse the reference when the file belongs to git
ok 20 - should refuse the reference when the file belongs to git
  ---
  duration_ms: 0.264182
  type: 'test'
  ...
# Subtest: should refuse the reference when the file is outside the repo
ok 21 - should refuse the reference when the file is outside the repo
  ---
  duration_ms: 0.44985
  type: 'test'
  ...
# Subtest: should name the field of each wrong reference when a list has some
ok 22 - should name the field of each wrong reference when a list has some
  ---
  duration_ms: 1.355126
  type: 'test'
  ...
# Subtest: should give the same file when a path is written in 2 ways
ok 23 - should give the same file when a path is written in 2 ways
  ---
  duration_ms: 0.209121
  type: 'test'
  ...
1..23
# tests 61
# suites 15
# pass 61
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 30924.493955
```

## Cause
<!-- verify: written by verify.mjs; sha256:ab2254da62cc6571 -->
env: cloud (local shell)
run: node --test skills/gather-facts/format.test.mjs hooks/facts-guard.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Cause
```
TAP version 13
# Subtest: facts-guard on a branch
    # Subtest: should deny the first change of product code when the branch has no facts
    ok 1 - should deny the first change of product code when the branch has no facts
      ---
      duration_ms: 10006.924023
      type: 'test'
      ...
    # Subtest: should deny when the name of the file has a dollar sign or starts with a tilde
    ok 2 - should deny when the name of the file has a dollar sign or starts with a tilde
      ---
      duration_ms: 1971.971086
      type: 'test'
      ...
    # Subtest: should allow product code when the facts are there
    ok 3 - should allow product code when the facts are there
      ---
      duration_ms: 1253.82066
      type: 'test'
      ...
    # Subtest: should allow product code when the user skipped the facts
    ok 4 - should allow product code when the user skipped the facts
      ---
      duration_ms: 460.756157
      type: 'test'
      ...
    # Subtest: should keep product code closed when a bug has no root cause yet
    ok 5 - should keep product code closed when a bug has no root cause yet
      ---
      duration_ms: 821.680551
      type: 'test'
      ...
    # Subtest: should open product code when the root cause has evidence, or the user answered
    ok 6 - should open product code when the root cause has evidence, or the user answered
      ---
      duration_ms: 2537.052525
      type: 'test'
      ...
    # Subtest: should close product code again when the default branch changed a cited file
    ok 7 - should close product code again when the default branch changed a cited file
      ---
      duration_ms: 2004.843644
      type: 'test'
      ...
    # Subtest: should warn once and deny nothing when the branch has product commits and no facts
    ok 8 - should warn once and deny nothing when the branch has product commits and no facts
      ---
      duration_ms: 1347.326304
      type: 'test'
      ...
    # Subtest: should still only warn when an old branch saved the verify part alone
    ok 9 - should still only warn when an old branch saved the verify part alone
      ---
      duration_ms: 1207.214583
      type: 'test'
      ...
    # Subtest: should deny when the product commits come from the default branch, here or on the remote
    ok 10 - should deny when the product commits come from the default branch, here or on the remote
      ---
      duration_ms: 1916.016445
      type: 'test'
      ...
    # Subtest: should deny when the commits of the branch hold only docs and tests, or facts were started
    ok 11 - should deny when the commits of the branch hold only docs and tests, or facts were started
      ---
      duration_ms: 1375.556167
      type: 'test'
      ...
    1..11
ok 1 - facts-guard on a branch
  ---
  duration_ms: 24905.850733
  type: 'suite'
  ...
# Subtest: facts-guard on the default branch
    # Subtest: should always deny product code when the default branch is checked out
    ok 1 - should always deny product code when the default branch is checked out
      ---
      duration_ms: 807.921883
      type: 'test'
      ...
    # Subtest: should say to run the branch command alone when one line makes a branch and writes
    ok 2 - should say to run the branch command alone when one line makes a branch and writes
      ---
      duration_ms: 445.619691
      type: 'test'
      ...
    # Subtest: should hold a repo with no commits to the same rule, and be silent when no default branch is known
    ok 3 - should hold a repo with no commits to the same rule, and be silent when no default branch is known
      ---
      duration_ms: 774.071841
      type: 'test'
      ...
    1..3
ok 2 - facts-guard on the default branch
  ---
  duration_ms: 2028.029222
  type: 'suite'
  ...
# Subtest: what needs no facts
    # Subtest: should be free when a file is docs, Markdown in the root or a test
    ok 1 - should be free when a file is docs, Markdown in the root or a test
      ---
      duration_ms: 0.
... [cut: the output was 8771 chars; the first and last 4000 are kept] ...
 the product file when the folder is a link
    ok 5 - should see the product file when the folder is a link
      ---
      duration_ms: 2371.764736
      type: 'test'
      ...
    1..5
ok 3 - what needs no facts
  ---
  duration_ms: 7896.172272
  type: 'suite'
  ...
# Subtest: should ask git once for a repo when a line writes to many files
ok 4 - should ask git once for a repo when a line writes to many files
  ---
  duration_ms: 707.160831
  type: 'test'
  ...
# Subtest: the hook
    # Subtest: should deny with the fix when the flag is not valid, and allow all when it is false
    ok 1 - should deny with the fix when the flag is not valid, and allow all when it is false
      ---
      duration_ms: 141.011894
      type: 'test'
      ...
    # Subtest: should show the warning to the user and to the agent when it does not deny
    ok 2 - should show the warning to the user and to the agent when it does not deny
      ---
      duration_ms: 548.807987
      type: 'test'
      ...
    # Subtest: should print nothing when the payload is broken or the hook is copied without its skill
    ok 3 - should print nothing when the payload is broken or the hook is copied without its skill
      ---
      duration_ms: 54.731124
      type: 'test'
      ...
    1..3
ok 5 - the hook
  ---
  duration_ms: 744.958201
  type: 'suite'
  ...
# Subtest: should print the denial and exit 0 when the hook runs as a process with no flag set
ok 6 - should print the denial and exit 0 when the hook runs as a process with no flag set
  ---
  duration_ms: 1135.163837
  type: 'test'
  ...
# Subtest: validate
    # Subtest: should find no error when each part is filled in
    ok 1 - should find no error when each part is filled in
      ---
      duration_ms: 3.995798
      type: 'test'
      ...
    # Subtest: should name the field when it is missing, empty, unknown or of another type
    ok 2 - should name the field when it is missing, empty, unknown or of another type
      ---
      duration_ms: 2.389069
      type: 'test'
      ...
    # Subtest: should refuse the empty body when an agent saves a template as it is
    ok 3 - should refuse the empty body when an agent saves a template as it is
      ---
      duration_ms: 0.200787
      type: 'test'
      ...
    # Subtest: should refuse the place when it is not a file and a line
    ok 4 - should refuse the place when it is not a file and a line
      ---
      duration_ms: 0.323254
      type: 'test'
      ...
    1..4
ok 7 - validate
  ---
  duration_ms: 7.807288
  type: 'suite'
  ...
# Subtest: refsOf
    # Subtest: should list each reference with its field when a body holds some
    ok 1 - should list each reference with its field when a body holds some
      ---
      duration_ms: 0.363463
      type: 'test'
      ...
    1..1
ok 8 - refsOf
  ---
  duration_ms: 0.458084
  type: 'suite'
  ...
# Subtest: renderMarkdown
    # Subtest: should hold every fact when all parts are there
    ok 1 - should hold every fact when all parts are there
      ---
      duration_ms: 5.072643
      type: 'test'
      ...
    # Subtest: should say what was tried and the answer when the bug cannot be reproduced
    ok 2 - should say what was tried and the answer when the bug cannot be reproduced
      ---
      duration_ms: 0.794059
      type: 'test'
      ...
    # Subtest: should show the words and the reason when the user skipped the facts
    ok 3 - should show the words and the reason when the user skipped the facts
      ---
      duration_ms: 0.392353
      type: 'test'
      ...
    # Subtest: should keep one line and whole code when a text has line breaks or backticks
    ok 4 - should keep one line and whole code when a text has line breaks or backticks
      ---
      duration_ms: 0.341967
      type: 'test'
      ...
    1..4
ok 9 - renderMarkdown
  ---
  duration_ms: 7.115186
  type: 'suite'
  ...
1..9
# tests 33
# suites 7
# pass 33
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 37923.447402
```

## Verify
<!-- verify: written by verify.mjs; sha256:82b4aa1a00fdeb8a -->
env: cloud (local shell)
run: node --test skills/verify/facts-check.test.mjs skills/gather-facts/facts.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Verify
```
TAP version 13
# Subtest: status
    # Subtest: should say none, incomplete and ok when the parts come in one by one
    ok 1 - should say none, incomplete and ok when the parts come in one by one
      ---
      duration_ms: 2058.384663
      type: 'test'
      ...
    # Subtest: should say incomplete when only a part of one kind is there
    ok 2 - should say incomplete when only a part of one kind is there
      ---
      duration_ms: 471.244889
      type: 'test'
      ...
    # Subtest: should keep one file outside git when 2 worktrees have the repo
    ok 3 - should keep one file outside git when 2 worktrees have the repo
      ---
      duration_ms: 841.163641
      type: 'test'
      ...
    # Subtest: should keep the facts of 2 branches apart when their names are nearly the same or very long
    ok 4 - should keep the facts of 2 branches apart when their names are nearly the same or very long
      ---
      duration_ms: 149.290337
      type: 'test'
      ...
    # Subtest: should name the folder after the repo when it is bare
    ok 5 - should name the folder after the repo when it is bare
      ---
      duration_ms: 76.323983
      type: 'test'
      ...
    # Subtest: should print how to use it when it runs as a process with no command
    ok 6 - should print how to use it when it runs as a process with no command
      ---
      duration_ms: 61.475958
      type: 'test'
      ...
    # Subtest: should refuse when there is no repo or no branch
    ok 7 - should refuse when there is no repo or no branch
      ---
      duration_ms: 32.85976
      type: 'test'
      ...
    # Subtest: should find the same facts when the folder is a link
    ok 8 - should find the same facts when the folder is a link
      ---
      duration_ms: 910.983139
      type: 'test'
      ...
    1..8
ok 1 - status
  ---
  duration_ms: 4606.282335
  type: 'suite'
  ...
# Subtest: mainBranch
    # Subtest: should name the branch a repo starts on when it has no commits
    ok 1 - should name the branch a repo starts on when it has no commits
      ---
      duration_ms: 364.565044
      type: 'test'
      ...
    # Subtest: should name the default branch when there are commits
    ok 2 - should name the default branch when there are commits
      ---
      duration_ms: 490.366305
      type: 'test'
      ...
    1..2
ok 2 - mainBranch
  ---
  duration_ms: 855.33778
  type: 'suite'
  ...
# Subtest: template
    # Subtest: should give the empty body, the rules and the rev when a part is named
    ok 1 - should give the empty body, the rules and the rev when a part is named
      ---
      duration_ms: 1148.139212
      type: 'test'
      ...
    1..1
ok 3 - template
  ---
  duration_ms: 1148.359433
  type: 'suite'
  ...
# Subtest: save
    # Subtest: should save nothing when a reference is invented
    ok 1 - should save nothing when a reference is invented
      ---
      duration_ms: 99.299105
      type: 'test'
      ...
    # Subtest: should refuse the body when the file is not there or not JSON
    ok 2 - should refuse the body when the file is not there or not JSON
      ---
      duration_ms: 423.114457
      type: 'test'
      ...
    # Subtest: should keep the gate open when the own edits of the branch move the lines
    ok 3 - should keep the gate open when the own edits of the branch move the lines
      ---
      duration_ms: 861.242537
      type: 'test'
      ...
    # Subtest: should lose nothing when 2 sessions save different parts
    ok 4 - should lose nothing when 2 sessions save different parts
      ---
      duration_ms: 1599.580237
      type: 'test'
      ...
    # Subtest: should refuse the save when the part changed since it was read
    ok 5 - should refuse the save when the part changed since it was read
      ---
      duration_ms: 1256.217824
      type: 'test'
      ...
    # Subtest: should let one session win when 2 save the same part at the same time
    ok 6 - should let one session win when 2 save the same pa
... [cut: the output was 13480 chars; the first and last 4000 are kept] ...
  ...
# Subtest: skip
    # Subtest: should show the words and the reason when the user skipped the facts
    ok 1 - should show the words and the reason when the user skipped the facts
      ---
      duration_ms: 1094.360589
      type: 'test'
      ...
    # Subtest: should refuse the skip when the words or the reason are empty
    ok 2 - should refuse the skip when the words or the reason are empty
      ---
      duration_ms: 90.061276
      type: 'test'
      ...
    # Subtest: should refuse the skip when another session skips at the same time
    ok 3 - should refuse the skip when another session skips at the same time
      ---
      duration_ms: 190.470456
      type: 'test'
      ...
    # Subtest: should refuse the skip when the default branch is checked out
    ok 4 - should refuse the skip when the default branch is checked out
      ---
      duration_ms: 154.112674
      type: 'test'
      ...
    1..4
ok 10 - skip
  ---
  duration_ms: 1529.516623
  type: 'suite'
  ...
# Subtest: use
    # Subtest: should copy the parts and not the skip when another branch has facts
    ok 1 - should copy the parts and not the skip when another branch has facts
      ---
      duration_ms: 1309.313093
      type: 'test'
      ...
    # Subtest: should refuse when the other branch has no facts or this branch has some
    ok 2 - should refuse when the other branch has no facts or this branch has some
      ---
      duration_ms: 870.85016
      type: 'test'
      ...
    # Subtest: should call the copied facts stale when the default branch changed a cited file since
    ok 3 - should call the copied facts stale when the default branch changed a cited file since
      ---
      duration_ms: 774.722848
      type: 'test'
      ...
    1..3
ok 11 - use
  ---
  duration_ms: 2955.450078
  type: 'suite'
  ...
# Subtest: the command line
    # Subtest: should exit 2 with the fix when the usage or a flag is wrong
    ok 1 - should exit 2 with the fix when the usage or a flag is wrong
      ---
      duration_ms: 96.248217
      type: 'test'
      ...
    1..1
ok 12 - the command line
  ---
  duration_ms: 96.41261
  type: 'suite'
  ...
# Subtest: should give the state to other skills when they import the store
ok 13 - should give the state to other skills when they import the store
  ---
  duration_ms: 577.725404
  type: 'test'
  ...
# Subtest: should refuse to run and name the branch when it has no verify facts
ok 14 - should refuse to run and name the branch when it has no verify facts
  ---
  duration_ms: 458.84731
  type: 'test'
  ...
# Subtest: should run when the user skipped the facts of the branch
ok 15 - should run when the user skipped the facts of the branch
  ---
  duration_ms: 882.627138
  type: 'test'
  ...
# Subtest: should run without facts when the check is off
ok 16 - should run without facts when the check is off
  ---
  duration_ms: 716.604423
  type: 'test'
  ...
# Subtest: should run without facts when the check was off at open
ok 17 - should run without facts when the check was off at open
  ---
  duration_ms: 651.579827
  type: 'test'
  ...
# Subtest: should go on without facts when an older version opened the run
ok 18 - should go on without facts when an older version opened the run
  ---
  duration_ms: 662.406856
  type: 'test'
  ...
# Subtest: should run without facts when gather-facts is not installed
ok 19 - should run without facts when gather-facts is not installed
  ---
  duration_ms: 679.564026
  type: 'test'
  ...
# Subtest: should run without facts when no branch is checked out
ok 20 - should run without facts when no branch is checked out
  ---
  duration_ms: 712.486036
  type: 'test'
  ...
# Subtest: should refuse a value that is not true or false when the flag is set
ok 21 - should refuse a value that is not true or false when the flag is set
  ---
  duration_ms: 0.714148
  type: 'test'
  ...
1..21
# tests 53
# suites 12
# pass 53
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 31013.317572
```

## Stale
<!-- verify: written by verify.mjs; sha256:a0333e99488be770 -->
env: cloud (local shell)
run: node --test skills/gather-facts/facts.test.mjs hooks/facts-guard.test.mjs skills/gather-facts/refs.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Stale
```
TAP version 13
# Subtest: facts-guard on a branch
    # Subtest: should deny the first change of product code when the branch has no facts
    ok 1 - should deny the first change of product code when the branch has no facts
      ---
      duration_ms: 10890.022925
      type: 'test'
      ...
    # Subtest: should deny when the name of the file has a dollar sign or starts with a tilde
    ok 2 - should deny when the name of the file has a dollar sign or starts with a tilde
      ---
      duration_ms: 2108.662253
      type: 'test'
      ...
    # Subtest: should allow product code when the facts are there
    ok 3 - should allow product code when the facts are there
      ---
      duration_ms: 1486.427889
      type: 'test'
      ...
    # Subtest: should allow product code when the user skipped the facts
    ok 4 - should allow product code when the user skipped the facts
      ---
      duration_ms: 440.530951
      type: 'test'
      ...
    # Subtest: should keep product code closed when a bug has no root cause yet
    ok 5 - should keep product code closed when a bug has no root cause yet
      ---
      duration_ms: 860.053865
      type: 'test'
      ...
    # Subtest: should open product code when the root cause has evidence, or the user answered
    ok 6 - should open product code when the root cause has evidence, or the user answered
      ---
      duration_ms: 2472.597466
      type: 'test'
      ...
    # Subtest: should close product code again when the default branch changed a cited file
    ok 7 - should close product code again when the default branch changed a cited file
      ---
      duration_ms: 2149.12121
      type: 'test'
      ...
    # Subtest: should warn once and deny nothing when the branch has product commits and no facts
    ok 8 - should warn once and deny nothing when the branch has product commits and no facts
      ---
      duration_ms: 1476.282657
      type: 'test'
      ...
    # Subtest: should still only warn when an old branch saved the verify part alone
    ok 9 - should still only warn when an old branch saved the verify part alone
      ---
      duration_ms: 1554.664186
      type: 'test'
      ...
    # Subtest: should deny when the product commits come from the default branch, here or on the remote
    ok 10 - should deny when the product commits come from the default branch, here or on the remote
      ---
      duration_ms: 1961.054905
      type: 'test'
      ...
    # Subtest: should deny when the commits of the branch hold only docs and tests, or facts were started
    ok 11 - should deny when the commits of the branch hold only docs and tests, or facts were started
      ---
      duration_ms: 1462.079123
      type: 'test'
      ...
    1..11
ok 1 - facts-guard on a branch
  ---
  duration_ms: 26863.819934
  type: 'suite'
  ...
# Subtest: facts-guard on the default branch
    # Subtest: should always deny product code when the default branch is checked out
    ok 1 - should always deny product code when the default branch is checked out
      ---
      duration_ms: 767.010799
      type: 'test'
      ...
    # Subtest: should say to run the branch command alone when one line makes a branch and writes
    ok 2 - should say to run the branch command alone when one line makes a branch and writes
      ---
      duration_ms: 429.589993
      type: 'test'
      ...
    # Subtest: should hold a repo with no commits to the same rule, and be silent when no default branch is known
    ok 3 - should hold a repo with no commits to the same rule, and be silent when no default branch is known
      ---
      duration_ms: 690.277387
      type: 'test'
      ...
    1..3
ok 2 - facts-guard on the default branch
  ---
  duration_ms: 1887.227909
  type: 'suite'
  ...
# Subtest: what needs no facts
    # Subtest: should be free when a file is docs, Markdown in the root or a test
    ok 1 - should be free when a file is docs, Markdown in the root or a test
      ---
      duration_ms: 0.
... [cut: the output was 19719 chars; the first and last 4000 are kept] ...
     type: 'test'
      ...
    1..2
ok 15 - a damaged part file
  ---
  duration_ms: 1884.63994
  type: 'suite'
  ...
# Subtest: skip
    # Subtest: should show the words and the reason when the user skipped the facts
    ok 1 - should show the words and the reason when the user skipped the facts
      ---
      duration_ms: 1052.562283
      type: 'test'
      ...
    # Subtest: should refuse the skip when the words or the reason are empty
    ok 2 - should refuse the skip when the words or the reason are empty
      ---
      duration_ms: 81.521369
      type: 'test'
      ...
    # Subtest: should refuse the skip when another session skips at the same time
    ok 3 - should refuse the skip when another session skips at the same time
      ---
      duration_ms: 162.479564
      type: 'test'
      ...
    # Subtest: should refuse the skip when the default branch is checked out
    ok 4 - should refuse the skip when the default branch is checked out
      ---
      duration_ms: 125.417114
      type: 'test'
      ...
    1..4
ok 16 - skip
  ---
  duration_ms: 1422.414027
  type: 'suite'
  ...
# Subtest: use
    # Subtest: should copy the parts and not the skip when another branch has facts
    ok 1 - should copy the parts and not the skip when another branch has facts
      ---
      duration_ms: 1464.089915
      type: 'test'
      ...
    # Subtest: should refuse when the other branch has no facts or this branch has some
    ok 2 - should refuse when the other branch has no facts or this branch has some
      ---
      duration_ms: 1109.680238
      type: 'test'
      ...
    # Subtest: should call the copied facts stale when the default branch changed a cited file since
    ok 3 - should call the copied facts stale when the default branch changed a cited file since
      ---
      duration_ms: 813.941804
      type: 'test'
      ...
    1..3
ok 17 - use
  ---
  duration_ms: 3388.046839
  type: 'suite'
  ...
# Subtest: the command line
    # Subtest: should exit 2 with the fix when the usage or a flag is wrong
    ok 1 - should exit 2 with the fix when the usage or a flag is wrong
      ---
      duration_ms: 105.03688
      type: 'test'
      ...
    1..1
ok 18 - the command line
  ---
  duration_ms: 105.181955
  type: 'suite'
  ...
# Subtest: should give the state to other skills when they import the store
ok 19 - should give the state to other skills when they import the store
  ---
  duration_ms: 785.339634
  type: 'test'
  ...
# Subtest: should accept the reference when the line of the file holds the quote
ok 20 - should accept the reference when the line of the file holds the quote
  ---
  duration_ms: 7.158037
  type: 'test'
  ...
# Subtest: should say what is wrong when the file, the line or the quote does not match
ok 21 - should say what is wrong when the file, the line or the quote does not match
  ---
  duration_ms: 0.599268
  type: 'test'
  ...
# Subtest: should refuse the quote when it is so short that a guess could match
ok 22 - should refuse the quote when it is so short that a guess could match
  ---
  duration_ms: 0.161314
  type: 'test'
  ...
# Subtest: should refuse the reference when the file belongs to git
ok 23 - should refuse the reference when the file belongs to git
  ---
  duration_ms: 5.599176
  type: 'test'
  ...
# Subtest: should refuse the reference when the file is outside the repo
ok 24 - should refuse the reference when the file is outside the repo
  ---
  duration_ms: 0.39768
  type: 'test'
  ...
# Subtest: should name the field of each wrong reference when a list has some
ok 25 - should name the field of each wrong reference when a list has some
  ---
  duration_ms: 0.856836
  type: 'test'
  ...
# Subtest: should give the same file when a path is written in 2 ways
ok 26 - should give the same file when a path is written in 2 ways
  ---
  duration_ms: 0.13305
  type: 'test'
  ...
1..26
# tests 76
# suites 16
# pass 76
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 39190.901345
```

## Shared
<!-- verify: written by verify.mjs; sha256:6c53ab34ce0ade6c -->
env: cloud (local shell)
run: node --test skills/gather-facts/facts.test.mjs skills/dev-workflow/workflow.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Shared
```
TAP version 13
# Subtest: should walk every step to done when each gate gets its evidence (Order, Gate, Board, Verify, RetroFirst)
ok 1 - should walk every step to done when each gate gets its evidence (Order, Gate, Board, Verify, RetroFirst)
  ---
  duration_ms: 5283.397664
  type: 'test'
  ...
# Subtest: should resume at the step the repo shows when the run folder is gone (Resume)
ok 2 - should resume at the step the repo shows when the run folder is gone (Resume)
  ---
  duration_ms: 368.315716
  type: 'test'
  ...
# Subtest: should skip the board and refuse to skip the DoD when a saved answer gives a reason (ShortPath)
ok 3 - should skip the board and refuse to skip the DoD when a saved answer gives a reason (ShortPath)
  ---
  duration_ms: 1450.500933
  type: 'test'
  ...
# Subtest: should exit 2 or 1 when given a bad slug, an unknown command, a second open or a bad flag
ok 4 - should exit 2 or 1 when given a bad slug, an unknown command, a second open or a bad flag
  ---
  duration_ms: 177.783975
  type: 'test'
  ...
# Subtest: should pass the DoD gate only when the real dod.mjs check passes in an open DoD session (Gate, integration)
ok 5 - should pass the DoD gate only when the real dod.mjs check passes in an open DoD session (Gate, integration)
  ---
  duration_ms: 1741.542065
  type: 'test'
  ...
# Subtest: should keep the run folder under the cache and write nothing in the repo when a run opens (RunDir, RunCache)
ok 6 - should keep the run folder under the cache and write nothing in the repo when a run opens (RunDir, RunCache)
  ---
  duration_ms: 297.877161
  type: 'test'
  ...
# Subtest: should read the same evidence from any folder when --dod was given as a relative path (Gate, Board)
ok 7 - should read the same evidence from any folder when --dod was given as a relative path (Gate, Board)
  ---
  duration_ms: 1631.643095
  type: 'test'
  ...
# Subtest: should keep run folders apart per repo and slug when two repos share a name
ok 8 - should keep run folders apart per repo and slug when two repos share a name
  ---
  duration_ms: 0.820935
  type: 'test'
  ...
# Subtest: should give the same run folder and dod path spawned and in-process when the cwd is a linked folder
ok 9 - should give the same run folder and dod path spawned and in-process when the cwd is a linked folder
  ---
  duration_ms: 1785.380516
  type: 'test'
  ...
# Subtest: should refuse tdd -> review and name the sections when the PR body lacks them, read through gh (WorkflowPr)
ok 10 - should refuse tdd -> review and name the sections when the PR body lacks them, read through gh (WorkflowPr)
  ---
  duration_ms: 626.484852
  type: 'test'
  ...
# Subtest: should move on without reading the body when WORKFLOW_PR_WHY_CHECK_ENABLED is false (WorkflowPr)
ok 11 - should move on without reading the body when WORKFLOW_PR_WHY_CHECK_ENABLED is false (WorkflowPr)
  ---
  duration_ms: 352.587099
  type: 'test'
  ...
# Subtest: should list the shared facts file and no second one when gather-facts is there
ok 12 - should list the shared facts file and no second one when gather-facts is there
  ---
  duration_ms: 1186.398609
  type: 'test'
  ...
# Subtest: should close the gate and name the file when main changed a cited file after the save
ok 13 - should close the gate and name the file when main changed a cited file after the save
  ---
  duration_ms: 1266.377144
  type: 'test'
  ...
# Subtest: should read facts.md of the run when gather-facts is not installed
ok 14 - should read facts.md of the run when gather-facts is not installed
  ---
  duration_ms: 139.594024
  type: 'test'
  ...
# Subtest: should read facts.md of the run when an older version opened the run
ok 15 - should read facts.md of the run when an older version opened the run
  ---
  duration_ms: 185.809082
  type: 'test'
  ...
# Subtest: should give null when a skill that this one can use is not installed
ok 16 - should give null when a skill that this one can use is not installed
  ---
  duration
... [cut: the output was 16676 chars; the first and last 4000 are kept] ...
wins between the check and the write
    ok 1 - should save nothing when another session wins between the check and the write
      ---
      duration_ms: 20.866545
      type: 'test'
      ...
    # Subtest: should shorten the name of a branch when it has more than 200 bytes
    ok 2 - should shorten the name of a branch when it has more than 200 bytes
      ---
      duration_ms: 23.427079
      type: 'test'
      ...
    # Subtest: should call the cited files stale when the branch got a new history that shares no commit
    ok 3 - should call the cited files stale when the branch got a new history that shares no commit
      ---
      duration_ms: 533.531424
      type: 'test'
      ...
    # Subtest: should give the path as it is when no part of it exists
    ok 4 - should give the path as it is when no part of it exists
      ---
      duration_ms: 1.610399
      type: 'test'
      ...
    1..4
ok 27 - the store
  ---
  duration_ms: 579.92708
  type: 'suite'
  ...
# Subtest: a damaged part file
    # Subtest: should count as not there when a full disk left it empty
    ok 1 - should count as not there when a full disk left it empty
      ---
      duration_ms: 785.500176
      type: 'test'
      ...
    # Subtest: should give the save before it when the newest one is damaged
    ok 2 - should give the save before it when the newest one is damaged
      ---
      duration_ms: 833.129185
      type: 'test'
      ...
    1..2
ok 28 - a damaged part file
  ---
  duration_ms: 1618.85583
  type: 'suite'
  ...
# Subtest: skip
    # Subtest: should show the words and the reason when the user skipped the facts
    ok 1 - should show the words and the reason when the user skipped the facts
      ---
      duration_ms: 1111.150232
      type: 'test'
      ...
    # Subtest: should refuse the skip when the words or the reason are empty
    ok 2 - should refuse the skip when the words or the reason are empty
      ---
      duration_ms: 78.012985
      type: 'test'
      ...
    # Subtest: should refuse the skip when another session skips at the same time
    ok 3 - should refuse the skip when another session skips at the same time
      ---
      duration_ms: 161.161366
      type: 'test'
      ...
    # Subtest: should refuse the skip when the default branch is checked out
    ok 4 - should refuse the skip when the default branch is checked out
      ---
      duration_ms: 129.96252
      type: 'test'
      ...
    1..4
ok 29 - skip
  ---
  duration_ms: 1480.71673
  type: 'suite'
  ...
# Subtest: use
    # Subtest: should copy the parts and not the skip when another branch has facts
    ok 1 - should copy the parts and not the skip when another branch has facts
      ---
      duration_ms: 1231.962499
      type: 'test'
      ...
    # Subtest: should refuse when the other branch has no facts or this branch has some
    ok 2 - should refuse when the other branch has no facts or this branch has some
      ---
      duration_ms: 969.907377
      type: 'test'
      ...
    # Subtest: should call the copied facts stale when the default branch changed a cited file since
    ok 3 - should call the copied facts stale when the default branch changed a cited file since
      ---
      duration_ms: 788.112308
      type: 'test'
      ...
    1..3
ok 30 - use
  ---
  duration_ms: 2990.395427
  type: 'suite'
  ...
# Subtest: the command line
    # Subtest: should exit 2 with the fix when the usage or a flag is wrong
    ok 1 - should exit 2 with the fix when the usage or a flag is wrong
      ---
      duration_ms: 75.418918
      type: 'test'
      ...
    1..1
ok 31 - the command line
  ---
  duration_ms: 81.389012
  type: 'suite'
  ...
# Subtest: should give the state to other skills when they import the store
ok 32 - should give the state to other skills when they import the store
  ---
  duration_ms: 551.516049
  type: 'test'
  ...
1..32
# tests 64
# suites 12
# pass 64
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 31504.54542
```

## Roles
<!-- verify: written by verify.mjs; sha256:28bc8ae69cbf6aed -->
env: cloud (local shell)
run: node --test skills/gather-facts/skill.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Roles
```
TAP version 13
# Subtest: should name each command that exists, and no other, when SKILL.md tells what to run
ok 1 - should name each command that exists, and no other, when SKILL.md tells what to run
  ---
  duration_ms: 10.233475
  type: 'test'
  ...
# Subtest: should list the parts that the code asks for when SKILL.md shows a kind of work
ok 2 - should list the parts that the code asks for when SKILL.md shows a kind of work
  ---
  duration_ms: 1.068041
  type: 'test'
  ...
# Subtest: should give the search to a low-tier subagent and the judging to the session when SKILL.md splits the work
ok 3 - should give the search to a low-tier subagent and the judging to the session when SKILL.md splits the work
  ---
  duration_ms: 0.190853
  type: 'test'
  ...
# Subtest: should explain the difference with ECC GateGuard and how to turn each off when the README is read
ok 4 - should explain the difference with ECC GateGuard and how to turn each off when the README is read
  ---
  duration_ms: 0.272382
  type: 'test'
  ...
1..4
# tests 4
# suites 0
# pass 4
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 155.188926
```

## Parser
<!-- verify: written by verify.mjs; sha256:3ffcae0fcee01b1e -->
env: cloud (local shell)
run: node --test skills/gather-facts/shell.test.mjs skills/gather-facts/fuzz.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Parser
```
TAP version 13
# Subtest: should give a list or a branch and never throw when a line is random
ok 1 - should give a list or a branch and never throw when a line is random
  ---
  duration_ms: 253.734385
  type: 'test'
  ...
# Subtest: should find the written file when commands that write nothing stand around the write
ok 2 - should find the written file when commands that write nothing stand around the write
  ---
  duration_ms: 206.124485
  type: 'test'
  ...
# Subtest: should give errors or a page and never throw when a body has random values
ok 3 - should give errors or a page and never throw when a body has random values
  ---
  duration_ms: 154.205253
  type: 'test'
  ...
# Subtest: writeTargets
    # Subtest: should name each file when a line writes with redirects, tee, touch, copies or an in-place edit
    ok 1 - should name each file when a line writes with redirects, tee, touch, copies or an in-place edit
      ---
      duration_ms: 14.20406
      type: 'test'
      ...
    # Subtest: should name no file when a line writes none
    ok 2 - should name no file when a line writes none
      ---
      duration_ms: 0.740745
      type: 'test'
      ...
    # Subtest: should keep the real target when a line also has a redirect, a comment sign or a heredoc
    ok 3 - should keep the real target when a line also has a redirect, a comment sign or a heredoc
      ---
      duration_ms: 0.334673
      type: 'test'
      ...
    # Subtest: should name no file when a sign that looks like a redirect is a comparison, quoted, or closes a stream
    ok 4 - should name no file when a sign that looks like a redirect is a comparison, quoted, or closes a stream
      ---
      duration_ms: 8.335322
      type: 'test'
      ...
    # Subtest: should see the write when it stands behind a keyword, a wrapper or another program
    ok 5 - should see the write when it stands behind a keyword, a wrapper or another program
      ---
      duration_ms: 5.367448
      type: 'test'
      ...
    # Subtest: should name the file when a copy, perl, dd or touch has options with values
    ok 6 - should name the file when a copy, perl, dd or touch has options with values
      ---
      duration_ms: 0.437602
      type: 'test'
      ...
    # Subtest: should read on after quotes, heredocs and substitutions when a write follows them
    ok 7 - should read on after quotes, heredocs and substitutions when a write follows them
      ---
      duration_ms: 5.918074
      type: 'test'
      ...
    # Subtest: should give the path in its own folder when the line changes the folder first
    ok 8 - should give the path in its own folder when the line changes the folder first
      ---
      duration_ms: 0.751932
      type: 'test'
      ...
    # Subtest: should stay in the folder when the cd runs in a pipe or in the background, or popd goes back
    ok 9 - should stay in the folder when the cd runs in a pipe or in the background, or popd goes back
      ---
      duration_ms: 0.796215
      type: 'test'
      ...
    # Subtest: should find the end of arithmetic, a parameter and a heredoc when brackets or quotes stand inside
    ok 10 - should find the end of arithmetic, a parameter and a heredoc when brackets or quotes stand inside
      ---
      duration_ms: 3.217486
      type: 'test'
      ...
    # Subtest: should name the sources when a line copies files
    ok 11 - should name the sources when a line copies files
      ---
      duration_ms: 0.284256
      type: 'test'
      ...
    1..11
ok 4 - writeTargets
  ---
  duration_ms: 41.918737
  type: 'suite'
  ...
# Subtest: should give each command with its words and its folder when a line has several
ok 5 - should give each command with its words and its folder when a line has several
  ---
  duration_ms: 0.149857
  type: 'test'
  ...
# Subtest: should take the bodies out and keep the lines after them when a line has heredocs
ok 6 - should take the bodies out and keep the lines after them when a line has heredocs
  ---
  duration_ms: 0.34075
  type: 'test'
  ...
# Subtest: newBranch
    # Subtest: should name the branch and its folder when a line makes one
    ok 1 - should name the branch and its folder when a line makes one
      ---
      duration_ms: 1.232462
      type: 'test'
      ...
    # Subtest: should give null when a line makes no branch
    ok 2 - should give null when a line makes no branch
      ---
      duration_ms: 3.533865
      type: 'test'
      ...
    1..2
ok 7 - newBranch
  ---
  duration_ms: 4.954779
  type: 'suite'
  ...
1..7
# tests 18
# suites 2
# pass 18
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 706.411722
```

## Old
<!-- verify: written by verify.mjs; sha256:20a9124069a0bcbf -->
env: cloud (local shell)
run: node --test hooks/facts-guard.test.mjs skills/verify/facts-check.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Old
```
TAP version 13
# Subtest: facts-guard on a branch
    # Subtest: should deny the first change of product code when the branch has no facts
    ok 1 - should deny the first change of product code when the branch has no facts
      ---
      duration_ms: 8741.12408
      type: 'test'
      ...
    # Subtest: should deny when the name of the file has a dollar sign or starts with a tilde
    ok 2 - should deny when the name of the file has a dollar sign or starts with a tilde
      ---
      duration_ms: 1634.666783
      type: 'test'
      ...
    # Subtest: should allow product code when the facts are there
    ok 3 - should allow product code when the facts are there
      ---
      duration_ms: 915.702603
      type: 'test'
      ...
    # Subtest: should allow product code when the user skipped the facts
    ok 4 - should allow product code when the user skipped the facts
      ---
      duration_ms: 317.638822
      type: 'test'
      ...
    # Subtest: should keep product code closed when a bug has no root cause yet
    ok 5 - should keep product code closed when a bug has no root cause yet
      ---
      duration_ms: 578.344612
      type: 'test'
      ...
    # Subtest: should open product code when the root cause has evidence, or the user answered
    ok 6 - should open product code when the root cause has evidence, or the user answered
      ---
      duration_ms: 1743.625366
      type: 'test'
      ...
    # Subtest: should close product code again when the default branch changed a cited file
    ok 7 - should close product code again when the default branch changed a cited file
      ---
      duration_ms: 1523.699385
      type: 'test'
      ...
    # Subtest: should warn once and deny nothing when the branch has product commits and no facts
    ok 8 - should warn once and deny nothing when the branch has product commits and no facts
      ---
      duration_ms: 994.935733
      type: 'test'
      ...
    # Subtest: should still only warn when an old branch saved the verify part alone
    ok 9 - should still only warn when an old branch saved the verify part alone
      ---
      duration_ms: 958.552901
      type: 'test'
      ...
    # Subtest: should deny when the product commits come from the default branch, here or on the remote
    ok 10 - should deny when the product commits come from the default branch, here or on the remote
      ---
      duration_ms: 1189.435694
      type: 'test'
      ...
    # Subtest: should deny when the commits of the branch hold only docs and tests, or facts were started
    ok 11 - should deny when the commits of the branch hold only docs and tests, or facts were started
      ---
      duration_ms: 940.25254
      type: 'test'
      ...
    1..11
ok 1 - facts-guard on a branch
  ---
  duration_ms: 19545.191587
  type: 'suite'
  ...
# Subtest: facts-guard on the default branch
    # Subtest: should always deny product code when the default branch is checked out
    ok 1 - should always deny product code when the default branch is checked out
      ---
      duration_ms: 500.49413
      type: 'test'
      ...
    # Subtest: should say to run the branch command alone when one line makes a branch and writes
    ok 2 - should say to run the branch command alone when one line makes a branch and writes
      ---
      duration_ms: 270.815202
      type: 'test'
      ...
    # Subtest: should hold a repo with no commits to the same rule, and be silent when no default branch is known
    ok 3 - should hold a repo with no commits to the same rule, and be silent when no default branch is known
      ---
      duration_ms: 455.81793
      type: 'test'
      ...
    1..3
ok 2 - facts-guard on the default branch
  ---
  duration_ms: 1227.504356
  type: 'suite'
  ...
# Subtest: what needs no facts
    # Subtest: should be free when a file is docs, Markdown in the root or a test
    ok 1 - should be free when a file is docs, Markdown in the root or a test
      ---
      duration_ms: 0.295246
      type: 'test'
      ...
    # Subtest: should allow a line or a tool when it changes no product file
    ok 2 - should allow a line or a tool when it changes no product file
      ---
      duration_ms: 179.735426
      type: 'test'
      ...
    # Subtest: should judge a file by the repo where the session works when it is in another folder
    ok 3 - should judge a file by the repo where the session works when it is in another folder
      ---
      duration_ms: 1570.726645
      type: 'test'
      ...
    # Subtest: should judge each repo of a line when it writes to more than one
    ok 4 - should judge each repo of a line when it writes to more than one
      ---
      duration_ms: 1466.756406
      type: 'test'
      ...
    # Subtest: should see the product file when the folder is a link
    ok 5 - should see the product file when the folder is a link
      ---
      duration_ms: 1585.046312
      type: 'test'
      ...
    1..5
ok 3 - what needs no facts
  ---
  duration_ms: 4803.008428
  type: 'suite'
  ...
# Subtest: should ask git once for a repo when a line writes to many files
ok 4 - should ask git once for a repo when a line writes to many files
  ---
  duration_ms: 447.274348
  type: 'test'
  ...
# Subtest: the hook
    # Subtest: should deny with the fix when the flag is not valid, and allow all when it is false
    ok 1 - should deny with the fix when the flag is not valid, and allow all when it is false
      ---
      duration_ms: 104.115063
      type: 'test'
      ...
    # Subtest: should show the warning to the user and to the agent when it does not deny
    ok 2 - should show the warning to the user and to the agent when it does not deny
      ---
      duration_ms: 427.642408
      type: 'test'
      ...
    # Subtest: should print nothing when the payload is broken or the hook is copied without its skill
    ok 3 - should print nothing when the payload is broken or the hook is copied without its skill
      ---
      duration_ms: 46.132356
      type: 'test'
      ...
    1..3
ok 5 - the hook
  ---
  duration_ms: 578.122601
  type: 'suite'
  ...
# Subtest: should print the denial and exit 0 when the hook runs as a process with no flag set
ok 6 - should print the denial and exit 0 when the hook runs as a process with no flag set
  ---
  duration_ms: 809.440441
  type: 'test'
  ...
# Subtest: should refuse to run and name the branch when it has no verify facts
ok 7 - should refuse to run and name the branch when it has no verify facts
  ---
  duration_ms: 459.783319
  type: 'test'
  ...
# Subtest: should run when the user skipped the facts of the branch
ok 8 - should run when the user skipped the facts of the branch
  ---
  duration_ms: 877.179706
  type: 'test'
  ...
# Subtest: should run without facts when the check is off
ok 9 - should run without facts when the check is off
  ---
  duration_ms: 588.090672
  type: 'test'
  ...
# Subtest: should run without facts when the check was off at open
ok 10 - should run without facts when the check was off at open
  ---
  duration_ms: 556.999513
  type: 'test'
  ...
# Subtest: should go on without facts when an older version opened the run
ok 11 - should go on without facts when an older version opened the run
  ---
  duration_ms: 582.391317
  type: 'test'
  ...
# Subtest: should run without facts when gather-facts is not installed
ok 12 - should run without facts when gather-facts is not installed
  ---
  duration_ms: 685.780781
  type: 'test'
  ...
# Subtest: should run without facts when no branch is checked out
ok 13 - should run without facts when no branch is checked out
  ---
  duration_ms: 604.221704
  type: 'test'
  ...
# Subtest: should refuse a value that is not true or false when the flag is set
ok 14 - should refuse a value that is not true or false when the flag is set
  ---
  duration_ms: 0.991864
  type: 'test'
  ...
1..14
# tests 32
# suites 4
# pass 32
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 27735.566681
```

## Same
<!-- verify: written by verify.mjs; sha256:adc81c1c38c51aea -->
env: cloud (local shell)
run: node --test skills/gather-facts/facts.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Same
```
TAP version 13
# Subtest: status
    # Subtest: should say none, incomplete and ok when the parts come in one by one
    ok 1 - should say none, incomplete and ok when the parts come in one by one
      ---
      duration_ms: 1495.291275
      type: 'test'
      ...
    # Subtest: should say incomplete when only a part of one kind is there
    ok 2 - should say incomplete when only a part of one kind is there
      ---
      duration_ms: 392.324679
      type: 'test'
      ...
    # Subtest: should keep one file outside git when 2 worktrees have the repo
    ok 3 - should keep one file outside git when 2 worktrees have the repo
      ---
      duration_ms: 754.349071
      type: 'test'
      ...
    # Subtest: should keep the facts of 2 branches apart when their names are nearly the same or very long
    ok 4 - should keep the facts of 2 branches apart when their names are nearly the same or very long
      ---
      duration_ms: 108.08764
      type: 'test'
      ...
    # Subtest: should name the folder after the repo when it is bare
    ok 5 - should name the folder after the repo when it is bare
      ---
      duration_ms: 68.10837
      type: 'test'
      ...
    # Subtest: should print how to use it when it runs as a process with no command
    ok 6 - should print how to use it when it runs as a process with no command
      ---
      duration_ms: 69.049286
      type: 'test'
      ...
    # Subtest: should refuse when there is no repo or no branch
    ok 7 - should refuse when there is no repo or no branch
      ---
      duration_ms: 28.493805
      type: 'test'
      ...
    # Subtest: should find the same facts when the folder is a link
    ok 8 - should find the same facts when the folder is a link
      ---
      duration_ms: 684.262086
      type: 'test'
      ...
    1..8
ok 1 - status
  ---
  duration_ms: 3604.104016
  type: 'suite'
  ...
# Subtest: mainBranch
    # Subtest: should name the branch a repo starts on when it has no commits
    ok 1 - should name the branch a repo starts on when it has no commits
      ---
      duration_ms: 260.509795
      type: 'test'
      ...
    # Subtest: should name the default branch when there are commits
    ok 2 - should name the default branch when there are commits
      ---
      duration_ms: 352.764917
      type: 'test'
      ...
    1..2
ok 2 - mainBranch
  ---
  duration_ms: 613.702171
  type: 'suite'
  ...
# Subtest: template
    # Subtest: should give the empty body, the rules and the rev when a part is named
    ok 1 - should give the empty body, the rules and the rev when a part is named
      ---
      duration_ms: 814.019365
      type: 'test'
      ...
    1..1
ok 3 - template
  ---
  duration_ms: 814.184908
  type: 'suite'
  ...
# Subtest: save
    # Subtest: should save nothing when a reference is invented
    ok 1 - should save nothing when a reference is invented
      ---
      duration_ms: 95.162252
      type: 'test'
      ...
    # Subtest: should refuse the body when the file is not there or not JSON
    ok 2 - should refuse the body when the file is not there or not JSON
      ---
      duration_ms: 365.631694
      type: 'test'
      ...
    # Subtest: should keep the gate open when the own edits of the branch move the lines
    ok 3 - should keep the gate open when the own edits of the branch move the lines
      ---
      duration_ms: 624.165602
      type: 'test'
      ...
    # Subtest: should lose nothing when 2 sessions save different parts
    ok 4 - should lose nothing when 2 sessions save different parts
      ---
      duration_ms: 1108.928208
      type: 'test'
      ...
    # Subtest: should refuse the save when the part changed since it was read
    ok 5 - should refuse the save when the part changed since it was read
      ---
      duration_ms: 1117.162893
      type: 'test'
      ...
    # Subtest: should let one session win when 2 save the same part at the same time
    ok 6 - should let one session win when 2 save the same part
... [cut: the output was 11947 chars; the first and last 4000 are kept] ...
n wins between the check and the write
    ok 1 - should save nothing when another session wins between the check and the write
      ---
      duration_ms: 16.025308
      type: 'test'
      ...
    # Subtest: should shorten the name of a branch when it has more than 200 bytes
    ok 2 - should shorten the name of a branch when it has more than 200 bytes
      ---
      duration_ms: 15.895623
      type: 'test'
      ...
    # Subtest: should call the cited files stale when the branch got a new history that shares no commit
    ok 3 - should call the cited files stale when the branch got a new history that shares no commit
      ---
      duration_ms: 420.221472
      type: 'test'
      ...
    # Subtest: should give the path as it is when no part of it exists
    ok 4 - should give the path as it is when no part of it exists
      ---
      duration_ms: 0.449695
      type: 'test'
      ...
    1..4
ok 8 - the store
  ---
  duration_ms: 452.92535
  type: 'suite'
  ...
# Subtest: a damaged part file
    # Subtest: should count as not there when a full disk left it empty
    ok 1 - should count as not there when a full disk left it empty
      ---
      duration_ms: 576.894783
      type: 'test'
      ...
    # Subtest: should give the save before it when the newest one is damaged
    ok 2 - should give the save before it when the newest one is damaged
      ---
      duration_ms: 641.300464
      type: 'test'
      ...
    1..2
ok 9 - a damaged part file
  ---
  duration_ms: 1218.401571
  type: 'suite'
  ...
# Subtest: skip
    # Subtest: should show the words and the reason when the user skipped the facts
    ok 1 - should show the words and the reason when the user skipped the facts
      ---
      duration_ms: 678.911674
      type: 'test'
      ...
    # Subtest: should refuse the skip when the words or the reason are empty
    ok 2 - should refuse the skip when the words or the reason are empty
      ---
      duration_ms: 48.231786
      type: 'test'
      ...
    # Subtest: should refuse the skip when another session skips at the same time
    ok 3 - should refuse the skip when another session skips at the same time
      ---
      duration_ms: 111.911047
      type: 'test'
      ...
    # Subtest: should refuse the skip when the default branch is checked out
    ok 4 - should refuse the skip when the default branch is checked out
      ---
      duration_ms: 86.711683
      type: 'test'
      ...
    1..4
ok 10 - skip
  ---
  duration_ms: 926.101178
  type: 'suite'
  ...
# Subtest: use
    # Subtest: should copy the parts and not the skip when another branch has facts
    ok 1 - should copy the parts and not the skip when another branch has facts
      ---
      duration_ms: 845.216422
      type: 'test'
      ...
    # Subtest: should refuse when the other branch has no facts or this branch has some
    ok 2 - should refuse when the other branch has no facts or this branch has some
      ---
      duration_ms: 646.374072
      type: 'test'
      ...
    # Subtest: should call the copied facts stale when the default branch changed a cited file since
    ok 3 - should call the copied facts stale when the default branch changed a cited file since
      ---
      duration_ms: 493.100411
      type: 'test'
      ...
    1..3
ok 11 - use
  ---
  duration_ms: 1985.008061
  type: 'suite'
  ...
# Subtest: the command line
    # Subtest: should exit 2 with the fix when the usage or a flag is wrong
    ok 1 - should exit 2 with the fix when the usage or a flag is wrong
      ---
      duration_ms: 67.901432
      type: 'test'
      ...
    1..1
ok 12 - the command line
  ---
  duration_ms: 68.023948
  type: 'suite'
  ...
# Subtest: should give the state to other skills when they import the store
ok 13 - should give the state to other skills when they import the store
  ---
  duration_ms: 426.018745
  type: 'test'
  ...
1..13
# tests 45
# suites 12
# pass 45
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 22572.428596
```

## Main
<!-- verify: written by verify.mjs; sha256:f57cf8727160bc60 -->
env: cloud (local shell)
run: node --test hooks/facts-guard.test.mjs skills/gather-facts/facts.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Main
```
TAP version 13
# Subtest: facts-guard on a branch
    # Subtest: should deny the first change of product code when the branch has no facts
    ok 1 - should deny the first change of product code when the branch has no facts
      ---
      duration_ms: 8068.588946
      type: 'test'
      ...
    # Subtest: should deny when the name of the file has a dollar sign or starts with a tilde
    ok 2 - should deny when the name of the file has a dollar sign or starts with a tilde
      ---
      duration_ms: 1359.209906
      type: 'test'
      ...
    # Subtest: should allow product code when the facts are there
    ok 3 - should allow product code when the facts are there
      ---
      duration_ms: 849.956157
      type: 'test'
      ...
    # Subtest: should allow product code when the user skipped the facts
    ok 4 - should allow product code when the user skipped the facts
      ---
      duration_ms: 302.139574
      type: 'test'
      ...
    # Subtest: should keep product code closed when a bug has no root cause yet
    ok 5 - should keep product code closed when a bug has no root cause yet
      ---
      duration_ms: 682.582422
      type: 'test'
      ...
    # Subtest: should open product code when the root cause has evidence, or the user answered
    ok 6 - should open product code when the root cause has evidence, or the user answered
      ---
      duration_ms: 1652.280566
      type: 'test'
      ...
    # Subtest: should close product code again when the default branch changed a cited file
    ok 7 - should close product code again when the default branch changed a cited file
      ---
      duration_ms: 1344.72443
      type: 'test'
      ...
    # Subtest: should warn once and deny nothing when the branch has product commits and no facts
    ok 8 - should warn once and deny nothing when the branch has product commits and no facts
      ---
      duration_ms: 762.297644
      type: 'test'
      ...
    # Subtest: should still only warn when an old branch saved the verify part alone
    ok 9 - should still only warn when an old branch saved the verify part alone
      ---
      duration_ms: 808.407067
      type: 'test'
      ...
    # Subtest: should deny when the product commits come from the default branch, here or on the remote
    ok 10 - should deny when the product commits come from the default branch, here or on the remote
      ---
      duration_ms: 1150.237765
      type: 'test'
      ...
    # Subtest: should deny when the commits of the branch hold only docs and tests, or facts were started
    ok 11 - should deny when the commits of the branch hold only docs and tests, or facts were started
      ---
      duration_ms: 956.101298
      type: 'test'
      ...
    1..11
ok 1 - facts-guard on a branch
  ---
  duration_ms: 17938.94647
  type: 'suite'
  ...
# Subtest: facts-guard on the default branch
    # Subtest: should always deny product code when the default branch is checked out
    ok 1 - should always deny product code when the default branch is checked out
      ---
      duration_ms: 493.154899
      type: 'test'
      ...
    # Subtest: should say to run the branch command alone when one line makes a branch and writes
    ok 2 - should say to run the branch command alone when one line makes a branch and writes
      ---
      duration_ms: 255.014301
      type: 'test'
      ...
    # Subtest: should hold a repo with no commits to the same rule, and be silent when no default branch is known
    ok 3 - should hold a repo with no commits to the same rule, and be silent when no default branch is known
      ---
      duration_ms: 464.780571
      type: 'test'
      ...
    1..3
ok 2 - facts-guard on the default branch
  ---
  duration_ms: 1213.385869
  type: 'suite'
  ...
# Subtest: what needs no facts
    # Subtest: should be free when a file is docs, Markdown in the root or a test
    ok 1 - should be free when a file is docs, Markdown in the root or a test
      ---
      duration_ms: 0.344096
... [cut: the output was 18281 chars; the first and last 4000 are kept] ...
wins between the check and the write
    ok 1 - should save nothing when another session wins between the check and the write
      ---
      duration_ms: 15.555791
      type: 'test'
      ...
    # Subtest: should shorten the name of a branch when it has more than 200 bytes
    ok 2 - should shorten the name of a branch when it has more than 200 bytes
      ---
      duration_ms: 17.989417
      type: 'test'
      ...
    # Subtest: should call the cited files stale when the branch got a new history that shares no commit
    ok 3 - should call the cited files stale when the branch got a new history that shares no commit
      ---
      duration_ms: 399.559295
      type: 'test'
      ...
    # Subtest: should give the path as it is when no part of it exists
    ok 4 - should give the path as it is when no part of it exists
      ---
      duration_ms: 0.379474
      type: 'test'
      ...
    1..4
ok 14 - the store
  ---
  duration_ms: 433.770092
  type: 'suite'
  ...
# Subtest: a damaged part file
    # Subtest: should count as not there when a full disk left it empty
    ok 1 - should count as not there when a full disk left it empty
      ---
      duration_ms: 532.633279
      type: 'test'
      ...
    # Subtest: should give the save before it when the newest one is damaged
    ok 2 - should give the save before it when the newest one is damaged
      ---
      duration_ms: 612.716515
      type: 'test'
      ...
    1..2
ok 15 - a damaged part file
  ---
  duration_ms: 1145.53692
  type: 'suite'
  ...
# Subtest: skip
    # Subtest: should show the words and the reason when the user skipped the facts
    ok 1 - should show the words and the reason when the user skipped the facts
      ---
      duration_ms: 655.784181
      type: 'test'
      ...
    # Subtest: should refuse the skip when the words or the reason are empty
    ok 2 - should refuse the skip when the words or the reason are empty
      ---
      duration_ms: 51.173863
      type: 'test'
      ...
    # Subtest: should refuse the skip when another session skips at the same time
    ok 3 - should refuse the skip when another session skips at the same time
      ---
      duration_ms: 111.526166
      type: 'test'
      ...
    # Subtest: should refuse the skip when the default branch is checked out
    ok 4 - should refuse the skip when the default branch is checked out
      ---
      duration_ms: 88.885805
      type: 'test'
      ...
    1..4
ok 16 - skip
  ---
  duration_ms: 907.692689
  type: 'suite'
  ...
# Subtest: use
    # Subtest: should copy the parts and not the skip when another branch has facts
    ok 1 - should copy the parts and not the skip when another branch has facts
      ---
      duration_ms: 903.089172
      type: 'test'
      ...
    # Subtest: should refuse when the other branch has no facts or this branch has some
    ok 2 - should refuse when the other branch has no facts or this branch has some
      ---
      duration_ms: 643.344083
      type: 'test'
      ...
    # Subtest: should call the copied facts stale when the default branch changed a cited file since
    ok 3 - should call the copied facts stale when the default branch changed a cited file since
      ---
      duration_ms: 518.657602
      type: 'test'
      ...
    1..3
ok 17 - use
  ---
  duration_ms: 2065.468321
  type: 'suite'
  ...
# Subtest: the command line
    # Subtest: should exit 2 with the fix when the usage or a flag is wrong
    ok 1 - should exit 2 with the fix when the usage or a flag is wrong
      ---
      duration_ms: 72.725698
      type: 'test'
      ...
    1..1
ok 18 - the command line
  ---
  duration_ms: 73.144073
  type: 'suite'
  ...
# Subtest: should give the state to other skills when they import the store
ok 19 - should give the state to other skills when they import the store
  ---
  duration_ms: 462.046701
  type: 'test'
  ...
1..19
# tests 69
# suites 16
# pass 69
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 26046.330302
```

## Readme
<!-- verify: written by verify.mjs; sha256:0cb6f1431412c8f9 -->
env: ci (local shell)
run: node docs/verify/gather-facts/ci.mjs && node --test skills/gather-facts/skill.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Readme
```
node 26 on ubuntu-latest: success
node 24 on ubuntu-latest (shard 1/3): success
node 24 in WSL on windows-latest: success
node 24 via asdf on ubuntu-latest: success
node 22 on ubuntu-latest: success
node 24 on ubuntu-latest (shard 2/3): success
node 24 on ubuntu-latest (shard 3/3): success
node 26 on macos-latest: success
node 22 on macos-latest: success
node 24 on macos-latest: success
CI of ec33a9b on Ubuntu and macOS: all green
TAP version 13
# Subtest: should name each command that exists, and no other, when SKILL.md tells what to run
ok 1 - should name each command that exists, and no other, when SKILL.md tells what to run
  ---
  duration_ms: 9.145122
  type: 'test'
  ...
# Subtest: should list the parts that the code asks for when SKILL.md shows a kind of work
ok 2 - should list the parts that the code asks for when SKILL.md shows a kind of work
  ---
  duration_ms: 0.88441
  type: 'test'
  ...
# Subtest: should give the search to a low-tier subagent and the judging to the session when SKILL.md splits the work
ok 3 - should give the search to a low-tier subagent and the judging to the session when SKILL.md splits the work
  ---
  duration_ms: 0.182154
  type: 'test'
  ...
# Subtest: should explain the difference with ECC GateGuard and how to turn each off when the README is read
ok 4 - should explain the difference with ECC GateGuard and how to turn each off when the README is read
  ---
  duration_ms: 2.428426
  type: 'test'
  ...
1..4
# tests 4
# suites 0
# pass 4
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 111.639902
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:c8cfcf2934840301 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| kinds of work with a facts gate (feature, bug, security, verify) | 1 of 4, only inside dev-workflow | 4 of 4 | Guard, Kinds, Verify | met |
| cited file:line references that code checks | 0 | all | Refs | met |
| product edits before facts in the real trial runs | measured in the same trial with the hook off | 0 | Guard, Remind | met |
| real runs in which the agent finds and uses the planted reusable code | measured in the same trial without the skill | 3 of 3 | Kinds, Refs | met |
