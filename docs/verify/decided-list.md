# Verify: decided-list (ADR 0049)

## Parse
<!-- verify: written by verify.mjs; sha256:60a4883a565de5f5 -->
env: cloud (local shell)
run: node --test skills/review-page/decided.test.mjs skills/review-page/decided.page.test.mjs skills/review-page/decided.fuzz.test.mjs
result: pass
commit: 23bd139618ca925023db4a46ff036e871edb7e29
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Parse
shared: one run for Parse, Old, Matters, List, Copy, Save
```
TAP version 13
# Subtest: random files with decisions
    # Subtest: should give a document that is the same shape as itself when the text is random
    ok 1 - should give a document that is the same shape as itself when the text is random
      ---
      duration_ms: 32.017429
      type: 'test'
      ...
    # Subtest: should finish in time when one line of a decision is very long
    ok 2 - should finish in time when one line of a decision is very long
      ---
      duration_ms: 34.416877
      type: 'test'
      ...
    1..2
ok 1 - random files with decisions
  ---
  duration_ms: 67.404747
  type: 'suite'
  ...
# Subtest: random lines with decisions
    # Subtest: should never give an id or a letter that is not in the file when the line is random
    ok 1 - should never give an id or a letter that is not in the file when the line is random
      ---
      duration_ms: 9.01991
      type: 'test'
      ...
    # Subtest: should read back every answer and decision when the page copies them
    ok 2 - should read back every answer and decision when the page copies them
      ---
      duration_ms: 12.892672
      type: 'test'
      ...
    1..2
ok 2 - random lines with decisions
  ---
  duration_ms: 22.113102
  type: 'suite'
  ...
# Subtest: random decided files
    # Subtest: should read back every saved decision when the notes and the file are random
    ok 1 - should read back every saved decision when the notes and the file are random
      ---
      duration_ms: 52.245998
      type: 'test'
      ...
    1..1
ok 3 - random decided files
  ---
  duration_ms: 52.454813
  type: 'suite'
  ...
# Subtest: the list of decisions on the page
    # Subtest: should show the title, the choice and the reason in a closed row below the questions when a decision is there
    ok 1 - should show the title, the choice and the reason in a closed row below the questions when a decision is there
      ---
      duration_ms: 6.210255
      type: 'test'
      ...
    # Subtest: should show every option with its details, pros and cons when the row is open
    ok 2 - should show every option with its details, pros and cons when the row is open
      ---
      duration_ms: 0.478058
      type: 'test'
      ...
    # Subtest: should show the choice of the user when the decision was changed before
    ok 3 - should show the choice of the user when the decision was changed before
      ---
      duration_ms: 1.432634
      type: 'test'
      ...
    # Subtest: should show that the user answered in words when the change has no letter
    ok 4 - should show that the user answered in words when the change has no letter
      ---
      duration_ms: 0.346881
      type: 'test'
      ...
    # Subtest: should show no change when the user only confirmed the choice
    ok 5 - should show no change when the user only confirmed the choice
      ---
      duration_ms: 0.555499
      type: 'test'
      ...
    # Subtest: should show no list when there is no decision
    ok 6 - should show no list when there is no decision
      ---
      duration_ms: 0.380844
      type: 'test'
      ...
    # Subtest: should keep the answer bar when no question is open but a decision can change
    ok 7 - should keep the answer bar when no question is open but a decision can change
      ---
      duration_ms: 0.607458
      type: 'test'
      ...
    # Subtest: should use the Thai words when the page is in Thai
    ok 8 - should use the Thai words when the page is in Thai
      ---
      duration_ms: 0.946217
      type: 'test'
      ...
    1..8
ok 4 - the list of decisions on the page
  ---
  duration_ms: 11.844727
  type: 'suite'
  ...
# Subtest: the reason to ask on the page
    # Subtest: should show the reason next to the title when an open question has one
    ok 1 - should show the reason next to the title when an open question has one
      ---
      duration_ms: 0.886575
      type: 'test'
      ...
    # Subtest: should show no reason when the question has none

... [cut: the output was 15606 chars; the first and last 4000 are kept] ...
 - should stay a note when it starts with the letter of an option
      ---
      duration_ms: 7.934027
      type: 'test'
      ...
    # Subtest: should be saved with no mark when it cannot be read as an option
    ok 2 - should be saved with no mark when it cannot be read as an option
      ---
      duration_ms: 0.799083
      type: 'test'
      ...
    # Subtest: should be refused when there are no words
    ok 3 - should be refused when there are no words
      ---
      duration_ms: 0.176239
      type: 'test'
      ...
    1..3
ok 12 - a note with no option picked
  ---
  duration_ms: 9.062208
  type: 'suite'
  ...
# Subtest: saving a decision
    # Subtest: should save the decision in its own file next to the answers when the line changes one
    ok 1 - should save the decision in its own file next to the answers when the line changes one
      ---
      duration_ms: 4.284663
      type: 'test'
      ...
    # Subtest: should keep the older choice as was when the user changes it again
    ok 2 - should keep the older choice as was when the user changes it again
      ---
      duration_ms: 1.438445
      type: 'test'
      ...
    # Subtest: should name the decided file after the answers file when the answers file has another name
    ok 3 - should name the decided file after the answers file when the answers file has another name
      ---
      duration_ms: 5.402026
      type: 'test'
      ...
    # Subtest: should leave each kind of block alone when a note looks like one of the other kind
    ok 4 - should leave each kind of block alone when a note looks like one of the other kind
      ---
      duration_ms: 0.406286
      type: 'test'
      ...
    # Subtest: should write no file when one decision in the line is not in the file
    ok 5 - should write no file when one decision in the line is not in the file
      ---
      duration_ms: 0.435671
      type: 'test'
      ...
    # Subtest: should change neither file when the decided file cannot be written
    ok 6 - should change neither file when the decided file cannot be written
      ---
      duration_ms: 4.868449
      type: 'test'
      ...
    # Subtest: should ask to confirm when the words after a decision are not clear
    ok 7 - should ask to confirm when the words after a decision are not clear
      ---
      duration_ms: 1.490999
      type: 'test'
      ...
    1..7
ok 13 - saving a decision
  ---
  duration_ms: 18.679729
  type: 'suite'
  ...
# Subtest: the translated copy of a decision
    # Subtest: should pass when the copy has the same decisions, letters and choices
    ok 1 - should pass when the copy has the same decisions, letters and choices
      ---
      duration_ms: 6.973134
      type: 'test'
      ...
    # Subtest: should name the difference when the copy leaves out or changes a part
    ok 2 - should name the difference when the copy leaves out or changes a part
      ---
      duration_ms: 3.02854
      type: 'test'
      ...
    1..2
ok 14 - the translated copy of a decision
  ---
  duration_ms: 10.131236
  type: 'suite'
  ...
# Subtest: check command with decisions
    # Subtest: should save the decision when the line comes from stdin
    ok 1 - should save the decision when the line comes from stdin
      ---
      duration_ms: 1.520639
      type: 'test'
      ...
    # Subtest: should count the decisions when the file has some
    ok 2 - should count the decisions when the file has some
      ---
      duration_ms: 0.658785
      type: 'test'
      ...
    # Subtest: should stop with twice-used ids when an answer is saved for a file with two equal decisions
    ok 3 - should stop with twice-used ids when an answer is saved for a file with two equal decisions
      ---
      duration_ms: 0.546196
      type: 'test'
      ...
    1..3
ok 15 - check command with decisions
  ---
  duration_ms: 2.873129
  type: 'suite'
  ...
1..15
# tests 58
# suites 15
# pass 58
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 447.922811
```

