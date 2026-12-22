# Verify: question-loop (ADR 0033)

## Commands
<!-- verify: written by verify.mjs; sha256:b7231a9569b441b2 -->
env: cloud (local shell)
run: node --test skills/review-page/review-page.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Commands
```
TAP version 13
# Subtest: check command
    # Subtest: should give the number of questions when the file is well formed
    ok 1 - should give the number of questions when the file is well formed
      ---
      duration_ms: 2.780904
      type: 'test'
      ...
    # Subtest: should give the number of questions when the file is JSON
    ok 2 - should give the number of questions when the file is JSON
      ---
      duration_ms: 3.597795
      type: 'test'
      ...
    # Subtest: should exit 1 with every error when the brief and a source are missing
    ok 3 - should exit 1 with every error when the brief and a source are missing
      ---
      duration_ms: 1.087294
      type: 'test'
      ...
    # Subtest: should exit 1 and name the key when the JSON has an unknown one
    ok 4 - should exit 1 and name the key when the JSON has an unknown one
      ---
      duration_ms: 0.436292
      type: 'test'
      ...
    # Subtest: should exit 1 and name the file when it cannot be read
    ok 5 - should exit 1 and name the file when it cannot be read
      ---
      duration_ms: 4.202306
      type: 'test'
      ...
    1..5
ok 1 - check command
  ---
  duration_ms: 12.828141
  type: 'suite'
  ...
# Subtest: usage
    # Subtest: should exit 2 with one error when the command line is wrong
    ok 1 - should exit 2 with one error when the command line is wrong
      ---
      duration_ms: 1.652201
      type: 'test'
      ...
    # Subtest: should exit 2 when the file name ends in neither .md nor .json
    ok 2 - should exit 2 when the file name ends in neither .md nor .json
      ---
      duration_ms: 4.854277
      type: 'test'
      ...
    # Subtest: should exit 2 and save nothing when REVIEW_PAGE_LANGUAGE is not a language code
    ok 3 - should exit 2 and save nothing when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 0.881369
      type: 'test'
      ...
    1..3
ok 2 - usage
  ---
  duration_ms: 7.635274
  type: 'suite'
  ...
# Subtest: page command
    # Subtest: should write the page next to the file when no answer is saved
    ok 1 - should write the page next to the file when no answer is saved
      ---
      duration_ms: 3.169567
      type: 'test'
      ...
    # Subtest: should write no page when a question is not complete
    ok 2 - should write no page when a question is not complete
      ---
      duration_ms: 9.663528
      type: 'test'
      ...
    # Subtest: should use the other folder and the other answers file when the options name them
    ok 3 - should use the other folder and the other answers file when the options name them
      ---
      duration_ms: 1.845384
      type: 'test'
      ...
    # Subtest: should show the brief first and the source in each question when it writes the page
    ok 4 - should show the brief first and the source in each question when it writes the page
      ---
      duration_ms: 8.116446
      type: 'test'
      ...
    # Subtest: should escape all text of the user when it holds HTML
    ok 5 - should escape all text of the user when it holds HTML
      ---
      duration_ms: 2.400463
      type: 'test'
      ...
    # Subtest: should give the same page bytes when the same questions come as Markdown and as JSON
    ok 6 - should give the same page bytes when the same questions come as Markdown and as JSON
      ---
      duration_ms: 10.290295
      type: 'test'
      ...
    1..6
ok 3 - page command
  ---
  duration_ms: 35.911595
  type: 'suite'
  ...
# Subtest: answered questions on the page
    # Subtest: should fold the answered question on top and mark the open one new when one answer is saved
    ok 1 - should fold the answered question on top and mark the open one new when one answer is saved
      ---
      duration_ms: 4.855051
      type: 'test'
      ...
    # Subtest: should mark no question new when no answer is saved for a question of the file
    ok 2 - should mark no question new when no answer is saved for a question of the file

... [cut: the output was 11016 chars; the first and last 4000 are kept] ...
ot set
    ok 1 - should write a thai page from the copy when the language is not set
      ---
      duration_ms: 5.881446
      type: 'test'
      ...
    # Subtest: should exit 3 and name the copy to write when there is none
    ok 2 - should exit 3 and name the copy to write when there is none
      ---
      duration_ms: 1.357803
      type: 'test'
      ...
    # Subtest: should look for the copy next to the page when the page goes to another folder
    ok 3 - should look for the copy next to the page when the page goes to another folder
      ---
      duration_ms: 3.66406
      type: 'test'
      ...
    # Subtest: should exit 1 with no page when the copy has other questions or letters
    ok 4 - should exit 1 with no page when the copy has other questions or letters
      ---
      duration_ms: 1.238279
      type: 'test'
      ...
    # Subtest: should ask for the copy again when the source changed after the copy was used
    ok 5 - should ask for the copy again when the source changed after the copy was used
      ---
      duration_ms: 3.641931
      type: 'test'
      ...
    # Subtest: should save the answers and exit 3 when the page waits for its copy
    ok 6 - should save the answers and exit 3 when the page waits for its copy
      ---
      duration_ms: 4.486642
      type: 'test'
      ...
    1..6
ok 6 - language of the page
  ---
  duration_ms: 20.508904
  type: 'suite'
  ...
# Subtest: running the CLI
    # Subtest: should print one JSON line and exit 0 when the command works
    ok 1 - should print one JSON line and exit 0 when the command works
      ---
      duration_ms: 60.270972
      type: 'test'
      ...
    # Subtest: should print the errors as one JSON line and exit 1 or 2 when the command fails
    ok 2 - should print the errors as one JSON line and exit 1 or 2 when the command fails
      ---
      duration_ms: 99.554413
      type: 'test'
      ...
    1..2
ok 7 - running the CLI
  ---
  duration_ms: 159.975257
  type: 'suite'
  ...
# Subtest: page that cannot be written
    # Subtest: should exit 1 and save nothing when the page or the answers folder is inside a git tree
    ok 1 - should exit 1 and save nothing when the page or the answers folder is inside a git tree
      ---
      duration_ms: 1.913453
      type: 'test'
      ...
    # Subtest: should say the answers are saved when only the page fails
    ok 2 - should say the answers are saved when only the page fails
      ---
      duration_ms: 0.925655
      type: 'test'
      ...
    # Subtest: should exit 1 with the error when the answers file cannot be written
    ok 3 - should exit 1 with the error when the answers file cannot be written
      ---
      duration_ms: 0.880187
      type: 'test'
      ...
    # Subtest: should refuse the copy when it lost the brief
    ok 4 - should refuse the copy when it lost the brief
      ---
      duration_ms: 0.647609
      type: 'test'
      ...
    # Subtest: should list what is wrong in the copy when the JSON copy cannot be read
    ok 5 - should list what is wrong in the copy when the JSON copy cannot be read
      ---
      duration_ms: 0.704025
      type: 'test'
      ...
    # Subtest: should name the three commands when the command is not one of them
    ok 6 - should name the three commands when the command is not one of them
      ---
      duration_ms: 0.268056
      type: 'test'
      ...
    1..6
ok 8 - page that cannot be written
  ---
  duration_ms: 6.075429
  type: 'suite'
  ...
# Subtest: docs of the question loop
    # Subtest: should show each command and every part of a question when SKILL.md explains the loop
    ok 1 - should show each command and every part of a question when SKILL.md explains the loop
      ---
      duration_ms: 29.14261
      type: 'test'
      ...
    1..1
ok 9 - docs of the question loop
  ---
  duration_ms: 29.232572
  type: 'suite'
  ...
1..9
# tests 42
# suites 9
# pass 42
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 752.795633
```

## Json
<!-- verify: written by verify.mjs; sha256:047194442eb46a93 -->
env: cloud (local shell)
run: node --test skills/review-page/questions.test.mjs skills/review-page/review-page.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Json
```
TAP version 13
# Subtest: reading questions as Markdown
    # Subtest: should read the brief over several lines and the source of each question when the Markdown has them
    ok 1 - should read the brief over several lines and the source of each question when the Markdown has them
      ---
      duration_ms: 1.44773
      type: 'test'
      ...
    # Subtest: should read the same questions when the lines end in CRLF
    ok 2 - should read the same questions when the lines end in CRLF
      ---
      duration_ms: 0.216869
      type: 'test'
      ...
    # Subtest: should read the brief when its text starts on the line after the word brief
    ok 3 - should read the brief when its text starts on the line after the word brief
      ---
      duration_ms: 0.128426
      type: 'test'
      ...
    # Subtest: should give an empty brief when no brief line stands before the first question
    ok 4 - should give an empty brief when no brief line stands before the first question
      ---
      duration_ms: 0.123576
      type: 'test'
      ...
    # Subtest: should give no brief and no question when the text is empty
    ok 5 - should give no brief and no question when the text is empty
      ---
      duration_ms: 0.075651
      type: 'test'
      ...
    1..5
ok 1 - reading questions as Markdown
  ---
  duration_ms: 2.673634
  type: 'suite'
  ...
# Subtest: reading questions as JSON
    # Subtest: should give the same document when the same questions are JSON
    ok 1 - should give the same document when the same questions are JSON
      ---
      duration_ms: 8.393243
      type: 'test'
      ...
    # Subtest: should read missing text keys as empty text when a JSON question leaves them out
    ok 2 - should read missing text keys as empty text when a JSON question leaves them out
      ---
      duration_ms: 0.388685
      type: 'test'
      ...
    # Subtest: should give only the parse error when the text is not JSON
    ok 3 - should give only the parse error when the text is not JSON
      ---
      duration_ms: 0.250362
      type: 'test'
      ...
    # Subtest: should name the wrong shape when the top level or the questions have the wrong type
    ok 4 - should name the wrong shape when the top level or the questions have the wrong type
      ---
      duration_ms: 0.217078
      type: 'test'
      ...
    # Subtest: should name each unknown key with its place when the JSON has one
    ok 5 - should name each unknown key with its place when the JSON has one
      ---
      duration_ms: 0.401461
      type: 'test'
      ...
    # Subtest: should call a key unknown when it is a name every JavaScript object has
    ok 6 - should call a key unknown when it is a name every JavaScript object has
      ---
      duration_ms: 0.081691
      type: 'test'
      ...
    # Subtest: should name the text key when its value is not text
    ok 7 - should name the text key when its value is not text
      ---
      duration_ms: 0.197325
      type: 'test'
      ...
    # Subtest: should name the list when pros, cons or options is not a list of the right things
    ok 8 - should name the list when pros, cons or options is not a list of the right things
      ---
      duration_ms: 6.59848
      type: 'test'
      ...
    # Subtest: should count from one when a question or an option is not an object
    ok 9 - should count from one when a question or an option is not an object
      ---
      duration_ms: 0.202165
      type: 'test'
      ...
    # Subtest: should name the question by its place when it has no usable id
    ok 10 - should name the question by its place when it has no usable id
      ---
      duration_ms: 0.098306
      type: 'test'
      ...
    1..10
ok 2 - reading questions as JSON
  ---
  duration_ms: 17.143943
  type: 'suite'
  ...
# Subtest: checking questions
    # Subtest: should give no error when every question is complete
    ok 1 - should give no error when every question is complete
      ---
      duration_ms: 0.
... [cut: the output was 20174 chars; the first and last 4000 are kept] ...
t
    ok 1 - should write a thai page from the copy when the language is not set
      ---
      duration_ms: 3.179755
      type: 'test'
      ...
    # Subtest: should exit 3 and name the copy to write when there is none
    ok 2 - should exit 3 and name the copy to write when there is none
      ---
      duration_ms: 1.11211
      type: 'test'
      ...
    # Subtest: should look for the copy next to the page when the page goes to another folder
    ok 3 - should look for the copy next to the page when the page goes to another folder
      ---
      duration_ms: 0.892157
      type: 'test'
      ...
    # Subtest: should exit 1 with no page when the copy has other questions or letters
    ok 4 - should exit 1 with no page when the copy has other questions or letters
      ---
      duration_ms: 0.649733
      type: 'test'
      ...
    # Subtest: should ask for the copy again when the source changed after the copy was used
    ok 5 - should ask for the copy again when the source changed after the copy was used
      ---
      duration_ms: 6.324255
      type: 'test'
      ...
    # Subtest: should save the answers and exit 3 when the page waits for its copy
    ok 6 - should save the answers and exit 3 when the page waits for its copy
      ---
      duration_ms: 0.767356
      type: 'test'
      ...
    1..6
ok 14 - language of the page
  ---
  duration_ms: 13.147964
  type: 'suite'
  ...
# Subtest: running the CLI
    # Subtest: should print one JSON line and exit 0 when the command works
    ok 1 - should print one JSON line and exit 0 when the command works
      ---
      duration_ms: 47.286138
      type: 'test'
      ...
    # Subtest: should print the errors as one JSON line and exit 1 or 2 when the command fails
    ok 2 - should print the errors as one JSON line and exit 1 or 2 when the command fails
      ---
      duration_ms: 95.827302
      type: 'test'
      ...
    1..2
ok 15 - running the CLI
  ---
  duration_ms: 143.29704
  type: 'suite'
  ...
# Subtest: page that cannot be written
    # Subtest: should exit 1 and save nothing when the page or the answers folder is inside a git tree
    ok 1 - should exit 1 and save nothing when the page or the answers folder is inside a git tree
      ---
      duration_ms: 28.205759
      type: 'test'
      ...
    # Subtest: should say the answers are saved when only the page fails
    ok 2 - should say the answers are saved when only the page fails
      ---
      duration_ms: 1.638789
      type: 'test'
      ...
    # Subtest: should exit 1 with the error when the answers file cannot be written
    ok 3 - should exit 1 with the error when the answers file cannot be written
      ---
      duration_ms: 1.006927
      type: 'test'
      ...
    # Subtest: should refuse the copy when it lost the brief
    ok 4 - should refuse the copy when it lost the brief
      ---
      duration_ms: 1.280105
      type: 'test'
      ...
    # Subtest: should list what is wrong in the copy when the JSON copy cannot be read
    ok 5 - should list what is wrong in the copy when the JSON copy cannot be read
      ---
      duration_ms: 0.550961
      type: 'test'
      ...
    # Subtest: should name the three commands when the command is not one of them
    ok 6 - should name the three commands when the command is not one of them
      ---
      duration_ms: 0.322032
      type: 'test'
      ...
    1..6
ok 16 - page that cannot be written
  ---
  duration_ms: 33.313656
  type: 'suite'
  ...
# Subtest: docs of the question loop
    # Subtest: should show each command and every part of a question when SKILL.md explains the loop
    ok 1 - should show each command and every part of a question when SKILL.md explains the loop
      ---
      duration_ms: 0.493505
      type: 'test'
      ...
    1..1
ok 17 - docs of the question loop
  ---
  duration_ms: 0.555031
  type: 'suite'
  ...
1..17
# tests 77
# suites 17
# pass 77
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 754.41793
```

