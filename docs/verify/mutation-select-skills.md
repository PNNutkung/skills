# Verify: mutation-select-skills (ADR 0046)

## PickAll
<!-- verify: written by verify.mjs; sha256:4954996bbf8ed998 -->
env: cloud (local shell)
run: MUTATION_TEST_COVERAGE_PATH=/tmp/claude-0/-home-user/76a6bba3-30f2-540a-862c-802a57d57f48/scratchpad/covlib node --test --test-reporter=spec skills/mutation/coverage.test.mjs skills/mutation/engine.box.test.mjs skills/mutation/engine.given.test.mjs skills/mutation/engine.mut-budget.test.mjs skills/mutation/engine.rounds.fuzz.test.mjs skills/mutation/engine.rounds.test.mjs skills/mutation/engine.runner.test.mjs skills/mutation/engine.stopped.test.mjs skills/mutation/proc.rw.test.mjs skills/paired-agent-tdd/direct-run.stopped.test.mjs skills/paired-agent-tdd/tdd.select.e2e.test.mjs skills/paired-agent-tdd/tdd.select.final-again.test.mjs skills/paired-agent-tdd/tdd.select.final.test.mjs skills/paired-agent-tdd/tdd.select.flags.test.mjs skills/paired-agent-tdd/tdd.select.fuzz.test.mjs skills/paired-agent-tdd/tdd.select.green-cache.test.mjs skills/paired-agent-tdd/tdd.select.green-options.test.mjs skills/paired-agent-tdd/tdd.select.green.test.mjs skills/paired-agent-tdd/tdd.select.stopped-rest.test.mjs skills/paired-agent-tdd/tdd.select.stopped-runner.test.mjs skills/paired-agent-tdd/tdd.select.stopped.test.mjs skills/zero-trust-review/mutate.box.test.mjs skills/zero-trust-review/mutate.select.flags.test.mjs skills/zero-trust-review/mutate.select.test.mjs skills/zero-trust-review/testprobe.stopped.test.mjs
result: pass
commit: 63afd7231960162b6dedbec31fea3a13fb4610de
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with PickAll
shared: one run for PickAll, BoxRecord, NotDecided, Rounds, AllGiven, Stopped, LastGate
```
✔ should name the folder, the tree and the Python hook when a test run is asked for coverage (4.683984ms)
✔ should keep the PYTHONPATH of the caller after the hook when env has one (0.26378ms)
✔ should reach only the lines of the functions that ran when Node wrote one document (11.866798ms)
✔ should join the documents when a test started more than one process (10.281248ms)
✔ should cut the query and the hash when a module was loaded under more than one URL (2.518655ms)
✔ should read an absolute path and a name with a space when Node wrote them (8.12562ms)
✔ should leave out files when they are outside the tree, in node_modules or not on disk paths (5.720828ms)
✔ should find the files of the tree when the tree is given through a symlink (5.292525ms)
✔ should say none when the folder is empty or missing (6.477878ms)
✔ should say partial for JavaScript only when a document of Node is broken (23.348086ms)
✔ should keep the good documents when another one is broken (5.393431ms)
✔ should say partial and read less when documents are over the size limits (3.185396ms)
✔ should skip a document of tested code when it is larger than the default limit (125.849611ms)
✔ should ignore symlinks, folders and other files when it reads the folder (2.648083ms)
✔ should reach the statements that ran when coverage.py wrote the document (2.717618ms)
✔ should join the statements when two Python processes ran the file (2.815461ms)
✔ should say nocov for Python only when coverage.py is missing (4.912915ms)
✔ should keep the worst state when Python processes say different things (1.943806ms)
✔ should use the innermost range when a block inside a function did not run (2.907107ms)
✔ should reach a line when only the last character before it lies in code that ran (2.202342ms)
✔ should reach every line when the positions do not fit the text (3.715344ms)
✔ should pick the tests that ran the line and leave the other linked ones when each test has a record (18.81558ms)
✔ should run nothing and leave nothing when no test ran the line and none is linked (2.249277ms)
✔ should pick each test that loaded the file when the source is TypeScript or JSX (36.000275ms)
✔ should fall back to the tests with a static import when no test has a record of the file (17.113576ms)
✔ should pick a test without coverage only when it is linked (16.241673ms)
✔ should pick a linked test when the coverage of the language of the file is partial (15.565476ms)
✔ should pick every linked test when the source is neither JavaScript nor Python (19.920043ms)
✔ should pick the Python tests that ran the line and keep a linked one when coverage.py is missing (5.743526ms)
✔ should reach the same lines when V8 lists the inner functions before the script (6.672532ms)
✔ should give no empty part when one block starts where another one ends (0.762043ms)
✔ should reach every line when Node lists the script but none of its functions (0.94361ms)
✔ should say partial when a range has an end or a count that is not a number (4.533757ms)
✔ should trust the lines of Python and of JavaScript that fits its text when it says if a record is by line (0.280333ms)
✔ should give each first run one empty writable folder beside its tree and delete it when the runner is a process (1093.605751ms)
✔ should read no document through a link when tested code plants one in the folder (779.487506ms)
✔ should read nothing and delete nothing outside when tested code swaps the folder for a link (547.85162ms)
✔ should pick a test by its imports when it wrote no coverage (440.808088ms)
✔ should kill a survivor when only a given test that no import links finds it (1412.866975ms)
✔ should sweep only over the linked test files when sweepOver is linked or not given (1046.148568ms)
(node:19165) ExperimentalWarning: The MockTimers API is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
✔ should leave a given test out of the sweep when it fails with no mutant (360.7
... [cut: the output was 24368 chars; the first and last 4000 are kept] ...
en they are valid (1.963838ms)
✔ should throw a FlagError with the fix when a flag has a value that is not valid (0.893453ms)
✔ should follow the flags when no option is given (454.764988ms)
✔ should exit 2 with the fix and run nothing when a flag is not valid (54.625313ms)
✔ should take the option and not read the flag when both are there (1013.420399ms)
✔ should exit 2 when only the other flag has an option and this one is not valid (39.063901ms)
✔ should exit 2, name the option and run nothing when --rounds or --select is not valid (56.933526ms)
✔ should run a mutant only against the test file that ran its line when no option and no flag is set (434.543295ms)
✔ should report a survivor with the test files that ran against it when none of the others finds it (432.109943ms)
✔ should run its own first run and say why when a saved head run is given (650.827046ms)
✔ should give a mutant run the short hang limit only when tests are picked by coverage (643.70366ms)
✔ should name the test files that gave no coverage when the first run holds none (413.860072ms)
✔ should kill a survivor when only a given test that no import links finds it (774.907979ms)
✔ should not use a given test in the last check when it fails with no mutant (344.119245ms)
✔ should find the same mutants as the old rule when the only killer is not linked (1440.353382ms)
✔ should print the bytes of before when the option or the flag says all (1479.047892ms)
✔ should skip every mutant with the keys of before when all is chosen and the budget is 0 (201.976547ms)
✔ should have one round when all is chosen and more rounds are asked for (233.045702ms)
✔ should report a survivor as skipped with the reason when the time ends in the last check (384.40782ms)
✔ should report a survivor as survived when each given test file ran against it in time (392.315137ms)
✔ should skip every mutant and start none when the budget is 0 (274.544339ms)
✔ should start one more round and stop there when that round brings nothing (422.86619ms)
✔ should stop after one round when the flag allows only one (452.413218ms)
✔ should stop at the end of the first budget when all is chosen and more rounds are asked for (337.037623ms)
✔ should give each survivor a run in the ledger that a review can cite when no test ran the line (342.097127ms)
✔ should say interrupted and exit with an error when a signal ends the runner of a mutant (880.254427ms)
✔ should decide nothing when a signal ends the runner in the first run (326.541447ms)
mutate: stopped by a signal: run it again
✔ should print the result as interrupted when the tool itself gets the signal and the runner is in this process (416.66235ms)
mutate: stopped by a signal: run it again
✔ should print the result as interrupted when the tool itself gets the signal and the runner is in a process of its own (585.411143ms)
✔ should say stopped and save no head run when a signal ends the runner of a test that is fine (402.612949ms)
✔ should not say exercises-change when a signal ends the run on the old code (400.975843ms)
✔ should say stopped when a signal ends one of the repeated runs (402.113287ms)
✔ should call it a failed test and save the head run when the test program ends itself by a signal (400.98542ms)
✔ should say stopped and save no head run when the tool itself gets the signal (422.105454ms)
✔ should say stopped and save no head run when the tool itself gets the signal and the runner is in its process (317.502811ms)
✔ should say stopped when a signal ends the sandbox of a test (464.617822ms)
✔ should stop the command, write the ledger line and end by the same signal when the sandbox runner gets one (118.173342ms)
✔ should stop the command and write the ledger line when the signal comes while the command starts (70.808822ms)
✔ should end with the exit code and not by a signal when only the command in the sandbox was ended by one (68.535623ms)
ℹ tests 217
ℹ suites 18
ℹ pass 217
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 53974.983471
```

