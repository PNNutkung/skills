# Verify: kigou-options (ADR 0047)

## Rows
<!-- verify: written by verify.mjs; sha256:2aba6bd8315f4ae5 -->
env: cloud (local shell)
run: node --test skills/review-page/details.test.mjs skills/definition-of-done/details.test.mjs skills/review-page/alone.e2e.test.mjs
result: pass
commit: 67bc68216ecb47b4ff4d61230b9575af960bb8c0
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Rows
shared: one run for Rows, Box, Stop, Copy, Sent, Json, Adr, Same
```
TAP version 13
# Subtest: details in the ADR
    # Subtest: should write each detail as a nested list item under its option when questions.md has details
    ok 1 - should write each detail as a nested list item under its option when questions.md has details
      ---
      duration_ms: 3.840773
      type: 'test'
      ...
    # Subtest: should name the detail when somebody drops it from the ADR
    ok 2 - should name the detail when somebody drops it from the ADR
      ---
      duration_ms: 2.880993
      type: 'test'
      ...
    # Subtest: should read only the pros and cons of an option when a detail looks like one
    ok 3 - should read only the pros and cons of an option when a detail looks like one
      ---
      duration_ms: 0.448844
      type: 'test'
      ...
    # Subtest: should keep details of one level side by side when a level above them is missing
    ok 4 - should keep details of one level side by side when a level above them is missing
      ---
      duration_ms: 0.13494
      type: 'test'
      ...
    # Subtest: should put no semicolon before the first detail when the line above it is empty
    ok 5 - should put no semicolon before the first detail when the line above it is empty
      ---
      duration_ms: 0.084799
      type: 'test'
      ...
    # Subtest: should not join a line to the detail above it when the line is a part of the question
    ok 6 - should not join a line to the detail above it when the line is a part of the question
      ---
      duration_ms: 0.267254
      type: 'test'
      ...
    # Subtest: should join a line that starts with a sign to the detail above it when no option is open yet
    ok 7 - should join a line that starts with a sign to the detail above it when no option is open yet
      ---
      duration_ms: 0.090451
      type: 'test'
      ...
    # Subtest: should give no details when questions.md has no Kigou line
    ok 8 - should give no details when questions.md has no Kigou line
      ---
      duration_ms: 0.346646
      type: 'test'
      ...
    # Subtest: should keep no Kigou line when it stands before the first question or under its title
    ok 9 - should keep no Kigou line when it stands before the first question or under its title
      ---
      duration_ms: 0.167006
      type: 'test'
      ...
    1..9
ok 1 - details in the ADR
  ---
  duration_ms: 9.180812
  type: 'suite'
  ...
# Subtest: dod.mjs questions with the limit
    # Subtest: should write no page when an open question has a packed option
    ok 1 - should write no page when an open question has a packed option
      ---
      duration_ms: 2.253343
      type: 'test'
      ...
    # Subtest: should write the page with the rows when the options are short
    ok 2 - should write the page with the rows when the options are short
      ---
      duration_ms: 3.472865
      type: 'test'
      ...
    # Subtest: should write the page when the packed question has an answer
    ok 3 - should write the page when the packed question has an answer
      ---
      duration_ms: 1.145001
      type: 'test'
      ...
    # Subtest: should write the page when a flag turns the limit or the question check off
    ok 4 - should write the page when a flag turns the limit or the question check off
      ---
      duration_ms: 1.472664
      type: 'test'
      ...
    # Subtest: should stop with the fix when the flag is neither true nor false
    ok 5 - should stop with the fix when the flag is neither true nor false
      ---
      duration_ms: 0.361341
      type: 'test'
      ...
    # Subtest: should name the install line when the review-page skill is an older one
    ok 6 - should name the install line when the review-page skill is an older one
      ---
      duration_ms: 0.130346
      type: 'test'
      ...
    # Subtest: should need no newer review-page skill when the question check is off
    ok 7 - should need no newer review-page skill when the question check is off
      ---
      duration_ms: 0.192
... [cut: the output was 14017 chars; the first and last 4000 are kept] ...
ame each line of the box and the reason when it is over the limit
      ---
      duration_ms: 0.487482
      type: 'test'
      ...
    # Subtest: should count Thai words when the text has no spaces between them
    ok 4 - should count Thai words when the text has no spaces between them
      ---
      duration_ms: 0.780639
      type: 'test'
      ...
    # Subtest: should hold a text to the limit when the caller gives only the text
    ok 5 - should hold a text to the limit when the caller gives only the text
      ---
      duration_ms: 0.678449
      type: 'test'
      ...
    # Subtest: should ask for a title when an option has only details
    ok 6 - should ask for a title when an option has only details
      ---
      duration_ms: 0.085766
      type: 'test'
      ...
    1..6
ok 6 - the limit of words in a line
  ---
  duration_ms: 2.997562
  type: 'suite'
  ...
# Subtest: a copy with details
    # Subtest: should name the part when the copy has fewer or more details than the source
    ok 1 - should name the part when the copy has fewer or more details than the source
      ---
      duration_ms: 0.330958
      type: 'test'
      ...
    # Subtest: should give no error when each part has as many details as its source
    ok 2 - should give no error when each part has as many details as its source
      ---
      duration_ms: 0.074611
      type: 'test'
      ...
    1..2
ok 7 - a copy with details
  ---
  duration_ms: 0.451862
  type: 'suite'
  ...
# Subtest: commands with the limit
    # Subtest: should exit 1 and write no page when an open question has a packed option
    ok 1 - should exit 1 and write no page when an open question has a packed option
      ---
      duration_ms: 3.182132
      type: 'test'
      ...
    # Subtest: should give the same page and the same errors when the questions are JSON
    ok 2 - should give the same page and the same errors when the questions are JSON
      ---
      duration_ms: 10.458988
      type: 'test'
      ...
    # Subtest: should refuse the copy when one of its lines is over the limit
    ok 3 - should refuse the copy when one of its lines is over the limit
      ---
      duration_ms: 1.163033
      type: 'test'
      ...
    # Subtest: should not check the copy of a question when the question has an answer
    ok 4 - should not check the copy of a question when the question has an answer
      ---
      duration_ms: 2.768092
      type: 'test'
      ...
    # Subtest: should save the answer and write the page when the options of an old file are packed
    ok 5 - should save the answer and write the page when the options of an old file are packed
      ---
      duration_ms: 2.163211
      type: 'test'
      ...
    # Subtest: should write the next page when only an answered question is packed
    ok 6 - should write the next page when only an answered question is packed
      ---
      duration_ms: 0.887707
      type: 'test'
      ...
    # Subtest: should write the page with its rows when the flag is false
    ok 7 - should write the page with its rows when the flag is false
      ---
      duration_ms: 1.285867
      type: 'test'
      ...
    # Subtest: should exit 2 with the fix when the flag is neither true nor false
    ok 8 - should exit 2 with the fix when the flag is neither true nor false
      ---
      duration_ms: 0.662224
      type: 'test'
      ...
    # Subtest: should stay fast when a file has 2000 answered questions
    ok 9 - should stay fast when a file has 2000 answered questions
      ---
      duration_ms: 103.036604
      type: 'test'
      ...
    # Subtest: should stay fast when an option holds a text of 1 MB
    ok 10 - should stay fast when an option holds a text of 1 MB
      ---
      duration_ms: 363.009644
      type: 'test'
      ...
    1..10
ok 8 - commands with the limit
  ---
  duration_ms: 488.897985
  type: 'suite'
  ...
1..8
# tests 54
# suites 8
# pass 54
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 942.358416
```

