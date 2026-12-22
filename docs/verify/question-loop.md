# Verify: question-loop (ADR 0033)

## Commands
<!-- verify: written by verify.mjs; sha256:4a9093f02c5b58eb -->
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
      duration_ms: 2.332809
      type: 'test'
      ...
    # Subtest: should give the number of questions when the file is JSON
    ok 2 - should give the number of questions when the file is JSON
      ---
      duration_ms: 0.673712
      type: 'test'
      ...
    # Subtest: should exit 1 with every error when the brief and a source are missing
    ok 3 - should exit 1 with every error when the brief and a source are missing
      ---
      duration_ms: 0.474477
      type: 'test'
      ...
    # Subtest: should exit 1 and name the key when the JSON has an unknown one
    ok 4 - should exit 1 and name the key when the JSON has an unknown one
      ---
      duration_ms: 0.352929
      type: 'test'
      ...
    # Subtest: should exit 1 and name the file when it cannot be read
    ok 5 - should exit 1 and name the file when it cannot be read
      ---
      duration_ms: 0.524323
      type: 'test'
      ...
    1..5
ok 1 - check command
  ---
  duration_ms: 4.990974
  type: 'suite'
  ...
# Subtest: usage
    # Subtest: should exit 2 with one error when the command line is wrong
    ok 1 - should exit 2 with one error when the command line is wrong
      ---
      duration_ms: 2.01711
      type: 'test'
      ...
    # Subtest: should exit 2 when the file name ends in neither .md nor .json
    ok 2 - should exit 2 when the file name ends in neither .md nor .json
      ---
      duration_ms: 0.448453
      type: 'test'
      ...
    # Subtest: should exit 2 and save nothing when REVIEW_PAGE_LANGUAGE is not a language code
    ok 3 - should exit 2 and save nothing when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 0.551394
      type: 'test'
      ...
    1..3
ok 2 - usage
  ---
  duration_ms: 3.226941
  type: 'suite'
  ...
# Subtest: page command
    # Subtest: should write the page next to the file when no answer is saved
    ok 1 - should write the page next to the file when no answer is saved
      ---
      duration_ms: 12.541382
      type: 'test'
      ...
    # Subtest: should write no page when a question is not complete
    ok 2 - should write no page when a question is not complete
      ---
      duration_ms: 0.572352
      type: 'test'
      ...
    # Subtest: should use the other folder and the other answers file when the options name them
    ok 3 - should use the other folder and the other answers file when the options name them
      ---
      duration_ms: 5.689134
      type: 'test'
      ...
    # Subtest: should show the brief first and the source in each question when it writes the page
    ok 4 - should show the brief first and the source in each question when it writes the page
      ---
      duration_ms: 1.258587
      type: 'test'
      ...
    # Subtest: should escape all text of the user when it holds HTML
    ok 5 - should escape all text of the user when it holds HTML
      ---
      duration_ms: 0.977285
      type: 'test'
      ...
    # Subtest: should give the same page bytes when the same questions come as Markdown and as JSON
    ok 6 - should give the same page bytes when the same questions come as Markdown and as JSON
      ---
      duration_ms: 10.569404
      type: 'test'
      ...
    1..6
ok 3 - page command
  ---
  duration_ms: 31.865898
  type: 'suite'
  ...
# Subtest: answered questions on the page
    # Subtest: should fold the answered question on top and mark the open one new when one answer is saved
    ok 1 - should fold the answered question on top and mark the open one new when one answer is saved
      ---
      duration_ms: 1.002588
      type: 'test'
      ...
    # Subtest: should mark no question new when no answer is saved for a question of the file
    ok 2 - should mark no question new when no answer is saved for a question of the file
 
... [cut: the output was 11013 chars; the first and last 4000 are kept] ...
t set
    ok 1 - should write a thai page from the copy when the language is not set
      ---
      duration_ms: 6.163375
      type: 'test'
      ...
    # Subtest: should exit 3 and name the copy to write when there is none
    ok 2 - should exit 3 and name the copy to write when there is none
      ---
      duration_ms: 0.809597
      type: 'test'
      ...
    # Subtest: should look for the copy next to the page when the page goes to another folder
    ok 3 - should look for the copy next to the page when the page goes to another folder
      ---
      duration_ms: 0.301155
      type: 'test'
      ...
    # Subtest: should exit 1 with no page when the copy has other questions or letters
    ok 4 - should exit 1 with no page when the copy has other questions or letters
      ---
      duration_ms: 0.502941
      type: 'test'
      ...
    # Subtest: should ask for the copy again when the source changed after the copy was used
    ok 5 - should ask for the copy again when the source changed after the copy was used
      ---
      duration_ms: 1.902151
      type: 'test'
      ...
    # Subtest: should save the answers and exit 3 when the page waits for its copy
    ok 6 - should save the answers and exit 3 when the page waits for its copy
      ---
      duration_ms: 0.523164
      type: 'test'
      ...
    1..6
ok 6 - language of the page
  ---
  duration_ms: 10.361977
  type: 'suite'
  ...
# Subtest: running the CLI
    # Subtest: should print one JSON line and exit 0 when the command works
    ok 1 - should print one JSON line and exit 0 when the command works
      ---
      duration_ms: 63.557805
      type: 'test'
      ...
    # Subtest: should print the errors as one JSON line and exit 1 or 2 when the command fails
    ok 2 - should print the errors as one JSON line and exit 1 or 2 when the command fails
      ---
      duration_ms: 136.361194
      type: 'test'
      ...
    1..2
ok 7 - running the CLI
  ---
  duration_ms: 200.172615
  type: 'suite'
  ...
# Subtest: page that cannot be written
    # Subtest: should exit 1 and save nothing when the page or the answers folder is inside a git tree
    ok 1 - should exit 1 and save nothing when the page or the answers folder is inside a git tree
      ---
      duration_ms: 0.736134
      type: 'test'
      ...
    # Subtest: should say the answers are saved when only the page fails
    ok 2 - should say the answers are saved when only the page fails
      ---
      duration_ms: 1.147411
      type: 'test'
      ...
    # Subtest: should exit 1 with the error when the answers file cannot be written
    ok 3 - should exit 1 with the error when the answers file cannot be written
      ---
      duration_ms: 0.374131
      type: 'test'
      ...
    # Subtest: should refuse the copy when it lost the brief
    ok 4 - should refuse the copy when it lost the brief
      ---
      duration_ms: 0.402417
      type: 'test'
      ...
    # Subtest: should list what is wrong in the copy when the JSON copy cannot be read
    ok 5 - should list what is wrong in the copy when the JSON copy cannot be read
      ---
      duration_ms: 0.558303
      type: 'test'
      ...
    # Subtest: should name the three commands when the command is not one of them
    ok 6 - should name the three commands when the command is not one of them
      ---
      duration_ms: 0.217589
      type: 'test'
      ...
    1..6
ok 8 - page that cannot be written
  ---
  duration_ms: 3.594421
  type: 'suite'
  ...
# Subtest: docs of the question loop
    # Subtest: should show each command and every part of a question when SKILL.md explains the loop
    ok 1 - should show each command and every part of a question when SKILL.md explains the loop
      ---
      duration_ms: 0.427346
      type: 'test'
      ...
    1..1
ok 9 - docs of the question loop
  ---
  duration_ms: 0.473294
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
# duration_ms 421.489942
```

## Json
<!-- verify: written by verify.mjs; sha256:f03ef1314fa0add8 -->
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
      duration_ms: 1.354021
      type: 'test'
      ...
    # Subtest: should read the same questions when the lines end in CRLF
    ok 2 - should read the same questions when the lines end in CRLF
      ---
      duration_ms: 0.190435
      type: 'test'
      ...
    # Subtest: should read the brief when its text starts on the line after the word brief
    ok 3 - should read the brief when its text starts on the line after the word brief
      ---
      duration_ms: 0.074452
      type: 'test'
      ...
    # Subtest: should give an empty brief when no brief line stands before the first question
    ok 4 - should give an empty brief when no brief line stands before the first question
      ---
      duration_ms: 0.101533
      type: 'test'
      ...
    # Subtest: should give no brief and no question when the text is empty
    ok 5 - should give no brief and no question when the text is empty
      ---
      duration_ms: 0.063803
      type: 'test'
      ...
    1..5
ok 1 - reading questions as Markdown
  ---
  duration_ms: 2.354537
  type: 'suite'
  ...
# Subtest: reading questions as JSON
    # Subtest: should give the same document when the same questions are JSON
    ok 1 - should give the same document when the same questions are JSON
      ---
      duration_ms: 0.44514
      type: 'test'
      ...
    # Subtest: should read missing text keys as empty text when a JSON question leaves them out
    ok 2 - should read missing text keys as empty text when a JSON question leaves them out
      ---
      duration_ms: 0.155517
      type: 'test'
      ...
    # Subtest: should give only the parse error when the text is not JSON
    ok 3 - should give only the parse error when the text is not JSON
      ---
      duration_ms: 0.187484
      type: 'test'
      ...
    # Subtest: should name the wrong shape when the top level or the questions have the wrong type
    ok 4 - should name the wrong shape when the top level or the questions have the wrong type
      ---
      duration_ms: 0.295738
      type: 'test'
      ...
    # Subtest: should name each unknown key with its place when the JSON has one
    ok 5 - should name each unknown key with its place when the JSON has one
      ---
      duration_ms: 0.353326
      type: 'test'
      ...
    # Subtest: should call a key unknown when it is a name every JavaScript object has
    ok 6 - should call a key unknown when it is a name every JavaScript object has
      ---
      duration_ms: 0.067452
      type: 'test'
      ...
    # Subtest: should name the text key when its value is not text
    ok 7 - should name the text key when its value is not text
      ---
      duration_ms: 0.848353
      type: 'test'
      ...
    # Subtest: should name the list when pros, cons or options is not a list of the right things
    ok 8 - should name the list when pros, cons or options is not a list of the right things
      ---
      duration_ms: 0.205368
      type: 'test'
      ...
    # Subtest: should count from one when a question or an option is not an object
    ok 9 - should count from one when a question or an option is not an object
      ---
      duration_ms: 0.122466
      type: 'test'
      ...
    # Subtest: should name the question by its place when it has no usable id
    ok 10 - should name the question by its place when it has no usable id
      ---
      duration_ms: 0.128251
      type: 'test'
      ...
    1..10
ok 2 - reading questions as JSON
  ---
  duration_ms: 3.068003
  type: 'suite'
  ...
# Subtest: checking questions
    # Subtest: should give no error when every question is complete
    ok 1 - should give no error when every question is complete
      ---
      duration_ms: 0.
... [cut: the output was 20169 chars; the first and last 4000 are kept] ...
 set
    ok 1 - should write a thai page from the copy when the language is not set
      ---
      duration_ms: 7.756928
      type: 'test'
      ...
    # Subtest: should exit 3 and name the copy to write when there is none
    ok 2 - should exit 3 and name the copy to write when there is none
      ---
      duration_ms: 1.404904
      type: 'test'
      ...
    # Subtest: should look for the copy next to the page when the page goes to another folder
    ok 3 - should look for the copy next to the page when the page goes to another folder
      ---
      duration_ms: 0.704986
      type: 'test'
      ...
    # Subtest: should exit 1 with no page when the copy has other questions or letters
    ok 4 - should exit 1 with no page when the copy has other questions or letters
      ---
      duration_ms: 1.29438
      type: 'test'
      ...
    # Subtest: should ask for the copy again when the source changed after the copy was used
    ok 5 - should ask for the copy again when the source changed after the copy was used
      ---
      duration_ms: 2.982948
      type: 'test'
      ...
    # Subtest: should save the answers and exit 3 when the page waits for its copy
    ok 6 - should save the answers and exit 3 when the page waits for its copy
      ---
      duration_ms: 0.992231
      type: 'test'
      ...
    1..6
ok 14 - language of the page
  ---
  duration_ms: 15.437492
  type: 'suite'
  ...
# Subtest: running the CLI
    # Subtest: should print one JSON line and exit 0 when the command works
    ok 1 - should print one JSON line and exit 0 when the command works
      ---
      duration_ms: 77.083044
      type: 'test'
      ...
    # Subtest: should print the errors as one JSON line and exit 1 or 2 when the command fails
    ok 2 - should print the errors as one JSON line and exit 1 or 2 when the command fails
      ---
      duration_ms: 116.602118
      type: 'test'
      ...
    1..2
ok 15 - running the CLI
  ---
  duration_ms: 193.880541
  type: 'suite'
  ...
# Subtest: page that cannot be written
    # Subtest: should exit 1 and save nothing when the page or the answers folder is inside a git tree
    ok 1 - should exit 1 and save nothing when the page or the answers folder is inside a git tree
      ---
      duration_ms: 2.765324
      type: 'test'
      ...
    # Subtest: should say the answers are saved when only the page fails
    ok 2 - should say the answers are saved when only the page fails
      ---
      duration_ms: 1.243854
      type: 'test'
      ...
    # Subtest: should exit 1 with the error when the answers file cannot be written
    ok 3 - should exit 1 with the error when the answers file cannot be written
      ---
      duration_ms: 0.934079
      type: 'test'
      ...
    # Subtest: should refuse the copy when it lost the brief
    ok 4 - should refuse the copy when it lost the brief
      ---
      duration_ms: 0.811027
      type: 'test'
      ...
    # Subtest: should list what is wrong in the copy when the JSON copy cannot be read
    ok 5 - should list what is wrong in the copy when the JSON copy cannot be read
      ---
      duration_ms: 0.82537
      type: 'test'
      ...
    # Subtest: should name the three commands when the command is not one of them
    ok 6 - should name the three commands when the command is not one of them
      ---
      duration_ms: 0.365245
      type: 'test'
      ...
    1..6
ok 16 - page that cannot be written
  ---
  duration_ms: 7.21344
  type: 'suite'
  ...
# Subtest: docs of the question loop
    # Subtest: should show each command and every part of a question when SKILL.md explains the loop
    ok 1 - should show each command and every part of a question when SKILL.md explains the loop
      ---
      duration_ms: 0.633608
      type: 'test'
      ...
    1..1
ok 17 - docs of the question loop
  ---
  duration_ms: 0.71306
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
# duration_ms 544.51569
```

