# Verify: mutation-speed (ADR 0042)

## ByLine
<!-- verify: written by verify.mjs; sha256:c7bbba3f285b95d2 -->
env: cloud (local shell)
run: MUTATION_TEST_COVERAGE_PATH=/tmp/covpkg node --test --test-reporter=spec skills/mutation/engine.coverage.test.mjs skills/mutation/coverage.test.mjs skills/mutation/coverage.fuzz.test.mjs skills/mutation/coverage.python.test.mjs skills/mutation/select.test.mjs skills/mutation/engine.sweep.test.mjs skills/mutation/sweep.test.mjs skills/mutation/engine.limit.test.mjs skills/mutation/cli.coverage.test.mjs skills/mutation/engine.survivors.test.mjs skills/dev-workflow/journal.test.mjs skills/dev-workflow/journal.fuzz.test.mjs skills/dev-workflow/workflow.mut-coverage.test.mjs skills/dev-workflow/workflow.mut-saved.test.mjs skills/dev-workflow/workflow.mut-resume.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with ByLine
shared: one run for ByLine, ByFile, Python, NoData, Sweep, Limit, Jobs, Save, Reuse, Trust, Cut, Status, Others
```
✔ should drop exactly the changed line when any byte of a mutant line is flipped (235.209044ms)
✔ should never give a result that was not added when random bytes are changed, cut or put in (631.729809ms)
✔ should hold the lock after a take-over when the lock file holds random bytes (88.216294ms)
✔ should let exactly one process win when four ask for a stale lock in the same moment (1820.942855ms)
✔ should give back each result as it was added when the journal is read with its key (11.095542ms)
✔ should have a result on disk when add returns (1.732476ms)
✔ should keep the last line of a mutant when it was added twice (1.481512ms)
✔ should give one result for each start and count only the last when a gate was started again (1.483144ms)
✔ should leave out a mutant when it was added before the start (1.448688ms)
✔ should delete the file when the journal is closed (0.998578ms)
✔ should make files that only the owner can read when the umask is 0 (1.675792ms)
✔ should give null when the journal was written with another key (1.022309ms)
✔ should leave out a line when someone changed its verdict (3.432313ms)
✔ should leave out lines when they were not written by the journal or have another key (12.528667ms)
✔ should lose only the last mutant when the last line is cut at any byte (177.491162ms)
✔ should keep the results on both sides when a new start follows a cut line (1.776398ms)
✔ should give null when the first line is cut (125.989783ms)
✔ should name the holder until the release when a second gate asks for the lock (1.994458ms)
✔ should take over the lock when its process is dead (80.475101ms)
✔ should take over the lock when its pid now belongs to another process (2096.829767ms)
✔ should take over the lock when the file holds garbage (33.35473ms)
✔ should ask ps for the start of a process, the same in each time zone, when the system has no /proc (49.758259ms)
✔ should add a test to the survivors that passed it when the sweep saved that (1.796908ms)
✔ should throw and leave no file when the lock cannot be made (1.174351ms)
✔ should leave the lock in place when release is called by an earlier owner (1.65449ms)
✔ should let exactly one process win when two ask for the lock of a dead process in the same moment (1414.753899ms)
✔ should make a key of 32 random bytes when a run gets its first one (0.618773ms)
✔ should keep the lock when it names a live process, also one that could not read its own start time (1.669127ms)
✔ should remove the claim of another process only when it is more than 5 seconds old (81.347785ms)
(node:26770) ExperimentalWarning: The MockTimers API is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
✔ should read coverage as the default and both values in any case when the select flag is read (6.34412ms)
✔ should stop with exit 2 and name the fix when the select flag has another value (122.272414ms)
✔ should start the engine with 1.5 test runs for each core when the mode is coverage or imports (3242.919535ms)
✔ should run a test that only a computed import links when the mode is imports, and not when it is coverage (2811.833456ms)
✔ should refuse, name the running gate and run nothing when a live process holds the lock (97.197731ms)
✔ should leave no lock and no saved lines when the gate ended open, shut or with a usage error (3483.2427ms)
✔ should show how many mutants are done and the survivors when a gate runs or was stopped (434.730008ms)
✔ should say nothing about the gate when no gate runs and none was stopped (223.492552ms)
✔ should count nothing when the saved lines were not written by next (183.00109ms)
✔ should name the test files in a note when they gave no coverage (1233.078128ms)
✔ should note how many survivors were checked when the sweep ran (1314.461461ms)
✔ should give no mutation note when each test has coverage and nothing was left out (1193.566254ms)
✔ should say how to install coverage.py when a Python source changed and
... [cut: the output was 19683 chars; the first and last 4000 are kept] ...
rn a survivor into killed when a test that coverage left out finds it (548.747584ms)
✔ should run a left-out test once with all survivors when it passes (338.398491ms)
✔ should keep the other survivor when a left-out test finds only one of two (622.968929ms)
✔ should keep both survivors when a left-out test fails only with the two together (634.93526ms)
✔ should plant survivors of one line in separate rounds when a line has more than one (412.084438ms)
✔ should find the right one when one of the survivors of a line fails a left-out test (710.480805ms)
✔ should run no sweep when every survivor is marked equivalent (554.748823ms)
✔ should run no sweep when no linked test was left out (293.908392ms)
✔ should tell onSwept which survivors passed each left-out test when that test ends (651.209656ms)
✔ should pick the test that imports a file directly or through other modules when the graph reaches it (FinalSpeed happy) (42.39759ms)
✔ should pick no test when no test file reaches the file (FinalSpeed fail) (32.06839ms)
✔ should give every test when the file is in a language without an import graph (FinalSpeed edge) (34.66405ms)
✔ should follow re-exports and stop on import cycles when it walks the graph (FinalSpeed) (33.501003ms)
✔ should keep a test whose graph holds an import() with a computed path when the target is an unrelated file (TestSelect happy) (31.881555ms)
✔ should not return a test when its graph has only string-literal imports that miss the target (TestSelect fail) (28.412107ms)
✔ should follow import() with a quoted or plain template literal path and treat a template with ${} as unknown when the graph is walked (TestSelect edge) (30.770089ms)
✔ should keep the zero-trust-review tests that reach skills/mutation through MUTATION_SKILL_DIR when it runs on this repo (TestSelect edge) (1.489118ms)
✔ should read a test file of exactly 4 MiB and skip one byte more when the graph is walked (TestSelect edge) (16.724534ms)
✔ should not follow a test file that is a symlink when the graph is walked (TestSelect edge) (1.287821ms)
✔ should not read an imported file that is not JavaScript when the graph is walked (TestSelect edge) (0.965971ms)
✔ should not follow an import that leaves the repo when the file out of the tree holds a computed import() (TestSelect edge) (0.80542ms)
✔ should return a test that spawns the file by its base name when it has no import edge to it (TestSelect happy) (0.86562ms)
✔ should not return a test when it names another file or names the file only in a comment (TestSelect fail) (0.895076ms)
✔ should match the base name exactly and count a helper in the graph that names it when tests are picked by name (TestSelect edge) (1.4931ms)
✔ should name only the tests with a written-out import when it looks for the importers of a file (65.139968ms)
✔ should narrow a failing test down by halves when it finds one of eight survivors (7.114704ms)
✔ should leave a found mutant out of the later runs when more tests follow (2.294425ms)
✔ should plant a found mutant no more when two tests run at the same moment (4.000044ms)
✔ should skip a test when every survivor that it was left out for is found (1.377936ms)
✔ should keep the survivor and not mark it as tried when its single run is not conclusive (1.359981ms)
✔ should not mark a survivor as tried when its test does not count (1.206971ms)
✔ should count a mutant as found when its single run hangs (1.161901ms)
✔ should mark nothing when a run is aborted (2.199423ms)
✔ should start no more work when the gate is stopped (17.863527ms)
✔ should put mutants of one line in different rounds when lines of two files have the same number (0.273088ms)
✔ should refuse to plant when the file is a symlink (1.464812ms)
✔ should start the slowest test first when the sweep has several (1.169928ms)
✔ should run three survivors one by one and no halves when their test fails (1.459516ms)
ℹ tests 203
ℹ suites 0
ℹ pass 203
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 33581.248941
```

## ByFile
<!-- verify: written by verify.mjs; sha256:ebd12e963f1ac59c -->
env: cloud (local shell)
run: MUTATION_TEST_COVERAGE_PATH=/tmp/covpkg node --test --test-reporter=spec skills/mutation/engine.coverage.test.mjs skills/mutation/coverage.test.mjs skills/mutation/coverage.fuzz.test.mjs skills/mutation/coverage.python.test.mjs skills/mutation/select.test.mjs skills/mutation/engine.sweep.test.mjs skills/mutation/sweep.test.mjs skills/mutation/engine.limit.test.mjs skills/mutation/cli.coverage.test.mjs skills/mutation/engine.survivors.test.mjs skills/dev-workflow/journal.test.mjs skills/dev-workflow/journal.fuzz.test.mjs skills/dev-workflow/workflow.mut-coverage.test.mjs skills/dev-workflow/workflow.mut-saved.test.mjs skills/dev-workflow/workflow.mut-resume.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with ByFile
shared: one run for ByLine, ByFile, Python, NoData, Sweep, Limit, Jobs, Save, Reuse, Trust, Cut, Status, Others
```
✔ should drop exactly the changed line when any byte of a mutant line is flipped (235.209044ms)
✔ should never give a result that was not added when random bytes are changed, cut or put in (631.729809ms)
✔ should hold the lock after a take-over when the lock file holds random bytes (88.216294ms)
✔ should let exactly one process win when four ask for a stale lock in the same moment (1820.942855ms)
✔ should give back each result as it was added when the journal is read with its key (11.095542ms)
✔ should have a result on disk when add returns (1.732476ms)
✔ should keep the last line of a mutant when it was added twice (1.481512ms)
✔ should give one result for each start and count only the last when a gate was started again (1.483144ms)
✔ should leave out a mutant when it was added before the start (1.448688ms)
✔ should delete the file when the journal is closed (0.998578ms)
✔ should make files that only the owner can read when the umask is 0 (1.675792ms)
✔ should give null when the journal was written with another key (1.022309ms)
✔ should leave out a line when someone changed its verdict (3.432313ms)
✔ should leave out lines when they were not written by the journal or have another key (12.528667ms)
✔ should lose only the last mutant when the last line is cut at any byte (177.491162ms)
✔ should keep the results on both sides when a new start follows a cut line (1.776398ms)
✔ should give null when the first line is cut (125.989783ms)
✔ should name the holder until the release when a second gate asks for the lock (1.994458ms)
✔ should take over the lock when its process is dead (80.475101ms)
✔ should take over the lock when its pid now belongs to another process (2096.829767ms)
✔ should take over the lock when the file holds garbage (33.35473ms)
✔ should ask ps for the start of a process, the same in each time zone, when the system has no /proc (49.758259ms)
✔ should add a test to the survivors that passed it when the sweep saved that (1.796908ms)
✔ should throw and leave no file when the lock cannot be made (1.174351ms)
✔ should leave the lock in place when release is called by an earlier owner (1.65449ms)
✔ should let exactly one process win when two ask for the lock of a dead process in the same moment (1414.753899ms)
✔ should make a key of 32 random bytes when a run gets its first one (0.618773ms)
✔ should keep the lock when it names a live process, also one that could not read its own start time (1.669127ms)
✔ should remove the claim of another process only when it is more than 5 seconds old (81.347785ms)
(node:26770) ExperimentalWarning: The MockTimers API is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
✔ should read coverage as the default and both values in any case when the select flag is read (6.34412ms)
✔ should stop with exit 2 and name the fix when the select flag has another value (122.272414ms)
✔ should start the engine with 1.5 test runs for each core when the mode is coverage or imports (3242.919535ms)
✔ should run a test that only a computed import links when the mode is imports, and not when it is coverage (2811.833456ms)
✔ should refuse, name the running gate and run nothing when a live process holds the lock (97.197731ms)
✔ should leave no lock and no saved lines when the gate ended open, shut or with a usage error (3483.2427ms)
✔ should show how many mutants are done and the survivors when a gate runs or was stopped (434.730008ms)
✔ should say nothing about the gate when no gate runs and none was stopped (223.492552ms)
✔ should count nothing when the saved lines were not written by next (183.00109ms)
✔ should name the test files in a note when they gave no coverage (1233.078128ms)
✔ should note how many survivors were checked when the sweep ran (1314.461461ms)
✔ should give no mutation note when each test has coverage and nothing was left out (1193.566254ms)
✔ should say how to install coverage.py when a Python source changed and
... [cut: the output was 19683 chars; the first and last 4000 are kept] ...
rn a survivor into killed when a test that coverage left out finds it (548.747584ms)
✔ should run a left-out test once with all survivors when it passes (338.398491ms)
✔ should keep the other survivor when a left-out test finds only one of two (622.968929ms)
✔ should keep both survivors when a left-out test fails only with the two together (634.93526ms)
✔ should plant survivors of one line in separate rounds when a line has more than one (412.084438ms)
✔ should find the right one when one of the survivors of a line fails a left-out test (710.480805ms)
✔ should run no sweep when every survivor is marked equivalent (554.748823ms)
✔ should run no sweep when no linked test was left out (293.908392ms)
✔ should tell onSwept which survivors passed each left-out test when that test ends (651.209656ms)
✔ should pick the test that imports a file directly or through other modules when the graph reaches it (FinalSpeed happy) (42.39759ms)
✔ should pick no test when no test file reaches the file (FinalSpeed fail) (32.06839ms)
✔ should give every test when the file is in a language without an import graph (FinalSpeed edge) (34.66405ms)
✔ should follow re-exports and stop on import cycles when it walks the graph (FinalSpeed) (33.501003ms)
✔ should keep a test whose graph holds an import() with a computed path when the target is an unrelated file (TestSelect happy) (31.881555ms)
✔ should not return a test when its graph has only string-literal imports that miss the target (TestSelect fail) (28.412107ms)
✔ should follow import() with a quoted or plain template literal path and treat a template with ${} as unknown when the graph is walked (TestSelect edge) (30.770089ms)
✔ should keep the zero-trust-review tests that reach skills/mutation through MUTATION_SKILL_DIR when it runs on this repo (TestSelect edge) (1.489118ms)
✔ should read a test file of exactly 4 MiB and skip one byte more when the graph is walked (TestSelect edge) (16.724534ms)
✔ should not follow a test file that is a symlink when the graph is walked (TestSelect edge) (1.287821ms)
✔ should not read an imported file that is not JavaScript when the graph is walked (TestSelect edge) (0.965971ms)
✔ should not follow an import that leaves the repo when the file out of the tree holds a computed import() (TestSelect edge) (0.80542ms)
✔ should return a test that spawns the file by its base name when it has no import edge to it (TestSelect happy) (0.86562ms)
✔ should not return a test when it names another file or names the file only in a comment (TestSelect fail) (0.895076ms)
✔ should match the base name exactly and count a helper in the graph that names it when tests are picked by name (TestSelect edge) (1.4931ms)
✔ should name only the tests with a written-out import when it looks for the importers of a file (65.139968ms)
✔ should narrow a failing test down by halves when it finds one of eight survivors (7.114704ms)
✔ should leave a found mutant out of the later runs when more tests follow (2.294425ms)
✔ should plant a found mutant no more when two tests run at the same moment (4.000044ms)
✔ should skip a test when every survivor that it was left out for is found (1.377936ms)
✔ should keep the survivor and not mark it as tried when its single run is not conclusive (1.359981ms)
✔ should not mark a survivor as tried when its test does not count (1.206971ms)
✔ should count a mutant as found when its single run hangs (1.161901ms)
✔ should mark nothing when a run is aborted (2.199423ms)
✔ should start no more work when the gate is stopped (17.863527ms)
✔ should put mutants of one line in different rounds when lines of two files have the same number (0.273088ms)
✔ should refuse to plant when the file is a symlink (1.464812ms)
✔ should start the slowest test first when the sweep has several (1.169928ms)
✔ should run three survivors one by one and no halves when their test fails (1.459516ms)
ℹ tests 203
ℹ suites 0
ℹ pass 203
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 33581.248941
```