## Brief
<!-- verify: written by verify.mjs; sha256:007365b343b8de78 -->
env: cloud (local shell)
run: node --test skills/review-page/questions.test.mjs skills/review-page/review-page.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Brief
```
TAP version 13
# Subtest: reading questions as Markdown
    # Subtest: should read the brief over several lines and the source of each question when the Markdown has them
    ok 1 - should read the brief over several lines and the source of each question when the Markdown has them
      ---
      duration_ms: 1.469927
      type: 'test'
      ...
    # Subtest: should read the same questions when the lines end in CRLF
    ok 2 - should read the same questions when the lines end in CRLF
      ---
      duration_ms: 0.315213
      type: 'test'
      ...
    # Subtest: should read the brief when its text starts on the line after the word brief
    ok 3 - should read the brief when its text starts on the line after the word brief
      ---
      duration_ms: 0.105586
      type: 'test'
      ...
    # Subtest: should give an empty brief when no brief line stands before the first question
    ok 4 - should give an empty brief when no brief line stands before the first question
      ---
      duration_ms: 0.120454
      type: 'test'
      ...
    # Subtest: should give no brief and no question when the text is empty
    ok 5 - should give no brief and no question when the text is empty
      ---
      duration_ms: 0.083327
      type: 'test'
      ...
    1..5
ok 1 - reading questions as Markdown
  ---
  duration_ms: 7.117307
  type: 'suite'
  ...
# Subtest: reading questions as JSON
    # Subtest: should give the same document when the same questions are JSON
    ok 1 - should give the same document when the same questions are JSON
      ---
      duration_ms: 0.778929
      type: 'test'
      ...
    # Subtest: should read missing text keys as empty text when a JSON question leaves them out
    ok 2 - should read missing text keys as empty text when a JSON question leaves them out
      ---
      duration_ms: 10.556462
      type: 'test'
      ...
    # Subtest: should give only the parse error when the text is not JSON
    ok 3 - should give only the parse error when the text is not JSON
      ---
      duration_ms: 0.328862
      type: 'test'
      ...
    # Subtest: should name the wrong shape when the top level or the questions have the wrong type
    ok 4 - should name the wrong shape when the top level or the questions have the wrong type
      ---
      duration_ms: 0.239249
      type: 'test'
      ...
    # Subtest: should name each unknown key with its place when the JSON has one
    ok 5 - should name each unknown key with its place when the JSON has one
      ---
      duration_ms: 0.401466
      type: 'test'
      ...
    # Subtest: should call a key unknown when it is a name every JavaScript object has
    ok 6 - should call a key unknown when it is a name every JavaScript object has
      ---
      duration_ms: 0.08264
      type: 'test'
      ...
    # Subtest: should name the text key when its value is not text
    ok 7 - should name the text key when its value is not text
      ---
      duration_ms: 0.206974
      type: 'test'
      ...
    # Subtest: should name the list when pros, cons or options is not a list of the right things
    ok 8 - should name the list when pros, cons or options is not a list of the right things
      ---
      duration_ms: 4.047042
      type: 'test'
      ...
    # Subtest: should count from one when a question or an option is not an object
    ok 9 - should count from one when a question or an option is not an object
      ---
      duration_ms: 1.305863
      type: 'test'
      ...
    # Subtest: should name the question by its place when it has no usable id
    ok 10 - should name the question by its place when it has no usable id
      ---
      duration_ms: 0.187267
      type: 'test'
      ...
    1..10
ok 2 - reading questions as JSON
  ---
  duration_ms: 18.498303
  type: 'suite'
  ...
# Subtest: checking questions
    # Subtest: should give no error when every question is complete
    ok 1 - should give no error when every question is complete
      ---
      duration_ms: 
... [cut: the output was 20174 chars; the first and last 4000 are kept] ...
et
    ok 1 - should write a thai page from the copy when the language is not set
      ---
      duration_ms: 3.48068
      type: 'test'
      ...
    # Subtest: should exit 3 and name the copy to write when there is none
    ok 2 - should exit 3 and name the copy to write when there is none
      ---
      duration_ms: 0.916017
      type: 'test'
      ...
    # Subtest: should look for the copy next to the page when the page goes to another folder
    ok 3 - should look for the copy next to the page when the page goes to another folder
      ---
      duration_ms: 1.361766
      type: 'test'
      ...
    # Subtest: should exit 1 with no page when the copy has other questions or letters
    ok 4 - should exit 1 with no page when the copy has other questions or letters
      ---
      duration_ms: 4.429992
      type: 'test'
      ...
    # Subtest: should ask for the copy again when the source changed after the copy was used
    ok 5 - should ask for the copy again when the source changed after the copy was used
      ---
      duration_ms: 3.483636
      type: 'test'
      ...
    # Subtest: should save the answers and exit 3 when the page waits for its copy
    ok 6 - should save the answers and exit 3 when the page waits for its copy
      ---
      duration_ms: 1.815037
      type: 'test'
      ...
    1..6
ok 14 - language of the page
  ---
  duration_ms: 15.78486
  type: 'suite'
  ...
# Subtest: running the CLI
    # Subtest: should print one JSON line and exit 0 when the command works
    ok 1 - should print one JSON line and exit 0 when the command works
      ---
      duration_ms: 51.157653
      type: 'test'
      ...
    # Subtest: should print the errors as one JSON line and exit 1 or 2 when the command fails
    ok 2 - should print the errors as one JSON line and exit 1 or 2 when the command fails
      ---
      duration_ms: 113.832573
      type: 'test'
      ...
    1..2
ok 15 - running the CLI
  ---
  duration_ms: 165.150021
  type: 'suite'
  ...
# Subtest: page that cannot be written
    # Subtest: should exit 1 and save nothing when the page or the answers folder is inside a git tree
    ok 1 - should exit 1 and save nothing when the page or the answers folder is inside a git tree
      ---
      duration_ms: 14.703687
      type: 'test'
      ...
    # Subtest: should say the answers are saved when only the page fails
    ok 2 - should say the answers are saved when only the page fails
      ---
      duration_ms: 6.024113
      type: 'test'
      ...
    # Subtest: should exit 1 with the error when the answers file cannot be written
    ok 3 - should exit 1 with the error when the answers file cannot be written
      ---
      duration_ms: 0.541451
      type: 'test'
      ...
    # Subtest: should refuse the copy when it lost the brief
    ok 4 - should refuse the copy when it lost the brief
      ---
      duration_ms: 0.913933
      type: 'test'
      ...
    # Subtest: should list what is wrong in the copy when the JSON copy cannot be read
    ok 5 - should list what is wrong in the copy when the JSON copy cannot be read
      ---
      duration_ms: 0.588147
      type: 'test'
      ...
    # Subtest: should name the three commands when the command is not one of them
    ok 6 - should name the three commands when the command is not one of them
      ---
      duration_ms: 0.252738
      type: 'test'
      ...
    1..6
ok 16 - page that cannot be written
  ---
  duration_ms: 23.250632
  type: 'suite'
  ...
# Subtest: docs of the question loop
    # Subtest: should show each command and every part of a question when SKILL.md explains the loop
    ok 1 - should show each command and every part of a question when SKILL.md explains the loop
      ---
      duration_ms: 2.297
      type: 'test'
      ...
    1..1
ok 17 - docs of the question loop
  ---
  duration_ms: 2.361757
  type: 'suite'
  ...
1..17
# tests 77
# suites 17
# pass 77
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 776.006834
```

## OldFiles
<!-- verify: written by verify.mjs; sha256:1fbb7d919937a5dc -->
env: cloud (local shell)
run: node /tmp/claude-0/-home-user/6bfab627-b406-56d3-b04a-65547cf71958/scratchpad/oldfile.mjs
result: pass
expect: exit 0; text "check and adr take it"
```
--- 1/3 DOD_QUESTIONS_CHECK_ENABLED unset (default true): exit 0 ---
questions exit 1: {"ok":false,"errors":["brief is missing: say what the work is, why, and link the ticket or the request","Q1 needs source: where the question comes from","Q1 needs doing: what we will do","Q1 needs why: why this must be decided now","Q1 needs gain: what the user gets once it is answered"]}
check exit 0
adr exit 0
old file: questions refuses it, check and adr take it
--- 2/3 DOD_QUESTIONS_CHECK_ENABLED=false: exit 0 ---
questions exit 0: {"ok":true,"questions":"/tmp/oldfile-dsdwS7/r/csv-2026-12-22T11-29-39.696Z-3242/questions.md","page":"/tmp/oldfile-dsdwS7/r/csv-2026-12-22T11-29-39.696Z-3242/questions.html","round":1,"answered":["Q1"],"open":[]}
check exit 0
adr exit 0
old file: questions takes it, check and adr take it
--- 3/3 DOD_QUESTIONS_CHECK_ENABLED=maybe (invalid): exit 1 ---
questions exit 2: dod: DOD_QUESTIONS_CHECK_ENABLED=maybe is not valid: use true or false
```