## Brief
<!-- verify: written by verify.mjs; sha256:0925668d8073d31b -->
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
      duration_ms: 4.581128
      type: 'test'
      ...
    # Subtest: should read the same questions when the lines end in CRLF
    ok 2 - should read the same questions when the lines end in CRLF
      ---
      duration_ms: 0.205562
      type: 'test'
      ...
    # Subtest: should read the brief when its text starts on the line after the word brief
    ok 3 - should read the brief when its text starts on the line after the word brief
      ---
      duration_ms: 0.07214
      type: 'test'
      ...
    # Subtest: should give an empty brief when no brief line stands before the first question
    ok 4 - should give an empty brief when no brief line stands before the first question
      ---
      duration_ms: 0.102487
      type: 'test'
      ...
    # Subtest: should give no brief and no question when the text is empty
    ok 5 - should give no brief and no question when the text is empty
      ---
      duration_ms: 0.119995
      type: 'test'
      ...
    1..5
ok 1 - reading questions as Markdown
  ---
  duration_ms: 5.64863
  type: 'suite'
  ...
# Subtest: reading questions as JSON
    # Subtest: should give the same document when the same questions are JSON
    ok 1 - should give the same document when the same questions are JSON
      ---
      duration_ms: 0.449167
      type: 'test'
      ...
    # Subtest: should read missing text keys as empty text when a JSON question leaves them out
    ok 2 - should read missing text keys as empty text when a JSON question leaves them out
      ---
      duration_ms: 0.156829
      type: 'test'
      ...
    # Subtest: should give only the parse error when the text is not JSON
    ok 3 - should give only the parse error when the text is not JSON
      ---
      duration_ms: 0.242386
      type: 'test'
      ...
    # Subtest: should name the wrong shape when the top level or the questions have the wrong type
    ok 4 - should name the wrong shape when the top level or the questions have the wrong type
      ---
      duration_ms: 0.202708
      type: 'test'
      ...
    # Subtest: should name each unknown key with its place when the JSON has one
    ok 5 - should name each unknown key with its place when the JSON has one
      ---
      duration_ms: 0.30412
      type: 'test'
      ...
    # Subtest: should call a key unknown when it is a name every JavaScript object has
    ok 6 - should call a key unknown when it is a name every JavaScript object has
      ---
      duration_ms: 0.062323
      type: 'test'
      ...
    # Subtest: should name the text key when its value is not text
    ok 7 - should name the text key when its value is not text
      ---
      duration_ms: 0.18113
      type: 'test'
      ...
    # Subtest: should name the list when pros, cons or options is not a list of the right things
    ok 8 - should name the list when pros, cons or options is not a list of the right things
      ---
      duration_ms: 9.479231
      type: 'test'
      ...
    # Subtest: should count from one when a question or an option is not an object
    ok 9 - should count from one when a question or an option is not an object
      ---
      duration_ms: 0.171791
      type: 'test'
      ...
    # Subtest: should name the question by its place when it has no usable id
    ok 10 - should name the question by its place when it has no usable id
      ---
      duration_ms: 0.089073
      type: 'test'
      ...
    1..10
ok 2 - reading questions as JSON
  ---
  duration_ms: 11.58699
  type: 'suite'
  ...
# Subtest: checking questions
    # Subtest: should give no error when every question is complete
    ok 1 - should give no error when every question is complete
      ---
      duration_ms: 0.326
... [cut: the output was 20157 chars; the first and last 4000 are kept] ...
set
    ok 1 - should write a thai page from the copy when the language is not set
      ---
      duration_ms: 2.266037
      type: 'test'
      ...
    # Subtest: should exit 3 and name the copy to write when there is none
    ok 2 - should exit 3 and name the copy to write when there is none
      ---
      duration_ms: 0.777335
      type: 'test'
      ...
    # Subtest: should look for the copy next to the page when the page goes to another folder
    ok 3 - should look for the copy next to the page when the page goes to another folder
      ---
      duration_ms: 0.305579
      type: 'test'
      ...
    # Subtest: should exit 1 with no page when the copy has other questions or letters
    ok 4 - should exit 1 with no page when the copy has other questions or letters
      ---
      duration_ms: 0.538202
      type: 'test'
      ...
    # Subtest: should ask for the copy again when the source changed after the copy was used
    ok 5 - should ask for the copy again when the source changed after the copy was used
      ---
      duration_ms: 9.509675
      type: 'test'
      ...
    # Subtest: should save the answers and exit 3 when the page waits for its copy
    ok 6 - should save the answers and exit 3 when the page waits for its copy
      ---
      duration_ms: 0.603748
      type: 'test'
      ...
    1..6
ok 14 - language of the page
  ---
  duration_ms: 14.160657
  type: 'suite'
  ...
# Subtest: running the CLI
    # Subtest: should print one JSON line and exit 0 when the command works
    ok 1 - should print one JSON line and exit 0 when the command works
      ---
      duration_ms: 73.998871
      type: 'test'
      ...
    # Subtest: should print the errors as one JSON line and exit 1 or 2 when the command fails
    ok 2 - should print the errors as one JSON line and exit 1 or 2 when the command fails
      ---
      duration_ms: 81.132087
      type: 'test'
      ...
    1..2
ok 15 - running the CLI
  ---
  duration_ms: 155.286997
  type: 'suite'
  ...
# Subtest: page that cannot be written
    # Subtest: should exit 1 and save nothing when the page or the answers folder is inside a git tree
    ok 1 - should exit 1 and save nothing when the page or the answers folder is inside a git tree
      ---
      duration_ms: 0.925842
      type: 'test'
      ...
    # Subtest: should say the answers are saved when only the page fails
    ok 2 - should say the answers are saved when only the page fails
      ---
      duration_ms: 3.229717
      type: 'test'
      ...
    # Subtest: should exit 1 with the error when the answers file cannot be written
    ok 3 - should exit 1 with the error when the answers file cannot be written
      ---
      duration_ms: 0.46998
      type: 'test'
      ...
    # Subtest: should refuse the copy when it lost the brief
    ok 4 - should refuse the copy when it lost the brief
      ---
      duration_ms: 0.552347
      type: 'test'
      ...
    # Subtest: should list what is wrong in the copy when the JSON copy cannot be read
    ok 5 - should list what is wrong in the copy when the JSON copy cannot be read
      ---
      duration_ms: 0.47835
      type: 'test'
      ...
    # Subtest: should name the three commands when the command is not one of them
    ok 6 - should name the three commands when the command is not one of them
      ---
      duration_ms: 0.239735
      type: 'test'
      ...
    1..6
ok 16 - page that cannot be written
  ---
  duration_ms: 6.096479
  type: 'suite'
  ...
# Subtest: docs of the question loop
    # Subtest: should show each command and every part of a question when SKILL.md explains the loop
    ok 1 - should show each command and every part of a question when SKILL.md explains the loop
      ---
      duration_ms: 2.275732
      type: 'test'
      ...
    1..1
ok 17 - docs of the question loop
  ---
  duration_ms: 2.336352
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
# duration_ms 388.01994
```

## OldFiles
<!-- verify: written by verify.mjs; sha256:aa30761e76b18a14 -->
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
questions exit 0: {"ok":true,"questions":"/tmp/oldfile-Y79Py6/r/csv-2026-12-22T09-27-16.346Z-19159/questions.md","page":"/tmp/oldfile-Y79Py6/r/csv-2026-12-22T09-27-16.346Z-19159/questions.html","round":1,"answered":["Q1"],"open":[]}
check exit 0
adr exit 0
old file: questions takes it, check and adr take it
--- 3/3 DOD_QUESTIONS_CHECK_ENABLED=maybe (invalid): exit 1 ---
questions exit 2: dod: DOD_QUESTIONS_CHECK_ENABLED=maybe is not valid: use true or false
```

