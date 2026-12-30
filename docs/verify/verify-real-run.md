# Verify: verify-real-run (ADR 0052)

## Real
<!-- verify: written by verify.mjs; sha256:300bdd2ff6d90927 -->
env: cloud (local shell)
run: node docs/verify/verify-real-run/scene.mjs rules
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /AC1: "node --test tool\.test\.mjs" runs tests, and CI runs them already: give the command that a user runs, or ci with inside[^]*ok: true/
shared: one run for Real, Inside, Errors, Place
profile: time 2422 ms; cpu 3111 ms; memory 146 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-real-run/profile-Real-base/docs/verify/verify-real-run/scene.mjs')
```
== a plan that breaks the rules
$ verify.mjs plan
exit 1
ok: false
errors:
  AC1: "node --test tool.test.mjs" runs tests, and CI runs them already: give the command that a user runs, or ci with inside: "<why no user can see it>"
  AC2: an item proved by CI needs inside: "<why no user can see it>" (one sentence)
  AC3: say who uses it: users: { check } when people share a file, a database or a server, or alone: "<why one person at a time>"
  AC4: many users at once never run on "production": use this machine or a test system
  AC5: a check that must fail needs next: "<words of the message that tell the user what to do>"
  tries: 3 or more real runs outside the DoD are needed, of 3 or more kinds (wrong, twice, stop, other); found 1

== the plan after the fix, and errors that a user reads
$ verify.mjs plan
exit 0
ok: true

$ verify.mjs run
exit 1
ok: false
failed:
  {"id":"AC3","why":["the message does not tell the user what to do: \"choose a folder that exists\" is not in the output"]}
  {"id":"AC4","why":["the user would see a stack trace: \"at main (/x/cli.mjs:12:3)\""]}
open:
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

docs/verify/demo.md, section AC2
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/c98ce3b0cbb413a1219a58c2163856e524085b30/check-runs (check "node 24")
result: pass
commit: c98ce3b0cbb413a1219a58c2163856e524085b30
expect: exit 0
inside: random input into a parser; no user types it
 ```
name: node 24
status: completed
conclusion: success
html_url: https://x/node-24
 ```

docs/verify/demo.md, section AC3
env: cloud (local shell)
run: node tool.mjs mute
result: fail
commit: c98ce3b0cbb413a1219a58c2163856e524085b30
expect: exit 1; text "cannot write"
why: the message does not tell the user what to do: "choose a folder that exists" is not in the output
 ```
cannot write /nope
 ```

docs/verify/demo.md, section AC4
env: production (local shell)
run: node tool.mjs crash
result: fail
commit: c98ce3b0cbb413a1219a58c2163856e524085b30
expect: exit 1; text "cannot write"
why: the user would see a stack trace: "at main (/x/cli.mjs:12:3)"
 ```
cannot write /nope: choose a folder that exists
    at main (/x/cli.mjs:12:3)
 ```

docs/verify/demo.md, section AC5
env: cloud (local shell)
run: node tool.mjs save
result: pass
commit: c98ce3b0cbb413a1219a58c2163856e524085b30
expect: exit 1; text "cannot write"
profile: time 86 ms -> 62 ms (no measurable difference); cpu 39 ms -> 41 ms; memory 40 MB -> 19 MB; 4 + 4 runs
 ```
cannot write /nope: choose a folder that exists
 ```
```

## Inside
<!-- verify: written by verify.mjs; sha256:de6ce5944475b7d9 -->
env: cloud (local shell)
run: node docs/verify/verify-real-run/scene.mjs rules
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /AC2: an item proved by CI needs inside[^]*section AC2[^]*result: pass[^]*inside: random input into a parser; no user types it/
shared: one run for Real, Inside, Errors, Place
profile: time 2460 ms; cpu 3144 ms; memory 142 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-real-run/profile-Inside-base/docs/verify/verify-real-run/scene.mjs')
```
== a plan that breaks the rules
$ verify.mjs plan
exit 1
ok: false
errors:
  AC1: "node --test tool.test.mjs" runs tests, and CI runs them already: give the command that a user runs, or ci with inside: "<why no user can see it>"
  AC2: an item proved by CI needs inside: "<why no user can see it>" (one sentence)
  AC3: say who uses it: users: { check } when people share a file, a database or a server, or alone: "<why one person at a time>"
  AC4: many users at once never run on "production": use this machine or a test system
  AC5: a check that must fail needs next: "<words of the message that tell the user what to do>"
  tries: 3 or more real runs outside the DoD are needed, of 3 or more kinds (wrong, twice, stop, other); found 1

== the plan after the fix, and errors that a user reads
$ verify.mjs plan
exit 0
ok: true

$ verify.mjs run
exit 1
ok: false
failed:
  {"id":"AC3","why":["the message does not tell the user what to do: \"choose a folder that exists\" is not in the output"]}
  {"id":"AC4","why":["the user would see a stack trace: \"at main (/x/cli.mjs:12:3)\""]}
open:
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

docs/verify/demo.md, section AC2
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/c98ce3b0cbb413a1219a58c2163856e524085b30/check-runs (check "node 24")
result: pass
commit: c98ce3b0cbb413a1219a58c2163856e524085b30
expect: exit 0
inside: random input into a parser; no user types it
 ```
name: node 24
status: completed
conclusion: success
html_url: https://x/node-24
 ```

docs/verify/demo.md, section AC3
env: cloud (local shell)
run: node tool.mjs mute
result: fail
commit: c98ce3b0cbb413a1219a58c2163856e524085b30
expect: exit 1; text "cannot write"
why: the message does not tell the user what to do: "choose a folder that exists" is not in the output
 ```
cannot write /nope
 ```

docs/verify/demo.md, section AC4
env: production (local shell)
run: node tool.mjs crash
result: fail
commit: c98ce3b0cbb413a1219a58c2163856e524085b30
expect: exit 1; text "cannot write"
why: the user would see a stack trace: "at main (/x/cli.mjs:12:3)"
 ```
cannot write /nope: choose a folder that exists
    at main (/x/cli.mjs:12:3)
 ```

docs/verify/demo.md, section AC5
env: cloud (local shell)
run: node tool.mjs save
result: pass
commit: c98ce3b0cbb413a1219a58c2163856e524085b30
expect: exit 1; text "cannot write"
profile: time 86 ms -> 62 ms (no measurable difference); cpu 39 ms -> 41 ms; memory 40 MB -> 19 MB; 4 + 4 runs
 ```
cannot write /nope: choose a folder that exists
 ```
```

