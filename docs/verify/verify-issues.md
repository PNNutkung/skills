# Verify: verify-issues (ADR 0054)

## OldMain
<!-- verify: written by verify.mjs; sha256:1930b82c6d002b7a -->
env: cloud (local shell)
run: node docs/verify/verify-issues/scene.mjs old-main
result: pass
commit: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce
expect: exit 0; regex /ran: 0 of 2 cases[^]*src\/c\.mjs:1 "full" true: no real run and no reason\nsrc\/c\.mjs:1 "full" false: no real run and no reason\n ?```[^]*the time was compared with the code of: mine others\s*$/
profile: time 2391 ms; cpu 2671 ms; memory 147 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-issues/profile-OldMain-base/docs/verify/verify-issues/scene.mjs')
failed-before: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce output does not match /ran: 0 of 2 cases[^]*src\/c\.mjs:1 "full" true: no real run and no reason\nsrc\/c\.mjs:1 "full" false: no real run and no reason\n```[^]*the time was compared with the code of: mine others$/
plan-mistake: the expected text had no space before the inner code fence and no room for the last line break
```
local main is 1 commit behind origin/main; refs: feat main origin/main
other people changed src/b.mjs test/others.test.mjs which.mjs; the branch changed src/c.mjs test/mine.test.mjs which.mjs

$ verify.mjs run
exit 1
ok: false
open:
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case
  src/c.mjs:1 "full" true: no real run and no reason
  src/c.mjs:1 "full" false: no real run and no reason

section Cases:
## Cases:
<!-- verify: written by verify.mjs; sha256:2973b616f4562963 -->
result: fail
commit: ba39f4e3a2489d5e6a3f304438c631aa0ece38d4
ran: 0 of 2 cases had a real run (all cases: cases.txt in the run folder)
 ```
src/c.mjs:1 "full" true: no real run and no reason
src/c.mjs:1 "full" false: no real run and no reason
 ```

the time was compared with the code of: mine others
```

## OneLookup
<!-- verify: written by verify.mjs; sha256:35fb822ea41fe020 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/8649a846ae0ebadc03f4441cb2f77dd1a76c8cce/check-runs (check "node 22 on ubuntu-latest")
result: fail
commit: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce
expect: exit 0
why: check run is in_progress, not completed: run node /home/user/skills/lib/wait-for/wait-for.mjs --ci 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce in the background, then verify run again
inside: the three copies of the lookup are files inside the skills that no user sees; copies.test.mjs is red when one differs
```
name: node 22 on ubuntu-latest
status: in_progress
conclusion:
html_url: https://github.com/PNNutkung/skills/actions/runs/53322740745/job/165135033197
```

## ShortCases
<!-- verify: written by verify.mjs; sha256:3de78adb3cfc4376 -->
env: cloud (local shell)
run: node docs/verify/verify-issues/scene.mjs short
result: pass
commit: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce
expect: exit 0; regex /ran: 4 of 6 cases had a real run[^]*2 cases, no real run: the shop never sends these numbers[^]*cases\.txt\n[^]*"n > 0" false: T1[^]*1822 lines of cases before, 274 now: 244 with no real run, 30 that cannot be told/
profile: time 2197 ms; cpu 2241 ms; memory 145 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-issues/profile-ShortCases-base/docs/verify/verify-issues/scene.mjs')
```
section Cases:
## Cases:
<!-- verify: written by verify.mjs; sha256:991dc7d96d929598 -->
result: pass
commit: 1a513e5dfa21c6ae2db3e277dd35ec6f10e686a1
ran: 4 of 6 cases had a real run (all cases: cases.txt in the run folder)
 ```
2 cases, no real run: the shop never sends these numbers
  src/a.mjs:2 "n === 1" true
  src/a.mjs:3 "n === 2" true
 ```

cases.txt
src/a.mjs:2 "n === 1" true: no real run (the shop never sends these numbers)
src/a.mjs:2 "n === 1" false: AC1, T1
src/a.mjs:3 "n === 2" true: no real run (the shop never sends these numbers)
src/a.mjs:3 "n === 2" false: AC1, T1
src/a.mjs:4 "n > 0" true: AC1
src/a.mjs:4 "n > 0" false: T1

the file of #192: 1822 lines of cases before, 274 now: 244 with no real run, 30 that cannot be told
```

## OpenShut
<!-- verify: written by verify.mjs; sha256:21b4dd7d167979c7 -->
env: cloud (local shell)
run: node docs/verify/verify-issues/scene.mjs shut
result: pass
commit: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce
expect: exit 0; regex /verify\.mjs status\nexit 1[^]*src\/a\.mjs:3 "n === 2" true: no real run and no reason[^]*verify\.mjs close\nexit 1[^]*no real run and no reason/
profile: time 1804 ms; cpu 1828 ms; memory 147 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-issues/profile-OpenShut-base/docs/verify/verify-issues/scene.mjs')
```
$ verify.mjs run
exit 1
ok: false
open:
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case
  src/a.mjs:3 "n === 2" true: no real run and no reason

$ verify.mjs status
exit 1
ok: false
errors:
  src/a.mjs:3 "n === 2" true: no real run and no reason

$ verify.mjs close
exit 1
ok: false
errors:
  src/a.mjs:3 "n === 2" true: no real run and no reason
```

