# Verify: no-sleep-wait (ADR 0030)

Booked: [cloud] this container (hook and wait-for.mjs runs as processes with real payloads); [ci] the PR's GitHub check runs.

## Ci check runs on HEAD

The Ci entry reads one check run; every check run on 0c4324efc29f88d7b2aa53ba927d1091ac514128, read with gh api after `wait-for.mjs --ci` (run in the background) ended with exit 0:

```
node 26 on macos-latest: completed success
node 24 on macos-latest: completed success
node 22 on macos-latest: completed success
node 26 on ubuntu-latest: completed success
node 24 on ubuntu-latest (shard 2/2): completed success
node 24 on ubuntu-latest (shard 1/2): completed success
node 24 via asdf on ubuntu-latest: completed success
node 22 on ubuntu-latest: completed success
node 24 in WSL on windows-latest: completed success
```

## VerifyMsg
<!-- verify: written by verify.mjs; sha256:25b92d23a770f304 -->
env: cloud (local shell)
run: node /root/.cache/verify/skills-d9f431e686d5/no-sleep-wait/probes/verifymsg.mjs . 'node 26 on macos-latest' && node --test skills/verify/ci.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with VerifyMsg; regex /why: check run is (queued|in_progress), not completed: run node \S+lib\/wait-for\/wait-for\.mjs --ci 0c4324efc29f88d7b2aa53ba927d1091ac514128 in the background, then verify run again/
```
ciCheck("node 26 on macos-latest") on 0c4324efc29f88d7b2aa53ba927d1091ac514128:
name: node 26 on macos-latest
status: queued
conclusion: 
html_url: https://github.com/PNNutkung/skills/actions/runs/50039544254/job/154257828552
pass: false
why: check run is queued, not completed: run node /home/user/skills/lib/wait-for/wait-for.mjs --ci 0c4324efc29f88d7b2aa53ba927d1091ac514128 in the background, then verify run again
verdict: pass
TAP version 13
# Subtest: should pass with name, status, conclusion and URL as evidence when the check run of HEAD succeeded (Envs)
ok 1 - should pass with name, status, conclusion and URL as evidence when the check run of HEAD succeeded (Envs)
  ---
  duration_ms: 2.681256
  type: 'test'
  ...
# Subtest: should fail when the check run failed, is still running or is not there (Envs fail)
ok 2 - should fail when the check run failed, is still running or is not there (Envs fail)
  ---
  duration_ms: 0.426112
  type: 'test'
  ...
# Subtest: should fail with the gh error and not throw when gh fails or prints bad JSON (Envs edge)
ok 3 - should fail with the gh error and not throw when gh fails or prints bad JSON (Envs edge)
  ---
  duration_ms: 0.19721
  type: 'test'
  ...
# Subtest: should not pass when gh fails or the named check run is missing (Envs fail)
ok 4 - should not pass when gh fails or the named check run is missing (Envs fail)
  ---
  duration_ms: 0.184127
  type: 'test'
  ...
# Subtest: should fail and name wait-for.mjs --ci <sha> in the background when the check run is not completed
ok 5 - should fail and name wait-for.mjs --ci <sha> in the background when the check run is not completed
  ---
  duration_ms: 0.189779
  type: 'test'
  ...
# Subtest: should name the status and the commit when the check run is queued
ok 6 - should name the status and the commit when the check run is queued
  ---
  duration_ms: 0.195863
  type: 'test'
  ...
# Subtest: should not name wait-for.mjs when the check run is completed
ok 7 - should not name wait-for.mjs when the check run is completed
  ---
  duration_ms: 0.167167
  type: 'test'
  ...
# Subtest: should say the PR has a merge conflict when the check is missing and an open PR of the commit is dirty (Envs fail)
ok 8 - should say the PR has a merge conflict when the check is missing and an open PR of the commit is dirty (Envs fail)
  ---
  duration_ms: 0.337748
  type: 'test'
  ...
# Subtest: should name only the missing check when the open PR has no conflict or the commit has no PR (Envs edge)
ok 9 - should name only the missing check when the open PR has no conflict or the commit has no PR (Envs edge)
  ---
  duration_ms: 0.387061
  type: 'test'
  ...
# Subtest: should not throw and name only the missing check when the PR lookup fails or prints bad JSON (Envs edge)
ok 10 - should not throw and name only the missing check when the PR lookup fails or prints bad JSON (Envs edge)
  ---
  duration_ms: 0.444122
  type: 'test'
  ...
1..10
# tests 10
# suites 0
# pass 10
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 73.565376
```

## Deny
<!-- verify: written by verify.mjs; sha256:712b8fb009030a2c -->
env: cloud (local shell)
run: node /root/.cache/verify/skills-d9f431e686d5/no-sleep-wait/probes/hook.mjs . --want deny -- 'sleep 5' 'sleep 0' 'make && sleep 5' 'make; sleep 1' 'make || sleep 1' 'echo hi | sleep 1' 'sleep 1 & wait' 'for i in 1 2; do sleep 1; done' 'while true; do sleep 1; done' 'x=$(sleep 1)' 'x=`sleep 1`' 'bash -c "sleep 2"' 'sh -c '\''make && sleep 2'\''' 'timeout 10 sleep 5' 'nice -n 5 sleep 5' 'env FOO=1 sleep 5' '/bin/sleep 3' && node --test hooks/wait-guard.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Deny; regex /summary: 17 payloads, deny=17 allow=0, want deny for all, mismatches=0/
```
hook: node /home/user/skills/hooks/wait-guard.mjs  WAIT_GUARD_ENABLED=(unset)
   Bash "sleep 5" -> deny (exit 0)
   Bash "sleep 0" -> deny (exit 0)
   Bash "make && sleep 5" -> deny (exit 0)
   Bash "make; sleep 1" -> deny (exit 0)
   Bash "make || sleep 1" -> deny (exit 0)
   Bash "echo hi | sleep 1" -> deny (exit 0)
   Bash "sleep 1 & wait" -> deny (exit 0)
   Bash "for i in 1 2; do sleep 1; done" -> deny (exit 0)
   Bash "while true; do sleep 1; done" -> deny (exit 0)
   Bash "x=$(sleep 1)" -> deny (exit 0)
   Bash "x=`sleep 1`" -> deny (exit 0)
   Bash "bash -c \"sleep 2\"" -> deny (exit 0)
   Bash "sh -c 'make && sleep 2'" -> deny (exit 0)
   Bash "timeout 10 sleep 5" -> deny (exit 0)
   Bash "nice -n 5 sleep 5" -> deny (exit 0)
   Bash "env FOO=1 sleep 5" -> deny (exit 0)
   Bash "/bin/sleep 3" -> deny (exit 0)
summary: 17 payloads, deny=17 allow=0, want deny for all, mismatches=0
verdict: pass
TAP version 13
# Subtest: a shell sleep command word
    # Subtest: should find a sleep when sleep is the whole command or joined by an operator
    ok 1 - should find a sleep when sleep is the whole command or joined by an operator
      ---
      duration_ms: 3.368706
      type: 'test'
      ...
    # Subtest: should keep the words of the sleep segment as the text when it finds one
    ok 2 - should keep the words of the sleep segment as the text when it finds one
      ---
      duration_ms: 0.307458
      type: 'test'
      ...
    # Subtest: should find a sleep when it is inside a loop body, a group, $( ) or backticks
    ok 3 - should find a sleep when it is inside a loop body, a group, $( ) or backticks
      ---
      duration_ms: 2.117488
      type: 'test'
      ...
    # Subtest: should find a sleep when timeout, nice, env, command, exec, nohup or time runs it, with their options
    ok 4 - should find a sleep when timeout, nice, env, command, exec, nohup or time runs it, with their options
      ---
      duration_ms: 0.507883
      type: 'test'
      ...
    # Subtest: should find a sleep when coproc, sudo, doas or xargs runs it, with their options
    ok 5 - should find a sleep when coproc, sudo, doas or xargs runs it, with their options
      ---
      duration_ms: 0.414492
      type: 'test'
      ...
    # Subtest: should find a sleep when it is inside a function body
    ok 6 - should find a sleep when it is inside a function body
      ---
      duration_ms: 0.233685
      type: 'test'
      ...
    # Subtest: should find a nested sleep when eval runs the words and stop at the depth limit
    ok 7 - should find a nested sleep when eval runs the words and stop at the depth limit
      ---
      duration_ms: 0.335358
      type: 'test'
      ...
    # Subtest: should find a sleep of any length when the number is 0, a fraction or has a unit
    ok 8 - should find a sleep of any length when the number is 0, a fraction or has a unit
      ---
      duration_ms: 0.241358
      type: 'test'
      ...
    # Subtest: should find one hit for each sleep when the command has several
    ok 9 - should find one hit for each sleep when the command has several
      ---
      duration_ms: 0.272017
      type: 'test'
      ...
    # Subtest: should find nothing when the command runs no sleep
    ok 10 - should find nothing when the command runs no sleep
      ---
      duration_ms: 0.52532
      type: 'test'
      ...
    1..10
ok 1 - a shell sleep command word
  ---
  duration_ms: 9.824804
  type: 'suite'
  ...
# Subtest: a shell string run by bash -c, sh -c or zsh -c
    # Subtest: should find a nested sleep when a bash -c, sh -c or zsh -c string runs one
    ok 1 - should find a nested sleep when a bash -c, sh -c or zsh -c string runs one
      ---
      duration_ms: 0.434706
      type: 'test'
      ...
    # Subtest: should give the inner sleep words as the text when the sleep is nested
    ok 2 - should give the inner sleep words as the text when the sleep is nested
      ---
      duration_ms: 0.133187
      type: 'test'
... [cut: the output was 13051 chars; the first and last 4000 are kept] ...
ation_ms: 1869.324462
      type: 'test'
      ...
    1..1
ok 6 - a parse error
  ---
  duration_ms: 1869.417664
  type: 'suite'
  ...
# Subtest: random shell lines
    # Subtest: should return a list of hits with a known form and text when it reads any random line
    ok 1 - should return a list of hits with a known form and text when it reads any random line
      ---
      duration_ms: 93.455419
      type: 'test'
      ...
    # Subtest: should give allow or one deny line and never throw when respond reads a random line
    ok 2 - should give allow or one deny line and never throw when respond reads a random line
      ---
      duration_ms: 32.060114
      type: 'test'
      ...
    # Subtest: should find the sleep when a random line ends with a plain sleep command
    ok 3 - should find the sleep when a random line ends with a plain sleep command
      ---
      duration_ms: 1.121859
      type: 'test'
      ...
    1..3
ok 7 - random shell lines
  ---
  duration_ms: 126.797523
  type: 'suite'
  ...
# Subtest: respond to a PreToolUse payload
    # Subtest: should deny with the next step that names wait-for.mjs in the background and the Monitor tool when the command sleeps
    ok 1 - should deny with the next step that names wait-for.mjs in the background and the Monitor tool when the command sleeps
      ---
      duration_ms: 0.265152
      type: 'test'
      ...
    # Subtest: should give the same next step when the wait is inline code or a nested shell
    ok 2 - should give the same next step when the wait is inline code or a nested shell
      ---
      duration_ms: 0.313295
      type: 'test'
      ...
    # Subtest: should print nothing when the command has no wait
    ok 3 - should print nothing when the command has no wait
      ---
      duration_ms: 0.069793
      type: 'test'
      ...
    # Subtest: should print exactly one JSON line when the command has several waits
    ok 4 - should print exactly one JSON line when the command has several waits
      ---
      duration_ms: 0.067677
      type: 'test'
      ...
    # Subtest: should allow a Monitor call or another tool when its input has a sleep
    ok 5 - should allow a Monitor call or another tool when its input has a sleep
      ---
      duration_ms: 0.067525
      type: 'test'
      ...
    # Subtest: should deny a Bash call when its command has the same sleep
    ok 6 - should deny a Bash call when its command has the same sleep
      ---
      duration_ms: 0.081099
      type: 'test'
      ...
    # Subtest: should allow when the payload read from its file descriptor is closed, not JSON, has no tool input or no string command
    ok 7 - should allow when the payload read from its file descriptor is closed, not JSON, has no tool input or no string command
      ---
      duration_ms: 1.40254
      type: 'test'
      ...
    # Subtest: should deny the sleep when WAIT_GUARD_ENABLED is unset, empty or true
    ok 8 - should deny the sleep when WAIT_GUARD_ENABLED is unset, empty or true
      ---
      duration_ms: 0.16431
      type: 'test'
      ...
    # Subtest: should allow every call when WAIT_GUARD_ENABLED is false
    ok 9 - should allow every call when WAIT_GUARD_ENABLED is false
      ---
      duration_ms: 0.082982
      type: 'test'
      ...
    # Subtest: should deny every Bash call with the fix when WAIT_GUARD_ENABLED is not true or false
    ok 10 - should deny every Bash call with the fix when WAIT_GUARD_ENABLED is not true or false
      ---
      duration_ms: 0.106953
      type: 'test'
      ...
    # Subtest: should allow a tool other than Bash when WAIT_GUARD_ENABLED is not valid
    ok 11 - should allow a tool other than Bash when WAIT_GUARD_ENABLED is not valid
      ---
      duration_ms: 0.04952
      type: 'test'
      ...
    1..11
ok 8 - respond to a PreToolUse payload
  ---
  duration_ms: 2.87543
  type: 'suite'
  ...
1..8
# tests 45
# suites 8
# pass 45
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 2145.413235
```

