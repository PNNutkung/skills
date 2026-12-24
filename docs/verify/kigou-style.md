# Verify: kigou-style (ADR 0037)

## Rule
<!-- verify: written by verify.mjs; sha256:c98961796b3e69a6 -->
env: cloud (local shell)
run: node --test hooks/reply-style.kigou.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Rule
```
TAP version 13
# Subtest: the rule text in a session
    # Subtest: should open with the 3 original sentences when the Kigou section is read
    ok 1 - should open with the 3 original sentences when the Kigou section is read
      ---
      duration_ms: 1.45169
      type: 'test'
      ...
    # Subtest: should give each symbol its one meaning when the symbols are listed
    ok 2 - should give each symbol its one meaning when the symbols are listed
      ---
      duration_ms: 0.323571
      type: 'test'
      ...
    # Subtest: should lose the 3 sentences and the symbols when the section is left out
    ok 3 - should lose the 3 sentences and the symbols when the section is left out
      ---
      duration_ms: 0.260767
      type: 'test'
      ...
    # Subtest: should name every kind of text for people when the section says where the layout applies
    ok 4 - should name every kind of text for people when the section says where the layout applies
      ---
      duration_ms: 0.379839
      type: 'test'
      ...
    # Subtest: should name the texts that stay as they are when the section says where the layout does not apply
    ok 5 - should name the texts that stay as they are when the section says where the layout does not apply
      ---
      duration_ms: 0.186784
      type: 'test'
      ...
    # Subtest: should keep a line that a tool reads free of symbols when the section lists the fixed lines
    ok 6 - should keep a line that a tool reads free of symbols when the section lists the fixed lines
      ---
      duration_ms: 0.099883
      type: 'test'
      ...
    # Subtest: should say that a heading stays plain when the section speaks of headings
    ok 7 - should say that a heading stays plain when the section speaks of headings
      ---
      duration_ms: 0.19771
      type: 'test'
      ...
    # Subtest: should ask for a full short sentence when a line is a reason, a result or an instruction
    ok 8 - should ask for a full short sentence when a line is a reason, a result or an instruction
      ---
      duration_ms: 0.19743
      type: 'test'
      ...
    # Subtest: should allow a phrase when a line is a label and a value
    ok 9 - should allow a phrase when a line is a label and a value
      ---
      duration_ms: 0.129957
      type: 'test'
      ...
    # Subtest: should ask for a normal list when people read the Markdown file on GitHub
    ok 10 - should ask for a normal list when people read the Markdown file on GitHub
      ---
      duration_ms: 0.213077
      type: 'test'
      ...
    # Subtest: should say that GitHub keeps the lines when the text is an issue, a pull request body or a comment
    ok 11 - should say that GitHub keeps the lines when the text is an issue, a pull request body or a comment
      ---
      duration_ms: 0.094354
      type: 'test'
      ...
    # Subtest: should not speak of joined lines or label lines when the section is left out
    ok 12 - should not speak of joined lines or label lines when the section is left out
      ---
      duration_ms: 0.079032
      type: 'test'
      ...
    # Subtest: should keep the short-sentence rules when the section is left out
    ok 13 - should keep the short-sentence rules when the section is left out
      ---
      duration_ms: 0.133668
      type: 'test'
      ...
    1..13
ok 1 - the rule text in a session
  ---
  duration_ms: 4.44543
  type: 'suite'
  ...
# Subtest: leaving the Kigou section out
    # Subtest: should drop only the section up to the next heading of level 2 when the text has one
    ok 1 - should drop only the section up to the next heading of level 2 when the text has one
      ---
      duration_ms: 0.057185
      type: 'test'
      ...
    # Subtest: should drop the section to the end when no heading follows it
    ok 2 - should drop the section to the end when no heading follows it
      ---
      duration_ms: 0.059739
      type: 'test'
      ...
    # Subtest: should return the text unchanged when it has no such section
    ok 3 - should return the text unchanged when it has no such section
      ---
      duration_ms: 0.044117
      type: 'test'
      ...
    # Subtest: should keep every other line of the real rule when the section is dropped
    ok 4 - should keep every other line of the real rule when the section is dropped
      ---
      duration_ms: 0.050847
      type: 'test'
      ...
    1..4
ok 2 - leaving the Kigou section out
  ---
  duration_ms: 0.273874
  type: 'suite'
  ...
# Subtest: setting the two flags of the hook
    # Subtest: should inject the whole rule when the Kigou flag is true in any case, or blank
    ok 1 - should inject the whole rule when the Kigou flag is true in any case, or blank
      ---
      duration_ms: 0.696593
      type: 'test'
      ...
    # Subtest: should inject the rule without the section when the Kigou flag is false in any case
    ok 2 - should inject the rule without the section when the Kigou flag is false in any case
      ---
      duration_ms: 0.19717
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag, the value and the fix when either flag is not valid
    ok 3 - should exit 2 and name the flag, the value and the fix when either flag is not valid
      ---
      duration_ms: 0.239152
      type: 'test'
      ...
    # Subtest: should add nothing when the reply-style flag is false whatever the Kigou flag says
    ok 4 - should add nothing when the reply-style flag is false whatever the Kigou flag says
      ---
      duration_ms: 0.765972
      type: 'test'
      ...
    # Subtest: should ignore a bad Kigou flag when the event is not a session start
    ok 5 - should ignore a bad Kigou flag when the event is not a session start
      ---
      duration_ms: 0.060126
      type: 'test'
      ...
    # Subtest: should read the Kigou flag from the environment when the hook runs as a process
    ok 6 - should read the Kigou flag from the environment when the hook runs as a process
      ---
      duration_ms: 31.197978
      type: 'test'
      ...
    1..6
ok 3 - setting the two flags of the hook
  ---
  duration_ms: 33.334792
  type: 'suite'
  ...
# Subtest: the links to the layout
    # Subtest: should name the Kigou layout on the reply-style line when a SKILL.md is read
    ok 1 - should name the Kigou layout on the reply-style line when a SKILL.md is read
      ---
      duration_ms: 0.812479
      type: 'test'
      ...
    # Subtest: should link the rule in every SKILL.md when the file names the layout
    ok 2 - should link the rule in every SKILL.md when the file names the layout
      ---
      duration_ms: 2.187963
      type: 'test'
      ...
    # Subtest: should keep every SKILL.md under its size cap when the layout is named in it
    ok 3 - should keep every SKILL.md under its size cap when the layout is named in it
      ---
      duration_ms: 0.950952
      type: 'test'
      ...
    # Subtest: should have a row with the values and the default when the README flags table is read
    ok 4 - should have a row with the values and the default when the README flags table is read
      ---
      duration_ms: 0.798592
      type: 'test'
      ...
    1..4
ok 4 - the links to the layout
  ---
  duration_ms: 4.89276
  type: 'suite'
  ...
1..4
# tests 27
# suites 4
# pass 27
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 118.480251
```

