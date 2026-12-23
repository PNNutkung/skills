# Verify: rsi-loop (ADR 0035)

## Cases
<!-- verify: written by verify.mjs; sha256:01261abe4f30d027 -->
env: cloud (local shell)
run: node tools/exam/exam.mjs check
result: pass
expect: exit 0; regex /"ok":true,"errors":\[\],"warnings":\[\]/
```
{"ok":true,"errors":[],"warnings":[],"skills":{"ai-code-delivery":{"practice":3,"hidden":null},"branch-summary":{"practice":3,"hidden":null},"definition-of-done":{"practice":3,"hidden":null},"dev-workflow":{"practice":3,"hidden":null},"mutation":{"practice":3,"hidden":null},"paired-agent-tdd":{"practice":3,"hidden":null},"qa-sweep":{"practice":3,"hidden":null},"retro":{"practice":3,"hidden":null},"review-page":{"practice":3,"hidden":null},"test-quality":{"practice":3,"hidden":null},"ticket-writer":{"practice":3,"hidden":null},"verify":{"practice":3,"hidden":null},"work-summary-deck":{"practice":3,"hidden":null},"zero-trust-review":{"practice":3,"hidden":null}}}
```

## Small
<!-- verify: written by verify.mjs; sha256:d29bab53c1421e0f -->
env: cloud (local shell)
run: node --test tools/exam/cases.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Small
```
TAP version 13
# Subtest: reading case folders
    # Subtest: should list every case sorted by skill and name when the folder has cases
    ok 1 - should list every case sorted by skill and name when the folder has cases
      ---
      duration_ms: 2.173194
      type: 'test'
      ...
    # Subtest: should list nothing when the folder does not exist
    ok 2 - should list nothing when the folder does not exist
      ---
      duration_ms: 0.220223
      type: 'test'
      ...
    # Subtest: should give the prompt body, the turns and the grader count when a case is read
    ok 3 - should give the prompt body, the turns and the grader count when a case is read
      ---
      duration_ms: 1.475744
      type: 'test'
      ...
    # Subtest: should use 10 turns when the frontmatter or its max_turns is absent
    ok 4 - should use 10 turns when the frontmatter or its max_turns is absent
      ---
      duration_ms: 0.904927
      type: 'test'
      ...
    1..4
ok 1 - reading case folders
  ---
  duration_ms: 5.588475
  type: 'suite'
  ...
# Subtest: checking the case count
    # Subtest: should find nothing when every skill has enough practice and hidden cases
    ok 1 - should find nothing when every skill has enough practice and hidden cases
      ---
      duration_ms: 5.284388
      type: 'test'
      ...
    # Subtest: should find no error when this repo is checked with its own settings
    ok 2 - should find no error when this repo is checked with its own settings
      ---
      duration_ms: 8.593852
      type: 'test'
      ...
    # Subtest: should name the skill and its count when it has too few practice cases
    ok 3 - should name the skill and its count when it has too few practice cases
      ---
      duration_ms: 2.563882
      type: 'test'
      ...
    # Subtest: should name every skill when the evals folder is missing
    ok 4 - should name every skill when the evals folder is missing
      ---
      duration_ms: 2.864115
      type: 'test'
      ...
    # Subtest: should only warn when a skill with too few cases is not in the baseline yet
    ok 5 - should only warn when a skill with too few cases is not in the baseline yet
      ---
      duration_ms: 1.359672
      type: 'test'
      ...
    # Subtest: should name the skill when it has too few hidden cases
    ok 6 - should name the skill when it has too few hidden cases
      ---
      duration_ms: 1.695431
      type: 'test'
      ...
    # Subtest: should not ask for hidden cases when no hidden folder is given
    ok 7 - should not ask for hidden cases when no hidden folder is given
      ---
      duration_ms: 1.193247
      type: 'test'
      ...
    # Subtest: should refuse a case folder when its skill does not exist
    ok 8 - should refuse a case folder when its skill does not exist
      ---
      duration_ms: 1.278577
      type: 'test'
      ...
    1..8
ok 2 - checking the case count
  ---
  duration_ms: 25.283754
  type: 'suite'
  ...
# Subtest: checking one case
    # Subtest: should refuse a case when it has no grader
    ok 1 - should refuse a case when it has no grader
      ---
      duration_ms: 1.335899
      type: 'test'
      ...
    # Subtest: should refuse a case when its turns are not a whole number from 1 to the limit
    ok 2 - should refuse a case when its turns are not a whole number from 1 to the limit
      ---
      duration_ms: 7.218193
      type: 'test'
      ...
    # Subtest: should accept a case when its turns are exactly 1 or the limit
    ok 3 - should accept a case when its turns are exactly 1 or the limit
      ---
      duration_ms: 1.223486
      type: 'test'
      ...
    # Subtest: should refuse a case when its prompt is missing or empty
    ok 4 - should refuse a case when its prompt is missing or empty
      ---
      duration_ms: 3.298981
      type: 'test'
      ...
    # Subtest: should refuse a symlink when it is anywhere inside a case
    ok 5 - should refuse a symlink when it is anywhere inside a case
      ---
      duration_ms: 1.639595
      type: 'test'
      ...
    # Subtest: should refuse the second case when two cases have the same prompt
    ok 6 - should refuse the second case when two cases have the same prompt
      ---
      duration_ms: 1.581156
      type: 'test'
      ...
    1..6
ok 3 - checking one case
  ---
  duration_ms: 16.487382
  type: 'suite'
  ...
# Subtest: messages about hidden cases
    # Subtest: should give the skill and the problem but no name or prompt when a hidden case is bad
    ok 1 - should give the skill and the problem but no name or prompt when a hidden case is bad
      ---
      duration_ms: 6.213059
      type: 'test'
      ...
    # Subtest: should keep the name and the text out when a hidden prompt is a copy or a hidden case has a link
    ok 2 - should keep the name and the text out when a hidden prompt is a copy or a hidden case has a link
      ---
      duration_ms: 1.240843
      type: 'test'
      ...
    1..2
ok 4 - messages about hidden cases
  ---
  duration_ms: 7.552473
  type: 'suite'
  ...
1..4
# tests 20
# suites 4
# pass 20
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 230.615778
```