## Box
<!-- verify: written by verify.mjs; sha256:59ca81556085c5a1 -->
env: cloud (local shell)
run: node --test skills/review-page/details.test.mjs skills/definition-of-done/details.test.mjs skills/review-page/alone.e2e.test.mjs
result: pass
commit: 67bc68216ecb47b4ff4d61230b9575af960bb8c0
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Box
shared: one run for Rows, Box, Stop, Copy, Sent, Json, Adr, Same
```
TAP version 13
# Subtest: details in the ADR
    # Subtest: should write each detail as a nested list item under its option when questions.md has details
    ok 1 - should write each detail as a nested list item under its option when questions.md has details
      ---
      duration_ms: 3.840773
      type: 'test'
      ...
    # Subtest: should name the detail when somebody drops it from the ADR
    ok 2 - should name the detail when somebody drops it from the ADR
      ---
      duration_ms: 2.880993
      type: 'test'
      ...
    # Subtest: should read only the pros and cons of an option when a detail looks like one
    ok 3 - should read only the pros and cons of an option when a detail looks like one
      ---
      duration_ms: 0.448844
      type: 'test'
      ...
    # Subtest: should keep details of one level side by side when a level above them is missing
    ok 4 - should keep details of one level side by side when a level above them is missing
      ---
      duration_ms: 0.13494
      type: 'test'
      ...
    # Subtest: should put no semicolon before the first detail when the line above it is empty
    ok 5 - should put no semicolon before the first detail when the line above it is empty
      ---
      duration_ms: 0.084799
      type: 'test'
      ...
    # Subtest: should not join a line to the detail above it when the line is a part of the question
    ok 6 - should not join a line to the detail above it when the line is a part of the question
      ---
      duration_ms: 0.267254
      type: 'test'
      ...
    # Subtest: should join a line that starts with a sign to the detail above it when no option is open yet
    ok 7 - should join a line that starts with a sign to the detail above it when no option is open yet
      ---
      duration_ms: 0.090451
      type: 'test'
      ...
    # Subtest: should give no details when questions.md has no Kigou line
    ok 8 - should give no details when questions.md has no Kigou line
      ---
      duration_ms: 0.346646
      type: 'test'
      ...
    # Subtest: should keep no Kigou line when it stands before the first question or under its title
    ok 9 - should keep no Kigou line when it stands before the first question or under its title
      ---
      duration_ms: 0.167006
      type: 'test'
      ...
    1..9
ok 1 - details in the ADR
  ---
  duration_ms: 9.180812
  type: 'suite'
  ...
# Subtest: dod.mjs questions with the limit
    # Subtest: should write no page when an open question has a packed option
    ok 1 - should write no page when an open question has a packed option
      ---
      duration_ms: 2.253343
      type: 'test'
      ...
    # Subtest: should write the page with the rows when the options are short
    ok 2 - should write the page with the rows when the options are short
      ---
      duration_ms: 3.472865
      type: 'test'
      ...
    # Subtest: should write the page when the packed question has an answer
    ok 3 - should write the page when the packed question has an answer
      ---
      duration_ms: 1.145001
      type: 'test'
      ...
    # Subtest: should write the page when a flag turns the limit or the question check off
    ok 4 - should write the page when a flag turns the limit or the question check off
      ---
      duration_ms: 1.472664
      type: 'test'
      ...
    # Subtest: should stop with the fix when the flag is neither true nor false
    ok 5 - should stop with the fix when the flag is neither true nor false
      ---
      duration_ms: 0.361341
      type: 'test'
      ...
    # Subtest: should name the install line when the review-page skill is an older one
    ok 6 - should name the install line when the review-page skill is an older one
      ---
      duration_ms: 0.130346
      type: 'test'
      ...
    # Subtest: should need no newer review-page skill when the question check is off
    ok 7 - should need no newer review-page skill when the question check is off
      ---
      duration_ms: 0.192
... [cut: the output was 14017 chars; the first and last 4000 are kept] ...
ame each line of the box and the reason when it is over the limit
      ---
      duration_ms: 0.487482
      type: 'test'
      ...
    # Subtest: should count Thai words when the text has no spaces between them
    ok 4 - should count Thai words when the text has no spaces between them
      ---
      duration_ms: 0.780639
      type: 'test'
      ...
    # Subtest: should hold a text to the limit when the caller gives only the text
    ok 5 - should hold a text to the limit when the caller gives only the text
      ---
      duration_ms: 0.678449
      type: 'test'
      ...
    # Subtest: should ask for a title when an option has only details
    ok 6 - should ask for a title when an option has only details
      ---
      duration_ms: 0.085766
      type: 'test'
      ...
    1..6
ok 6 - the limit of words in a line
  ---
  duration_ms: 2.997562
  type: 'suite'
  ...
# Subtest: a copy with details
    # Subtest: should name the part when the copy has fewer or more details than the source
    ok 1 - should name the part when the copy has fewer or more details than the source
      ---
      duration_ms: 0.330958
      type: 'test'
      ...
    # Subtest: should give no error when each part has as many details as its source
    ok 2 - should give no error when each part has as many details as its source
      ---
      duration_ms: 0.074611
      type: 'test'
      ...
    1..2
ok 7 - a copy with details
  ---
  duration_ms: 0.451862
  type: 'suite'
  ...
# Subtest: commands with the limit
    # Subtest: should exit 1 and write no page when an open question has a packed option
    ok 1 - should exit 1 and write no page when an open question has a packed option
      ---
      duration_ms: 3.182132
      type: 'test'
      ...
    # Subtest: should give the same page and the same errors when the questions are JSON
    ok 2 - should give the same page and the same errors when the questions are JSON
      ---
      duration_ms: 10.458988
      type: 'test'
      ...
    # Subtest: should refuse the copy when one of its lines is over the limit
    ok 3 - should refuse the copy when one of its lines is over the limit
      ---
      duration_ms: 1.163033
      type: 'test'
      ...
    # Subtest: should not check the copy of a question when the question has an answer
    ok 4 - should not check the copy of a question when the question has an answer
      ---
      duration_ms: 2.768092
      type: 'test'
      ...
    # Subtest: should save the answer and write the page when the options of an old file are packed
    ok 5 - should save the answer and write the page when the options of an old file are packed
      ---
      duration_ms: 2.163211
      type: 'test'
      ...
    # Subtest: should write the next page when only an answered question is packed
    ok 6 - should write the next page when only an answered question is packed
      ---
      duration_ms: 0.887707
      type: 'test'
      ...
    # Subtest: should write the page with its rows when the flag is false
    ok 7 - should write the page with its rows when the flag is false
      ---
      duration_ms: 1.285867
      type: 'test'
      ...
    # Subtest: should exit 2 with the fix when the flag is neither true nor false
    ok 8 - should exit 2 with the fix when the flag is neither true nor false
      ---
      duration_ms: 0.662224
      type: 'test'
      ...
    # Subtest: should stay fast when a file has 2000 answered questions
    ok 9 - should stay fast when a file has 2000 answered questions
      ---
      duration_ms: 103.036604
      type: 'test'
      ...
    # Subtest: should stay fast when an option holds a text of 1 MB
    ok 10 - should stay fast when an option holds a text of 1 MB
      ---
      duration_ms: 363.009644
      type: 'test'
      ...
    1..10
ok 8 - commands with the limit
  ---
  duration_ms: 488.897985
  type: 'suite'
  ...
1..8
# tests 54
# suites 8
# pass 54
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 942.358416
```

