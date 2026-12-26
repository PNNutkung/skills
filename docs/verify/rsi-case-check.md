# Verify: rsi-case-check (ADR 0045)

## BareRun
<!-- verify: written by verify.mjs; sha256:214b3e4266278242 -->
env: cloud (local shell)
run: node tools/exam/exam.mjs bare-check && node -e 'const b = JSON.parse(require("fs").readFileSync("tools/exam/bare.json")), h = Object.values(b.hidden), p = Object.values(b.practice), n = (l, k) => l.reduce((s, x) => s + x[k], 0); console.log(p.length + " practice cases with 3 runs: " + p.every(x => x.runs === 3) + ", weak " + p.filter(x => x.passed > 1).length + "; " + n(h, "cases") + " hidden cases, weak " + n(h, "weak"))'
result: pass
commit: 5ad67cd764553386a616354b6f5adc0973f94da3
expect: exit 0; text "50 practice cases with 3 runs: true, weak 0; 32 hidden cases, weak 0"
```
{"ok":true,"weak":[],"missing":[],"reason":null}
50 practice cases with 3 runs: true, weak 0; 32 hidden cases, weak 0
```

## Weak
<!-- verify: written by verify.mjs; sha256:828baabaae8cf9f7 -->
env: cloud (local shell)
run: node --test tools/exam/bare.test.mjs tools/exam/bare.e2e.test.mjs
result: pass
commit: 5ad67cd764553386a616354b6f5adc0973f94da3
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Weak
shared: one run for Weak, Broken, UsedOnly, Once, Hidden, Budget, RowStop
```
TAP version 13
# Subtest: exam.mjs bare
    # Subtest: should run every case with an empty plugin and write how many runs passed when no case was checked
    ok 1 - should run every case with an empty plugin and write how many runs passed when no case was checked
      ---
      duration_ms: 894.784228
      type: 'test'
      ...
    # Subtest: should name a weak practice case and exit with 1 when 2 of its 3 runs pass
    ok 2 - should name a weak practice case and exit with 1 when 2 of its 3 runs pass
      ---
      duration_ms: 391.394731
      type: 'test'
      ...
    # Subtest: should show only a number and keep the names in the hidden repo when a hidden case is weak
    ok 3 - should show only a number and keep the names in the hidden repo when a hidden case is weak
      ---
      duration_ms: 547.342329
      type: 'test'
      ...
    # Subtest: should give a weak case no second try and run it again only when its text changed
    ok 4 - should give a weak case no second try and run it again only when its text changed
      ---
      duration_ms: 950.800333
      type: 'test'
      ...
    # Subtest: should call the same text weak with no run when it is undone, renamed or was away
    ok 5 - should call the same text weak with no run when it is undone, renamed or was away
      ---
      duration_ms: 1083.174705
      type: 'test'
      ...
    # Subtest: should forget the result of a removed case when nothing is left to run
    ok 6 - should forget the result of a removed case when nothing is left to run
      ---
      duration_ms: 598.373652
      type: 'test'
      ...
    # Subtest: should run every case again when the exam has another model, and forget a removed case
    ok 7 - should run every case again when the exam has another model, and forget a removed case
      ---
      duration_ms: 859.13935
      type: 'test'
      ...
    # Subtest: should give a broken case no result and do only that case later when a run has an error
    ok 8 - should give a broken case no result and do only that case later when a run has an error
      ---
      duration_ms: 854.940332
      type: 'test'
      ...
    # Subtest: should exit with 3 and name both when one case is weak and another has no result
    ok 9 - should exit with 3 and name both when one case is weak and another has no result
      ---
      duration_ms: 366.601029
      type: 'test'
      ...
    # Subtest: should give a case no result when its runs have no verdict
    ok 10 - should give a case no result when its runs have no verdict
      ---
      duration_ms: 360.375778
      type: 'test'
      ...
    # Subtest: should count a run as failed when it is out of turns
    ok 11 - should count a run as failed when it is out of turns
      ---
      duration_ms: 431.431749
      type: 'test'
      ...
    # Subtest: should start no other skill when the usage limit is hit or the program gives no result
    ok 12 - should start no other skill when the usage limit is hit or the program gives no result
      ---
      duration_ms: 678.006977
      type: 'test'
      ...
    # Subtest: should keep the results it has and ask for the same command when the program stops before the end
    ok 13 - should keep the results it has and ask for the same command when the program stops before the end
      ---
      duration_ms: 433.294943
      type: 'test'
      ...
    # Subtest: should leave out the grader of the Skill tool and keep the others when it copies a case
    ok 14 - should leave out the grader of the Skill tool and keep the others when it copies a case
      ---
      duration_ms: 318.56487
      type: 'test'
      ...
    # Subtest: should call no model when a case asks only if the skill was used, or a case is not whole
    ok 15 - should call no model when a case asks only if the skill was used, or a case is not whole
      ---
      duration_ms: 511.318645
      type: 'test'
      ...
    # Subtest: should keep the results of the skills before it when th
... [cut: the output was 11373 chars; the first and last 4000 are kept] ...
  ---
      duration_ms: 2337.660341
      type: 'test'
      ...
    # Subtest: should ask for a new exam when a case was rewritten after the run
    ok 2 - should ask for a new exam when a case was rewritten after the run
      ---
      duration_ms: 1338.964636
      type: 'test'
      ...
    # Subtest: should look only at the skill of the run when it renews one row
    ok 3 - should look only at the skill of the run when it renews one row
      ---
      duration_ms: 1820.569756
      type: 'test'
      ...
    1..3
ok 3 - exam.mjs baseline with the check
  ---
  duration_ms: 2337.81773
  type: 'suite'
  ...
# Subtest: the check with no skill
    # Subtest: should call a case weak when more than half of its runs pass
    ok 1 - should call a case weak when more than half of its runs pass
      ---
      duration_ms: 1.717573
      type: 'test'
      ...
    # Subtest: should put each case in one list when some are good, weak or have no result
    ok 2 - should put each case in one list when some are good, weak or have no result
      ---
      duration_ms: 0.219069
      type: 'test'
      ...
    # Subtest: should open a case again when its files or the model changed, or its result has fewer runs
    ok 3 - should open a case again when its files or the model changed, or its result has fewer runs
      ---
      duration_ms: 0.162156
      type: 'test'
      ...
    # Subtest: should find no result when the name of a case is one that every object has
    ok 4 - should find no result when the name of a case is one that every object has
      ---
      duration_ms: 0.082184
      type: 'test'
      ...
    # Subtest: should drop the results of a removed or changed case when the results are kept
    ok 5 - should drop the results of a removed or changed case when the results are kept
      ---
      duration_ms: 0.166945
      type: 'test'
      ...
    # Subtest: should give only numbers when it sums up the hidden cases of a skill
    ok 6 - should give only numbers when it sums up the hidden cases of a skill
      ---
      duration_ms: 0.126473
      type: 'test'
      ...
    # Subtest: should give no line when a hidden case has no result or a skill has no hidden case
    ok 7 - should give no line when a hidden case has no result or a skill has no hidden case
      ---
      duration_ms: 0.131011
      type: 'test'
      ...
    # Subtest: should show a number and no name when a case is hidden
    ok 8 - should show a number and no name when a case is hidden
      ---
      duration_ms: 0.150448
      type: 'test'
      ...
    # Subtest: should count right when a skill has a name that every object has
    ok 9 - should count right when a skill has a name that every object has
      ---
      duration_ms: 0.13263
      type: 'test'
      ...
    # Subtest: should be empty only when there is no practice and no hidden case
    ok 10 - should be empty only when there is no practice and no hidden case
      ---
      duration_ms: 0.194057
      type: 'test'
      ...
    # Subtest: should know the grader of the Skill tool when its front matter names it
    ok 11 - should know the grader of the Skill tool when its front matter names it
      ---
      duration_ms: 0.239821
      type: 'test'
      ...
    # Subtest: should keep a grader when it is of another type, of another tool, or only its text has the words
    ok 12 - should keep a grader when it is of another type, of another tool, or only its text has the words
      ---
      duration_ms: 0.110401
      type: 'test'
      ...
    # Subtest: should lose no case and keep no old result when cases and results are random
    ok 13 - should lose no case and keep no old result when cases and results are random
      ---
      duration_ms: 2.803064
      type: 'test'
      ...
    1..13
ok 4 - the check with no skill
  ---
  duration_ms: 7.075585
  type: 'suite'
  ...
1..4
# tests 43
# suites 4
# pass 43
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 9648.768218
```