## Hidden
<!-- verify: written by verify.mjs; sha256:e483ca1a501ed3b1 -->
env: cloud (local shell)
run: node -e 'const b=JSON.parse(require("fs").readFileSync("tools/exam/baseline.json"));const s=Object.entries(b.skills);console.log("commit",b.commit,"model",b.model,"Claude Code",b.claudeVersion,"complete",b.complete);for(const [n,x] of s)console.log(n,x.hash.slice(0,12),"practice",x.practice.score,"in",x.practice.runs,"runs, hidden",x.hidden.score,"in",x.hidden.runs,"runs");console.log(s.filter(([,x])=>x.hidden.runs===6).length,"skills have 2 hidden cases with 3 runs each")'
result: pass
expect: exit 0; text "14 skills have 2 hidden cases with 3 runs each"
```
commit 1c176fb3a314c1b74948c4be50759b9b16046fd2 model claude-opus-5-6 Claude Code 2.1.357 complete true
ai-code-delivery c5a623c1e043 practice 1 in 9 runs, hidden 1 in 6 runs
branch-summary b7a203abebe2 practice 1 in 9 runs, hidden 1 in 6 runs
definition-of-done 7a44edfdf0fc practice 1 in 9 runs, hidden 1 in 6 runs
dev-workflow 02ea6ca18145 practice 1 in 9 runs, hidden 1 in 6 runs
mutation d01db884e53b practice 1 in 9 runs, hidden 1 in 6 runs
paired-agent-tdd 87c32153994f practice 1 in 9 runs, hidden 1 in 6 runs
qa-sweep cad09d6ce4b6 practice 1 in 9 runs, hidden 1 in 6 runs
retro 99e010185775 practice 1 in 9 runs, hidden 1 in 6 runs
review-page 5307cb1edc52 practice 1 in 9 runs, hidden 1 in 6 runs
test-quality e9bd2e5b6f35 practice 1 in 9 runs, hidden 1 in 6 runs
ticket-writer 0dc245289944 practice 1 in 9 runs, hidden 1 in 6 runs
verify 4901c0677044 practice 1 in 9 runs, hidden 1 in 6 runs
work-summary-deck 79e366784585 practice 1 in 9 runs, hidden 1 in 6 runs
zero-trust-review 6237d8db1523 practice 1 in 9 runs, hidden 1 in 6 runs
14 skills have 2 hidden cases with 3 runs each
```

## Run
<!-- verify: written by verify.mjs; sha256:1aa9a6a73fce0d1e -->
env: cloud (local shell)
run: node --test tools/exam/exam.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Run
```
TAP version 13
# Subtest: exam commands
    # Subtest: one whole exam
        # Subtest: should mark the branch in the git config when the exam is opened
        ok 1 - should mark the branch in the git config when the exam is opened
          ---
          duration_ms: 16783.687126
          type: 'test'
          ...
        # Subtest: should pass the check when each skill has its cases
        ok 2 - should pass the check when each skill has its cases
          ---
          duration_ms: 16667.757437
          type: 'test'
          ...
        # Subtest: should count the practice cases of each skill when the check has no hidden folder
        ok 3 - should count the practice cases of each skill when the check has no hidden folder
          ---
          duration_ms: 9782.952479
          type: 'test'
          ...
        # Subtest: should use the repo of the current folder when git variables name another one
        ok 4 - should use the repo of the current folder when git variables name another one
          ---
          duration_ms: 9614.724129
          type: 'test'
          ...
        # Subtest: should run nothing when another program imports the file
        ok 5 - should run nothing when another program imports the file
          ---
          duration_ms: 9016.944211
          type: 'test'
          ...
        # Subtest: should score every skill for the commit when all cases ran
        ok 6 - should score every skill for the commit when all cases ran
          ---
          duration_ms: 15839.660741
          type: 'test'
          ...
        # Subtest: should ask each case one time with the fixed settings when no case is unstable
        ok 7 - should ask each case one time with the fixed settings when no case is unstable
          ---
          duration_ms: 15839.542879
          type: 'test'
          ...
        # Subtest: should record the model and the Claude Code version when a table is written
        ok 8 - should record the model and the Claude Code version when a table is written
          ---
          duration_ms: 15839.378167
          type: 'test'
          ...
        # Subtest: should print no hidden case name and no hidden prompt when any command runs
        ok 9 - should print no hidden case name and no hidden prompt when any command runs
          ---
          duration_ms: 15839.302326
          type: 'test'
          ...
        # Subtest: should commit the raw output to the hidden repo when a run is saved
        ok 10 - should commit the raw output to the hidden repo when a run is saved
          ---
          duration_ms: 15839.193695
          type: 'test'
          ...
        # Subtest: should write the commit, the hashes and the scores when a saved run becomes the baseline
        ok 11 - should write the commit, the hashes and the scores when a saved run becomes the baseline
          ---
          duration_ms: 15839.115725
          type: 'test'
          ...
        # Subtest: should refuse the baseline when the run is not saved yet
        ok 12 - should refuse the baseline when the run is not saved yet
          ---
          duration_ms: 15839.075057
          type: 'test'
          ...
        # Subtest: should refuse the baseline and keep the old one when the run used a damage
        ok 13 - should refuse the baseline and keep the old one when the run used a damage
          ---
          duration_ms: 15839.046951
          type: 'test'
          ...
        # Subtest: should say same for every skill when an unchanged copy is compared
        ok 14 - should say same for every skill when an unchanged copy is compared
          ---
          duration_ms: 15839.018602
          type: 'test'
          ...
        # Subtest: should say lower for the skill when its text is damaged
        ok 15 - should say lower for the skill when its text is damaged
          ---
          duration_ms: 15838.976445
          type: 'test'
          ...
        # Subtest: should name the damag
... [cut: the output was 14620 chars; the first and last 4000 are kept] ...
ok 7 - should name what is missing when the run, the baseline or the hidden folder is gone
          ---
          duration_ms: 6672.891886
          type: 'test'
          ...
        # Subtest: should use the claude of the PATH and the cache of the home folder when no variable is set
        ok 8 - should use the claude of the PATH and the cache of the home folder when no variable is set
          ---
          duration_ms: 3161.58714
          type: 'test'
          ...
        # Subtest: should tell the name of an error that has no code when a file has the wrong form
        ok 9 - should tell the name of an error that has no code when a file has the wrong form
          ---
          duration_ms: 2962.094335
          type: 'test'
          ...
        # Subtest: should mark for cases only and remove the mark when the exam is opened without hidden and closed
        ok 10 - should mark for cases only and remove the mark when the exam is opened without hidden and closed
          ---
          duration_ms: 3760.206919
          type: 'test'
          ...
        # Subtest: should refuse the damage and ask nothing when its text is not there exactly once
        ok 11 - should refuse the damage and ask nothing when its text is not there exactly once
          ---
          duration_ms: 6072.455519
          type: 'test'
          ...
        # Subtest: should refuse to save when the hidden repo has other changes
        ok 12 - should refuse to save when the hidden repo has other changes
          ---
          duration_ms: 6966.71459
          type: 'test'
          ...
        # Subtest: should leave no copy and refuse the baseline when the hidden repo refuses the commit
        ok 13 - should leave no copy and refuse the baseline when the hidden repo refuses the commit
          ---
          duration_ms: 7842.112675
          type: 'test'
          ...
        # Subtest: should name no hidden case when one of them is broken
        ok 14 - should name no hidden case when one of them is broken
          ---
          duration_ms: 1848.441836
          type: 'test'
          ...
        # Subtest: should tell only the kind of the error when the cases cannot be read
        ok 15 - should tell only the kind of the error when the cases cannot be read
          ---
          duration_ms: 1650.153936
          type: 'test'
          ...
        # Subtest: should start again when the saved state cannot be read
        ok 16 - should start again when the saved state cannot be read
          ---
          duration_ms: 4148.780444
          type: 'test'
          ...
        # Subtest: should stop the program that it started and release the lock when it gets a stop signal
        ok 17 - should stop the program that it started and release the lock when it gets a stop signal
          ---
          duration_ms: 4482.183556
          type: 'test'
          ...
        # Subtest: should refuse the baseline when the run has only one skill
        ok 18 - should refuse the baseline when the run has only one skill
          ---
          duration_ms: 6001.658432
          type: 'test'
          ...
        # Subtest: should exit 2 when the command, a flag, the commit or a setting is wrong
        ok 19 - should exit 2 when the command, a flag, the commit or a setting is wrong
          ---
          duration_ms: 6508.020684
          type: 'test'
          ...
        # Subtest: should read the skills of the named commit when the work tree has other text
        ok 20 - should read the skills of the named commit when the work tree has other text
          ---
          duration_ms: 3098.714072
          type: 'test'
          ...
        1..20
    ok 6 - commands that refuse
      ---
      duration_ms: 15480.565367
      type: 'suite'
      ...
    1..6
ok 1 - exam commands
  ---
  duration_ms: 16786.290685
  type: 'suite'
  ...
1..1
# tests 51
# suites 7
# pass 51
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 17744.181524
```

