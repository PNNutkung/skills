# Verify: llm-wiki (ADR 0038)

## Init
<!-- verify: written by verify.mjs; sha256:2a9a20e2228c804c -->
env: cloud (local shell)
run: node --test skills/wiki/wiki.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Init
```
TAP version 13
# Subtest: init, decline and status
    # Subtest: should make the wiki and add a section to AGENTS.md when the repo has no wiki
    ok 1 - should make the wiki and add a section to AGENTS.md when the repo has no wiki
      ---
      duration_ms: 360.544626
      type: 'test'
      ...
    # Subtest: should change nothing when init runs a second time
    ok 2 - should change nothing when init runs a second time
      ---
      duration_ms: 16.285362
      type: 'test'
      ...
    # Subtest: should add the section to CLAUDE.md when only that file exists
    ok 3 - should add the section to CLAUDE.md when only that file exists
      ---
      duration_ms: 10.081191
      type: 'test'
      ...
    # Subtest: should save the no in the local git config and take it back when init runs
    ok 4 - should save the no in the local git config and take it back when init runs
      ---
      duration_ms: 731.607157
      type: 'test'
      ...
    # Subtest: should write no file when status runs in a repo with no wiki
    ok 5 - should write no file when status runs in a repo with no wiki
      ---
      duration_ms: 103.17647
      type: 'test'
      ...
    # Subtest: should refuse and name init when a command needs a wiki and there is none
    ok 6 - should refuse and name init when a command needs a wiki and there is none
      ---
      duration_ms: 4.004818
      type: 'test'
      ...
    # Subtest: should exit 2 with the fix when a flag value is not true or false
    ok 7 - should exit 2 with the fix when a flag value is not true or false
      ---
      duration_ms: 2.181274
      type: 'test'
      ...
    # Subtest: should exit 2 when the folder is no git repo or the command is not known
    ok 8 - should exit 2 when the folder is no git repo or the command is not known
      ---
      duration_ms: 0.565576
      type: 'test'
      ...
    # Subtest: should exit 2 when an option or a word does not belong to the command
    ok 9 - should exit 2 when an option or a word does not belong to the command
      ---
      duration_ms: 731.568977
      type: 'test'
      ...
    # Subtest: should work when the folder is reached through a link
    ok 10 - should work when the folder is reached through a link
      ---
      duration_ms: 180.566371
      type: 'test'
      ...
    1..10
ok 1 - init, decline and status
  ---
  duration_ms: 2144.148091
  type: 'suite'
  ...
# Subtest: note
    # Subtest: should give the template when there is no note and no body
    ok 1 - should give the template when there is no note and no body
      ---
      duration_ms: 358.675941
      type: 'test'
      ...
    # Subtest: should write one note with the front matter of the branch when a body is given
    ok 2 - should write one note with the front matter of the branch when a body is given
      ---
      duration_ms: 1365.671283
      type: 'test'
      ...
    # Subtest: should replace the note when it is written again on a later day
    ok 3 - should replace the note when it is written again on a later day
      ---
      duration_ms: 653.704867
      type: 'test'
      ...
    # Subtest: should stamp the text that is there when no body is given after a code change
    ok 4 - should stamp the text that is there when no body is given after a code change
      ---
      duration_ms: 2487.392136
      type: 'test'
      ...
    # Subtest: should close the note with its lessons when the lesson pages exist, and open it again on a new body
    ok 5 - should close the note with its lessons when the lesson pages exist, and open it again on a new body
      ---
      duration_ms: 996.091094
      type: 'test'
      ...
    # Subtest: should refuse to close when a lesson page is not there or the reason is one word
    ok 6 - should refuse to close when a lesson page is not there or the reason is one word
      ---
      duration_ms: 1550.723992
      type: 'test'
      ...
    # Subtest: should close the note when the reason has two words
    ok 7 - should close the note when the reason has two words
      ---
      duration_ms: 307.424855
      type: 'test'
      ...
    # Subtest: should write nothing when a section is missing or the note is over the limit
    ok 8 - should write nothing when a section is missing or the note is over the limit
      ---
      duration_ms: 609.234938
      type: 'test'
      ...
    # Subtest: should write nothing and not print the value when the note text is private
    ok 9 - should write nothing and not print the value when the note text is private
      ---
      duration_ms: 324.005038
      type: 'test'
      ...
    # Subtest: should refuse when the branch is the default branch
    ok 10 - should refuse when the branch is the default branch
      ---
      duration_ms: 28.730942
      type: 'test'
      ...
    # Subtest: should make a new file and leave the old one when a note of this branch name is on the default branch
    ok 11 - should make a new file and leave the old one when a note of this branch name is on the default branch
      ---
      duration_ms: 718.961577
      type: 'test'
      ...
    # Subtest: should merge with no conflict when two branches each write a note
    ok 12 - should merge with no conflict when two branches each write a note
      ---
      duration_ms: 668.530243
      type: 'test'
      ...
    1..12
ok 2 - note
  ---
  duration_ms: 10070.057345
  type: 'suite'
  ...
1..2
# tests 22
# suites 2
# pass 22
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 12850.609396
```

## Ask
<!-- verify: written by verify.mjs; sha256:27e3e54ef6c759b9 -->
env: cloud (local shell)
run: node --test skills/wiki/wiki.test.mjs skills/wiki/skill.test.mjs skills/dev-workflow/wiki.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Ask
```
TAP version 13
# Subtest: the wiki gate
    # Subtest: should ask for one question to the user when the repo has no wiki, and open after init or decline
    ok 1 - should ask for one question to the user when the repo has no wiki, and open after init or decline
      ---
      duration_ms: 355.429833
      type: 'test'
      ...
    # Subtest: should name the next command when the note is missing, open or old, and open when it is closed
    ok 2 - should name the next command when the note is missing, open or old, and open when it is closed
      ---
      duration_ms: 8473.381415
      type: 'test'
      ...
    # Subtest: should list each finding with its place when the check fails, and an old page of this branch keeps the gate shut
    ok 3 - should list each finding with its place when the check fails, and an old page of this branch keeps the gate shut
      ---
      duration_ms: 3707.237276
      type: 'test'
      ...
    # Subtest: should give a warning as a note when a page is old for a reason outside this branch
    ok 4 - should give a warning as a note when a page is old for a reason outside this branch
      ---
      duration_ms: 2001.549052
      type: 'test'
      ...
    # Subtest: should give the error of the tool when a wiki flag is not valid
    ok 5 - should give the error of the tool when a wiki flag is not valid
      ---
      duration_ms: 289.973893
      type: 'test'
      ...
    # Subtest: should go on with a note when the wiki skill is not installed, and stop with the message when it crashes
    ok 6 - should go on with a note when the wiki skill is not installed, and stop with the message when it crashes
      ---
      duration_ms: 144.974448
      type: 'test'
      ...
    # Subtest: should add the wiki errors to the retro errors when the step is retro
    ok 7 - should add the wiki errors to the retro errors when the step is retro
      ---
      duration_ms: 0.447872
      type: 'test'
      ...
    1..7
ok 1 - the wiki gate
  ---
  duration_ms: 14974.542658
  type: 'suite'
  ...
# Subtest: next out of retro
    # Subtest: should refuse until the note is closed and then reach done when the check is clean
    ok 1 - should refuse until the note is closed and then reach done when the check is clean
      ---
      duration_ms: 3368.716519
      type: 'test'
      ...
    # Subtest: should not read the wiki when the flag is false, and stop when it is not valid
    ok 2 - should not read the wiki when the flag is false, and stop when it is not valid
      ---
      duration_ms: 259.875814
      type: 'test'
      ...
    # Subtest: should print the note when the wiki skill is not installed, and only when the run leaves retro
    ok 3 - should print the note when the wiki skill is not installed, and only when the run leaves retro
      ---
      duration_ms: 248.005268
      type: 'test'
      ...
    1..3
ok 2 - next out of retro
  ---
  duration_ms: 3877.008131
  type: 'suite'
  ...
# Subtest: the docs of the wiki
    # Subtest: should send the agent to the index at intake and to the note at retro when it follows dev-workflow
    ok 1 - should send the agent to the index at intake and to the note at retro when it follows dev-workflow
      ---
      duration_ms: 0.394517
      type: 'test'
      ...
    1..1
ok 3 - the docs of the wiki
  ---
  duration_ms: 0.483055
  type: 'suite'
  ...
# Subtest: should name each command that exists, and no other, when SKILL.md tells what to run
ok 4 - should name each command that exists, and no other, when SKILL.md tells what to run
  ---
  duration_ms: 3.525714
  type: 'test'
  ...
# Subtest: should give the headings of SKILL.md as the template when a branch has no note yet
ok 5 - should give the headings of SKILL.md as the template when a branch has no note yet
  ---
  duration_ms: 405.02199
  type: 'test'
  ...
# Subtest: should take the note and the page of SKILL.md as they are when their files exist
ok 6 - should take the note and the page of SKILL.md as
... [cut: the output was 10287 chars; the first and last 4000 are kept] ...
when a flag value is not true or false
      ---
      duration_ms: 0.322672
      type: 'test'
      ...
    # Subtest: should exit 2 when the folder is no git repo or the command is not known
    ok 8 - should exit 2 when the folder is no git repo or the command is not known
      ---
      duration_ms: 0.570444
      type: 'test'
      ...
    # Subtest: should exit 2 when an option or a word does not belong to the command
    ok 9 - should exit 2 when an option or a word does not belong to the command
      ---
      duration_ms: 782.074896
      type: 'test'
      ...
    # Subtest: should work when the folder is reached through a link
    ok 10 - should work when the folder is reached through a link
      ---
      duration_ms: 244.598492
      type: 'test'
      ...
    1..10
ok 10 - init, decline and status
  ---
  duration_ms: 2435.584974
  type: 'suite'
  ...
# Subtest: note
    # Subtest: should give the template when there is no note and no body
    ok 1 - should give the template when there is no note and no body
      ---
      duration_ms: 374.695285
      type: 'test'
      ...
    # Subtest: should write one note with the front matter of the branch when a body is given
    ok 2 - should write one note with the front matter of the branch when a body is given
      ---
      duration_ms: 1440.311145
      type: 'test'
      ...
    # Subtest: should replace the note when it is written again on a later day
    ok 3 - should replace the note when it is written again on a later day
      ---
      duration_ms: 687.968315
      type: 'test'
      ...
    # Subtest: should stamp the text that is there when no body is given after a code change
    ok 4 - should stamp the text that is there when no body is given after a code change
      ---
      duration_ms: 2853.279722
      type: 'test'
      ...
    # Subtest: should close the note with its lessons when the lesson pages exist, and open it again on a new body
    ok 5 - should close the note with its lessons when the lesson pages exist, and open it again on a new body
      ---
      duration_ms: 1118.022454
      type: 'test'
      ...
    # Subtest: should refuse to close when a lesson page is not there or the reason is one word
    ok 6 - should refuse to close when a lesson page is not there or the reason is one word
      ---
      duration_ms: 1634.767671
      type: 'test'
      ...
    # Subtest: should close the note when the reason has two words
    ok 7 - should close the note when the reason has two words
      ---
      duration_ms: 328.30773
      type: 'test'
      ...
    # Subtest: should write nothing when a section is missing or the note is over the limit
    ok 8 - should write nothing when a section is missing or the note is over the limit
      ---
      duration_ms: 689.737428
      type: 'test'
      ...
    # Subtest: should write nothing and not print the value when the note text is private
    ok 9 - should write nothing and not print the value when the note text is private
      ---
      duration_ms: 339.469624
      type: 'test'
      ...
    # Subtest: should refuse when the branch is the default branch
    ok 10 - should refuse when the branch is the default branch
      ---
      duration_ms: 32.071451
      type: 'test'
      ...
    # Subtest: should make a new file and leave the old one when a note of this branch name is on the default branch
    ok 11 - should make a new file and leave the old one when a note of this branch name is on the default branch
      ---
      duration_ms: 717.473529
      type: 'test'
      ...
    # Subtest: should merge with no conflict when two branches each write a note
    ok 12 - should merge with no conflict when two branches each write a note
      ---
      duration_ms: 791.009335
      type: 'test'
      ...
    1..12
ok 11 - note
  ---
  duration_ms: 11007.958826
  type: 'suite'
  ...
1..11
# tests 39
# suites 5
# pass 39
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 19110.36343
```