## Old
<!-- verify: written by verify.mjs; sha256:5114bb8fd9114bf2 -->
env: cloud (local shell)
run: node --test skills/review-page/decided.test.mjs skills/review-page/decided.page.test.mjs skills/review-page/decided.fuzz.test.mjs
result: pass
commit: 23bd139618ca925023db4a46ff036e871edb7e29
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Old
shared: one run for Parse, Old, Matters, List, Copy, Save
```
TAP version 13
# Subtest: random files with decisions
    # Subtest: should give a document that is the same shape as itself when the text is random
    ok 1 - should give a document that is the same shape as itself when the text is random
      ---
      duration_ms: 32.017429
      type: 'test'
      ...
    # Subtest: should finish in time when one line of a decision is very long
    ok 2 - should finish in time when one line of a decision is very long
      ---
      duration_ms: 34.416877
      type: 'test'
      ...
    1..2
ok 1 - random files with decisions
  ---
  duration_ms: 67.404747
  type: 'suite'
  ...
# Subtest: random lines with decisions
    # Subtest: should never give an id or a letter that is not in the file when the line is random
    ok 1 - should never give an id or a letter that is not in the file when the line is random
      ---
      duration_ms: 9.01991
      type: 'test'
      ...
    # Subtest: should read back every answer and decision when the page copies them
    ok 2 - should read back every answer and decision when the page copies them
      ---
      duration_ms: 12.892672
      type: 'test'
      ...
    1..2
ok 2 - random lines with decisions
  ---
  duration_ms: 22.113102
  type: 'suite'
  ...
# Subtest: random decided files
    # Subtest: should read back every saved decision when the notes and the file are random
    ok 1 - should read back every saved decision when the notes and the file are random
      ---
      duration_ms: 52.245998
      type: 'test'
      ...
    1..1
ok 3 - random decided files
  ---
  duration_ms: 52.454813
  type: 'suite'
  ...
# Subtest: the list of decisions on the page
    # Subtest: should show the title, the choice and the reason in a closed row below the questions when a decision is there
    ok 1 - should show the title, the choice and the reason in a closed row below the questions when a decision is there
      ---
      duration_ms: 6.210255
      type: 'test'
      ...
    # Subtest: should show every option with its details, pros and cons when the row is open
    ok 2 - should show every option with its details, pros and cons when the row is open
      ---
      duration_ms: 0.478058
      type: 'test'
      ...
    # Subtest: should show the choice of the user when the decision was changed before
    ok 3 - should show the choice of the user when the decision was changed before
      ---
      duration_ms: 1.432634
      type: 'test'
      ...
    # Subtest: should show that the user answered in words when the change has no letter
    ok 4 - should show that the user answered in words when the change has no letter
      ---
      duration_ms: 0.346881
      type: 'test'
      ...
    # Subtest: should show no change when the user only confirmed the choice
    ok 5 - should show no change when the user only confirmed the choice
      ---
      duration_ms: 0.555499
      type: 'test'
      ...
    # Subtest: should show no list when there is no decision
    ok 6 - should show no list when there is no decision
      ---
      duration_ms: 0.380844
      type: 'test'
      ...
    # Subtest: should keep the answer bar when no question is open but a decision can change
    ok 7 - should keep the answer bar when no question is open but a decision can change
      ---
      duration_ms: 0.607458
      type: 'test'
      ...
    # Subtest: should use the Thai words when the page is in Thai
    ok 8 - should use the Thai words when the page is in Thai
      ---
      duration_ms: 0.946217
      type: 'test'
      ...
    1..8
ok 4 - the list of decisions on the page
  ---
  duration_ms: 11.844727
  type: 'suite'
  ...
# Subtest: the reason to ask on the page
    # Subtest: should show the reason next to the title when an open question has one
    ok 1 - should show the reason next to the title when an open question has one
      ---
      duration_ms: 0.886575
      type: 'test'
      ...
    # Subtest: should show no reason when the question has none

... [cut: the output was 15606 chars; the first and last 4000 are kept] ...
 - should stay a note when it starts with the letter of an option
      ---
      duration_ms: 7.934027
      type: 'test'
      ...
    # Subtest: should be saved with no mark when it cannot be read as an option
    ok 2 - should be saved with no mark when it cannot be read as an option
      ---
      duration_ms: 0.799083
      type: 'test'
      ...
    # Subtest: should be refused when there are no words
    ok 3 - should be refused when there are no words
      ---
      duration_ms: 0.176239
      type: 'test'
      ...
    1..3
ok 12 - a note with no option picked
  ---
  duration_ms: 9.062208
  type: 'suite'
  ...
# Subtest: saving a decision
    # Subtest: should save the decision in its own file next to the answers when the line changes one
    ok 1 - should save the decision in its own file next to the answers when the line changes one
      ---
      duration_ms: 4.284663
      type: 'test'
      ...
    # Subtest: should keep the older choice as was when the user changes it again
    ok 2 - should keep the older choice as was when the user changes it again
      ---
      duration_ms: 1.438445
      type: 'test'
      ...
    # Subtest: should name the decided file after the answers file when the answers file has another name
    ok 3 - should name the decided file after the answers file when the answers file has another name
      ---
      duration_ms: 5.402026
      type: 'test'
      ...
    # Subtest: should leave each kind of block alone when a note looks like one of the other kind
    ok 4 - should leave each kind of block alone when a note looks like one of the other kind
      ---
      duration_ms: 0.406286
      type: 'test'
      ...
    # Subtest: should write no file when one decision in the line is not in the file
    ok 5 - should write no file when one decision in the line is not in the file
      ---
      duration_ms: 0.435671
      type: 'test'
      ...
    # Subtest: should change neither file when the decided file cannot be written
    ok 6 - should change neither file when the decided file cannot be written
      ---
      duration_ms: 4.868449
      type: 'test'
      ...
    # Subtest: should ask to confirm when the words after a decision are not clear
    ok 7 - should ask to confirm when the words after a decision are not clear
      ---
      duration_ms: 1.490999
      type: 'test'
      ...
    1..7
ok 13 - saving a decision
  ---
  duration_ms: 18.679729
  type: 'suite'
  ...
# Subtest: the translated copy of a decision
    # Subtest: should pass when the copy has the same decisions, letters and choices
    ok 1 - should pass when the copy has the same decisions, letters and choices
      ---
      duration_ms: 6.973134
      type: 'test'
      ...
    # Subtest: should name the difference when the copy leaves out or changes a part
    ok 2 - should name the difference when the copy leaves out or changes a part
      ---
      duration_ms: 3.02854
      type: 'test'
      ...
    1..2
ok 14 - the translated copy of a decision
  ---
  duration_ms: 10.131236
  type: 'suite'
  ...
# Subtest: check command with decisions
    # Subtest: should save the decision when the line comes from stdin
    ok 1 - should save the decision when the line comes from stdin
      ---
      duration_ms: 1.520639
      type: 'test'
      ...
    # Subtest: should count the decisions when the file has some
    ok 2 - should count the decisions when the file has some
      ---
      duration_ms: 0.658785
      type: 'test'
      ...
    # Subtest: should stop with twice-used ids when an answer is saved for a file with two equal decisions
    ok 3 - should stop with twice-used ids when an answer is saved for a file with two equal decisions
      ---
      duration_ms: 0.546196
      type: 'test'
      ...
    1..3
ok 15 - check command with decisions
  ---
  duration_ms: 2.873129
  type: 'suite'
  ...
1..15
# tests 58
# suites 15
# pass 58
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 447.922811
```

## Matters
<!-- verify: written by verify.mjs; sha256:11bda8a37a952729 -->
env: cloud (local shell)
run: node --test skills/review-page/decided.test.mjs skills/review-page/decided.page.test.mjs skills/review-page/decided.fuzz.test.mjs
result: pass
commit: 23bd139618ca925023db4a46ff036e871edb7e29
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Matters
shared: one run for Parse, Old, Matters, List, Copy, Save
```
TAP version 13
# Subtest: random files with decisions
    # Subtest: should give a document that is the same shape as itself when the text is random
    ok 1 - should give a document that is the same shape as itself when the text is random
      ---
      duration_ms: 32.017429
      type: 'test'
      ...
    # Subtest: should finish in time when one line of a decision is very long
    ok 2 - should finish in time when one line of a decision is very long
      ---
      duration_ms: 34.416877
      type: 'test'
      ...
    1..2
ok 1 - random files with decisions
  ---
  duration_ms: 67.404747
  type: 'suite'
  ...
# Subtest: random lines with decisions
    # Subtest: should never give an id or a letter that is not in the file when the line is random
    ok 1 - should never give an id or a letter that is not in the file when the line is random
      ---
      duration_ms: 9.01991
      type: 'test'
      ...
    # Subtest: should read back every answer and decision when the page copies them
    ok 2 - should read back every answer and decision when the page copies them
      ---
      duration_ms: 12.892672
      type: 'test'
      ...
    1..2
ok 2 - random lines with decisions
  ---
  duration_ms: 22.113102
  type: 'suite'
  ...
# Subtest: random decided files
    # Subtest: should read back every saved decision when the notes and the file are random
    ok 1 - should read back every saved decision when the notes and the file are random
      ---
      duration_ms: 52.245998
      type: 'test'
      ...
    1..1
ok 3 - random decided files
  ---
  duration_ms: 52.454813
  type: 'suite'
  ...
# Subtest: the list of decisions on the page
    # Subtest: should show the title, the choice and the reason in a closed row below the questions when a decision is there
    ok 1 - should show the title, the choice and the reason in a closed row below the questions when a decision is there
      ---
      duration_ms: 6.210255
      type: 'test'
      ...
    # Subtest: should show every option with its details, pros and cons when the row is open
    ok 2 - should show every option with its details, pros and cons when the row is open
      ---
      duration_ms: 0.478058
      type: 'test'
      ...
    # Subtest: should show the choice of the user when the decision was changed before
    ok 3 - should show the choice of the user when the decision was changed before
      ---
      duration_ms: 1.432634
      type: 'test'
      ...
    # Subtest: should show that the user answered in words when the change has no letter
    ok 4 - should show that the user answered in words when the change has no letter
      ---
      duration_ms: 0.346881
      type: 'test'
      ...
    # Subtest: should show no change when the user only confirmed the choice
    ok 5 - should show no change when the user only confirmed the choice
      ---
      duration_ms: 0.555499
      type: 'test'
      ...
    # Subtest: should show no list when there is no decision
    ok 6 - should show no list when there is no decision
      ---
      duration_ms: 0.380844
      type: 'test'
      ...
    # Subtest: should keep the answer bar when no question is open but a decision can change
    ok 7 - should keep the answer bar when no question is open but a decision can change
      ---
      duration_ms: 0.607458
      type: 'test'
      ...
    # Subtest: should use the Thai words when the page is in Thai
    ok 8 - should use the Thai words when the page is in Thai
      ---
      duration_ms: 0.946217
      type: 'test'
      ...
    1..8
ok 4 - the list of decisions on the page
  ---
  duration_ms: 11.844727
  type: 'suite'
  ...
# Subtest: the reason to ask on the page
    # Subtest: should show the reason next to the title when an open question has one
    ok 1 - should show the reason next to the title when an open question has one
      ---
      duration_ms: 0.886575
      type: 'test'
      ...
    # Subtest: should show no reason when the question has none

... [cut: the output was 15606 chars; the first and last 4000 are kept] ...
 - should stay a note when it starts with the letter of an option
      ---
      duration_ms: 7.934027
      type: 'test'
      ...
    # Subtest: should be saved with no mark when it cannot be read as an option
    ok 2 - should be saved with no mark when it cannot be read as an option
      ---
      duration_ms: 0.799083
      type: 'test'
      ...
    # Subtest: should be refused when there are no words
    ok 3 - should be refused when there are no words
      ---
      duration_ms: 0.176239
      type: 'test'
      ...
    1..3
ok 12 - a note with no option picked
  ---
  duration_ms: 9.062208
  type: 'suite'
  ...
# Subtest: saving a decision
    # Subtest: should save the decision in its own file next to the answers when the line changes one
    ok 1 - should save the decision in its own file next to the answers when the line changes one
      ---
      duration_ms: 4.284663
      type: 'test'
      ...
    # Subtest: should keep the older choice as was when the user changes it again
    ok 2 - should keep the older choice as was when the user changes it again
      ---
      duration_ms: 1.438445
      type: 'test'
      ...
    # Subtest: should name the decided file after the answers file when the answers file has another name
    ok 3 - should name the decided file after the answers file when the answers file has another name
      ---
      duration_ms: 5.402026
      type: 'test'
      ...
    # Subtest: should leave each kind of block alone when a note looks like one of the other kind
    ok 4 - should leave each kind of block alone when a note looks like one of the other kind
      ---
      duration_ms: 0.406286
      type: 'test'
      ...
    # Subtest: should write no file when one decision in the line is not in the file
    ok 5 - should write no file when one decision in the line is not in the file
      ---
      duration_ms: 0.435671
      type: 'test'
      ...
    # Subtest: should change neither file when the decided file cannot be written
    ok 6 - should change neither file when the decided file cannot be written
      ---
      duration_ms: 4.868449
      type: 'test'
      ...
    # Subtest: should ask to confirm when the words after a decision are not clear
    ok 7 - should ask to confirm when the words after a decision are not clear
      ---
      duration_ms: 1.490999
      type: 'test'
      ...
    1..7
ok 13 - saving a decision
  ---
  duration_ms: 18.679729
  type: 'suite'
  ...
# Subtest: the translated copy of a decision
    # Subtest: should pass when the copy has the same decisions, letters and choices
    ok 1 - should pass when the copy has the same decisions, letters and choices
      ---
      duration_ms: 6.973134
      type: 'test'
      ...
    # Subtest: should name the difference when the copy leaves out or changes a part
    ok 2 - should name the difference when the copy leaves out or changes a part
      ---
      duration_ms: 3.02854
      type: 'test'
      ...
    1..2
ok 14 - the translated copy of a decision
  ---
  duration_ms: 10.131236
  type: 'suite'
  ...
# Subtest: check command with decisions
    # Subtest: should save the decision when the line comes from stdin
    ok 1 - should save the decision when the line comes from stdin
      ---
      duration_ms: 1.520639
      type: 'test'
      ...
    # Subtest: should count the decisions when the file has some
    ok 2 - should count the decisions when the file has some
      ---
      duration_ms: 0.658785
      type: 'test'
      ...
    # Subtest: should stop with twice-used ids when an answer is saved for a file with two equal decisions
    ok 3 - should stop with twice-used ids when an answer is saved for a file with two equal decisions
      ---
      duration_ms: 0.546196
      type: 'test'
      ...
    1..3
ok 15 - check command with decisions
  ---
  duration_ms: 2.873129
  type: 'suite'
  ...
1..15
# tests 58
# suites 15
# pass 58
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 447.922811
```