## Inline
<!-- verify: written by verify.mjs; sha256:6837fdd89b7ad628 -->
env: cloud (local shell)
run: node /root/.cache/verify/skills-d9f431e686d5/no-sleep-wait/probes/hook.mjs . --want deny -- 'python3 -c '\''import time; time.sleep(3)'\''' 'python -c '\''import time;time.sleep(1)'\''' 'node -e '\''setTimeout(() => {}, 5000)'\''' 'bash -c "node -e '\''setTimeout(()=>1,10)'\''"' && node --test hooks/wait-guard.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Inline; regex /summary: 4 payloads, deny=4 allow=0, want deny for all, mismatches=0/
```
hook: node /home/user/skills/hooks/wait-guard.mjs  WAIT_GUARD_ENABLED=(unset)
   Bash "python3 -c 'import time; time.sleep(3)'" -> deny (exit 0)
   Bash "python -c 'import time;time.sleep(1)'" -> deny (exit 0)
   Bash "node -e 'setTimeout(() => {}, 5000)'" -> deny (exit 0)
   Bash "bash -c \"node -e 'setTimeout(()=>1,10)'\"" -> deny (exit 0)
summary: 4 payloads, deny=4 allow=0, want deny for all, mismatches=0
verdict: pass
TAP version 13
# Subtest: a shell sleep command word
    # Subtest: should find a sleep when sleep is the whole command or joined by an operator
    ok 1 - should find a sleep when sleep is the whole command or joined by an operator
      ---
      duration_ms: 3.097733
      type: 'test'
      ...
    # Subtest: should keep the words of the sleep segment as the text when it finds one
    ok 2 - should keep the words of the sleep segment as the text when it finds one
      ---
      duration_ms: 0.261734
      type: 'test'
      ...
    # Subtest: should find a sleep when it is inside a loop body, a group, $( ) or backticks
    ok 3 - should find a sleep when it is inside a loop body, a group, $( ) or backticks
      ---
      duration_ms: 2.266102
      type: 'test'
      ...
    # Subtest: should find a sleep when timeout, nice, env, command, exec, nohup or time runs it, with their options
    ok 4 - should find a sleep when timeout, nice, env, command, exec, nohup or time runs it, with their options
      ---
      duration_ms: 0.502397
      type: 'test'
      ...
    # Subtest: should find a sleep when coproc, sudo, doas or xargs runs it, with their options
    ok 5 - should find a sleep when coproc, sudo, doas or xargs runs it, with their options
      ---
      duration_ms: 0.520812
      type: 'test'
      ...
    # Subtest: should find a sleep when it is inside a function body
    ok 6 - should find a sleep when it is inside a function body
      ---
      duration_ms: 0.235814
      type: 'test'
      ...
    # Subtest: should find a nested sleep when eval runs the words and stop at the depth limit
    ok 7 - should find a nested sleep when eval runs the words and stop at the depth limit
      ---
      duration_ms: 0.334083
      type: 'test'
      ...
    # Subtest: should find a sleep of any length when the number is 0, a fraction or has a unit
    ok 8 - should find a sleep of any length when the number is 0, a fraction or has a unit
      ---
      duration_ms: 0.243309
      type: 'test'
      ...
    # Subtest: should find one hit for each sleep when the command has several
    ok 9 - should find one hit for each sleep when the command has several
      ---
      duration_ms: 0.265676
      type: 'test'
      ...
    # Subtest: should find nothing when the command runs no sleep
    ok 10 - should find nothing when the command runs no sleep
      ---
      duration_ms: 0.582065
      type: 'test'
      ...
    1..10
ok 1 - a shell sleep command word
  ---
  duration_ms: 9.772168
  type: 'suite'
  ...
# Subtest: a shell string run by bash -c, sh -c or zsh -c
    # Subtest: should find a nested sleep when a bash -c, sh -c or zsh -c string runs one
    ok 1 - should find a nested sleep when a bash -c, sh -c or zsh -c string runs one
      ---
      duration_ms: 0.46766
      type: 'test'
      ...
    # Subtest: should give the inner sleep words as the text when the sleep is nested
    ok 2 - should give the inner sleep words as the text when the sleep is nested
      ---
      duration_ms: 0.132258
      type: 'test'
      ...
    # Subtest: should find a sleep when the shell strings nest three deep and nothing when they nest four deep
    ok 3 - should find a sleep when the shell strings nest three deep and nothing when they nest four deep
      ---
      duration_ms: 0.208549
      type: 'test'
      ...
    # Subtest: should find nothing when the shell string runs no sleep
    ok 4 - should find nothing when the shell string runs no sleep
      ---
      duration_ms: 0.141699
      type: 'te
... [cut: the output was 12566 chars; the first and last 4000 are kept] ...
n_ms: 1947.458931
      type: 'test'
      ...
    1..1
ok 6 - a parse error
  ---
  duration_ms: 1947.549527
  type: 'suite'
  ...
# Subtest: random shell lines
    # Subtest: should return a list of hits with a known form and text when it reads any random line
    ok 1 - should return a list of hits with a known form and text when it reads any random line
      ---
      duration_ms: 86.742791
      type: 'test'
      ...
    # Subtest: should give allow or one deny line and never throw when respond reads a random line
    ok 2 - should give allow or one deny line and never throw when respond reads a random line
      ---
      duration_ms: 33.426256
      type: 'test'
      ...
    # Subtest: should find the sleep when a random line ends with a plain sleep command
    ok 3 - should find the sleep when a random line ends with a plain sleep command
      ---
      duration_ms: 1.132582
      type: 'test'
      ...
    1..3
ok 7 - random shell lines
  ---
  duration_ms: 121.472521
  type: 'suite'
  ...
# Subtest: respond to a PreToolUse payload
    # Subtest: should deny with the next step that names wait-for.mjs in the background and the Monitor tool when the command sleeps
    ok 1 - should deny with the next step that names wait-for.mjs in the background and the Monitor tool when the command sleeps
      ---
      duration_ms: 0.270784
      type: 'test'
      ...
    # Subtest: should give the same next step when the wait is inline code or a nested shell
    ok 2 - should give the same next step when the wait is inline code or a nested shell
      ---
      duration_ms: 0.262114
      type: 'test'
      ...
    # Subtest: should print nothing when the command has no wait
    ok 3 - should print nothing when the command has no wait
      ---
      duration_ms: 0.063315
      type: 'test'
      ...
    # Subtest: should print exactly one JSON line when the command has several waits
    ok 4 - should print exactly one JSON line when the command has several waits
      ---
      duration_ms: 0.063062
      type: 'test'
      ...
    # Subtest: should allow a Monitor call or another tool when its input has a sleep
    ok 5 - should allow a Monitor call or another tool when its input has a sleep
      ---
      duration_ms: 0.067337
      type: 'test'
      ...
    # Subtest: should deny a Bash call when its command has the same sleep
    ok 6 - should deny a Bash call when its command has the same sleep
      ---
      duration_ms: 3.552207
      type: 'test'
      ...
    # Subtest: should allow when the payload read from its file descriptor is closed, not JSON, has no tool input or no string command
    ok 7 - should allow when the payload read from its file descriptor is closed, not JSON, has no tool input or no string command
      ---
      duration_ms: 1.150929
      type: 'test'
      ...
    # Subtest: should deny the sleep when WAIT_GUARD_ENABLED is unset, empty or true
    ok 8 - should deny the sleep when WAIT_GUARD_ENABLED is unset, empty or true
      ---
      duration_ms: 0.139118
      type: 'test'
      ...
    # Subtest: should allow every call when WAIT_GUARD_ENABLED is false
    ok 9 - should allow every call when WAIT_GUARD_ENABLED is false
      ---
      duration_ms: 0.070257
      type: 'test'
      ...
    # Subtest: should deny every Bash call with the fix when WAIT_GUARD_ENABLED is not true or false
    ok 10 - should deny every Bash call with the fix when WAIT_GUARD_ENABLED is not true or false
      ---
      duration_ms: 0.116373
      type: 'test'
      ...
    # Subtest: should allow a tool other than Bash when WAIT_GUARD_ENABLED is not valid
    ok 11 - should allow a tool other than Bash when WAIT_GUARD_ENABLED is not valid
      ---
      duration_ms: 0.078397
      type: 'test'
      ...
    1..11
ok 8 - respond to a PreToolUse payload
  ---
  duration_ms: 6.086969
  type: 'suite'
  ...
1..8
# tests 45
# suites 8
# pass 45
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 2253.566328
```

## NoFalse
<!-- verify: written by verify.mjs; sha256:80504b350d495707 -->
env: cloud (local shell)
run: node /root/.cache/verify/skills-d9f431e686d5/no-sleep-wait/probes/hook.mjs . --want allow -- 'echo "sleep 5"' 'grep sleep README.md' 'git commit -m "no sleep"' 'ls sleepy' 'cat sleep.log' 'rg -e "sleep 5" hooks' 'printf '\''%s'\'' '\''sleep 1'\''' 'make # sleep 5 later' && node --test hooks/wait-guard.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with NoFalse; regex /summary: 8 payloads, deny=0 allow=8, want allow for all, mismatches=0/
```
hook: node /home/user/skills/hooks/wait-guard.mjs  WAIT_GUARD_ENABLED=(unset)
   Bash "echo \"sleep 5\"" -> allow (exit 0)
   Bash "grep sleep README.md" -> allow (exit 0)
   Bash "git commit -m \"no sleep\"" -> allow (exit 0)
   Bash "ls sleepy" -> allow (exit 0)
   Bash "cat sleep.log" -> allow (exit 0)
   Bash "rg -e \"sleep 5\" hooks" -> allow (exit 0)
   Bash "printf '%s' 'sleep 1'" -> allow (exit 0)
   Bash "make # sleep 5 later" -> allow (exit 0)
summary: 8 payloads, deny=0 allow=8, want allow for all, mismatches=0
verdict: pass
TAP version 13
# Subtest: a shell sleep command word
    # Subtest: should find a sleep when sleep is the whole command or joined by an operator
    ok 1 - should find a sleep when sleep is the whole command or joined by an operator
      ---
      duration_ms: 2.681835
      type: 'test'
      ...
    # Subtest: should keep the words of the sleep segment as the text when it finds one
    ok 2 - should keep the words of the sleep segment as the text when it finds one
      ---
      duration_ms: 0.217254
      type: 'test'
      ...
    # Subtest: should find a sleep when it is inside a loop body, a group, $( ) or backticks
    ok 3 - should find a sleep when it is inside a loop body, a group, $( ) or backticks
      ---
      duration_ms: 1.790227
      type: 'test'
      ...
    # Subtest: should find a sleep when timeout, nice, env, command, exec, nohup or time runs it, with their options
    ok 4 - should find a sleep when timeout, nice, env, command, exec, nohup or time runs it, with their options
      ---
      duration_ms: 0.416051
      type: 'test'
      ...
    # Subtest: should find a sleep when coproc, sudo, doas or xargs runs it, with their options
    ok 5 - should find a sleep when coproc, sudo, doas or xargs runs it, with their options
      ---
      duration_ms: 0.349053
      type: 'test'
      ...
    # Subtest: should find a sleep when it is inside a function body
    ok 6 - should find a sleep when it is inside a function body
      ---
      duration_ms: 0.208102
      type: 'test'
      ...
    # Subtest: should find a nested sleep when eval runs the words and stop at the depth limit
    ok 7 - should find a nested sleep when eval runs the words and stop at the depth limit
      ---
      duration_ms: 0.397533
      type: 'test'
      ...
    # Subtest: should find a sleep of any length when the number is 0, a fraction or has a unit
    ok 8 - should find a sleep of any length when the number is 0, a fraction or has a unit
      ---
      duration_ms: 0.336325
      type: 'test'
      ...
    # Subtest: should find one hit for each sleep when the command has several
    ok 9 - should find one hit for each sleep when the command has several
      ---
      duration_ms: 0.368159
      type: 'test'
      ...
    # Subtest: should find nothing when the command runs no sleep
    ok 10 - should find nothing when the command runs no sleep
      ---
      duration_ms: 0.593335
      type: 'test'
      ...
    1..10
ok 1 - a shell sleep command word
  ---
  duration_ms: 8.957364
  type: 'suite'
  ...
# Subtest: a shell string run by bash -c, sh -c or zsh -c
    # Subtest: should find a nested sleep when a bash -c, sh -c or zsh -c string runs one
    ok 1 - should find a nested sleep when a bash -c, sh -c or zsh -c string runs one
      ---
      duration_ms: 0.540639
      type: 'test'
      ...
    # Subtest: should give the inner sleep words as the text when the sleep is nested
    ok 2 - should give the inner sleep words as the text when the sleep is nested
      ---
      duration_ms: 0.150624
      type: 'test'
      ...
    # Subtest: should find a sleep when the shell strings nest three deep and nothing when they nest four deep
    ok 3 - should find a sleep when the shell strings nest three deep and nothing when they nest four deep
      ---
      duration_ms: 0.311383
      type: 'test'
      ...
    # Subtest: should find nothing when the shell string runs no sleep
    
... [cut: the output was 12684 chars; the first and last 4000 are kept] ...
n_ms: 1878.332807
      type: 'test'
      ...
    1..1
ok 6 - a parse error
  ---
  duration_ms: 1878.422489
  type: 'suite'
  ...
# Subtest: random shell lines
    # Subtest: should return a list of hits with a known form and text when it reads any random line
    ok 1 - should return a list of hits with a known form and text when it reads any random line
      ---
      duration_ms: 98.913789
      type: 'test'
      ...
    # Subtest: should give allow or one deny line and never throw when respond reads a random line
    ok 2 - should give allow or one deny line and never throw when respond reads a random line
      ---
      duration_ms: 18.560752
      type: 'test'
      ...
    # Subtest: should find the sleep when a random line ends with a plain sleep command
    ok 3 - should find the sleep when a random line ends with a plain sleep command
      ---
      duration_ms: 1.130064
      type: 'test'
      ...
    1..3
ok 7 - random shell lines
  ---
  duration_ms: 118.782168
  type: 'suite'
  ...
# Subtest: respond to a PreToolUse payload
    # Subtest: should deny with the next step that names wait-for.mjs in the background and the Monitor tool when the command sleeps
    ok 1 - should deny with the next step that names wait-for.mjs in the background and the Monitor tool when the command sleeps
      ---
      duration_ms: 0.267382
      type: 'test'
      ...
    # Subtest: should give the same next step when the wait is inline code or a nested shell
    ok 2 - should give the same next step when the wait is inline code or a nested shell
      ---
      duration_ms: 0.259902
      type: 'test'
      ...
    # Subtest: should print nothing when the command has no wait
    ok 3 - should print nothing when the command has no wait
      ---
      duration_ms: 0.061177
      type: 'test'
      ...
    # Subtest: should print exactly one JSON line when the command has several waits
    ok 4 - should print exactly one JSON line when the command has several waits
      ---
      duration_ms: 0.064398
      type: 'test'
      ...
    # Subtest: should allow a Monitor call or another tool when its input has a sleep
    ok 5 - should allow a Monitor call or another tool when its input has a sleep
      ---
      duration_ms: 0.063811
      type: 'test'
      ...
    # Subtest: should deny a Bash call when its command has the same sleep
    ok 6 - should deny a Bash call when its command has the same sleep
      ---
      duration_ms: 0.064981
      type: 'test'
      ...
    # Subtest: should allow when the payload read from its file descriptor is closed, not JSON, has no tool input or no string command
    ok 7 - should allow when the payload read from its file descriptor is closed, not JSON, has no tool input or no string command
      ---
      duration_ms: 7.101876
      type: 'test'
      ...
    # Subtest: should deny the sleep when WAIT_GUARD_ENABLED is unset, empty or true
    ok 8 - should deny the sleep when WAIT_GUARD_ENABLED is unset, empty or true
      ---
      duration_ms: 0.176262
      type: 'test'
      ...
    # Subtest: should allow every call when WAIT_GUARD_ENABLED is false
    ok 9 - should allow every call when WAIT_GUARD_ENABLED is false
      ---
      duration_ms: 0.085048
      type: 'test'
      ...
    # Subtest: should deny every Bash call with the fix when WAIT_GUARD_ENABLED is not true or false
    ok 10 - should deny every Bash call with the fix when WAIT_GUARD_ENABLED is not true or false
      ---
      duration_ms: 0.120704
      type: 'test'
      ...
    # Subtest: should allow a tool other than Bash when WAIT_GUARD_ENABLED is not valid
    ok 11 - should allow a tool other than Bash when WAIT_GUARD_ENABLED is not valid
      ---
      duration_ms: 0.052357
      type: 'test'
      ...
    1..11
ok 8 - respond to a PreToolUse payload
  ---
  duration_ms: 8.563455
  type: 'suite'
  ...
1..8
# tests 45
# suites 8
# pass 45
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 2158.111372
```