## OldFiles
<!-- verify: written by verify.mjs; sha256:d779e894bf17c535 -->
env: cloud (local shell)
run: node docs/verify/verify-issues/scene.mjs old-file
result: pass
commit: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce
expect: exit 0; regex /the section as version 2\.48\.0 wrote it[^]*verify\.mjs status\nexit 0[^]*verify\.mjs close\nexit 0/
profile: time 1869 ms; cpu 1879 ms; memory 142 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-issues/profile-OldFiles-base/docs/verify/verify-issues/scene.mjs')
```
$ verify.mjs run
exit 1
ok: false
open:
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

the section as version 2.48.0 wrote it, with each case on a line
$ verify.mjs status
exit 0
ok: true

$ verify.mjs close
exit 0
ok: true
```

## OneReason
<!-- verify: written by verify.mjs; sha256:646b018fb4a54a01 -->
env: cloud (local shell)
run: node docs/verify/verify-issues/scene.mjs one-reason
result: pass
commit: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce
expect: exit 0; regex /2 cases, no real run: the shop never sends[^]*verify\.mjs close\nexit 0[^]*cases: src\/a\.mjs:4-5 covers no open case: remove the entry/
profile: time 2805 ms; cpu 2822 ms; memory 145 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-issues/profile-OneReason-base/docs/verify/verify-issues/scene.mjs')
```
$ verify.mjs run
exit 1
ok: false
open:
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

section Cases:
## Cases:
<!-- verify: written by verify.mjs; sha256:33c9141cdb11d82f -->
result: pass
commit: 8d79f9b47c20d654ceb4ac0ac45dc824e95b2f38
ran: 4 of 6 cases had a real run (all cases: cases.txt in the run folder)
 ```
2 cases, no real run: the shop never sends these numbers
  src/a.mjs:2 "n === 1" true
  src/a.mjs:3 "n === 2" true
 ```

$ verify.mjs close
exit 0
ok: true

== an entry for lines where every case had a real run
$ verify.mjs run
exit 1
ok: false
open:
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case
  cases: src/a.mjs:4-5 covers no open case: remove the entry
```

## CaseCount
<!-- verify: written by verify.mjs; sha256:5059eab2c021ba19 -->
env: cloud (local shell)
run: node docs/verify/verify-issues/scene.mjs count
result: pass
commit: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce
expect: exit 0; regex /covers 2 open cases: read them, then write "count": 2[^]*exit 0[^]*says 2 cases and covers 3 now: read the new ones, then write "count": 3/
profile: time 3062 ms; cpu 3106 ms; memory 146 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-issues/profile-CaseCount-base/docs/verify/verify-issues/scene.mjs')
```
$ verify.mjs run
exit 1
ok: false
open:
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case
  cases: src/a.mjs covers 2 open cases: read them, then write "count": 2
  src/a.mjs:2 "n === 1" true: no real run and no reason
  src/a.mjs:3 "n === 2" true: no real run and no reason

== the entry gets the number, and the run is green
$ verify.mjs run
exit 0
ok: true

== a later commit adds a condition
$ verify.mjs run
exit 1
ok: false
open:
  cases: src/a.mjs says 2 cases and covers 3 now: read the new ones, then write "count": 3
  src/a.mjs:2 "n === 1" true: no real run and no reason
  src/a.mjs:3 "n === 2" true: no real run and no reason
  src/a.mjs:4 "n === 3" true: no real run and no reason
```

## NoCases
<!-- verify: written by verify.mjs; sha256:72bb40f4420c2b72 -->
env: cloud (local shell)
run: out=$(node skills/verify/verify.mjs claims --base origin/main) || { echo "$out"; exit 1; }; node docs/verify/verify-issues/scene.mjs no-section
result: pass
commit: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce
expect: exit 0; regex /status\nexit 1[^]*Cases: the cases were not checked: verify\.mjs run[^]*close\nexit 1[^]*Cases: the cases were not checked: verify\.mjs run[^]*CHECK_ENABLED=false[^]*status\nexit 0[^]*close\nexit 0/
```
--- 1/3 VERIFY_CASES_CHECK_ENABLED unset (default true): exit 0 ---
the section is gone
$ verify.mjs status
exit 1
ok: false
errors:
  Cases: the cases were not checked: verify.mjs run

$ verify.mjs close
exit 1
ok: false
errors:
  Cases: the cases were not checked: verify.mjs run

== a run with VERIFY_CASES_CHECK_ENABLED=false
$ verify.mjs run
exit 1
ok: false
open:
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

section Cases:
(no such section)

$ verify.mjs status
exit 0
ok: true

$ verify.mjs close
exit 0
ok: true
--- 2/3 VERIFY_CASES_CHECK_ENABLED=false: exit 0 ---
the section is gone
$ verify.mjs status
exit 1
ok: false
errors:
  Cases: the cases were not checked: verify.mjs run

$ verify.mjs close
exit 1
ok: false
errors:
  Cases: the cases were not checked: verify.mjs run

== a run with VERIFY_CASES_CHECK_ENABLED=false
$ verify.mjs run
exit 1
ok: false
open:
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

section Cases:
(no such section)

$ verify.mjs status
exit 0
ok: true

$ verify.mjs close
exit 0
ok: true
--- 3/3 VERIFY_CASES_CHECK_ENABLED=maybe (invalid): exit 1 ---
{"ok":false,"errors":["VERIFY_CASES_CHECK_ENABLED=maybe is not valid: use true or false"]}
```