## Python
<!-- verify: written by verify.mjs; sha256:33bc0dc6834e1bef -->
env: cloud (local shell)
run: MUTATION_TEST_COVERAGE_PATH=/tmp/covpkg node --test --test-reporter=spec skills/mutation/engine.coverage.test.mjs skills/mutation/coverage.test.mjs skills/mutation/coverage.fuzz.test.mjs skills/mutation/coverage.python.test.mjs skills/mutation/select.test.mjs skills/mutation/engine.sweep.test.mjs skills/mutation/sweep.test.mjs skills/mutation/engine.limit.test.mjs skills/mutation/cli.coverage.test.mjs skills/mutation/engine.survivors.test.mjs skills/dev-workflow/journal.test.mjs skills/dev-workflow/journal.fuzz.test.mjs skills/dev-workflow/workflow.mut-coverage.test.mjs skills/dev-workflow/workflow.mut-saved.test.mjs skills/dev-workflow/workflow.mut-resume.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Python
shared: one run for ByLine, ByFile, Python, NoData, Sweep, Limit, Jobs, Save, Reuse, Trust, Cut, Status, Others
```
✔ should drop exactly the changed line when any byte of a mutant line is flipped (235.209044ms)
✔ should never give a result that was not added when random bytes are changed, cut or put in (631.729809ms)
✔ should hold the lock after a take-over when the lock file holds random bytes (88.216294ms)
✔ should let exactly one process win when four ask for a stale lock in the same moment (1820.942855ms)
✔ should give back each result as it was added when the journal is read with its key (11.095542ms)
✔ should have a result on disk when add returns (1.732476ms)
✔ should keep the last line of a mutant when it was added twice (1.481512ms)
✔ should give one result for each start and count only the last when a gate was started again (1.483144ms)
✔ should leave out a mutant when it was added before the start (1.448688ms)
✔ should delete the file when the journal is closed (0.998578ms)
✔ should make files that only the owner can read when the umask is 0 (1.675792ms)
✔ should give null when the journal was written with another key (1.022309ms)
✔ should leave out a line when someone changed its verdict (3.432313ms)
✔ should leave out lines when they were not written by the journal or have another key (12.528667ms)
✔ should lose only the last mutant when the last line is cut at any byte (177.491162ms)
✔ should keep the results on both sides when a new start follows a cut line (1.776398ms)
✔ should give null when the first line is cut (125.989783ms)
✔ should name the holder until the release when a second gate asks for the lock (1.994458ms)
✔ should take over the lock when its process is dead (80.475101ms)
✔ should take over the lock when its pid now belongs to another process (2096.829767ms)
✔ should take over the lock when the file holds garbage (33.35473ms)
✔ should ask ps for the start of a process, the same in each time zone, when the system has no /proc (49.758259ms)
✔ should add a test to the survivors that passed it when the sweep saved that (1.796908ms)
✔ should throw and leave no file when the lock cannot be made (1.174351ms)
✔ should leave the lock in place when release is called by an earlier owner (1.65449ms)
✔ should let exactly one process win when two ask for the lock of a dead process in the same moment (1414.753899ms)
✔ should make a key of 32 random bytes when a run gets its first one (0.618773ms)
✔ should keep the lock when it names a live process, also one that could not read its own start time (1.669127ms)
✔ should remove the claim of another process only when it is more than 5 seconds old (81.347785ms)
(node:26770) ExperimentalWarning: The MockTimers API is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
✔ should read coverage as the default and both values in any case when the select flag is read (6.34412ms)
✔ should stop with exit 2 and name the fix when the select flag has another value (122.272414ms)
✔ should start the engine with 1.5 test runs for each core when the mode is coverage or imports (3242.919535ms)
✔ should run a test that only a computed import links when the mode is imports, and not when it is coverage (2811.833456ms)
✔ should refuse, name the running gate and run nothing when a live process holds the lock (97.197731ms)
✔ should leave no lock and no saved lines when the gate ended open, shut or with a usage error (3483.2427ms)
✔ should show how many mutants are done and the survivors when a gate runs or was stopped (434.730008ms)
✔ should say nothing about the gate when no gate runs and none was stopped (223.492552ms)
✔ should count nothing when the saved lines were not written by next (183.00109ms)
✔ should name the test files in a note when they gave no coverage (1233.078128ms)
✔ should note how many survivors were checked when the sweep ran (1314.461461ms)
✔ should give no mutation note when each test has coverage and nothing was left out (1193.566254ms)
✔ should say how to install coverage.py when a Python source changed and
... [cut: the output was 19683 chars; the first and last 4000 are kept] ...
rn a survivor into killed when a test that coverage left out finds it (548.747584ms)
✔ should run a left-out test once with all survivors when it passes (338.398491ms)
✔ should keep the other survivor when a left-out test finds only one of two (622.968929ms)
✔ should keep both survivors when a left-out test fails only with the two together (634.93526ms)
✔ should plant survivors of one line in separate rounds when a line has more than one (412.084438ms)
✔ should find the right one when one of the survivors of a line fails a left-out test (710.480805ms)
✔ should run no sweep when every survivor is marked equivalent (554.748823ms)
✔ should run no sweep when no linked test was left out (293.908392ms)
✔ should tell onSwept which survivors passed each left-out test when that test ends (651.209656ms)
✔ should pick the test that imports a file directly or through other modules when the graph reaches it (FinalSpeed happy) (42.39759ms)
✔ should pick no test when no test file reaches the file (FinalSpeed fail) (32.06839ms)
✔ should give every test when the file is in a language without an import graph (FinalSpeed edge) (34.66405ms)
✔ should follow re-exports and stop on import cycles when it walks the graph (FinalSpeed) (33.501003ms)
✔ should keep a test whose graph holds an import() with a computed path when the target is an unrelated file (TestSelect happy) (31.881555ms)
✔ should not return a test when its graph has only string-literal imports that miss the target (TestSelect fail) (28.412107ms)
✔ should follow import() with a quoted or plain template literal path and treat a template with ${} as unknown when the graph is walked (TestSelect edge) (30.770089ms)
✔ should keep the zero-trust-review tests that reach skills/mutation through MUTATION_SKILL_DIR when it runs on this repo (TestSelect edge) (1.489118ms)
✔ should read a test file of exactly 4 MiB and skip one byte more when the graph is walked (TestSelect edge) (16.724534ms)
✔ should not follow a test file that is a symlink when the graph is walked (TestSelect edge) (1.287821ms)
✔ should not read an imported file that is not JavaScript when the graph is walked (TestSelect edge) (0.965971ms)
✔ should not follow an import that leaves the repo when the file out of the tree holds a computed import() (TestSelect edge) (0.80542ms)
✔ should return a test that spawns the file by its base name when it has no import edge to it (TestSelect happy) (0.86562ms)
✔ should not return a test when it names another file or names the file only in a comment (TestSelect fail) (0.895076ms)
✔ should match the base name exactly and count a helper in the graph that names it when tests are picked by name (TestSelect edge) (1.4931ms)
✔ should name only the tests with a written-out import when it looks for the importers of a file (65.139968ms)
✔ should narrow a failing test down by halves when it finds one of eight survivors (7.114704ms)
✔ should leave a found mutant out of the later runs when more tests follow (2.294425ms)
✔ should plant a found mutant no more when two tests run at the same moment (4.000044ms)
✔ should skip a test when every survivor that it was left out for is found (1.377936ms)
✔ should keep the survivor and not mark it as tried when its single run is not conclusive (1.359981ms)
✔ should not mark a survivor as tried when its test does not count (1.206971ms)
✔ should count a mutant as found when its single run hangs (1.161901ms)
✔ should mark nothing when a run is aborted (2.199423ms)
✔ should start no more work when the gate is stopped (17.863527ms)
✔ should put mutants of one line in different rounds when lines of two files have the same number (0.273088ms)
✔ should refuse to plant when the file is a symlink (1.464812ms)
✔ should start the slowest test first when the sweep has several (1.169928ms)
✔ should run three survivors one by one and no halves when their test fails (1.459516ms)
ℹ tests 203
ℹ suites 0
ℹ pass 203
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 33581.248941
```