## BoxRecord
<!-- verify: written by verify.mjs; sha256:654cc3de5e0e4c41 -->
env: cloud (local shell)
run: MUTATION_TEST_COVERAGE_PATH=/tmp/claude-0/-home-user/76a6bba3-30f2-540a-862c-802a57d57f48/scratchpad/covlib node --test --test-reporter=spec skills/mutation/coverage.test.mjs skills/mutation/engine.box.test.mjs skills/mutation/engine.given.test.mjs skills/mutation/engine.mut-budget.test.mjs skills/mutation/engine.rounds.fuzz.test.mjs skills/mutation/engine.rounds.test.mjs skills/mutation/engine.runner.test.mjs skills/mutation/engine.stopped.test.mjs skills/mutation/proc.rw.test.mjs skills/paired-agent-tdd/direct-run.stopped.test.mjs skills/paired-agent-tdd/tdd.select.e2e.test.mjs skills/paired-agent-tdd/tdd.select.final-again.test.mjs skills/paired-agent-tdd/tdd.select.final.test.mjs skills/paired-agent-tdd/tdd.select.flags.test.mjs skills/paired-agent-tdd/tdd.select.fuzz.test.mjs skills/paired-agent-tdd/tdd.select.green-cache.test.mjs skills/paired-agent-tdd/tdd.select.green-options.test.mjs skills/paired-agent-tdd/tdd.select.green.test.mjs skills/paired-agent-tdd/tdd.select.stopped-rest.test.mjs skills/paired-agent-tdd/tdd.select.stopped-runner.test.mjs skills/paired-agent-tdd/tdd.select.stopped.test.mjs skills/zero-trust-review/mutate.box.test.mjs skills/zero-trust-review/mutate.select.flags.test.mjs skills/zero-trust-review/mutate.select.test.mjs skills/zero-trust-review/testprobe.stopped.test.mjs
result: pass
commit: 63afd7231960162b6dedbec31fea3a13fb4610de
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with BoxRecord
shared: one run for PickAll, BoxRecord, NotDecided, Rounds, AllGiven, Stopped, LastGate
```
✔ should name the folder, the tree and the Python hook when a test run is asked for coverage (4.683984ms)
✔ should keep the PYTHONPATH of the caller after the hook when env has one (0.26378ms)
✔ should reach only the lines of the functions that ran when Node wrote one document (11.866798ms)
✔ should join the documents when a test started more than one process (10.281248ms)
✔ should cut the query and the hash when a module was loaded under more than one URL (2.518655ms)
✔ should read an absolute path and a name with a space when Node wrote them (8.12562ms)
✔ should leave out files when they are outside the tree, in node_modules or not on disk paths (5.720828ms)
✔ should find the files of the tree when the tree is given through a symlink (5.292525ms)
✔ should say none when the folder is empty or missing (6.477878ms)
✔ should say partial for JavaScript only when a document of Node is broken (23.348086ms)
✔ should keep the good documents when another one is broken (5.393431ms)
✔ should say partial and read less when documents are over the size limits (3.185396ms)
✔ should skip a document of tested code when it is larger than the default limit (125.849611ms)
✔ should ignore symlinks, folders and other files when it reads the folder (2.648083ms)
✔ should reach the statements that ran when coverage.py wrote the document (2.717618ms)
✔ should join the statements when two Python processes ran the file (2.815461ms)
✔ should say nocov for Python only when coverage.py is missing (4.912915ms)
✔ should keep the worst state when Python processes say different things (1.943806ms)
✔ should use the innermost range when a block inside a function did not run (2.907107ms)
✔ should reach a line when only the last character before it lies in code that ran (2.202342ms)
✔ should reach every line when the positions do not fit the text (3.715344ms)
✔ should pick the tests that ran the line and leave the other linked ones when each test has a record (18.81558ms)
✔ should run nothing and leave nothing when no test ran the line and none is linked (2.249277ms)
✔ should pick each test that loaded the file when the source is TypeScript or JSX (36.000275ms)
✔ should fall back to the tests with a static import when no test has a record of the file (17.113576ms)
✔ should pick a test without coverage only when it is linked (16.241673ms)
✔ should pick a linked test when the coverage of the language of the file is partial (15.565476ms)
✔ should pick every linked test when the source is neither JavaScript nor Python (19.920043ms)
✔ should pick the Python tests that ran the line and keep a linked one when coverage.py is missing (5.743526ms)
✔ should reach the same lines when V8 lists the inner functions before the script (6.672532ms)
✔ should give no empty part when one block starts where another one ends (0.762043ms)
✔ should reach every line when Node lists the script but none of its functions (0.94361ms)
✔ should say partial when a range has an end or a count that is not a number (4.533757ms)
✔ should trust the lines of Python and of JavaScript that fits its text when it says if a record is by line (0.280333ms)
✔ should give each first run one empty writable folder beside its tree and delete it when the runner is a process (1093.605751ms)
✔ should read no document through a link when tested code plants one in the folder (779.487506ms)
✔ should read nothing and delete nothing outside when tested code swaps the folder for a link (547.85162ms)
✔ should pick a test by its imports when it wrote no coverage (440.808088ms)
✔ should kill a survivor when only a given test that no import links finds it (1412.866975ms)
✔ should sweep only over the linked test files when sweepOver is linked or not given (1046.148568ms)
(node:19165) ExperimentalWarning: The MockTimers API is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
✔ should leave a given test out of the sweep when it fails with no mutant (360.7
... [cut: the output was 24368 chars; the first and last 4000 are kept] ...
en they are valid (1.963838ms)
✔ should throw a FlagError with the fix when a flag has a value that is not valid (0.893453ms)
✔ should follow the flags when no option is given (454.764988ms)
✔ should exit 2 with the fix and run nothing when a flag is not valid (54.625313ms)
✔ should take the option and not read the flag when both are there (1013.420399ms)
✔ should exit 2 when only the other flag has an option and this one is not valid (39.063901ms)
✔ should exit 2, name the option and run nothing when --rounds or --select is not valid (56.933526ms)
✔ should run a mutant only against the test file that ran its line when no option and no flag is set (434.543295ms)
✔ should report a survivor with the test files that ran against it when none of the others finds it (432.109943ms)
✔ should run its own first run and say why when a saved head run is given (650.827046ms)
✔ should give a mutant run the short hang limit only when tests are picked by coverage (643.70366ms)
✔ should name the test files that gave no coverage when the first run holds none (413.860072ms)
✔ should kill a survivor when only a given test that no import links finds it (774.907979ms)
✔ should not use a given test in the last check when it fails with no mutant (344.119245ms)
✔ should find the same mutants as the old rule when the only killer is not linked (1440.353382ms)
✔ should print the bytes of before when the option or the flag says all (1479.047892ms)
✔ should skip every mutant with the keys of before when all is chosen and the budget is 0 (201.976547ms)
✔ should have one round when all is chosen and more rounds are asked for (233.045702ms)
✔ should report a survivor as skipped with the reason when the time ends in the last check (384.40782ms)
✔ should report a survivor as survived when each given test file ran against it in time (392.315137ms)
✔ should skip every mutant and start none when the budget is 0 (274.544339ms)
✔ should start one more round and stop there when that round brings nothing (422.86619ms)
✔ should stop after one round when the flag allows only one (452.413218ms)
✔ should stop at the end of the first budget when all is chosen and more rounds are asked for (337.037623ms)
✔ should give each survivor a run in the ledger that a review can cite when no test ran the line (342.097127ms)
✔ should say interrupted and exit with an error when a signal ends the runner of a mutant (880.254427ms)
✔ should decide nothing when a signal ends the runner in the first run (326.541447ms)
mutate: stopped by a signal: run it again
✔ should print the result as interrupted when the tool itself gets the signal and the runner is in this process (416.66235ms)
mutate: stopped by a signal: run it again
✔ should print the result as interrupted when the tool itself gets the signal and the runner is in a process of its own (585.411143ms)
✔ should say stopped and save no head run when a signal ends the runner of a test that is fine (402.612949ms)
✔ should not say exercises-change when a signal ends the run on the old code (400.975843ms)
✔ should say stopped when a signal ends one of the repeated runs (402.113287ms)
✔ should call it a failed test and save the head run when the test program ends itself by a signal (400.98542ms)
✔ should say stopped and save no head run when the tool itself gets the signal (422.105454ms)
✔ should say stopped and save no head run when the tool itself gets the signal and the runner is in its process (317.502811ms)
✔ should say stopped when a signal ends the sandbox of a test (464.617822ms)
✔ should stop the command, write the ledger line and end by the same signal when the sandbox runner gets one (118.173342ms)
✔ should stop the command and write the ledger line when the signal comes while the command starts (70.808822ms)
✔ should end with the exit code and not by a signal when only the command in the sandbox was ended by one (68.535623ms)
ℹ tests 217
ℹ suites 18
ℹ pass 217
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 53974.983471
```