## Broken
<!-- verify: written by verify.mjs; sha256:9ef0562f4f23f415 -->
env: cloud (local shell)
run: node --test tools/exam/bare.test.mjs tools/exam/bare.e2e.test.mjs
result: pass
commit: 5ad67cd764553386a616354b6f5adc0973f94da3
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Broken
shared: one run for Weak, Broken, UsedOnly, Once, Hidden, Budget, RowStop
```
TAP version 13
# Subtest: exam.mjs bare
    # Subtest: should run every case with an empty plugin and write how many runs passed when no case was checked
    ok 1 - should run every case with an empty plugin and write how many runs passed when no case was checked
      ---
      duration_ms: 894.784228
      type: 'test'
      ...
    # Subtest: should name a weak practice case and exit with 1 when 2 of its 3 runs pass
    ok 2 - should name a weak practice case and exit with 1 when 2 of its 3 runs pass
      ---
      duration_ms: 391.394731
      type: 'test'
      ...
    # Subtest: should show only a number and keep the names in the hidden repo when a hidden case is weak
    ok 3 - should show only a number and keep the names in the hidden repo when a hidden case is weak
      ---
      duration_ms: 547.342329
      type: 'test'
      ...
    # Subtest: should give a weak case no second try and run it again only when its text changed
    ok 4 - should give a weak case no second try and run it again only when its text changed
      ---
      duration_ms: 950.800333
      type: 'test'
      ...
    # Subtest: should call the same text weak with no run when it is undone, renamed or was away
    ok 5 - should call the same text weak with no run when it is undone, renamed or was away
      ---
      duration_ms: 1083.174705
      type: 'test'
      ...
    # Subtest: should forget the result of a removed case when nothing is left to run
    ok 6 - should forget the result of a removed case when nothing is left to run
      ---
      duration_ms: 598.373652
      type: 'test'
      ...
    # Subtest: should run every case again when the exam has another model, and forget a removed case
    ok 7 - should run every case again when the exam has another model, and forget a removed case
      ---
      duration_ms: 859.13935
      type: 'test'
      ...
    # Subtest: should give a broken case no result and do only that case later when a run has an error
    ok 8 - should give a broken case no result and do only that case later when a run has an error
      ---
      duration_ms: 854.940332
      type: 'test'
      ...
    # Subtest: should exit with 3 and name both when one case is weak and another has no result
    ok 9 - should exit with 3 and name both when one case is weak and another has no result
      ---
      duration_ms: 366.601029
      type: 'test'
      ...
    # Subtest: should give a case no result when its runs have no verdict
    ok 10 - should give a case no result when its runs have no verdict
      ---
      duration_ms: 360.375778
      type: 'test'
      ...
    # Subtest: should count a run as failed when it is out of turns
    ok 11 - should count a run as failed when it is out of turns
      ---
      duration_ms: 431.431749
      type: 'test'
      ...
    # Subtest: should start no other skill when the usage limit is hit or the program gives no result
    ok 12 - should start no other skill when the usage limit is hit or the program gives no result
      ---
      duration_ms: 678.006977
      type: 'test'
      ...
    # Subtest: should keep the results it has and ask for the same command when the program stops before the end
    ok 13 - should keep the results it has and ask for the same command when the program stops before the end
      ---
      duration_ms: 433.294943
      type: 'test'
      ...
    # Subtest: should leave out the grader of the Skill tool and keep the others when it copies a case
    ok 14 - should leave out the grader of the Skill tool and keep the others when it copies a case
      ---
      duration_ms: 318.56487
      type: 'test'
      ...
    # Subtest: should call no model when a case asks only if the skill was used, or a case is not whole
    ok 15 - should call no model when a case asks only if the skill was used, or a case is not whole
      ---
      duration_ms: 511.318645
      type: 'test'
      ...
    # Subtest: should keep the results of the skills before it when th
... [cut: the output was 11373 chars; the first and last 4000 are kept] ...
  ---
      duration_ms: 2337.660341
      type: 'test'
      ...
    # Subtest: should ask for a new exam when a case was rewritten after the run
    ok 2 - should ask for a new exam when a case was rewritten after the run
      ---
      duration_ms: 1338.964636
      type: 'test'
      ...
    # Subtest: should look only at the skill of the run when it renews one row
    ok 3 - should look only at the skill of the run when it renews one row
      ---
      duration_ms: 1820.569756
      type: 'test'
      ...
    1..3
ok 3 - exam.mjs baseline with the check
  ---
  duration_ms: 2337.81773
  type: 'suite'
  ...
# Subtest: the check with no skill
    # Subtest: should call a case weak when more than half of its runs pass
    ok 1 - should call a case weak when more than half of its runs pass
      ---
      duration_ms: 1.717573
      type: 'test'
      ...
    # Subtest: should put each case in one list when some are good, weak or have no result
    ok 2 - should put each case in one list when some are good, weak or have no result
      ---
      duration_ms: 0.219069
      type: 'test'
      ...
    # Subtest: should open a case again when its files or the model changed, or its result has fewer runs
    ok 3 - should open a case again when its files or the model changed, or its result has fewer runs
      ---
      duration_ms: 0.162156
      type: 'test'
      ...
    # Subtest: should find no result when the name of a case is one that every object has
    ok 4 - should find no result when the name of a case is one that every object has
      ---
      duration_ms: 0.082184
      type: 'test'
      ...
    # Subtest: should drop the results of a removed or changed case when the results are kept
    ok 5 - should drop the results of a removed or changed case when the results are kept
      ---
      duration_ms: 0.166945
      type: 'test'
      ...
    # Subtest: should give only numbers when it sums up the hidden cases of a skill
    ok 6 - should give only numbers when it sums up the hidden cases of a skill
      ---
      duration_ms: 0.126473
      type: 'test'
      ...
    # Subtest: should give no line when a hidden case has no result or a skill has no hidden case
    ok 7 - should give no line when a hidden case has no result or a skill has no hidden case
      ---
      duration_ms: 0.131011
      type: 'test'
      ...
    # Subtest: should show a number and no name when a case is hidden
    ok 8 - should show a number and no name when a case is hidden
      ---
      duration_ms: 0.150448
      type: 'test'
      ...
    # Subtest: should count right when a skill has a name that every object has
    ok 9 - should count right when a skill has a name that every object has
      ---
      duration_ms: 0.13263
      type: 'test'
      ...
    # Subtest: should be empty only when there is no practice and no hidden case
    ok 10 - should be empty only when there is no practice and no hidden case
      ---
      duration_ms: 0.194057
      type: 'test'
      ...
    # Subtest: should know the grader of the Skill tool when its front matter names it
    ok 11 - should know the grader of the Skill tool when its front matter names it
      ---
      duration_ms: 0.239821
      type: 'test'
      ...
    # Subtest: should keep a grader when it is of another type, of another tool, or only its text has the words
    ok 12 - should keep a grader when it is of another type, of another tool, or only its text has the words
      ---
      duration_ms: 0.110401
      type: 'test'
      ...
    # Subtest: should lose no case and keep no old result when cases and results are random
    ok 13 - should lose no case and keep no old result when cases and results are random
      ---
      duration_ms: 2.803064
      type: 'test'
      ...
    1..13
ok 4 - the check with no skill
  ---
  duration_ms: 7.075585
  type: 'suite'
  ...
1..4
# tests 43
# suites 4
# pass 43
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 9648.768218
```