## Stop
<!-- verify: written by verify.mjs; sha256:ffe37a48c35222e6 -->
env: cloud (local shell)
run: node --test skills/review-page/details.test.mjs skills/definition-of-done/details.test.mjs skills/review-page/alone.e2e.test.mjs
result: pass
commit: 67bc68216ecb47b4ff4d61230b9575af960bb8c0
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Stop
shared: one run for Rows, Box, Stop, Copy, Sent, Json, Adr, Same
```
TAP version 13
# Subtest: details in the ADR
    # Subtest: should write each detail as a nested list item under its option when questions.md has details
    ok 1 - should write each detail as a nested list item under its option when questions.md has details
      ---
      duration_ms: 3.840773
      type: 'test'
      ...
    # Subtest: should name the detail when somebody drops it from the ADR
    ok 2 - should name the detail when somebody drops it from the ADR
      ---
      duration_ms: 2.880993
      type: 'test'
      ...
    # Subtest: should read only the pros and cons of an option when a detail looks like one
    ok 3 - should read only the pros and cons of an option when a detail looks like one
      ---
      duration_ms: 0.448844
      type: 'test'
      ...
    # Subtest: should keep details of one level side by side when a level above them is missing
    ok 4 - should keep details of one level side by side when a level above them is missing
      ---
      duration_ms: 0.13494
      type: 'test'
      ...
    # Subtest: should put no semicolon before the first detail when the line above it is empty
    ok 5 - should put no semicolon before the first detail when the line above it is empty
      ---
      duration_ms: 0.084799
      type: 'test'
      ...
    # Subtest: should not join a line to the detail above it when the line is a part of the question
    ok 6 - should not join a line to the detail above it when the line is a part of the question
      ---
      duration_ms: 0.267254
      type: 'test'
      ...
    # Subtest: should join a line that starts with a sign to the detail above it when no option is open yet
    ok 7 - should join a line that starts with a sign to the detail above it when no option is open yet
      ---
      duration_ms: 0.090451
      type: 'test'
      ...
    # Subtest: should give no details when questions.md has no Kigou line
    ok 8 - should give no details when questions.md has no Kigou line
      ---
      duration_ms: 0.346646
      type: 'test'
      ...
    # Subtest: should keep no Kigou line when it stands before the first question or under its title
    ok 9 - should keep no Kigou line when it stands before the first question or under its title
      ---
      duration_ms: 0.167006
      type: 'test'
      ...
    1..9
ok 1 - details in the ADR
  ---
  duration_ms: 9.180812
  type: 'suite'
  ...
# Subtest: dod.mjs questions with the limit
    # Subtest: should write no page when an open question has a packed option
    ok 1 - should write no page when an open question has a packed option
      ---
      duration_ms: 2.253343
      type: 'test'
      ...
    # Subtest: should write the page with the rows when the options are short
    ok 2 - should write the page with the rows when the options are short
      ---
      duration_ms: 3.472865
      type: 'test'
      ...
    # Subtest: should write the page when the packed question has an answer
    ok 3 - should write the page when the packed question has an answer
      ---
      duration_ms: 1.145001
      type: 'test'
      ...
    # Subtest: should write the page when a flag turns the limit or the question check off
    ok 4 - should write the page when a flag turns the limit or the question check off
      ---
      duration_ms: 1.472664
      type: 'test'
      ...
    # Subtest: should stop with the fix when the flag is neither true nor false
    ok 5 - should stop with the fix when the flag is neither true nor false
      ---
      duration_ms: 0.361341
      type: 'test'
      ...
    # Subtest: should name the install line when the review-page skill is an older one
    ok 6 - should name the install line when the review-page skill is an older one
      ---
      duration_ms: 0.130346
      type: 'test'
      ...
    # Subtest: should need no newer review-page skill when the question check is off
    ok 7 - should need no newer review-page skill when the question check is off
      ---
      duration_ms: 0.192
... [cut: the output was 14017 chars; the first and last 4000 are kept] ...
ame each line of the box and the reason when it is over the limit
      ---
      duration_ms: 0.487482
      type: 'test'
      ...
    # Subtest: should count Thai words when the text has no spaces between them
    ok 4 - should count Thai words when the text has no spaces between them
      ---
      duration_ms: 0.780639
      type: 'test'
      ...
    # Subtest: should hold a text to the limit when the caller gives only the text
    ok 5 - should hold a text to the limit when the caller gives only the text
      ---
      duration_ms: 0.678449
      type: 'test'
      ...
    # Subtest: should ask for a title when an option has only details
    ok 6 - should ask for a title when an option has only details
      ---
      duration_ms: 0.085766
      type: 'test'
      ...
    1..6
ok 6 - the limit of words in a line
  ---
  duration_ms: 2.997562
  type: 'suite'
  ...
# Subtest: a copy with details
    # Subtest: should name the part when the copy has fewer or more details than the source
    ok 1 - should name the part when the copy has fewer or more details than the source
      ---
      duration_ms: 0.330958
      type: 'test'
      ...
    # Subtest: should give no error when each part has as many details as its source
    ok 2 - should give no error when each part has as many details as its source
      ---
      duration_ms: 0.074611
      type: 'test'
      ...
    1..2
ok 7 - a copy with details
  ---
  duration_ms: 0.451862
  type: 'suite'
  ...
# Subtest: commands with the limit
    # Subtest: should exit 1 and write no page when an open question has a packed option
    ok 1 - should exit 1 and write no page when an open question has a packed option
      ---
      duration_ms: 3.182132
      type: 'test'
      ...
    # Subtest: should give the same page and the same errors when the questions are JSON
    ok 2 - should give the same page and the same errors when the questions are JSON
      ---
      duration_ms: 10.458988
      type: 'test'
      ...
    # Subtest: should refuse the copy when one of its lines is over the limit
    ok 3 - should refuse the copy when one of its lines is over the limit
      ---
      duration_ms: 1.163033
      type: 'test'
      ...
    # Subtest: should not check the copy of a question when the question has an answer
    ok 4 - should not check the copy of a question when the question has an answer
      ---
      duration_ms: 2.768092
      type: 'test'
      ...
    # Subtest: should save the answer and write the page when the options of an old file are packed
    ok 5 - should save the answer and write the page when the options of an old file are packed
      ---
      duration_ms: 2.163211
      type: 'test'
      ...
    # Subtest: should write the next page when only an answered question is packed
    ok 6 - should write the next page when only an answered question is packed
      ---
      duration_ms: 0.887707
      type: 'test'
      ...
    # Subtest: should write the page with its rows when the flag is false
    ok 7 - should write the page with its rows when the flag is false
      ---
      duration_ms: 1.285867
      type: 'test'
      ...
    # Subtest: should exit 2 with the fix when the flag is neither true nor false
    ok 8 - should exit 2 with the fix when the flag is neither true nor false
      ---
      duration_ms: 0.662224
      type: 'test'
      ...
    # Subtest: should stay fast when a file has 2000 answered questions
    ok 9 - should stay fast when a file has 2000 answered questions
      ---
      duration_ms: 103.036604
      type: 'test'
      ...
    # Subtest: should stay fast when an option holds a text of 1 MB
    ok 10 - should stay fast when an option holds a text of 1 MB
      ---
      duration_ms: 363.009644
      type: 'test'
      ...
    1..10
ok 8 - commands with the limit
  ---
  duration_ms: 488.897985
  type: 'suite'
  ...
1..8
# tests 54
# suites 8
# pass 54
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 942.358416
```

## Copy
<!-- verify: written by verify.mjs; sha256:afa2452d24ea6a93 -->
env: cloud (local shell)
run: node --test skills/review-page/details.test.mjs skills/definition-of-done/details.test.mjs skills/review-page/alone.e2e.test.mjs
result: pass
commit: 67bc68216ecb47b4ff4d61230b9575af960bb8c0
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Copy
shared: one run for Rows, Box, Stop, Copy, Sent, Json, Adr, Same
```
TAP version 13
# Subtest: details in the ADR
    # Subtest: should write each detail as a nested list item under its option when questions.md has details
    ok 1 - should write each detail as a nested list item under its option when questions.md has details
      ---
      duration_ms: 3.840773
      type: 'test'
      ...
    # Subtest: should name the detail when somebody drops it from the ADR
    ok 2 - should name the detail when somebody drops it from the ADR
      ---
      duration_ms: 2.880993
      type: 'test'
      ...
    # Subtest: should read only the pros and cons of an option when a detail looks like one
    ok 3 - should read only the pros and cons of an option when a detail looks like one
      ---
      duration_ms: 0.448844
      type: 'test'
      ...
    # Subtest: should keep details of one level side by side when a level above them is missing
    ok 4 - should keep details of one level side by side when a level above them is missing
      ---
      duration_ms: 0.13494
      type: 'test'
      ...
    # Subtest: should put no semicolon before the first detail when the line above it is empty
    ok 5 - should put no semicolon before the first detail when the line above it is empty
      ---
      duration_ms: 0.084799
      type: 'test'
      ...
    # Subtest: should not join a line to the detail above it when the line is a part of the question
    ok 6 - should not join a line to the detail above it when the line is a part of the question
      ---
      duration_ms: 0.267254
      type: 'test'
      ...
    # Subtest: should join a line that starts with a sign to the detail above it when no option is open yet
    ok 7 - should join a line that starts with a sign to the detail above it when no option is open yet
      ---
      duration_ms: 0.090451
      type: 'test'
      ...
    # Subtest: should give no details when questions.md has no Kigou line
    ok 8 - should give no details when questions.md has no Kigou line
      ---
      duration_ms: 0.346646
      type: 'test'
      ...
    # Subtest: should keep no Kigou line when it stands before the first question or under its title
    ok 9 - should keep no Kigou line when it stands before the first question or under its title
      ---
      duration_ms: 0.167006
      type: 'test'
      ...
    1..9
ok 1 - details in the ADR
  ---
  duration_ms: 9.180812
  type: 'suite'
  ...
# Subtest: dod.mjs questions with the limit
    # Subtest: should write no page when an open question has a packed option
    ok 1 - should write no page when an open question has a packed option
      ---
      duration_ms: 2.253343
      type: 'test'
      ...
    # Subtest: should write the page with the rows when the options are short
    ok 2 - should write the page with the rows when the options are short
      ---
      duration_ms: 3.472865
      type: 'test'
      ...
    # Subtest: should write the page when the packed question has an answer
    ok 3 - should write the page when the packed question has an answer
      ---
      duration_ms: 1.145001
      type: 'test'
      ...
    # Subtest: should write the page when a flag turns the limit or the question check off
    ok 4 - should write the page when a flag turns the limit or the question check off
      ---
      duration_ms: 1.472664
      type: 'test'
      ...
    # Subtest: should stop with the fix when the flag is neither true nor false
    ok 5 - should stop with the fix when the flag is neither true nor false
      ---
      duration_ms: 0.361341
      type: 'test'
      ...
    # Subtest: should name the install line when the review-page skill is an older one
    ok 6 - should name the install line when the review-page skill is an older one
      ---
      duration_ms: 0.130346
      type: 'test'
      ...
    # Subtest: should need no newer review-page skill when the question check is off
    ok 7 - should need no newer review-page skill when the question check is off
      ---
      duration_ms: 0.192
... [cut: the output was 14017 chars; the first and last 4000 are kept] ...
ame each line of the box and the reason when it is over the limit
      ---
      duration_ms: 0.487482
      type: 'test'
      ...
    # Subtest: should count Thai words when the text has no spaces between them
    ok 4 - should count Thai words when the text has no spaces between them
      ---
      duration_ms: 0.780639
      type: 'test'
      ...
    # Subtest: should hold a text to the limit when the caller gives only the text
    ok 5 - should hold a text to the limit when the caller gives only the text
      ---
      duration_ms: 0.678449
      type: 'test'
      ...
    # Subtest: should ask for a title when an option has only details
    ok 6 - should ask for a title when an option has only details
      ---
      duration_ms: 0.085766
      type: 'test'
      ...
    1..6
ok 6 - the limit of words in a line
  ---
  duration_ms: 2.997562
  type: 'suite'
  ...
# Subtest: a copy with details
    # Subtest: should name the part when the copy has fewer or more details than the source
    ok 1 - should name the part when the copy has fewer or more details than the source
      ---
      duration_ms: 0.330958
      type: 'test'
      ...
    # Subtest: should give no error when each part has as many details as its source
    ok 2 - should give no error when each part has as many details as its source
      ---
      duration_ms: 0.074611
      type: 'test'
      ...
    1..2
ok 7 - a copy with details
  ---
  duration_ms: 0.451862
  type: 'suite'
  ...
# Subtest: commands with the limit
    # Subtest: should exit 1 and write no page when an open question has a packed option
    ok 1 - should exit 1 and write no page when an open question has a packed option
      ---
      duration_ms: 3.182132
      type: 'test'
      ...
    # Subtest: should give the same page and the same errors when the questions are JSON
    ok 2 - should give the same page and the same errors when the questions are JSON
      ---
      duration_ms: 10.458988
      type: 'test'
      ...
    # Subtest: should refuse the copy when one of its lines is over the limit
    ok 3 - should refuse the copy when one of its lines is over the limit
      ---
      duration_ms: 1.163033
      type: 'test'
      ...
    # Subtest: should not check the copy of a question when the question has an answer
    ok 4 - should not check the copy of a question when the question has an answer
      ---
      duration_ms: 2.768092
      type: 'test'
      ...
    # Subtest: should save the answer and write the page when the options of an old file are packed
    ok 5 - should save the answer and write the page when the options of an old file are packed
      ---
      duration_ms: 2.163211
      type: 'test'
      ...
    # Subtest: should write the next page when only an answered question is packed
    ok 6 - should write the next page when only an answered question is packed
      ---
      duration_ms: 0.887707
      type: 'test'
      ...
    # Subtest: should write the page with its rows when the flag is false
    ok 7 - should write the page with its rows when the flag is false
      ---
      duration_ms: 1.285867
      type: 'test'
      ...
    # Subtest: should exit 2 with the fix when the flag is neither true nor false
    ok 8 - should exit 2 with the fix when the flag is neither true nor false
      ---
      duration_ms: 0.662224
      type: 'test'
      ...
    # Subtest: should stay fast when a file has 2000 answered questions
    ok 9 - should stay fast when a file has 2000 answered questions
      ---
      duration_ms: 103.036604
      type: 'test'
      ...
    # Subtest: should stay fast when an option holds a text of 1 MB
    ok 10 - should stay fast when an option holds a text of 1 MB
      ---
      duration_ms: 363.009644
      type: 'test'
      ...
    1..10
ok 8 - commands with the limit
  ---
  duration_ms: 488.897985
  type: 'suite'
  ...
1..8
# tests 54
# suites 8
# pass 54
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 942.358416
```