## RedReason
<!-- verify: written by verify.mjs; sha256:7354f193f5a8da9b -->
env: cloud (local shell)
run: node docs/verify/verify-issues/scene.mjs red
result: pass
commit: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce
expect: exit 0; regex /^(?![^]*error: \|-)[^]*reporter tap[^]*Expected values to be strictly equal: 5 !== 6[^]*reporter spec[^]*Expected values to be strictly equal: 5 !== 6/
profile: time 5031 ms; cpu 5134 ms; memory 146 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-issues/profile-RedReason-base/docs/verify/verify-issues/scene.mjs')
```
== the bug is fixed, one of its tests is red, reporter tap
$ verify.mjs find --id AC1 --bug it counted the rows
exit 1
ok: false
errors:
  AC1: red.test.mjs does not pass now: Expected values to be strictly equal: 5 !== 6

== the bug is fixed, one of its tests is red, reporter spec
$ verify.mjs find --id AC1 --bug it counted the rows
exit 1
ok: false
errors:
  AC1: red.test.mjs does not pass now: AssertionError [ERR_ASSERTION]: Expected values to be strictly equal: 5 !== 6
```

## NotBoth
<!-- verify: written by verify.mjs; sha256:567f4c5a34c79711 -->
env: cloud (local shell)
run: node docs/verify/verify-issues/scene.mjs not-both
result: pass
commit: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce
expect: exit 0; regex /users and alone[^]*exit 1[^]*AC1: give users or alone, not both: take out the one that does not fit[^]*only alone[^]*exit 0/
profile: time 581 ms; cpu 553 ms; memory 108 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-issues/profile-NotBoth-base/docs/verify/verify-issues/scene.mjs')
```
== users and alone
$ verify.mjs plan
exit 1
ok: false
errors:
  AC1: give users or alone, not both: take out the one that does not fit

== only alone
$ verify.mjs plan
exit 0
ok: true

== none of them
$ verify.mjs plan
exit 1
ok: false
errors:
  AC1: say who uses it: users: { check } when people share a file, a database or a server, or alone: "<why one person at a time>"
```

## RareShapes
<!-- verify: written by verify.mjs; sha256:23348d7b2b7b4767 -->
env: cloud (local shell)
run: out=$(node skills/dev-workflow/workflow.mjs status --slug verify-issues) || { echo "$out"; exit 1; }; node docs/verify/verify-issues/scene.mjs rare
result: pass
commit: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce
expect: exit 0; regex /line 5 "a" false: 1[^]*findings: 0\s*$/
failed-before: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce 1/3 WORKFLOW_CONDITION_CHECK_ENABLED unset (default true): output does not match /line 5 "a" false: 1[^]*findings: 0$/
plan-mistake: the expected text ended with a dollar sign and the output ends with a line break
```
--- 1/3 WORKFLOW_CONDITION_CHECK_ENABLED unset (default true): exit 0 ---
line 1 "a-- > 0 || b-- > 0" some rounds: 2
line 1 "a-- > 0 || b-- > 0" no round: cannot be told
line 1 "a-- > 0" true: 1
line 1 "a-- > 0" false: 2
line 1 "b-- > 0" true: 1
line 1 "b-- > 0" false: 1
line 2 "a" true: 2
line 2 "a" false: 1
line 2 "b" true: 1
line 2 "b" false: 1
line 3 "a" true: 1
line 3 "a" false: 1
line 3 "a" true: 1
line 3 "a" false: 1
line 4 "a" true: 1
line 4 "a" false: 1
line 5 "b" true: 2
line 5 "b" false: 1
line 5 "a" true: 1
line 5 "a" false: 1
line 5 "b" true: 2
line 5 "b" false: 1
findings: 0
--- 2/3 WORKFLOW_CONDITION_CHECK_ENABLED=false: exit 0 ---
line 1 "a-- > 0 || b-- > 0" some rounds: 2
line 1 "a-- > 0 || b-- > 0" no round: cannot be told
line 1 "a-- > 0" true: 1
line 1 "a-- > 0" false: 2
line 1 "b-- > 0" true: 1
line 1 "b-- > 0" false: 1
line 2 "a" true: 2
line 2 "a" false: 1
line 2 "b" true: 1
line 2 "b" false: 1
line 3 "a" true: 1
line 3 "a" false: 1
line 3 "a" true: 1
line 3 "a" false: 1
line 4 "a" true: 1
line 4 "a" false: 1
line 5 "b" true: 2
line 5 "b" false: 1
line 5 "a" true: 1
line 5 "a" false: 1
line 5 "b" true: 2
line 5 "b" false: 1
findings: 0
--- 3/3 WORKFLOW_CONDITION_CHECK_ENABLED=maybe (invalid): exit 1 ---
{"ok":false,"errors":["WORKFLOW_CONDITION_CHECK_ENABLED=maybe is not valid: use true or false"]}
```

## NotTold
<!-- verify: written by verify.mjs; sha256:ecb0dc606f6e9ab2 -->
env: cloud (local shell)
run: node docs/verify/verify-issues/scene.mjs not-told
result: pass
commit: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce
expect: exit 0; regex /line 1 "a" true: 1\nline 1 "a" false: cannot be told[^]*findings: 0\s*$/
profile: time 120 ms; cpu 123 ms; memory 73 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-issues/profile-NotTold-base/docs/verify/verify-issues/scene.mjs')
failed-before: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce output does not match /line 1 "a" true: 1\nline 1 "a" false: cannot be told[^]*findings: 0$/
plan-mistake: the expected text ended with a dollar sign and the output ends with a line break
```
line 1 "x" null: cannot be told
line 1 "x" not null: cannot be told
line 1 "a" true: 1
line 1 "a" false: cannot be told
line 2 "x" true: cannot be told
line 2 "x" false: cannot be told
line 2 "a" true: 1
line 2 "a" false: cannot be told
line 2 "x" true: cannot be told
line 2 "x" false: cannot be told
line 2 "a" true: cannot be told
line 2 "a" false: 1
findings: 0
```

