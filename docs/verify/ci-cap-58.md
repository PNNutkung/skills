# Verify: ci-cap-58 (ADR 0017)

Notes (not an item; numbers from the runs named here):
- CiTime and FileTime are accepted as A19: their evidence is the 5 CI runs per shard of 9e9db78, read from the job logs by `node /mnt/project-files/ci-cap-58/verify/ci-times.mjs <sha>`. Its full output is in the CpuTrend section below (same command).
- LessCpu is accepted as A17 and is **not met**. One run each in the same 4-core container, ABBA order (`time node rules/checks/run-tests.mjs --test-reporter=dot`, user+sys): main 84cfa9e 326.8 / 333.4 / 320.1 CPU-s (median 326.8), 5ac5b2d 320.8 / 311.4 / 290.8 CPU-s (median 311.4): 4.7% less. The 235 CPU-s target needed about 16% less. The 2 shards (A16) carry the time goal instead. The "met" in the outcome table below counts the accepted answer, not the target.

## CiTime
<!-- verify: written by verify.mjs; sha256:c95d2d84b41c2038 -->
env: ci (accepted)
run: (none: accepted by the user)
result: accepted A19
expect: exit 0; regex /^CiTime pass$/m
```
A19: A
```

## FileTime
<!-- verify: written by verify.mjs; sha256:79ef0cd91530d535 -->
env: ci (accepted)
run: (none: accepted by the user)
result: accepted A19
expect: exit 0; regex /^FileTime pass$/m
```
A19: A
```

## CpuTrend
<!-- verify: written by verify.mjs; sha256:332e678a5ebdfe08 -->
env: ci (local shell)
run: node /mnt/project-files/ci-cap-58/verify/ci-times.mjs $(git rev-parse HEAD)
result: pass
expect: exit 0; regex /^CpuTrend pass$/m
```
run 46882932571 on 9e9db78: 10 shard jobs
shard	job	conclusion	wall_s	cpu_s	suiteWarn	over	warn files	slowest 5
1	143466470179	success	49.8	188.9	-	0	-	tdd.gates.test.mjs=16.4 tdd.cli.test.mjs=15.3 e2e.default.strays.test.mjs=13.9 tdd.zproc.test.mjs=13.8 tdd.fast.test.mjs=12.9
2	143469755446	success	72	241.7	-	0	-	e2e.default.test.mjs=19.8 tdd.speed.test.mjs=18.2 e2e.speed.quick.test.mjs=15.7 e2e.speed.alloff.test.mjs=15.1 sandbox-run.test.mjs=14.6
1	143470722819	success	50.1	190.3	-	0	-	tdd.gates.test.mjs=18 tdd.cli.test.mjs=14.8 tdd.zproc.test.mjs=14.5 tdd.fast.test.mjs=13.6 e2e.default.strays.test.mjs=12.9
2	143471761674	success	57.4	185.5	-	0	-	tdd.speed.test.mjs=14.3 e2e.default.test.mjs=13.7 sandbox-run.test.mjs=12.3 run-tests.test.mjs=11.7 mutate.flags.test.mjs=11.2
1	143472665517	success	43.6	163.7	-	0	-	tdd.gates.test.mjs=15.7 tdd.zproc.test.mjs=13.4 tdd.cli.test.mjs=13.2 tdd.fast.test.mjs=11.5 e2e.default.strays.test.mjs=10.5
2	143473632313	success	55.1	176.6	-	0	-	tdd.speed.test.mjs=13.7 e2e.default.test.mjs=13.3 sandbox-run.test.mjs=12 run-tests.test.mjs=11.3 mutate.flags.test.mjs=11
1	143474600584	success	54.9	209.3	-	0	-	tdd.gates.test.mjs=19.5 tdd.cli.test.mjs=16.2 tdd.zproc.test.mjs=15.4 tdd.fast.test.mjs=14.7 e2e.default.strays.test.mjs=13.6
2	143475583971	success	58.9	189.3	-	0	-	tdd.speed.test.mjs=14.5 e2e.default.test.mjs=14 sandbox-run.test.mjs=12.6 run-tests.test.mjs=11.8 e2e.speed.quick.test.mjs=11.5
1	143476582415	success	54.7	207.8	-	0	-	tdd.gates.test.mjs=17.5 tdd.cli.test.mjs=17.5 e2e.default.strays.test.mjs=15.2 tdd.zproc.test.mjs=14.8 tdd.fast.test.mjs=14.2
2	143476580003	success	50.2	160.2	-	0	-	tdd.speed.test.mjs=11.4 run-tests.test.mjs=11.4 e2e.default.test.mjs=11.3 sandbox-run.test.mjs=11.1 e2e.speed.quick.test.mjs=9.6
shard 1: 5 runs, wall 49.8, 50.1, 43.6, 54.9, 54.7 s; median 50.1 s, max 54.9 s: ok
shard 2: 5 runs, wall 72, 57.4, 55.1, 58.9, 50.2 s; median 57.4 s, max 72 s: ok
CiTime pass
tdd.zproc.test.mjs: listed in 5 slowest-5 lists (13.8, 14.5, 13.4, 15.4, 14.8 s); otherwise under the 5th slowest of its job (at most 14.6 s): ok
mutate.test.mjs: listed in 0 slowest-5 lists (- s); otherwise under the 5th slowest of its job (at most 14.6 s): ok
mutate.flags.test.mjs: listed in 2 slowest-5 lists (11.2, 11 s); otherwise under the 5th slowest of its job (at most 14.6 s): ok
FileTime pass
every shard job prints wall and CPU-s and still succeeds: ok
CpuTrend pass
```