## Scope
<!-- verify: written by verify.mjs; sha256:00b1a4fcb3be778c -->
env: cloud (local shell)
run: node --test hooks/reply-style.kigou.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Scope
```
TAP version 13
# Subtest: the rule text in a session
    # Subtest: should open with the 3 original sentences when the Kigou section is read
    ok 1 - should open with the 3 original sentences when the Kigou section is read
      ---
      duration_ms: 1.454257
      type: 'test'
      ...
    # Subtest: should give each symbol its one meaning when the symbols are listed
    ok 2 - should give each symbol its one meaning when the symbols are listed
      ---
      duration_ms: 0.319857
      type: 'test'
      ...
    # Subtest: should lose the 3 sentences and the symbols when the section is left out
    ok 3 - should lose the 3 sentences and the symbols when the section is left out
      ---
      duration_ms: 0.259382
      type: 'test'
      ...
    # Subtest: should name every kind of text for people when the section says where the layout applies
    ok 4 - should name every kind of text for people when the section says where the layout applies
      ---
      duration_ms: 0.336223
      type: 'test'
      ...
    # Subtest: should name the texts that stay as they are when the section says where the layout does not apply
    ok 5 - should name the texts that stay as they are when the section says where the layout does not apply
      ---
      duration_ms: 0.178964
      type: 'test'
      ...
    # Subtest: should keep a line that a tool reads free of symbols when the section lists the fixed lines
    ok 6 - should keep a line that a tool reads free of symbols when the section lists the fixed lines
      ---
      duration_ms: 0.099029
      type: 'test'
      ...
    # Subtest: should say that a heading stays plain when the section speaks of headings
    ok 7 - should say that a heading stays plain when the section speaks of headings
      ---
      duration_ms: 0.141252
      type: 'test'
      ...
    # Subtest: should ask for a full short sentence when a line is a reason, a result or an instruction
    ok 8 - should ask for a full short sentence when a line is a reason, a result or an instruction
      ---
      duration_ms: 0.260396
      type: 'test'
      ...
    # Subtest: should allow a phrase when a line is a label and a value
    ok 9 - should allow a phrase when a line is a label and a value
      ---
      duration_ms: 0.133915
      type: 'test'
      ...
    # Subtest: should ask for a normal list when people read the Markdown file on GitHub
    ok 10 - should ask for a normal list when people read the Markdown file on GitHub
      ---
      duration_ms: 0.217039
      type: 'test'
      ...
    # Subtest: should say that GitHub keeps the lines when the text is an issue, a pull request body or a comment
    ok 11 - should say that GitHub keeps the lines when the text is an issue, a pull request body or a comment
      ---
      duration_ms: 0.099745
      type: 'test'
      ...
    # Subtest: should not speak of joined lines or label lines when the section is left out
    ok 12 - should not speak of joined lines or label lines when the section is left out
      ---
      duration_ms: 0.080671
      type: 'test'
      ...
    # Subtest: should keep the short-sentence rules when the section is left out
    ok 13 - should keep the short-sentence rules when the section is left out
      ---
      duration_ms: 0.067225
      type: 'test'
      ...
    1..13
ok 1 - the rule text in a session
  ---
  duration_ms: 4.446281
  type: 'suite'
  ...
# Subtest: leaving the Kigou section out
    # Subtest: should drop only the section up to the next heading of level 2 when the text has one
    ok 1 - should drop only the section up to the next heading of level 2 when the text has one
      ---
      duration_ms: 0.057319
      type: 'test'
      ...
    # Subtest: should drop the section to the end when no heading follows it
    ok 2 - should drop the section to the end when no heading follows it
      ---
      duration_ms: 0.058837
      type: 'test'
      ...
    # Subtest: should return the text unchanged when it has no such section
    ok 3 - should return the text unchanged when it has no such section
      ---
      duration_ms: 0.043575
      type: 'test'
      ...
    # Subtest: should keep every other line of the real rule when the section is dropped
    ok 4 - should keep every other line of the real rule when the section is dropped
      ---
      duration_ms: 0.049777
      type: 'test'
      ...
    1..4
ok 2 - leaving the Kigou section out
  ---
  duration_ms: 0.272082
  type: 'suite'
  ...
# Subtest: setting the two flags of the hook
    # Subtest: should inject the whole rule when the Kigou flag is true in any case, or blank
    ok 1 - should inject the whole rule when the Kigou flag is true in any case, or blank
      ---
      duration_ms: 0.251379
      type: 'test'
      ...
    # Subtest: should inject the rule without the section when the Kigou flag is false in any case
    ok 2 - should inject the rule without the section when the Kigou flag is false in any case
      ---
      duration_ms: 0.183464
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag, the value and the fix when either flag is not valid
    ok 3 - should exit 2 and name the flag, the value and the fix when either flag is not valid
      ---
      duration_ms: 0.227722
      type: 'test'
      ...
    # Subtest: should add nothing when the reply-style flag is false whatever the Kigou flag says
    ok 4 - should add nothing when the reply-style flag is false whatever the Kigou flag says
      ---
      duration_ms: 0.424371
      type: 'test'
      ...
    # Subtest: should ignore a bad Kigou flag when the event is not a session start
    ok 5 - should ignore a bad Kigou flag when the event is not a session start
      ---
      duration_ms: 0.1077
      type: 'test'
      ...
    # Subtest: should read the Kigou flag from the environment when the hook runs as a process
    ok 6 - should read the Kigou flag from the environment when the hook runs as a process
      ---
      duration_ms: 24.492998
      type: 'test'
      ...
    1..6
ok 3 - setting the two flags of the hook
  ---
  duration_ms: 25.827124
  type: 'suite'
  ...
# Subtest: the links to the layout
    # Subtest: should name the Kigou layout on the reply-style line when a SKILL.md is read
    ok 1 - should name the Kigou layout on the reply-style line when a SKILL.md is read
      ---
      duration_ms: 0.803097
      type: 'test'
      ...
    # Subtest: should link the rule in every SKILL.md when the file names the layout
    ok 2 - should link the rule in every SKILL.md when the file names the layout
      ---
      duration_ms: 0.610995
      type: 'test'
      ...
    # Subtest: should keep every SKILL.md under its size cap when the layout is named in it
    ok 3 - should keep every SKILL.md under its size cap when the layout is named in it
      ---
      duration_ms: 0.763265
      type: 'test'
      ...
    # Subtest: should have a row with the values and the default when the README flags table is read
    ok 4 - should have a row with the values and the default when the README flags table is read
      ---
      duration_ms: 0.228348
      type: 'test'
      ...
    1..4
ok 4 - the links to the layout
  ---
  duration_ms: 2.518794
  type: 'suite'
  ...
1..4
# tests 27
# suites 4
# pass 27
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 119.889798
```