## UsedOnly
<!-- verify: written by verify.mjs; sha256:a3e6c9fc89da6cc0 -->
env: cloud (local shell)
run: node --test tools/exam/bare.test.mjs tools/exam/bare.e2e.test.mjs
result: pass
commit: 5ad67cd764553386a616354b6f5adc0973f94da3
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with UsedOnly
shared: one run for Weak, Broken, UsedOnly, Once, Hidden, Budget, RowStop
```
TAP version 13
# Subtest: exam.mjs bare
    # Subtest: should run every case with an empty plugin and write how many runs passed when no case was checked
    ok 1 - should run every case with an empty plugin and write how many runs passed when no case was checked
      ---
      duration_ms: 894.784228
      type: 'test'
      ...
    # Subtest: should name a weak practice case and exit with 1 when 2 of its 3 runs pass
    ok 2 - should name a weak practice case and exit with 1 when 2 of its 3 runs pass
      ---
      duration_ms: 391.394731
      type: 'test'
      ...
    # Subtest: should show only a number and keep the names in the hidden repo when a hidden case is weak
    ok 3 - should show only a number and keep the names in the hidden repo when a hidden case is weak
      ---
      duration_ms: 547.342329
      type: 'test'
      ...
    # Subtest: should give a weak case no second try and run it again only when its text changed
    ok 4 - should give a weak case no second try and run it again only when its text changed
      ---
      duration_ms: 950.800333
      type: 'test'
      ...
    # Subtest: should call the same text weak with no run when it is undone, renamed or was away
    ok 5 - should call the same text weak with no run when it is undone, renamed or was away
      ---
      duration_ms: 1083.174705
      type: 'test'
      ...
    # Subtest: should forget the result of a removed case when nothing is left to run
    ok 6 - should forget the result of a removed case when nothing is left to run
      ---
      duration_ms: 598.373652
      type: 'test'
      ...
    # Subtest: should run every case again when the exam has another model, and forget a removed case
    ok 7 - should run every case again when the exam has another model, and forget a removed case
      ---
      duration_ms: 859.13935
      type: 'test'
      ...
    # Subtest: should give a broken case no result and do only that case later when a run has an error
    ok 8 - should give a broken case no result and do only that case later when a run has an error
      ---
      duration_ms: 854.940332
      type: 'test'
      ...
    # Subtest: should exit with 3 and name both when one case is weak and another has no result
    ok 9 - should exit with 3 and name both when one case is weak and another has no result
      ---
      duration_ms: 366.601029
      type: 'test'
      ...
    # Subtest: should give a case no result when its runs have no verdict
    ok 10 - should give a case no result when its runs have no verdict
      ---
      duration_ms: 360.375778
      type: 'test'
      ...
    # Subtest: should count a run as failed when it is out of turns
    ok 11 - should count a run as failed when it is out of turns
      ---
      duration_ms: 431.431749
      type: 'test'
      ...
    # Subtest: should start no other skill when the usage limit is hit or the program gives no result
    ok 12 - should start no other skill when the usage limit is hit or the program gives no result
      ---
      duration_ms: 678.006977
      type: 'test'
      ...
    # Subtest: should keep the results it has and ask for the same command when the program stops before the end
    ok 13 - should keep the results it has and ask for the same command when the program stops before the end
      ---
      duration_ms: 433.294943
      type: 'test'
      ...
    # Subtest: should leave out the grader of the Skill tool and keep the others when it copies a case
    ok 14 - should leave out the grader of the Skill tool and keep the others when it copies a case
      ---
      duration_ms: 318.56487
      type: 'test'
      ...
    # Subtest: should call no model when a case asks only if the skill was used, or a case is not whole
    ok 15 - should call no model when a case asks only if the skill was used, or a case is not whole
      ---
      duration_ms: 511.318645
      type: 'test'
      ...
    # Subtest: should keep the results of the skills before it when th
... [cut: the output was 11373 chars; the first and last 4000 are kept] ...
  ---
      duration_ms: 2337.660341
      type: 'test'
      ...
    # Subtest: should ask for a new exam when a case was rewritten after the run
    ok 2 - should ask for a new exam when a case was rewritten after the run
      ---
      duration_ms: 1338.964636
      type: 'test'
      ...
    # Subtest: should look only at the skill of the run when it renews one row
    ok 3 - should look only at the skill of the run when it renews one row
      ---
      duration_ms: 1820.569756
      type: 'test'
      ...
    1..3
ok 3 - exam.mjs baseline with the check
  ---
  duration_ms: 2337.81773
  type: 'suite'
  ...
# Subtest: the check with no skill
    # Subtest: should call a case weak when more than half of its runs pass
    ok 1 - should call a case weak when more than half of its runs pass
      ---
      duration_ms: 1.717573
      type: 'test'
      ...
    # Subtest: should put each case in one list when some are good, weak or have no result
    ok 2 - should put each case in one list when some are good, weak or have no result
      ---
      duration_ms: 0.219069
      type: 'test'
      ...
    # Subtest: should open a case again when its files or the model changed, or its result has fewer runs
    ok 3 - should open a case again when its files or the model changed, or its result has fewer runs
      ---
      duration_ms: 0.162156
      type: 'test'
      ...
    # Subtest: should find no result when the name of a case is one that every object has
    ok 4 - should find no result when the name of a case is one that every object has
      ---
      duration_ms: 0.082184
      type: 'test'
      ...
    # Subtest: should drop the results of a removed or changed case when the results are kept
    ok 5 - should drop the results of a removed or changed case when the results are kept
      ---
      duration_ms: 0.166945
      type: 'test'
      ...
    # Subtest: should give only numbers when it sums up the hidden cases of a skill
    ok 6 - should give only numbers when it sums up the hidden cases of a skill
      ---
      duration_ms: 0.126473
      type: 'test'
      ...
    # Subtest: should give no line when a hidden case has no result or a skill has no hidden case
    ok 7 - should give no line when a hidden case has no result or a skill has no hidden case
      ---
      duration_ms: 0.131011
      type: 'test'
      ...
    # Subtest: should show a number and no name when a case is hidden
    ok 8 - should show a number and no name when a case is hidden
      ---
      duration_ms: 0.150448
      type: 'test'
      ...
    # Subtest: should count right when a skill has a name that every object has
    ok 9 - should count right when a skill has a name that every object has
      ---
      duration_ms: 0.13263
      type: 'test'
      ...
    # Subtest: should be empty only when there is no practice and no hidden case
    ok 10 - should be empty only when there is no practice and no hidden case
      ---
      duration_ms: 0.194057
      type: 'test'
      ...
    # Subtest: should know the grader of the Skill tool when its front matter names it
    ok 11 - should know the grader of the Skill tool when its front matter names it
      ---
      duration_ms: 0.239821
      type: 'test'
      ...
    # Subtest: should keep a grader when it is of another type, of another tool, or only its text has the words
    ok 12 - should keep a grader when it is of another type, of another tool, or only its text has the words
      ---
      duration_ms: 0.110401
      type: 'test'
      ...
    # Subtest: should lose no case and keep no old result when cases and results are random
    ok 13 - should lose no case and keep no old result when cases and results are random
      ---
      duration_ms: 2.803064
      type: 'test'
      ...
    1..13
ok 4 - the check with no skill
  ---
  duration_ms: 7.075585
  type: 'suite'
  ...
1..4
# tests 43
# suites 4
# pass 43
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 9648.768218
```