## List
<!-- verify: written by verify.mjs; sha256:07944d3d490c5f31 -->
env: cloud (local shell)
run: node --test skills/review-page/decided.test.mjs skills/review-page/decided.page.test.mjs skills/review-page/decided.fuzz.test.mjs
result: pass
commit: 23bd139618ca925023db4a46ff036e871edb7e29
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with List
shared: one run for Parse, Old, Matters, List, Copy, Save
```
TAP version 13
# Subtest: random files with decisions
    # Subtest: should give a document that is the same shape as itself when the text is random
    ok 1 - should give a document that is the same shape as itself when the text is random
      ---
      duration_ms: 32.017429
      type: 'test'
      ...
    # Subtest: should finish in time when one line of a decision is very long
    ok 2 - should finish in time when one line of a decision is very long
      ---
      duration_ms: 34.416877
      type: 'test'
      ...
    1..2
ok 1 - random files with decisions
  ---
  duration_ms: 67.404747
  type: 'suite'
  ...
# Subtest: random lines with decisions
    # Subtest: should never give an id or a letter that is not in the file when the line is random
    ok 1 - should never give an id or a letter that is not in the file when the line is random
      ---
      duration_ms: 9.01991
      type: 'test'
      ...
    # Subtest: should read back every answer and decision when the page copies them
    ok 2 - should read back every answer and decision when the page copies them
      ---
      duration_ms: 12.892672
      type: 'test'
      ...
    1..2
ok 2 - random lines with decisions
  ---
  duration_ms: 22.113102
  type: 'suite'
  ...
# Subtest: random decided files
    # Subtest: should read back every saved decision when the notes and the file are random
    ok 1 - should read back every saved decision when the notes and the file are random
      ---
      duration_ms: 52.245998
      type: 'test'
      ...
    1..1
ok 3 - random decided files
  ---
  duration_ms: 52.454813
  type: 'suite'
  ...
# Subtest: the list of decisions on the page
    # Subtest: should show the title, the choice and the reason in a closed row below the questions when a decision is there
    ok 1 - should show the title, the choice and the reason in a closed row below the questions when a decision is there
      ---
      duration_ms: 6.210255
      type: 'test'
      ...
    # Subtest: should show every option with its details, pros and cons when the row is open
    ok 2 - should show every option with its details, pros and cons when the row is open
      ---
      duration_ms: 0.478058
      type: 'test'
      ...
    # Subtest: should show the choice of the user when the decision was changed before
    ok 3 - should show the choice of the user when the decision was changed before
      ---
      duration_ms: 1.432634
      type: 'test'
      ...
    # Subtest: should show that the user answered in words when the change has no letter
    ok 4 - should show that the user answered in words when the change has no letter
      ---
      duration_ms: 0.346881
      type: 'test'
      ...
    # Subtest: should show no change when the user only confirmed the choice
    ok 5 - should show no change when the user only confirmed the choice
      ---
      duration_ms: 0.555499
      type: 'test'
      ...
    # Subtest: should show no list when there is no decision
    ok 6 - should show no list when there is no decision
      ---
      duration_ms: 0.380844
      type: 'test'
      ...
    # Subtest: should keep the answer bar when no question is open but a decision can change
    ok 7 - should keep the answer bar when no question is open but a decision can change
      ---
      duration_ms: 0.607458
      type: 'test'
      ...
    # Subtest: should use the Thai words when the page is in Thai
    ok 8 - should use the Thai words when the page is in Thai
      ---
      duration_ms: 0.946217
      type: 'test'
      ...
    1..8
ok 4 - the list of decisions on the page
  ---
  duration_ms: 11.844727
  type: 'suite'
  ...
# Subtest: the reason to ask on the page
    # Subtest: should show the reason next to the title when an open question has one
    ok 1 - should show the reason next to the title when an open question has one
      ---
      duration_ms: 0.886575
      type: 'test'
      ...
    # Subtest: should show no reason when the question has none

... [cut: the output was 15606 chars; the first and last 4000 are kept] ...
 - should stay a note when it starts with the letter of an option
      ---
      duration_ms: 7.934027
      type: 'test'
      ...
    # Subtest: should be saved with no mark when it cannot be read as an option
    ok 2 - should be saved with no mark when it cannot be read as an option
      ---
      duration_ms: 0.799083
      type: 'test'
      ...
    # Subtest: should be refused when there are no words
    ok 3 - should be refused when there are no words
      ---
      duration_ms: 0.176239
      type: 'test'
      ...
    1..3
ok 12 - a note with no option picked
  ---
  duration_ms: 9.062208
  type: 'suite'
  ...
# Subtest: saving a decision
    # Subtest: should save the decision in its own file next to the answers when the line changes one
    ok 1 - should save the decision in its own file next to the answers when the line changes one
      ---
      duration_ms: 4.284663
      type: 'test'
      ...
    # Subtest: should keep the older choice as was when the user changes it again
    ok 2 - should keep the older choice as was when the user changes it again
      ---
      duration_ms: 1.438445
      type: 'test'
      ...
    # Subtest: should name the decided file after the answers file when the answers file has another name
    ok 3 - should name the decided file after the answers file when the answers file has another name
      ---
      duration_ms: 5.402026
      type: 'test'
      ...
    # Subtest: should leave each kind of block alone when a note looks like one of the other kind
    ok 4 - should leave each kind of block alone when a note looks like one of the other kind
      ---
      duration_ms: 0.406286
      type: 'test'
      ...
    # Subtest: should write no file when one decision in the line is not in the file
    ok 5 - should write no file when one decision in the line is not in the file
      ---
      duration_ms: 0.435671
      type: 'test'
      ...
    # Subtest: should change neither file when the decided file cannot be written
    ok 6 - should change neither file when the decided file cannot be written
      ---
      duration_ms: 4.868449
      type: 'test'
      ...
    # Subtest: should ask to confirm when the words after a decision are not clear
    ok 7 - should ask to confirm when the words after a decision are not clear
      ---
      duration_ms: 1.490999
      type: 'test'
      ...
    1..7
ok 13 - saving a decision
  ---
  duration_ms: 18.679729
  type: 'suite'
  ...
# Subtest: the translated copy of a decision
    # Subtest: should pass when the copy has the same decisions, letters and choices
    ok 1 - should pass when the copy has the same decisions, letters and choices
      ---
      duration_ms: 6.973134
      type: 'test'
      ...
    # Subtest: should name the difference when the copy leaves out or changes a part
    ok 2 - should name the difference when the copy leaves out or changes a part
      ---
      duration_ms: 3.02854
      type: 'test'
      ...
    1..2
ok 14 - the translated copy of a decision
  ---
  duration_ms: 10.131236
  type: 'suite'
  ...
# Subtest: check command with decisions
    # Subtest: should save the decision when the line comes from stdin
    ok 1 - should save the decision when the line comes from stdin
      ---
      duration_ms: 1.520639
      type: 'test'
      ...
    # Subtest: should count the decisions when the file has some
    ok 2 - should count the decisions when the file has some
      ---
      duration_ms: 0.658785
      type: 'test'
      ...
    # Subtest: should stop with twice-used ids when an answer is saved for a file with two equal decisions
    ok 3 - should stop with twice-used ids when an answer is saved for a file with two equal decisions
      ---
      duration_ms: 0.546196
      type: 'test'
      ...
    1..3
ok 15 - check command with decisions
  ---
  duration_ms: 2.873129
  type: 'suite'
  ...
1..15
# tests 58
# suites 15
# pass 58
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 447.922811
```