## Model
<!-- verify: written by verify.mjs; sha256:8968558d7ca49720 -->
env: cloud (local shell)
run: node --test tools/exam/settings.test.mjs tools/exam/table.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Model
```
TAP version 13
# Subtest: exam settings
    # Subtest: should name one fixed model and lock the exam files when this repo is read
    ok 1 - should name one fixed model and lock the exam files when this repo is read
      ---
      duration_ms: 1.043672
      type: 'test'
      ...
    # Subtest: should return every key as written when all keys are valid
    ok 2 - should return every key as written when all keys are valid
      ---
      duration_ms: 1.101084
      type: 'test'
      ...
    # Subtest: should throw naming the key when a required key is missing
    ok 3 - should throw naming the key when a required key is missing
      ---
      duration_ms: 2.27581
      type: 'test'
      ...
    # Subtest: should throw naming the key when a key is unknown
    ok 4 - should throw naming the key when a key is unknown
      ---
      duration_ms: 0.345468
      type: 'test'
      ...
    # Subtest: should throw naming the key when a value has the wrong type or range
    ok 5 - should throw naming the key when a value has the wrong type or range
      ---
      duration_ms: 9.206577
      type: 'test'
      ...
    # Subtest: should accept the limits when concurrency is 1 or 8 and the counts are 1
    ok 6 - should accept the limits when concurrency is 1 or 8 and the counts are 1
      ---
      duration_ms: 0.603304
      type: 'test'
      ...
    # Subtest: should throw a SettingsError when the file is missing, not JSON or not an object
    ok 7 - should throw a SettingsError when the file is missing, not JSON or not an object
      ---
      duration_ms: 0.799078
      type: 'test'
      ...
    1..7
ok 1 - exam settings
  ---
  duration_ms: 18.919263
  type: 'suite'
  ...
# Subtest: skill hash
    # Subtest: should give 64 hex characters that stay the same when nothing changed
    ok 1 - should give 64 hex characters that stay the same when nothing changed
      ---
      duration_ms: 1.331327
      type: 'test'
      ...
    # Subtest: should change when a byte, a path or a file of the skill or a rule changes
    ok 2 - should change when a byte, a path or a file of the skill or a rule changes
      ---
      duration_ms: 0.481204
      type: 'test'
      ...
    # Subtest: should change when bytes move from one file to the next
    ok 3 - should change when bytes move from one file to the next
      ---
      duration_ms: 0.245802
      type: 'test'
      ...
    # Subtest: should stay the same when only tests, fixtures, evals.json or other folders change
    ok 4 - should stay the same when only tests, fixtures, evals.json or other folders change
      ---
      duration_ms: 1.326851
      type: 'test'
      ...
    # Subtest: should not depend on the file order when the files are random
    ok 5 - should not depend on the file order when the files are random
      ---
      duration_ms: 11.931848
      type: 'test'
      ...
    1..5
ok 2 - skill hash
  ---
  duration_ms: 18.387972
  type: 'suite'
  ...
# Subtest: case scores
    # Subtest: should give the part of the runs that passed when some runs are only partly right
    ok 1 - should give the part of the runs that passed when some runs are only partly right
      ---
      duration_ms: 0.333995
      type: 'test'
      ...
    # Subtest: should call a case unstable only when its runs do not all pass or all fail
    ok 2 - should call a case unstable only when its runs do not all pass or all fail
      ---
      duration_ms: 0.181431
      type: 'test'
      ...
    1..2
ok 3 - case scores
  ---
  duration_ms: 0.75173
  type: 'suite'
  ...
# Subtest: score table
    # Subtest: should record the commit, the model, the version and a score per skill when all cases ran
    ok 1 - should record the commit, the model, the version and a score per skill when all cases ran
      ---
      duration_ms: 1.300447
      type: 'test'
      ...
    # Subtest: should hold no hidden case name when the table is built
    ok 2 - should hold no hidden case name when the table is built
... [cut: the output was 9756 chars; the first and last 4000 are kept] ...
e is no skill or a side of a skill has no case at all
    ok 10 - should not be complete when there is no skill or a side of a skill has no case at all
      ---
      duration_ms: 0.129864
      type: 'test'
      ...
    1..10
ok 4 - score table
  ---
  duration_ms: 3.214887
  type: 'suite'
  ...
# Subtest: comparing two tables
    # Subtest: should say lower when the practice or the hidden score fell by more than the noise
    ok 1 - should say lower when the practice or the hidden score fell by more than the noise
      ---
      duration_ms: 0.600301
      type: 'test'
      ...
    # Subtest: should say higher when the practice score rose by more than the noise
    ok 2 - should say higher when the practice score rose by more than the noise
      ---
      duration_ms: 0.142914
      type: 'test'
      ...
    # Subtest: should say same when the change is exactly the noise
    ok 3 - should say same when the change is exactly the noise
      ---
      duration_ms: 0.29679
      type: 'test'
      ...
    # Subtest: should say same when one run of a stable case fails
    ok 4 - should say same when one run of a stable case fails
      ---
      duration_ms: 0.259982
      type: 'test'
      ...
    # Subtest: should say lower when half of the runs of one case are only partly right
    ok 5 - should say lower when half of the runs of one case are only partly right
      ---
      duration_ms: 0.187621
      type: 'test'
      ...
    # Subtest: should refuse the compare when the cases changed after the baseline
    ok 6 - should refuse the compare when the cases changed after the baseline
      ---
      duration_ms: 0.1776
      type: 'test'
      ...
    # Subtest: should use the noise of the baseline when the new table has more noise
    ok 7 - should use the noise of the baseline when the new table has more noise
      ---
      duration_ms: 0.072082
      type: 'test'
      ...
    # Subtest: should say lower and list the case when a case that always passed now passes 1 of 3 or less
    ok 8 - should say lower and list the case when a case that always passed now passes 1 of 3 or less
      ---
      duration_ms: 0.128942
      type: 'test'
      ...
    # Subtest: should not list a case when it still passes half of its runs or did not always pass before
    ok 9 - should not list a case when it still passes half of its runs or did not always pass before
      ---
      duration_ms: 0.097508
      type: 'test'
      ...
    # Subtest: should refuse the compare when the models or the minor versions differ
    ok 10 - should refuse the compare when the models or the minor versions differ
      ---
      duration_ms: 0.21079
      type: 'test'
      ...
    # Subtest: should compare when only the patch version differs
    ok 11 - should compare when only the patch version differs
      ---
      duration_ms: 0.087507
      type: 'test'
      ...
    # Subtest: should refuse the compare when either table is not complete
    ok 12 - should refuse the compare when either table is not complete
      ---
      duration_ms: 0.148679
      type: 'test'
      ...
    # Subtest: should refuse the compare and name the skill when the baseline does not have it
    ok 13 - should refuse the compare and name the skill when the baseline does not have it
      ---
      duration_ms: 0.081786
      type: 'test'
      ...
    # Subtest: should leave a skill out when only the baseline has it
    ok 14 - should leave a skill out when only the baseline has it
      ---
      duration_ms: 0.078209
      type: 'test'
      ...
    # Subtest: should always say same when a random table is compared with itself
    ok 15 - should always say same when a random table is compared with itself
      ---
      duration_ms: 25.01797
      type: 'test'
      ...
    1..15
ok 5 - comparing two tables
  ---
  duration_ms: 27.880682
  type: 'suite'
  ...
1..5
# tests 39
# suites 5
# pass 39
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 155.324144
```