## NoData
<!-- verify: written by verify.mjs; sha256:f83dbb6fdf6b0ab1 -->
env: cloud (local shell)
run: MUTATION_TEST_COVERAGE_PATH=/tmp/covpkg node --test --test-reporter=spec skills/mutation/engine.coverage.test.mjs skills/mutation/coverage.test.mjs skills/mutation/coverage.fuzz.test.mjs skills/mutation/coverage.python.test.mjs skills/mutation/select.test.mjs skills/mutation/engine.sweep.test.mjs skills/mutation/sweep.test.mjs skills/mutation/engine.limit.test.mjs skills/mutation/cli.coverage.test.mjs skills/mutation/engine.survivors.test.mjs skills/dev-workflow/journal.test.mjs skills/dev-workflow/journal.fuzz.test.mjs skills/dev-workflow/workflow.mut-coverage.test.mjs skills/dev-workflow/workflow.mut-saved.test.mjs skills/dev-workflow/workflow.mut-resume.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with NoData
shared: one run for ByLine, ByFile, Python, NoData, Sweep, Limit, Jobs, Save, Reuse, Trust, Cut, Status, Others
```
✔ should drop exactly the changed line when any byte of a mutant line is flipped (235.209044ms)
✔ should never give a result that was not added when random bytes are changed, cut or put in (631.729809ms)
✔ should hold the lock after a take-over when the lock file holds random bytes (88.216294ms)
✔ should let exactly one process win when four ask for a stale lock in the same moment (1820.942855ms)
✔ should give back each result as it was added when the journal is read with its key (11.095542ms)
✔ should have a result on disk when add returns (1.732476ms)
✔ should keep the last line of a mutant when it was added twice (1.481512ms)
✔ should give one result for each start and count only the last when a gate was started again (1.483144ms)
✔ should leave out a mutant when it was added before the start (1.448688ms)
✔ should delete the file when the journal is closed (0.998578ms)
✔ should make files that only the owner can read when the umask is 0 (1.675792ms)
✔ should give null when the journal was written with another key (1.022309ms)
✔ should leave out a line when someone changed its verdict (3.432313ms)
✔ should leave out lines when they were not written by the journal or have another key (12.528667ms)
✔ should lose only the last mutant when the last line is cut at any byte (177.491162ms)
✔ should keep the results on both sides when a new start follows a cut line (1.776398ms)
✔ should give null when the first line is cut (125.989783ms)
✔ should name the holder until the release when a second gate asks for the lock (1.994458ms)
✔ should take over the lock when its process is dead (80.475101ms)
✔ should take over the lock when its pid now belongs to another process (2096.829767ms)
✔ should take over the lock when the file holds garbage (33.35473ms)
✔ should ask ps for the start of a process, the same in each time zone, when the system has no /proc (49.758259ms)
✔ should add a test to the survivors that passed it when the sweep saved that (1.796908ms)
✔ should throw and leave no file when the lock cannot be made (1.174351ms)
✔ should leave the lock in place when release is called by an earlier owner (1.65449ms)
✔ should let exactly one process win when two ask for the lock of a dead process in the same moment (1414.753899ms)
✔ should make a key of 32 random bytes when a run gets its first one (0.618773ms)
✔ should keep the lock when it names a live process, also one that could not read its own start time (1.669127ms)
✔ should remove the claim of another process only when it is more than 5 seconds old (81.347785ms)
(node:26770) ExperimentalWarning: The MockTimers API is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
✔ should read coverage as the default and both values in any case when the select flag is read (6.34412ms)
✔ should stop with exit 2 and name the fix when the select flag has another value (122.272414ms)
✔ should start the engine with 1.5 test runs for each core when the mode is coverage or imports (3242.919535ms)
✔ should run a test that only a computed import links when the mode is imports, and not when it is coverage (2811.833456ms)
✔ should refuse, name the running gate and run nothing when a live process holds the lock (97.197731ms)
✔ should leave no lock and no saved lines when the gate ended open, shut or with a usage error (3483.2427ms)
✔ should show how many mutants are done and the survivors when a gate runs or was stopped (434.730008ms)
✔ should say nothing about the gate when no gate runs and none was stopped (223.492552ms)
✔ should count nothing when the saved lines were not written by next (183.00109ms)
✔ should name the test files in a note when they gave no coverage (1233.078128ms)
✔ should note how many survivors were checked when the sweep ran (1314.461461ms)
✔ should give no mutation note when each test has coverage and nothing was left out (1193.566254ms)
✔ should say how to install coverage.py when a Python source changed and
... [cut: the output was 19683 chars; the first and last 4000 are kept] ...
rn a survivor into killed when a test that coverage left out finds it (548.747584ms)
✔ should run a left-out test once with all survivors when it passes (338.398491ms)
✔ should keep the other survivor when a left-out test finds only one of two (622.968929ms)
✔ should keep both survivors when a left-out test fails only with the two together (634.93526ms)
✔ should plant survivors of one line in separate rounds when a line has more than one (412.084438ms)
✔ should find the right one when one of the survivors of a line fails a left-out test (710.480805ms)
✔ should run no sweep when every survivor is marked equivalent (554.748823ms)
✔ should run no sweep when no linked test was left out (293.908392ms)
✔ should tell onSwept which survivors passed each left-out test when that test ends (651.209656ms)
✔ should pick the test that imports a file directly or through other modules when the graph reaches it (FinalSpeed happy) (42.39759ms)
✔ should pick no test when no test file reaches the file (FinalSpeed fail) (32.06839ms)
✔ should give every test when the file is in a language without an import graph (FinalSpeed edge) (34.66405ms)
✔ should follow re-exports and stop on import cycles when it walks the graph (FinalSpeed) (33.501003ms)
✔ should keep a test whose graph holds an import() with a computed path when the target is an unrelated file (TestSelect happy) (31.881555ms)
✔ should not return a test when its graph has only string-literal imports that miss the target (TestSelect fail) (28.412107ms)
✔ should follow import() with a quoted or plain template literal path and treat a template with ${} as unknown when the graph is walked (TestSelect edge) (30.770089ms)
✔ should keep the zero-trust-review tests that reach skills/mutation through MUTATION_SKILL_DIR when it runs on this repo (TestSelect edge) (1.489118ms)
✔ should read a test file of exactly 4 MiB and skip one byte more when the graph is walked (TestSelect edge) (16.724534ms)
✔ should not follow a test file that is a symlink when the graph is walked (TestSelect edge) (1.287821ms)
✔ should not read an imported file that is not JavaScript when the graph is walked (TestSelect edge) (0.965971ms)
✔ should not follow an import that leaves the repo when the file out of the tree holds a computed import() (TestSelect edge) (0.80542ms)
✔ should return a test that spawns the file by its base name when it has no import edge to it (TestSelect happy) (0.86562ms)
✔ should not return a test when it names another file or names the file only in a comment (TestSelect fail) (0.895076ms)
✔ should match the base name exactly and count a helper in the graph that names it when tests are picked by name (TestSelect edge) (1.4931ms)
✔ should name only the tests with a written-out import when it looks for the importers of a file (65.139968ms)
✔ should narrow a failing test down by halves when it finds one of eight survivors (7.114704ms)
✔ should leave a found mutant out of the later runs when more tests follow (2.294425ms)
✔ should plant a found mutant no more when two tests run at the same moment (4.000044ms)
✔ should skip a test when every survivor that it was left out for is found (1.377936ms)
✔ should keep the survivor and not mark it as tried when its single run is not conclusive (1.359981ms)
✔ should not mark a survivor as tried when its test does not count (1.206971ms)
✔ should count a mutant as found when its single run hangs (1.161901ms)
✔ should mark nothing when a run is aborted (2.199423ms)
✔ should start no more work when the gate is stopped (17.863527ms)
✔ should put mutants of one line in different rounds when lines of two files have the same number (0.273088ms)
✔ should refuse to plant when the file is a symlink (1.464812ms)
✔ should start the slowest test first when the sweep has several (1.169928ms)
✔ should run three survivors one by one and no halves when their test fails (1.459516ms)
ℹ tests 203
ℹ suites 0
ℹ pass 203
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 33581.248941
```

## Sweep
<!-- verify: written by verify.mjs; sha256:4e71d9c2f5b0d150 -->
env: cloud (local shell)
run: MUTATION_TEST_COVERAGE_PATH=/tmp/covpkg node --test --test-reporter=spec skills/mutation/engine.coverage.test.mjs skills/mutation/coverage.test.mjs skills/mutation/coverage.fuzz.test.mjs skills/mutation/coverage.python.test.mjs skills/mutation/select.test.mjs skills/mutation/engine.sweep.test.mjs skills/mutation/sweep.test.mjs skills/mutation/engine.limit.test.mjs skills/mutation/cli.coverage.test.mjs skills/mutation/engine.survivors.test.mjs skills/dev-workflow/journal.test.mjs skills/dev-workflow/journal.fuzz.test.mjs skills/dev-workflow/workflow.mut-coverage.test.mjs skills/dev-workflow/workflow.mut-saved.test.mjs skills/dev-workflow/workflow.mut-resume.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Sweep
shared: one run for ByLine, ByFile, Python, NoData, Sweep, Limit, Jobs, Save, Reuse, Trust, Cut, Status, Others
```
✔ should drop exactly the changed line when any byte of a mutant line is flipped (235.209044ms)
✔ should never give a result that was not added when random bytes are changed, cut or put in (631.729809ms)
✔ should hold the lock after a take-over when the lock file holds random bytes (88.216294ms)
✔ should let exactly one process win when four ask for a stale lock in the same moment (1820.942855ms)
✔ should give back each result as it was added when the journal is read with its key (11.095542ms)
✔ should have a result on disk when add returns (1.732476ms)
✔ should keep the last line of a mutant when it was added twice (1.481512ms)
✔ should give one result for each start and count only the last when a gate was started again (1.483144ms)
✔ should leave out a mutant when it was added before the start (1.448688ms)
✔ should delete the file when the journal is closed (0.998578ms)
✔ should make files that only the owner can read when the umask is 0 (1.675792ms)
✔ should give null when the journal was written with another key (1.022309ms)
✔ should leave out a line when someone changed its verdict (3.432313ms)
✔ should leave out lines when they were not written by the journal or have another key (12.528667ms)
✔ should lose only the last mutant when the last line is cut at any byte (177.491162ms)
✔ should keep the results on both sides when a new start follows a cut line (1.776398ms)
✔ should give null when the first line is cut (125.989783ms)
✔ should name the holder until the release when a second gate asks for the lock (1.994458ms)
✔ should take over the lock when its process is dead (80.475101ms)
✔ should take over the lock when its pid now belongs to another process (2096.829767ms)
✔ should take over the lock when the file holds garbage (33.35473ms)
✔ should ask ps for the start of a process, the same in each time zone, when the system has no /proc (49.758259ms)
✔ should add a test to the survivors that passed it when the sweep saved that (1.796908ms)
✔ should throw and leave no file when the lock cannot be made (1.174351ms)
✔ should leave the lock in place when release is called by an earlier owner (1.65449ms)
✔ should let exactly one process win when two ask for the lock of a dead process in the same moment (1414.753899ms)
✔ should make a key of 32 random bytes when a run gets its first one (0.618773ms)
✔ should keep the lock when it names a live process, also one that could not read its own start time (1.669127ms)
✔ should remove the claim of another process only when it is more than 5 seconds old (81.347785ms)
(node:26770) ExperimentalWarning: The MockTimers API is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
✔ should read coverage as the default and both values in any case when the select flag is read (6.34412ms)
✔ should stop with exit 2 and name the fix when the select flag has another value (122.272414ms)
✔ should start the engine with 1.5 test runs for each core when the mode is coverage or imports (3242.919535ms)
✔ should run a test that only a computed import links when the mode is imports, and not when it is coverage (2811.833456ms)
✔ should refuse, name the running gate and run nothing when a live process holds the lock (97.197731ms)
✔ should leave no lock and no saved lines when the gate ended open, shut or with a usage error (3483.2427ms)
✔ should show how many mutants are done and the survivors when a gate runs or was stopped (434.730008ms)
✔ should say nothing about the gate when no gate runs and none was stopped (223.492552ms)
✔ should count nothing when the saved lines were not written by next (183.00109ms)
✔ should name the test files in a note when they gave no coverage (1233.078128ms)
✔ should note how many survivors were checked when the sweep ran (1314.461461ms)
✔ should give no mutation note when each test has coverage and nothing was left out (1193.566254ms)
✔ should say how to install coverage.py when a Python source changed and
... [cut: the output was 19683 chars; the first and last 4000 are kept] ...
rn a survivor into killed when a test that coverage left out finds it (548.747584ms)
✔ should run a left-out test once with all survivors when it passes (338.398491ms)
✔ should keep the other survivor when a left-out test finds only one of two (622.968929ms)
✔ should keep both survivors when a left-out test fails only with the two together (634.93526ms)
✔ should plant survivors of one line in separate rounds when a line has more than one (412.084438ms)
✔ should find the right one when one of the survivors of a line fails a left-out test (710.480805ms)
✔ should run no sweep when every survivor is marked equivalent (554.748823ms)
✔ should run no sweep when no linked test was left out (293.908392ms)
✔ should tell onSwept which survivors passed each left-out test when that test ends (651.209656ms)
✔ should pick the test that imports a file directly or through other modules when the graph reaches it (FinalSpeed happy) (42.39759ms)
✔ should pick no test when no test file reaches the file (FinalSpeed fail) (32.06839ms)
✔ should give every test when the file is in a language without an import graph (FinalSpeed edge) (34.66405ms)
✔ should follow re-exports and stop on import cycles when it walks the graph (FinalSpeed) (33.501003ms)
✔ should keep a test whose graph holds an import() with a computed path when the target is an unrelated file (TestSelect happy) (31.881555ms)
✔ should not return a test when its graph has only string-literal imports that miss the target (TestSelect fail) (28.412107ms)
✔ should follow import() with a quoted or plain template literal path and treat a template with ${} as unknown when the graph is walked (TestSelect edge) (30.770089ms)
✔ should keep the zero-trust-review tests that reach skills/mutation through MUTATION_SKILL_DIR when it runs on this repo (TestSelect edge) (1.489118ms)
✔ should read a test file of exactly 4 MiB and skip one byte more when the graph is walked (TestSelect edge) (16.724534ms)
✔ should not follow a test file that is a symlink when the graph is walked (TestSelect edge) (1.287821ms)
✔ should not read an imported file that is not JavaScript when the graph is walked (TestSelect edge) (0.965971ms)
✔ should not follow an import that leaves the repo when the file out of the tree holds a computed import() (TestSelect edge) (0.80542ms)
✔ should return a test that spawns the file by its base name when it has no import edge to it (TestSelect happy) (0.86562ms)
✔ should not return a test when it names another file or names the file only in a comment (TestSelect fail) (0.895076ms)
✔ should match the base name exactly and count a helper in the graph that names it when tests are picked by name (TestSelect edge) (1.4931ms)
✔ should name only the tests with a written-out import when it looks for the importers of a file (65.139968ms)
✔ should narrow a failing test down by halves when it finds one of eight survivors (7.114704ms)
✔ should leave a found mutant out of the later runs when more tests follow (2.294425ms)
✔ should plant a found mutant no more when two tests run at the same moment (4.000044ms)
✔ should skip a test when every survivor that it was left out for is found (1.377936ms)
✔ should keep the survivor and not mark it as tried when its single run is not conclusive (1.359981ms)
✔ should not mark a survivor as tried when its test does not count (1.206971ms)
✔ should count a mutant as found when its single run hangs (1.161901ms)
✔ should mark nothing when a run is aborted (2.199423ms)
✔ should start no more work when the gate is stopped (17.863527ms)
✔ should put mutants of one line in different rounds when lines of two files have the same number (0.273088ms)
✔ should refuse to plant when the file is a symlink (1.464812ms)
✔ should start the slowest test first when the sweep has several (1.169928ms)
✔ should run three survivors one by one and no halves when their test fails (1.459516ms)
ℹ tests 203
ℹ suites 0
ℹ pass 203
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 33581.248941
```