## Tests
<!-- verify: written by verify.mjs; sha256:b7f85ce26e5f5464 -->
env: cloud (local shell)
run: node docs/verify/verify-real-run/scene.mjs ci
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /node 26: failure; wsl: in_progress[^]*verify\.mjs status exit 1[^]*node 26: failure[^]*verify\.mjs close exit 1[^]*all green[^]*verify\.mjs status exit 0[^]*exam-gate: queued \(not counted[^]*verify\.mjs close exit 0/
profile: time 2596 ms; cpu 2607 ms; memory 146 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-real-run/profile-Tests-base/docs/verify/verify-real-run/scene.mjs')
```
== one job is red, one still runs
docs/verify/demo.md, section Tests:
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/b85d77f0b158d7a48a6092dc332708591e900762/check-runs
result: fail
commit: b85d77f0b158d7a48a6092dc332708591e900762
why: node 26: failure; wsl: in_progress; exam-gate: queued
 ```
node 24: success
node 26: failure
wsl: in_progress
exam-gate: queued
 ```

$ verify.mjs status
exit 1
ok: false
errors:
  Tests: node 26: failure; wsl: in_progress; exam-gate: queued

$ verify.mjs close
exit 1
ok: false
errors:
  Tests: node 26: failure; wsl: in_progress; exam-gate: queued

== all green, and a job that waits for a person is not counted
$ verify.mjs status
exit 0
ok: true

docs/verify/demo.md, section Tests:
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/b85d77f0b158d7a48a6092dc332708591e900762/check-runs
result: pass
commit: b85d77f0b158d7a48a6092dc332708591e900762
 ```
node 24: success
node 26: success
wsl: skipped
exam-gate: queued (not counted: it waits for a person on each pull request)
 ```

$ verify.mjs close
exit 0
ok: true
```

## Errors
<!-- verify: written by verify.mjs; sha256:c2d041d716eb0e90 -->
env: cloud (local shell)
run: node docs/verify/verify-real-run/scene.mjs rules
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /AC5: a check that must fail needs next[^]*the message does not tell the user what to do: [^]*the user would see a stack trace[^]*section AC5[^]*result: pass[^]*choose a folder that exists/
shared: one run for Real, Inside, Errors, Place
profile: time 2525 ms; cpu 3221 ms; memory 145 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-real-run/profile-Errors-base/docs/verify/verify-real-run/scene.mjs')
```
== a plan that breaks the rules
$ verify.mjs plan
exit 1
ok: false
errors:
  AC1: "node --test tool.test.mjs" runs tests, and CI runs them already: give the command that a user runs, or ci with inside: "<why no user can see it>"
  AC2: an item proved by CI needs inside: "<why no user can see it>" (one sentence)
  AC3: say who uses it: users: { check } when people share a file, a database or a server, or alone: "<why one person at a time>"
  AC4: many users at once never run on "production": use this machine or a test system
  AC5: a check that must fail needs next: "<words of the message that tell the user what to do>"
  tries: 3 or more real runs outside the DoD are needed, of 3 or more kinds (wrong, twice, stop, other); found 1

== the plan after the fix, and errors that a user reads
$ verify.mjs plan
exit 0
ok: true

$ verify.mjs run
exit 1
ok: false
failed:
  {"id":"AC3","why":["the message does not tell the user what to do: \"choose a folder that exists\" is not in the output"]}
  {"id":"AC4","why":["the user would see a stack trace: \"at main (/x/cli.mjs:12:3)\""]}
open:
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

docs/verify/demo.md, section AC2
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/c98ce3b0cbb413a1219a58c2163856e524085b30/check-runs (check "node 24")
result: pass
commit: c98ce3b0cbb413a1219a58c2163856e524085b30
expect: exit 0
inside: random input into a parser; no user types it
 ```
name: node 24
status: completed
conclusion: success
html_url: https://x/node-24
 ```

docs/verify/demo.md, section AC3
env: cloud (local shell)
run: node tool.mjs mute
result: fail
commit: c98ce3b0cbb413a1219a58c2163856e524085b30
expect: exit 1; text "cannot write"
why: the message does not tell the user what to do: "choose a folder that exists" is not in the output
 ```
cannot write /nope
 ```

docs/verify/demo.md, section AC4
env: production (local shell)
run: node tool.mjs crash
result: fail
commit: c98ce3b0cbb413a1219a58c2163856e524085b30
expect: exit 1; text "cannot write"
why: the user would see a stack trace: "at main (/x/cli.mjs:12:3)"
 ```
cannot write /nope: choose a folder that exists
    at main (/x/cli.mjs:12:3)
 ```

docs/verify/demo.md, section AC5
env: cloud (local shell)
run: node tool.mjs save
result: pass
commit: c98ce3b0cbb413a1219a58c2163856e524085b30
expect: exit 1; text "cannot write"
profile: time 86 ms -> 62 ms (no measurable difference); cpu 39 ms -> 41 ms; memory 40 MB -> 19 MB; 4 + 4 runs
 ```
cannot write /nope: choose a folder that exists
 ```
```

## Measure
<!-- verify: written by verify.mjs; sha256:e0254881c6ca38cc -->
env: cloud (local shell)
run: node docs/verify/verify-real-run/scene.mjs slower
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /profile: time \d+ ms -> \d+ ms \(no measurable difference\); cpu \d+ ms -> \d+ ms; memory \d+ MB -> \d+ MB[^]*section AC4[^]*result: pass[^]*profile: time \d+ ms; cpu[^]*before: none \(Error: Cannot find module/
shared: one run for Measure, Function, Once
profile: time 16878 ms; cpu 18403 ms; memory 146 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-real-run/profile-Measure-base/docs/verify/verify-real-run/scene.mjs')
```
== one export got slower, one shell script too, one is as fast as before, one is new
$ verify.mjs run
exit 1
ok: false
failed:
  {"id":"AC1","why":["slower: 81 ms before, 314 ms now"]}
  {"id":"AC3","why":["slower: 17 ms before, 263 ms now"]}

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: node export.mjs
result: fail
commit: 93c8579936ca96735cdd7253c8b6ea24d2121a1f
expect: exit 0; text "wrote 12 rows"
why: slower: 81 ms before, 314 ms now
profile: time 81 ms -> 314 ms (slower); cpu 46 ms -> 243 ms; memory 42 MB -> 48 MB; 4 + 4 runs
first round: slower: 80 ms before, 316 ms now
slow functions: before compileForInternalLoader 4 ms, _write 3 ms, getCLIOptionsFromBinding 2 ms; after parseRows 237 ms, (anonymous) 5 ms, (anonymous) 3 ms
 ```
wrote 12 rows
 ```

docs/verify/demo.md, section AC2
env: cloud (local shell)
run: node same.mjs
result: pass
commit: 93c8579936ca96735cdd7253c8b6ea24d2121a1f
expect: exit 0; text "wrote 12 rows"
profile: time 105 ms -> 89 ms (no measurable difference); cpu 47 ms -> 43 ms; memory 45 MB -> 46 MB; 4 + 4 runs
 ```
wrote 12 rows
 ```

docs/verify/demo.md, section AC3
env: cloud (local shell)
run: bash late.sh
result: fail
commit: 93c8579936ca96735cdd7253c8b6ea24d2121a1f
expect: exit 0; text "wrote 12 rows"
why: slower: 17 ms before, 263 ms now
profile: time 17 ms -> 263 ms (slower); cpu 4 ms -> 7 ms; memory 2 MB -> 7 MB; 4 + 4 runs
first round: slower: 23 ms before, 267 ms now
slow functions: none can be named: only a Node command writes them
 ```
wrote 12 rows
 ```

docs/verify/demo.md, section AC4
env: cloud (local shell)
run: node new.mjs
result: pass
commit: 93c8579936ca96735cdd7253c8b6ea24d2121a1f
expect: exit 0; text "wrote 12 rows"
profile: time 66 ms; cpu 44 ms; memory 47 MB; 4 runs
before: none (Error: Cannot find module '<tmp>/cache/repo-f9e3c8c87dde/demo/profile-AC4-base/new.mjs')
 ```
wrote 12 rows
 ```

== the user accepts the time; one command cannot run again
$ verify.mjs run
exit 1
ok: false

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: node export.mjs
result: pass
commit: 93c8579936ca96735cdd7253c8b6ea24d2121a1f
expect: exit 0; text "wrote 12 rows"
profile: time 66 ms -> 311 ms (slower); cpu 45 ms -> 263 ms; memory 41 MB -> 48 MB; 4 + 4 runs
first round: slower: 81 ms before, 323 ms now
slow functions: before parseRows 2 ms, afterWriteTick 2 ms, ModuleJobBase 1 ms; after parseRows 247 ms, compileForInternalLoader 2 ms, requireBuiltin 2 ms
slower accepted: A7
 ```
wrote 12 rows
 ```

docs/verify/demo.md, section AC2
env: cloud (local shell)
run: node same.mjs
result: pass
commit: 93c8579936ca96735cdd7253c8b6ea24d2121a1f
expect: exit 0; text "wrote 12 rows"
profile: ran once: it sends an email each time
 ```
wrote 12 rows
 ```
```

## Slower
<!-- verify: written by verify.mjs; sha256:8f401f0f76a93411 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/a31edb0e314ea12a5a39c85af9863fc97439f709/check-runs (check "node 24 on macos-latest")
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0
inside: the limits of exactly 20% and 50 ms need made-up times, because no user can make a command that slow to the millisecond; Measure and Function show the real effect
```
name: node 24 on macos-latest
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/52820606485/job/163505095166
```

## Function
<!-- verify: written by verify.mjs; sha256:1f3c05988534ba5b -->
env: cloud (local shell)
run: node docs/verify/verify-real-run/scene.mjs slower
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /slower: \d+ ms before, \d+ ms now[^]*slow functions: before .*; after parseRows \d+ ms[^]*slow functions: none can be named: only a Node command writes them/
shared: one run for Measure, Function, Once
profile: time 16236 ms; cpu 17433 ms; memory 151 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-real-run/profile-Function-base/docs/verify/verify-real-run/scene.mjs')
```
== one export got slower, one shell script too, one is as fast as before, one is new
$ verify.mjs run
exit 1
ok: false
failed:
  {"id":"AC1","why":["slower: 81 ms before, 314 ms now"]}
  {"id":"AC3","why":["slower: 17 ms before, 263 ms now"]}

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: node export.mjs
result: fail
commit: 93c8579936ca96735cdd7253c8b6ea24d2121a1f
expect: exit 0; text "wrote 12 rows"
why: slower: 81 ms before, 314 ms now
profile: time 81 ms -> 314 ms (slower); cpu 46 ms -> 243 ms; memory 42 MB -> 48 MB; 4 + 4 runs
first round: slower: 80 ms before, 316 ms now
slow functions: before compileForInternalLoader 4 ms, _write 3 ms, getCLIOptionsFromBinding 2 ms; after parseRows 237 ms, (anonymous) 5 ms, (anonymous) 3 ms
 ```
wrote 12 rows
 ```

docs/verify/demo.md, section AC2
env: cloud (local shell)
run: node same.mjs
result: pass
commit: 93c8579936ca96735cdd7253c8b6ea24d2121a1f
expect: exit 0; text "wrote 12 rows"
profile: time 105 ms -> 89 ms (no measurable difference); cpu 47 ms -> 43 ms; memory 45 MB -> 46 MB; 4 + 4 runs
 ```
wrote 12 rows
 ```

docs/verify/demo.md, section AC3
env: cloud (local shell)
run: bash late.sh
result: fail
commit: 93c8579936ca96735cdd7253c8b6ea24d2121a1f
expect: exit 0; text "wrote 12 rows"
why: slower: 17 ms before, 263 ms now
profile: time 17 ms -> 263 ms (slower); cpu 4 ms -> 7 ms; memory 2 MB -> 7 MB; 4 + 4 runs
first round: slower: 23 ms before, 267 ms now
slow functions: none can be named: only a Node command writes them
 ```
wrote 12 rows
 ```

docs/verify/demo.md, section AC4
env: cloud (local shell)
run: node new.mjs
result: pass
commit: 93c8579936ca96735cdd7253c8b6ea24d2121a1f
expect: exit 0; text "wrote 12 rows"
profile: time 66 ms; cpu 44 ms; memory 47 MB; 4 runs
before: none (Error: Cannot find module '<tmp>/cache/repo-f9e3c8c87dde/demo/profile-AC4-base/new.mjs')
 ```
wrote 12 rows
 ```

== the user accepts the time; one command cannot run again
$ verify.mjs run
exit 1
ok: false

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: node export.mjs
result: pass
commit: 93c8579936ca96735cdd7253c8b6ea24d2121a1f
expect: exit 0; text "wrote 12 rows"
profile: time 66 ms -> 311 ms (slower); cpu 45 ms -> 263 ms; memory 41 MB -> 48 MB; 4 + 4 runs
first round: slower: 81 ms before, 323 ms now
slow functions: before parseRows 2 ms, afterWriteTick 2 ms, ModuleJobBase 1 ms; after parseRows 247 ms, compileForInternalLoader 2 ms, requireBuiltin 2 ms
slower accepted: A7
 ```
wrote 12 rows
 ```

docs/verify/demo.md, section AC2
env: cloud (local shell)
run: node same.mjs
result: pass
commit: 93c8579936ca96735cdd7253c8b6ea24d2121a1f
expect: exit 0; text "wrote 12 rows"
profile: ran once: it sends an email each time
 ```
wrote 12 rows
 ```
```

## Once
<!-- verify: written by verify.mjs; sha256:db7df4f39fbbb989 -->
env: cloud (local shell)
run: node docs/verify/verify-real-run/scene.mjs slower
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /profile: ran once: it sends an email each time/
shared: one run for Measure, Function, Once
profile: time 16176 ms; cpu 17503 ms; memory 144 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-real-run/profile-Once-base/docs/verify/verify-real-run/scene.mjs')
```
== one export got slower, one shell script too, one is as fast as before, one is new
$ verify.mjs run
exit 1
ok: false
failed:
  {"id":"AC1","why":["slower: 81 ms before, 314 ms now"]}
  {"id":"AC3","why":["slower: 17 ms before, 263 ms now"]}

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: node export.mjs
result: fail
commit: 93c8579936ca96735cdd7253c8b6ea24d2121a1f
expect: exit 0; text "wrote 12 rows"
why: slower: 81 ms before, 314 ms now
profile: time 81 ms -> 314 ms (slower); cpu 46 ms -> 243 ms; memory 42 MB -> 48 MB; 4 + 4 runs
first round: slower: 80 ms before, 316 ms now
slow functions: before compileForInternalLoader 4 ms, _write 3 ms, getCLIOptionsFromBinding 2 ms; after parseRows 237 ms, (anonymous) 5 ms, (anonymous) 3 ms
 ```
wrote 12 rows
 ```

docs/verify/demo.md, section AC2
env: cloud (local shell)
run: node same.mjs
result: pass
commit: 93c8579936ca96735cdd7253c8b6ea24d2121a1f
expect: exit 0; text "wrote 12 rows"
profile: time 105 ms -> 89 ms (no measurable difference); cpu 47 ms -> 43 ms; memory 45 MB -> 46 MB; 4 + 4 runs
 ```
wrote 12 rows
 ```

docs/verify/demo.md, section AC3
env: cloud (local shell)
run: bash late.sh
result: fail
commit: 93c8579936ca96735cdd7253c8b6ea24d2121a1f
expect: exit 0; text "wrote 12 rows"
why: slower: 17 ms before, 263 ms now
profile: time 17 ms -> 263 ms (slower); cpu 4 ms -> 7 ms; memory 2 MB -> 7 MB; 4 + 4 runs
first round: slower: 23 ms before, 267 ms now
slow functions: none can be named: only a Node command writes them
 ```
wrote 12 rows
 ```

docs/verify/demo.md, section AC4
env: cloud (local shell)
run: node new.mjs
result: pass
commit: 93c8579936ca96735cdd7253c8b6ea24d2121a1f
expect: exit 0; text "wrote 12 rows"
profile: time 66 ms; cpu 44 ms; memory 47 MB; 4 runs
before: none (Error: Cannot find module '<tmp>/cache/repo-f9e3c8c87dde/demo/profile-AC4-base/new.mjs')
 ```
wrote 12 rows
 ```

== the user accepts the time; one command cannot run again
$ verify.mjs run
exit 1
ok: false

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: node export.mjs
result: pass
commit: 93c8579936ca96735cdd7253c8b6ea24d2121a1f
expect: exit 0; text "wrote 12 rows"
profile: time 66 ms -> 311 ms (slower); cpu 45 ms -> 263 ms; memory 41 MB -> 48 MB; 4 + 4 runs
first round: slower: 81 ms before, 323 ms now
slow functions: before parseRows 2 ms, afterWriteTick 2 ms, ModuleJobBase 1 ms; after parseRows 247 ms, compileForInternalLoader 2 ms, requireBuiltin 2 ms
slower accepted: A7
 ```
wrote 12 rows
 ```

docs/verify/demo.md, section AC2
env: cloud (local shell)
run: node same.mjs
result: pass
commit: 93c8579936ca96735cdd7253c8b6ea24d2121a1f
expect: exit 0; text "wrote 12 rows"
profile: ran once: it sends an email each time
 ```
wrote 12 rows
 ```
```

## Users
<!-- verify: written by verify.mjs; sha256:39f5a97d0751b397 -->
env: cloud (local shell)
run: test -e /tmp/verify-crowd/env.json || node docs/verify/verify-real-run/scene.mjs crowd-repo; node docs/verify/verify-real-run/scene.mjs crowd
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; text "verified and closed: exit 0"
profile: time 2093 ms; cpu 2629 ms; memory 145 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-real-run/profile-Users-base/docs/verify/verify-real-run/scene.mjs')
users: 1: p50 2461 ms, p95 2461 ms, 117 MB, errors 0 | 5: p50 4866 ms, p95 4987 ms, 641 MB, errors 0 | 20: p50 20303 ms, p95 20405 ms, 2486 MB, errors 0
```
person 1: open: exit 0
person 1: verified and closed: exit 0
```

## Down
<!-- verify: written by verify.mjs; sha256:4115985ab9c00e48 -->
env: cloud (local shell)
run: node docs/verify/verify-real-run/scene.mjs users
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /20 users: 20 of 20 got an error: [^]*the system does not answer after the run[^]*the data is wrong[^]*section AC1[^]*result: fail[^]*20: p50[^]*errors 20[^]*two levels that the plan gives[^]*users: 2: p50[^]*\| 4: p50/
profile: time 6558 ms; cpu 5214 ms; memory 147 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-real-run/profile-Down-base/docs/verify/verify-real-run/scene.mjs')
```
== a server that goes down with 20 users
$ verify.mjs run
exit 1
ok: false
failed:
  {"id":"AC1","why":["20 users: 20 of 20 got an error: curl: (52) Empty reply from server; the system does not answer after the run: curl: (7) Failed to connect to localhost port 29506 after 0 ms: Couldn't connect to server; the data is wrong: bash: line 1: test: : integer expression expected"]}

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: curl -fsS localhost:29506/save
result: fail
commit: ef272d37d8cb36d8ed6f713c81596151ec304ed3
expect: exit 0; text "saved"
why: 20 users: 20 of 20 got an error: curl: (52) Empty reply from server; the system does not answer after the run: curl: (7) Failed to connect to localhost port 29506 after 0 ms: Couldn't connect to server; the data is wrong: bash: line 1: test: : integer expression expected
profile: ran once: it adds a row to the shared file
users: 1: p50 318 ms, p95 318 ms, 63 MB, errors 0 | 5: p50 323 ms, p95 325 ms, 107 MB, errors 0 | 20: p50 61 ms, p95 121 ms, 63 MB, errors 20
 ```
saved
 ```

== the user accepts it
$ verify.mjs run
exit 1
ok: false

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: curl -fsS localhost:29506/save
result: pass
commit: ef272d37d8cb36d8ed6f713c81596151ec304ed3
expect: exit 0; text "saved"
profile: ran once: it adds a row to the shared file
users: 1: p50 311 ms, p95 311 ms, 63 MB, errors 0 | 5: p50 318 ms, p95 321 ms, 108 MB, errors 0 | 20: p50 59 ms, p95 116 ms, 58 MB, errors 20
users accepted: A7 (20 users: 20 of 20 got an error: curl: (52) Empty reply from server; the system does not answer after the run: curl: (7) Failed to connect to localhost port 29506 after 0 ms: Couldn't connect to server; the data is wrong: bash: line 1: test: : integer expression expected)
failed-before: ef272d37d8cb36d8ed6f713c81596151ec304ed3 20 users: 20 of 20 got an error: curl: (52) Empty reply from server; the system does not answer after the run: curl: (7) Failed to connect to localhost port 29506 after 0 ms: Couldn't connect to server; the data is wrong: bash: line 1: test: : integer expression expected
 ```
saved
 ```

== two levels that the plan gives
$ verify.mjs run
exit 1
ok: false
  AC1: it failed on ef272d3 before it passed: verify.mjs find --id AC1 --bug "<what was wrong>" or --plan-mistake "<what was wrong in the plan>"

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: curl -fsS localhost:29506/save
result: pass
commit: ef272d37d8cb36d8ed6f713c81596151ec304ed3
expect: exit 0; text "saved"
profile: ran once: it adds a row to the shared file
users: 2: p50 320 ms, p95 324 ms, 74 MB, errors 0 | 4: p50 324 ms, p95 330 ms, 96 MB, errors 0
failed-before: ef272d37d8cb36d8ed6f713c81596151ec304ed3 20 users: 20 of 20 got an error: curl: (52) Empty reply from server; the system does not answer after the run: curl: (7) Failed to connect to localhost port 29506 after 0 ms: Couldn't connect to server; the data is wrong: bash: line 1: test: : integer expression expected
 ```
saved
 ```
```

## Alone
<!-- verify: written by verify.mjs; sha256:129b9735984447f7 -->
env: cloud (local shell)
run: node skills/verify/verify.mjs claims --base 2c2cfb4 && node docs/verify/verify-real-run/scene.mjs rules
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /AC3: say who uses it: users: \{ check \} when people share a file[^]*the plan after the fix[^]*ok: true/
```
--- 1/3 VERIFY_PROFILE_ENABLED unset (default true): exit 0 ---
{"ok":true,"base":"2c2cfb4","flags":[{"name":"WORKFLOW_CONDITION_CHECK_ENABLED","file":"README.md"},{"name":"VERIFY_REAL_RUN_ENABLED","file":"README.md"},{"name":"VERIFY_PROFILE_ENABLED","file":"README.md"},{"name":"VERIFY_CASES_CHECK_ENABLED","file":"README.md"},{"name":"VERIFY_BUG_TESTS_ENABLED","file":"README.md"},{"name":"PTDD_CONDITION_CHECK_ENABLED","file":"README.md"},{"name":"VERIFY_PERF_RUNS_MIN","file":"docs/adr/0052-verify-real-run.md"},{"name":"VERIFY_PERF_P_MAX","file":"docs/adr/0052-verify-real-run.md"},{"name":"X_ENABLED","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"VERIFY_RUN_TIMEOUT_MAX","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"DEMO_ENABLED","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"WORKFLOW_MUTATION_CHECK_ENABLED","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"WORKFLOW_BRANCH_COVERAGE_MIN","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"PTDD_BRANCH_COVERAGE_MIN","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"PTDD_TEST_QUALITY_CHECK_ENABLED","file":"rules/README.md"},{"name":"WORKFLOW_TEST_QUALITY_CHECK_ENABLED","file":"rules/README.md"},{"name":"QA_TEST_QUALITY_CHECK_ENABLED","file":"rules/README.md"},{"name":"QA_BRANCH_COVERAGE_MIN","file":"rules/README.md"},{"name":"WORKFL
... [cut: the output was 10523 chars; the first and last 1283 are kept] ...
218d05abb116b1aa0ffbd2b55cfe7d6b7f0/check-runs (check "node 24")
result: pass
commit: 75f34218d05abb116b1aa0ffbd2b55cfe7d6b7f0
expect: exit 0
inside: random input into a parser; no user types it
 ```
name: node 24
status: completed
conclusion: success
html_url: https://x/node-24
 ```

docs/verify/demo.md, section AC3
env: cloud (local shell)
run: node tool.mjs mute
result: fail
commit: 75f34218d05abb116b1aa0ffbd2b55cfe7d6b7f0
expect: exit 1; text "cannot write"
why: the message does not tell the user what to do: "choose a folder that exists" is not in the output
 ```
cannot write /nope
 ```

docs/verify/demo.md, section AC4
env: production (local shell)
run: node tool.mjs crash
result: fail
commit: 75f34218d05abb116b1aa0ffbd2b55cfe7d6b7f0
expect: exit 1; text "cannot write"
why: the user would see a stack trace: "at main (/x/cli.mjs:12:3)"
 ```
cannot write /nope: choose a folder that exists
    at main (/x/cli.mjs:12:3)
 ```

docs/verify/demo.md, section AC5
env: cloud (local shell)
run: node tool.mjs save
result: pass
commit: 75f34218d05abb116b1aa0ffbd2b55cfe7d6b7f0
expect: exit 1; text "cannot write"
profile: time 85 ms -> 80 ms (no measurable difference); cpu 41 ms -> 40 ms; memory 40 MB -> 33 MB; 4 + 4 runs
 ```
cannot write /nope: choose a folder that exists
 ```
--- 2/3 VERIFY_PROFILE_ENABLED=false: exit 0 ---
{"ok":true,"base":"2c2cfb4","flags":[{"name":"WORKFLOW_CONDITION_CHECK_ENABLED","file":"README.md"},{"name":"VERIFY_REAL_RUN_ENABLED","file":"README.md"},{"name":"VERIFY_PROFILE_ENABLED","file":"README.md"},{"name":"VERIFY_CASES_CHECK_ENABLED","file":"README.md"},{"name":"VERIFY_BUG_TESTS_ENABLED","file":"README.md"},{"name":"PTDD_CONDITION_CHECK_ENABLED","file":"README.md"},{"name":"VERIFY_PERF_RUNS_MIN","file":"docs/adr/0052-verify-real-run.md"},{"name":"VERIFY_PERF_P_MAX","file":"docs/adr/0052-verify-real-run.md"},{"name":"X_ENABLED","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"VERIFY_RUN_TIMEOUT_MAX","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"DEMO_ENABLED","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"WORKFLOW_MUTATION_CHECK_ENABLED","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"WORKFLOW_BRANCH_COVERAGE_MIN","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"PTDD_BRANCH_COVERAGE_MIN","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"PTDD_TEST_QUALITY_CHECK_ENABLED","file":"rules/README.md"},{"name":"WORKFLOW_TEST_QUALITY_CHECK_ENABLED","file":"rules/README.md"},{"name":"QA_TEST_QUALITY_CHECK_ENABLED","file":"rules/README.md"},{"name":"QA_BRANCH_COVERAGE_MIN","file":"rules/README.md"},{"name":"WORKFL
... [cut: the output was 10523 chars; the first and last 1283 are kept] ...
218d05abb116b1aa0ffbd2b55cfe7d6b7f0/check-runs (check "node 24")
result: pass
commit: 75f34218d05abb116b1aa0ffbd2b55cfe7d6b7f0
expect: exit 0
inside: random input into a parser; no user types it
 ```
name: node 24
status: completed
conclusion: success
html_url: https://x/node-24
 ```

docs/verify/demo.md, section AC3
env: cloud (local shell)
run: node tool.mjs mute
result: fail
commit: 75f34218d05abb116b1aa0ffbd2b55cfe7d6b7f0
expect: exit 1; text "cannot write"
why: the message does not tell the user what to do: "choose a folder that exists" is not in the output
 ```
cannot write /nope
 ```

docs/verify/demo.md, section AC4
env: production (local shell)
run: node tool.mjs crash
result: fail
commit: 75f34218d05abb116b1aa0ffbd2b55cfe7d6b7f0
expect: exit 1; text "cannot write"
why: the user would see a stack trace: "at main (/x/cli.mjs:12:3)"
 ```
cannot write /nope: choose a folder that exists
    at main (/x/cli.mjs:12:3)
 ```

docs/verify/demo.md, section AC5
env: cloud (local shell)
run: node tool.mjs save
result: pass
commit: 75f34218d05abb116b1aa0ffbd2b55cfe7d6b7f0
expect: exit 1; text "cannot write"
profile: time 86 ms -> 85 ms (no measurable difference); cpu 41 ms -> 41 ms; memory 40 MB -> 43 MB; 4 + 4 runs
 ```
cannot write /nope: choose a folder that exists
 ```
--- 3/3 VERIFY_PROFILE_ENABLED=maybe (invalid): exit 2 ---
{"ok":false,"errors":["VERIFY_PROFILE_ENABLED=maybe is not valid: use true or false"]}
```

## Service
<!-- verify: written by verify.mjs; sha256:f04af6e5ec3edf41 -->
env: cloud (local shell)
run: node docs/verify/verify-real-run/scene.mjs service
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /result: pass[^]*users: 1: p50[^]*\| 5: p50[^]*\| 20: p50[^]*health exit 7[^]*the service ended before it was ready: no config file/
profile: time 3524 ms; cpu 2961 ms; memory 147 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-real-run/profile-Service-base/docs/verify/verify-real-run/scene.mjs')
```
== a server that 1, 5 and 20 users share
$ verify.mjs run
exit 1
ok: false

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: curl -fsS localhost:30491/save
result: pass
commit: 88a4eee2ae07129f52e96e41d774b60ef78aa6fb
expect: exit 0; text "saved"
profile: ran once: it adds a row to the shared file
users: 1: p50 347 ms, p95 347 ms, 63 MB, errors 0 | 5: p50 320 ms, p95 325 ms, 107 MB, errors 0 | 20: p50 326 ms, p95 339 ms, 274 MB, errors 0
 ```
saved
 ```

$ curl -sS localhost:30491/health
exit 7
curl: (7) Failed to connect to localhost port 30491 after 0 ms: Couldn't connect to server

== a server that is never ready
$ verify.mjs run
exit 1
ok: false
  {"id":"AC1","why":["the service ended before it was ready: no config file: run init first"]}

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: curl -fsS localhost:30491/save
result: fail
commit: 88a4eee2ae07129f52e96e41d774b60ef78aa6fb
expect: exit 0; text "saved"
why: the service ended before it was ready: no config file: run init first
 ```

 ```
```

## Place
<!-- verify: written by verify.mjs; sha256:0a52fa57a8030871 -->
env: cloud (local shell)
run: node docs/verify/verify-real-run/scene.mjs rules
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /AC4: many users at once never run on "production": use this machine or a test system[^]*the plan after the fix[^]*ok: true/
shared: one run for Real, Inside, Errors, Place
profile: time 2289 ms; cpu 2937 ms; memory 147 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-real-run/profile-Place-base/docs/verify/verify-real-run/scene.mjs')
```
== a plan that breaks the rules
$ verify.mjs plan
exit 1
ok: false
errors:
  AC1: "node --test tool.test.mjs" runs tests, and CI runs them already: give the command that a user runs, or ci with inside: "<why no user can see it>"
  AC2: an item proved by CI needs inside: "<why no user can see it>" (one sentence)
  AC3: say who uses it: users: { check } when people share a file, a database or a server, or alone: "<why one person at a time>"
  AC4: many users at once never run on "production": use this machine or a test system
  AC5: a check that must fail needs next: "<words of the message that tell the user what to do>"
  tries: 3 or more real runs outside the DoD are needed, of 3 or more kinds (wrong, twice, stop, other); found 1

== the plan after the fix, and errors that a user reads
$ verify.mjs plan
exit 0
ok: true

$ verify.mjs run
exit 1
ok: false
failed:
  {"id":"AC3","why":["the message does not tell the user what to do: \"choose a folder that exists\" is not in the output"]}
  {"id":"AC4","why":["the user would see a stack trace: \"at main (/x/cli.mjs:12:3)\""]}
open:
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

docs/verify/demo.md, section AC2
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/c98ce3b0cbb413a1219a58c2163856e524085b30/check-runs (check "node 24")
result: pass
commit: c98ce3b0cbb413a1219a58c2163856e524085b30
expect: exit 0
inside: random input into a parser; no user types it
 ```
name: node 24
status: completed
conclusion: success
html_url: https://x/node-24
 ```

docs/verify/demo.md, section AC3
env: cloud (local shell)
run: node tool.mjs mute
result: fail
commit: c98ce3b0cbb413a1219a58c2163856e524085b30
expect: exit 1; text "cannot write"
why: the message does not tell the user what to do: "choose a folder that exists" is not in the output
 ```
cannot write /nope
 ```

docs/verify/demo.md, section AC4
env: production (local shell)
run: node tool.mjs crash
result: fail
commit: c98ce3b0cbb413a1219a58c2163856e524085b30
expect: exit 1; text "cannot write"
why: the user would see a stack trace: "at main (/x/cli.mjs:12:3)"
 ```
cannot write /nope: choose a folder that exists
    at main (/x/cli.mjs:12:3)
 ```

docs/verify/demo.md, section AC5
env: cloud (local shell)
run: node tool.mjs save
result: pass
commit: c98ce3b0cbb413a1219a58c2163856e524085b30
expect: exit 1; text "cannot write"
profile: time 86 ms -> 62 ms (no measurable difference); cpu 39 ms -> 41 ms; memory 40 MB -> 19 MB; 4 + 4 runs
 ```
cannot write /nope: choose a folder that exists
 ```
```

## Accept
<!-- verify: written by verify.mjs; sha256:9897c70fa8c0f404 -->
env: cloud (local shell)
run: node docs/verify/verify-real-run/scene.mjs slower && node docs/verify/verify-real-run/scene.mjs users
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /why: slower: [^]*the user accepts the time[^]*result: pass[^]*slower accepted: A7[^]*the user accepts it[^]*result: pass[^]*users accepted: A7 \(20 users: /
profile: time 22925 ms; cpu 22700 ms; memory 155 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-real-run/profile-Accept-base/docs/verify/verify-real-run/scene.mjs')
```
== one export got slower, one shell script too, one is as fast as before, one is new
$ verify.mjs run
exit 1
ok: false
failed:
  {"id":"AC1","why":["slower: 78 ms before, 334 ms now"]}
  {"id":"AC3","why":["slower: 12 ms before, 267 ms now"]}

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: node export.mjs
result: fail
commit: 1afea7971a4021fab9eb6d04b3abda57e40abdbe
expect: exit 0; text "wrote 12 rows"
why: slower: 78 ms before, 334 ms now
profile: time 78 ms -> 334 ms (slower); cpu 47 ms -> 247 ms; memory 41 MB -> 48 MB; 4 + 4 runs
first round: slower: 65 ms before, 318 ms now
slow functions: before parseRows 5 ms, compileForInternalLoader 3 ms, prepareExecution 2 ms; after parseRows 243 ms, compileForInternalLoader 4 ms, getCLIOptionsFromBinding 1 ms
 ```
wrote 12 rows
 ```

docs/verify/demo.md, section AC2
env: cloud (local shell)
run: node same.mjs
result: pass
commit: 1afea7971a4021fab9eb6d04b3abda57e40abdbe
expect: exit 0; text "wrote 12 rows"
profile: time 73 ms -> 72 ms (no measurable difference); cpu 45 ms -> 47 ms; memory 45 MB -> 36 MB; 4 + 4 runs
 ```
wrote 12 rows
 ```

docs/verify/demo.md, section AC3
env: cloud (local shell)
run: bash late.sh
result: fail
commit: 1afea7971a4021fab9eb6d04b3abda57e40abdbe
expect: exit 0; text "wrote 12 rows"
why: slower: 12 ms before, 267 ms now
profile: time 12 ms -> 267 ms (slower); cpu 4 ms -> 6 ms; memory 2 MB -> 7 MB; 4 + 4 runs
first round: slower: 12 ms before, 262 ms now
slow functions: none can be named: only a Node command writes them
 ```
wrote 12 rows
 ```

docs/verify/demo.md, section AC4
env: cloud (local shell)
run: node new.mjs
result: pass
commit: 1afea7971a4021fab9eb6d04b3abda57e40abdbe
expect: exit 0; text "wrote 12 rows"
profile: time 71 ms; cpu 46 ms; memory 39 MB; 4 runs
before: none (Error: Cannot find module '<tmp>/cache/repo-9a9f04fbaaa8/demo/profile-AC4-base/new.mjs')
 ```
wrote 12 rows
 ```

== the user accepts the time; one command cannot run again
$ verify.mjs run
exit 1
ok: false

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: node export.mjs
result: pass
commit: 1afea7971a4021fab9eb6d04b3abda57e40abdbe
expect: exit 0; text "wrote 12 rows"
profile: time 101 ms -> 324 ms (slower); cpu 44 ms -> 213 ms; memory 45 MB -> 48 MB; 4 + 4 runs
first round: slower: 131 ms before, 354 ms now
slow functions: before compileForInternalLoader 14 ms, resolve 3 ms, processTicksAndRejections 2 ms; after parseRows 229 ms, compileForInternalLoader 8 ms, instantiate 1 ms
slower accepted: A7
 ```
wrote 12 rows
 ```

docs/verify/demo.md, section AC2
env: cloud (local shell)
run: node same.mjs
result: pass
commit: 1afea7971a4021fab9eb6d04b3abda57e40abdbe
expect: exit 0; text "wrote 12 rows"
profile: ran once: it sends an email each time
 ```
wrote 12 rows
 ```

== a server that goes down with 20 users
$ verify.mjs run
exit 1
ok: false
failed:
  {"id":"AC1","why":["20 users: 20 of 20 got an error: curl: (52) Empty reply from server; the system does not answer after the run: curl: (7) Failed to connect to localhost port 21076 after 0 ms: Couldn't connect to server; the data is wrong: bash: line 1: test: : integer expression expected"]}

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: curl -fsS localhost:21076/save
result: fail
commit: 64492998879ac51ac32a83d3dffa841a9a799d52
expect: exit 0; text "saved"
why: 20 users: 20 of 20 got an error: curl: (52) Empty reply from server; the system does not answer after the run: curl: (7) Failed to connect to localhost port 21076 after 0 ms: Couldn't connect to server; the data is wrong: bash: line 1: test: : integer expression expected
profile: ran once: it adds a row to the shared file
users: 1: p50 327 ms, p95 327 ms, 63 MB, errors 0 | 5: p50 323 ms, p95 329 ms, 107 MB, errors 0 | 20: p50 74 ms, p95 131 ms, 63 MB, errors 20
 ```
saved
 ```

== the user accepts it
$ verify.mjs run
exit 1
ok: false

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: curl -fsS localhost:21076/save
result: pass
commit: 64492998879ac51ac32a83d3dffa841a9a799d52
expect: exit 0; text "saved"
profile: ran once: it adds a row to the shared file
users: 1: p50 315 ms, p95 315 ms, 63 MB, errors 0 | 5: p50 320 ms, p95 320 ms, 107 MB, errors 0 | 20: p50 62 ms, p95 138 ms, 63 MB, errors 20
users accepted: A7 (20 users: 20 of 20 got an error: curl: (52) Empty reply from server; the system does not answer after the run: curl: (7) Failed to connect to localhost port 21076 after 0 ms: Couldn't connect to server; the data is wrong: bash: line 1: test: : integer expression expected)
failed-before: 64492998879ac51ac32a83d3dffa841a9a799d52 20 users: 20 of 20 got an error: curl: (52) Empty reply from server; the system does not answer after the run: curl: (7) Failed to connect to localhost port 21076 after 0 ms: Couldn't connect to server; the data is wrong: bash: line 1: test: : integer expression expected
 ```
saved
 ```

== two levels that the plan gives
$ verify.mjs run
exit 1
ok: false
  AC1: it failed on 6449299 before it passed: verify.mjs find --id AC1 --bug "<what was wrong>" or --plan-mistake "<what was wrong in the plan>"

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: curl -fsS localhost:21076/save
result: pass
commit: 64492998879ac51ac32a83d3dffa841a9a799d52
expect: exit 0; text "saved"
profile: ran once: it adds a row to the shared file
users: 2: p50 325 ms, p95 327 ms, 74 MB, errors 0 | 4: p50 325 ms, p95 336 ms, 96 MB, errors 0
failed-before: 64492998879ac51ac32a83d3dffa841a9a799d52 20 users: 20 of 20 got an error: curl: (52) Empty reply from server; the system does not answer after the run: curl: (7) Failed to connect to localhost port 21076 after 0 ms: Couldn't connect to server; the data is wrong: bash: line 1: test: : integer expression expected
 ```
saved
 ```
```

## Tries
<!-- verify: written by verify.mjs; sha256:9968ebf9b3c68c1c -->
env: cloud (local shell)
run: node docs/verify/verify-real-run/scene.mjs rules && node docs/verify/verify-real-run/scene.mjs tries
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /tries: 3 or more real runs outside the DoD are needed, of 3 or more kinds \(wrong, twice, stop, other\); found 1[^]*section Try:T1[^]*kind: wrong[^]*unknown command: nope/
profile: time 4280 ms; cpu 5012 ms; memory 154 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-real-run/profile-Tries-base/docs/verify/verify-real-run/scene.mjs')
```
== a plan that breaks the rules
$ verify.mjs plan
exit 1
ok: false
errors:
  AC1: "node --test tool.test.mjs" runs tests, and CI runs them already: give the command that a user runs, or ci with inside: "<why no user can see it>"
  AC2: an item proved by CI needs inside: "<why no user can see it>" (one sentence)
  AC3: say who uses it: users: { check } when people share a file, a database or a server, or alone: "<why one person at a time>"
  AC4: many users at once never run on "production": use this machine or a test system
  AC5: a check that must fail needs next: "<words of the message that tell the user what to do>"
  tries: 3 or more real runs outside the DoD are needed, of 3 or more kinds (wrong, twice, stop, other); found 1

== the plan after the fix, and errors that a user reads
$ verify.mjs plan
exit 0
ok: true

$ verify.mjs run
exit 1
ok: false
failed:
  {"id":"AC3","why":["the message does not tell the user what to do: \"choose a folder that exists\" is not in the output"]}
  {"id":"AC4","why":["the user would see a stack trace: \"at main (/x/cli.mjs:12:3)\""]}
open:
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

docs/verify/demo.md, section AC2
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/6f280334342ee42685e5a7a1e1df84283cad2ef4/check-runs (check "node 24")
result: pass
commit: 6f280334342ee42685e5a7a1e1df84283cad2ef4
expect: exit 0
inside: random input into a parser; no user types it
 ```
name: node 24
status: completed
conclusion: success
html_url: https://x/node-24
 ```

docs/verify/demo.md, section AC3
env: cloud (local shell)
run: node tool.mjs mute
result: fail
commit: 6f280334342ee42685e5a7a1e1df84283cad2ef4
expect: exit 1; text "cannot write"
why: the message does not tell the user what to do: "choose a folder that exists" is not in the output
 ```
cannot write /nope
 ```

docs/verify/demo.md, section AC4
env: production (local shell)
run: node tool.mjs crash
result: fail
commit: 6f280334342ee42685e5a7a1e1df84283cad2ef4
expect: exit 1; text "cannot write"
why: the user would see a stack trace: "at main (/x/cli.mjs:12:3)"
 ```
cannot write /nope: choose a folder that exists
    at main (/x/cli.mjs:12:3)
 ```

docs/verify/demo.md, section AC5
env: cloud (local shell)
run: node tool.mjs save
result: pass
commit: 6f280334342ee42685e5a7a1e1df84283cad2ef4
expect: exit 1; text "cannot write"
profile: time 79 ms -> 65 ms (no measurable difference); cpu 42 ms -> 39 ms; memory 41 MB -> 41 MB; 4 + 4 runs
 ```
cannot write /nope: choose a folder that exists
 ```

== three tries with no verdict yet
$ verify.mjs run
exit 1
ok: false
open:
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

docs/verify/demo.md, section Try:T1
env: local shell
run: node tool.mjs nope
result: waiting
commit: 78505b0160ed730f876863ffd944100638bba4e8
kind: wrong
want: a message that names the command
exit: 2
 ```
unknown command: nope
 ```

docs/verify/demo.md, section Try:T3
env: local shell
run: node tool.mjs greet & wait $!
result: waiting
commit: 78505b0160ed730f876863ffd944100638bba4e8
kind: stop
want: the run is complete
exit: 0
 ```
hello world
 ```

== a bug with no issue, an issue with no test cases, then a good one
$ verify.mjs find --id T1 --bug "the message does not name the commands that exist"
exit 1
ok: false
errors:
  T1: the bug has no issue: give --issue <url>

$ verify.mjs find --id T1 --bug "the message does not name the commands that exist" --issue https://github.com/o/r/issues/7
exit 1
ok: false
errors:
  T1: the issue names no unit, no integration, no e2e test: add this section to it and fill it in
## Test cases

- unit: <should ... when ...>
- integration: <should ... when ...>
- e2e: <should ... when ...>


$ verify.mjs find --id T1 --bug "the message does not name the commands that exist" --issue https://github.com/o/r/issues/8
exit 0
ok: true
open:
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

$ verify.mjs find --id T2 --use-case "a help command" --issue https://github.com/o/r/issues/9
exit 0
ok: true
open:
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

$ verify.mjs status
exit 1
ok: false
errors:
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

$ verify.mjs find --id T3 --none
exit 0
ok: true

$ verify.mjs status
exit 0
ok: true

docs/verify/demo.md, section Try:T1
env: local shell
run: node tool.mjs nope
result: bug
found: the message does not name the commands that exist
issue: https://github.com/o/r/issues/8
commit: 78505b0160ed730f876863ffd944100638bba4e8
kind: wrong
want: a message that names the command
exit: 2
 ```
unknown command: nope
 ```

docs/verify/demo.md, section Try:T2
env: local shell
run: node tool.mjs greet && node tool.mjs greet
result: use case
found: a help command
issue: https://github.com/o/r/issues/9
commit: 78505b0160ed730f876863ffd944100638bba4e8
kind: twice
want: the second run is the same
exit: 0
 ```
hello world
hello world
 ```

== a verdict for a try that is not there
$ verify.mjs find --id T9 --none
exit 2
ok: false
errors:
  find needs --id T<n> with --none, --bug TEXT or --use-case TEXT (and --issue URL), or --id <item> with --bug TEXT or --plan-mistake TEXT
```

## Finds
<!-- verify: written by verify.mjs; sha256:9d6e2eb6ef8dbc47 -->
env: cloud (local shell)
run: node docs/verify/verify-real-run/scene.mjs tries
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /T1: no verdict yet[^]*T1: the bug has no issue: give --issue <url>[^]*verify\.mjs status exit 1[^]*T3: no verdict yet[^]*verify\.mjs status exit 0[^]*result: bug[^]*result: use case/
shared: one run for Finds, BugIssue
profile: time 1935 ms; cpu 1981 ms; memory 148 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-real-run/profile-Finds-base/docs/verify/verify-real-run/scene.mjs')
```
== three tries with no verdict yet
$ verify.mjs run
exit 1
ok: false
open:
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

docs/verify/demo.md, section Try:T1
env: local shell
run: node tool.mjs nope
result: waiting
commit: 4eec6af481ef29ff467ed9672ab0eee011ec6c80
kind: wrong
want: a message that names the command
exit: 2
 ```
unknown command: nope
 ```

docs/verify/demo.md, section Try:T3
env: local shell
run: node tool.mjs greet & wait $!
result: waiting
commit: 4eec6af481ef29ff467ed9672ab0eee011ec6c80
kind: stop
want: the run is complete
exit: 0
 ```
hello world
 ```

== a bug with no issue, an issue with no test cases, then a good one
$ verify.mjs find --id T1 --bug "the message does not name the commands that exist"
exit 1
ok: false
errors:
  T1: the bug has no issue: give --issue <url>

$ verify.mjs find --id T1 --bug "the message does not name the commands that exist" --issue https://github.com/o/r/issues/7
exit 1
ok: false
errors:
  T1: the issue names no unit, no integration, no e2e test: add this section to it and fill it in
## Test cases

- unit: <should ... when ...>
- integration: <should ... when ...>
- e2e: <should ... when ...>


$ verify.mjs find --id T1 --bug "the message does not name the commands that exist" --issue https://github.com/o/r/issues/8
exit 0
ok: true
open:
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

$ verify.mjs find --id T2 --use-case "a help command" --issue https://github.com/o/r/issues/9
exit 0
ok: true
open:
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

$ verify.mjs status
exit 1
ok: false
errors:
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

$ verify.mjs find --id T3 --none
exit 0
ok: true

$ verify.mjs status
exit 0
ok: true

docs/verify/demo.md, section Try:T1
env: local shell
run: node tool.mjs nope
result: bug
found: the message does not name the commands that exist
issue: https://github.com/o/r/issues/8
commit: 4eec6af481ef29ff467ed9672ab0eee011ec6c80
kind: wrong
want: a message that names the command
exit: 2
 ```
unknown command: nope
 ```

docs/verify/demo.md, section Try:T2
env: local shell
run: node tool.mjs greet && node tool.mjs greet
result: use case
found: a help command
issue: https://github.com/o/r/issues/9
commit: 4eec6af481ef29ff467ed9672ab0eee011ec6c80
kind: twice
want: the second run is the same
exit: 0
 ```
hello world
hello world
 ```

== a verdict for a try that is not there
$ verify.mjs find --id T9 --none
exit 2
ok: false
errors:
  find needs --id T<n> with --none, --bug TEXT or --use-case TEXT (and --issue URL), or --id <item> with --bug TEXT or --plan-mistake TEXT
```

## Off
<!-- verify: written by verify.mjs; sha256:27fc41674d609bbc -->
env: cloud (local shell)
run: node skills/verify/verify.mjs claims --base 2c2cfb4 && node docs/verify/verify-real-run/scene.mjs flags
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /VERIFY_REAL_RUN_ENABLED=maybe is not valid: use true or false[^]*VERIFY_PROFILE_ENABLED=maybe is not valid: use true or false[^]*as before[^]*plan exit 0[^]*section Tests: \(no such section\)/
```
--- 1/3 VERIFY_REAL_RUN_ENABLED unset (default true): exit 0 ---
{"ok":true,"base":"2c2cfb4","flags":[{"name":"WORKFLOW_CONDITION_CHECK_ENABLED","file":"README.md"},{"name":"VERIFY_REAL_RUN_ENABLED","file":"README.md"},{"name":"VERIFY_PROFILE_ENABLED","file":"README.md"},{"name":"VERIFY_CASES_CHECK_ENABLED","file":"README.md"},{"name":"VERIFY_BUG_TESTS_ENABLED","file":"README.md"},{"name":"PTDD_CONDITION_CHECK_ENABLED","file":"README.md"},{"name":"VERIFY_PERF_RUNS_MIN","file":"docs/adr/0052-verify-real-run.md"},{"name":"VERIFY_PERF_P_MAX","file":"docs/adr/0052-verify-real-run.md"},{"name":"X_ENABLED","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"VERIFY_RUN_TIMEOUT_MAX","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"DEMO_ENABLED","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"WORKFLOW_MUTATION_CHECK_ENABLED","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"WORKFLOW_BRANCH_COVERAGE_MIN","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"PTDD_BRANCH_COVERAGE_MIN","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"PTDD_TEST_QUALITY_CHECK_ENABLED","file":"rules/README.md"},{"name":"WORKFLOW_TEST_QUALITY_CHECK_ENABLED","file":"rules/README.md"},{"name":"QA_TEST_QUALITY_CHECK_ENABLED","file":"rules/README.md"},{"name":"QA_BRANCH_COVERAGE_MIN","file":"rules/README.md"},{"name":"WORKFL
... [cut: the output was 9377 chars; the first and last 1283 are kept] ...
D=maybe is not valid: use true or false

$ VERIFY_CASES_CHECK_ENABLED=maybe verify.mjs status
exit 2
ok: false
errors:
  VERIFY_CASES_CHECK_ENABLED=maybe is not valid: use true or false

$ VERIFY_BUG_TESTS_ENABLED=maybe verify.mjs status
exit 2
ok: false
errors:
  VERIFY_BUG_TESTS_ENABLED=maybe is not valid: use true or false

== all four off: a test run is a proof, as before
$ VERIFY_REAL_RUN_ENABLED=false VERIFY_PROFILE_ENABLED=false VERIFY_CASES_CHECK_ENABLED=false VERIFY_BUG_TESTS_ENABLED=false verify.mjs plan
exit 0
ok: true

$ VERIFY_REAL_RUN_ENABLED=false VERIFY_PROFILE_ENABLED=false VERIFY_CASES_CHECK_ENABLED=false VERIFY_BUG_TESTS_ENABLED=false verify.mjs run
exit 0
ok: true

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: node --test tool.test.mjs
result: pass
commit: 90997a2e56cead80e55de50c4ab4849068a0ee39
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with AC1
 ```
TAP version 13
# Subtest: should greet
ok 1 - should greet
  ---
  duration_ms: 0.846581
  type: 'test'
  ...
1..1
# tests 1
# suites 0
# pass 1
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 110.861892
 ```

docs/verify/demo.md, section Tests:
(no such section)

docs/verify/demo.md, section Cases:
(no such section)
--- 2/3 VERIFY_REAL_RUN_ENABLED=false: exit 0 ---
{"ok":true,"base":"2c2cfb4","flags":[{"name":"WORKFLOW_CONDITION_CHECK_ENABLED","file":"README.md"},{"name":"VERIFY_REAL_RUN_ENABLED","file":"README.md"},{"name":"VERIFY_PROFILE_ENABLED","file":"README.md"},{"name":"VERIFY_CASES_CHECK_ENABLED","file":"README.md"},{"name":"VERIFY_BUG_TESTS_ENABLED","file":"README.md"},{"name":"PTDD_CONDITION_CHECK_ENABLED","file":"README.md"},{"name":"VERIFY_PERF_RUNS_MIN","file":"docs/adr/0052-verify-real-run.md"},{"name":"VERIFY_PERF_P_MAX","file":"docs/adr/0052-verify-real-run.md"},{"name":"X_ENABLED","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"VERIFY_RUN_TIMEOUT_MAX","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"DEMO_ENABLED","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"WORKFLOW_MUTATION_CHECK_ENABLED","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"WORKFLOW_BRANCH_COVERAGE_MIN","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"PTDD_BRANCH_COVERAGE_MIN","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"PTDD_TEST_QUALITY_CHECK_ENABLED","file":"rules/README.md"},{"name":"WORKFLOW_TEST_QUALITY_CHECK_ENABLED","file":"rules/README.md"},{"name":"QA_TEST_QUALITY_CHECK_ENABLED","file":"rules/README.md"},{"name":"QA_BRANCH_COVERAGE_MIN","file":"rules/README.md"},{"name":"WORKFL
... [cut: the output was 9377 chars; the first and last 1283 are kept] ...
D=maybe is not valid: use true or false

$ VERIFY_CASES_CHECK_ENABLED=maybe verify.mjs status
exit 2
ok: false
errors:
  VERIFY_CASES_CHECK_ENABLED=maybe is not valid: use true or false

$ VERIFY_BUG_TESTS_ENABLED=maybe verify.mjs status
exit 2
ok: false
errors:
  VERIFY_BUG_TESTS_ENABLED=maybe is not valid: use true or false

== all four off: a test run is a proof, as before
$ VERIFY_REAL_RUN_ENABLED=false VERIFY_PROFILE_ENABLED=false VERIFY_CASES_CHECK_ENABLED=false VERIFY_BUG_TESTS_ENABLED=false verify.mjs plan
exit 0
ok: true

$ VERIFY_REAL_RUN_ENABLED=false VERIFY_PROFILE_ENABLED=false VERIFY_CASES_CHECK_ENABLED=false VERIFY_BUG_TESTS_ENABLED=false verify.mjs run
exit 0
ok: true

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: node --test tool.test.mjs
result: pass
commit: 18d3cb572be156b3f22b6d9717268e4c1e62aac4
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with AC1
 ```
TAP version 13
# Subtest: should greet
ok 1 - should greet
  ---
  duration_ms: 4.017386
  type: 'test'
  ...
1..1
# tests 1
# suites 0
# pass 1
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 128.111469
 ```

docs/verify/demo.md, section Tests:
(no such section)

docs/verify/demo.md, section Cases:
(no such section)
--- 3/3 VERIFY_REAL_RUN_ENABLED=maybe (invalid): exit 2 ---
{"ok":false,"errors":["VERIFY_REAL_RUN_ENABLED=maybe is not valid: use true or false"]}
```

## Old
<!-- verify: written by verify.mjs; sha256:015f22c2de09856f -->
env: cloud (local shell)
run: node docs/verify/verify-real-run/scene.mjs old
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /verify\.mjs plan exit 0[^]*result: pass[^]*section Tests: \(no such section\)[^]*verify\.mjs close exit 0[^]*accepted before: true, now: true: [^]*files that changed their answer: none/
profile: ran once: it runs the whole old and new tool on each stored verify file (over 1 minute), and the old code has no such scene to compare with
```
== the version before this branch opens a run, this version goes on with it by the old rules
$ (old version) verify.mjs open
exit 0
ok: true

$ verify.mjs plan
exit 0
ok: true

$ verify.mjs run
exit 0
ok: true

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: node --test tool.test.mjs
result: pass
commit: 18d3cb572be156b3f22b6d9717268e4c1e62aac4
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with AC1
 ```
TAP version 13
# Subtest: should greet
ok 1 - should greet
  ---
  duration_ms: 0.851848
  type: 'test'
  ...
1..1
# tests 1
# suites 0
# pass 1
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 85.540974
 ```

docs/verify/demo.md, section Tests:
(no such section)

$ verify.mjs close
exit 0
ok: true

== dev-workflow reads each verify file of this repo: the answer of the old version and of this one
accepted before: false, now: false: 9 files
accepted before: true, now: true: 38 files
files that changed their answer: none
```

## Cases
<!-- verify: written by verify.mjs; sha256:ce832f52b3f203dc -->
env: cloud (local shell)
run: node docs/verify/verify-real-run/scene.mjs pair && node docs/verify/verify-real-run/scene.mjs cases
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /test-quality \(static, branch[^]*country === 'TH'\\" was never false[^]*country === 'LA'\\" was never true[^]*exit 0/
```
--- 1/3 PTDD_CONDITION_CHECK_ENABLED unset (default true): exit 0 ---
== paired-agent-tdd: tests that never ran one side of a condition
$ tdd.mjs green --group a
exit 0
  not ok: 2 mutant(s) survived: the tests do not pin that code; test-quality: 1 finding(s): fix each one (testQuality.findings)
  test-quality (static, branch, condition, blank): 1 finding(s); branches on changed lines 66.66%, min 0%
    TQ Condition src/sign.mjs:1 "n > 0" was never false; fix: add a test that runs this case and asserts its result
== TDD: conditions that the tests ran only one way; the branch coverage alone is not enough to see it
$ tq.mjs check --base main --stage branch,condition --cover-cmd 'node --test --experimental-test-coverage --test-reporter=lcov --test-reporter-destination={out} ship.test.mjs'
exit 1
ok: false
findings:
  {"check":"Branch","file":"src/ship.mjs","line":3,"message":"block 3 branch 0 on src/ship.mjs:3 never ran (66.66% of the branches on changed lines ran, target 100%)","fix":"add a test that runs this branch and asserts its result"}
  {"check":"Branch","file":"src/ship.mjs","line":3,"message":"block 5 branch 0 on src/ship.mjs:3 never ran (66.66% of the branches on changed lines ran, target 100%)","fix":"add a test that runs this branch and asserts its result"}
  {"check":"Condition","file":"src/ship.mjs","line":3,"message":"
... [cut: the output was 3849 chars; the first and last 1283 are kept] ...
/demo.md, section Cases:
result: fail
commit: 62b4d11479856b1e0dcf169131cb741e7ad044c1
 ```
src/ship.mjs:2 "n > 100" true: AC1
src/ship.mjs:2 "n > 100" false: T1
src/ship.mjs:3 "country === 'TH'" true: no real run and no reason
src/ship.mjs:3 "country === 'TH'" false: T1
src/ship.mjs:3 "country === 'LA'" true: T1
src/ship.mjs:3 "country === 'LA'" false: no real run and no reason
src/ship.mjs:4 "n === -7" true: no real run and no reason
src/ship.mjs:4 "n === -7" false: no real run and no reason
 ```

== two more tries, and a reason for the case that no real run reaches; then a reason for a case that did run
$ verify.mjs run
exit 1
ok: false

docs/verify/demo.md, section Cases:
result: pass
commit: 62b4d11479856b1e0dcf169131cb741e7ad044c1
 ```
src/ship.mjs:2 "n > 100" true: AC1
src/ship.mjs:2 "n > 100" false: T1, T2, T3
src/ship.mjs:3 "country === 'TH'" true: T2
src/ship.mjs:3 "country === 'TH'" false: T1, T3
src/ship.mjs:3 "country === 'LA'" true: T1
src/ship.mjs:3 "country === 'LA'" false: T3
src/ship.mjs:4 "n === -7" true: no real run (the shop never sends the number -7)
src/ship.mjs:4 "n === -7" false: T3
 ```

$ verify.mjs run
exit 1
ok: false
  cases: src/ship.mjs:2 true did run (AC1): remove the entry
  src/ship.mjs:4 "n === -7" true: no real run and no reason
--- 2/3 PTDD_CONDITION_CHECK_ENABLED=false: exit 0 ---
== paired-agent-tdd: tests that never ran one side of a condition
$ tdd.mjs green --group a
exit 0
  test-quality (static, branch, blank): 0 finding(s); branches on changed lines 66.66%, min 0%
== TDD: conditions that the tests ran only one way; the branch coverage alone is not enough to see it
$ tq.mjs check --base main --stage branch,condition --cover-cmd 'node --test --experimental-test-coverage --test-reporter=lcov --test-reporter-destination={out} ship.test.mjs'
exit 1
ok: false
findings:
  {"check":"Branch","file":"src/ship.mjs","line":3,"message":"block 3 branch 0 on src/ship.mjs:3 never ran (66.66% of the branches on changed lines ran, target 100%)","fix":"add a test that runs this branch and asserts its result"}
  {"check":"Branch","file":"src/ship.mjs","line":3,"message":"block 5 branch 0 on src/ship.mjs:3 never ran (66.66% of the branches on changed lines ran, target 100%)","fix":"add a test that runs this branch and asserts its result"}
  {"check":"Condition","file":"src/ship.mjs","line":3,"message":"\"country === 'TH'\" was never false","fix":"add a test that runs this case and asserts its result"}
  {"check":"Condition","file":"src/ship.mjs","line":3,"message":"\"country === 'LA'\" was never true","fix":"add a test that runs this case and asserts it
... [cut: the output was 3594 chars; the first and last 1283 are kept] ...
/demo.md, section Cases:
result: fail
commit: 62b4d11479856b1e0dcf169131cb741e7ad044c1
 ```
src/ship.mjs:2 "n > 100" true: AC1
src/ship.mjs:2 "n > 100" false: T1
src/ship.mjs:3 "country === 'TH'" true: no real run and no reason
src/ship.mjs:3 "country === 'TH'" false: T1
src/ship.mjs:3 "country === 'LA'" true: T1
src/ship.mjs:3 "country === 'LA'" false: no real run and no reason
src/ship.mjs:4 "n === -7" true: no real run and no reason
src/ship.mjs:4 "n === -7" false: no real run and no reason
 ```

== two more tries, and a reason for the case that no real run reaches; then a reason for a case that did run
$ verify.mjs run
exit 1
ok: false

docs/verify/demo.md, section Cases:
result: pass
commit: 62b4d11479856b1e0dcf169131cb741e7ad044c1
 ```
src/ship.mjs:2 "n > 100" true: AC1
src/ship.mjs:2 "n > 100" false: T1, T2, T3
src/ship.mjs:3 "country === 'TH'" true: T2
src/ship.mjs:3 "country === 'TH'" false: T1, T3
src/ship.mjs:3 "country === 'LA'" true: T1
src/ship.mjs:3 "country === 'LA'" false: T3
src/ship.mjs:4 "n === -7" true: no real run (the shop never sends the number -7)
src/ship.mjs:4 "n === -7" false: T3
 ```

$ verify.mjs run
exit 1
ok: false
  cases: src/ship.mjs:2 true did run (AC1): remove the entry
  src/ship.mjs:4 "n === -7" true: no real run and no reason
--- 3/3 PTDD_CONDITION_CHECK_ENABLED=maybe (invalid): exit 2 ---
== paired-agent-tdd: tests that never ran one side of a condition
$ tdd.mjs green --group a
exit 2
tdd: PTDD_CONDITION_CHECK_ENABLED=maybe is not valid: use true or false
```

## RealCases
<!-- verify: written by verify.mjs; sha256:453097c596bfd55f -->
env: cloud (local shell)
run: node skills/verify/verify.mjs claims --base 2c2cfb4 && node docs/verify/verify-real-run/scene.mjs cases
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /"country === 'TH'" true: no real run and no reason[^]*result: fail[^]*"n > 100" true: AC1[^]*"n > 100" false: T1/
```
--- 1/3 VERIFY_CASES_CHECK_ENABLED unset (default true): exit 0 ---
{"ok":true,"base":"2c2cfb4","flags":[{"name":"WORKFLOW_CONDITION_CHECK_ENABLED","file":"README.md"},{"name":"VERIFY_REAL_RUN_ENABLED","file":"README.md"},{"name":"VERIFY_PROFILE_ENABLED","file":"README.md"},{"name":"VERIFY_CASES_CHECK_ENABLED","file":"README.md"},{"name":"VERIFY_BUG_TESTS_ENABLED","file":"README.md"},{"name":"PTDD_CONDITION_CHECK_ENABLED","file":"README.md"},{"name":"VERIFY_PERF_RUNS_MIN","file":"docs/adr/0052-verify-real-run.md"},{"name":"VERIFY_PERF_P_MAX","file":"docs/adr/0052-verify-real-run.md"},{"name":"X_ENABLED","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"VERIFY_RUN_TIMEOUT_MAX","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"DEMO_ENABLED","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"WORKFLOW_MUTATION_CHECK_ENABLED","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"WORKFLOW_BRANCH_COVERAGE_MIN","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"PTDD_BRANCH_COVERAGE_MIN","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"PTDD_TEST_QUALITY_CHECK_ENABLED","file":"rules/README.md"},{"name":"WORKFLOW_TEST_QUALITY_CHECK_ENABLED","file":"rules/README.md"},{"name":"QA_TEST_QUALITY_CHECK_ENABLED","file":"rules/README.md"},{"name":"QA_BRANCH_COVERAGE_MIN","file":"rules/README.md"},{"name":"WORKFL
... [cut: the output was 11220 chars; the first and last 1283 are kept] ...
/demo.md, section Cases:
result: fail
commit: 842b8edfecd2eb25eb395b4b4550de611982787e
 ```
src/ship.mjs:2 "n > 100" true: AC1
src/ship.mjs:2 "n > 100" false: T1
src/ship.mjs:3 "country === 'TH'" true: no real run and no reason
src/ship.mjs:3 "country === 'TH'" false: T1
src/ship.mjs:3 "country === 'LA'" true: T1
src/ship.mjs:3 "country === 'LA'" false: no real run and no reason
src/ship.mjs:4 "n === -7" true: no real run and no reason
src/ship.mjs:4 "n === -7" false: no real run and no reason
 ```

== two more tries, and a reason for the case that no real run reaches; then a reason for a case that did run
$ verify.mjs run
exit 1
ok: false

docs/verify/demo.md, section Cases:
result: pass
commit: 842b8edfecd2eb25eb395b4b4550de611982787e
 ```
src/ship.mjs:2 "n > 100" true: AC1
src/ship.mjs:2 "n > 100" false: T1, T2, T3
src/ship.mjs:3 "country === 'TH'" true: T2
src/ship.mjs:3 "country === 'TH'" false: T1, T3
src/ship.mjs:3 "country === 'LA'" true: T1
src/ship.mjs:3 "country === 'LA'" false: T3
src/ship.mjs:4 "n === -7" true: no real run (the shop never sends the number -7)
src/ship.mjs:4 "n === -7" false: T3
 ```

$ verify.mjs run
exit 1
ok: false
  cases: src/ship.mjs:2 true did run (AC1): remove the entry
  src/ship.mjs:4 "n === -7" true: no real run and no reason
--- 2/3 VERIFY_CASES_CHECK_ENABLED=false: exit 0 ---
{"ok":true,"base":"2c2cfb4","flags":[{"name":"WORKFLOW_CONDITION_CHECK_ENABLED","file":"README.md"},{"name":"VERIFY_REAL_RUN_ENABLED","file":"README.md"},{"name":"VERIFY_PROFILE_ENABLED","file":"README.md"},{"name":"VERIFY_CASES_CHECK_ENABLED","file":"README.md"},{"name":"VERIFY_BUG_TESTS_ENABLED","file":"README.md"},{"name":"PTDD_CONDITION_CHECK_ENABLED","file":"README.md"},{"name":"VERIFY_PERF_RUNS_MIN","file":"docs/adr/0052-verify-real-run.md"},{"name":"VERIFY_PERF_P_MAX","file":"docs/adr/0052-verify-real-run.md"},{"name":"X_ENABLED","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"VERIFY_RUN_TIMEOUT_MAX","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"DEMO_ENABLED","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"WORKFLOW_MUTATION_CHECK_ENABLED","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"WORKFLOW_BRANCH_COVERAGE_MIN","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"PTDD_BRANCH_COVERAGE_MIN","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"PTDD_TEST_QUALITY_CHECK_ENABLED","file":"rules/README.md"},{"name":"WORKFLOW_TEST_QUALITY_CHECK_ENABLED","file":"rules/README.md"},{"name":"QA_TEST_QUALITY_CHECK_ENABLED","file":"rules/README.md"},{"name":"QA_BRANCH_COVERAGE_MIN","file":"rules/README.md"},{"name":"WORKFL
... [cut: the output was 11220 chars; the first and last 1283 are kept] ...
/demo.md, section Cases:
result: fail
commit: 842b8edfecd2eb25eb395b4b4550de611982787e
 ```
src/ship.mjs:2 "n > 100" true: AC1
src/ship.mjs:2 "n > 100" false: T1
src/ship.mjs:3 "country === 'TH'" true: no real run and no reason
src/ship.mjs:3 "country === 'TH'" false: T1
src/ship.mjs:3 "country === 'LA'" true: T1
src/ship.mjs:3 "country === 'LA'" false: no real run and no reason
src/ship.mjs:4 "n === -7" true: no real run and no reason
src/ship.mjs:4 "n === -7" false: no real run and no reason
 ```

== two more tries, and a reason for the case that no real run reaches; then a reason for a case that did run
$ verify.mjs run
exit 1
ok: false

docs/verify/demo.md, section Cases:
result: pass
commit: 842b8edfecd2eb25eb395b4b4550de611982787e
 ```
src/ship.mjs:2 "n > 100" true: AC1
src/ship.mjs:2 "n > 100" false: T1, T2, T3
src/ship.mjs:3 "country === 'TH'" true: T2
src/ship.mjs:3 "country === 'TH'" false: T1, T3
src/ship.mjs:3 "country === 'LA'" true: T1
src/ship.mjs:3 "country === 'LA'" false: T3
src/ship.mjs:4 "n === -7" true: no real run (the shop never sends the number -7)
src/ship.mjs:4 "n === -7" false: T3
 ```

$ verify.mjs run
exit 1
ok: false
  cases: src/ship.mjs:2 true did run (AC1): remove the entry
  src/ship.mjs:4 "n === -7" true: no real run and no reason
--- 3/3 VERIFY_CASES_CHECK_ENABLED=maybe (invalid): exit 2 ---
{"ok":false,"errors":["VERIFY_CASES_CHECK_ENABLED=maybe is not valid: use true or false"]}
```

## Unreached
<!-- verify: written by verify.mjs; sha256:100de5c6f8a31187 -->
env: cloud (local shell)
run: node docs/verify/verify-real-run/scene.mjs cases
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /n === -7\\" was never true[^]*"n === -7" true: no real run \(the shop never sends the number -7\)[^]*true did run \(AC1\): remove the entry/
profile: time 4326 ms; cpu 4832 ms; memory 151 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-real-run/profile-Unreached-base/docs/verify/verify-real-run/scene.mjs')
```
== TDD: conditions that the tests ran only one way; the branch coverage alone is not enough to see it
$ tq.mjs check --base main --stage branch,condition --cover-cmd 'node --test --experimental-test-coverage --test-reporter=lcov --test-reporter-destination={out} ship.test.mjs'
exit 1
ok: false
findings:
  {"check":"Branch","file":"src/ship.mjs","line":3,"message":"block 3 branch 0 on src/ship.mjs:3 never ran (66.66% of the branches on changed lines ran, target 100%)","fix":"add a test that runs this branch and asserts its result"}
  {"check":"Branch","file":"src/ship.mjs","line":3,"message":"block 5 branch 0 on src/ship.mjs:3 never ran (66.66% of the branches on changed lines ran, target 100%)","fix":"add a test that runs this branch and asserts its result"}
  {"check":"Condition","file":"src/ship.mjs","line":3,"message":"\"country === 'TH'\" was never false","fix":"add a test that runs this case and asserts its result"}
  {"check":"Condition","file":"src/ship.mjs","line":3,"message":"\"country === 'LA'\" was never true","fix":"add a test that runs this case and asserts its result"}
  {"check":"Condition","file":"src/ship.mjs","line":3,"message":"\"country === 'LA'\" was never false","fix":"add a test that runs this case and asserts its result"}
  {"check":"Condition","file":"src/ship.mjs","line":4,"message":"\"n === -7\" was never true","fix":"add a test that runs this case and asserts its result"}
  {"check":"Condition","file":"src/ship.mjs","line":4,"message":"\"n === -7\" was never false","fix":"add a test that runs this case and asserts its result"}

$ tq.mjs check --base main --stage branch,condition --cover-cmd 'node --test --experimental-test-coverage --test-reporter=lcov --test-reporter-destination={out} ship.test.mjs'
exit 0
ok: true

== verify: the cases that the real runs reached
$ verify.mjs run
exit 1
  src/ship.mjs:3 "country === 'TH'" true: no real run and no reason
  src/ship.mjs:3 "country === 'LA'" false: no real run and no reason
  src/ship.mjs:4 "n === -7" true: no real run and no reason
  src/ship.mjs:4 "n === -7" false: no real run and no reason

docs/verify/demo.md, section Cases:
result: fail
commit: 59c29947487f0663d4acff647b1a2f23182f12c7
 ```
src/ship.mjs:2 "n > 100" true: AC1
src/ship.mjs:2 "n > 100" false: T1
src/ship.mjs:3 "country === 'TH'" true: no real run and no reason
src/ship.mjs:3 "country === 'TH'" false: T1
src/ship.mjs:3 "country === 'LA'" true: T1
src/ship.mjs:3 "country === 'LA'" false: no real run and no reason
src/ship.mjs:4 "n === -7" true: no real run and no reason
src/ship.mjs:4 "n === -7" false: no real run and no reason
 ```

== two more tries, and a reason for the case that no real run reaches; then a reason for a case that did run
$ verify.mjs run
exit 1
ok: false

docs/verify/demo.md, section Cases:
result: pass
commit: 59c29947487f0663d4acff647b1a2f23182f12c7
 ```
src/ship.mjs:2 "n > 100" true: AC1
src/ship.mjs:2 "n > 100" false: T1, T2, T3
src/ship.mjs:3 "country === 'TH'" true: T2
src/ship.mjs:3 "country === 'TH'" false: T1, T3
src/ship.mjs:3 "country === 'LA'" true: T1
src/ship.mjs:3 "country === 'LA'" false: T3
src/ship.mjs:4 "n === -7" true: no real run (the shop never sends the number -7)
src/ship.mjs:4 "n === -7" false: T3
 ```

$ verify.mjs run
exit 1
ok: false
  cases: src/ship.mjs:2 true did run (AC1): remove the entry
  src/ship.mjs:4 "n === -7" true: no real run and no reason
```

## Langs
<!-- verify: written by verify.mjs; sha256:ecb79d524e07f123 -->
env: cloud (local shell)
run: node docs/verify/verify-real-run/scene.mjs langs
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /ship\.py: single conditions were not counted: give "cover"[^]*ship\.py:2 "branch 0" ran: no real run and no reason[^]*ship\.py:2 "branch 1" ran: docs\/verify\/out\.lcov/
profile: time 2374 ms; cpu 2746 ms; memory 150 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-real-run/profile-Langs-base/docs/verify/verify-real-run/scene.mjs')
```
== a Python file, with no coverage file and then with one
$ verify.mjs run
exit 1
ok: false

docs/verify/demo.md, section Cases:
result: pass
commit: 213cb84548c8fe3765997ca629d3b575f4765258
note: ship.py: single conditions were not counted: give "cover": "<lcov file>" in the plan
 ```
no new condition on the changed lines
 ```

$ verify.mjs run
exit 1
ok: false
  ship.py:2 "branch 0" ran: no real run and no reason

docs/verify/demo.md, section Cases:
result: fail
commit: 213cb84548c8fe3765997ca629d3b575f4765258
note: ship.py: single conditions were not counted; the branch records of docs/verify/out.lcov are used
 ```
ship.py:2 "branch 0" ran: no real run and no reason
ship.py:2 "branch 1" ran: docs/verify/out.lcov
 ```
```

## CaseFlags
<!-- verify: written by verify.mjs; sha256:863a728bb441fb12 -->
env: cloud (local shell)
run: node skills/dev-workflow/workflow.mjs status && node docs/verify/verify-real-run/scene.mjs caseflags
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /WORKFLOW_CONDITION_CHECK_ENABLED=maybe is not valid[^]*"n === 0" was never true[^]*WORKFLOW_CONDITION_CHECK_ENABLED=false workflow\.mjs next exit 0[^]*PTDD_CONDITION_CHECK_ENABLED=maybe is not valid/
```
--- 1/3 WORKFLOW_CONDITION_CHECK_ENABLED unset (default true): exit 0 ---
{"ok":true,"run":"/root/.cache/dev-workflow/skills-d9f431e686d5/verify-real-run","slug":"verify-real-run","step":"verify","index":6,"resumed":false,"needs":["Slower: result fail; use pass, or accepted A<n> with the user's answer","booked env [ci] has no passing item: run at least one DoD item there (env: ci ...)"],"evidence":{"facts":true,"measure":true,"dod":false,"board":true,"choice":"A","adr":true,"pr":"https://github.com/PNNutkung/skills/pull/192","review":true,"verify":false,"verifyWarnings":[],"retro":false}}
== dev-workflow out of the review: tests that never ran one side of a condition, with each value of the flag
$ WORKFLOW_CONDITION_CHECK_ENABLED=maybe workflow.mjs next
exit 2
WORKFLOW_CONDITION_CHECK_ENABLED=maybe is not valid: use true or false

$ WORKFLOW_CONDITION_CHECK_ENABLED=true workflow.mjs next
exit 1
TQ Condition src/sign.mjs:2 "n === 0" was never true; fix: add a test that runs this case and asserts its result
step: review

$ WORKFLOW_CONDITION_CHECK_ENABLED=false workflow.mjs next
exit 0
step: verify

== paired-agent-tdd with a wrong value
$ PTDD_CONDITION_CHECK_ENABLED=maybe tdd.mjs plan
exit 2
tdd: PTDD_CONDITION_CHECK_ENABLED=maybe is not valid: use true or false
--- 2/3 WORKFLOW_CONDITION_CHECK_ENABLED=false: exit 0 ---
{"ok":true,"run":"/root/.cache/dev-workflow/skills-d9f431e686d5/verify-real-run","slug":"verify-real-run","step":"verify","index":6,"resumed":false,"needs":["Slower: result fail; use pass, or accepted A<n> with the user's answer","booked env [ci] has no passing item: run at least one DoD item there (env: ci ...)"],"evidence":{"facts":true,"measure":true,"dod":false,"board":true,"choice":"A","adr":true,"pr":"https://github.com/PNNutkung/skills/pull/192","review":true,"verify":false,"verifyWarnings":[],"retro":false}}
== dev-workflow out of the review: tests that never ran one side of a condition, with each value of the flag
$ WORKFLOW_CONDITION_CHECK_ENABLED=maybe workflow.mjs next
exit 2
WORKFLOW_CONDITION_CHECK_ENABLED=maybe is not valid: use true or false

$ WORKFLOW_CONDITION_CHECK_ENABLED=true workflow.mjs next
exit 1
TQ Condition src/sign.mjs:2 "n === 0" was never true; fix: add a test that runs this case and asserts its result
step: review

$ WORKFLOW_CONDITION_CHECK_ENABLED=false workflow.mjs next
exit 0
step: verify

== paired-agent-tdd with a wrong value
$ PTDD_CONDITION_CHECK_ENABLED=maybe tdd.mjs plan
exit 2
tdd: PTDD_CONDITION_CHECK_ENABLED=maybe is not valid: use true or false
--- 3/3 WORKFLOW_CONDITION_CHECK_ENABLED=maybe (invalid): exit 2 ---
{"ok":false,"errors":["WORKFLOW_CONDITION_CHECK_ENABLED=maybe is not valid: use true or false"]}
```

## BugTests
<!-- verify: written by verify.mjs; sha256:7a72d2d6b99f7dac -->
env: cloud (local shell)
run: node docs/verify/verify-real-run/scene.mjs bug
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /AC1: it failed on [^]*this bug has no unit test: add one that fails on [^]*no integration test[^]*no e2e test[^]*test: unit total\.unit\.test\.mjs[^]*test: integration total\.integration[^]*test: e2e total\.e2e/
shared: one run for BugTests, BugRed, BugLevel
profile: time 8010 ms; cpu 8791 ms; memory 149 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-real-run/profile-BugTests-base/docs/verify/verify-real-run/scene.mjs')
```
== the real run finds a bug
$ verify.mjs run
exit 1
ok: false
failed:
  {"id":"AC1","why":["output does not contain \"total 5\""]}

== fixed, with no list of tests, then with one level missing, then with a test that passes on both sides
$ verify.mjs run
exit 1
ok: false
open:
  AC1: it failed on 20bcff0 before it passed: verify.mjs find --id AC1 --bug "<what was wrong>" or --plan-mistake "<what was wrong in the plan>"

$ verify.mjs find --id AC1 --bug "the total counted the rows and did not add them"
exit 1
ok: false
errors:
  AC1: this bug has no unit test: add one that fails on 20bcff0 and passes now, or without: { "unit": "A<n>" } with the user's answer
  AC1: this bug has no integration test: add one that fails on 20bcff0 and passes now, or without: { "integration": "A<n>" } with the user's answer
  AC1: this bug has no e2e test: add one that fails on 20bcff0 and passes now, or without: { "e2e": "A<n>" } with the user's answer

$ verify.mjs find --id AC1 --bug "the total counted the rows and did not add them"
exit 1
ok: false
errors:
  AC1: this bug has no e2e test: add one that fails on 20bcff0 and passes now, or without: { "e2e": "A<n>" } with the user's answer

$ verify.mjs find --id AC1 --bug "the total counted the rows and did not add them"
exit 1
ok: false
errors:
  AC1: total.integration.test.mjs passes on 20bcff0, where the real run failed: the test does not show the bug

== a UI bug whose e2e test drives no UI
$ verify.mjs find --id AC1 --bug "the total counted the rows and did not add them"
exit 1
ok: false
errors:
  AC1: total.e2e.test.mjs uses no UI test tool: a UI bug needs an e2e test with Playwright or another one ("uiTool": "<name>" in the plan)

== a level that the user agreed to leave out needs the answer
$ verify.mjs find --id AC1 --bug "the total counted the rows and did not add them"
exit 1
ok: false
errors:
  AC1: without.unit A8 is not in answers.md

$ verify.mjs find --id AC1 --bug "the total counted the rows and did not add them"
exit 0
ok: true
open:
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: node sum.mjs
result: pass
commit: 3a0446c4f691720dcf03b50e87e477eb56d1fcd3
expect: exit 0; text "total 5"
profile: time 119 ms; cpu 47 ms; memory 40 MB; 4 runs
before: none (output does not contain "total 5")
failed-before: 20bcff03aa9e2a31e624e15344e6f91382de7728 output does not contain "total 5"
bug: the total counted the rows and did not add them
test: unit none (A7)
test: integration total.integration.test.mjs "should print the sum" fails on 20bcff0, passes now
test: e2e total.e2e.test.mjs "should show the sum when a user runs it" fails on 20bcff0, passes now
 ```
total 5
 ```

== three tests that fail on the old code and pass now
$ verify.mjs find --id AC1 --bug "the total counted the rows and did not add them"
exit 0
ok: true
open:
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: node sum.mjs
result: pass
commit: 3a0446c4f691720dcf03b50e87e477eb56d1fcd3
expect: exit 0; text "total 5"
profile: time 119 ms; cpu 47 ms; memory 40 MB; 4 runs
before: none (output does not contain "total 5")
failed-before: 20bcff03aa9e2a31e624e15344e6f91382de7728 output does not contain "total 5"
bug: the total counted the rows and did not add them
test: unit total.unit.test.mjs "should add the rows" fails on 20bcff0, passes now
test: integration total.integration.test.mjs "should print the sum" fails on 20bcff0, passes now
test: e2e total.e2e.test.mjs "should show the sum when a user runs it" fails on 20bcff0, passes now
 ```
total 5
 ```

== the check turned off
$ VERIFY_BUG_TESTS_ENABLED=false verify.mjs status
exit 1
ok: false
```

## BugUi
<!-- verify: written by verify.mjs; sha256:740ce32b57a8b8e8 -->
env: cloud (local shell)
run: node docs/verify/verify-real-run/scene.mjs hardbugs
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /uses no UI test tool: a UI bug needs an e2e test with Playwright or another one[^]*exit 0[^]*ok: true/
profile: time 6615 ms; cpu 7078 ms; memory 148 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-real-run/profile-BugUi-base/docs/verify/verify-real-run/scene.mjs')
```
== lists of tests with a mistake: what a person reads
testCmd node --test {file}, where phone, unit {"file":"unit.test.mjs","name":"should add the rows"}
$ verify.mjs find --id AC1 --bug "the total counted the rows"
exit 1
ok: false
  AC1: bugs needs where: "ui" or "backend"

testCmd node --test {file}, where backend, unit {"file":"unit.test.mjs","name":""}
$ verify.mjs find --id AC1 --bug "the total counted the rows"
exit 1
ok: false
  AC1: this bug has no unit test: add one that fails on 5a061d3 and passes now, or without: { "unit": "A<n>" } with the user's answer

testCmd node --test {file}, where backend, unit {"file":"none.test.mjs","name":"should add"}
$ verify.mjs find --id AC1 --bug "the total counted the rows"
exit 1
ok: false
  AC1: none.test.mjs is not there

testCmd node --test {file}, where backend, unit {"file":"old.test.mjs","name":"should add"}
$ verify.mjs find --id AC1 --bug "the total counted the rows"
exit 1
ok: false
  AC1: old.test.mjs is not added or changed on this branch: the unit test of a bug is new

testCmd node --test {file}, where backend, unit {"file":"unit.test.mjs","name":"should fly"}
$ verify.mjs find --id AC1 --bug "the total counted the rows"
exit 1
ok: false
  AC1: unit.test.mjs has no test named "should fly"

testCmd node --test, where backend, unit {"file":"unit.test.mjs","name":"should add the rows"}
$ verify.mjs find --id AC1 --bug "the total counted the rows"
exit 1
ok: false
  AC1: unit.test.mjs needs a command: "testCmd": "<command with {file}>" in the plan, or cmd in the test
  AC1: int.test.mjs needs a command: "testCmd": "<command with {file}>" in the plan, or cmd in the test
  AC1: e2e.test.mjs needs a command: "testCmd": "<command with {file}>" in the plan, or cmd in the test

testCmd undefined, where backend, unit {"file":"unit.test.mjs","name":"should add the rows"}
$ verify.mjs find --id AC1 --bug "the total counted the rows"
exit 1
ok: false
  AC1: unit.test.mjs needs a command: "testCmd": "<command with {file}>" in the plan, or cmd in the test
  AC1: int.test.mjs needs a command: "testCmd": "<command with {file}>" in the plan, or cmd in the test
  AC1: e2e.test.mjs needs a command: "testCmd": "<command with {file}>" in the plan, or cmd in the test

testCmd node --test {file}, where backend, unit {"file":"red.test.mjs","name":"should stay red"}
$ verify.mjs find --id AC1 --bug "the total counted the rows"
exit 1
ok: false
  AC1: red.test.mjs does not pass now: error: |-

testCmd node --test {file}, where backend, unit {"file":"total.check.mjs","name":"should be quiet","cmd":"bash quiet.sh {file}"}
$ verify.mjs find --id AC1 --bug "the total counted the rows"
exit 1
ok: false
  AC1: total.check.mjs fails on 5a061d3 before it gets to "should be quiet": bash: quiet.sh: No such file or directory

testCmd node --test {file}, where ui, unit {"file":"unit.test.mjs","name":"should add the rows"}
$ verify.mjs find --id AC1 --bug "the total counted the rows"
exit 1
ok: false
  AC1: unit.test.mjs uses no UI test tool: a UI bug needs an e2e test with Playwright or another one ("uiTool": "<name>" in the plan)

testCmd node --test {file}, where ui, unit {"file":"unit.test.mjs","name":"should add the rows"}
$ verify.mjs find --id AC1 --bug "the total counted the rows"
exit 0
ok: true

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: node sum.mjs
result: pass
commit: d775155c206745d0a5404ed8995039b0991904a3
expect: exit 0; text "total 5"
profile: time 76 ms; cpu 46 ms; memory 38 MB; 4 runs
before: none (output does not contain "total 5")
failed-before: 5a061d3cdb6e89b2f837797b92543fca4114b81d output does not contain "total 5"
bug: the total counted the rows
test: unit unit.test.mjs "should add the rows" fails on 5a061d3, passes now
test: integration int.test.mjs "should print the sum" fails on 5a061d3, passes now
test: e2e e2e.test.mjs "should show the sum on the page" fails on 5a061d3, passes now
 ```
total 5
 ```

$ verify.mjs find --id T1 --use-case "a help command" --issue https://example.com/nothing
exit 1
ok: false
errors:
  T1: --issue https://example.com/nothing is not the address of a GitHub or GitLab issue

$ VERIFY_REAL_RUN_ENABLED=false VERIFY_BUG_TESTS_ENABLED=false verify.mjs find --id T1 --none
exit 1
ok: false
errors:
  find is for a run with VERIFY_REAL_RUN_ENABLED or VERIFY_BUG_TESTS_ENABLED on, opened by this version: close and open the run again
```

## BugRed
<!-- verify: written by verify.mjs; sha256:e7028aaf7557b851 -->
env: cloud (local shell)
run: node docs/verify/verify-real-run/scene.mjs bug
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /total\.integration\.test\.mjs passes on [^]*, where the real run failed: the test does not show the bug[^]*passes now/
shared: one run for BugTests, BugRed, BugLevel
profile: time 8391 ms; cpu 9174 ms; memory 150 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-real-run/profile-BugRed-base/docs/verify/verify-real-run/scene.mjs')
```
== the real run finds a bug
$ verify.mjs run
exit 1
ok: false
failed:
  {"id":"AC1","why":["output does not contain \"total 5\""]}

== fixed, with no list of tests, then with one level missing, then with a test that passes on both sides
$ verify.mjs run
exit 1
ok: false
open:
  AC1: it failed on 20bcff0 before it passed: verify.mjs find --id AC1 --bug "<what was wrong>" or --plan-mistake "<what was wrong in the plan>"

$ verify.mjs find --id AC1 --bug "the total counted the rows and did not add them"
exit 1
ok: false
errors:
  AC1: this bug has no unit test: add one that fails on 20bcff0 and passes now, or without: { "unit": "A<n>" } with the user's answer
  AC1: this bug has no integration test: add one that fails on 20bcff0 and passes now, or without: { "integration": "A<n>" } with the user's answer
  AC1: this bug has no e2e test: add one that fails on 20bcff0 and passes now, or without: { "e2e": "A<n>" } with the user's answer

$ verify.mjs find --id AC1 --bug "the total counted the rows and did not add them"
exit 1
ok: false
errors:
  AC1: this bug has no e2e test: add one that fails on 20bcff0 and passes now, or without: { "e2e": "A<n>" } with the user's answer

$ verify.mjs find --id AC1 --bug "the total counted the rows and did not add them"
exit 1
ok: false
errors:
  AC1: total.integration.test.mjs passes on 20bcff0, where the real run failed: the test does not show the bug

== a UI bug whose e2e test drives no UI
$ verify.mjs find --id AC1 --bug "the total counted the rows and did not add them"
exit 1
ok: false
errors:
  AC1: total.e2e.test.mjs uses no UI test tool: a UI bug needs an e2e test with Playwright or another one ("uiTool": "<name>" in the plan)

== a level that the user agreed to leave out needs the answer
$ verify.mjs find --id AC1 --bug "the total counted the rows and did not add them"
exit 1
ok: false
errors:
  AC1: without.unit A8 is not in answers.md

$ verify.mjs find --id AC1 --bug "the total counted the rows and did not add them"
exit 0
ok: true
open:
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: node sum.mjs
result: pass
commit: 3a0446c4f691720dcf03b50e87e477eb56d1fcd3
expect: exit 0; text "total 5"
profile: time 119 ms; cpu 47 ms; memory 40 MB; 4 runs
before: none (output does not contain "total 5")
failed-before: 20bcff03aa9e2a31e624e15344e6f91382de7728 output does not contain "total 5"
bug: the total counted the rows and did not add them
test: unit none (A7)
test: integration total.integration.test.mjs "should print the sum" fails on 20bcff0, passes now
test: e2e total.e2e.test.mjs "should show the sum when a user runs it" fails on 20bcff0, passes now
 ```
total 5
 ```

== three tests that fail on the old code and pass now
$ verify.mjs find --id AC1 --bug "the total counted the rows and did not add them"
exit 0
ok: true
open:
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: node sum.mjs
result: pass
commit: 3a0446c4f691720dcf03b50e87e477eb56d1fcd3
expect: exit 0; text "total 5"
profile: time 119 ms; cpu 47 ms; memory 40 MB; 4 runs
before: none (output does not contain "total 5")
failed-before: 20bcff03aa9e2a31e624e15344e6f91382de7728 output does not contain "total 5"
bug: the total counted the rows and did not add them
test: unit total.unit.test.mjs "should add the rows" fails on 20bcff0, passes now
test: integration total.integration.test.mjs "should print the sum" fails on 20bcff0, passes now
test: e2e total.e2e.test.mjs "should show the sum when a user runs it" fails on 20bcff0, passes now
 ```
total 5
 ```

== the check turned off
$ VERIFY_BUG_TESTS_ENABLED=false verify.mjs status
exit 1
ok: false
```

## BugIssue
<!-- verify: written by verify.mjs; sha256:98cbcb533f8dfcd6 -->
env: cloud (local shell)
run: node docs/verify/verify-real-run/scene.mjs tries
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /T1: the issue names no unit, no integration, no e2e test: add this section[^]*## Test cases[^]*issues\/8 exit 0/
shared: one run for Finds, BugIssue
profile: time 2238 ms; cpu 2245 ms; memory 146 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-real-run/profile-BugIssue-base/docs/verify/verify-real-run/scene.mjs')
```
== three tries with no verdict yet
$ verify.mjs run
exit 1
ok: false
open:
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

docs/verify/demo.md, section Try:T1
env: local shell
run: node tool.mjs nope
result: waiting
commit: 4eec6af481ef29ff467ed9672ab0eee011ec6c80
kind: wrong
want: a message that names the command
exit: 2
 ```
unknown command: nope
 ```

docs/verify/demo.md, section Try:T3
env: local shell
run: node tool.mjs greet & wait $!
result: waiting
commit: 4eec6af481ef29ff467ed9672ab0eee011ec6c80
kind: stop
want: the run is complete
exit: 0
 ```
hello world
 ```

== a bug with no issue, an issue with no test cases, then a good one
$ verify.mjs find --id T1 --bug "the message does not name the commands that exist"
exit 1
ok: false
errors:
  T1: the bug has no issue: give --issue <url>

$ verify.mjs find --id T1 --bug "the message does not name the commands that exist" --issue https://github.com/o/r/issues/7
exit 1
ok: false
errors:
  T1: the issue names no unit, no integration, no e2e test: add this section to it and fill it in
## Test cases

- unit: <should ... when ...>
- integration: <should ... when ...>
- e2e: <should ... when ...>


$ verify.mjs find --id T1 --bug "the message does not name the commands that exist" --issue https://github.com/o/r/issues/8
exit 0
ok: true
open:
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

$ verify.mjs find --id T2 --use-case "a help command" --issue https://github.com/o/r/issues/9
exit 0
ok: true
open:
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

$ verify.mjs status
exit 1
ok: false
errors:
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

$ verify.mjs find --id T3 --none
exit 0
ok: true

$ verify.mjs status
exit 0
ok: true

docs/verify/demo.md, section Try:T1
env: local shell
run: node tool.mjs nope
result: bug
found: the message does not name the commands that exist
issue: https://github.com/o/r/issues/8
commit: 4eec6af481ef29ff467ed9672ab0eee011ec6c80
kind: wrong
want: a message that names the command
exit: 2
 ```
unknown command: nope
 ```

docs/verify/demo.md, section Try:T2
env: local shell
run: node tool.mjs greet && node tool.mjs greet
result: use case
found: a help command
issue: https://github.com/o/r/issues/9
commit: 4eec6af481ef29ff467ed9672ab0eee011ec6c80
kind: twice
want: the second run is the same
exit: 0
 ```
hello world
hello world
 ```

== a verdict for a try that is not there
$ verify.mjs find --id T9 --none
exit 2
ok: false
errors:
  find needs --id T<n> with --none, --bug TEXT or --use-case TEXT (and --issue URL), or --id <item> with --bug TEXT or --plan-mistake TEXT
```

## BugLevel
<!-- verify: written by verify.mjs; sha256:a6b1f9bb36999a5b -->
env: cloud (local shell)
run: node docs/verify/verify-real-run/scene.mjs bug
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /AC1: without\.unit A8 is not in answers\.md[^]*test: unit none \(A7\)/
shared: one run for BugTests, BugRed, BugLevel
profile: time 8868 ms; cpu 9647 ms; memory 150 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-real-run/profile-BugLevel-base/docs/verify/verify-real-run/scene.mjs')
```
== the real run finds a bug
$ verify.mjs run
exit 1
ok: false
failed:
  {"id":"AC1","why":["output does not contain \"total 5\""]}

== fixed, with no list of tests, then with one level missing, then with a test that passes on both sides
$ verify.mjs run
exit 1
ok: false
open:
  AC1: it failed on 20bcff0 before it passed: verify.mjs find --id AC1 --bug "<what was wrong>" or --plan-mistake "<what was wrong in the plan>"

$ verify.mjs find --id AC1 --bug "the total counted the rows and did not add them"
exit 1
ok: false
errors:
  AC1: this bug has no unit test: add one that fails on 20bcff0 and passes now, or without: { "unit": "A<n>" } with the user's answer
  AC1: this bug has no integration test: add one that fails on 20bcff0 and passes now, or without: { "integration": "A<n>" } with the user's answer
  AC1: this bug has no e2e test: add one that fails on 20bcff0 and passes now, or without: { "e2e": "A<n>" } with the user's answer

$ verify.mjs find --id AC1 --bug "the total counted the rows and did not add them"
exit 1
ok: false
errors:
  AC1: this bug has no e2e test: add one that fails on 20bcff0 and passes now, or without: { "e2e": "A<n>" } with the user's answer

$ verify.mjs find --id AC1 --bug "the total counted the rows and did not add them"
exit 1
ok: false
errors:
  AC1: total.integration.test.mjs passes on 20bcff0, where the real run failed: the test does not show the bug

== a UI bug whose e2e test drives no UI
$ verify.mjs find --id AC1 --bug "the total counted the rows and did not add them"
exit 1
ok: false
errors:
  AC1: total.e2e.test.mjs uses no UI test tool: a UI bug needs an e2e test with Playwright or another one ("uiTool": "<name>" in the plan)

== a level that the user agreed to leave out needs the answer
$ verify.mjs find --id AC1 --bug "the total counted the rows and did not add them"
exit 1
ok: false
errors:
  AC1: without.unit A8 is not in answers.md

$ verify.mjs find --id AC1 --bug "the total counted the rows and did not add them"
exit 0
ok: true
open:
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: node sum.mjs
result: pass
commit: 3a0446c4f691720dcf03b50e87e477eb56d1fcd3
expect: exit 0; text "total 5"
profile: time 119 ms; cpu 47 ms; memory 40 MB; 4 runs
before: none (output does not contain "total 5")
failed-before: 20bcff03aa9e2a31e624e15344e6f91382de7728 output does not contain "total 5"
bug: the total counted the rows and did not add them
test: unit none (A7)
test: integration total.integration.test.mjs "should print the sum" fails on 20bcff0, passes now
test: e2e total.e2e.test.mjs "should show the sum when a user runs it" fails on 20bcff0, passes now
 ```
total 5
 ```

== three tests that fail on the old code and pass now
$ verify.mjs find --id AC1 --bug "the total counted the rows and did not add them"
exit 0
ok: true
open:
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: node sum.mjs
result: pass
commit: 3a0446c4f691720dcf03b50e87e477eb56d1fcd3
expect: exit 0; text "total 5"
profile: time 119 ms; cpu 47 ms; memory 40 MB; 4 runs
before: none (output does not contain "total 5")
failed-before: 20bcff03aa9e2a31e624e15344e6f91382de7728 output does not contain "total 5"
bug: the total counted the rows and did not add them
test: unit total.unit.test.mjs "should add the rows" fails on 20bcff0, passes now
test: integration total.integration.test.mjs "should print the sum" fails on 20bcff0, passes now
test: e2e total.e2e.test.mjs "should show the sum when a user runs it" fails on 20bcff0, passes now
 ```
total 5
 ```

== the check turned off
$ VERIFY_BUG_TESTS_ENABLED=false verify.mjs status
exit 1
ok: false
```

## BugFlag
<!-- verify: written by verify.mjs; sha256:f52c30eef10bac0e -->
env: cloud (local shell)
run: node skills/verify/verify.mjs claims --base 2c2cfb4 && node docs/verify/verify-real-run/scene.mjs bug && node docs/verify/verify-real-run/scene.mjs flags
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /VERIFY_BUG_TESTS_ENABLED=false verify\.mjs status[^]*VERIFY_BUG_TESTS_ENABLED=maybe is not valid: use true or false/
```
--- 1/3 VERIFY_BUG_TESTS_ENABLED unset (default true): exit 0 ---
{"ok":true,"base":"2c2cfb4","flags":[{"name":"WORKFLOW_CONDITION_CHECK_ENABLED","file":"README.md"},{"name":"VERIFY_REAL_RUN_ENABLED","file":"README.md"},{"name":"VERIFY_PROFILE_ENABLED","file":"README.md"},{"name":"VERIFY_CASES_CHECK_ENABLED","file":"README.md"},{"name":"VERIFY_BUG_TESTS_ENABLED","file":"README.md"},{"name":"PTDD_CONDITION_CHECK_ENABLED","file":"README.md"},{"name":"VERIFY_PERF_RUNS_MIN","file":"docs/adr/0052-verify-real-run.md"},{"name":"VERIFY_PERF_P_MAX","file":"docs/adr/0052-verify-real-run.md"},{"name":"X_ENABLED","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"VERIFY_RUN_TIMEOUT_MAX","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"DEMO_ENABLED","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"WORKFLOW_MUTATION_CHECK_ENABLED","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"WORKFLOW_BRANCH_COVERAGE_MIN","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"PTDD_BRANCH_COVERAGE_MIN","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"PTDD_TEST_QUALITY_CHECK_ENABLED","file":"rules/README.md"},{"name":"WORKFLOW_TEST_QUALITY_CHECK_ENABLED","file":"rules/README.md"},{"name":"QA_TEST_QUALITY_CHECK_ENABLED","file":"rules/README.md"},{"name":"QA_BRANCH_COVERAGE_MIN","file":"rules/README.md"},{"name":"WORKFL
... [cut: the output was 13447 chars; the first and last 1283 are kept] ...
LED=maybe is not valid: use true or false

$ VERIFY_CASES_CHECK_ENABLED=maybe verify.mjs status
exit 2
ok: false
errors:
  VERIFY_CASES_CHECK_ENABLED=maybe is not valid: use true or false

$ VERIFY_BUG_TESTS_ENABLED=maybe verify.mjs status
exit 2
ok: false
errors:
  VERIFY_BUG_TESTS_ENABLED=maybe is not valid: use true or false

== all four off: a test run is a proof, as before
$ VERIFY_REAL_RUN_ENABLED=false VERIFY_PROFILE_ENABLED=false VERIFY_CASES_CHECK_ENABLED=false VERIFY_BUG_TESTS_ENABLED=false verify.mjs plan
exit 0
ok: true

$ VERIFY_REAL_RUN_ENABLED=false VERIFY_PROFILE_ENABLED=false VERIFY_CASES_CHECK_ENABLED=false VERIFY_BUG_TESTS_ENABLED=false verify.mjs run
exit 0
ok: true

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: node --test tool.test.mjs
result: pass
commit: 4435ad6dfb5af2a840b03277766357b5bc1843bd
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with AC1
 ```
TAP version 13
# Subtest: should greet
ok 1 - should greet
  ---
  duration_ms: 0.702438
  type: 'test'
  ...
1..1
# tests 1
# suites 0
# pass 1
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 87.99594
 ```

docs/verify/demo.md, section Tests:
(no such section)

docs/verify/demo.md, section Cases:
(no such section)
--- 2/3 VERIFY_BUG_TESTS_ENABLED=false: exit 0 ---
{"ok":true,"base":"2c2cfb4","flags":[{"name":"WORKFLOW_CONDITION_CHECK_ENABLED","file":"README.md"},{"name":"VERIFY_REAL_RUN_ENABLED","file":"README.md"},{"name":"VERIFY_PROFILE_ENABLED","file":"README.md"},{"name":"VERIFY_CASES_CHECK_ENABLED","file":"README.md"},{"name":"VERIFY_BUG_TESTS_ENABLED","file":"README.md"},{"name":"PTDD_CONDITION_CHECK_ENABLED","file":"README.md"},{"name":"VERIFY_PERF_RUNS_MIN","file":"docs/adr/0052-verify-real-run.md"},{"name":"VERIFY_PERF_P_MAX","file":"docs/adr/0052-verify-real-run.md"},{"name":"X_ENABLED","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"VERIFY_RUN_TIMEOUT_MAX","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"DEMO_ENABLED","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"WORKFLOW_MUTATION_CHECK_ENABLED","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"WORKFLOW_BRANCH_COVERAGE_MIN","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"PTDD_BRANCH_COVERAGE_MIN","file":"docs/verify/verify-real-run/scene.mjs"},{"name":"PTDD_TEST_QUALITY_CHECK_ENABLED","file":"rules/README.md"},{"name":"WORKFLOW_TEST_QUALITY_CHECK_ENABLED","file":"rules/README.md"},{"name":"QA_TEST_QUALITY_CHECK_ENABLED","file":"rules/README.md"},{"name":"QA_BRANCH_COVERAGE_MIN","file":"rules/README.md"},{"name":"WORKFL
... [cut: the output was 13448 chars; the first and last 1283 are kept] ...
ED=maybe is not valid: use true or false

$ VERIFY_CASES_CHECK_ENABLED=maybe verify.mjs status
exit 2
ok: false
errors:
  VERIFY_CASES_CHECK_ENABLED=maybe is not valid: use true or false

$ VERIFY_BUG_TESTS_ENABLED=maybe verify.mjs status
exit 2
ok: false
errors:
  VERIFY_BUG_TESTS_ENABLED=maybe is not valid: use true or false

== all four off: a test run is a proof, as before
$ VERIFY_REAL_RUN_ENABLED=false VERIFY_PROFILE_ENABLED=false VERIFY_CASES_CHECK_ENABLED=false VERIFY_BUG_TESTS_ENABLED=false verify.mjs plan
exit 0
ok: true

$ VERIFY_REAL_RUN_ENABLED=false VERIFY_PROFILE_ENABLED=false VERIFY_CASES_CHECK_ENABLED=false VERIFY_BUG_TESTS_ENABLED=false verify.mjs run
exit 0
ok: true

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: node --test tool.test.mjs
result: pass
commit: 4435ad6dfb5af2a840b03277766357b5bc1843bd
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with AC1
 ```
TAP version 13
# Subtest: should greet
ok 1 - should greet
  ---
  duration_ms: 0.792758
  type: 'test'
  ...
1..1
# tests 1
# suites 0
# pass 1
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 97.120927
 ```

docs/verify/demo.md, section Tests:
(no such section)

docs/verify/demo.md, section Cases:
(no such section)
--- 3/3 VERIFY_BUG_TESTS_ENABLED=maybe (invalid): exit 2 ---
{"ok":false,"errors":["VERIFY_BUG_TESTS_ENABLED=maybe is not valid: use true or false"]}
```

## Docs
<!-- verify: written by verify.mjs; sha256:e28860720296e45e -->
env: cloud (local shell)
run: node docs/verify/verify-real-run/scene.mjs docs && node rules/checks/skill-size.mjs
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
expect: exit 0; regex /words that no document has: 0[^]*"ok":true/
profile: time 130 ms; cpu 132 ms; memory 58 MB; 5 runs
before: none (Error: Cannot find module '/root/.cache/verify/skills-d9f431e686d5/verify-real-run/profile-Docs-base/docs/verify/verify-real-run/scene.mjs')
```
== skills/verify/SKILL.md
"inside": line 52: {"id": "AC4", "env": "ci", "ci": "test (node 24)", "inside": "random input into a parser; no user types it"},
"next": line 48: {"id": "AC2", "env": "cloud", "run": "node cli.mjs export --to /nope", "exit": 1, "expect": "cannot write /nope", "next": "choose a folder t
"alone": line 47: {"id": "AC1", "env": "cloud", "run": "node cli.mjs export", "expect": "/^wrote \\d+ rows$/m", "flag": {"name": "EXPORT_CSV_ENABLED", "defaul
"users": line 51: "users": {"check": "node count.mjs --is $VERIFY_USERS", "alive": "curl -fsS localhost:4010/health", "reset": "rm -f data.json"}},
"tries": line 55: "tries": [
"cases": line 100: **Cases.** `## Cases:` lists each condition on a changed line, true and false, with the run that reached it. For one that no run reached: ad
`bugs`: line 98: **Verdicts** ([reference](./reference.md#finds-and-bugs)). Read the output of each try as a user, then give `node "$SK/verify.mjs" find --id
find --id: line 98: **Verdicts** ([reference](./reference.md#finds-and-bugs)). Read the output of each try as a user, then give `node "$SK/verify.mjs" find --id
## Cases:: line 80: `node "$SK/verify.mjs" run [--only AC1,AC2]` checks the plan again, runs every local entry with `bash -c` in the repo root (in parallel; ite
## Tests:: line 80: `node "$SK/verify.mjs" run [--only AC1,AC2]` checks the plan again, runs every local entry with `bash -c` in the repo root (in parallel; ite
== skills/verify/reference.md
**`service`**: line 83: - **`service`**: `run` starts a server in its own process group, `ready` is tried until it exits 0 (at most 30 s). It must fail before the s
**`profile`**: line 81: - **`profile`**: `{"before": "<command>"}` when the old code has another form of it (it runs in the old tree); `{"prepare": "<command>"}` ru
"once": line 81: - **`profile`**: `{"before": "<command>"}` when the old code has another form of it (it runs in the old tree); `{"prepare": "<command>"}` ru
**`accept`**: line 84: - **`accept`**: `{"slower": "A7", "users": "A8"}`: the user's answers. The numbers stay in the section.
notCounted: line 74: - **`## Tests:`** lists each CI job of HEAD; `status` reads them again after a new commit. A job is fine when it is success, neutral or skip
uiTool: line 111: - Each test is added or changed on the branch, fails in a worktree of the commit that failed (and prints its name there), and passes now. `w
"without": line 112: - `"without": {"unit": "A9"}`: the user agreed to leave a level out.
"cover": line 93: - Other languages: `"cover": "out.lcov"` in the plan names an lcov file with branch records; single conditions are not counted, and the sect
cannot be told: line 90: - `cannot be told`: the counts do not show it, for example if a loop was ever skipped or a default value was needed. It does not block.
== skills/test-quality/SKILL.md
condition: line 3: description: "Checks that added or edited tests check behavior: finds tautologies (an assert on a test-local constant or literal), an import
== skills/dev-workflow/gates.md
WORKFLOW_CONDITION_CHECK_ENABLED: line 17: **Test quality** (ADR 0028). `next` runs the sibling [test-quality](../test-quality/SKILL.md) skill (`TEST_QUALITY_DIR` overrides; a missing
== skills/paired-agent-tdd/SKILL.md
PTDD_CONDITION_CHECK_ENABLED: line 70: **Test-quality gate** (ADR 0028, read by every gate): `PTDD_TEST_QUALITY_CHECK_ENABLED` (default `true`; `plan` then needs `plan.cover`) run
== README.md
VERIFY_REAL_RUN_ENABLED: line 146: | `VERIFY_REAL_RUN_ENABLED` | `true` \| `false` | `true` | verify (ADR 0052): the proof of an item is a real run, not a test run; `ci` needs
VERIFY_PROFILE_ENABLED: line 147: | `VERIFY_PROFILE_ENABLED` | `true` \| `false` | `true` | verify (ADR 0052): time, CPU and memory of each real run against the old code, and
VERIFY_CASES_CHECK_ENABLED: line 148: | `VERIFY_CASES_CHECK_ENABLED` | `true` \| `false` | `true` | verify (ADR 0052): the `Cases` section says which real run reached each new co
VERIFY_BUG_TESTS_ENABLED: line 149: | `VERIFY_BUG_TESTS_ENABLED` | `true` \| `false` | `true` | verify (ADR 0052): a bug that a real run found needs a unit, an integration and
WORKFLOW_CONDITION_CHECK_ENABLED: line 132: | `WORKFLOW_CONDITION_CHECK_ENABLED` | `true` \| `false` | `true` | the test-quality check of dev-workflow (ADR 0052): each condition on a c
PTDD_CONDITION_CHECK_ENABLED: line 178: | `PTDD_CONDITION_CHECK_ENABLED` | `true` \| `false` | `true` | the test-quality check of the GREEN gate (ADR 0052): each condition on a cha
== docs/wiki/verify.md
verify-real-runs.md: line 26: - Real runs, tries, users, cases, bug tests: [verify-real-runs](verify-real-runs.md).
== docs/wiki/verify-real-runs.md
`tries`: line 14: - The plan needs 3 `tries` outside the DoD, a `profile` of each flow, and `users` (1, 5 and 20 at once) or a reason why nothing is shared ([
`profile`: line 14: - The plan needs 3 `tries` outside the DoD, a `profile` of each flow, and `users` (1, 5 and 20 at once) or a reason why nothing is shared ([
`users`: line 14: - The plan needs 3 `tries` outside the DoD, a `profile` of each flow, and `users` (1, 5 and 20 at once) or a reason why nothing is shared ([
## Cases:: line 16: - `## Cases:` lists each new condition with how often it was true and false in the real runs. `close` waits for a missing one ([cases.mjs](.
3 levels: line 15: - `find` files what a real run found: an issue with the test cases to add. A bug that is fixed here needs a test at 3 levels, and a UI bug n
stage `condition`: line 17: - The stage `condition` of test-quality asks the same of the tests, in dev-workflow and paired-agent-tdd (JS/TS only) ([conditions.mjs](../.
words that no document has: 0
skills/definition-of-done/SKILL.md has 12 bytes of room under its 16000 cap: move the next long text into a reference file linked from SKILL.md
skills/dev-workflow/SKILL.md has 10 bytes of room under its 16000 cap: move the next long text into a reference file linked from SKILL.md
skills/paired-agent-tdd/SKILL.md has 698 bytes of room under its 14000 cap: move the next long text into plan-json.md or probes.md
skills/zero-trust-review/SKILL.md has 1052 bytes of room under its 16000 cap: move the next long text into report.md or checklist.md
{"ok":true,"errors":[],"warnings":["skills/definition-of-done/SKILL.md has 12 bytes of room under its 16000 cap: move the next long text into a reference file linked from SKILL.md","skills/dev-workflow/SKILL.md has 10 bytes of room under its 16000 cap: move the next long text into a reference file linked from SKILL.md","skills/paired-agent-tdd/SKILL.md has 698 bytes of room under its 14000 cap: move the next long text into plan-json.md or probes.md","skills/zero-trust-review/SKILL.md has 1052 bytes of room under its 16000 cap: move the next long text into report.md or checklist.md"],"checked":["ai-code-delivery","branch-summary","definition-of-done","dev-workflow","gather-facts","mutation","paired-agent-tdd","qa-sweep","retro","review-page","test-quality","ticket-writer","verify","wiki","work-summary-deck","zero-trust-review"]}
```

## Try:T1
<!-- verify: written by verify.mjs; sha256:c58bb532b1462702 -->
env: local shell
run: node docs/verify/verify-real-run/scene.mjs sloppy
result: use case
found: an item with users and alone gets a message that reads as if both are missing
issue: https://github.com/PNNutkung/skills/issues/198
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
kind: wrong
want: each mistake in a plan gets one message that names the field
exit: 0
```
== plans with a mistake in one field: what a person reads
AC1 with {"alone":"me"}
$ verify.mjs plan
exit 1
  AC1: say who uses it: users: { check } when people share a file, a database or a server, or alone: "<why one person at a time>"

AC1 with {"users":{"check":"true"}}
$ verify.mjs plan
exit 1
  AC1: say who uses it: users: { check } when people share a file, a database or a server, or alone: "<why one person at a time>"

AC1 with {"users":{"check":""}}
$ verify.mjs plan
exit 1
  AC1: users.check is missing: a command that shows that the data is right after the runs

AC1 with {"users":{"check":"true","levels":5}}
$ verify.mjs plan
exit 1
  AC1: users.levels must be rising whole numbers from 1 to 200

AC1 with {"users":{"check":"true","levels":[]}}
$ verify.mjs plan
exit 1
  AC1: users.levels must be rising whole numbers from 1 to 200

AC1 with {"users":{"check":"true","levels":[1.5]}}
$ verify.mjs plan
exit 1
  AC1: users.levels must be rising whole numbers from 1 to 200

AC1 with {"users":{"check":"true","levels":[0]}}
$ verify.mjs plan
exit 1
  AC1: users.levels must be rising whole numbers from 1 to 200

AC1 with {"users":{"check":"true","levels":[500]}}
$ verify.mjs plan
exit 1
  AC1: users.levels must be rising whole numbers from 1 to 200

AC1 with {"users":{"check":"true","levels":[5,1]}}
$ verify.mjs plan
exit 1
  AC1: users.levels must be rising whole numbers from 1 to 200

AC1 with {"users":{"check":"true"},"service":{"run":"true","ready":"true"}}
$ verify.mjs plan
exit 1
  AC1: users.alive is missing: a command that shows that the system still answers

AC1 with {"users":{"check":"true"},"flag":{"name":"X_ENABLED","default":"true"}}
$ verify.mjs plan
exit 1
  AC1: users cannot share an entry with flag or perf

AC1 with {"users":{"check":"true"},"perf":{"target":3,"limiter":"one read of a file","matters":"people wait for it"}}
$ verify.mjs plan
exit 1
  AC1: users cannot share an entry with flag or perf

AC1 with {"service":"node server.mjs"}
$ verify.mjs plan
exit 1
  AC1: service needs run (starts the server) and ready (exits 0 when it answers)

AC1 with {"service":{"run":"","ready":"true"}}
$ verify.mjs plan
exit 1
  AC1: service needs run (starts the server) and ready (exits 0 when it answers)

AC1 with {"service":{"run":"true"}}
$ verify.mjs plan
exit 1
  AC1: service needs run (starts the server) and ready (exits 0 when it answers)

AC1 with {"profile":"once"}
$ verify.mjs plan
exit 1
  AC1: profile takes before, prepare or once, each a text

AC1 with {"profile":{"twice":"x"}}
$ verify.mjs plan
exit 1
  AC1: profile takes before, prepare or once, each a text

AC1 with {"profile":{"before":""}}
$ verify.mjs plan
exit 1
  AC1: profile takes before, prepare or once, each a text

AC1 with {"profile":{"once":"no"}}
$ verify.mjs plan
exit 1
  AC1: profile.once needs the reason why it cannot run again

AC1 with {"accept":{"users":"yes"}}
$ verify.mjs plan
exit 1
  AC1: accept.users yes is not in answers.md

AC1 with {"accept":{"slower":"A99"}}
$ verify.mjs plan
exit 1
  AC1: accept.slower A99 is not in answers.md

AC1 with {"exit":3,"next":""}
$ verify.mjs plan
exit 1
  AC1: a check that must fail needs next: "<words of the message that tell the user what to do>"

the plan with {"tries":"none"}
$ verify.mjs plan
exit 1
ok: false
  tries: 3 or more real runs outside the DoD are needed, of 3 or more kinds (wrong, twice, stop, other); found 0

the plan with {"tries":[null,{"id":"T1","kind":"wrong","run":"node tool.mjs nope","want":"a message that names the command"},{"id":"T2","kind":"twice","run":"node tool.mjs gr
$ verify.mjs plan
exit 1
ok: false
  tries: a try needs an id T<n>, such as T1
  tries: kind must be one of (wrong, twice, stop, other)
  tries: run is missing: the command that a user would type
  tries: want is missing: what a user expects here

the plan with {"tries":[{"id":"","kind":"wrong","run":"node tool.mjs nope","want":"a message that names the command"},{"id":"T2","kind":"twice","run":"node tool.mjs greet &&
$ verify.mjs plan
exit 1
ok: false
  tries: a try needs an id T<n>, such as T1

the plan with {"tries":[{"id":5,"kind":"wrong","run":"node tool.mjs nope","want":"a message that names the command"},{"id":"T2","kind":"twice","run":"node tool.mjs greet && n
$ verify.mjs plan
exit 1
ok: false
  tries: a try needs an id T<n>, such as T1

the plan with {"tries":[{"id":"first","kind":"wrong","run":"node tool.mjs nope","want":"a message that names the command"},{"id":"T2","kind":"twice","run":"node tool.mjs gree
$ verify.mjs plan
exit 1
ok: false
  first: a try needs an id T<n>, such as T1

the plan with {"tries":[{"id":"T1","kind":"wrong","run":"node tool.mjs nope","want":"a message that names the command"},{"id":"T2","kind":"twice","run":"node tool.mjs greet &
$ verify.mjs plan
exit 1
ok: false
  T1: this id is there twice

the plan with {"tries":[{"id":"T1","kind":"odd","run":"node tool.mjs nope","want":"a message that names the command"},{"id":"T2","kind":"twice","run":"node tool.mjs greet &&
$ verify.mjs plan
exit 1
ok: false
  T1: kind must be one of (wrong, twice, stop, other)
  tries: 3 or more kinds are needed (wrong, twice, stop, other); found twice, stop

the plan with {"tries":[{"id":"T1","kind":"wrong","run":"","want":"a message that names the command"},{"id":"T2","kind":"twice","run":"node tool.mjs greet && node tool.mjs gr
$ verify.mjs plan
exit 1
ok: false
  T1: run is missing: the command that a user would type

the plan with {"tries":[{"id":"T1","kind":"wrong","run":"npm test","want":"a message that names the command"},{"id":"T2","kind":"twice","run":"node tool.mjs greet && node too
$ verify.mjs plan
exit 1
ok: false
  T1: "npm test" runs tests: a try uses the product as a user does

the plan with {"tries":[{"id":"T1","kind":"wrong","run":"node tool.mjs nope","want":""},{"id":"T2","kind":"twice","run":"node tool.mjs greet && node tool.mjs greet","want":"t
$ verify.mjs plan
exit 1
ok: false
  T1: want is missing: what a user expects here

the plan with {"tries":[{"id":"T1","kind":"wrong","run":"node tool.mjs nope","want":"a message that names the command"},{"id":"T2","kind":"wrong","run":"node tool.mjs greet &
$ verify.mjs plan
exit 1
ok: false
  tries: 3 or more kinds are needed (wrong, twice, stop, other); found wrong

the plan with {"tries":[{"id":"T1","kind":"wrong","run":"node tool.mjs nope","want":"a message that names the command","service":{"run":"x"}},{"id":"T2","kind":"twice","run":
$ verify.mjs plan
exit 1
ok: false
  T1: service needs run (starts the server) and ready (exits 0 when it answers)

the plan with {"bugs":"none"}
$ verify.mjs plan
exit 1
ok: false
  bugs must be a list: [{ id, where, tests }]

the plan with {"bugs":[3]}
$ verify.mjs plan
exit 1
ok: false
  bugs must be a list: [{ id, where, tests }]

the plan with {"items":[{"id":"AC1","env":"cloud","run":"node tool.mjs greet","expect":"hello world","alone":"each person runs their own"},{"id":"T1","env":"cloud","run":"nod
$ verify.mjs plan
exit 1
ok: false
  T1 is not a DoD item (AC1)
```

## Try:T2
<!-- verify: written by verify.mjs; sha256:bc5b5c080ecbfaa7 -->
env: local shell
run: node docs/verify/verify-real-run/scene.mjs again
result: bug
found: status does not name a Cases section that is missing
issue: https://github.com/PNNutkung/skills/issues/196
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
kind: twice
want: runs, verdicts and status in an odd order never lose or invent a result
exit: 0
```
== status and find before any run
$ verify.mjs status
exit 1
ok: false
errors:
  Tests: the CI jobs were not read: verify.mjs run
  <tmp>/cache/repo-62418b35edb6/demo/plan.json is missing: write the plan first

$ verify.mjs find --id T1 --none
exit 1
ok: false
errors:
  <tmp>/cache/repo-62418b35edb6/demo/plan.json is missing: write the plan first

$ verify.mjs find --none
exit 1
ok: false
errors:
  <tmp>/cache/repo-62418b35edb6/demo/plan.json is missing: write the plan first

$ verify.mjs find --id T1 --none
exit 1
ok: false
errors:
  T1: no section in the verify file: run --only T1 first

== a run of one item, then of one try, then of all; two items share one command
$ verify.mjs run --only AC1
exit 0
ok: true
  T1: no run in the verify file
  T2: no run in the verify file
  T3: no run in the verify file

$ verify.mjs run --only T1
exit 0
ok: true
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case
  T2: no run in the verify file
  T3: no run in the verify file

$ verify.mjs run --only T7
exit 2
ok: false
errors:
  --only: not in the plan: T7

$ verify.mjs run
exit 1
ok: false
open:

== the output of another machine: a message that does not help, then a good one
$ verify.mjs record --id AC3 --from "a shell on box" --exit 1 --file /tmp/verify-rr-y2rnD6/bad.txt
exit 1
ok: false
why: the message does not tell the user what to do: "choose a folder" is not in the output

$ verify.mjs record --id AC3 --from "a shell on box" --exit 1 --file /tmp/verify-rr-y2rnD6/good.txt
exit 0
ok: true
why:

$ verify.mjs find --id AC3 --plan-mistake ""
exit 2
ok: false
errors:
  find needs --id T<n> with --none, --bug TEXT or --use-case TEXT (and --issue URL), or --id <item> with --bug TEXT or --plan-mistake TEXT

$ verify.mjs find --id AC1 --plan-mistake "nothing was wrong here"
exit 1
ok: false
errors:
  AC1: it did not fail in a real run of this verify run, so there is no verdict to give

$ verify.mjs find --id AC3 --plan-mistake "the wrong file was recorded"
exit 0
ok: true
open:
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

== a verdict stays when the try gives the same result again, and not when the result is another one
$ verify.mjs run
exit 0
ok: true

$ verify.mjs status
exit 0
ok: true

== after a new commit
$ verify.mjs status
exit 1
ok: false
errors:
  product files changed since open: HEAD 04e9f463442f -> 712f3e28a9ee

$ verify.mjs run
exit 1
ok: false
open:
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case

== a try that left the plan, a section edited by hand, a try that runs too long
$ verify.mjs status
exit 1
ok: false
  T4: no run in the verify file
  T1: it has no verdict and is not in the plan: put it back in tries, or take its section out of the verify file

$ verify.mjs status
exit 1
ok: false
  T2: the section was edited by hand: run --only T2 again
  T4: no run in the verify file
  T1: it has no verdict and is not in the plan: put it back in tries, or take its section out of the verify file

$ verify.mjs find --id T2 --none
exit 1
ok: false
errors:
  T2: the section was edited by hand: run --only T2 again

$ verify.mjs status
exit 1
ok: false
  T2: no run in the verify file
  T3: no run in the verify file
  T4: no run in the verify file
  Tests: the CI jobs were not read: verify.mjs run

$ VERIFY_RUN_TIMEOUT_MAX=1 verify.mjs run --only T1
exit 0
ok: true
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case

docs/verify/demo.md, section Try:T1
env: local shell
run: tail -f /dev/null
result: waiting
commit: 712f3e28a9ee9ee3d0fff9c8e58416d6c2ca9c4a
kind: other
want: it ends
exit: timeout
 ```

 ```
```

## Try:T3
<!-- verify: written by verify.mjs; sha256:97c8aac31b9c07df -->
env: local shell
run: node docs/verify/verify-real-run/scene.mjs stop
result: nothing found
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
kind: stop
want: Ctrl-C stops the server too, and the next run is complete
exit: 0
```
== verify is stopped with Ctrl-C while the server of the item runs, then started again
stopped: exit 130
$ curl -sS localhost:27355/health
exit 7
curl: (7) Failed to connect to localhost port 27355 after 0 ms: Couldn't connect to server

docs/verify/demo.md, section AC1
(no such section)

$ verify.mjs run
exit 1
ok: false
open:
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: curl -fsS localhost:27355/save
result: pass
commit: 94cb22b6696945c0aad7965c36b78d3df2c41162
expect: exit 0; text "saved"
profile: ran once: it adds a row to the shared file
users: 1: p50 313 ms, p95 313 ms, 63 MB, errors 0 | 5: p50 315 ms, p95 321 ms, 107 MB, errors 0 | 20: p50 315 ms, p95 323 ms, 274 MB, errors 0
 ```
saved
 ```
```

## Try:T4
<!-- verify: written by verify.mjs; sha256:879a85f6584ab38b -->
env: local shell
run: node docs/verify/verify-real-run/scene.mjs answers
result: bug
found: 5 of 20 people who save at the same time have to type the command again
issue: https://github.com/PNNutkung/skills/issues/194
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
kind: other
want: 20 people save their answers at the same time and all 20 are kept
exit: 0
```
== 20 people answer one question each, at the same time
15 of 20: saved
5 of 20: another session is saving answers to <tmp>/answers.md: run the command again
answers in the file: 15
```

## Try:T5
<!-- verify: written by verify.mjs; sha256:cfd3aece379b514d -->
env: local shell
run: node docs/verify/verify-real-run/scene.mjs flow
result: nothing found
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
kind: other
want: the flow of dev-workflow takes as long as before
exit: 0
```
== is the flow slower: the version before this branch and this one, 5 runs of each by turns
dev-workflow: next, with the quick checks and the mutation gate: 2281 ms before, 2282 ms now
verify: plan and run of one item, as each version asks for it: 291 ms before, 1322 ms now
```

## Try:T6
<!-- verify: written by verify.mjs; sha256:f80b7ac0fe21fcec -->
env: local shell
run: node docs/verify/verify-real-run/scene.mjs rare
result: nothing found
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
kind: other
want: services and settings that go wrong name the cause
exit: 0
```
== settings that few items need, and services that go wrong
$ verify.mjs plan
exit 0
ok: true

$ VERIFY_PERF_RUNS_MIN=5 verify.mjs run
exit 1
ok: false
failed:
  {"id":"Again","why":["the command fails when it runs again: it is there already (6 of 6 runs): profile: { \"once\": \"<why it cannot run again>\" } when that is right"]}
  {"id":"Quiet","why":["exit 1, expected 0"]}
  {"id":"Busy","why":["something answers before the service starts, so this run would test the wrong server: stop it, or use another port: curl -fsS localhost:23730/health"]}
  {"id":"Left","why":["the service ended although it answers: it still runs, so stop it by hand, then start it in the foreground, so that verify can stop it: touch \"$HOME/up\""]}
  {"id":"Reset","why":["1 users: users.reset failed: no rights"]}
  {"id":"Wrong","why":["2 users: the data is wrong: exit 1"]}
  {"id":"Speed","why":["median 0.05 s above target 0.001 s"]}
open:
  T1: no verdict yet: verify.mjs find --id T1 --none, --bug or --use-case
  T2: no verdict yet: verify.mjs find --id T2 --none, --bug or --use-case
  T3: no verdict yet: verify.mjs find --id T3 --none, --bug or --use-case

docs/verify/demo.md, section Before
env: cloud (local shell)
run: node tool.mjs greet
result: pass
commit: 6d214e0769f0458f563e1b9f2c68949f37e5745c
expect: exit 0; text "hello world"
shared: one run for Before, Reset, Wrong
profile: time 43 ms -> 39 ms (no measurable difference); cpu 39 ms -> 36 ms; memory 26 MB -> 27 MB; 5 + 5 runs
 ```
hello world
 ```

docs/verify/demo.md, section Prepare
env: cloud (local shell)
run: node needs.mjs
result: pass
commit: 6d214e0769f0458f563e1b9f2c68949f37e5745c
expect: exit 0; text "hello world"
shared: one run for Prepare, NoPrepare
profile: time 40 ms -> 42 ms (no measurable difference); cpu 36 ms -> 39 ms; memory 26 MB -> 24 MB; 5 + 5 runs
 ```
hello world
 ```

docs/verify/demo.md, section NoPrepare
env: cloud (local shell)
run: node needs.mjs
result: pass
commit: 6d214e0769f0458f563e1b9f2c68949f37e5745c
expect: exit 0; text "hello world"
shared: one run for Prepare, NoPrepare
profile: time 45 ms; cpu 41 ms; memory 27 MB; 5 runs
before: none (prepare failed: npm: no network)
 ```
hello world
 ```

docs/verify/demo.md, section Count
env: cloud (local shell)
run: echo "rows: 101"
result: pass
commit: 6d214e0769f0458f563e1b9f2c68949f37e5745c
expect: exit 0; text "rows"; number /rows: (\d+)/; rise <= 10% vs baseline of echo "rows: 100"; why: one new row after each save
number: 101; baseline 100; change 1%
baseline: try 1 100
profile: time 5 ms -> 5 ms (no measurable difference); cpu 2 ms -> 2 ms; memory 0 MB -> 0 MB; 5 + 5 runs
 ```
rows: 101
 ```

docs/verify/demo.md, section Reset
env: cloud (local shell)
run: node tool.mjs greet
result: fail
commit: 6d214e0769f0458f563e1b9f2c68949f37e5745c
expect: exit 0; text "hello world"
why: 1 users: users.reset failed: no rights
shared: one run for Before, Reset, Wrong
profile: time 40 ms -> 39 ms (no measurable difference); cpu 37 ms -> 35 ms; memory 27 MB -> 24 MB; 5 + 5 runs
users: 1: not run
 ```
hello world
 ```

docs/verify/demo.md, section Refuse
env: cloud (local shell)
run: node tool.mjs save
result: pass
commit: 6d214e0769f0458f563e1b9f2c68949f37e5745c
expect: exit 1; text "cannot write"
profile: time 43 ms -> 39 ms (no measurable difference); cpu 39 ms -> 36 ms; memory 39 MB -> 29 MB; 5 + 5 runs
 ```
cannot write /nope: choose a folder that exists
 ```

== a server that Node starts with options of its own, with the check of cases off
$ VERIFY_CASES_CHECK_ENABLED=false verify.mjs run --only Busy,Quiet
exit 0
ok: true

$ NODE_OPTIONS=--no-warnings verify.mjs run --only Busy
exit 0
ok: true

== verify without the skill that counts the cases, and a folder with no main branch
docs/verify/demo.md, section Cases:
result: not checked
commit: 6d214e0769f0458f563e1b9f2c68949f37e5745c
note: the test-quality skill is not next to verify, so the cases of the new conditions were not checked: npx skills add PNNutkung/skills --skill test-quality
 ```
 ```

docs/verify/demo.md, section Cases:
result: not checked
commit: 6d214e0769f0458f563e1b9f2c68949f37e5745c
note: no code to compare with: no origin/HEAD, main or master to take the merge base with
 ```
 ```

docs/verify/demo.md, section Quiet
env: cloud (local shell)
run: echo hello world
result: pass
commit: 6d214e0769f0458f563e1b9f2c68949f37e5745c
expect: exit 0; text "hello world"
shared: one run for Before, Prepare, NoPrepare, Again, Quiet, Count, Left, Reset, Wrong, Refuse, Flag, Speed, Shot
profile: time 5 ms; cpu 2 ms; memory 0 MB; 4 runs
before: none (no origin/HEAD, main or master to take the merge base with)
failed-before: 6d214e0769f0458f563e1b9f2c68949f37e5745c exit 1, expected 0
 ```
hello world
 ```
```

## Try:T7
<!-- verify: written by verify.mjs; sha256:195c1fc48d682372 -->
env: local shell
run: node docs/verify/verify-real-run/scene.mjs hardbugs
result: bug
found: a red test of a bug is named with the text error: |- and no reason
issue: https://github.com/PNNutkung/skills/issues/197
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
kind: wrong
want: each mistake in the list of tests gets a message that says what to change
exit: 0
```
== lists of tests with a mistake: what a person reads
testCmd node --test {file}, where phone, unit {"file":"unit.test.mjs","name":"should add the rows"}
$ verify.mjs find --id AC1 --bug "the total counted the rows"
exit 1
ok: false
  AC1: bugs needs where: "ui" or "backend"

testCmd node --test {file}, where backend, unit {"file":"unit.test.mjs","name":""}
$ verify.mjs find --id AC1 --bug "the total counted the rows"
exit 1
ok: false
  AC1: this bug has no unit test: add one that fails on 9ba8d99 and passes now, or without: { "unit": "A<n>" } with the user's answer

testCmd node --test {file}, where backend, unit {"file":"none.test.mjs","name":"should add"}
$ verify.mjs find --id AC1 --bug "the total counted the rows"
exit 1
ok: false
  AC1: none.test.mjs is not there

testCmd node --test {file}, where backend, unit {"file":"old.test.mjs","name":"should add"}
$ verify.mjs find --id AC1 --bug "the total counted the rows"
exit 1
ok: false
  AC1: old.test.mjs is not added or changed on this branch: the unit test of a bug is new

testCmd node --test {file}, where backend, unit {"file":"unit.test.mjs","name":"should fly"}
$ verify.mjs find --id AC1 --bug "the total counted the rows"
exit 1
ok: false
  AC1: unit.test.mjs has no test named "should fly"

testCmd node --test, where backend, unit {"file":"unit.test.mjs","name":"should add the rows"}
$ verify.mjs find --id AC1 --bug "the total counted the rows"
exit 1
ok: false
  AC1: unit.test.mjs needs a command: "testCmd": "<command with {file}>" in the plan, or cmd in the test
  AC1: int.test.mjs needs a command: "testCmd": "<command with {file}>" in the plan, or cmd in the test
  AC1: e2e.test.mjs needs a command: "testCmd": "<command with {file}>" in the plan, or cmd in the test

testCmd undefined, where backend, unit {"file":"unit.test.mjs","name":"should add the rows"}
$ verify.mjs find --id AC1 --bug "the total counted the rows"
exit 1
ok: false
  AC1: unit.test.mjs needs a command: "testCmd": "<command with {file}>" in the plan, or cmd in the test
  AC1: int.test.mjs needs a command: "testCmd": "<command with {file}>" in the plan, or cmd in the test
  AC1: e2e.test.mjs needs a command: "testCmd": "<command with {file}>" in the plan, or cmd in the test

testCmd node --test {file}, where backend, unit {"file":"red.test.mjs","name":"should stay red"}
$ verify.mjs find --id AC1 --bug "the total counted the rows"
exit 1
ok: false
  AC1: red.test.mjs does not pass now: error: |-

testCmd node --test {file}, where backend, unit {"file":"total.check.mjs","name":"should be quiet","cmd":"bash quiet.sh {file}"}
$ verify.mjs find --id AC1 --bug "the total counted the rows"
exit 1
ok: false
  AC1: total.check.mjs fails on 9ba8d99 before it gets to "should be quiet": bash: quiet.sh: No such file or directory

testCmd node --test {file}, where ui, unit {"file":"unit.test.mjs","name":"should add the rows"}
$ verify.mjs find --id AC1 --bug "the total counted the rows"
exit 1
ok: false
  AC1: unit.test.mjs uses no UI test tool: a UI bug needs an e2e test with Playwright or another one ("uiTool": "<name>" in the plan)

testCmd node --test {file}, where ui, unit {"file":"unit.test.mjs","name":"should add the rows"}
$ verify.mjs find --id AC1 --bug "the total counted the rows"
exit 0
ok: true

docs/verify/demo.md, section AC1
env: cloud (local shell)
run: node sum.mjs
result: pass
commit: 23a6e7670f7d41e0ce31d4595d7c1e20b8f46e93
expect: exit 0; text "total 5"
profile: time 43 ms; cpu 39 ms; memory 36 MB; 4 runs
before: none (output does not contain "total 5")
failed-before: 9ba8d997f3bfebecc850e5db4b0622ef081409c7 output does not contain "total 5"
bug: the total counted the rows
test: unit unit.test.mjs "should add the rows" fails on 9ba8d99, passes now
test: integration int.test.mjs "should print the sum" fails on 9ba8d99, passes now
test: e2e e2e.test.mjs "should show the sum on the page" fails on 9ba8d99, passes now
 ```
total 5
 ```

$ verify.mjs find --id T1 --use-case "a help command" --issue https://example.com/nothing
exit 1
ok: false
errors:
  T1: --issue https://example.com/nothing is not the address of a GitHub or GitLab issue

$ VERIFY_REAL_RUN_ENABLED=false VERIFY_BUG_TESTS_ENABLED=false verify.mjs find --id T1 --none
exit 1
ok: false
errors:
  find is for a run with VERIFY_REAL_RUN_ENABLED or VERIFY_BUG_TESTS_ENABLED on, opened by this version: close and open the run again
```

## Try:T8
<!-- verify: written by verify.mjs; sha256:ad9c68f63b79a9a2 -->
env: local shell
run: node docs/verify/verify-real-run/scene.mjs gitlab
result: nothing found
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
kind: other
want: a repo on GitLab, one with no CI and one with no login each say what they are
exit: 0
```
== a repo on GitLab, with glab in the place of gh; then with no answer from the server
docs/verify/demo.md, section Tests:
env: ci (glab commit statuses)
run: glab api projects/:id/repository/commits/a7d25eefae87c645304e99b8a0da4beba97ad078/statuses
result: fail
commit: a7d25eefae87c645304e99b8a0da4beba97ad078
why: deploy: running
 ```
build: success
deploy: running
 ```

$ verify.mjs find --id T1 --bug "the message is not clear" --issue https://gitlab.com/o/r/-/issues/4
exit 1
ok: false
errors:
  T1: the issue names no unit, no integration, no e2e test: add this section to it and fill it in
## Test cases

- unit: <should ... when ...>
- integration: <should ... when ...>
- e2e: <should ... when ...>


$ verify.mjs find --id T1 --bug "the message is not clear" --issue https://example.com/4
exit 1
ok: false
errors:
  T1: --issue https://example.com/4 is not the address of a GitHub or GitLab issue

$ verify.mjs find --id T2 --bug "it is not clear" --issue https://example.com/4 --issue-body /tmp/verify-rr-TwZzTN/issue.md
exit 1
ok: false
errors:
  T2: --issue https://example.com/4 is not the address of a GitHub or GitLab issue

$ verify.mjs status
exit 1
ok: false
  Tests: CI cannot be read: glab: not signed in

$ verify.mjs find --id T2 --bug "the message is not clear" --issue https://gitlab.com/o/r/-/issues/4
exit 1
ok: false
errors:
  T2: the issue https://gitlab.com/o/r/-/issues/4 cannot be read (glab: not signed in): give its text with --issue-body FILE

== a repo with no CI
docs/verify/demo.md, section Tests:
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/2a1560bb863ec5604cc41d5ff63811fc0eb3b956/check-runs
result: pass
commit: 2a1560bb863ec5604cc41d5ff63811fc0eb3b956
 ```
no CI in this repository: run the tests by hand
 ```

== a repo with a CI that has no job yet
docs/verify/demo.md, section Tests:
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/a43dcee41c1f18230fe00976a6386649a2d9eee9/check-runs
result: fail
commit: a43dcee41c1f18230fe00976a6386649a2d9eee9
why: no CI job has started on a43dcee: push the commit first
 ```
no CI job has started on a43dcee: push the commit first
 ```
```

## Try:T9
<!-- verify: written by verify.mjs; sha256:8999851d10acb5e6 -->
env: local shell
run: node docs/verify/verify-real-run/scene.mjs styles
result: nothing found
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
kind: other
want: the check of cases reads each way of writing code and does not crash
exit: 0
```
== a branch that adds the source files of 4 skills of this repo at once: the check of cases reads each way of writing code
$ tq.mjs check --base main --stage condition --cover-cmd 'node --test --experimental-test-coverage --test-reporter=lcov --test-reporter-destination={out} load.mjs odd.mjs odd.ts odd-typed.mts random.mjs'
exit 1
TQ Condition odd-typed.mts:2 "no.name" was never false; fix: add a test that runs this case and asserts its result
TQ Condition odd-typed.mts:3 "no.name" was never false; fix: add a test that runs this case and asserts its result
TQ Condition odd-typed.mts:4 "x" was never true; fix: add a test that runs this case and asserts its result
TQ Condition odd-typed.mts:4 "Shelf.one" was never true; fix: add a test that runs this case and asserts its result
TQ Condition odd-typed.mts:5 "no()" was never false; fix: add a test that runs this case and asserts its result
TQ Condition odd-typed.mts:5 "x" was never null; fix: add a test that runs this case and asserts its result
TQ Condition odd-typed.mts:6 "no()" was never false; fix: add a test that runs this case and asserts its result
TQ Condition odd-typed.mts:7 "a" was never true; fix: add a test that runs this case and asserts its result
TQ Condition odd-typed.mts:7 "Set<number>>>(a || 1)" was never not null; fix: add a test that runs this case and asserts its result
TQ Condition odd-typed.mts:7 "a" was never true; fix: add a test that runs this case and asserts its result
TQ Condition odd-typed.mts:7 "a" was never false; fix: add a test that runs this case and asserts its result
TQ Condition odd-typed.mts:7 "m?.n < 3" was never true; fix: add a test that runs this case and asserts its result
TQ Condition odd-typed.mts:8 "no()" was never false; fix: add a test that runs this case and asserts its result
TQ Condition odd-typed.mts:8 "no()" was never false; fix: add a test that runs this case and asserts its result
TQ Condition odd-typed.mts:9 "no()" was never false; fix: add a test that runs this case and asserts its result
TQ Condition odd-typed.mts:10 "a!" was never false; fix: add a test that runs this case and asserts its result
TQ Condition odd-typed.mts:10 "a" was never false; fix: add a test that runs this case and asserts its result
TQ Condition odd-typed.mts:13 "no()" was never false; fix: add a test that runs this case and asserts its result
TQ Condition odd.mjs:2 "seen.length" was never true; fix: add a test that runs this case and asserts its result
TQ Condition odd.mjs:2 "seen.length" was never true; fix: add a test that runs this case and asserts its result
TQ Condition odd.mjs:2 "x" was never false; fix: add a test that runs this case and asserts its result
TQ Condition odd.mjs:4 "add()" was never false; fix: add a test that runs this case and asserts its result
TQ Condition odd.mjs:4 "a" was never false; fix: add a test that runs this case and asserts its result
TQ Condition odd.mjs:4 "a > 3" was never true; fix: add a test that runs this case and asserts its result
TQ Condition odd.mjs:4 "a < 0" was never true; fix: add a test that runs this case and asserts its result
TQ Condition odd.mjs:6 "i === 5" was never true; fix: add a test that runs this case and asserts its result
TQ Condition odd.mjs:6 "n" was never true; fix: add a test that runs this case and asserts its result
TQ Condition odd.mjs:6 "n" was never false; fix: add a test that runs this case and asserts its result
TQ Condition odd.mjs:8 "k !== 7" was never false; fix: add a test that runs this case and asserts its result
TQ Condition odd.mjs:9 the loop on "k > 100" never had a round; fix: add a test that runs this case and asserts its result
TQ Condition odd.mjs:9 "k === 50" was never true; fix: add a test that runs this case and asserts its result
TQ Condition odd.mjs:9 "k === 50" was never false; fix: add a test that runs this case and asserts its result
TQ Condition odd.mjs:10 "k === -5" was never true; fix: add a test that runs this case and asserts its result
TQ Condition od
... [cut: the output was 2718226 chars; the first and last 4000 are kept] ...
rom the run counts","random.mjs:1389 \"i < 2\" no round: cannot be told from the run counts","random.mjs:1390 \"i < 1\" no round: cannot be told from the run counts","random.mjs:1391 \"i < 1\" no round: cannot be told from the run counts","random.mjs:1392 \"i < 1\" no round: cannot be told from the run counts","random.mjs:1393 \"i < 1\" no round: cannot be told from the run counts","random.mjs:1394 \"i < 3\" no round: cannot be told from the run counts","random.mjs:1395 \"i < 3\" no round: cannot be told from the run counts","random.mjs:1396 \"i < 2\" no round: cannot be told from the run counts","random.mjs:1397 \"i < 3\" no round: cannot be told from the run counts","random.mjs:1398 \"i < 3\" no round: cannot be told from the run counts","random.mjs:1400 \"i < 2\" no round: cannot be told from the run counts","random.mjs:1401 \"i < 1\" no round: cannot be told from the run counts","random.mjs:1402 \"i < 2\" no round: cannot be told from the run counts","random.mjs:1403 \"i < 1\" no round: cannot be told from the run counts","random.mjs:1404 \"i < 1\" no round: cannot be told from the run counts","random.mjs:1405 \"i < 1\" no round: cannot be told from the run counts","random.mjs:1406 \"i < 1\" no round: cannot be told from the run counts","random.mjs:1407 \"i < 3\" no round: cannot be told from the run counts","random.mjs:1409 \"i < 3\" no round: cannot be told from the run counts","random.mjs:1410 \"i < 1\" no round: cannot be told from the run counts","random.mjs:1411 \"i < 1\" no round: cannot be told from the run counts","random.mjs:1412 \"i < 1\" no round: cannot be told from the run counts","random.mjs:1413 \"i < 3\" no round: cannot be told from the run counts","random.mjs:1414 \"i < 3\" no round: cannot be told from the run counts","random.mjs:1416 \"i < 2\" no round: cannot be told from the run counts","random.mjs:1419 \"i < 1\" no round: cannot be told from the run counts","random.mjs:1420 \"i < 2\" no round: cannot be told from the run counts","random.mjs:1421 \"i < 1\" no round: cannot be told from the run counts","random.mjs:1422 \"i < 2\" no round: cannot be told from the run counts","random.mjs:1423 \"i < 3\" no round: cannot be told from the run counts","random.mjs:1424 \"i < 1\" no round: cannot be told from the run counts","random.mjs:1425 \"i < 1\" no round: cannot be told from the run counts","random.mjs:1426 \"i < 2\" no round: cannot be told from the run counts","random.mjs:1427 \"i < 1\" no round: cannot be told from the run counts","random.mjs:1428 \"i < 2\" no round: cannot be told from the run counts","random.mjs:1431 \"i < 2\" no round: cannot be told from the run counts","random.mjs:1433 \"i < 1\" no round: cannot be told from the run counts","random.mjs:1434 \"i < 3\" no round: cannot be told from the run counts","random.mjs:1436 \"i < 1\" no round: cannot be told from the run counts","random.mjs:1437 \"i < 3\" no round: cannot be told from the run counts","random.mjs:1438 \"i < 1\" no round: cannot be told from the run counts","random.mjs:1439 \"i < 2\" no round: cannot be told from the run counts","random.mjs:1440 \"i < 3\" no round: cannot be told from the run counts","random.mjs:1441 \"i < 2\" no round: cannot be told from the run counts","random.mjs:1442 \"i < 1\" no round: cannot be told from the run counts","random.mjs:1443 \"i < 3\" no round: cannot be told from the run counts","random.mjs:1445 \"i < 3\" no round: cannot be told from the run counts","random.mjs:1446 \"i < 1\" no round: cannot be told from the run counts"],"branch":{"pct":null,"min":100},"condition":{"total":31626,"ran":2114}}

$ tq.mjs check --base main --stage condition
exit 2
ok: false

$ tq.mjs check --base main --stage branch --cover-cmd "node x"
exit 2
ok: false

$ tq.mjs check --base main --stage blank
exit 2
ok: false

$ tq.mjs check --base main --stage static,nothing
exit 2
ok: false

$ tq.mjs check --base main --base nope --stage static
exit 2
ok: false

$ tq.mjs check --base main --stage static
exit 0
ok: true
```

## Tests:
<!-- verify: written by verify.mjs; sha256:31d10b1c17e36990 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/a31edb0e314ea12a5a39c85af9863fc97439f709/check-runs
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
```
node 24 on ubuntu-latest (shard 1/4): success
node 22 on ubuntu-latest: success
node 24 on ubuntu-latest (shard 4/4): success
node 24 on macos-latest: success
node 24 on ubuntu-latest (shard 3/4): success
node 24 on ubuntu-latest (shard 2/4): success
node 24 in WSL on windows-latest: success
node 26 on macos-latest: success
node 22 on macos-latest: success
node 26 on ubuntu-latest: success
node 24 via asdf on ubuntu-latest: success
```

## Cases:
<!-- verify: written by verify.mjs; sha256:5bf6efb7163d38a4 -->
result: pass
commit: a31edb0e314ea12a5a39c85af9863fc97439f709
```
docs/verify/verify-real-run/scene.mjs:34 "process.env.NODE_V8_COVERAGE" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8, T9
docs/verify/verify-real-run/scene.mjs:34 "process.env.NODE_V8_COVERAGE" false: no real run (this script plays the scenes for the evidence and is no part of the product: the other side is for a scene that goes wrong)
docs/verify/verify-real-run/scene.mjs:43 "quiet" true: Real, Inside, Tests, Errors, Measure, Function, Once, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T6, T7, T8
docs/verify/verify-real-run/scene.mjs:43 "quiet" false: Real, Inside, Tests, Errors, Measure, Function, Once, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T6, T7, T8, T9
docs/verify/verify-real-run/scene.mjs:51 "typeof x === 'string'" true: Real, Inside, Tests, Errors, Measure, Function, Once, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T6, T7, T8
docs/verify/verify-real-run/scene.mjs:51 "typeof x === 'string'" false: Real, Inside, Errors, Measure, Function, Once, Down, Alone, Service, Place, Accept, Tries, Cases, RealCases, Unreached, BugTests, BugRed, BugLevel, BugFlag, T6
docs/verify/verify-real-run/scene.mjs:51 "o.why" true: T2
docs/verify/verify-real-run/scene.mjs:51 "o.why" false: Real, Inside, Tests, Errors, Measure, Function, Once, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T6, T7, T8, T9
docs/verify/verify-real-run/scene.mjs:54 "only" true: Measure, Function, Once, Down, Service, Accept, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T1, T2, T3, T6, T7, T8, T9
docs/verify/verify-real-run/scene.mjs:54 "only" false: Real, Inside, Tests, Errors, Alone, Service, Place, Tries, Finds, Off, Old, Cases, RealCases, Unreached, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T7, T8
docs/verify/verify-real-run/scene.mjs:61 "existsSync(join(fx.repo, 'docs', 'verify', `${SLUG}.md`))" true: Real, Inside, Tests, Errors, Measure, Function, Once, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T6, T7, T8
docs/verify/verify-real-run/scene.mjs:61 "existsSync(join(fx.repo, 'docs', 'verify', `${SLUG}.md`))" false: T3
docs/verify/verify-real-run/scene.mjs:62 "all.has(id)" true: Real, Inside, Tests, Errors, Measure, Function, Once, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T6, T7, T8
docs/verify/verify-real-run/scene.mjs:62 "all.has(id)" false: Off, Old, BugFlag, T3
docs/verify/verify-real-run/scene.mjs:76 "bad" true: Down, Accept
docs/verify/verify-real-run/scene.mjs:76 "bad" false: Service, T3, T6
docs/verify/verify-real-run/scene.mjs:231 "e.id === 'AC2'" true: Measure, Function, Once, Accept
docs/verify/verify-real-run/scene.mjs:231 "e.id === 'AC2'" false: Measure, Function, Once, Accept
docs/verify/verify-real-run/scene.mjs:351 "f.endsWith('.md')" true: Old
docs/verify/verify-real-run/scene.mjs:351 "f.endsWith('.md')" false: Old
docs/verify/verify-real-run/scene.mjs:352 "at === ROOT" true: Old
docs/verify/verify-real-run/scene.mjs:352 "at === ROOT" false: Old
docs/verify/verify-real-run/scene.mjs:354 "slug" some rounds: Old
docs/verify/verify-real-run/scene.mjs:354 "slug" no round: cannot be told
docs/verify/verify-real-run/scene.mjs:354 "tally[`accepted before: ${await read(before, slug)}, now: ${..." null: cannot be told
docs/verify/verify-real-run/scene.mjs:354 "tally[`accepted before: ${await read(before, slug)}, now: ${..." not null: cannot be told
docs/verify/verify-real-run/scene.mjs:357 "Object.keys(tally).filter(k => !/: (\w+), now: \1$/.test(k))..." true: no real run (this script plays the scenes for the evidence and is no part of the product: the other side is for a scene that goes wrong)
docs/verify/verify-real-run/scene.mjs:357 "Object.keys(tally).filter(k => !/: (\w+), now: \1$/.test(k))..." false: Old
docs/verify/verify-real-run/scene.mjs:361 "process.env.VERIFY_USER" null: Users
docs/verify/verify-real-run/scene.mjs:361 "process.env.VERIFY_USER" not null: Users
docs/verify/verify-real-run/scene.mjs:361 "process.env.NODE_V8_COVERAGE" true: Users
docs/verify/verify-real-run/scene.mjs:361 "process.env.NODE_V8_COVERAGE" false: no real run (this script plays the scenes for the evidence and is no part of the product: the other side is for a scene that goes wrong)
docs/verify/verify-real-run/scene.mjs:362 "e" true: Users
docs/verify/verify-real-run/scene.mjs:362 "e" false: Users
docs/verify/verify-real-run/scene.mjs:362 "out.trim()" true: Users
docs/verify/verify-real-run/scene.mjs:362 "out.trim()" false: no real run (this script plays the scenes for the evidence and is no part of the product: the other side is for a scene that goes wrong)
docs/verify/verify-real-run/scene.mjs:364 "r.code" true: no real run (this script plays the scenes for the evidence and is no part of the product: the other side is for a scene that goes wrong)
docs/verify/verify-real-run/scene.mjs:364 "r.code" false: Users
docs/verify/verify-real-run/scene.mjs:366 "opened.code" true: no real run (this script plays the scenes for the evidence and is no part of the product: the other side is for a scene that goes wrong)
docs/verify/verify-real-run/scene.mjs:366 "opened.code" false: Users
docs/verify/verify-real-run/scene.mjs:369 "ran.o.failed?.length" true: no real run (this script plays the scenes for the evidence and is no part of the product: the other side is for a scene that goes wrong)
docs/verify/verify-real-run/scene.mjs:369 "ran.o.failed?.length" false: Users
docs/verify/verify-real-run/scene.mjs:369 "ran.o.passed?.length" true: Users
docs/verify/verify-real-run/scene.mjs:369 "ran.o.passed?.length" false: no real run (this script plays the scenes for the evidence and is no part of the product: the other side is for a scene that goes wrong)
docs/verify/verify-real-run/scene.mjs:370 "r.code" true: no real run (this script plays the scenes for the evidence and is no part of the product: the other side is for a scene that goes wrong)
docs/verify/verify-real-run/scene.mjs:370 "r.code" false: Users
docs/verify/verify-real-run/scene.mjs:373 "closed.code" true: no real run (this script plays the scenes for the evidence and is no part of the product: the other side is for a scene that goes wrong)
docs/verify/verify-real-run/scene.mjs:373 "closed.code" false: Users
docs/verify/verify-real-run/scene.mjs:390 "['AC1', 'Try:T1', 'Try:T2', 'Try:T3', 'Tests:', 'Cases:'].ev..." true: Users
docs/verify/verify-real-run/scene.mjs:390 "['AC1', 'Try:T1', 'Try:T2', 'Try:T3', 'Tests:', 'Cases:'].ev..." false: no real run (this script plays the scenes for the evidence and is no part of the product: the other side is for a scene that goes wrong)
docs/verify/verify-real-run/scene.mjs:392 "files.length !== n" true: no real run (this script plays the scenes for the evidence and is no part of the product: the other side is for a scene that goes wrong)
docs/verify/verify-real-run/scene.mjs:392 "files.length !== n" false: Users
docs/verify/verify-real-run/scene.mjs:392 "bad.length" true: cannot be told
docs/verify/verify-real-run/scene.mjs:392 "bad.length" false: Users
docs/verify/verify-real-run/scene.mjs:504 "cmd" true: BugUi, T7
docs/verify/verify-real-run/scene.mjs:504 "cmd" false: BugUi, T7
docs/verify/verify-real-run/scene.mjs:566 "id === 'Busy'" true: T6
docs/verify/verify-real-run/scene.mjs:566 "id === 'Busy'" false: T6
docs/verify/verify-real-run/scene.mjs:566 "id === 'Busy'" true: T6
docs/verify/verify-real-run/scene.mjs:566 "id === 'Busy'" false: T6
docs/verify/verify-real-run/scene.mjs:582 "f" true: T9
docs/verify/verify-real-run/scene.mjs:582 "f" false: T9
docs/verify/verify-real-run/scene.mjs:597 "e" true: CaseFlags
docs/verify/verify-real-run/scene.mjs:597 "e" false: CaseFlags
docs/verify/verify-real-run/scene.mjs:597 "out.trim()" true: CaseFlags
docs/verify/verify-real-run/scene.mjs:597 "out.trim()" false: no real run (this script plays the scenes for the evidence and is no part of the product: the other side is for a scene that goes wrong)
docs/verify/verify-real-run/scene.mjs:603 "r.out.startsWith('{')" true: CaseFlags
docs/verify/verify-real-run/scene.mjs:603 "r.out.startsWith('{')" false: no real run (this script plays the scenes for the evidence and is no part of the product: the other side is for a scene that goes wrong)
docs/verify/verify-real-run/scene.mjs:604 "o.errors" null: CaseFlags
docs/verify/verify-real-run/scene.mjs:604 "o.errors" not null: CaseFlags
docs/verify/verify-real-run/scene.mjs:604 "o.step" true: CaseFlags
docs/verify/verify-real-run/scene.mjs:604 "o.step" false: CaseFlags
docs/verify/verify-real-run/scene.mjs:608 "e" true: CaseFlags
docs/verify/verify-real-run/scene.mjs:608 "e" false: no real run (this script plays the scenes for the evidence and is no part of the product: the other side is for a scene that goes wrong)
docs/verify/verify-real-run/scene.mjs:618 "value" true: Cases
docs/verify/verify-real-run/scene.mjs:618 "value" false: Cases
docs/verify/verify-real-run/scene.mjs:630 "e" true: T5
docs/verify/verify-real-run/scene.mjs:630 "e" false: T5
docs/verify/verify-real-run/scene.mjs:630 "out.trim()" true: T5
docs/verify/verify-real-run/scene.mjs:630 "out.trim()" false: no real run (this script plays the scenes for the evidence and is no part of the product: the other side is for a scene that goes wrong)
docs/verify/verify-real-run/scene.mjs:647 "JSON.parse(r.out).failed?.length" true: no real run (this script plays the scenes for the evidence and is no part of the product: the other side is for a scene that goes wrong)
docs/verify/verify-real-run/scene.mjs:647 "JSON.parse(r.out).failed?.length" false: T5
docs/verify/verify-real-run/scene.mjs:653 "i < 5" some rounds: T5
docs/verify/verify-real-run/scene.mjs:653 "i < 5" no round: cannot be told
docs/verify/verify-real-run/scene.mjs:653 "i % 2" true: T5
docs/verify/verify-real-run/scene.mjs:653 "i % 2" false: T5
docs/verify/verify-real-run/scene.mjs:655 "r.code" true: no real run (this script plays the scenes for the evidence and is no part of the product: the other side is for a scene that goes wrong)
docs/verify/verify-real-run/scene.mjs:655 "r.code" false: T5
docs/verify/verify-real-run/scene.mjs:678 "n < 0" true: no real run (this script plays the scenes for the evidence and is no part of the product: the other side is for a scene that goes wrong)
docs/verify/verify-real-run/scene.mjs:678 "n < 0" false: Docs
docs/verify/verify-real-run/scene.mjs:678 "n < 0" true: no real run (this script plays the scenes for the evidence and is no part of the product: the other side is for a scene that goes wrong)
docs/verify/verify-real-run/scene.mjs:678 "n < 0" false: Docs
docs/verify/verify-real-run/scene.mjs:681 "missing" true: no real run (this script plays the scenes for the evidence and is no part of the product: the other side is for a scene that goes wrong)
docs/verify/verify-real-run/scene.mjs:681 "missing" false: Docs
docs/verify/verify-real-run/scene.mjs:720 "sig" null: T3
docs/verify/verify-real-run/scene.mjs:720 "sig" not null: no real run (this script plays the scenes for the evidence and is no part of the product: the other side is for a scene that goes wrong)
docs/verify/verify-real-run/scene.mjs:733 "e" true: T4
docs/verify/verify-real-run/scene.mjs:733 "e" false: T4
docs/verify/verify-real-run/scene.mjs:735 "r.code" true: T4
docs/verify/verify-real-run/scene.mjs:735 "r.code" false: T4
docs/verify/verify-real-run/scene.mjs:735 "JSON.parse(r.out).errors" null: no real run (this script plays the scenes for the evidence and is no part of the product: the other side is for a scene that goes wrong)
docs/verify/verify-real-run/scene.mjs:735 "JSON.parse(r.out).errors" not null: T4
docs/verify/verify-real-run/scene.mjs:735 "kinds[why]" null: T4
docs/verify/verify-real-run/scene.mjs:735 "kinds[why]" not null: T4
docs/verify/verify-real-run/scene.mjs:737 "/answers/.test(f)" true: T4
docs/verify/verify-real-run/scene.mjs:737 "/answers/.test(f)" false: no real run (this script plays the scenes for the evidence and is no part of the product: the other side is for a scene that goes wrong)
docs/verify/verify-real-run/scene.mjs:738 "file" true: T4
docs/verify/verify-real-run/scene.mjs:738 "file" false: no real run (this script plays the scenes for the evidence and is no part of the product: the other side is for a scene that goes wrong)
docs/verify/verify-real-run/scene.mjs:757 "SCENES[name]" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, CaseFlags, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, Docs, T1, T2, T3, T4, T5, T6, T7, T8, T9
docs/verify/verify-real-run/scene.mjs:757 "SCENES[name]" false: no real run (this script plays the scenes for the evidence and is no part of the product: the other side is for a scene that goes wrong)
skills/dev-workflow/workflow.mjs:340 "condition" true: CaseFlags, T5
skills/dev-workflow/workflow.mjs:340 "condition" false: CaseFlags
skills/dev-workflow/workflow.mjs:349 "tt" true: CaseFlags, T5
skills/dev-workflow/workflow.mjs:349 "tt" false: no real run (the test-quality skill is missing next to dev-workflow, or its flag is off for all stages, in no scene; the tests that the mutation gate checked run it on CI)
skills/dev-workflow/workflow.mjs:349 "on" true: CaseFlags, T5
skills/dev-workflow/workflow.mjs:349 "on" false: no real run (the test-quality skill is missing next to dev-workflow, or its flag is off for all stages, in no scene; the tests that the mutation gate checked run it on CI)
skills/dev-workflow/workflow.mjs:359 "on" true: CaseFlags, T5
skills/dev-workflow/workflow.mjs:359 "on" false: no real run (the test-quality skill is missing next to dev-workflow, or its flag is off for all stages, in no scene; the tests that the mutation gate checked run it on CI)
skills/paired-agent-tdd/tdd.mjs:431 "ctx.tq.enabled" true: Cases
skills/paired-agent-tdd/tdd.mjs:431 "ctx.tq.enabled" false: no real run (the scene runs the full check with test-quality on, not the quick one; the tests that the mutation gate checked run it on CI)
skills/paired-agent-tdd/tdd.mjs:431 "quick" true: no real run (the scene runs the full check with test-quality on, not the quick one; the tests that the mutation gate checked run it on CI)
skills/paired-agent-tdd/tdd.mjs:431 "quick" false: Cases
skills/paired-agent-tdd/tdd.mjs:431 "ctx.tq.condition" true: Cases
skills/paired-agent-tdd/tdd.mjs:431 "ctx.tq.condition" false: Cases
skills/test-quality/cli.mjs:47 "o.stage === undefined" true: no real run (the scenes ask for one stage each, with no mutation file, on a branch that changes a source; the tests that the mutation gate checked run it on CI)
skills/test-quality/cli.mjs:47 "o.stage === undefined" false: Cases, RealCases, Unreached, CaseFlags, T5, T9
skills/test-quality/cli.mjs:47 "o.mutation" true: no real run (the scenes ask for one stage each, with no mutation file, on a branch that changes a source; the tests that the mutation gate checked run it on CI)
skills/test-quality/cli.mjs:47 "o.mutation" false: no real run (the scenes ask for one stage each, with no mutation file, on a branch that changes a source; the tests that the mutation gate checked run it on CI)
skills/test-quality/cli.mjs:52 "covers" true: Cases, RealCases, Unreached, CaseFlags, T5, T9
skills/test-quality/cli.mjs:52 "covers" false: T5, T9
skills/test-quality/cli.mjs:52 "o.coverCmd?.includes('{out}')" true: Cases, RealCases, Unreached, CaseFlags, T5, T9
skills/test-quality/cli.mjs:52 "o.coverCmd?.includes('{out}')" false: T9
skills/test-quality/cli.mjs:52 "o.coverCmd" true: T9
skills/test-quality/cli.mjs:52 "o.coverCmd" false: T9
skills/test-quality/cli.mjs:133 "reports.get(join(repo, file))" null: no real run (the scenes ask for one stage each, with no mutation file, on a branch that changes a source; the tests that the mutation gate checked run it on CI)
skills/test-quality/cli.mjs:133 "reports.get(join(repo, file))" not null: Cases, RealCases, Unreached, CaseFlags, T5, T9
skills/test-quality/cli.mjs:134 "got.length" true: Cases, RealCases, Unreached, CaseFlags, T5, T9
skills/test-quality/cli.mjs:134 "got.length" false: T9
skills/test-quality/cli.mjs:134 "got.every(r => r === null)" true: no real run (the scenes ask for one stage each, with no mutation file, on a branch that changes a source; the tests that the mutation gate checked run it on CI)
skills/test-quality/cli.mjs:134 "got.every(r => r === null)" false: Cases, RealCases, Unreached, CaseFlags, T5, T9
skills/test-quality/cli.mjs:135 "got.length" true: Cases, RealCases, Unreached, CaseFlags, T5, T9
skills/test-quality/cli.mjs:135 "got.length" false: T9
skills/test-quality/cli.mjs:150 "sel.sources.size" true: Cases, RealCases, Unreached, CaseFlags, T5, T9
skills/test-quality/cli.mjs:150 "sel.sources.size" false: no real run (the scenes ask for one stage each, with no mutation file, on a branch that changes a source; the tests that the mutation gate checked run it on CI)
skills/test-quality/cli.mjs:150 "on('branch')" true: no real run (the scenes ask for one stage each, with no mutation file, on a branch that changes a source; the tests that the mutation gate checked run it on CI)
skills/test-quality/cli.mjs:150 "on('branch')" false: no real run (the scenes ask for one stage each, with no mutation file, on a branch that changes a source; the tests that the mutation gate checked run it on CI)
skills/test-quality/cli.mjs:150 "on('condition')" true: no real run (the scenes ask for one stage each, with no mutation file, on a branch that changes a source; the tests that the mutation gate checked run it on CI)
skills/test-quality/cli.mjs:150 "on('condition')" false: no real run (the scenes ask for one stage each, with no mutation file, on a branch that changes a source; the tests that the mutation gate checked run it on CI)
skills/test-quality/cli.mjs:155 "on('condition')" true: Cases, RealCases, Unreached, CaseFlags, T5, T9
skills/test-quality/cli.mjs:155 "on('condition')" false: Cases, CaseFlags
skills/test-quality/cli.mjs:161 "on('branch')" true: Cases, RealCases, Unreached, CaseFlags, T5
skills/test-quality/cli.mjs:161 "on('branch')" false: T9
skills/test-quality/cli.mjs:162 "on('condition')" true: Cases, RealCases, Unreached, CaseFlags, T5, T9
skills/test-quality/cli.mjs:162 "on('condition')" false: Cases, CaseFlags
skills/test-quality/cli.mjs:231 "o.stages.has('branch')" true: Cases, RealCases, Unreached, CaseFlags, T5
skills/test-quality/cli.mjs:231 "o.stages.has('branch')" false: T5, T9
skills/test-quality/cli.mjs:231 "o.stages.has('condition')" true: T9
skills/test-quality/cli.mjs:231 "o.stages.has('condition')" false: T5, T9
skills/test-quality/cli.mjs:233 "c.branch" true: Cases, RealCases, Unreached, CaseFlags, T5
skills/test-quality/cli.mjs:233 "c.branch" false: T9
skills/test-quality/cli.mjs:234 "c.condition" true: Cases, RealCases, Unreached, CaseFlags, T5, T9
skills/test-quality/cli.mjs:234 "c.condition" false: Cases, CaseFlags
skills/test-quality/conditions.mjs:31 "family(lang) !== 'js'" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:31 "family(lang) !== 'js'" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:32 "source" null: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:32 "source" not null: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:34 "T[i]?.t === 'p'" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:34 "T[i]?.t === 'p'" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:36 "T[i]?.t === 'id'" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:36 "T[i]?.t === 'id'" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:36 "T[i].v === v" true: T9
skills/test-quality/conditions.mjs:36 "T[i].v === v" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:36 "is(i - 1, '.')" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:36 "is(i - 1, '.')" false: T9
skills/test-quality/conditions.mjs:37 "M[i] > i" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:37 "M[i] > i" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:56 "lines" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:56 "lines" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:56 "Array.from({ length: to - from + 1 }, (_, k) => from + k).so..." true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:56 "Array.from({ length: to - from + 1 }, (_, k) => from + k).so..." false: Measure, Function, Once, Accept, T2
skills/test-quality/conditions.mjs:58 "text.length > TEXT_MAX" true: T9
skills/test-quality/conditions.mjs:58 "text.length > TEXT_MAX" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:60 "hi <= 0" true: Down, Accept, Cases, RealCases, Unreached, CaseFlags, T2, T6, T9
skills/test-quality/conditions.mjs:60 "hi <= 0" false: Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T2, T3, T5, T6, T9
skills/test-quality/conditions.mjs:60 "n > 0" true: Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T2, T3, T5, T6, T9
skills/test-quality/conditions.mjs:60 "n > 0" false: T9
skills/test-quality/conditions.mjs:60 "x.lo(at) > 0" true: T9
skills/test-quality/conditions.mjs:60 "x.lo(at) > 0" false: T9
skills/test-quality/conditions.mjs:62 "hi - lo === 1" true: T6, T9
skills/test-quality/conditions.mjs:62 "hi - lo === 1" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:62 "T[lo].t === 'num'" true: T9
skills/test-quality/conditions.mjs:62 "T[lo].t === 'num'" false: T6, T9
skills/test-quality/conditions.mjs:62 "T[lo].t === 'str'" true: T9
skills/test-quality/conditions.mjs:62 "T[lo].t === 'str'" false: T6, T9
skills/test-quality/conditions.mjs:62 "T[lo].t === 'id'" true: T6, T9
skills/test-quality/conditions.mjs:62 "T[lo].t === 'id'" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:65 "i < hi" some rounds: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:65 "i < hi" no round: cannot be told
skills/test-quality/conditions.mjs:67 "is(lo, '(')" true: T9
skills/test-quality/conditions.mjs:67 "is(lo, '(')" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:67 "closeOf(lo) === hi - 1" true: T9
skills/test-quality/conditions.mjs:67 "closeOf(lo) === hi - 1" false: T9
skills/test-quality/conditions.mjs:69 "inner.weak" true: T9
skills/test-quality/conditions.mjs:69 "inner.weak" false: T9
skills/test-quality/conditions.mjs:72 "top.some(i => T[i].t === 'p' && STOP.has(T[i].v))" true: T9
skills/test-quality/conditions.mjs:72 "top.some(i => T[i].t === 'p' && STOP.has(T[i].v))" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:72 "T[i].t === 'p'" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:72 "T[i].t === 'p'" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:73 "is(i, '||')" true: Cases, RealCases, Unreached, T9
skills/test-quality/conditions.mjs:73 "is(i, '||')" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:73 "loose.length" true: Cases, RealCases, Unreached, T2, T9
skills/test-quality/conditions.mjs:73 "loose.length" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:74 "ops.length > SPLIT_FROM" true: T9
skills/test-quality/conditions.mjs:74 "ops.length > SPLIT_FROM" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:75 "at !== undefined" true: Cases, RealCases, Unreached, T2, T9
skills/test-quality/conditions.mjs:75 "at !== undefined" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:75 "at > lo" true: Cases, RealCases, Unreached, T2, T9
skills/test-quality/conditions.mjs:75 "at > lo" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:75 "at < hi - 1" true: Cases, RealCases, Unreached, T2, T9
skills/test-quality/conditions.mjs:75 "at < hi - 1" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:76 "is(lo, '!')" true: T9
skills/test-quality/conditions.mjs:76 "is(lo, '!')" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:76 "hi - lo > 1" true: T9
skills/test-quality/conditions.mjs:76 "hi - lo > 1" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:83 "node.op === '!'" true: T9
skills/test-quality/conditions.mjs:83 "node.op === '!'" false: Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:84 "node.op === '&&'" true: T9
skills/test-quality/conditions.mjs:84 "node.op === '&&'" false: Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:84 "node.op === '||'" true: Cases, RealCases, Unreached, T9
skills/test-quality/conditions.mjs:84 "node.op === '||'" false: Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:87 "node.op === '&&'" true: T9
skills/test-quality/conditions.mjs:87 "node.op === '&&'" false: Cases, RealCases, Unreached, T9
skills/test-quality/conditions.mjs:91 "node.op" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:91 "node.op" false: Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:92 "literal(node.lo, node.hi)" true: T9
skills/test-quality/conditions.mjs:92 "literal(node.lo, node.hi)" false: Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:96 "node.op === '!'" true: T9
skills/test-quality/conditions.mjs:96 "node.op === '!'" false: T2, T9
skills/test-quality/conditions.mjs:97 "node.op" true: T2, T9
skills/test-quality/conditions.mjs:97 "node.op" false: T2, T9
skills/test-quality/conditions.mjs:99 "node.op === '??'" true: T2, T9
skills/test-quality/conditions.mjs:99 "node.op === '??'" false: T9
skills/test-quality/conditions.mjs:99 "literal(node.left.lo, node.left.hi)" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:99 "literal(node.left.lo, node.left.hi)" false: T2, T9
skills/test-quality/conditions.mjs:99 "node.op === '&&'" true: T9
skills/test-quality/conditions.mjs:99 "node.op === '&&'" false: T9
skills/test-quality/conditions.mjs:105 "T[i].t === 'p'" true: Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T5, T7, T9
skills/test-quality/conditions.mjs:105 "T[i].t === 'p'" false: Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T5, T7, T9
skills/test-quality/conditions.mjs:105 "CLOSERS.has(T[i].v)" true: BugUi, T2, T7, T9
skills/test-quality/conditions.mjs:105 "CLOSERS.has(T[i].v)" false: Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T5, T7, T9
skills/test-quality/conditions.mjs:105 "T[i].t !== 'id'" true: T9
skills/test-quality/conditions.mjs:105 "T[i].t !== 'id'" false: Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T5, T7, T9
skills/test-quality/conditions.mjs:106 "is(i, '!')" true: T9
skills/test-quality/conditions.mjs:106 "is(i, '!')" false: Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T5, T7, T9
skills/test-quality/conditions.mjs:106 "isTs" true: T9
skills/test-quality/conditions.mjs:106 "isTs" false: T9
skills/test-quality/conditions.mjs:106 "i > 0" true: T9
skills/test-quality/conditions.mjs:106 "i > 0" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:106 "joined(i)" true: T9
skills/test-quality/conditions.mjs:106 "joined(i)" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:107 "T[i].t === 'id'" true: T9
skills/test-quality/conditions.mjs:107 "T[i].t === 'id'" false: Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T5, T7, T9
skills/test-quality/conditions.mjs:107 "JOIN_WORDS.has(T[i].v)" true: T9
skills/test-quality/conditions.mjs:107 "JOIN_WORDS.has(T[i].v)" false: T9
skills/test-quality/conditions.mjs:107 "['num', 'str', 're', 'jsx'].includes(T[i].t)" true: T9
skills/test-quality/conditions.mjs:107 "['num', 'str', 're', 'jsx'].includes(T[i].t)" false: Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T5, T7, T9
skills/test-quality/conditions.mjs:107 "is(i, '!')" true: T9
skills/test-quality/conditions.mjs:107 "is(i, '!')" false: Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T5, T7, T9
skills/test-quality/conditions.mjs:107 "nonNull(i)" true: T9
skills/test-quality/conditions.mjs:107 "nonNull(i)" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:108 "endsValue(a)" true: Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T5, T7, T9
skills/test-quality/conditions.mjs:108 "endsValue(a)" false: Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T5, T7, T9
skills/test-quality/conditions.mjs:108 "startsValue(b)" true: T9
skills/test-quality/conditions.mjs:108 "startsValue(b)" false: Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T5, T7, T9
skills/test-quality/conditions.mjs:108 "is(a, '}')" true: T2, T9
skills/test-quality/conditions.mjs:108 "is(a, '}')" false: Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T5, T7, T9
skills/test-quality/conditions.mjs:108 "is(b, '(')" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:108 "is(b, '(')" false: T2, T9
skills/test-quality/conditions.mjs:109 "T[i].t === 'p'" true: Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T5, T7, T9
skills/test-quality/conditions.mjs:109 "T[i].t === 'p'" false: Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T5, T6, T7, T9
skills/test-quality/conditions.mjs:109 "STOP.has(T[i].v)" true: CaseFlags, BugUi, T2, T5, T7, T9
skills/test-quality/conditions.mjs:109 "STOP.has(T[i].v)" false: Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T5, T7, T9
skills/test-quality/conditions.mjs:109 "is(i, '>')" true: Cases, CaseFlags, T5, T9
skills/test-quality/conditions.mjs:109 "is(i, '>')" false: Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T5, T7, T9
skills/test-quality/conditions.mjs:109 "is(i - 1, '>=')" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:109 "is(i - 1, '>=')" false: Cases, CaseFlags, T5, T9
skills/test-quality/conditions.mjs:109 "T[i].t === 'tplm'" true: T9
skills/test-quality/conditions.mjs:109 "T[i].t === 'tplm'" false: Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T5, T6, T7, T9
skills/test-quality/conditions.mjs:109 "T[i].t === 'id'" true: Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T5, T6, T7, T9
skills/test-quality/conditions.mjs:109 "T[i].t === 'id'" false: Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T5, T6, T7, T9
skills/test-quality/conditions.mjs:109 "STOP_WORDS.has(T[i].v)" true: CaseFlags, T5, T9
skills/test-quality/conditions.mjs:109 "STOP_WORDS.has(T[i].v)" false: Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T5, T6, T7, T9
skills/test-quality/conditions.mjs:112 "i >= 0" some rounds: Cases, CaseFlags, BugUi, T2, T5, T6, T7, T9
skills/test-quality/conditions.mjs:112 "i >= 0" no round: cannot be told
skills/test-quality/conditions.mjs:113 "closeOf(i) > i" true: Cases, T6, T9
skills/test-quality/conditions.mjs:113 "closeOf(i) > i" false: Cases, CaseFlags, BugUi, T2, T5, T6, T7, T9
skills/test-quality/conditions.mjs:113 "stops(i)" true: CaseFlags, BugUi, T2, T5, T7, T9
skills/test-quality/conditions.mjs:113 "stops(i)" false: Cases, CaseFlags, BugUi, T2, T5, T6, T7, T9
skills/test-quality/conditions.mjs:113 "lo < k" true: Cases, CaseFlags, BugUi, T2, T5, T7, T9
skills/test-quality/conditions.mjs:113 "lo < k" false: Cases, CaseFlags, BugUi, T2, T5, T6, T7, T9
skills/test-quality/conditions.mjs:113 "newStatement(i, lo)" true: T2, T9
skills/test-quality/conditions.mjs:113 "newStatement(i, lo)" false: Cases, CaseFlags, BugUi, T2, T5, T7, T9
skills/test-quality/conditions.mjs:114 "M[i] < i" true: BugUi, T2, T7, T9
skills/test-quality/conditions.mjs:114 "M[i] < i" false: Cases, CaseFlags, BugUi, T2, T5, T6, T7, T9
skills/test-quality/conditions.mjs:114 "is(i, '}')" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:114 "is(i, '}')" false: BugUi, T2, T7, T9
skills/test-quality/conditions.mjs:114 "lo === k" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:114 "lo === k" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:121 "i < T.length && !(M[i] < i) && !stops(i) && !until(i) && !(l..." some rounds: Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T5, T6, T7, T9
skills/test-quality/conditions.mjs:121 "i < T.length && !(M[i] < i) && !stops(i) && !until(i) && !(l..." no round: cannot be told
skills/test-quality/conditions.mjs:121 "i < T.length" true: Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T5, T6, T7, T9
skills/test-quality/conditions.mjs:121 "i < T.length" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:121 "M[i] < i" true: Cases, RealCases, Unreached, T6, T9
skills/test-quality/conditions.mjs:121 "M[i] < i" false: Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T5, T6, T7, T9
skills/test-quality/conditions.mjs:121 "stops(i)" true: CaseFlags, BugUi, T2, T5, T7, T9
skills/test-quality/conditions.mjs:121 "stops(i)" false: Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T5, T6, T7, T9
skills/test-quality/conditions.mjs:121 "until(i)" true: T9
skills/test-quality/conditions.mjs:121 "until(i)" false: Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T5, T6, T7, T9
skills/test-quality/conditions.mjs:121 "last > k" true: Cases, RealCases, Unreached, CaseFlags, T5, T9
skills/test-quality/conditions.mjs:121 "last > k" false: Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T5, T6, T7, T9
skills/test-quality/conditions.mjs:121 "newStatement(last, i)" true: T9
skills/test-quality/conditions.mjs:121 "newStatement(last, i)" false: Cases, RealCases, Unreached, CaseFlags, T5, T9
skills/test-quality/conditions.mjs:126 "T[i]?.t === 'id'" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:126 "T[i]?.t === 'id'" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:126 "is(i - 1, '.')" true: Measure, Function, Once, Down, Service, Accept, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T6, T7, T9
skills/test-quality/conditions.mjs:126 "is(i - 1, '.')" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:126 "is(i - 1, '?.')" true: T9
skills/test-quality/conditions.mjs:126 "is(i - 1, '?.')" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:126 "is(i + 1, ':')" true: T2, T9
skills/test-quality/conditions.mjs:126 "is(i + 1, ':')" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:129 "kindOf(i) === 'for'" true: T9
skills/test-quality/conditions.mjs:129 "kindOf(i) === 'for'" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:129 "word(i + 1, 'await')" true: T9
skills/test-quality/conditions.mjs:129 "word(i + 1, 'await')" false: T9
skills/test-quality/conditions.mjs:129 "is(open, '(')" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:129 "is(open, '(')" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:130 "close > 0" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:130 "close > 0" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:132 "T[i + 1]?.t === 'id'" true: T9
skills/test-quality/conditions.mjs:132 "T[i + 1]?.t === 'id'" false: T9
skills/test-quality/conditions.mjs:133 "i < 1" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:133 "i < 1" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:138 "T[i]" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:138 "T[i]" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:139 "is(i, '{')" true: Down, Accept, T9
skills/test-quality/conditions.mjs:139 "is(i, '{')" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:140 "h" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:140 "h" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:140 "kind === 'if'" true: Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:140 "kind === 'if'" false: Measure, Function, Once, Accept, T9
skills/test-quality/conditions.mjs:140 "word(e, 'else')" true: T9
skills/test-quality/conditions.mjs:140 "word(e, 'else')" false: Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:141 "h" true: Measure, Function, Once, Accept, T9
skills/test-quality/conditions.mjs:141 "h" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:141 "kind === 'for'" true: T9
skills/test-quality/conditions.mjs:141 "kind === 'for'" false: Measure, Function, Once, Accept, T9
skills/test-quality/conditions.mjs:141 "kind === 'while'" true: Measure, Function, Once, Accept, T9
skills/test-quality/conditions.mjs:141 "kind === 'while'" false: T9
skills/test-quality/conditions.mjs:141 "kind === 'switch'" true: T9
skills/test-quality/conditions.mjs:141 "kind === 'switch'" false: T9
skills/test-quality/conditions.mjs:141 "kind === 'with'" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:141 "kind === 'with'" false: T9
skills/test-quality/conditions.mjs:142 "kind === 'do'" true: T9
skills/test-quality/conditions.mjs:142 "kind === 'do'" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:142 "word(e, 'while')" true: T9
skills/test-quality/conditions.mjs:142 "word(e, 'while')" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:142 "is(w, ';')" true: T9
skills/test-quality/conditions.mjs:142 "is(w, ';')" false: T9
skills/test-quality/conditions.mjs:143 "kind === 'try'" true: T9
skills/test-quality/conditions.mjs:143 "kind === 'try'" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:143 "word(e, 'catch')" true: T9
skills/test-quality/conditions.mjs:143 "word(e, 'catch')" false: T9
skills/test-quality/conditions.mjs:143 "is(e + 1, '(')" true: T9
skills/test-quality/conditions.mjs:143 "is(e + 1, '(')" false: T9
skills/test-quality/conditions.mjs:143 "word(e, 'finally')" true: T9
skills/test-quality/conditions.mjs:143 "word(e, 'finally')" false: T9
skills/test-quality/conditions.mjs:144 "T[i].t === 'id'" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:144 "T[i].t === 'id'" false: T9
skills/test-quality/conditions.mjs:144 "is(i + 1, ':')" true: T9
skills/test-quality/conditions.mjs:144 "is(i + 1, ':')" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:148 "j < T.length && !(M[j] < j)" some rounds: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:148 "j < T.length && !(M[j] < j)" no round: cannot be told
skills/test-quality/conditions.mjs:148 "j < T.length" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:148 "j < T.length" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:148 "M[j] < j" true: T9
skills/test-quality/conditions.mjs:148 "M[j] < j" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:149 "is(j, ';')" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:149 "is(j, ';')" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:150 "j > i" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:150 "j > i" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:150 "newLine(j)" true: T9
skills/test-quality/conditions.mjs:150 "newLine(j)" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:150 "endsValue(j - 1)" true: T9
skills/test-quality/conditions.mjs:150 "endsValue(j - 1)" false: T9
skills/test-quality/conditions.mjs:150 "is(j - 1, '++')" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:150 "is(j - 1, '++')" false: T9
skills/test-quality/conditions.mjs:150 "is(j - 1, '--')" true: T9
skills/test-quality/conditions.mjs:150 "is(j - 1, '--')" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:150 "startsValue(j)" true: T9
skills/test-quality/conditions.mjs:150 "startsValue(j)" false: T9
skills/test-quality/conditions.mjs:150 "is(j, '{')" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:150 "is(j, '{')" false: T9
skills/test-quality/conditions.mjs:158 "['if', 'for', 'while'].includes(kindOf(i))" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:158 "['if', 'for', 'while'].includes(kindOf(i))" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:159 "h" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:159 "h" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:159 "kindOf(i) === 'if'" true: Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:159 "kindOf(i) === 'if'" false: Measure, Function, Once, Accept, T9
skills/test-quality/conditions.mjs:159 "word(e, 'else')" true: T9
skills/test-quality/conditions.mjs:159 "word(e, 'else')" false: Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:159 "word(i, 'do')" true: T9
skills/test-quality/conditions.mjs:159 "word(i, 'do')" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:164 "JUMPS.has(kind)" true: Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:164 "JUMPS.has(kind)" false: Down, Accept, T9
skills/test-quality/conditions.mjs:165 "is(i, '{')" true: Down, Accept, T9
skills/test-quality/conditions.mjs:165 "is(i, '{')" false: Down, Accept, T9
skills/test-quality/conditions.mjs:167 "last >= closeOf(i)" true: T9
skills/test-quality/conditions.mjs:167 "last >= closeOf(i)" false: Down, Accept, T9
skills/test-quality/conditions.mjs:168 "k < closeOf(i)" some rounds: Down, Accept, T9
skills/test-quality/conditions.mjs:168 "k < closeOf(i)" no round: cannot be told
skills/test-quality/conditions.mjs:171 "kind === 'if'" true: T9
skills/test-quality/conditions.mjs:171 "kind === 'if'" false: Down, Accept, T9
skills/test-quality/conditions.mjs:171 "h" true: T9
skills/test-quality/conditions.mjs:171 "h" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:173 "word(el, 'else')" true: T9
skills/test-quality/conditions.mjs:173 "word(el, 'else')" false: T9
skills/test-quality/conditions.mjs:174 "then" true: T9
skills/test-quality/conditions.mjs:174 "then" false: T9
skills/test-quality/conditions.mjs:174 "other" true: T9
skills/test-quality/conditions.mjs:174 "other" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:176 "k < e" some rounds: Down, Accept, T9
skills/test-quality/conditions.mjs:176 "k < e" no round: cannot be told
skills/test-quality/conditions.mjs:176 "is(k, '{')" true: T9
skills/test-quality/conditions.mjs:176 "is(k, '{')" false: Down, Accept, T9
skills/test-quality/conditions.mjs:176 "isFunction(k)" true: T9
skills/test-quality/conditions.mjs:176 "isFunction(k)" false: T9
skills/test-quality/conditions.mjs:176 "JUMPS.has(kindOf(k))" true: T9
skills/test-quality/conditions.mjs:176 "JUMPS.has(kindOf(k))" false: Down, Accept, T9
skills/test-quality/conditions.mjs:179 "is(i - 1, '=>')" true: T9
skills/test-quality/conditions.mjs:179 "is(i - 1, '=>')" false: T9
skills/test-quality/conditions.mjs:179 "is(i - 1, ')')" true: T9
skills/test-quality/conditions.mjs:179 "is(i - 1, ')')" false: T9
skills/test-quality/conditions.mjs:184 "sum && k < end" some rounds: T9
skills/test-quality/conditions.mjs:184 "sum && k < end" no round: cannot be told
skills/test-quality/conditions.mjs:184 "sum" true: T9
skills/test-quality/conditions.mjs:184 "sum" false: T9
skills/test-quality/conditions.mjs:184 "k < end" true: T9
skills/test-quality/conditions.mjs:184 "k < end" false: T9
skills/test-quality/conditions.mjs:185 "LOOPS.has(kindOf(k))" true: T9
skills/test-quality/conditions.mjs:185 "LOOPS.has(kindOf(k))" false: T9
skills/test-quality/conditions.mjs:187 "m < e" some rounds: T9
skills/test-quality/conditions.mjs:187 "m < e" no round: cannot be told
skills/test-quality/conditions.mjs:187 "kindOf(m) === 'continue'" true: T9
skills/test-quality/conditions.mjs:187 "kindOf(m) === 'continue'" false: T9
skills/test-quality/conditions.mjs:187 "labelled(m)" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:187 "labelled(m)" false: T9
skills/test-quality/conditions.mjs:189 "is(k, '{')" true: T9
skills/test-quality/conditions.mjs:189 "is(k, '{')" false: T9
skills/test-quality/conditions.mjs:189 "isFunction(k)" true: T9
skills/test-quality/conditions.mjs:189 "isFunction(k)" false: T9
skills/test-quality/conditions.mjs:191 "kindOf(k) === 'continue'" true: T9
skills/test-quality/conditions.mjs:191 "kindOf(k) === 'continue'" false: T9
skills/test-quality/conditions.mjs:191 "labelled(k)" true: T9
skills/test-quality/conditions.mjs:191 "labelled(k)" false: T9
skills/test-quality/conditions.mjs:199 "k < end" some rounds: T9
skills/test-quality/conditions.mjs:199 "k < end" no round: cannot be told
skills/test-quality/conditions.mjs:200 "LOOPS.has(kindOf(k))" true: T9
skills/test-quality/conditions.mjs:200 "LOOPS.has(kindOf(k))" false: T9
skills/test-quality/conditions.mjs:201 "own" true: T9
skills/test-quality/conditions.mjs:201 "own" false: T9
skills/test-quality/conditions.mjs:201 "m < e" some rounds: T9
skills/test-quality/conditions.mjs:201 "m < e" no round: cannot be told
skills/test-quality/conditions.mjs:201 "kindOf(m) === 'break'" true: T9
skills/test-quality/conditions.mjs:201 "kindOf(m) === 'break'" false: T9
skills/test-quality/conditions.mjs:201 "labelled(m)" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:201 "labelled(m)" false: T9
skills/test-quality/conditions.mjs:202 "kindOf(k) === 'break'" true: T9
skills/test-quality/conditions.mjs:202 "kindOf(k) === 'break'" false: T9
skills/test-quality/conditions.mjs:203 "is(k, '{')" true: T9
skills/test-quality/conditions.mjs:203 "is(k, '{')" false: T9
skills/test-quality/conditions.mjs:203 "isFunction(k)" true: T9
skills/test-quality/conditions.mjs:203 "isFunction(k)" false: T9
skills/test-quality/conditions.mjs:208 "lo >= hi" true: T9
skills/test-quality/conditions.mjs:208 "lo >= hi" false: Measure, Function, Once, Accept, T9
skills/test-quality/conditions.mjs:208 "T[body]" true: Measure, Function, Once, Accept, T9
skills/test-quality/conditions.mjs:208 "T[body]" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:208 "literal(lo, hi)" true: T9
skills/test-quality/conditions.mjs:208 "literal(lo, hi)" false: Measure, Function, Once, Accept, T9
skills/test-quality/conditions.mjs:211 "r < e" true: T9
skills/test-quality/conditions.mjs:211 "r < e" false: Measure, Function, Once, Accept, T9
skills/test-quality/conditions.mjs:211 "e > 0" true: Measure, Function, Once, Accept, T9
skills/test-quality/conditions.mjs:211 "e > 0" false: T9
skills/test-quality/conditions.mjs:212 "node.op" true: T9
skills/test-quality/conditions.mjs:212 "node.op" false: Measure, Function, Once, Accept, T9
skills/test-quality/conditions.mjs:213 "more" true: T9
skills/test-quality/conditions.mjs:213 "more" false: T9
skills/test-quality/conditions.mjs:213 "more" null: T9
skills/test-quality/conditions.mjs:213 "more" not null: T9
skills/test-quality/conditions.mjs:214 "node.op === '??'" true: T9
skills/test-quality/conditions.mjs:214 "node.op === '??'" false: T9
skills/test-quality/conditions.mjs:216 "after === undefined" true: T9
skills/test-quality/conditions.mjs:216 "after === undefined" false: T9
skills/test-quality/conditions.mjs:216 "breaks(body)" true: T9
skills/test-quality/conditions.mjs:216 "breaks(body)" false: T9
skills/test-quality/conditions.mjs:220 "i >= 0" some rounds: T9
skills/test-quality/conditions.mjs:220 "i >= 0" no round: cannot be told
skills/test-quality/conditions.mjs:220 "M[i] < i" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:220 "M[i] < i" false: T9
skills/test-quality/conditions.mjs:220 "closeOf(i) > i" true: T9
skills/test-quality/conditions.mjs:220 "closeOf(i) > i" false: T9
skills/test-quality/conditions.mjs:223 "colon < T.length && !(M[colon] < colon) && !is(colon, ';')" some rounds: Cases, CaseFlags, BugUi, T5, T6, T7, T9
skills/test-quality/conditions.mjs:223 "colon < T.length && !(M[colon] < colon) && !is(colon, ';')" no round: cannot be told
skills/test-quality/conditions.mjs:223 "colon < T.length" true: Cases, CaseFlags, BugUi, T5, T6, T7, T9
skills/test-quality/conditions.mjs:223 "colon < T.length" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:223 "M[colon] < colon" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:223 "M[colon] < colon" false: Cases, CaseFlags, BugUi, T5, T6, T7, T9
skills/test-quality/conditions.mjs:223 "is(colon, ';')" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:223 "is(colon, ';')" false: Cases, CaseFlags, BugUi, T5, T6, T7, T9
skills/test-quality/conditions.mjs:224 "is(colon, '?')" true: T9
skills/test-quality/conditions.mjs:224 "is(colon, '?')" false: Cases, CaseFlags, BugUi, T5, T6, T7, T9
skills/test-quality/conditions.mjs:224 "is(colon + 1, ':')" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:224 "is(colon + 1, ':')" false: T9
skills/test-quality/conditions.mjs:225 "is(colon, ':')" true: Cases, CaseFlags, BugUi, T5, T6, T7, T9
skills/test-quality/conditions.mjs:225 "is(colon, ':')" false: Cases, CaseFlags, BugUi, T5, T6, T7, T9
skills/test-quality/conditions.mjs:225 "depth-- === 0" true: Cases, CaseFlags, BugUi, T5, T6, T7, T9
skills/test-quality/conditions.mjs:225 "depth-- === 0" false: T9
skills/test-quality/conditions.mjs:227 "is(colon, ':')" true: Cases, CaseFlags, BugUi, T5, T6, T7, T9
skills/test-quality/conditions.mjs:227 "is(colon, ':')" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:230 "is(k + 1, ':')" true: T9
skills/test-quality/conditions.mjs:230 "is(k + 1, ':')" false: Cases, CaseFlags, BugUi, T5, T6, T7, T9
skills/test-quality/conditions.mjs:230 "T[k + 1]" true: Cases, CaseFlags, BugUi, T5, T6, T7, T9
skills/test-quality/conditions.mjs:230 "T[k + 1]" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:231 "isTs" true: T9
skills/test-quality/conditions.mjs:231 "isTs" false: Cases, CaseFlags, BugUi, T5, T6, T7, T9
skills/test-quality/conditions.mjs:231 "joined(k)" true: T9
skills/test-quality/conditions.mjs:231 "joined(k)" false: T9
skills/test-quality/conditions.mjs:231 "is(k + 1, '(')" true: T9
skills/test-quality/conditions.mjs:231 "is(k + 1, '(')" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:231 "['{', ';', ',', '}'].some(v => is(k - 2, v))" true: T9
skills/test-quality/conditions.mjs:231 "['{', ';', ',', '}'].some(v => is(k - 2, v))" false: T9
skills/test-quality/conditions.mjs:231 "newLine(k - 1)" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:231 "newLine(k - 1)" false: T9
skills/test-quality/conditions.mjs:231 "inBraces(k)" true: T9
skills/test-quality/conditions.mjs:231 "inBraces(k)" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:233 "colon < 0" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:233 "colon < 0" false: Cases, CaseFlags, BugUi, T5, T6, T7, T9
skills/test-quality/conditions.mjs:233 "T[colon + 1]" true: Cases, CaseFlags, BugUi, T5, T6, T7, T9
skills/test-quality/conditions.mjs:233 "T[colon + 1]" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:233 "lo === k" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:233 "lo === k" false: Cases, CaseFlags, BugUi, T5, T6, T7, T9
skills/test-quality/conditions.mjs:234 "topLevel(lo, k).some(i => word(i, 'extends'))" true: T9
skills/test-quality/conditions.mjs:234 "topLevel(lo, k).some(i => word(i, 'extends'))" false: Cases, CaseFlags, BugUi, T5, T6, T7, T9
skills/test-quality/conditions.mjs:241 "i < closeOf(open)" some rounds: T9
skills/test-quality/conditions.mjs:241 "i < closeOf(open)" no round: cannot be told
skills/test-quality/conditions.mjs:241 "word(i, 'case')" true: T9
skills/test-quality/conditions.mjs:241 "word(i, 'case')" false: T9
skills/test-quality/conditions.mjs:241 "word(i, 'default')" true: T9
skills/test-quality/conditions.mjs:241 "word(i, 'default')" false: T9
skills/test-quality/conditions.mjs:244 "j < closeOf(open)" some rounds: T9
skills/test-quality/conditions.mjs:244 "j < closeOf(open)" no round: cannot be told
skills/test-quality/conditions.mjs:244 "is(j, '?')" true: T9
skills/test-quality/conditions.mjs:244 "is(j, '?')" false: T9
skills/test-quality/conditions.mjs:244 "is(j, ':')" true: T9
skills/test-quality/conditions.mjs:244 "is(j, ':')" false: T9
skills/test-quality/conditions.mjs:244 "depth-- === 0" true: T9
skills/test-quality/conditions.mjs:244 "depth-- === 0" false: T9
skills/test-quality/conditions.mjs:251 "k" true: T9
skills/test-quality/conditions.mjs:251 "k" false: T9
skills/test-quality/conditions.mjs:251 "ends[k - 1] + 1 === at0" true: T9
skills/test-quality/conditions.mjs:251 "ends[k - 1] + 1 === at0" false: T9
skills/test-quality/conditions.mjs:256 "word(i, 'do')" true: T9
skills/test-quality/conditions.mjs:256 "word(i, 'do')" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:256 "T[i + 1]" true: T9
skills/test-quality/conditions.mjs:256 "T[i + 1]" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:256 "is(i + 1, ':')" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:256 "is(i + 1, ':')" false: T9
skills/test-quality/conditions.mjs:258 "is(i + 1, '{')" true: T9
skills/test-quality/conditions.mjs:258 "is(i + 1, '{')" false: T9
skills/test-quality/conditions.mjs:258 "j < T.length && !word(j, 'while')" some rounds: T9
skills/test-quality/conditions.mjs:258 "j < T.length && !word(j, 'while')" no round: cannot be told
skills/test-quality/conditions.mjs:258 "j < T.length" true: T9
skills/test-quality/conditions.mjs:258 "j < T.length" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:258 "word(j, 'while')" true: T9
skills/test-quality/conditions.mjs:258 "word(j, 'while')" false: T9
skills/test-quality/conditions.mjs:259 "word(j, 'while')" true: T9
skills/test-quality/conditions.mjs:259 "word(j, 'while')" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:264 "from < to" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:264 "from < to" false: T9
skills/test-quality/conditions.mjs:264 "from < T.length" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:264 "from < T.length" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:266 "i < T.length" some rounds: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:266 "i < T.length" no round: cannot be told
skills/test-quality/conditions.mjs:266 "M[i] < i" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:266 "M[i] < i" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:266 "open.length" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:266 "open.length" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:266 "closeOf(i) > i" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:266 "closeOf(i) > i" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:267 "T[i].t === 'p'" true: T9
skills/test-quality/conditions.mjs:267 "T[i].t === 'p'" false: T9
skills/test-quality/conditions.mjs:271 "k < T.length && !(M[k] < k) && !is(k, ';')" some rounds: T9
skills/test-quality/conditions.mjs:271 "k < T.length && !(M[k] < k) && !is(k, ';')" no round: cannot be told
skills/test-quality/conditions.mjs:271 "k < T.length" true: T9
skills/test-quality/conditions.mjs:271 "k < T.length" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:271 "M[k] < k" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:271 "M[k] < k" false: T9
skills/test-quality/conditions.mjs:271 "is(k, ';')" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:271 "is(k, ';')" false: T9
skills/test-quality/conditions.mjs:272 "is(k, '<')" true: T9
skills/test-quality/conditions.mjs:272 "is(k, '<')" false: T9
skills/test-quality/conditions.mjs:272 "closesType(k)" true: T9
skills/test-quality/conditions.mjs:272 "closesType(k)" false: T9
skills/test-quality/conditions.mjs:273 "depth <= 0" true: T9
skills/test-quality/conditions.mjs:273 "depth <= 0" false: T9
skills/test-quality/conditions.mjs:279 "isTs" true: T9
skills/test-quality/conditions.mjs:279 "isTs" false: T9
skills/test-quality/conditions.mjs:279 "is(i, '<')" true: T9
skills/test-quality/conditions.mjs:279 "is(i, '<')" false: T9
skills/test-quality/conditions.mjs:279 "joined(i)" true: T9
skills/test-quality/conditions.mjs:279 "joined(i)" false: T9
skills/test-quality/conditions.mjs:280 "is(j, '(')" true: T9
skills/test-quality/conditions.mjs:280 "is(j, '(')" false: T9
skills/test-quality/conditions.mjs:282 "endsValue(i)" true: T9
skills/test-quality/conditions.mjs:282 "endsValue(i)" false: T9
skills/test-quality/conditions.mjs:282 "closesType(i)" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:282 "closesType(i)" false: T9
skills/test-quality/conditions.mjs:283 "is(j, '<')" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:283 "is(j, '<')" false: T9
skills/test-quality/conditions.mjs:287 "word(i, 'static')" true: T9
skills/test-quality/conditions.mjs:287 "word(i, 'static')" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:287 "is(i + 1, '=')" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:287 "is(i + 1, '=')" false: T9
skills/test-quality/conditions.mjs:289 "is(k, ';')" true: T9
skills/test-quality/conditions.mjs:289 "is(k, ';')" false: T9
skills/test-quality/conditions.mjs:289 "is(k, '=')" true: T9
skills/test-quality/conditions.mjs:289 "is(k, '=')" false: T9
skills/test-quality/conditions.mjs:289 "typed" true: T9
skills/test-quality/conditions.mjs:289 "typed" false: T9
skills/test-quality/conditions.mjs:289 "is(k, '(')" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:289 "is(k, '(')" false: T9
skills/test-quality/conditions.mjs:289 "is(k, '<')" true: T9
skills/test-quality/conditions.mjs:289 "is(k, '<')" false: T9
skills/test-quality/conditions.mjs:289 "k > i + 1" true: T9
skills/test-quality/conditions.mjs:289 "k > i + 1" false: T9
skills/test-quality/conditions.mjs:289 "newLine(k)" true: T9
skills/test-quality/conditions.mjs:289 "newLine(k)" false: T9
skills/test-quality/conditions.mjs:289 "endsType(k - 1)" true: T9
skills/test-quality/conditions.mjs:289 "endsType(k - 1)" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:290 "!is(i + 1, '{') && j < closing[i] && !ends(j)" some rounds: T9
skills/test-quality/conditions.mjs:290 "!is(i + 1, '{') && j < closing[i] && !ends(j)" no round: cannot be told
skills/test-quality/conditions.mjs:290 "is(i + 1, '{')" true: T9
skills/test-quality/conditions.mjs:290 "is(i + 1, '{')" false: T9
skills/test-quality/conditions.mjs:290 "j < closing[i]" true: T9
skills/test-quality/conditions.mjs:290 "j < closing[i]" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:290 "ends(j)" true: T9
skills/test-quality/conditions.mjs:290 "ends(j)" false: T9
skills/test-quality/conditions.mjs:290 "typed" true: cannot be told
skills/test-quality/conditions.mjs:290 "typed" false: cannot be told
skills/test-quality/conditions.mjs:291 "is(j, '(')" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:291 "is(j, '(')" false: T9
skills/test-quality/conditions.mjs:291 "is(j, '<')" true: T9
skills/test-quality/conditions.mjs:291 "is(j, '<')" false: T9
skills/test-quality/conditions.mjs:292 "statics.get(closing[i])" null: T9
skills/test-quality/conditions.mjs:292 "statics.get(closing[i])" not null: T9
skills/test-quality/conditions.mjs:292 "is(j, '=')" true: T9
skills/test-quality/conditions.mjs:292 "is(j, '=')" false: T9
skills/test-quality/conditions.mjs:292 "is(i + 1, '{')" true: T9
skills/test-quality/conditions.mjs:292 "is(i + 1, '{')" false: T9
skills/test-quality/conditions.mjs:295 "is(i, '{')" true: T9
skills/test-quality/conditions.mjs:295 "is(i, '{')" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:295 "word(i - 1, 'static')" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:295 "word(i - 1, 'static')" false: T9
skills/test-quality/conditions.mjs:297 "T[i].t === 'p'" true: Cases, RealCases, Unreached, T2, T9
skills/test-quality/conditions.mjs:297 "T[i].t === 'p'" false: Cases, RealCases, Unreached, T2, T9
skills/test-quality/conditions.mjs:297 "LOGICAL.has(T[i].v)" true: T9
skills/test-quality/conditions.mjs:297 "LOGICAL.has(T[i].v)" false: Cases, RealCases, Unreached, T2, T9
skills/test-quality/conditions.mjs:297 "is(i, '&&')" true: T9
skills/test-quality/conditions.mjs:297 "is(i, '&&')" false: T9
skills/test-quality/conditions.mjs:300 "is(i + 1, '<')" true: T9
skills/test-quality/conditions.mjs:300 "is(i + 1, '<')" false: T9
skills/test-quality/conditions.mjs:303 "is(j, '.')" true: T9
skills/test-quality/conditions.mjs:303 "is(j, '.')" false: T9
skills/test-quality/conditions.mjs:303 "is(j, '?.')" true: T9
skills/test-quality/conditions.mjs:303 "is(j, '?.')" false: T9
skills/test-quality/conditions.mjs:303 "is(j, '(')" true: T9
skills/test-quality/conditions.mjs:303 "is(j, '(')" false: T9
skills/test-quality/conditions.mjs:303 "is(j, '[')" true: T9
skills/test-quality/conditions.mjs:303 "is(j, '[')" false: T9
skills/test-quality/conditions.mjs:303 "j < T.length" true: T9
skills/test-quality/conditions.mjs:303 "j < T.length" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:303 "nonNull(j)" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:303 "nonNull(j)" false: T9
skills/test-quality/conditions.mjs:304 "is(j, '.')" true: T9
skills/test-quality/conditions.mjs:304 "is(j, '.')" false: T9
skills/test-quality/conditions.mjs:304 "is(j, '?.')" true: T9
skills/test-quality/conditions.mjs:304 "is(j, '?.')" false: T9
skills/test-quality/conditions.mjs:311 "j < T.length && !(M[j] < j) && ![';', ',', '=', '=>'].some(v..." some rounds: T9
skills/test-quality/conditions.mjs:311 "j < T.length && !(M[j] < j) && ![';', ',', '=', '=>'].some(v..." no round: cannot be told
skills/test-quality/conditions.mjs:311 "j < T.length" true: T9
skills/test-quality/conditions.mjs:311 "j < T.length" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:311 "M[j] < j" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:311 "M[j] < j" false: T9
skills/test-quality/conditions.mjs:311 "[';', ',', '=', '=>'].some(v => is(j, v))" true: T9
skills/test-quality/conditions.mjs:311 "[';', ',', '=', '=>'].some(v => is(j, v))" false: T9
skills/test-quality/conditions.mjs:311 "j > i + 1" true: T9
skills/test-quality/conditions.mjs:311 "j > i + 1" false: T9
skills/test-quality/conditions.mjs:311 "endsType(j - 1)" true: T9
skills/test-quality/conditions.mjs:311 "endsType(j - 1)" false: T9
skills/test-quality/conditions.mjs:311 "is(j, '{')" true: T9
skills/test-quality/conditions.mjs:311 "is(j, '{')" false: T9
skills/test-quality/conditions.mjs:311 "newLine(j)" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:311 "newLine(j)" false: T9
skills/test-quality/conditions.mjs:316 "c < T.length" some rounds: Measure, Function, Once, Accept, T9
skills/test-quality/conditions.mjs:316 "c < T.length" no round: Measure, Function, Once, Down, Service, Accept, Cases, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:317 "isTs" true: T9
skills/test-quality/conditions.mjs:317 "isTs" false: Measure, Function, Once, Accept, T9
skills/test-quality/conditions.mjs:317 "is(c + 1, ':')" true: T9
skills/test-quality/conditions.mjs:317 "is(c + 1, ':')" false: T9
skills/test-quality/conditions.mjs:318 "is(c, ')')" true: T9
skills/test-quality/conditions.mjs:318 "is(c, ')')" false: Measure, Function, Once, Accept, T9
skills/test-quality/conditions.mjs:318 "is(after, '=>')" true: T9
skills/test-quality/conditions.mjs:318 "is(after, '=>')" false: T9
skills/test-quality/conditions.mjs:318 "is(after, '{')" true: T9
skills/test-quality/conditions.mjs:318 "is(after, '{')" false: T9
skills/test-quality/conditions.mjs:318 "after > c + 1" true: T9
skills/test-quality/conditions.mjs:318 "after > c + 1" false: T9
skills/test-quality/conditions.mjs:318 "isFunction(after)" true: T9
skills/test-quality/conditions.mjs:318 "isFunction(after)" false: T9
skills/test-quality/conditions.mjs:319 "is(c, '}')" true: Measure, Function, Once, Accept, T9
skills/test-quality/conditions.mjs:319 "is(c, '}')" false: T9
skills/test-quality/conditions.mjs:319 "PATTERN_AFTER.some(v => is(before, v))" true: T9
skills/test-quality/conditions.mjs:319 "PATTERN_AFTER.some(v => is(before, v))" false: Measure, Function, Once, Accept, T9
skills/test-quality/conditions.mjs:319 "DECLARES.some(v => word(before, v))" true: T9
skills/test-quality/conditions.mjs:319 "DECLARES.some(v => word(before, v))" false: Measure, Function, Once, Accept, T9
skills/test-quality/conditions.mjs:320 "after === c + 1" true: T9
skills/test-quality/conditions.mjs:320 "after === c + 1" false: T9
skills/test-quality/conditions.mjs:320 "DECLARES.some(v => word(before, v))" true: T9
skills/test-quality/conditions.mjs:320 "DECLARES.some(v => word(before, v))" false: T9
skills/test-quality/conditions.mjs:320 "is(after, '=')" true: T9
skills/test-quality/conditions.mjs:320 "is(after, '=')" false: T9
skills/test-quality/conditions.mjs:320 "word(after, 'of')" true: T9
skills/test-quality/conditions.mjs:320 "word(after, 'of')" false: T9
skills/test-quality/conditions.mjs:326 "h" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:326 "h" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:326 "['if', 'for', 'while'].includes(kind)" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:326 "['if', 'for', 'while'].includes(kind)" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T6, T7, T9
skills/test-quality/conditions.mjs:326 "doWhile.has(i)" true: T9
skills/test-quality/conditions.mjs:326 "doWhile.has(i)" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:326 "T[h.body]" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:326 "T[h.body]" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:327 "kind === 'for'" true: T9
skills/test-quality/conditions.mjs:327 "kind === 'for'" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:329 "kind === 'if'" true: Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:329 "kind === 'if'" false: Measure, Function, Once, Accept, T9
skills/test-quality/conditions.mjs:329 "word(e, 'else')" true: T9
skills/test-quality/conditions.mjs:329 "word(e, 'else')" false: Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:329 "T[e + 1]" true: T9
skills/test-quality/conditions.mjs:329 "T[e + 1]" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:331 "kind === 'while'" true: Measure, Function, Once, Accept, T9
skills/test-quality/conditions.mjs:331 "kind === 'while'" false: Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:332 "semi.length === 2" true: T9
skills/test-quality/conditions.mjs:332 "semi.length === 2" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:333 "doWhile.has(i)" true: T9
skills/test-quality/conditions.mjs:333 "doWhile.has(i)" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:334 "h" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T6, T7, T9
skills/test-quality/conditions.mjs:334 "h" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:334 "kind === 'switch'" true: T9
skills/test-quality/conditions.mjs:334 "kind === 'switch'" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T6, T7, T9
skills/test-quality/conditions.mjs:334 "is(h.body, '{')" true: T9
skills/test-quality/conditions.mjs:334 "is(h.body, '{')" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:337 "k" true: T9
skills/test-quality/conditions.mjs:337 "k" false: T9
skills/test-quality/conditions.mjs:338 "all[k + 1]?.[0]" null: T9
skills/test-quality/conditions.mjs:338 "all[k + 1]?.[0]" not null: T9
skills/test-quality/conditions.mjs:341 "kind === 'catch'" true: T9
skills/test-quality/conditions.mjs:341 "kind === 'catch'" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:341 "kind === 'finally'" true: T9
skills/test-quality/conditions.mjs:341 "kind === 'finally'" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:341 "is(i + 1, '(')" true: T9
skills/test-quality/conditions.mjs:341 "is(i + 1, '(')" false: T9
skills/test-quality/conditions.mjs:342 "is(i, '?.')" true: T9
skills/test-quality/conditions.mjs:342 "is(i, '?.')" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:342 "T[i + 1]" true: T9
skills/test-quality/conditions.mjs:342 "T[i + 1]" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:343 "is(i, '=')" true: Measure, Function, Once, Down, Service, Accept, Cases, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:343 "is(i, '=')" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:343 "T[i + 1]" true: Measure, Function, Once, Down, Service, Accept, Cases, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:343 "T[i + 1]" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:343 "isDefault(i)" true: T9
skills/test-quality/conditions.mjs:343 "isDefault(i)" false: Measure, Function, Once, Down, Service, Accept, Cases, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:344 "is(i, '?')" true: Cases, CaseFlags, BugUi, T5, T6, T7, T9
skills/test-quality/conditions.mjs:344 "is(i, '?')" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:344 "colon > 0" true: Cases, CaseFlags, BugUi, T5, T6, T7, T9
skills/test-quality/conditions.mjs:344 "colon > 0" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:345 "T[i].t === 'p'" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:345 "T[i].t === 'p'" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:345 "LOGICAL.has(T[i].v)" true: Cases, RealCases, Unreached, T2, T9
skills/test-quality/conditions.mjs:345 "LOGICAL.has(T[i].v)" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:346 "is(i, '{')" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:346 "is(i, '{')" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:346 "i === 0" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:346 "i === 0" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:346 "is(i - 1, ';')" true: T9
skills/test-quality/conditions.mjs:346 "is(i - 1, ';')" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:346 "is(i - 1, '{')" true: T9
skills/test-quality/conditions.mjs:346 "is(i - 1, '{')" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:347 "direct.has(i)" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:347 "direct.has(i)" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:347 "doWhile.has(i)" true: T9
skills/test-quality/conditions.mjs:347 "doWhile.has(i)" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:347 "block" true: T9
skills/test-quality/conditions.mjs:347 "block" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:347 "h" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:347 "h" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:347 "['if', 'for', 'while', 'switch'].includes(kind)" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:347 "['if', 'for', 'while', 'switch'].includes(kind)" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T6, T7, T9
skills/test-quality/conditions.mjs:347 "kind === 'do'" true: T9
skills/test-quality/conditions.mjs:347 "kind === 'do'" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:347 "kind === 'try'" true: T9
skills/test-quality/conditions.mjs:347 "kind === 'try'" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:347 "T[i + 1]" true: T9
skills/test-quality/conditions.mjs:347 "T[i + 1]" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:349 "e >= closing[i]" true: T9
skills/test-quality/conditions.mjs:349 "e >= closing[i]" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:349 "word(e, 'case')" true: T9
skills/test-quality/conditions.mjs:349 "word(e, 'case')" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:349 "word(e, 'default')" true: T9
skills/test-quality/conditions.mjs:349 "word(e, 'default')" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:350 "kind === 'for'" true: T9
skills/test-quality/conditions.mjs:350 "kind === 'for'" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:350 "word(h.open + 1, 'let')" true: T9
skills/test-quality/conditions.mjs:350 "word(h.open + 1, 'let')" false: T9
skills/test-quality/conditions.mjs:350 "T.slice(i, e).some((_, k) => is(i + k, '=>') || word(i + k, ..." true: T9
skills/test-quality/conditions.mjs:350 "T.slice(i, e).some((_, k) => is(i + k, '=>') || word(i + k, ..." false: T9
skills/test-quality/conditions.mjs:350 "is(i + k, '=>')" true: T9
skills/test-quality/conditions.mjs:350 "is(i + k, '=>')" false: T9
skills/test-quality/conditions.mjs:350 "word(i + k, 'function')" true: T9
skills/test-quality/conditions.mjs:350 "word(i + k, 'function')" false: T9
skills/test-quality/conditions.mjs:350 "is(i + k, '{')" true: T9
skills/test-quality/conditions.mjs:350 "is(i + k, '{')" false: T9
skills/test-quality/conditions.mjs:350 "is(i + k - 1, ')')" true: T9
skills/test-quality/conditions.mjs:350 "is(i + k - 1, ')')" false: T9
skills/test-quality/conditions.mjs:354 "kind === 'do'" true: T9
skills/test-quality/conditions.mjs:354 "kind === 'do'" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:359 "i < T.length" some rounds: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:359 "i < T.length" no round: cannot be told
skills/test-quality/conditions.mjs:360 "open.length && open.at(-1).to <= i" some rounds: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:360 "open.length && open.at(-1).to <= i" no round: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:360 "open.length" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:360 "open.length" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:360 "open.at(-1).to <= i" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:360 "open.at(-1).to <= i" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T2, T3, T5, T6, T9
skills/test-quality/conditions.mjs:364 "place[i]?.loose" true: T9
skills/test-quality/conditions.mjs:364 "place[i]?.loose" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:368 "is(i, '?')" true: Cases, CaseFlags, BugUi, T5, T6, T7, T9
skills/test-quality/conditions.mjs:368 "is(i, '?')" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:369 "T[i].t === 'p'" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:369 "T[i].t === 'p'" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:369 "ASSIGNS[T[i].v]" true: T9
skills/test-quality/conditions.mjs:369 "ASSIGNS[T[i].v]" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:369 "startOf(i) < i" true: T9
skills/test-quality/conditions.mjs:369 "startOf(i) < i" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:370 "ASSIGNS[T[i].v] === 'nullish'" true: T9
skills/test-quality/conditions.mjs:370 "ASSIGNS[T[i].v] === 'nullish'" false: T9
skills/test-quality/conditions.mjs:371 "flow(i).hi(at) > 0" true: T9
skills/test-quality/conditions.mjs:371 "flow(i).hi(at) > 0" false: T9
skills/test-quality/conditions.mjs:373 "h" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:373 "h" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:375 "kind === 'if'" true: Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:375 "kind === 'if'" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T6, T7, T9
skills/test-quality/conditions.mjs:375 "T[body]" true: Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:375 "T[body]" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:375 "close > open + 1" true: Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:375 "close > open + 1" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:377 "word(e, 'else')" true: T9
skills/test-quality/conditions.mjs:377 "word(e, 'else')" false: Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:377 "T[e + 1]" true: T9
skills/test-quality/conditions.mjs:377 "T[e + 1]" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:378 "conts.has(i)" true: Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:378 "conts.has(i)" false: T9
skills/test-quality/conditions.mjs:379 "over" true: Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/conditions.mjs:379 "over" false: T9
skills/test-quality/conditions.mjs:382 "doWhile.has(i)" true: T9
skills/test-quality/conditions.mjs:382 "doWhile.has(i)" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T6, T7, T9
skills/test-quality/conditions.mjs:382 "close > open + 1" true: T9
skills/test-quality/conditions.mjs:382 "close > open + 1" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:384 "more" true: T9
skills/test-quality/conditions.mjs:384 "more" false: T9
skills/test-quality/conditions.mjs:386 "after === undefined" true: T9
skills/test-quality/conditions.mjs:386 "after === undefined" false: T9
skills/test-quality/conditions.mjs:386 "breaks(start + 1)" true: T9
skills/test-quality/conditions.mjs:386 "breaks(start + 1)" false: T9
skills/test-quality/conditions.mjs:389 "kind === 'while'" true: Measure, Function, Once, Accept, T9
skills/test-quality/conditions.mjs:389 "kind === 'while'" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T6, T7, T9
skills/test-quality/conditions.mjs:390 "kind === 'for'" true: T9
skills/test-quality/conditions.mjs:390 "kind === 'for'" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T6, T7, T9
skills/test-quality/conditions.mjs:392 "semi.length === 2" true: T9
skills/test-quality/conditions.mjs:392 "semi.length === 2" false: T9
skills/test-quality/conditions.mjs:393 "kind === 'switch'" true: T9
skills/test-quality/conditions.mjs:393 "kind === 'switch'" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T6, T7, T9
skills/test-quality/conditions.mjs:393 "is(body, '{')" true: T9
skills/test-quality/conditions.mjs:393 "is(body, '{')" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:398 "M[i] < i" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:398 "M[i] < i" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:398 "closeOf(i) > i" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:398 "closeOf(i) > i" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:399 "T[i].t === 'p'" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:399 "T[i].t === 'p'" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:401 "used.has(i)" true: Cases, RealCases, Unreached, T9
skills/test-quality/conditions.mjs:401 "used.has(i)" false: T2, T9
skills/test-quality/conditions.mjs:403 "lo < i" true: T2, T9
skills/test-quality/conditions.mjs:403 "lo < i" false: T9
skills/test-quality/conditions.mjs:403 "hi > i + 1" true: T2, T9
skills/test-quality/conditions.mjs:403 "hi > i + 1" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:413 "staticsAt" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:413 "staticsAt" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:413 "[OWN, STATIC].includes(f.functionName)" true: T9
skills/test-quality/conditions.mjs:413 "[OWN, STATIC].includes(f.functionName)" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:414 "f.functionName === STATIC" true: T9
skills/test-quality/conditions.mjs:414 "f.functionName === STATIC" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:417 "list" true: T9
skills/test-quality/conditions.mjs:417 "list" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:417 "made.has(list)" true: T9
skills/test-quality/conditions.mjs:417 "made.has(list)" false: T9
skills/test-quality/conditions.mjs:419 "f.functionName === OWN" true: T9
skills/test-quality/conditions.mjs:419 "f.functionName === OWN" false: T9
skills/test-quality/conditions.mjs:419 "i" true: T9
skills/test-quality/conditions.mjs:419 "i" false: T9
skills/test-quality/conditions.mjs:432 "counts[offset]" null: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:432 "counts[offset]" not null: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T2, T3, T5, T6, T9
skills/test-quality/conditions.mjs:432 "inside[offset]" null: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:432 "inside[offset]" not null: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T2, T3, T5, T6, T9
skills/test-quality/conditions.mjs:434 "n" some rounds: Down, Accept, Cases, RealCases, Unreached, T9
skills/test-quality/conditions.mjs:434 "n" no round: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T2, T3, T5, T6
skills/test-quality/conditions.mjs:434 "fn(n.pos) === fn(offset)" true: Down, Accept, Cases, RealCases, Unreached, T9
skills/test-quality/conditions.mjs:434 "fn(n.pos) === fn(offset)" false: T9
skills/test-quality/conditions.mjs:434 "n.of" true: T9
skills/test-quality/conditions.mjs:434 "n.of" false: Down, Accept, Cases, RealCases, Unreached, T9
skills/test-quality/conditions.mjs:435 "whole[fn(offset)]?.r.count" null: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:435 "whole[fn(offset)]?.r.count" not null: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T2, T3, T5, T6, T9
skills/test-quality/conditions.mjs:442 "r" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:442 "r" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:444 "at" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T2, T3, T5, T6, T9
skills/test-quality/conditions.mjs:444 "at" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:444 "n" null: Measure, Function, Once, Accept, T9
skills/test-quality/conditions.mjs:444 "n" not null: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T2, T3, T5, T6, T9
skills/test-quality/conditions.mjs:445 "sum === 0" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T3, T6, T7, T9
skills/test-quality/conditions.mjs:445 "sum === 0" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T2, T3, T5, T6, T9
skills/test-quality/conditions.mjs:445 "each.includes(null)" true: Measure, Function, Once, Accept, T9
skills/test-quality/conditions.mjs:445 "each.includes(null)" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugUi, T2, T3, T6, T7, T9
skills/test-quality/conditions.mjs:454 "lengths.has(f)" true: Down, Service, Accept, Cases, RealCases, Unreached, T2, T3
skills/test-quality/conditions.mjs:454 "lengths.has(f)" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:457 "x.ranges[0]?.endOffset" null: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:457 "x.ranges[0]?.endOffset" not null: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:457 "url.startsWith('file:')" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:457 "url.startsWith('file:')" false: T9
skills/test-quality/conditions.mjs:458 "more === 0" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:458 "more === 0" false: T9
skills/test-quality/conditions.mjs:458 "/ts$/.test(f)" true: T9
skills/test-quality/conditions.mjs:458 "/ts$/.test(f)" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:458 "more === a" true: T9
skills/test-quality/conditions.mjs:458 "more === a" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:467 "names.some(b => text.includes(b))" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:467 "names.some(b => text.includes(b))" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T3, T6, T7, T9
skills/test-quality/conditions.mjs:470 "doc?.result" null: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T6, T7
skills/test-quality/conditions.mjs:470 "doc?.result" not null: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:471 "byUrl.get(s.url)" null: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:471 "byUrl.get(s.url)" not null: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:472 "file" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:472 "file" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:472 "sameCode(file, s)" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/conditions.mjs:472 "sameCode(file, s)" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:487 "counts[i] === null" true: T9
skills/test-quality/conditions.mjs:487 "counts[i] === null" false: Cases, RealCases, Unreached, CaseFlags, T5, T9
skills/test-quality/conditions.mjs:488 "counts[i] !== 0" true: Cases, RealCases, Unreached, CaseFlags, T5, T9
skills/test-quality/conditions.mjs:488 "counts[i] !== 0" false: Cases, RealCases, Unreached, CaseFlags, T9
skills/test-quality/conditions.mjs:488 "tags.some(t => t.line === c.line && t.check === 'Condition' ..." true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:488 "tags.some(t => t.line === c.line && t.check === 'Condition' ..." false: Cases, RealCases, Unreached, CaseFlags, T9
skills/test-quality/conditions.mjs:488 "t.line === c.line" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:488 "t.line === c.line" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:488 "t.check === 'Condition'" true: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/conditions.mjs:488 "t.check === 'Condition'" false: no real run (a rare shape of source code that the code of the scenes does not have; the tests that the mutation gate checked run it on CI)
skills/test-quality/parse.mjs:134 "c === '/'" true: T9
skills/test-quality/parse.mjs:134 "c === '/'" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/parse.mjs:134 "exprStart(prevTok())" true: T9
skills/test-quality/parse.mjs:134 "exprStart(prevTok())" false: T9
skills/test-quality/parse.mjs:134 "prevTok() === headEnd" true: T9
skills/test-quality/parse.mjs:134 "prevTok() === headEnd" false: T9
skills/test-quality/parse.mjs:159 "p === '('" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/parse.mjs:159 "p === '('" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/parse.mjs:159 "prevTok()?.t === 'id'" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/parse.mjs:159 "prevTok()?.t === 'id'" false: Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T3, T5, T6, T7, T9
skills/test-quality/parse.mjs:159 "HEAD_WORDS.has(prevTok().v)" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/parse.mjs:159 "HEAD_WORDS.has(prevTok().v)" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/parse.mjs:161 "p === ')'" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/parse.mjs:161 "p === ')'" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/test-quality/parse.mjs:161 "heads.pop()" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, T3, T5, T6, T9
skills/test-quality/parse.mjs:161 "heads.pop()" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, CaseFlags, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7, T9
skills/verify/baseline.mjs:17 "base" true: T6
skills/verify/baseline.mjs:17 "base" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/baseline.mjs:17 "base.error === undefined" true: T6
skills/verify/baseline.mjs:17 "base.error === undefined" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/bugs.mjs:20 "was === taken" true: Down, Accept
skills/verify/bugs.mjs:20 "was === taken" false: Down, Accept, BugTests, BugUi, BugRed, BugLevel, BugFlag, T6, T7
skills/verify/bugs.mjs:20 "n" true: Down, Accept, T6
skills/verify/bugs.mjs:20 "n" false: BugTests, BugUi, BugRed, BugLevel, BugFlag, T6, T7
skills/verify/bugs.mjs:20 "taken.startsWith(n)" true: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/bugs.mjs:20 "taken.startsWith(n)" false: Down, Accept, T6
skills/verify/bugs.mjs:20 "kinds.length" true: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/bugs.mjs:20 "kinds.length" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/bugs.mjs:31 "UI_TOOL.test(source)" true: BugUi, T7
skills/verify/bugs.mjs:31 "UI_TOOL.test(source)" false: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/bugs.mjs:31 "nonEmpty(extra)" true: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/bugs.mjs:31 "nonEmpty(extra)" false: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/bugs.mjs:37 "body" null: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/bugs.mjs:37 "body" not null: Tries, Finds, BugIssue, T8
skills/verify/bugs.mjs:38 "at < 0" true: Tries, Finds, BugIssue
skills/verify/bugs.mjs:38 "at < 0" false: Tries, Finds, BugIssue, T8
skills/verify/bugs.mjs:39 "stop < 0" true: Tries, Finds, BugIssue, T8
skills/verify/bugs.mjs:39 "stop < 0" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/bugs.mjs:40 "m" true: Tries, Finds, BugIssue, T8
skills/verify/bugs.mjs:40 "m" false: Tries, Finds, BugIssue, T8
skills/verify/bugs.mjs:40 "/<[^>]*>/.test(m[1])" true: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/bugs.mjs:40 "/<[^>]*>/.test(m[1])" false: Tries, Finds, BugIssue, T8
skills/verify/bugs.mjs:48 "failed" true: Down, Accept, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T6, T7
skills/verify/bugs.mjs:48 "failed" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/bugs.mjs:48 "f('result') !== 'pass'" true: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/bugs.mjs:48 "f('result') !== 'pass'" false: Down, Accept, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T6, T7
skills/verify/bugs.mjs:48 "f('bug')" true: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/bugs.mjs:48 "f('bug')" false: Down, Accept, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T6, T7
skills/verify/bugs.mjs:48 "f('plan-mistake')" true: T2
skills/verify/bugs.mjs:48 "f('plan-mistake')" false: Down, Accept, BugTests, BugUi, BugRed, BugLevel, BugFlag, T6, T7
skills/verify/bugs.mjs:48 "accepted(failed, f('users accepted') ?? '')" true: Down, Accept
skills/verify/bugs.mjs:48 "accepted(failed, f('users accepted') ?? '')" false: Down, Accept, BugTests, BugUi, BugRed, BugLevel, BugFlag, T6, T7
skills/verify/bugs.mjs:48 "f('users accepted')" null: Down, Accept, BugTests, BugUi, BugRed, BugLevel, BugFlag, T6, T7
skills/verify/bugs.mjs:48 "f('users accepted')" not null: Down, Accept
skills/verify/bugs.mjs:56 "WHERE.includes(bug.where)" true: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/bugs.mjs:56 "WHERE.includes(bug.where)" false: BugUi, T7
skills/verify/bugs.mjs:59 "answer !== undefined" true: BugTests, BugRed, BugLevel, BugFlag
skills/verify/bugs.mjs:59 "answer !== undefined" false: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/bugs.mjs:60 "nonEmpty(answers[answer])" true: BugTests, BugRed, BugLevel, BugFlag
skills/verify/bugs.mjs:60 "nonEmpty(answers[answer])" false: BugTests, BugRed, BugLevel, BugFlag
skills/verify/bugs.mjs:63 "nonEmpty(t?.file)" true: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/bugs.mjs:63 "nonEmpty(t?.file)" false: BugTests, BugRed, BugLevel, BugFlag
skills/verify/bugs.mjs:63 "nonEmpty(t.name)" true: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/bugs.mjs:63 "nonEmpty(t.name)" false: BugUi, T7
skills/verify/bugs.mjs:64 "t.cmd" null: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/bugs.mjs:64 "t.cmd" not null: BugUi, T7
skills/verify/bugs.mjs:65 "existsSync(join(repo, t.file))" true: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/bugs.mjs:65 "existsSync(join(repo, t.file))" false: BugUi, T7
skills/verify/bugs.mjs:66 "source === null" true: BugUi, T7
skills/verify/bugs.mjs:66 "source === null" false: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/bugs.mjs:67 "changed.includes(t.file)" true: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/bugs.mjs:67 "changed.includes(t.file)" false: BugUi, T7
skills/verify/bugs.mjs:68 "source.includes(t.name)" true: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/bugs.mjs:68 "source.includes(t.name)" false: BugUi, T7
skills/verify/bugs.mjs:69 "level === 'e2e'" true: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/bugs.mjs:69 "level === 'e2e'" false: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/bugs.mjs:69 "bug.where === 'ui'" true: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/bugs.mjs:69 "bug.where === 'ui'" false: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/bugs.mjs:69 "usesUiTool(source, uiTool)" true: BugUi, T7
skills/verify/bugs.mjs:69 "usesUiTool(source, uiTool)" false: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/bugs.mjs:70 "String(cmd ?? '').includes('{file}')" true: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/bugs.mjs:70 "String(cmd ?? '').includes('{file}')" false: BugUi, T7
skills/verify/bugs.mjs:70 "cmd" null: BugUi, T7
skills/verify/bugs.mjs:70 "cmd" not null: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/bugs.mjs:85 "errors.length" true: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/bugs.mjs:85 "errors.length" false: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/bugs.mjs:88 "TEST_FILE.test(x)" true: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/bugs.mjs:88 "TEST_FILE.test(x)" false: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/bugs.mjs:92 "existsSync(join(repo, 'node_modules'))" true: BugUi, T7
skills/verify/bugs.mjs:92 "existsSync(join(repo, 'node_modules'))" false: BugTests, BugRed, BugLevel, BugFlag
skills/verify/bugs.mjs:92 "existsSync(join(old, 'node_modules'))" true: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/bugs.mjs:92 "existsSync(join(old, 'node_modules'))" false: BugUi, T7
skills/verify/bugs.mjs:95 "now.code !== 0" true: BugUi, T7
skills/verify/bugs.mjs:95 "now.code !== 0" false: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/bugs.mjs:97 "then.code === 0" true: BugTests, BugRed, BugLevel, BugFlag
skills/verify/bugs.mjs:97 "then.code === 0" false: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/bugs.mjs:98 "then.output.includes(t.name)" true: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/bugs.mjs:98 "then.output.includes(t.name)" false: BugUi, T7
skills/verify/bugs.mjs:102 "errors.length" true: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/bugs.mjs:102 "errors.length" false: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/cases.mjs:15 "r.runs.length" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, Langs, T2, T3, T6
skills/verify/cases.mjs:15 "r.runs.length" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, Langs, BugUi, T2, T6, T7
skills/verify/cases.mjs:15 "r.told" true: Down, Service, Accept, Cases, RealCases, Unreached, Langs, BugUi, T2, T6, T7
skills/verify/cases.mjs:15 "r.told" false: Measure, Function, Once, Accept
skills/verify/cases.mjs:15 "r.reason" true: Cases, RealCases, Unreached
skills/verify/cases.mjs:15 "r.reason" false: Down, Service, Accept, Cases, RealCases, Unreached, Langs, BugUi, T2, T6, T7
skills/verify/cases.mjs:20 "errors.length" true: Cases, RealCases, Unreached
skills/verify/cases.mjs:20 "errors.length" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/cases.mjs:21 "rows.length" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, Langs, BugUi, T2, T3, T6, T7
skills/verify/cases.mjs:21 "rows.length" false: Real, Inside, Tests, Errors, Users, Alone, Place, Tries, Finds, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T5, T6, T7, T8
skills/verify/cases.mjs:21 "result" true: T6
skills/verify/cases.mjs:21 "result" false: Real, Inside, Tests, Errors, Users, Alone, Place, Tries, Finds, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T5, T7, T8
skills/verify/cases.mjs:22 "result" null: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/cases.mjs:22 "result" not null: T6
skills/verify/cases.mjs:22 "bad" true: Down, Service, Accept, Cases, RealCases, Unreached, Langs, BugUi, T2, T6, T7
skills/verify/cases.mjs:22 "bad" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T7, T8
skills/verify/cases.mjs:22 "commit" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/cases.mjs:22 "commit" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/cases.mjs:29 "m" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/cases.mjs:29 "m" false: T2
skills/verify/cases.mjs:30 "m.intact" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/cases.mjs:30 "m.intact" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/cases.mjs:31 "l.endsWith(`: ${OPEN}`)" true: Down, Service, Accept, Cases, RealCases, Unreached, Langs, BugUi, T2, T6, T7
skills/verify/cases.mjs:31 "l.endsWith(`: ${OPEN}`)" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/cases.mjs:36 "Array.isArray(given)" true: Cases, RealCases, Unreached
skills/verify/cases.mjs:36 "Array.isArray(given)" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/cases.mjs:39 "`${r.file}:${r.line}` === c?.at" true: Cases, RealCases, Unreached
skills/verify/cases.mjs:39 "`${r.file}:${r.line}` === c?.at" false: Cases, RealCases, Unreached
skills/verify/cases.mjs:41 "hit.length" true: Cases, RealCases, Unreached
skills/verify/cases.mjs:41 "hit.length" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/cases.mjs:42 "open.length" true: Cases, RealCases, Unreached
skills/verify/cases.mjs:42 "open.length" false: Cases, RealCases, Unreached
skills/verify/cases.mjs:43 "sentence(c.why)" true: Cases, RealCases, Unreached
skills/verify/cases.mjs:43 "sentence(c.why)" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/cases.mjs:46 "list.length" true: Cases, RealCases, Unreached
skills/verify/cases.mjs:46 "list.length" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/cases.mjs:59 "tq" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/cases.mjs:59 "tq" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/cases.mjs:67 "sources.size" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T6, T7
skills/verify/cases.mjs:67 "sources.size" false: Real, Inside, Tests, Errors, Users, Alone, Place, Tries, Finds, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T5, T6, T7, T8
skills/verify/cases.mjs:73 "sources.size" true: Down, Service, Accept, T3, T6
skills/verify/cases.mjs:73 "sources.size" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/cases.mjs:76 "existsSync(covDir(runDir, from))" true: T2, T6
skills/verify/cases.mjs:76 "existsSync(covDir(runDir, from))" false: T2, T6
skills/verify/cases.mjs:82 "tq" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/cases.mjs:82 "tq" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/cases.mjs:83 "error" true: T6
skills/verify/cases.mjs:83 "error" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/cases.mjs:88 "readJson(join(dir, HASHES))" null: Real, Inside, Tests, Errors, Users, Alone, Place, Tries, Finds, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T5, T6, T7, T8
skills/verify/cases.mjs:88 "readJson(join(dir, HASHES))" not null: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T6, T7
skills/verify/cases.mjs:92 "reports.get(abs(f)).includes(null)" true: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/cases.mjs:92 "reports.get(abs(f)).includes(null)" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T6, T7
skills/verify/cases.mjs:94 "n === null" true: Measure, Function, Once, Accept
skills/verify/cases.mjs:94 "n === null" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, BugUi, T2, T3, T6, T7
skills/verify/cases.mjs:94 "n > 0" true: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, T2, T3, T6
skills/verify/cases.mjs:94 "n > 0" false: Measure, Function, Once, Down, Service, Accept, Cases, RealCases, Unreached, BugUi, T2, T3, T6, T7
skills/verify/cases.mjs:99 "plan.cover" true: Langs
skills/verify/cases.mjs:99 "plan.cover" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/cases.mjs:99 "existsSync(join(repo, plan.cover))" true: Langs
skills/verify/cases.mjs:99 "existsSync(join(repo, plan.cover))" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/cases.mjs:101 "lcov" true: Langs
skills/verify/cases.mjs:101 "lcov" false: Langs
skills/verify/cases.mjs:102 "lcov?.get(f)" null: Langs
skills/verify/cases.mjs:102 "lcov?.get(f)" not null: Langs
skills/verify/cases.mjs:102 "sources.get(f).has(r.line)" true: Langs
skills/verify/cases.mjs:102 "sources.get(f).has(r.line)" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/cases.mjs:102 "r.taken > 0" true: Langs
skills/verify/cases.mjs:102 "r.taken > 0" false: Langs
skills/verify/cases.mjs:105 "error" true: T6
skills/verify/cases.mjs:105 "error" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/cases.mjs:105 "done.errors.length" true: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/cases.mjs:105 "done.errors.length" false: T6
skills/verify/ci.mjs:58 "Array.isArray(list)" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/ci.mjs:58 "Array.isArray(list)" false: no real run (an odd answer of the CI server, or more than 100 jobs, that the made-up server of the scenes does not give; the tests that the mutation gate checked run it on CI)
skills/verify/ci.mjs:60 "list.length" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7
skills/verify/ci.mjs:60 "list.length" false: T8
skills/verify/ci.mjs:60 "all.length < total" true: no real run (an odd answer of the CI server, or more than 100 jobs, that the made-up server of the scenes does not give; the tests that the mutation gate checked run it on CI)
skills/verify/ci.mjs:60 "all.length < total" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7
skills/verify/ci.mjs:71 "GITLAB_DONE[j.status]" true: T8
skills/verify/ci.mjs:71 "GITLAB_DONE[j.status]" false: T8
skills/verify/ci.mjs:72 "list.length < PER_PAGE" true: T8
skills/verify/ci.mjs:72 "list.length < PER_PAGE" false: T8
skills/verify/ci.mjs:77 "gitlab" true: T8
skills/verify/ci.mjs:77 "gitlab" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/ci.mjs:79 "gitlab" true: T8
skills/verify/ci.mjs:79 "gitlab" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/ci.mjs:79 "hasCi === false" true: no real run (an odd answer of the CI server, or more than 100 jobs, that the made-up server of the scenes does not give; the tests that the mutation gate checked run it on CI)
skills/verify/ci.mjs:79 "hasCi === false" false: T8
skills/verify/ci.mjs:79 "e.stderr" true: T8
skills/verify/ci.mjs:79 "e.stderr" false: no real run (an odd answer of the CI server, or more than 100 jobs, that the made-up server of the scenes does not give; the tests that the mutation gate checked run it on CI)
skills/verify/ci.mjs:80 "r.status === 'completed'" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/ci.mjs:80 "r.status === 'completed'" false: Tests, T8
skills/verify/ci.mjs:81 "Object.hasOwn(notCounted, r.name)" true: Tests
skills/verify/ci.mjs:81 "Object.hasOwn(notCounted, r.name)" false: Tests, T8
skills/verify/ci.mjs:81 "r.status !== 'completed'" true: Tests
skills/verify/ci.mjs:81 "r.status !== 'completed'" false: no real run (an odd answer of the CI server, or more than 100 jobs, that the made-up server of the scenes does not give; the tests that the mutation gate checked run it on CI)
skills/verify/ci.mjs:82 "FINE.has(j.state)" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/ci.mjs:82 "FINE.has(j.state)" false: Tests, T8
skills/verify/ci.mjs:83 "jobs.length" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/ci.mjs:83 "jobs.length" false: T8
skills/verify/ci.mjs:83 "hasCi" true: T8
skills/verify/ci.mjs:83 "hasCi" false: T8
skills/verify/ci.mjs:84 "jobs.length" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/ci.mjs:84 "jobs.length" false: T8
skills/verify/ci.mjs:89 "Object.hasOwn(notCounted, j.name)" true: Tests
skills/verify/ci.mjs:89 "Object.hasOwn(notCounted, j.name)" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/ci.mjs:92 "gitlab" true: T8
skills/verify/ci.mjs:92 "gitlab" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/ci.mjs:92 "gitlab" true: T8
skills/verify/ci.mjs:92 "gitlab" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/ci.mjs:92 "open.length" true: Tests, T8
skills/verify/ci.mjs:92 "open.length" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/ci.mjs:93 "open.length" true: Tests, T8
skills/verify/ci.mjs:93 "open.length" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/ci.mjs:93 "none" true: T8
skills/verify/ci.mjs:93 "none" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/find.mjs:19 "hub" true: Tries, Finds, BugIssue
skills/verify/find.mjs:19 "hub" false: T8
skills/verify/find.mjs:19 "gh" null: Tries, Finds, BugIssue
skills/verify/find.mjs:19 "gh" not null: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/find.mjs:21 "gh" null: T8
skills/verify/find.mjs:21 "gh" not null: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/find.mjs:22 "e.stderr" true: T8
skills/verify/find.mjs:22 "e.stderr" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/find.mjs:29 "v.id" true: Tests, Users, Tries, Finds, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T7, T8
skills/verify/find.mjs:29 "v.id" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/find.mjs:29 "given.length !== 1" true: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/find.mjs:29 "given.length !== 1" false: Tests, Users, Tries, Finds, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T7, T8
skills/verify/find.mjs:29 "given[0] !== 'none'" true: Tries, Finds, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T7, T8
skills/verify/find.mjs:29 "given[0] !== 'none'" false: Tests, Users, Tries, Finds, BugIssue, T2
skills/verify/find.mjs:29 "nonEmpty(v[given[0]])" true: Tries, Finds, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T7, T8
skills/verify/find.mjs:29 "nonEmpty(v[given[0]])" false: T2
skills/verify/find.mjs:30 "o.plan?.tries" null: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/find.mjs:30 "o.plan?.tries" not null: Tests, Users, Tries, Finds, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T7, T8
skills/verify/find.mjs:31 "isTry ? kind === 'plan-mistake' : kind === 'none' || kind ==..." true: Tries, Finds, BugIssue
skills/verify/find.mjs:31 "isTry ? kind === 'plan-mistake' : kind === 'none' || kind ==..." false: Tests, Users, Tries, Finds, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T7, T8
skills/verify/find.mjs:31 "isTry" true: Tests, Users, Tries, Finds, BugUi, BugIssue, T2, T7, T8
skills/verify/find.mjs:31 "isTry" false: Tries, Finds, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T7
skills/verify/find.mjs:31 "kind === 'none'" true: Tries, Finds, BugIssue
skills/verify/find.mjs:31 "kind === 'none'" false: BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T7
skills/verify/find.mjs:32 "isTry" true: Tests, Users, Tries, Finds, BugUi, BugIssue, T2, T7, T8
skills/verify/find.mjs:32 "isTry" false: BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T7
skills/verify/find.mjs:33 "part" true: Tests, Users, Tries, Finds, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T7, T8
skills/verify/find.mjs:33 "part" false: T2
skills/verify/find.mjs:34 "markedSections(part.text).get(id)?.intact" true: Tests, Users, Tries, Finds, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T7, T8
skills/verify/find.mjs:34 "markedSections(part.text).get(id)?.intact" false: T2
skills/verify/find.mjs:35 "isTry" true: Tests, Users, Tries, Finds, BugUi, BugIssue, T2, T7, T8
skills/verify/find.mjs:35 "isTry" false: BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T7
skills/verify/find.mjs:39 "kind === 'none'" true: Tests, Users, Tries, Finds, BugIssue, T2
skills/verify/find.mjs:39 "kind === 'none'" false: Tries, Finds, BugUi, BugIssue, T7, T8
skills/verify/find.mjs:40 "v.issue" true: Tries, Finds, BugUi, BugIssue, T7, T8
skills/verify/find.mjs:40 "v.issue" false: Tries, Finds, BugIssue
skills/verify/find.mjs:40 "kind === 'bug'" true: Tries, Finds, BugIssue
skills/verify/find.mjs:40 "kind === 'bug'" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/find.mjs:41 "GITHUB.test(v.issue)" true: Tries, Finds, BugIssue
skills/verify/find.mjs:41 "GITHUB.test(v.issue)" false: BugUi, T7, T8
skills/verify/find.mjs:41 "GITLAB.test(v.issue)" true: T8
skills/verify/find.mjs:41 "GITLAB.test(v.issue)" false: BugUi, T7, T8
skills/verify/find.mjs:42 "kind === 'bug'" true: Tries, Finds, BugIssue, T8
skills/verify/find.mjs:42 "kind === 'bug'" false: Tries, Finds, BugIssue
skills/verify/find.mjs:42 "o.bugs" true: Tries, Finds, BugIssue, T8
skills/verify/find.mjs:42 "o.bugs" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/find.mjs:44 "v['issue-body']" true: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/find.mjs:44 "v['issue-body']" false: Tries, Finds, BugIssue, T8
skills/verify/find.mjs:46 "missing.length" true: Tries, Finds, BugIssue, T8
skills/verify/find.mjs:46 "missing.length" false: Tries, Finds, BugIssue
skills/verify/find.mjs:48 "kind === 'bug'" true: Tries, Finds, BugIssue
skills/verify/find.mjs:48 "kind === 'bug'" false: Tries, Finds, BugIssue
skills/verify/find.mjs:53 "before" true: BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T7
skills/verify/find.mjs:53 "before" false: T2
skills/verify/find.mjs:55 "kind === 'bug'" true: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/find.mjs:55 "kind === 'bug'" false: T2
skills/verify/find.mjs:55 "o.bugs" true: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/find.mjs:55 "o.bugs" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/find.mjs:56 "(o.plan?.bugs ?? []).find(b => b?.id === v.id)" null: BugTests, BugRed, BugLevel, BugFlag
skills/verify/find.mjs:56 "(o.plan?.bugs ?? []).find(b => b?.id === v.id)" not null: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/find.mjs:56 "o.plan?.bugs" null: BugTests, BugRed, BugLevel, BugFlag
skills/verify/find.mjs:56 "o.plan?.bugs" not null: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/find.mjs:58 "r.errors.length" true: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/find.mjs:58 "r.errors.length" false: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/flush.mjs:3 "process.listenerCount('SIGTERM') === 1" true: T6
skills/verify/flush.mjs:3 "process.listenerCount('SIGTERM') === 1" false: no real run (the server of the scenes has no SIGTERM handler of its own; the tests that the mutation gate checked run it on CI)
skills/verify/meter.mjs:16 "String(text).split('\n')[1]" null: no real run (ps gives a broken or empty answer only on a machine that is not healthy; the tests that the mutation gate checked run it on CI)
skills/verify/meter.mjs:16 "String(text).split('\n')[1]" not null: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T5, T6, T7
skills/verify/meter.mjs:17 "m" true: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T5, T6, T7
skills/verify/meter.mjs:17 "m" false: no real run (ps gives a broken or empty answer only on a machine that is not healthy; the tests that the mutation gate checked run it on CI)
skills/verify/meter.mjs:23 "groups.has(g)" true: Real, Inside, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7
skills/verify/meter.mjs:23 "groups.has(g)" false: Real, Inside, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7
skills/verify/meter.mjs:31 "err" true: no real run (ps gives a broken or empty answer only on a machine that is not healthy; the tests that the mutation gate checked run it on CI)
skills/verify/meter.mjs:31 "err" false: Real, Inside, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7
skills/verify/meter.mjs:33 "on" some rounds: Real, Inside, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7
skills/verify/meter.mjs:33 "on" no round: cannot be told
skills/verify/meter.mjs:35 "on" true: Real, Inside, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T3, T5, T6, T7
skills/verify/meter.mjs:35 "on" false: Real, Inside, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T5, T6, T7
skills/verify/plan.mjs:60 "real" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/plan.mjs:60 "real" false: Off, Old, BugFlag
skills/verify/plan.mjs:61 "profile" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/plan.mjs:61 "profile" false: Off, Old, BugFlag
skills/verify/plan.mjs:72 "real" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/plan.mjs:72 "real" false: Off, Old, BugFlag
skills/verify/plan.mjs:72 "plan.ci?.notCounted" null: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/plan.mjs:72 "plan.ci?.notCounted" not null: Tests
skills/verify/plan.mjs:73 "real" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/plan.mjs:73 "real" false: Off, Old, BugFlag
skills/verify/plan.mjs:74 "plan.bugs !== undefined" true: BugTests, BugUi, BugRed, BugLevel, BugFlag, T1, T7
skills/verify/plan.mjs:74 "plan.bugs !== undefined" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/plan.mjs:74 "Array.isArray(plan.bugs)" true: BugTests, BugUi, BugRed, BugLevel, BugFlag, T1, T7
skills/verify/plan.mjs:74 "Array.isArray(plan.bugs)" false: T1
skills/verify/plan.mjs:74 "plan.bugs.every(isObject)" true: BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/plan.mjs:74 "plan.bugs.every(isObject)" false: T1
skills/verify/plan.mjs:75 "Array.isArray(plan.tries)" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/plan.mjs:75 "Array.isArray(plan.tries)" false: T1
skills/verify/plan.mjs:77 "ids.has(t.id)" true: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/plan.mjs:77 "ids.has(t.id)" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/profile.mjs:20 "p < pMax" true: Measure, Function, Once, Accept, T6
skills/verify/profile.mjs:20 "p < pMax" false: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Langs, T2, T5, T6
skills/verify/profile.mjs:20 "p < faster" true: Measure, Function, Once, Accept, T6
skills/verify/profile.mjs:20 "p < faster" false: no real run (a value that the commands of the scenes always give; the tests that the mutation gate checked run it on CI)
skills/verify/profile.mjs:20 "faster < pMax" true: T5
skills/verify/profile.mjs:20 "faster < pMax" false: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Langs, T2, T5, T6
skills/verify/profile.mjs:20 "faster < p" true: T5
skills/verify/profile.mjs:20 "faster < p" false: no real run (a value that the commands of the scenes always give; the tests that the mutation gate checked run it on CI)
skills/verify/profile.mjs:21 "direction === DIRECTION.slower" true: Measure, Function, Once, Accept, T6
skills/verify/profile.mjs:21 "direction === DIRECTION.slower" false: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Langs, T2, T5, T6
skills/verify/profile.mjs:21 "a > b * RATIO" true: Measure, Function, Once, Accept
skills/verify/profile.mjs:21 "a > b * RATIO" false: T6
skills/verify/profile.mjs:25 "v.direction === DIRECTION.slower" true: Measure, Function, Once, Accept, T6
skills/verify/profile.mjs:25 "v.direction === DIRECTION.slower" false: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Langs, T2, T5, T6
skills/verify/profile.mjs:25 "v.slow" true: Measure, Function, Once, Accept
skills/verify/profile.mjs:25 "v.slow" false: T6
skills/verify/profile.mjs:25 "v.direction" null: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Langs, T2, T5, T6
skills/verify/profile.mjs:25 "v.direction" not null: Measure, Function, Once, Accept, T5
skills/verify/profile.mjs:34 "f" true: Measure, Function, Once, Accept
skills/verify/profile.mjs:34 "f" false: no real run (a value that the commands of the scenes always give; the tests that the mutation gate checked run it on CI)
skills/verify/profile.mjs:34 "NOT_CODE.has(f.functionName)" true: Measure, Function, Once, Accept
skills/verify/profile.mjs:34 "NOT_CODE.has(f.functionName)" false: Measure, Function, Once, Accept
skills/verify/profile.mjs:36 "sum.get(key)" null: Measure, Function, Once, Accept
skills/verify/profile.mjs:36 "sum.get(key)" not null: Measure, Function, Once, Accept
skills/verify/profile.mjs:39 "k.split('\n')[1]" true: Measure, Function, Once, Accept
skills/verify/profile.mjs:39 "k.split('\n')[1]" false: Measure, Function, Once, Accept
skills/verify/profile.mjs:42 "list.map(f => `${f.name} ${Math.round(f.ms)} ms`).join(', ')" true: Measure, Function, Once, Accept
skills/verify/profile.mjs:42 "list.map(f => `${f.name} ${Math.round(f.ms)} ms`).join(', ')" false: no real run (a value that the commands of the scenes always give; the tests that the mutation gate checked run it on CI)
skills/verify/profile.mjs:48 "opts.env.NODE_OPTIONS" null: Measure, Function, Once, Accept
skills/verify/profile.mjs:48 "opts.env.NODE_OPTIONS" not null: no real run (a value that the commands of the scenes always give; the tests that the mutation gate checked run it on CI)
skills/verify/profile.mjs:54 "before" true: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Langs, T2, T5, T6
skills/verify/profile.mjs:54 "before" false: Measure, Function, Once, Accept, Cases, RealCases, Unreached, BugTests, BugUi, BugRed, BugLevel, BugFlag, T6, T7
skills/verify/profile.mjs:58 "e.profile?.once" true: Tests, Measure, Function, Once, Down, Service, Accept, Tries, Finds, BugIssue, T3, T8
skills/verify/profile.mjs:58 "e.profile?.once" false: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T5, T6, T7
skills/verify/profile.mjs:61 "e.profile?.before" null: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T5, T6, T7
skills/verify/profile.mjs:61 "e.profile?.before" not null: T6
skills/verify/profile.mjs:71 "entry.number?.baseline !== undefined" true: T6
skills/verify/profile.mjs:71 "entry.number?.baseline !== undefined" false: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T5, T6, T7
skills/verify/profile.mjs:76 "why.length" true: Measure, Function, Once, Accept, Cases, RealCases, Unreached, BugTests, BugUi, BugRed, BugLevel, BugFlag, T6, T7
skills/verify/profile.mjs:76 "why.length" false: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T5, T6, T7
skills/verify/profile.mjs:76 "r.code !== (entry.exit ?? 0)" true: Measure, Function, Once, Accept, T6
skills/verify/profile.mjs:76 "r.code !== (entry.exit ?? 0)" false: Cases, RealCases, Unreached, BugTests, BugUi, BugRed, BugLevel, BugFlag, T7
skills/verify/profile.mjs:76 "entry.exit" null: Measure, Function, Once, Accept, Cases, RealCases, Unreached, BugTests, BugUi, BugRed, BugLevel, BugFlag, T6, T7
skills/verify/profile.mjs:76 "entry.exit" not null: no real run (a value that the commands of the scenes always give; the tests that the mutation gate checked run it on CI)
skills/verify/profile.mjs:76 "errorLine(r.output)" true: Measure, Function, Once, Accept, T6
skills/verify/profile.mjs:76 "errorLine(r.output)" false: cannot be told
skills/verify/profile.mjs:77 "count" true: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T5, T6, T7
skills/verify/profile.mjs:77 "count" false: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T5, T6, T7
skills/verify/profile.mjs:83 "before" true: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T5, T6, T7
skills/verify/profile.mjs:83 "before" false: T6
skills/verify/profile.mjs:83 "before.bad.length" true: Measure, Function, Once, Accept, Cases, RealCases, Unreached, BugTests, BugUi, BugRed, BugLevel, BugFlag, T6, T7
skills/verify/profile.mjs:83 "before.bad.length" false: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Langs, T2, T5, T6
skills/verify/profile.mjs:86 "s" true: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T5, T6, T7
skills/verify/profile.mjs:86 "s" false: Measure, Function, Once, Accept, Cases, RealCases, Unreached, BugTests, BugUi, BugRed, BugLevel, BugFlag, T6, T7
skills/verify/profile.mjs:87 "i < runs" some rounds: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T5, T6, T7
skills/verify/profile.mjs:87 "i < runs" no round: cannot be told
skills/verify/profile.mjs:87 "i % 2" true: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T5, T6, T7
skills/verify/profile.mjs:87 "i % 2" false: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T5, T6, T7
skills/verify/profile.mjs:93 "before" true: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Langs, T2, T5, T6
skills/verify/profile.mjs:93 "before" false: Measure, Function, Once, Accept, Cases, RealCases, Unreached, BugTests, BugUi, BugRed, BugLevel, BugFlag, T6, T7
skills/verify/profile.mjs:93 "before.bad.length" true: no real run (the old or new command would have to break in the middle of the counted runs, by chance; the tests that the mutation gate checked run it on CI)
skills/verify/profile.mjs:93 "before.bad.length" false: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Langs, T2, T5, T6
skills/verify/profile.mjs:93 "after.bad.length" true: no real run (the old or new command would have to break in the middle of the counted runs, by chance; the tests that the mutation gate checked run it on CI)
skills/verify/profile.mjs:93 "after.bad.length" false: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Langs, T2, T5, T6
skills/verify/profile.mjs:93 "slower(before.ms, after.ms, pMax).slow" true: Measure, Function, Once, Accept
skills/verify/profile.mjs:93 "slower(before.ms, after.ms, pMax).slow" false: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Langs, T2, T5, T6
skills/verify/profile.mjs:97 "before.bad.length" true: no real run (the old or new command would have to break in the middle of the counted runs, by chance; the tests that the mutation gate checked run it on CI)
skills/verify/profile.mjs:97 "before.bad.length" false: Measure, Function, Once, Accept
skills/verify/profile.mjs:103 "before?.bad.length" true: no real run (the old or new command would have to break in the middle of the counted runs, by chance; the tests that the mutation gate checked run it on CI)
skills/verify/profile.mjs:103 "before?.bad.length" false: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T5, T6, T7
skills/verify/profile.mjs:104 "after.bad.length" true: T6
skills/verify/profile.mjs:104 "after.bad.length" false: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T5, T6, T7
skills/verify/profile.mjs:105 "before" true: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Langs, T2, T5, T6
skills/verify/profile.mjs:105 "before" false: Measure, Function, Once, Accept, Cases, RealCases, Unreached, BugTests, BugUi, BugRed, BugLevel, BugFlag, T6, T7
skills/verify/profile.mjs:106 "v" true: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Langs, T2, T5, T6
skills/verify/profile.mjs:106 "v" false: Measure, Function, Once, Accept, Cases, RealCases, Unreached, BugTests, BugUi, BugRed, BugLevel, BugFlag, T6, T7
skills/verify/profile.mjs:107 "before" true: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Langs, T2, T5, T6
skills/verify/profile.mjs:107 "before" false: Measure, Function, Once, Accept, Cases, RealCases, Unreached, BugTests, BugUi, BugRed, BugLevel, BugFlag, T6, T7
skills/verify/profile.mjs:109 "before" true: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Langs, T2, T5, T6
skills/verify/profile.mjs:109 "before" false: Measure, Function, Once, Accept, Cases, RealCases, Unreached, BugTests, BugUi, BugRed, BugLevel, BugFlag, T6, T7
skills/verify/profile.mjs:110 "v?.slow" true: Measure, Function, Once, Accept
skills/verify/profile.mjs:110 "v?.slow" false: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T5, T6, T7
skills/verify/profile.mjs:112 "now.length" true: Measure, Function, Once, Accept
skills/verify/profile.mjs:112 "now.length" false: Measure, Function, Once, Accept
skills/verify/profile.mjs:113 "e.accept?.slower" true: Measure, Function, Once, Accept
skills/verify/profile.mjs:113 "e.accept?.slower" false: Measure, Function, Once, Accept
skills/verify/profile.mjs:118 "e.profile?.prepare" true: T6
skills/verify/profile.mjs:118 "e.profile?.prepare" false: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T5, T6, T7
skills/verify/profile.mjs:120 "r.code !== 0" true: T6
skills/verify/profile.mjs:120 "r.code !== 0" false: T6
skills/verify/real.mjs:7 "v !== null" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/real.mjs:7 "v !== null" false: T1
skills/verify/real.mjs:7 "typeof v === 'object'" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/real.mjs:7 "typeof v === 'object'" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/real.mjs:8 "typeof v === 'string'" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/real.mjs:8 "typeof v === 'string'" false: Real, Inside, Errors, Alone, Place, Tries, BugTests, BugUi, BugRed, BugLevel, BugFlag, T1, T7
skills/verify/real.mjs:10 "nonEmpty(v)" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/real.mjs:10 "nonEmpty(v)" false: Real, Inside, Errors, Alone, Place, Tries
skills/verify/real.mjs:10 "v.trim().split(/\s+/).length >= WORDS_MIN" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/real.mjs:10 "v.trim().split(/\s+/).length >= WORDS_MIN" false: T1, T8
skills/verify/real.mjs:27 "presetOf(cmd) === 'node'" true: Real, Inside, Errors, Alone, Place, Tries
skills/verify/real.mjs:27 "presetOf(cmd) === 'node'" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/real.mjs:27 "cmd" null: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/real.mjs:27 "cmd" not null: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/real.mjs:29 "Number.isInteger(e?.exit)" true: Real, Inside, Errors, Alone, Place, Tries, T1, T2, T6
skills/verify/real.mjs:29 "Number.isInteger(e?.exit)" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/real.mjs:33 "entry" null: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/real.mjs:33 "entry" not null: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/real.mjs:34 "kind === 'ci'" true: Real, Inside, Errors, Alone, Place, Tries
skills/verify/real.mjs:34 "kind === 'ci'" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/real.mjs:34 "sentence(inside)" true: Real, Inside, Errors, Alone, Place, Tries
skills/verify/real.mjs:34 "sentence(inside)" false: Real, Inside, Errors, Alone, Place, Tries
skills/verify/real.mjs:35 "kind !== 'run'" true: T2
skills/verify/real.mjs:35 "kind !== 'run'" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/real.mjs:35 "kind !== 'remote'" true: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/real.mjs:35 "kind !== 'remote'" false: T2
skills/verify/real.mjs:37 "isTestRun(run)" true: Real, Inside, Errors, Alone, Place, Tries
skills/verify/real.mjs:37 "isTestRun(run)" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/real.mjs:38 "mustFail(entry)" true: Real, Inside, Errors, Alone, Place, Tries, T1, T2, T6
skills/verify/real.mjs:38 "mustFail(entry)" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/real.mjs:38 "nonEmpty(next)" true: Real, Inside, Errors, Alone, Place, Tries, T2, T6
skills/verify/real.mjs:38 "nonEmpty(next)" false: Real, Inside, Errors, Alone, Place, Tries, T1
skills/verify/real.mjs:44 "Array.isArray(plan?.tries)" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/real.mjs:44 "Array.isArray(plan?.tries)" false: T1
skills/verify/real.mjs:47 "isObject(t)" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/real.mjs:47 "isObject(t)" false: T1
skills/verify/real.mjs:47 "nonEmpty(t.id)" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/real.mjs:47 "nonEmpty(t.id)" false: T1
skills/verify/real.mjs:47 "id" null: T1
skills/verify/real.mjs:47 "id" not null: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/real.mjs:48 "id" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/real.mjs:48 "id" false: T1
skills/verify/real.mjs:48 "/^T\d+$/.test(id)" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/real.mjs:48 "/^T\d+$/.test(id)" false: T1
skills/verify/real.mjs:49 "seen.has(id)" true: T1
skills/verify/real.mjs:49 "seen.has(id)" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/real.mjs:51 "TRY_KINDS.includes(t?.kind)" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/real.mjs:51 "TRY_KINDS.includes(t?.kind)" false: T1
skills/verify/real.mjs:52 "nonEmpty(t?.run)" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/real.mjs:52 "nonEmpty(t?.run)" false: T1
skills/verify/real.mjs:53 "isTestRun(t.run)" true: T1
skills/verify/real.mjs:53 "isTestRun(t.run)" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/real.mjs:54 "nonEmpty(t?.want)" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/real.mjs:54 "nonEmpty(t?.want)" false: T1
skills/verify/real.mjs:57 "tries.length < TRIES_MIN" true: Real, Inside, Errors, Alone, Place, Tries, T1
skills/verify/real.mjs:57 "tries.length < TRIES_MIN" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/real.mjs:58 "kinds.length < KINDS_MIN" true: T1
skills/verify/real.mjs:58 "kinds.length < KINDS_MIN" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/real.mjs:58 "kinds.join(', ')" true: T1
skills/verify/real.mjs:58 "kinds.join(', ')" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/real.mjs:68 "output" null: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/real.mjs:68 "output" not null: Real, Inside, Errors, Alone, Place, Tries, T2, T6
skills/verify/real.mjs:69 "line === undefined" true: Real, Inside, Errors, Alone, Place, Tries, T2, T6
skills/verify/real.mjs:69 "line === undefined" false: Real, Inside, Errors, Alone, Place, Tries
skills/verify/real.mjs:74 "mustFail(entry)" true: Real, Inside, Errors, Alone, Place, Tries, T2, T6
skills/verify/real.mjs:74 "mustFail(entry)" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/real.mjs:76 "String(output ?? '').includes(entry.next)" true: Real, Inside, Errors, Alone, Place, Tries, T2, T6
skills/verify/real.mjs:76 "String(output ?? '').includes(entry.next)" false: Real, Inside, Errors, Alone, Place, Tries, T2
skills/verify/real.mjs:76 "output" null: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/real.mjs:76 "output" not null: Real, Inside, Errors, Alone, Place, Tries, T2, T6
skills/verify/real.mjs:77 "trace" true: Real, Inside, Errors, Alone, Place, Tries
skills/verify/real.mjs:77 "trace" false: Real, Inside, Errors, Alone, Place, Tries, T2, T6
skills/verify/realrun.mjs:19 "Array.isArray(plan?.tries)" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:19 "Array.isArray(plan?.tries)" false: Off, Old, BugFlag, T2
skills/verify/realrun.mjs:26 "all.every(Boolean)" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:26 "all.every(Boolean)" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/realrun.mjs:32 "x?.pass" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:32 "x?.pass" false: Real, Inside, Errors, Alone, Service, Place, Tries, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T6, T7
skills/verify/realrun.mjs:32 "x.e.kind === KIND.run" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:32 "x.e.kind === KIND.run" false: Real, Inside, Errors, Alone, Place, Tries
skills/verify/realrun.mjs:32 "x.e.flag" true: T6
skills/verify/realrun.mjs:32 "x.e.flag" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:33 "x.pass" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:33 "x.pass" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/realrun.mjs:33 "x.extra" null: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/realrun.mjs:33 "x.extra" not null: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:35 "cov" true: Down, Service, Accept, T3, T6
skills/verify/realrun.mjs:35 "cov" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/realrun.mjs:41 "only" true: T2, T6
skills/verify/realrun.mjs:41 "only" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:42 "cov" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:42 "cov" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/realrun.mjs:45 "r.timedOut" true: T2
skills/verify/realrun.mjs:45 "r.timedOut" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:54 "i !== 1" true: Users, T2
skills/verify/realrun.mjs:54 "i !== 1" false: Users, T2
skills/verify/realrun.mjs:54 "i >= fence" true: Users, T2
skills/verify/realrun.mjs:54 "i >= fence" false: Users, T2
skills/verify/realrun.mjs:57 "old" true: Measure, Function, Once, Users, Down, Service, Accept, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T6, T7
skills/verify/realrun.mjs:57 "old" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:58 "Object.values(VERDICT).includes(verdict)" true: Users, T2
skills/verify/realrun.mjs:58 "Object.values(VERDICT).includes(verdict)" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:58 "bare(old) !== bare(fresh)" true: T2
skills/verify/realrun.mjs:58 "bare(old) !== bare(fresh)" false: Users, T2
skills/verify/realrun.mjs:58 "[...markedSections(old).values()][0]?.intact" true: Users, T2
skills/verify/realrun.mjs:58 "[...markedSections(old).values()][0]?.intact" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/realrun.mjs:66 "plan?.ci?.notCounted" null: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:66 "plan?.ci?.notCounted" not null: Tests
skills/verify/realrun.mjs:67 "gitlab" true: T8
skills/verify/realrun.mjs:67 "gitlab" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:68 "github" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:68 "github" false: T8
skills/verify/realrun.mjs:74 "m?.intact" true: Tests, Tries, Finds, BugTests, BugRed, BugIssue, BugLevel, BugFlag, T2, T8
skills/verify/realrun.mjs:74 "m?.intact" false: T2
skills/verify/realrun.mjs:74 "fieldOf(m.body, 'result') === 'pass'" true: Tries, Finds, BugTests, BugRed, BugIssue, BugLevel, BugFlag, T2
skills/verify/realrun.mjs:74 "fieldOf(m.body, 'result') === 'pass'" false: Tests, T8
skills/verify/realrun.mjs:74 "fieldOf(m.body, 'commit') === headOf(repo)" true: Tries, Finds, BugTests, BugRed, BugIssue, BugLevel, BugFlag, T2
skills/verify/realrun.mjs:74 "fieldOf(m.body, 'commit') === headOf(repo)" false: T2
skills/verify/realrun.mjs:79 "readJson(join(runDir, HISTORY))" null: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:79 "readJson(join(runDir, HISTORY))" not null: Real, Inside, Errors, Down, Alone, Place, Accept, Tries, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T6, T7
skills/verify/realrun.mjs:83 "x.e.perf" true: T6
skills/verify/realrun.mjs:83 "x.e.perf" false: Real, Inside, Errors, Measure, Function, Once, Down, Alone, Service, Place, Accept, Tries, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T6, T7
skills/verify/realrun.mjs:83 "[KIND.run, KIND.remote].includes(x.e.kind)" true: Real, Inside, Errors, Measure, Function, Once, Down, Alone, Service, Place, Accept, Tries, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T6, T7
skills/verify/realrun.mjs:83 "[KIND.run, KIND.remote].includes(x.e.kind)" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/realrun.mjs:84 "commit" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:84 "commit" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/realrun.mjs:84 "real.length" true: Real, Inside, Errors, Down, Alone, Service, Place, Accept, Tries, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T6, T7
skills/verify/realrun.mjs:84 "real.length" false: Tests, Measure, Function, Once, Users, Down, Service, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:92 "h" true: Down, Accept, BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T6, T7
skills/verify/realrun.mjs:92 "h" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugIssue, T2, T3, T5, T6, T8
skills/verify/realrun.mjs:99 "BUG_LINE.test(l)" true: BugTests, BugRed, BugLevel, BugFlag
skills/verify/realrun.mjs:99 "BUG_LINE.test(l)" false: BugTests, BugUi, BugRed, BugLevel, BugFlag, T2, T7
skills/verify/realrun.mjs:103 "on.real" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:103 "on.real" false: Off, Old, BugFlag
skills/verify/realrun.mjs:104 "tests" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:104 "tests" false: Off, Old, BugFlag, T2
skills/verify/realrun.mjs:104 "tests" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:104 "tests" false: Off, Old, BugFlag, T2
skills/verify/realrun.mjs:106 "on.real" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:106 "on.real" false: Off, Old, BugFlag
skills/verify/realrun.mjs:108 "on.real" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:108 "on.real" false: Off, Old, BugFlag
skills/verify/realrun.mjs:110 "on.real" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:110 "on.real" false: Off, Old, BugFlag
skills/verify/realrun.mjs:110 "tests" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:110 "tests" false: T2
skills/verify/realrun.mjs:111 "tests" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:111 "tests" false: Off, Old, BugFlag, T2
skills/verify/realrun.mjs:111 "tests.intact" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:111 "tests.intact" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/realrun.mjs:112 "tests" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:112 "tests" false: Off, Old, BugFlag, T2
skills/verify/realrun.mjs:112 "fieldOf(tests.body, 'result') !== 'pass'" true: Tests, T8
skills/verify/realrun.mjs:112 "fieldOf(tests.body, 'result') !== 'pass'" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:113 "tests" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:113 "tests" false: Off, Old, BugFlag, T2
skills/verify/realrun.mjs:113 "at !== head" true: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/realrun.mjs:113 "at !== head" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:114 "on.cases" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:114 "on.cases" false: Off, Old, BugFlag, T6
skills/verify/realrun.mjs:115 "on.bugs" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/realrun.mjs:115 "on.bugs" false: Off, Old, BugTests, BugRed, BugLevel, BugFlag
skills/verify/runner.mjs:24 "all.split('\n').map(l => l.slice(0, LINE_MAX)).find(l => /\b..." null: T6
skills/verify/runner.mjs:24 "all.split('\n').map(l => l.slice(0, LINE_MAX)).find(l => /\b..." not null: Measure, Function, Once, Accept, BugUi, T7
skills/verify/runner.mjs:37 "r.extra" null: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/runner.mjs:37 "r.extra" not null: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/runner.mjs:41 "child.pid" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/runner.mjs:41 "child.pid" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/section.mjs:21 "s" null: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/section.mjs:21 "s" not null: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/section.mjs:55 "text" null: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/section.mjs:55 "text" not null: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/section.mjs:56 "line.startsWith(FENCE)" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/section.mjs:56 "line.startsWith(FENCE)" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/section.mjs:57 "line.startsWith(`${name}: `)" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/section.mjs:57 "line.startsWith(`${name}: `)" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/shared.mjs:5 "e.kind === KIND.run" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/shared.mjs:5 "e.kind === KIND.run" false: Real, Inside, Errors, Alone, Place, Tries, T2
skills/verify/tries.mjs:11 "code" null: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/tries.mjs:11 "code" not null: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/tries.mjs:16 "verdict === VERDICT.none" true: Tests, Users, Tries, Finds, BugIssue, T2
skills/verify/tries.mjs:16 "verdict === VERDICT.none" false: Tries, Finds, BugIssue
skills/verify/tries.mjs:16 "issue" true: Tries, Finds, BugIssue
skills/verify/tries.mjs:16 "issue" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/tries.mjs:17 "l.startsWith('result: ')" true: Tests, Users, Tries, Finds, BugIssue, T2
skills/verify/tries.mjs:17 "l.startsWith('result: ')" false: Tests, Users, Tries, Finds, BugIssue, T2
skills/verify/tries.mjs:26 "m" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/tries.mjs:26 "m" false: T2
skills/verify/tries.mjs:27 "m.intact" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/tries.mjs:27 "m.intact" false: T2
skills/verify/tries.mjs:29 "Object.values(VERDICT).includes(result)" true: Tests, Users, Tries, Finds, BugIssue, T2
skills/verify/tries.mjs:29 "Object.values(VERDICT).includes(result)" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/tries.mjs:30 "result === VERDICT.none" true: Tests, Users, Tries, Finds, BugIssue, T2
skills/verify/tries.mjs:30 "result === VERDICT.none" false: Tries, Finds, BugIssue
skills/verify/tries.mjs:30 "issue" true: Tries, Finds, BugIssue
skills/verify/tries.mjs:30 "issue" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/users.mjs:13 "v !== null" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/users.mjs:13 "v !== null" false: no real run (a value that the plans of the scenes always give; the tests that the mutation gate checked run it on CI)
skills/verify/users.mjs:13 "typeof v === 'object'" true: Real, Inside, Tests, Errors, Measure, Function, Once, Down, Alone, Service, Place, Accept, Tries, Finds, BugIssue, T1, T3, T6, T8
skills/verify/users.mjs:13 "typeof v === 'object'" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T5, T6, T7, T8
skills/verify/users.mjs:16 "service === undefined" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/users.mjs:16 "service === undefined" false: Down, Service, Accept, T1, T3, T6
skills/verify/users.mjs:16 "nonEmpty(service?.run)" true: Down, Service, Accept, T1, T3, T6
skills/verify/users.mjs:16 "nonEmpty(service?.run)" false: T1
skills/verify/users.mjs:16 "nonEmpty(service.ready)" true: Down, Service, Accept, T1, T3, T6
skills/verify/users.mjs:16 "nonEmpty(service.ready)" false: T1
skills/verify/users.mjs:20 "e?.kind !== 'run'" true: Real, Inside, Errors, Alone, Place, Tries, T2
skills/verify/users.mjs:20 "e?.kind !== 'run'" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/users.mjs:20 "e?.users === undefined" true: Real, Inside, Errors, Alone, Place, Tries, T2
skills/verify/users.mjs:20 "e?.users === undefined" false: no real run (a value that the plans of the scenes always give; the tests that the mutation gate checked run it on CI)
skills/verify/users.mjs:23 "many ? alone !== undefined || !isObject(users) : !sentence(a..." true: Real, Inside, Errors, Alone, Place, Tries, T1
skills/verify/users.mjs:23 "many ? alone !== undefined || !isObject(users) : !sentence(a..." false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/users.mjs:23 "many" true: Real, Inside, Errors, Down, Alone, Service, Place, Accept, Tries, T1, T3, T6
skills/verify/users.mjs:23 "many" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T5, T6, T7, T8
skills/verify/users.mjs:23 "alone !== undefined" true: T1
skills/verify/users.mjs:23 "alone !== undefined" false: Real, Inside, Errors, Down, Alone, Service, Place, Accept, Tries, T1, T3, T6
skills/verify/users.mjs:24 "isObject(users)" true: Real, Inside, Errors, Down, Alone, Service, Place, Accept, Tries, T1, T3, T6
skills/verify/users.mjs:24 "isObject(users)" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T5, T6, T7, T8
skills/verify/users.mjs:25 "users.levels" null: Real, Inside, Errors, Down, Alone, Service, Place, Accept, Tries, T1, T3, T6
skills/verify/users.mjs:25 "users.levels" not null: Down, Accept, T1, T6
skills/verify/users.mjs:26 "e.flag !== undefined" true: T1
skills/verify/users.mjs:26 "e.flag !== undefined" false: Real, Inside, Errors, Down, Alone, Service, Place, Accept, Tries, T1, T3, T6
skills/verify/users.mjs:26 "e.perf !== undefined" true: T1
skills/verify/users.mjs:26 "e.perf !== undefined" false: Real, Inside, Errors, Down, Alone, Service, Place, Accept, Tries, T1, T3, T6
skills/verify/users.mjs:27 "NEVER.has(String(e.env ?? '').trim().toLowerCase())" true: Real, Inside, Errors, Alone, Place, Tries
skills/verify/users.mjs:27 "NEVER.has(String(e.env ?? '').trim().toLowerCase())" false: Down, Service, Accept, T1, T3, T6
skills/verify/users.mjs:27 "e.env" null: no real run (a value that the plans of the scenes always give; the tests that the mutation gate checked run it on CI)
skills/verify/users.mjs:27 "e.env" not null: Real, Inside, Errors, Down, Alone, Service, Place, Accept, Tries, T1, T3, T6
skills/verify/users.mjs:28 "Array.isArray(levels)" true: Real, Inside, Errors, Down, Alone, Service, Place, Accept, Tries, T1, T3, T6
skills/verify/users.mjs:28 "Array.isArray(levels)" false: T1
skills/verify/users.mjs:28 "levels.length" true: Real, Inside, Errors, Down, Alone, Service, Place, Accept, Tries, T1, T3, T6
skills/verify/users.mjs:28 "levels.length" false: T1
skills/verify/users.mjs:28 "levels.every((n, i) => Number.isInteger(n) && n >= 1 && n <=..." true: Real, Inside, Errors, Down, Alone, Service, Place, Accept, Tries, T1, T3, T6
skills/verify/users.mjs:28 "levels.every((n, i) => Number.isInteger(n) && n >= 1 && n <=..." false: T1
skills/verify/users.mjs:28 "Number.isInteger(n)" true: Real, Inside, Errors, Down, Alone, Service, Place, Accept, Tries, T1, T3, T6
skills/verify/users.mjs:28 "Number.isInteger(n)" false: T1
skills/verify/users.mjs:28 "n >= 1" true: Real, Inside, Errors, Down, Alone, Service, Place, Accept, Tries, T1, T3, T6
skills/verify/users.mjs:28 "n >= 1" false: T1
skills/verify/users.mjs:28 "n <= LEVEL_MAX" true: Real, Inside, Errors, Down, Alone, Service, Place, Accept, Tries, T1, T3, T6
skills/verify/users.mjs:28 "n <= LEVEL_MAX" false: T1
skills/verify/users.mjs:28 "i === 0" true: Real, Inside, Errors, Down, Alone, Service, Place, Accept, Tries, T1, T3, T6
skills/verify/users.mjs:28 "i === 0" false: Real, Inside, Errors, Down, Alone, Service, Place, Accept, Tries, T1, T3, T6
skills/verify/users.mjs:29 "nonEmpty(users.check)" true: Real, Inside, Errors, Down, Alone, Service, Place, Accept, Tries, T1, T3, T6
skills/verify/users.mjs:29 "nonEmpty(users.check)" false: T1
skills/verify/users.mjs:30 "service !== undefined" true: Down, Service, Accept, T1, T3
skills/verify/users.mjs:30 "service !== undefined" false: Real, Inside, Errors, Alone, Place, Tries, T1, T6
skills/verify/users.mjs:30 "nonEmpty(users.alive)" true: Down, Service, Accept, T3
skills/verify/users.mjs:30 "nonEmpty(users.alive)" false: T1
skills/verify/users.mjs:33 "profile !== undefined" true: Tests, Measure, Function, Once, Down, Service, Accept, Tries, Finds, BugIssue, T1, T3, T6, T8
skills/verify/users.mjs:33 "profile !== undefined" false: Real, Inside, Errors, Measure, Function, Once, Users, Alone, Place, Accept, Tries, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugLevel, BugFlag, T1, T2, T5, T6, T7
skills/verify/users.mjs:34 "isObject(profile)" true: Tests, Measure, Function, Once, Down, Service, Accept, Tries, Finds, BugIssue, T1, T3, T6, T8
skills/verify/users.mjs:34 "isObject(profile)" false: T1
skills/verify/users.mjs:34 "Object.entries(profile).every(([k, v]) => PROFILE_KEYS.inclu..." true: Tests, Measure, Function, Once, Down, Service, Accept, Tries, Finds, BugIssue, T1, T3, T6, T8
skills/verify/users.mjs:34 "Object.entries(profile).every(([k, v]) => PROFILE_KEYS.inclu..." false: T1
skills/verify/users.mjs:34 "PROFILE_KEYS.includes(k)" true: Tests, Measure, Function, Once, Down, Service, Accept, Tries, Finds, BugIssue, T1, T3, T6, T8
skills/verify/users.mjs:34 "PROFILE_KEYS.includes(k)" false: T1
skills/verify/users.mjs:35 "profile.once !== undefined" true: Tests, Measure, Function, Once, Down, Service, Accept, Tries, Finds, BugIssue, T1, T3, T8
skills/verify/users.mjs:35 "profile.once !== undefined" false: T6
skills/verify/users.mjs:35 "sentence(profile.once)" true: Tests, Measure, Function, Once, Down, Service, Accept, Tries, Finds, BugIssue, T3, T8
skills/verify/users.mjs:35 "sentence(profile.once)" false: T1
skills/verify/users.mjs:37 "accept?.[k] !== undefined" true: Measure, Function, Once, Down, Accept, T1
skills/verify/users.mjs:37 "accept?.[k] !== undefined" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/users.mjs:37 "/^A\d+$/.test(accept[k])" true: Measure, Function, Once, Down, Accept, T1
skills/verify/users.mjs:37 "/^A\d+$/.test(accept[k])" false: T1
skills/verify/users.mjs:37 "nonEmpty(answers[accept[k]])" true: Measure, Function, Once, Down, Accept
skills/verify/users.mjs:37 "nonEmpty(answers[accept[k]])" false: T1
skills/verify/users.mjs:51 "service" true: Down, Service, Accept, T3, T6
skills/verify/users.mjs:51 "service" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/users.mjs:53 "env.NODE_V8_COVERAGE" true: Down, Service, Accept, T3, T6
skills/verify/users.mjs:53 "env.NODE_V8_COVERAGE" false: no real run (a value that the plans of the scenes always give; the tests that the mutation gate checked run it on CI)
skills/verify/users.mjs:53 "env.NODE_OPTIONS" null: Down, Service, Accept, T3, T6
skills/verify/users.mjs:53 "env.NODE_OPTIONS" not null: T6
skills/verify/users.mjs:57 "await isReady(Math.min(FIRST_SEC, readySec))" true: T6
skills/verify/users.mjs:57 "await isReady(Math.min(FIRST_SEC, readySec))" false: Down, Service, Accept, T3, T6
skills/verify/users.mjs:69 "!(await isReady())" some rounds: Down, Service, Accept, T3, T6
skills/verify/users.mjs:69 "!(await isReady())" no round: T6
skills/verify/users.mjs:69 "await isReady()" true: Down, Service, Accept, T3, T6
skills/verify/users.mjs:69 "await isReady()" false: Down, Service, Accept, T3, T6
skills/verify/users.mjs:70 "ended" true: Service, T6
skills/verify/users.mjs:70 "ended" false: Down, Service, Accept, T3, T6
skills/verify/users.mjs:70 "await isReady()" true: no real run (a server that cannot be stopped, or that needs over a minute to start, would hold up each real run; the tests that the mutation gate checked run it on CI)
skills/verify/users.mjs:70 "await isReady()" false: Service, T6
skills/verify/users.mjs:71 "ended" true: Service, T6
skills/verify/users.mjs:71 "ended" false: Down, Service, Accept, T3, T6
skills/verify/users.mjs:72 "Date.now() > until" true: no real run (a server that cannot be stopped, or that needs over a minute to start, would hold up each real run; the tests that the mutation gate checked run it on CI)
skills/verify/users.mjs:72 "Date.now() > until" false: Down, Service, Accept, T3, T6
skills/verify/users.mjs:76 "ended" true: T6
skills/verify/users.mjs:76 "ended" false: Down, Service, Accept, T3, T6
skills/verify/users.mjs:85 "inTime" true: Down, Service, Accept, T3, T6
skills/verify/users.mjs:85 "inTime" false: no real run (a server that cannot be stopped, or that needs over a minute to start, would hold up each real run; the tests that the mutation gate checked run it on CI)
skills/verify/users.mjs:85 "await closedIn(GONE_MS)" true: no real run (a server that cannot be stopped, or that needs over a minute to start, would hold up each real run; the tests that the mutation gate checked run it on CI)
skills/verify/users.mjs:85 "await closedIn(GONE_MS)" false: no real run (a server that cannot be stopped, or that needs over a minute to start, would hold up each real run; the tests that the mutation gate checked run it on CI)
skills/verify/users.mjs:88 "failed" true: no real run (a server that cannot be stopped, or that needs over a minute to start, would hold up each real run; the tests that the mutation gate checked run it on CI)
skills/verify/users.mjs:88 "failed" false: no real run (a server that cannot be stopped, or that needs over a minute to start, would hold up each real run; the tests that the mutation gate checked run it on CI)
skills/verify/users.mjs:96 "e.users.reset" true: Down, Service, Accept, T3, T6
skills/verify/users.mjs:96 "e.users.reset" false: T6
skills/verify/users.mjs:96 "r.code !== 0" true: T6
skills/verify/users.mjs:96 "r.code !== 0" false: Down, Service, Accept, T3
skills/verify/users.mjs:99 "pid" true: Down, Service, Accept, T3
skills/verify/users.mjs:99 "pid" false: T6
skills/verify/users.mjs:104 "bad.length" true: Down, Accept
skills/verify/users.mjs:104 "bad.length" false: Down, Service, Accept, T3, T6
skills/verify/users.mjs:104 "lastLine(bad[0].r.output)" true: Down, Accept
skills/verify/users.mjs:104 "lastLine(bad[0].r.output)" false: no real run (a server that cannot be stopped, or that needs over a minute to start, would hold up each real run; the tests that the mutation gate checked run it on CI)
skills/verify/users.mjs:105 "e.users.alive" true: Down, Service, Accept, T3
skills/verify/users.mjs:105 "e.users.alive" false: T6
skills/verify/users.mjs:105 "r.code !== 0" true: Down, Accept
skills/verify/users.mjs:105 "r.code !== 0" false: Down, Service, Accept, T3
skills/verify/users.mjs:105 "lastLine(r.output)" true: Down, Accept
skills/verify/users.mjs:105 "lastLine(r.output)" false: no real run (a server that cannot be stopped, or that needs over a minute to start, would hold up each real run; the tests that the mutation gate checked run it on CI)
skills/verify/users.mjs:107 "check.code !== 0" true: Down, Accept, T6
skills/verify/users.mjs:107 "check.code !== 0" false: Down, Service, Accept, T3
skills/verify/users.mjs:107 "lastLine(check.output)" true: Down, Accept
skills/verify/users.mjs:107 "lastLine(check.output)" false: T6
skills/verify/users.mjs:116 "e.users.levels" null: Down, Service, Accept, T3, T6
skills/verify/users.mjs:116 "e.users.levels" not null: Down, Accept, T6
skills/verify/users.mjs:121 "r.ms" true: Down, Service, Accept, T3, T6
skills/verify/users.mjs:121 "r.ms" false: T6
skills/verify/users.mjs:122 "r.why" true: Down, Accept, T6
skills/verify/users.mjs:122 "r.why" false: Down, Service, Accept, T3
skills/verify/users.mjs:125 "why.length" true: Down, Accept, T6
skills/verify/users.mjs:125 "why.length" false: Down, Service, Accept, T3
skills/verify/users.mjs:125 "e.accept?.users" true: Down, Accept
skills/verify/users.mjs:125 "e.accept?.users" false: Down, Accept, T6
skills/verify/verify.mjs:75 "SWITCHES.has(a)" true: Tests, Users, Tries, Finds, BugUi, BugIssue, T2, T7
skills/verify/verify.mjs:75 "SWITCHES.has(a)" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:104 "ctx.state.realRun" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:104 "ctx.state.realRun" false: Old
skills/verify/verify.mjs:113 "cmd === 'status'" true: Tests, Tries, Finds, BugTests, BugRed, BugIssue, BugLevel, BugFlag, T2, T8
skills/verify/verify.mjs:113 "cmd === 'status'" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:116 "cmd === 'find'" true: Tests, Users, Tries, Finds, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T7, T8
skills/verify/verify.mjs:116 "cmd === 'find'" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:120 "e instanceof Usage" true: T2
skills/verify/verify.mjs:120 "e instanceof Usage" false: Alone, Tries, Finds, Off, RealCases, BugIssue, BugFlag, T2
skills/verify/verify.mjs:120 "e instanceof FlagError" true: Alone, Off, RealCases, BugFlag
skills/verify/verify.mjs:120 "e instanceof FlagError" false: Tries, Finds, BugIssue, T2
skills/verify/verify.mjs:120 "e.usage" true: Tries, Finds, BugIssue, T2
skills/verify/verify.mjs:120 "e.usage" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/verify.mjs:143 "old" true: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/verify.mjs:143 "old" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:144 "adr?.path" null: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/verify.mjs:144 "adr?.path" not null: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:144 "kept" null: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:144 "kept" not null: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/verify.mjs:144 "facts" true: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/verify.mjs:144 "facts" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:144 "before" true: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/verify.mjs:144 "before" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T1, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:144 "before.realRun" true: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/verify.mjs:144 "before.realRun" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/verify.mjs:273 "perf.real" true: Tests, Users, Tries, Finds, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T7, T8
skills/verify/verify.mjs:273 "perf.real" false: Old
skills/verify/verify.mjs:280 "perf.real" true: Tests, Tries, Finds, BugTests, BugRed, BugIssue, BugLevel, BugFlag, T2, T8
skills/verify/verify.mjs:280 "perf.real" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/verify.mjs:280 "existsSync(file)" true: Tests, Tries, Finds, BugTests, BugRed, BugIssue, BugLevel, BugFlag, T2, T8
skills/verify/verify.mjs:280 "existsSync(file)" false: T2
skills/verify/verify.mjs:281 "ci" true: Tests, T2, T8
skills/verify/verify.mjs:281 "ci" false: Tries, Finds, BugTests, BugRed, BugIssue, BugLevel, BugFlag, T2
skills/verify/verify.mjs:392 "flags.real" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:392 "flags.real" false: Off, Old, BugFlag
skills/verify/verify.mjs:394 "want" true: T2, T6
skills/verify/verify.mjs:394 "want" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:395 "tries.includes(id)" true: T2
skills/verify/verify.mjs:395 "tries.includes(id)" false: T2, T6
skills/verify/verify.mjs:403 "flags.cases" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:403 "flags.cases" false: Off, Old, BugFlag, T6
skills/verify/verify.mjs:404 "cov" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:404 "cov" false: Off, Old, BugFlag, T6
skills/verify/verify.mjs:420 "flags.real" true: Real, Inside, Errors, Alone, Place, Tries
skills/verify/verify.mjs:420 "flags.real" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/verify.mjs:422 "ran" true: T2, T6
skills/verify/verify.mjs:422 "ran" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:425 "flags.real" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:425 "flags.real" false: Off, Old, BugFlag
skills/verify/verify.mjs:433 "group.length > 1" true: T2, T6
skills/verify/verify.mjs:433 "group.length > 1" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:437 "ran" true: T2, T6
skills/verify/verify.mjs:437 "ran" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:437 "e !== group[0]" true: T2, T6
skills/verify/verify.mjs:437 "e !== group[0]" false: T2, T6
skills/verify/verify.mjs:451 "flags.profile" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:451 "flags.profile" false: Off, Old, BugFlag
skills/verify/verify.mjs:453 "flags.real" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:453 "flags.real" false: Off, Old, BugFlag
skills/verify/verify.mjs:454 "flags.real" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:454 "flags.real" false: Off, Old, BugFlag
skills/verify/verify.mjs:454 "want" true: T2, T6
skills/verify/verify.mjs:454 "want" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:455 "cov" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:455 "cov" false: Off, Old, BugFlag, T6
skills/verify/verify.mjs:457 "flags.bugs" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:457 "flags.bugs" false: Off, Old, BugTests, BugRed, BugLevel, BugFlag
skills/verify/verify.mjs:459 "x.pass" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:459 "x.pass" false: Real, Inside, Errors, Measure, Function, Once, Down, Alone, Service, Place, Accept, Tries, BugTests, BugUi, BugRed, BugLevel, BugFlag, T6, T7
skills/verify/verify.mjs:459 "x.extra" null: T6
skills/verify/verify.mjs:459 "x.extra" not null: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:476 "done.length" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:476 "done.length" false: T2
skills/verify/verify.mjs:476 "more.length" true: T2
skills/verify/verify.mjs:476 "more.length" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/verify.mjs:481 "failed.length" true: Real, Inside, Errors, Measure, Function, Once, Down, Alone, Service, Place, Accept, Tries, BugTests, BugUi, BugRed, BugLevel, BugFlag, T6, T7
skills/verify/verify.mjs:481 "failed.length" false: Tests, Measure, Function, Once, Users, Down, Service, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:481 "errors.length" true: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/verify.mjs:481 "errors.length" false: Tests, Measure, Function, Once, Users, Down, Service, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:481 "needsSeen.length" true: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/verify.mjs:481 "needsSeen.length" false: Tests, Measure, Function, Once, Users, Down, Service, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:481 "want" true: T2, T6
skills/verify/verify.mjs:481 "want" false: Tests, Measure, Function, Once, Users, Down, Service, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:482 "bad" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:482 "bad" false: Users, Off, Old, BugFlag, T2, T6
skills/verify/verify.mjs:482 "x.pass" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:482 "x.pass" false: Real, Inside, Errors, Measure, Function, Once, Down, Alone, Service, Place, Accept, Tries, BugTests, BugUi, BugRed, BugLevel, BugFlag, T6, T7
skills/verify/verify.mjs:482 "deps.perf.imageSeen" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:482 "deps.perf.imageSeen" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/verify.mjs:482 "open.length" true: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:482 "open.length" false: Users, Off, Old, BugFlag, T2
skills/verify/verify.mjs:482 "shared.length" true: T2, T6
skills/verify/verify.mjs:482 "shared.length" false: Real, Inside, Tests, Errors, Measure, Function, Once, Users, Down, Alone, Service, Place, Accept, Tries, Finds, Off, Old, Cases, RealCases, Unreached, Langs, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T3, T5, T6, T7, T8
skills/verify/verify.mjs:487 "deps.perf.real" true: Tests, Users, Tries, Finds, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T7, T8
skills/verify/verify.mjs:487 "deps.perf.real" false: BugUi, T7
skills/verify/verify.mjs:487 "deps.perf.bugs" true: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/verify.mjs:487 "deps.perf.bugs" false: BugUi, T7
skills/verify/verify.mjs:489 "r.ok" true: Tests, Users, Tries, Finds, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T7, T8
skills/verify/verify.mjs:489 "r.ok" false: T2
skills/verify/verify.mjs:492 "f.errors" true: Tries, Finds, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T7, T8
skills/verify/verify.mjs:492 "f.errors" false: Tests, Users, Tries, Finds, BugTests, BugUi, BugRed, BugIssue, BugLevel, BugFlag, T2, T7
skills/verify/verify.mjs:541 "deps.perf.real" true: T2
skills/verify/verify.mjs:541 "deps.perf.real" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/verify.mjs:544 "deps.perf.bugs" true: T2
skills/verify/verify.mjs:544 "deps.perf.bugs" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/verify.mjs:544 "j.pass" true: T2
skills/verify/verify.mjs:544 "j.pass" false: T2
skills/verify/verify.mjs:545 "deps.perf.bugs" true: T2
skills/verify/verify.mjs:545 "deps.perf.bugs" false: no real run (an input or a state that no plan in the scenes has; the tests that the mutation gate checked run it on CI)
skills/verify/verify.mjs:545 "j.pass" true: T2
skills/verify/verify.mjs:545 "j.pass" false: T2
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:e8f77adf6a305681 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| items that a user can see, proved by a test run | 80% of all proofs are test runs | 0 in a new verify run | Real, Inside | met |
| local real runs with time, CPU and memory next to the old code | 0 | all, or a written reason | Measure, Once, Slower | met |
| shared flows tried with 1, 5 and 20 users at once | 0 | all | Users, Down, Alone | met |
| new condition cases that neither a test nor a real run shows | not counted: an `if` that was only ever true passes at 100% | 0 without a test; 0 without a real run or a written reason | Cases, RealCases, Unreached | met |
| bugs found by a real run and fixed with no test at each level | not checked | 0, or the answer of the user | BugTests, BugUi, BugRed, BugIssue, BugLevel | met |