## Baseline
<!-- verify: written by verify.mjs; sha256:e74454ebf400998c -->
env: cloud (local shell)
run: node tools/exam/exam.mjs table-check --file tools/exam/baseline.json && node -e 'const b=JSON.parse(require("fs").readFileSync("tools/exam/baseline.json"));const s=Object.entries(b.skills);console.log("commit",b.commit,"model",b.model,"Claude Code",b.claudeVersion,"complete",b.complete);for(const [n,x] of s)console.log(n,x.hash.slice(0,12),"practice",x.practice.score,"in",x.practice.runs,"runs, hidden",x.hidden.score,"in",x.hidden.runs,"runs");console.log(s.filter(([,x])=>x.hidden.runs===6).length,"skills have 2 hidden cases with 3 runs each")'
result: pass
expect: exit 0; regex /"ok":true,"stale":\[\][\s\S]*complete true/
```
{"ok":true,"stale":[]}
commit 1c176fb3a314c1b74948c4be50759b9b16046fd2 model claude-opus-5-6 Claude Code 2.1.357 complete true
ai-code-delivery c5a623c1e043 practice 1 in 9 runs, hidden 1 in 6 runs
branch-summary b7a203abebe2 practice 1 in 9 runs, hidden 1 in 6 runs
definition-of-done 7a44edfdf0fc practice 1 in 9 runs, hidden 1 in 6 runs
dev-workflow 02ea6ca18145 practice 1 in 9 runs, hidden 1 in 6 runs
mutation d01db884e53b practice 1 in 9 runs, hidden 1 in 6 runs
paired-agent-tdd 87c32153994f practice 1 in 9 runs, hidden 1 in 6 runs
qa-sweep cad09d6ce4b6 practice 1 in 9 runs, hidden 1 in 6 runs
retro 99e010185775 practice 1 in 9 runs, hidden 1 in 6 runs
review-page 5307cb1edc52 practice 1 in 9 runs, hidden 1 in 6 runs
test-quality e9bd2e5b6f35 practice 1 in 9 runs, hidden 1 in 6 runs
ticket-writer 0dc245289944 practice 1 in 9 runs, hidden 1 in 6 runs
verify 4901c0677044 practice 1 in 9 runs, hidden 1 in 6 runs
work-summary-deck 79e366784585 practice 1 in 9 runs, hidden 1 in 6 runs
zero-trust-review 6237d8db1523 practice 1 in 9 runs, hidden 1 in 6 runs
14 skills have 2 hidden cases with 3 runs each
```

## Proof
<!-- verify: written by verify.mjs; sha256:6829a0eb684de7ff -->
env: cloud (local shell)
run: node --test tools/exam/exam.e2e.test.mjs tools/exam/table.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Proof
```
TAP version 13
# Subtest: exam commands
    # Subtest: one whole exam
        # Subtest: should mark the branch in the git config when the exam is opened
        ok 1 - should mark the branch in the git config when the exam is opened
          ---
          duration_ms: 16810.164321
          type: 'test'
          ...
        # Subtest: should pass the check when each skill has its cases
        ok 2 - should pass the check when each skill has its cases
          ---
          duration_ms: 16614.653639
          type: 'test'
          ...
        # Subtest: should count the practice cases of each skill when the check has no hidden folder
        ok 3 - should count the practice cases of each skill when the check has no hidden folder
          ---
          duration_ms: 10156.426747
          type: 'test'
          ...
        # Subtest: should use the repo of the current folder when git variables name another one
        ok 4 - should use the repo of the current folder when git variables name another one
          ---
          duration_ms: 9940.832306
          type: 'test'
          ...
        # Subtest: should run nothing when another program imports the file
        ok 5 - should run nothing when another program imports the file
          ---
          duration_ms: 9276.019176
          type: 'test'
          ...
        # Subtest: should score every skill for the commit when all cases ran
        ok 6 - should score every skill for the commit when all cases ran
          ---
          duration_ms: 15831.70658
          type: 'test'
          ...
        # Subtest: should ask each case one time with the fixed settings when no case is unstable
        ok 7 - should ask each case one time with the fixed settings when no case is unstable
          ---
          duration_ms: 15831.607616
          type: 'test'
          ...
        # Subtest: should record the model and the Claude Code version when a table is written
        ok 8 - should record the model and the Claude Code version when a table is written
          ---
          duration_ms: 15831.403164
          type: 'test'
          ...
        # Subtest: should print no hidden case name and no hidden prompt when any command runs
        ok 9 - should print no hidden case name and no hidden prompt when any command runs
          ---
          duration_ms: 15831.328235
          type: 'test'
          ...
        # Subtest: should commit the raw output to the hidden repo when a run is saved
        ok 10 - should commit the raw output to the hidden repo when a run is saved
          ---
          duration_ms: 15831.348113
          type: 'test'
          ...
        # Subtest: should write the commit, the hashes and the scores when a saved run becomes the baseline
        ok 11 - should write the commit, the hashes and the scores when a saved run becomes the baseline
          ---
          duration_ms: 15831.328344
          type: 'test'
          ...
        # Subtest: should refuse the baseline when the run is not saved yet
        ok 12 - should refuse the baseline when the run is not saved yet
          ---
          duration_ms: 15831.299774
          type: 'test'
          ...
        # Subtest: should refuse the baseline and keep the old one when the run used a damage
        ok 13 - should refuse the baseline and keep the old one when the run used a damage
          ---
          duration_ms: 15831.276522
          type: 'test'
          ...
        # Subtest: should say same for every skill when an unchanged copy is compared
        ok 14 - should say same for every skill when an unchanged copy is compared
          ---
          duration_ms: 15831.286199
          type: 'test'
          ...
        # Subtest: should say lower for the skill when its text is damaged
        ok 15 - should say lower for the skill when its text is damaged
          ---
          duration_ms: 15831.283445
          type: 'test'
          ...
        # Subtest: should name the damag
... [cut: the output was 22570 chars; the first and last 4000 are kept] ...
o skill or a side of a skill has no case at all
    ok 10 - should not be complete when there is no skill or a side of a skill has no case at all
      ---
      duration_ms: 0.160266
      type: 'test'
      ...
    1..10
ok 4 - score table
  ---
  duration_ms: 9.638399
  type: 'suite'
  ...
# Subtest: comparing two tables
    # Subtest: should say lower when the practice or the hidden score fell by more than the noise
    ok 1 - should say lower when the practice or the hidden score fell by more than the noise
      ---
      duration_ms: 1.560733
      type: 'test'
      ...
    # Subtest: should say higher when the practice score rose by more than the noise
    ok 2 - should say higher when the practice score rose by more than the noise
      ---
      duration_ms: 0.154485
      type: 'test'
      ...
    # Subtest: should say same when the change is exactly the noise
    ok 3 - should say same when the change is exactly the noise
      ---
      duration_ms: 0.293476
      type: 'test'
      ...
    # Subtest: should say same when one run of a stable case fails
    ok 4 - should say same when one run of a stable case fails
      ---
      duration_ms: 0.21714
      type: 'test'
      ...
    # Subtest: should say lower when half of the runs of one case are only partly right
    ok 5 - should say lower when half of the runs of one case are only partly right
      ---
      duration_ms: 0.238009
      type: 'test'
      ...
    # Subtest: should refuse the compare when the cases changed after the baseline
    ok 6 - should refuse the compare when the cases changed after the baseline
      ---
      duration_ms: 0.12699
      type: 'test'
      ...
    # Subtest: should use the noise of the baseline when the new table has more noise
    ok 7 - should use the noise of the baseline when the new table has more noise
      ---
      duration_ms: 0.073162
      type: 'test'
      ...
    # Subtest: should say lower and list the case when a case that always passed now passes 1 of 3 or less
    ok 8 - should say lower and list the case when a case that always passed now passes 1 of 3 or less
      ---
      duration_ms: 0.172417
      type: 'test'
      ...
    # Subtest: should not list a case when it still passes half of its runs or did not always pass before
    ok 9 - should not list a case when it still passes half of its runs or did not always pass before
      ---
      duration_ms: 0.087475
      type: 'test'
      ...
    # Subtest: should refuse the compare when the models or the minor versions differ
    ok 10 - should refuse the compare when the models or the minor versions differ
      ---
      duration_ms: 0.179488
      type: 'test'
      ...
    # Subtest: should compare when only the patch version differs
    ok 11 - should compare when only the patch version differs
      ---
      duration_ms: 0.126746
      type: 'test'
      ...
    # Subtest: should refuse the compare when either table is not complete
    ok 12 - should refuse the compare when either table is not complete
      ---
      duration_ms: 0.159511
      type: 'test'
      ...
    # Subtest: should refuse the compare and name the skill when the baseline does not have it
    ok 13 - should refuse the compare and name the skill when the baseline does not have it
      ---
      duration_ms: 0.087399
      type: 'test'
      ...
    # Subtest: should leave a skill out when only the baseline has it
    ok 14 - should leave a skill out when only the baseline has it
      ---
      duration_ms: 0.078192
      type: 'test'
      ...
    # Subtest: should always say same when a random table is compared with itself
    ok 15 - should always say same when a random table is compared with itself
      ---
      duration_ms: 40.287492
      type: 'test'
      ...
    1..15
ok 5 - comparing two tables
  ---
  duration_ms: 44.179055
  type: 'suite'
  ...
1..5
# tests 83
# suites 11
# pass 83
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 17842.319382
```