## NeedSkill
<!-- verify: written by verify.mjs; sha256:1e397dd806f1b1e9 -->
env: cloud (local shell)
run: node --test skills/definition-of-done/review-html.e2e.test.mjs skills/definition-of-done/approval.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with NeedSkill
```
TAP version 13
# warning: no HTML page: no page yet: write /tmp/dod-approval-ZMACoa/4/r/csv-2026-12-22T11-29-40.356Z-3346/0001-csv.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# warning: no HTML page: no page yet: write /tmp/dod-approval-ZMACoa/4/r/csv-2026-12-22T11-29-40.356Z-3346/interface.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# warning: no HTML page: no page yet: write /tmp/dod-approval-ZMACoa/8/r/csv-2026-12-22T11-29-40.719Z-3346/ticket-new.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# warning: no HTML page: no page yet: write /tmp/dod-approval-ZMACoa/8/r/csv-2026-12-22T11-29-40.719Z-3346/ticket-new.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# Subtest: interface page
    # Subtest: should write interface.html with the section, its diagram and an approve or change picker when adr-check passes
    ok 1 - should write interface.html with the section, its diagram and an approve or change picker when adr-check passes
      ---
      duration_ms: 57.911918
      type: 'test'
      ...
    # Subtest: should not approve when the Interface changed after its page was made
    ok 2 - should not approve when the Interface changed after its page was made
      ---
      duration_ms: 56.202218
      type: 'test'
      ...
    # Subtest: should write no page and say why when the Interface section is still empty
    ok 3 - should write no page and say why when the Interface section is still empty
      ---
      duration_ms: 76.053294
      type: 'test'
      ...
    # Subtest: should ask for the thai copy, then show it, when the page language is th
    ok 4 - should ask for the thai copy, then show it, when the page language is th
      ---
      duration_ms: 61.42122
      type: 'test'
      ...
    # Subtest: should add no field and write no page when DOD_REVIEW_HTML_ENABLED is false
    ok 5 - should add no field and write no page when DOD_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 83.866385
      type: 'test'
      ...
    1..5
ok 1 - interface page
  ---
  duration_ms: 336.359009
  type: 'suite'
  ...
# Subtest: ticket page
    # Subtest: should write ticket.html with the new text, the changed lines marked and the picker when ticket-check passes
    ok 1 - should write ticket.html with the new text, the changed lines marked and the picker when ticket-check passes
      ---
      duration_ms: 119.372816
      type: 'test'
      ...
    # Subtest: should write no ticket page when the new text dropped an original sentence
    ok 2 - should write no ticket page when the new text dropped an original sentence
      ---
      duration_ms: 63.908506
      type: 'test'
      ...
    # Subtest: should need no copy when the ticket is written in the page language, and one when it is not
    ok 3 - should need no copy when the ticket is written in the page language, and one when it is not
      ---
      duration_ms: 109.223633
      type: 'test'
      ...
    # Subtest: should write no page when ticket-check compares the posted ticket
    ok 4 - should write no page when ticket-check compares the posted ticket
      ---
      duration_ms: 66.927279
      type: 'test'
      ...
    1..4
ok 2 - ticket page
  ---
  duration_ms: 359.914772
  type: 'suite'
  ...
# Subtest: ticket approval line
    # Subtest: should let the guard pass the post when the line copied from the page is saved
    ok 1 - should let the guard pass the post when the line copied from the page is saved
      ---
      duration_ms: 265.530767
      type: 'test'
      ...
    # Subtest: should keep the post denied when one character of the ticket changed after the page
    ok 2 - should keep the post denied when one character of the ticket changed after the page
      ---
      duration_ms: 162.919815
      type: 'test'
      ...
    # Subtest: should deny the post again when the approved ticket changes or the user takes the approval back
    ok 3 - should deny the post again when the
... [cut: the output was 10850 chars; the first and last 4000 are kept] ...
te no Interface page when the draft lost an answer
      ---
      duration_ms: 1298.251501
      type: 'test'
      ...
    1..3
ok 5 - questions with the review-page skill
  ---
  duration_ms: 3762.31723
  type: 'suite'
  ...
# Subtest: dod review pages
    # Subtest: should write questions.html with a picker that preselects the recommended answers when questions pass
    ok 1 - should write questions.html with a picker that preselects the recommended answers when questions pass
      ---
      duration_ms: 236.523931
      type: 'test'
      ...
    # Subtest: should render the thai copy of the questions when questions.th.md is in the run folder
    ok 2 - should render the thai copy of the questions when questions.th.md is in the run folder
      ---
      duration_ms: 215.229779
      type: 'test'
      ...
    # Subtest: should write the confirm page next to the dod and the adr page in the run folder when check and adr pass
    ok 3 - should write the confirm page next to the dod and the adr page in the run folder when check and adr pass
      ---
      duration_ms: 837.001476
      type: 'test'
      ...
    # Subtest: should write no page and add no field when DOD_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when DOD_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 358.339842
      type: 'test'
      ...
    # Subtest: should stop questions with the install line and keep check working when the review-page skill is not installed
    ok 5 - should stop questions with the install line and keep check working when the review-page skill is not installed
      ---
      duration_ms: 2371.774604
      type: 'test'
      ...
    # Subtest: should write the questions page when only definition-of-done and review-page are installed
    ok 6 - should write the questions page when only definition-of-done and review-page are installed
      ---
      duration_ms: 219.430093
      type: 'test'
      ...
    # Subtest: should write the same Markdown bytes when DOD_REVIEW_HTML_ENABLED is true or false
    ok 7 - should write the same Markdown bytes when DOD_REVIEW_HTML_ENABLED is true or false
      ---
      duration_ms: 612.028907
      type: 'test'
      ...
    # Subtest: should write no page, name the thai copy to write and exit 3 when REVIEW_PAGE_LANGUAGE is unset and there is no copy
    ok 8 - should write no page, name the thai copy to write and exit 3 when REVIEW_PAGE_LANGUAGE is unset and there is no copy
      ---
      duration_ms: 323.389103
      type: 'test'
      ...
    # Subtest: should render english with no warning when REVIEW_PAGE_LANGUAGE is en even with a thai copy
    ok 9 - should render english with no warning when REVIEW_PAGE_LANGUAGE is en even with a thai copy
      ---
      duration_ms: 377.118074
      type: 'test'
      ...
    # Subtest: should stop with exit 2, name the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 10 - should stop with exit 2, name the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 229.053852
      type: 'test'
      ...
    # Subtest: should stop with exit 2 and name the fix when DOD_REVIEW_HTML_ENABLED has a bad value
    ok 11 - should stop with exit 2 and name the fix when DOD_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 273.093995
      type: 'test'
      ...
    1..11
ok 6 - dod review pages
  ---
  duration_ms: 6057.966061
  type: 'suite'
  ...
# Subtest: optionalModule
    # Subtest: should give the review-page module when it is installed and null when the module is not there
    ok 1 - should give the review-page module when it is installed and null when the module is not there
      ---
      duration_ms: 0.76822
      type: 'test'
      ...
    1..1
ok 7 - optionalModule
  ---
  duration_ms: 0.873182
  type: 'suite'
  ...
1..7
# tests 35
# suites 7
# pass 35
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 14609.797998
```

## Save
<!-- verify: written by verify.mjs; sha256:c8d033667053b867 -->
env: cloud (local shell)
run: node --test skills/review-page/answers.test.mjs skills/review-page/review-page.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Save
```
TAP version 13
# Subtest: reading an answer line
    # Subtest: should read each letter and keep each note word for word when the line has several answers
    ok 1 - should read each letter and keep each note word for word when the line has several answers
      ---
      duration_ms: 2.039815
      type: 'test'
      ...
    # Subtest: should split the answers when a semicolon or a newline stands between them
    ok 2 - should split the answers when a semicolon or a newline stands between them
      ---
      duration_ms: 0.377048
      type: 'test'
      ...
    # Subtest: should read the id and the option letter when they are lower case
    ok 3 - should read the id and the option letter when they are lower case
      ---
      duration_ms: 0.117954
      type: 'test'
      ...
    # Subtest: should give an empty note when nothing follows the colon
    ok 4 - should give an empty note when nothing follows the colon
      ---
      duration_ms: 0.146724
      type: 'test'
      ...
    # Subtest: should not start a new answer when a note names a question in the middle of a sentence
    ok 5 - should not start a new answer when a note names a question in the middle of a sentence
      ---
      duration_ms: 0.096743
      type: 'test'
      ...
    # Subtest: should read a quoted note without its quotes when the note holds another answer
    ok 6 - should read a quoted note without its quotes when the note holds another answer
      ---
      duration_ms: 0.208425
      type: 'test'
      ...
    # Subtest: should keep the quotes of a note when no other answer is inside them
    ok 7 - should keep the quotes of a note when no other answer is inside them
      ---
      duration_ms: 0.103335
      type: 'test'
      ...
    # Subtest: should read back what the page copies when a note holds text that looks like an answer
    ok 8 - should read back what the page copies when a note holds text that looks like an answer
      ---
      duration_ms: 0.294047
      type: 'test'
      ...
    # Subtest: should keep the words with no letter when the answer names no option
    ok 9 - should keep the words with no letter when the answer names no option
      ---
      duration_ms: 0.341944
      type: 'test'
      ...
    # Subtest: should pick the letter and ask to confirm when words follow it with no colon
    ok 10 - should pick the letter and ask to confirm when words follow it with no colon
      ---
      duration_ms: 0.26027
      type: 'test'
      ...
    # Subtest: should read words when a lower-case letter is a word or is no option
    ok 11 - should read words when a lower-case letter is a word or is no option
      ---
      duration_ms: 0.142717
      type: 'test'
      ...
    # Subtest: should say that there is no answer when the line has no question number
    ok 12 - should say that there is no answer when the line has no question number
      ---
      duration_ms: 0.270835
      type: 'test'
      ...
    # Subtest: should read nothing and name the question when it is there twice in one line
    ok 13 - should read nothing and name the question when it is there twice in one line
      ---
      duration_ms: 0.09381
      type: 'test'
      ...
    # Subtest: should read nothing and name the error when a question or an option is unknown
    ok 14 - should read nothing and name the error when a question or an option is unknown
      ---
      duration_ms: 0.061494
      type: 'test'
      ...
    # Subtest: should name the question when nothing follows it
    ok 15 - should name the question when nothing follows it
      ---
      duration_ms: 0.065645
      type: 'test'
      ...
    # Subtest: should refuse a range when one answer is given for several questions
    ok 16 - should refuse a range when one answer is given for several questions
      ---
      duration_ms: 0.080049
      type: 'test'
      ...
    # Subtest: should name the text when it stands before the first answer
    ok 17 - should name the text when
... [cut: the output was 24851 chars; the first and last 4000 are kept] ...
 - should write a thai page from the copy when the language is not set
      ---
      duration_ms: 15.383718
      type: 'test'
      ...
    # Subtest: should exit 3 and name the copy to write when there is none
    ok 2 - should exit 3 and name the copy to write when there is none
      ---
      duration_ms: 0.927202
      type: 'test'
      ...
    # Subtest: should look for the copy next to the page when the page goes to another folder
    ok 3 - should look for the copy next to the page when the page goes to another folder
      ---
      duration_ms: 0.323955
      type: 'test'
      ...
    # Subtest: should exit 1 with no page when the copy has other questions or letters
    ok 4 - should exit 1 with no page when the copy has other questions or letters
      ---
      duration_ms: 4.783431
      type: 'test'
      ...
    # Subtest: should ask for the copy again when the source changed after the copy was used
    ok 5 - should ask for the copy again when the source changed after the copy was used
      ---
      duration_ms: 1.888288
      type: 'test'
      ...
    # Subtest: should save the answers and exit 3 when the page waits for its copy
    ok 6 - should save the answers and exit 3 when the page waits for its copy
      ---
      duration_ms: 11.054382
      type: 'test'
      ...
    1..6
ok 14 - language of the page
  ---
  duration_ms: 34.581821
  type: 'suite'
  ...
# Subtest: running the CLI
    # Subtest: should print one JSON line and exit 0 when the command works
    ok 1 - should print one JSON line and exit 0 when the command works
      ---
      duration_ms: 192.110713
      type: 'test'
      ...
    # Subtest: should print the errors as one JSON line and exit 1 or 2 when the command fails
    ok 2 - should print the errors as one JSON line and exit 1 or 2 when the command fails
      ---
      duration_ms: 229.894307
      type: 'test'
      ...
    1..2
ok 15 - running the CLI
  ---
  duration_ms: 422.230523
  type: 'suite'
  ...
# Subtest: page that cannot be written
    # Subtest: should exit 1 and save nothing when the page or the answers folder is inside a git tree
    ok 1 - should exit 1 and save nothing when the page or the answers folder is inside a git tree
      ---
      duration_ms: 119.400719
      type: 'test'
      ...
    # Subtest: should say the answers are saved when only the page fails
    ok 2 - should say the answers are saved when only the page fails
      ---
      duration_ms: 1.362491
      type: 'test'
      ...
    # Subtest: should exit 1 with the error when the answers file cannot be written
    ok 3 - should exit 1 with the error when the answers file cannot be written
      ---
      duration_ms: 0.688325
      type: 'test'
      ...
    # Subtest: should refuse the copy when it lost the brief
    ok 4 - should refuse the copy when it lost the brief
      ---
      duration_ms: 0.462132
      type: 'test'
      ...
    # Subtest: should list what is wrong in the copy when the JSON copy cannot be read
    ok 5 - should list what is wrong in the copy when the JSON copy cannot be read
      ---
      duration_ms: 5.720552
      type: 'test'
      ...
    # Subtest: should name the three commands when the command is not one of them
    ok 6 - should name the three commands when the command is not one of them
      ---
      duration_ms: 0.851082
      type: 'test'
      ...
    1..6
ok 16 - page that cannot be written
  ---
  duration_ms: 128.746607
  type: 'suite'
  ...
# Subtest: docs of the question loop
    # Subtest: should show each command and every part of a question when SKILL.md explains the loop
    ok 1 - should show each command and every part of a question when SKILL.md explains the loop
      ---
      duration_ms: 0.436422
      type: 'test'
      ...
    1..1
ok 17 - docs of the question loop
  ---
  duration_ms: 0.496187
  type: 'suite'
  ...
1..17
# tests 97
# suites 17
# pass 97
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1116.250356
```