## Sent
<!-- verify: written by verify.mjs; sha256:d455aedf373b14fa -->
env: cloud (local shell)
run: node --test skills/review-page/details.test.mjs skills/definition-of-done/details.test.mjs skills/review-page/alone.e2e.test.mjs
result: pass
commit: 67bc68216ecb47b4ff4d61230b9575af960bb8c0
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Sent
shared: one run for Rows, Box, Stop, Copy, Sent, Json, Adr, Same
```
TAP version 13
# Subtest: details in the ADR
    # Subtest: should write each detail as a nested list item under its option when questions.md has details
    ok 1 - should write each detail as a nested list item under its option when questions.md has details
      ---
      duration_ms: 3.840773
      type: 'test'
      ...
    # Subtest: should name the detail when somebody drops it from the ADR
    ok 2 - should name the detail when somebody drops it from the ADR
      ---
      duration_ms: 2.880993
      type: 'test'
      ...
    # Subtest: should read only the pros and cons of an option when a detail looks like one
    ok 3 - should read only the pros and cons of an option when a detail looks like one
      ---
      duration_ms: 0.448844
      type: 'test'
      ...
    # Subtest: should keep details of one level side by side when a level above them is missing
    ok 4 - should keep details of one level side by side when a level above them is missing
      ---
      duration_ms: 0.13494
      type: 'test'
      ...
    # Subtest: should put no semicolon before the first detail when the line above it is empty
    ok 5 - should put no semicolon before the first detail when the line above it is empty
      ---
      duration_ms: 0.084799
      type: 'test'
      ...
    # Subtest: should not join a line to the detail above it when the line is a part of the question
    ok 6 - should not join a line to the detail above it when the line is a part of the question
      ---
      duration_ms: 0.267254
      type: 'test'
      ...
    # Subtest: should join a line that starts with a sign to the detail above it when no option is open yet
    ok 7 - should join a line that starts with a sign to the detail above it when no option is open yet
      ---
      duration_ms: 0.090451
      type: 'test'
      ...
    # Subtest: should give no details when questions.md has no Kigou line
    ok 8 - should give no details when questions.md has no Kigou line
      ---
      duration_ms: 0.346646
      type: 'test'
      ...
    # Subtest: should keep no Kigou line when it stands before the first question or under its title
    ok 9 - should keep no Kigou line when it stands before the first question or under its title
      ---
      duration_ms: 0.167006
      type: 'test'
      ...
    1..9
ok 1 - details in the ADR
  ---
  duration_ms: 9.180812
  type: 'suite'
  ...
# Subtest: dod.mjs questions with the limit
    # Subtest: should write no page when an open question has a packed option
    ok 1 - should write no page when an open question has a packed option
      ---
      duration_ms: 2.253343
      type: 'test'
      ...
    # Subtest: should write the page with the rows when the options are short
    ok 2 - should write the page with the rows when the options are short
      ---
      duration_ms: 3.472865
      type: 'test'
      ...
    # Subtest: should write the page when the packed question has an answer
    ok 3 - should write the page when the packed question has an answer
      ---
      duration_ms: 1.145001
      type: 'test'
      ...
    # Subtest: should write the page when a flag turns the limit or the question check off
    ok 4 - should write the page when a flag turns the limit or the question check off
      ---
      duration_ms: 1.472664
      type: 'test'
      ...
    # Subtest: should stop with the fix when the flag is neither true nor false
    ok 5 - should stop with the fix when the flag is neither true nor false
      ---
      duration_ms: 0.361341
      type: 'test'
      ...
    # Subtest: should name the install line when the review-page skill is an older one
    ok 6 - should name the install line when the review-page skill is an older one
      ---
      duration_ms: 0.130346
      type: 'test'
      ...
    # Subtest: should need no newer review-page skill when the question check is off
    ok 7 - should need no newer review-page skill when the question check is off
      ---
      duration_ms: 0.192
... [cut: the output was 14017 chars; the first and last 4000 are kept] ...
ame each line of the box and the reason when it is over the limit
      ---
      duration_ms: 0.487482
      type: 'test'
      ...
    # Subtest: should count Thai words when the text has no spaces between them
    ok 4 - should count Thai words when the text has no spaces between them
      ---
      duration_ms: 0.780639
      type: 'test'
      ...
    # Subtest: should hold a text to the limit when the caller gives only the text
    ok 5 - should hold a text to the limit when the caller gives only the text
      ---
      duration_ms: 0.678449
      type: 'test'
      ...
    # Subtest: should ask for a title when an option has only details
    ok 6 - should ask for a title when an option has only details
      ---
      duration_ms: 0.085766
      type: 'test'
      ...
    1..6
ok 6 - the limit of words in a line
  ---
  duration_ms: 2.997562
  type: 'suite'
  ...
# Subtest: a copy with details
    # Subtest: should name the part when the copy has fewer or more details than the source
    ok 1 - should name the part when the copy has fewer or more details than the source
      ---
      duration_ms: 0.330958
      type: 'test'
      ...
    # Subtest: should give no error when each part has as many details as its source
    ok 2 - should give no error when each part has as many details as its source
      ---
      duration_ms: 0.074611
      type: 'test'
      ...
    1..2
ok 7 - a copy with details
  ---
  duration_ms: 0.451862
  type: 'suite'
  ...
# Subtest: commands with the limit
    # Subtest: should exit 1 and write no page when an open question has a packed option
    ok 1 - should exit 1 and write no page when an open question has a packed option
      ---
      duration_ms: 3.182132
      type: 'test'
      ...
    # Subtest: should give the same page and the same errors when the questions are JSON
    ok 2 - should give the same page and the same errors when the questions are JSON
      ---
      duration_ms: 10.458988
      type: 'test'
      ...
    # Subtest: should refuse the copy when one of its lines is over the limit
    ok 3 - should refuse the copy when one of its lines is over the limit
      ---
      duration_ms: 1.163033
      type: 'test'
      ...
    # Subtest: should not check the copy of a question when the question has an answer
    ok 4 - should not check the copy of a question when the question has an answer
      ---
      duration_ms: 2.768092
      type: 'test'
      ...
    # Subtest: should save the answer and write the page when the options of an old file are packed
    ok 5 - should save the answer and write the page when the options of an old file are packed
      ---
      duration_ms: 2.163211
      type: 'test'
      ...
    # Subtest: should write the next page when only an answered question is packed
    ok 6 - should write the next page when only an answered question is packed
      ---
      duration_ms: 0.887707
      type: 'test'
      ...
    # Subtest: should write the page with its rows when the flag is false
    ok 7 - should write the page with its rows when the flag is false
      ---
      duration_ms: 1.285867
      type: 'test'
      ...
    # Subtest: should exit 2 with the fix when the flag is neither true nor false
    ok 8 - should exit 2 with the fix when the flag is neither true nor false
      ---
      duration_ms: 0.662224
      type: 'test'
      ...
    # Subtest: should stay fast when a file has 2000 answered questions
    ok 9 - should stay fast when a file has 2000 answered questions
      ---
      duration_ms: 103.036604
      type: 'test'
      ...
    # Subtest: should stay fast when an option holds a text of 1 MB
    ok 10 - should stay fast when an option holds a text of 1 MB
      ---
      duration_ms: 363.009644
      type: 'test'
      ...
    1..10
ok 8 - commands with the limit
  ---
  duration_ms: 488.897985
  type: 'suite'
  ...
1..8
# tests 54
# suites 8
# pass 54
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 942.358416
```