## LockWait
<!-- verify: written by verify.mjs; sha256:71309d5d351ca6b0 -->
env: cloud (local shell)
run: node docs/verify/verify-issues/scene.mjs answers
result: pass
commit: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce
expect: exit 0; regex /20 ended with exit 0\nanswers in the file: 20; notes on the page: 20; lock left: false\none person alone: exit 0, under 1 second/
profile: time 567 ms; cpu 1699 ms; memory 799 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-issues/profile-LockWait-base/docs/verify/verify-issues/scene.mjs')
```
20 commands at the same time: 20 ended with exit 0
answers in the file: 20; notes on the page: 20; lock left: false
one person alone: exit 0, under 1 second
```

## DeadLock
<!-- verify: written by verify.mjs; sha256:7175ced13eaecc96 -->
env: cloud (local shell)
run: node docs/verify/verify-issues/scene.mjs dead-lock
result: pass
commit: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce
expect: exit 0; regex /another session is saving answers to <tmp>\/answers\.md: run the command again\nwaited about 5 seconds\nthe lock of the other session is still there: true[^]*exit 0\nanswers\.md: A1: A/
profile: time 15107 ms; cpu 761 ms; memory 145 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-issues/profile-DeadLock-base/docs/verify/verify-issues/scene.mjs')
```
another session holds the lock
exit 1
ok: false
errors:
  another session is saving answers to <tmp>/answers.md: run the command again
waited about 5 seconds
the lock of the other session is still there: true

the other session died; the answer is saved when the lock is 10 seconds old (try 2)
exit 0
answers.md: A1: A
```

## Documents
<!-- verify: written by verify.mjs; sha256:631be52f909dd742 -->
env: cloud (local shell)
run: node docs/verify/verify-issues/scene.mjs docs
result: pass
commit: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce
expect: exit 0; regex /^(?![^]*(?:MISSING|STILL THERE))[^]*found: docs\/retro\/log\.md/
profile: time 63 ms; cpu 64 ms; memory 46 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-issues/profile-Documents-base/docs/verify/verify-issues/scene.mjs')
```
found: skills/verify/SKILL.md says one reason can cover a file
found: skills/verify/reference.md says "count": 97
found: skills/verify/reference.md says `cases.txt` in the run folder
found: skills/verify/reference.md says `origin/HEAD`, `origin/main`, `origin/master`, `main`, `master`
found: docs/wiki/verify-real-runs.md says default-branch.mjs
found: docs/retro/log.md says nut/project-thread-yj6y21 | 1 | 150369769 | 3 | 3 | 2 |
gone: docs/wiki/verify-real-runs.md no longer says git remote set-head origin main
gone: skills/verify/SKILL.md no longer says with the run that reached it
```

## Try:T1
<!-- verify: written by verify.mjs; sha256:76859db3a3472bd0 -->
env: local shell
run: node docs/verify/verify-issues/scene.mjs nope; node skills/review-page/review-page.mjs answers /tmp/no-such-questions.md --line 'Q1 A'
result: nothing found
commit: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce
kind: wrong
want: each message names what is wrong and what to choose
exit: 1
```
unknown scene nope: choose one of old-main, lookup, short, shut, old-file, one-reason, count, no-section, red, not-both, rare, not-told, answers, dead-lock, docs
{"ok":false,"errors":["cannot read /tmp/no-such-questions.md: ENOENT: no such file or directory, open '/tmp/no-such-questions.md'"]}
```

## Try:T2
<!-- verify: written by verify.mjs; sha256:0909a906b00497f7 -->
env: local shell
run: node docs/verify/verify-issues/scene.mjs not-both && node docs/verify/verify-issues/scene.mjs not-both
result: nothing found
commit: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce
kind: twice
want: the second run gives the same text
exit: 0
```
== users and alone
$ verify.mjs plan
exit 1
ok: false
errors:
  AC1: give users or alone, not both: take out the one that does not fit

== only alone
$ verify.mjs plan
exit 0
ok: true

== none of them
$ verify.mjs plan
exit 1
ok: false
errors:
  AC1: say who uses it: users: { check } when people share a file, a database or a server, or alone: "<why one person at a time>"

== users and alone
$ verify.mjs plan
exit 1
ok: false
errors:
  AC1: give users or alone, not both: take out the one that does not fit

== only alone
$ verify.mjs plan
exit 0
ok: true

== none of them
$ verify.mjs plan
exit 1
ok: false
errors:
  AC1: say who uses it: users: { check } when people share a file, a database or a server, or alone: "<why one person at a time>"
```