## Once
<!-- verify: written by verify.mjs; sha256:ff1ebec6fea58d74 -->
env: cloud (local shell)
run: node --test tools/exam/bare.test.mjs tools/exam/bare.e2e.test.mjs
result: pass
commit: 5ad67cd764553386a616354b6f5adc0973f94da3
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Once
shared: one run for Weak, Broken, UsedOnly, Once, Hidden, Budget, RowStop
```
TAP version 13
# Subtest: exam.mjs bare
    # Subtest: should run every case with an empty plugin and write how many runs passed when no case was checked
    ok 1 - should run every case with an empty plugin and write how many runs passed when no case was checked
      ---
      duration_ms: 894.784228
      type: 'test'
      ...
    # Subtest: should name a weak practice case and exit with 1 when 2 of its 3 runs pass
    ok 2 - should name a weak practice case and exit with 1 when 2 of its 3 runs pass
      ---
      duration_ms: 391.394731
      type: 'test'
      ...
    # Subtest: should show only a number and keep the names in the hidden repo when a hidden case is weak
    ok 3 - should show only a number and keep the names in the hidden repo when a hidden case is weak
      ---
      duration_ms: 547.342329
      type: 'test'
      ...
    # Subtest: should give a weak case no second try and run it again only when its text changed
    ok 4 - should give a weak case no second try and run it again only when its text changed
      ---
      duration_ms: 950.800333
      type: 'test'
      ...
    # Subtest: should call the same text weak with no run when it is undone, renamed or was away
    ok 5 - should call the same text weak with no run when it is undone, renamed or was away
      ---
      duration_ms: 1083.174705
      type: 'test'
      ...
    # Subtest: should forget the result of a removed case when nothing is left to run
    ok 6 - should forget the result of a removed case when nothing is left to run
      ---
      duration_ms: 598.373652
      type: 'test'
      ...
    # Subtest: should run every case again when the exam has another model, and forget a removed case
    ok 7 - should run every case again when the exam has another model, and forget a removed case
      ---
      duration_ms: 859.13935
      type: 'test'
      ...
    # Subtest: should give a broken case no result and do only that case later when a run has an error
    ok 8 - should give a broken case no result and do only that case later when a run has an error
      ---
      duration_ms: 854.940332
      type: 'test'
      ...
    # Subtest: should exit with 3 and name both when one case is weak and another has no result
    ok 9 - should exit with 3 and name both when one case is weak and another has no result
      ---
      duration_ms: 366.601029
      type: 'test'
      ...
    # Subtest: should give a case no result when its runs have no verdict
    ok 10 - should give a case no result when its runs have no verdict
      ---
      duration_ms: 360.375778
      type: 'test'
      ...
    # Subtest: should count a run as failed when it is out of turns
    ok 11 - should count a run as failed when it is out of turns
      ---
      duration_ms: 431.431749
      type: 'test'
      ...
    # Subtest: should start no other skill when the usage limit is hit or the program gives no result
    ok 12 - should start no other skill when the usage limit is hit or the program gives no result
      ---
      duration_ms: 678.006977
      type: 'test'
      ...
    # Subtest: should keep the results it has and ask for the same command when the program stops before the end
    ok 13 - should keep the results it has and ask for the same command when the program stops before the end
      ---
      duration_ms: 433.294943
      type: 'test'
      ...
    # Subtest: should leave out the grader of the Skill tool and keep the others when it copies a case
    ok 14 - should leave out the grader of the Skill tool and keep the others when it copies a case
      ---
      duration_ms: 318.56487
      type: 'test'
      ...
    # Subtest: should call no model when a case asks only if the skill was used, or a case is not whole
    ok 15 - should call no model when a case asks only if the skill was used, or a case is not whole
      ---
      duration_ms: 511.318645
      type: 'test'
      ...
    # Subtest: should keep the results of the skills before it when th
... [cut: the output was 11373 chars; the first and last 4000 are kept] ...
  ---
      duration_ms: 2337.660341
      type: 'test'
      ...
    # Subtest: should ask for a new exam when a case was rewritten after the run
    ok 2 - should ask for a new exam when a case was rewritten after the run
      ---
      duration_ms: 1338.964636
      type: 'test'
      ...
    # Subtest: should look only at the skill of the run when it renews one row
    ok 3 - should look only at the skill of the run when it renews one row
      ---
      duration_ms: 1820.569756
      type: 'test'
      ...
    1..3
ok 3 - exam.mjs baseline with the check
  ---
  duration_ms: 2337.81773
  type: 'suite'
  ...
# Subtest: the check with no skill
    # Subtest: should call a case weak when more than half of its runs pass
    ok 1 - should call a case weak when more than half of its runs pass
      ---
      duration_ms: 1.717573
      type: 'test'
      ...
    # Subtest: should put each case in one list when some are good, weak or have no result
    ok 2 - should put each case in one list when some are good, weak or have no result
      ---
      duration_ms: 0.219069
      type: 'test'
      ...
    # Subtest: should open a case again when its files or the model changed, or its result has fewer runs
    ok 3 - should open a case again when its files or the model changed, or its result has fewer runs
      ---
      duration_ms: 0.162156
      type: 'test'
      ...
    # Subtest: should find no result when the name of a case is one that every object has
    ok 4 - should find no result when the name of a case is one that every object has
      ---
      duration_ms: 0.082184
      type: 'test'
      ...
    # Subtest: should drop the results of a removed or changed case when the results are kept
    ok 5 - should drop the results of a removed or changed case when the results are kept
      ---
      duration_ms: 0.166945
      type: 'test'
      ...
    # Subtest: should give only numbers when it sums up the hidden cases of a skill
    ok 6 - should give only numbers when it sums up the hidden cases of a skill
      ---
      duration_ms: 0.126473
      type: 'test'
      ...
    # Subtest: should give no line when a hidden case has no result or a skill has no hidden case
    ok 7 - should give no line when a hidden case has no result or a skill has no hidden case
      ---
      duration_ms: 0.131011
      type: 'test'
      ...
    # Subtest: should show a number and no name when a case is hidden
    ok 8 - should show a number and no name when a case is hidden
      ---
      duration_ms: 0.150448
      type: 'test'
      ...
    # Subtest: should count right when a skill has a name that every object has
    ok 9 - should count right when a skill has a name that every object has
      ---
      duration_ms: 0.13263
      type: 'test'
      ...
    # Subtest: should be empty only when there is no practice and no hidden case
    ok 10 - should be empty only when there is no practice and no hidden case
      ---
      duration_ms: 0.194057
      type: 'test'
      ...
    # Subtest: should know the grader of the Skill tool when its front matter names it
    ok 11 - should know the grader of the Skill tool when its front matter names it
      ---
      duration_ms: 0.239821
      type: 'test'
      ...
    # Subtest: should keep a grader when it is of another type, of another tool, or only its text has the words
    ok 12 - should keep a grader when it is of another type, of another tool, or only its text has the words
      ---
      duration_ms: 0.110401
      type: 'test'
      ...
    # Subtest: should lose no case and keep no old result when cases and results are random
    ok 13 - should lose no case and keep no old result when cases and results are random
      ---
      duration_ms: 2.803064
      type: 'test'
      ...
    1..13
ok 4 - the check with no skill
  ---
  duration_ms: 7.075585
  type: 'suite'
  ...
1..4
# tests 43
# suites 4
# pass 43
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 9648.768218
```