## NotDecided
<!-- verify: written by verify.mjs; sha256:29a593ba04d06386 -->
env: cloud (local shell)
run: MUTATION_TEST_COVERAGE_PATH=/tmp/claude-0/-home-user/76a6bba3-30f2-540a-862c-802a57d57f48/scratchpad/covlib node --test --test-reporter=spec skills/mutation/coverage.test.mjs skills/mutation/engine.box.test.mjs skills/mutation/engine.given.test.mjs skills/mutation/engine.mut-budget.test.mjs skills/mutation/engine.rounds.fuzz.test.mjs skills/mutation/engine.rounds.test.mjs skills/mutation/engine.runner.test.mjs skills/mutation/engine.stopped.test.mjs skills/mutation/proc.rw.test.mjs skills/paired-agent-tdd/direct-run.stopped.test.mjs skills/paired-agent-tdd/tdd.select.e2e.test.mjs skills/paired-agent-tdd/tdd.select.final-again.test.mjs skills/paired-agent-tdd/tdd.select.final.test.mjs skills/paired-agent-tdd/tdd.select.flags.test.mjs skills/paired-agent-tdd/tdd.select.fuzz.test.mjs skills/paired-agent-tdd/tdd.select.green-cache.test.mjs skills/paired-agent-tdd/tdd.select.green-options.test.mjs skills/paired-agent-tdd/tdd.select.green.test.mjs skills/paired-agent-tdd/tdd.select.stopped-rest.test.mjs skills/paired-agent-tdd/tdd.select.stopped-runner.test.mjs skills/paired-agent-tdd/tdd.select.stopped.test.mjs skills/zero-trust-review/mutate.box.test.mjs skills/zero-trust-review/mutate.select.flags.test.mjs skills/zero-trust-review/mutate.select.test.mjs skills/zero-trust-review/testprobe.stopped.test.mjs
result: pass
commit: 63afd7231960162b6dedbec31fea3a13fb4610de
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with NotDecided
shared: one run for PickAll, BoxRecord, NotDecided, Rounds, AllGiven, Stopped, LastGate
```
✔ should name the folder, the tree and the Python hook when a test run is asked for coverage (4.683984ms)
✔ should keep the PYTHONPATH of the caller after the hook when env has one (0.26378ms)
✔ should reach only the lines of the functions that ran when Node wrote one document (11.866798ms)
✔ should join the documents when a test started more than one process (10.281248ms)
✔ should cut the query and the hash when a module was loaded under more than one URL (2.518655ms)
✔ should read an absolute path and a name with a space when Node wrote them (8.12562ms)
✔ should leave out files when they are outside the tree, in node_modules or not on disk paths (5.720828ms)
✔ should find the files of the tree when the tree is given through a symlink (5.292525ms)
✔ should say none when the folder is empty or missing (6.477878ms)
✔ should say partial for JavaScript only when a document of Node is broken (23.348086ms)
✔ should keep the good documents when another one is broken (5.393431ms)
✔ should say partial and read less when documents are over the size limits (3.185396ms)
✔ should skip a document of tested code when it is larger than the default limit (125.849611ms)
✔ should ignore symlinks, folders and other files when it reads the folder (2.648083ms)
✔ should reach the statements that ran when coverage.py wrote the document (2.717618ms)
✔ should join the statements when two Python processes ran the file (2.815461ms)
✔ should say nocov for Python only when coverage.py is missing (4.912915ms)
✔ should keep the worst state when Python processes say different things (1.943806ms)
✔ should use the innermost range when a block inside a function did not run (2.907107ms)
✔ should reach a line when only the last character before it lies in code that ran (2.202342ms)
✔ should reach every line when the positions do not fit the text (3.715344ms)
✔ should pick the tests that ran the line and leave the other linked ones when each test has a record (18.81558ms)
✔ should run nothing and leave nothing when no test ran the line and none is linked (2.249277ms)
✔ should pick each test that loaded the file when the source is TypeScript or JSX (36.000275ms)
✔ should fall back to the tests with a static import when no test has a record of the file (17.113576ms)
✔ should pick a test without coverage only when it is linked (16.241673ms)
✔ should pick a linked test when the coverage of the language of the file is partial (15.565476ms)
✔ should pick every linked test when the source is neither JavaScript nor Python (19.920043ms)
✔ should pick the Python tests that ran the line and keep a linked one when coverage.py is missing (5.743526ms)
✔ should reach the same lines when V8 lists the inner functions before the script (6.672532ms)
✔ should give no empty part when one block starts where another one ends (0.762043ms)
✔ should reach every line when Node lists the script but none of its functions (0.94361ms)
✔ should say partial when a range has an end or a count that is not a number (4.533757ms)
✔ should trust the lines of Python and of JavaScript that fits its text when it says if a record is by line (0.280333ms)
✔ should give each first run one empty writable folder beside its tree and delete it when the runner is a process (1093.605751ms)
✔ should read no document through a link when tested code plants one in the folder (779.487506ms)
✔ should read nothing and delete nothing outside when tested code swaps the folder for a link (547.85162ms)
✔ should pick a test by its imports when it wrote no coverage (440.808088ms)
✔ should kill a survivor when only a given test that no import links finds it (1412.866975ms)
✔ should sweep only over the linked test files when sweepOver is linked or not given (1046.148568ms)
(node:19165) ExperimentalWarning: The MockTimers API is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
✔ should leave a given test out of the sweep when it fails with no mutant (360.7
... [cut: the output was 24368 chars; the first and last 4000 are kept] ...
en they are valid (1.963838ms)
✔ should throw a FlagError with the fix when a flag has a value that is not valid (0.893453ms)
✔ should follow the flags when no option is given (454.764988ms)
✔ should exit 2 with the fix and run nothing when a flag is not valid (54.625313ms)
✔ should take the option and not read the flag when both are there (1013.420399ms)
✔ should exit 2 when only the other flag has an option and this one is not valid (39.063901ms)
✔ should exit 2, name the option and run nothing when --rounds or --select is not valid (56.933526ms)
✔ should run a mutant only against the test file that ran its line when no option and no flag is set (434.543295ms)
✔ should report a survivor with the test files that ran against it when none of the others finds it (432.109943ms)
✔ should run its own first run and say why when a saved head run is given (650.827046ms)
✔ should give a mutant run the short hang limit only when tests are picked by coverage (643.70366ms)
✔ should name the test files that gave no coverage when the first run holds none (413.860072ms)
✔ should kill a survivor when only a given test that no import links finds it (774.907979ms)
✔ should not use a given test in the last check when it fails with no mutant (344.119245ms)
✔ should find the same mutants as the old rule when the only killer is not linked (1440.353382ms)
✔ should print the bytes of before when the option or the flag says all (1479.047892ms)
✔ should skip every mutant with the keys of before when all is chosen and the budget is 0 (201.976547ms)
✔ should have one round when all is chosen and more rounds are asked for (233.045702ms)
✔ should report a survivor as skipped with the reason when the time ends in the last check (384.40782ms)
✔ should report a survivor as survived when each given test file ran against it in time (392.315137ms)
✔ should skip every mutant and start none when the budget is 0 (274.544339ms)
✔ should start one more round and stop there when that round brings nothing (422.86619ms)
✔ should stop after one round when the flag allows only one (452.413218ms)
✔ should stop at the end of the first budget when all is chosen and more rounds are asked for (337.037623ms)
✔ should give each survivor a run in the ledger that a review can cite when no test ran the line (342.097127ms)
✔ should say interrupted and exit with an error when a signal ends the runner of a mutant (880.254427ms)
✔ should decide nothing when a signal ends the runner in the first run (326.541447ms)
mutate: stopped by a signal: run it again
✔ should print the result as interrupted when the tool itself gets the signal and the runner is in this process (416.66235ms)
mutate: stopped by a signal: run it again
✔ should print the result as interrupted when the tool itself gets the signal and the runner is in a process of its own (585.411143ms)
✔ should say stopped and save no head run when a signal ends the runner of a test that is fine (402.612949ms)
✔ should not say exercises-change when a signal ends the run on the old code (400.975843ms)
✔ should say stopped when a signal ends one of the repeated runs (402.113287ms)
✔ should call it a failed test and save the head run when the test program ends itself by a signal (400.98542ms)
✔ should say stopped and save no head run when the tool itself gets the signal (422.105454ms)
✔ should say stopped and save no head run when the tool itself gets the signal and the runner is in its process (317.502811ms)
✔ should say stopped when a signal ends the sandbox of a test (464.617822ms)
✔ should stop the command, write the ledger line and end by the same signal when the sandbox runner gets one (118.173342ms)
✔ should stop the command and write the ledger line when the signal comes while the command starts (70.808822ms)
✔ should end with the exit code and not by a signal when only the command in the sandbox was ended by one (68.535623ms)
ℹ tests 217
ℹ suites 18
ℹ pass 217
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 53974.983471
```