## Next
<!-- verify: written by verify.mjs; sha256:66268b84de56fd98 -->
env: cloud (local shell)
run: node /root/.cache/verify/skills-d9f431e686d5/no-sleep-wait/probes/hook.mjs . --want deny --reason -- 'npm test && sleep 30' && node --test hooks/wait-guard.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Next; regex /reason: wait-guard: .*lib\/wait-for\/wait-for\.mjs --ci <sha> \| --file <path> \| --pid <n> \| --cmd '<test>' --timeout <s> in the background \(Bash run_in_background\), or use the Monitor tool/
```
hook: node /home/user/skills/hooks/wait-guard.mjs  WAIT_GUARD_ENABLED=(unset)
   Bash "npm test && sleep 30" -> deny (exit 0)
   reason: wait-guard: a fixed sleep waits after the work ends (ADR 0030). Wait on the state instead: run node /home/user/skills/lib/wait-for/wait-for.mjs --ci <sha> | --file <path> | --pid <n> | --cmd '<test>' --timeout <s> in the background (Bash run_in_background), or use the Monitor tool with an until-loop. WAIT_GUARD_ENABLED=false turns this check off.
summary: 1 payloads, deny=1 allow=0, want deny for all, mismatches=0
verdict: pass
TAP version 13
# Subtest: a shell sleep command word
    # Subtest: should find a sleep when sleep is the whole command or joined by an operator
    ok 1 - should find a sleep when sleep is the whole command or joined by an operator
      ---
      duration_ms: 3.292866
      type: 'test'
      ...
    # Subtest: should keep the words of the sleep segment as the text when it finds one
    ok 2 - should keep the words of the sleep segment as the text when it finds one
      ---
      duration_ms: 0.363469
      type: 'test'
      ...
    # Subtest: should find a sleep when it is inside a loop body, a group, $( ) or backticks
    ok 3 - should find a sleep when it is inside a loop body, a group, $( ) or backticks
      ---
      duration_ms: 2.2216
      type: 'test'
      ...
    # Subtest: should find a sleep when timeout, nice, env, command, exec, nohup or time runs it, with their options
    ok 4 - should find a sleep when timeout, nice, env, command, exec, nohup or time runs it, with their options
      ---
      duration_ms: 0.599133
      type: 'test'
      ...
    # Subtest: should find a sleep when coproc, sudo, doas or xargs runs it, with their options
    ok 5 - should find a sleep when coproc, sudo, doas or xargs runs it, with their options
      ---
      duration_ms: 0.452958
      type: 'test'
      ...
    # Subtest: should find a sleep when it is inside a function body
    ok 6 - should find a sleep when it is inside a function body
      ---
      duration_ms: 0.296072
      type: 'test'
      ...
    # Subtest: should find a nested sleep when eval runs the words and stop at the depth limit
    ok 7 - should find a nested sleep when eval runs the words and stop at the depth limit
      ---
      duration_ms: 0.387672
      type: 'test'
      ...
    # Subtest: should find a sleep of any length when the number is 0, a fraction or has a unit
    ok 8 - should find a sleep of any length when the number is 0, a fraction or has a unit
      ---
      duration_ms: 0.248796
      type: 'test'
      ...
    # Subtest: should find one hit for each sleep when the command has several
    ok 9 - should find one hit for each sleep when the command has several
      ---
      duration_ms: 0.368643
      type: 'test'
      ...
    # Subtest: should find nothing when the command runs no sleep
    ok 10 - should find nothing when the command runs no sleep
      ---
      duration_ms: 0.541458
      type: 'test'
      ...
    1..10
ok 1 - a shell sleep command word
  ---
  duration_ms: 10.321198
  type: 'suite'
  ...
# Subtest: a shell string run by bash -c, sh -c or zsh -c
    # Subtest: should find a nested sleep when a bash -c, sh -c or zsh -c string runs one
    ok 1 - should find a nested sleep when a bash -c, sh -c or zsh -c string runs one
      ---
      duration_ms: 0.469097
      type: 'test'
      ...
    # Subtest: should give the inner sleep words as the text when the sleep is nested
    ok 2 - should give the inner sleep words as the text when the sleep is nested
      ---
      duration_ms: 0.118564
      type: 'test'
      ...
    # Subtest: should find a sleep when the shell strings nest three deep and nothing when they nest four deep
    ok 3 - should find a sleep when the shell strings nest three deep and nothing when they nest four deep
      ---
      duration_ms: 0.279348
      type: 'test'
      ...
    # Subtest: should find nothing when the shell
... [cut: the output was 12706 chars; the first and last 4000 are kept] ...
ation_ms: 1873.39605
      type: 'test'
      ...
    1..1
ok 6 - a parse error
  ---
  duration_ms: 1873.500786
  type: 'suite'
  ...
# Subtest: random shell lines
    # Subtest: should return a list of hits with a known form and text when it reads any random line
    ok 1 - should return a list of hits with a known form and text when it reads any random line
      ---
      duration_ms: 95.358671
      type: 'test'
      ...
    # Subtest: should give allow or one deny line and never throw when respond reads a random line
    ok 2 - should give allow or one deny line and never throw when respond reads a random line
      ---
      duration_ms: 33.570963
      type: 'test'
      ...
    # Subtest: should find the sleep when a random line ends with a plain sleep command
    ok 3 - should find the sleep when a random line ends with a plain sleep command
      ---
      duration_ms: 1.24819
      type: 'test'
      ...
    1..3
ok 7 - random shell lines
  ---
  duration_ms: 130.344409
  type: 'suite'
  ...
# Subtest: respond to a PreToolUse payload
    # Subtest: should deny with the next step that names wait-for.mjs in the background and the Monitor tool when the command sleeps
    ok 1 - should deny with the next step that names wait-for.mjs in the background and the Monitor tool when the command sleeps
      ---
      duration_ms: 0.287059
      type: 'test'
      ...
    # Subtest: should give the same next step when the wait is inline code or a nested shell
    ok 2 - should give the same next step when the wait is inline code or a nested shell
      ---
      duration_ms: 0.262974
      type: 'test'
      ...
    # Subtest: should print nothing when the command has no wait
    ok 3 - should print nothing when the command has no wait
      ---
      duration_ms: 0.060395
      type: 'test'
      ...
    # Subtest: should print exactly one JSON line when the command has several waits
    ok 4 - should print exactly one JSON line when the command has several waits
      ---
      duration_ms: 0.065944
      type: 'test'
      ...
    # Subtest: should allow a Monitor call or another tool when its input has a sleep
    ok 5 - should allow a Monitor call or another tool when its input has a sleep
      ---
      duration_ms: 0.119688
      type: 'test'
      ...
    # Subtest: should deny a Bash call when its command has the same sleep
    ok 6 - should deny a Bash call when its command has the same sleep
      ---
      duration_ms: 5.003567
      type: 'test'
      ...
    # Subtest: should allow when the payload read from its file descriptor is closed, not JSON, has no tool input or no string command
    ok 7 - should allow when the payload read from its file descriptor is closed, not JSON, has no tool input or no string command
      ---
      duration_ms: 1.24063
      type: 'test'
      ...
    # Subtest: should deny the sleep when WAIT_GUARD_ENABLED is unset, empty or true
    ok 8 - should deny the sleep when WAIT_GUARD_ENABLED is unset, empty or true
      ---
      duration_ms: 0.155038
      type: 'test'
      ...
    # Subtest: should allow every call when WAIT_GUARD_ENABLED is false
    ok 9 - should allow every call when WAIT_GUARD_ENABLED is false
      ---
      duration_ms: 0.077159
      type: 'test'
      ...
    # Subtest: should deny every Bash call with the fix when WAIT_GUARD_ENABLED is not true or false
    ok 10 - should deny every Bash call with the fix when WAIT_GUARD_ENABLED is not true or false
      ---
      duration_ms: 0.099793
      type: 'test'
      ...
    # Subtest: should allow a tool other than Bash when WAIT_GUARD_ENABLED is not valid
    ok 11 - should allow a tool other than Bash when WAIT_GUARD_ENABLED is not valid
      ---
      duration_ms: 0.049432
      type: 'test'
      ...
    1..11
ok 8 - respond to a PreToolUse payload
  ---
  duration_ms: 7.646628
  type: 'suite'
  ...
1..8
# tests 45
# suites 8
# pass 45
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 2174.77789
```