## Hidden
<!-- verify: written by verify.mjs; sha256:aca089fbab6d6bb4 -->
env: cloud (local shell)
run: node --test tools/exam/bare.test.mjs tools/exam/bare.e2e.test.mjs
result: pass
commit: 5ad67cd764553386a616354b6f5adc0973f94da3
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Hidden
shared: one run for Weak, Broken, UsedOnly, Once, Hidden, Budget, RowStop
```
TAP version 13
# Subtest: exam.mjs bare
    # Subtest: should run every case with an empty plugin and write how many runs passed when no case was checked
    ok 1 - should run every case with an empty plugin and write how many runs passed when no case was checked
      ---
      duration_ms: 894.784228
      type: 'test'
      ...
    # Subtest: should name a weak practice case and exit with 1 when 2 of its 3 runs pass
    ok 2 - should name a weak practice case and exit with 1 when 2 of its 3 runs pass
      ---
      duration_ms: 391.394731
      type: 'test'
      ...
    # Subtest: should show only a number and keep the names in the hidden repo when a hidden case is weak
    ok 3 - should show only a number and keep the names in the hidden repo when a hidden case is weak
      ---
      duration_ms: 547.342329
      type: 'test'
      ...
    # Subtest: should give a weak case no second try and run it again only when its text changed
    ok 4 - should give a weak case no second try and run it again only when its text changed
      ---
      duration_ms: 950.800333
      type: 'test'
      ...
    # Subtest: should call the same text weak with no run when it is undone, renamed or was away
    ok 5 - should call the same text weak with no run when it is undone, renamed or was away
      ---
      duration_ms: 1083.174705
      type: 'test'
      ...
    # Subtest: should forget the result of a removed case when nothing is left to run
    ok 6 - should forget the result of a removed case when nothing is left to run
      ---
      duration_ms: 598.373652
      type: 'test'
      ...
    # Subtest: should run every case again when the exam has another model, and forget a removed case
    ok 7 - should run every case again when the exam has another model, and forget a removed case
      ---
      duration_ms: 859.13935
      type: 'test'
      ...
    # Subtest: should give a broken case no result and do only that case later when a run has an error
    ok 8 - should give a broken case no result and do only that case later when a run has an error
      ---
      duration_ms: 854.940332
      type: 'test'
      ...
    # Subtest: should exit with 3 and name both when one case is weak and another has no result
    ok 9 - should exit with 3 and name both when one case is weak and another has no result
      ---
      duration_ms: 366.601029
      type: 'test'
      ...
    # Subtest: should give a case no result when its runs have no verdict
    ok 10 - should give a case no result when its runs have no verdict
      ---
      duration_ms: 360.375778
      type: 'test'
      ...
    # Subtest: should count a run as failed when it is out of turns
    ok 11 - should count a run as failed when it is out of turns
      ---
      duration_ms: 431.431749
      type: 'test'
      ...
    # Subtest: should start no other skill when the usage limit is hit or the program gives no result
    ok 12 - should start no other skill when the usage limit is hit or the program gives no result
      ---
      duration_ms: 678.006977
      type: 'test'
      ...
    # Subtest: should keep the results it has and ask for the same command when the program stops before the end
    ok 13 - should keep the results it has and ask for the same command when the program stops before the end
      ---
      duration_ms: 433.294943
      type: 'test'
      ...
    # Subtest: should leave out the grader of the Skill tool and keep the others when it copies a case
    ok 14 - should leave out the grader of the Skill tool and keep the others when it copies a case
      ---
      duration_ms: 318.56487
      type: 'test'
      ...
    # Subtest: should call no model when a case asks only if the skill was used, or a case is not whole
    ok 15 - should call no model when a case asks only if the skill was used, or a case is not whole
      ---
      duration_ms: 511.318645
      type: 'test'
      ...
    # Subtest: should keep the results of the skills before it when th
... [cut: the output was 11373 chars; the first and last 4000 are kept] ...
  ---
      duration_ms: 2337.660341
      type: 'test'
      ...
    # Subtest: should ask for a new exam when a case was rewritten after the run
    ok 2 - should ask for a new exam when a case was rewritten after the run
      ---
      duration_ms: 1338.964636
      type: 'test'
      ...
    # Subtest: should look only at the skill of the run when it renews one row
    ok 3 - should look only at the skill of the run when it renews one row
      ---
      duration_ms: 1820.569756
      type: 'test'
      ...
    1..3
ok 3 - exam.mjs baseline with the check
  ---
  duration_ms: 2337.81773
  type: 'suite'
  ...
# Subtest: the check with no skill
    # Subtest: should call a case weak when more than half of its runs pass
    ok 1 - should call a case weak when more than half of its runs pass
      ---
      duration_ms: 1.717573
      type: 'test'
      ...
    # Subtest: should put each case in one list when some are good, weak or have no result
    ok 2 - should put each case in one list when some are good, weak or have no result
      ---
      duration_ms: 0.219069
      type: 'test'
      ...
    # Subtest: should open a case again when its files or the model changed, or its result has fewer runs
    ok 3 - should open a case again when its files or the model changed, or its result has fewer runs
      ---
      duration_ms: 0.162156
      type: 'test'
      ...
    # Subtest: should find no result when the name of a case is one that every object has
    ok 4 - should find no result when the name of a case is one that every object has
      ---
      duration_ms: 0.082184
      type: 'test'
      ...
    # Subtest: should drop the results of a removed or changed case when the results are kept
    ok 5 - should drop the results of a removed or changed case when the results are kept
      ---
      duration_ms: 0.166945
      type: 'test'
      ...
    # Subtest: should give only numbers when it sums up the hidden cases of a skill
    ok 6 - should give only numbers when it sums up the hidden cases of a skill
      ---
      duration_ms: 0.126473
      type: 'test'
      ...
    # Subtest: should give no line when a hidden case has no result or a skill has no hidden case
    ok 7 - should give no line when a hidden case has no result or a skill has no hidden case
      ---
      duration_ms: 0.131011
      type: 'test'
      ...
    # Subtest: should show a number and no name when a case is hidden
    ok 8 - should show a number and no name when a case is hidden
      ---
      duration_ms: 0.150448
      type: 'test'
      ...
    # Subtest: should count right when a skill has a name that every object has
    ok 9 - should count right when a skill has a name that every object has
      ---
      duration_ms: 0.13263
      type: 'test'
      ...
    # Subtest: should be empty only when there is no practice and no hidden case
    ok 10 - should be empty only when there is no practice and no hidden case
      ---
      duration_ms: 0.194057
      type: 'test'
      ...
    # Subtest: should know the grader of the Skill tool when its front matter names it
    ok 11 - should know the grader of the Skill tool when its front matter names it
      ---
      duration_ms: 0.239821
      type: 'test'
      ...
    # Subtest: should keep a grader when it is of another type, of another tool, or only its text has the words
    ok 12 - should keep a grader when it is of another type, of another tool, or only its text has the words
      ---
      duration_ms: 0.110401
      type: 'test'
      ...
    # Subtest: should lose no case and keep no old result when cases and results are random
    ok 13 - should lose no case and keep no old result when cases and results are random
      ---
      duration_ms: 2.803064
      type: 'test'
      ...
    1..13
ok 4 - the check with no skill
  ---
  duration_ms: 7.075585
  type: 'suite'
  ...
1..4
# tests 43
# suites 4
# pass 43
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 9648.768218
```