## Limit
<!-- verify: written by verify.mjs; sha256:f8cb87622f824267 -->
env: cloud (local shell)
run: MUTATION_TEST_COVERAGE_PATH=/tmp/covpkg node --test --test-reporter=spec skills/mutation/engine.coverage.test.mjs skills/mutation/coverage.test.mjs skills/mutation/coverage.fuzz.test.mjs skills/mutation/coverage.python.test.mjs skills/mutation/select.test.mjs skills/mutation/engine.sweep.test.mjs skills/mutation/sweep.test.mjs skills/mutation/engine.limit.test.mjs skills/mutation/cli.coverage.test.mjs skills/mutation/engine.survivors.test.mjs skills/dev-workflow/journal.test.mjs skills/dev-workflow/journal.fuzz.test.mjs skills/dev-workflow/workflow.mut-coverage.test.mjs skills/dev-workflow/workflow.mut-saved.test.mjs skills/dev-workflow/workflow.mut-resume.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Limit
shared: one run for ByLine, ByFile, Python, NoData, Sweep, Limit, Jobs, Save, Reuse, Trust, Cut, Status, Others
```
✔ should drop exactly the changed line when any byte of a mutant line is flipped (235.209044ms)
✔ should never give a result that was not added when random bytes are changed, cut or put in (631.729809ms)
✔ should hold the lock after a take-over when the lock file holds random bytes (88.216294ms)
✔ should let exactly one process win when four ask for a stale lock in the same moment (1820.942855ms)
✔ should give back each result as it was added when the journal is read with its key (11.095542ms)
✔ should have a result on disk when add returns (1.732476ms)
✔ should keep the last line of a mutant when it was added twice (1.481512ms)
✔ should give one result for each start and count only the last when a gate was started again (1.483144ms)
✔ should leave out a mutant when it was added before the start (1.448688ms)
✔ should delete the file when the journal is closed (0.998578ms)
✔ should make files that only the owner can read when the umask is 0 (1.675792ms)
✔ should give null when the journal was written with another key (1.022309ms)
✔ should leave out a line when someone changed its verdict (3.432313ms)
✔ should leave out lines when they were not written by the journal or have another key (12.528667ms)
✔ should lose only the last mutant when the last line is cut at any byte (177.491162ms)
✔ should keep the results on both sides when a new start follows a cut line (1.776398ms)
✔ should give null when the first line is cut (125.989783ms)
✔ should name the holder until the release when a second gate asks for the lock (1.994458ms)
✔ should take over the lock when its process is dead (80.475101ms)
✔ should take over the lock when its pid now belongs to another process (2096.829767ms)
✔ should take over the lock when the file holds garbage (33.35473ms)
✔ should ask ps for the start of a process, the same in each time zone, when the system has no /proc (49.758259ms)
✔ should add a test to the survivors that passed it when the sweep saved that (1.796908ms)
✔ should throw and leave no file when the lock cannot be made (1.174351ms)
✔ should leave the lock in place when release is called by an earlier owner (1.65449ms)
✔ should let exactly one process win when two ask for the lock of a dead process in the same moment (1414.753899ms)
✔ should make a key of 32 random bytes when a run gets its first one (0.618773ms)
✔ should keep the lock when it names a live process, also one that could not read its own start time (1.669127ms)
✔ should remove the claim of another process only when it is more than 5 seconds old (81.347785ms)
(node:26770) ExperimentalWarning: The MockTimers API is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
✔ should read coverage as the default and both values in any case when the select flag is read (6.34412ms)
✔ should stop with exit 2 and name the fix when the select flag has another value (122.272414ms)
✔ should start the engine with 1.5 test runs for each core when the mode is coverage or imports (3242.919535ms)
✔ should run a test that only a computed import links when the mode is imports, and not when it is coverage (2811.833456ms)
✔ should refuse, name the running gate and run nothing when a live process holds the lock (97.197731ms)
✔ should leave no lock and no saved lines when the gate ended open, shut or with a usage error (3483.2427ms)
✔ should show how many mutants are done and the survivors when a gate runs or was stopped (434.730008ms)
✔ should say nothing about the gate when no gate runs and none was stopped (223.492552ms)
✔ should count nothing when the saved lines were not written by next (183.00109ms)
✔ should name the test files in a note when they gave no coverage (1233.078128ms)
✔ should note how many survivors were checked when the sweep ran (1314.461461ms)
✔ should give no mutation note when each test has coverage and nothing was left out (1193.566254ms)
✔ should say how to install coverage.py when a Python source changed and
... [cut: the output was 19683 chars; the first and last 4000 are kept] ...
rn a survivor into killed when a test that coverage left out finds it (548.747584ms)
✔ should run a left-out test once with all survivors when it passes (338.398491ms)
✔ should keep the other survivor when a left-out test finds only one of two (622.968929ms)
✔ should keep both survivors when a left-out test fails only with the two together (634.93526ms)
✔ should plant survivors of one line in separate rounds when a line has more than one (412.084438ms)
✔ should find the right one when one of the survivors of a line fails a left-out test (710.480805ms)
✔ should run no sweep when every survivor is marked equivalent (554.748823ms)
✔ should run no sweep when no linked test was left out (293.908392ms)
✔ should tell onSwept which survivors passed each left-out test when that test ends (651.209656ms)
✔ should pick the test that imports a file directly or through other modules when the graph reaches it (FinalSpeed happy) (42.39759ms)
✔ should pick no test when no test file reaches the file (FinalSpeed fail) (32.06839ms)
✔ should give every test when the file is in a language without an import graph (FinalSpeed edge) (34.66405ms)
✔ should follow re-exports and stop on import cycles when it walks the graph (FinalSpeed) (33.501003ms)
✔ should keep a test whose graph holds an import() with a computed path when the target is an unrelated file (TestSelect happy) (31.881555ms)
✔ should not return a test when its graph has only string-literal imports that miss the target (TestSelect fail) (28.412107ms)
✔ should follow import() with a quoted or plain template literal path and treat a template with ${} as unknown when the graph is walked (TestSelect edge) (30.770089ms)
✔ should keep the zero-trust-review tests that reach skills/mutation through MUTATION_SKILL_DIR when it runs on this repo (TestSelect edge) (1.489118ms)
✔ should read a test file of exactly 4 MiB and skip one byte more when the graph is walked (TestSelect edge) (16.724534ms)
✔ should not follow a test file that is a symlink when the graph is walked (TestSelect edge) (1.287821ms)
✔ should not read an imported file that is not JavaScript when the graph is walked (TestSelect edge) (0.965971ms)
✔ should not follow an import that leaves the repo when the file out of the tree holds a computed import() (TestSelect edge) (0.80542ms)
✔ should return a test that spawns the file by its base name when it has no import edge to it (TestSelect happy) (0.86562ms)
✔ should not return a test when it names another file or names the file only in a comment (TestSelect fail) (0.895076ms)
✔ should match the base name exactly and count a helper in the graph that names it when tests are picked by name (TestSelect edge) (1.4931ms)
✔ should name only the tests with a written-out import when it looks for the importers of a file (65.139968ms)
✔ should narrow a failing test down by halves when it finds one of eight survivors (7.114704ms)
✔ should leave a found mutant out of the later runs when more tests follow (2.294425ms)
✔ should plant a found mutant no more when two tests run at the same moment (4.000044ms)
✔ should skip a test when every survivor that it was left out for is found (1.377936ms)
✔ should keep the survivor and not mark it as tried when its single run is not conclusive (1.359981ms)
✔ should not mark a survivor as tried when its test does not count (1.206971ms)
✔ should count a mutant as found when its single run hangs (1.161901ms)
✔ should mark nothing when a run is aborted (2.199423ms)
✔ should start no more work when the gate is stopped (17.863527ms)
✔ should put mutants of one line in different rounds when lines of two files have the same number (0.273088ms)
✔ should refuse to plant when the file is a symlink (1.464812ms)
✔ should start the slowest test first when the sweep has several (1.169928ms)
✔ should run three survivors one by one and no halves when their test fails (1.459516ms)
ℹ tests 203
ℹ suites 0
ℹ pass 203
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 33581.248941
```

## Jobs
<!-- verify: written by verify.mjs; sha256:6c2a5215294c8394 -->
env: cloud (local shell)
run: MUTATION_TEST_COVERAGE_PATH=/tmp/covpkg node --test --test-reporter=spec skills/mutation/engine.coverage.test.mjs skills/mutation/coverage.test.mjs skills/mutation/coverage.fuzz.test.mjs skills/mutation/coverage.python.test.mjs skills/mutation/select.test.mjs skills/mutation/engine.sweep.test.mjs skills/mutation/sweep.test.mjs skills/mutation/engine.limit.test.mjs skills/mutation/cli.coverage.test.mjs skills/mutation/engine.survivors.test.mjs skills/dev-workflow/journal.test.mjs skills/dev-workflow/journal.fuzz.test.mjs skills/dev-workflow/workflow.mut-coverage.test.mjs skills/dev-workflow/workflow.mut-saved.test.mjs skills/dev-workflow/workflow.mut-resume.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Jobs
shared: one run for ByLine, ByFile, Python, NoData, Sweep, Limit, Jobs, Save, Reuse, Trust, Cut, Status, Others
```
✔ should drop exactly the changed line when any byte of a mutant line is flipped (235.209044ms)
✔ should never give a result that was not added when random bytes are changed, cut or put in (631.729809ms)
✔ should hold the lock after a take-over when the lock file holds random bytes (88.216294ms)
✔ should let exactly one process win when four ask for a stale lock in the same moment (1820.942855ms)
✔ should give back each result as it was added when the journal is read with its key (11.095542ms)
✔ should have a result on disk when add returns (1.732476ms)
✔ should keep the last line of a mutant when it was added twice (1.481512ms)
✔ should give one result for each start and count only the last when a gate was started again (1.483144ms)
✔ should leave out a mutant when it was added before the start (1.448688ms)
✔ should delete the file when the journal is closed (0.998578ms)
✔ should make files that only the owner can read when the umask is 0 (1.675792ms)
✔ should give null when the journal was written with another key (1.022309ms)
✔ should leave out a line when someone changed its verdict (3.432313ms)
✔ should leave out lines when they were not written by the journal or have another key (12.528667ms)
✔ should lose only the last mutant when the last line is cut at any byte (177.491162ms)
✔ should keep the results on both sides when a new start follows a cut line (1.776398ms)
✔ should give null when the first line is cut (125.989783ms)
✔ should name the holder until the release when a second gate asks for the lock (1.994458ms)
✔ should take over the lock when its process is dead (80.475101ms)
✔ should take over the lock when its pid now belongs to another process (2096.829767ms)
✔ should take over the lock when the file holds garbage (33.35473ms)
✔ should ask ps for the start of a process, the same in each time zone, when the system has no /proc (49.758259ms)
✔ should add a test to the survivors that passed it when the sweep saved that (1.796908ms)
✔ should throw and leave no file when the lock cannot be made (1.174351ms)
✔ should leave the lock in place when release is called by an earlier owner (1.65449ms)
✔ should let exactly one process win when two ask for the lock of a dead process in the same moment (1414.753899ms)
✔ should make a key of 32 random bytes when a run gets its first one (0.618773ms)
✔ should keep the lock when it names a live process, also one that could not read its own start time (1.669127ms)
✔ should remove the claim of another process only when it is more than 5 seconds old (81.347785ms)
(node:26770) ExperimentalWarning: The MockTimers API is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
✔ should read coverage as the default and both values in any case when the select flag is read (6.34412ms)
✔ should stop with exit 2 and name the fix when the select flag has another value (122.272414ms)
✔ should start the engine with 1.5 test runs for each core when the mode is coverage or imports (3242.919535ms)
✔ should run a test that only a computed import links when the mode is imports, and not when it is coverage (2811.833456ms)
✔ should refuse, name the running gate and run nothing when a live process holds the lock (97.197731ms)
✔ should leave no lock and no saved lines when the gate ended open, shut or with a usage error (3483.2427ms)
✔ should show how many mutants are done and the survivors when a gate runs or was stopped (434.730008ms)
✔ should say nothing about the gate when no gate runs and none was stopped (223.492552ms)
✔ should count nothing when the saved lines were not written by next (183.00109ms)
✔ should name the test files in a note when they gave no coverage (1233.078128ms)
✔ should note how many survivors were checked when the sweep ran (1314.461461ms)
✔ should give no mutation note when each test has coverage and nothing was left out (1193.566254ms)
✔ should say how to install coverage.py when a Python source changed and
... [cut: the output was 19683 chars; the first and last 4000 are kept] ...
rn a survivor into killed when a test that coverage left out finds it (548.747584ms)
✔ should run a left-out test once with all survivors when it passes (338.398491ms)
✔ should keep the other survivor when a left-out test finds only one of two (622.968929ms)
✔ should keep both survivors when a left-out test fails only with the two together (634.93526ms)
✔ should plant survivors of one line in separate rounds when a line has more than one (412.084438ms)
✔ should find the right one when one of the survivors of a line fails a left-out test (710.480805ms)
✔ should run no sweep when every survivor is marked equivalent (554.748823ms)
✔ should run no sweep when no linked test was left out (293.908392ms)
✔ should tell onSwept which survivors passed each left-out test when that test ends (651.209656ms)
✔ should pick the test that imports a file directly or through other modules when the graph reaches it (FinalSpeed happy) (42.39759ms)
✔ should pick no test when no test file reaches the file (FinalSpeed fail) (32.06839ms)
✔ should give every test when the file is in a language without an import graph (FinalSpeed edge) (34.66405ms)
✔ should follow re-exports and stop on import cycles when it walks the graph (FinalSpeed) (33.501003ms)
✔ should keep a test whose graph holds an import() with a computed path when the target is an unrelated file (TestSelect happy) (31.881555ms)
✔ should not return a test when its graph has only string-literal imports that miss the target (TestSelect fail) (28.412107ms)
✔ should follow import() with a quoted or plain template literal path and treat a template with ${} as unknown when the graph is walked (TestSelect edge) (30.770089ms)
✔ should keep the zero-trust-review tests that reach skills/mutation through MUTATION_SKILL_DIR when it runs on this repo (TestSelect edge) (1.489118ms)
✔ should read a test file of exactly 4 MiB and skip one byte more when the graph is walked (TestSelect edge) (16.724534ms)
✔ should not follow a test file that is a symlink when the graph is walked (TestSelect edge) (1.287821ms)
✔ should not read an imported file that is not JavaScript when the graph is walked (TestSelect edge) (0.965971ms)
✔ should not follow an import that leaves the repo when the file out of the tree holds a computed import() (TestSelect edge) (0.80542ms)
✔ should return a test that spawns the file by its base name when it has no import edge to it (TestSelect happy) (0.86562ms)
✔ should not return a test when it names another file or names the file only in a comment (TestSelect fail) (0.895076ms)
✔ should match the base name exactly and count a helper in the graph that names it when tests are picked by name (TestSelect edge) (1.4931ms)
✔ should name only the tests with a written-out import when it looks for the importers of a file (65.139968ms)
✔ should narrow a failing test down by halves when it finds one of eight survivors (7.114704ms)
✔ should leave a found mutant out of the later runs when more tests follow (2.294425ms)
✔ should plant a found mutant no more when two tests run at the same moment (4.000044ms)
✔ should skip a test when every survivor that it was left out for is found (1.377936ms)
✔ should keep the survivor and not mark it as tried when its single run is not conclusive (1.359981ms)
✔ should not mark a survivor as tried when its test does not count (1.206971ms)
✔ should count a mutant as found when its single run hangs (1.161901ms)
✔ should mark nothing when a run is aborted (2.199423ms)
✔ should start no more work when the gate is stopped (17.863527ms)
✔ should put mutants of one line in different rounds when lines of two files have the same number (0.273088ms)
✔ should refuse to plant when the file is a symlink (1.464812ms)
✔ should start the slowest test first when the sweep has several (1.169928ms)
✔ should run three survivors one by one and no halves when their test fails (1.459516ms)
ℹ tests 203
ℹ suites 0
ℹ pass 203
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 33581.248941
```