## NeedSkill
<!-- verify: written by verify.mjs; sha256:d631b41b5e93c189 -->
env: cloud (local shell)
run: node --test skills/definition-of-done/review-html.e2e.test.mjs skills/definition-of-done/approval.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with NeedSkill
```
TAP version 13
# warning: no HTML page: no page yet: write /tmp/dod-approval-iv2B3s/4/r/csv-2026-12-22T09-27-17.004Z-19302/0001-csv.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# warning: no HTML page: no page yet: write /tmp/dod-approval-iv2B3s/4/r/csv-2026-12-22T09-27-17.004Z-19302/interface.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# warning: no HTML page: no page yet: write /tmp/dod-approval-iv2B3s/8/r/csv-2026-12-22T09-27-17.299Z-19302/ticket-new.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# warning: no HTML page: no page yet: write /tmp/dod-approval-iv2B3s/8/r/csv-2026-12-22T09-27-17.299Z-19302/ticket-new.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# Subtest: interface page
    # Subtest: should write interface.html with the section, its diagram and an approve or change picker when adr-check passes
    ok 1 - should write interface.html with the section, its diagram and an approve or change picker when adr-check passes
      ---
      duration_ms: 116.302186
      type: 'test'
      ...
    # Subtest: should not approve when the Interface changed after its page was made
    ok 2 - should not approve when the Interface changed after its page was made
      ---
      duration_ms: 95.691405
      type: 'test'
      ...
    # Subtest: should write no page and say why when the Interface section is still empty
    ok 3 - should write no page and say why when the Interface section is still empty
      ---
      duration_ms: 68.791745
      type: 'test'
      ...
    # Subtest: should ask for the thai copy, then show it, when the page language is th
    ok 4 - should ask for the thai copy, then show it, when the page language is th
      ---
      duration_ms: 54.932873
      type: 'test'
      ...
    # Subtest: should add no field and write no page when DOD_REVIEW_HTML_ENABLED is false
    ok 5 - should add no field and write no page when DOD_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 80.824751
      type: 'test'
      ...
    1..5
ok 1 - interface page
  ---
  duration_ms: 417.300197
  type: 'suite'
  ...
# Subtest: ticket page
    # Subtest: should write ticket.html with the new text, the changed lines marked and the picker when ticket-check passes
    ok 1 - should write ticket.html with the new text, the changed lines marked and the picker when ticket-check passes
      ---
      duration_ms: 75.893776
      type: 'test'
      ...
    # Subtest: should write no ticket page when the new text dropped an original sentence
    ok 2 - should write no ticket page when the new text dropped an original sentence
      ---
      duration_ms: 66.536253
      type: 'test'
      ...
    # Subtest: should need no copy when the ticket is written in the page language, and one when it is not
    ok 3 - should need no copy when the ticket is written in the page language, and one when it is not
      ---
      duration_ms: 99.873899
      type: 'test'
      ...
    # Subtest: should write no page when ticket-check compares the posted ticket
    ok 4 - should write no page when ticket-check compares the posted ticket
      ---
      duration_ms: 44.268557
      type: 'test'
      ...
    1..4
ok 2 - ticket page
  ---
  duration_ms: 287.045397
  type: 'suite'
  ...
# Subtest: ticket approval line
    # Subtest: should let the guard pass the post when the line copied from the page is saved
    ok 1 - should let the guard pass the post when the line copied from the page is saved
      ---
      duration_ms: 252.028411
      type: 'test'
      ...
    # Subtest: should keep the post denied when one character of the ticket changed after the page
    ok 2 - should keep the post denied when one character of the ticket changed after the page
      ---
      duration_ms: 169.848062
      type: 'test'
      ...
    # Subtest: should deny the post again when the approved ticket changes or the user takes the approval back
    ok 3 - should deny the post again when
... [cut: the output was 10831 chars; the first and last 4000 are kept] ...
d write no Interface page when the draft lost an answer
      ---
      duration_ms: 36.233795
      type: 'test'
      ...
    1..3
ok 5 - questions with the review-page skill
  ---
  duration_ms: 124.376522
  type: 'suite'
  ...
# Subtest: dod review pages
    # Subtest: should write questions.html with a picker that preselects the recommended answers when questions pass
    ok 1 - should write questions.html with a picker that preselects the recommended answers when questions pass
      ---
      duration_ms: 258.684636
      type: 'test'
      ...
    # Subtest: should render the thai copy of the questions when questions.th.md is in the run folder
    ok 2 - should render the thai copy of the questions when questions.th.md is in the run folder
      ---
      duration_ms: 383.032604
      type: 'test'
      ...
    # Subtest: should write the confirm page next to the dod and the adr page in the run folder when check and adr pass
    ok 3 - should write the confirm page next to the dod and the adr page in the run folder when check and adr pass
      ---
      duration_ms: 544.545368
      type: 'test'
      ...
    # Subtest: should write no page and add no field when DOD_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when DOD_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 267.71228
      type: 'test'
      ...
    # Subtest: should stop questions with the install line and keep check working when the review-page skill is not installed
    ok 5 - should stop questions with the install line and keep check working when the review-page skill is not installed
      ---
      duration_ms: 274.138702
      type: 'test'
      ...
    # Subtest: should write the questions page when only definition-of-done and review-page are installed
    ok 6 - should write the questions page when only definition-of-done and review-page are installed
      ---
      duration_ms: 194.535022
      type: 'test'
      ...
    # Subtest: should write the same Markdown bytes when DOD_REVIEW_HTML_ENABLED is true or false
    ok 7 - should write the same Markdown bytes when DOD_REVIEW_HTML_ENABLED is true or false
      ---
      duration_ms: 468.987569
      type: 'test'
      ...
    # Subtest: should write no page, name the thai copy to write and exit 3 when REVIEW_PAGE_LANGUAGE is unset and there is no copy
    ok 8 - should write no page, name the thai copy to write and exit 3 when REVIEW_PAGE_LANGUAGE is unset and there is no copy
      ---
      duration_ms: 219.022619
      type: 'test'
      ...
    # Subtest: should render english with no warning when REVIEW_PAGE_LANGUAGE is en even with a thai copy
    ok 9 - should render english with no warning when REVIEW_PAGE_LANGUAGE is en even with a thai copy
      ---
      duration_ms: 149.022062
      type: 'test'
      ...
    # Subtest: should stop with exit 2, name the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 10 - should stop with exit 2, name the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 235.356991
      type: 'test'
      ...
    # Subtest: should stop with exit 2 and name the fix when DOD_REVIEW_HTML_ENABLED has a bad value
    ok 11 - should stop with exit 2 and name the fix when DOD_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 160.594138
      type: 'test'
      ...
    1..11
ok 6 - dod review pages
  ---
  duration_ms: 3157.096352
  type: 'suite'
  ...
# Subtest: optionalModule
    # Subtest: should give the review-page module when it is installed and null when the module is not there
    ok 1 - should give the review-page module when it is installed and null when the module is not there
      ---
      duration_ms: 0.84605
      type: 'test'
      ...
    1..1
ok 7 - optionalModule
  ---
  duration_ms: 0.923671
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
# duration_ms 3430.383149
```

## Save
<!-- verify: written by verify.mjs; sha256:870ae14330f8fb0f -->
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
      duration_ms: 1.525493
      type: 'test'
      ...
    # Subtest: should split the answers when a semicolon or a newline stands between them
    ok 2 - should split the answers when a semicolon or a newline stands between them
      ---
      duration_ms: 0.283187
      type: 'test'
      ...
    # Subtest: should read the id and the option letter when they are lower case
    ok 3 - should read the id and the option letter when they are lower case
      ---
      duration_ms: 0.083201
      type: 'test'
      ...
    # Subtest: should give an empty note when nothing follows the colon
    ok 4 - should give an empty note when nothing follows the colon
      ---
      duration_ms: 0.174087
      type: 'test'
      ...
    # Subtest: should not start a new answer when a note names a question in the middle of a sentence
    ok 5 - should not start a new answer when a note names a question in the middle of a sentence
      ---
      duration_ms: 0.099439
      type: 'test'
      ...
    # Subtest: should read a quoted note without its quotes when the note holds another answer
    ok 6 - should read a quoted note without its quotes when the note holds another answer
      ---
      duration_ms: 0.196425
      type: 'test'
      ...
    # Subtest: should keep the quotes of a note when no other answer is inside them
    ok 7 - should keep the quotes of a note when no other answer is inside them
      ---
      duration_ms: 0.099434
      type: 'test'
      ...
    # Subtest: should read back what the page copies when a note holds text that looks like an answer
    ok 8 - should read back what the page copies when a note holds text that looks like an answer
      ---
      duration_ms: 0.200337
      type: 'test'
      ...
    # Subtest: should keep the words with no letter when the answer names no option
    ok 9 - should keep the words with no letter when the answer names no option
      ---
      duration_ms: 4.438793
      type: 'test'
      ...
    # Subtest: should pick the letter and ask to confirm when words follow it with no colon
    ok 10 - should pick the letter and ask to confirm when words follow it with no colon
      ---
      duration_ms: 0.296693
      type: 'test'
      ...
    # Subtest: should read words when a lower-case letter is a word or is no option
    ok 11 - should read words when a lower-case letter is a word or is no option
      ---
      duration_ms: 0.09203
      type: 'test'
      ...
    # Subtest: should say that there is no answer when the line has no question number
    ok 12 - should say that there is no answer when the line has no question number
      ---
      duration_ms: 0.153125
      type: 'test'
      ...
    # Subtest: should read nothing and name the question when it is there twice in one line
    ok 13 - should read nothing and name the question when it is there twice in one line
      ---
      duration_ms: 0.112519
      type: 'test'
      ...
    # Subtest: should read nothing and name the error when a question or an option is unknown
    ok 14 - should read nothing and name the error when a question or an option is unknown
      ---
      duration_ms: 0.056353
      type: 'test'
      ...
    # Subtest: should name the question when nothing follows it
    ok 15 - should name the question when nothing follows it
      ---
      duration_ms: 0.058624
      type: 'test'
      ...
    # Subtest: should refuse a range when one answer is given for several questions
    ok 16 - should refuse a range when one answer is given for several questions
      ---
      duration_ms: 0.073694
      type: 'test'
      ...
    # Subtest: should name the text when it stands before the first answer
    ok 17 - should name the text whe
... [cut: the output was 24830 chars; the first and last 4000 are kept] ...
  ok 1 - should write a thai page from the copy when the language is not set
      ---
      duration_ms: 20.346002
      type: 'test'
      ...
    # Subtest: should exit 3 and name the copy to write when there is none
    ok 2 - should exit 3 and name the copy to write when there is none
      ---
      duration_ms: 1.420598
      type: 'test'
      ...
    # Subtest: should look for the copy next to the page when the page goes to another folder
    ok 3 - should look for the copy next to the page when the page goes to another folder
      ---
      duration_ms: 24.783529
      type: 'test'
      ...
    # Subtest: should exit 1 with no page when the copy has other questions or letters
    ok 4 - should exit 1 with no page when the copy has other questions or letters
      ---
      duration_ms: 2.521422
      type: 'test'
      ...
    # Subtest: should ask for the copy again when the source changed after the copy was used
    ok 5 - should ask for the copy again when the source changed after the copy was used
      ---
      duration_ms: 18.683749
      type: 'test'
      ...
    # Subtest: should save the answers and exit 3 when the page waits for its copy
    ok 6 - should save the answers and exit 3 when the page waits for its copy
      ---
      duration_ms: 1.068121
      type: 'test'
      ...
    1..6
ok 14 - language of the page
  ---
  duration_ms: 69.203398
  type: 'suite'
  ...
# Subtest: running the CLI
    # Subtest: should print one JSON line and exit 0 when the command works
    ok 1 - should print one JSON line and exit 0 when the command works
      ---
      duration_ms: 162.372115
      type: 'test'
      ...
    # Subtest: should print the errors as one JSON line and exit 1 or 2 when the command fails
    ok 2 - should print the errors as one JSON line and exit 1 or 2 when the command fails
      ---
      duration_ms: 272.397415
      type: 'test'
      ...
    1..2
ok 15 - running the CLI
  ---
  duration_ms: 435.043721
  type: 'suite'
  ...
# Subtest: page that cannot be written
    # Subtest: should exit 1 and save nothing when the page or the answers folder is inside a git tree
    ok 1 - should exit 1 and save nothing when the page or the answers folder is inside a git tree
      ---
      duration_ms: 0.729662
      type: 'test'
      ...
    # Subtest: should say the answers are saved when only the page fails
    ok 2 - should say the answers are saved when only the page fails
      ---
      duration_ms: 2.678911
      type: 'test'
      ...
    # Subtest: should exit 1 with the error when the answers file cannot be written
    ok 3 - should exit 1 with the error when the answers file cannot be written
      ---
      duration_ms: 0.497566
      type: 'test'
      ...
    # Subtest: should refuse the copy when it lost the brief
    ok 4 - should refuse the copy when it lost the brief
      ---
      duration_ms: 0.48517
      type: 'test'
      ...
    # Subtest: should list what is wrong in the copy when the JSON copy cannot be read
    ok 5 - should list what is wrong in the copy when the JSON copy cannot be read
      ---
      duration_ms: 0.430357
      type: 'test'
      ...
    # Subtest: should name the three commands when the command is not one of them
    ok 6 - should name the three commands when the command is not one of them
      ---
      duration_ms: 0.280416
      type: 'test'
      ...
    1..6