## Json
<!-- verify: written by verify.mjs; sha256:f7cc829a25134cf9 -->
env: cloud (local shell)
run: node --test skills/review-page/details.test.mjs skills/definition-of-done/details.test.mjs skills/review-page/alone.e2e.test.mjs
result: pass
commit: 67bc68216ecb47b4ff4d61230b9575af960bb8c0
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Json
shared: one run for Rows, Box, Stop, Copy, Sent, Json, Adr, Same
```
TAP version 13
# Subtest: details in the ADR
    # Subtest: should write each detail as a nested list item under its option when questions.md has details
    ok 1 - should write each detail as a nested list item under its option when questions.md has details
      ---
      duration_ms: 3.840773
      type: 'test'
      ...
    # Subtest: should name the detail when somebody drops it from the ADR
    ok 2 - should name the detail when somebody drops it from the ADR
      ---
      duration_ms: 2.880993
      type: 'test'
      ...
    # Subtest: should read only the pros and cons of an option when a detail looks like one
    ok 3 - should read only the pros and cons of an option when a detail looks like one
      ---
      duration_ms: 0.448844
      type: 'test'
      ...
    # Subtest: should keep details of one level side by side when a level above them is missing
    ok 4 - should keep details of one level side by side when a level above them is missing
      ---
      duration_ms: 0.13494
      type: 'test'
      ...
    # Subtest: should put no semicolon before the first detail when the line above it is empty
    ok 5 - should put no semicolon before the first detail when the line above it is empty
      ---
      duration_ms: 0.084799
      type: 'test'
      ...
    # Subtest: should not join a line to the detail above it when the line is a part of the question
    ok 6 - should not join a line to the detail above it when the line is a part of the question
      ---
      duration_ms: 0.267254
      type: 'test'
      ...
    # Subtest: should join a line that starts with a sign to the detail above it when no option is open yet
    ok 7 - should join a line that starts with a sign to the detail above it when no option is open yet
      ---
      duration_ms: 0.090451
      type: 'test'
      ...
    # Subtest: should give no details when questions.md has no Kigou line
    ok 8 - should give no details when questions.md has no Kigou line
      ---
      duration_ms: 0.346646
      type: 'test'
      ...
    # Subtest: should keep no Kigou line when it stands before the first question or under its title
    ok 9 - should keep no Kigou line when it stands before the first question or under its title
      ---
      duration_ms: 0.167006
      type: 'test'
      ...
    1..9
ok 1 - details in the ADR
  ---
  duration_ms: 9.180812
  type: 'suite'
  ...
# Subtest: dod.mjs questions with the limit
    # Subtest: should write no page when an open question has a packed option
    ok 1 - should write no page when an open question has a packed option
      ---
      duration_ms: 2.253343
      type: 'test'
      ...
    # Subtest: should write the page with the rows when the options are short
    ok 2 - should write the page with the rows when the options are short
      ---
      duration_ms: 3.472865
      type: 'test'
      ...
    # Subtest: should write the page when the packed question has an answer
    ok 3 - should write the page when the packed question has an answer
      ---
      duration_ms: 1.145001
      type: 'test'
      ...
    # Subtest: should write the page when a flag turns the limit or the question check off
    ok 4 - should write the page when a flag turns the limit or the question check off
      ---
      duration_ms: 1.472664
      type: 'test'
      ...
    # Subtest: should stop with the fix when the flag is neither true nor false
    ok 5 - should stop with the fix when the flag is neither true nor false
      ---
      duration_ms: 0.361341
      type: 'test'
      ...
    # Subtest: should name the install line when the review-page skill is an older one
    ok 6 - should name the install line when the review-page skill is an older one
      ---
      duration_ms: 0.130346
      type: 'test'
      ...
    # Subtest: should need no newer review-page skill when the question check is off
    ok 7 - should need no newer review-page skill when the question check is off
      ---
      duration_ms: 0.192
... [cut: the output was 14017 chars; the first and last 4000 are kept] ...
ame each line of the box and the reason when it is over the limit
      ---
      duration_ms: 0.487482
      type: 'test'
      ...
    # Subtest: should count Thai words when the text has no spaces between them
    ok 4 - should count Thai words when the text has no spaces between them
      ---
      duration_ms: 0.780639
      type: 'test'
      ...
    # Subtest: should hold a text to the limit when the caller gives only the text
    ok 5 - should hold a text to the limit when the caller gives only the text
      ---
      duration_ms: 0.678449
      type: 'test'
      ...
    # Subtest: should ask for a title when an option has only details
    ok 6 - should ask for a title when an option has only details
      ---
      duration_ms: 0.085766
      type: 'test'
      ...
    1..6
ok 6 - the limit of words in a line
  ---
  duration_ms: 2.997562
  type: 'suite'
  ...
# Subtest: a copy with details
    # Subtest: should name the part when the copy has fewer or more details than the source
    ok 1 - should name the part when the copy has fewer or more details than the source
      ---
      duration_ms: 0.330958
      type: 'test'
      ...
    # Subtest: should give no error when each part has as many details as its source
    ok 2 - should give no error when each part has as many details as its source
      ---
      duration_ms: 0.074611
      type: 'test'
      ...
    1..2
ok 7 - a copy with details
  ---
  duration_ms: 0.451862
  type: 'suite'
  ...
# Subtest: commands with the limit
    # Subtest: should exit 1 and write no page when an open question has a packed option
    ok 1 - should exit 1 and write no page when an open question has a packed option
      ---
      duration_ms: 3.182132
      type: 'test'
      ...
    # Subtest: should give the same page and the same errors when the questions are JSON
    ok 2 - should give the same page and the same errors when the questions are JSON
      ---
      duration_ms: 10.458988
      type: 'test'
      ...
    # Subtest: should refuse the copy when one of its lines is over the limit
    ok 3 - should refuse the copy when one of its lines is over the limit
      ---
      duration_ms: 1.163033
      type: 'test'
      ...
    # Subtest: should not check the copy of a question when the question has an answer
    ok 4 - should not check the copy of a question when the question has an answer
      ---
      duration_ms: 2.768092
      type: 'test'
      ...
    # Subtest: should save the answer and write the page when the options of an old file are packed
    ok 5 - should save the answer and write the page when the options of an old file are packed
      ---
      duration_ms: 2.163211
      type: 'test'
      ...
    # Subtest: should write the next page when only an answered question is packed
    ok 6 - should write the next page when only an answered question is packed
      ---
      duration_ms: 0.887707
      type: 'test'
      ...
    # Subtest: should write the page with its rows when the flag is false
    ok 7 - should write the page with its rows when the flag is false
      ---
      duration_ms: 1.285867
      type: 'test'
      ...
    # Subtest: should exit 2 with the fix when the flag is neither true nor false
    ok 8 - should exit 2 with the fix when the flag is neither true nor false
      ---
      duration_ms: 0.662224
      type: 'test'
      ...
    # Subtest: should stay fast when a file has 2000 answered questions
    ok 9 - should stay fast when a file has 2000 answered questions
      ---
      duration_ms: 103.036604
      type: 'test'
      ...
    # Subtest: should stay fast when an option holds a text of 1 MB
    ok 10 - should stay fast when an option holds a text of 1 MB
      ---
      duration_ms: 363.009644
      type: 'test'
      ...
    1..10
ok 8 - commands with the limit
  ---
  duration_ms: 488.897985
  type: 'suite'
  ...
1..8
# tests 54
# suites 8
# pass 54
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 942.358416
```