## Links
<!-- verify: written by verify.mjs; sha256:f07677243f563dd3 -->
env: cloud (local shell)
run: node --test hooks/reply-style.kigou.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Links
```
TAP version 13
# Subtest: the rule text in a session
    # Subtest: should open with the 3 original sentences when the Kigou section is read
    ok 1 - should open with the 3 original sentences when the Kigou section is read
      ---
      duration_ms: 1.664679
      type: 'test'
      ...
    # Subtest: should give each symbol its one meaning when the symbols are listed
    ok 2 - should give each symbol its one meaning when the symbols are listed
      ---
      duration_ms: 0.848396
      type: 'test'
      ...
    # Subtest: should lose the 3 sentences and the symbols when the section is left out
    ok 3 - should lose the 3 sentences and the symbols when the section is left out
      ---
      duration_ms: 0.215437
      type: 'test'
      ...
    # Subtest: should name every kind of text for people when the section says where the layout applies
    ok 4 - should name every kind of text for people when the section says where the layout applies
      ---
      duration_ms: 0.322148
      type: 'test'
      ...
    # Subtest: should name the texts that stay as they are when the section says where the layout does not apply
    ok 5 - should name the texts that stay as they are when the section says where the layout does not apply
      ---
      duration_ms: 0.232708
      type: 'test'
      ...
    # Subtest: should keep a line that a tool reads free of symbols when the section lists the fixed lines
    ok 6 - should keep a line that a tool reads free of symbols when the section lists the fixed lines
      ---
      duration_ms: 0.120877
      type: 'test'
      ...
    # Subtest: should say that a heading stays plain when the section speaks of headings
    ok 7 - should say that a heading stays plain when the section speaks of headings
      ---
      duration_ms: 0.151783
      type: 'test'
      ...
    # Subtest: should ask for a full short sentence when a line is a reason, a result or an instruction
    ok 8 - should ask for a full short sentence when a line is a reason, a result or an instruction
      ---
      duration_ms: 0.188171
      type: 'test'
      ...
    # Subtest: should allow a phrase when a line is a label and a value
    ok 9 - should allow a phrase when a line is a label and a value
      ---
      duration_ms: 0.129492
      type: 'test'
      ...
    # Subtest: should ask for a normal list when people read the Markdown file on GitHub
    ok 10 - should ask for a normal list when people read the Markdown file on GitHub
      ---
      duration_ms: 0.208334
      type: 'test'
      ...
    # Subtest: should say that GitHub keeps the lines when the text is an issue, a pull request body or a comment
    ok 11 - should say that GitHub keeps the lines when the text is an issue, a pull request body or a comment
      ---
      duration_ms: 0.114083
      type: 'test'
      ...
    # Subtest: should not speak of joined lines or label lines when the section is left out
    ok 12 - should not speak of joined lines or label lines when the section is left out
      ---
      duration_ms: 0.083414
      type: 'test'
      ...
    # Subtest: should keep the short-sentence rules when the section is left out
    ok 13 - should keep the short-sentence rules when the section is left out
      ---
      duration_ms: 0.066588
      type: 'test'
      ...
    1..13
ok 1 - the rule text in a session
  ---
  duration_ms: 5.142922
  type: 'suite'
  ...
# Subtest: leaving the Kigou section out
    # Subtest: should drop only the section up to the next heading of level 2 when the text has one
    ok 1 - should drop only the section up to the next heading of level 2 when the text has one
      ---
      duration_ms: 0.061987
      type: 'test'
      ...
    # Subtest: should drop the section to the end when no heading follows it
    ok 2 - should drop the section to the end when no heading follows it
      ---
      duration_ms: 0.059038
      type: 'test'
      ...
    # Subtest: should return the text unchanged when it has no such section
    ok 3 - should return the text unchanged when it has no such section
      ---
      duration_ms: 0.043684
      type: 'test'
      ...
    # Subtest: should keep every other line of the real rule when the section is dropped
    ok 4 - should keep every other line of the real rule when the section is dropped
      ---
      duration_ms: 0.049756
      type: 'test'
      ...
    1..4
ok 2 - leaving the Kigou section out
  ---
  duration_ms: 0.277135
  type: 'suite'
  ...
# Subtest: setting the two flags of the hook
    # Subtest: should inject the whole rule when the Kigou flag is true in any case, or blank
    ok 1 - should inject the whole rule when the Kigou flag is true in any case, or blank
      ---
      duration_ms: 0.224671
      type: 'test'
      ...
    # Subtest: should inject the rule without the section when the Kigou flag is false in any case
    ok 2 - should inject the rule without the section when the Kigou flag is false in any case
      ---
      duration_ms: 0.188202
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag, the value and the fix when either flag is not valid
    ok 3 - should exit 2 and name the flag, the value and the fix when either flag is not valid
      ---
      duration_ms: 0.233644
      type: 'test'
      ...
    # Subtest: should add nothing when the reply-style flag is false whatever the Kigou flag says
    ok 4 - should add nothing when the reply-style flag is false whatever the Kigou flag says
      ---
      duration_ms: 0.49675
      type: 'test'
      ...
    # Subtest: should ignore a bad Kigou flag when the event is not a session start
    ok 5 - should ignore a bad Kigou flag when the event is not a session start
      ---
      duration_ms: 0.046143
      type: 'test'
      ...
    # Subtest: should read the Kigou flag from the environment when the hook runs as a process
    ok 6 - should read the Kigou flag from the environment when the hook runs as a process
      ---
      duration_ms: 36.864235
      type: 'test'
      ...
    1..6
ok 3 - setting the two flags of the hook
  ---
  duration_ms: 38.667483
  type: 'suite'
  ...
# Subtest: the links to the layout
    # Subtest: should name the Kigou layout on the reply-style line when a SKILL.md is read
    ok 1 - should name the Kigou layout on the reply-style line when a SKILL.md is read
      ---
      duration_ms: 0.771318
      type: 'test'
      ...
    # Subtest: should link the rule in every SKILL.md when the file names the layout
    ok 2 - should link the rule in every SKILL.md when the file names the layout
      ---
      duration_ms: 0.610411
      type: 'test'
      ...
    # Subtest: should keep every SKILL.md under its size cap when the layout is named in it
    ok 3 - should keep every SKILL.md under its size cap when the layout is named in it
      ---
      duration_ms: 3.778151
      type: 'test'
      ...
    # Subtest: should have a row with the values and the default when the README flags table is read
    ok 4 - should have a row with the values and the default when the README flags table is read
      ---
      duration_ms: 0.171729
      type: 'test'
      ...
    1..4
ok 4 - the links to the layout
  ---
  duration_ms: 5.455063
  type: 'suite'
  ...
1..4
# tests 27
# suites 4
# pass 27
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 127.476732
```

## Heading
<!-- verify: written by verify.mjs; sha256:b9b8a5e13da4b498 -->
env: cloud (local shell)
run: node --test skills/ticket-writer/layout.cli.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Heading
```
TAP version 13
# Subtest: checking a ticket with dense text
    # Subtest: should pass and name each dense block when the ticket has the 4 sections
    ok 1 - should pass and name each dense block when the ticket has the 4 sections
      ---
      duration_ms: 3.240101
      type: 'test'
      ...
    # Subtest: should keep the errors and exit 1 when the ticket has a dense block and no sections
    ok 2 - should keep the errors and exit 1 when the ticket has a dense block and no sections
      ---
      duration_ms: 1.062517
      type: 'test'
      ...
    # Subtest: should leave the warnings key out when no block is over the limit
    ok 3 - should leave the warnings key out when no block is over the limit
      ---
      duration_ms: 0.782299
      type: 'test'
      ...
    1..3
ok 1 - checking a ticket with dense text
  ---
  duration_ms: 5.784297
  type: 'suite'
  ...
# Subtest: checking an old ticket
    # Subtest: should give the same result as before when the only long text is the original notes
    ok 1 - should give the same result as before when the only long text is the original notes
      ---
      duration_ms: 0.765293
      type: 'test'
      ...
    # Subtest: should still refuse an old ticket when a section is missing
    ok 2 - should still refuse an old ticket when a section is missing
      ---
      duration_ms: 4.095493
      type: 'test'
      ...
    # Subtest: should still pass when an old ticket is one dense paragraph a section
    ok 3 - should still pass when an old ticket is one dense paragraph a section
      ---
      duration_ms: 0.921931
      type: 'test'
      ...
    1..3
ok 2 - checking an old ticket
  ---
  duration_ms: 5.987894
  type: 'suite'
  ...
# Subtest: setting the Kigou flag for issue-check
    # Subtest: should warn when the flag is true or blank
    ok 1 - should warn when the flag is true or blank
      ---
      duration_ms: 2.205443
      type: 'test'
      ...
    # Subtest: should give no warnings when the flag is false
    ok 2 - should give no warnings when the flag is false
      ---
      duration_ms: 0.679886
      type: 'test'
      ...
    # Subtest: should exit 2 with the flag, the value and the fix when the flag has another value
    ok 3 - should exit 2 with the flag, the value and the fix when the flag has another value
      ---
      duration_ms: 0.597034
      type: 'test'
      ...
    1..3
ok 3 - setting the Kigou flag for issue-check
  ---
  duration_ms: 3.654661
  type: 'suite'
  ...
# Subtest: writing a ticket with Kigou lines
    # Subtest: should pass the check and the guard when the Kigou lines are under plain headings
    ok 1 - should pass the check and the guard when the Kigou lines are under plain headings
      ---
      duration_ms: 1.32624
      type: 'test'
      ...
    # Subtest: should fail the check and the guard when a heading itself holds a symbol
    ok 2 - should fail the check and the guard when a heading itself holds a symbol
      ---
      duration_ms: 0.682739
      type: 'test'
      ...
    # Subtest: should pass the check and the guard when the headings are Thai and every section has Kigou lines
    ok 3 - should pass the check and the guard when the headings are Thai and every section has Kigou lines
      ---
      duration_ms: 4.584099
      type: 'test'
      ...
    1..3
ok 4 - writing a ticket with Kigou lines
  ---
  duration_ms: 6.721572
  type: 'suite'
  ...
# Subtest: running the command as a process
    # Subtest: should print one JSON line with the warnings and exit 0 when the flag is not set
    ok 1 - should print one JSON line with the warnings and exit 0 when the flag is not set
      ---
      duration_ms: 46.960039
      type: 'test'
      ...
    1..1
ok 5 - running the command as a process
  ---
  duration_ms: 47.029638
  type: 'suite'
  ...
1..5
# tests 13
# suites 5
# pass 13
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 153.120853
```