ok 16 - page that cannot be written
  ---
  duration_ms: 5.258599
  type: 'suite'
  ...
# Subtest: docs of the question loop
    # Subtest: should show each command and every part of a question when SKILL.md explains the loop
    ok 1 - should show each command and every part of a question when SKILL.md explains the loop
      ---
      duration_ms: 0.359093
      type: 'test'
      ...
    1..1
ok 17 - docs of the question loop
  ---
  duration_ms: 0.40658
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
# duration_ms 968.766736
```

## Change
<!-- verify: written by verify.mjs; sha256:328c440ac301b542 -->
env: cloud (local shell)
run: node --test skills/review-page/answers.test.mjs skills/review-page/review-page.test.mjs skills/definition-of-done/dodcheck.test.mjs skills/qa-sweep/findings.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Change
```
TAP version 13
# Subtest: should pass when every item and required section has a verbatim quote
ok 1 - should pass when every item and required section has a verbatim quote
  ---
  duration_ms: 7.712833
  type: 'test'
  ...
# Subtest: should refuse an item text when it ends with its own source ref (the ADR adds the ref again)
ok 2 - should refuse an item text when it ends with its own source ref (the ADR adds the ref again)
  ---
  duration_ms: 2.378303
  type: 'test'
  ...
# Subtest: should accept an item text when a ref is in the middle or the last bracket is not a ref
ok 3 - should accept an item text when a ref is in the middle or the last bracket is not a ref
  ---
  duration_ms: 0.310686
  type: 'test'
  ...
# Subtest: should list all five required sections when the required block is missing
ok 4 - should list all five required sections when the required block is missing
  ---
  duration_ms: 0.264489
  type: 'test'
  ...
# Subtest: should refuse a required section when it has no source, even if its value is "not relevant"
ok 5 - should refuse a required section when it has no source, even if its value is "not relevant"
  ---
  duration_ms: 0.20519
  type: 'test'
  ...
# Subtest: should refuse an item when its user quote is not in that answer
ok 6 - should refuse an item when its user quote is not in that answer
  ---
  duration_ms: 0.134294
  type: 'test'
  ...
# Subtest: should refuse an item when its ticket quote is not in ticket.md
ok 7 - should refuse an item when its ticket quote is not in ticket.md
  ---
  duration_ms: 2.103937
  type: 'test'
  ...
# Subtest: should refuse a spec quote when it is more than two lines from its ref
ok 8 - should refuse a spec quote when it is more than two lines from its ref
  ---
  duration_ms: 0.171935
  type: 'test'
  ...
# Subtest: should refuse a user source when it carries no question, since a bare "A" means nothing alone
ok 9 - should refuse a user source when it carries no question, since a bare "A" means nothing alone
  ---
  duration_ms: 0.407653
  type: 'test'
  ...
# Subtest: should refuse an assumed item when the user never accepted it in writing
ok 10 - should refuse an assumed item when the user never accepted it in writing
  ---
  duration_ms: 0.273932
  type: 'test'
  ...
# Subtest: should refuse an assumed item when the accepting answer does not name the item
ok 11 - should refuse an assumed item when the accepting answer does not name the item
  ---
  duration_ms: 0.213632
  type: 'test'
  ...
# Subtest: should pass an assumed item when the user accepted it by id in an answer
ok 12 - should pass an assumed item when the user accepted it by id in an answer
  ---
  duration_ms: 0.195468
  type: 'test'
  ...
# Subtest: should fail when a question is left unconfirmed, so a stopped grill cannot export
ok 13 - should fail when a question is left unconfirmed, so a stopped grill cannot export
  ---
  duration_ms: 0.101002
  type: 'test'
  ...
# Subtest: should refuse narrowed kinds when no reason is given
ok 14 - should refuse narrowed kinds when no reason is given
  ---
  duration_ms: 0.085345
  type: 'test'
  ...
# Subtest: should refuse ids that paired-agent-tdd cannot put in a test name, and repeated ids
ok 15 - should refuse ids that paired-agent-tdd cannot put in a test name, and repeated ids
  ---
  duration_ms: 0.111102
  type: 'test'
  ...
# Subtest: should refuse a slug when it could escape docs/dod
ok 16 - should refuse a slug when it could escape docs/dod
  ---
  duration_ms: 0.195104
  type: 'test'
  ...
# Subtest: should refuse an empty items list when nothing is defined
ok 17 - should refuse an empty items list when nothing is defined
  ---
  duration_ms: 6.588964
  type: 'test'
  ...
# Subtest: should export paired-agent-tdd dod[] when the DoD passes, with every source found in the source text
ok 18 - should export paired-agent-tdd dod[] when the DoD passes, with every source found in the source text
  ---
  duration_ms: 0.424203
  type: 'test'
  ...
# Subte
... [cut: the output was 42314 chars; the first and last 4000 are kept] ...
 1 - should write a thai page from the copy when the language is not set
      ---
      duration_ms: 13.488268
      type: 'test'
      ...
    # Subtest: should exit 3 and name the copy to write when there is none
    ok 2 - should exit 3 and name the copy to write when there is none
      ---
      duration_ms: 0.760185
      type: 'test'
      ...
    # Subtest: should look for the copy next to the page when the page goes to another folder
    ok 3 - should look for the copy next to the page when the page goes to another folder
      ---
      duration_ms: 0.323113
      type: 'test'
      ...
    # Subtest: should exit 1 with no page when the copy has other questions or letters
    ok 4 - should exit 1 with no page when the copy has other questions or letters
      ---
      duration_ms: 0.397114
      type: 'test'
      ...
    # Subtest: should ask for the copy again when the source changed after the copy was used
    ok 5 - should ask for the copy again when the source changed after the copy was used
      ---
      duration_ms: 13.904864
      type: 'test'
      ...
    # Subtest: should save the answers and exit 3 when the page waits for its copy
    ok 6 - should save the answers and exit 3 when the page waits for its copy
      ---
      duration_ms: 0.636642
      type: 'test'
      ...
    1..6
ok 85 - language of the page
  ---
  duration_ms: 29.663147
  type: 'suite'
  ...
# Subtest: running the CLI
    # Subtest: should print one JSON line and exit 0 when the command works
    ok 1 - should print one JSON line and exit 0 when the command works
      ---
      duration_ms: 111.083527
      type: 'test'
      ...
    # Subtest: should print the errors as one JSON line and exit 1 or 2 when the command fails
    ok 2 - should print the errors as one JSON line and exit 1 or 2 when the command fails
      ---
      duration_ms: 159.355482
      type: 'test'
      ...
    1..2
ok 86 - running the CLI
  ---
  duration_ms: 270.571083
  type: 'suite'
  ...
# Subtest: page that cannot be written
    # Subtest: should exit 1 and save nothing when the page or the answers folder is inside a git tree
    ok 1 - should exit 1 and save nothing when the page or the answers folder is inside a git tree
      ---
      duration_ms: 0.800787
      type: 'test'
      ...
    # Subtest: should say the answers are saved when only the page fails
    ok 2 - should say the answers are saved when only the page fails
      ---
      duration_ms: 1.548696
      type: 'test'
      ...
    # Subtest: should exit 1 with the error when the answers file cannot be written
    ok 3 - should exit 1 with the error when the answers file cannot be written
      ---
      duration_ms: 0.413832
      type: 'test'
      ...
    # Subtest: should refuse the copy when it lost the brief
    ok 4 - should refuse the copy when it lost the brief
      ---
      duration_ms: 0.477992
      type: 'test'
      ...
    # Subtest: should list what is wrong in the copy when the JSON copy cannot be read
    ok 5 - should list what is wrong in the copy when the JSON copy cannot be read
      ---
      duration_ms: 0.522886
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
  duration_ms: 4.293619
  type: 'suite'
  ...
# Subtest: docs of the question loop
    # Subtest: should show each command and every part of a question when SKILL.md explains the loop
    ok 1 - should show each command and every part of a question when SKILL.md explains the loop
      ---
      duration_ms: 2.493346
      type: 'test'
      ...
    1..1
ok 88 - docs of the question loop
  ---
  duration_ms: 2.553644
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
# duration_ms 4501.687391
```

## Words
<!-- verify: written by verify.mjs; sha256:74db5ea6396529f2 -->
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
      duration_ms: 9.953471
      type: 'test'
      ...
    # Subtest: should split the answers when a semicolon or a newline stands between them
    ok 2 - should split the answers when a semicolon or a newline stands between them
      ---
      duration_ms: 0.444285
      type: 'test'
      ...
    # Subtest: should read the id and the option letter when they are lower case
    ok 3 - should read the id and the option letter when they are lower case
      ---
      duration_ms: 0.107612
      type: 'test'
      ...
    # Subtest: should give an empty note when nothing follows the colon
    ok 4 - should give an empty note when nothing follows the colon
      ---
      duration_ms: 0.152873
      type: 'test'
      ...
    # Subtest: should not start a new answer when a note names a question in the middle of a sentence
    ok 5 - should not start a new answer when a note names a question in the middle of a sentence
      ---
      duration_ms: 0.101919
      type: 'test'
      ...
    # Subtest: should read a quoted note without its quotes when the note holds another answer
    ok 6 - should read a quoted note without its quotes when the note holds another answer
      ---
      duration_ms: 0.281412
      type: 'test'
      ...
    # Subtest: should keep the quotes of a note when no other answer is inside them
    ok 7 - should keep the quotes of a note when no other answer is inside them
      ---
      duration_ms: 0.121163
      type: 'test'
      ...
    # Subtest: should read back what the page copies when a note holds text that looks like an answer
    ok 8 - should read back what the page copies when a note holds text that looks like an answer
      ---
      duration_ms: 0.253933
      type: 'test'
      ...
    # Subtest: should keep the words with no letter when the answer names no option
    ok 9 - should keep the words with no letter when the answer names no option
      ---
      duration_ms: 0.340126
      type: 'test'
      ...
    # Subtest: should pick the letter and ask to confirm when words follow it with no colon
    ok 10 - should pick the letter and ask to confirm when words follow it with no colon
      ---
      duration_ms: 0.320013
      type: 'test'
      ...
    # Subtest: should read words when a lower-case letter is a word or is no option
    ok 11 - should read words when a lower-case letter is a word or is no option
      ---
      duration_ms: 5.196829
      type: 'test'
      ...
    # Subtest: should say that there is no answer when the line has no question number
    ok 12 - should say that there is no answer when the line has no question number
      ---
      duration_ms: 0.205382
      type: 'test'
      ...
    # Subtest: should read nothing and name the question when it is there twice in one line
    ok 13 - should read nothing and name the question when it is there twice in one line
      ---
      duration_ms: 0.096717
      type: 'test'
      ...
    # Subtest: should read nothing and name the error when a question or an option is unknown
    ok 14 - should read nothing and name the error when a question or an option is unknown
      ---
      duration_ms: 0.083549
      type: 'test'
      ...
    # Subtest: should name the question when nothing follows it
    ok 15 - should name the question when nothing follows it
      ---
      duration_ms: 0.088874
      type: 'test'
      ...
    # Subtest: should refuse a range when one answer is given for several questions
    ok 16 - should refuse a range when one answer is given for several questions
      ---
      duration_ms: 0.104831
      type: 'test'
      ...
    # Subtest: should name the text when it stands before the first answer
    ok 17 - should name the text wh
... [cut: the output was 24845 chars; the first and last 4000 are kept] ...
ok 1 - should write a thai page from the copy when the language is not set
      ---
      duration_ms: 15.999317
      type: 'test'
      ...
    # Subtest: should exit 3 and name the copy to write when there is none
    ok 2 - should exit 3 and name the copy to write when there is none
      ---
      duration_ms: 10.29633
      type: 'test'
      ...
    # Subtest: should look for the copy next to the page when the page goes to another folder
    ok 3 - should look for the copy next to the page when the page goes to another folder
      ---
      duration_ms: 0.532314
      type: 'test'
      ...
    # Subtest: should exit 1 with no page when the copy has other questions or letters
    ok 4 - should exit 1 with no page when the copy has other questions or letters
      ---
      duration_ms: 4.032344
      type: 'test'
      ...
    # Subtest: should ask for the copy again when the source changed after the copy was used
    ok 5 - should ask for the copy again when the source changed after the copy was used
      ---
      duration_ms: 15.121097
      type: 'test'
      ...
    # Subtest: should save the answers and exit 3 when the page waits for its copy
    ok 6 - should save the answers and exit 3 when the page waits for its copy
      ---
      duration_ms: 0.849707
      type: 'test'
      ...
    1..6
ok 14 - language of the page
  ---
  duration_ms: 47.104394
  type: 'suite'
  ...
# Subtest: running the CLI
    # Subtest: should print one JSON line and exit 0 when the command works
    ok 1 - should print one JSON line and exit 0 when the command works
      ---
      duration_ms: 116.53007
      type: 'test'
      ...
    # Subtest: should print the errors as one JSON line and exit 1 or 2 when the command fails
    ok 2 - should print the errors as one JSON line and exit 1 or 2 when the command fails
      ---
      duration_ms: 326.531765
      type: 'test'
      ...
    1..2
ok 15 - running the CLI
  ---
  duration_ms: 443.222729
  type: 'suite'
  ...
# Subtest: page that cannot be written
    # Subtest: should exit 1 and save nothing when the page or the answers folder is inside a git tree
    ok 1 - should exit 1 and save nothing when the page or the answers folder is inside a git tree
      ---
      duration_ms: 1.051254
      type: 'test'
      ...
    # Subtest: should say the answers are saved when only the page fails
    ok 2 - should say the answers are saved when only the page fails
      ---
      duration_ms: 4.660058
      type: 'test'
      ...
    # Subtest: should exit 1 with the error when the answers file cannot be written
    ok 3 - should exit 1 with the error when the answers file cannot be written
      ---
      duration_ms: 3.235999
      type: 'test'
      ...
    # Subtest: should refuse the copy when it lost the brief
    ok 4 - should refuse the copy when it lost the brief
      ---
      duration_ms: 0.717535
      type: 'test'
      ...
    # Subtest: should list what is wrong in the copy when the JSON copy cannot be read
    ok 5 - should list what is wrong in the copy when the JSON copy cannot be read
      ---
      duration_ms: 6.011479
      type: 'test'
      ...
    # Subtest: should name the three commands when the command is not one of them
    ok 6 - should name the three commands when the command is not one of them
      ---
      duration_ms: 0.388219
      type: 'test'
      ...
    1..6
ok 16 - page that cannot be written
  ---
  duration_ms: 16.313884
  type: 'suite'
  ...
# Subtest: docs of the question loop
    # Subtest: should show each command and every part of a question when SKILL.md explains the loop
    ok 1 - should show each command and every part of a question when SKILL.md explains the loop
      ---
      duration_ms: 0.498763
      type: 'test'
      ...
    1..1
ok 17 - docs of the question loop
  ---
  duration_ms: 0.558042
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
# duration_ms 1121.323935
```