## Try:T3
<!-- verify: written by verify.mjs; sha256:d22e8fc52f1d8a51 -->
env: local shell
run: D=$(mktemp -d); printf 'Q1: Which colour?\n\n(A) Blue\n+ calm\n- cold\n\n(B) Red\n+ warm\n- loud\n\nRecommended: A, calm\n' > $D/q.md; echo old > $D/answers.md.lock; touch -d '1 minute ago' $D/answers.md.lock; REVIEW_PAGE_LANGUAGE=en node skills/review-page/review-page.mjs answers $D/q.md --line 'Q1 A'; ls $D; rm -r $D
result: nothing found
commit: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce
kind: stop
want: a lock that a stopped command left a minute ago does not hold up the next person
exit: 0
```
{"ok":true,"answers":"/tmp/tmp.G1MJjn6k8i/answers.md","saved":[{"id":"Q1","pick":"A","note":""}],"confirm":[],"page":"/tmp/tmp.G1MJjn6k8i/q.html","round":1,"answered":["Q1"],"open":[]}
answers.md
q.html
q.md
```

## Try:T4
<!-- verify: written by verify.mjs; sha256:289ef06f5fd9857c -->
env: local shell
run: node docs/verify/verify-issues/random.mjs 6633
result: nothing found
commit: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce
kind: other
want: 0 wrong "never" and 0 wrong "ran" in the programs of outcome O8
exit: 0
```
programs: 6633
judged: 1299324
right: 1282833
cannot be told: 16491
wrong "never": 0
wrong "ran": 0
```

## Try:T5
<!-- verify: written by verify.mjs; sha256:2371f70e1681e273 -->
env: local shell
run: node docs/verify/verify-issues/random.mjs 600 throws
result: bug
found: a condition after a call that throws counts as ran: 542 of 135,928 verdicts
issue: https://github.com/PNNutkung/skills/issues/208
commit: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce
kind: other
want: programs whose functions throw: how many verdicts are wrong
exit: 0
```
programs: 600
judged: 135928
right: 133834
cannot be told: 1552
wrong "never": 0
wrong "ran": 542
wrong "ran" in program 1: function f0() { void (new class { static get [v(2) && 'm']() { return v(3) ? 1 : 2; } k = 1; static [v(4) || 'n'] = v(5) && 1; [v(6) && 'o'] = v(7) || 1; });
wrong "ran" in program 1: function f0() { void (new class { static get [v(2) && 'm']() { return v(3) ? 1 : 2; } k = 1; static [v(4) || 'n'] = v(5) && 1; [v(6) && 'o'] = v(7) || 1; });
wrong "ran" in program 1: return u((v(30) ? ((p = v(31) || v(32)) => p)(maybe()) : (o(v(33)) ?? u(1)))); }
wrong "ran" in program 3: if (!(v(63) || v(64) && v(65) || v(66))) { for (var i67 = 0; i67 < 3 && v(68); i67++) { u((v(69) || function () { return maybe()?.at(v(70) ? 1 : 2); })); } throw 1; } } catch { if (v(71)) throw 1;
wrong "ran" in program 4: try { try { for (const x of [1, 2]) { while (more() && v(161) || v(162) && v(163)) { u((o(v(164)) ?? (({ q = v(165) && v(166) }) => q)({ q: maybe() }))); } } } catch { var i167 = r(2); i167 &&= v(168) ? 1 : u(1); } finally { u([1].map(x => [1].map(x => { if ((v(170) || v(171) || v(172) && v(173)) && v(174) || v(175) && v(176)) async q => 1, v(179) && 1; }))); }
```

## Try:T6
<!-- verify: written by verify.mjs; sha256:10e41ee8532db7b3 -->
env: local shell
run: node docs/verify/verify-issues/scene.mjs lookup
result: nothing found
commit: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce
kind: other
want: the check is green on the repo as it is, and names the copy when someone changes one of the three
exit: 0
```
== the repo as it is
$ copies.mjs
exit 0
ok: true

== someone changes one copy only
$ copies.mjs
exit 1
ok: false
diffs:
  {"source":"skills/wiki/default-branch.mjs","copy":"skills/verify/default-branch.mjs"}
```

## Tests:
<!-- verify: written by verify.mjs; sha256:3fcbb02de524d842 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/8649a846ae0ebadc03f4441cb2f77dd1a76c8cce/check-runs
result: fail
commit: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce
why: node 24 in WSL on windows-latest: in_progress; node 24 on macos-latest: queued; node 22 on macos-latest: queued; node 26 on macos-latest: queued; node 24 via asdf on ubuntu-latest: in_progress
```
node 22 on ubuntu-latest: success
node 24 in WSL on windows-latest: in_progress
node 24 on ubuntu-latest (shard 2/4): success
node 24 on ubuntu-latest (shard 4/4): success
node 24 on ubuntu-latest (shard 1/4): success
node 24 on macos-latest: queued
node 26 on ubuntu-latest: success
node 22 on macos-latest: queued
node 26 on macos-latest: queued
node 24 on ubuntu-latest (shard 3/4): success
node 24 via asdf on ubuntu-latest: in_progress
```