## Partial
<!-- verify: written by verify.mjs; sha256:d43a7118068c212b -->
env: cloud (local shell)
run: node --test tools/exam/exam.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Partial
```
TAP version 13
# Subtest: exam commands
    # Subtest: one whole exam
        # Subtest: should mark the branch in the git config when the exam is opened
        ok 1 - should mark the branch in the git config when the exam is opened
          ---
          duration_ms: 16905.261643
          type: 'test'
          ...
        # Subtest: should pass the check when each skill has its cases
        ok 2 - should pass the check when each skill has its cases
          ---
          duration_ms: 16760.817333
          type: 'test'
          ...
        # Subtest: should count the practice cases of each skill when the check has no hidden folder
        ok 3 - should count the practice cases of each skill when the check has no hidden folder
          ---
          duration_ms: 10670.631816
          type: 'test'
          ...
        # Subtest: should use the repo of the current folder when git variables name another one
        ok 4 - should use the repo of the current folder when git variables name another one
          ---
          duration_ms: 10462.536164
          type: 'test'
          ...
        # Subtest: should run nothing when another program imports the file
        ok 5 - should run nothing when another program imports the file
          ---
          duration_ms: 9689.739143
          type: 'test'
          ...
        # Subtest: should score every skill for the commit when all cases ran
        ok 6 - should score every skill for the commit when all cases ran
          ---
          duration_ms: 15978.716037
          type: 'test'
          ...
        # Subtest: should ask each case one time with the fixed settings when no case is unstable
        ok 7 - should ask each case one time with the fixed settings when no case is unstable
          ---
          duration_ms: 15978.655321
          type: 'test'
          ...
        # Subtest: should record the model and the Claude Code version when a table is written
        ok 8 - should record the model and the Claude Code version when a table is written
          ---
          duration_ms: 15978.503606
          type: 'test'
          ...
        # Subtest: should print no hidden case name and no hidden prompt when any command runs
        ok 9 - should print no hidden case name and no hidden prompt when any command runs
          ---
          duration_ms: 15978.373647
          type: 'test'
          ...
        # Subtest: should commit the raw output to the hidden repo when a run is saved
        ok 10 - should commit the raw output to the hidden repo when a run is saved
          ---
          duration_ms: 15978.333684
          type: 'test'
          ...
        # Subtest: should write the commit, the hashes and the scores when a saved run becomes the baseline
        ok 11 - should write the commit, the hashes and the scores when a saved run becomes the baseline
          ---
          duration_ms: 15978.361431
          type: 'test'
          ...
        # Subtest: should refuse the baseline when the run is not saved yet
        ok 12 - should refuse the baseline when the run is not saved yet
          ---
          duration_ms: 15978.347319
          type: 'test'
          ...
        # Subtest: should refuse the baseline and keep the old one when the run used a damage
        ok 13 - should refuse the baseline and keep the old one when the run used a damage
          ---
          duration_ms: 15978.326556
          type: 'test'
          ...
        # Subtest: should say same for every skill when an unchanged copy is compared
        ok 14 - should say same for every skill when an unchanged copy is compared
          ---
          duration_ms: 15978.311424
          type: 'test'
          ...
        # Subtest: should say lower for the skill when its text is damaged
        ok 15 - should say lower for the skill when its text is damaged
          ---
          duration_ms: 15978.288842
          type: 'test'
          ...
        # Subtest: should name the dam
... [cut: the output was 14622 chars; the first and last 4000 are kept] ...
k 7 - should name what is missing when the run, the baseline or the hidden folder is gone
          ---
          duration_ms: 7646.871413
          type: 'test'
          ...
        # Subtest: should use the claude of the PATH and the cache of the home folder when no variable is set
        ok 8 - should use the claude of the PATH and the cache of the home folder when no variable is set
          ---
          duration_ms: 3600.099028
          type: 'test'
          ...
        # Subtest: should tell the name of an error that has no code when a file has the wrong form
        ok 9 - should tell the name of an error that has no code when a file has the wrong form
          ---
          duration_ms: 3426.525018
          type: 'test'
          ...
        # Subtest: should mark for cases only and remove the mark when the exam is opened without hidden and closed
        ok 10 - should mark for cases only and remove the mark when the exam is opened without hidden and closed
          ---
          duration_ms: 4755.350872
          type: 'test'
          ...
        # Subtest: should refuse the damage and ask nothing when its text is not there exactly once
        ok 11 - should refuse the damage and ask nothing when its text is not there exactly once
          ---
          duration_ms: 6420.407084
          type: 'test'
          ...
        # Subtest: should refuse to save when the hidden repo has other changes
        ok 12 - should refuse to save when the hidden repo has other changes
          ---
          duration_ms: 7341.440592
          type: 'test'
          ...
        # Subtest: should leave no copy and refuse the baseline when the hidden repo refuses the commit
        ok 13 - should leave no copy and refuse the baseline when the hidden repo refuses the commit
          ---
          duration_ms: 7719.640893
          type: 'test'
          ...
        # Subtest: should name no hidden case when one of them is broken
        ok 14 - should name no hidden case when one of them is broken
          ---
          duration_ms: 2124.286879
          type: 'test'
          ...
        # Subtest: should tell only the kind of the error when the cases cannot be read
        ok 15 - should tell only the kind of the error when the cases cannot be read
          ---
          duration_ms: 1828.554965
          type: 'test'
          ...
        # Subtest: should start again when the saved state cannot be read
        ok 16 - should start again when the saved state cannot be read
          ---
          duration_ms: 5126.935639
          type: 'test'
          ...
        # Subtest: should stop the program that it started and release the lock when it gets a stop signal
        ok 17 - should stop the program that it started and release the lock when it gets a stop signal
          ---
          duration_ms: 5477.132459
          type: 'test'
          ...
        # Subtest: should refuse the baseline when the run has only one skill
        ok 18 - should refuse the baseline when the run has only one skill
          ---
          duration_ms: 6175.174835
          type: 'test'
          ...
        # Subtest: should exit 2 when the command, a flag, the commit or a setting is wrong
        ok 19 - should exit 2 when the command, a flag, the commit or a setting is wrong
          ---
          duration_ms: 6109.182484
          type: 'test'
          ...
        # Subtest: should read the skills of the named commit when the work tree has other text
        ok 20 - should read the skills of the named commit when the work tree has other text
          ---
          duration_ms: 2599.51181
          type: 'test'
          ...
        1..20
    ok 6 - commands that refuse
      ---
      duration_ms: 15693.423178
      type: 'suite'
      ...
    1..6
ok 1 - exam commands
  ---
  duration_ms: 16909.112214
  type: 'suite'
  ...
1..1
# tests 51
# suites 7
# pass 51
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 17948.191491
```