## Answered
<!-- verify: written by verify.mjs; sha256:d6bc4db109d7c473 -->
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
      duration_ms: 2.242481
      type: 'test'
      ...
    # Subtest: should give the number of questions when the file is JSON
    ok 2 - should give the number of questions when the file is JSON
      ---
      duration_ms: 0.602797
      type: 'test'
      ...
    # Subtest: should exit 1 with every error when the brief and a source are missing
    ok 3 - should exit 1 with every error when the brief and a source are missing
      ---
      duration_ms: 0.476129
      type: 'test'
      ...
    # Subtest: should exit 1 and name the key when the JSON has an unknown one
    ok 4 - should exit 1 and name the key when the JSON has an unknown one
      ---
      duration_ms: 0.340256
      type: 'test'
      ...
    # Subtest: should exit 1 and name the file when it cannot be read
    ok 5 - should exit 1 and name the file when it cannot be read
      ---
      duration_ms: 0.524372
      type: 'test'
      ...
    1..5
ok 1 - check command
  ---
  duration_ms: 4.824091
  type: 'suite'
  ...
# Subtest: usage
    # Subtest: should exit 2 with one error when the command line is wrong
    ok 1 - should exit 2 with one error when the command line is wrong
      ---
      duration_ms: 4.946951
      type: 'test'
      ...
    # Subtest: should exit 2 when the file name ends in neither .md nor .json
    ok 2 - should exit 2 when the file name ends in neither .md nor .json
      ---
      duration_ms: 0.37062
      type: 'test'
      ...
    # Subtest: should exit 2 and save nothing when REVIEW_PAGE_LANGUAGE is not a language code
    ok 3 - should exit 2 and save nothing when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 0.483222
      type: 'test'
      ...
    1..3
ok 2 - usage
  ---
  duration_ms: 5.990856
  type: 'suite'
  ...
# Subtest: page command
    # Subtest: should write the page next to the file when no answer is saved
    ok 1 - should write the page next to the file when no answer is saved
      ---
      duration_ms: 2.954989
      type: 'test'
      ...
    # Subtest: should write no page when a question is not complete
    ok 2 - should write no page when a question is not complete
      ---
      duration_ms: 2.120862
      type: 'test'
      ...
    # Subtest: should use the other folder and the other answers file when the options name them
    ok 3 - should use the other folder and the other answers file when the options name them
      ---
      duration_ms: 1.313221
      type: 'test'
      ...
    # Subtest: should show the brief first and the source in each question when it writes the page
    ok 4 - should show the brief first and the source in each question when it writes the page
      ---
      duration_ms: 1.681007
      type: 'test'
      ...
    # Subtest: should escape all text of the user when it holds HTML
    ok 5 - should escape all text of the user when it holds HTML
      ---
      duration_ms: 0.903516
      type: 'test'
      ...
    # Subtest: should give the same page bytes when the same questions come as Markdown and as JSON
    ok 6 - should give the same page bytes when the same questions come as Markdown and as JSON
      ---
      duration_ms: 1.955774
      type: 'test'
      ...
    1..6
ok 3 - page command
  ---
  duration_ms: 11.15122
  type: 'suite'
  ...
# Subtest: answered questions on the page
    # Subtest: should fold the answered question on top and mark the open one new when one answer is saved
    ok 1 - should fold the answered question on top and mark the open one new when one answer is saved
      ---
      duration_ms: 0.885351
      type: 'test'
      ...
    # Subtest: should mark no question new when no answer is saved for a question of the file
    ok 2 - should mark no question new when no answer is saved for a question of the file
    
... [cut: the output was 11005 chars; the first and last 4000 are kept] ...
s not set
    ok 1 - should write a thai page from the copy when the language is not set
      ---
      duration_ms: 3.012879
      type: 'test'
      ...
    # Subtest: should exit 3 and name the copy to write when there is none
    ok 2 - should exit 3 and name the copy to write when there is none
      ---
      duration_ms: 4.234898
      type: 'test'
      ...
    # Subtest: should look for the copy next to the page when the page goes to another folder
    ok 3 - should look for the copy next to the page when the page goes to another folder
      ---
      duration_ms: 0.819171
      type: 'test'
      ...
    # Subtest: should exit 1 with no page when the copy has other questions or letters
    ok 4 - should exit 1 with no page when the copy has other questions or letters
      ---
      duration_ms: 0.497717
      type: 'test'
      ...
    # Subtest: should ask for the copy again when the source changed after the copy was used
    ok 5 - should ask for the copy again when the source changed after the copy was used
      ---
      duration_ms: 2.206742
      type: 'test'
      ...
    # Subtest: should save the answers and exit 3 when the page waits for its copy
    ok 6 - should save the answers and exit 3 when the page waits for its copy
      ---
      duration_ms: 0.611521
      type: 'test'
      ...
    1..6
ok 6 - language of the page
  ---
  duration_ms: 11.56199
  type: 'suite'
  ...
# Subtest: running the CLI
    # Subtest: should print one JSON line and exit 0 when the command works
    ok 1 - should print one JSON line and exit 0 when the command works
      ---
      duration_ms: 58.36791
      type: 'test'
      ...
    # Subtest: should print the errors as one JSON line and exit 1 or 2 when the command fails
    ok 2 - should print the errors as one JSON line and exit 1 or 2 when the command fails
      ---
      duration_ms: 85.662711
      type: 'test'
      ...
    1..2
ok 7 - running the CLI
  ---
  duration_ms: 144.181159
  type: 'suite'
  ...
# Subtest: page that cannot be written
    # Subtest: should exit 1 and save nothing when the page or the answers folder is inside a git tree
    ok 1 - should exit 1 and save nothing when the page or the answers folder is inside a git tree
      ---
      duration_ms: 1.103157
      type: 'test'
      ...
    # Subtest: should say the answers are saved when only the page fails
    ok 2 - should say the answers are saved when only the page fails
      ---
      duration_ms: 2.002441
      type: 'test'
      ...
    # Subtest: should exit 1 with the error when the answers file cannot be written
    ok 3 - should exit 1 with the error when the answers file cannot be written
      ---
      duration_ms: 1.391498
      type: 'test'
      ...
    # Subtest: should refuse the copy when it lost the brief
    ok 4 - should refuse the copy when it lost the brief
      ---
      duration_ms: 1.203599
      type: 'test'
      ...
    # Subtest: should list what is wrong in the copy when the JSON copy cannot be read
    ok 5 - should list what is wrong in the copy when the JSON copy cannot be read
      ---
      duration_ms: 0.737931
      type: 'test'
      ...
    # Subtest: should name the three commands when the command is not one of them
    ok 6 - should name the three commands when the command is not one of them
      ---
      duration_ms: 0.302297
      type: 'test'
      ...
    1..6
ok 8 - page that cannot be written
  ---
  duration_ms: 6.986855
  type: 'suite'
  ...
# Subtest: docs of the question loop
    # Subtest: should show each command and every part of a question when SKILL.md explains the loop
    ok 1 - should show each command and every part of a question when SKILL.md explains the loop
      ---
      duration_ms: 0.457203
      type: 'test'
      ...
    1..1