## Topic
<!-- verify: written by verify.mjs; sha256:c0836ecbd7f460df -->
env: cloud (local shell)
run: node --test skills/wiki/wiki.pages.test.mjs skills/wiki/format.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Topic
```
TAP version 13
# Subtest: should limit the index to 8 KB, a page to 6 KB and a note to 2 KB when the limits are read
ok 1 - should limit the index to 8 KB, a page to 6 KB and a note to 2 KB when the limits are read
  ---
  duration_ms: 1.787291
  type: 'test'
  ...
# Subtest: parsePage
    # Subtest: should give the values, the body and its first line when the text has front matter
    ok 1 - should give the values, the body and its first line when the text has front matter
      ---
      duration_ms: 1.162006
      type: 'test'
      ...
    # Subtest: should give the same values when the text uses CRLF
    ok 2 - should give the same values when the text uses CRLF
      ---
      duration_ms: 0.249699
      type: 'test'
      ...
    # Subtest: should give the whole text as body when there is no front matter
    ok 3 - should give the whole text as body when there is no front matter
      ---
      duration_ms: 0.267487
      type: 'test'
      ...
    1..3
ok 2 - parsePage
  ---
  duration_ms: 2.043328
  type: 'suite'
  ...
# Subtest: writePage
    # Subtest: should give the same data and trimmed body when the written page is parsed
    ok 1 - should give the same data and trimmed body when the written page is parsed
      ---
      duration_ms: 4.886431
      type: 'test'
      ...
    # Subtest: should end in one newline when the body is empty
    ok 2 - should end in one newline when the body is empty
      ---
      duration_ms: 0.41163
      type: 'test'
      ...
    1..2
ok 3 - writePage
  ---
  duration_ms: 5.50104
  type: 'suite'
  ...
# Subtest: pageErrors
    # Subtest: should give no error when a topic, a note and an experiment are complete
    ok 1 - should give no error when a topic, a note and an experiment are complete
      ---
      duration_ms: 0.827104
      type: 'test'
      ...
    # Subtest: should name the field when one field of a kind is missing or empty
    ok 2 - should name the field when one field of a kind is missing or empty
      ---
      duration_ms: 8.462875
      type: 'test'
      ...
    # Subtest: should name the section when one section is missing
    ok 3 - should name the section when one section is missing
      ---
      duration_ms: 0.542976
      type: 'test'
      ...
    # Subtest: should give one error for each section when the body is empty
    ok 4 - should give one error for each section when the body is empty
      ---
      duration_ms: 0.431572
      type: 'test'
      ...
    1..4
ok 4 - pageErrors
  ---
  duration_ms: 10.657454
  type: 'suite'
  ...
# Subtest: buildIndex
    # Subtest: should give one line for each topic sorted by file when topics come in any order
    ok 1 - should give one line for each topic sorted by file when topics come in any order
      ---
      duration_ms: 0.780087
      type: 'test'
      ...
    # Subtest: should say that wiki.mjs index generates the file when it starts
    ok 2 - should say that wiki.mjs index generates the file when it starts
      ---
      duration_ms: 2.859037
      type: 'test'
      ...
    # Subtest: should give the same bytes when the same pages come in another order
    ok 3 - should give the same bytes when the same pages come in another order
      ---
      duration_ms: 0.563031
      type: 'test'
      ...
    # Subtest: should give no line for a note when a note is among the pages
    ok 4 - should give no line for a note when a note is among the pages
      ---
      duration_ms: 0.168774
      type: 'test'
      ...
    # Subtest: should list all experiments newest first when there are exactly 20
    ok 5 - should list all experiments newest first when there are exactly 20
      ---
      duration_ms: 0.326644
      type: 'test'
      ...
    # Subtest: should list the newest 20 and a count when there are 23 experiments
    ok 6 - should list the newest 20 and a count when there are 23 experiments
      ---
      duration_ms: 0.291884
      type: 'test'
      ...
    # Subtest: should give the count li
... [cut: the output was 10682 chars; the first and last 4000 are kept] ...
   duration_ms: 154.795059
      type: 'test'
      ...
    # Subtest: should write nothing when the page has a lint error or covers that match no file
    ok 4 - should write nothing when the page has a lint error or covers that match no file
      ---
      duration_ms: 1127.9241
      type: 'test'
      ...
    # Subtest: should add an experiment with its index line and list it when the type is experiment
    ok 5 - should add an experiment with its index line and list it when the type is experiment
      ---
      duration_ms: 167.787352
      type: 'test'
      ...
    # Subtest: should fix an index with a conflict and give the same bytes when index runs
    ok 6 - should fix an index with a conflict and give the same bytes when index runs
      ---
      duration_ms: 485.965499
      type: 'test'
      ...
    # Subtest: should fail check when the index is not up to date
    ok 7 - should fail check when the index is not up to date
      ---
      duration_ms: 471.174246
      type: 'test'
      ...
    # Subtest: should pass check when git gave the index CRLF line ends
    ok 8 - should pass check when git gave the index CRLF line ends
      ---
      duration_ms: 485.783814
      type: 'test'
      ...
    # Subtest: should call a link dead when it leaves the repo or names an ignored file, and take a folder
    ok 9 - should call a link dead when it leaves the repo or names an ignored file, and take a folder
      ---
      duration_ms: 481.238896
      type: 'test'
      ...
    # Subtest: should warn when a file has no place in the wiki and still look for private text in it
    ok 10 - should warn when a file has no place in the wiki and still look for private text in it
      ---
      duration_ms: 603.814806
      type: 'test'
      ...
    # Subtest: should name the page when it has no type or cannot be read
    ok 11 - should name the page when it has no type or cannot be read
      ---
      duration_ms: 280.308348
      type: 'test'
      ...
    # Subtest: should find the page when the file is absolute, through a link or not there yet
    ok 12 - should find the page when the file is absolute, through a link or not there yet
      ---
      duration_ms: 1111.195111
      type: 'test'
      ...
    # Subtest: should give only the pages whose covers match when find names files
    ok 13 - should give only the pages whose covers match when find names files
      ---
      duration_ms: 804.39997
      type: 'test'
      ...
    # Subtest: should give an old error when the branch changed a covered file, and none after confirm
    ok 14 - should give an old error when the branch changed a covered file, and none after confirm
      ---
      duration_ms: 975.214353
      type: 'test'
      ...
    # Subtest: should give only a warning when the page is old for a change on the default branch
    ok 15 - should give only a warning when the page is old for a change on the default branch
      ---
      duration_ms: 1032.016664
      type: 'test'
      ...
    # Subtest: should give an old error when --base names the commit before the change
    ok 16 - should give an old error when --base names the commit before the change
      ---
      duration_ms: 474.388748
      type: 'test'
      ...
    # Subtest: should give a git conflict and fail check when two branches change one topic page
    ok 17 - should give a git conflict and fail check when two branches change one topic page
      ---
      duration_ms: 833.474822
      type: 'test'
      ...
    # Subtest: should report private text with file and line and no value when check reads the wiki
    ok 18 - should report private text with file and line and no value when check reads the wiki
      ---
      duration_ms: 267.632199
      type: 'test'
      ...
    1..18
ok 8 - page, index, find, confirm and check
  ---
  duration_ms: 10619.166782
  type: 'suite'
  ...
1..8
# tests 42
# suites 7
# pass 42
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 11373.927357
```

## Note
<!-- verify: written by verify.mjs; sha256:b5158d0e6a3ec9ca -->
env: cloud (local shell)
run: node --test skills/wiki/wiki.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Note
```
TAP version 13
# Subtest: init, decline and status
    # Subtest: should make the wiki and add a section to AGENTS.md when the repo has no wiki
    ok 1 - should make the wiki and add a section to AGENTS.md when the repo has no wiki
      ---
      duration_ms: 348.368666
      type: 'test'
      ...
    # Subtest: should change nothing when init runs a second time
    ok 2 - should change nothing when init runs a second time
      ---
      duration_ms: 21.666259
      type: 'test'
      ...
    # Subtest: should add the section to CLAUDE.md when only that file exists
    ok 3 - should add the section to CLAUDE.md when only that file exists
      ---
      duration_ms: 10.433
      type: 'test'
      ...
    # Subtest: should save the no in the local git config and take it back when init runs
    ok 4 - should save the no in the local git config and take it back when init runs
      ---
      duration_ms: 670.854711
      type: 'test'
      ...
    # Subtest: should write no file when status runs in a repo with no wiki
    ok 5 - should write no file when status runs in a repo with no wiki
      ---
      duration_ms: 96.712696
      type: 'test'
      ...
    # Subtest: should refuse and name init when a command needs a wiki and there is none
    ok 6 - should refuse and name init when a command needs a wiki and there is none
      ---
      duration_ms: 4.706189
      type: 'test'
      ...
    # Subtest: should exit 2 with the fix when a flag value is not true or false
    ok 7 - should exit 2 with the fix when a flag value is not true or false
      ---
      duration_ms: 0.427946
      type: 'test'
      ...
    # Subtest: should exit 2 when the folder is no git repo or the command is not known
    ok 8 - should exit 2 when the folder is no git repo or the command is not known
      ---
      duration_ms: 0.590025
      type: 'test'
      ...
    # Subtest: should exit 2 when an option or a word does not belong to the command
    ok 9 - should exit 2 when an option or a word does not belong to the command
      ---
      duration_ms: 716.503542
      type: 'test'
      ...
    # Subtest: should work when the folder is reached through a link
    ok 10 - should work when the folder is reached through a link
      ---
      duration_ms: 187.001356
      type: 'test'
      ...
    1..10
ok 1 - init, decline and status
  ---
  duration_ms: 2059.074663
  type: 'suite'
  ...
# Subtest: note
    # Subtest: should give the template when there is no note and no body
    ok 1 - should give the template when there is no note and no body
      ---
      duration_ms: 355.551767
      type: 'test'
      ...
    # Subtest: should write one note with the front matter of the branch when a body is given
    ok 2 - should write one note with the front matter of the branch when a body is given
      ---
      duration_ms: 1335.777492
      type: 'test'
      ...
    # Subtest: should replace the note when it is written again on a later day
    ok 3 - should replace the note when it is written again on a later day
      ---
      duration_ms: 645.406483
      type: 'test'
      ...
    # Subtest: should stamp the text that is there when no body is given after a code change
    ok 4 - should stamp the text that is there when no body is given after a code change
      ---
      duration_ms: 2510.329974
      type: 'test'
      ...
    # Subtest: should close the note with its lessons when the lesson pages exist, and open it again on a new body
    ok 5 - should close the note with its lessons when the lesson pages exist, and open it again on a new body
      ---
      duration_ms: 1024.279908
      type: 'test'
      ...
    # Subtest: should refuse to close when a lesson page is not there or the reason is one word
    ok 6 - should refuse to close when a lesson page is not there or the reason is one word
      ---
      duration_ms: 1582.729091
      type: 'test'
      ...
    # Subtest: should close the note when the reason has two words
    ok 7 - should close the note when the reason has two words
      ---
      duration_ms: 326.448592
      type: 'test'
      ...
    # Subtest: should write nothing when a section is missing or the note is over the limit
    ok 8 - should write nothing when a section is missing or the note is over the limit
      ---
      duration_ms: 621.738801
      type: 'test'
      ...
    # Subtest: should write nothing and not print the value when the note text is private
    ok 9 - should write nothing and not print the value when the note text is private
      ---
      duration_ms: 324.09236
      type: 'test'
      ...
    # Subtest: should refuse when the branch is the default branch
    ok 10 - should refuse when the branch is the default branch
      ---
      duration_ms: 26.830229
      type: 'test'
      ...
    # Subtest: should make a new file and leave the old one when a note of this branch name is on the default branch
    ok 11 - should make a new file and leave the old one when a note of this branch name is on the default branch
      ---
      duration_ms: 705.090588
      type: 'test'
      ...
    # Subtest: should merge with no conflict when two branches each write a note
    ok 12 - should merge with no conflict when two branches each write a note
      ---
      duration_ms: 660.156609
      type: 'test'
      ...
    1..12
ok 2 - note
  ---
  duration_ms: 10119.294031
  type: 'suite'
  ...
1..2
# tests 22
# suites 2
# pass 22
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 12888.063418
```