## Copy
<!-- verify: written by verify.mjs; sha256:9a5afb676d739096 -->
env: cloud (local shell)
run: node --test skills/review-page/decided.test.mjs skills/review-page/decided.page.test.mjs skills/review-page/decided.fuzz.test.mjs
result: pass
commit: 23bd139618ca925023db4a46ff036e871edb7e29
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Copy
shared: one run for Parse, Old, Matters, List, Copy, Save
```
TAP version 13
# Subtest: random files with decisions
    # Subtest: should give a document that is the same shape as itself when the text is random
    ok 1 - should give a document that is the same shape as itself when the text is random
      ---
      duration_ms: 32.017429
      type: 'test'
      ...
    # Subtest: should finish in time when one line of a decision is very long
    ok 2 - should finish in time when one line of a decision is very long
      ---
      duration_ms: 34.416877
      type: 'test'
      ...
    1..2
ok 1 - random files with decisions
  ---
  duration_ms: 67.404747
  type: 'suite'
  ...
# Subtest: random lines with decisions
    # Subtest: should never give an id or a letter that is not in the file when the line is random
    ok 1 - should never give an id or a letter that is not in the file when the line is random
      ---
      duration_ms: 9.01991
      type: 'test'
      ...
    # Subtest: should read back every answer and decision when the page copies them
    ok 2 - should read back every answer and decision when the page copies them
      ---
      duration_ms: 12.892672
      type: 'test'
      ...
    1..2
ok 2 - random lines with decisions
  ---
  duration_ms: 22.113102
  type: 'suite'
  ...
# Subtest: random decided files
    # Subtest: should read back every saved decision when the notes and the file are random
    ok 1 - should read back every saved decision when the notes and the file are random
      ---
      duration_ms: 52.245998
      type: 'test'
      ...
    1..1
ok 3 - random decided files
  ---
  duration_ms: 52.454813
  type: 'suite'
  ...
# Subtest: the list of decisions on the page
    # Subtest: should show the title, the choice and the reason in a closed row below the questions when a decision is there
    ok 1 - should show the title, the choice and the reason in a closed row below the questions when a decision is there
      ---
      duration_ms: 6.210255
      type: 'test'
      ...
    # Subtest: should show every option with its details, pros and cons when the row is open
    ok 2 - should show every option with its details, pros and cons when the row is open
      ---
      duration_ms: 0.478058
      type: 'test'
      ...
    # Subtest: should show the choice of the user when the decision was changed before
    ok 3 - should show the choice of the user when the decision was changed before
      ---
      duration_ms: 1.432634
      type: 'test'
      ...
    # Subtest: should show that the user answered in words when the change has no letter
    ok 4 - should show that the user answered in words when the change has no letter
      ---
      duration_ms: 0.346881
      type: 'test'
      ...
    # Subtest: should show no change when the user only confirmed the choice
    ok 5 - should show no change when the user only confirmed the choice
      ---
      duration_ms: 0.555499
      type: 'test'
      ...
    # Subtest: should show no list when there is no decision
    ok 6 - should show no list when there is no decision
      ---
      duration_ms: 0.380844
      type: 'test'
      ...
    # Subtest: should keep the answer bar when no question is open but a decision can change
    ok 7 - should keep the answer bar when no question is open but a decision can change
      ---
      duration_ms: 0.607458
      type: 'test'
      ...
    # Subtest: should use the Thai words when the page is in Thai
    ok 8 - should use the Thai words when the page is in Thai
      ---
      duration_ms: 0.946217
      type: 'test'
      ...
    1..8
ok 4 - the list of decisions on the page
  ---
  duration_ms: 11.844727
  type: 'suite'
  ...
# Subtest: the reason to ask on the page
    # Subtest: should show the reason next to the title when an open question has one
    ok 1 - should show the reason next to the title when an open question has one
      ---
      duration_ms: 0.886575
      type: 'test'
      ...
    # Subtest: should show no reason when the question has none

... [cut: the output was 15606 chars; the first and last 4000 are kept] ...
 - should stay a note when it starts with the letter of an option
      ---
      duration_ms: 7.934027
      type: 'test'
      ...
    # Subtest: should be saved with no mark when it cannot be read as an option
    ok 2 - should be saved with no mark when it cannot be read as an option
      ---
      duration_ms: 0.799083
      type: 'test'
      ...
    # Subtest: should be refused when there are no words
    ok 3 - should be refused when there are no words
      ---
      duration_ms: 0.176239
      type: 'test'
      ...
    1..3
ok 12 - a note with no option picked
  ---
  duration_ms: 9.062208
  type: 'suite'
  ...
# Subtest: saving a decision
    # Subtest: should save the decision in its own file next to the answers when the line changes one
    ok 1 - should save the decision in its own file next to the answers when the line changes one
      ---
      duration_ms: 4.284663
      type: 'test'
      ...
    # Subtest: should keep the older choice as was when the user changes it again
    ok 2 - should keep the older choice as was when the user changes it again
      ---
      duration_ms: 1.438445
      type: 'test'
      ...
    # Subtest: should name the decided file after the answers file when the answers file has another name
    ok 3 - should name the decided file after the answers file when the answers file has another name
      ---
      duration_ms: 5.402026
      type: 'test'
      ...
    # Subtest: should leave each kind of block alone when a note looks like one of the other kind
    ok 4 - should leave each kind of block alone when a note looks like one of the other kind
      ---
      duration_ms: 0.406286
      type: 'test'
      ...
    # Subtest: should write no file when one decision in the line is not in the file
    ok 5 - should write no file when one decision in the line is not in the file
      ---
      duration_ms: 0.435671
      type: 'test'
      ...
    # Subtest: should change neither file when the decided file cannot be written
    ok 6 - should change neither file when the decided file cannot be written
      ---
      duration_ms: 4.868449
      type: 'test'
      ...
    # Subtest: should ask to confirm when the words after a decision are not clear
    ok 7 - should ask to confirm when the words after a decision are not clear
      ---
      duration_ms: 1.490999
      type: 'test'
      ...
    1..7
ok 13 - saving a decision
  ---
  duration_ms: 18.679729
  type: 'suite'
  ...
# Subtest: the translated copy of a decision
    # Subtest: should pass when the copy has the same decisions, letters and choices
    ok 1 - should pass when the copy has the same decisions, letters and choices
      ---
      duration_ms: 6.973134
      type: 'test'
      ...
    # Subtest: should name the difference when the copy leaves out or changes a part
    ok 2 - should name the difference when the copy leaves out or changes a part
      ---
      duration_ms: 3.02854
      type: 'test'
      ...
    1..2
ok 14 - the translated copy of a decision
  ---
  duration_ms: 10.131236
  type: 'suite'
  ...
# Subtest: check command with decisions
    # Subtest: should save the decision when the line comes from stdin
    ok 1 - should save the decision when the line comes from stdin
      ---
      duration_ms: 1.520639
      type: 'test'
      ...
    # Subtest: should count the decisions when the file has some
    ok 2 - should count the decisions when the file has some
      ---
      duration_ms: 0.658785
      type: 'test'
      ...
    # Subtest: should stop with twice-used ids when an answer is saved for a file with two equal decisions
    ok 3 - should stop with twice-used ids when an answer is saved for a file with two equal decisions
      ---
      duration_ms: 0.546196
      type: 'test'
      ...
    1..3
ok 15 - check command with decisions
  ---
  duration_ms: 2.873129
  type: 'suite'
  ...
1..15
# tests 58
# suites 15
# pass 58
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 447.922811
```