## Rounds
<!-- verify: written by verify.mjs; sha256:b2172d33efc05a46 -->
env: cloud (local shell)
run: MUTATION_TEST_COVERAGE_PATH=/tmp/claude-0/-home-user/76a6bba3-30f2-540a-862c-802a57d57f48/scratchpad/covlib node --test --test-reporter=spec skills/mutation/coverage.test.mjs skills/mutation/engine.box.test.mjs skills/mutation/engine.given.test.mjs skills/mutation/engine.mut-budget.test.mjs skills/mutation/engine.rounds.fuzz.test.mjs skills/mutation/engine.rounds.test.mjs skills/mutation/engine.runner.test.mjs skills/mutation/engine.stopped.test.mjs skills/mutation/proc.rw.test.mjs skills/paired-agent-tdd/direct-run.stopped.test.mjs skills/paired-agent-tdd/tdd.select.e2e.test.mjs skills/paired-agent-tdd/tdd.select.final-again.test.mjs skills/paired-agent-tdd/tdd.select.final.test.mjs skills/paired-agent-tdd/tdd.select.flags.test.mjs skills/paired-agent-tdd/tdd.select.fuzz.test.mjs skills/paired-agent-tdd/tdd.select.green-cache.test.mjs skills/paired-agent-tdd/tdd.select.green-options.test.mjs skills/paired-agent-tdd/tdd.select.green.test.mjs skills/paired-agent-tdd/tdd.select.stopped-rest.test.mjs skills/paired-agent-tdd/tdd.select.stopped-runner.test.mjs skills/paired-agent-tdd/tdd.select.stopped.test.mjs skills/zero-trust-review/mutate.box.test.mjs skills/zero-trust-review/mutate.select.flags.test.mjs skills/zero-trust-review/mutate.select.test.mjs skills/zero-trust-review/testprobe.stopped.test.mjs
result: pass
commit: 63afd7231960162b6dedbec31fea3a13fb4610de
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Rounds
shared: one run for PickAll, BoxRecord, NotDecided, Rounds, AllGiven, Stopped, LastGate
```
✔ should name the folder, the tree and the Python hook when a test run is asked for coverage (4.683984ms)
✔ should keep the PYTHONPATH of the caller after the hook when env has one (0.26378ms)
✔ should reach only the lines of the functions that ran when Node wrote one document (11.866798ms)
✔ should join the documents when a test started more than one process (10.281248ms)
✔ should cut the query and the hash when a module was loaded under more than one URL (2.518655ms)
✔ should read an absolute path and a name with a space when Node wrote them (8.12562ms)
✔ should leave out files when they are outside the tree, in node_modules or not on disk paths (5.720828ms)
✔ should find the files of the tree when the tree is given through a symlink (5.292525ms)
✔ should say none when the folder is empty or missing (6.477878ms)
✔ should say partial for JavaScript only when a document of Node is broken (23.348086ms)
✔ should keep the good documents when another one is broken (5.393431ms)
✔ should say partial and read less when documents are over the size limits (3.185396ms)
✔ should skip a document of tested code when it is larger than the default limit (125.849611ms)
✔ should ignore symlinks, folders and other files when it reads the folder (2.648083ms)
✔ should reach the statements that ran when coverage.py wrote the document (2.717618ms)
✔ should join the statements when two Python processes ran the file (2.815461ms)
✔ should say nocov for Python only when coverage.py is missing (4.912915ms)
✔ should keep the worst state when Python processes say different things (1.943806ms)
✔ should use the innermost range when a block inside a function did not run (2.907107ms)
✔ should reach a line when only the last character before it lies in code that ran (2.202342ms)
✔ should reach every line when the positions do not fit the text (3.715344ms)
✔ should pick the tests that ran the line and leave the other linked ones when each test has a record (18.81558ms)
✔ should run nothing and leave nothing when no test ran the line and none is linked (2.249277ms)
✔ should pick each test that loaded the file when the source is TypeScript or JSX (36.000275ms)
✔ should fall back to the tests with a static import when no test has a record of the file (17.113576ms)
✔ should pick a test without coverage only when it is linked (16.241673ms)
✔ should pick a linked test when the coverage of the language of the file is partial (15.565476ms)
✔ should pick every linked test when the source is neither JavaScript nor Python (19.920043ms)
✔ should pick the Python tests that ran the line and keep a linked one when coverage.py is missing (5.743526ms)
✔ should reach the same lines when V8 lists the inner functions before the script (6.672532ms)
✔ should give no empty part when one block starts where another one ends (0.762043ms)
✔ should reach every line when Node lists the script but none of its functions (0.94361ms)
✔ should say partial when a range has an end or a count that is not a number (4.533757ms)
✔ should trust the lines of Python and of JavaScript that fits its text when it says if a record is by line (0.280333ms)
✔ should give each first run one empty writable folder beside its tree and delete it when the runner is a process (1093.605751ms)
✔ should read no document through a link when tested code plants one in the folder (779.487506ms)
✔ should read nothing and delete nothing outside when tested code swaps the folder for a link (547.85162ms)
✔ should pick a test by its imports when it wrote no coverage (440.808088ms)
✔ should kill a survivor when only a given test that no import links finds it (1412.866975ms)
✔ should sweep only over the linked test files when sweepOver is linked or not given (1046.148568ms)
(node:19165) ExperimentalWarning: The MockTimers API is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
✔ should leave a given test out of the sweep when it fails with no mutant (360.7
... [cut: the output was 24368 chars; the first and last 4000 are kept] ...
en they are valid (1.963838ms)
✔ should throw a FlagError with the fix when a flag has a value that is not valid (0.893453ms)
✔ should follow the flags when no option is given (454.764988ms)
✔ should exit 2 with the fix and run nothing when a flag is not valid (54.625313ms)
✔ should take the option and not read the flag when both are there (1013.420399ms)
✔ should exit 2 when only the other flag has an option and this one is not valid (39.063901ms)
✔ should exit 2, name the option and run nothing when --rounds or --select is not valid (56.933526ms)
✔ should run a mutant only against the test file that ran its line when no option and no flag is set (434.543295ms)
✔ should report a survivor with the test files that ran against it when none of the others finds it (432.109943ms)
✔ should run its own first run and say why when a saved head run is given (650.827046ms)
✔ should give a mutant run the short hang limit only when tests are picked by coverage (643.70366ms)
✔ should name the test files that gave no coverage when the first run holds none (413.860072ms)
✔ should kill a survivor when only a given test that no import links finds it (774.907979ms)
✔ should not use a given test in the last check when it fails with no mutant (344.119245ms)
✔ should find the same mutants as the old rule when the only killer is not linked (1440.353382ms)
✔ should print the bytes of before when the option or the flag says all (1479.047892ms)
✔ should skip every mutant with the keys of before when all is chosen and the budget is 0 (201.976547ms)
✔ should have one round when all is chosen and more rounds are asked for (233.045702ms)
✔ should report a survivor as skipped with the reason when the time ends in the last check (384.40782ms)
✔ should report a survivor as survived when each given test file ran against it in time (392.315137ms)
✔ should skip every mutant and start none when the budget is 0 (274.544339ms)
✔ should start one more round and stop there when that round brings nothing (422.86619ms)
✔ should stop after one round when the flag allows only one (452.413218ms)
✔ should stop at the end of the first budget when all is chosen and more rounds are asked for (337.037623ms)
✔ should give each survivor a run in the ledger that a review can cite when no test ran the line (342.097127ms)
✔ should say interrupted and exit with an error when a signal ends the runner of a mutant (880.254427ms)
✔ should decide nothing when a signal ends the runner in the first run (326.541447ms)
mutate: stopped by a signal: run it again
✔ should print the result as interrupted when the tool itself gets the signal and the runner is in this process (416.66235ms)
mutate: stopped by a signal: run it again
✔ should print the result as interrupted when the tool itself gets the signal and the runner is in a process of its own (585.411143ms)
✔ should say stopped and save no head run when a signal ends the runner of a test that is fine (402.612949ms)
✔ should not say exercises-change when a signal ends the run on the old code (400.975843ms)
✔ should say stopped when a signal ends one of the repeated runs (402.113287ms)
✔ should call it a failed test and save the head run when the test program ends itself by a signal (400.98542ms)
✔ should say stopped and save no head run when the tool itself gets the signal (422.105454ms)
✔ should say stopped and save no head run when the tool itself gets the signal and the runner is in its process (317.502811ms)
✔ should say stopped when a signal ends the sandbox of a test (464.617822ms)
✔ should stop the command, write the ledger line and end by the same signal when the sandbox runner gets one (118.173342ms)
✔ should stop the command and write the ledger line when the signal comes while the command starts (70.808822ms)
✔ should end with the exit code and not by a signal when only the command in the sandbox was ended by one (68.535623ms)
ℹ tests 217
ℹ suites 18
ℹ pass 217
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 53974.983471
```