## Adr
<!-- verify: written by verify.mjs; sha256:daa021265f707a52 -->
env: cloud (local shell)
run: node --test skills/review-page/details.test.mjs skills/definition-of-done/details.test.mjs skills/review-page/alone.e2e.test.mjs
result: pass
commit: 67bc68216ecb47b4ff4d61230b9575af960bb8c0
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Adr
shared: one run for Rows, Box, Stop, Copy, Sent, Json, Adr, Same
```
TAP version 13
# Subtest: details in the ADR
    # Subtest: should write each detail as a nested list item under its option when questions.md has details
    ok 1 - should write each detail as a nested list item under its option when questions.md has details
      ---
      duration_ms: 3.840773
      type: 'test'
      ...
    # Subtest: should name the detail when somebody drops it from the ADR
    ok 2 - should name the detail when somebody drops it from the ADR
      ---
      duration_ms: 2.880993
      type: 'test'
      ...
    # Subtest: should read only the pros and cons of an option when a detail looks like one
    ok 3 - should read only the pros and cons of an option when a detail looks like one
      ---
      duration_ms: 0.448844
      type: 'test'
      ...
    # Subtest: should keep details of one level side by side when a level above them is missing
    ok 4 - should keep details of one level side by side when a level above them is missing
      ---
      duration_ms: 0.13494
      type: 'test'
      ...
    # Subtest: should put no semicolon before the first detail when the line above it is empty
    ok 5 - should put no semicolon before the first detail when the line above it is empty
      ---
      duration_ms: 0.084799
      type: 'test'
      ...
    # Subtest: should not join a line to the detail above it when the line is a part of the question
    ok 6 - should not join a line to the detail above it when the line is a part of the question
      ---
      duration_ms: 0.267254
      type: 'test'
      ...
    # Subtest: should join a line that starts with a sign to the detail above it when no option is open yet
    ok 7 - should join a line that starts with a sign to the detail above it when no option is open yet
      ---
      duration_ms: 0.090451
      type: 'test'
      ...
    # Subtest: should give no details when questions.md has no Kigou line
    ok 8 - should give no details when questions.md has no Kigou line
      ---
      duration_ms: 0.346646
      type: 'test'
      ...
    # Subtest: should keep no Kigou line when it stands before the first question or under its title
    ok 9 - should keep no Kigou line when it stands before the first question or under its title
      ---
      duration_ms: 0.167006
      type: 'test'
      ...
    1..9
ok 1 - details in the ADR
  ---
  duration_ms: 9.180812
  type: 'suite'
  ...
# Subtest: dod.mjs questions with the limit
    # Subtest: should write no page when an open question has a packed option
    ok 1 - should write no page when an open question has a packed option
      ---
      duration_ms: 2.253343
      type: 'test'
      ...
    # Subtest: should write the page with the rows when the options are short
    ok 2 - should write the page with the rows when the options are short
      ---
      duration_ms: 3.472865
      type: 'test'
      ...
    # Subtest: should write the page when the packed question has an answer
    ok 3 - should write the page when the packed question has an answer
      ---
      duration_ms: 1.145001
      type: 'test'
      ...
    # Subtest: should write the page when a flag turns the limit or the question check off
    ok 4 - should write the page when a flag turns the limit or the question check off
      ---
      duration_ms: 1.472664
      type: 'test'
      ...
    # Subtest: should stop with the fix when the flag is neither true nor false
    ok 5 - should stop with the fix when the flag is neither true nor false
      ---
      duration_ms: 0.361341
      type: 'test'
      ...
    # Subtest: should name the install line when the review-page skill is an older one
    ok 6 - should name the install line when the review-page skill is an older one
      ---
      duration_ms: 0.130346
      type: 'test'
      ...
    # Subtest: should need no newer review-page skill when the question check is off
    ok 7 - should need no newer review-page skill when the question check is off
      ---
      duration_ms: 0.192
... [cut: the output was 14017 chars; the first and last 4000 are kept] ...
ame each line of the box and the reason when it is over the limit
      ---
      duration_ms: 0.487482
      type: 'test'
      ...
    # Subtest: should count Thai words when the text has no spaces between them
    ok 4 - should count Thai words when the text has no spaces between them
      ---
      duration_ms: 0.780639
      type: 'test'
      ...
    # Subtest: should hold a text to the limit when the caller gives only the text
    ok 5 - should hold a text to the limit when the caller gives only the text
      ---
      duration_ms: 0.678449
      type: 'test'
      ...
    # Subtest: should ask for a title when an option has only details
    ok 6 - should ask for a title when an option has only details
      ---
      duration_ms: 0.085766
      type: 'test'
      ...
    1..6
ok 6 - the limit of words in a line
  ---
  duration_ms: 2.997562
  type: 'suite'
  ...
# Subtest: a copy with details
    # Subtest: should name the part when the copy has fewer or more details than the source
    ok 1 - should name the part when the copy has fewer or more details than the source
      ---
      duration_ms: 0.330958
      type: 'test'
      ...
    # Subtest: should give no error when each part has as many details as its source
    ok 2 - should give no error when each part has as many details as its source
      ---
      duration_ms: 0.074611
      type: 'test'
      ...
    1..2
ok 7 - a copy with details
  ---
  duration_ms: 0.451862
  type: 'suite'
  ...
# Subtest: commands with the limit
    # Subtest: should exit 1 and write no page when an open question has a packed option
    ok 1 - should exit 1 and write no page when an open question has a packed option
      ---
      duration_ms: 3.182132
      type: 'test'
      ...
    # Subtest: should give the same page and the same errors when the questions are JSON
    ok 2 - should give the same page and the same errors when the questions are JSON
      ---
      duration_ms: 10.458988
      type: 'test'
      ...
    # Subtest: should refuse the copy when one of its lines is over the limit
    ok 3 - should refuse the copy when one of its lines is over the limit
      ---
      duration_ms: 1.163033
      type: 'test'
      ...
    # Subtest: should not check the copy of a question when the question has an answer
    ok 4 - should not check the copy of a question when the question has an answer
      ---
      duration_ms: 2.768092
      type: 'test'
      ...
    # Subtest: should save the answer and write the page when the options of an old file are packed
    ok 5 - should save the answer and write the page when the options of an old file are packed
      ---
      duration_ms: 2.163211
      type: 'test'
      ...
    # Subtest: should write the next page when only an answered question is packed
    ok 6 - should write the next page when only an answered question is packed
      ---
      duration_ms: 0.887707
      type: 'test'
      ...
    # Subtest: should write the page with its rows when the flag is false
    ok 7 - should write the page with its rows when the flag is false
      ---
      duration_ms: 1.285867
      type: 'test'
      ...
    # Subtest: should exit 2 with the fix when the flag is neither true nor false
    ok 8 - should exit 2 with the fix when the flag is neither true nor false
      ---
      duration_ms: 0.662224
      type: 'test'
      ...
    # Subtest: should stay fast when a file has 2000 answered questions
    ok 9 - should stay fast when a file has 2000 answered questions
      ---
      duration_ms: 103.036604
      type: 'test'
      ...
    # Subtest: should stay fast when an option holds a text of 1 MB
    ok 10 - should stay fast when an option holds a text of 1 MB
      ---
      duration_ms: 363.009644
      type: 'test'
      ...
    1..10
ok 8 - commands with the limit
  ---
  duration_ms: 488.897985
  type: 'suite'
  ...
1..8
# tests 54
# suites 8
# pass 54
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 942.358416
```