## Change
<!-- verify: written by verify.mjs; sha256:e97f70d3a80efa93 -->
env: cloud (local shell)
run: node --test skills/review-page/answers.test.mjs skills/review-page/review-page.test.mjs skills/definition-of-done/dodcheck.test.mjs skills/qa-sweep/findings.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Change
```
TAP version 13
# Subtest: should pass when every item and required section has a verbatim quote
ok 1 - should pass when every item and required section has a verbatim quote
  ---
  duration_ms: 2.509484
  type: 'test'
  ...
# Subtest: should refuse an item text when it ends with its own source ref (the ADR adds the ref again)
ok 2 - should refuse an item text when it ends with its own source ref (the ADR adds the ref again)
  ---
  duration_ms: 17.993619
  type: 'test'
  ...
# Subtest: should accept an item text when a ref is in the middle or the last bracket is not a ref
ok 3 - should accept an item text when a ref is in the middle or the last bracket is not a ref
  ---
  duration_ms: 0.273945
  type: 'test'
  ...
# Subtest: should list all five required sections when the required block is missing
ok 4 - should list all five required sections when the required block is missing
  ---
  duration_ms: 0.326806
  type: 'test'
  ...
# Subtest: should refuse a required section when it has no source, even if its value is "not relevant"
ok 5 - should refuse a required section when it has no source, even if its value is "not relevant"
  ---
  duration_ms: 0.288111
  type: 'test'
  ...
# Subtest: should refuse an item when its user quote is not in that answer
ok 6 - should refuse an item when its user quote is not in that answer
  ---
  duration_ms: 0.141685
  type: 'test'
  ...
# Subtest: should refuse an item when its ticket quote is not in ticket.md
ok 7 - should refuse an item when its ticket quote is not in ticket.md
  ---
  duration_ms: 0.178895
  type: 'test'
  ...
# Subtest: should refuse a spec quote when it is more than two lines from its ref
ok 8 - should refuse a spec quote when it is more than two lines from its ref
  ---
  duration_ms: 0.164575
  type: 'test'
  ...
# Subtest: should refuse a user source when it carries no question, since a bare "A" means nothing alone
ok 9 - should refuse a user source when it carries no question, since a bare "A" means nothing alone
  ---
  duration_ms: 0.309001
  type: 'test'
  ...
# Subtest: should refuse an assumed item when the user never accepted it in writing
ok 10 - should refuse an assumed item when the user never accepted it in writing
  ---
  duration_ms: 0.437951
  type: 'test'
  ...
# Subtest: should refuse an assumed item when the accepting answer does not name the item
ok 11 - should refuse an assumed item when the accepting answer does not name the item
  ---
  duration_ms: 0.417062
  type: 'test'
  ...
# Subtest: should pass an assumed item when the user accepted it by id in an answer
ok 12 - should pass an assumed item when the user accepted it by id in an answer
  ---
  duration_ms: 1.981544
  type: 'test'
  ...
# Subtest: should fail when a question is left unconfirmed, so a stopped grill cannot export
ok 13 - should fail when a question is left unconfirmed, so a stopped grill cannot export
  ---
  duration_ms: 0.16954
  type: 'test'
  ...
# Subtest: should refuse narrowed kinds when no reason is given
ok 14 - should refuse narrowed kinds when no reason is given
  ---
  duration_ms: 0.112923
  type: 'test'
  ...
# Subtest: should refuse ids that paired-agent-tdd cannot put in a test name, and repeated ids
ok 15 - should refuse ids that paired-agent-tdd cannot put in a test name, and repeated ids
  ---
  duration_ms: 0.119373
  type: 'test'
  ...
# Subtest: should refuse a slug when it could escape docs/dod
ok 16 - should refuse a slug when it could escape docs/dod
  ---
  duration_ms: 0.287836
  type: 'test'
  ...
# Subtest: should refuse an empty items list when nothing is defined
ok 17 - should refuse an empty items list when nothing is defined
  ---
  duration_ms: 3.537076
  type: 'test'
  ...
# Subtest: should export paired-agent-tdd dod[] when the DoD passes, with every source found in the source text
ok 18 - should export paired-agent-tdd dod[] when the DoD passes, with every source found in the source text
  ---
  duration_ms: 0.500891
  type: 'test'
  ...
# Subt
... [cut: the output was 42342 chars; the first and last 4000 are kept] ...
- should write a thai page from the copy when the language is not set
      ---
      duration_ms: 4.555517
      type: 'test'
      ...
    # Subtest: should exit 3 and name the copy to write when there is none
    ok 2 - should exit 3 and name the copy to write when there is none
      ---
      duration_ms: 5.192596
      type: 'test'
      ...
    # Subtest: should look for the copy next to the page when the page goes to another folder
    ok 3 - should look for the copy next to the page when the page goes to another folder
      ---
      duration_ms: 0.440028
      type: 'test'
      ...
    # Subtest: should exit 1 with no page when the copy has other questions or letters
    ok 4 - should exit 1 with no page when the copy has other questions or letters
      ---
      duration_ms: 7.432793
      type: 'test'
      ...
    # Subtest: should ask for the copy again when the source changed after the copy was used
    ok 5 - should ask for the copy again when the source changed after the copy was used
      ---
      duration_ms: 13.542896
      type: 'test'
      ...
    # Subtest: should save the answers and exit 3 when the page waits for its copy
    ok 6 - should save the answers and exit 3 when the page waits for its copy
      ---
      duration_ms: 4.666738
      type: 'test'
      ...
    1..6
ok 85 - language of the page
  ---
  duration_ms: 45.829575
  type: 'suite'
  ...
# Subtest: running the CLI
    # Subtest: should print one JSON line and exit 0 when the command works
    ok 1 - should print one JSON line and exit 0 when the command works
      ---
      duration_ms: 140.323136
      type: 'test'
      ...
    # Subtest: should print the errors as one JSON line and exit 1 or 2 when the command fails
    ok 2 - should print the errors as one JSON line and exit 1 or 2 when the command fails
      ---
      duration_ms: 274.141963
      type: 'test'
      ...
    1..2
ok 86 - running the CLI
  ---
  duration_ms: 414.609955
  type: 'suite'
  ...
# Subtest: page that cannot be written
    # Subtest: should exit 1 and save nothing when the page or the answers folder is inside a git tree
    ok 1 - should exit 1 and save nothing when the page or the answers folder is inside a git tree
      ---
      duration_ms: 7.383098
      type: 'test'
      ...
    # Subtest: should say the answers are saved when only the page fails
    ok 2 - should say the answers are saved when only the page fails
      ---
      duration_ms: 10.551389
      type: 'test'
      ...
    # Subtest: should exit 1 with the error when the answers file cannot be written
    ok 3 - should exit 1 with the error when the answers file cannot be written
      ---
      duration_ms: 7.371185
      type: 'test'
      ...
    # Subtest: should refuse the copy when it lost the brief
    ok 4 - should refuse the copy when it lost the brief
      ---
      duration_ms: 0.91949
      type: 'test'
      ...
    # Subtest: should list what is wrong in the copy when the JSON copy cannot be read
    ok 5 - should list what is wrong in the copy when the JSON copy cannot be read
      ---
      duration_ms: 0.814654
      type: 'test'
      ...
    # Subtest: should name the three commands when the command is not one of them
    ok 6 - should name the three commands when the command is not one of them
      ---
      duration_ms: 0.346268
      type: 'test'
      ...
    1..6
ok 87 - page that cannot be written
  ---
  duration_ms: 27.695733
  type: 'suite'
  ...
# Subtest: docs of the question loop
    # Subtest: should show each command and every part of a question when SKILL.md explains the loop
    ok 1 - should show each command and every part of a question when SKILL.md explains the loop
      ---
      duration_ms: 21.503847
      type: 'test'
      ...
    1..1
ok 88 - docs of the question loop
  ---
  duration_ms: 21.617385
  type: 'suite'
  ...
1..88
# tests 174
# suites 20
# pass 174
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 21332.241579
```

## Words
<!-- verify: written by verify.mjs; sha256:423eb055c08a2406 -->
env: cloud (local shell)
run: node --test skills/review-page/answers.test.mjs skills/review-page/review-page.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Words
```
TAP version 13
# Subtest: reading an answer line
    # Subtest: should read each letter and keep each note word for word when the line has several answers
    ok 1 - should read each letter and keep each note word for word when the line has several answers
      ---
      duration_ms: 1.83187
      type: 'test'
      ...
    # Subtest: should split the answers when a semicolon or a newline stands between them
    ok 2 - should split the answers when a semicolon or a newline stands between them
      ---
      duration_ms: 0.360996
      type: 'test'
      ...
    # Subtest: should read the id and the option letter when they are lower case
    ok 3 - should read the id and the option letter when they are lower case
      ---
      duration_ms: 0.099585
      type: 'test'
      ...
    # Subtest: should give an empty note when nothing follows the colon
    ok 4 - should give an empty note when nothing follows the colon
      ---
      duration_ms: 0.131853
      type: 'test'
      ...
    # Subtest: should not start a new answer when a note names a question in the middle of a sentence
    ok 5 - should not start a new answer when a note names a question in the middle of a sentence
      ---
      duration_ms: 0.093297
      type: 'test'
      ...
    # Subtest: should read a quoted note without its quotes when the note holds another answer
    ok 6 - should read a quoted note without its quotes when the note holds another answer
      ---
      duration_ms: 0.200028
      type: 'test'
      ...
    # Subtest: should keep the quotes of a note when no other answer is inside them
    ok 7 - should keep the quotes of a note when no other answer is inside them
      ---
      duration_ms: 0.09909
      type: 'test'
      ...
    # Subtest: should read back what the page copies when a note holds text that looks like an answer
    ok 8 - should read back what the page copies when a note holds text that looks like an answer
      ---
      duration_ms: 0.279542
      type: 'test'
      ...
    # Subtest: should keep the words with no letter when the answer names no option
    ok 9 - should keep the words with no letter when the answer names no option
      ---
      duration_ms: 0.337781
      type: 'test'
      ...
    # Subtest: should pick the letter and ask to confirm when words follow it with no colon
    ok 10 - should pick the letter and ask to confirm when words follow it with no colon
      ---
      duration_ms: 1.367086
      type: 'test'
      ...
    # Subtest: should read words when a lower-case letter is a word or is no option
    ok 11 - should read words when a lower-case letter is a word or is no option
      ---
      duration_ms: 0.127713
      type: 'test'
      ...
    # Subtest: should say that there is no answer when the line has no question number
    ok 12 - should say that there is no answer when the line has no question number
      ---
      duration_ms: 0.246026
      type: 'test'
      ...
    # Subtest: should read nothing and name the question when it is there twice in one line
    ok 13 - should read nothing and name the question when it is there twice in one line
      ---
      duration_ms: 0.088748
      type: 'test'
      ...
    # Subtest: should read nothing and name the error when a question or an option is unknown
    ok 14 - should read nothing and name the error when a question or an option is unknown
      ---
      duration_ms: 0.064125
      type: 'test'
      ...
    # Subtest: should name the question when nothing follows it
    ok 15 - should name the question when nothing follows it
      ---
      duration_ms: 0.064099
      type: 'test'
      ...
    # Subtest: should refuse a range when one answer is given for several questions
    ok 16 - should refuse a range when one answer is given for several questions
      ---
      duration_ms: 0.078269
      type: 'test'
      ...
    # Subtest: should name the text when it stands before the first answer
    ok 17 - should name the text when
... [cut: the output was 24850 chars; the first and last 4000 are kept] ...
- should write a thai page from the copy when the language is not set
      ---
      duration_ms: 6.439642
      type: 'test'
      ...
    # Subtest: should exit 3 and name the copy to write when there is none
    ok 2 - should exit 3 and name the copy to write when there is none
      ---
      duration_ms: 1.009504
      type: 'test'
      ...
    # Subtest: should look for the copy next to the page when the page goes to another folder
    ok 3 - should look for the copy next to the page when the page goes to another folder
      ---
      duration_ms: 0.437322
      type: 'test'
      ...
    # Subtest: should exit 1 with no page when the copy has other questions or letters
    ok 4 - should exit 1 with no page when the copy has other questions or letters
      ---
      duration_ms: 3.661205
      type: 'test'
      ...
    # Subtest: should ask for the copy again when the source changed after the copy was used
    ok 5 - should ask for the copy again when the source changed after the copy was used
      ---
      duration_ms: 7.074528
      type: 'test'
      ...
    # Subtest: should save the answers and exit 3 when the page waits for its copy
    ok 6 - should save the answers and exit 3 when the page waits for its copy
      ---
      duration_ms: 14.361408
      type: 'test'
      ...
    1..6
ok 14 - language of the page
  ---
  duration_ms: 33.291881
  type: 'suite'
  ...
# Subtest: running the CLI
    # Subtest: should print one JSON line and exit 0 when the command works
    ok 1 - should print one JSON line and exit 0 when the command works
      ---
      duration_ms: 245.556915
      type: 'test'
      ...
    # Subtest: should print the errors as one JSON line and exit 1 or 2 when the command fails
    ok 2 - should print the errors as one JSON line and exit 1 or 2 when the command fails
      ---
      duration_ms: 181.967447
      type: 'test'
      ...
    1..2
ok 15 - running the CLI
  ---
  duration_ms: 427.820724
  type: 'suite'
  ...
# Subtest: page that cannot be written
    # Subtest: should exit 1 and save nothing when the page or the answers folder is inside a git tree
    ok 1 - should exit 1 and save nothing when the page or the answers folder is inside a git tree
      ---
      duration_ms: 140.917531
      type: 'test'
      ...
    # Subtest: should say the answers are saved when only the page fails
    ok 2 - should say the answers are saved when only the page fails
      ---
      duration_ms: 5.134953
      type: 'test'
      ...
    # Subtest: should exit 1 with the error when the answers file cannot be written
    ok 3 - should exit 1 with the error when the answers file cannot be written
      ---
      duration_ms: 3.710853
      type: 'test'
      ...
    # Subtest: should refuse the copy when it lost the brief
    ok 4 - should refuse the copy when it lost the brief
      ---
      duration_ms: 23.338256
      type: 'test'
      ...
    # Subtest: should list what is wrong in the copy when the JSON copy cannot be read
    ok 5 - should list what is wrong in the copy when the JSON copy cannot be read
      ---
      duration_ms: 0.977754
      type: 'test'
      ...
    # Subtest: should name the three commands when the command is not one of them
    ok 6 - should name the three commands when the command is not one of them
      ---
      duration_ms: 0.360343
      type: 'test'
      ...
    1..6
ok 16 - page that cannot be written
  ---
  duration_ms: 175.710555
  type: 'suite'
  ...
# Subtest: docs of the question loop
    # Subtest: should show each command and every part of a question when SKILL.md explains the loop
    ok 1 - should show each command and every part of a question when SKILL.md explains the loop
      ---
      duration_ms: 55.927486
      type: 'test'
      ...
    1..1
ok 17 - docs of the question loop
  ---
  duration_ms: 56.014206
  type: 'suite'
  ...
1..17
# tests 97
# suites 17
# pass 97
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1442.42994
```