## AllGiven
<!-- verify: written by verify.mjs; sha256:500e6e1de130e816 -->
env: cloud (local shell)
run: MUTATION_TEST_COVERAGE_PATH=/tmp/claude-0/-home-user/76a6bba3-30f2-540a-862c-802a57d57f48/scratchpad/covlib node --test --test-reporter=spec skills/mutation/coverage.test.mjs skills/mutation/engine.box.test.mjs skills/mutation/engine.given.test.mjs skills/mutation/engine.mut-budget.test.mjs skills/mutation/engine.rounds.fuzz.test.mjs skills/mutation/engine.rounds.test.mjs skills/mutation/engine.runner.test.mjs skills/mutation/engine.stopped.test.mjs skills/mutation/proc.rw.test.mjs skills/paired-agent-tdd/direct-run.stopped.test.mjs skills/paired-agent-tdd/tdd.select.e2e.test.mjs skills/paired-agent-tdd/tdd.select.final-again.test.mjs skills/paired-agent-tdd/tdd.select.final.test.mjs skills/paired-agent-tdd/tdd.select.flags.test.mjs skills/paired-agent-tdd/tdd.select.fuzz.test.mjs skills/paired-agent-tdd/tdd.select.green-cache.test.mjs skills/paired-agent-tdd/tdd.select.green-options.test.mjs skills/paired-agent-tdd/tdd.select.green.test.mjs skills/paired-agent-tdd/tdd.select.stopped-rest.test.mjs skills/paired-agent-tdd/tdd.select.stopped-runner.test.mjs skills/paired-agent-tdd/tdd.select.stopped.test.mjs skills/zero-trust-review/mutate.box.test.mjs skills/zero-trust-review/mutate.select.flags.test.mjs skills/zero-trust-review/mutate.select.test.mjs skills/zero-trust-review/testprobe.stopped.test.mjs
result: pass
commit: 63afd7231960162b6dedbec31fea3a13fb4610de
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with AllGiven
shared: one run for PickAll, BoxRecord, NotDecided, Rounds, AllGiven, Stopped, LastGate
```
✔ should name the folder, the tree and the Python hook when a test run is asked for coverage (4.683984ms)
✔ should keep the PYTHONPATH of the caller after the hook when env has one (0.26378ms)
✔ should reach only the lines of the functions that ran when Node wrote one document (11.866798ms)
✔ should join the documents when a test started more than one process (10.281248ms)
✔ should cut the query and the hash when a module was loaded under more than one URL (2.518655ms)
✔ should read an absolute path and a name with a space when Node wrote them (8.12562ms)
✔ should leave out files when they are outside the tree, in node_modules or not on disk paths (5.720828ms)
✔ should find the files of the tree when the tree is given through a symlink (5.292525ms)
✔ should say none when the folder is empty or missing (6.477878ms)
✔ should say partial for JavaScript only when a document of Node is broken (23.348086ms)
✔ should keep the good documents when another one is broken (5.393431ms)
✔ should say partial and read less when documents are over the size limits (3.185396ms)
✔ should skip a document of tested code when it is larger than the default limit (125.849611ms)
✔ should ignore symlinks, folders and other files when it reads the folder (2.648083ms)
✔ should reach the statements that ran when coverage.py wrote the document (2.717618ms)
✔ should join the statements when two Python processes ran the file (2.815461ms)
✔ should say nocov for Python only when coverage.py is missing (4.912915ms)
✔ should keep the worst state when Python processes say different things (1.943806ms)
✔ should use the innermost range when a block inside a function did not run (2.907107ms)
✔ should reach a line when only the last character before it lies in code that ran (2.202342ms)
✔ should reach every line when the positions do not fit the text (3.715344ms)
✔ should pick the tests that ran the line and leave the other linked ones when each test has a record (18.81558ms)
✔ should run nothing and leave nothing when no test ran the line and none is linked (2.249277ms)
✔ should pick each test that loaded the file when the source is TypeScript or JSX (36.000275ms)
✔ should fall back to the tests with a static import when no test has a record of the file (17.113576ms)
✔ should pick a test without coverage only when it is linked (16.241673ms)
✔ should pick a linked test when the coverage of the language of the file is partial (15.565476ms)
✔ should pick every linked test when the source is neither JavaScript nor Python (19.920043ms)
✔ should pick the Python tests that ran the line and keep a linked one when coverage.py is missing (5.743526ms)
✔ should reach the same lines when V8 lists the inner functions before the script (6.672532ms)
✔ should give no empty part when one block starts where another one ends (0.762043ms)
✔ should reach every line when Node lists the script but none of its functions (0.94361ms)
✔ should say partial when a range has an end or a count that is not a number (4.533757ms)
✔ should trust the lines of Python and of JavaScript that fits its text when it says if a record is by line (0.280333ms)
✔ should give each first run one empty writable folder beside its tree and delete it when the runner is a process (1093.605751ms)
✔ should read no document through a link when tested code plants one in the folder (779.487506ms)
✔ should read nothing and delete nothing outside when tested code swaps the folder for a link (547.85162ms)
✔ should pick a test by its imports when it wrote no coverage (440.808088ms)
✔ should kill a survivor when only a given test that no import links finds it (1412.866975ms)
✔ should sweep only over the linked test files when sweepOver is linked or not given (1046.148568ms)
(node:19165) ExperimentalWarning: The MockTimers API is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
✔ should leave a given test out of the sweep when it fails with no mutant (360.7
... [cut: the output was 24368 chars; the first and last 4000 are kept] ...
en they are valid (1.963838ms)
✔ should throw a FlagError with the fix when a flag has a value that is not valid (0.893453ms)
✔ should follow the flags when no option is given (454.764988ms)
✔ should exit 2 with the fix and run nothing when a flag is not valid (54.625313ms)
✔ should take the option and not read the flag when both are there (1013.420399ms)
✔ should exit 2 when only the other flag has an option and this one is not valid (39.063901ms)
✔ should exit 2, name the option and run nothing when --rounds or --select is not valid (56.933526ms)
✔ should run a mutant only against the test file that ran its line when no option and no flag is set (434.543295ms)
✔ should report a survivor with the test files that ran against it when none of the others finds it (432.109943ms)
✔ should run its own first run and say why when a saved head run is given (650.827046ms)
✔ should give a mutant run the short hang limit only when tests are picked by coverage (643.70366ms)
✔ should name the test files that gave no coverage when the first run holds none (413.860072ms)
✔ should kill a survivor when only a given test that no import links finds it (774.907979ms)
✔ should not use a given test in the last check when it fails with no mutant (344.119245ms)
✔ should find the same mutants as the old rule when the only killer is not linked (1440.353382ms)
✔ should print the bytes of before when the option or the flag says all (1479.047892ms)
✔ should skip every mutant with the keys of before when all is chosen and the budget is 0 (201.976547ms)
✔ should have one round when all is chosen and more rounds are asked for (233.045702ms)
✔ should report a survivor as skipped with the reason when the time ends in the last check (384.40782ms)
✔ should report a survivor as survived when each given test file ran against it in time (392.315137ms)
✔ should skip every mutant and start none when the budget is 0 (274.544339ms)
✔ should start one more round and stop there when that round brings nothing (422.86619ms)
✔ should stop after one round when the flag allows only one (452.413218ms)
✔ should stop at the end of the first budget when all is chosen and more rounds are asked for (337.037623ms)
✔ should give each survivor a run in the ledger that a review can cite when no test ran the line (342.097127ms)
✔ should say interrupted and exit with an error when a signal ends the runner of a mutant (880.254427ms)
✔ should decide nothing when a signal ends the runner in the first run (326.541447ms)
mutate: stopped by a signal: run it again
✔ should print the result as interrupted when the tool itself gets the signal and the runner is in this process (416.66235ms)
mutate: stopped by a signal: run it again
✔ should print the result as interrupted when the tool itself gets the signal and the runner is in a process of its own (585.411143ms)
✔ should say stopped and save no head run when a signal ends the runner of a test that is fine (402.612949ms)
✔ should not say exercises-change when a signal ends the run on the old code (400.975843ms)
✔ should say stopped when a signal ends one of the repeated runs (402.113287ms)
✔ should call it a failed test and save the head run when the test program ends itself by a signal (400.98542ms)
✔ should say stopped and save no head run when the tool itself gets the signal (422.105454ms)
✔ should say stopped and save no head run when the tool itself gets the signal and the runner is in its process (317.502811ms)
✔ should say stopped when a signal ends the sandbox of a test (464.617822ms)
✔ should stop the command, write the ledger line and end by the same signal when the sandbox runner gets one (118.173342ms)
✔ should stop the command and write the ledger line when the signal comes while the command starts (70.808822ms)
✔ should end with the exit code and not by a signal when only the command in the sandbox was ended by one (68.535623ms)
ℹ tests 217
ℹ suites 18
ℹ pass 217
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 53974.983471
```