## BashOnly
<!-- verify: written by verify.mjs; sha256:b5d68c8fd330ab0e -->
env: cloud (local shell)
run: node /root/.cache/verify/skills-d9f431e686d5/no-sleep-wait/probes/hook.mjs . --tool Monitor --want allow -- 'until test -f out; do sleep 2; done' && node /root/.cache/verify/skills-d9f431e686d5/no-sleep-wait/probes/hook.mjs . --tool Write --want allow -- 'sleep 5' && node /root/.cache/verify/skills-d9f431e686d5/no-sleep-wait/probes/hook.mjs . --tool Bash --want deny -- 'until test -f out; do sleep 2; done' && node --test hooks/wait-guard.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with BashOnly; regex /Monitor "until test -f out; do sleep 2; done" -> allow[\s\S]*Write "sleep 5" -> allow[\s\S]*Bash "until test -f out; do sleep 2; done" -> deny/
```
hook: node /home/user/skills/hooks/wait-guard.mjs  WAIT_GUARD_ENABLED=(unset)
   Monitor "until test -f out; do sleep 2; done" -> allow (exit 0)
summary: 1 payloads, deny=0 allow=1, want allow for all, mismatches=0
verdict: pass
hook: node /home/user/skills/hooks/wait-guard.mjs  WAIT_GUARD_ENABLED=(unset)
   Write "sleep 5" -> allow (exit 0)
summary: 1 payloads, deny=0 allow=1, want allow for all, mismatches=0
verdict: pass
hook: node /home/user/skills/hooks/wait-guard.mjs  WAIT_GUARD_ENABLED=(unset)
   Bash "until test -f out; do sleep 2; done" -> deny (exit 0)
summary: 1 payloads, deny=1 allow=0, want deny for all, mismatches=0
verdict: pass
TAP version 13
# Subtest: a shell sleep command word
    # Subtest: should find a sleep when sleep is the whole command or joined by an operator
    ok 1 - should find a sleep when sleep is the whole command or joined by an operator
      ---
      duration_ms: 2.197933
      type: 'test'
      ...
    # Subtest: should keep the words of the sleep segment as the text when it finds one
    ok 2 - should keep the words of the sleep segment as the text when it finds one
      ---
      duration_ms: 0.217717
      type: 'test'
      ...
    # Subtest: should find a sleep when it is inside a loop body, a group, $( ) or backticks
    ok 3 - should find a sleep when it is inside a loop body, a group, $( ) or backticks
      ---
      duration_ms: 1.65421
      type: 'test'
      ...
    # Subtest: should find a sleep when timeout, nice, env, command, exec, nohup or time runs it, with their options
    ok 4 - should find a sleep when timeout, nice, env, command, exec, nohup or time runs it, with their options
      ---
      duration_ms: 0.33636
      type: 'test'
      ...
    # Subtest: should find a sleep when coproc, sudo, doas or xargs runs it, with their options
    ok 5 - should find a sleep when coproc, sudo, doas or xargs runs it, with their options
      ---
      duration_ms: 0.398703
      type: 'test'
      ...
    # Subtest: should find a sleep when it is inside a function body
    ok 6 - should find a sleep when it is inside a function body
      ---
      duration_ms: 0.157131
      type: 'test'
      ...
    # Subtest: should find a nested sleep when eval runs the words and stop at the depth limit
    ok 7 - should find a nested sleep when eval runs the words and stop at the depth limit
      ---
      duration_ms: 0.231715
      type: 'test'
      ...
    # Subtest: should find a sleep of any length when the number is 0, a fraction or has a unit
    ok 8 - should find a sleep of any length when the number is 0, a fraction or has a unit
      ---
      duration_ms: 0.166946
      type: 'test'
      ...
    # Subtest: should find one hit for each sleep when the command has several
    ok 9 - should find one hit for each sleep when the command has several
      ---
      duration_ms: 0.229526
      type: 'test'
      ...
    # Subtest: should find nothing when the command runs no sleep
    ok 10 - should find nothing when the command runs no sleep
      ---
      duration_ms: 0.441255
      type: 'test'
      ...
    1..10
ok 1 - a shell sleep command word
  ---
  duration_ms: 7.105092
  type: 'suite'
  ...
# Subtest: a shell string run by bash -c, sh -c or zsh -c
    # Subtest: should find a nested sleep when a bash -c, sh -c or zsh -c string runs one
    ok 1 - should find a nested sleep when a bash -c, sh -c or zsh -c string runs one
      ---
      duration_ms: 0.386786
      type: 'test'
      ...
    # Subtest: should give the inner sleep words as the text when the sleep is nested
    ok 2 - should give the inner sleep words as the text when the sleep is nested
      ---
      duration_ms: 0.08634
      type: 'test'
      ...
    # Subtest: should find a sleep when the shell strings nest three deep and nothing when they nest four deep
    ok 3 - should find a sleep when the shell strings nest three deep and nothing when they nest four deep
      ---
      duration_ms: 0.1456
... [cut: the output was 12789 chars; the first and last 4000 are kept] ...
ion_ms: 2104.299381
      type: 'test'
      ...
    1..1
ok 6 - a parse error
  ---
  duration_ms: 2104.406818
  type: 'suite'
  ...
# Subtest: random shell lines
    # Subtest: should return a list of hits with a known form and text when it reads any random line
    ok 1 - should return a list of hits with a known form and text when it reads any random line
      ---
      duration_ms: 103.802069
      type: 'test'
      ...
    # Subtest: should give allow or one deny line and never throw when respond reads a random line
    ok 2 - should give allow or one deny line and never throw when respond reads a random line
      ---
      duration_ms: 29.620186
      type: 'test'
      ...
    # Subtest: should find the sleep when a random line ends with a plain sleep command
    ok 3 - should find the sleep when a random line ends with a plain sleep command
      ---
      duration_ms: 1.310317
      type: 'test'
      ...
    1..3
ok 7 - random shell lines
  ---
  duration_ms: 134.895197
  type: 'suite'
  ...
# Subtest: respond to a PreToolUse payload
    # Subtest: should deny with the next step that names wait-for.mjs in the background and the Monitor tool when the command sleeps
    ok 1 - should deny with the next step that names wait-for.mjs in the background and the Monitor tool when the command sleeps
      ---
      duration_ms: 0.250133
      type: 'test'
      ...
    # Subtest: should give the same next step when the wait is inline code or a nested shell
    ok 2 - should give the same next step when the wait is inline code or a nested shell
      ---
      duration_ms: 0.255461
      type: 'test'
      ...
    # Subtest: should print nothing when the command has no wait
    ok 3 - should print nothing when the command has no wait
      ---
      duration_ms: 0.074148
      type: 'test'
      ...
    # Subtest: should print exactly one JSON line when the command has several waits
    ok 4 - should print exactly one JSON line when the command has several waits
      ---
      duration_ms: 0.063883
      type: 'test'
      ...
    # Subtest: should allow a Monitor call or another tool when its input has a sleep
    ok 5 - should allow a Monitor call or another tool when its input has a sleep
      ---
      duration_ms: 0.068894
      type: 'test'
      ...
    # Subtest: should deny a Bash call when its command has the same sleep
    ok 6 - should deny a Bash call when its command has the same sleep
      ---
      duration_ms: 2.580187
      type: 'test'
      ...
    # Subtest: should allow when the payload read from its file descriptor is closed, not JSON, has no tool input or no string command
    ok 7 - should allow when the payload read from its file descriptor is closed, not JSON, has no tool input or no string command
      ---
      duration_ms: 3.20273
      type: 'test'
      ...
    # Subtest: should deny the sleep when WAIT_GUARD_ENABLED is unset, empty or true
    ok 8 - should deny the sleep when WAIT_GUARD_ENABLED is unset, empty or true
      ---
      duration_ms: 0.151127
      type: 'test'
      ...
    # Subtest: should allow every call when WAIT_GUARD_ENABLED is false
    ok 9 - should allow every call when WAIT_GUARD_ENABLED is false
      ---
      duration_ms: 0.073351
      type: 'test'
      ...
    # Subtest: should deny every Bash call with the fix when WAIT_GUARD_ENABLED is not true or false
    ok 10 - should deny every Bash call with the fix when WAIT_GUARD_ENABLED is not true or false
      ---
      duration_ms: 0.183216
      type: 'test'
      ...
    # Subtest: should allow a tool other than Bash when WAIT_GUARD_ENABLED is not valid
    ok 11 - should allow a tool other than Bash when WAIT_GUARD_ENABLED is not valid
      ---
      duration_ms: 0.05429
      type: 'test'
      ...
    1..11
ok 8 - respond to a PreToolUse payload
  ---
  duration_ms: 7.20217
  type: 'suite'
  ...
1..8
# tests 45
# suites 8
# pass 45
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 2413.524877
```

## NoEscape
<!-- verify: written by verify.mjs; sha256:88f47cf1ba161809 -->
env: cloud (local shell)
run: node /root/.cache/verify/skills-d9f431e686d5/no-sleep-wait/probes/hook.mjs . --want deny -- 'sleep 5 # wait-ok' 'sleep 5 # allow' '# wait-ok sleep 5' && node --test hooks/wait-guard.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with NoEscape; regex /summary: 3 payloads, deny=3 allow=0, want deny for all, mismatches=0/
```
hook: node /home/user/skills/hooks/wait-guard.mjs  WAIT_GUARD_ENABLED=(unset)
   Bash "sleep 5 # wait-ok" -> deny (exit 0)
   Bash "sleep 5 # allow" -> deny (exit 0)
   Bash "# wait-ok\nsleep 5" -> deny (exit 0)
summary: 3 payloads, deny=3 allow=0, want deny for all, mismatches=0
verdict: pass
TAP version 13
# Subtest: a shell sleep command word
    # Subtest: should find a sleep when sleep is the whole command or joined by an operator
    ok 1 - should find a sleep when sleep is the whole command or joined by an operator
      ---
      duration_ms: 2.583229
      type: 'test'
      ...
    # Subtest: should keep the words of the sleep segment as the text when it finds one
    ok 2 - should keep the words of the sleep segment as the text when it finds one
      ---
      duration_ms: 4.427937
      type: 'test'
      ...
    # Subtest: should find a sleep when it is inside a loop body, a group, $( ) or backticks
    ok 3 - should find a sleep when it is inside a loop body, a group, $( ) or backticks
      ---
      duration_ms: 1.819177
      type: 'test'
      ...
    # Subtest: should find a sleep when timeout, nice, env, command, exec, nohup or time runs it, with their options
    ok 4 - should find a sleep when timeout, nice, env, command, exec, nohup or time runs it, with their options
      ---
      duration_ms: 0.371378
      type: 'test'
      ...
    # Subtest: should find a sleep when coproc, sudo, doas or xargs runs it, with their options
    ok 5 - should find a sleep when coproc, sudo, doas or xargs runs it, with their options
      ---
      duration_ms: 0.266717
      type: 'test'
      ...
    # Subtest: should find a sleep when it is inside a function body
    ok 6 - should find a sleep when it is inside a function body
      ---
      duration_ms: 0.191376
      type: 'test'
      ...
    # Subtest: should find a nested sleep when eval runs the words and stop at the depth limit
    ok 7 - should find a nested sleep when eval runs the words and stop at the depth limit
      ---
      duration_ms: 0.233544
      type: 'test'
      ...
    # Subtest: should find a sleep of any length when the number is 0, a fraction or has a unit
    ok 8 - should find a sleep of any length when the number is 0, a fraction or has a unit
      ---
      duration_ms: 0.157184
      type: 'test'
      ...
    # Subtest: should find one hit for each sleep when the command has several
    ok 9 - should find one hit for each sleep when the command has several
      ---
      duration_ms: 0.195772
      type: 'test'
      ...
    # Subtest: should find nothing when the command runs no sleep
    ok 10 - should find nothing when the command runs no sleep
      ---
      duration_ms: 4.643476
      type: 'test'
      ...
    1..10
ok 1 - a shell sleep command word
  ---
  duration_ms: 16.039925
  type: 'suite'
  ...
# Subtest: a shell string run by bash -c, sh -c or zsh -c
    # Subtest: should find a nested sleep when a bash -c, sh -c or zsh -c string runs one
    ok 1 - should find a nested sleep when a bash -c, sh -c or zsh -c string runs one
      ---
      duration_ms: 0.406391
      type: 'test'
      ...
    # Subtest: should give the inner sleep words as the text when the sleep is nested
    ok 2 - should give the inner sleep words as the text when the sleep is nested
      ---
      duration_ms: 0.09468
      type: 'test'
      ...
    # Subtest: should find a sleep when the shell strings nest three deep and nothing when they nest four deep
    ok 3 - should find a sleep when the shell strings nest three deep and nothing when they nest four deep
      ---
      duration_ms: 0.151382
      type: 'test'
      ...
    # Subtest: should find nothing when the shell string runs no sleep
    ok 4 - should find nothing when the shell string runs no sleep
      ---
      duration_ms: 0.101942
      type: 'test'
      ...
    # Subtest: should still find the sleep after a bash -c that has no string when the line goes on
    ok 5 - should
... [cut: the output was 12433 chars; the first and last 4000 are kept] ...
on_ms: 2131.961149
      type: 'test'
      ...
    1..1
ok 6 - a parse error
  ---
  duration_ms: 2132.050159
  type: 'suite'
  ...
# Subtest: random shell lines
    # Subtest: should return a list of hits with a known form and text when it reads any random line
    ok 1 - should return a list of hits with a known form and text when it reads any random line
      ---
      duration_ms: 127.035088
      type: 'test'
      ...
    # Subtest: should give allow or one deny line and never throw when respond reads a random line
    ok 2 - should give allow or one deny line and never throw when respond reads a random line
      ---
      duration_ms: 20.752246
      type: 'test'
      ...
    # Subtest: should find the sleep when a random line ends with a plain sleep command
    ok 3 - should find the sleep when a random line ends with a plain sleep command
      ---
      duration_ms: 1.295806
      type: 'test'
      ...
    1..3
ok 7 - random shell lines
  ---
  duration_ms: 149.250048
  type: 'suite'
  ...
# Subtest: respond to a PreToolUse payload
    # Subtest: should deny with the next step that names wait-for.mjs in the background and the Monitor tool when the command sleeps
    ok 1 - should deny with the next step that names wait-for.mjs in the background and the Monitor tool when the command sleeps
      ---
      duration_ms: 0.301923
      type: 'test'
      ...
    # Subtest: should give the same next step when the wait is inline code or a nested shell
    ok 2 - should give the same next step when the wait is inline code or a nested shell
      ---
      duration_ms: 0.251694
      type: 'test'
      ...
    # Subtest: should print nothing when the command has no wait
    ok 3 - should print nothing when the command has no wait
      ---
      duration_ms: 0.062517
      type: 'test'
      ...
    # Subtest: should print exactly one JSON line when the command has several waits
    ok 4 - should print exactly one JSON line when the command has several waits
      ---
      duration_ms: 0.072381
      type: 'test'
      ...
    # Subtest: should allow a Monitor call or another tool when its input has a sleep
    ok 5 - should allow a Monitor call or another tool when its input has a sleep
      ---
      duration_ms: 0.067162
      type: 'test'
      ...
    # Subtest: should deny a Bash call when its command has the same sleep
    ok 6 - should deny a Bash call when its command has the same sleep
      ---
      duration_ms: 0.676194
      type: 'test'
      ...
    # Subtest: should allow when the payload read from its file descriptor is closed, not JSON, has no tool input or no string command
    ok 7 - should allow when the payload read from its file descriptor is closed, not JSON, has no tool input or no string command
      ---
      duration_ms: 3.662111
      type: 'test'
      ...
    # Subtest: should deny the sleep when WAIT_GUARD_ENABLED is unset, empty or true
    ok 8 - should deny the sleep when WAIT_GUARD_ENABLED is unset, empty or true
      ---
      duration_ms: 0.163268
      type: 'test'
      ...
    # Subtest: should allow every call when WAIT_GUARD_ENABLED is false
    ok 9 - should allow every call when WAIT_GUARD_ENABLED is false
      ---
      duration_ms: 0.077641
      type: 'test'
      ...
    # Subtest: should deny every Bash call with the fix when WAIT_GUARD_ENABLED is not true or false
    ok 10 - should deny every Bash call with the fix when WAIT_GUARD_ENABLED is not true or false
      ---
      duration_ms: 0.104262
      type: 'test'
      ...
    # Subtest: should allow a tool other than Bash when WAIT_GUARD_ENABLED is not valid
    ok 11 - should allow a tool other than Bash when WAIT_GUARD_ENABLED is not valid
      ---
      duration_ms: 0.053016
      type: 'test'
      ...
    1..11
ok 8 - respond to a PreToolUse payload
  ---
  duration_ms: 5.71297
  type: 'suite'
  ...
1..8
# tests 45
# suites 8
# pass 45
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 2505.70449
```