## Answered
<!-- verify: written by verify.mjs; sha256:70071e67c09af4db -->
env: cloud (local shell)
run: node --test skills/review-page/review-page.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Answered
```
TAP version 13
# Subtest: check command
    # Subtest: should give the number of questions when the file is well formed
    ok 1 - should give the number of questions when the file is well formed
      ---
      duration_ms: 2.903387
      type: 'test'
      ...
    # Subtest: should give the number of questions when the file is JSON
    ok 2 - should give the number of questions when the file is JSON
      ---
      duration_ms: 5.059146
      type: 'test'
      ...
    # Subtest: should exit 1 with every error when the brief and a source are missing
    ok 3 - should exit 1 with every error when the brief and a source are missing
      ---
      duration_ms: 1.528813
      type: 'test'
      ...
    # Subtest: should exit 1 and name the key when the JSON has an unknown one
    ok 4 - should exit 1 and name the key when the JSON has an unknown one
      ---
      duration_ms: 6.598531
      type: 'test'
      ...
    # Subtest: should exit 1 and name the file when it cannot be read
    ok 5 - should exit 1 and name the file when it cannot be read
      ---
      duration_ms: 1.155173
      type: 'test'
      ...
    1..5
ok 1 - check command
  ---
  duration_ms: 22.05783
  type: 'suite'
  ...
# Subtest: usage
    # Subtest: should exit 2 with one error when the command line is wrong
    ok 1 - should exit 2 with one error when the command line is wrong
      ---
      duration_ms: 2.193715
      type: 'test'
      ...
    # Subtest: should exit 2 when the file name ends in neither .md nor .json
    ok 2 - should exit 2 when the file name ends in neither .md nor .json
      ---
      duration_ms: 1.358254
      type: 'test'
      ...
    # Subtest: should exit 2 and save nothing when REVIEW_PAGE_LANGUAGE is not a language code
    ok 3 - should exit 2 and save nothing when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 1.673843
      type: 'test'
      ...
    1..3
ok 2 - usage
  ---
  duration_ms: 5.529042
  type: 'suite'
  ...
# Subtest: page command
    # Subtest: should write the page next to the file when no answer is saved
    ok 1 - should write the page next to the file when no answer is saved
      ---
      duration_ms: 5.684039
      type: 'test'
      ...
    # Subtest: should write no page when a question is not complete
    ok 2 - should write no page when a question is not complete
      ---
      duration_ms: 5.938593
      type: 'test'
      ...
    # Subtest: should use the other folder and the other answers file when the options name them
    ok 3 - should use the other folder and the other answers file when the options name them
      ---
      duration_ms: 158.491408
      type: 'test'
      ...
    # Subtest: should show the brief first and the source in each question when it writes the page
    ok 4 - should show the brief first and the source in each question when it writes the page
      ---
      duration_ms: 6.964031
      type: 'test'
      ...
    # Subtest: should escape all text of the user when it holds HTML
    ok 5 - should escape all text of the user when it holds HTML
      ---
      duration_ms: 1.171534
      type: 'test'
      ...
    # Subtest: should give the same page bytes when the same questions come as Markdown and as JSON
    ok 6 - should give the same page bytes when the same questions come as Markdown and as JSON
      ---
      duration_ms: 4.084428
      type: 'test'
      ...
    1..6
ok 3 - page command
  ---
  duration_ms: 182.694726
  type: 'suite'
  ...
# Subtest: answered questions on the page
    # Subtest: should fold the answered question on top and mark the open one new when one answer is saved
    ok 1 - should fold the answered question on top and mark the open one new when one answer is saved
      ---
      duration_ms: 1.029594
      type: 'test'
      ...
    # Subtest: should mark no question new when no answer is saved for a question of the file
    ok 2 - should mark no question new when no answer is saved for a question of the file
... [cut: the output was 11031 chars; the first and last 4000 are kept] ...
 1 - should write a thai page from the copy when the language is not set
      ---
      duration_ms: 9.246429
      type: 'test'
      ...
    # Subtest: should exit 3 and name the copy to write when there is none
    ok 2 - should exit 3 and name the copy to write when there is none
      ---
      duration_ms: 1.914703
      type: 'test'
      ...
    # Subtest: should look for the copy next to the page when the page goes to another folder
    ok 3 - should look for the copy next to the page when the page goes to another folder
      ---
      duration_ms: 2.130799
      type: 'test'
      ...
    # Subtest: should exit 1 with no page when the copy has other questions or letters
    ok 4 - should exit 1 with no page when the copy has other questions or letters
      ---
      duration_ms: 0.798734
      type: 'test'
      ...
    # Subtest: should ask for the copy again when the source changed after the copy was used
    ok 5 - should ask for the copy again when the source changed after the copy was used
      ---
      duration_ms: 3.618814
      type: 'test'
      ...
    # Subtest: should save the answers and exit 3 when the page waits for its copy
    ok 6 - should save the answers and exit 3 when the page waits for its copy
      ---
      duration_ms: 240.358695
      type: 'test'
      ...
    1..6
ok 6 - language of the page
  ---
  duration_ms: 258.416046
  type: 'suite'
  ...
# Subtest: running the CLI
    # Subtest: should print one JSON line and exit 0 when the command works
    ok 1 - should print one JSON line and exit 0 when the command works
      ---
      duration_ms: 496.01755
      type: 'test'
      ...
    # Subtest: should print the errors as one JSON line and exit 1 or 2 when the command fails
    ok 2 - should print the errors as one JSON line and exit 1 or 2 when the command fails
      ---
      duration_ms: 81.958041
      type: 'test'
      ...
    1..2
ok 7 - running the CLI
  ---
  duration_ms: 578.158758
  type: 'suite'
  ...
# Subtest: page that cannot be written
    # Subtest: should exit 1 and save nothing when the page or the answers folder is inside a git tree
    ok 1 - should exit 1 and save nothing when the page or the answers folder is inside a git tree
      ---
      duration_ms: 281.907734
      type: 'test'
      ...
    # Subtest: should say the answers are saved when only the page fails
    ok 2 - should say the answers are saved when only the page fails
      ---
      duration_ms: 42.848133
      type: 'test'
      ...
    # Subtest: should exit 1 with the error when the answers file cannot be written
    ok 3 - should exit 1 with the error when the answers file cannot be written
      ---
      duration_ms: 35.621283
      type: 'test'
      ...
    # Subtest: should refuse the copy when it lost the brief
    ok 4 - should refuse the copy when it lost the brief
      ---
      duration_ms: 118.62251
      type: 'test'
      ...
    # Subtest: should list what is wrong in the copy when the JSON copy cannot be read
    ok 5 - should list what is wrong in the copy when the JSON copy cannot be read
      ---
      duration_ms: 1.039808
      type: 'test'
      ...
    # Subtest: should name the three commands when the command is not one of them
    ok 6 - should name the three commands when the command is not one of them
      ---
      duration_ms: 0.425871
      type: 'test'
      ...
    1..6
ok 8 - page that cannot be written
  ---
  duration_ms: 481.621727
  type: 'suite'
  ...
# Subtest: docs of the question loop
    # Subtest: should show each command and every part of a question when SKILL.md explains the loop
    ok 1 - should show each command and every part of a question when SKILL.md explains the loop
      ---
      duration_ms: 26.609061
      type: 'test'
      ...
    1..1
ok 9 - docs of the question loop
  ---
  duration_ms: 26.739403
  type: 'suite'
  ...
1..9
# tests 42
# suites 9
# pass 42
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1841.725679
```