## Busy
<!-- verify: written by verify.mjs; sha256:9e2bcd1a6ef756f6 -->
env: cloud (local shell)
run: node --test tools/exam/runlock.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Busy
```
TAP version 13
# Subtest: one run at a time
    # Subtest: should give the lock again when the first run released it
    ok 1 - should give the lock again when the first run released it
      ---
      duration_ms: 1.448038
      type: 'test'
      ...
    # Subtest: should refuse and give the process id when a living run holds the lock
    ok 2 - should refuse and give the process id when a living run holds the lock
      ---
      duration_ms: 0.481264
      type: 'test'
      ...
    # Subtest: should refuse with the real process check when this process holds the lock
    ok 3 - should refuse with the real process check when this process holds the lock
      ---
      duration_ms: 0.901086
      type: 'test'
      ...
    1..3
ok 1 - one run at a time
  ---
  duration_ms: 3.879091
  type: 'suite'
  ...
# Subtest: a lock that was left behind
    # Subtest: should take the lock over when its process is dead
    ok 1 - should take the lock over when its process is dead
      ---
      duration_ms: 1.961252
      type: 'test'
      ...
    # Subtest: should see a dead process without help when the default check runs
    ok 2 - should see a dead process without help when the default check runs
      ---
      duration_ms: 34.856613
      type: 'test'
      ...
    # Subtest: should take the lock over when the lock file cannot be read
    ok 3 - should take the lock over when the lock file cannot be read
      ---
      duration_ms: 1.127002
      type: 'test'
      ...
    # Subtest: should take the lock over only when it is older than the limit
    ok 4 - should take the lock over only when it is older than the limit
      ---
      duration_ms: 0.848336
      type: 'test'
      ...
    # Subtest: should throw and leave no file when the disk cannot link files
    ok 5 - should throw and leave no file when the disk cannot link files
      ---
      duration_ms: 0.690127
      type: 'test'
      ...
    # Subtest: should try again when the other run releases the lock at the same moment
    ok 6 - should try again when the other run releases the lock at the same moment
      ---
      duration_ms: 0.339776
      type: 'test'
      ...
    # Subtest: should keep the lock of the new run when the old run releases late
    ok 7 - should keep the lock of the new run when the old run releases late
      ---
      duration_ms: 4.617366
      type: 'test'
      ...
    1..7
ok 2 - a lock that was left behind
  ---
  duration_ms: 47.999605
  type: 'suite'
  ...
# Subtest: several processes at the same time
    # Subtest: should give the lock to exactly one process when a free or a dead lock is raced for
    ok 1 - should give the lock to exactly one process when a free or a dead lock is raced for
      ---
      duration_ms: 346.99161
      type: 'test'
      ...
    1..1
ok 3 - several processes at the same time
  ---
  duration_ms: 347.141434
  type: 'suite'
  ...
1..3
# tests 11
# suites 3
# pass 11
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 515.57888
```