## Save
<!-- verify: written by verify.mjs; sha256:58bebe770ddee0c8 -->
env: cloud (local shell)
run: MUTATION_TEST_COVERAGE_PATH=/tmp/covpkg node --test --test-reporter=spec skills/mutation/engine.coverage.test.mjs skills/mutation/coverage.test.mjs skills/mutation/coverage.fuzz.test.mjs skills/mutation/coverage.python.test.mjs skills/mutation/select.test.mjs skills/mutation/engine.sweep.test.mjs skills/mutation/sweep.test.mjs skills/mutation/engine.limit.test.mjs skills/mutation/cli.coverage.test.mjs skills/mutation/engine.survivors.test.mjs skills/dev-workflow/journal.test.mjs skills/dev-workflow/journal.fuzz.test.mjs skills/dev-workflow/workflow.mut-coverage.test.mjs skills/dev-workflow/workflow.mut-saved.test.mjs skills/dev-workflow/workflow.mut-resume.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Save
shared: one run for ByLine, ByFile, Python, NoData, Sweep, Limit, Jobs, Save, Reuse, Trust, Cut, Status, Others
```
✔ should drop exactly the changed line when any byte of a mutant line is flipped (235.209044ms)
✔ should never give a result that was not added when random bytes are changed, cut or put in (631.729809ms)
✔ should hold the lock after a take-over when the lock file holds random bytes (88.216294ms)
✔ should let exactly one process win when four ask for a stale lock in the same moment (1820.942855ms)
✔ should give back each result as it was added when the journal is read with its key (11.095542ms)
✔ should have a result on disk when add returns (1.732476ms)
✔ should keep the last line of a mutant when it was added twice (1.481512ms)
✔ should give one result for each start and count only the last when a gate was started again (1.483144ms)
✔ should leave out a mutant when it was added before the start (1.448688ms)
✔ should delete the file when the journal is closed (0.998578ms)
✔ should make files that only the owner can read when the umask is 0 (1.675792ms)
✔ should give null when the journal was written with another key (1.022309ms)
✔ should leave out a line when someone changed its verdict (3.432313ms)
✔ should leave out lines when they were not written by the journal or have another key (12.528667ms)
✔ should lose only the last mutant when the last line is cut at any byte (177.491162ms)
✔ should keep the results on both sides when a new start follows a cut line (1.776398ms)
✔ should give null when the first line is cut (125.989783ms)
✔ should name the holder until the release when a second gate asks for the lock (1.994458ms)
✔ should take over the lock when its process is dead (80.475101ms)
✔ should take over the lock when its pid now belongs to another process (2096.829767ms)
✔ should take over the lock when the file holds garbage (33.35473ms)
✔ should ask ps for the start of a process, the same in each time zone, when the system has no /proc (49.758259ms)
✔ should add a test to the survivors that passed it when the sweep saved that (1.796908ms)
✔ should throw and leave no file when the lock cannot be made (1.174351ms)
✔ should leave the lock in place when release is called by an earlier owner (1.65449ms)
✔ should let exactly one process win when two ask for the lock of a dead process in the same moment (1414.753899ms)
✔ should make a key of 32 random bytes when a run gets its first one (0.618773ms)
✔ should keep the lock when it names a live process, also one that could not read its own start time (1.669127ms)
✔ should remove the claim of another process only when it is more than 5 seconds old (81.347785ms)
(node:26770) ExperimentalWarning: The MockTimers API is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
✔ should read coverage as the default and both values in any case when the select flag is read (6.34412ms)
✔ should stop with exit 2 and name the fix when the select flag has another value (122.272414ms)
✔ should start the engine with 1.5 test runs for each core when the mode is coverage or imports (3242.919535ms)
✔ should run a test that only a computed import links when the mode is imports, and not when it is coverage (2811.833456ms)
✔ should refuse, name the running gate and run nothing when a live process holds the lock (97.197731ms)
✔ should leave no lock and no saved lines when the gate ended open, shut or with a usage error (3483.2427ms)
✔ should show how many mutants are done and the survivors when a gate runs or was stopped (434.730008ms)
✔ should say nothing about the gate when no gate runs and none was stopped (223.492552ms)
✔ should count nothing when the saved lines were not written by next (183.00109ms)
✔ should name the test files in a note when they gave no coverage (1233.078128ms)
✔ should note how many survivors were checked when the sweep ran (1314.461461ms)
✔ should give no mutation note when each test has coverage and nothing was left out (1193.566254ms)
✔ should say how to install coverage.py when a Python source changed and
... [cut: the output was 19683 chars; the first and last 4000 are kept] ...
rn a survivor into killed when a test that coverage left out finds it (548.747584ms)
✔ should run a left-out test once with all survivors when it passes (338.398491ms)
✔ should keep the other survivor when a left-out test finds only one of two (622.968929ms)
✔ should keep both survivors when a left-out test fails only with the two together (634.93526ms)
✔ should plant survivors of one line in separate rounds when a line has more than one (412.084438ms)
✔ should find the right one when one of the survivors of a line fails a left-out test (710.480805ms)
✔ should run no sweep when every survivor is marked equivalent (554.748823ms)
✔ should run no sweep when no linked test was left out (293.908392ms)
✔ should tell onSwept which survivors passed each left-out test when that test ends (651.209656ms)
✔ should pick the test that imports a file directly or through other modules when the graph reaches it (FinalSpeed happy) (42.39759ms)
✔ should pick no test when no test file reaches the file (FinalSpeed fail) (32.06839ms)
✔ should give every test when the file is in a language without an import graph (FinalSpeed edge) (34.66405ms)
✔ should follow re-exports and stop on import cycles when it walks the graph (FinalSpeed) (33.501003ms)
✔ should keep a test whose graph holds an import() with a computed path when the target is an unrelated file (TestSelect happy) (31.881555ms)
✔ should not return a test when its graph has only string-literal imports that miss the target (TestSelect fail) (28.412107ms)
✔ should follow import() with a quoted or plain template literal path and treat a template with ${} as unknown when the graph is walked (TestSelect edge) (30.770089ms)
✔ should keep the zero-trust-review tests that reach skills/mutation through MUTATION_SKILL_DIR when it runs on this repo (TestSelect edge) (1.489118ms)
✔ should read a test file of exactly 4 MiB and skip one byte more when the graph is walked (TestSelect edge) (16.724534ms)
✔ should not follow a test file that is a symlink when the graph is walked (TestSelect edge) (1.287821ms)
✔ should not read an imported file that is not JavaScript when the graph is walked (TestSelect edge) (0.965971ms)
✔ should not follow an import that leaves the repo when the file out of the tree holds a computed import() (TestSelect edge) (0.80542ms)
✔ should return a test that spawns the file by its base name when it has no import edge to it (TestSelect happy) (0.86562ms)
✔ should not return a test when it names another file or names the file only in a comment (TestSelect fail) (0.895076ms)
✔ should match the base name exactly and count a helper in the graph that names it when tests are picked by name (TestSelect edge) (1.4931ms)
✔ should name only the tests with a written-out import when it looks for the importers of a file (65.139968ms)
✔ should narrow a failing test down by halves when it finds one of eight survivors (7.114704ms)
✔ should leave a found mutant out of the later runs when more tests follow (2.294425ms)
✔ should plant a found mutant no more when two tests run at the same moment (4.000044ms)
✔ should skip a test when every survivor that it was left out for is found (1.377936ms)
✔ should keep the survivor and not mark it as tried when its single run is not conclusive (1.359981ms)
✔ should not mark a survivor as tried when its test does not count (1.206971ms)
✔ should count a mutant as found when its single run hangs (1.161901ms)
✔ should mark nothing when a run is aborted (2.199423ms)
✔ should start no more work when the gate is stopped (17.863527ms)
✔ should put mutants of one line in different rounds when lines of two files have the same number (0.273088ms)
✔ should refuse to plant when the file is a symlink (1.464812ms)
✔ should start the slowest test first when the sweep has several (1.169928ms)
✔ should run three survivors one by one and no halves when their test fails (1.459516ms)
ℹ tests 203
ℹ suites 0
ℹ pass 203
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 33581.248941
```