## Lang
<!-- verify: written by verify.mjs; sha256:225b52a91a32df9c -->
env: cloud (local shell)
run: node --test skills/review-page/review-page.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Lang
```
TAP version 13
# Subtest: check command
    # Subtest: should give the number of questions when the file is well formed
    ok 1 - should give the number of questions when the file is well formed
      ---
      duration_ms: 3.849108
      type: 'test'
      ...
    # Subtest: should give the number of questions when the file is JSON
    ok 2 - should give the number of questions when the file is JSON
      ---
      duration_ms: 35.956019
      type: 'test'
      ...
    # Subtest: should exit 1 with every error when the brief and a source are missing
    ok 3 - should exit 1 with every error when the brief and a source are missing
      ---
      duration_ms: 0.911037
      type: 'test'
      ...
    # Subtest: should exit 1 and name the key when the JSON has an unknown one
    ok 4 - should exit 1 and name the key when the JSON has an unknown one
      ---
      duration_ms: 0.835509
      type: 'test'
      ...
    # Subtest: should exit 1 and name the file when it cannot be read
    ok 5 - should exit 1 and name the file when it cannot be read
      ---
      duration_ms: 2.545178
      type: 'test'
      ...
    1..5
ok 1 - check command
  ---
  duration_ms: 45.248696
  type: 'suite'
  ...
# Subtest: usage
    # Subtest: should exit 2 with one error when the command line is wrong
    ok 1 - should exit 2 with one error when the command line is wrong
      ---
      duration_ms: 1.165518
      type: 'test'
      ...
    # Subtest: should exit 2 when the file name ends in neither .md nor .json
    ok 2 - should exit 2 when the file name ends in neither .md nor .json
      ---
      duration_ms: 2.378601
      type: 'test'
      ...
    # Subtest: should exit 2 and save nothing when REVIEW_PAGE_LANGUAGE is not a language code
    ok 3 - should exit 2 and save nothing when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 1.425406
      type: 'test'
      ...
    1..3
ok 2 - usage
  ---
  duration_ms: 5.274864
  type: 'suite'
  ...
# Subtest: page command
    # Subtest: should write the page next to the file when no answer is saved
    ok 1 - should write the page next to the file when no answer is saved
      ---
      duration_ms: 246.243457
      type: 'test'
      ...
    # Subtest: should write no page when a question is not complete
    ok 2 - should write no page when a question is not complete
      ---
      duration_ms: 446.931632
      type: 'test'
      ...
    # Subtest: should use the other folder and the other answers file when the options name them
    ok 3 - should use the other folder and the other answers file when the options name them
      ---
      duration_ms: 3.214484
      type: 'test'
      ...
    # Subtest: should show the brief first and the source in each question when it writes the page
    ok 4 - should show the brief first and the source in each question when it writes the page
      ---
      duration_ms: 196.126795
      type: 'test'
      ...
    # Subtest: should escape all text of the user when it holds HTML
    ok 5 - should escape all text of the user when it holds HTML
      ---
      duration_ms: 239.206379
      type: 'test'
      ...
    # Subtest: should give the same page bytes when the same questions come as Markdown and as JSON
    ok 6 - should give the same page bytes when the same questions come as Markdown and as JSON
      ---
      duration_ms: 19.087503
      type: 'test'
      ...
    1..6
ok 3 - page command
  ---
  duration_ms: 1151.380157
  type: 'suite'
  ...
# Subtest: answered questions on the page
    # Subtest: should fold the answered question on top and mark the open one new when one answer is saved
    ok 1 - should fold the answered question on top and mark the open one new when one answer is saved
      ---
      duration_ms: 32.355553
      type: 'test'
      ...
    # Subtest: should mark no question new when no answer is saved for a question of the file
    ok 2 - should mark no question new when no answer is saved for a question 
... [cut: the output was 11054 chars; the first and last 4000 are kept] ...
ould write a thai page from the copy when the language is not set
      ---
      duration_ms: 34.536751
      type: 'test'
      ...
    # Subtest: should exit 3 and name the copy to write when there is none
    ok 2 - should exit 3 and name the copy to write when there is none
      ---
      duration_ms: 130.094828
      type: 'test'
      ...
    # Subtest: should look for the copy next to the page when the page goes to another folder
    ok 3 - should look for the copy next to the page when the page goes to another folder
      ---
      duration_ms: 1.655399
      type: 'test'
      ...
    # Subtest: should exit 1 with no page when the copy has other questions or letters
    ok 4 - should exit 1 with no page when the copy has other questions or letters
      ---
      duration_ms: 1.511982
      type: 'test'
      ...
    # Subtest: should ask for the copy again when the source changed after the copy was used
    ok 5 - should ask for the copy again when the source changed after the copy was used
      ---
      duration_ms: 101.641202
      type: 'test'
      ...
    # Subtest: should save the answers and exit 3 when the page waits for its copy
    ok 6 - should save the answers and exit 3 when the page waits for its copy
      ---
      duration_ms: 2.021108
      type: 'test'
      ...
    1..6
ok 6 - language of the page
  ---
  duration_ms: 271.909111
  type: 'suite'
  ...
# Subtest: running the CLI
    # Subtest: should print one JSON line and exit 0 when the command works
    ok 1 - should print one JSON line and exit 0 when the command works
      ---
      duration_ms: 214.271925
      type: 'test'
      ...
    # Subtest: should print the errors as one JSON line and exit 1 or 2 when the command fails
    ok 2 - should print the errors as one JSON line and exit 1 or 2 when the command fails
      ---
      duration_ms: 144.406894
      type: 'test'
      ...
    1..2
ok 7 - running the CLI
  ---
  duration_ms: 358.828489
  type: 'suite'
  ...
# Subtest: page that cannot be written
    # Subtest: should exit 1 and save nothing when the page or the answers folder is inside a git tree
    ok 1 - should exit 1 and save nothing when the page or the answers folder is inside a git tree
      ---
      duration_ms: 170.225455
      type: 'test'
      ...
    # Subtest: should say the answers are saved when only the page fails
    ok 2 - should say the answers are saved when only the page fails
      ---
      duration_ms: 151.422353
      type: 'test'
      ...
    # Subtest: should exit 1 with the error when the answers file cannot be written
    ok 3 - should exit 1 with the error when the answers file cannot be written
      ---
      duration_ms: 170.822526
      type: 'test'
      ...
    # Subtest: should refuse the copy when it lost the brief
    ok 4 - should refuse the copy when it lost the brief
      ---
      duration_ms: 26.103156
      type: 'test'
      ...
    # Subtest: should list what is wrong in the copy when the JSON copy cannot be read
    ok 5 - should list what is wrong in the copy when the JSON copy cannot be read
      ---
      duration_ms: 402.68446
      type: 'test'
      ...
    # Subtest: should name the three commands when the command is not one of them
    ok 6 - should name the three commands when the command is not one of them
      ---
      duration_ms: 0.422797
      type: 'test'
      ...
    1..6
ok 8 - page that cannot be written
  ---
  duration_ms: 922.016226
  type: 'suite'
  ...
# Subtest: docs of the question loop
    # Subtest: should show each command and every part of a question when SKILL.md explains the loop
    ok 1 - should show each command and every part of a question when SKILL.md explains the loop
      ---
      duration_ms: 86.86658
      type: 'test'
      ...
    1..1
ok 9 - docs of the question loop
  ---
  duration_ms: 87.014412
  type: 'suite'
  ...
1..9
# tests 42
# suites 9
# pass 42
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 3788.384636
```

## Board
<!-- verify: written by verify.mjs; sha256:fab64a733ab125b3 -->
env: cloud (local shell)
run: node --test skills/dev-workflow/board.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Board
```
TAP version 13
# Subtest: concept board page
    # Subtest: should write board.html with the concept, the diagram and a picker over the variants when board.json is valid
    ok 1 - should write board.html with the concept, the diagram and a picker over the variants when board.json is valid
      ---
      duration_ms: 609.997376
      type: 'test'
      ...
    # Subtest: should refuse and write no page when board.json does not pass its check
    ok 2 - should refuse and write no page when board.json does not pass its check
      ---
      duration_ms: 454.931664
      type: 'test'
      ...
    # Subtest: should refuse when board.json is missing
    ok 3 - should refuse when board.json is missing
      ---
      duration_ms: 1132.035489
      type: 'test'
      ...
    # Subtest: should refuse with the parse error when board.json is not JSON
    ok 4 - should refuse with the parse error when board.json is not JSON
      ---
      duration_ms: 1299.001865
      type: 'test'
      ...
    # Subtest: should hand the page to the subagent with a warning when the page cannot be written
    ok 5 - should hand the page to the subagent with a warning when the page cannot be written
      ---
      duration_ms: 919.476111
      type: 'test'
      ...
    # Subtest: should write no page and ask for the thai copy again with exit 3 when the board changed after it was translated
    ok 6 - should write no page and ask for the thai copy again with exit 3 when the board changed after it was translated
      ---
      duration_ms: 1300.185246
      type: 'test'
      ...
    # Subtest: should refuse the copy and write no page when its variants, question or recommendation differ from board.json
    ok 7 - should refuse the copy and write no page when its variants, question or recommendation differ from board.json
      ---
      duration_ms: 1294.712019
      type: 'test'
      ...
    # Subtest: should hand the page to the subagent with a warning when the skill is installed without the review-page skill
    ok 8 - should hand the page to the subagent with a warning when the skill is installed without the review-page skill
      ---
      duration_ms: 2530.056488
      type: 'test'
      ...
    # Subtest: should hand the page to the subagent and write nothing when WORKFLOW_BOARD_HTML_ENABLED is false
    ok 9 - should hand the page to the subagent and write nothing when WORKFLOW_BOARD_HTML_ENABLED is false
      ---
      duration_ms: 1053.390871
      type: 'test'
      ...
    # Subtest: should exit 2 when WORKFLOW_BOARD_HTML_ENABLED has a bad value
    ok 10 - should exit 2 when WORKFLOW_BOARD_HTML_ENABLED has a bad value
      ---
      duration_ms: 825.387784
      type: 'test'
      ...
    # Subtest: should exit 3 naming board.th.json with no page, then render the thai copy, when REVIEW_PAGE_LANGUAGE is unset
    ok 11 - should exit 3 naming board.th.json with no page, then render the thai copy, when REVIEW_PAGE_LANGUAGE is unset
      ---
      duration_ms: 1267.237798
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 12 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 1573.770149
      type: 'test'
      ...
    1..12
ok 1 - concept board page
  ---
  duration_ms: 14261.800093
  type: 'suite'
  ...
# Subtest: boardPage
    # Subtest: should hand the page to the subagent with a warning and write no board.md when the review-page module is missing
    ok 1 - should hand the page to the subagent with a warning and write no board.md when the review-page module is missing
      ---
      duration_ms: 53.694777
      type: 'test'
      ...
    # Subtest: should title the page without a slug and draw no diagram when the board has neither
    ok 2 - should title the page without a slug and draw no diagram when the board has neither
      ---
      duration_ms: 4.965696
      type: 'test'
      ...
    1..2
ok 2 - boardPage
  ---
  duration_ms: 58.996024
  type: 'suite'
  ...
1..2
# tests 14
# suites 2
# pass 14
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 14530.713468
```

## Interface
<!-- verify: written by verify.mjs; sha256:c03d37d9a06f673d -->
env: cloud (local shell)
run: node --test skills/definition-of-done/approval.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Interface
```
TAP version 13
# warning: no HTML page: no page yet: write /tmp/dod-approval-K1ekUM/4/r/csv-2026-12-22T11-29-51.349Z-4792/0001-csv.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# warning: no HTML page: no page yet: write /tmp/dod-approval-K1ekUM/4/r/csv-2026-12-22T11-29-51.349Z-4792/interface.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# warning: no HTML page: no page yet: write /tmp/dod-approval-K1ekUM/8/r/csv-2026-12-22T11-29-57.560Z-4792/ticket-new.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# warning: no HTML page: no page yet: write /tmp/dod-approval-K1ekUM/8/r/csv-2026-12-22T11-29-57.560Z-4792/ticket-new.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# Subtest: interface page
    # Subtest: should write interface.html with the section, its diagram and an approve or change picker when adr-check passes
    ok 1 - should write interface.html with the section, its diagram and an approve or change picker when adr-check passes
      ---
      duration_ms: 1494.313028
      type: 'test'
      ...
    # Subtest: should not approve when the Interface changed after its page was made
    ok 2 - should not approve when the Interface changed after its page was made
      ---
      duration_ms: 1969.992336
      type: 'test'
      ...
    # Subtest: should write no page and say why when the Interface section is still empty
    ok 3 - should write no page and say why when the Interface section is still empty
      ---
      duration_ms: 1219.810183
      type: 'test'
      ...
    # Subtest: should ask for the thai copy, then show it, when the page language is th
    ok 4 - should ask for the thai copy, then show it, when the page language is th
      ---
      duration_ms: 959.295854
      type: 'test'
      ...
    # Subtest: should add no field and write no page when DOD_REVIEW_HTML_ENABLED is false
    ok 5 - should add no field and write no page when DOD_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 1609.068075
      type: 'test'
      ...
    1..5
ok 1 - interface page
  ---
  duration_ms: 7253.630882
  type: 'suite'
  ...
# Subtest: ticket page
    # Subtest: should write ticket.html with the new text, the changed lines marked and the picker when ticket-check passes
    ok 1 - should write ticket.html with the new text, the changed lines marked and the picker when ticket-check passes
      ---
      duration_ms: 1123.21351
      type: 'test'
      ...
    # Subtest: should write no ticket page when the new text dropped an original sentence
    ok 2 - should write no ticket page when the new text dropped an original sentence
      ---
      duration_ms: 1506.736667
      type: 'test'
      ...
    # Subtest: should need no copy when the ticket is written in the page language, and one when it is not
    ok 3 - should need no copy when the ticket is written in the page language, and one when it is not
      ---
      duration_ms: 2030.108459
      type: 'test'
      ...
    # Subtest: should write no page when ticket-check compares the posted ticket
    ok 4 - should write no page when ticket-check compares the posted ticket
      ---
      duration_ms: 174.418866
      type: 'test'
      ...
    1..4
ok 2 - ticket page
  ---
  duration_ms: 4834.930202
  type: 'suite'
  ...
# Subtest: ticket approval line
    # Subtest: should let the guard pass the post when the line copied from the page is saved
    ok 1 - should let the guard pass the post when the line copied from the page is saved
      ---
      duration_ms: 120.051118
      type: 'test'
      ...
    # Subtest: should keep the post denied when one character of the ticket changed after the page
    ok 2 - should keep the post denied when one character of the ticket changed after the page
      ---
      duration_ms: 324.227276
      type: 'test'
      ...
    # Subtest: should deny the post again when the approved ticket changes or the user takes the approval back
    ok 3 - should deny the post again when the approved ticket changes or the user takes the approval back
      ---
      duration_ms: 800.329109
      type: 'test'
      ...
    # Subtest: should approve nothing when the line is not exactly one from the page
    ok 4 - should approve nothing when the line is not exactly one from the page
      ---
      duration_ms: 26.950065
      type: 'test'
      ...
    # Subtest: should keep an approved ticket open when the user asks for a change to the Interface
    ok 5 - should keep an approved ticket open when the user asks for a change to the Interface
      ---
      duration_ms: 82.658992
      type: 'test'
      ...
    # Subtest: should still deny the agent approve when the approval command exists
    ok 6 - should still deny the agent approve when the approval command exists
      ---
      duration_ms: 156.209818
      type: 'test'
      ...
    # Subtest: should stamp the time it is given when a line is saved
    ok 7 - should stamp the time it is given when a line is saved
      ---
      duration_ms: 36.905933
      type: 'test'
      ...
    1..7
ok 3 - ticket approval line
  ---
  duration_ms: 1547.835067
  type: 'suite'
  ...
# Subtest: approval that is not plain
    # Subtest: should approve nothing when the approve line carries a note
    ok 1 - should approve nothing when the approve line carries a note
      ---
      duration_ms: 85.323836
      type: 'test'
      ...
    # Subtest: should approve no Interface when there is no Interface text yet
    ok 2 - should approve no Interface when there is no Interface text yet
      ---
      duration_ms: 36.936415
      type: 'test'
      ...
    # Subtest: should approve the Interface of the page when the session was opened with another slug
    ok 3 - should approve the Interface of the page when the session was opened with another slug
      ---
      duration_ms: 42.950556
      type: 'test'
      ...
    # Subtest: should keep every sign of the note when the line comes on stdin
    ok 4 - should keep every sign of the note when the line comes on stdin
      ---
      duration_ms: 108.971195
      type: 'test'
      ...
    1..4
ok 4 - approval that is not plain
  ---
  duration_ms: 274.484424
  type: 'suite'
  ...
# Subtest: questions with the review-page skill
    # Subtest: should stop with the install line when the skill is not there
    ok 1 - should stop with the install line when the skill is not there
      ---
      duration_ms: 35.531409
      type: 'test'
      ...
    # Subtest: should list what is wrong in the copy when questions finds another letter there
    ok 2 - should list what is wrong in the copy when questions finds another letter there
      ---
      duration_ms: 43.489503
      type: 'test'
      ...
    # Subtest: should write no Interface page when the draft lost an answer
    ok 3 - should write no Interface page when the draft lost an answer
      ---
      duration_ms: 38.14198
      type: 'test'
      ...
    1..3
ok 5 - questions with the review-page skill
  ---
  duration_ms: 117.444871
  type: 'suite'
  ...
1..5
# tests 23
# suites 5
# pass 23
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 14221.034815
```