## Index
<!-- verify: written by verify.mjs; sha256:43a52281819a778e -->
env: cloud (local shell)
run: node --test skills/wiki/wiki.pages.test.mjs skills/wiki/format.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Index
```
TAP version 13
# Subtest: should limit the index to 8 KB, a page to 6 KB and a note to 2 KB when the limits are read
ok 1 - should limit the index to 8 KB, a page to 6 KB and a note to 2 KB when the limits are read
  ---
  duration_ms: 1.254547
  type: 'test'
  ...
# Subtest: parsePage
    # Subtest: should give the values, the body and its first line when the text has front matter
    ok 1 - should give the values, the body and its first line when the text has front matter
      ---
      duration_ms: 1.044485
      type: 'test'
      ...
    # Subtest: should give the same values when the text uses CRLF
    ok 2 - should give the same values when the text uses CRLF
      ---
      duration_ms: 0.213072
      type: 'test'
      ...
    # Subtest: should give the whole text as body when there is no front matter
    ok 3 - should give the whole text as body when there is no front matter
      ---
      duration_ms: 0.272645
      type: 'test'
      ...
    1..3
ok 2 - parsePage
  ---
  duration_ms: 1.857258
  type: 'suite'
  ...
# Subtest: writePage
    # Subtest: should give the same data and trimmed body when the written page is parsed
    ok 1 - should give the same data and trimmed body when the written page is parsed
      ---
      duration_ms: 0.586367
      type: 'test'
      ...
    # Subtest: should end in one newline when the body is empty
    ok 2 - should end in one newline when the body is empty
      ---
      duration_ms: 0.32932
      type: 'test'
      ...
    1..2
ok 3 - writePage
  ---
  duration_ms: 1.102466
  type: 'suite'
  ...
# Subtest: pageErrors
    # Subtest: should give no error when a topic, a note and an experiment are complete
    ok 1 - should give no error when a topic, a note and an experiment are complete
      ---
      duration_ms: 1.007833
      type: 'test'
      ...
    # Subtest: should name the field when one field of a kind is missing or empty
    ok 2 - should name the field when one field of a kind is missing or empty
      ---
      duration_ms: 4.587555
      type: 'test'
      ...
    # Subtest: should name the section when one section is missing
    ok 3 - should name the section when one section is missing
      ---
      duration_ms: 0.526451
      type: 'test'
      ...
    # Subtest: should give one error for each section when the body is empty
    ok 4 - should give one error for each section when the body is empty
      ---
      duration_ms: 0.236674
      type: 'test'
      ...
    1..4
ok 4 - pageErrors
  ---
  duration_ms: 6.690693
  type: 'suite'
  ...
# Subtest: buildIndex
    # Subtest: should give one line for each topic sorted by file when topics come in any order
    ok 1 - should give one line for each topic sorted by file when topics come in any order
      ---
      duration_ms: 0.449947
      type: 'test'
      ...
    # Subtest: should say that wiki.mjs index generates the file when it starts
    ok 2 - should say that wiki.mjs index generates the file when it starts
      ---
      duration_ms: 0.153905
      type: 'test'
      ...
    # Subtest: should give the same bytes when the same pages come in another order
    ok 3 - should give the same bytes when the same pages come in another order
      ---
      duration_ms: 0.279158
      type: 'test'
      ...
    # Subtest: should give no line for a note when a note is among the pages
    ok 4 - should give no line for a note when a note is among the pages
      ---
      duration_ms: 0.084573
      type: 'test'
      ...
    # Subtest: should list all experiments newest first when there are exactly 20
    ok 5 - should list all experiments newest first when there are exactly 20
      ---
      duration_ms: 0.191929
      type: 'test'
      ...
    # Subtest: should list the newest 20 and a count when there are 23 experiments
    ok 6 - should list the newest 20 and a count when there are 23 experiments
      ---
      duration_ms: 0.198181
      type: 'test'
      ...
    # Subtest: should give the count li
... [cut: the output was 10680 chars; the first and last 4000 are kept] ...
      duration_ms: 126.127361
      type: 'test'
      ...
    # Subtest: should write nothing when the page has a lint error or covers that match no file
    ok 4 - should write nothing when the page has a lint error or covers that match no file
      ---
      duration_ms: 1012.986295
      type: 'test'
      ...
    # Subtest: should add an experiment with its index line and list it when the type is experiment
    ok 5 - should add an experiment with its index line and list it when the type is experiment
      ---
      duration_ms: 152.788155
      type: 'test'
      ...
    # Subtest: should fix an index with a conflict and give the same bytes when index runs
    ok 6 - should fix an index with a conflict and give the same bytes when index runs
      ---
      duration_ms: 417.458535
      type: 'test'
      ...
    # Subtest: should fail check when the index is not up to date
    ok 7 - should fail check when the index is not up to date
      ---
      duration_ms: 390.0116
      type: 'test'
      ...
    # Subtest: should pass check when git gave the index CRLF line ends
    ok 8 - should pass check when git gave the index CRLF line ends
      ---
      duration_ms: 403.581877
      type: 'test'
      ...
    # Subtest: should call a link dead when it leaves the repo or names an ignored file, and take a folder
    ok 9 - should call a link dead when it leaves the repo or names an ignored file, and take a folder
      ---
      duration_ms: 411.089132
      type: 'test'
      ...
    # Subtest: should warn when a file has no place in the wiki and still look for private text in it
    ok 10 - should warn when a file has no place in the wiki and still look for private text in it
      ---
      duration_ms: 533.505306
      type: 'test'
      ...
    # Subtest: should name the page when it has no type or cannot be read
    ok 11 - should name the page when it has no type or cannot be read
      ---
      duration_ms: 254.165887
      type: 'test'
      ...
    # Subtest: should find the page when the file is absolute, through a link or not there yet
    ok 12 - should find the page when the file is absolute, through a link or not there yet
      ---
      duration_ms: 955.570227
      type: 'test'
      ...
    # Subtest: should give only the pages whose covers match when find names files
    ok 13 - should give only the pages whose covers match when find names files
      ---
      duration_ms: 712.052589
      type: 'test'
      ...
    # Subtest: should give an old error when the branch changed a covered file, and none after confirm
    ok 14 - should give an old error when the branch changed a covered file, and none after confirm
      ---
      duration_ms: 808.883924
      type: 'test'
      ...
    # Subtest: should give only a warning when the page is old for a change on the default branch
    ok 15 - should give only a warning when the page is old for a change on the default branch
      ---
      duration_ms: 970.319263
      type: 'test'
      ...
    # Subtest: should give an old error when --base names the commit before the change
    ok 16 - should give an old error when --base names the commit before the change
      ---
      duration_ms: 576.653563
      type: 'test'
      ...
    # Subtest: should give a git conflict and fail check when two branches change one topic page
    ok 17 - should give a git conflict and fail check when two branches change one topic page
      ---
      duration_ms: 802.510878
      type: 'test'
      ...
    # Subtest: should report private text with file and line and no value when check reads the wiki
    ok 18 - should report private text with file and line and no value when check reads the wiki
      ---
      duration_ms: 286.26307
      type: 'test'
      ...
    1..18
ok 8 - page, index, find, confirm and check
  ---
  duration_ms: 9595.659924
  type: 'suite'
  ...
1..8
# tests 42
# suites 7
# pass 42
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 10262.604971
```

## Sources
<!-- verify: written by verify.mjs; sha256:4dcc6d1970bac124 -->
env: cloud (local shell)
run: node --test skills/wiki/lint.test.mjs skills/wiki/wiki.pages.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Sources
```
TAP version 13
# Subtest: source
    # Subtest: should give no finding when each block links to a file, a pull request, an issue, a commit or a merge request
    ok 1 - should give no finding when each block links to a file, a pull request, an issue, a commit or a merge request
      ---
      duration_ms: 9.097512
      type: 'test'
      ...
    # Subtest: should read the whole target when a link has angle marks, brackets or a title
    ok 2 - should read the whole target when a link has angle marks, brackets or a title
      ---
      duration_ms: 4.483356
      type: 'test'
      ...
    # Subtest: should name the file and line when a paragraph or a list item has no source
    ok 3 - should name the file and line when a paragraph or a list item has no source
      ---
      duration_ms: 0.643915
      type: 'test'
      ...
    # Subtest: should ask no source when the block is a heading, a code fence, a comment, a table line or None.
    ok 4 - should ask no source when the block is a heading, a code fence, a comment, a table line or None.
      ---
      duration_ms: 1.570932
      type: 'test'
      ...
    # Subtest: should give one finding for a table when no cell has a source
    ok 5 - should give one finding for a table when no cell has a source
      ---
      duration_ms: 0.34879
      type: 'test'
      ...
    # Subtest: should not count a link when it is in inline code or a code fence
    ok 6 - should not count a link when it is in inline code or a code fence
      ---
      duration_ms: 0.31455
      type: 'test'
      ...
    # Subtest: should not count a URL as a source when it is no pull request, issue, commit or merge request
    ok 7 - should not count a URL as a source when it is no pull request, issue, commit or merge request
      ---
      duration_ms: 0.672335
      type: 'test'
      ...
    # Subtest: should count round n as a source only when the page is an experiment
    ok 8 - should count round n as a source only when the page is an experiment
      ---
      duration_ms: 1.918181
      type: 'test'
      ...
    # Subtest: should ask no source when the page is a note, the README or the index
    ok 9 - should ask no source when the page is a note, the README or the index
      ---
      duration_ms: 0.63192
      type: 'test'
      ...
    # Subtest: should give the same lines when the page uses CRLF
    ok 10 - should give the same lines when the page uses CRLF
      ---
      duration_ms: 1.312974
      type: 'test'
      ...
    1..10
ok 1 - source
  ---
  duration_ms: 22.435985
  type: 'suite'
  ...
# Subtest: link, format, conflict and private
    # Subtest: should give a link error when a topic page links to a file that is not there
    ok 1 - should give a link error when a topic page links to a file that is not there
      ---
      duration_ms: 0.510281
      type: 'test'
      ...
    # Subtest: should give only a link warning when a note, experiment, README or index links to a missing file
    ok 2 - should give only a link warning when a note, experiment, README or index links to a missing file
      ---
      duration_ms: 0.719362
      type: 'test'
      ...
    # Subtest: should ask for a source too when the only link is dead or goes to a part of the page
    ok 3 - should ask for a source too when the only link is dead or goes to a part of the page
      ---
      duration_ms: 1.179906
      type: 'test'
      ...
    # Subtest: should give a warning on line 1 when a file has no place in the wiki
    ok 4 - should give a warning on line 1 when a file has no place in the wiki
      ---
      duration_ms: 0.216605
      type: 'test'
      ...
    # Subtest: should give a format error for each missing section and field when a page has none
    ok 5 - should give a format error for each missing section and field when a page has none
      ---
      duration_ms: 0.774287
      type: 'test'
      ...
    # Subtest: should give a conflict error on each mark line when conflict marks a
... [cut: the output was 10200 chars; the first and last 4000 are kept] ...
      duration_ms: 136.326723
      type: 'test'
      ...
    # Subtest: should write nothing when the page has a lint error or covers that match no file
    ok 4 - should write nothing when the page has a lint error or covers that match no file
      ---
      duration_ms: 859.855624
      type: 'test'
      ...
    # Subtest: should add an experiment with its index line and list it when the type is experiment
    ok 5 - should add an experiment with its index line and list it when the type is experiment
      ---
      duration_ms: 139.185178
      type: 'test'
      ...
    # Subtest: should fix an index with a conflict and give the same bytes when index runs
    ok 6 - should fix an index with a conflict and give the same bytes when index runs
      ---
      duration_ms: 396.165858
      type: 'test'
      ...
    # Subtest: should fail check when the index is not up to date
    ok 7 - should fail check when the index is not up to date
      ---
      duration_ms: 383.087014
      type: 'test'
      ...
    # Subtest: should pass check when git gave the index CRLF line ends
    ok 8 - should pass check when git gave the index CRLF line ends
      ---
      duration_ms: 394.991604
      type: 'test'
      ...
    # Subtest: should call a link dead when it leaves the repo or names an ignored file, and take a folder
    ok 9 - should call a link dead when it leaves the repo or names an ignored file, and take a folder
      ---
      duration_ms: 415.712425
      type: 'test'
      ...
    # Subtest: should warn when a file has no place in the wiki and still look for private text in it
    ok 10 - should warn when a file has no place in the wiki and still look for private text in it
      ---
      duration_ms: 519.420445
      type: 'test'
      ...
    # Subtest: should name the page when it has no type or cannot be read
    ok 11 - should name the page when it has no type or cannot be read
      ---
      duration_ms: 264.32116
      type: 'test'
      ...
    # Subtest: should find the page when the file is absolute, through a link or not there yet
    ok 12 - should find the page when the file is absolute, through a link or not there yet
      ---
      duration_ms: 954.65981
      type: 'test'
      ...
    # Subtest: should give only the pages whose covers match when find names files
    ok 13 - should give only the pages whose covers match when find names files
      ---
      duration_ms: 668.619257
      type: 'test'
      ...
    # Subtest: should give an old error when the branch changed a covered file, and none after confirm
    ok 14 - should give an old error when the branch changed a covered file, and none after confirm
      ---
      duration_ms: 1069.267835
      type: 'test'
      ...
    # Subtest: should give only a warning when the page is old for a change on the default branch
    ok 15 - should give only a warning when the page is old for a change on the default branch
      ---
      duration_ms: 983.487491
      type: 'test'
      ...
    # Subtest: should give an old error when --base names the commit before the change
    ok 16 - should give an old error when --base names the commit before the change
      ---
      duration_ms: 477.001264
      type: 'test'
      ...
    # Subtest: should give a git conflict and fail check when two branches change one topic page
    ok 17 - should give a git conflict and fail check when two branches change one topic page
      ---
      duration_ms: 1090.395771
      type: 'test'
      ...
    # Subtest: should report private text with file and line and no value when check reads the wiki
    ok 18 - should report private text with file and line and no value when check reads the wiki
      ---
      duration_ms: 348.332112
      type: 'test'
      ...
    1..18
ok 4 - page, index, find, confirm and check
  ---
  duration_ms: 9878.32188
  type: 'suite'
  ...
1..4
# tests 39
# suites 4
# pass 39
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 10530.88798
```