## Budget
<!-- verify: written by verify.mjs; sha256:adb3a6aacc9c9fe7 -->
env: cloud (local shell)
run: node --test tools/exam/bare.test.mjs tools/exam/bare.e2e.test.mjs
result: pass
commit: 5ad67cd764553386a616354b6f5adc0973f94da3
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Budget
shared: one run for Weak, Broken, UsedOnly, Once, Hidden, Budget, RowStop
```
TAP version 13
# Subtest: exam.mjs bare
    # Subtest: should run every case with an empty plugin and write how many runs passed when no case was checked
    ok 1 - should run every case with an empty plugin and write how many runs passed when no case was checked
      ---
      duration_ms: 894.784228
      type: 'test'
      ...
    # Subtest: should name a weak practice case and exit with 1 when 2 of its 3 runs pass
    ok 2 - should name a weak practice case and exit with 1 when 2 of its 3 runs pass
      ---
      duration_ms: 391.394731
      type: 'test'
      ...
    # Subtest: should show only a number and keep the names in the hidden repo when a hidden case is weak
    ok 3 - should show only a number and keep the names in the hidden repo when a hidden case is weak
      ---
      duration_ms: 547.342329
      type: 'test'
      ...
    # Subtest: should give a weak case no second try and run it again only when its text changed
    ok 4 - should give a weak case no second try and run it again only when its text changed
      ---
      duration_ms: 950.800333
      type: 'test'
      ...
    # Subtest: should call the same text weak with no run when it is undone, renamed or was away
    ok 5 - should call the same text weak with no run when it is undone, renamed or was away
      ---
      duration_ms: 1083.174705
      type: 'test'
      ...
    # Subtest: should forget the result of a removed case when nothing is left to run
    ok 6 - should forget the result of a removed case when nothing is left to run
      ---
      duration_ms: 598.373652
      type: 'test'
      ...
    # Subtest: should run every case again when the exam has another model, and forget a removed case
    ok 7 - should run every case again when the exam has another model, and forget a removed case
      ---
      duration_ms: 859.13935
      type: 'test'
      ...
    # Subtest: should give a broken case no result and do only that case later when a run has an error
    ok 8 - should give a broken case no result and do only that case later when a run has an error
      ---
      duration_ms: 854.940332
      type: 'test'
      ...
    # Subtest: should exit with 3 and name both when one case is weak and another has no result
    ok 9 - should exit with 3 and name both when one case is weak and another has no result
      ---
      duration_ms: 366.601029
      type: 'test'
      ...
    # Subtest: should give a case no result when its runs have no verdict
    ok 10 - should give a case no result when its runs have no verdict
      ---
      duration_ms: 360.375778
      type: 'test'
      ...
    # Subtest: should count a run as failed when it is out of turns
    ok 11 - should count a run as failed when it is out of turns
      ---
      duration_ms: 431.431749
      type: 'test'
      ...
    # Subtest: should start no other skill when the usage limit is hit or the program gives no result
    ok 12 - should start no other skill when the usage limit is hit or the program gives no result
      ---
      duration_ms: 678.006977
      type: 'test'
      ...
    # Subtest: should keep the results it has and ask for the same command when the program stops before the end
    ok 13 - should keep the results it has and ask for the same command when the program stops before the end
      ---
      duration_ms: 433.294943
      type: 'test'
      ...
    # Subtest: should leave out the grader of the Skill tool and keep the others when it copies a case
    ok 14 - should leave out the grader of the Skill tool and keep the others when it copies a case
      ---
      duration_ms: 318.56487
      type: 'test'
      ...
    # Subtest: should call no model when a case asks only if the skill was used, or a case is not whole
    ok 15 - should call no model when a case asks only if the skill was used, or a case is not whole
      ---
      duration_ms: 511.318645
      type: 'test'
      ...
    # Subtest: should keep the results of the skills before it when th
... [cut: the output was 11373 chars; the first and last 4000 are kept] ...
  ---
      duration_ms: 2337.660341
      type: 'test'
      ...
    # Subtest: should ask for a new exam when a case was rewritten after the run
    ok 2 - should ask for a new exam when a case was rewritten after the run
      ---
      duration_ms: 1338.964636
      type: 'test'
      ...
    # Subtest: should look only at the skill of the run when it renews one row
    ok 3 - should look only at the skill of the run when it renews one row
      ---
      duration_ms: 1820.569756
      type: 'test'
      ...
    1..3
ok 3 - exam.mjs baseline with the check
  ---
  duration_ms: 2337.81773
  type: 'suite'
  ...
# Subtest: the check with no skill
    # Subtest: should call a case weak when more than half of its runs pass
    ok 1 - should call a case weak when more than half of its runs pass
      ---
      duration_ms: 1.717573
      type: 'test'
      ...
    # Subtest: should put each case in one list when some are good, weak or have no result
    ok 2 - should put each case in one list when some are good, weak or have no result
      ---
      duration_ms: 0.219069
      type: 'test'
      ...
    # Subtest: should open a case again when its files or the model changed, or its result has fewer runs
    ok 3 - should open a case again when its files or the model changed, or its result has fewer runs
      ---
      duration_ms: 0.162156
      type: 'test'
      ...
    # Subtest: should find no result when the name of a case is one that every object has
    ok 4 - should find no result when the name of a case is one that every object has
      ---
      duration_ms: 0.082184
      type: 'test'
      ...
    # Subtest: should drop the results of a removed or changed case when the results are kept
    ok 5 - should drop the results of a removed or changed case when the results are kept
      ---
      duration_ms: 0.166945
      type: 'test'
      ...
    # Subtest: should give only numbers when it sums up the hidden cases of a skill
    ok 6 - should give only numbers when it sums up the hidden cases of a skill
      ---
      duration_ms: 0.126473
      type: 'test'
      ...
    # Subtest: should give no line when a hidden case has no result or a skill has no hidden case
    ok 7 - should give no line when a hidden case has no result or a skill has no hidden case
      ---
      duration_ms: 0.131011
      type: 'test'
      ...
    # Subtest: should show a number and no name when a case is hidden
    ok 8 - should show a number and no name when a case is hidden
      ---
      duration_ms: 0.150448
      type: 'test'
      ...
    # Subtest: should count right when a skill has a name that every object has
    ok 9 - should count right when a skill has a name that every object has
      ---
      duration_ms: 0.13263
      type: 'test'
      ...
    # Subtest: should be empty only when there is no practice and no hidden case
    ok 10 - should be empty only when there is no practice and no hidden case
      ---
      duration_ms: 0.194057
      type: 'test'
      ...
    # Subtest: should know the grader of the Skill tool when its front matter names it
    ok 11 - should know the grader of the Skill tool when its front matter names it
      ---
      duration_ms: 0.239821
      type: 'test'
      ...
    # Subtest: should keep a grader when it is of another type, of another tool, or only its text has the words
    ok 12 - should keep a grader when it is of another type, of another tool, or only its text has the words
      ---
      duration_ms: 0.110401
      type: 'test'
      ...
    # Subtest: should lose no case and keep no old result when cases and results are random
    ok 13 - should lose no case and keep no old result when cases and results are random
      ---
      duration_ms: 2.803064
      type: 'test'
      ...
    1..13
ok 4 - the check with no skill
  ---
  duration_ms: 7.075585
  type: 'suite'
  ...
1..4
# tests 43
# suites 4
# pass 43
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 9648.768218
```