## Flag
<!-- verify: written by verify.mjs; sha256:f5eb68fc992b081e -->
env: cloud (local shell)
run: node /root/.cache/verify/skills-d9f431e686d5/no-sleep-wait/probes/flag.mjs . && node --test hooks/wait-guard.test.mjs hooks/wait-guard.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Flag; regex /flag-defaults-e2e ownerOf\(WAIT_GUARD_ENABLED\): hooks/
```
--- 1/3 WAIT_GUARD_ENABLED unset (default true): exit 0 ---
WAIT_GUARD_ENABLED=(unset)
"npm run build && sleep 5" -> deny (hook exit 0)
"npm run build" -> allow (hook exit 0)
README flags row: | `WAIT_GUARD_ENABLED` | `true` \| `false` | `true` | wait guard (`hooks/wait-gu...
flag-defaults-e2e ownerOf(WAIT_GUARD_ENABLED): hooks
want: sleep -> deny, plain -> allow
verdict: pass
TAP version 13
# Subtest: should print a deny line and exit 0 when the hook gets a real Bash payload with a sleep and the flag is unset
ok 1 - should print a deny line and exit 0 when the hook gets a real Bash payload with a sleep and the flag is unset
  ---
  duration_ms: 151.131979
  type: 'test'
  ...
# Subtest: should print nothing and exit 0 when the hook gets a real Bash payload with no wait
ok 2 - should print nothing and exit 0 when the hook gets a real Bash payload with no wait
  ---
  duration_ms: 230.692947
  type: 'test'
  ...
# Subtest: should print nothing and exit 0 when stdin is empty or not JSON
ok 3 - should print nothing and exit 0 when stdin is empty or not JSON
  ---
  duration_ms: 481.352225
  type: 'test'
  ...
# Subtest: should print nothing and exit 0 when stdin is closed
ok 4 - should print nothing and exit 0 when stdin is closed
  ---
  duration_ms: 129.907911
  type: 'test'
  ...
# Subtest: should deny a real Bash payload
... [cut: the output was 15446 chars; the first and last 1283 are kept] ...
r is closed, not JSON, has no tool input or no string command
      ---
      duration_ms: 1.339354
      type: 'test'
      ...
    # Subtest: should deny the sleep when WAIT_GUARD_ENABLED is unset, empty or true
    ok 8 - should deny the sleep when WAIT_GUARD_ENABLED is unset, empty or true
      ---
      duration_ms: 0.162648
      type: 'test'
      ...
    # Subtest: should allow every call when WAIT_GUARD_ENABLED is false
    ok 9 - should allow every call when WAIT_GUARD_ENABLED is false
      ---
      duration_ms: 0.073463
      type: 'test'
      ...
    # Subtest: should deny every Bash call with the fix when WAIT_GUARD_ENABLED is not true or false
    ok 10 - should deny every Bash call with the fix when WAIT_GUARD_ENABLED is not true or false
      ---
      duration_ms: 0.09766
      type: 'test'
      ...
    # Subtest: should allow a tool other than Bash when WAIT_GUARD_ENABLED is not valid
    ok 11 - should allow a tool other than Bash when WAIT_GUARD_ENABLED is not valid
      ---
      duration_ms: 0.04438
      type: 'test'
      ...
    1..11
ok 20 - respond to a PreToolUse payload
  ---
  duration_ms: 2.771844
  type: 'suite'
  ...