ok 9 - docs of the question loop
  ---
  duration_ms: 0.509302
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
# duration_ms 314.25038
```

## Lang
<!-- verify: written by verify.mjs; sha256:51f8512cf0348123 -->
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
      duration_ms: 2.37058
      type: 'test'
      ...
    # Subtest: should give the number of questions when the file is JSON
    ok 2 - should give the number of questions when the file is JSON
      ---
      duration_ms: 0.730447
      type: 'test'
      ...
    # Subtest: should exit 1 with every error when the brief and a source are missing
    ok 3 - should exit 1 with every error when the brief and a source are missing
      ---
      duration_ms: 0.627127
      type: 'test'
      ...
    # Subtest: should exit 1 and name the key when the JSON has an unknown one
    ok 4 - should exit 1 and name the key when the JSON has an unknown one
      ---
      duration_ms: 0.451459
      type: 'test'
      ...
    # Subtest: should exit 1 and name the file when it cannot be read
    ok 5 - should exit 1 and name the file when it cannot be read
      ---
      duration_ms: 0.553405
      type: 'test'
      ...
    1..5
ok 1 - check command
  ---
  duration_ms: 5.528824
  type: 'suite'
  ...
# Subtest: usage
    # Subtest: should exit 2 with one error when the command line is wrong
    ok 1 - should exit 2 with one error when the command line is wrong
      ---
      duration_ms: 1.787113
      type: 'test'
      ...
    # Subtest: should exit 2 when the file name ends in neither .md nor .json
    ok 2 - should exit 2 when the file name ends in neither .md nor .json
      ---
      duration_ms: 0.960304
      type: 'test'
      ...
    # Subtest: should exit 2 and save nothing when REVIEW_PAGE_LANGUAGE is not a language code
    ok 3 - should exit 2 and save nothing when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 0.573731
      type: 'test'
      ...
    1..3
ok 2 - usage
  ---
  duration_ms: 3.556822
  type: 'suite'
  ...
# Subtest: page command
    # Subtest: should write the page next to the file when no answer is saved
    ok 1 - should write the page next to the file when no answer is saved
      ---
      duration_ms: 3.157462
      type: 'test'
      ...
    # Subtest: should write no page when a question is not complete
    ok 2 - should write no page when a question is not complete
      ---
      duration_ms: 0.614191
      type: 'test'
      ...
    # Subtest: should use the other folder and the other answers file when the options name them
    ok 3 - should use the other folder and the other answers file when the options name them
      ---
      duration_ms: 1.442804
      type: 'test'
      ...
    # Subtest: should show the brief first and the source in each question when it writes the page
    ok 4 - should show the brief first and the source in each question when it writes the page
      ---
      duration_ms: 1.479308
      type: 'test'
      ...
    # Subtest: should escape all text of the user when it holds HTML
    ok 5 - should escape all text of the user when it holds HTML
      ---
      duration_ms: 1.076257
      type: 'test'
      ...
    # Subtest: should give the same page bytes when the same questions come as Markdown and as JSON
    ok 6 - should give the same page bytes when the same questions come as Markdown and as JSON
      ---
      duration_ms: 2.431547
      type: 'test'
      ...
    1..6
ok 3 - page command
  ---
  duration_ms: 10.473778
  type: 'suite'
  ...
# Subtest: answered questions on the page
    # Subtest: should fold the answered question on top and mark the open one new when one answer is saved
    ok 1 - should fold the answered question on top and mark the open one new when one answer is saved
      ---
      duration_ms: 1.130121
      type: 'test'
      ...
    # Subtest: should mark no question new when no answer is saved for a question of the file
    ok 2 - should mark no question new when no answer is saved for a question of the file
   
... [cut: the output was 11006 chars; the first and last 4000 are kept] ...
 not set
    ok 1 - should write a thai page from the copy when the language is not set
      ---
      duration_ms: 2.340281
      type: 'test'
      ...
    # Subtest: should exit 3 and name the copy to write when there is none
    ok 2 - should exit 3 and name the copy to write when there is none
      ---
      duration_ms: 0.996601
      type: 'test'
      ...
    # Subtest: should look for the copy next to the page when the page goes to another folder
    ok 3 - should look for the copy next to the page when the page goes to another folder
      ---
      duration_ms: 0.35588
      type: 'test'
      ...
    # Subtest: should exit 1 with no page when the copy has other questions or letters
    ok 4 - should exit 1 with no page when the copy has other questions or letters
      ---
      duration_ms: 0.470776
      type: 'test'
      ...
    # Subtest: should ask for the copy again when the source changed after the copy was used
    ok 5 - should ask for the copy again when the source changed after the copy was used
      ---
      duration_ms: 2.277161
      type: 'test'
      ...
    # Subtest: should save the answers and exit 3 when the page waits for its copy
    ok 6 - should save the answers and exit 3 when the page waits for its copy
      ---
      duration_ms: 0.529261
      type: 'test'
      ...
    1..6
ok 6 - language of the page
  ---
  duration_ms: 7.153019
  type: 'suite'
  ...
# Subtest: running the CLI
    # Subtest: should print one JSON line and exit 0 when the command works
    ok 1 - should print one JSON line and exit 0 when the command works
      ---
      duration_ms: 42.552776
      type: 'test'
      ...
    # Subtest: should print the errors as one JSON line and exit 1 or 2 when the command fails
    ok 2 - should print the errors as one JSON line and exit 1 or 2 when the command fails
      ---
      duration_ms: 83.653333
      type: 'test'
      ...
    1..2
ok 7 - running the CLI
  ---
  duration_ms: 126.331836
  type: 'suite'
  ...
# Subtest: page that cannot be written
    # Subtest: should exit 1 and save nothing when the page or the answers folder is inside a git tree
    ok 1 - should exit 1 and save nothing when the page or the answers folder is inside a git tree
      ---
      duration_ms: 4.023865
      type: 'test'
      ...
    # Subtest: should say the answers are saved when only the page fails
    ok 2 - should say the answers are saved when only the page fails
      ---
      duration_ms: 1.281919
      type: 'test'
      ...
    # Subtest: should exit 1 with the error when the answers file cannot be written
    ok 3 - should exit 1 with the error when the answers file cannot be written
      ---
      duration_ms: 0.366533
      type: 'test'
      ...
    # Subtest: should refuse the copy when it lost the brief
    ok 4 - should refuse the copy when it lost the brief
      ---
      duration_ms: 0.474756
      type: 'test'
      ...
    # Subtest: should list what is wrong in the copy when the JSON copy cannot be read
    ok 5 - should list what is wrong in the copy when the JSON copy cannot be read
      ---
      duration_ms: 1.437791
      type: 'test'
      ...
    # Subtest: should name the three commands when the command is not one of them
    ok 6 - should name the three commands when the command is not one of them
      ---
      duration_ms: 0.328853
      type: 'test'
      ...
    1..6
ok 8 - page that cannot be written
  ---
  duration_ms: 8.185889
  type: 'suite'
  ...
# Subtest: docs of the question loop
    # Subtest: should show each command and every part of a question when SKILL.md explains the loop
    ok 1 - should show each command and every part of a question when SKILL.md explains the loop
      ---
      duration_ms: 0.355707
      type: 'test'
      ...
    1..1
ok 9 - docs of the question loop
  ---
  duration_ms: 0.402238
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
# duration_ms 291.866331
```

## Board
<!-- verify: written by verify.mjs; sha256:f540455c4b5e96f6 -->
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
      duration_ms: 155.633326
      type: 'test'
      ...
    # Subtest: should refuse and write no page when board.json does not pass its check
    ok 2 - should refuse and write no page when board.json does not pass its check
      ---
      duration_ms: 121.934808
      type: 'test'
      ...
    # Subtest: should refuse when board.json is missing
    ok 3 - should refuse when board.json is missing
      ---
      duration_ms: 135.200164
      type: 'test'
      ...
    # Subtest: should refuse with the parse error when board.json is not JSON
    ok 4 - should refuse with the parse error when board.json is not JSON
      ---
      duration_ms: 121.762996
      type: 'test'
      ...
    # Subtest: should hand the page to the subagent with a warning when the page cannot be written
    ok 5 - should hand the page to the subagent with a warning when the page cannot be written
      ---
      duration_ms: 116.357698
      type: 'test'
      ...
    # Subtest: should write no page and ask for the thai copy again with exit 3 when the board changed after it was translated
    ok 6 - should write no page and ask for the thai copy again with exit 3 when the board changed after it was translated
      ---
      duration_ms: 218.860883
      type: 'test'
      ...
    # Subtest: should refuse the copy and write no page when its variants, question or recommendation differ from board.json
    ok 7 - should refuse the copy and write no page when its variants, question or recommendation differ from board.json
      ---
      duration_ms: 312.301418
      type: 'test'
      ...
    # Subtest: should hand the page to the subagent with a warning when the skill is installed without the review-page skill
    ok 8 - should hand the page to the subagent with a warning when the skill is installed without the review-page skill
      ---
      duration_ms: 92.574188
      type: 'test'
      ...
    # Subtest: should hand the page to the subagent and write nothing when WORKFLOW_BOARD_HTML_ENABLED is false
    ok 9 - should hand the page to the subagent and write nothing when WORKFLOW_BOARD_HTML_ENABLED is false
      ---
      duration_ms: 87.400703
      type: 'test'
      ...
    # Subtest: should exit 2 when WORKFLOW_BOARD_HTML_ENABLED has a bad value
    ok 10 - should exit 2 when WORKFLOW_BOARD_HTML_ENABLED has a bad value
      ---
      duration_ms: 114.955709
      type: 'test'
      ...
    # Subtest: should exit 3 naming board.th.json with no page, then render the thai copy, when REVIEW_PAGE_LANGUAGE is unset
    ok 11 - should exit 3 naming board.th.json with no page, then render the thai copy, when REVIEW_PAGE_LANGUAGE is unset
      ---
      duration_ms: 186.110143
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 12 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 181.517774
      type: 'test'
      ...
    1..12
ok 1 - concept board page
  ---
  duration_ms: 1846.043999
  type: 'suite'
  ...
# Subtest: boardPage
    # Subtest: should hand the page to the subagent with a warning and write no board.md when the review-page module is missing
    ok 1 - should hand the page to the subagent with a warning and write no board.md when the review-page module is missing
      ---
      duration_ms: 0.601352
      type: 'test'
      ...
    # Subtest: should title the page without a slug and draw no diagram when the board has neither
    ok 2 - should title the page without a slug and draw no diagram when the board has neither
      ---
      duration_ms: 2.682784
      type: 'test'
      ...
    1..2
ok 2 - boardPage
  ---
  duration_ms: 3.444757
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
# duration_ms 1926.816736
```

## Interface
<!-- verify: written by verify.mjs; sha256:cbeabb8e7d681017 -->
env: cloud (local shell)
run: node --test skills/definition-of-done/approval.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Interface
```
TAP version 13
# warning: no HTML page: no page yet: write /tmp/dod-approval-q5u4f8/4/r/csv-2026-12-22T09-27-18.631Z-20677/0001-csv.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# warning: no HTML page: no page yet: write /tmp/dod-approval-q5u4f8/4/r/csv-2026-12-22T09-27-18.631Z-20677/interface.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# warning: no HTML page: no page yet: write /tmp/dod-approval-q5u4f8/8/r/csv-2026-12-22T09-27-18.766Z-20677/ticket-new.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# warning: no HTML page: no page yet: write /tmp/dod-approval-q5u4f8/8/r/csv-2026-12-22T09-27-18.766Z-20677/ticket-new.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# Subtest: interface page
    # Subtest: should write interface.html with the section, its diagram and an approve or change picker when adr-check passes
    ok 1 - should write interface.html with the section, its diagram and an approve or change picker when adr-check passes
      ---
      duration_ms: 73.572157
      type: 'test'
      ...
    # Subtest: should not approve when the Interface changed after its page was made
    ok 2 - should not approve when the Interface changed after its page was made
      ---
      duration_ms: 46.633485
      type: 'test'
      ...
    # Subtest: should write no page and say why when the Interface section is still empty
    ok 3 - should write no page and say why when the Interface section is still empty
      ---
      duration_ms: 44.402868
      type: 'test'
      ...
    # Subtest: should ask for the thai copy, then show it, when the page language is th
    ok 4 - should ask for the thai copy, then show it, when the page language is th
      ---
      duration_ms: 53.578969
      type: 'test'
      ...
    # Subtest: should add no field and write no page when DOD_REVIEW_HTML_ENABLED is false
    ok 5 - should add no field and write no page when DOD_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 31.148175
      type: 'test'
      ...
    1..5
ok 1 - interface page
  ---
  duration_ms: 250.393738
  type: 'suite'
  ...
# Subtest: ticket page
    # Subtest: should write ticket.html with the new text, the changed lines marked and the picker when ticket-check passes
    ok 1 - should write ticket.html with the new text, the changed lines marked and the picker when ticket-check passes
      ---
      duration_ms: 24.945646
      type: 'test'
      ...
    # Subtest: should write no ticket page when the new text dropped an original sentence
    ok 2 - should write no ticket page when the new text dropped an original sentence
      ---
      duration_ms: 28.678069
      type: 'test'
      ...
    # Subtest: should need no copy when the ticket is written in the page language, and one when it is not
    ok 3 - should need no copy when the ticket is written in the page language, and one when it is not
      ---
      duration_ms: 33.943494
      type: 'test'
      ...
    # Subtest: should write no page when ticket-check compares the posted ticket
    ok 4 - should write no page when ticket-check compares the posted ticket
      ---
      duration_ms: 24.003646
      type: 'test'
      ...
    1..4