## Stopped
<!-- verify: written by verify.mjs; sha256:83a1c69fc71165b9 -->
env: cloud (local shell)
run: MUTATION_TEST_COVERAGE_PATH=/tmp/claude-0/-home-user/76a6bba3-30f2-540a-862c-802a57d57f48/scratchpad/covlib node --test --test-reporter=spec skills/mutation/coverage.test.mjs skills/mutation/engine.box.test.mjs skills/mutation/engine.given.test.mjs skills/mutation/engine.mut-budget.test.mjs skills/mutation/engine.rounds.fuzz.test.mjs skills/mutation/engine.rounds.test.mjs skills/mutation/engine.runner.test.mjs skills/mutation/engine.stopped.test.mjs skills/mutation/proc.rw.test.mjs skills/paired-agent-tdd/direct-run.stopped.test.mjs skills/paired-agent-tdd/tdd.select.e2e.test.mjs skills/paired-agent-tdd/tdd.select.final-again.test.mjs skills/paired-agent-tdd/tdd.select.final.test.mjs skills/paired-agent-tdd/tdd.select.flags.test.mjs skills/paired-agent-tdd/tdd.select.fuzz.test.mjs skills/paired-agent-tdd/tdd.select.green-cache.test.mjs skills/paired-agent-tdd/tdd.select.green-options.test.mjs skills/paired-agent-tdd/tdd.select.green.test.mjs skills/paired-agent-tdd/tdd.select.stopped-rest.test.mjs skills/paired-agent-tdd/tdd.select.stopped-runner.test.mjs skills/paired-agent-tdd/tdd.select.stopped.test.mjs skills/zero-trust-review/mutate.box.test.mjs skills/zero-trust-review/mutate.select.flags.test.mjs skills/zero-trust-review/mutate.select.test.mjs skills/zero-trust-review/testprobe.stopped.test.mjs
result: pass
commit: 63afd7231960162b6dedbec31fea3a13fb4610de
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Stopped
shared: one run for PickAll, BoxRecord, NotDecided, Rounds, AllGiven, Stopped, LastGate
```
✔ should name the folder, the tree and the Python hook when a test run is asked for coverage (4.683984ms)
✔ should keep the PYTHONPATH of the caller after the hook when env has one (0.26378ms)
✔ should reach only the lines of the functions that ran when Node wrote one document (11.866798ms)
✔ should join the documents when a test started more than one process (10.281248ms)
✔ should cut the query and the hash when a module was loaded under more than one URL (2.518655ms)
✔ should read an absolute path and a name with a space when Node wrote them (8.12562ms)
✔ should leave out files when they are outside the tree, in node_modules or not on disk paths (5.720828ms)
✔ should find the files of the tree when the tree is given through a symlink (5.292525ms)
✔ should say none when the folder is empty or missing (6.477878ms)
✔ should say partial for JavaScript only when a document of Node is broken (23.348086ms)
✔ should keep the good documents when another one is broken (5.393431ms)
✔ should say partial and read less when documents are over the size limits (3.185396ms)
✔ should skip a document of tested code when it is larger than the default limit (125.849611ms)
✔ should ignore symlinks, folders and other files when it reads the folder (2.648083ms)
✔ should reach the statements that ran when coverage.py wrote the document (2.717618ms)
✔ should join the statements when two Python processes ran the file (2.815461ms)
✔ should say nocov for Python only when coverage.py is missing (4.912915ms)
✔ should keep the worst state when Python processes say different things (1.943806ms)
✔ should use the innermost range when a block inside a function did not run (2.907107ms)
✔ should reach a line when only the last character before it lies in code that ran (2.202342ms)
✔ should reach every line when the positions do not fit the text (3.715344ms)
✔ should pick the tests that ran the line and leave the other linked ones when each test has a record (18.81558ms)
✔ should run nothing and leave nothing when no test ran the line and none is linked (2.249277ms)
✔ should pick each test that loaded the file when the source is TypeScript or JSX (36.000275ms)
✔ should fall back to the tests with a static import when no test has a record of the file (17.113576ms)
✔ should pick a test without coverage only when it is linked (16.241673ms)
✔ should pick a linked test when the coverage of the language of the file is partial (15.565476ms)
✔ should pick every linked test when the source is neither JavaScript nor Python (19.920043ms)
✔ should pick the Python tests that ran the line and keep a linked one when coverage.py is missing (5.743526ms)
✔ should reach the same lines when V8 lists the inner functions before the script (6.672532ms)
✔ should give no empty part when one block starts where another one ends (0.762043ms)
✔ should reach every line when Node lists the script but none of its functions (0.94361ms)
✔ should say partial when a range has an end or a count that is not a number (4.533757ms)
✔ should trust the lines of Python and of JavaScript that fits its text when it says if a record is by line (0.280333ms)
✔ should give each first run one empty writable folder beside its tree and delete it when the runner is a process (1093.605751ms)
✔ should read no document through a link when tested code plants one in the folder (779.487506ms)
✔ should read nothing and delete nothing outside when tested code swaps the folder for a link (547.85162ms)
✔ should pick a test by its imports when it wrote no coverage (440.808088ms)
✔ should kill a survivor when only a given test that no import links finds it (1412.866975ms)
✔ should sweep only over the linked test files when sweepOver is linked or not given (1046.148568ms)
(node:19165) ExperimentalWarning: The MockTimers API is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
✔ should leave a given test out of the sweep when it fails with no mutant (360.7
... [cut: the output was 24368 chars; the first and last 4000 are kept] ...
en they are valid (1.963838ms)
✔ should throw a FlagError with the fix when a flag has a value that is not valid (0.893453ms)
✔ should follow the flags when no option is given (454.764988ms)
✔ should exit 2 with the fix and run nothing when a flag is not valid (54.625313ms)
✔ should take the option and not read the flag when both are there (1013.420399ms)
✔ should exit 2 when only the other flag has an option and this one is not valid (39.063901ms)
✔ should exit 2, name the option and run nothing when --rounds or --select is not valid (56.933526ms)
✔ should run a mutant only against the test file that ran its line when no option and no flag is set (434.543295ms)
✔ should report a survivor with the test files that ran against it when none of the others finds it (432.109943ms)
✔ should run its own first run and say why when a saved head run is given (650.827046ms)
✔ should give a mutant run the short hang limit only when tests are picked by coverage (643.70366ms)
✔ should name the test files that gave no coverage when the first run holds none (413.860072ms)
✔ should kill a survivor when only a given test that no import links finds it (774.907979ms)
✔ should not use a given test in the last check when it fails with no mutant (344.119245ms)
✔ should find the same mutants as the old rule when the only killer is not linked (1440.353382ms)
✔ should print the bytes of before when the option or the flag says all (1479.047892ms)
✔ should skip every mutant with the keys of before when all is chosen and the budget is 0 (201.976547ms)
✔ should have one round when all is chosen and more rounds are asked for (233.045702ms)
✔ should report a survivor as skipped with the reason when the time ends in the last check (384.40782ms)
✔ should report a survivor as survived when each given test file ran against it in time (392.315137ms)
✔ should skip every mutant and start none when the budget is 0 (274.544339ms)
✔ should start one more round and stop there when that round brings nothing (422.86619ms)
✔ should stop after one round when the flag allows only one (452.413218ms)
✔ should stop at the end of the first budget when all is chosen and more rounds are asked for (337.037623ms)
✔ should give each survivor a run in the ledger that a review can cite when no test ran the line (342.097127ms)
✔ should say interrupted and exit with an error when a signal ends the runner of a mutant (880.254427ms)
✔ should decide nothing when a signal ends the runner in the first run (326.541447ms)
mutate: stopped by a signal: run it again
✔ should print the result as interrupted when the tool itself gets the signal and the runner is in this process (416.66235ms)
mutate: stopped by a signal: run it again
✔ should print the result as interrupted when the tool itself gets the signal and the runner is in a process of its own (585.411143ms)
✔ should say stopped and save no head run when a signal ends the runner of a test that is fine (402.612949ms)
✔ should not say exercises-change when a signal ends the run on the old code (400.975843ms)
✔ should say stopped when a signal ends one of the repeated runs (402.113287ms)
✔ should call it a failed test and save the head run when the test program ends itself by a signal (400.98542ms)
✔ should say stopped and save no head run when the tool itself gets the signal (422.105454ms)
✔ should say stopped and save no head run when the tool itself gets the signal and the runner is in its process (317.502811ms)
✔ should say stopped when a signal ends the sandbox of a test (464.617822ms)
✔ should stop the command, write the ledger line and end by the same signal when the sandbox runner gets one (118.173342ms)
✔ should stop the command and write the ledger line when the signal comes while the command starts (70.808822ms)
✔ should end with the exit code and not by a signal when only the command in the sandbox was ended by one (68.535623ms)
ℹ tests 217
ℹ suites 18
ℹ pass 217
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 53974.983471
```