## Phrase
<!-- verify: written by verify.mjs; sha256:94bc5272ad4f3237 -->
env: cloud (local shell)
run: node --test hooks/reply-style.kigou.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Phrase
```
TAP version 13
# Subtest: the rule text in a session
    # Subtest: should open with the 3 original sentences when the Kigou section is read
    ok 1 - should open with the 3 original sentences when the Kigou section is read
      ---
      duration_ms: 1.585614
      type: 'test'
      ...
    # Subtest: should give each symbol its one meaning when the symbols are listed
    ok 2 - should give each symbol its one meaning when the symbols are listed
      ---
      duration_ms: 0.32955
      type: 'test'
      ...
    # Subtest: should lose the 3 sentences and the symbols when the section is left out
    ok 3 - should lose the 3 sentences and the symbols when the section is left out
      ---
      duration_ms: 0.271704
      type: 'test'
      ...
    # Subtest: should name every kind of text for people when the section says where the layout applies
    ok 4 - should name every kind of text for people when the section says where the layout applies
      ---
      duration_ms: 0.328208
      type: 'test'
      ...
    # Subtest: should name the texts that stay as they are when the section says where the layout does not apply
    ok 5 - should name the texts that stay as they are when the section says where the layout does not apply
      ---
      duration_ms: 0.17867
      type: 'test'
      ...
    # Subtest: should keep a line that a tool reads free of symbols when the section lists the fixed lines
    ok 6 - should keep a line that a tool reads free of symbols when the section lists the fixed lines
      ---
      duration_ms: 0.099972
      type: 'test'
      ...
    # Subtest: should say that a heading stays plain when the section speaks of headings
    ok 7 - should say that a heading stays plain when the section speaks of headings
      ---
      duration_ms: 0.21422
      type: 'test'
      ...
    # Subtest: should ask for a full short sentence when a line is a reason, a result or an instruction
    ok 8 - should ask for a full short sentence when a line is a reason, a result or an instruction
      ---
      duration_ms: 0.38849
      type: 'test'
      ...
    # Subtest: should allow a phrase when a line is a label and a value
    ok 9 - should allow a phrase when a line is a label and a value
      ---
      duration_ms: 0.187647
      type: 'test'
      ...
    # Subtest: should ask for a normal list when people read the Markdown file on GitHub
    ok 10 - should ask for a normal list when people read the Markdown file on GitHub
      ---
      duration_ms: 0.285267
      type: 'test'
      ...
    # Subtest: should say that GitHub keeps the lines when the text is an issue, a pull request body or a comment
    ok 11 - should say that GitHub keeps the lines when the text is an issue, a pull request body or a comment
      ---
      duration_ms: 0.114187
      type: 'test'
      ...
    # Subtest: should not speak of joined lines or label lines when the section is left out
    ok 12 - should not speak of joined lines or label lines when the section is left out
      ---
      duration_ms: 0.086183
      type: 'test'
      ...
    # Subtest: should keep the short-sentence rules when the section is left out
    ok 13 - should keep the short-sentence rules when the section is left out
      ---
      duration_ms: 0.068836
      type: 'test'
      ...
    1..13
ok 1 - the rule text in a session
  ---
  duration_ms: 4.87532
  type: 'suite'
  ...
# Subtest: leaving the Kigou section out
    # Subtest: should drop only the section up to the next heading of level 2 when the text has one
    ok 1 - should drop only the section up to the next heading of level 2 when the text has one
      ---
      duration_ms: 0.052535
      type: 'test'
      ...
    # Subtest: should drop the section to the end when no heading follows it
    ok 2 - should drop the section to the end when no heading follows it
      ---
      duration_ms: 0.056991
      type: 'test'
      ...
    # Subtest: should return the text unchanged when it has no such section
    ok 3 - should return the text unchanged when it has no such section
      ---
      duration_ms: 0.044258
      type: 'test'
      ...
    # Subtest: should keep every other line of the real rule when the section is dropped
    ok 4 - should keep every other line of the real rule when the section is dropped
      ---
      duration_ms: 0.050864
      type: 'test'
      ...
    1..4
ok 2 - leaving the Kigou section out
  ---
  duration_ms: 0.265312
  type: 'suite'
  ...
# Subtest: setting the two flags of the hook
    # Subtest: should inject the whole rule when the Kigou flag is true in any case, or blank
    ok 1 - should inject the whole rule when the Kigou flag is true in any case, or blank
      ---
      duration_ms: 0.72635
      type: 'test'
      ...
    # Subtest: should inject the rule without the section when the Kigou flag is false in any case
    ok 2 - should inject the rule without the section when the Kigou flag is false in any case
      ---
      duration_ms: 0.191268
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag, the value and the fix when either flag is not valid
    ok 3 - should exit 2 and name the flag, the value and the fix when either flag is not valid
      ---
      duration_ms: 0.233747
      type: 'test'
      ...
    # Subtest: should add nothing when the reply-style flag is false whatever the Kigou flag says
    ok 4 - should add nothing when the reply-style flag is false whatever the Kigou flag says
      ---
      duration_ms: 0.491172
      type: 'test'
      ...
    # Subtest: should ignore a bad Kigou flag when the event is not a session start
    ok 5 - should ignore a bad Kigou flag when the event is not a session start
      ---
      duration_ms: 0.049023
      type: 'test'
      ...
    # Subtest: should read the Kigou flag from the environment when the hook runs as a process
    ok 6 - should read the Kigou flag from the environment when the hook runs as a process
      ---
      duration_ms: 26.409733
      type: 'test'
      ...
    1..6
ok 3 - setting the two flags of the hook
  ---
  duration_ms: 28.247863
  type: 'suite'
  ...
# Subtest: the links to the layout
    # Subtest: should name the Kigou layout on the reply-style line when a SKILL.md is read
    ok 1 - should name the Kigou layout on the reply-style line when a SKILL.md is read
      ---
      duration_ms: 0.664104
      type: 'test'
      ...
    # Subtest: should link the rule in every SKILL.md when the file names the layout
    ok 2 - should link the rule in every SKILL.md when the file names the layout
      ---
      duration_ms: 0.937776
      type: 'test'
      ...
    # Subtest: should keep every SKILL.md under its size cap when the layout is named in it
    ok 3 - should keep every SKILL.md under its size cap when the layout is named in it
      ---
      duration_ms: 1.467348
      type: 'test'
      ...
    # Subtest: should have a row with the values and the default when the README flags table is read
    ok 4 - should have a row with the values and the default when the README flags table is read
      ---
      duration_ms: 0.176257
      type: 'test'
      ...
    1..4
ok 4 - the links to the layout
  ---
  duration_ms: 3.360563
  type: 'suite'
  ...
1..4
# tests 27
# suites 4
# pass 27
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 102.173466
```