ok 2 - ticket page
  ---
  duration_ms: 111.94192
  type: 'suite'
  ...
# Subtest: ticket approval line
    # Subtest: should let the guard pass the post when the line copied from the page is saved
    ok 1 - should let the guard pass the post when the line copied from the page is saved
      ---
      duration_ms: 114.592741
      type: 'test'
      ...
    # Subtest: should keep the post denied when one character of the ticket changed after the page
    ok 2 - should keep the post denied when one character of the ticket changed after the page
      ---
      duration_ms: 80.234031
      type: 'test'
      ...
    # Subtest: should deny the post again when the approved ticket changes or the user takes the approval back
    ok 3 - should deny the post again when the approved ticket changes or the user takes the approval back
      ---
      duration_ms: 143.964822
      type: 'test'
      ...
    # Subtest: should approve nothing when the line is not exactly one from the page
    ok 4 - should approve nothing when the line is not exactly one from the page
      ---
      duration_ms: 29.642325
      type: 'test'
      ...
    # Subtest: should keep an approved ticket open when the user asks for a change to the Interface
    ok 5 - should keep an approved ticket open when the user asks for a change to the Interface
      ---
      duration_ms: 59.575666
      type: 'test'
      ...
    # Subtest: should still deny the agent approve when the approval command exists
    ok 6 - should still deny the agent approve when the approval command exists
      ---
      duration_ms: 135.234186
      type: 'test'
      ...
    # Subtest: should stamp the time it is given when a line is saved
    ok 7 - should stamp the time it is given when a line is saved
      ---
      duration_ms: 29.077715
      type: 'test'
      ...
    1..7
ok 3 - ticket approval line
  ---
  duration_ms: 592.765829
  type: 'suite'
  ...
# Subtest: approval that is not plain
    # Subtest: should approve nothing when the approve line carries a note
    ok 1 - should approve nothing when the approve line carries a note
      ---
      duration_ms: 70.431733
      type: 'test'
      ...
    # Subtest: should approve no Interface when there is no Interface text yet
    ok 2 - should approve no Interface when there is no Interface text yet
      ---
      duration_ms: 30.419355
      type: 'test'
      ...
    # Subtest: should approve the Interface of the page when the session was opened with another slug
    ok 3 - should approve the Interface of the page when the session was opened with another slug
      ---
      duration_ms: 35.031127
      type: 'test'
      ...
    # Subtest: should keep every sign of the note when the line comes on stdin
    ok 4 - should keep every sign of the note when the line comes on stdin
      ---
      duration_ms: 87.627038
      type: 'test'
      ...
    1..4
ok 4 - approval that is not plain
  ---
  duration_ms: 223.725752
  type: 'suite'
  ...
# Subtest: questions with the review-page skill
    # Subtest: should stop with the install line when the skill is not there
    ok 1 - should stop with the install line when the skill is not there
      ---
      duration_ms: 29.490795
      type: 'test'
      ...
    # Subtest: should list what is wrong in the copy when questions finds another letter there
    ok 2 - should list what is wrong in the copy when questions finds another letter there
      ---
      duration_ms: 31.237583
      type: 'test'
      ...
    # Subtest: should write no Interface page when the draft lost an answer
    ok 3 - should write no Interface page when the draft lost an answer
      ---
      duration_ms: 32.670776
      type: 'test'
      ...
    1..3
ok 5 - questions with the review-page skill
  ---
  duration_ms: 93.582305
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
# duration_ms 1387.161237
```

## Ticket
<!-- verify: written by verify.mjs; sha256:cf4a43f164feaad9 -->
env: cloud (local shell)
run: node --test skills/definition-of-done/approval.e2e.test.mjs skills/review-page/diff.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Ticket
```
TAP version 13
# warning: no HTML page: no page yet: write /tmp/dod-approval-mlyIPo/4/r/csv-2026-12-22T09-27-19.989Z-21818/0001-csv.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# warning: no HTML page: no page yet: write /tmp/dod-approval-mlyIPo/4/r/csv-2026-12-22T09-27-19.989Z-21818/interface.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# warning: no HTML page: no page yet: write /tmp/dod-approval-mlyIPo/8/r/csv-2026-12-22T09-27-20.114Z-21818/ticket-new.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# warning: no HTML page: no page yet: write /tmp/dod-approval-mlyIPo/8/r/csv-2026-12-22T09-27-20.114Z-21818/ticket-new.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# Subtest: interface page
    # Subtest: should write interface.html with the section, its diagram and an approve or change picker when adr-check passes
    ok 1 - should write interface.html with the section, its diagram and an approve or change picker when adr-check passes
      ---
      duration_ms: 39.802249
      type: 'test'
      ...
    # Subtest: should not approve when the Interface changed after its page was made
    ok 2 - should not approve when the Interface changed after its page was made
      ---
      duration_ms: 31.092318
      type: 'test'
      ...
    # Subtest: should write no page and say why when the Interface section is still empty
    ok 3 - should write no page and say why when the Interface section is still empty
      ---
      duration_ms: 28.788845
      type: 'test'
      ...
    # Subtest: should ask for the thai copy, then show it, when the page language is th
    ok 4 - should ask for the thai copy, then show it, when the page language is th
      ---
      duration_ms: 33.207462
      type: 'test'
      ...
    # Subtest: should add no field and write no page when DOD_REVIEW_HTML_ENABLED is false
    ok 5 - should add no field and write no page when DOD_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 33.75143
      type: 'test'
      ...
    1..5
ok 1 - interface page
  ---
  duration_ms: 167.431572
  type: 'suite'
  ...
# Subtest: ticket page
    # Subtest: should write ticket.html with the new text, the changed lines marked and the picker when ticket-check passes
    ok 1 - should write ticket.html with the new text, the changed lines marked and the picker when ticket-check passes
      ---
      duration_ms: 28.916305
      type: 'test'
      ...
    # Subtest: should write no ticket page when the new text dropped an original sentence
    ok 2 - should write no ticket page when the new text dropped an original sentence
      ---
      duration_ms: 31.808252
      type: 'test'
      ...
    # Subtest: should need no copy when the ticket is written in the page language, and one when it is not
    ok 3 - should need no copy when the ticket is written in the page language, and one when it is not
      ---
      duration_ms: 24.272305
      type: 'test'
      ...
    # Subtest: should write no page when ticket-check compares the posted ticket
    ok 4 - should write no page when ticket-check compares the posted ticket
      ---
      duration_ms: 33.777272
      type: 'test'
      ...
    1..4
ok 2 - ticket page
  ---
  duration_ms: 119.272742
  type: 'suite'
  ...
# Subtest: ticket approval line
    # Subtest: should let the guard pass the post when the line copied from the page is saved
    ok 1 - should let the guard pass the post when the line copied from the page is saved
      ---
      duration_ms: 115.121272
      type: 'test'
      ...
    # Subtest: should keep the post denied when one character of the ticket changed after the page
    ok 2 - should keep the post denied when one character of the ticket changed after the page
      ---
      duration_ms: 70.532564
      type: 'test'
      ...
    # Subtest: should deny the post again when the approved ticket changes or the user takes the approval back
    ok 3 - should deny the post again when th
... [cut: the output was 8905 chars; the first and last 4000 are kept] ...
given when a line is saved
    ok 7 - should stamp the time it is given when a line is saved
      ---
      duration_ms: 31.66652
      type: 'test'
      ...
    1..7
ok 3 - ticket approval line
  ---
  duration_ms: 609.36218
  type: 'suite'
  ...
# Subtest: approval that is not plain
    # Subtest: should approve nothing when the approve line carries a note
    ok 1 - should approve nothing when the approve line carries a note
      ---
      duration_ms: 73.729469
      type: 'test'
      ...
    # Subtest: should approve no Interface when there is no Interface text yet
    ok 2 - should approve no Interface when there is no Interface text yet
      ---
      duration_ms: 34.412989
      type: 'test'
      ...
    # Subtest: should approve the Interface of the page when the session was opened with another slug
    ok 3 - should approve the Interface of the page when the session was opened with another slug
      ---
      duration_ms: 35.055441
      type: 'test'
      ...
    # Subtest: should keep every sign of the note when the line comes on stdin
    ok 4 - should keep every sign of the note when the line comes on stdin
      ---
      duration_ms: 83.494139
      type: 'test'
      ...
    1..4
ok 4 - approval that is not plain
  ---
  duration_ms: 226.9431
  type: 'suite'
  ...
# Subtest: questions with the review-page skill
    # Subtest: should stop with the install line when the skill is not there
    ok 1 - should stop with the install line when the skill is not there
      ---
      duration_ms: 27.15984
      type: 'test'
      ...
    # Subtest: should list what is wrong in the copy when questions finds another letter there
    ok 2 - should list what is wrong in the copy when questions finds another letter there
      ---
      duration_ms: 30.34647
      type: 'test'
      ...
    # Subtest: should write no Interface page when the draft lost an answer
    ok 3 - should write no Interface page when the draft lost an answer
      ---
      duration_ms: 30.413671
      type: 'test'
      ...
    1..3
ok 5 - questions with the review-page skill
  ---
  duration_ms: 88.27997
  type: 'suite'
  ...
# Subtest: line diff
    # Subtest: should mark the old line before the new line when one line changes
    ok 1 - should mark the old line before the new line when one line changes
      ---
      duration_ms: 1.298997
      type: 'test'
      ...
    # Subtest: should mark only the added or the removed line when the rest is equal
    ok 2 - should mark only the added or the removed line when the rest is equal
      ---
      duration_ms: 2.868618
      type: 'test'
      ...
    # Subtest: should put all removed lines before the added lines when several lines change at one place
    ok 3 - should put all removed lines before the added lines when several lines change at one place
      ---
      duration_ms: 0.225002
      type: 'test'
      ...
    # Subtest: should mark every line as new when there was no text before
    ok 4 - should mark every line as new when there was no text before
      ---
      duration_ms: 0.118636
      type: 'test'
      ...
    # Subtest: should mark every line as the same when only the line ends differ
    ok 5 - should mark every line as the same when only the line ends differ
      ---
      duration_ms: 0.27227
      type: 'test'
      ...
    # Subtest: should not match a line when it differs only in case or spaces
    ok 6 - should not match a line when it differs only in case or spaces
      ---
      duration_ms: 0.165969
      type: 'test'
      ...
    # Subtest: should keep as many lines as possible and give back both texts when lines repeat
    ok 7 - should keep as many lines as possible and give back both texts when lines repeat
      ---
      duration_ms: 2.274255
      type: 'test'
      ...
    1..7
ok 6 - line diff
  ---
  duration_ms: 8.322522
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
# duration_ms 1328.069687
```

## TicketOk
<!-- verify: written by verify.mjs; sha256:4f141204795fe68f -->
env: cloud (local shell)
run: node --test skills/definition-of-done/approval.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with TicketOk
```
TAP version 13
# warning: no HTML page: no page yet: write /tmp/dod-approval-1I2lcZ/4/r/csv-2026-12-22T09-27-20.215Z-22028/0001-csv.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# warning: no HTML page: no page yet: write /tmp/dod-approval-1I2lcZ/4/r/csv-2026-12-22T09-27-20.215Z-22028/interface.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# warning: no HTML page: no page yet: write /tmp/dod-approval-1I2lcZ/8/r/csv-2026-12-22T09-27-20.330Z-22028/ticket-new.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# warning: no HTML page: no page yet: write /tmp/dod-approval-1I2lcZ/8/r/csv-2026-12-22T09-27-20.330Z-22028/ticket-new.th.md in th (REVIEW_PAGE_LANGUAGE), then run the command again
# Subtest: interface page
    # Subtest: should write interface.html with the section, its diagram and an approve or change picker when adr-check passes
    ok 1 - should write interface.html with the section, its diagram and an approve or change picker when adr-check passes
      ---
      duration_ms: 42.974213
      type: 'test'
      ...
    # Subtest: should not approve when the Interface changed after its page was made
    ok 2 - should not approve when the Interface changed after its page was made
      ---
      duration_ms: 30.401294
      type: 'test'
      ...
    # Subtest: should write no page and say why when the Interface section is still empty
    ok 3 - should write no page and say why when the Interface section is still empty
      ---
      duration_ms: 30.996504
      type: 'test'
      ...
    # Subtest: should ask for the thai copy, then show it, when the page language is th
    ok 4 - should ask for the thai copy, then show it, when the page language is th
      ---
      duration_ms: 28.878126
      type: 'test'
      ...
    # Subtest: should add no field and write no page when DOD_REVIEW_HTML_ENABLED is false
    ok 5 - should add no field and write no page when DOD_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 27.216478
      type: 'test'
      ...
    1..5