## ZprocSleep
<!-- verify: written by verify.mjs; sha256:50046416de0b6f91 -->
env: cloud (local shell)
run: ! grep -nE 'sleep 0\.[1-9]|setTimeout\(r, [1-9][0-9]{2,}' skills/paired-agent-tdd/tdd.zproc.test.mjs skills/paired-agent-tdd/fixtures/test-fixture.mjs && grep -n 'await waitFor' skills/paired-agent-tdd/tdd.zproc.test.mjs && node rules/checks/run-tests.mjs --test-reporter=spec skills/paired-agent-tdd/tdd.zproc.test.mjs
result: pass
expect: exit 0; regex /^✔ zproc: ZT_TEST_PROCESS_MAX caps the test commands ONE gate runs at once/m
```
21:  assert.equal(await waitFor(() => 7, { timeoutMs: 30 }), 7);
34:    try { await waitFor(() => done || stub.peak() >= need, { what: `${need} test commands at once in ${cmd.join(' ')}` }); } finally { stub.release(); }
✔ should fail naming what it waited for when the state never comes (31.638301ms)
✔ zproc: ZT_TEST_PROCESS_MAX caps the test commands ONE gate runs at once (red; green with its test probe, mutation probe and coverage; reflake; final); unset runs as before (9359.762067ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 9464.111486
```

## NoCapRaise
<!-- verify: written by verify.mjs; sha256:3f7ff57fbd87c3b0 -->
env: cloud (local shell)
run: node -e "import('./rules/checks/test-time.mjs').then(m => console.log('caps', JSON.stringify(m.DEFAULT_SECONDS)))" && git diff --stat origin/main -- rules/checks/test-time.mjs && git diff origin/main -- rules/checks/test-time.mjs | grep -E '^[-+].*DEFAULT_SECONDS' || echo 'DEFAULT_SECONDS line unchanged'
result: pass
expect: exit 0; regex /^caps \{"file":30,"suite":120,"fileWarn":20,"suiteWarn":100\}\n[\s\S]*DEFAULT_SECONDS line unchanged/
```
caps {"file":30,"suite":120,"fileWarn":20,"suiteWarn":100}
 rules/checks/test-time.mjs | 37 +++++++++++++++++++++++++++++--------
 1 file changed, 29 insertions(+), 8 deletions(-)
DEFAULT_SECONDS line unchanged
```