## Save
<!-- verify: written by verify.mjs; sha256:87399053239acbbd -->
env: cloud (local shell)
run: node --test skills/review-page/decided.test.mjs skills/review-page/decided.page.test.mjs skills/review-page/decided.fuzz.test.mjs
result: pass
commit: 23bd139618ca925023db4a46ff036e871edb7e29
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Save
shared: one run for Parse, Old, Matters, List, Copy, Save
```
TAP version 13
# Subtest: random files with decisions
    # Subtest: should give a document that is the same shape as itself when the text is random
    ok 1 - should give a document that is the same shape as itself when the text is random
      ---
      duration_ms: 32.017429
      type: 'test'
      ...
    # Subtest: should finish in time when one line of a decision is very long
    ok 2 - should finish in time when one line of a decision is very long
      ---
      duration_ms: 34.416877
      type: 'test'
      ...
    1..2
ok 1 - random files with decisions
  ---
  duration_ms: 67.404747
  type: 'suite'
  ...
# Subtest: random lines with decisions
    # Subtest: should never give an id or a letter that is not in the file when the line is random
    ok 1 - should never give an id or a letter that is not in the file when the line is random
      ---
      duration_ms: 9.01991
      type: 'test'
      ...
    # Subtest: should read back every answer and decision when the page copies them
    ok 2 - should read back every answer and decision when the page copies them
      ---
      duration_ms: 12.892672
      type: 'test'
      ...
    1..2
ok 2 - random lines with decisions
  ---
  duration_ms: 22.113102
  type: 'suite'
  ...
# Subtest: random decided files
    # Subtest: should read back every saved decision when the notes and the file are random
    ok 1 - should read back every saved decision when the notes and the file are random
      ---
      duration_ms: 52.245998
      type: 'test'
      ...
    1..1
ok 3 - random decided files
  ---
  duration_ms: 52.454813
  type: 'suite'
  ...
# Subtest: the list of decisions on the page
    # Subtest: should show the title, the choice and the reason in a closed row below the questions when a decision is there
    ok 1 - should show the title, the choice and the reason in a closed row below the questions when a decision is there
      ---
      duration_ms: 6.210255
      type: 'test'
      ...
    # Subtest: should show every option with its details, pros and cons when the row is open
    ok 2 - should show every option with its details, pros and cons when the row is open
      ---
      duration_ms: 0.478058
      type: 'test'
      ...
    # Subtest: should show the choice of the user when the decision was changed before
    ok 3 - should show the choice of the user when the decision was changed before
      ---
      duration_ms: 1.432634
      type: 'test'
      ...
    # Subtest: should show that the user answered in words when the change has no letter
    ok 4 - should show that the user answered in words when the change has no letter
      ---
      duration_ms: 0.346881
      type: 'test'
      ...
    # Subtest: should show no change when the user only confirmed the choice
    ok 5 - should show no change when the user only confirmed the choice
      ---
      duration_ms: 0.555499
      type: 'test'
      ...
    # Subtest: should show no list when there is no decision
    ok 6 - should show no list when there is no decision
      ---
      duration_ms: 0.380844
      type: 'test'
      ...
    # Subtest: should keep the answer bar when no question is open but a decision can change
    ok 7 - should keep the answer bar when no question is open but a decision can change
      ---
      duration_ms: 0.607458
      type: 'test'
      ...
    # Subtest: should use the Thai words when the page is in Thai
    ok 8 - should use the Thai words when the page is in Thai
      ---
      duration_ms: 0.946217
      type: 'test'
      ...
    1..8
ok 4 - the list of decisions on the page
  ---
  duration_ms: 11.844727
  type: 'suite'
  ...
# Subtest: the reason to ask on the page
    # Subtest: should show the reason next to the title when an open question has one
    ok 1 - should show the reason next to the title when an open question has one
      ---
      duration_ms: 0.886575
      type: 'test'
      ...
    # Subtest: should show no reason when the question has none

... [cut: the output was 15606 chars; the first and last 4000 are kept] ...
 - should stay a note when it starts with the letter of an option
      ---
      duration_ms: 7.934027
      type: 'test'
      ...
    # Subtest: should be saved with no mark when it cannot be read as an option
    ok 2 - should be saved with no mark when it cannot be read as an option
      ---
      duration_ms: 0.799083
      type: 'test'
      ...
    # Subtest: should be refused when there are no words
    ok 3 - should be refused when there are no words
      ---
      duration_ms: 0.176239
      type: 'test'
      ...
    1..3
ok 12 - a note with no option picked
  ---
  duration_ms: 9.062208
  type: 'suite'
  ...
# Subtest: saving a decision
    # Subtest: should save the decision in its own file next to the answers when the line changes one
    ok 1 - should save the decision in its own file next to the answers when the line changes one
      ---
      duration_ms: 4.284663
      type: 'test'
      ...
    # Subtest: should keep the older choice as was when the user changes it again
    ok 2 - should keep the older choice as was when the user changes it again
      ---
      duration_ms: 1.438445
      type: 'test'
      ...
    # Subtest: should name the decided file after the answers file when the answers file has another name
    ok 3 - should name the decided file after the answers file when the answers file has another name
      ---
      duration_ms: 5.402026
      type: 'test'
      ...
    # Subtest: should leave each kind of block alone when a note looks like one of the other kind
    ok 4 - should leave each kind of block alone when a note looks like one of the other kind
      ---
      duration_ms: 0.406286
      type: 'test'
      ...
    # Subtest: should write no file when one decision in the line is not in the file
    ok 5 - should write no file when one decision in the line is not in the file
      ---
      duration_ms: 0.435671
      type: 'test'
      ...
    # Subtest: should change neither file when the decided file cannot be written
    ok 6 - should change neither file when the decided file cannot be written
      ---
      duration_ms: 4.868449
      type: 'test'
      ...
    # Subtest: should ask to confirm when the words after a decision are not clear
    ok 7 - should ask to confirm when the words after a decision are not clear
      ---
      duration_ms: 1.490999
      type: 'test'
      ...
    1..7
ok 13 - saving a decision
  ---
  duration_ms: 18.679729
  type: 'suite'
  ...
# Subtest: the translated copy of a decision
    # Subtest: should pass when the copy has the same decisions, letters and choices
    ok 1 - should pass when the copy has the same decisions, letters and choices
      ---
      duration_ms: 6.973134
      type: 'test'
      ...
    # Subtest: should name the difference when the copy leaves out or changes a part
    ok 2 - should name the difference when the copy leaves out or changes a part
      ---
      duration_ms: 3.02854
      type: 'test'
      ...
    1..2
ok 14 - the translated copy of a decision
  ---
  duration_ms: 10.131236
  type: 'suite'
  ...
# Subtest: check command with decisions
    # Subtest: should save the decision when the line comes from stdin
    ok 1 - should save the decision when the line comes from stdin
      ---
      duration_ms: 1.520639
      type: 'test'
      ...
    # Subtest: should count the decisions when the file has some
    ok 2 - should count the decisions when the file has some
      ---
      duration_ms: 0.658785
      type: 'test'
      ...
    # Subtest: should stop with twice-used ids when an answer is saved for a file with two equal decisions
    ok 3 - should stop with twice-used ids when an answer is saved for a file with two equal decisions
      ---
      duration_ms: 0.546196
      type: 'test'
      ...
    1..3
ok 15 - check command with decisions
  ---
  duration_ms: 2.873129
  type: 'suite'
  ...
1..15
# tests 58
# suites 15
# pass 58
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 447.922811
```

## Follow
<!-- verify: written by verify.mjs; sha256:60e47b9103c2ca6f -->
env: cloud (local shell)
run: node --test skills/definition-of-done/decided.test.mjs skills/definition-of-done/decided.e2e.test.mjs skills/definition-of-done/docs.test.mjs
result: pass
commit: 23bd139618ca925023db4a46ff036e871edb7e29
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Follow
shared: one run for Follow, Record, Plan, Grill
```
TAP version 13
# Subtest: questions with decisions
    # Subtest: should write the page with the reason and the list when each open question says why it is asked
    ok 1 - should write the page with the reason and the list when each open question says why it is asked
      ---
      duration_ms: 169.635459
      type: 'test'
      ...
    # Subtest: should write no page when an open question does not say why it is asked
    ok 2 - should write no page when an open question does not say why it is asked
      ---
      duration_ms: 46.251246
      type: 'test'
      ...
    # Subtest: should need no reason when the question is answered or the question check is off
    ok 3 - should need no reason when the question is answered or the question check is off
      ---
      duration_ms: 47.823709
      type: 'test'
      ...
    # Subtest: should ask as before when the flag is false
    ok 4 - should ask as before when the flag is false
      ---
      duration_ms: 43.943519
      type: 'test'
      ...
    # Subtest: should refuse a decision with the fix when the flag is false
    ok 5 - should refuse a decision with the fix when the flag is false
      ---
      duration_ms: 43.730987
      type: 'test'
      ...
    # Subtest: should stop every command with exit 2 when the flag has another value
    ok 6 - should stop every command with exit 2 when the flag has another value
      ---
      duration_ms: 105.213535
      type: 'test'
      ...
    # Subtest: should name the install line when the review-page skill does not know decisions
    ok 7 - should name the install line when the review-page skill does not know decisions
      ---
      duration_ms: 46.221032
      type: 'test'
      ...
    # Subtest: should name the missing part when a decision is not complete
    ok 8 - should name the missing part when a decision is not complete
      ---
      duration_ms: 40.291222
      type: 'test'
      ...
    1..8
ok 1 - questions with decisions
  ---
  duration_ms: 544.706324
  type: 'suite'
  ...
# Subtest: a decision from the page to the approved plan
    # Subtest: should list the decision on the plan page when the user approves the plan
    ok 1 - should list the decision on the plan page when the user approves the plan
      ---
      duration_ms: 106.702057
      type: 'test'
      ...
    # Subtest: should stop the DoD, the ADR and the old plan code until they follow when the user changes the decision
    ok 2 - should stop the DoD, the ADR and the old plan code until they follow when the user changes the decision
      ---
      duration_ms: 177.951378
      type: 'test'
      ...
    # Subtest: should refuse check and adr when a decision that the user changed is gone from the questions
    ok 3 - should refuse check and adr when a decision that the user changed is gone from the questions
      ---
      duration_ms: 99.873026
      type: 'test'
      ...
    1..3
ok 2 - a decision from the page to the approved plan
  ---
  duration_ms: 384.837369
  type: 'suite'
  ...
# Subtest: decisions of a run
    # Subtest: should give the choice in force when the user changed nothing
    ok 1 - should give the choice in force when the user changed nothing
      ---
      duration_ms: 2.233976
      type: 'test'
      ...
    # Subtest: should give the choice of the user when the decision was changed
    ok 2 - should give the choice of the user when the decision was changed
      ---
      duration_ms: 0.577452
      type: 'test'
      ...
    # Subtest: should give only the words of the user when they pick no option
    ok 3 - should give only the words of the user when they pick no option
      ---
      duration_ms: 0.483236
      type: 'test'
      ...
    # Subtest: should count as no change when the user picks the same choice again
    ok 4 - should count as no change when the user picks the same choice again
      ---
      duration_ms: 1.288036
      type: 'test'
      ...
    # Subtest: should keep the questions as they we
... [cut: the output was 15653 chars; the first and last 4000 are kept] ...
 decisions in the plan
    # Subtest: should list every decision with its choice and reason when there are some
    ok 1 - should list every decision with its choice and reason when there are some
      ---
      duration_ms: 3.618441
      type: 'test'
      ...
    # Subtest: should show the change and give another code when the user changes a decision
    ok 2 - should show the change and give another code when the user changes a decision
      ---
      duration_ms: 0.658834
      type: 'test'
      ...
    # Subtest: should keep the text as before when there is no decision
    ok 3 - should keep the text as before when there is no decision
      ---
      duration_ms: 0.24708
      type: 'test'
      ...
    # Subtest: should give another code when a decision is added, dropped or gets another reason
    ok 4 - should give another code when a decision is added, dropped or gets another reason
      ---
      duration_ms: 0.473269
      type: 'test'
      ...
    1..4
ok 8 - decisions in the plan
  ---
  duration_ms: 5.166153
  type: 'suite'
  ...
# Subtest: should keep the name and a quoted description when SKILL.md changes
ok 9 - should keep the name and a quoted description when SKILL.md changes
  ---
  duration_ms: 11.485169
  type: 'test'
  ...
# Subtest: should name only dod.mjs subcommands that exist when SKILL.md shows a command
ok 10 - should name only dod.mjs subcommands that exist when SKILL.md shows a command
  ---
  duration_ms: 0.425921
  type: 'test'
  ...
# Subtest: should link files that exist when SKILL.md links a relative path
ok 11 - should link files that exist when SKILL.md links a relative path
  ---
  duration_ms: 0.368734
  type: 'test'
  ...
# Subtest: should list the skill and its guardrail when the repo docs describe them
ok 12 - should list the skill and its guardrail when the repo docs describe them
  ---
  duration_ms: 0.268326
  type: 'test'
  ...
# Subtest: should have an eval for each behavior the user cares most about when the evals change
ok 13 - should have an eval for each behavior the user cares most about when the evals change
  ---
  duration_ms: 0.205208
  type: 'test'
  ...
# Subtest: should explain the ADR path when SKILL.md describes the grill and the hand-off
ok 14 - should explain the ADR path when SKILL.md describes the grill and the hand-off
  ---
  duration_ms: 0.183915
  type: 'test'
  ...
# Subtest: should tell the agent to use open --resume after an expiry when SKILL.md describes the session
ok 15 - should tell the agent to use open --resume after an expiry when SKILL.md describes the session
  ---
  duration_ms: 0.173451
  type: 'test'
  ...
# Subtest: should forbid copying the old run by hand when SKILL.md explains open --resume
ok 16 - should forbid copying the old run by hand when SKILL.md explains open --resume
  ---
  duration_ms: 0.129294
  type: 'test'
  ...
# Subtest: should list DOD_RESUME_ENABLED with its default when the README flags table and the dod.mjs header describe the flags
ok 17 - should list DOD_RESUME_ENABLED with its default when the README flags table and the dod.mjs header describe the flags
  ---
  duration_ms: 2.826756
  type: 'test'
  ...
# Subtest: should tell the agent what to ask and what to decide itself when SKILL.md describes the grill
ok 18 - should tell the agent what to ask and what to decide itself when SKILL.md describes the grill
  ---
  duration_ms: 0.595074
  type: 'test'
  ...
# Subtest: should give DOD_DECIDED_LIST_ENABLED its default when the README flags table lists it
ok 19 - should give DOD_DECIDED_LIST_ENABLED its default when the README flags table lists it
  ---
  duration_ms: 0.362045
  type: 'test'
  ...
# Subtest: should point the rule at the list when ask-dont-assume says what to ask
ok 20 - should point the rule at the list when ask-dont-assume says what to ask
  ---
  duration_ms: 0.193831
  type: 'test'
  ...
1..20
# tests 61
# suites 8
# pass 61
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1184.309081
```