1..20
# tests 57
# suites 8
# pass 57
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 3287.996373
--- 2/3 WAIT_GUARD_ENABLED=false: exit 0 ---
WAIT_GUARD_ENABLED=false
"npm run build && sleep 5" -> allow (hook exit 0)
"npm run build" -> allow (hook exit 0)
README flags row: | `WAIT_GUARD_ENABLED` | `true` \| `false` | `true` | wait guard (`hooks/wait-gu...
flag-defaults-e2e ownerOf(WAIT_GUARD_ENABLED): hooks
want: sleep -> allow, plain -> allow
verdict: pass
TAP version 13
# Subtest: should print a deny line and exit 0 when the hook gets a real Bash payload with a sleep and the flag is unset
ok 1 - should print a deny line and exit 0 when the hook gets a real Bash payload with a sleep and the flag is unset
  ---
  duration_ms: 96.943909
  type: 'test'
  ...
# Subtest: should print nothing and exit 0 when the hook gets a real Bash payload with no wait
ok 2 - should print nothing and exit 0 when the hook gets a real Bash payload with no wait
  ---
  duration_ms: 202.775748
  type: 'test'
  ...
# Subtest: should print nothing and exit 0 when stdin is empty or not JSON
ok 3 - should print nothing and exit 0 when stdin is empty or not JSON
  ---
  duration_ms: 361.319243
  type: 'test'
  ...
# Subtest: should print nothing and exit 0 when stdin is closed
ok 4 - should print nothing and exit 0 when stdin is closed
  ---
  duration_ms: 94.566988
  type: 'test'
  ...
# Subtest: should deny a real Bash payload w
... [cut: the output was 15445 chars; the first and last 1283 are kept] ...
 is closed, not JSON, has no tool input or no string command
      ---
      duration_ms: 1.345773
      type: 'test'
      ...
    # Subtest: should deny the sleep when WAIT_GUARD_ENABLED is unset, empty or true
    ok 8 - should deny the sleep when WAIT_GUARD_ENABLED is unset, empty or true
      ---
      duration_ms: 0.152279
      type: 'test'
      ...
    # Subtest: should allow every call when WAIT_GUARD_ENABLED is false
    ok 9 - should allow every call when WAIT_GUARD_ENABLED is false
      ---
      duration_ms: 0.070005
      type: 'test'
      ...
    # Subtest: should deny every Bash call with the fix when WAIT_GUARD_ENABLED is not true or false
    ok 10 - should deny every Bash call with the fix when WAIT_GUARD_ENABLED is not true or false
      ---
      duration_ms: 0.143911
      type: 'test'
      ...
    # Subtest: should allow a tool other than Bash when WAIT_GUARD_ENABLED is not valid
    ok 11 - should allow a tool other than Bash when WAIT_GUARD_ENABLED is not valid
      ---
      duration_ms: 0.052658
      type: 'test'
      ...
    1..11
ok 20 - respond to a PreToolUse payload
  ---
  duration_ms: 2.80842
  type: 'suite'
  ...
1..20
# tests 57
# suites 8
# pass 57
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 3184.568424
--- 3/3 WAIT_GUARD_ENABLED=maybe (invalid): exit 2 ---
WAIT_GUARD_ENABLED=maybe
"npm run build && sleep 5" -> deny (hook exit 0)
"npm run build" -> deny (hook exit 0)
README flags row: | `WAIT_GUARD_ENABLED` | `true` \| `false` | `true` | wait guard (`hooks/wait-gu...
flag-defaults-e2e ownerOf(WAIT_GUARD_ENABLED): hooks
wait-guard: WAIT_GUARD_ENABLED=maybe is not valid: set WAIT_GUARD_ENABLED to true or false (shell or settings.json env) and start again
wait-guard: WAIT_GUARD_ENABLED=maybe is not valid: set WAIT_GUARD_ENABLED to true or false (shell or settings.json env) and start again
```

## Hooks
<!-- verify: written by verify.mjs; sha256:710adc900eb46d14 -->
env: cloud (local shell)
run: git diff --stat main...HEAD -- hooks/ && git diff main...HEAD -- hooks/hooks.json && node --test hooks/wait-guard.e2e.test.mjs hooks/dod-guard.test.mjs hooks/ptdd-guard.test.mjs hooks/qa-guard.test.mjs hooks/verify-guard.test.mjs hooks/workflow-guard.test.mjs hooks/ticket-why-guard.test.mjs hooks/zt-hooks.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Hooks; regex /\+\s+\{ "type": "command", "command": "node \\"\$\{CLAUDE_PLUGIN_ROOT\}\/hooks\/wait-guard\.mjs\\"", "timeout": 5 \}/
```
 hooks/hooks.json              |   6 +
 hooks/wait-guard.e2e.test.mjs | 133 +++++++++++++++++
 hooks/wait-guard.mjs          | 132 +++++++++++++++++
 hooks/wait-guard.test.mjs     | 328 ++++++++++++++++++++++++++++++++++++++++++
 hooks/zt-guard.mjs            |   2 +-
 5 files changed, 600 insertions(+), 1 deletion(-)
diff --git a/hooks/hooks.json b/hooks/hooks.json
index fe70d08..3c09b04 100644
--- a/hooks/hooks.json
+++ b/hooks/hooks.json
@@ -42,6 +42,12 @@
         "hooks": [
           { "type": "command", "command": "node \"${CLAUDE_PLUGIN_ROOT}/hooks/ticket-why-guard.mjs\"", "timeout": 5 }
         ]
+      },
+      {
+        "matcher": "Bash",
+        "hooks": [
+          { "type": "command", "command": "node \"${CLAUDE_PLUGIN_ROOT}/hooks/wait-guard.mjs\"", "timeout": 5 }
+        ]
       }
     ],
     "PostToolUse": [
TAP version 13
# Subtest: should allow everything when DOD_GUARD_ENABLED is unset or false
ok 1 - should allow everything when DOD_GUARD_ENABLED is unset or false
  ---
  duration_ms: 435.413597
  type: 'test'
  ...
# Subtest: should deny every tool, naming the fix, when DOD_GUARD_ENABLED is not true or false or the old DOD_GUARD is set
ok 2 - should deny every tool, naming the fix, when DOD_GUARD_ENABLED is not true or false or the old DOD_GUARD is set
  ---
  duration_ms: 898.297998
  type: 'test'
  ...
# Subtest: should allow everything when no DoD session is active
ok 3 - should allow everything when no DoD session is active
  ---
  duration_ms: 182.323568
  type: 'test'
  ...
# Subtest: should deny editing product code when a DoD session is open, and name the close command
ok 4 - should deny editing product code when a DoD session is open, and name the close command
  ---
  duration_ms: 246.364705
  type: 'test'
  ...
# Subtest: should allow writing under docs/dod and the run folder when a DoD session is open
ok 5 - should allow writing under docs/dod and the run folder when a DoD session is open
  ---
  duration_ms: 276.290434
  type: 'test'
  ...
# Subtest: should allow editing the ADR and index that dod.mjs adr wrote, and no other ADR or product file
ok 6 - should allow editing the ADR and index that dod.mjs adr wrote, and no other ADR or product file
  ---
  duration_ms: 636.401493
  type: 'test'
  ...
# Subtest: should deny a path that only looks like docs/dod when it escapes with ..
ok 7 - should deny a path that only looks like docs/dod when it escapes with ..
  ---
  duration_ms: 56.528125
  type: 'test'
  ...
# Subtest: should deny MultiEdit and NotebookEdit outside the allowed folders
ok 8 - should deny MultiEdit and NotebookEdit outside the allowed folders
  ---
  duration_ms: 115.8585
  type: 'test'
  ...
# Subtest: should deny a shell write to product code when a DoD session is open
ok 9 - should deny a shell write to product code when a DoD session is open
  ---
  duration_ms: 192.699091
  type: 'test'
  ...
# Subtest: should allow reads and writes into the run folder when a DoD session is open
ok 10 - should allow reads and writes into the run folder when a DoD session is open
  ---
  duration_ms: 189.742851
  type: 'test'
  ...
# Subtest: should always allow the close command, even next to other commands
ok 11 - should always allow the close command, even next to other commands
  ---
  duration_ms: 93.726149
  type: 'test'
  ...
# Subtest: should deny the agent running approve or trust, because only the user approves
ok 12 - should deny the agent running approve or trust, because only the user approves
  ---
  duration_ms: 106.447895
  type: 'test'
  ...
# Subtest: should deny a ticket write when the user has not approved the rendered text
ok 13 - should deny a ticket write when the user has not approved the rendered text
  ---
  duration_ms: 347.992569
  type: 'test'
  ...
# Subtest: should allow a ticket write when the user approved the rendered text, and deny it again after the text changes
ok 14 - should allow a ticket write when the user approved the rendered text, and deny
... [cut: the output was 368094 chars; the first and last 4000 are kept] ...
ration_ms: 32.413747
  type: 'test'
  ...
# Subtest: capture does not write through a symlinked hook-errors.log either
ok 2020 - capture does not write through a symlinked hook-errors.log either
  ---
  duration_ms: 30.83347
  type: 'test'
  ...
# Subtest: capture writes obs.jsonl with mode 0600
ok 2021 - capture writes obs.jsonl with mode 0600
  ---
  duration_ms: 29.439585
  type: 'test'
  ...
# Subtest: capture writes one line with the documented fields
ok 2022 - capture writes one line with the documented fields
  ---
  duration_ms: 33.861901
  type: 'test'
  ...
# Subtest: capture appends, one line per call
ok 2023 - capture appends, one line per call
  ---
  duration_ms: 62.909192
  type: 'test'
  ...
# Subtest: capture generates an id when tool_use_id is absent
ok 2024 - capture generates an id when tool_use_id is absent
  ---
  duration_ms: 34.318794
  type: 'test'
  ...
# Subtest: capture cuts input to 1000 chars and out to 8000
ok 2025 - capture cuts input to 1000 chars and out to 8000
  ---
  duration_ms: 31.006374
  type: 'test'
  ...
# Subtest: capture response shape: plain string
ok 2026 - capture response shape: plain string
  ---
  duration_ms: 31.611682
  type: 'test'
  ...
# Subtest: capture response shape: {content:[{type:text,text}]} concatenates every text part and skips non-text
ok 2027 - capture response shape: {content:[{type:text,text}]} concatenates every text part and skips non-text
  ---
  duration_ms: 30.32445
  type: 'test'
  ...
# Subtest: capture response shape: bare array of content blocks
ok 2028 - capture response shape: bare array of content blocks
  ---
  duration_ms: 34.469953
  type: 'test'
  ...
# Subtest: capture response shape: other object is JSON.stringify
ok 2029 - capture response shape: other object is JSON.stringify
  ---
  duration_ms: 30.902619
  type: 'test'
  ...
# Subtest: capture response shape: null/absent response does not crash
ok 2030 - capture response shape: null/absent response does not crash
  ---
  duration_ms: 30.105984
  type: 'test'
  ...
# Subtest: capture redacts secrets in the output
ok 2031 - capture redacts secrets in the output
  ---
  duration_ms: 31.97131
  type: 'test'
  ...
# Subtest: capture keeps ordinary output untouched
ok 2032 - capture keeps ordinary output untouched
  ---
  duration_ms: 34.441995
  type: 'test'
  ...
# Subtest: capture inactive: no marker / stale marker / no agent_id never write
ok 2033 - capture inactive: no marker / stale marker / no agent_id never write
  ---
  duration_ms: 96.98416
  type: 'test'
  ...
# Subtest: capture error input: garbage JSON and empty stdin exit 0 silently
ok 2034 - capture error input: garbage JSON and empty stdin exit 0 silently
  ---
  duration_ms: 69.948805
  type: 'test'
  ...
# Subtest: capture error: RUN folder missing exits 0 silently and does not recreate it
ok 2035 - capture error: RUN folder missing exits 0 silently and does not recreate it
  ---
  duration_ms: 30.821001
  type: 'test'
  ...
# Subtest: plugin.json: name, version, author, hooks path exists, skills/ present without a manifest key
ok 2036 - plugin.json: name, version, author, hooks path exists, skills/ present without a manifest key
  ---
  duration_ms: 0.509359
  type: 'test'
  ...
# Subtest: marketplace.json: one entry for this plugin with source ./
ok 2037 - marketplace.json: one entry for this plugin with source ./
  ---
  duration_ms: 0.217233
  type: 'test'
  ...
# Subtest: hooks.json: wrapped in "hooks", every referenced script exists, timeouts 5
ok 2038 - hooks.json: wrapped in "hooks", every referenced script exists, timeouts 5
  ---
  duration_ms: 0.445818
  type: 'test'
  ...
# Subtest: hooks.json: PreToolUse guards Bash, PostToolUse captures observability MCP tools
ok 2039 - hooks.json: PreToolUse guards Bash, PostToolUse captures observability MCP tools
  ---
  duration_ms: 0.371188
  type: 'test'
  ...
1..2039
# tests 2041
# suites 1
# pass 2040
# fail 0
# cancelled 0
# skipped 1
# todo 0
# duration_ms 9204.776502
```

## Workflow
<!-- verify: written by verify.mjs; sha256:ec10becc42e7c13e -->
env: cloud (local shell)
run: node --test skills/dev-workflow/docs.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Workflow
```
TAP version 13
# Subtest: should keep the dev-workflow name and a quoted description when SKILL.md changes
ok 1 - should keep the dev-workflow name and a quoted description when SKILL.md changes
  ---
  duration_ms: 1.464124
  type: 'test'
  ...
# Subtest: should wait for a CI rerun with wait-for.mjs --ci in the background or PR events when step 5 needs several CI runs
ok 2 - should wait for a CI rerun with wait-for.mjs --ci in the background or PR events when step 5 needs several CI runs
  ---
  duration_ms: 0.412754
  type: 'test'
  ...
# Subtest: should not tell the agent to set a reminder by time or to sleep when CI reruns are waited on
ok 3 - should not tell the agent to set a reminder by time or to sleep when CI reruns are waited on
  ---
  duration_ms: 0.199732
  type: 'test'
  ...
# Subtest: should document every CLI command and name only commands that exist when SKILL.md shows one
ok 4 - should document every CLI command and name only commands that exist when SKILL.md shows one
  ---
  duration_ms: 1.269604
  type: 'test'
  ...
# Subtest: should describe the steps in order with the never-skipped ones when SKILL.md lists them (Order, ShortPath)
ok 5 - should describe the steps in order with the never-skipped ones when SKILL.md lists them (Order, ShortPath)
  ---
  duration_ms: 1.128508
  type: 'test'
  ...
# Subtest: should name the subagent for each kind of work when SKILL.md says who does what (Subagents)
ok 6 - should name the subagent for each kind of work when SKILL.md says who does what (Subagents)
  ---
  duration_ms: 0.295025
  type: 'test'
  ...
# Subtest: should require a mermaid diagram when it fits and two or more variants when SKILL.md describes the board (Board, Variants)
ok 7 - should require a mermaid diagram when it fits and two or more variants when SKILL.md describes the board (Board, Variants)
  ---
  duration_ms: 0.153337
  type: 'test'
  ...
# Subtest: should link files that exist when SKILL.md links a relative path
ok 8 - should link files that exist when SKILL.md links a relative path
  ---
  duration_ms: 0.465023
  type: 'test'
  ...
# Subtest: should document the flag in SKILL.md, the README Flags table and rules/README when flags change
ok 9 - should document the flag in SKILL.md, the README Flags table and rules/README when flags change
  ---
  duration_ms: 2.981882
  type: 'test'
  ...
# Subtest: should register the hook and list the skill when the plugin ships it (Skill)
ok 10 - should register the hook and list the skill when the plugin ships it (Skill)
  ---
  duration_ms: 1.628766
  type: 'test'
  ...
# Subtest: should keep evals for the main paths when evals.json lists them
ok 11 - should keep evals for the main paths when evals.json lists them
  ---
  duration_ms: 0.660653
  type: 'test'
  ...
# Subtest: should list a test tagged with the item when docs/verify/dev-workflow.md has a section for it (Verify)
ok 12 - should list a test tagged with the item when docs/verify/dev-workflow.md has a section for it (Verify)
  ---
  duration_ms: 1.903287
  type: 'test'
  ...
# Subtest: should tell the agent to write an Interface section with a diagram into the ADR when SKILL.md describes step 3 (Interface happy)
ok 13 - should tell the agent to write an Interface section with a diagram into the ADR when SKILL.md describes step 3 (Interface happy)
  ---
  duration_ms: 0.282146
  type: 'test'
  ...
# Subtest: should document next --test-cmd and the mutation gate when SKILL.md describes step 4 (WorkflowGate happy, WorkflowRuns happy)
ok 14 - should document next --test-cmd and the mutation gate when SKILL.md describes step 4 (WorkflowGate happy, WorkflowRuns happy)
  ---
  duration_ms: 0.166995
  type: 'test'
  ...
# Subtest: should document both mutation flags with their defaults in SKILL.md and the README Flags table when the flags exist (Flags happy)
ok 15 - should document both mutation flags with their defaults in SKILL.md and the README Flags table when the flags exist (Flags happy)
  ---
  duration_ms: 0.222642
  type: 'test'
  ...
1..15
# tests 15
# suites 0
# pass 15
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 99.564021
```

## TestWaits
<!-- verify: written by verify.mjs; sha256:0845d9da6cf40b9d -->
env: cloud (local shell)
run: node --test rules/checks/fixed-wait.test.mjs skills/test-quality/blank.test.mjs skills/test-quality/kill.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with TestWaits
```
TAP version 13
# Subtest: should count a line when it waits a fixed 10 ms or more with setTimeout or sleep
ok 1 - should count a line when it waits a fixed 10 ms or more with setTimeout or sleep
  ---
  duration_ms: 5.21513
  type: 'test'
  ...
# Subtest: should not count a line when it polls in a while or for loop or waits under 10 ms
ok 2 - should not count a line when it polls in a while or for loop or waits under 10 ms
  ---
  duration_ms: 0.984691
  type: 'test'
  ...
# Subtest: should count a line when a comment says wait for or the wait is await setTimeout(N) or setTimeout(() => r(), N)
ok 3 - should count a line when a comment says wait for or the wait is await setTimeout(N) or setTimeout(() => r(), N)
  ---
  duration_ms: 0.219863
  type: 'test'
  ...
# Subtest: should keep a baseline per file that is never below what the files hold when the ratchet checks the repo
ok 4 - should keep a baseline per file that is never below what the files hold when the ratchet checks the repo
  ---
  duration_ms: 1.103538
  type: 'test'
  ...
# Subtest: should mark flaky-tests/poll-start partial with the ratchet and no-sleep-wait enforced by the hook when enforcers.json lists them
ok 5 - should mark flaky-tests/poll-start partial with the ratchet and no-sleep-wait enforced by the hook when enforcers.json lists them
  ---
  duration_ms: 1.169944
  type: 'test'
  ...
# Subtest: should hold no fixed wait for a state when the test-quality blank and kill tests wait
ok 6 - should hold no fixed wait for a state when the test-quality blank and kill tests wait
  ---
  duration_ms: 0.678337
  type: 'test'
  ...
# Subtest: should keep the slow-child and timing sleeps when only the waits for a state change
ok 7 - should keep the slow-child and timing sleeps when only the waits for a state change
  ---
  duration_ms: 0.208518
  type: 'test'
  ...
# Subtest: e2e files
    # Subtest: should call a file e2e when a test takes a page, request, browser or context fixture or uses cy
    ok 1 - should call a file e2e when a test takes a page, request, browser or context fixture or uses cy
      ---
      duration_ms: 11.436816
      type: 'test'
      ...
    # Subtest: should not call a file e2e when its tests take no browser or app fixture
    ok 2 - should not call a file e2e when its tests take no browser or app fixture
      ---
      duration_ms: 0.672606
      type: 'test'
      ...
    # Subtest: should not call a pytest file e2e when a test takes the built-in request fixture
    ok 3 - should not call a pytest file e2e when a test takes the built-in request fixture
      ---
      duration_ms: 0.605477
      type: 'test'
      ...
    # Subtest: should skip the run and start nothing when the file is e2e
    ok 4 - should skip the run and start nothing when the file is e2e
      ---
      duration_ms: 2.936366
      type: 'test'
      ...
    1..4
ok 8 - e2e files
  ---
  duration_ms: 16.518914
  type: 'suite'
  ...
# Subtest: jest and vitest runs
    # Subtest: should skip the run with the reason when no stub config can be made for jest
    ok 1 - should skip the run with the reason when no stub config can be made for jest
      ---
      duration_ms: 219.380267
      type: 'test'
      ...
    # Subtest: should run the command with the generated config and no Node loader when the command runs vitest
    ok 2 - should run the command with the generated config and no Node loader when the command runs vitest
      ---
      duration_ms: 347.029396
      type: 'test'
      ...
    1..2
ok 9 - jest and vitest runs
  ---
  duration_ms: 566.753834
  type: 'suite'
  ...
# Subtest: the per-test reporter of a runner
    # Subtest: should add a junit or json report to node --test, vitest, jest and pytest commands when the runner supports one
    ok 1 - should add a junit or json report to node --test, vitest, jest and pytest commands when the runner supports one
      ---
      duration_ms: 0.578786
      type: 'test'
      ...
    # Subtest: should quote t
... [cut: the output was 21625 chars; the first and last 4000 are kept] ...
t: should give no finding when the test fails on one of the killed mutants
    ok 1 - should give no finding when the test fails on one of the killed mutants
      ---
      duration_ms: 0.230109
      type: 'test'
      ...
    # Subtest: should run nothing when the mutation result already names the test as a killer
    ok 2 - should run nothing when the mutation result already names the test as a killer
      ---
      duration_ms: 0.128065
      type: 'test'
      ...
    # Subtest: should try the mutants its own file killed first when other files killed others
    ok 3 - should try the mutants its own file killed first when other files killed others
      ---
      duration_ms: 0.190641
      type: 'test'
      ...
    1..3
ok 18 - a test that kills a mutant
  ---
  duration_ms: 0.631076
  type: 'suite'
  ...
# Subtest: a test that kills no mutant
    # Subtest: should give a Kill finding when the test passes on every killed mutant it reaches
    ok 1 - should give a Kill finding when the test passes on every killed mutant it reaches
      ---
      duration_ms: 0.351033
      type: 'test'
      ...
    # Subtest: should note the test and give no finding when no killed mutant of an imported source exists
    ok 2 - should note the test and give no finding when no killed mutant of an imported source exists
      ---
      duration_ms: 0.148415
      type: 'test'
      ...
    # Subtest: should note the test without running it when the mutation result lists no mutants
    ok 3 - should note the test without running it when the mutation result lists no mutants
      ---
      duration_ms: 0.103411
      type: 'test'
      ...
    # Subtest: should give a Kill finding when the test fails with no mutant applied
    ok 4 - should give a Kill finding when the test fails with no mutant applied
      ---
      duration_ms: 0.128324
      type: 'test'
      ...
    # Subtest: should give a Kill finding with the error when the runner throws
    ok 5 - should give a Kill finding with the error when the runner throws
      ---
      duration_ms: 14.734738
      type: 'test'
      ...
    1..5
ok 19 - a test that kills no mutant
  ---
  duration_ms: 15.589372
  type: 'suite'
  ...
# Subtest: the run of many tests
    # Subtest: should check each test on its own and collect the runner notes once when tests run in parallel
    ok 1 - should check each test on its own and collect the runner notes once when tests run in parallel
      ---
      duration_ms: 1.161444
      type: 'test'
      ...
    # Subtest: should give nothing when no test was added
    ok 2 - should give nothing when no test was added
      ---
      duration_ms: 0.148988
      type: 'test'
      ...
    1..2
ok 20 - the run of many tests
  ---
  duration_ms: 1.40271
  type: 'suite'
  ...
# Subtest: the name filter of a runner
    # Subtest: should run one test by name when the runner is node --test, vitest, jest or pytest
    ok 1 - should run one test by name when the runner is node --test, vitest, jest or pytest
      ---
      duration_ms: 0.4772
      type: 'test'
      ...
    # Subtest: should run each named test when the runner is given several names
    ok 2 - should run each named test when the runner is given several names
      ---
      duration_ms: 0.118494
      type: 'test'
      ...
    # Subtest: should match any text for each ${...} part when the name is a template
    ok 3 - should match any text for each ${...} part when the name is a template
      ---
      duration_ms: 0.075504
      type: 'test'
      ...
    # Subtest: should run the whole file and say so when the runner cannot filter by name
    ok 4 - should run the whole file and say so when the runner cannot filter by name
      ---
      duration_ms: 0.052511
      type: 'test'
      ...
    1..4
ok 21 - the name filter of a runner
  ---
  duration_ms: 0.810664
  type: 'suite'
  ...
1..21
# tests 76
# suites 14
# pass 76
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 2161.232782
```

## Ratchet
<!-- verify: written by verify.mjs; sha256:0c10a7b024d30d8a -->
env: cloud (local shell)
run: bash /root/.cache/verify/skills-d9f431e686d5/no-sleep-wait/probes/ratchet.sh "$PWD" && node --test rules/checks/fixed-wait.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Ratchet; regex /fixed-wait-in-tests  skills/test-quality/kill.test.mjs  0 -> 1/
```
--- ratchet check on HEAD
{"ok":true,"up":[],"down":[],"lowered":false,"renames":[],"errors":[]}
exit 0
--- fixed-wait-in-tests counts in .ratchet.json
{"rules/checks/run-tests.test.mjs":1,"rules/checks/test-time.test.mjs":2,"skills/paired-agent-tdd/tdd.zproc.test.mjs":1}
--- add 'await new Promise(r => setTimeout(r, 100));' to skills/test-quality/kill.test.mjs (scratch clone)
retro ratchet: 1 count went up
  fixed-wait-in-tests  skills/test-quality/kill.test.mjs  0 -> 1  (skills/test-quality/kill.test.mjs:405)
fix it, or keep it on purpose: node "/tmp/tmp.xg6LgonPD7/c/skills/retro/ratchet.mjs" accept --rule <rule> --file <file> --reason "<why>"
{"ok":false,"up":[{"rule":"fixed-wait-in-tests","file":"skills/test-quality/kill.test.mjs","from":0,"to":1,"at":["skills/test-quality/kill.test.mjs:405"]}],"down":[],"lowered":false,"renames":[],"errors":[]}
exit 1
--- add a poll line 'while (!done()) await new Promise(r => setTimeout(r, 20));' instead (scratch clone)
{"ok":true,"up":[],"down":[],"lowered":false,"renames":[],"errors":[]}
exit 0
--- rules/enforcers.json
"flaky-tests/poll-start": {"status": "partial", "enforcers": ["ratchet:fixed-wait-in-tests"]
verdict: pass
TAP version 13
# Subtest: should count a line when it waits a fixed 10 ms or more with setTimeout or sleep
ok 1 - should count a line when it waits a fixed 10 ms or more with setTimeout or sleep
  ---
  duration_ms: 1.366558
  type: 'test'
  ...
# Subtest: should not count a line when it polls in a while or for loop or waits under 10 ms
ok 2 - should not count a line when it polls in a while or for loop or waits under 10 ms
  ---
  duration_ms: 1.128233
  type: 'test'
  ...
# Subtest: should count a line when a comment says wait for or the wait is await setTimeout(N) or setTimeout(() => r(), N)
ok 3 - should count a line when a comment says wait for or the wait is await setTimeout(N) or setTimeout(() => r(), N)
  ---
  duration_ms: 0.175182
  type: 'test'
  ...
# Subtest: should keep a baseline per file that is never below what the files hold when the ratchet checks the repo
ok 4 - should keep a baseline per file that is never below what the files hold when the ratchet checks the repo
  ---
  duration_ms: 1.127892
  type: 'test'
  ...
# Subtest: should mark flaky-tests/poll-start partial with the ratchet and no-sleep-wait enforced by the hook when enforcers.json lists them
ok 5 - should mark flaky-tests/poll-start partial with the ratchet and no-sleep-wait enforced by the hook when enforcers.json lists them
  ---
  duration_ms: 1.305761
  type: 'test'
  ...
# Subtest: should hold no fixed wait for a state when the test-quality blank and kill tests wait
ok 6 - should hold no fixed wait for a state when the test-quality blank and kill tests wait
  ---
  duration_ms: 0.809405
  type: 'test'
  ...
# Subtest: should keep the slow-child and timing sleeps when only the waits for a state change
ok 7 - should keep the slow-child and timing sleeps when only the waits for a state change
  ---
  duration_ms: 0.233429
  type: 'test'
  ...
1..7
# tests 7
# suites 0
# pass 7
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 86.617767
```

## Fuzz
<!-- verify: written by verify.mjs; sha256:cb39ff50f538b907 -->
env: cloud (local shell)
run: node --test hooks/wait-guard.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Fuzz
```
TAP version 13
# Subtest: a shell sleep command word
    # Subtest: should find a sleep when sleep is the whole command or joined by an operator
    ok 1 - should find a sleep when sleep is the whole command or joined by an operator
      ---
      duration_ms: 2.529388
      type: 'test'
      ...
    # Subtest: should keep the words of the sleep segment as the text when it finds one
    ok 2 - should keep the words of the sleep segment as the text when it finds one
      ---
      duration_ms: 0.202924
      type: 'test'
      ...
    # Subtest: should find a sleep when it is inside a loop body, a group, $( ) or backticks
    ok 3 - should find a sleep when it is inside a loop body, a group, $( ) or backticks
      ---
      duration_ms: 1.282346
      type: 'test'
      ...
    # Subtest: should find a sleep when timeout, nice, env, command, exec, nohup or time runs it, with their options
    ok 4 - should find a sleep when timeout, nice, env, command, exec, nohup or time runs it, with their options
      ---
      duration_ms: 4.517931
      type: 'test'
      ...
    # Subtest: should find a sleep when coproc, sudo, doas or xargs runs it, with their options
    ok 5 - should find a sleep when coproc, sudo, doas or xargs runs it, with their options
      ---
      duration_ms: 0.320233
      type: 'test'
      ...
    # Subtest: should find a sleep when it is inside a function body
    ok 6 - should find a sleep when it is inside a function body
      ---
      duration_ms: 0.162504
      type: 'test'
      ...
    # Subtest: should find a nested sleep when eval runs the words and stop at the depth limit
    ok 7 - should find a nested sleep when eval runs the words and stop at the depth limit
      ---
      duration_ms: 0.29141
      type: 'test'
      ...
    # Subtest: should find a sleep of any length when the number is 0, a fraction or has a unit
    ok 8 - should find a sleep of any length when the number is 0, a fraction or has a unit
      ---
      duration_ms: 0.176961
      type: 'test'
      ...
    # Subtest: should find one hit for each sleep when the command has several
    ok 9 - should find one hit for each sleep when the command has several
      ---
      duration_ms: 0.23408
      type: 'test'
      ...
    # Subtest: should find nothing when the command runs no sleep
    ok 10 - should find nothing when the command runs no sleep
      ---
      duration_ms: 0.436644
      type: 'test'
      ...
    1..10
ok 1 - a shell sleep command word
  ---
  duration_ms: 11.34893
  type: 'suite'
  ...
# Subtest: a shell string run by bash -c, sh -c or zsh -c
    # Subtest: should find a nested sleep when a bash -c, sh -c or zsh -c string runs one
    ok 1 - should find a nested sleep when a bash -c, sh -c or zsh -c string runs one
      ---
      duration_ms: 0.326142
      type: 'test'
      ...
    # Subtest: should give the inner sleep words as the text when the sleep is nested
    ok 2 - should give the inner sleep words as the text when the sleep is nested
      ---
      duration_ms: 0.077785
      type: 'test'
      ...
    # Subtest: should find a sleep when the shell strings nest three deep and nothing when they nest four deep
    ok 3 - should find a sleep when the shell strings nest three deep and nothing when they nest four deep
      ---
      duration_ms: 0.195327
      type: 'test'
      ...
    # Subtest: should find nothing when the shell string runs no sleep
    ok 4 - should find nothing when the shell string runs no sleep
      ---
      duration_ms: 0.116965
      type: 'test'
      ...
    # Subtest: should still find the sleep after a bash -c that has no string when the line goes on
    ok 5 - should still find the sleep after a bash -c that has no string when the line goes on
      ---
      duration_ms: 0.126584
      type: 'test'
      ...
    # Subtest: should parse only the first -c string of a shell when more words follow it
    ok 6 - should parse only the first -c string of a shell w
... [cut: the output was 12136 chars; the first and last 4000 are kept] ...
on_ms: 1773.471142
      type: 'test'
      ...
    1..1
ok 6 - a parse error
  ---
  duration_ms: 1773.556566
  type: 'suite'
  ...
# Subtest: random shell lines
    # Subtest: should return a list of hits with a known form and text when it reads any random line
    ok 1 - should return a list of hits with a known form and text when it reads any random line
      ---
      duration_ms: 51.214509
      type: 'test'
      ...
    # Subtest: should give allow or one deny line and never throw when respond reads a random line
    ok 2 - should give allow or one deny line and never throw when respond reads a random line
      ---
      duration_ms: 11.797842
      type: 'test'
      ...
    # Subtest: should find the sleep when a random line ends with a plain sleep command
    ok 3 - should find the sleep when a random line ends with a plain sleep command
      ---
      duration_ms: 1.475522
      type: 'test'
      ...
    1..3
ok 7 - random shell lines
  ---
  duration_ms: 64.695545
  type: 'suite'
  ...
# Subtest: respond to a PreToolUse payload
    # Subtest: should deny with the next step that names wait-for.mjs in the background and the Monitor tool when the command sleeps
    ok 1 - should deny with the next step that names wait-for.mjs in the background and the Monitor tool when the command sleeps
      ---
      duration_ms: 0.362086
      type: 'test'
      ...
    # Subtest: should give the same next step when the wait is inline code or a nested shell
    ok 2 - should give the same next step when the wait is inline code or a nested shell
      ---
      duration_ms: 0.345732
      type: 'test'
      ...
    # Subtest: should print nothing when the command has no wait
    ok 3 - should print nothing when the command has no wait
      ---
      duration_ms: 0.094171
      type: 'test'
      ...
    # Subtest: should print exactly one JSON line when the command has several waits
    ok 4 - should print exactly one JSON line when the command has several waits
      ---
      duration_ms: 0.071031
      type: 'test'
      ...
    # Subtest: should allow a Monitor call or another tool when its input has a sleep
    ok 5 - should allow a Monitor call or another tool when its input has a sleep
      ---
      duration_ms: 0.070243
      type: 'test'
      ...
    # Subtest: should deny a Bash call when its command has the same sleep
    ok 6 - should deny a Bash call when its command has the same sleep
      ---
      duration_ms: 0.110948
      type: 'test'
      ...
    # Subtest: should allow when the payload read from its file descriptor is closed, not JSON, has no tool input or no string command
    ok 7 - should allow when the payload read from its file descriptor is closed, not JSON, has no tool input or no string command
      ---
      duration_ms: 1.354593
      type: 'test'
      ...
    # Subtest: should deny the sleep when WAIT_GUARD_ENABLED is unset, empty or true
    ok 8 - should deny the sleep when WAIT_GUARD_ENABLED is unset, empty or true
      ---
      duration_ms: 0.163874
      type: 'test'
      ...
    # Subtest: should allow every call when WAIT_GUARD_ENABLED is false
    ok 9 - should allow every call when WAIT_GUARD_ENABLED is false
      ---
      duration_ms: 0.084502
      type: 'test'
      ...
    # Subtest: should deny every Bash call with the fix when WAIT_GUARD_ENABLED is not true or false
    ok 10 - should deny every Bash call with the fix when WAIT_GUARD_ENABLED is not true or false
      ---
      duration_ms: 0.105363
      type: 'test'
      ...
    # Subtest: should allow a tool other than Bash when WAIT_GUARD_ENABLED is not valid
    ok 11 - should allow a tool other than Bash when WAIT_GUARD_ENABLED is not valid
      ---
      duration_ms: 0.048798
      type: 'test'
      ...
    1..11
ok 8 - respond to a PreToolUse payload
  ---
  duration_ms: 3.055205
  type: 'suite'
  ...
1..8
# tests 45
# suites 8
# pass 45
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1964.751063
```

## E2e
<!-- verify: written by verify.mjs; sha256:f7cb15baebc59a7a -->
env: cloud (local shell)
run: node /root/.cache/verify/skills-d9f431e686d5/no-sleep-wait/probes/hook.mjs .  -- 'make && sleep 5' 'echo "sleep 5"' && node /root/.cache/verify/skills-d9f431e686d5/no-sleep-wait/probes/waitfor.mjs . && node --test hooks/wait-guard.e2e.test.mjs lib/wait-for/wait-for.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with E2e; regex /summary: 2 payloads, deny=1 allow=1/
```
hook: node /home/user/skills/hooks/wait-guard.mjs  WAIT_GUARD_ENABLED=(unset)
   Bash "make && sleep 5" -> deny (exit 0)
   Bash "echo \"sleep 5\"" -> allow (exit 0)
summary: 2 payloads, deny=1 allow=1
--- --file /tmp/wf-probe-o79yFT/ready (written by a background process after 1.5 s; exists now: true): exit 0 after 1.7s OK
{"ok":true,"state":"file /tmp/wf-probe-o79yFT/ready exists","seconds":1.6}
--- --pid 31684 (a background node process that ends after 1.5 s): exit 0 after 1.6s OK
{"ok":true,"state":"pid 31684 ended","seconds":1.6}
--- --cmd 'test -f /tmp/wf-probe-o79yFT/cmd-ready' (file written after 1.5 s): exit 0 after 1.7s OK
{"ok":true,"state":"cmd test -f /tmp/wf-probe-o79yFT/cmd-ready exits 0","seconds":1.6}
--- --file /tmp/wf-probe-o79yFT/never --timeout 2 (never written): exit 1 after 2.1s OK
{"ok":false,"why":"timeout after 2 s: file /tmp/wf-probe-o79yFT/never exists was not reached"}
--- --cmd 'false' --timeout 1: exit 1 after 1.0s OK
{"ok":false,"why":"timeout after 1 s: cmd false exits 0 was not reached: last exit 1"}
--- --file with no path (usage error): exit 2 after 0.0s OK
{"ok":false,"why":"--file needs a value; usage: wait-for.mjs --file <path> | --pid <n> | --cmd '<shell test>' | --ci <sha> [--timeout S] [--every S] [--cwd DIR]"}
verdict: pass
TAP version 13
# Subtest: should print a deny line and exit 0 when the hook gets a real Bash payload with a sleep and the flag is unset
ok 1 - should print a deny line and exit 0 when the hook gets a real Bash payload with a sleep and the flag is unset
  ---
  duration_ms: 36.131482
  type: 'test'
  ...
# Subtest: should print nothing and exit 0 when the hook gets a real Bash payload with no wait
ok 2 - should print nothing and exit 0 when the hook gets a real Bash payload with no wait
  ---
  duration_ms: 76.71339
  type: 'test'
  ...
# Subtest: should print nothing and exit 0 when stdin is empty or not JSON
ok 3 - should print nothing and exit 0 when stdin is empty or not JSON
  ---
  duration_ms: 140.932495
  type: 'test'
  ...
# Subtest: should print nothing and exit 0 when stdin is closed
ok 4 - should print nothing and exit 0 when stdin is closed
  ---
  duration_ms: 35.13699
  type: 'test'
  ...
# Subtest: should deny a real Bash payload with inline code and allow a real Monitor payload with a sleep when both reach the hook
ok 5 - should deny a real Bash payload with inline code and allow a real Monitor payload with a sleep when both reach the hook
  ---
  duration_ms: 113.808052
  type: 'test'
  ...
# Subtest: should not read stdin or exit when another module imports the hook
ok 6 - should not read stdin or exit when another module imports the hook
  ---
  duration_ms: 80.506582
  type: 'test'
  ...
# Subtest: should allow the sleep as a process when WAIT_GUARD_ENABLED is false (flags: off)
ok 7 - should allow the sleep as a process when WAIT_GUARD_ENABLED is false (flags: off)
  ---
  duration_ms: 34.575
  type: 'test'
  ...
# Subtest: should deny with the fix and exit 0 as a process when WAIT_GUARD_ENABLED is not valid
ok 8 - should deny with the fix and exit 0 as a process when WAIT_GUARD_ENABLED is not valid
  ---
  duration_ms: 33.463569
  type: 'test'
  ...
# Subtest: should list WAIT_GUARD_ENABLED in the README flags table with default true and give it an owner when the flag check reads the repo
ok 9 - should list WAIT_GUARD_ENABLED in the README flags table with default true and give it an owner when the flag check reads the repo
  ---
  duration_ms: 2.425366
  type: 'test'
  ...
# Subtest: should start wait-guard.mjs on Bash before a tool runs when the plugin loads hooks.json
ok 10 - should start wait-guard.mjs on Bash before a tool runs when the plugin loads hooks.json
  ---
  duration_ms: 0.571415
  type: 'test'
  ...
# Subtest: should keep the zero-trust guard first and put the wait guard last when the entry is added
ok 11 - should keep the zero-trust guard first and put the wait guard last when the entry is added
  ---
  duration_ms: 0.252651
  type: 'test'
  ...
# Subtest: should run the hook from the hooks.json command when CLAUDE_PLUGIN_ROOT is the plugin root
ok 12 - should run the hook from the hooks.json command when CLAUDE_PLUGIN_ROOT is the plugin root
  ---
  duration_ms: 38.480207
  type: 'test'
  ...
# Subtest: should exit 0 with one JSON line when the file appears while the CLI waits
ok 13 - should exit 0 with one JSON line when the file appears while the CLI waits
  ---
  duration_ms: 38.15033
  type: 'test'
  ...
# Subtest: should exit 0 when the process with the pid has ended
ok 14 - should exit 0 when the process with the pid has ended
  ---
  duration_ms: 85.183038
  type: 'test'
  ...
# Subtest: should exit 0 when the shell test exits 0
ok 15 - should exit 0 when the shell test exits 0
  ---
  duration_ms: 39.773119
  type: 'test'
  ...
# Subtest: should exit 0 when gh says every check run of the commit is completed
ok 16 - should exit 0 when gh says every check run of the commit is completed
  ---
  duration_ms: 45.459655
  type: 'test'
  ...
# Subtest: should exit 1 with a why when the state is not reached before --timeout
ok 17 - should exit 1 with a why when the state is not reached before --timeout
  ---
  duration_ms: 1037.356775
  type: 'test'
  ...
# Subtest: should exit 2 with the usage when no state, two states or a bad option is given
ok 18 - should exit 2 with the usage when no state, two states or a bad option is given
  ---
  duration_ms: 152.118117
  type: 'test'
  ...
# Subtest: should not run as the CLI when another module imports it
ok 19 - should not run as the CLI when another module imports it
  ---
  duration_ms: 74.000971
  type: 'test'
  ...
# Subtest: should print the usage and exit 0 when asked for help
ok 20 - should print the usage and exit 0 when asked for help
  ---
  duration_ms: 34.249879
  type: 'test'
  ...
1..20
# tests 20
# suites 0
# pass 20
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1565.937985
```

## WaitFor
<!-- verify: written by verify.mjs; sha256:67449495d9958678 -->
env: cloud (local shell)
run: node /root/.cache/verify/skills-d9f431e686d5/no-sleep-wait/probes/waitfor.mjs . 0c4324efc29f88d7b2aa53ba927d1091ac514128 && node --test lib/wait-for/wait-for.test.mjs lib/wait-for/wait-for.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with WaitFor; regex /--- --ci 0c4324efc29f88d7b2aa53ba927d1091ac514128 .*: exit 0 after/
```
--- --file /tmp/wf-probe-20hEuh/ready (written by a background process after 1.5 s; exists now: true): exit 0 after 1.7s OK
{"ok":true,"state":"file /tmp/wf-probe-20hEuh/ready exists","seconds":1.6}
--- --pid 2389 (a background node process that ends after 1.5 s): exit 0 after 1.7s OK
{"ok":true,"state":"pid 2389 ended","seconds":1.6}
--- --cmd 'test -f /tmp/wf-probe-20hEuh/cmd-ready' (file written after 1.5 s): exit 0 after 1.7s OK
{"ok":true,"state":"cmd test -f /tmp/wf-probe-20hEuh/cmd-ready exits 0","seconds":1.6}
--- --file /tmp/wf-probe-20hEuh/never --timeout 2 (never written): exit 1 after 2.0s OK
{"ok":false,"why":"timeout after 2 s: file /tmp/wf-probe-20hEuh/never exists was not reached"}
--- --cmd 'false' --timeout 1: exit 1 after 1.0s OK
{"ok":false,"why":"timeout after 1 s: cmd false exits 0 was not reached: last exit 1"}
--- --file with no path (usage error): exit 2 after 0.0s OK
{"ok":false,"why":"--file needs a value; usage: wait-for.mjs --file <path> | --pid <n> | --cmd '<shell test>' | --ci <sha> [--timeout S] [--every S] [--cwd DIR]"}
--- --ci 0c4324efc29f88d7b2aa53ba927d1091ac514128 (this PR's head commit, real check runs via gh): exit 0 after 0.5s OK
{"ok":true,"state":"ci 0c4324efc29f88d7b2aa53ba927d1091ac514128: 9 check runs completed","seconds":0.5}
verdict: pass
TAP version 13
# Subtest: should exit 0 with one JSON line when the file appears while the CLI waits
ok 1 - should exit 0 with one JSON line when the file appears while the CLI waits
  ---
  duration_ms: 55.074815
  type: 'test'
  ...
# Subtest: should exit 0 when the process with the pid has ended
ok 2 - should exit 0 when the process with the pid has ended
  ---
  duration_ms: 40.708507
  type: 'test'
  ...
# Subtest: should exit 0 when the shell test exits 0
ok 3 - should exit 0 when the shell test exits 0
  ---
  duration_ms: 37.795277
  type: 'test'
  ...
# Subtest: should exit 0 when gh says every check run of the commit is completed
ok 4 - should exit 0 when gh says every check run of the commit is completed
  ---
  duration_ms: 43.883149
  type: 'test'
  ...
# Subtest: should exit 1 with a why when the state is not reached before --timeout
ok 5 - should exit 1 with a why when the state is not reached before --timeout
  ---
  duration_ms: 1043.948409
  type: 'test'
  ...
# Subtest: should exit 2 with the usage when no state, two states or a bad option is given
ok 6 - should exit 2 with the usage when no state, two states or a bad option is given
  ---
  duration_ms: 152.333407
  type: 'test'
  ...
# Subtest: should not run as the CLI when another module imports it
ok 7 - should not run as the CLI when another module imports it
  ---
  duration_ms: 68.671684
  type: 'test'
  ...
# Subtest: should print the usage and exit 0 when asked for help
ok 8 - should print the usage and exit 0 when asked for help
  ---
  duration_ms: 35.483004
  type: 'test'
  ...
# Subtest: a file
    # Subtest: should be reached when the file appears after the wait started
    ok 1 - should be reached when the file appears after the wait started
      ---
      duration_ms: 14.525556
      type: 'test'
      ...
    # Subtest: should end with ok false and a why that names the state when the file never appears before the timeout
    ok 2 - should end with ok false and a why that names the state when the file never appears before the timeout
      ---
      duration_ms: 51.766746
      type: 'test'
      ...
    # Subtest: should be reached at the first check when the file is there before the wait and the timeout is 0
    ok 3 - should be reached at the first check when the file is there before the wait and the timeout is 0
      ---
      duration_ms: 1.154814
      type: 'test'
      ...
    1..3
ok 9 - a file
  ---
  duration_ms: 68.701302
  type: 'suite'
  ...
# Subtest: a process
    # Subtest: should be reached when the process ends
    ok 1 - should be reached when the process ends
      ---
      duration_ms: 35.925941
      type: 'test'
      ...
    # Subte
... [cut: the output was 10931 chars; the first and last 4000 are kept] ...

    # Subtest: should read every page and count all check runs when total_count is above one page
    ok 1 - should read every page and count all check runs when total_count is above one page
      ---
      duration_ms: 1.013528
      type: 'test'
      ...
    # Subtest: should not be done when a check run on a later page is not completed
    ok 2 - should not be done when a check run on a later page is not completed
      ---
      duration_ms: 0.405982
      type: 'test'
      ...
    # Subtest: should stop paging when a page comes back empty or gh fails on a later page
    ok 3 - should stop paging when a page comes back empty or gh fails on a later page
      ---
      duration_ms: 0.541882
      type: 'test'
      ...
    1..3
ok 14 - the check runs of a commit on more than one page
  ---
  duration_ms: 2.132868
  type: 'suite'
  ...
# Subtest: the clock
    # Subtest: should check every 2 s for up to 600 s when no timeout or gap is given
    ok 1 - should check every 2 s for up to 600 s when no timeout or gap is given
      ---
      duration_ms: 4.12752
      type: 'test'
      ...
    # Subtest: should check every 15 s when it waits for CI and no gap is given
    ok 2 - should check every 15 s when it waits for CI and no gap is given
      ---
      duration_ms: 0.239448
      type: 'test'
      ...
    # Subtest: should wait only the time that is left when the next gap would pass the timeout
    ok 3 - should wait only the time that is left when the next gap would pass the timeout
      ---
      duration_ms: 0.204331
      type: 'test'
      ...
    # Subtest: should give the seconds it waited to one decimal when the state is reached
    ok 4 - should give the seconds it waited to one decimal when the state is reached
      ---
      duration_ms: 0.203453
      type: 'test'
      ...
    1..4
ok 15 - the clock
  ---
  duration_ms: 4.936339
  type: 'suite'
  ...
# Subtest: the options
    # Subtest: should accept pid 1 and wait on it when the pid is the lowest one
    ok 1 - should accept pid 1 and wait on it when the pid is the lowest one
      ---
      duration_ms: 0.243989
      type: 'test'
      ...
    # Subtest: should throw a usage error when no state, two states or a number that is not valid are given
    ok 2 - should throw a usage error when no state, two states or a number that is not valid are given
      ---
      duration_ms: 1.580825
      type: 'test'
      ...
    # Subtest: should give each state, the timeout, the gap and the folder when the command line names them
    ok 3 - should give each state, the timeout, the gap and the folder when the command line names them
      ---
      duration_ms: 1.587643
      type: 'test'
      ...
    # Subtest: should print one error line and give exit 3 when the wait fails with an error that is not a usage error
    ok 4 - should print one error line and give exit 3 when the wait fails with an error that is not a usage error
      ---
      duration_ms: 0.511275
      type: 'test'
      ...
    # Subtest: should accept a timeout and a gap of 2147483 s when they are the largest a timer can hold
    ok 5 - should accept a timeout and a gap of 2147483 s when they are the largest a timer can hold
      ---
      duration_ms: 1.116791
      type: 'test'
      ...
    # Subtest: should print the result line and give exit 1 when the in-process CLI times out
    ok 6 - should print the result line and give exit 1 when the in-process CLI times out
      ---
      duration_ms: 0.184164
      type: 'test'
      ...
    # Subtest: should throw a usage error when the command line has an unknown option or a missing value
    ok 7 - should throw a usage error when the command line has an unknown option or a missing value
      ---
      duration_ms: 0.243841
      type: 'test'
      ...
    1..7
ok 16 - the options
  ---
  duration_ms: 5.791383
  type: 'suite'
  ...
1..16
# tests 36
# suites 8
# pass 36
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1767.829372
```

## Ci
<!-- verify: written by verify.mjs; sha256:69db94a5a027e796 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/0c4324efc29f88d7b2aa53ba927d1091ac514128/check-runs (check "node 26 on macos-latest")
result: pass
expect: exit 0
```
name: node 26 on macos-latest
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/50039544254/job/154257828552
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:78d7248e5d843480 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| shell sleep calls that run in a Bash call during a session with the plugin | not counted (A13) | 0 | Deny, Inline, E2e | met |