## Page
<!-- verify: written by verify.mjs; sha256:fd11957f5021ef04 -->
env: cloud (local shell)
run: node /tmp/claude-0/-home-user/7cb339b1-74d6-5c57-ab8e-3a4205f82af2/scratchpad/vshot.js page
result: pass
expect: exit 0; text "6 rows, 1 wrap, 0 with text not beside its symbol, 0 HTML tags from the text, saved page.png"
```
6 rows, 1 wrap, 0 with text not beside its symbol, 0 HTML tags from the text, saved page.png
```

## Report
<!-- verify: written by verify.mjs; sha256:60ad82b43adb6e18 -->
env: cloud (local shell)
run: node /tmp/claude-0/-home-user/7cb339b1-74d6-5c57-ab8e-3a4205f82af2/scratchpad/vshot.js report
result: pass
expect: exit 0; regex /^\d\d rows, [1-9]\d* wrap, 0 with text not beside its symbol, 0 HTML tags from the text, saved report\.png$/m
```
22 rows, 3 wrap, 0 with text not beside its symbol, 0 HTML tags from the text, saved report.png
```

## Same
<!-- verify: written by verify.mjs; sha256:dc21aebb14f16e6b -->
env: cloud (local shell)
run: node docs/verify/kigou-style/same.mjs pages df08a41
result: pass
expect: exit 0; regex /^\d{3} pages compared with df08a41, 0 differ$/m
```
293 pages compared with df08a41, 0 differ
```

## MdFile
<!-- verify: written by verify.mjs; sha256:d3d26ca02b05b944 -->
env: cloud (local shell)
run: node --test hooks/reply-style.kigou.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with MdFile
```
TAP version 13
# Subtest: the rule text in a session
    # Subtest: should open with the 3 original sentences when the Kigou section is read
    ok 1 - should open with the 3 original sentences when the Kigou section is read
      ---
      duration_ms: 1.374505
      type: 'test'
      ...
    # Subtest: should give each symbol its one meaning when the symbols are listed
    ok 2 - should give each symbol its one meaning when the symbols are listed
      ---
      duration_ms: 0.391032
      type: 'test'
      ...
    # Subtest: should lose the 3 sentences and the symbols when the section is left out
    ok 3 - should lose the 3 sentences and the symbols when the section is left out
      ---
      duration_ms: 0.211451
      type: 'test'
      ...
    # Subtest: should name every kind of text for people when the section says where the layout applies
    ok 4 - should name every kind of text for people when the section says where the layout applies
      ---
      duration_ms: 0.388309
      type: 'test'
      ...
    # Subtest: should name the texts that stay as they are when the section says where the layout does not apply
    ok 5 - should name the texts that stay as they are when the section says where the layout does not apply
      ---
      duration_ms: 0.190434
      type: 'test'
      ...
    # Subtest: should keep a line that a tool reads free of symbols when the section lists the fixed lines
    ok 6 - should keep a line that a tool reads free of symbols when the section lists the fixed lines
      ---
      duration_ms: 0.163699
      type: 'test'
      ...
    # Subtest: should say that a heading stays plain when the section speaks of headings
    ok 7 - should say that a heading stays plain when the section speaks of headings
      ---
      duration_ms: 0.156312
      type: 'test'
      ...
    # Subtest: should ask for a full short sentence when a line is a reason, a result or an instruction
    ok 8 - should ask for a full short sentence when a line is a reason, a result or an instruction
      ---
      duration_ms: 0.187634
      type: 'test'
      ...
    # Subtest: should allow a phrase when a line is a label and a value
    ok 9 - should allow a phrase when a line is a label and a value
      ---
      duration_ms: 0.127958
      type: 'test'
      ...
    # Subtest: should ask for a normal list when people read the Markdown file on GitHub
    ok 10 - should ask for a normal list when people read the Markdown file on GitHub
      ---
      duration_ms: 0.206737
      type: 'test'
      ...
    # Subtest: should say that GitHub keeps the lines when the text is an issue, a pull request body or a comment
    ok 11 - should say that GitHub keeps the lines when the text is an issue, a pull request body or a comment
      ---
      duration_ms: 0.16506
      type: 'test'
      ...
    # Subtest: should not speak of joined lines or label lines when the section is left out
    ok 12 - should not speak of joined lines or label lines when the section is left out
      ---
      duration_ms: 0.092899
      type: 'test'
      ...
    # Subtest: should keep the short-sentence rules when the section is left out
    ok 13 - should keep the short-sentence rules when the section is left out
      ---
      duration_ms: 0.067504
      type: 'test'
      ...
    1..13
ok 1 - the rule text in a session
  ---
  duration_ms: 4.491505
  type: 'suite'
  ...
# Subtest: leaving the Kigou section out
    # Subtest: should drop only the section up to the next heading of level 2 when the text has one
    ok 1 - should drop only the section up to the next heading of level 2 when the text has one
      ---
      duration_ms: 0.053407
      type: 'test'
      ...
    # Subtest: should drop the section to the end when no heading follows it
    ok 2 - should drop the section to the end when no heading follows it
      ---
      duration_ms: 0.056192
      type: 'test'
      ...
    # Subtest: should return the text unchanged when it has no such section
    ok 3 - should return the text unchanged when it has no such section
      ---
      duration_ms: 0.044439
      type: 'test'
      ...
    # Subtest: should keep every other line of the real rule when the section is dropped
    ok 4 - should keep every other line of the real rule when the section is dropped
      ---
      duration_ms: 0.564635
      type: 'test'
      ...
    1..4
ok 2 - leaving the Kigou section out
  ---
  duration_ms: 0.797215
  type: 'suite'
  ...
# Subtest: setting the two flags of the hook
    # Subtest: should inject the whole rule when the Kigou flag is true in any case, or blank
    ok 1 - should inject the whole rule when the Kigou flag is true in any case, or blank
      ---
      duration_ms: 0.18652
      type: 'test'
      ...
    # Subtest: should inject the rule without the section when the Kigou flag is false in any case
    ok 2 - should inject the rule without the section when the Kigou flag is false in any case
      ---
      duration_ms: 0.165504
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag, the value and the fix when either flag is not valid
    ok 3 - should exit 2 and name the flag, the value and the fix when either flag is not valid
      ---
      duration_ms: 0.227985
      type: 'test'
      ...
    # Subtest: should add nothing when the reply-style flag is false whatever the Kigou flag says
    ok 4 - should add nothing when the reply-style flag is false whatever the Kigou flag says
      ---
      duration_ms: 0.50296
      type: 'test'
      ...
    # Subtest: should ignore a bad Kigou flag when the event is not a session start
    ok 5 - should ignore a bad Kigou flag when the event is not a session start
      ---
      duration_ms: 0.097559
      type: 'test'
      ...
    # Subtest: should read the Kigou flag from the environment when the hook runs as a process
    ok 6 - should read the Kigou flag from the environment when the hook runs as a process
      ---
      duration_ms: 26.944556
      type: 'test'
      ...
    1..6
ok 3 - setting the two flags of the hook
  ---
  duration_ms: 28.253164
  type: 'suite'
  ...
# Subtest: the links to the layout
    # Subtest: should name the Kigou layout on the reply-style line when a SKILL.md is read
    ok 1 - should name the Kigou layout on the reply-style line when a SKILL.md is read
      ---
      duration_ms: 0.779424
      type: 'test'
      ...
    # Subtest: should link the rule in every SKILL.md when the file names the layout
    ok 2 - should link the rule in every SKILL.md when the file names the layout
      ---
      duration_ms: 0.668791
      type: 'test'
      ...
    # Subtest: should keep every SKILL.md under its size cap when the layout is named in it
    ok 3 - should keep every SKILL.md under its size cap when the layout is named in it
      ---
      duration_ms: 0.787598
      type: 'test'
      ...
    # Subtest: should have a row with the values and the default when the README flags table is read
    ok 4 - should have a row with the values and the default when the README flags table is read
      ---
      duration_ms: 0.222764
      type: 'test'
      ...
    1..4
ok 4 - the links to the layout
  ---
  duration_ms: 2.616718
  type: 'suite'
  ...
1..4
# tests 27
# suites 4
# pass 27
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 86.982915
```