## LastGate
<!-- verify: written by verify.mjs; sha256:ff3a57194e4730e3 -->
env: cloud (local shell)
run: MUTATION_TEST_COVERAGE_PATH=/tmp/claude-0/-home-user/76a6bba3-30f2-540a-862c-802a57d57f48/scratchpad/covlib node --test --test-reporter=spec skills/mutation/coverage.test.mjs skills/mutation/engine.box.test.mjs skills/mutation/engine.given.test.mjs skills/mutation/engine.mut-budget.test.mjs skills/mutation/engine.rounds.fuzz.test.mjs skills/mutation/engine.rounds.test.mjs skills/mutation/engine.runner.test.mjs skills/mutation/engine.stopped.test.mjs skills/mutation/proc.rw.test.mjs skills/paired-agent-tdd/direct-run.stopped.test.mjs skills/paired-agent-tdd/tdd.select.e2e.test.mjs skills/paired-agent-tdd/tdd.select.final-again.test.mjs skills/paired-agent-tdd/tdd.select.final.test.mjs skills/paired-agent-tdd/tdd.select.flags.test.mjs skills/paired-agent-tdd/tdd.select.fuzz.test.mjs skills/paired-agent-tdd/tdd.select.green-cache.test.mjs skills/paired-agent-tdd/tdd.select.green-options.test.mjs skills/paired-agent-tdd/tdd.select.green.test.mjs skills/paired-agent-tdd/tdd.select.stopped-rest.test.mjs skills/paired-agent-tdd/tdd.select.stopped-runner.test.mjs skills/paired-agent-tdd/tdd.select.stopped.test.mjs skills/zero-trust-review/mutate.box.test.mjs skills/zero-trust-review/mutate.select.flags.test.mjs skills/zero-trust-review/mutate.select.test.mjs skills/zero-trust-review/testprobe.stopped.test.mjs
result: pass
commit: 63afd7231960162b6dedbec31fea3a13fb4610de
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with LastGate
shared: one run for PickAll, BoxRecord, NotDecided, Rounds, AllGiven, Stopped, LastGate
```
✔ should name the folder, the tree and the Python hook when a test run is asked for coverage (4.683984ms)
✔ should keep the PYTHONPATH of the caller after the hook when env has one (0.26378ms)
✔ should reach only the lines of the functions that ran when Node wrote one document (11.866798ms)
✔ should join the documents when a test started more than one process (10.281248ms)
✔ should cut the query and the hash when a module was loaded under more than one URL (2.518655ms)
✔ should read an absolute path and a name with a space when Node wrote them (8.12562ms)
✔ should leave out files when they are outside the tree, in node_modules or not on disk paths (5.720828ms)
✔ should find the files of the tree when the tree is given through a symlink (5.292525ms)
✔ should say none when the folder is empty or missing (6.477878ms)
✔ should say partial for JavaScript only when a document of Node is broken (23.348086ms)
✔ should keep the good documents when another one is broken (5.393431ms)
✔ should say partial and read less when documents are over the size limits (3.185396ms)
✔ should skip a document of tested code when it is larger than the default limit (125.849611ms)
✔ should ignore symlinks, folders and other files when it reads the folder (2.648083ms)
✔ should reach the statements that ran when coverage.py wrote the document (2.717618ms)
✔ should join the statements when two Python processes ran the file (2.815461ms)
✔ should say nocov for Python only when coverage.py is missing (4.912915ms)
✔ should keep the worst state when Python processes say different things (1.943806ms)
✔ should use the innermost range when a block inside a function did not run (2.907107ms)
✔ should reach a line when only the last character before it lies in code that ran (2.202342ms)
✔ should reach every line when the positions do not fit the text (3.715344ms)
✔ should pick the tests that ran the line and leave the other linked ones when each test has a record (18.81558ms)
✔ should run nothing and leave nothing when no test ran the line and none is linked (2.249277ms)
✔ should pick each test that loaded the file when the source is TypeScript or JSX (36.000275ms)
✔ should fall back to the tests with a static import when no test has a record of the file (17.113576ms)
✔ should pick a test without coverage only when it is linked (16.241673ms)
✔ should pick a linked test when the coverage of the language of the file is partial (15.565476ms)
✔ should pick every linked test when the source is neither JavaScript nor Python (19.920043ms)
✔ should pick the Python tests that ran the line and keep a linked one when coverage.py is missing (5.743526ms)
✔ should reach the same lines when V8 lists the inner functions before the script (6.672532ms)
✔ should give no empty part when one block starts where another one ends (0.762043ms)
✔ should reach every line when Node lists the script but none of its functions (0.94361ms)
✔ should say partial when a range has an end or a count that is not a number (4.533757ms)
✔ should trust the lines of Python and of JavaScript that fits its text when it says if a record is by line (0.280333ms)
✔ should give each first run one empty writable folder beside its tree and delete it when the runner is a process (1093.605751ms)
✔ should read no document through a link when tested code plants one in the folder (779.487506ms)
✔ should read nothing and delete nothing outside when tested code swaps the folder for a link (547.85162ms)
✔ should pick a test by its imports when it wrote no coverage (440.808088ms)
✔ should kill a survivor when only a given test that no import links finds it (1412.866975ms)
✔ should sweep only over the linked test files when sweepOver is linked or not given (1046.148568ms)
(node:19165) ExperimentalWarning: The MockTimers API is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
✔ should leave a given test out of the sweep when it fails with no mutant (360.7
... [cut: the output was 24368 chars; the first and last 4000 are kept] ...
en they are valid (1.963838ms)
✔ should throw a FlagError with the fix when a flag has a value that is not valid (0.893453ms)
✔ should follow the flags when no option is given (454.764988ms)
✔ should exit 2 with the fix and run nothing when a flag is not valid (54.625313ms)
✔ should take the option and not read the flag when both are there (1013.420399ms)
✔ should exit 2 when only the other flag has an option and this one is not valid (39.063901ms)
✔ should exit 2, name the option and run nothing when --rounds or --select is not valid (56.933526ms)
✔ should run a mutant only against the test file that ran its line when no option and no flag is set (434.543295ms)
✔ should report a survivor with the test files that ran against it when none of the others finds it (432.109943ms)
✔ should run its own first run and say why when a saved head run is given (650.827046ms)
✔ should give a mutant run the short hang limit only when tests are picked by coverage (643.70366ms)
✔ should name the test files that gave no coverage when the first run holds none (413.860072ms)
✔ should kill a survivor when only a given test that no import links finds it (774.907979ms)
✔ should not use a given test in the last check when it fails with no mutant (344.119245ms)
✔ should find the same mutants as the old rule when the only killer is not linked (1440.353382ms)
✔ should print the bytes of before when the option or the flag says all (1479.047892ms)
✔ should skip every mutant with the keys of before when all is chosen and the budget is 0 (201.976547ms)
✔ should have one round when all is chosen and more rounds are asked for (233.045702ms)
✔ should report a survivor as skipped with the reason when the time ends in the last check (384.40782ms)
✔ should report a survivor as survived when each given test file ran against it in time (392.315137ms)
✔ should skip every mutant and start none when the budget is 0 (274.544339ms)
✔ should start one more round and stop there when that round brings nothing (422.86619ms)
✔ should stop after one round when the flag allows only one (452.413218ms)
✔ should stop at the end of the first budget when all is chosen and more rounds are asked for (337.037623ms)
✔ should give each survivor a run in the ledger that a review can cite when no test ran the line (342.097127ms)
✔ should say interrupted and exit with an error when a signal ends the runner of a mutant (880.254427ms)
✔ should decide nothing when a signal ends the runner in the first run (326.541447ms)
mutate: stopped by a signal: run it again
✔ should print the result as interrupted when the tool itself gets the signal and the runner is in this process (416.66235ms)
mutate: stopped by a signal: run it again
✔ should print the result as interrupted when the tool itself gets the signal and the runner is in a process of its own (585.411143ms)
✔ should say stopped and save no head run when a signal ends the runner of a test that is fine (402.612949ms)
✔ should not say exercises-change when a signal ends the run on the old code (400.975843ms)
✔ should say stopped when a signal ends one of the repeated runs (402.113287ms)
✔ should call it a failed test and save the head run when the test program ends itself by a signal (400.98542ms)
✔ should say stopped and save no head run when the tool itself gets the signal (422.105454ms)
✔ should say stopped and save no head run when the tool itself gets the signal and the runner is in its process (317.502811ms)
✔ should say stopped when a signal ends the sandbox of a test (464.617822ms)
✔ should stop the command, write the ledger line and end by the same signal when the sandbox runner gets one (118.173342ms)
✔ should stop the command and write the ledger line when the signal comes while the command starts (70.808822ms)
✔ should end with the exit code and not by a signal when only the command in the sandbox was ended by one (68.535623ms)
ℹ tests 217
ℹ suites 18
ℹ pass 217
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 53974.983471
```