## NoLoss
<!-- verify: written by verify.mjs; sha256:7758863546f68e24 -->
env: cloud (local shell)
run: node /mnt/project-files/ci-cap-58/verify/noloss.mjs
result: pass
expect: exit 0; regex /^NoLoss pass$/m
```
test cases: origin/main 2096, HEAD 2112
test-names: ok true, bad 0, removed tests mapped in test-merges.json: 3
NoLoss pass
```

## Parity
<!-- verify: written by verify.mjs; sha256:00a598532e6bb429 -->
env: cloud (local shell)
run: node rules/checks/run-tests.mjs --test-reporter=spec skills/dev-workflow/workflow.mut-gate.test.mjs skills/mutation/proc.test.mjs
result: pass
expect: exit 0; regex /^✔ should write the same RUN\/mutation.json and start no runner process when the gate runs the built-in direct runner in process/m
```
✔ should write the no-source result and open the gate when the branch changes only a test file (108.441101ms)
✔ should run a changed test that imports nothing and leave out a deleted test when the branch changes a source (386.8724ms)
✔ should find no test and name the mutants when an existing JavaScript test sits beside a changed python source (143.597157ms)
✔ should find no test and name the mutants when an existing python test sits beside a changed JavaScript source (137.29011ms)
✔ should run an existing .mjs test on a changed .js source when both are JavaScript (226.472986ms)
✔ should count every mutant of every changed source in the error and in RUN/mutation.json when no test reaches them (74.691345ms)
✔ should open the gate and write a passing result when no test reaches a source with no mutable line (62.245958ms)
✔ should write pass false and refuse when a mutant survives although the score is not under the minimum (187.184775ms)
✔ should write pass false and name the unverifiable count when no mutant survives but the score is under the minimum (244.455633ms)
✔ should print the score rounded to one decimal when one of two mutants survives (197.182826ms)
✔ should list the step errors first and the mutation errors after when both close the gate (209.413658ms)
✔ should exit 2 with the mutation error first and the step errors after when the kept test command is not usable (56.166652ms)
✔ should write the same RUN/mutation.json and start no runner process when the gate runs the built-in direct runner in process (416.937086ms)
✔ should say not source when a file sits under a fixtures/ folder at any depth (Proc happy) (1.429477ms)
✔ should say source when fixtures is only part of a file name or a folder is named fixture (Proc edge) (0.222064ms)
✔ should keep TEST matching what zero-trust-review triage.py matches when a fixtures file is checked (Proc fail) (0.097897ms)
✔ should refuse the repo root, an absolute path and a path that climbs out when a path is made repo-relative (Proc fail) (0.361878ms)
✔ should refuse the filesystem root with the same error as other paths outside the repo when a path is made repo-relative (Proc fail) (0.872721ms)
✔ should grant only the directories inside the repo that a .pth file names by absolute path when editable roots are found (Proc happy) (6.869253ms)
✔ should run git with a 256 MiB output cap and no optional locks when git is run (Proc edge) (145.36654ms)
✔ should give the old-side mode, blob and status of every changed path when the change is listed (Proc happy) (68.563006ms)
✔ should put back the base content and file modes and delete added files when a head copy is restored (Proc happy) (108.968189ms)
✔ should give a copied tree the same paths, modes, symlink targets and contents as a fresh extract when a run asks for several trees of one rev (355.858414ms)
✔ should copy later trees without running git again when the cache of the run already holds the rev (109.865062ms)
✔ should fail with the same message as an uncached extract and keep no tree source when git archive fails (54.980133ms)
✔ should create every missing directory of a nested path when a directory is ensured (Proc happy) (1.600089ms)
✔ should create nothing, not even the root, when the path names the root itself (Proc edge) (0.468534ms)
✔ should remove a whole directory tree when a path is cleared (Proc happy) (1.401575ms)
✔ should keep the last 200 characters of the output when no tail length is asked for (Proc edge) (1.447339ms)
✔ should keep the last o.tail characters before trailing blank output when the output ends in a long run of spaces (Proc edge) (32.179828ms)
(node:14677) ExperimentalWarning: The MockTimers API is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
✔ should report the run time in seconds rounded to a tenth when a command runs in-process or through the runner (Proc happy) (31.574709ms)
✔ should hard-stop an in-process runner exactly timeout + 10 s after it started when it hangs (Proc edge) (0.832161ms)
✔ should hard-stop an in-process runner exactly 10 s after the stop signal when it ignores the stop (Proc edge) (0.383652ms)
✔ should leave no backstop behind when the stop listener is called again after the command ended (Proc edge) (0.282949ms)
✔ should kill the runner process exactly timeout + 10 s after it started when it hangs (Proc edge) (359.175192ms)
✔ should kill the runner process exactly 10 s after the stop signal when it ignores SIGTERM (Proc edge) (59.401316ms)
✔ should accept exit 255 and refuse exit 256 when a head run file is checked (Proc edge) (0.793976ms)
✔ should export a 15 s check timeout when the runner backend is asked for (Proc happy) (0.107739ms)
✔ should say none when the runner --check outlasts the timeout and give its first stdout line when it does not (Proc edge) (2342.334595ms)
ℹ tests 39
ℹ suites 0
ℹ pass 39
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 3757.333946
```