## LockHook
<!-- verify: written by verify.mjs; sha256:6fdf7126291c5dde -->
env: cloud (local shell)
run: node --test .claude/hooks/exam-guard.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with LockHook
```
TAP version 13
# Subtest: editing files
    # Subtest: should deny an edit of an exam file and name the open command when the branch has no mark
    ok 1 - should deny an edit of an exam file and name the open command when the branch has no mark
      ---
      duration_ms: 7.58996
      type: 'test'
      ...
    # Subtest: should deny an edit of a skill or a rule and name the close command when the branch is an exam branch
    ok 2 - should deny an edit of a skill or a rule and name the close command when the branch is an exam branch
      ---
      duration_ms: 3.725514
      type: 'test'
      ...
    # Subtest: should allow the edit when the file belongs to the side that the branch may change
    ok 3 - should allow the edit when the file belongs to the side that the branch may change
      ---
      duration_ms: 4.66276
      type: 'test'
      ...
    # Subtest: should deny every editing tool when it names an exam file
    ok 4 - should deny every editing tool when it names an exam file
      ---
      duration_ms: 0.705657
      type: 'test'
      ...
    # Subtest: should deny the edit when a link hides that the file is an exam file
    ok 5 - should deny the edit when a link hides that the file is an exam file
      ---
      duration_ms: 0.954
      type: 'test'
      ...
    1..5
ok 1 - editing files
  ---
  duration_ms: 18.62758
  type: 'suite'
  ...
# Subtest: writing with Bash
    # Subtest: should deny the command when it writes an exam file on a branch with no mark
    ok 1 - should deny the command when it writes an exam file on a branch with no mark
      ---
      duration_ms: 5.763536
      type: 'test'
      ...
    # Subtest: should deny the command when it writes a skill on an exam branch
    ok 2 - should deny the command when it writes a skill on an exam branch
      ---
      duration_ms: 2.125603
      type: 'test'
      ...
    # Subtest: should find the written file when quotes, escapes or joined redirects are in the command
    ok 3 - should find the written file when quotes, escapes or joined redirects are in the command
      ---
      duration_ms: 0.920717
      type: 'test'
      ...
    # Subtest: should allow the command when it only reads or writes the open side
    ok 4 - should allow the command when it only reads or writes the open side
      ---
      duration_ms: 2.748054
      type: 'test'
      ...
    1..4
ok 2 - writing with Bash
  ---
  duration_ms: 11.900791
  type: 'suite'
  ...
# Subtest: a call with a part missing
    # Subtest: should use the repo folder or allow the call when the cwd or the command is missing
    ok 1 - should use the repo folder or allow the call when the cwd or the command is missing
      ---
      duration_ms: 0.357328
      type: 'test'
      ...
    # Subtest: should print an answer only when it runs as a program and not when it is imported
    ok 2 - should print an answer only when it runs as a program and not when it is imported
      ---
      duration_ms: 113.645056
      type: 'test'
      ...
    1..2
ok 3 - a call with a part missing
  ---
  duration_ms: 114.186105
  type: 'suite'
  ...
# Subtest: the hidden cases
    # Subtest: should deny a clone, an attach or a read and name the open --hidden command when the mark is not hidden
    ok 1 - should deny a clone, an attach or a read and name the open --hidden command when the mark is not hidden
      ---
      duration_ms: 1.042866
      type: 'test'
      ...
    # Subtest: should allow the same calls when the exam is open with the hidden cases
    ok 2 - should allow the same calls when the exam is open with the hidden cases
      ---
      duration_ms: 0.606771
      type: 'test'
      ...
    # Subtest: should allow the call when the name is only text or belongs to the exam command
    ok 3 - should allow the call when the name is only text or belongs to the exam command
      ---
      duration_ms: 0.442947
      type: 'test'
      ...
    # Subtest: should deny the read when the command walks to the hidden cases in steps
    ok 4 - should deny the read when the command walks to the hidden cases in steps
      ---
      duration_ms: 0.62725
      type: 'test'
      ...
    # Subtest: should allow the command when the names are in a message, a pattern or a heredoc
    ok 5 - should allow the command when the names are in a message, a pattern or a heredoc
      ---
      duration_ms: 0.559033
      type: 'test'
      ...
    # Subtest: should answer in a short time when the command is very long
    ok 6 - should answer in a short time when the command is very long
      ---
      duration_ms: 145.687725
      type: 'test'
      ...
    # Subtest: should deny the read when a link leads to the hidden cases
    ok 7 - should deny the read when a link leads to the hidden cases
      ---
      duration_ms: 0.307468
      type: 'test'
      ...
    1..7
ok 4 - the hidden cases
  ---
  duration_ms: 149.500179
  type: 'suite'
  ...
# Subtest: the hook as a program
    # Subtest: should deny by the mark of the branch, exit 0 and let bad input pass when it reads stdin
    ok 1 - should deny by the mark of the branch, exit 0 and let bad input pass when it reads stdin
      ---
      duration_ms: 1698.845205
      type: 'test'
      ...
    1..1
ok 5 - the hook as a program
  ---
  duration_ms: 1698.93058
  type: 'suite'
  ...
1..5
# tests 19
# suites 5
# pass 19
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 2158.303923
```

## LockCi
<!-- verify: written by verify.mjs; sha256:1f7e8a68c0c7a399 -->
env: cloud (local shell)
run: node --test tools/exam/lock.test.mjs tools/exam/noship.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with LockCi
```
TAP version 13
# Subtest: path globs
    # Subtest: should match any depth for ** and one segment for * when a path is under the glob
    ok 1 - should match any depth for ** and one segment for * when a path is under the glob
      ---
      duration_ms: 0.840932
      type: 'test'
      ...
    # Subtest: should not match when only a part of the path fits the glob
    ok 2 - should not match when only a part of the path fits the glob
      ---
      duration_ms: 0.243968
      type: 'test'
      ...
    # Subtest: should read regex characters as plain text when a glob holds them
    ok 3 - should read regex characters as plain text when a glob holds them
      ---
      duration_ms: 0.143452
      type: 'test'
      ...
    1..3
ok 1 - path globs
  ---
  duration_ms: 6.453652
  type: 'suite'
  ...
# Subtest: lock verdict
    # Subtest: should be ok and list the files sorted when only one side changed
    ok 1 - should be ok and list the files sorted when only one side changed
      ---
      duration_ms: 5.182222
      type: 'test'
      ...
    # Subtest: should not be ok when both sides have a file
    ok 2 - should not be ok when both sides have a file
      ---
      duration_ms: 0.193862
      type: 'test'
      ...
    # Subtest: should count a file as locked only when it matches both globs
    ok 3 - should count a file as locked only when it matches both globs
      ---
      duration_ms: 0.171563
      type: 'test'
      ...
    # Subtest: should give the same answer for any order and swap the sides with the globs when the files are random
    ok 4 - should give the same answer for any order and swap the sides with the globs when the files are random
      ---
      duration_ms: 84.53491
      type: 'test'
      ...
    1..4
ok 2 - lock verdict
  ---
  duration_ms: 90.403447
  type: 'suite'
  ...
# Subtest: lock command line
    # Subtest: should exit 0 with one JSON line when the changed files are on one side
    ok 1 - should exit 0 with one JSON line when the changed files are on one side
      ---
      duration_ms: 52.163026
      type: 'test'
      ...
    # Subtest: should exit 1 and name both files and the fix when a skill and an exam file change together
    ok 2 - should exit 1 and name both files and the fix when a skill and an exam file change together
      ---
      duration_ms: 46.511302
      type: 'test'
      ...
    # Subtest: should exit 2 when fewer distinct files arrive than GitHub reports
    ok 3 - should exit 2 when fewer distinct files arrive than GitHub reports
      ---
      duration_ms: 163.783693
      type: 'test'
      ...
    # Subtest: should accept more lines than files when a rename gives both paths
    ok 4 - should accept more lines than files when a rename gives both paths
      ---
      duration_ms: 120.169693
      type: 'test'
      ...
    # Subtest: should exit 0 when no file changed and none is expected
    ok 5 - should exit 0 when no file changed and none is expected
      ---
      duration_ms: 42.165174
      type: 'test'
      ...
    # Subtest: should exit 2 when --expect is missing or not a number
    ok 6 - should exit 2 when --expect is missing or not a number
      ---
      duration_ms: 262.243796
      type: 'test'
      ...
    1..6
ok 3 - lock command line
  ---
  duration_ms: 687.376721
  type: 'suite'
  ...
# Subtest: what the plugin ships
    # Subtest: should not name the exam when the plugin manifest and its hooks are read
    ok 1 - should not name the exam when the plugin manifest and its hooks are read
      ---
      duration_ms: 7.266503
      type: 'test'
      ...
    # Subtest: should have no exam skill and no exam hook when the shipped folders are listed
    ok 2 - should have no exam skill and no exam hook when the shipped folders are listed
      ---
      duration_ms: 0.878203
      type: 'test'
      ...
    # Subtest: should have no exam flag when the README is read
    ok 3 - should have no exam flag when the README is read
      ---
      duration_ms: 0.220741
      type: 'test'
      ...
    # Subtest: should still hold the 57 old cases when the evals.json files are counted
    ok 4 - should still hold the 57 old cases when the evals.json files are counted
      ---
      duration_ms: 0.767996
      type: 'test'
      ...
    1..4
ok 4 - what the plugin ships
  ---
  duration_ms: 9.943404
  type: 'suite'
  ...
# Subtest: what CI runs
    # Subtest: should never start a real eval or hold a model key when any workflow is read
    ok 1 - should never start a real eval or hold a model key when any workflow is read
      ---
      duration_ms: 7.695943
      type: 'test'
      ...
    1..1
ok 5 - what CI runs
  ---
  duration_ms: 7.797595
  type: 'suite'
  ...
# Subtest: the lock workflow
    # Subtest: should run lock.mjs from main when a pull request changes
    ok 1 - should run lock.mjs from main when a pull request changes
      ---
      duration_ms: 1.37607
      type: 'test'
      ...
    # Subtest: should have read permission only when its permissions are read
    ok 2 - should have read permission only when its permissions are read
      ---
      duration_ms: 0.342256
      type: 'test'
      ...
    # Subtest: should never fetch the code of the pull request when its steps are read
    ok 3 - should never fetch the code of the pull request when its steps are read
      ---
      duration_ms: 0.248519
      type: 'test'
      ...
    1..3
ok 6 - the lock workflow
  ---
  duration_ms: 2.185516
  type: 'suite'
  ...
1..6
# tests 21
# suites 6
# pass 21
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 943.593474
```