## Reuse
<!-- verify: written by verify.mjs; sha256:7f3755dce029c5ab -->
env: cloud (local shell)
run: MUTATION_TEST_COVERAGE_PATH=/tmp/covpkg node --test --test-reporter=spec skills/mutation/engine.coverage.test.mjs skills/mutation/coverage.test.mjs skills/mutation/coverage.fuzz.test.mjs skills/mutation/coverage.python.test.mjs skills/mutation/select.test.mjs skills/mutation/engine.sweep.test.mjs skills/mutation/sweep.test.mjs skills/mutation/engine.limit.test.mjs skills/mutation/cli.coverage.test.mjs skills/mutation/engine.survivors.test.mjs skills/dev-workflow/journal.test.mjs skills/dev-workflow/journal.fuzz.test.mjs skills/dev-workflow/workflow.mut-coverage.test.mjs skills/dev-workflow/workflow.mut-saved.test.mjs skills/dev-workflow/workflow.mut-resume.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Reuse
shared: one run for ByLine, ByFile, Python, NoData, Sweep, Limit, Jobs, Save, Reuse, Trust, Cut, Status, Others
```
✔ should drop exactly the changed line when any byte of a mutant line is flipped (235.209044ms)
✔ should never give a result that was not added when random bytes are changed, cut or put in (631.729809ms)
✔ should hold the lock after a take-over when the lock file holds random bytes (88.216294ms)
✔ should let exactly one process win when four ask for a stale lock in the same moment (1820.942855ms)
✔ should give back each result as it was added when the journal is read with its key (11.095542ms)
✔ should have a result on disk when add returns (1.732476ms)
✔ should keep the last line of a mutant when it was added twice (1.481512ms)
✔ should give one result for each start and count only the last when a gate was started again (1.483144ms)
✔ should leave out a mutant when it was added before the start (1.448688ms)
✔ should delete the file when the journal is closed (0.998578ms)
✔ should make files that only the owner can read when the umask is 0 (1.675792ms)
✔ should give null when the journal was written with another key (1.022309ms)
✔ should leave out a line when someone changed its verdict (3.432313ms)
✔ should leave out lines when they were not written by the journal or have another key (12.528667ms)
✔ should lose only the last mutant when the last line is cut at any byte (177.491162ms)
✔ should keep the results on both sides when a new start follows a cut line (1.776398ms)
✔ should give null when the first line is cut (125.989783ms)
✔ should name the holder until the release when a second gate asks for the lock (1.994458ms)
✔ should take over the lock when its process is dead (80.475101ms)
✔ should take over the lock when its pid now belongs to another process (2096.829767ms)
✔ should take over the lock when the file holds garbage (33.35473ms)
✔ should ask ps for the start of a process, the same in each time zone, when the system has no /proc (49.758259ms)
✔ should add a test to the survivors that passed it when the sweep saved that (1.796908ms)
✔ should throw and leave no file when the lock cannot be made (1.174351ms)
✔ should leave the lock in place when release is called by an earlier owner (1.65449ms)
✔ should let exactly one process win when two ask for the lock of a dead process in the same moment (1414.753899ms)
✔ should make a key of 32 random bytes when a run gets its first one (0.618773ms)
✔ should keep the lock when it names a live process, also one that could not read its own start time (1.669127ms)
✔ should remove the claim of another process only when it is more than 5 seconds old (81.347785ms)
(node:26770) ExperimentalWarning: The MockTimers API is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
✔ should read coverage as the default and both values in any case when the select flag is read (6.34412ms)
✔ should stop with exit 2 and name the fix when the select flag has another value (122.272414ms)
✔ should start the engine with 1.5 test runs for each core when the mode is coverage or imports (3242.919535ms)
✔ should run a test that only a computed import links when the mode is imports, and not when it is coverage (2811.833456ms)
✔ should refuse, name the running gate and run nothing when a live process holds the lock (97.197731ms)
✔ should leave no lock and no saved lines when the gate ended open, shut or with a usage error (3483.2427ms)
✔ should show how many mutants are done and the survivors when a gate runs or was stopped (434.730008ms)
✔ should say nothing about the gate when no gate runs and none was stopped (223.492552ms)
✔ should count nothing when the saved lines were not written by next (183.00109ms)
✔ should name the test files in a note when they gave no coverage (1233.078128ms)
✔ should note how many survivors were checked when the sweep ran (1314.461461ms)
✔ should give no mutation note when each test has coverage and nothing was left out (1193.566254ms)
✔ should say how to install coverage.py when a Python source changed and
... [cut: the output was 19683 chars; the first and last 4000 are kept] ...
rn a survivor into killed when a test that coverage left out finds it (548.747584ms)
✔ should run a left-out test once with all survivors when it passes (338.398491ms)
✔ should keep the other survivor when a left-out test finds only one of two (622.968929ms)
✔ should keep both survivors when a left-out test fails only with the two together (634.93526ms)
✔ should plant survivors of one line in separate rounds when a line has more than one (412.084438ms)
✔ should find the right one when one of the survivors of a line fails a left-out test (710.480805ms)
✔ should run no sweep when every survivor is marked equivalent (554.748823ms)
✔ should run no sweep when no linked test was left out (293.908392ms)
✔ should tell onSwept which survivors passed each left-out test when that test ends (651.209656ms)
✔ should pick the test that imports a file directly or through other modules when the graph reaches it (FinalSpeed happy) (42.39759ms)
✔ should pick no test when no test file reaches the file (FinalSpeed fail) (32.06839ms)
✔ should give every test when the file is in a language without an import graph (FinalSpeed edge) (34.66405ms)
✔ should follow re-exports and stop on import cycles when it walks the graph (FinalSpeed) (33.501003ms)
✔ should keep a test whose graph holds an import() with a computed path when the target is an unrelated file (TestSelect happy) (31.881555ms)
✔ should not return a test when its graph has only string-literal imports that miss the target (TestSelect fail) (28.412107ms)
✔ should follow import() with a quoted or plain template literal path and treat a template with ${} as unknown when the graph is walked (TestSelect edge) (30.770089ms)
✔ should keep the zero-trust-review tests that reach skills/mutation through MUTATION_SKILL_DIR when it runs on this repo (TestSelect edge) (1.489118ms)
✔ should read a test file of exactly 4 MiB and skip one byte more when the graph is walked (TestSelect edge) (16.724534ms)
✔ should not follow a test file that is a symlink when the graph is walked (TestSelect edge) (1.287821ms)
✔ should not read an imported file that is not JavaScript when the graph is walked (TestSelect edge) (0.965971ms)
✔ should not follow an import that leaves the repo when the file out of the tree holds a computed import() (TestSelect edge) (0.80542ms)
✔ should return a test that spawns the file by its base name when it has no import edge to it (TestSelect happy) (0.86562ms)
✔ should not return a test when it names another file or names the file only in a comment (TestSelect fail) (0.895076ms)
✔ should match the base name exactly and count a helper in the graph that names it when tests are picked by name (TestSelect edge) (1.4931ms)
✔ should name only the tests with a written-out import when it looks for the importers of a file (65.139968ms)
✔ should narrow a failing test down by halves when it finds one of eight survivors (7.114704ms)
✔ should leave a found mutant out of the later runs when more tests follow (2.294425ms)
✔ should plant a found mutant no more when two tests run at the same moment (4.000044ms)
✔ should skip a test when every survivor that it was left out for is found (1.377936ms)
✔ should keep the survivor and not mark it as tried when its single run is not conclusive (1.359981ms)
✔ should not mark a survivor as tried when its test does not count (1.206971ms)
✔ should count a mutant as found when its single run hangs (1.161901ms)
✔ should mark nothing when a run is aborted (2.199423ms)
✔ should start no more work when the gate is stopped (17.863527ms)
✔ should put mutants of one line in different rounds when lines of two files have the same number (0.273088ms)
✔ should refuse to plant when the file is a symlink (1.464812ms)
✔ should start the slowest test first when the sweep has several (1.169928ms)
✔ should run three survivors one by one and no halves when their test fails (1.459516ms)
ℹ tests 203
ℹ suites 0
ℹ pass 203
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 33581.248941
```

## Trust
<!-- verify: written by verify.mjs; sha256:765538d6ac9b8bd5 -->
env: cloud (local shell)
run: MUTATION_TEST_COVERAGE_PATH=/tmp/covpkg node --test --test-reporter=spec skills/mutation/engine.coverage.test.mjs skills/mutation/coverage.test.mjs skills/mutation/coverage.fuzz.test.mjs skills/mutation/coverage.python.test.mjs skills/mutation/select.test.mjs skills/mutation/engine.sweep.test.mjs skills/mutation/sweep.test.mjs skills/mutation/engine.limit.test.mjs skills/mutation/cli.coverage.test.mjs skills/mutation/engine.survivors.test.mjs skills/dev-workflow/journal.test.mjs skills/dev-workflow/journal.fuzz.test.mjs skills/dev-workflow/workflow.mut-coverage.test.mjs skills/dev-workflow/workflow.mut-saved.test.mjs skills/dev-workflow/workflow.mut-resume.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Trust
shared: one run for ByLine, ByFile, Python, NoData, Sweep, Limit, Jobs, Save, Reuse, Trust, Cut, Status, Others
```
✔ should drop exactly the changed line when any byte of a mutant line is flipped (235.209044ms)
✔ should never give a result that was not added when random bytes are changed, cut or put in (631.729809ms)
✔ should hold the lock after a take-over when the lock file holds random bytes (88.216294ms)
✔ should let exactly one process win when four ask for a stale lock in the same moment (1820.942855ms)
✔ should give back each result as it was added when the journal is read with its key (11.095542ms)
✔ should have a result on disk when add returns (1.732476ms)
✔ should keep the last line of a mutant when it was added twice (1.481512ms)
✔ should give one result for each start and count only the last when a gate was started again (1.483144ms)
✔ should leave out a mutant when it was added before the start (1.448688ms)
✔ should delete the file when the journal is closed (0.998578ms)
✔ should make files that only the owner can read when the umask is 0 (1.675792ms)
✔ should give null when the journal was written with another key (1.022309ms)
✔ should leave out a line when someone changed its verdict (3.432313ms)
✔ should leave out lines when they were not written by the journal or have another key (12.528667ms)
✔ should lose only the last mutant when the last line is cut at any byte (177.491162ms)
✔ should keep the results on both sides when a new start follows a cut line (1.776398ms)
✔ should give null when the first line is cut (125.989783ms)
✔ should name the holder until the release when a second gate asks for the lock (1.994458ms)
✔ should take over the lock when its process is dead (80.475101ms)
✔ should take over the lock when its pid now belongs to another process (2096.829767ms)
✔ should take over the lock when the file holds garbage (33.35473ms)
✔ should ask ps for the start of a process, the same in each time zone, when the system has no /proc (49.758259ms)
✔ should add a test to the survivors that passed it when the sweep saved that (1.796908ms)
✔ should throw and leave no file when the lock cannot be made (1.174351ms)
✔ should leave the lock in place when release is called by an earlier owner (1.65449ms)
✔ should let exactly one process win when two ask for the lock of a dead process in the same moment (1414.753899ms)
✔ should make a key of 32 random bytes when a run gets its first one (0.618773ms)
✔ should keep the lock when it names a live process, also one that could not read its own start time (1.669127ms)
✔ should remove the claim of another process only when it is more than 5 seconds old (81.347785ms)
(node:26770) ExperimentalWarning: The MockTimers API is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
✔ should read coverage as the default and both values in any case when the select flag is read (6.34412ms)
✔ should stop with exit 2 and name the fix when the select flag has another value (122.272414ms)
✔ should start the engine with 1.5 test runs for each core when the mode is coverage or imports (3242.919535ms)
✔ should run a test that only a computed import links when the mode is imports, and not when it is coverage (2811.833456ms)
✔ should refuse, name the running gate and run nothing when a live process holds the lock (97.197731ms)
✔ should leave no lock and no saved lines when the gate ended open, shut or with a usage error (3483.2427ms)
✔ should show how many mutants are done and the survivors when a gate runs or was stopped (434.730008ms)
✔ should say nothing about the gate when no gate runs and none was stopped (223.492552ms)
✔ should count nothing when the saved lines were not written by next (183.00109ms)
✔ should name the test files in a note when they gave no coverage (1233.078128ms)
✔ should note how many survivors were checked when the sweep ran (1314.461461ms)
✔ should give no mutation note when each test has coverage and nothing was left out (1193.566254ms)
✔ should say how to install coverage.py when a Python source changed and
... [cut: the output was 19683 chars; the first and last 4000 are kept] ...
rn a survivor into killed when a test that coverage left out finds it (548.747584ms)
✔ should run a left-out test once with all survivors when it passes (338.398491ms)
✔ should keep the other survivor when a left-out test finds only one of two (622.968929ms)
✔ should keep both survivors when a left-out test fails only with the two together (634.93526ms)
✔ should plant survivors of one line in separate rounds when a line has more than one (412.084438ms)
✔ should find the right one when one of the survivors of a line fails a left-out test (710.480805ms)
✔ should run no sweep when every survivor is marked equivalent (554.748823ms)
✔ should run no sweep when no linked test was left out (293.908392ms)
✔ should tell onSwept which survivors passed each left-out test when that test ends (651.209656ms)
✔ should pick the test that imports a file directly or through other modules when the graph reaches it (FinalSpeed happy) (42.39759ms)
✔ should pick no test when no test file reaches the file (FinalSpeed fail) (32.06839ms)
✔ should give every test when the file is in a language without an import graph (FinalSpeed edge) (34.66405ms)
✔ should follow re-exports and stop on import cycles when it walks the graph (FinalSpeed) (33.501003ms)
✔ should keep a test whose graph holds an import() with a computed path when the target is an unrelated file (TestSelect happy) (31.881555ms)
✔ should not return a test when its graph has only string-literal imports that miss the target (TestSelect fail) (28.412107ms)
✔ should follow import() with a quoted or plain template literal path and treat a template with ${} as unknown when the graph is walked (TestSelect edge) (30.770089ms)
✔ should keep the zero-trust-review tests that reach skills/mutation through MUTATION_SKILL_DIR when it runs on this repo (TestSelect edge) (1.489118ms)
✔ should read a test file of exactly 4 MiB and skip one byte more when the graph is walked (TestSelect edge) (16.724534ms)
✔ should not follow a test file that is a symlink when the graph is walked (TestSelect edge) (1.287821ms)
✔ should not read an imported file that is not JavaScript when the graph is walked (TestSelect edge) (0.965971ms)
✔ should not follow an import that leaves the repo when the file out of the tree holds a computed import() (TestSelect edge) (0.80542ms)
✔ should return a test that spawns the file by its base name when it has no import edge to it (TestSelect happy) (0.86562ms)
✔ should not return a test when it names another file or names the file only in a comment (TestSelect fail) (0.895076ms)
✔ should match the base name exactly and count a helper in the graph that names it when tests are picked by name (TestSelect edge) (1.4931ms)
✔ should name only the tests with a written-out import when it looks for the importers of a file (65.139968ms)
✔ should narrow a failing test down by halves when it finds one of eight survivors (7.114704ms)
✔ should leave a found mutant out of the later runs when more tests follow (2.294425ms)
✔ should plant a found mutant no more when two tests run at the same moment (4.000044ms)
✔ should skip a test when every survivor that it was left out for is found (1.377936ms)
✔ should keep the survivor and not mark it as tried when its single run is not conclusive (1.359981ms)
✔ should not mark a survivor as tried when its test does not count (1.206971ms)
✔ should count a mutant as found when its single run hangs (1.161901ms)
✔ should mark nothing when a run is aborted (2.199423ms)
✔ should start no more work when the gate is stopped (17.863527ms)
✔ should put mutants of one line in different rounds when lines of two files have the same number (0.273088ms)
✔ should refuse to plant when the file is a symlink (1.464812ms)
✔ should start the slowest test first when the sweep has several (1.169928ms)
✔ should run three survivors one by one and no halves when their test fails (1.459516ms)
ℹ tests 203
ℹ suites 0
ℹ pass 203
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 33581.248941
```