## WarnTicket
<!-- verify: written by verify.mjs; sha256:0a367cfb01cb5910 -->
env: cloud (local shell)
run: node --test skills/ticket-writer/layout.cli.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with WarnTicket
```
TAP version 13
# Subtest: checking a ticket with dense text
    # Subtest: should pass and name each dense block when the ticket has the 4 sections
    ok 1 - should pass and name each dense block when the ticket has the 4 sections
      ---
      duration_ms: 3.820776
      type: 'test'
      ...
    # Subtest: should keep the errors and exit 1 when the ticket has a dense block and no sections
    ok 2 - should keep the errors and exit 1 when the ticket has a dense block and no sections
      ---
      duration_ms: 1.078922
      type: 'test'
      ...
    # Subtest: should leave the warnings key out when no block is over the limit
    ok 3 - should leave the warnings key out when no block is over the limit
      ---
      duration_ms: 1.004748
      type: 'test'
      ...
    1..3
ok 1 - checking a ticket with dense text
  ---
  duration_ms: 6.655583
  type: 'suite'
  ...
# Subtest: checking an old ticket
    # Subtest: should give the same result as before when the only long text is the original notes
    ok 1 - should give the same result as before when the only long text is the original notes
      ---
      duration_ms: 0.626675
      type: 'test'
      ...
    # Subtest: should still refuse an old ticket when a section is missing
    ok 2 - should still refuse an old ticket when a section is missing
      ---
      duration_ms: 0.715647
      type: 'test'
      ...
    # Subtest: should still pass when an old ticket is one dense paragraph a section
    ok 3 - should still pass when an old ticket is one dense paragraph a section
      ---
      duration_ms: 1.156256
      type: 'test'
      ...
    1..3
ok 2 - checking an old ticket
  ---
  duration_ms: 2.685241
  type: 'suite'
  ...
# Subtest: setting the Kigou flag for issue-check
    # Subtest: should warn when the flag is true or blank
    ok 1 - should warn when the flag is true or blank
      ---
      duration_ms: 2.410544
      type: 'test'
      ...
    # Subtest: should give no warnings when the flag is false
    ok 2 - should give no warnings when the flag is false
      ---
      duration_ms: 0.790395
      type: 'test'
      ...
    # Subtest: should exit 2 with the flag, the value and the fix when the flag has another value
    ok 3 - should exit 2 with the flag, the value and the fix when the flag has another value
      ---
      duration_ms: 0.63863
      type: 'test'
      ...
    1..3
ok 3 - setting the Kigou flag for issue-check
  ---
  duration_ms: 4.005932
  type: 'suite'
  ...
# Subtest: writing a ticket with Kigou lines
    # Subtest: should pass the check and the guard when the Kigou lines are under plain headings
    ok 1 - should pass the check and the guard when the Kigou lines are under plain headings
      ---
      duration_ms: 1.322684
      type: 'test'
      ...
    # Subtest: should fail the check and the guard when a heading itself holds a symbol
    ok 2 - should fail the check and the guard when a heading itself holds a symbol
      ---
      duration_ms: 0.660093
      type: 'test'
      ...
    # Subtest: should pass the check and the guard when the headings are Thai and every section has Kigou lines
    ok 3 - should pass the check and the guard when the headings are Thai and every section has Kigou lines
      ---
      duration_ms: 1.698749
      type: 'test'
      ...
    1..3
ok 4 - writing a ticket with Kigou lines
  ---
  duration_ms: 3.771522
  type: 'suite'
  ...
# Subtest: running the command as a process
    # Subtest: should print one JSON line with the warnings and exit 0 when the flag is not set
    ok 1 - should print one JSON line with the warnings and exit 0 when the flag is not set
      ---
      duration_ms: 55.275066
      type: 'test'
      ...
    1..1
ok 5 - running the command as a process
  ---
  duration_ms: 55.349707
  type: 'suite'
  ...
1..5
# tests 13
# suites 5
# pass 13
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 146.488619
```