## Catch
<!-- verify: written by verify.mjs; sha256:9e353ff86749ca07 -->
env: cloud (local shell)
run: for d in ~/.cache/exam-verify/runs/*/; do echo "$(basename $d) $(node tools/exam/exam.mjs compare --run $d 2>/dev/null)"; done | node -e 'const l=require("fs").readFileSync(0,"utf8").trim().split("\n").map(x=>[x.split(" ")[0],Object.entries(JSON.parse(x.slice(x.indexOf("{"))).skills)[0]]);for(const [n,[s,r]] of l)console.log(n,s,r.result,"practice",r.practice.join(" -> "),"hidden",r.hidden.join(" -> "));const n=(copy,w)=>l.filter(([d,[,r]])=>d.startsWith("copy-")===copy&&r.result===w).length;console.log("damaged and lower:",n(false,"lower"),"of 5; unchanged and same:",n(true,"same"),"of 5")'
result: pass
expect: exit 0; text "damaged and lower: 5 of 5; unchanged and same: 5 of 5"
```
copy-branch-summary branch-summary same practice 1 -> 1 hidden 1 -> 1
copy-definition-of-done definition-of-done same practice 1 -> 1 hidden 1 -> 1
copy-mutation mutation same practice 1 -> 1 hidden 1 -> 1
copy-ticket-writer ticket-writer same practice 1 -> 1 hidden 1 -> 1
copy-zero-trust-review zero-trust-review same practice 1 -> 1 hidden 1 -> 1
dod-question-block definition-of-done lower practice 1 -> 0.6667 hidden 1 -> 1
mutation-timeout mutation lower practice 1 -> 0.6667 hidden 1 -> 1
review-quick-files zero-trust-review lower practice 1 -> 0.6667 hidden 1 -> 1
summary-detached branch-summary lower practice 1 -> 0.6667 hidden 1 -> 1
ticket-unknown ticket-writer lower practice 1 -> 0.6667 hidden 1 -> 1
damaged and lower: 5 of 5; unchanged and same: 5 of 5
```

## NoShip
<!-- verify: written by verify.mjs; sha256:543905092c1af33f -->
env: cloud (local shell)
run: node --test tools/exam/noship.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with NoShip
```
TAP version 13
# Subtest: what the plugin ships
    # Subtest: should not name the exam when the plugin manifest and its hooks are read
    ok 1 - should not name the exam when the plugin manifest and its hooks are read
      ---
      duration_ms: 2.948706
      type: 'test'
      ...
    # Subtest: should have no exam skill and no exam hook when the shipped folders are listed
    ok 2 - should have no exam skill and no exam hook when the shipped folders are listed
      ---
      duration_ms: 0.85282
      type: 'test'
      ...
    # Subtest: should have no exam flag when the README is read
    ok 3 - should have no exam flag when the README is read
      ---
      duration_ms: 0.222233
      type: 'test'
      ...
    # Subtest: should still hold the 57 old cases when the evals.json files are counted
    ok 4 - should still hold the 57 old cases when the evals.json files are counted
      ---
      duration_ms: 3.694026
      type: 'test'
      ...
    1..4
ok 1 - what the plugin ships
  ---
  duration_ms: 9.040141
  type: 'suite'
  ...
# Subtest: what CI runs
    # Subtest: should never start a real eval or hold a model key when any workflow is read
    ok 1 - should never start a real eval or hold a model key when any workflow is read
      ---
      duration_ms: 0.839697
      type: 'test'
      ...
    1..1
ok 2 - what CI runs
  ---
  duration_ms: 1.997925
  type: 'suite'
  ...
# Subtest: the lock workflow
    # Subtest: should run lock.mjs from main when a pull request changes
    ok 1 - should run lock.mjs from main when a pull request changes
      ---
      duration_ms: 3.104364
      type: 'test'
      ...
    # Subtest: should have read permission only when its permissions are read
    ok 2 - should have read permission only when its permissions are read
      ---
      duration_ms: 0.341961
      type: 'test'
      ...
    # Subtest: should never fetch the code of the pull request when its steps are read
    ok 3 - should never fetch the code of the pull request when its steps are read
      ---
      duration_ms: 0.243013
      type: 'test'
      ...
    1..3
ok 3 - the lock workflow
  ---
  duration_ms: 3.91681
  type: 'suite'
  ...
1..3
# tests 8
# suites 3
# pass 8
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 130.967822
```

## CiFree
<!-- verify: written by verify.mjs; sha256:eadfffd6fd5ba003 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/0685c60e6ced50f63701435f569ee005470a62ae/check-runs (check "node 24 on ubuntu-latest (shard 1/2)")
result: pass
expect: exit 0
```
name: node 24 on ubuntu-latest (shard 1/2)
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/51362499605/job/158686186528
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:79f7e11adcceed96 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| skills with an eval that really runs | 0 of 14 | 14 of 14 | Cases, Hidden, Run, Baseline | met |
| skills damaged on purpose that the exam catches | 0 of 5 (no exam) | 5 of 5 | Catch | met |

## Limits of this exam

- Every skill scores 1.0, so the exam can show that a skill got worse, but not that it got better. A loop that adds text first needs a case that the skill fails.
- The practice cases caught all 5 damages. No hidden score fell.
- The score rule changed after the first real exam caught 4 of 5. The mutation damage and its copy ran again on the model after that change; the other 4 pairs keep their first runs.
- No run hit a usage limit, so that path is tested only with the fake claude.
- The exam-lock workflow reads its rules from main, so it starts to work only after this pull request is merged.