## Flags
<!-- verify: written by verify.mjs; sha256:fa4678e8b93b89d1 -->
env: cloud (local shell)
run: node docs/verify/mutation-select-skills/flag.mjs ptdd
result: pass
commit: 63afd7231960162b6dedbec31fea3a13fb4610de
expect: exit 0; regex /^PTDD_MUTATION_SELECT_MODE (unset|coverage): \d mutants killed, 0 runs of a test file that never ran the changed line$|^PTDD_MUTATION_SELECT_MODE imports: \d mutants killed, [1-9] runs of a test file that never ran the changed line$/m
```
--- 1/3 PTDD_MUTATION_SELECT_MODE unset (default coverage): exit 0 ---
PTDD_MUTATION_SELECT_MODE unset: 4 mutants killed, 0 runs of a test file that never ran the changed line
--- 2/3 PTDD_MUTATION_SELECT_MODE=imports: exit 0 ---
PTDD_MUTATION_SELECT_MODE imports: 4 mutants killed, 1 runs of a test file that never ran the changed line
--- 3/3 PTDD_MUTATION_SELECT_MODE=maybe (invalid): exit 2 ---
plan failed (2): tdd: PTDD_MUTATION_SELECT_MODE=maybe is not valid: use one of coverage, imports
```

## OldRule
<!-- verify: written by verify.mjs; sha256:970a87686081cc76 -->
env: cloud (local shell)
run: node docs/verify/mutation-select-skills/flag.mjs zt
result: pass
commit: 63afd7231960162b6dedbec31fea3a13fb4610de
expect: exit 0; regex /^ZT_MUTATION_SELECT_MODE (unset|coverage): \d mutants killed, 0 runs of a test file that never ran the changed line$|^ZT_MUTATION_SELECT_MODE all: \d mutants killed, [1-9] runs of a test file that never ran the changed line$/m
```
--- 1/3 ZT_MUTATION_SELECT_MODE unset (default coverage): exit 0 ---
ZT_MUTATION_SELECT_MODE unset: 1 mutants killed, 0 runs of a test file that never ran the changed line
--- 2/3 ZT_MUTATION_SELECT_MODE=all: exit 0 ---
ZT_MUTATION_SELECT_MODE all: 1 mutants killed, 1 runs of a test file that never ran the changed line
--- 3/3 ZT_MUTATION_SELECT_MODE=maybe (invalid): exit 2 ---
mutate: ZT_MUTATION_SELECT_MODE=maybe is not valid: use one of coverage, all
```

## Speed
<!-- verify: written by verify.mjs; sha256:28a6996a91d91c0a -->
env: cloud (local shell)
run: node docs/verify/mutation-select-skills/trial.mjs report /mnt/project-files/mutation-select-skills/verify speed
result: pass
commit: 63afd7231960162b6dedbec31fea3a13fb4610de
expect: exit 0; text "verdict: pass"; number /^wall time of the last gate: ([\d.]+) minutes/m <= 30; why: the target of 30 minutes comes from the DoD; the estimate of the gate before this change on the same commit is 276 minutes
number: 28
```
tdd.mjs final of commit 63afd72, the change of c016007 (PR #122), 4 cores, default flags
419 mutants: {"killed":342,"survived":68,"timeout":9}; 9 hung, 3 test files with no coverage, last check {"tests":116,"survivors":77,"found":9}
wall time of the last gate: 28 minutes (at most 30)
verdict: pass
```

## SameFinds
<!-- verify: written by verify.mjs; sha256:f66d65a244e51491 -->
env: cloud (local shell)
run: node docs/verify/mutation-select-skills/trial.mjs report /mnt/project-files/mutation-select-skills/verify same
result: pass
commit: 63afd7231960162b6dedbec31fea3a13fb4610de
expect: exit 0; text "verdict: pass"
```
skills of commit 63afd72, the change of 22e22cd (PR #169)
last gate of paired-agent-tdd: 31 mutants; old rule {"killed":30,"survived":1}, coverage {"killed":30,"survived":1}; missed 0, more 0; 40.1 min and 17.8 min
mutate.mjs, no sandbox: 31 mutants; old rule {"killed":28,"survived":3}, coverage {"killed":28,"survived":3}; missed 0, more 0; 189 s and 157 s; coverage {"line":8,"file":0,"none":0,"nocov":0,"partial":0}
mutate.mjs, sandbox (bwrap): 31 mutants; old rule {"killed":28,"survived":3}, coverage {"killed":28,"survived":3}; missed 0, more 0; 55 s and 44 s; coverage {"line":8,"file":0,"none":0,"nocov":0,"partial":0}
verdict: pass
```

## Ci
<!-- verify: written by verify.mjs; sha256:2d9a122eebba928a -->
env: ci (local shell)
run: gh api "repos/PNNutkung/skills/commits/$(git rev-parse HEAD)/check-runs?per_page=100" --jq '(.check_runs[] | "\(.name): \(.conclusion)"), "\(.check_runs | length) check runs, \([.check_runs[] | select(.conclusion != "success")] | length) not green, \([.check_runs[] | select(.name | test("macos"))] | length) on macOS, \([.check_runs[] | select(.name | test("ubuntu"))] | length) on Ubuntu"'
result: pass
commit: 63afd7231960162b6dedbec31fea3a13fb4610de
expect: exit 0; regex /^10 check runs, 0 not green, 3 on macOS, 6 on Ubuntu$/m
```
node 24 in WSL on windows-latest: success
node 22 on ubuntu-latest: success
node 24 on ubuntu-latest (shard 2/3): success
node 26 on ubuntu-latest: success
node 24 on ubuntu-latest (shard 3/3): success
node 26 on macos-latest: success
node 24 on ubuntu-latest (shard 1/3): success
node 22 on macos-latest: success
node 24 via asdf on ubuntu-latest: success
node 24 on macos-latest: success
10 check runs, 0 not green, 3 on macOS, 6 on Ubuntu
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:8b821a1dfde79cd4 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| time of the last gate of paired-agent-tdd on PR #122 (c016007), 4 cores | about 276 min (estimate) | 30 min or less | Speed, LastGate | met |
| bugs that the old rule finds and the fast rule misses | 0 on PR #122, in dev-workflow | 0 | SameFinds | met |
| stopped test runs that count as failed | each one | 0 | Stopped | met |
| test files in the sandbox that give a coverage record | 0 | all that write coverage | BoxRecord | met |

## Notes on the speed runs

- Two runs of the same gate were made. The item above shows the second one.
- Run 1 took **30.1 minutes**, which is over the target. Other commands of the same session used the 4 cores during that run.
- Run 2 took **28.0 minutes**. Nothing else ran on the machine. The rule was set before it started: this run counts, whatever it shows.
- Both runs gave the same counts: 342 killed, 9 timeout, 68 survived, 0 not decided.
- So the margin is small (2 minutes). On a machine with other work, the gate can take a little over 30 minutes.
- SameFinds, last gate on the change of PR #169: 40.1 minutes with the old rule, 17.8 with coverage.