## WarnReport
<!-- verify: written by verify.mjs; sha256:804590c2a94025ca -->
env: cloud (local shell)
run: node --test skills/branch-summary/kigou.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with WarnReport
```
TAP version 13
# Subtest: showing Kigou lines on the report page
    # Subtest: should give each line its own row with its indent when the lines start with a symbol
    ok 1 - should give each line its own row with its indent when the lines start with a symbol
      ---
      duration_ms: 3.987227
      type: 'test'
      ...
    # Subtest: should join a line to the row above when it has no symbol
    ok 2 - should join a line to the row above when it has no symbol
      ---
      duration_ms: 0.899823
      type: 'test'
      ...
    # Subtest: should read the level from the full-width spaces only when other blanks are around the symbol
    ok 3 - should read the level from the full-width spaces only when other blanks are around the symbol
      ---
      duration_ms: 0.207261
      type: 'test'
      ...
    # Subtest: should keep the plain line as a paragraph when it comes before the first Kigou line
    ok 4 - should keep the plain line as a paragraph when it comes before the first Kigou line
      ---
      duration_ms: 0.222284
      type: 'test'
      ...
    # Subtest: should show rows when the paragraph is in a quote
    ok 5 - should show rows when the paragraph is in a quote
      ---
      duration_ms: 0.21947
      type: 'test'
      ...
    # Subtest: should show HTML as text when it is in a row, a joined line or the line before
    ok 6 - should show HTML as text when it is in a row, a joined line or the line before
      ---
      duration_ms: 0.280665
      type: 'test'
      ...
    # Subtest: should clean the result with the row markup allowed when the page is drawn
    ok 7 - should clean the result with the row markup allowed when the page is drawn
      ---
      duration_ms: 0.248087
      type: 'test'
      ...
    # Subtest: should have a two-column style for a row when the page is built
    ok 8 - should have a two-column style for a row when the page is built
      ---
      duration_ms: 0.315227
      type: 'test'
      ...
    1..8
ok 1 - showing Kigou lines on the report page
  ---
  duration_ms: 7.304823
  type: 'suite'
  ...
# Subtest: links and code spans around the rows of the report page
    # Subtest: should keep a reference link when its definition stands anywhere in the report
    ok 1 - should keep a reference link when its definition stands anywhere in the report
      ---
      duration_ms: 0.383468
      type: 'test'
      ...
    # Subtest: should leave the paragraph to marked when the symbol is inside a code span that wraps
    ok 2 - should leave the paragraph to marked when the symbol is inside a code span that wraps
      ---
      duration_ms: 0.718377
      type: 'test'
      ...
    1..2
ok 2 - links and code spans around the rows of the report page
  ---
  duration_ms: 1.276945
  type: 'suite'
  ...
# Subtest: report text with no Kigou line
    # Subtest: should give the paragraph of marked when the text has no symbol
    ok 1 - should give the paragraph of marked when the text has no symbol
      ---
      duration_ms: 0.453564
      type: 'test'
      ...
    # Subtest: should give the paragraph of marked when a symbol is only in the middle of a line or in code
    ok 2 - should give the paragraph of marked when a symbol is only in the middle of a line or in code
      ---
      duration_ms: 1.326827
      type: 'test'
      ...
    # Subtest: should give the paragraph of marked when a symbol has no text after it or is not a listed one
    ok 3 - should give the paragraph of marked when a symbol has no text after it or is not a listed one
      ---
      duration_ms: 0.269964
      type: 'test'
      ...
    # Subtest: should leave the paragraph to marked when it is a direct child of a list item
    ok 4 - should leave the paragraph to marked when it is a direct child of a list item
      ---
      duration_ms: 0.10094
      type: 'test'
      ...
    # Subtest: should leave the paragraph to marked when the walk never saw its token
    ok 5 - should leave the paragraph to marked when the walk never saw its token
      ---
      duration_ms: 0.109729
      type: 'test'
      ...
    1..5
ok 3 - report text with no Kigou line
  ---
  duration_ms: 2.369644
  type: 'suite'
  ...
# Subtest: building a report with dense text
    # Subtest: should name each dense block on stderr and still build the page when the flag is not set
    ok 1 - should name each dense block on stderr and still build the page when the flag is not set
      ---
      duration_ms: 52.451112
      type: 'test'
      ...
    # Subtest: should print nothing on stderr when every block is within the limit
    ok 2 - should print nothing on stderr when every block is within the limit
      ---
      duration_ms: 42.274784
      type: 'test'
      ...
    # Subtest: should still refuse the report when a needed section is missing next to a dense block
    ok 3 - should still refuse the report when a needed section is missing next to a dense block
      ---
      duration_ms: 40.820603
      type: 'test'
      ...
    # Subtest: should build the page with no layout warning when ticket-writer is not installed next to the skill
    ok 4 - should build the page with no layout warning when ticket-writer is not installed next to the skill
      ---
      duration_ms: 228.101746
      type: 'test'
      ...
    # Subtest: should name the copy when only the translated text that the page shows is dense
    ok 5 - should name the copy when only the translated text that the page shows is dense
      ---
      duration_ms: 45.668852
      type: 'test'
      ...
    # Subtest: should give no warning when the module of ticket-writer was not found
    ok 6 - should give no warning when the module of ticket-writer was not found
      ---
      duration_ms: 0.762049
      type: 'test'
      ...
    # Subtest: should print no warning when the Kigou flag is false
    ok 7 - should print no warning when the Kigou flag is false
      ---
      duration_ms: 41.01012
      type: 'test'
      ...
    # Subtest: should exit 2 with the flag, the value and the fix and write no page when the Kigou flag has another value
    ok 8 - should exit 2 with the flag, the value and the fix and write no page when the Kigou flag has another value
      ---
      duration_ms: 36.540339
      type: 'test'
      ...
    # Subtest: should exit 2 for a bad flag value before it reads the report when the report is missing too
    ok 9 - should exit 2 for a bad flag value before it reads the report when the report is missing too
      ---
      duration_ms: 36.731673
      type: 'test'
      ...
    1..9
ok 4 - building a report with dense text
  ---
  duration_ms: 607.182641
  type: 'suite'
  ...
1..4
# tests 24
# suites 4
# pass 24
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 692.073281
```

## Count
<!-- verify: written by verify.mjs; sha256:1b00879ca6869494 -->
env: cloud (local shell)
run: node --test skills/ticket-writer/layout.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Count
```
TAP version 13
# Subtest: counting the words of a text
    # Subtest: should count each word when the text is English
    ok 1 - should count each word when the text is English
      ---
      duration_ms: 0.688935
      type: 'test'
      ...
    # Subtest: should count the words between which there is no space when the text is Thai
    ok 2 - should count the words between which there is no space when the text is Thai
      ---
      duration_ms: 0.906556
      type: 'test'
      ...
    # Subtest: should count both languages when the text mixes Thai and English
    ok 3 - should count both languages when the text mixes Thai and English
      ---
      duration_ms: 0.077047
      type: 'test'
      ...
    # Subtest: should count one word when the text is a code span or a URL
    ok 4 - should count one word when the text is a code span or a URL
      ---
      duration_ms: 0.12987
      type: 'test'
      ...
    # Subtest: should count zero when the text holds no word
    ok 5 - should count zero when the text holds no word
      ---
      duration_ms: 0.102806
      type: 'test'
      ...
    1..5
ok 1 - counting the words of a text
  ---
  duration_ms: 2.494438
  type: 'suite'
  ...
# Subtest: finding the dense blocks of a text
    # Subtest: should name the first line and the word count when a paragraph is over the limit
    ok 1 - should name the first line and the word count when a paragraph is over the limit
      ---
      duration_ms: 1.104985
      type: 'test'
      ...
    # Subtest: should allow a block when it holds exactly the limit and name it when it holds one word more
    ok 2 - should allow a block when it holds exactly the limit and name it when it holds one word more
      ---
      duration_ms: 0.308586
      type: 'test'
      ...
    # Subtest: should find a dense block when the paragraph is Thai with no space
    ok 3 - should find a dense block when the paragraph is Thai with no space
      ---
      duration_ms: 1.370276
      type: 'test'
      ...
    # Subtest: should name every block in order when the text holds more than one
    ok 4 - should name every block in order when the text holds more than one
      ---
      duration_ms: 0.298836
      type: 'test'
      ...
    # Subtest: should count nothing when the long text is a heading, a table, a quote, code or an HTML comment
    ok 5 - should count nothing when the long text is a heading, a table, a quote, code or an HTML comment
      ---
      duration_ms: 0.392316
      type: 'test'
      ...
    # Subtest: should keep the right line number when code and comments come before the block
    ok 6 - should keep the right line number when code and comments come before the block
      ---
      duration_ms: 0.169951
      type: 'test'
      ...
    # Subtest: should end a block when a heading, a table, a quote, a fence, a list item or a Kigou line follows with no blank line
    ok 7 - should end a block when a heading, a table, a quote, a fence, a list item or a Kigou line follows with no blank line
      ---
      duration_ms: 0.541987
      type: 'test'
      ...
    # Subtest: should judge each list item alone when a list holds many words
    ok 8 - should judge each list item alone when a list holds many words
      ---
      duration_ms: 0.272013
      type: 'test'
      ...
    # Subtest: should count the text after the code when a fence opens in a list item or a line only starts with a code span
    ok 9 - should count the text after the code when a fence opens in a list item or a line only starts with a code span
      ---
      duration_ms: 0.117621
      type: 'test'
      ...
    # Subtest: should warn when a block holds 61 words and skip a fence in a numbered item
    ok 10 - should warn when a block holds 61 words and skip a fence in a numbered item
      ---
      duration_ms: 0.07562
      type: 'test'
      ...
    # Subtest: should count the text when an HTML comment never closes
    ok 11 - should count the text when an HTML 
... [cut: the output was 8512 chars; the first and last 4000 are kept] ...
on
      ---
      duration_ms: 0.217811
      type: 'test'
      ...
    # Subtest: should count a line with no marker as part of the item when it follows a list item or a Kigou line
    ok 14 - should count a line with no marker as part of the item when it follows a list item or a Kigou line
      ---
      duration_ms: 0.242521
      type: 'test'
      ...
    # Subtest: should start a new block at each Kigou symbol when the lines follow each other
    ok 15 - should start a new block at each Kigou symbol when the lines follow each other
      ---
      duration_ms: 0.73896
      type: 'test'
      ...
    # Subtest: should stay one block when a symbol is only in the middle of the lines
    ok 16 - should stay one block when a symbol is only in the middle of the lines
      ---
      duration_ms: 0.14805
      type: 'test'
      ...
    # Subtest: should skip the original notes when the heading names them in any listed way
    ok 17 - should skip the original notes when the heading names them in any listed way
      ---
      duration_ms: 0.213883
      type: 'test'
      ...
    # Subtest: should count again when a heading of the same or a higher level ends the original notes
    ok 18 - should count again when a heading of the same or a higher level ends the original notes
      ---
      duration_ms: 0.19812
      type: 'test'
      ...
    # Subtest: should count the text when a heading only contains the words of the notes heading
    ok 19 - should count the text when a heading only contains the words of the notes heading
      ---
      duration_ms: 0.071427
      type: 'test'
      ...
    # Subtest: should find nothing when the text is empty
    ok 20 - should find nothing when the text is empty
      ---
      duration_ms: 0.050357
      type: 'test'
      ...
    1..20
ok 2 - finding the dense blocks of a text
  ---
  duration_ms: 166.086417
  type: 'suite'
  ...
# Subtest: writing the warnings
    # Subtest: should write one line with the line number, the count and the limit when a block is dense
    ok 1 - should write one line with the line number, the count and the limit when a block is dense
      ---
      duration_ms: 0.246156
      type: 'test'
      ...
    # Subtest: should write no warning when every block is within the limit
    ok 2 - should write no warning when every block is within the limit
      ---
      duration_ms: 0.10408
      type: 'test'
      ...
    # Subtest: should warn when the flag is true in any case, or blank
    ok 3 - should warn when the flag is true in any case, or blank
      ---
      duration_ms: 0.215949
      type: 'test'
      ...
    # Subtest: should write no warning when the flag is false in any case
    ok 4 - should write no warning when the flag is false in any case
      ---
      duration_ms: 0.055746
      type: 'test'
      ...
    # Subtest: should throw a FlagError with the flag and the value when the flag is not true or false
    ok 5 - should throw a FlagError with the flag and the value when the flag is not true or false
      ---
      duration_ms: 0.332246
      type: 'test'
      ...
    1..5
ok 3 - writing the warnings
  ---
  duration_ms: 1.03355
  type: 'suite'
  ...
# Subtest: random texts
    # Subtest: should find exactly the dense blocks that were built in when the text is made of random parts
    ok 1 - should find exactly the dense blocks that were built in when the text is made of random parts
      ---
      duration_ms: 23.477501
      type: 'test'
      ...
    # Subtest: should return ordered lines inside the text with counts over the limit when the text is random characters
    ok 2 - should return ordered lines inside the text with counts over the limit when the text is random characters
      ---
      duration_ms: 8.020238
      type: 'test'
      ...
    1..2
ok 4 - random texts
  ---
  duration_ms: 31.580687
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
# duration_ms 260.180579
```