## RowStop
<!-- verify: written by verify.mjs; sha256:a07d52eba37fae82 -->
env: cloud (local shell)
run: node --test tools/exam/bare.test.mjs tools/exam/bare.e2e.test.mjs
result: pass
commit: 5ad67cd764553386a616354b6f5adc0973f94da3
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with RowStop
shared: one run for Weak, Broken, UsedOnly, Once, Hidden, Budget, RowStop
```
TAP version 13
# Subtest: exam.mjs bare
    # Subtest: should run every case with an empty plugin and write how many runs passed when no case was checked
    ok 1 - should run every case with an empty plugin and write how many runs passed when no case was checked
      ---
      duration_ms: 894.784228
      type: 'test'
      ...
    # Subtest: should name a weak practice case and exit with 1 when 2 of its 3 runs pass
    ok 2 - should name a weak practice case and exit with 1 when 2 of its 3 runs pass
      ---
      duration_ms: 391.394731
      type: 'test'
      ...
    # Subtest: should show only a number and keep the names in the hidden repo when a hidden case is weak
    ok 3 - should show only a number and keep the names in the hidden repo when a hidden case is weak
      ---
      duration_ms: 547.342329
      type: 'test'
      ...
    # Subtest: should give a weak case no second try and run it again only when its text changed
    ok 4 - should give a weak case no second try and run it again only when its text changed
      ---
      duration_ms: 950.800333
      type: 'test'
      ...
    # Subtest: should call the same text weak with no run when it is undone, renamed or was away
    ok 5 - should call the same text weak with no run when it is undone, renamed or was away
      ---
      duration_ms: 1083.174705
      type: 'test'
      ...
    # Subtest: should forget the result of a removed case when nothing is left to run
    ok 6 - should forget the result of a removed case when nothing is left to run
      ---
      duration_ms: 598.373652
      type: 'test'
      ...
    # Subtest: should run every case again when the exam has another model, and forget a removed case
    ok 7 - should run every case again when the exam has another model, and forget a removed case
      ---
      duration_ms: 859.13935
      type: 'test'
      ...
    # Subtest: should give a broken case no result and do only that case later when a run has an error
    ok 8 - should give a broken case no result and do only that case later when a run has an error
      ---
      duration_ms: 854.940332
      type: 'test'
      ...
    # Subtest: should exit with 3 and name both when one case is weak and another has no result
    ok 9 - should exit with 3 and name both when one case is weak and another has no result
      ---
      duration_ms: 366.601029
      type: 'test'
      ...
    # Subtest: should give a case no result when its runs have no verdict
    ok 10 - should give a case no result when its runs have no verdict
      ---
      duration_ms: 360.375778
      type: 'test'
      ...
    # Subtest: should count a run as failed when it is out of turns
    ok 11 - should count a run as failed when it is out of turns
      ---
      duration_ms: 431.431749
      type: 'test'
      ...
    # Subtest: should start no other skill when the usage limit is hit or the program gives no result
    ok 12 - should start no other skill when the usage limit is hit or the program gives no result
      ---
      duration_ms: 678.006977
      type: 'test'
      ...
    # Subtest: should keep the results it has and ask for the same command when the program stops before the end
    ok 13 - should keep the results it has and ask for the same command when the program stops before the end
      ---
      duration_ms: 433.294943
      type: 'test'
      ...
    # Subtest: should leave out the grader of the Skill tool and keep the others when it copies a case
    ok 14 - should leave out the grader of the Skill tool and keep the others when it copies a case
      ---
      duration_ms: 318.56487
      type: 'test'
      ...
    # Subtest: should call no model when a case asks only if the skill was used, or a case is not whole
    ok 15 - should call no model when a case asks only if the skill was used, or a case is not whole
      ---
      duration_ms: 511.318645
      type: 'test'
      ...
    # Subtest: should keep the results of the skills before it when th
... [cut: the output was 11373 chars; the first and last 4000 are kept] ...
  ---
      duration_ms: 2337.660341
      type: 'test'
      ...
    # Subtest: should ask for a new exam when a case was rewritten after the run
    ok 2 - should ask for a new exam when a case was rewritten after the run
      ---
      duration_ms: 1338.964636
      type: 'test'
      ...
    # Subtest: should look only at the skill of the run when it renews one row
    ok 3 - should look only at the skill of the run when it renews one row
      ---
      duration_ms: 1820.569756
      type: 'test'
      ...
    1..3
ok 3 - exam.mjs baseline with the check
  ---
  duration_ms: 2337.81773
  type: 'suite'
  ...
# Subtest: the check with no skill
    # Subtest: should call a case weak when more than half of its runs pass
    ok 1 - should call a case weak when more than half of its runs pass
      ---
      duration_ms: 1.717573
      type: 'test'
      ...
    # Subtest: should put each case in one list when some are good, weak or have no result
    ok 2 - should put each case in one list when some are good, weak or have no result
      ---
      duration_ms: 0.219069
      type: 'test'
      ...
    # Subtest: should open a case again when its files or the model changed, or its result has fewer runs
    ok 3 - should open a case again when its files or the model changed, or its result has fewer runs
      ---
      duration_ms: 0.162156
      type: 'test'
      ...
    # Subtest: should find no result when the name of a case is one that every object has
    ok 4 - should find no result when the name of a case is one that every object has
      ---
      duration_ms: 0.082184
      type: 'test'
      ...
    # Subtest: should drop the results of a removed or changed case when the results are kept
    ok 5 - should drop the results of a removed or changed case when the results are kept
      ---
      duration_ms: 0.166945
      type: 'test'
      ...
    # Subtest: should give only numbers when it sums up the hidden cases of a skill
    ok 6 - should give only numbers when it sums up the hidden cases of a skill
      ---
      duration_ms: 0.126473
      type: 'test'
      ...
    # Subtest: should give no line when a hidden case has no result or a skill has no hidden case
    ok 7 - should give no line when a hidden case has no result or a skill has no hidden case
      ---
      duration_ms: 0.131011
      type: 'test'
      ...
    # Subtest: should show a number and no name when a case is hidden
    ok 8 - should show a number and no name when a case is hidden
      ---
      duration_ms: 0.150448
      type: 'test'
      ...
    # Subtest: should count right when a skill has a name that every object has
    ok 9 - should count right when a skill has a name that every object has
      ---
      duration_ms: 0.13263
      type: 'test'
      ...
    # Subtest: should be empty only when there is no practice and no hidden case
    ok 10 - should be empty only when there is no practice and no hidden case
      ---
      duration_ms: 0.194057
      type: 'test'
      ...
    # Subtest: should know the grader of the Skill tool when its front matter names it
    ok 11 - should know the grader of the Skill tool when its front matter names it
      ---
      duration_ms: 0.239821
      type: 'test'
      ...
    # Subtest: should keep a grader when it is of another type, of another tool, or only its text has the words
    ok 12 - should keep a grader when it is of another type, of another tool, or only its text has the words
      ---
      duration_ms: 0.110401
      type: 'test'
      ...
    # Subtest: should lose no case and keep no old result when cases and results are random
    ok 13 - should lose no case and keep no old result when cases and results are random
      ---
      duration_ms: 2.803064
      type: 'test'
      ...
    1..13
ok 4 - the check with no skill
  ---
  duration_ms: 7.075585
  type: 'suite'
  ...
1..4
# tests 43
# suites 4
# pass 43
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 9648.768218
```