## Ticket
<!-- verify: written by verify.mjs; sha256:b27bc603f4957387 -->
env: cloud (local shell)
run: node --test skills/definition-of-done/approval.e2e.test.mjs skills/review-page/diff.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Ticket
```
TAP version 13
# warning: no HTML page: no page yet: write /tmp/dod-approval-pkbTsL/4/r/csv-2026-12-22T11-29-58.062Z-5287/0001-csv.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# warning: no HTML page: no page yet: write /tmp/dod-approval-pkbTsL/4/r/csv-2026-12-22T11-29-58.062Z-5287/interface.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# warning: no HTML page: no page yet: write /tmp/dod-approval-pkbTsL/8/r/csv-2026-12-22T11-29-59.130Z-5287/ticket-new.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# warning: no HTML page: no page yet: write /tmp/dod-approval-pkbTsL/8/r/csv-2026-12-22T11-29-59.130Z-5287/ticket-new.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# Subtest: interface page
    # Subtest: should write interface.html with the section, its diagram and an approve or change picker when adr-check passes
    ok 1 - should write interface.html with the section, its diagram and an approve or change picker when adr-check passes
      ---
      duration_ms: 2064.503451
      type: 'test'
      ...
    # Subtest: should not approve when the Interface changed after its page was made
    ok 2 - should not approve when the Interface changed after its page was made
      ---
      duration_ms: 890.673369
      type: 'test'
      ...
    # Subtest: should write no page and say why when the Interface section is still empty
    ok 3 - should write no page and say why when the Interface section is still empty
      ---
      duration_ms: 32.256546
      type: 'test'
      ...
    # Subtest: should ask for the thai copy, then show it, when the page language is th
    ok 4 - should ask for the thai copy, then show it, when the page language is th
      ---
      duration_ms: 44.974209
      type: 'test'
      ...
    # Subtest: should add no field and write no page when DOD_REVIEW_HTML_ENABLED is false
    ok 5 - should add no field and write no page when DOD_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 38.193328
      type: 'test'
      ...
    1..5
ok 1 - interface page
  ---
  duration_ms: 3071.499669
  type: 'suite'
  ...
# Subtest: ticket page
    # Subtest: should write ticket.html with the new text, the changed lines marked and the picker when ticket-check passes
    ok 1 - should write ticket.html with the new text, the changed lines marked and the picker when ticket-check passes
      ---
      duration_ms: 216.376937
      type: 'test'
      ...
    # Subtest: should write no ticket page when the new text dropped an original sentence
    ok 2 - should write no ticket page when the new text dropped an original sentence
      ---
      duration_ms: 532.794713
      type: 'test'
      ...
    # Subtest: should need no copy when the ticket is written in the page language, and one when it is not
    ok 3 - should need no copy when the ticket is written in the page language, and one when it is not
      ---
      duration_ms: 321.412428
      type: 'test'
      ...
    # Subtest: should write no page when ticket-check compares the posted ticket
    ok 4 - should write no page when ticket-check compares the posted ticket
      ---
      duration_ms: 42.278184
      type: 'test'
      ...
    1..4
ok 2 - ticket page
  ---
  duration_ms: 1113.458686
  type: 'suite'
  ...
# Subtest: ticket approval line
    # Subtest: should let the guard pass the post when the line copied from the page is saved
    ok 1 - should let the guard pass the post when the line copied from the page is saved
      ---
      duration_ms: 123.273692
      type: 'test'
      ...
    # Subtest: should keep the post denied when one character of the ticket changed after the page
    ok 2 - should keep the post denied when one character of the ticket changed after the page
      ---
      duration_ms: 76.409642
      type: 'test'
      ...
    # Subtest: should deny the post again when the approved ticket changes or the user takes the approval back
    ok 3 - should deny the post again wh
... [cut: the output was 8918 chars; the first and last 4000 are kept] ...
n a line is saved
    ok 7 - should stamp the time it is given when a line is saved
      ---
      duration_ms: 36.595316
      type: 'test'
      ...
    1..7
ok 3 - ticket approval line
  ---
  duration_ms: 669.774157
  type: 'suite'
  ...
# Subtest: approval that is not plain
    # Subtest: should approve nothing when the approve line carries a note
    ok 1 - should approve nothing when the approve line carries a note
      ---
      duration_ms: 74.971009
      type: 'test'
      ...
    # Subtest: should approve no Interface when there is no Interface text yet
    ok 2 - should approve no Interface when there is no Interface text yet
      ---
      duration_ms: 34.741715
      type: 'test'
      ...
    # Subtest: should approve the Interface of the page when the session was opened with another slug
    ok 3 - should approve the Interface of the page when the session was opened with another slug
      ---
      duration_ms: 41.041503
      type: 'test'
      ...
    # Subtest: should keep every sign of the note when the line comes on stdin
    ok 4 - should keep every sign of the note when the line comes on stdin
      ---
      duration_ms: 115.503131
      type: 'test'
      ...
    1..4
ok 4 - approval that is not plain
  ---
  duration_ms: 266.563983
  type: 'suite'
  ...
# Subtest: questions with the review-page skill
    # Subtest: should stop with the install line when the skill is not there
    ok 1 - should stop with the install line when the skill is not there
      ---
      duration_ms: 41.432908
      type: 'test'
      ...
    # Subtest: should list what is wrong in the copy when questions finds another letter there
    ok 2 - should list what is wrong in the copy when questions finds another letter there
      ---
      duration_ms: 38.941748
      type: 'test'
      ...
    # Subtest: should write no Interface page when the draft lost an answer
    ok 3 - should write no Interface page when the draft lost an answer
      ---
      duration_ms: 208.809935
      type: 'test'
      ...
    1..3
ok 5 - questions with the review-page skill
  ---
  duration_ms: 289.489758
  type: 'suite'
  ...
# Subtest: line diff
    # Subtest: should mark the old line before the new line when one line changes
    ok 1 - should mark the old line before the new line when one line changes
      ---
      duration_ms: 1.773372
      type: 'test'
      ...
    # Subtest: should mark only the added or the removed line when the rest is equal
    ok 2 - should mark only the added or the removed line when the rest is equal
      ---
      duration_ms: 1.463708
      type: 'test'
      ...
    # Subtest: should put all removed lines before the added lines when several lines change at one place
    ok 3 - should put all removed lines before the added lines when several lines change at one place
      ---
      duration_ms: 0.274006
      type: 'test'
      ...
    # Subtest: should mark every line as new when there was no text before
    ok 4 - should mark every line as new when there was no text before
      ---
      duration_ms: 0.129084
      type: 'test'
      ...
    # Subtest: should mark every line as the same when only the line ends differ
    ok 5 - should mark every line as the same when only the line ends differ
      ---
      duration_ms: 0.330702
      type: 'test'
      ...
    # Subtest: should not match a line when it differs only in case or spaces
    ok 6 - should not match a line when it differs only in case or spaces
      ---
      duration_ms: 0.209493
      type: 'test'
      ...
    # Subtest: should keep as many lines as possible and give back both texts when lines repeat
    ok 7 - should keep as many lines as possible and give back both texts when lines repeat
      ---
      duration_ms: 2.40788
      type: 'test'
      ...
    1..7
ok 6 - line diff
  ---
  duration_ms: 7.920485
  type: 'suite'
  ...
1..6
# tests 30
# suites 6
# pass 30
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 5817.00405
```