## Cases:
<!-- verify: written by verify.mjs; sha256:4f4e99e81d40c33c -->
result: pass
commit: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce
ran: 401 of 516 cases had a real run (all cases: cases.txt in the run folder)
```
6 cases, no real run: the script gives an error or another number only when the check or the machine is wrong, and this run was right
  docs/verify/verify-issues/random.mjs:11 "process.argv[2]" null
  docs/verify/verify-issues/random.mjs:12 "PROGRAMS > 0" false
  docs/verify/verify-issues/random.mjs:32 "e" true
  docs/verify/verify-issues/random.mjs:36 "c.kind === 'loop'" true
  docs/verify/verify-issues/random.mjs:38 "n" false
  docs/verify/verify-issues/random.mjs:48 "sum.judged < PROGRAMS" true
24 cases, no real run: the scene prints this word only when the product fails, and it did not fail in this run
  docs/verify/verify-issues/scene.mjs:26 "typeof x === 'string'" false
  docs/verify/verify-issues/scene.mjs:26 "x.why" null
  docs/verify/verify-issues/scene.mjs:26 "x.why" not null
  docs/verify/verify-issues/scene.mjs:41 "splitSections(md()).find(p => p.id === id)?.text.trim()" null
  docs/verify/verify-issues/scene.mjs:41 "splitSections(md()).find(p => p.id === id)?.text.trim()" not null
  docs/verify/verify-issues/scene.mjs:94 "/^(?:no real run|cannot be told)/.test(state)" true
  docs/verify/verify-issues/scene.mjs:94 "/^(?:no real run|cannot be told)/.test(state)" false
  docs/verify/verify-issues/scene.mjs:221 "performance.now() - start < 1000" true
  docs/verify/verify-issues/scene.mjs:221 "performance.now() - start < 1000" false
  docs/verify/verify-issues/scene.mjs:232 "took > 4.9" true
  docs/verify/verify-issues/scene.mjs:232 "took > 4.9" false
  docs/verify/verify-issues/scene.mjs:232 "took < 7" true
  docs/verify/verify-issues/scene.mjs:232 "took < 7" false
  docs/verify/verify-issues/scene.mjs:237 "again.code === 0" true
  docs/verify/verify-issues/scene.mjs:237 "again.code === 0" false
  docs/verify/verify-issues/scene.mjs:239 "existsSync(join(dir, 'answers.md'))" true
  docs/verify/verify-issues/scene.mjs:239 "existsSync(join(dir, 'answers.md'))" false
  docs/verify/verify-issues/scene.mjs:247 "readFileSync(join(ROOT, f), 'utf8').includes(words)" true
  docs/verify/verify-issues/scene.mjs:247 "readFileSync(join(ROOT, f), 'utf8').includes(words)" false
  docs/verify/verify-issues/scene.mjs:248 "readFileSync(join(ROOT, f), 'utf8').includes(words)" true
  docs/verify/verify-issues/scene.mjs:248 "readFileSync(join(ROOT, f), 'utf8').includes(words)" false
  docs/verify/verify-issues/scene.mjs:260 "counts[i]" null
  docs/verify/verify-issues/scene.mjs:260 "counts[i]" not null
  docs/verify/verify-issues/scene.mjs:265 "SCENES[name]" false
6 cases, no real run: a byte copy of the lookup of verify; the option remote and the local names are for the other copies, and the tests run them on CI
  skills/definition-of-done/default-branch.mjs:14 "remote" false
  skills/definition-of-done/default-branch.mjs:14 "own" false
  skills/definition-of-done/default-branch.mjs:15 "own" false
  skills/definition-of-done/default-branch.mjs:17 "own" false
  skills/definition-of-done/default-branch.mjs:17 "git('rev-parse', '--verify', '--quiet', `${ref}^{commit}`) !..." false
  skills/definition-of-done/default-branch.mjs:17 "own" false
1 case, no real run: only a broken disk or a folder with no write right gives another error than EEXIST; the tests run it on CI
  skills/review-page/answers.mjs:170 "e.code !== 'EEXIST'" true
1 case, no real run: the answers of the scenes change no decision D1; this line moved only for the lock, and the tests run it on CI
  skills/review-page/review-page.mjs:115 "done.decided" true
31 cases, no real run: a rare shape of code that the real files and the random programs do not have; the rows of the condition tests run both sides on CI
  skills/test-quality/conditions.mjs:58 "at.same(T[lo].pos, T[dead[lo]].pos)" false
  skills/test-quality/conditions.mjs:144 "T[i + 1]" false
  skills/test-quality/conditions.mjs:196 "word(e, 'yield')" false
  skills/test-quality/conditions.mjs:245 "k < T.length" false
  skills/test-quality/conditions.mjs:245 "is(k, ';')" true
  skills/test-quality/conditions.mjs:247 "word(k, 'class')" true
  skills/test-quality/conditions.mjs:249 "inner < 0" true
  skills/test-quality/conditions.mjs:249 "inner < 0" false
  skills/test-quality/conditions.mjs:302 "closeOf(i) > i" false
  skills/test-quality/conditions.mjs:302 "k >= 0" false
  skills/test-quality/conditions.mjs:326 "is(h.body, '{')" false
  skills/test-quality/conditions.mjs:332 "is(start - 1, ':') && !clauseColons.has(start - 1) && T[star..." some rounds
  skills/test-quality/conditions.mjs:332 "clauseColons.has(start - 1)" false
  skills/test-quality/conditions.mjs:332 "T[start - 2]?.t === 'id'" true
  skills/test-quality/conditions.mjs:332 "T[start - 2]?.t === 'id'" false
  skills/test-quality/conditions.mjs:334 "kindOf(i) === 'break'" true
  skills/test-quality/conditions.mjs:334 "kindOf(i) === 'break'" false
  skills/test-quality/conditions.mjs:334 "labelled(i)" true
  skills/test-quality/conditions.mjs:334 "labelled(i)" false
  skills/test-quality/conditions.mjs:334 "T[start].v === T[i + 1].v" true
  skills/test-quality/conditions.mjs:334 "T[start].v === T[i + 1].v" false
  skills/test-quality/conditions.mjs:353 "T[i - 1].t === 'id'" true
  skills/test-quality/conditions.mjs:353 "closesType(i - 1)" true
  skills/test-quality/conditions.mjs:359 "is(i, '{')" false
  skills/test-quality/conditions.mjs:359 "word(i - 1, 'static')" true
  skills/test-quality/conditions.mjs:410 "T[i + 1]" false
  skills/test-quality/conditions.mjs:411 "colon > 0" false
  skills/test-quality/conditions.mjs:489 "to >= staticsAt?.size" false
  skills/test-quality/conditions.mjs:515 "whole[fn(offset)]?.r.count" null
  skills/test-quality/parse.mjs:93 "levels.length > 1" false
  skills/test-quality/parse.mjs:105 "/^(?:[)\]}]|>+)$/.test(mark)" false
13 cases, no real run: the sample repos have no change with no condition, no other language and no missing test-quality skill; the tests run them on CI
  skills/verify/cases.mjs:34 "rows.length" false
  skills/verify/cases.mjs:34 "left.length" false
  skills/verify/cases.mjs:41 "rows.length" false
  skills/verify/cases.mjs:41 "result" true
  skills/verify/cases.mjs:41 "result" false
  skills/verify/cases.mjs:42 "rows.length" false
  skills/verify/cases.mjs:43 "result" not null
  skills/verify/cases.mjs:43 "commit" false
  skills/verify/cases.mjs:66 "n === 1" true
  skills/verify/cases.mjs:78 "r.told" false
  skills/verify/cases.mjs:83 "c.count === undefined" false
  skills/verify/cases.mjs:123 "existsSync(listFile)" false
  skills/verify/cases.mjs:150 "rows.length" false
3 cases, no real run: the option remote is for definition-of-done only, and its copy of this file ran with it here
  skills/verify/default-branch.mjs:14 "remote" true
  skills/verify/default-branch.mjs:14 "own" true
  skills/verify/default-branch.mjs:14 "own" false
1 case, no real run: needs a repo with no default branch and a perf item; the tests run it on CI
  skills/verify/perfrun.mjs:24 "branch" false
1 case, no real run: needs a verify file of a session from before the Cases section; the tests run it on CI
  skills/verify/realrun.mjs:114 "marked.has(CASES_ID)" false
5 cases, no real run: needs a test report that ends after the error mark or has a stack at once; the tests run it on CI
  skills/verify/runner.mjs:28 "l" false
  skills/verify/runner.mjs:28 "indent(l) >= least" false
  skills/verify/runner.mjs:28 "/^\s*at /.test(l)" true
  skills/verify/runner.mjs:32 "/:\s*$/.test(reason)" false
  skills/verify/runner.mjs:33 "more" false
2 cases, no real run: no scene gives an item to many users; the tests run it on CI
  skills/verify/users.mjs:23 "alone !== undefined" false
  skills/verify/users.mjs:24 "many" true
6 cases, no real run: needs a session opened by an old version, or items that share one start; the tests run it on CI
  skills/verify/verify.mjs:104 "ctx.state.realRun" false
  skills/verify/verify.mjs:144 "adr?.path" null
  skills/verify/verify.mjs:144 "facts" true
  skills/verify/verify.mjs:144 "before.realRun" false
  skills/verify/verify.mjs:489 "deps.perf.imageSeen" false
  skills/verify/verify.mjs:489 "shared.length" true
3 cases, no real run: a byte copy of the lookup of verify; the option remote is for definition-of-done only, and the tests run it on CI
  skills/wiki/default-branch.mjs:14 "remote" true
  skills/wiki/default-branch.mjs:14 "own" true
  skills/wiki/default-branch.mjs:14 "own" false
2 cases, no real run: only the push guard asks for the name of the default branch; the tests run the hook on CI
  skills/wiki/repo.mjs:48 "defaultBranchOf(root)?.name" null
  skills/wiki/repo.mjs:48 "defaultBranchOf(root)?.name" not null
10 cases cannot be told from the run counts
  docs/verify/verify-issues/random.mjs:47 "seed < PROGRAMS" no round
  skills/review-page/review-page.mjs:114 "seen !== kept()" no round
  skills/test-quality/conditions.mjs:192 "end === undefined" no round
  skills/test-quality/conditions.mjs:245 "k < T.length && !(M[k] < k) && !is(k, ';')" no round
  skills/test-quality/conditions.mjs:302 "k >= 0 && (k === i || is(k, '*') || MEMBER_WORDS.has(T[k].v)..." no round
  skills/test-quality/conditions.mjs:358 "i < hi" no round
  skills/test-quality/conditions.mjs:415 "dead[k]" null
  skills/test-quality/conditions.mjs:415 "dead[k]" not null
  skills/test-quality/parse.mjs:99 "t.t === 'p'" false
  skills/verify/cases.mjs:52 "/^\d+ cases?, no real run: /.test(l)" true
```