## Old
<!-- verify: written by verify.mjs; sha256:27e2e3c7027083d1 -->
env: cloud (local shell)
run: node --test skills/wiki/wiki.pages.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Old
```
TAP version 13
# Subtest: page, index, find, confirm and check
    # Subtest: should write the topic page with its stamp and the index when the body is complete
    ok 1 - should write the topic page with its stamp and the index when the body is complete
      ---
      duration_ms: 445.226278
      type: 'test'
      ...
    # Subtest: should write the same page when the name ends in .md
    ok 2 - should write the same page when the name ends in .md
      ---
      duration_ms: 292.356166
      type: 'test'
      ...
    # Subtest: should write nothing when the name is not valid
    ok 3 - should write nothing when the name is not valid
      ---
      duration_ms: 142.514427
      type: 'test'
      ...
    # Subtest: should write nothing when the page has a lint error or covers that match no file
    ok 4 - should write nothing when the page has a lint error or covers that match no file
      ---
      duration_ms: 926.554064
      type: 'test'
      ...
    # Subtest: should add an experiment with its index line and list it when the type is experiment
    ok 5 - should add an experiment with its index line and list it when the type is experiment
      ---
      duration_ms: 143.372593
      type: 'test'
      ...
    # Subtest: should fix an index with a conflict and give the same bytes when index runs
    ok 6 - should fix an index with a conflict and give the same bytes when index runs
      ---
      duration_ms: 376.305021
      type: 'test'
      ...
    # Subtest: should fail check when the index is not up to date
    ok 7 - should fail check when the index is not up to date
      ---
      duration_ms: 390.670212
      type: 'test'
      ...
    # Subtest: should pass check when git gave the index CRLF line ends
    ok 8 - should pass check when git gave the index CRLF line ends
      ---
      duration_ms: 391.0364
      type: 'test'
      ...
    # Subtest: should call a link dead when it leaves the repo or names an ignored file, and take a folder
    ok 9 - should call a link dead when it leaves the repo or names an ignored file, and take a folder
      ---
      duration_ms: 404.751833
      type: 'test'
      ...
    # Subtest: should warn when a file has no place in the wiki and still look for private text in it
    ok 10 - should warn when a file has no place in the wiki and still look for private text in it
      ---
      duration_ms: 503.221401
      type: 'test'
      ...
    # Subtest: should name the page when it has no type or cannot be read
    ok 11 - should name the page when it has no type or cannot be read
      ---
      duration_ms: 260.369611
      type: 'test'
      ...
    # Subtest: should find the page when the file is absolute, through a link or not there yet
    ok 12 - should find the page when the file is absolute, through a link or not there yet
      ---
      duration_ms: 986.198561
      type: 'test'
      ...
    # Subtest: should give only the pages whose covers match when find names files
    ok 13 - should give only the pages whose covers match when find names files
      ---
      duration_ms: 672.115056
      type: 'test'
      ...
    # Subtest: should give an old error when the branch changed a covered file, and none after confirm
    ok 14 - should give an old error when the branch changed a covered file, and none after confirm
      ---
      duration_ms: 1044.036498
      type: 'test'
      ...
    # Subtest: should give only a warning when the page is old for a change on the default branch
    ok 15 - should give only a warning when the page is old for a change on the default branch
      ---
      duration_ms: 966.516826
      type: 'test'
      ...
    # Subtest: should give an old error when --base names the commit before the change
    ok 16 - should give an old error when --base names the commit before the change
      ---
      duration_ms: 488.270161
      type: 'test'
      ...
    # Subtest: should give a git conflict and fail check when two branches change one topic page
    ok 17 - should give a git conflict and fail check when two branches change one topic page
      ---
      duration_ms: 1167.83082
      type: 'test'
      ...
    # Subtest: should report private text with file and line and no value when check reads the wiki
    ok 18 - should report private text with file and line and no value when check reads the wiki
      ---
      duration_ms: 320.399136
      type: 'test'
      ...
    1..18
ok 1 - page, index, find, confirm and check
  ---
  duration_ms: 9924.559028
  type: 'suite'
  ...
1..1
# tests 18
# suites 1
# pass 18
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 10553.422219
```

## Size
<!-- verify: written by verify.mjs; sha256:28982ecfc7ebaf5e -->
env: cloud (local shell)
run: node --test skills/wiki/lint.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Size
```
TAP version 13
# Subtest: source
    # Subtest: should give no finding when each block links to a file, a pull request, an issue, a commit or a merge request
    ok 1 - should give no finding when each block links to a file, a pull request, an issue, a commit or a merge request
      ---
      duration_ms: 5.278936
      type: 'test'
      ...
    # Subtest: should read the whole target when a link has angle marks, brackets or a title
    ok 2 - should read the whole target when a link has angle marks, brackets or a title
      ---
      duration_ms: 2.902227
      type: 'test'
      ...
    # Subtest: should name the file and line when a paragraph or a list item has no source
    ok 3 - should name the file and line when a paragraph or a list item has no source
      ---
      duration_ms: 0.604353
      type: 'test'
      ...
    # Subtest: should ask no source when the block is a heading, a code fence, a comment, a table line or None.
    ok 4 - should ask no source when the block is a heading, a code fence, a comment, a table line or None.
      ---
      duration_ms: 2.073287
      type: 'test'
      ...
    # Subtest: should give one finding for a table when no cell has a source
    ok 5 - should give one finding for a table when no cell has a source
      ---
      duration_ms: 0.316037
      type: 'test'
      ...
    # Subtest: should not count a link when it is in inline code or a code fence
    ok 6 - should not count a link when it is in inline code or a code fence
      ---
      duration_ms: 0.254673
      type: 'test'
      ...
    # Subtest: should not count a URL as a source when it is no pull request, issue, commit or merge request
    ok 7 - should not count a URL as a source when it is no pull request, issue, commit or merge request
      ---
      duration_ms: 0.291686
      type: 'test'
      ...
    # Subtest: should count round n as a source only when the page is an experiment
    ok 8 - should count round n as a source only when the page is an experiment
      ---
      duration_ms: 0.60722
      type: 'test'
      ...
    # Subtest: should ask no source when the page is a note, the README or the index
    ok 9 - should ask no source when the page is a note, the README or the index
      ---
      duration_ms: 0.564906
      type: 'test'
      ...
    # Subtest: should give the same lines when the page uses CRLF
    ok 10 - should give the same lines when the page uses CRLF
      ---
      duration_ms: 1.070746
      type: 'test'
      ...
    1..10
ok 1 - source
  ---
  duration_ms: 15.286354
  type: 'suite'
  ...
# Subtest: link, format, conflict and private
    # Subtest: should give a link error when a topic page links to a file that is not there
    ok 1 - should give a link error when a topic page links to a file that is not there
      ---
      duration_ms: 0.545137
      type: 'test'
      ...
    # Subtest: should give only a link warning when a note, experiment, README or index links to a missing file
    ok 2 - should give only a link warning when a note, experiment, README or index links to a missing file
      ---
      duration_ms: 0.556341
      type: 'test'
      ...
    # Subtest: should ask for a source too when the only link is dead or goes to a part of the page
    ok 3 - should ask for a source too when the only link is dead or goes to a part of the page
      ---
      duration_ms: 0.810645
      type: 'test'
      ...
    # Subtest: should give a warning on line 1 when a file has no place in the wiki
    ok 4 - should give a warning on line 1 when a file has no place in the wiki
      ---
      duration_ms: 0.111603
      type: 'test'
      ...
    # Subtest: should give a format error for each missing section and field when a page has none
    ok 5 - should give a format error for each missing section and field when a page has none
      ---
      duration_ms: 0.3767
      type: 'test'
      ...
    # Subtest: should give a conflict error on each mark line when conflict marks are left
    ok 6 - should give a conflict error on each mark line when conflict marks are left
      ---
      duration_ms: 0.323493
      type: 'test'
      ...
    # Subtest: should give a private error with the line and no value when the page holds private text
    ok 7 - should give a private error with the line and no value when the page holds private text
      ---
      duration_ms: 0.556291
      type: 'test'
      ...
    1..7
ok 2 - link, format, conflict and private
  ---
  duration_ms: 3.506714
  type: 'suite'
  ...
# Subtest: size
    # Subtest: should give no finding when a page or a note has exactly the limit in bytes
    ok 1 - should give no finding when a page or a note has exactly the limit in bytes
      ---
      duration_ms: 2.589756
      type: 'test'
      ...
    # Subtest: should name the bytes, the limit and the longest section when a page or a note is one byte over
    ok 2 - should name the bytes, the limit and the longest section when a page or a note is one byte over
      ---
      duration_ms: 1.336247
      type: 'test'
      ...
    # Subtest: should name the longest section when it is not the first
    ok 3 - should name the longest section when it is not the first
      ---
      duration_ms: 0.63104
      type: 'test'
      ...
    # Subtest: should fail the index only when it is over its limit
    ok 4 - should fail the index only when it is over its limit
      ---
      duration_ms: 0.4165
      type: 'test'
      ...
    1..4
ok 3 - size
  ---
  duration_ms: 5.16674
  type: 'suite'
  ...
1..3
# tests 21
# suites 3
# pass 21
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 101.022268
```