## Cut
<!-- verify: written by verify.mjs; sha256:22ec7e23eb749feb -->
env: cloud (local shell)
run: MUTATION_TEST_COVERAGE_PATH=/tmp/covpkg node --test --test-reporter=spec skills/mutation/engine.coverage.test.mjs skills/mutation/coverage.test.mjs skills/mutation/coverage.fuzz.test.mjs skills/mutation/coverage.python.test.mjs skills/mutation/select.test.mjs skills/mutation/engine.sweep.test.mjs skills/mutation/sweep.test.mjs skills/mutation/engine.limit.test.mjs skills/mutation/cli.coverage.test.mjs skills/mutation/engine.survivors.test.mjs skills/dev-workflow/journal.test.mjs skills/dev-workflow/journal.fuzz.test.mjs skills/dev-workflow/workflow.mut-coverage.test.mjs skills/dev-workflow/workflow.mut-saved.test.mjs skills/dev-workflow/workflow.mut-resume.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Cut
shared: one run for ByLine, ByFile, Python, NoData, Sweep, Limit, Jobs, Save, Reuse, Trust, Cut, Status, Others
```
✔ should drop exactly the changed line when any byte of a mutant line is flipped (235.209044ms)
✔ should never give a result that was not added when random bytes are changed, cut or put in (631.729809ms)
✔ should hold the lock after a take-over when the lock file holds random bytes (88.216294ms)
✔ should let exactly one process win when four ask for a stale lock in the same moment (1820.942855ms)
✔ should give back each result as it was added when the journal is read with its key (11.095542ms)
✔ should have a result on disk when add returns (1.732476ms)
✔ should keep the last line of a mutant when it was added twice (1.481512ms)
✔ should give one result for each start and count only the last when a gate was started again (1.483144ms)
✔ should leave out a mutant when it was added before the start (1.448688ms)
✔ should delete the file when the journal is closed (0.998578ms)
✔ should make files that only the owner can read when the umask is 0 (1.675792ms)
✔ should give null when the journal was written with another key (1.022309ms)
✔ should leave out a line when someone changed its verdict (3.432313ms)
✔ should leave out lines when they were not written by the journal or have another key (12.528667ms)
✔ should lose only the last mutant when the last line is cut at any byte (177.491162ms)
✔ should keep the results on both sides when a new start follows a cut line (1.776398ms)
✔ should give null when the first line is cut (125.989783ms)
✔ should name the holder until the release when a second gate asks for the lock (1.994458ms)
✔ should take over the lock when its process is dead (80.475101ms)
✔ should take over the lock when its pid now belongs to another process (2096.829767ms)
✔ should take over the lock when the file holds garbage (33.35473ms)
✔ should ask ps for the start of a process, the same in each time zone, when the system has no /proc (49.758259ms)
✔ should add a test to the survivors that passed it when the sweep saved that (1.796908ms)
✔ should throw and leave no file when the lock cannot be made (1.174351ms)
✔ should leave the lock in place when release is called by an earlier owner (1.65449ms)
✔ should let exactly one process win when two ask for the lock of a dead process in the same moment (1414.753899ms)
✔ should make a key of 32 random bytes when a run gets its first one (0.618773ms)
✔ should keep the lock when it names a live process, also one that could not read its own start time (1.669127ms)
✔ should remove the claim of another process only when it is more than 5 seconds old (81.347785ms)
(node:26770) ExperimentalWarning: The MockTimers API is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
✔ should read coverage as the default and both values in any case when the select flag is read (6.34412ms)
✔ should stop with exit 2 and name the fix when the select flag has another value (122.272414ms)
✔ should start the engine with 1.5 test runs for each core when the mode is coverage or imports (3242.919535ms)
✔ should run a test that only a computed import links when the mode is imports, and not when it is coverage (2811.833456ms)
✔ should refuse, name the running gate and run nothing when a live process holds the lock (97.197731ms)
✔ should leave no lock and no saved lines when the gate ended open, shut or with a usage error (3483.2427ms)
✔ should show how many mutants are done and the survivors when a gate runs or was stopped (434.730008ms)
✔ should say nothing about the gate when no gate runs and none was stopped (223.492552ms)
✔ should count nothing when the saved lines were not written by next (183.00109ms)
✔ should name the test files in a note when they gave no coverage (1233.078128ms)
✔ should note how many survivors were checked when the sweep ran (1314.461461ms)
✔ should give no mutation note when each test has coverage and nothing was left out (1193.566254ms)
✔ should say how to install coverage.py when a Python source changed and
... [cut: the output was 19683 chars; the first and last 4000 are kept] ...
rn a survivor into killed when a test that coverage left out finds it (548.747584ms)
✔ should run a left-out test once with all survivors when it passes (338.398491ms)
✔ should keep the other survivor when a left-out test finds only one of two (622.968929ms)
✔ should keep both survivors when a left-out test fails only with the two together (634.93526ms)
✔ should plant survivors of one line in separate rounds when a line has more than one (412.084438ms)
✔ should find the right one when one of the survivors of a line fails a left-out test (710.480805ms)
✔ should run no sweep when every survivor is marked equivalent (554.748823ms)
✔ should run no sweep when no linked test was left out (293.908392ms)
✔ should tell onSwept which survivors passed each left-out test when that test ends (651.209656ms)
✔ should pick the test that imports a file directly or through other modules when the graph reaches it (FinalSpeed happy) (42.39759ms)
✔ should pick no test when no test file reaches the file (FinalSpeed fail) (32.06839ms)
✔ should give every test when the file is in a language without an import graph (FinalSpeed edge) (34.66405ms)
✔ should follow re-exports and stop on import cycles when it walks the graph (FinalSpeed) (33.501003ms)
✔ should keep a test whose graph holds an import() with a computed path when the target is an unrelated file (TestSelect happy) (31.881555ms)
✔ should not return a test when its graph has only string-literal imports that miss the target (TestSelect fail) (28.412107ms)
✔ should follow import() with a quoted or plain template literal path and treat a template with ${} as unknown when the graph is walked (TestSelect edge) (30.770089ms)
✔ should keep the zero-trust-review tests that reach skills/mutation through MUTATION_SKILL_DIR when it runs on this repo (TestSelect edge) (1.489118ms)
✔ should read a test file of exactly 4 MiB and skip one byte more when the graph is walked (TestSelect edge) (16.724534ms)
✔ should not follow a test file that is a symlink when the graph is walked (TestSelect edge) (1.287821ms)
✔ should not read an imported file that is not JavaScript when the graph is walked (TestSelect edge) (0.965971ms)
✔ should not follow an import that leaves the repo when the file out of the tree holds a computed import() (TestSelect edge) (0.80542ms)
✔ should return a test that spawns the file by its base name when it has no import edge to it (TestSelect happy) (0.86562ms)
✔ should not return a test when it names another file or names the file only in a comment (TestSelect fail) (0.895076ms)
✔ should match the base name exactly and count a helper in the graph that names it when tests are picked by name (TestSelect edge) (1.4931ms)
✔ should name only the tests with a written-out import when it looks for the importers of a file (65.139968ms)
✔ should narrow a failing test down by halves when it finds one of eight survivors (7.114704ms)
✔ should leave a found mutant out of the later runs when more tests follow (2.294425ms)
✔ should plant a found mutant no more when two tests run at the same moment (4.000044ms)
✔ should skip a test when every survivor that it was left out for is found (1.377936ms)
✔ should keep the survivor and not mark it as tried when its single run is not conclusive (1.359981ms)
✔ should not mark a survivor as tried when its test does not count (1.206971ms)
✔ should count a mutant as found when its single run hangs (1.161901ms)
✔ should mark nothing when a run is aborted (2.199423ms)
✔ should start no more work when the gate is stopped (17.863527ms)
✔ should put mutants of one line in different rounds when lines of two files have the same number (0.273088ms)
✔ should refuse to plant when the file is a symlink (1.464812ms)
✔ should start the slowest test first when the sweep has several (1.169928ms)
✔ should run three survivors one by one and no halves when their test fails (1.459516ms)
ℹ tests 203
ℹ suites 0
ℹ pass 203
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 33581.248941
```

## Status
<!-- verify: written by verify.mjs; sha256:0f8666abf641a281 -->
env: cloud (local shell)
run: MUTATION_TEST_COVERAGE_PATH=/tmp/covpkg node --test --test-reporter=spec skills/mutation/engine.coverage.test.mjs skills/mutation/coverage.test.mjs skills/mutation/coverage.fuzz.test.mjs skills/mutation/coverage.python.test.mjs skills/mutation/select.test.mjs skills/mutation/engine.sweep.test.mjs skills/mutation/sweep.test.mjs skills/mutation/engine.limit.test.mjs skills/mutation/cli.coverage.test.mjs skills/mutation/engine.survivors.test.mjs skills/dev-workflow/journal.test.mjs skills/dev-workflow/journal.fuzz.test.mjs skills/dev-workflow/workflow.mut-coverage.test.mjs skills/dev-workflow/workflow.mut-saved.test.mjs skills/dev-workflow/workflow.mut-resume.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Status
shared: one run for ByLine, ByFile, Python, NoData, Sweep, Limit, Jobs, Save, Reuse, Trust, Cut, Status, Others
```
✔ should drop exactly the changed line when any byte of a mutant line is flipped (235.209044ms)
✔ should never give a result that was not added when random bytes are changed, cut or put in (631.729809ms)
✔ should hold the lock after a take-over when the lock file holds random bytes (88.216294ms)
✔ should let exactly one process win when four ask for a stale lock in the same moment (1820.942855ms)
✔ should give back each result as it was added when the journal is read with its key (11.095542ms)
✔ should have a result on disk when add returns (1.732476ms)
✔ should keep the last line of a mutant when it was added twice (1.481512ms)
✔ should give one result for each start and count only the last when a gate was started again (1.483144ms)
✔ should leave out a mutant when it was added before the start (1.448688ms)
✔ should delete the file when the journal is closed (0.998578ms)
✔ should make files that only the owner can read when the umask is 0 (1.675792ms)
✔ should give null when the journal was written with another key (1.022309ms)
✔ should leave out a line when someone changed its verdict (3.432313ms)
✔ should leave out lines when they were not written by the journal or have another key (12.528667ms)
✔ should lose only the last mutant when the last line is cut at any byte (177.491162ms)
✔ should keep the results on both sides when a new start follows a cut line (1.776398ms)
✔ should give null when the first line is cut (125.989783ms)
✔ should name the holder until the release when a second gate asks for the lock (1.994458ms)
✔ should take over the lock when its process is dead (80.475101ms)
✔ should take over the lock when its pid now belongs to another process (2096.829767ms)
✔ should take over the lock when the file holds garbage (33.35473ms)
✔ should ask ps for the start of a process, the same in each time zone, when the system has no /proc (49.758259ms)
✔ should add a test to the survivors that passed it when the sweep saved that (1.796908ms)
✔ should throw and leave no file when the lock cannot be made (1.174351ms)
✔ should leave the lock in place when release is called by an earlier owner (1.65449ms)
✔ should let exactly one process win when two ask for the lock of a dead process in the same moment (1414.753899ms)
✔ should make a key of 32 random bytes when a run gets its first one (0.618773ms)
✔ should keep the lock when it names a live process, also one that could not read its own start time (1.669127ms)
✔ should remove the claim of another process only when it is more than 5 seconds old (81.347785ms)
(node:26770) ExperimentalWarning: The MockTimers API is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
✔ should read coverage as the default and both values in any case when the select flag is read (6.34412ms)
✔ should stop with exit 2 and name the fix when the select flag has another value (122.272414ms)
✔ should start the engine with 1.5 test runs for each core when the mode is coverage or imports (3242.919535ms)
✔ should run a test that only a computed import links when the mode is imports, and not when it is coverage (2811.833456ms)
✔ should refuse, name the running gate and run nothing when a live process holds the lock (97.197731ms)
✔ should leave no lock and no saved lines when the gate ended open, shut or with a usage error (3483.2427ms)
✔ should show how many mutants are done and the survivors when a gate runs or was stopped (434.730008ms)
✔ should say nothing about the gate when no gate runs and none was stopped (223.492552ms)
✔ should count nothing when the saved lines were not written by next (183.00109ms)
✔ should name the test files in a note when they gave no coverage (1233.078128ms)
✔ should note how many survivors were checked when the sweep ran (1314.461461ms)
✔ should give no mutation note when each test has coverage and nothing was left out (1193.566254ms)
✔ should say how to install coverage.py when a Python source changed and
... [cut: the output was 19683 chars; the first and last 4000 are kept] ...
rn a survivor into killed when a test that coverage left out finds it (548.747584ms)
✔ should run a left-out test once with all survivors when it passes (338.398491ms)
✔ should keep the other survivor when a left-out test finds only one of two (622.968929ms)
✔ should keep both survivors when a left-out test fails only with the two together (634.93526ms)
✔ should plant survivors of one line in separate rounds when a line has more than one (412.084438ms)
✔ should find the right one when one of the survivors of a line fails a left-out test (710.480805ms)
✔ should run no sweep when every survivor is marked equivalent (554.748823ms)
✔ should run no sweep when no linked test was left out (293.908392ms)
✔ should tell onSwept which survivors passed each left-out test when that test ends (651.209656ms)
✔ should pick the test that imports a file directly or through other modules when the graph reaches it (FinalSpeed happy) (42.39759ms)
✔ should pick no test when no test file reaches the file (FinalSpeed fail) (32.06839ms)
✔ should give every test when the file is in a language without an import graph (FinalSpeed edge) (34.66405ms)
✔ should follow re-exports and stop on import cycles when it walks the graph (FinalSpeed) (33.501003ms)
✔ should keep a test whose graph holds an import() with a computed path when the target is an unrelated file (TestSelect happy) (31.881555ms)
✔ should not return a test when its graph has only string-literal imports that miss the target (TestSelect fail) (28.412107ms)
✔ should follow import() with a quoted or plain template literal path and treat a template with ${} as unknown when the graph is walked (TestSelect edge) (30.770089ms)
✔ should keep the zero-trust-review tests that reach skills/mutation through MUTATION_SKILL_DIR when it runs on this repo (TestSelect edge) (1.489118ms)
✔ should read a test file of exactly 4 MiB and skip one byte more when the graph is walked (TestSelect edge) (16.724534ms)
✔ should not follow a test file that is a symlink when the graph is walked (TestSelect edge) (1.287821ms)
✔ should not read an imported file that is not JavaScript when the graph is walked (TestSelect edge) (0.965971ms)
✔ should not follow an import that leaves the repo when the file out of the tree holds a computed import() (TestSelect edge) (0.80542ms)
✔ should return a test that spawns the file by its base name when it has no import edge to it (TestSelect happy) (0.86562ms)
✔ should not return a test when it names another file or names the file only in a comment (TestSelect fail) (0.895076ms)
✔ should match the base name exactly and count a helper in the graph that names it when tests are picked by name (TestSelect edge) (1.4931ms)
✔ should name only the tests with a written-out import when it looks for the importers of a file (65.139968ms)
✔ should narrow a failing test down by halves when it finds one of eight survivors (7.114704ms)
✔ should leave a found mutant out of the later runs when more tests follow (2.294425ms)
✔ should plant a found mutant no more when two tests run at the same moment (4.000044ms)
✔ should skip a test when every survivor that it was left out for is found (1.377936ms)
✔ should keep the survivor and not mark it as tried when its single run is not conclusive (1.359981ms)
✔ should not mark a survivor as tried when its test does not count (1.206971ms)
✔ should count a mutant as found when its single run hangs (1.161901ms)
✔ should mark nothing when a run is aborted (2.199423ms)
✔ should start no more work when the gate is stopped (17.863527ms)
✔ should put mutants of one line in different rounds when lines of two files have the same number (0.273088ms)
✔ should refuse to plant when the file is a symlink (1.464812ms)
✔ should start the slowest test first when the sweep has several (1.169928ms)
✔ should run three survivors one by one and no halves when their test fails (1.459516ms)
ℹ tests 203
ℹ suites 0
ℹ pass 203
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 33581.248941
```