## Try:T7
<!-- verify: written by verify.mjs; sha256:1585ef58b48de3a1 -->
env: local shell
run: node docs/verify/verify-issues/files.mjs
result: nothing found
commit: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce
kind: other
want: the check reads every real file without a crash or a long wait
exit: 0
```
files read: 2937
cases: 173764
slowest file: 272 ms
```

## Try:T8
<!-- verify: written by verify.mjs; sha256:52d1db5e3846bb6e -->
env: local shell
run: git symbolic-ref -q refs/remotes/origin/HEAD || echo no origin/HEAD here; node skills/definition-of-done/dod.mjs numbers; node skills/wiki/wiki.mjs check
result: nothing found
commit: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce
kind: other
want: the other two skills find the default branch in a clone with no origin/HEAD
exit: 0
```
no origin/HEAD here
{"ok":true,"adr":55,"version":{"patch":"2.49.1","minor":"2.50.0","major":"3.0.0"},"held":{"adr":[{"n":1,"by":"main"},{"n":2,"by":"main"},{"n":3,"by":"main"},{"n":4,"by":"main"},{"n":5,"by":"main"},{"n":6,"by":"main"},{"n":7,"by":"main"},{"n":8,"by":"main"},{"n":9,"by":"main"},{"n":10,"by":"main"},{"n":11,"by":"main"},{"n":12,"by":"main"},{"n":13,"by":"main"},{"n":14,"by":"main"},{"n":15,"by":"main"},{"n":17,"by":"main"},{"n":18,"by":"main"},{"n":19,"by":"main"},{"n":20,"by":"main"},{"n":21,"by":"main"},{"n":22,"by":"main"},{"n":23,"by":"main"},{"n":24,"by":"main"},{"n":25,"by":"main"},{"n":26,"by":"main"},{"n":27,"by":"main"},{"n":28,"by":"main"},{"n":29,"by":"main"},{"n":30,"by":"main"},{"n":31,"by":"main"},{"n":32,"by":"main"},{"n":33,"by":"main"},{"n":34,"by":"main"},{"n":35,"by":"main"},{"n":36,"by":"main"},{"n":37,"by":"main"},{"n":38,"by":"main"},{"n":39,"by":"main"},{"n":40,"by":"main"},{"n":41,"by":"main"},{"n":42,"by":"main"},{"n":43,"by":"main"},{"n":44,"by":"main"},{"n":45,"by":"main"},{"n":46,"by":"main"},{"n":47,"by":"main"},{"n":48,"by":"main"},{"n":49,"by":"main"},{"n":50,"by":"main"},{"n":51,"by":"main"},{"n":52,"by":"main"},{"n":53,"by":"main"},{"n":54,"by":"local"}],"version":[{"version":"2.48.0","by":"main"},{"version":"2.49.0","by":"local"}]}}
{"ok":true,"errors":[],"warnings":[]}
```