## Record
<!-- verify: written by verify.mjs; sha256:2d6f4b98fe03472b -->
env: cloud (local shell)
run: node --test skills/definition-of-done/decided.test.mjs skills/definition-of-done/decided.e2e.test.mjs skills/definition-of-done/docs.test.mjs
result: pass
commit: 23bd139618ca925023db4a46ff036e871edb7e29
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Record
shared: one run for Follow, Record, Plan, Grill
```
TAP version 13
# Subtest: questions with decisions
    # Subtest: should write the page with the reason and the list when each open question says why it is asked
    ok 1 - should write the page with the reason and the list when each open question says why it is asked
      ---
      duration_ms: 169.635459
      type: 'test'
      ...
    # Subtest: should write no page when an open question does not say why it is asked
    ok 2 - should write no page when an open question does not say why it is asked
      ---
      duration_ms: 46.251246
      type: 'test'
      ...
    # Subtest: should need no reason when the question is answered or the question check is off
    ok 3 - should need no reason when the question is answered or the question check is off
      ---
      duration_ms: 47.823709
      type: 'test'
      ...
    # Subtest: should ask as before when the flag is false
    ok 4 - should ask as before when the flag is false
      ---
      duration_ms: 43.943519
      type: 'test'
      ...
    # Subtest: should refuse a decision with the fix when the flag is false
    ok 5 - should refuse a decision with the fix when the flag is false
      ---
      duration_ms: 43.730987
      type: 'test'
      ...
    # Subtest: should stop every command with exit 2 when the flag has another value
    ok 6 - should stop every command with exit 2 when the flag has another value
      ---
      duration_ms: 105.213535
      type: 'test'
      ...
    # Subtest: should name the install line when the review-page skill does not know decisions
    ok 7 - should name the install line when the review-page skill does not know decisions
      ---
      duration_ms: 46.221032
      type: 'test'
      ...
    # Subtest: should name the missing part when a decision is not complete
    ok 8 - should name the missing part when a decision is not complete
      ---
      duration_ms: 40.291222
      type: 'test'
      ...
    1..8
ok 1 - questions with decisions
  ---
  duration_ms: 544.706324
  type: 'suite'
  ...
# Subtest: a decision from the page to the approved plan
    # Subtest: should list the decision on the plan page when the user approves the plan
    ok 1 - should list the decision on the plan page when the user approves the plan
      ---
      duration_ms: 106.702057
      type: 'test'
      ...
    # Subtest: should stop the DoD, the ADR and the old plan code until they follow when the user changes the decision
    ok 2 - should stop the DoD, the ADR and the old plan code until they follow when the user changes the decision
      ---
      duration_ms: 177.951378
      type: 'test'
      ...
    # Subtest: should refuse check and adr when a decision that the user changed is gone from the questions
    ok 3 - should refuse check and adr when a decision that the user changed is gone from the questions
      ---
      duration_ms: 99.873026
      type: 'test'
      ...
    1..3
ok 2 - a decision from the page to the approved plan
  ---
  duration_ms: 384.837369
  type: 'suite'
  ...
# Subtest: decisions of a run
    # Subtest: should give the choice in force when the user changed nothing
    ok 1 - should give the choice in force when the user changed nothing
      ---
      duration_ms: 2.233976
      type: 'test'
      ...
    # Subtest: should give the choice of the user when the decision was changed
    ok 2 - should give the choice of the user when the decision was changed
      ---
      duration_ms: 0.577452
      type: 'test'
      ...
    # Subtest: should give only the words of the user when they pick no option
    ok 3 - should give only the words of the user when they pick no option
      ---
      duration_ms: 0.483236
      type: 'test'
      ...
    # Subtest: should count as no change when the user picks the same choice again
    ok 4 - should count as no change when the user picks the same choice again
      ---
      duration_ms: 1.288036
      type: 'test'
      ...
    # Subtest: should keep the questions as they we
... [cut: the output was 15653 chars; the first and last 4000 are kept] ...
 decisions in the plan
    # Subtest: should list every decision with its choice and reason when there are some
    ok 1 - should list every decision with its choice and reason when there are some
      ---
      duration_ms: 3.618441
      type: 'test'
      ...
    # Subtest: should show the change and give another code when the user changes a decision
    ok 2 - should show the change and give another code when the user changes a decision
      ---
      duration_ms: 0.658834
      type: 'test'
      ...
    # Subtest: should keep the text as before when there is no decision
    ok 3 - should keep the text as before when there is no decision
      ---
      duration_ms: 0.24708
      type: 'test'
      ...
    # Subtest: should give another code when a decision is added, dropped or gets another reason
    ok 4 - should give another code when a decision is added, dropped or gets another reason
      ---
      duration_ms: 0.473269
      type: 'test'
      ...
    1..4
ok 8 - decisions in the plan
  ---
  duration_ms: 5.166153
  type: 'suite'
  ...
# Subtest: should keep the name and a quoted description when SKILL.md changes
ok 9 - should keep the name and a quoted description when SKILL.md changes
  ---
  duration_ms: 11.485169
  type: 'test'
  ...
# Subtest: should name only dod.mjs subcommands that exist when SKILL.md shows a command
ok 10 - should name only dod.mjs subcommands that exist when SKILL.md shows a command
  ---
  duration_ms: 0.425921
  type: 'test'
  ...
# Subtest: should link files that exist when SKILL.md links a relative path
ok 11 - should link files that exist when SKILL.md links a relative path
  ---
  duration_ms: 0.368734
  type: 'test'
  ...
# Subtest: should list the skill and its guardrail when the repo docs describe them
ok 12 - should list the skill and its guardrail when the repo docs describe them
  ---
  duration_ms: 0.268326
  type: 'test'
  ...
# Subtest: should have an eval for each behavior the user cares most about when the evals change
ok 13 - should have an eval for each behavior the user cares most about when the evals change
  ---
  duration_ms: 0.205208
  type: 'test'
  ...
# Subtest: should explain the ADR path when SKILL.md describes the grill and the hand-off
ok 14 - should explain the ADR path when SKILL.md describes the grill and the hand-off
  ---
  duration_ms: 0.183915
  type: 'test'
  ...
# Subtest: should tell the agent to use open --resume after an expiry when SKILL.md describes the session
ok 15 - should tell the agent to use open --resume after an expiry when SKILL.md describes the session
  ---
  duration_ms: 0.173451
  type: 'test'
  ...
# Subtest: should forbid copying the old run by hand when SKILL.md explains open --resume
ok 16 - should forbid copying the old run by hand when SKILL.md explains open --resume
  ---
  duration_ms: 0.129294
  type: 'test'
  ...
# Subtest: should list DOD_RESUME_ENABLED with its default when the README flags table and the dod.mjs header describe the flags
ok 17 - should list DOD_RESUME_ENABLED with its default when the README flags table and the dod.mjs header describe the flags
  ---
  duration_ms: 2.826756
  type: 'test'
  ...
# Subtest: should tell the agent what to ask and what to decide itself when SKILL.md describes the grill
ok 18 - should tell the agent what to ask and what to decide itself when SKILL.md describes the grill
  ---
  duration_ms: 0.595074
  type: 'test'
  ...
# Subtest: should give DOD_DECIDED_LIST_ENABLED its default when the README flags table lists it
ok 19 - should give DOD_DECIDED_LIST_ENABLED its default when the README flags table lists it
  ---
  duration_ms: 0.362045
  type: 'test'
  ...
# Subtest: should point the rule at the list when ask-dont-assume says what to ask
ok 20 - should point the rule at the list when ask-dont-assume says what to ask
  ---
  duration_ms: 0.193831
  type: 'test'
  ...
1..20
# tests 61
# suites 8
# pass 61
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1184.309081
```