## TicketOk
<!-- verify: written by verify.mjs; sha256:5f15453ca5c359cf -->
env: cloud (local shell)
run: node --test skills/definition-of-done/approval.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with TicketOk
```
TAP version 13
# warning: no HTML page: no page yet: write /tmp/dod-approval-FNrhco/4/r/csv-2026-12-22T11-29-59.234Z-5427/0001-csv.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# warning: no HTML page: no page yet: write /tmp/dod-approval-FNrhco/4/r/csv-2026-12-22T11-29-59.234Z-5427/interface.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# warning: no HTML page: no page yet: write /tmp/dod-approval-FNrhco/8/r/csv-2026-12-22T11-29-59.378Z-5427/ticket-new.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# warning: no HTML page: no page yet: write /tmp/dod-approval-FNrhco/8/r/csv-2026-12-22T11-29-59.378Z-5427/ticket-new.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# Subtest: interface page
    # Subtest: should write interface.html with the section, its diagram and an approve or change picker when adr-check passes
    ok 1 - should write interface.html with the section, its diagram and an approve or change picker when adr-check passes
      ---
      duration_ms: 266.183866
      type: 'test'
      ...
    # Subtest: should not approve when the Interface changed after its page was made
    ok 2 - should not approve when the Interface changed after its page was made
      ---
      duration_ms: 582.857208
      type: 'test'
      ...
    # Subtest: should write no page and say why when the Interface section is still empty
    ok 3 - should write no page and say why when the Interface section is still empty
      ---
      duration_ms: 87.328766
      type: 'test'
      ...
    # Subtest: should ask for the thai copy, then show it, when the page language is th
    ok 4 - should ask for the thai copy, then show it, when the page language is th
      ---
      duration_ms: 42.93136
      type: 'test'
      ...
    # Subtest: should add no field and write no page when DOD_REVIEW_HTML_ENABLED is false
    ok 5 - should add no field and write no page when DOD_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 30.857263
      type: 'test'
      ...
    1..5
ok 1 - interface page
  ---
  duration_ms: 1011.109903
  type: 'suite'
  ...
# Subtest: ticket page
    # Subtest: should write ticket.html with the new text, the changed lines marked and the picker when ticket-check passes
    ok 1 - should write ticket.html with the new text, the changed lines marked and the picker when ticket-check passes
      ---
      duration_ms: 35.909049
      type: 'test'
      ...
    # Subtest: should write no ticket page when the new text dropped an original sentence
    ok 2 - should write no ticket page when the new text dropped an original sentence
      ---
      duration_ms: 34.928739
      type: 'test'
      ...
    # Subtest: should need no copy when the ticket is written in the page language, and one when it is not
    ok 3 - should need no copy when the ticket is written in the page language, and one when it is not
      ---
      duration_ms: 37.660998
      type: 'test'
      ...
    # Subtest: should write no page when ticket-check compares the posted ticket
    ok 4 - should write no page when ticket-check compares the posted ticket
      ---
      duration_ms: 31.283785
      type: 'test'
      ...
    1..4
ok 2 - ticket page
  ---
  duration_ms: 140.347328
  type: 'suite'
  ...
# Subtest: ticket approval line
    # Subtest: should let the guard pass the post when the line copied from the page is saved
    ok 1 - should let the guard pass the post when the line copied from the page is saved
      ---
      duration_ms: 98.63042
      type: 'test'
      ...
    # Subtest: should keep the post denied when one character of the ticket changed after the page
    ok 2 - should keep the post denied when one character of the ticket changed after the page
      ---
      duration_ms: 85.782068
      type: 'test'
      ...
    # Subtest: should deny the post again when the approved ticket changes or the user takes the approval back
    ok 3 - should deny the post again when the approved ticket changes or the user takes the approval back
      ---
      duration_ms: 160.52939
      type: 'test'
      ...
    # Subtest: should approve nothing when the line is not exactly one from the page
    ok 4 - should approve nothing when the line is not exactly one from the page
      ---
      duration_ms: 49.549824
      type: 'test'
      ...
    # Subtest: should keep an approved ticket open when the user asks for a change to the Interface
    ok 5 - should keep an approved ticket open when the user asks for a change to the Interface
      ---
      duration_ms: 82.195989
      type: 'test'
      ...
    # Subtest: should still deny the agent approve when the approval command exists
    ok 6 - should still deny the agent approve when the approval command exists
      ---
      duration_ms: 163.344092
      type: 'test'
      ...
    # Subtest: should stamp the time it is given when a line is saved
    ok 7 - should stamp the time it is given when a line is saved
      ---
      duration_ms: 38.447533
      type: 'test'
      ...
    1..7
ok 3 - ticket approval line
  ---
  duration_ms: 679.007283
  type: 'suite'
  ...
# Subtest: approval that is not plain
    # Subtest: should approve nothing when the approve line carries a note
    ok 1 - should approve nothing when the approve line carries a note
      ---
      duration_ms: 79.633776
      type: 'test'
      ...
    # Subtest: should approve no Interface when there is no Interface text yet
    ok 2 - should approve no Interface when there is no Interface text yet
      ---
      duration_ms: 35.090892
      type: 'test'
      ...
    # Subtest: should approve the Interface of the page when the session was opened with another slug
    ok 3 - should approve the Interface of the page when the session was opened with another slug
      ---
      duration_ms: 39.538341
      type: 'test'
      ...
    # Subtest: should keep every sign of the note when the line comes on stdin
    ok 4 - should keep every sign of the note when the line comes on stdin
      ---
      duration_ms: 266.87863
      type: 'test'
      ...
    1..4
ok 4 - approval that is not plain
  ---
  duration_ms: 421.405784
  type: 'suite'
  ...
# Subtest: questions with the review-page skill
    # Subtest: should stop with the install line when the skill is not there
    ok 1 - should stop with the install line when the skill is not there
      ---
      duration_ms: 100.238496
      type: 'test'
      ...
    # Subtest: should list what is wrong in the copy when questions finds another letter there
    ok 2 - should list what is wrong in the copy when questions finds another letter there
      ---
      duration_ms: 38.959459
      type: 'test'
      ...
    # Subtest: should write no Interface page when the draft lost an answer
    ok 3 - should write no Interface page when the draft lost an answer
      ---
      duration_ms: 30.11521
      type: 'test'
      ...
    1..3
ok 5 - questions with the review-page skill
  ---
  duration_ms: 169.586383
  type: 'suite'
  ...
1..5
# tests 23
# suites 5
# pass 23
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 2652.902864
```

## Rule
<!-- verify: written by verify.mjs; sha256:b8f8c5cd31829da2 -->
env: cloud (local shell)
run: node --test skills/review-page/docs.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Rule
```
TAP version 13
# Subtest: docs of the question loop
    # Subtest: should send the agent to the new commands when the other skills describe their pages
    ok 1 - should send the agent to the new commands when the other skills describe their pages
      ---
      duration_ms: 2.609705
      type: 'test'
      ...
    # Subtest: should say that the skill works alone when README lists it
    ok 2 - should say that the skill works alone when README lists it
      ---
      duration_ms: 0.794132
      type: 'test'
      ...
    # Subtest: should ask for a page when the reply rule speaks of a question round
    ok 3 - should ask for a page when the reply rule speaks of a question round
      ---
      duration_ms: 0.65702
      type: 'test'
      ...
    # Subtest: should name what checks the rule when the enforcer list covers it
    ok 4 - should name what checks the rule when the enforcer list covers it
      ---
      duration_ms: 0.83311
      type: 'test'
      ...
    # Subtest: should point to a file that is there when the rule names the command
    ok 5 - should point to a file that is there when the rule names the command
      ---
      duration_ms: 0.249171
      type: 'test'
      ...
    1..5
ok 1 - docs of the question loop
  ---
  duration_ms: 6.351289
  type: 'suite'
  ...
1..1
# tests 5
# suites 1
# pass 5
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 98.355369
```

## Alone
<!-- verify: written by verify.mjs; sha256:f654c5c1a4158ab3 -->
env: cloud (local shell)
run: node --test skills/review-page/alone.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Alone
```
TAP version 13
# Subtest: the skill folder alone
    # Subtest: should check, ask, save and ask again when only the skill folder is installed
    ok 1 - should check, ask, save and ask again when only the skill folder is installed
      ---
      duration_ms: 232.318006
      type: 'test'
      ...
    # Subtest: should save nothing when the line names an unknown question
    ok 2 - should save nothing when the line names an unknown question
      ---
      duration_ms: 42.654442
      type: 'test'
      ...
    # Subtest: should ask and save when the questions are JSON
    ok 3 - should ask and save when the questions are JSON
      ---
      duration_ms: 183.457561
      type: 'test'
      ...
    1..3
ok 1 - the skill folder alone
  ---
  duration_ms: 459.686516
  type: 'suite'
  ...
1..1
# tests 3
# suites 1
# pass 3
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 548.579603
```

## Fuzz
<!-- verify: written by verify.mjs; sha256:f0c4daa7ae04a78d -->
env: cloud (local shell)
run: node --test skills/review-page/loop.fuzz.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Fuzz
```
TAP version 13
# Subtest: random question files
    # Subtest: should give a document and a list of errors when the question text is random
    ok 1 - should give a document and a list of errors when the question text is random
      ---
      duration_ms: 10.551848
      type: 'test'
      ...
    # Subtest: should give errors and not throw when JSON values have random types
    ok 2 - should give errors and not throw when JSON values have random types
      ---
      duration_ms: 53.310869
      type: 'test'
      ...
    # Subtest: should finish in time when one line of the file is very long
    ok 3 - should finish in time when one line of the file is very long
      ---
      duration_ms: 11.020058
      type: 'test'
      ...
    1..3
ok 1 - random question files
  ---
  duration_ms: 77.280384
  type: 'suite'
  ...
# Subtest: random answer lines
    # Subtest: should never give a question or a letter that is not in the file when the line is random
    ok 1 - should never give a question or a letter that is not in the file when the line is random
      ---
      duration_ms: 3.362981
      type: 'test'
      ...
    # Subtest: should read back the same letter and note when the page copies one answer
    ok 2 - should read back the same letter and note when the page copies one answer
      ---
      duration_ms: 3.67652
      type: 'test'
      ...
    # Subtest: should read back every answer when the page copies several
    ok 3 - should read back every answer when the page copies several
      ---
      duration_ms: 6.201929
      type: 'test'
      ...
    # Subtest: should finish in time when the line is very long
    ok 4 - should finish in time when the line is very long
      ---
      duration_ms: 18.93953
      type: 'test'
      ...
    1..4
ok 2 - random answer lines
  ---
  duration_ms: 32.580387
  type: 'suite'
  ...
# Subtest: random answers files
    # Subtest: should read back every saved answer when notes have many lines and the file is random
    ok 1 - should read back every saved answer when notes have many lines and the file is random
      ---
      duration_ms: 23.801098
      type: 'test'
      ...
    1..1
ok 3 - random answers files
  ---
  duration_ms: 23.976492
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
# duration_ms 206.839561
```

## Docs
<!-- verify: written by verify.mjs; sha256:4cafba37fd7ebfcc -->
env: cloud (local shell)
run: node --test skills/review-page/docs.test.mjs && node rules/checks/skill-size.mjs && grep '"version": "2.33.0"' .claude-plugin/plugin.json
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Docs; text ""version": "2.33.0""
```
TAP version 13
# Subtest: docs of the question loop
    # Subtest: should send the agent to the new commands when the other skills describe their pages
    ok 1 - should send the agent to the new commands when the other skills describe their pages
      ---
      duration_ms: 1.810577
      type: 'test'
      ...
    # Subtest: should say that the skill works alone when README lists it
    ok 2 - should say that the skill works alone when README lists it
      ---
      duration_ms: 0.316214
      type: 'test'
      ...
    # Subtest: should ask for a page when the reply rule speaks of a question round
    ok 3 - should ask for a page when the reply rule speaks of a question round
      ---
      duration_ms: 0.221884
      type: 'test'
      ...
    # Subtest: should name what checks the rule when the enforcer list covers it
    ok 4 - should name what checks the rule when the enforcer list covers it
      ---
      duration_ms: 0.51037
      type: 'test'
      ...
    # Subtest: should point to a file that is there when the rule names the command
    ok 5 - should point to a file that is there when the rule names the command
      ---
      duration_ms: 0.238053
      type: 'test'
      ...
    1..5
ok 1 - docs of the question loop
  ---
  duration_ms: 3.873767
  type: 'suite'
  ...
1..1
# tests 5
# suites 1
# pass 5
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 70.963372
skills/definition-of-done/SKILL.md has 125 bytes of room under its 16000 cap: move the next long text into a reference file linked from SKILL.md
skills/dev-workflow/SKILL.md has 765 bytes of room under its 16000 cap: move the next long text into a reference file linked from SKILL.md
skills/paired-agent-tdd/SKILL.md has 1071 bytes of room under its 14000 cap: move the next long text into plan-json.md or probes.md
skills/zero-trust-review/SKILL.md has 1077 bytes of room under its 16000 cap: move the next long text into report.md or checklist.md
{"ok":true,"errors":[],"warnings":["skills/definition-of-done/SKILL.md has 125 bytes of room under its 16000 cap: move the next long text into a reference file linked from SKILL.md","skills/dev-workflow/SKILL.md has 765 bytes of room under its 16000 cap: move the next long text into a reference file linked from SKILL.md","skills/paired-agent-tdd/SKILL.md has 1071 bytes of room under its 14000 cap: move the next long text into plan-json.md or probes.md","skills/zero-trust-review/SKILL.md has 1077 bytes of room under its 16000 cap: move the next long text into report.md or checklist.md"],"checked":["ai-code-delivery","branch-summary","definition-of-done","dev-workflow","mutation","paired-agent-tdd","qa-sweep","retro","review-page","test-quality","ticket-writer","verify","work-summary-deck","zero-trust-review"]}
  "version": "2.33.0",
```

## Sample
<!-- verify: written by verify.mjs; sha256:08ae77b89c047c16 -->
env: nut-app (relayed: Nut, decision card in the project thread)
run: open https://claude.ai/artifact/7SwVHSX5HLouzacctfy2gs in the Claude app, pick answers, press Copy
result: pass
expect: exit 0; text "ลองแล้ว Copy ถูก"
```
Decision card, 2026-12-22T17:40:10Z: "ให้ merge PR #117 เมื่อ CI เขียวไหม และได้ลองหน้าตัวอย่างในแอปแล้วหรือยัง?"
Nut chose: "ลองแล้ว Copy ถูก ให้ merge"
Earlier, 2026-12-22T11:29:23Z, about the same page: "ok เลย"
```

## Ci
<!-- verify: written by verify.mjs; sha256:a8c25ca42e91de8a -->
env: ci (local shell)
run: gh api "repos/PNNutkung/skills/commits/$(git rev-parse HEAD)/check-runs?per_page=100" --jq '"\([.check_runs[]|select(.conclusion=="success")]|length) of \(.check_runs|length) jobs green"'
result: pass
expect: exit 0; regex /^9 of 9 jobs green$/m
```
9 of 9 jobs green
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:17ae670ef1f953aa -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| skills needed to ask questions on a page and save the answers | 2, plus an open DoD session | 1, with no session | Alone | met |
| review steps with no HTML page (Interface approval, ticket check) | 2 | 0 | Interface, Ticket | met |
| already answered questions in the Copy line of a reused page | all of them | 0 | Answered | met |