## Try:T9
<!-- verify: written by verify.mjs; sha256:0bb2b53efb80d26f -->
env: local shell
run: node docs/verify/verify-issues/scene.mjs mistakes
result: use case
found: an entry with no at gets a message that does not name the missing key
issue: https://github.com/PNNutkung/skills/issues/207
commit: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce
kind: wrong
want: each wrong entry of cases gets a message that says what to do, and a second open keeps the session
exit: 0
```
$ verify.mjs run
exit 1
ok: false
open:
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case
  cases: undefined undefined is not a case of this change
  cases: src/a.mjs:4 true did run (AC1): remove the entry
  cases: src/a.mjs:9 true is not a case of this change
  cases: src/a.mjs:2 true needs why (3 words or more)
  cases: src/none.mjs covers no open case: remove the entry
  cases: src/a.mjs:3 says 7 cases and covers 1 now: read the new ones, then write "count": 1
  src/a.mjs:2 "n === 1" true: no real run and no reason
  src/a.mjs:3 "n === 2" true: no real run and no reason

$ verify.mjs open --slug demo
exit 0
ok: true
```

## Try:T10
<!-- verify: written by verify.mjs; sha256:2ffd65525366f3de -->
env: local shell
run: node docs/verify/verify-issues/scene.mjs places
result: nothing found
commit: 8649a846ae0ebadc03f4441cb2f77dd1a76c8cce
kind: wrong
want: the skills work in a clone with no remote and with no default branch
exit: 0
```
== no remote, the only branch is main
$ dod.mjs numbers
exit 0
{"ok":true,"adr":1,"version":null,"held":{"adr":[],"version":[]}}

$ wiki.mjs init
exit 0
{"ok":true,"created":["docs/wiki/README.md","docs/wiki/log/.gitkeep","docs/wiki/index.md","AGENTS.md"]}

$ wiki.mjs check
exit 0
{"ok":true,"errors":[],"warnings":[]}

== no remote, the only branch is trunk
$ dod.mjs numbers
exit 0
{"ok":true,"adr":1,"version":null,"held":{"adr":[],"version":[]}}

$ wiki.mjs init
exit 0
{"ok":true,"created":["docs/wiki/README.md","docs/wiki/log/.gitkeep","docs/wiki/index.md","AGENTS.md"]}

$ wiki.mjs check
exit 0
{"ok":true,"errors":[],"warnings":[]}
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:6972d29649b9ccf4 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| cases of files that the branch did not change, with a local main 5 commits behind | over 1,000 | 0 | OldMain, OneLookup | not met |
| copies of `defaultBranch` with code of their own | 3 | 1 | OneLookup | not met |
| lines of cases that the file of #192 shows | 1,822 | 244 | ShortCases, OldFiles, OpenShut | met |
| entries for 97 cases of one file with one reason | 97 | 1 | OneReason, CaseCount | met |
| missing Cases section that `status` names | 0 of 1 | 1 of 1 | NoCases | met |
| messages that name the failed assert when a Node test is red | 0 | all | RedReason | met |
| plans with both keys whose message says to take one out | 0 | all | NotBoth | met |
| wrong "never" in 6,633 random programs | 4 | 0 | RareShapes, NotTold | met |
| answers saved when 20 commands start at once on one file | 15 or 16 of 20 | 20 of 20 | LockWait, DeadLock | met |