## TestTimes
<!-- verify: written by verify.mjs; sha256:2bb8e7b2b0e209a2 -->
env: cloud (local shell)
run: node /mnt/project-files/ci-cap-58/verify/testtimes.mjs
result: pass
expect: exit 0; regex /^TestTimes pass$/m
```
tracked test files 183, with a time 183, missing: none
first 5 started: skills/paired-agent-tdd/tdd.gates.test.mjs (16410 ms), skills/verify/perf-run.test.mjs (13618 ms), skills/paired-agent-tdd/tdd.speed.test.mjs (12454 ms), skills/paired-agent-tdd/tdd.cli.test.mjs (12029 ms), skills/paired-agent-tdd/e2e.default.test.mjs (11883 ms)
known times run slowest first: true
TestTimes pass
```

## ShardSplit
<!-- verify: written by verify.mjs; sha256:f6ff89d1e24fad3a -->
env: cloud (local shell)
run: node rules/checks/run-tests.mjs --test-reporter=spec rules/checks/run-tests.shard.test.mjs
result: pass
expect: exit 0; regex /^✔ should give every file to exactly one shard, keep the slowest-first order inside each and balance the known times when it splits the files into shards/m
```
✔ should give every file to exactly one shard, keep the slowest-first order inside each and balance the known times when it splits the files into shards (2.535876ms)
✔ should cover every file exactly once over all shards when the files, their times and the shard count are random (fuzz) (20.919412ms)
✔ should read i/n with 1 <= i <= n and throw naming the fix when a --shard value is not valid (0.949711ms)
✔ should run only its shard of the files, run nothing for an empty shard and exit 2 with the fix for a bad shard when it runs with --shard (137.585647ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 228.282356
```

## LessCpu
<!-- verify: written by verify.mjs; sha256:3ef6638022a8fd6c -->
env: cloud (accepted)
run: (none: accepted by the user)
result: accepted A17
expect: exit 0; regex /^LessCpu pass$/m
```
A17: A
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:3dbe413ffdff5370 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| suite wall time per shard, node 24 ubuntu CI (2 shards), 5 runs | 134.7-136.9 s | each under 120 s, median at most 100 s | CiTime, ShardSplit, NoCapRaise | met |
| tdd.zproc.test.mjs and mutate.test.mjs wall time on the same job | 19.0-23.5 s | under 20 s in 5 of 5 runs | FileTime, ZprocSleep | met |
| local suite CPU-s (cloud, 4 cores) | 280.9 | at most 235 | LessCpu | met |