## Same
<!-- verify: written by verify.mjs; sha256:750be6e146f2c423 -->
env: cloud (local shell)
run: node --test skills/review-page/details.test.mjs skills/definition-of-done/details.test.mjs skills/review-page/alone.e2e.test.mjs
result: pass
commit: 67bc68216ecb47b4ff4d61230b9575af960bb8c0
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Same
shared: one run for Rows, Box, Stop, Copy, Sent, Json, Adr, Same
```
TAP version 13
# Subtest: details in the ADR
    # Subtest: should write each detail as a nested list item under its option when questions.md has details
    ok 1 - should write each detail as a nested list item under its option when questions.md has details
      ---
      duration_ms: 3.840773
      type: 'test'
      ...
    # Subtest: should name the detail when somebody drops it from the ADR
    ok 2 - should name the detail when somebody drops it from the ADR
      ---
      duration_ms: 2.880993
      type: 'test'
      ...
    # Subtest: should read only the pros and cons of an option when a detail looks like one
    ok 3 - should read only the pros and cons of an option when a detail looks like one
      ---
      duration_ms: 0.448844
      type: 'test'
      ...
    # Subtest: should keep details of one level side by side when a level above them is missing
    ok 4 - should keep details of one level side by side when a level above them is missing
      ---
      duration_ms: 0.13494
      type: 'test'
      ...
    # Subtest: should put no semicolon before the first detail when the line above it is empty
    ok 5 - should put no semicolon before the first detail when the line above it is empty
      ---
      duration_ms: 0.084799
      type: 'test'
      ...
    # Subtest: should not join a line to the detail above it when the line is a part of the question
    ok 6 - should not join a line to the detail above it when the line is a part of the question
      ---
      duration_ms: 0.267254
      type: 'test'
      ...
    # Subtest: should join a line that starts with a sign to the detail above it when no option is open yet
    ok 7 - should join a line that starts with a sign to the detail above it when no option is open yet
      ---
      duration_ms: 0.090451
      type: 'test'
      ...
    # Subtest: should give no details when questions.md has no Kigou line
    ok 8 - should give no details when questions.md has no Kigou line
      ---
      duration_ms: 0.346646
      type: 'test'
      ...
    # Subtest: should keep no Kigou line when it stands before the first question or under its title
    ok 9 - should keep no Kigou line when it stands before the first question or under its title
      ---
      duration_ms: 0.167006
      type: 'test'
      ...
    1..9
ok 1 - details in the ADR
  ---
  duration_ms: 9.180812
  type: 'suite'
  ...
# Subtest: dod.mjs questions with the limit
    # Subtest: should write no page when an open question has a packed option
    ok 1 - should write no page when an open question has a packed option
      ---
      duration_ms: 2.253343
      type: 'test'
      ...
    # Subtest: should write the page with the rows when the options are short
    ok 2 - should write the page with the rows when the options are short
      ---
      duration_ms: 3.472865
      type: 'test'
      ...
    # Subtest: should write the page when the packed question has an answer
    ok 3 - should write the page when the packed question has an answer
      ---
      duration_ms: 1.145001
      type: 'test'
      ...
    # Subtest: should write the page when a flag turns the limit or the question check off
    ok 4 - should write the page when a flag turns the limit or the question check off
      ---
      duration_ms: 1.472664
      type: 'test'
      ...
    # Subtest: should stop with the fix when the flag is neither true nor false
    ok 5 - should stop with the fix when the flag is neither true nor false
      ---
      duration_ms: 0.361341
      type: 'test'
      ...
    # Subtest: should name the install line when the review-page skill is an older one
    ok 6 - should name the install line when the review-page skill is an older one
      ---
      duration_ms: 0.130346
      type: 'test'
      ...
    # Subtest: should need no newer review-page skill when the question check is off
    ok 7 - should need no newer review-page skill when the question check is off
      ---
      duration_ms: 0.192
... [cut: the output was 14017 chars; the first and last 4000 are kept] ...
ame each line of the box and the reason when it is over the limit
      ---
      duration_ms: 0.487482
      type: 'test'
      ...
    # Subtest: should count Thai words when the text has no spaces between them
    ok 4 - should count Thai words when the text has no spaces between them
      ---
      duration_ms: 0.780639
      type: 'test'
      ...
    # Subtest: should hold a text to the limit when the caller gives only the text
    ok 5 - should hold a text to the limit when the caller gives only the text
      ---
      duration_ms: 0.678449
      type: 'test'
      ...
    # Subtest: should ask for a title when an option has only details
    ok 6 - should ask for a title when an option has only details
      ---
      duration_ms: 0.085766
      type: 'test'
      ...
    1..6
ok 6 - the limit of words in a line
  ---
  duration_ms: 2.997562
  type: 'suite'
  ...
# Subtest: a copy with details
    # Subtest: should name the part when the copy has fewer or more details than the source
    ok 1 - should name the part when the copy has fewer or more details than the source
      ---
      duration_ms: 0.330958
      type: 'test'
      ...
    # Subtest: should give no error when each part has as many details as its source
    ok 2 - should give no error when each part has as many details as its source
      ---
      duration_ms: 0.074611
      type: 'test'
      ...
    1..2
ok 7 - a copy with details
  ---
  duration_ms: 0.451862
  type: 'suite'
  ...
# Subtest: commands with the limit
    # Subtest: should exit 1 and write no page when an open question has a packed option
    ok 1 - should exit 1 and write no page when an open question has a packed option
      ---
      duration_ms: 3.182132
      type: 'test'
      ...
    # Subtest: should give the same page and the same errors when the questions are JSON
    ok 2 - should give the same page and the same errors when the questions are JSON
      ---
      duration_ms: 10.458988
      type: 'test'
      ...
    # Subtest: should refuse the copy when one of its lines is over the limit
    ok 3 - should refuse the copy when one of its lines is over the limit
      ---
      duration_ms: 1.163033
      type: 'test'
      ...
    # Subtest: should not check the copy of a question when the question has an answer
    ok 4 - should not check the copy of a question when the question has an answer
      ---
      duration_ms: 2.768092
      type: 'test'
      ...
    # Subtest: should save the answer and write the page when the options of an old file are packed
    ok 5 - should save the answer and write the page when the options of an old file are packed
      ---
      duration_ms: 2.163211
      type: 'test'
      ...
    # Subtest: should write the next page when only an answered question is packed
    ok 6 - should write the next page when only an answered question is packed
      ---
      duration_ms: 0.887707
      type: 'test'
      ...
    # Subtest: should write the page with its rows when the flag is false
    ok 7 - should write the page with its rows when the flag is false
      ---
      duration_ms: 1.285867
      type: 'test'
      ...
    # Subtest: should exit 2 with the fix when the flag is neither true nor false
    ok 8 - should exit 2 with the fix when the flag is neither true nor false
      ---
      duration_ms: 0.662224
      type: 'test'
      ...
    # Subtest: should stay fast when a file has 2000 answered questions
    ok 9 - should stay fast when a file has 2000 answered questions
      ---
      duration_ms: 103.036604
      type: 'test'
      ...
    # Subtest: should stay fast when an option holds a text of 1 MB
    ok 10 - should stay fast when an option holds a text of 1 MB
      ---
      duration_ms: 363.009644
      type: 'test'
      ...
    1..10
ok 8 - commands with the limit
  ---
  duration_ms: 488.897985
  type: 'suite'
  ...
1..8
# tests 54
# suites 8
# pass 54
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 942.358416
```