## Plan
<!-- verify: written by verify.mjs; sha256:92d1cdfb4f70d3dd -->
env: cloud (local shell)
run: node --test skills/definition-of-done/decided.test.mjs skills/definition-of-done/decided.e2e.test.mjs skills/definition-of-done/docs.test.mjs
result: pass
commit: 23bd139618ca925023db4a46ff036e871edb7e29
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Plan
shared: one run for Follow, Record, Plan, Grill
```
TAP version 13
# Subtest: questions with decisions
    # Subtest: should write the page with the reason and the list when each open question says why it is asked
    ok 1 - should write the page with the reason and the list when each open question says why it is asked
      ---
      duration_ms: 169.635459
      type: 'test'
      ...
    # Subtest: should write no page when an open question does not say why it is asked
    ok 2 - should write no page when an open question does not say why it is asked
      ---
      duration_ms: 46.251246
      type: 'test'
      ...
    # Subtest: should need no reason when the question is answered or the question check is off
    ok 3 - should need no reason when the question is answered or the question check is off
      ---
      duration_ms: 47.823709
      type: 'test'
      ...
    # Subtest: should ask as before when the flag is false
    ok 4 - should ask as before when the flag is false
      ---
      duration_ms: 43.943519
      type: 'test'
      ...
    # Subtest: should refuse a decision with the fix when the flag is false
    ok 5 - should refuse a decision with the fix when the flag is false
      ---
      duration_ms: 43.730987
      type: 'test'
      ...
    # Subtest: should stop every command with exit 2 when the flag has another value
    ok 6 - should stop every command with exit 2 when the flag has another value
      ---
      duration_ms: 105.213535
      type: 'test'
      ...
    # Subtest: should name the install line when the review-page skill does not know decisions
    ok 7 - should name the install line when the review-page skill does not know decisions
      ---
      duration_ms: 46.221032
      type: 'test'
      ...
    # Subtest: should name the missing part when a decision is not complete
    ok 8 - should name the missing part when a decision is not complete
      ---
      duration_ms: 40.291222
      type: 'test'
      ...
    1..8
ok 1 - questions with decisions
  ---
  duration_ms: 544.706324
  type: 'suite'
  ...
# Subtest: a decision from the page to the approved plan
    # Subtest: should list the decision on the plan page when the user approves the plan
    ok 1 - should list the decision on the plan page when the user approves the plan
      ---
      duration_ms: 106.702057
      type: 'test'
      ...
    # Subtest: should stop the DoD, the ADR and the old plan code until they follow when the user changes the decision
    ok 2 - should stop the DoD, the ADR and the old plan code until they follow when the user changes the decision
      ---
      duration_ms: 177.951378
      type: 'test'
      ...
    # Subtest: should refuse check and adr when a decision that the user changed is gone from the questions
    ok 3 - should refuse check and adr when a decision that the user changed is gone from the questions
      ---
      duration_ms: 99.873026
      type: 'test'
      ...
    1..3
ok 2 - a decision from the page to the approved plan
  ---
  duration_ms: 384.837369
  type: 'suite'
  ...
# Subtest: decisions of a run
    # Subtest: should give the choice in force when the user changed nothing
    ok 1 - should give the choice in force when the user changed nothing
      ---
      duration_ms: 2.233976
      type: 'test'
      ...
    # Subtest: should give the choice of the user when the decision was changed
    ok 2 - should give the choice of the user when the decision was changed
      ---
      duration_ms: 0.577452
      type: 'test'
      ...
    # Subtest: should give only the words of the user when they pick no option
    ok 3 - should give only the words of the user when they pick no option
      ---
      duration_ms: 0.483236
      type: 'test'
      ...
    # Subtest: should count as no change when the user picks the same choice again
    ok 4 - should count as no change when the user picks the same choice again
      ---
      duration_ms: 1.288036
      type: 'test'
      ...
    # Subtest: should keep the questions as they we
... [cut: the output was 15653 chars; the first and last 4000 are kept] ...
 decisions in the plan
    # Subtest: should list every decision with its choice and reason when there are some
    ok 1 - should list every decision with its choice and reason when there are some
      ---
      duration_ms: 3.618441
      type: 'test'
      ...
    # Subtest: should show the change and give another code when the user changes a decision
    ok 2 - should show the change and give another code when the user changes a decision
      ---
      duration_ms: 0.658834
      type: 'test'
      ...
    # Subtest: should keep the text as before when there is no decision
    ok 3 - should keep the text as before when there is no decision
      ---
      duration_ms: 0.24708
      type: 'test'
      ...
    # Subtest: should give another code when a decision is added, dropped or gets another reason
    ok 4 - should give another code when a decision is added, dropped or gets another reason
      ---
      duration_ms: 0.473269
      type: 'test'
      ...
    1..4
ok 8 - decisions in the plan
  ---
  duration_ms: 5.166153
  type: 'suite'
  ...
# Subtest: should keep the name and a quoted description when SKILL.md changes
ok 9 - should keep the name and a quoted description when SKILL.md changes
  ---
  duration_ms: 11.485169
  type: 'test'
  ...
# Subtest: should name only dod.mjs subcommands that exist when SKILL.md shows a command
ok 10 - should name only dod.mjs subcommands that exist when SKILL.md shows a command
  ---
  duration_ms: 0.425921
  type: 'test'
  ...
# Subtest: should link files that exist when SKILL.md links a relative path
ok 11 - should link files that exist when SKILL.md links a relative path
  ---
  duration_ms: 0.368734
  type: 'test'
  ...
# Subtest: should list the skill and its guardrail when the repo docs describe them
ok 12 - should list the skill and its guardrail when the repo docs describe them
  ---
  duration_ms: 0.268326
  type: 'test'
  ...
# Subtest: should have an eval for each behavior the user cares most about when the evals change
ok 13 - should have an eval for each behavior the user cares most about when the evals change
  ---
  duration_ms: 0.205208
  type: 'test'
  ...
# Subtest: should explain the ADR path when SKILL.md describes the grill and the hand-off
ok 14 - should explain the ADR path when SKILL.md describes the grill and the hand-off
  ---
  duration_ms: 0.183915
  type: 'test'
  ...
# Subtest: should tell the agent to use open --resume after an expiry when SKILL.md describes the session
ok 15 - should tell the agent to use open --resume after an expiry when SKILL.md describes the session
  ---
  duration_ms: 0.173451
  type: 'test'
  ...
# Subtest: should forbid copying the old run by hand when SKILL.md explains open --resume
ok 16 - should forbid copying the old run by hand when SKILL.md explains open --resume
  ---
  duration_ms: 0.129294
  type: 'test'
  ...
# Subtest: should list DOD_RESUME_ENABLED with its default when the README flags table and the dod.mjs header describe the flags
ok 17 - should list DOD_RESUME_ENABLED with its default when the README flags table and the dod.mjs header describe the flags
  ---
  duration_ms: 2.826756
  type: 'test'
  ...
# Subtest: should tell the agent what to ask and what to decide itself when SKILL.md describes the grill
ok 18 - should tell the agent what to ask and what to decide itself when SKILL.md describes the grill
  ---
  duration_ms: 0.595074
  type: 'test'
  ...
# Subtest: should give DOD_DECIDED_LIST_ENABLED its default when the README flags table lists it
ok 19 - should give DOD_DECIDED_LIST_ENABLED its default when the README flags table lists it
  ---
  duration_ms: 0.362045
  type: 'test'
  ...
# Subtest: should point the rule at the list when ask-dont-assume says what to ask
ok 20 - should point the rule at the list when ask-dont-assume says what to ask
  ---
  duration_ms: 0.193831
  type: 'test'
  ...
1..20
# tests 61
# suites 8
# pass 61
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1184.309081
```