## Flag
<!-- verify: written by verify.mjs; sha256:e0bd5dec1cae532e -->
env: cloud (local shell)
run: set -o pipefail; echo '{"hook_event_name":"SessionStart","source":"startup"}' | node hooks/reply-style.mjs | node -e "const t=JSON.parse(require('fs').readFileSync(0,'utf8')).hookSpecificOutput.additionalContext;console.log('Kigou section in the session:',t.includes('## Layout (Kigou)'))"
result: pass
expect: exit 0; regex /^Kigou section in the session: (true|false)$/m
```
--- 1/3 REPLY_STYLE_KIGOU_ENABLED unset (default true): exit 0 ---
Kigou section in the session: true
--- 2/3 REPLY_STYLE_KIGOU_ENABLED=false: exit 0 ---
Kigou section in the session: false
--- 3/3 REPLY_STYLE_KIGOU_ENABLED=maybe (invalid): exit 1 ---
reply-style: REPLY_STYLE_KIGOU_ENABLED="maybe" is not valid: set it to true or false, or unset it (default true)
<anonymous_script>:1


SyntaxError: Unexpected end of JSON input
    at JSON.parse (<anonymous>)
    at [eval]:1:14
    at runScriptInThisContext (node:internal/vm:209:10)
    at node:internal/process/execution:446:12
    at [eval]-wrapper:6:24
    at runScriptInContext (node:internal/process/execution:444:60)
    at evalFunction (node:internal/process/execution:279:30)
    at evalTypeScript (node:internal/process/execution:291:3)
    at node:internal/main/eval_string:74:3

Node.js v22.24.0
```

## Compat
<!-- verify: written by verify.mjs; sha256:749c9269e7ba937f -->
env: cloud (local shell)
run: node docs/verify/kigou-style/same.mjs issues df08a41
result: pass
expect: exit 0; regex /^\d+ issues compared with df08a41, 0 differ$/m
```
22 of them get a warning about dense text
49 issues compared with df08a41, 0 differ
```

## Samples
<!-- verify: written by verify.mjs; sha256:7c51c5877378e0a7 -->
env: nut-app (relayed: Nut, project thread)
run: read issue #131, the body of PR #129 and https://claude.ai/artifact/72CGCiMPfCYBHJ9J4DsLpd in the Claude app
result: pass
expect: exit 0; text "อ่านง่ายขึ้นเยอะเลย"
```
Question in the project thread, 2026-12-24T07:06Z: "ตัวอย่าง 3 ชิ้นอ่านง่ายขึ้นไหม" (issue #131, the body of PR #129, the branch summary page)
Nut, 2026-12-24T07:20:37Z: "อ่านง่ายขึ้นเยอะเลย"
```

## Exam
<!-- verify: written by verify.mjs; sha256:15a427be24f2bccd -->
env: cloud (local shell)
run: node -e "const t=require('/mnt/project-files/kigou-style/exam-totals.json');for(const [s,[b,a]] of Object.entries(t))console.log(s,b,a);console.log('lower than the baseline:',Object.values(t).filter(([b,a])=>a<b).length)"
result: pass
expect: exit 0; regex /^lower than the baseline: 0$/m
```
dev-workflow (practice) 0.75 0.75
dev-workflow (hidden) 1 1
ai-code-delivery (practice) 1 1
ai-code-delivery (hidden) 1 1
branch-summary (practice) 1 1
branch-summary (hidden) 1 1
definition-of-done (practice) 1 1
definition-of-done (hidden) 1 1
mutation (practice) 1 1
mutation (hidden) 1 1
paired-agent-tdd (practice) 1 1
paired-agent-tdd (hidden) 1 1
qa-sweep (practice) 1 1
qa-sweep (hidden) 1 1
retro (practice) 1 1
retro (hidden) 1 1
review-page (practice) 1 1
review-page (hidden) 1 1
test-quality (practice) 1 1
test-quality (hidden) 1 1
ticket-writer (practice) 1 1
ticket-writer (hidden) 1 1
verify (practice) 1 1
verify (hidden) 1 1
work-summary-deck (practice) 1 1
work-summary-deck (hidden) 1 1
zero-trust-review (practice) 1 1
zero-trust-review (hidden) 1 1
lower than the baseline: 0
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:490346ae46167855 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| new issues and PRs with a text block over 60 words (counted after the merge) | 22 of 43 open issues, 10 of the last 20 closed PRs | 0 of the next 10 | Rule, WarnTicket, WarnReport | met |
| real samples that Nut finds easier to scan | 0 of 3 | 3 of 3 | Samples | met |