## OldSame
<!-- verify: written by verify.mjs; sha256:a06e158395be87b4 -->
env: cloud (local shell)
run: git diff --stat --exit-code origin/main -- tools/exam/exam.e2e.test.mjs 'tools/exam/gate*' tools/exam/proposer.e2e.test.mjs tools/exam/table.mjs && echo 'the old tests and the gate have no change' && for f in exam gate gate-ci proposer; do node tools/exam/$f.e2e.test.mjs | grep -E '^# (tests|pass|fail) ' | paste -sd ' ' || exit 1; done
result: pass
commit: 5ad67cd764553386a616354b6f5adc0973f94da3
expect: exit 0; regex /^the old tests and the gate have no change\n(?:# tests \d+ # pass [1-9]\d* # fail 0\n?){4}/
```
the old tests and the gate have no change
# tests 63 # pass 63 # fail 0
# tests 9 # pass 9 # fail 0
# tests 12 # pass 12 # fail 0
# tests 10 # pass 10 # fail 0
```

## Docs
<!-- verify: written by verify.mjs; sha256:a5a457ac510af80c -->
env: cloud (local shell)
run: grep -c 'Check each new or changed case with `exam.mjs bare`' tools/exam/README.md && grep -o 'It is \*\*on\*\* since 2026-12-25' tools/improve/weekly.md && grep -o 'Before any paid exam, ask Nut with one decision card' tools/improve/weekly.md
result: pass
commit: 5ad67cd764553386a616354b6f5adc0973f94da3
expect: exit 0; text "Before any paid exam, ask Nut with one decision card"
```
1
It is **on** since 2026-12-25
Before any paid exam, ask Nut with one decision card
```

## Real
<!-- verify: written by verify.mjs; sha256:44b12c8e2bd6f3b1 -->
env: cloud (accepted)
run: (none: accepted by the user)
result: accepted A1
commit: 5ad67cd764553386a616354b6f5adc0973f94da3
expect: exit 0
```
A1: Nut approved a limit of 33 USD in place of 30 in the thread of the exam session (2026-12-26 02:05 UTC, as that session reported). The exam session checked all 82 cases for real: 10 were weak, 0 after 1 rewrite each. Cost 32.73 USD, and 0.14 USD for the first trial
```

## CiStop
<!-- verify: written by verify.mjs; sha256:33c8c0dc70b40a62 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/5ad67cd764553386a616354b6f5adc0973f94da3/check-runs (check "node 24 on ubuntu-latest (shard 1/3)")
result: pass
commit: 5ad67cd764553386a616354b6f5adc0973f94da3
expect: exit 0
```
name: node 24 on ubuntu-latest (shard 1/3)
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/51881896985/job/160402945371
```

## CiFree
<!-- verify: written by verify.mjs; sha256:9d3ed0182f35ca38 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/5ad67cd764553386a616354b6f5adc0973f94da3/check-runs (check "node 22 on ubuntu-latest")
result: pass
commit: 5ad67cd764553386a616354b6f5adc0973f94da3
expect: exit 0
```
name: node 22 on ubuntu-latest
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/51881896985/job/160402945262
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:c8a0f8f9e02e8887 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| practice cases that pass with no skill | 4 known (1 run each, 42 cases at that time) | 0 of all practice cases (2 of 3 runs) | Real | met |
| new cases that are checked with no skill before they get a score | by hand | all, by a command | RowStop, CiStop | met |