## Others
<!-- verify: written by verify.mjs; sha256:8f02d3bd3ae0fa04 -->
env: cloud (local shell)
run: MUTATION_TEST_COVERAGE_PATH=/tmp/covpkg node --test --test-reporter=spec skills/mutation/engine.coverage.test.mjs skills/mutation/coverage.test.mjs skills/mutation/coverage.fuzz.test.mjs skills/mutation/coverage.python.test.mjs skills/mutation/select.test.mjs skills/mutation/engine.sweep.test.mjs skills/mutation/sweep.test.mjs skills/mutation/engine.limit.test.mjs skills/mutation/cli.coverage.test.mjs skills/mutation/engine.survivors.test.mjs skills/dev-workflow/journal.test.mjs skills/dev-workflow/journal.fuzz.test.mjs skills/dev-workflow/workflow.mut-coverage.test.mjs skills/dev-workflow/workflow.mut-saved.test.mjs skills/dev-workflow/workflow.mut-resume.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Others
shared: one run for ByLine, ByFile, Python, NoData, Sweep, Limit, Jobs, Save, Reuse, Trust, Cut, Status, Others
```
✔ should drop exactly the changed line when any byte of a mutant line is flipped (235.209044ms)
✔ should never give a result that was not added when random bytes are changed, cut or put in (631.729809ms)
✔ should hold the lock after a take-over when the lock file holds random bytes (88.216294ms)
✔ should let exactly one process win when four ask for a stale lock in the same moment (1820.942855ms)
✔ should give back each result as it was added when the journal is read with its key (11.095542ms)
✔ should have a result on disk when add returns (1.732476ms)
✔ should keep the last line of a mutant when it was added twice (1.481512ms)
✔ should give one result for each start and count only the last when a gate was started again (1.483144ms)
✔ should leave out a mutant when it was added before the start (1.448688ms)
✔ should delete the file when the journal is closed (0.998578ms)
✔ should make files that only the owner can read when the umask is 0 (1.675792ms)
✔ should give null when the journal was written with another key (1.022309ms)
✔ should leave out a line when someone changed its verdict (3.432313ms)
✔ should leave out lines when they were not written by the journal or have another key (12.528667ms)
✔ should lose only the last mutant when the last line is cut at any byte (177.491162ms)
✔ should keep the results on both sides when a new start follows a cut line (1.776398ms)
✔ should give null when the first line is cut (125.989783ms)
✔ should name the holder until the release when a second gate asks for the lock (1.994458ms)
✔ should take over the lock when its process is dead (80.475101ms)
✔ should take over the lock when its pid now belongs to another process (2096.829767ms)
✔ should take over the lock when the file holds garbage (33.35473ms)
✔ should ask ps for the start of a process, the same in each time zone, when the system has no /proc (49.758259ms)
✔ should add a test to the survivors that passed it when the sweep saved that (1.796908ms)
✔ should throw and leave no file when the lock cannot be made (1.174351ms)
✔ should leave the lock in place when release is called by an earlier owner (1.65449ms)
✔ should let exactly one process win when two ask for the lock of a dead process in the same moment (1414.753899ms)
✔ should make a key of 32 random bytes when a run gets its first one (0.618773ms)
✔ should keep the lock when it names a live process, also one that could not read its own start time (1.669127ms)
✔ should remove the claim of another process only when it is more than 5 seconds old (81.347785ms)
(node:26770) ExperimentalWarning: The MockTimers API is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
✔ should read coverage as the default and both values in any case when the select flag is read (6.34412ms)
✔ should stop with exit 2 and name the fix when the select flag has another value (122.272414ms)
✔ should start the engine with 1.5 test runs for each core when the mode is coverage or imports (3242.919535ms)
✔ should run a test that only a computed import links when the mode is imports, and not when it is coverage (2811.833456ms)
✔ should refuse, name the running gate and run nothing when a live process holds the lock (97.197731ms)
✔ should leave no lock and no saved lines when the gate ended open, shut or with a usage error (3483.2427ms)
✔ should show how many mutants are done and the survivors when a gate runs or was stopped (434.730008ms)
✔ should say nothing about the gate when no gate runs and none was stopped (223.492552ms)
✔ should count nothing when the saved lines were not written by next (183.00109ms)
✔ should name the test files in a note when they gave no coverage (1233.078128ms)
✔ should note how many survivors were checked when the sweep ran (1314.461461ms)
✔ should give no mutation note when each test has coverage and nothing was left out (1193.566254ms)
✔ should say how to install coverage.py when a Python source changed and
... [cut: the output was 19683 chars; the first and last 4000 are kept] ...
rn a survivor into killed when a test that coverage left out finds it (548.747584ms)
✔ should run a left-out test once with all survivors when it passes (338.398491ms)
✔ should keep the other survivor when a left-out test finds only one of two (622.968929ms)
✔ should keep both survivors when a left-out test fails only with the two together (634.93526ms)
✔ should plant survivors of one line in separate rounds when a line has more than one (412.084438ms)
✔ should find the right one when one of the survivors of a line fails a left-out test (710.480805ms)
✔ should run no sweep when every survivor is marked equivalent (554.748823ms)
✔ should run no sweep when no linked test was left out (293.908392ms)
✔ should tell onSwept which survivors passed each left-out test when that test ends (651.209656ms)
✔ should pick the test that imports a file directly or through other modules when the graph reaches it (FinalSpeed happy) (42.39759ms)
✔ should pick no test when no test file reaches the file (FinalSpeed fail) (32.06839ms)
✔ should give every test when the file is in a language without an import graph (FinalSpeed edge) (34.66405ms)
✔ should follow re-exports and stop on import cycles when it walks the graph (FinalSpeed) (33.501003ms)
✔ should keep a test whose graph holds an import() with a computed path when the target is an unrelated file (TestSelect happy) (31.881555ms)
✔ should not return a test when its graph has only string-literal imports that miss the target (TestSelect fail) (28.412107ms)
✔ should follow import() with a quoted or plain template literal path and treat a template with ${} as unknown when the graph is walked (TestSelect edge) (30.770089ms)
✔ should keep the zero-trust-review tests that reach skills/mutation through MUTATION_SKILL_DIR when it runs on this repo (TestSelect edge) (1.489118ms)
✔ should read a test file of exactly 4 MiB and skip one byte more when the graph is walked (TestSelect edge) (16.724534ms)
✔ should not follow a test file that is a symlink when the graph is walked (TestSelect edge) (1.287821ms)
✔ should not read an imported file that is not JavaScript when the graph is walked (TestSelect edge) (0.965971ms)
✔ should not follow an import that leaves the repo when the file out of the tree holds a computed import() (TestSelect edge) (0.80542ms)
✔ should return a test that spawns the file by its base name when it has no import edge to it (TestSelect happy) (0.86562ms)
✔ should not return a test when it names another file or names the file only in a comment (TestSelect fail) (0.895076ms)
✔ should match the base name exactly and count a helper in the graph that names it when tests are picked by name (TestSelect edge) (1.4931ms)
✔ should name only the tests with a written-out import when it looks for the importers of a file (65.139968ms)
✔ should narrow a failing test down by halves when it finds one of eight survivors (7.114704ms)
✔ should leave a found mutant out of the later runs when more tests follow (2.294425ms)
✔ should plant a found mutant no more when two tests run at the same moment (4.000044ms)
✔ should skip a test when every survivor that it was left out for is found (1.377936ms)
✔ should keep the survivor and not mark it as tried when its single run is not conclusive (1.359981ms)
✔ should not mark a survivor as tried when its test does not count (1.206971ms)
✔ should count a mutant as found when its single run hangs (1.161901ms)
✔ should mark nothing when a run is aborted (2.199423ms)
✔ should start no more work when the gate is stopped (17.863527ms)
✔ should put mutants of one line in different rounds when lines of two files have the same number (0.273088ms)
✔ should refuse to plant when the file is a symlink (1.464812ms)
✔ should start the slowest test first when the sweep has several (1.169928ms)
✔ should run three survivors one by one and no halves when their test fails (1.459516ms)
ℹ tests 203
ℹ suites 0
ℹ pass 203
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 33581.248941
```

## Flag
<!-- verify: written by verify.mjs; sha256:afe913b98f2cf6ed -->
env: cloud (local shell)
run: node docs/verify/mutation-speed/flag.mjs
result: pass
expect: exit 0; regex /^runs of the unrelated test file against mutants: [35]$/m
```
--- 1/3 WORKFLOW_MUTATION_SELECT_MODE unset (default coverage): exit 0 ---
rule: coverage, with a sweep; 5 mutants, 5 survived
runs of the unrelated test file against mutants: 3
--- 2/3 WORKFLOW_MUTATION_SELECT_MODE=imports: exit 0 ---
rule: imports; 5 mutants, 5 survived
runs of the unrelated test file against mutants: 5
--- 3/3 WORKFLOW_MUTATION_SELECT_MODE=maybe (invalid): exit 2 ---
WORKFLOW_MUTATION_SELECT_MODE=maybe is not valid: use coverage or imports
```

## Same
<!-- verify: written by verify.mjs; sha256:a0404e0bc6f733c4 -->
env: cloud (local shell)
run: node docs/verify/mutation-speed/trial.mjs report /mnt/project-files/mutation-speed/verify same
result: pass
expect: exit 0; regex /^caught by the rule of before and missed by the coverage choice: 0$/m
```
engine of commit fab5d3e, mutants of c016007
survivors by the coverage choice: 68; caught by a test that the rule of before does not link: 1
each one alone against every linked test file (123 files) by the rule of before: {"survived":69}
caught by the rule of before and missed by the coverage choice: 0
caught only by the coverage choice: 1
  more: X-93c4e03d tools/exam/cases.mjs:24 const-inc, by tools/exam/exam.e2e.test.mjs
verdict: pass
```

## Speed
<!-- verify: written by verify.mjs; sha256:304bd8612956aee0 -->
env: cloud (local shell)
run: node docs/verify/mutation-speed/trial.mjs report /mnt/project-files/mutation-speed/verify speed
result: pass
expect: exit 0; regex /^419 mutants, 123 linked test files: /m; number /^wall time: ([\d.]+) minutes/m <= 30; why: the target of 30 minutes comes from answer A9 of the DoD; before, the gate gave no result in over 2 hours on this commit
number: 25.8
```
engine of commit 89778a2, mutants of c016007, 4 cores, 6 test runs at once
419 mutants, 123 linked test files: {"killed":341,"survived":68,"timeout":10}
wall time: 25.8 minutes (at most 30)
verdict: pass
```

## Lock
<!-- verify: written by verify.mjs; sha256:783bf30ce4b08c76 -->
env: ci (local shell)
run: node docs/verify/verify-shared-run/ci.mjs
result: pass
expect: exit 0; regex /^green test jobs: 10 of 10; not green: none$/m
```
commit ec236b31771c6441e2f6644e2cfe0ca83bdd820f
node 24 on macos-latest: completed, success
node 24 on ubuntu-latest (shard 1/3): completed, success
node 24 on ubuntu-latest (shard 3/3): completed, success
node 22 on macos-latest: completed, success
node 24 in WSL on windows-latest: completed, success
node 24 on ubuntu-latest (shard 2/3): completed, success
node 26 on macos-latest: completed, success
node 26 on ubuntu-latest: completed, success
node 24 via asdf on ubuntu-latest: completed, success
node 22 on ubuntu-latest: completed, success
status exam-gate: pending, not examined
status exam-lock: success, skills and their exam are not changed together
green test jobs: 10 of 10; not green: none
verdict: pass
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:ffba264a051baf06 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| time of the gate on PR #122 at commit c016007 (85 survivors in the ticket, 77 in the trial) | over 2 hours with no result; about 280 min by estimate | 30 min or less | Speed | met |
| finished mutants that run again after a stopped gate, with unchanged files | all | 0 | Save | met |
| survivors that differ between the new rule and the rule of today on that commit | not measured | 0 | Same, Sweep | met |