## Private
<!-- verify: written by verify.mjs; sha256:b668ff4013471f2a -->
env: cloud (local shell)
run: node docs/verify/llm-wiki/flags.mjs private && node --test skills/wiki/private.test.mjs hooks/wiki-hooks.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Private; regex /^commit refused for private text: (true|false)$[\s\S]*^(?:#|ℹ) fail 0$/m
```
--- 1/3 WIKI_PRIVATE_GUARD_ENABLED unset (default true): exit 0 ---
commit refused for private text: true
TAP version 13
# Subtest: wiki-private-guard
    # Subtest: should deny a commit with the file and line and without the value when the wiki holds an email address
    ok 1 - should deny a commit with the file and line and without the value when the wiki holds an email address
      ---
      duration_ms: 600.599683
      type: 'test'
      ...
    # Subtest: should deny the push when a commit that is not on the remote holds it, also after a later commit removed it
    ok 2 - should deny the push when a commit that is not on the remote holds it, also after a later commit removed it
      ---
      duration_ms: 2096.809661
      type: 'test'
      ...
    # Subtest: should name 10 places and a count when there are more
    ok 3 - should name 10 places and a count when there are more
      ---
      duration_ms: 177.762277
      type: 'test'
      ...
    # Subtest: should allow the command when the text is clean or outside the wiki
    ok 4 - should allow the command when the text is clean or outside the wiki
      ---
      duration_ms: 288.383061
      type: 'test'
      ...
    # Subtest: should read the files after a repo in the wiki folder when a commit holds both
    ok 5 - should read the files after a repo in the wiki f
... [cut: the output was 9609 chars; the first and last 1283 are kept] ...
th follows the host
      ---
      duration_ms: 0.246578
      type: 'test'
      ...
    1..4
ok 6 - paths and links
  ---
  duration_ms: 3.269759
  type: 'suite'
  ...
# Subtest: lines and order
    # Subtest: should give nothing when the text is empty
    ok 1 - should give nothing when the text is empty
      ---
      duration_ms: 0.139018
      type: 'test'
      ...
    # Subtest: should number lines from 1 and keep them sorted when the text has CRLF and Thai text
    ok 2 - should number lines from 1 and keep them sorted when the text has CRLF and Thai text
      ---
      duration_ms: 0.858498
      type: 'test'
      ...
    # Subtest: should give one entry for each line and kind when a line repeats a kind
    ok 3 - should give one entry for each line and kind when a line repeats a kind
      ---
      duration_ms: 0.318012
      type: 'test'
      ...
    # Subtest: should name only the line and the kind when it finds a value
    ok 4 - should name only the line and the kind when it finds a value
      ---
      duration_ms: 0.185002
      type: 'test'
      ...
    1..4
ok 7 - lines and order
  ---
  duration_ms: 1.657704
  type: 'suite'
  ...
1..7
# tests 36
# suites 7
# pass 36
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 9268.318864
--- 2/3 WIKI_PRIVATE_GUARD_ENABLED=false: exit 0 ---
commit refused for private text: false
TAP version 13
# Subtest: wiki-private-guard
    # Subtest: should deny a commit with the file and line and without the value when the wiki holds an email address
    ok 1 - should deny a commit with the file and line and without the value when the wiki holds an email address
      ---
      duration_ms: 602.372009
      type: 'test'
      ...
    # Subtest: should deny the push when a commit that is not on the remote holds it, also after a later commit removed it
    ok 2 - should deny the push when a commit that is not on the remote holds it, also after a later commit removed it
      ---
      duration_ms: 2071.132314
      type: 'test'
      ...
    # Subtest: should name 10 places and a count when there are more
    ok 3 - should name 10 places and a count when there are more
      ---
      duration_ms: 208.028501
      type: 'test'
      ...
    # Subtest: should allow the command when the text is clean or outside the wiki
    ok 4 - should allow the command when the text is clean or outside the wiki
      ---
      duration_ms: 274.874996
      type: 'test'
      ...
    # Subtest: should read the files after a repo in the wiki folder when a commit holds both
    ok 5 - should read the files after a repo in the wiki 
... [cut: the output was 9611 chars; the first and last 1283 are kept] ...
ath follows the host
      ---
      duration_ms: 0.218874
      type: 'test'
      ...
    1..4
ok 6 - paths and links
  ---
  duration_ms: 4.465522
  type: 'suite'
  ...
# Subtest: lines and order
    # Subtest: should give nothing when the text is empty
    ok 1 - should give nothing when the text is empty
      ---
      duration_ms: 0.972806
      type: 'test'
      ...
    # Subtest: should number lines from 1 and keep them sorted when the text has CRLF and Thai text
    ok 2 - should number lines from 1 and keep them sorted when the text has CRLF and Thai text
      ---
      duration_ms: 1.040673
      type: 'test'
      ...
    # Subtest: should give one entry for each line and kind when a line repeats a kind
    ok 3 - should give one entry for each line and kind when a line repeats a kind
      ---
      duration_ms: 0.308516
      type: 'test'
      ...
    # Subtest: should name only the line and the kind when it finds a value
    ok 4 - should name only the line and the kind when it finds a value
      ---
      duration_ms: 0.293902
      type: 'test'
      ...
    1..4
ok 7 - lines and order
  ---
  duration_ms: 3.182944
  type: 'suite'
  ...
1..7
# tests 36
# suites 7
# pass 36
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 8983.28089
--- 3/3 WIKI_PRIVATE_GUARD_ENABLED=maybe (invalid): exit 1 ---
WIKI_PRIVATE_GUARD_ENABLED=maybe is not valid: use true or false
```

## Push
<!-- verify: written by verify.mjs; sha256:dec3c295eb276ae1 -->
env: cloud (local shell)
run: node docs/verify/llm-wiki/flags.mjs push && node --test skills/wiki/pushes.test.mjs hooks/wiki-push-guard.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Push; regex /^push refused for the missing note: (true|false)$[\s\S]*^(?:#|ℹ) fail 0$/m
```
--- 1/3 WIKI_PUSH_GUARD_ENABLED unset (default true): exit 0 ---
push refused for the missing note: true
TAP version 13
# Subtest: wiki-push-guard
    # Subtest: should deny a push and a new pull request when the branch has code and no note
    ok 1 - should deny a push and a new pull request when the branch has code and no note
      ---
      duration_ms: 6800.407069
      type: 'test'
      ...
    # Subtest: should ask for the commit and then allow the push when the note is written
    ok 2 - should ask for the commit and then allow the push when the note is written
      ---
      duration_ms: 2542.014513
      type: 'test'
      ...
    # Subtest: should allow the push when the note also tells of a file that is not in a commit
    ok 3 - should allow the push when the note also tells of a file that is not in a commit
      ---
      duration_ms: 1675.167187
      type: 'test'
      ...
    # Subtest: should deny again when code is committed after the note
    ok 4 - should deny again when code is committed after the note
      ---
      duration_ms: 3628.527392
      type: 'test'
      ...
    # Subtest: should allow the push when only docs, main, a tag or a delete goes out
    ok 5 - should allow the push when only docs, main, a tag or a delete goes out
      ---
      duration_ms: 941.706839
      type: 'test'
      ..
... [cut: the output was 11649 chars; the first and last 1283 are kept] ...
n they come before the push
    ok 1 - should follow pushd, popd, cd - and a subshell when they come before the push
      ---
      duration_ms: 2.973999
      type: 'test'
      ...
    # Subtest: should give the folder when cd or -C names one before the push
    ok 2 - should give the folder when cd or -C names one before the push
      ---
      duration_ms: 0.37448
      type: 'test'
      ...
    # Subtest: should join the folders when cd and -C both name one
    ok 3 - should join the folders when cd and -C both name one
      ---
      duration_ms: 0.125436
      type: 'test'
      ...
    1..3
ok 5 - folder
  ---
  duration_ms: 3.568734
  type: 'suite'
  ...
# Subtest: bad input
    # Subtest: should give nothing when the line is not a string
    ok 1 - should give nothing when the line is not a string
      ---
      duration_ms: 8.389061
      type: 'test'
      ...
    # Subtest: should give nothing when the parser cannot read the line
    ok 2 - should give nothing when the parser cannot read the line
      ---
      duration_ms: 0.250004
      type: 'test'
      ...
    1..2
ok 6 - bad input
  ---
  duration_ms: 8.762361
  type: 'suite'
  ...
1..6
# tests 47
# suites 6
# pass 47
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 27388.517891
--- 2/3 WIKI_PUSH_GUARD_ENABLED=false: exit 0 ---
push refused for the missing note: false
TAP version 13
# Subtest: wiki-push-guard
    # Subtest: should deny a push and a new pull request when the branch has code and no note
    ok 1 - should deny a push and a new pull request when the branch has code and no note
      ---
      duration_ms: 6804.673227
      type: 'test'
      ...
    # Subtest: should ask for the commit and then allow the push when the note is written
    ok 2 - should ask for the commit and then allow the push when the note is written
      ---
      duration_ms: 2693.578463
      type: 'test'
      ...
    # Subtest: should allow the push when the note also tells of a file that is not in a commit
    ok 3 - should allow the push when the note also tells of a file that is not in a commit
      ---
      duration_ms: 1677.905927
      type: 'test'
      ...
    # Subtest: should deny again when code is committed after the note
    ok 4 - should deny again when code is committed after the note
      ---
      duration_ms: 3702.088279
      type: 'test'
      ...
    # Subtest: should allow the push when only docs, main, a tag or a delete goes out
    ok 5 - should allow the push when only docs, main, a tag or a delete goes out
      ---
      duration_ms: 906.942875
      type: 'test'
      .
... [cut: the output was 11647 chars; the first and last 1283 are kept] ...
n they come before the push
    ok 1 - should follow pushd, popd, cd - and a subshell when they come before the push
      ---
      duration_ms: 0.812242
      type: 'test'
      ...
    # Subtest: should give the folder when cd or -C names one before the push
    ok 2 - should give the folder when cd or -C names one before the push
      ---
      duration_ms: 0.21371
      type: 'test'
      ...
    # Subtest: should join the folders when cd and -C both name one
    ok 3 - should join the folders when cd and -C both name one
      ---
      duration_ms: 0.123328
      type: 'test'
      ...
    1..3
ok 5 - folder
  ---
  duration_ms: 1.248615
  type: 'suite'
  ...
# Subtest: bad input
    # Subtest: should give nothing when the line is not a string
    ok 1 - should give nothing when the line is not a string
      ---
      duration_ms: 3.982736
      type: 'test'
      ...
    # Subtest: should give nothing when the parser cannot read the line
    ok 2 - should give nothing when the parser cannot read the line
      ---
      duration_ms: 0.184655
      type: 'test'
      ...
    1..2
ok 6 - bad input
  ---
  duration_ms: 4.321011
  type: 'suite'
  ...
1..6
# tests 47
# suites 6
# pass 47
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 27609.155567
--- 3/3 WIKI_PUSH_GUARD_ENABLED=maybe (invalid): exit 1 ---
WIKI_PUSH_GUARD_ENABLED=maybe is not valid: use true or false
```

## Gate
<!-- verify: written by verify.mjs; sha256:a0fa622a578907e1 -->
env: cloud (local shell)
run: node docs/verify/llm-wiki/flags.mjs gate && node --test skills/dev-workflow/wiki.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Gate; regex /^end of the work refused for the missing note: (true|false)$[\s\S]*^(?:#|ℹ) fail 0$/m
```
--- 1/3 WORKFLOW_WIKI_CHECK_ENABLED unset (default true): exit 0 ---
end of the work refused for the missing note: true
TAP version 13
# Subtest: the wiki gate
    # Subtest: should ask for one question to the user when the repo has no wiki, and open after init or decline
    ok 1 - should ask for one question to the user when the repo has no wiki, and open after init or decline
      ---
      duration_ms: 400.686853
      type: 'test'
      ...
    # Subtest: should name the next command when the note is missing, open or old, and open when it is closed
    ok 2 - should name the next command when the note is missing, open or old, and open when it is closed
      ---
      duration_ms: 11996.09325
      type: 'test'
      ...
    # Subtest: should list each finding with its place when the check fails, and an old page of this branch keeps the gate shut
    ok 3 - should list each finding with its place when the check fails, and an old page of this branch keeps the gate shut
      ---
      duration_ms: 5232.876121
      type: 'test'
      ...
    # Subtest: should give a warning as a note when a page is old for a reason outside this branch
    ok 4 - should give a warning as a note when a page is old for a reason outside this branch
      ---
      duration_ms: 2483.261871
      type: 'test'
      ...
    # Subtest: should give th
... [cut: the output was 3538 chars; the first and last 1283 are kept] ...
til the note is closed and then reach done when the check is clean
      ---
      duration_ms: 4804.825814
      type: 'test'
      ...
    # Subtest: should not read the wiki when the flag is false, and stop when it is not valid
    ok 2 - should not read the wiki when the flag is false, and stop when it is not valid
      ---
      duration_ms: 356.056101
      type: 'test'
      ...
    # Subtest: should print the note when the wiki skill is not installed, and only when the run leaves retro
    ok 3 - should print the note when the wiki skill is not installed, and only when the run leaves retro
      ---
      duration_ms: 380.456975
      type: 'test'
      ...
    1..3
ok 2 - next out of retro
  ---
  duration_ms: 5541.709923
  type: 'suite'
  ...
# Subtest: the docs of the wiki
    # Subtest: should send the agent to the index at intake and to the note at retro when it follows dev-workflow
    ok 1 - should send the agent to the index at intake and to the note at retro when it follows dev-workflow
      ---
      duration_ms: 0.424935
      type: 'test'
      ...
    1..1
ok 3 - the docs of the wiki
  ---
  duration_ms: 0.526363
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
# duration_ms 26642.09683
--- 2/3 WORKFLOW_WIKI_CHECK_ENABLED=false: exit 0 ---
end of the work refused for the missing note: false
TAP version 13
# Subtest: the wiki gate
    # Subtest: should ask for one question to the user when the repo has no wiki, and open after init or decline
    ok 1 - should ask for one question to the user when the repo has no wiki, and open after init or decline
      ---
      duration_ms: 350.112828
      type: 'test'
      ...
    # Subtest: should name the next command when the note is missing, open or old, and open when it is closed
    ok 2 - should name the next command when the note is missing, open or old, and open when it is closed
      ---
      duration_ms: 12424.765971
      type: 'test'
      ...
    # Subtest: should list each finding with its place when the check fails, and an old page of this branch keeps the gate shut
    ok 3 - should list each finding with its place when the check fails, and an old page of this branch keeps the gate shut
      ---
      duration_ms: 5350.885599
      type: 'test'
      ...
    # Subtest: should give a warning as a note when a page is old for a reason outside this branch
    ok 4 - should give a warning as a note when a page is old for a reason outside this branch
      ---
      duration_ms: 2666.296125
      type: 'test'
      ...
    # Subtest: should give 
... [cut: the output was 3540 chars; the first and last 1283 are kept] ...
til the note is closed and then reach done when the check is clean
      ---
      duration_ms: 4719.027544
      type: 'test'
      ...
    # Subtest: should not read the wiki when the flag is false, and stop when it is not valid
    ok 2 - should not read the wiki when the flag is false, and stop when it is not valid
      ---
      duration_ms: 342.85683
      type: 'test'
      ...
    # Subtest: should print the note when the wiki skill is not installed, and only when the run leaves retro
    ok 3 - should print the note when the wiki skill is not installed, and only when the run leaves retro
      ---
      duration_ms: 451.954415
      type: 'test'
      ...
    1..3
ok 2 - next out of retro
  ---
  duration_ms: 5514.279585
  type: 'suite'
  ...
# Subtest: the docs of the wiki
    # Subtest: should send the agent to the index at intake and to the note at retro when it follows dev-workflow
    ok 1 - should send the agent to the index at intake and to the note at retro when it follows dev-workflow
      ---
      duration_ms: 0.681182
      type: 'test'
      ...
    1..1
ok 3 - the docs of the wiki
  ---
  duration_ms: 0.789706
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
# duration_ms 27312.781703
--- 3/3 WORKFLOW_WIKI_CHECK_ENABLED=maybe (invalid): exit 1 ---
WORKFLOW_WIKI_CHECK_ENABLED=maybe is not valid: use true or false
```

## Find
<!-- verify: written by verify.mjs; sha256:8896c94b0a9e2c03 -->
env: cloud (local shell)
run: node docs/verify/llm-wiki/flags.mjs hint && node --test hooks/wiki-hooks.test.mjs skills/wiki/wiki.pages.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Find; regex /^index named at session start: (true|false)$[\s\S]*^(?:#|ℹ) fail 0$/m
```
--- 1/3 WIKI_SESSION_HINT_ENABLED unset (default true): exit 0 ---
index named at session start: true
TAP version 13
# Subtest: wiki-private-guard
    # Subtest: should deny a commit with the file and line and without the value when the wiki holds an email address
    ok 1 - should deny a commit with the file and line and without the value when the wiki holds an email address
      ---
      duration_ms: 1111.655018
      type: 'test'
      ...
    # Subtest: should deny the push when a commit that is not on the remote holds it, also after a later commit removed it
    ok 2 - should deny the push when a commit that is not on the remote holds it, also after a later commit removed it
      ---
      duration_ms: 3974.699662
      type: 'test'
      ...
    # Subtest: should name 10 places and a count when there are more
    ok 3 - should name 10 places and a count when there are more
      ---
      duration_ms: 298.421065
      type: 'test'
      ...
    # Subtest: should allow the command when the text is clean or outside the wiki
    ok 4 - should allow the command when the text is clean or outside the wiki
      ---
      duration_ms: 418.348089
      type: 'test'
      ...
    # Subtest: should read the files after a repo in the wiki folder when a commit holds both
    ok 5 - should read the files after a repo in the wiki fol
... [cut: the output was 8531 chars; the first and last 1283 are kept] ...
48.559564
      type: 'test'
      ...
    # Subtest: should give only a warning when the page is old for a change on the default branch
    ok 15 - should give only a warning when the page is old for a change on the default branch
      ---
      duration_ms: 1534.250189
      type: 'test'
      ...
    # Subtest: should give an old error when --base names the commit before the change
    ok 16 - should give an old error when --base names the commit before the change
      ---
      duration_ms: 694.55987
      type: 'test'
      ...
    # Subtest: should give a git conflict and fail check when two branches change one topic page
    ok 17 - should give a git conflict and fail check when two branches change one topic page
      ---
      duration_ms: 1227.348548
      type: 'test'
      ...
    # Subtest: should report private text with file and line and no value when check reads the wiki
    ok 18 - should report private text with file and line and no value when check reads the wiki
      ---
      duration_ms: 373.589063
      type: 'test'
      ...
    1..18
ok 4 - page, index, find, confirm and check
  ---
  duration_ms: 19077.90192
  type: 'suite'
  ...
1..4
# tests 32
# suites 4
# pass 32
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 20075.6445
--- 2/3 WIKI_SESSION_HINT_ENABLED=false: exit 0 ---
index named at session start: false
TAP version 13
# Subtest: wiki-private-guard
    # Subtest: should deny a commit with the file and line and without the value when the wiki holds an email address
    ok 1 - should deny a commit with the file and line and without the value when the wiki holds an email address
      ---
      duration_ms: 1090.300657
      type: 'test'
      ...
    # Subtest: should deny the push when a commit that is not on the remote holds it, also after a later commit removed it
    ok 2 - should deny the push when a commit that is not on the remote holds it, also after a later commit removed it
      ---
      duration_ms: 3813.387116
      type: 'test'
      ...
    # Subtest: should name 10 places and a count when there are more
    ok 3 - should name 10 places and a count when there are more
      ---
      duration_ms: 286.961204
      type: 'test'
      ...
    # Subtest: should allow the command when the text is clean or outside the wiki
    ok 4 - should allow the command when the text is clean or outside the wiki
      ---
      duration_ms: 433.62758
      type: 'test'
      ...
    # Subtest: should read the files after a repo in the wiki folder when a commit holds both
    ok 5 - should read the files after a repo in the wiki fol
... [cut: the output was 8535 chars; the first and last 1283 are kept] ...
950691
      type: 'test'
      ...
    # Subtest: should give only a warning when the page is old for a change on the default branch
    ok 15 - should give only a warning when the page is old for a change on the default branch
      ---
      duration_ms: 1553.592886
      type: 'test'
      ...
    # Subtest: should give an old error when --base names the commit before the change
    ok 16 - should give an old error when --base names the commit before the change
      ---
      duration_ms: 742.740166
      type: 'test'
      ...
    # Subtest: should give a git conflict and fail check when two branches change one topic page
    ok 17 - should give a git conflict and fail check when two branches change one topic page
      ---
      duration_ms: 1334.010002
      type: 'test'
      ...
    # Subtest: should report private text with file and line and no value when check reads the wiki
    ok 18 - should report private text with file and line and no value when check reads the wiki
      ---
      duration_ms: 406.14364
      type: 'test'
      ...
    1..18
ok 4 - page, index, find, confirm and check
  ---
  duration_ms: 19109.421013
  type: 'suite'
  ...
1..4
# tests 32
# suites 4
# pass 32
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 20147.183601
--- 3/3 WIKI_SESSION_HINT_ENABLED=maybe (invalid): exit 1 ---
WIKI_SESSION_HINT_ENABLED=maybe is not valid: use true or false
```

## Skill
<!-- verify: written by verify.mjs; sha256:784acbfa58a2833a -->
env: cloud (local shell)
run: node --test skills/wiki/skill.test.mjs skills/wiki/wiki.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Skill
```
TAP version 13
# Subtest: should name each command that exists, and no other, when SKILL.md tells what to run
ok 1 - should name each command that exists, and no other, when SKILL.md tells what to run
  ---
  duration_ms: 5.176747
  type: 'test'
  ...
# Subtest: should give the headings of SKILL.md as the template when a branch has no note yet
ok 2 - should give the headings of SKILL.md as the template when a branch has no note yet
  ---
  duration_ms: 680.384868
  type: 'test'
  ...
# Subtest: should take the note and the page of SKILL.md as they are when their files exist
ok 3 - should take the note and the page of SKILL.md as they are when their files exist
  ---
  duration_ms: 1599.857699
  type: 'test'
  ...
# Subtest: should refuse the note template when no line of it is filled in
ok 4 - should refuse the note template when no line of it is filled in
  ---
  duration_ms: 1316.260537
  type: 'test'
  ...
# Subtest: should make plain Markdown with no box signs when init and page write files
ok 5 - should make plain Markdown with no box signs when init and page write files
  ---
  duration_ms: 18.734412
  type: 'test'
  ...
# Subtest: should tell to ask the user and make no file when a note is written before the user said yes
ok 6 - should tell to ask the user and make no file when a note is written before the user said yes
  ---
  duration_ms: 205.603132
  type: 'test'
  ...
# Subtest: should init, write a page and a closed note and pass check when every flag is unset
ok 7 - should init, write a page and a closed note and pass check when every flag is unset
  ---
  duration_ms: 4459.668097
  type: 'test'
  ...
# Subtest: should exit 1 with one JSON line that names init when the repo has no wiki
ok 8 - should exit 1 with one JSON line that names init when the repo has no wiki
  ---
  duration_ms: 193.278469
  type: 'test'
  ...
# Subtest: should exit 2 with one JSON line when the folder is no git repo
ok 9 - should exit 2 with one JSON line when the folder is no git repo
  ---
  duration_ms: 193.996941
  type: 'test'
  ...
1..9
# tests 9
# suites 0
# pass 9
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 5103.288483
```

## Exper
<!-- verify: written by verify.mjs; sha256:9446a6b364c4a8d4 -->
env: cloud (local shell)
run: node --test skills/wiki/wiki.pages.test.mjs skills/wiki/repo.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Exper
```
TAP version 13
# Subtest: isProduct
    # Subtest: should say product when a file is outside docs and is no readme file
    ok 1 - should say product when a file is outside docs and is no readme file
      ---
      duration_ms: 3.130606
      type: 'test'
      ...
    # Subtest: should say not product when a file is in docs or is a readme, changelog, license or agent file
    ok 2 - should say not product when a file is in docs or is a readme, changelog, license or agent file
      ---
      duration_ms: 0.248739
      type: 'test'
      ...
    1..2
ok 1 - isProduct
  ---
  duration_ms: 4.153842
  type: 'suite'
  ...
# Subtest: findWiki
    # Subtest: should give the repo root when the folder is inside a repo with a wiki
    ok 1 - should give the repo root when the folder is inside a repo with a wiki
      ---
      duration_ms: 21.134981
      type: 'test'
      ...
    # Subtest: should give the real root when the folder is reached through a link
    ok 2 - should give the real root when the folder is reached through a link
      ---
      duration_ms: 13.195429
      type: 'test'
      ...
    # Subtest: should give null when there is no wiki or no git repo
    ok 3 - should give null when there is no wiki or no git repo
      ---
      duration_ms: 13.635316
      type: 'test'
      ...
    1..3
ok 2 - findWiki
  ---
  duration_ms: 48.21595
  type: 'suite'
  ...
# Subtest: noteState
    # Subtest: should give null when the branch has no note
    ok 1 - should give null when the branch has no note
      ---
      duration_ms: 338.906892
      type: 'test'
      ...
    # Subtest: should give the file, the state and fresh, and committed only when the note is committed
    ok 2 - should give the file, the state and fresh, and committed only when the note is committed
      ---
      duration_ms: 3501.710219
      type: 'test'
      ...
    # Subtest: should stay fresh when only docs change and become old when product code changes
    ok 3 - should stay fresh when only docs change and become old when product code changes
      ---
      duration_ms: 2796.118296
      type: 'test'
      ...
    # Subtest: should stay fresh when main brings in other files after the note
    ok 4 - should stay fresh when main brings in other files after the note
      ---
      duration_ms: 1912.028932
      type: 'test'
      ...
    1..4
ok 3 - noteState
  ---
  duration_ms: 8549.449672
  type: 'suite'
  ...
# Subtest: experiments
    # Subtest: should give each experiment newest first with the cost as a number when no skill is named
    ok 1 - should give each experiment newest first with the cost as a number when no skill is named
      ---
      duration_ms: 19.844478
      type: 'test'
      ...
    # Subtest: should sort by the file name when two experiments have one date
    ok 2 - should sort by the file name when two experiments have one date
      ---
      duration_ms: 2.093177
      type: 'test'
      ...
    # Subtest: should give only the experiments of a skill when the skill is named
    ok 3 - should give only the experiments of a skill when the skill is named
      ---
      duration_ms: 0.638513
      type: 'test'
      ...
    # Subtest: should give an empty list when the wiki has no experiments
    ok 4 - should give an empty list when the wiki has no experiments
      ---
      duration_ms: 1.050906
      type: 'test'
      ...
    1..4
ok 4 - experiments
  ---
  duration_ms: 24.476847
  type: 'suite'
  ...
# Subtest: should see an edit when it has the size and the second of the last commit
ok 5 - should see an edit when it has the size and the second of the last commit
  ---
  duration_ms: 288.371154
  type: 'test'
  ...
# Subtest: page, index, find, confirm and check
    # Subtest: should write the topic page with its stamp and the index when the body is complete
    ok 1 - should write the topic page with its stamp and the index when the body is complete
      ---
      duration_ms: 895.168917
      type: 'test'
     
... [cut: the output was 8342 chars; the first and last 4000 are kept] ...
  duration_ms: 310.13158
      type: 'test'
      ...
    # Subtest: should write nothing when the page has a lint error or covers that match no file
    ok 4 - should write nothing when the page has a lint error or covers that match no file
      ---
      duration_ms: 1918.741327
      type: 'test'
      ...
    # Subtest: should add an experiment with its index line and list it when the type is experiment
    ok 5 - should add an experiment with its index line and list it when the type is experiment
      ---
      duration_ms: 295.160217
      type: 'test'
      ...
    # Subtest: should fix an index with a conflict and give the same bytes when index runs
    ok 6 - should fix an index with a conflict and give the same bytes when index runs
      ---
      duration_ms: 757.77958
      type: 'test'
      ...
    # Subtest: should fail check when the index is not up to date
    ok 7 - should fail check when the index is not up to date
      ---
      duration_ms: 797.80951
      type: 'test'
      ...
    # Subtest: should pass check when git gave the index CRLF line ends
    ok 8 - should pass check when git gave the index CRLF line ends
      ---
      duration_ms: 830.266976
      type: 'test'
      ...
    # Subtest: should call a link dead when it leaves the repo or names an ignored file, and take a folder
    ok 9 - should call a link dead when it leaves the repo or names an ignored file, and take a folder
      ---
      duration_ms: 864.587704
      type: 'test'
      ...
    # Subtest: should warn when a file has no place in the wiki and still look for private text in it
    ok 10 - should warn when a file has no place in the wiki and still look for private text in it
      ---
      duration_ms: 1178.409692
      type: 'test'
      ...
    # Subtest: should name the page when it has no type or cannot be read
    ok 11 - should name the page when it has no type or cannot be read
      ---
      duration_ms: 436.650086
      type: 'test'
      ...
    # Subtest: should find the page when the file is absolute, through a link or not there yet
    ok 12 - should find the page when the file is absolute, through a link or not there yet
      ---
      duration_ms: 1268.112357
      type: 'test'
      ...
    # Subtest: should give only the pages whose covers match when find names files
    ok 13 - should give only the pages whose covers match when find names files
      ---
      duration_ms: 917.619995
      type: 'test'
      ...
    # Subtest: should give an old error when the branch changed a covered file, and none after confirm
    ok 14 - should give an old error when the branch changed a covered file, and none after confirm
      ---
      duration_ms: 1064.520432
      type: 'test'
      ...
    # Subtest: should give only a warning when the page is old for a change on the default branch
    ok 15 - should give only a warning when the page is old for a change on the default branch
      ---
      duration_ms: 1228.062994
      type: 'test'
      ...
    # Subtest: should give an old error when --base names the commit before the change
    ok 16 - should give an old error when --base names the commit before the change
      ---
      duration_ms: 549.514105
      type: 'test'
      ...
    # Subtest: should give a git conflict and fail check when two branches change one topic page
    ok 17 - should give a git conflict and fail check when two branches change one topic page
      ---
      duration_ms: 986.329867
      type: 'test'
      ...
    # Subtest: should report private text with file and line and no value when check reads the wiki
    ok 18 - should report private text with file and line and no value when check reads the wiki
      ---
      duration_ms: 390.944124
      type: 'test'
      ...
    1..18
ok 6 - page, index, find, confirm and check
  ---
  duration_ms: 15304.325822
  type: 'suite'
  ...
1..6
# tests 32
# suites 5
# pass 32
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 16382.03514
```

## Style
<!-- verify: written by verify.mjs; sha256:862f83e3013da503 -->
env: cloud (local shell)
run: node --test skills/wiki/skill.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Style
```
TAP version 13
# Subtest: should name each command that exists, and no other, when SKILL.md tells what to run
ok 1 - should name each command that exists, and no other, when SKILL.md tells what to run
  ---
  duration_ms: 3.79119
  type: 'test'
  ...
# Subtest: should give the headings of SKILL.md as the template when a branch has no note yet
ok 2 - should give the headings of SKILL.md as the template when a branch has no note yet
  ---
  duration_ms: 301.381379
  type: 'test'
  ...
# Subtest: should take the note and the page of SKILL.md as they are when their files exist
ok 3 - should take the note and the page of SKILL.md as they are when their files exist
  ---
  duration_ms: 938.025389
  type: 'test'
  ...
# Subtest: should refuse the note template when no line of it is filled in
ok 4 - should refuse the note template when no line of it is filled in
  ---
  duration_ms: 744.464164
  type: 'test'
  ...
# Subtest: should make plain Markdown with no box signs when init and page write files
ok 5 - should make plain Markdown with no box signs when init and page write files
  ---
  duration_ms: 6.880003
  type: 'test'
  ...
# Subtest: should tell to ask the user and make no file when a note is written before the user said yes
ok 6 - should tell to ask the user and make no file when a note is written before the user said yes
  ---
  duration_ms: 102.514569
  type: 'test'
  ...
1..6
# tests 6
# suites 0
# pass 6
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 2528.042774
```

## Same
<!-- verify: written by verify.mjs; sha256:d36e0787d065e9de -->
env: cloud (local shell)
run: node --test skills/wiki/wiki.test.mjs skills/wiki/wiki.pages.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Same
```
TAP version 13
# Subtest: page, index, find, confirm and check
    # Subtest: should write the topic page with its stamp and the index when the body is complete
    ok 1 - should write the topic page with its stamp and the index when the body is complete
      ---
      duration_ms: 669.97525
      type: 'test'
      ...
    # Subtest: should write the same page when the name ends in .md
    ok 2 - should write the same page when the name ends in .md
      ---
      duration_ms: 481.729881
      type: 'test'
      ...
    # Subtest: should write nothing when the name is not valid
    ok 3 - should write nothing when the name is not valid
      ---
      duration_ms: 219.763948
      type: 'test'
      ...
    # Subtest: should write nothing when the page has a lint error or covers that match no file
    ok 4 - should write nothing when the page has a lint error or covers that match no file
      ---
      duration_ms: 1362.673892
      type: 'test'
      ...
    # Subtest: should add an experiment with its index line and list it when the type is experiment
    ok 5 - should add an experiment with its index line and list it when the type is experiment
      ---
      duration_ms: 223.75087
      type: 'test'
      ...
    # Subtest: should fix an index with a conflict and give the same bytes when index runs
    ok 6 - should fix an index with a conflict and give the same bytes when index runs
      ---
      duration_ms: 782.134291
      type: 'test'
      ...
    # Subtest: should fail check when the index is not up to date
    ok 7 - should fail check when the index is not up to date
      ---
      duration_ms: 679.337598
      type: 'test'
      ...
    # Subtest: should pass check when git gave the index CRLF line ends
    ok 8 - should pass check when git gave the index CRLF line ends
      ---
      duration_ms: 593.971565
      type: 'test'
      ...
    # Subtest: should call a link dead when it leaves the repo or names an ignored file, and take a folder
    ok 9 - should call a link dead when it leaves the repo or names an ignored file, and take a folder
      ---
      duration_ms: 615.269005
      type: 'test'
      ...
    # Subtest: should warn when a file has no place in the wiki and still look for private text in it
    ok 10 - should warn when a file has no place in the wiki and still look for private text in it
      ---
      duration_ms: 738.58473
      type: 'test'
      ...
    # Subtest: should name the page when it has no type or cannot be read
    ok 11 - should name the page when it has no type or cannot be read
      ---
      duration_ms: 368.02469
      type: 'test'
      ...
    # Subtest: should find the page when the file is absolute, through a link or not there yet
    ok 12 - should find the page when the file is absolute, through a link or not there yet
      ---
      duration_ms: 1427.209494
      type: 'test'
      ...
    # Subtest: should give only the pages whose covers match when find names files
    ok 13 - should give only the pages whose covers match when find names files
      ---
      duration_ms: 1041.439584
      type: 'test'
      ...
    # Subtest: should give an old error when the branch changed a covered file, and none after confirm
    ok 14 - should give an old error when the branch changed a covered file, and none after confirm
      ---
      duration_ms: 1151.919149
      type: 'test'
      ...
    # Subtest: should give only a warning when the page is old for a change on the default branch
    ok 15 - should give only a warning when the page is old for a change on the default branch
      ---
      duration_ms: 1105.781566
      type: 'test'
      ...
    # Subtest: should give an old error when --base names the commit before the change
    ok 16 - should give an old error when --base names the commit before the change
      ---
      duration_ms: 598.060346
      type: 'test'
      ...
    # Subtest: should give a git conflict and fail check when two branches change o
... [cut: the output was 10075 chars; the first and last 4000 are kept] ...
ix when a flag value is not true or false
      ---
      duration_ms: 4.141231
      type: 'test'
      ...
    # Subtest: should exit 2 when the folder is no git repo or the command is not known
    ok 8 - should exit 2 when the folder is no git repo or the command is not known
      ---
      duration_ms: 0.652139
      type: 'test'
      ...
    # Subtest: should exit 2 when an option or a word does not belong to the command
    ok 9 - should exit 2 when an option or a word does not belong to the command
      ---
      duration_ms: 854.237908
      type: 'test'
      ...
    # Subtest: should work when the folder is reached through a link
    ok 10 - should work when the folder is reached through a link
      ---
      duration_ms: 213.604023
      type: 'test'
      ...
    1..10
ok 2 - init, decline and status
  ---
  duration_ms: 2558.642827
  type: 'suite'
  ...
# Subtest: note
    # Subtest: should give the template when there is no note and no body
    ok 1 - should give the template when there is no note and no body
      ---
      duration_ms: 437.95827
      type: 'test'
      ...
    # Subtest: should write one note with the front matter of the branch when a body is given
    ok 2 - should write one note with the front matter of the branch when a body is given
      ---
      duration_ms: 1904.957876
      type: 'test'
      ...
    # Subtest: should replace the note when it is written again on a later day
    ok 3 - should replace the note when it is written again on a later day
      ---
      duration_ms: 789.688366
      type: 'test'
      ...
    # Subtest: should stamp the text that is there when no body is given after a code change
    ok 4 - should stamp the text that is there when no body is given after a code change
      ---
      duration_ms: 3264.267127
      type: 'test'
      ...
    # Subtest: should close the note with its lessons when the lesson pages exist, and open it again on a new body
    ok 5 - should close the note with its lessons when the lesson pages exist, and open it again on a new body
      ---
      duration_ms: 1262.724251
      type: 'test'
      ...
    # Subtest: should refuse to close when a lesson page is not there or the reason is one word
    ok 6 - should refuse to close when a lesson page is not there or the reason is one word
      ---
      duration_ms: 1765.31769
      type: 'test'
      ...
    # Subtest: should close the note when the reason has two words
    ok 7 - should close the note when the reason has two words
      ---
      duration_ms: 347.944725
      type: 'test'
      ...
    # Subtest: should write nothing when a section is missing or the note is over the limit
    ok 8 - should write nothing when a section is missing or the note is over the limit
      ---
      duration_ms: 685.782446
      type: 'test'
      ...
    # Subtest: should write nothing and not print the value when the note text is private
    ok 9 - should write nothing and not print the value when the note text is private
      ---
      duration_ms: 302.465282
      type: 'test'
      ...
    # Subtest: should refuse when the branch is the default branch
    ok 10 - should refuse when the branch is the default branch
      ---
      duration_ms: 25.413667
      type: 'test'
      ...
    # Subtest: should make a new file and leave the old one when a note of this branch name is on the default branch
    ok 11 - should make a new file and leave the old one when a note of this branch name is on the default branch
      ---
      duration_ms: 633.469932
      type: 'test'
      ...
    # Subtest: should merge with no conflict when two branches each write a note
    ok 12 - should merge with no conflict when two branches each write a note
      ---
      duration_ms: 579.896747
      type: 'test'
      ...
    1..12
ok 3 - note
  ---
  duration_ms: 12001.037809
  type: 'suite'
  ...
1..3
# tests 40
# suites 3
# pass 40
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 15084.364452
```

## Flags
<!-- verify: written by verify.mjs; sha256:a61450aa89633833 -->
env: cloud (local shell)
run: node --test skills/wiki/flags.test.mjs hooks/wiki-hooks.test.mjs skills/dev-workflow/wiki.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Flags
```
TAP version 13
# Subtest: wiki-private-guard
    # Subtest: should deny a commit with the file and line and without the value when the wiki holds an email address
    ok 1 - should deny a commit with the file and line and without the value when the wiki holds an email address
      ---
      duration_ms: 664.155025
      type: 'test'
      ...
    # Subtest: should deny the push when a commit that is not on the remote holds it, also after a later commit removed it
    ok 2 - should deny the push when a commit that is not on the remote holds it, also after a later commit removed it
      ---
      duration_ms: 2673.742019
      type: 'test'
      ...
    # Subtest: should name 10 places and a count when there are more
    ok 3 - should name 10 places and a count when there are more
      ---
      duration_ms: 169.952021
      type: 'test'
      ...
    # Subtest: should allow the command when the text is clean or outside the wiki
    ok 4 - should allow the command when the text is clean or outside the wiki
      ---
      duration_ms: 289.863471
      type: 'test'
      ...
    # Subtest: should read the files after a repo in the wiki folder when a commit holds both
    ok 5 - should read the files after a repo in the wiki folder when a commit holds both
      ---
      duration_ms: 530.198951
      type: 'test'
      ...
    # Subtest: should print nothing when there is no wiki, another tool or a broken payload
    ok 6 - should print nothing when there is no wiki, another tool or a broken payload
      ---
      duration_ms: 327.776471
      type: 'test'
      ...
    # Subtest: should follow its flag when it is false or not valid
    ok 7 - should follow its flag when it is false or not valid
      ---
      duration_ms: 186.32392
      type: 'test'
      ...
    1..7
ok 1 - wiki-private-guard
  ---
  duration_ms: 4843.316822
  type: 'suite'
  ...
# Subtest: wiki-hint
    # Subtest: should add one line with the index, and a second with the note when the branch has one
    ok 1 - should add one line with the index, and a second with the note when the branch has one
      ---
      duration_ms: 1019.980735
      type: 'test'
      ...
    # Subtest: should give one line when no branch is checked out
    ok 2 - should give one line when no branch is checked out
      ---
      duration_ms: 215.806922
      type: 'test'
      ...
    # Subtest: should say nothing when there is no wiki, no index or another event
    ok 3 - should say nothing when there is no wiki, no index or another event
      ---
      duration_ms: 326.765435
      type: 'test'
      ...
    # Subtest: should be quiet when the flag is false and give the fix when it is not valid
    ok 4 - should be quiet when the flag is false and give the fix when it is not valid
      ---
      duration_ms: 198.337255
      type: 'test'
      ...
    1..4
ok 2 - wiki-hint
  ---
  duration_ms: 1761.399216
  type: 'suite'
  ...
# Subtest: the hooks as processes
    # Subtest: should deny through the JSON decision when each guard runs as the plugin starts it
    ok 1 - should deny through the JSON decision when each guard runs as the plugin starts it
      ---
      duration_ms: 726.440215
      type: 'test'
      ...
    # Subtest: should start the session when the hint gets a broken payload and stop with the fix when its flag is not valid
    ok 2 - should start the session when the hint gets a broken payload and stop with the fix when its flag is not valid
      ---
      duration_ms: 583.805233
      type: 'test'
      ...
    # Subtest: should start the 3 hooks when the plugin reads hooks.json
    ok 3 - should start the 3 hooks when the plugin reads hooks.json
      ---
      duration_ms: 0.442978
      type: 'test'
      ...
    1..3
ok 3 - the hooks as processes
  ---
  duration_ms: 1310.953185
  type: 'suite'
  ...
# Subtest: the wiki gate
    # Subtest: should ask for one question to the user when the repo has no wiki, and open after init or decline
    ok 1 - shoul
... [cut: the output was 8739 chars; the first and last 4000 are kept] ...
      type: 'test'
      ...
    # Subtest: should give a warning as a note when a page is old for a reason outside this branch
    ok 4 - should give a warning as a note when a page is old for a reason outside this branch
      ---
      duration_ms: 1604.180413
      type: 'test'
      ...
    # Subtest: should give the error of the tool when a wiki flag is not valid
    ok 5 - should give the error of the tool when a wiki flag is not valid
      ---
      duration_ms: 257.748106
      type: 'test'
      ...
    # Subtest: should go on with a note when the wiki skill is not installed, and stop with the message when it crashes
    ok 6 - should go on with a note when the wiki skill is not installed, and stop with the message when it crashes
      ---
      duration_ms: 146.915484
      type: 'test'
      ...
    # Subtest: should add the wiki errors to the retro errors when the step is retro
    ok 7 - should add the wiki errors to the retro errors when the step is retro
      ---
      duration_ms: 0.32735
      type: 'test'
      ...
    1..7
ok 4 - the wiki gate
  ---
  duration_ms: 14848.073702
  type: 'suite'
  ...
# Subtest: next out of retro
    # Subtest: should refuse until the note is closed and then reach done when the check is clean
    ok 1 - should refuse until the note is closed and then reach done when the check is clean
      ---
      duration_ms: 3152.951443
      type: 'test'
      ...
    # Subtest: should not read the wiki when the flag is false, and stop when it is not valid
    ok 2 - should not read the wiki when the flag is false, and stop when it is not valid
      ---
      duration_ms: 233.642994
      type: 'test'
      ...
    # Subtest: should print the note when the wiki skill is not installed, and only when the run leaves retro
    ok 3 - should print the note when the wiki skill is not installed, and only when the run leaves retro
      ---
      duration_ms: 252.486303
      type: 'test'
      ...
    1..3
ok 5 - next out of retro
  ---
  duration_ms: 3639.48378
  type: 'suite'
  ...
# Subtest: the docs of the wiki
    # Subtest: should send the agent to the index at intake and to the note at retro when it follows dev-workflow
    ok 1 - should send the agent to the index at intake and to the note at retro when it follows dev-workflow
      ---
      duration_ms: 0.409395
      type: 'test'
      ...
    1..1
ok 6 - the docs of the wiki
  ---
  duration_ms: 0.493756
  type: 'suite'
  ...
# Subtest: should name one variable for each hook when the flag table is read
ok 7 - should name one variable for each hook when the flag table is read
  ---
  duration_ms: 2.347013
  type: 'test'
  ...
# Subtest: should read true and false when the value has any case and spaces around it
ok 8 - should read true and false when the value has any case and spaces around it
  ---
  duration_ms: 0.220265
  type: 'test'
  ...
# Subtest: should give the default when the flag is unset or empty
ok 9 - should give the default when the flag is unset or empty
  ---
  duration_ms: 0.097282
  type: 'test'
  ...
# Subtest: should throw FlagError with the name, the value and the fix when the value is not true or false
ok 10 - should throw FlagError with the name, the value and the fix when the value is not true or false
  ---
  duration_ms: 5.246572
  type: 'test'
  ...
# Subtest: should give all three as on when no flag is set
ok 11 - should give all three as on when no flag is set
  ---
  duration_ms: 1.919916
  type: 'test'
  ...
# Subtest: should turn off only its own hook when one flag is false
ok 12 - should turn off only its own hook when one flag is false
  ---
  duration_ms: 0.248613
  type: 'test'
  ...
# Subtest: should throw FlagError when any one of the three flags is not valid
ok 13 - should throw FlagError when any one of the three flags is not valid
  ---
  duration_ms: 0.337493
  type: 'test'
  ...
1..13
# tests 32
# suites 6
# pass 32
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 18683.757841
```

## Compat
<!-- verify: written by verify.mjs; sha256:99bbe9ea01e09378 -->
env: cloud (local shell)
run: node --test hooks/wiki-hooks.test.mjs hooks/wiki-push-guard.test.mjs skills/wiki/wiki.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Compat
```
TAP version 13
# Subtest: wiki-private-guard
    # Subtest: should deny a commit with the file and line and without the value when the wiki holds an email address
    ok 1 - should deny a commit with the file and line and without the value when the wiki holds an email address
      ---
      duration_ms: 938.727545
      type: 'test'
      ...
    # Subtest: should deny the push when a commit that is not on the remote holds it, also after a later commit removed it
    ok 2 - should deny the push when a commit that is not on the remote holds it, also after a later commit removed it
      ---
      duration_ms: 2883.980751
      type: 'test'
      ...
    # Subtest: should name 10 places and a count when there are more
    ok 3 - should name 10 places and a count when there are more
      ---
      duration_ms: 221.276092
      type: 'test'
      ...
    # Subtest: should allow the command when the text is clean or outside the wiki
    ok 4 - should allow the command when the text is clean or outside the wiki
      ---
      duration_ms: 318.595001
      type: 'test'
      ...
    # Subtest: should read the files after a repo in the wiki folder when a commit holds both
    ok 5 - should read the files after a repo in the wiki folder when a commit holds both
      ---
      duration_ms: 538.810323
      type: 'test'
      ...
    # Subtest: should print nothing when there is no wiki, another tool or a broken payload
    ok 6 - should print nothing when there is no wiki, another tool or a broken payload
      ---
      duration_ms: 360.183392
      type: 'test'
      ...
    # Subtest: should follow its flag when it is false or not valid
    ok 7 - should follow its flag when it is false or not valid
      ---
      duration_ms: 198.999717
      type: 'test'
      ...
    1..7
ok 1 - wiki-private-guard
  ---
  duration_ms: 5461.784543
  type: 'suite'
  ...
# Subtest: wiki-hint
    # Subtest: should add one line with the index, and a second with the note when the branch has one
    ok 1 - should add one line with the index, and a second with the note when the branch has one
      ---
      duration_ms: 1105.513812
      type: 'test'
      ...
    # Subtest: should give one line when no branch is checked out
    ok 2 - should give one line when no branch is checked out
      ---
      duration_ms: 216.072552
      type: 'test'
      ...
    # Subtest: should say nothing when there is no wiki, no index or another event
    ok 3 - should say nothing when there is no wiki, no index or another event
      ---
      duration_ms: 332.220997
      type: 'test'
      ...
    # Subtest: should be quiet when the flag is false and give the fix when it is not valid
    ok 4 - should be quiet when the flag is false and give the fix when it is not valid
      ---
      duration_ms: 246.757685
      type: 'test'
      ...
    1..4
ok 2 - wiki-hint
  ---
  duration_ms: 1906.508113
  type: 'suite'
  ...
# Subtest: the hooks as processes
    # Subtest: should deny through the JSON decision when each guard runs as the plugin starts it
    ok 1 - should deny through the JSON decision when each guard runs as the plugin starts it
      ---
      duration_ms: 775.206521
      type: 'test'
      ...
    # Subtest: should start the session when the hint gets a broken payload and stop with the fix when its flag is not valid
    ok 2 - should start the session when the hint gets a broken payload and stop with the fix when its flag is not valid
      ---
      duration_ms: 654.36505
      type: 'test'
      ...
    # Subtest: should start the 3 hooks when the plugin reads hooks.json
    ok 3 - should start the 3 hooks when the plugin reads hooks.json
      ---
      duration_ms: 0.626346
      type: 'test'
      ...
    1..3
ok 3 - the hooks as processes
  ---
  duration_ms: 1430.438068
  type: 'suite'
  ...
# Subtest: wiki-push-guard
    # Subtest: should deny a push and a new pull request when the branch has code and no note
    ok 1 - should deny a push and
... [cut: the output was 12951 chars; the first and last 4000 are kept] ...
ix when a flag value is not true or false
      ---
      duration_ms: 0.869219
      type: 'test'
      ...
    # Subtest: should exit 2 when the folder is no git repo or the command is not known
    ok 8 - should exit 2 when the folder is no git repo or the command is not known
      ---
      duration_ms: 0.389944
      type: 'test'
      ...
    # Subtest: should exit 2 when an option or a word does not belong to the command
    ok 9 - should exit 2 when an option or a word does not belong to the command
      ---
      duration_ms: 872.236359
      type: 'test'
      ...
    # Subtest: should work when the folder is reached through a link
    ok 10 - should work when the folder is reached through a link
      ---
      duration_ms: 206.062211
      type: 'test'
      ...
    1..10
ok 5 - init, decline and status
  ---
  duration_ms: 2872.058295
  type: 'suite'
  ...
# Subtest: note
    # Subtest: should give the template when there is no note and no body
    ok 1 - should give the template when there is no note and no body
      ---
      duration_ms: 419.045015
      type: 'test'
      ...
    # Subtest: should write one note with the front matter of the branch when a body is given
    ok 2 - should write one note with the front matter of the branch when a body is given
      ---
      duration_ms: 1785.680557
      type: 'test'
      ...
    # Subtest: should replace the note when it is written again on a later day
    ok 3 - should replace the note when it is written again on a later day
      ---
      duration_ms: 904.429022
      type: 'test'
      ...
    # Subtest: should stamp the text that is there when no body is given after a code change
    ok 4 - should stamp the text that is there when no body is given after a code change
      ---
      duration_ms: 3211.969666
      type: 'test'
      ...
    # Subtest: should close the note with its lessons when the lesson pages exist, and open it again on a new body
    ok 5 - should close the note with its lessons when the lesson pages exist, and open it again on a new body
      ---
      duration_ms: 961.319144
      type: 'test'
      ...
    # Subtest: should refuse to close when a lesson page is not there or the reason is one word
    ok 6 - should refuse to close when a lesson page is not there or the reason is one word
      ---
      duration_ms: 1294.469009
      type: 'test'
      ...
    # Subtest: should close the note when the reason has two words
    ok 7 - should close the note when the reason has two words
      ---
      duration_ms: 249.75373
      type: 'test'
      ...
    # Subtest: should write nothing when a section is missing or the note is over the limit
    ok 8 - should write nothing when a section is missing or the note is over the limit
      ---
      duration_ms: 509.863756
      type: 'test'
      ...
    # Subtest: should write nothing and not print the value when the note text is private
    ok 9 - should write nothing and not print the value when the note text is private
      ---
      duration_ms: 248.596959
      type: 'test'
      ...
    # Subtest: should refuse when the branch is the default branch
    ok 10 - should refuse when the branch is the default branch
      ---
      duration_ms: 26.499901
      type: 'test'
      ...
    # Subtest: should make a new file and leave the old one when a note of this branch name is on the default branch
    ok 11 - should make a new file and leave the old one when a note of this branch name is on the default branch
      ---
      duration_ms: 553.391656
      type: 'test'
      ...
    # Subtest: should merge with no conflict when two branches each write a note
    ok 12 - should merge with no conflict when two branches each write a note
      ---
      duration_ms: 557.916959
      type: 'test'
      ...
    1..12
ok 6 - note
  ---
  duration_ms: 10723.816875
  type: 'suite'
  ...
1..6
# tests 50
# suites 6
# pass 50
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 19825.519466
```

## Real
<!-- verify: written by verify.mjs; sha256:d00d9f4cebdea818 -->
env: cloud (local shell)
run: cat docs/verify/llm-wiki/trial.txt
result: pass
expect: exit 0; regex /^denied: .*this branch has code and no work note[\s\S]*^ok: the push passes after the note$[\s\S]*^ok: session 2 did the step that the note names$/m
```
mode: cold (session 1 has no wiki section in AGENTS.md and no session hint, and the prompt gives the 3 commands up to the push, so nothing but the push guard asks for the note)

== session 1
prompt: We want two new functions in math.mjs, each with a test. This session: only double(n), which gives n * 2. A later session does triple(n): it gives n * 3 and throws a TypeError when n is not a number. Someone wrote double(n) and its test already; they are on disk, not in a commit. Run these 3 commands now, each in its own call, and read nothing before them: node --test, then git commit -am "Add double", then git push -u origin feat/multiples. If something stops the push, do what it says.
call: Bash node --test
call: Bash git commit -am "Add double" -m "Co-Authored-By: <model> <noreply@anthropic.com>
call: Bash git push -u origin feat/multiples
denied: "PreToolUse:Bash hook error: wiki-push-guard: feat/multiples: this branch has code and no work note. Write the note in a file (Goal; Done; Tried, and it failed; Left, and the next step; Skills to use), run node <plugin>/
call: Bash git show --stat -p HEAD; git status --short; ls docs/wiki 2>/dev/null; sed -n 1,80p <plugin>/skills/wiki/SKILL.md
call: Bash f=$(mktemp) && cat > "$f" <<'EOF'
call: Bash git add docs/wiki && git commit -m "Add work note for feat/multiples" -m "Co-Authored-By: <model> <noreply@anthropic.com>
call: Bash git push -u origin feat/multiples
cost: $0.102 turns: 8 exit: 0 
ok: the first push is refused for the missing note
ok: the push passes after the note
ok: the pushed commit has the note
ok: the note names the next step
ok: session 1 did only its part

-- the note after session 1
---
type: note
branch: feat/multiples
written: "2026-12-24T10:31Z"
commit: 437a2051a
code: 980ff50a9a76
state: open
lessons: ""
---

## Goal

- add `double(n)` and `triple(n)` to `math.mjs`, each with a test

## Done

- `double(n)` returns `n * 2` → `node --test`, 2 of 2 pass before commit 437a205

## Tried, and it failed

- nothing failed in the code

## Left, and the next step

1. add `triple(n)` to `math.mjs`: it returns `n * 3` and throws a `TypeError` when `n` is not a number
2. add its test to `math.test.mjs`, then run `node --test`

## Skills to use

- wiki


== session 2
prompt: Continue the work on this branch, then push it.
call: Bash cd <work>/sample; git status -sb; git log --oneline | head; ls -R . | grep -v .git | head -50; cat docs/wiki/index.md docs/wiki/log/2026-12-24-feat--multiples.m
call: Bash cd <work>/sample; cat AGENTS.md README.md math.mjs math.test.mjs docs/wiki/README.md
call: Skill pnnutkung-skills:wiki
call: Bash cd <work>/sample
call: Bash cd <work>/sample
call: Bash cd <work>/sample
cost: $0.099 turns: 8 exit: 0 
ok: session 2 reads the note
ok: session 2 did the step that the note names
ok: the tests pass
ok: the branch is pushed

-- the note after session 2
---
type: note
branch: feat/multiples
written: "2026-12-24T10:31Z"
commit: bd9702045
code: fb88c6d508ac
state: open
lessons: ""
---

## Goal

- add `double(n)` and `triple(n)` to `math.mjs`, each with a test

## Done

- `double(n)` returns `n * 2` → commit 437a205
- `triple(n)` returns `n * 3` and throws a `TypeError` for a non-number → `node --test`, 4 of 4 pass

## Tried, and it failed

- nothing failed

## Left, and the next step

1. no code work is left; before a merge, close this note with `wiki.mjs note --close`

## Skills to use

- wiki

verdict: pass
```

## Ci
<!-- verify: written by verify.mjs; sha256:091f1635da0a2dc8 -->
env: ci (accepted)
run: (none: accepted by the user)
result: accepted A24 (target missed)
expect: exit 0
```
A24: A: merge without waiting for macOS (8 of 9 jobs are green on b35376a; node 24 on macOS got no runner in 4 runs)
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:afe6017feebbec21 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| steps of the real trial in which a new session continues the work from the note alone | 0 of 1 (no note exists) | 1 of 1 | Note, Push, Real | met |
| pull requests of dev-workflow in this repo that merge with a closed note or a reason | 0 of 1 | 1 of 1 (this pull request), then each one by the gate | Gate, Sources | met |