## Flag
<!-- verify: written by verify.mjs; sha256:c874e9c7ca1b241e -->
env: cloud (local shell)
run: node --test skills/review-page/details.test.mjs && node skills/review-page/review-page.mjs check docs/verify/kigou-options/q8.md
result: pass
commit: 67bc68216ecb47b4ff4d61230b9575af960bb8c0
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Flag; text "{"ok":true,"questions":1}"
```
--- 1/3 REPLY_STYLE_KIGOU_ENABLED unset (default true): exit 0 ---
TAP version 13
# Subtest: reading the details of a question
    # Subtest: should keep each Kigou line with the text above it when an option or a line of the box has some
    ok 1 - should keep each Kigou line with the text above it when an option or a line of the box has some
      ---
      duration_ms: 2.625029
      type: 'test'
      ...
    # Subtest: should read the same questions when the lines end in CRLF
    ok 2 - should read the same questions when the lines end in CRLF
      ---
      duration_ms: 0.175999
      type: 'test'
      ...
    # Subtest: should join each line of a detail when it goes over three lines
    ok 3 - should join each line of a detail when it goes over three lines
      ---
      duration_ms: 0.149534
      type: 'test'
      ...
    # Subtest: should not join a line to the detail when a blank line, a time line or a + line stands between them
    ok 4 - should not join a line to the detail when a blank line, a time line or a + line stands between them
      ---
      duration_ms: 0.107889
      type: 'test'
      ...
    # Subtest: should drop a Kigou line when no text of the question stands above it
    ok 5 - should drop a Kigou line when no text of the question stands above it
      ---
      duration_ms: 0.082726
      type:
... [cut: the output was 8917 chars; the first and last 1283 are kept] ...
uld write the next page when only an answered question is packed
    ok 6 - should write the next page when only an answered question is packed
      ---
      duration_ms: 1.229575
      type: 'test'
      ...
    # Subtest: should write the page with its rows when the flag is false
    ok 7 - should write the page with its rows when the flag is false
      ---
      duration_ms: 6.1189
      type: 'test'
      ...
    # Subtest: should exit 2 with the fix when the flag is neither true nor false
    ok 8 - should exit 2 with the fix when the flag is neither true nor false
      ---
      duration_ms: 0.914084
      type: 'test'
      ...
    # Subtest: should stay fast when a file has 2000 answered questions
    ok 9 - should stay fast when a file has 2000 answered questions
      ---
      duration_ms: 125.792909
      type: 'test'
      ...
    # Subtest: should stay fast when an option holds a text of 1 MB
    ok 10 - should stay fast when an option holds a text of 1 MB
      ---
      duration_ms: 354.569818
      type: 'test'
      ...
    1..10
ok 5 - commands with the limit
  ---
  duration_ms: 515.730693
  type: 'suite'
  ...
1..5
# tests 34
# suites 5
# pass 34
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 842.1717
{"ok":true,"questions":1}
--- 2/3 REPLY_STYLE_KIGOU_ENABLED=false: exit 0 ---
TAP version 13
# Subtest: reading the details of a question
    # Subtest: should keep each Kigou line with the text above it when an option or a line of the box has some
    ok 1 - should keep each Kigou line with the text above it when an option or a line of the box has some
      ---
      duration_ms: 2.041602
      type: 'test'
      ...
    # Subtest: should read the same questions when the lines end in CRLF
    ok 2 - should read the same questions when the lines end in CRLF
      ---
      duration_ms: 0.332042
      type: 'test'
      ...
    # Subtest: should join each line of a detail when it goes over three lines
    ok 3 - should join each line of a detail when it goes over three lines
      ---
      duration_ms: 0.158511
      type: 'test'
      ...
    # Subtest: should not join a line to the detail when a blank line, a time line or a + line stands between them
    ok 4 - should not join a line to the detail when a blank line, a time line or a + line stands between them
      ---
      duration_ms: 0.129491
      type: 'test'
      ...
    # Subtest: should drop a Kigou line when no text of the question stands above it
    ok 5 - should drop a Kigou line when no text of the question stands above it

... [cut: the output was 8106 chars; the first and last 4000 are kept] ...
are kept] ...
 write the next page when only an answered question is packed
    ok 6 - should write the next page when only an answered question is packed
      ---
      duration_ms: 0.896678
      type: 'test'
      ...
    # Subtest: should write the page with its rows when the flag is false
    ok 7 - should write the page with its rows when the flag is false
      ---
      duration_ms: 1.584484
      type: 'test'
      ...
    # Subtest: should exit 2 with the fix when the flag is neither true nor false
    ok 8 - should exit 2 with the fix when the flag is neither true nor false
      ---
      duration_ms: 0.642342
      type: 'test'
      ...
    # Subtest: should stay fast when a file has 2000 answered questions
    ok 9 - should stay fast when a file has 2000 answered questions
      ---
      duration_ms: 67.744109
      type: 'test'
      ...
    # Subtest: should stay fast when an option holds a text of 1 MB
    ok 10 - should stay fast when an option holds a text of 1 MB
      ---
      duration_ms: 258.426048
      type: 'test'
      ...
    1..10
ok 5 - commands with the limit
  ---
  duration_ms: 344.487914
  type: 'suite'
  ...
1..5
# tests 34
# suites 5
# pass 34
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 706.847491
{"ok":true,"questions":1}
--- 3/3 REPLY_STYLE_KIGOU_ENABLED=maybe (invalid): exit 2 ---
TAP version 13
# Subtest: reading the details of a question
    # Subtest: should keep each Kigou line with the text above it when an option or a line of the box has some
    ok 1 - should keep each Kigou line with the text above it when an option or a line of the box has some
      ---
      duration_ms: 1.448113
      type: 'test'
      ...
    # Subtest: should read the same questions when the lines end in CRLF
    ok 2 - should read the same questions when the lines end in CRLF
      ---
      duration_ms: 0.163487
      type: 'test'
      ...
    # Subtest: should join each line of a detail when it goes over three lines
    ok 3 - should join each line of a detail when it goes over three lines
      ---
      duration_ms: 0.099713
      type: 'test'
      ...
    # Subtest: should not join a line to the detail when a blank line, a time line or a + line stands between them
    ok 4 - should not join a line to the detail when a blank line, a time line or a + line stands between them
      ---
      duration_ms: 0.085924
      type: 'test'
      ...
    # Subtest: should drop a Kigou line when no text of the question stands above it
    ok 5 - should drop a Kigou line when no text of the question stands above it
      ---
      duration_ms: 0.078585
      type:
... [cut: the output was 8992 chars; the first and last 1283 are kept] ...
k 6 - should write the next page when only an answered question is packed
      ---
      duration_ms: 1.393162
      type: 'test'
      ...
    # Subtest: should write the page with its rows when the flag is false
    ok 7 - should write the page with its rows when the flag is false
      ---
      duration_ms: 1.89396
      type: 'test'
      ...
    # Subtest: should exit 2 with the fix when the flag is neither true nor false
    ok 8 - should exit 2 with the fix when the flag is neither true nor false
      ---
      duration_ms: 0.819036
      type: 'test'
      ...
    # Subtest: should stay fast when a file has 2000 answered questions
    ok 9 - should stay fast when a file has 2000 answered questions
      ---
      duration_ms: 75.409902
      type: 'test'
      ...
    # Subtest: should stay fast when an option holds a text of 1 MB
    ok 10 - should stay fast when an option holds a text of 1 MB
      ---
      duration_ms: 212.450588
      type: 'test'
      ...
    1..10
ok 5 - commands with the limit
  ---
  duration_ms: 327.409207
  type: 'suite'
  ...
1..5
# tests 34
# suites 5
# pass 34
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 722.602058
{"ok":false,"errors":["REPLY_STYLE_KIGOU_ENABLED=\"maybe\" is not valid: use true or false"]}
```

## Browser
<!-- verify: written by verify.mjs; sha256:a97e4ff36a220a8c -->
env: cloud (local shell)
run: node docs/verify/kigou-options/browser.cjs
result: pass
commit: 67bc68216ecb47b4ff4d61230b9575af960bb8c0
expect: exit 0; regex /^views that are right: 4 of 4$/m
```
ok: {"width":360,"dark":false,"sideways":0,"cut":0,"plus":"oklch(0.527 0.154 150.069)","minus":"oklch(0.505 0.213 27.518)","rows":19,"tapB":"Q8 B, Q9 B","tapDetailOfA":"Q8 A, Q9 B","errors":[]}
ok: {"width":360,"dark":true,"sideways":0,"cut":0,"plus":"oklch(0.792 0.209 151.711)","minus":"oklch(0.704 0.191 22.216)","rows":19,"tapB":"Q8 B, Q9 B","tapDetailOfA":"Q8 A, Q9 B","errors":[]}
ok: {"width":1100,"dark":false,"sideways":0,"cut":0,"plus":"oklch(0.527 0.154 150.069)","minus":"oklch(0.505 0.213 27.518)","rows":19,"tapB":"Q8 B, Q9 B","tapDetailOfA":"Q8 A, Q9 B","errors":[]}
ok: {"width":1100,"dark":true,"sideways":0,"cut":0,"plus":"oklch(0.792 0.209 151.711)","minus":"oklch(0.704 0.191 22.216)","rows":19,"tapB":"Q8 B, Q9 B","tapDetailOfA":"Q8 A, Q9 B","errors":[]}
views that are right: 4 of 4
```

## Phone
<!-- verify: written by verify.mjs; sha256:d9e459a6f6bac461 -->
env: nut-phone (relayed: Nut in the project thread)
run: open https://claude.ai/artifact/NmAJeNV6nukfbv7mqmovXb (docs/verify/kigou-options/q8.md as a page) on the phone and read Q8
result: pass
expect: exit 0; text "Nut 2026-12-26 02:46 UTC: โอเค"
```
Nut 2026-12-26 02:46 UTC: โอเค (Android app, after the reason was moved to its own line)
```

## Ci
<!-- verify: written by verify.mjs; sha256:1e47842bf867fd92 -->
env: ci (local shell)
run: node docs/verify/verify-shared-run/ci.mjs
result: pass
commit: 67bc68216ecb47b4ff4d61230b9575af960bb8c0
expect: exit 0; regex /^green test jobs: 10 of 10; not green: none$/m
```
commit 67bc68216ecb47b4ff4d61230b9575af960bb8c0
node 26 on ubuntu-latest: completed, success
node 22 on macos-latest: completed, success
node 24 on ubuntu-latest (shard 3/3): completed, success
node 24 on macos-latest: completed, success
node 22 on ubuntu-latest: completed, success
node 26 on macos-latest: completed, success
node 24 in WSL on windows-latest: completed, success
node 24 on ubuntu-latest (shard 2/3): completed, success
node 24 on ubuntu-latest (shard 1/3): completed, success
node 24 via asdf on ubuntu-latest: completed, success
status exam-gate: pending, not examined
status exam-lock: success, skills and their exam are not changed together
green test jobs: 10 of 10; not green: none
verdict: pass
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:d8cf24e1125d9be5 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| options over 25 words in new question files | 253 of 1,662 | 0 | Stop, Copy | met |