## Grill
<!-- verify: written by verify.mjs; sha256:18a972c0198e69a0 -->
env: cloud (local shell)
run: node --test skills/definition-of-done/decided.test.mjs skills/definition-of-done/decided.e2e.test.mjs skills/definition-of-done/docs.test.mjs
result: pass
commit: 23bd139618ca925023db4a46ff036e871edb7e29
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Grill
shared: one run for Follow, Record, Plan, Grill
```
TAP version 13
# Subtest: questions with decisions
    # Subtest: should write the page with the reason and the list when each open question says why it is asked
    ok 1 - should write the page with the reason and the list when each open question says why it is asked
      ---
      duration_ms: 169.635459
      type: 'test'
      ...
    # Subtest: should write no page when an open question does not say why it is asked
    ok 2 - should write no page when an open question does not say why it is asked
      ---
      duration_ms: 46.251246
      type: 'test'
      ...
    # Subtest: should need no reason when the question is answered or the question check is off
    ok 3 - should need no reason when the question is answered or the question check is off
      ---
      duration_ms: 47.823709
      type: 'test'
      ...
    # Subtest: should ask as before when the flag is false
    ok 4 - should ask as before when the flag is false
      ---
      duration_ms: 43.943519
      type: 'test'
      ...
    # Subtest: should refuse a decision with the fix when the flag is false
    ok 5 - should refuse a decision with the fix when the flag is false
      ---
      duration_ms: 43.730987
      type: 'test'
      ...
    # Subtest: should stop every command with exit 2 when the flag has another value
    ok 6 - should stop every command with exit 2 when the flag has another value
      ---
      duration_ms: 105.213535
      type: 'test'
      ...
    # Subtest: should name the install line when the review-page skill does not know decisions
    ok 7 - should name the install line when the review-page skill does not know decisions
      ---
      duration_ms: 46.221032
      type: 'test'
      ...
    # Subtest: should name the missing part when a decision is not complete
    ok 8 - should name the missing part when a decision is not complete
      ---
      duration_ms: 40.291222
      type: 'test'
      ...
    1..8
ok 1 - questions with decisions
  ---
  duration_ms: 544.706324
  type: 'suite'
  ...
# Subtest: a decision from the page to the approved plan
    # Subtest: should list the decision on the plan page when the user approves the plan
    ok 1 - should list the decision on the plan page when the user approves the plan
      ---
      duration_ms: 106.702057
      type: 'test'
      ...
    # Subtest: should stop the DoD, the ADR and the old plan code until they follow when the user changes the decision
    ok 2 - should stop the DoD, the ADR and the old plan code until they follow when the user changes the decision
      ---
      duration_ms: 177.951378
      type: 'test'
      ...
    # Subtest: should refuse check and adr when a decision that the user changed is gone from the questions
    ok 3 - should refuse check and adr when a decision that the user changed is gone from the questions
      ---
      duration_ms: 99.873026
      type: 'test'
      ...
    1..3
ok 2 - a decision from the page to the approved plan
  ---
  duration_ms: 384.837369
  type: 'suite'
  ...
# Subtest: decisions of a run
    # Subtest: should give the choice in force when the user changed nothing
    ok 1 - should give the choice in force when the user changed nothing
      ---
      duration_ms: 2.233976
      type: 'test'
      ...
    # Subtest: should give the choice of the user when the decision was changed
    ok 2 - should give the choice of the user when the decision was changed
      ---
      duration_ms: 0.577452
      type: 'test'
      ...
    # Subtest: should give only the words of the user when they pick no option
    ok 3 - should give only the words of the user when they pick no option
      ---
      duration_ms: 0.483236
      type: 'test'
      ...
    # Subtest: should count as no change when the user picks the same choice again
    ok 4 - should count as no change when the user picks the same choice again
      ---
      duration_ms: 1.288036
      type: 'test'
      ...
    # Subtest: should keep the questions as they we
... [cut: the output was 15653 chars; the first and last 4000 are kept] ...
 decisions in the plan
    # Subtest: should list every decision with its choice and reason when there are some
    ok 1 - should list every decision with its choice and reason when there are some
      ---
      duration_ms: 3.618441
      type: 'test'
      ...
    # Subtest: should show the change and give another code when the user changes a decision
    ok 2 - should show the change and give another code when the user changes a decision
      ---
      duration_ms: 0.658834
      type: 'test'
      ...
    # Subtest: should keep the text as before when there is no decision
    ok 3 - should keep the text as before when there is no decision
      ---
      duration_ms: 0.24708
      type: 'test'
      ...
    # Subtest: should give another code when a decision is added, dropped or gets another reason
    ok 4 - should give another code when a decision is added, dropped or gets another reason
      ---
      duration_ms: 0.473269
      type: 'test'
      ...
    1..4
ok 8 - decisions in the plan
  ---
  duration_ms: 5.166153
  type: 'suite'
  ...
# Subtest: should keep the name and a quoted description when SKILL.md changes
ok 9 - should keep the name and a quoted description when SKILL.md changes
  ---
  duration_ms: 11.485169
  type: 'test'
  ...
# Subtest: should name only dod.mjs subcommands that exist when SKILL.md shows a command
ok 10 - should name only dod.mjs subcommands that exist when SKILL.md shows a command
  ---
  duration_ms: 0.425921
  type: 'test'
  ...
# Subtest: should link files that exist when SKILL.md links a relative path
ok 11 - should link files that exist when SKILL.md links a relative path
  ---
  duration_ms: 0.368734
  type: 'test'
  ...
# Subtest: should list the skill and its guardrail when the repo docs describe them
ok 12 - should list the skill and its guardrail when the repo docs describe them
  ---
  duration_ms: 0.268326
  type: 'test'
  ...
# Subtest: should have an eval for each behavior the user cares most about when the evals change
ok 13 - should have an eval for each behavior the user cares most about when the evals change
  ---
  duration_ms: 0.205208
  type: 'test'
  ...
# Subtest: should explain the ADR path when SKILL.md describes the grill and the hand-off
ok 14 - should explain the ADR path when SKILL.md describes the grill and the hand-off
  ---
  duration_ms: 0.183915
  type: 'test'
  ...
# Subtest: should tell the agent to use open --resume after an expiry when SKILL.md describes the session
ok 15 - should tell the agent to use open --resume after an expiry when SKILL.md describes the session
  ---
  duration_ms: 0.173451
  type: 'test'
  ...
# Subtest: should forbid copying the old run by hand when SKILL.md explains open --resume
ok 16 - should forbid copying the old run by hand when SKILL.md explains open --resume
  ---
  duration_ms: 0.129294
  type: 'test'
  ...
# Subtest: should list DOD_RESUME_ENABLED with its default when the README flags table and the dod.mjs header describe the flags
ok 17 - should list DOD_RESUME_ENABLED with its default when the README flags table and the dod.mjs header describe the flags
  ---
  duration_ms: 2.826756
  type: 'test'
  ...
# Subtest: should tell the agent what to ask and what to decide itself when SKILL.md describes the grill
ok 18 - should tell the agent what to ask and what to decide itself when SKILL.md describes the grill
  ---
  duration_ms: 0.595074
  type: 'test'
  ...
# Subtest: should give DOD_DECIDED_LIST_ENABLED its default when the README flags table lists it
ok 19 - should give DOD_DECIDED_LIST_ENABLED its default when the README flags table lists it
  ---
  duration_ms: 0.362045
  type: 'test'
  ...
# Subtest: should point the rule at the list when ask-dont-assume says what to ask
ok 20 - should point the rule at the list when ask-dont-assume says what to ask
  ---
  duration_ms: 0.193831
  type: 'test'
  ...
1..20
# tests 61
# suites 8
# pass 61
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1184.309081
```

## Flag
<!-- verify: written by verify.mjs; sha256:80d6143a047175dc -->
env: cloud (local shell)
run: node docs/verify/decided-list/flag.mjs
result: pass
commit: 23bd139618ca925023db4a46ff036e871edb7e29
expect: exit 0; regex /^flag (true|false): the list is (shown, and matters: is needed|refused, and matters: is not needed)$/m
```
--- 1/3 DOD_DECIDED_LIST_ENABLED unset (default true): exit 0 ---
a file with a list of decisions: {"ok":true,"page":true}
a question with no matters: {"ok":false,"errors":["Q1 needs matters: looks, design, scope, money or undo (a step that cannot be undone). When none fits, decide it yourself and list it as D<n> with decided: <letter>, <reason>"]}
flag true: the list is shown, and matters: is needed
--- 2/3 DOD_DECIDED_LIST_ENABLED=false: exit 0 ---
a file with a list of decisions: {"ok":false,"page":false,"errors":["questions.md lists D1, D2, but DOD_DECIDED_LIST_ENABLED is false: ask each one as a question Q<n>"]}
a question with no matters: {"ok":true}
flag false: the list is refused, and matters: is not needed
--- 3/3 DOD_DECIDED_LIST_ENABLED=maybe (invalid): exit 2 ---
dod: DOD_DECIDED_LIST_ENABLED=maybe is not valid: use true or false
```

## Look
<!-- verify: written by verify.mjs; sha256:149b3e1e0c7d4c35 -->
env: cloud (local shell)
run: node docs/verify/decided-list/look.cjs
result: pass
commit: 23bd139618ca925023db4a46ff036e871edb7e29
expect: exit 0; text "look: 4 views, no sideways scroll, contrast 4.5 or more"
image: docs/verify/decided-list/phone-light.png
want: the question page at phone width in light: Q1 with its reason to ask, and below it 2 open rows of decisions, with D1 changed to B
image-sha256: a3bf41aa5db85df697ae32c7f6481839c089e7a7f22d931e5e90c4be349e56d6
seen: phone width, light: Q1 shows 'Asked because: scope'; below it 'Decided for you: 2' with both rows open; D1 shows B UTF-8, 'You changed this' and 'My choice' on A; the bar shows Q1 B, D1 B; nothing is cut off sideways
```
phone 390px light {"line":"Q1 B, D1 B","sideways":0,"contrast":7.24,"texts":28,"theme":"light"}
phone 390px dark {"line":"Q1 B, D1 B","sideways":0,"contrast":8.87,"texts":28,"theme":"dark"}
computer 1100px light {"line":"Q1 B, D1 B","sideways":0,"contrast":7.24,"texts":28,"theme":"light"}
computer 1100px dark {"line":"Q1 B, D1 B","sideways":0,"contrast":8.87,"texts":28,"theme":"dark"}
copied line "Q1 B, D1 B" -> answers.decided.md "D1: B"
look: 4 views, no sideways scroll, contrast 4.5 or more
```

## Ci
<!-- verify: written by verify.mjs; sha256:1f399c5219435ed0 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/daa67f3b5a315068d43e839e7998d3e9cde0cc6b/check-runs (check "node 24 on macos-latest")
result: pass
commit: daa67f3b5a315068d43e839e7998d3e9cde0cc6b
expect: exit 0
```
name: node 24 on macos-latest
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/52547381374/job/162580731498
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:4388d03b1a6a003c -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| questions for each piece of work | about 18 (722 in 41 files) | 6 or fewer | Matters, Grill | met |
| open questions that do not say why the user's choice matters | all | 0 | Matters | met |
| decisions made without a question that the user cannot see | not listed anywhere | 0 | List, Plan | met |