ok 1 - interface page
  ---
  duration_ms: 161.223366
  type: 'suite'
  ...
# Subtest: ticket page
    # Subtest: should write ticket.html with the new text, the changed lines marked and the picker when ticket-check passes
    ok 1 - should write ticket.html with the new text, the changed lines marked and the picker when ticket-check passes
      ---
      duration_ms: 27.152065
      type: 'test'
      ...
    # Subtest: should write no ticket page when the new text dropped an original sentence
    ok 2 - should write no ticket page when the new text dropped an original sentence
      ---
      duration_ms: 27.596149
      type: 'test'
      ...
    # Subtest: should need no copy when the ticket is written in the page language, and one when it is not
    ok 3 - should need no copy when the ticket is written in the page language, and one when it is not
      ---
      duration_ms: 32.155621
      type: 'test'
      ...
    # Subtest: should write no page when ticket-check compares the posted ticket
    ok 4 - should write no page when ticket-check compares the posted ticket
      ---
      duration_ms: 30.59788
      type: 'test'
      ...
    1..4
ok 2 - ticket page
  ---
  duration_ms: 118.20847
  type: 'suite'
  ...
# Subtest: ticket approval line
    # Subtest: should let the guard pass the post when the line copied from the page is saved
    ok 1 - should let the guard pass the post when the line copied from the page is saved
      ---
      duration_ms: 92.28378
      type: 'test'
      ...
    # Subtest: should keep the post denied when one character of the ticket changed after the page
    ok 2 - should keep the post denied when one character of the ticket changed after the page
      ---
      duration_ms: 61.467256
      type: 'test'
      ...
    # Subtest: should deny the post again when the approved ticket changes or the user takes the approval back
    ok 3 - should deny the post again when the approved ticket changes or the user takes the approval back
      ---
      duration_ms: 123.759899
      type: 'test'
      ...
    # Subtest: should approve nothing when the line is not exactly one from the page
    ok 4 - should approve nothing when the line is not exactly one from the page
      ---
      duration_ms: 28.60098
      type: 'test'
      ...
    # Subtest: should keep an approved ticket open when the user asks for a change to the Interface
    ok 5 - should keep an approved ticket open when the user asks for a change to the Interface
      ---
      duration_ms: 76.304442
      type: 'test'
      ...
    # Subtest: should still deny the agent approve when the approval command exists
    ok 6 - should still deny the agent approve when the approval command exists
      ---
      duration_ms: 154.067237
      type: 'test'
      ...
    # Subtest: should stamp the time it is given when a line is saved
    ok 7 - should stamp the time it is given when a line is saved
      ---
      duration_ms: 26.295244
      type: 'test'
      ...
    1..7
ok 3 - ticket approval line
  ---
  duration_ms: 563.251311
  type: 'suite'
  ...
# Subtest: approval that is not plain
    # Subtest: should approve nothing when the approve line carries a note
    ok 1 - should approve nothing when the approve line carries a note
      ---
      duration_ms: 63.048582
      type: 'test'
      ...
    # Subtest: should approve no Interface when there is no Interface text yet
    ok 2 - should approve no Interface when there is no Interface text yet
      ---
      duration_ms: 29.003985
      type: 'test'
      ...
    # Subtest: should approve the Interface of the page when the session was opened with another slug
    ok 3 - should approve the Interface of the page when the session was opened with another slug
      ---
      duration_ms: 33.422688
      type: 'test'
      ...
    # Subtest: should keep every sign of the note when the line comes on stdin
    ok 4 - should keep every sign of the note when the line comes on stdin
      ---
      duration_ms: 80.890799
      type: 'test'
      ...
    1..4
ok 4 - approval that is not plain
  ---
  duration_ms: 206.611952
  type: 'suite'
  ...
# Subtest: questions with the review-page skill
    # Subtest: should stop with the install line when the skill is not there
    ok 1 - should stop with the install line when the skill is not there
      ---
      duration_ms: 29.798234
      type: 'test'
      ...
    # Subtest: should list what is wrong in the copy when questions finds another letter there
    ok 2 - should list what is wrong in the copy when questions finds another letter there
      ---
      duration_ms: 27.225053
      type: 'test'
      ...
    # Subtest: should write no Interface page when the draft lost an answer
    ok 3 - should write no Interface page when the draft lost an answer
      ---
      duration_ms: 28.426117
      type: 'test'
      ...
    1..3
ok 5 - questions with the review-page skill
  ---
  duration_ms: 85.712821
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
# duration_ms 1210.52766
```

## Rule
<!-- verify: written by verify.mjs; sha256:b8ceae3bfc7c4ae7 -->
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
      duration_ms: 1.634812
      type: 'test'
      ...
    # Subtest: should say that the skill works alone when README lists it
    ok 2 - should say that the skill works alone when README lists it
      ---
      duration_ms: 0.208003
      type: 'test'
      ...
    # Subtest: should ask for a page when the reply rule speaks of a question round
    ok 3 - should ask for a page when the reply rule speaks of a question round
      ---
      duration_ms: 0.181143
      type: 'test'
      ...
    # Subtest: should name what checks the rule when the enforcer list covers it
    ok 4 - should name what checks the rule when the enforcer list covers it
      ---
      duration_ms: 0.442384
      type: 'test'
      ...
    # Subtest: should point to a file that is there when the rule names the command
    ok 5 - should point to a file that is there when the rule names the command
      ---
      duration_ms: 0.224143
      type: 'test'
      ...
    1..5
ok 1 - docs of the question loop
  ---
  duration_ms: 3.397455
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
# duration_ms 50.685445
```

## Alone
<!-- verify: written by verify.mjs; sha256:48e556d1ed46c069 -->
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
      duration_ms: 174.124331
      type: 'test'
      ...
    # Subtest: should save nothing when the line names an unknown question
    ok 2 - should save nothing when the line names an unknown question
      ---
      duration_ms: 33.700496
      type: 'test'
      ...
    # Subtest: should ask and save when the questions are JSON
    ok 3 - should ask and save when the questions are JSON
      ---
      duration_ms: 65.911241
      type: 'test'
      ...
    1..3
ok 1 - the skill folder alone
  ---
  duration_ms: 274.505736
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
# duration_ms 326.812229
```

## Fuzz
<!-- verify: written by verify.mjs; sha256:7fd23c11c01ece38 -->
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
      duration_ms: 6.92773
      type: 'test'
      ...
    # Subtest: should give errors and not throw when JSON values have random types
    ok 2 - should give errors and not throw when JSON values have random types
      ---
      duration_ms: 53.416207
      type: 'test'
      ...
    # Subtest: should finish in time when one line of the file is very long
    ok 3 - should finish in time when one line of the file is very long
      ---
      duration_ms: 13.403052
      type: 'test'
      ...
    1..3
ok 1 - random question files
  ---
  duration_ms: 75.342626
  type: 'suite'
  ...
# Subtest: random answer lines
    # Subtest: should never give a question or a letter that is not in the file when the line is random
    ok 1 - should never give a question or a letter that is not in the file when the line is random
      ---
      duration_ms: 6.040844
      type: 'test'
      ...
    # Subtest: should read back the same letter and note when the page copies one answer
    ok 2 - should read back the same letter and note when the page copies one answer
      ---
      duration_ms: 5.505287
      type: 'test'
      ...
    # Subtest: should read back every answer when the page copies several
    ok 3 - should read back every answer when the page copies several
      ---
      duration_ms: 9.341353
      type: 'test'
      ...
    # Subtest: should finish in time when the line is very long
    ok 4 - should finish in time when the line is very long
      ---
      duration_ms: 26.554725
      type: 'test'
      ...
    1..4
ok 2 - random answer lines
  ---
  duration_ms: 47.944085
  type: 'suite'
  ...
# Subtest: random answers files
    # Subtest: should read back every saved answer when notes have many lines and the file is random
    ok 1 - should read back every saved answer when notes have many lines and the file is random
      ---
      duration_ms: 25.630892
      type: 'test'
      ...
    1..1
ok 3 - random answers files
  ---
  duration_ms: 25.881489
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
# duration_ms 228.850072
```

## Docs
<!-- verify: written by verify.mjs; sha256:33646371e4d3bf8b -->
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
      duration_ms: 2.137336
      type: 'test'
      ...
    # Subtest: should say that the skill works alone when README lists it
    ok 2 - should say that the skill works alone when README lists it
      ---
      duration_ms: 0.257301
      type: 'test'
      ...
    # Subtest: should ask for a page when the reply rule speaks of a question round
    ok 3 - should ask for a page when the reply rule speaks of a question round
      ---
      duration_ms: 0.325635
      type: 'test'
      ...
    # Subtest: should name what checks the rule when the enforcer list covers it
    ok 4 - should name what checks the rule when the enforcer list covers it
      ---
      duration_ms: 0.532017
      type: 'test'
      ...
    # Subtest: should point to a file that is there when the rule names the command
    ok 5 - should point to a file that is there when the rule names the command
      ---
      duration_ms: 0.227951
      type: 'test'
      ...
    1..5
ok 1 - docs of the question loop
  ---
  duration_ms: 4.303575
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
# duration_ms 71.93796
skills/definition-of-done/SKILL.md has 125 bytes of room under its 16000 cap: move the next long text into a reference file linked from SKILL.md
skills/dev-workflow/SKILL.md has 765 bytes of room under its 16000 cap: move the next long text into a reference file linked from SKILL.md
skills/paired-agent-tdd/SKILL.md has 1071 bytes of room under its 14000 cap: move the next long text into plan-json.md or probes.md
skills/zero-trust-review/SKILL.md has 1077 bytes of room under its 16000 cap: move the next long text into report.md or checklist.md
{"ok":true,"errors":[],"warnings":["skills/definition-of-done/SKILL.md has 125 bytes of room under its 16000 cap: move the next long text into a reference file linked from SKILL.md","skills/dev-workflow/SKILL.md has 765 bytes of room under its 16000 cap: move the next long text into a reference file linked from SKILL.md","skills/paired-agent-tdd/SKILL.md has 1071 bytes of room under its 14000 cap: move the next long text into plan-json.md or probes.md","skills/zero-trust-review/SKILL.md has 1077 bytes of room under its 16000 cap: move the next long text into report.md or checklist.md"],"checked":["ai-code-delivery","branch-summary","definition-of-done","dev-workflow","mutation","paired-agent-tdd","qa-sweep","retro","review-page","test-quality","ticket-writer","verify","work-summary-deck","zero-trust-review"]}
  "version": "2.33.0",
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:17ae670ef1f953aa -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| skills needed to ask questions on a page and save the answers | 2, plus an open DoD session | 1, with no session | Alone | met |
| review steps with no HTML page (Interface approval, ticket check) | 2 | 0 | Interface, Ticket | met |
| already answered questions in the Copy line of a reused page | all of them | 0 | Answered | met |
