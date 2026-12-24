# Verify: kigou-style (ADR 0037)

## Rule
<!-- verify: written by verify.mjs; sha256:1a9484ce25614551 -->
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
      duration_ms: 6.289745
      type: 'test'
      ...
    # Subtest: should give each symbol its one meaning when the symbols are listed
    ok 2 - should give each symbol its one meaning when the symbols are listed
      ---
      duration_ms: 0.717777
      type: 'test'
      ...
    # Subtest: should lose the 3 sentences and the symbols when the section is left out
    ok 3 - should lose the 3 sentences and the symbols when the section is left out
      ---
      duration_ms: 0.494305
      type: 'test'
      ...
    # Subtest: should name every kind of text for people when the section says where the layout applies
    ok 4 - should name every kind of text for people when the section says where the layout applies
      ---
      duration_ms: 0.824979
      type: 'test'
      ...
    # Subtest: should name the texts that stay as they are when the section says where the layout does not apply
    ok 5 - should name the texts that stay as they are when the section says where the layout does not apply
      ---
      duration_ms: 0.422432
      type: 'test'
      ...
    # Subtest: should keep a line that a tool reads free of symbols when the section lists the fixed lines
    ok 6 - should keep a line that a tool reads free of symbols when the section lists the fixed lines
      ---
      duration_ms: 4.95133
      type: 'test'
      ...
    # Subtest: should say that a heading stays plain when the section speaks of headings
    ok 7 - should say that a heading stays plain when the section speaks of headings
      ---
      duration_ms: 0.670407
      type: 'test'
      ...
    # Subtest: should ask for a full short sentence when a line is a reason, a result or an instruction
    ok 8 - should ask for a full short sentence when a line is a reason, a result or an instruction
      ---
      duration_ms: 0.630686
      type: 'test'
      ...
    # Subtest: should allow a phrase when a line is a label and a value
    ok 9 - should allow a phrase when a line is a label and a value
      ---
      duration_ms: 0.344373
      type: 'test'
      ...
    # Subtest: should ask for a normal list when people read the Markdown file on GitHub
    ok 10 - should ask for a normal list when people read the Markdown file on GitHub
      ---
      duration_ms: 0.556498
      type: 'test'
      ...
    # Subtest: should say that GitHub keeps the lines when the text is an issue, a pull request body or a comment
    ok 11 - should say that GitHub keeps the lines when the text is an issue, a pull request body or a comment
      ---
      duration_ms: 0.265044
      type: 'test'
      ...
    # Subtest: should not speak of joined lines or label lines when the section is left out
    ok 12 - should not speak of joined lines or label lines when the section is left out
      ---
      duration_ms: 0.230043
      type: 'test'
      ...
    # Subtest: should keep the short-sentence rules when the section is left out
    ok 13 - should keep the short-sentence rules when the section is left out
      ---
      duration_ms: 0.286558
      type: 'test'
      ...
    1..13
ok 1 - the rule text in a session
  ---
  duration_ms: 18.459266
  type: 'suite'
  ...
# Subtest: leaving the Kigou section out
    # Subtest: should drop only the section up to the next heading of level 2 when the text has one
    ok 1 - should drop only the section up to the next heading of level 2 when the text has one
      ---
      duration_ms: 0.154466
      type: 'test'
      ...
    # Subtest: should drop the section to the end when no heading follows it
    ok 2 - should drop the section to the end when no heading follows it
      ---
      duration_ms: 0.163872
      type: 'test'
      ...
    # Subtest: should return the text unchanged when it has no such section
    ok 3 - should return the text unchanged when it has no such section
      ---
      duration_ms: 0.113743
      type: 'test'
      ...
    # Subtest: should keep every other line of the real rule when the section is dropped
    ok 4 - should keep every other line of the real rule when the section is dropped
      ---
      duration_ms: 0.182809
      type: 'test'
      ...
    1..4
ok 2 - leaving the Kigou section out
  ---
  duration_ms: 0.787945
  type: 'suite'
  ...
# Subtest: setting the two flags of the hook
    # Subtest: should inject the whole rule when the Kigou flag is true in any case, or blank
    ok 1 - should inject the whole rule when the Kigou flag is true in any case, or blank
      ---
      duration_ms: 1.362813
      type: 'test'
      ...
    # Subtest: should inject the rule without the section when the Kigou flag is false in any case
    ok 2 - should inject the rule without the section when the Kigou flag is false in any case
      ---
      duration_ms: 0.452056
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag, the value and the fix when either flag is not valid
    ok 3 - should exit 2 and name the flag, the value and the fix when either flag is not valid
      ---
      duration_ms: 0.460169
      type: 'test'
      ...
    # Subtest: should add nothing when the reply-style flag is false whatever the Kigou flag says
    ok 4 - should add nothing when the reply-style flag is false whatever the Kigou flag says
      ---
      duration_ms: 1.082112
      type: 'test'
      ...
    # Subtest: should ignore a bad Kigou flag when the event is not a session start
    ok 5 - should ignore a bad Kigou flag when the event is not a session start
      ---
      duration_ms: 0.097634
      type: 'test'
      ...
    # Subtest: should read the Kigou flag from the environment when the hook runs as a process
    ok 6 - should read the Kigou flag from the environment when the hook runs as a process
      ---
      duration_ms: 49.65648
      type: 'test'
      ...
    1..6
ok 3 - setting the two flags of the hook
  ---
  duration_ms: 53.376566
  type: 'suite'
  ...
# Subtest: the links to the layout
    # Subtest: should name the Kigou layout on the reply-style line when a SKILL.md is read
    ok 1 - should name the Kigou layout on the reply-style line when a SKILL.md is read
      ---
      duration_ms: 1.051751
      type: 'test'
      ...
    # Subtest: should link the rule in every SKILL.md when the file names the layout
    ok 2 - should link the rule in every SKILL.md when the file names the layout
      ---
      duration_ms: 5.04584
      type: 'test'
      ...
    # Subtest: should keep every SKILL.md under its size cap when the layout is named in it
    ok 3 - should keep every SKILL.md under its size cap when the layout is named in it
      ---
      duration_ms: 1.863343
      type: 'test'
      ...
    # Subtest: should have a row with the values and the default when the README flags table is read
    ok 4 - should have a row with the values and the default when the README flags table is read
      ---
      duration_ms: 0.43042
      type: 'test'
      ...
    1..4
ok 4 - the links to the layout
  ---
  duration_ms: 8.617843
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
# duration_ms 223.792447
```

## Scope
<!-- verify: written by verify.mjs; sha256:bf6d849be47e9d51 -->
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
      duration_ms: 3.237186
      type: 'test'
      ...
    # Subtest: should give each symbol its one meaning when the symbols are listed
    ok 2 - should give each symbol its one meaning when the symbols are listed
      ---
      duration_ms: 0.712932
      type: 'test'
      ...
    # Subtest: should lose the 3 sentences and the symbols when the section is left out
    ok 3 - should lose the 3 sentences and the symbols when the section is left out
      ---
      duration_ms: 0.5242
      type: 'test'
      ...
    # Subtest: should name every kind of text for people when the section says where the layout applies
    ok 4 - should name every kind of text for people when the section says where the layout applies
      ---
      duration_ms: 0.853165
      type: 'test'
      ...
    # Subtest: should name the texts that stay as they are when the section says where the layout does not apply
    ok 5 - should name the texts that stay as they are when the section says where the layout does not apply
      ---
      duration_ms: 0.450228
      type: 'test'
      ...
    # Subtest: should keep a line that a tool reads free of symbols when the section lists the fixed lines
    ok 6 - should keep a line that a tool reads free of symbols when the section lists the fixed lines
      ---
      duration_ms: 0.327632
      type: 'test'
      ...
    # Subtest: should say that a heading stays plain when the section speaks of headings
    ok 7 - should say that a heading stays plain when the section speaks of headings
      ---
      duration_ms: 0.36668
      type: 'test'
      ...
    # Subtest: should ask for a full short sentence when a line is a reason, a result or an instruction
    ok 8 - should ask for a full short sentence when a line is a reason, a result or an instruction
      ---
      duration_ms: 0.573331
      type: 'test'
      ...
    # Subtest: should allow a phrase when a line is a label and a value
    ok 9 - should allow a phrase when a line is a label and a value
      ---
      duration_ms: 0.343827
      type: 'test'
      ...
    # Subtest: should ask for a normal list when people read the Markdown file on GitHub
    ok 10 - should ask for a normal list when people read the Markdown file on GitHub
      ---
      duration_ms: 0.546861
      type: 'test'
      ...
    # Subtest: should say that GitHub keeps the lines when the text is an issue, a pull request body or a comment
    ok 11 - should say that GitHub keeps the lines when the text is an issue, a pull request body or a comment
      ---
      duration_ms: 0.267897
      type: 'test'
      ...
    # Subtest: should not speak of joined lines or label lines when the section is left out
    ok 12 - should not speak of joined lines or label lines when the section is left out
      ---
      duration_ms: 0.221046
      type: 'test'
      ...
    # Subtest: should keep the short-sentence rules when the section is left out
    ok 13 - should keep the short-sentence rules when the section is left out
      ---
      duration_ms: 0.215806
      type: 'test'
      ...
    1..13
ok 1 - the rule text in a session
  ---
  duration_ms: 10.496712
  type: 'suite'
  ...
# Subtest: leaving the Kigou section out
    # Subtest: should drop only the section up to the next heading of level 2 when the text has one
    ok 1 - should drop only the section up to the next heading of level 2 when the text has one
      ---
      duration_ms: 0.164993
      type: 'test'
      ...
    # Subtest: should drop the section to the end when no heading follows it
    ok 2 - should drop the section to the end when no heading follows it
      ---
      duration_ms: 0.149061
      type: 'test'
      ...
    # Subtest: should return the text unchanged when it has no such section
    ok 3 - should return the text unchanged when it has no such section
      ---
      duration_ms: 0.161867
      type: 'test'
      ...
    # Subtest: should keep every other line of the real rule when the section is dropped
    ok 4 - should keep every other line of the real rule when the section is dropped
      ---
      duration_ms: 0.148147
      type: 'test'
      ...
    1..4
ok 2 - leaving the Kigou section out
  ---
  duration_ms: 0.805863
  type: 'suite'
  ...
# Subtest: setting the two flags of the hook
    # Subtest: should inject the whole rule when the Kigou flag is true in any case, or blank
    ok 1 - should inject the whole rule when the Kigou flag is true in any case, or blank
      ---
      duration_ms: 5.899341
      type: 'test'
      ...
    # Subtest: should inject the rule without the section when the Kigou flag is false in any case
    ok 2 - should inject the rule without the section when the Kigou flag is false in any case
      ---
      duration_ms: 0.462007
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag, the value and the fix when either flag is not valid
    ok 3 - should exit 2 and name the flag, the value and the fix when either flag is not valid
      ---
      duration_ms: 0.547151
      type: 'test'
      ...
    # Subtest: should add nothing when the reply-style flag is false whatever the Kigou flag says
    ok 4 - should add nothing when the reply-style flag is false whatever the Kigou flag says
      ---
      duration_ms: 1.040367
      type: 'test'
      ...
    # Subtest: should ignore a bad Kigou flag when the event is not a session start
    ok 5 - should ignore a bad Kigou flag when the event is not a session start
      ---
      duration_ms: 0.119522
      type: 'test'
      ...
    # Subtest: should read the Kigou flag from the environment when the hook runs as a process
    ok 6 - should read the Kigou flag from the environment when the hook runs as a process
      ---
      duration_ms: 41.384051
      type: 'test'
      ...
    1..6
ok 3 - setting the two flags of the hook
  ---
  duration_ms: 49.702597
  type: 'suite'
  ...
# Subtest: the links to the layout
    # Subtest: should name the Kigou layout on the reply-style line when a SKILL.md is read
    ok 1 - should name the Kigou layout on the reply-style line when a SKILL.md is read
      ---
      duration_ms: 1.277534
      type: 'test'
      ...
    # Subtest: should link the rule in every SKILL.md when the file names the layout
    ok 2 - should link the rule in every SKILL.md when the file names the layout
      ---
      duration_ms: 1.770254
      type: 'test'
      ...
    # Subtest: should keep every SKILL.md under its size cap when the layout is named in it
    ok 3 - should keep every SKILL.md under its size cap when the layout is named in it
      ---
      duration_ms: 7.153138
      type: 'test'
      ...
    # Subtest: should have a row with the values and the default when the README flags table is read
    ok 4 - should have a row with the values and the default when the README flags table is read
      ---
      duration_ms: 0.408253
      type: 'test'
      ...
    1..4
ok 4 - the links to the layout
  ---
  duration_ms: 10.84906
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
# duration_ms 215.779234
```

## Links
<!-- verify: written by verify.mjs; sha256:96e5f135468f47f0 -->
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
      duration_ms: 2.905211
      type: 'test'
      ...
    # Subtest: should give each symbol its one meaning when the symbols are listed
    ok 2 - should give each symbol its one meaning when the symbols are listed
      ---
      duration_ms: 0.678994
      type: 'test'
      ...
    # Subtest: should lose the 3 sentences and the symbols when the section is left out
    ok 3 - should lose the 3 sentences and the symbols when the section is left out
      ---
      duration_ms: 0.420913
      type: 'test'
      ...
    # Subtest: should name every kind of text for people when the section says where the layout applies
    ok 4 - should name every kind of text for people when the section says where the layout applies
      ---
      duration_ms: 0.779468
      type: 'test'
      ...
    # Subtest: should name the texts that stay as they are when the section says where the layout does not apply
    ok 5 - should name the texts that stay as they are when the section says where the layout does not apply
      ---
      duration_ms: 0.473927
      type: 'test'
      ...
    # Subtest: should keep a line that a tool reads free of symbols when the section lists the fixed lines
    ok 6 - should keep a line that a tool reads free of symbols when the section lists the fixed lines
      ---
      duration_ms: 0.254459
      type: 'test'
      ...
    # Subtest: should say that a heading stays plain when the section speaks of headings
    ok 7 - should say that a heading stays plain when the section speaks of headings
      ---
      duration_ms: 0.324046
      type: 'test'
      ...
    # Subtest: should ask for a full short sentence when a line is a reason, a result or an instruction
    ok 8 - should ask for a full short sentence when a line is a reason, a result or an instruction
      ---
      duration_ms: 0.499796
      type: 'test'
      ...
    # Subtest: should allow a phrase when a line is a label and a value
    ok 9 - should allow a phrase when a line is a label and a value
      ---
      duration_ms: 0.327681
      type: 'test'
      ...
    # Subtest: should ask for a normal list when people read the Markdown file on GitHub
    ok 10 - should ask for a normal list when people read the Markdown file on GitHub
      ---
      duration_ms: 0.534023
      type: 'test'
      ...
    # Subtest: should say that GitHub keeps the lines when the text is an issue, a pull request body or a comment
    ok 11 - should say that GitHub keeps the lines when the text is an issue, a pull request body or a comment
      ---
      duration_ms: 0.235966
      type: 'test'
      ...
    # Subtest: should not speak of joined lines or label lines when the section is left out
    ok 12 - should not speak of joined lines or label lines when the section is left out
      ---
      duration_ms: 0.208493
      type: 'test'
      ...
    # Subtest: should keep the short-sentence rules when the section is left out
    ok 13 - should keep the short-sentence rules when the section is left out
      ---
      duration_ms: 0.256424
      type: 'test'
      ...
    1..13
ok 1 - the rule text in a session
  ---
  duration_ms: 9.532508
  type: 'suite'
  ...
# Subtest: leaving the Kigou section out
    # Subtest: should drop only the section up to the next heading of level 2 when the text has one
    ok 1 - should drop only the section up to the next heading of level 2 when the text has one
      ---
      duration_ms: 0.152797
      type: 'test'
      ...
    # Subtest: should drop the section to the end when no heading follows it
    ok 2 - should drop the section to the end when no heading follows it
      ---
      duration_ms: 0.150761
      type: 'test'
      ...
    # Subtest: should return the text unchanged when it has no such section
    ok 3 - should return the text unchanged when it has no such section
      ---
      duration_ms: 0.111774
      type: 'test'
      ...
    # Subtest: should keep every other line of the real rule when the section is dropped
    ok 4 - should keep every other line of the real rule when the section is dropped
      ---
      duration_ms: 0.239538
      type: 'test'
      ...
    1..4
ok 2 - leaving the Kigou section out
  ---
  duration_ms: 0.82967
  type: 'suite'
  ...
# Subtest: setting the two flags of the hook
    # Subtest: should inject the whole rule when the Kigou flag is true in any case, or blank
    ok 1 - should inject the whole rule when the Kigou flag is true in any case, or blank
      ---
      duration_ms: 0.438394
      type: 'test'
      ...
    # Subtest: should inject the rule without the section when the Kigou flag is false in any case
    ok 2 - should inject the rule without the section when the Kigou flag is false in any case
      ---
      duration_ms: 0.45742
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag, the value and the fix when either flag is not valid
    ok 3 - should exit 2 and name the flag, the value and the fix when either flag is not valid
      ---
      duration_ms: 0.506119
      type: 'test'
      ...
    # Subtest: should add nothing when the reply-style flag is false whatever the Kigou flag says
    ok 4 - should add nothing when the reply-style flag is false whatever the Kigou flag says
      ---
      duration_ms: 0.96473
      type: 'test'
      ...
    # Subtest: should ignore a bad Kigou flag when the event is not a session start
    ok 5 - should ignore a bad Kigou flag when the event is not a session start
      ---
      duration_ms: 0.106001
      type: 'test'
      ...
    # Subtest: should read the Kigou flag from the environment when the hook runs as a process
    ok 6 - should read the Kigou flag from the environment when the hook runs as a process
      ---
      duration_ms: 40.443692
      type: 'test'
      ...
    1..6
ok 3 - setting the two flags of the hook
  ---
  duration_ms: 44.17855
  type: 'suite'
  ...
# Subtest: the links to the layout
    # Subtest: should name the Kigou layout on the reply-style line when a SKILL.md is read
    ok 1 - should name the Kigou layout on the reply-style line when a SKILL.md is read
      ---
      duration_ms: 1.450112
      type: 'test'
      ...
    # Subtest: should link the rule in every SKILL.md when the file names the layout
    ok 2 - should link the rule in every SKILL.md when the file names the layout
      ---
      duration_ms: 1.292323
      type: 'test'
      ...
    # Subtest: should keep every SKILL.md under its size cap when the layout is named in it
    ok 3 - should keep every SKILL.md under its size cap when the layout is named in it
      ---
      duration_ms: 2.396042
      type: 'test'
      ...
    # Subtest: should have a row with the values and the default when the README flags table is read
    ok 4 - should have a row with the values and the default when the README flags table is read
      ---
      duration_ms: 0.414858
      type: 'test'
      ...
    1..4
ok 4 - the links to the layout
  ---
  duration_ms: 5.901961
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
# duration_ms 190.525029
```

## Heading
<!-- verify: written by verify.mjs; sha256:96f41a988987979d -->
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
      duration_ms: 6.866133
      type: 'test'
      ...
    # Subtest: should keep the errors and exit 1 when the ticket has a dense block and no sections
    ok 2 - should keep the errors and exit 1 when the ticket has a dense block and no sections
      ---
      duration_ms: 2.204842
      type: 'test'
      ...
    # Subtest: should leave the warnings key out when no block is over the limit
    ok 3 - should leave the warnings key out when no block is over the limit
      ---
      duration_ms: 1.725055
      type: 'test'
      ...
    1..3
ok 1 - checking a ticket with dense text
  ---
  duration_ms: 12.253704
  type: 'suite'
  ...
# Subtest: checking an old ticket
    # Subtest: should give the same result as before when the only long text is the original notes
    ok 1 - should give the same result as before when the only long text is the original notes
      ---
      duration_ms: 1.449585
      type: 'test'
      ...
    # Subtest: should still refuse an old ticket when a section is missing
    ok 2 - should still refuse an old ticket when a section is missing
      ---
      duration_ms: 1.360814
      type: 'test'
      ...
    # Subtest: should still pass when an old ticket is one dense paragraph a section
    ok 3 - should still pass when an old ticket is one dense paragraph a section
      ---
      duration_ms: 1.673015
      type: 'test'
      ...
    1..3
ok 2 - checking an old ticket
  ---
  duration_ms: 4.859927
  type: 'suite'
  ...
# Subtest: setting the Kigou flag for issue-check
    # Subtest: should warn when the flag is true or blank
    ok 1 - should warn when the flag is true or blank
      ---
      duration_ms: 8.545526
      type: 'test'
      ...
    # Subtest: should give no warnings when the flag is false
    ok 2 - should give no warnings when the flag is false
      ---
      duration_ms: 7.809983
      type: 'test'
      ...
    # Subtest: should exit 2 with the flag, the value and the fix when the flag has another value
    ok 3 - should exit 2 with the flag, the value and the fix when the flag has another value
      ---
      duration_ms: 4.153361
      type: 'test'
      ...
    1..3
ok 3 - setting the Kigou flag for issue-check
  ---
  duration_ms: 20.923224
  type: 'suite'
  ...
# Subtest: writing a ticket with Kigou lines
    # Subtest: should pass the check and the guard when the Kigou lines are under plain headings
    ok 1 - should pass the check and the guard when the Kigou lines are under plain headings
      ---
      duration_ms: 3.574645
      type: 'test'
      ...
    # Subtest: should fail the check and the guard when a heading itself holds a symbol
    ok 2 - should fail the check and the guard when a heading itself holds a symbol
      ---
      duration_ms: 3.563395
      type: 'test'
      ...
    # Subtest: should pass the check and the guard when the headings are Thai and every section has Kigou lines
    ok 3 - should pass the check and the guard when the headings are Thai and every section has Kigou lines
      ---
      duration_ms: 7.362704
      type: 'test'
      ...
    1..3
ok 4 - writing a ticket with Kigou lines
  ---
  duration_ms: 14.827148
  type: 'suite'
  ...
# Subtest: running the command as a process
    # Subtest: should print one JSON line with the warnings and exit 0 when the flag is not set
    ok 1 - should print one JSON line with the warnings and exit 0 when the flag is not set
      ---
      duration_ms: 77.415652
      type: 'test'
      ...
    1..1
ok 5 - running the command as a process
  ---
  duration_ms: 77.588478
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
# duration_ms 310.789748
```

## Phrase
<!-- verify: written by verify.mjs; sha256:814cd9fc1b0dad2a -->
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
      duration_ms: 2.56712
      type: 'test'
      ...
    # Subtest: should give each symbol its one meaning when the symbols are listed
    ok 2 - should give each symbol its one meaning when the symbols are listed
      ---
      duration_ms: 0.568023
      type: 'test'
      ...
    # Subtest: should lose the 3 sentences and the symbols when the section is left out
    ok 3 - should lose the 3 sentences and the symbols when the section is left out
      ---
      duration_ms: 0.343141
      type: 'test'
      ...
    # Subtest: should name every kind of text for people when the section says where the layout applies
    ok 4 - should name every kind of text for people when the section says where the layout applies
      ---
      duration_ms: 0.607686
      type: 'test'
      ...
    # Subtest: should name the texts that stay as they are when the section says where the layout does not apply
    ok 5 - should name the texts that stay as they are when the section says where the layout does not apply
      ---
      duration_ms: 0.299368
      type: 'test'
      ...
    # Subtest: should keep a line that a tool reads free of symbols when the section lists the fixed lines
    ok 6 - should keep a line that a tool reads free of symbols when the section lists the fixed lines
      ---
      duration_ms: 0.169279
      type: 'test'
      ...
    # Subtest: should say that a heading stays plain when the section speaks of headings
    ok 7 - should say that a heading stays plain when the section speaks of headings
      ---
      duration_ms: 0.297421
      type: 'test'
      ...
    # Subtest: should ask for a full short sentence when a line is a reason, a result or an instruction
    ok 8 - should ask for a full short sentence when a line is a reason, a result or an instruction
      ---
      duration_ms: 0.307774
      type: 'test'
      ...
    # Subtest: should allow a phrase when a line is a label and a value
    ok 9 - should allow a phrase when a line is a label and a value
      ---
      duration_ms: 0.217673
      type: 'test'
      ...
    # Subtest: should ask for a normal list when people read the Markdown file on GitHub
    ok 10 - should ask for a normal list when people read the Markdown file on GitHub
      ---
      duration_ms: 0.401412
      type: 'test'
      ...
    # Subtest: should say that GitHub keeps the lines when the text is an issue, a pull request body or a comment
    ok 11 - should say that GitHub keeps the lines when the text is an issue, a pull request body or a comment
      ---
      duration_ms: 0.170583
      type: 'test'
      ...
    # Subtest: should not speak of joined lines or label lines when the section is left out
    ok 12 - should not speak of joined lines or label lines when the section is left out
      ---
      duration_ms: 0.150551
      type: 'test'
      ...
    # Subtest: should keep the short-sentence rules when the section is left out
    ok 13 - should keep the short-sentence rules when the section is left out
      ---
      duration_ms: 0.12166
      type: 'test'
      ...
    1..13
ok 1 - the rule text in a session
  ---
  duration_ms: 7.350279
  type: 'suite'
  ...
# Subtest: leaving the Kigou section out
    # Subtest: should drop only the section up to the next heading of level 2 when the text has one
    ok 1 - should drop only the section up to the next heading of level 2 when the text has one
      ---
      duration_ms: 0.137828
      type: 'test'
      ...
    # Subtest: should drop the section to the end when no heading follows it
    ok 2 - should drop the section to the end when no heading follows it
      ---
      duration_ms: 0.104496
      type: 'test'
      ...
    # Subtest: should return the text unchanged when it has no such section
    ok 3 - should return the text unchanged when it has no such section
      ---
      duration_ms: 0.074335
      type: 'test'
      ...
    # Subtest: should keep every other line of the real rule when the section is dropped
    ok 4 - should keep every other line of the real rule when the section is dropped
      ---
      duration_ms: 0.084764
      type: 'test'
      ...
    1..4
ok 2 - leaving the Kigou section out
  ---
  duration_ms: 0.520181
  type: 'suite'
  ...
# Subtest: setting the two flags of the hook
    # Subtest: should inject the whole rule when the Kigou flag is true in any case, or blank
    ok 1 - should inject the whole rule when the Kigou flag is true in any case, or blank
      ---
      duration_ms: 1.082189
      type: 'test'
      ...
    # Subtest: should inject the rule without the section when the Kigou flag is false in any case
    ok 2 - should inject the rule without the section when the Kigou flag is false in any case
      ---
      duration_ms: 0.288984
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag, the value and the fix when either flag is not valid
    ok 3 - should exit 2 and name the flag, the value and the fix when either flag is not valid
      ---
      duration_ms: 0.415539
      type: 'test'
      ...
    # Subtest: should add nothing when the reply-style flag is false whatever the Kigou flag says
    ok 4 - should add nothing when the reply-style flag is false whatever the Kigou flag says
      ---
      duration_ms: 0.71315
      type: 'test'
      ...
    # Subtest: should ignore a bad Kigou flag when the event is not a session start
    ok 5 - should ignore a bad Kigou flag when the event is not a session start
      ---
      duration_ms: 0.087537
      type: 'test'
      ...
    # Subtest: should read the Kigou flag from the environment when the hook runs as a process
    ok 6 - should read the Kigou flag from the environment when the hook runs as a process
      ---
      duration_ms: 44.29662
      type: 'test'
      ...
    1..6
ok 3 - setting the two flags of the hook
  ---
  duration_ms: 47.087337
  type: 'suite'
  ...
# Subtest: the links to the layout
    # Subtest: should name the Kigou layout on the reply-style line when a SKILL.md is read
    ok 1 - should name the Kigou layout on the reply-style line when a SKILL.md is read
      ---
      duration_ms: 1.651424
      type: 'test'
      ...
    # Subtest: should link the rule in every SKILL.md when the file names the layout
    ok 2 - should link the rule in every SKILL.md when the file names the layout
      ---
      duration_ms: 2.052795
      type: 'test'
      ...
    # Subtest: should keep every SKILL.md under its size cap when the layout is named in it
    ok 3 - should keep every SKILL.md under its size cap when the layout is named in it
      ---
      duration_ms: 4.777322
      type: 'test'
      ...
    # Subtest: should have a row with the values and the default when the README flags table is read
    ok 4 - should have a row with the values and the default when the README flags table is read
      ---
      duration_ms: 0.443346
      type: 'test'
      ...
    1..4
ok 4 - the links to the layout
  ---
  duration_ms: 9.210158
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
# duration_ms 185.62453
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
<!-- verify: written by verify.mjs; sha256:9553b146db132839 -->
env: cloud (local shell)
run: node docs/verify/kigou-style/same.mjs pages df08a41
result: pass
expect: exit 0; regex /^\d{3} pages compared with df08a41, 0 differ$/m
```
286 pages compared with df08a41, 0 differ
```

## MdFile
<!-- verify: written by verify.mjs; sha256:cb25ba663096069c -->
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
      duration_ms: 3.555548
      type: 'test'
      ...
    # Subtest: should give each symbol its one meaning when the symbols are listed
    ok 2 - should give each symbol its one meaning when the symbols are listed
      ---
      duration_ms: 1.596941
      type: 'test'
      ...
    # Subtest: should lose the 3 sentences and the symbols when the section is left out
    ok 3 - should lose the 3 sentences and the symbols when the section is left out
      ---
      duration_ms: 0.761494
      type: 'test'
      ...
    # Subtest: should name every kind of text for people when the section says where the layout applies
    ok 4 - should name every kind of text for people when the section says where the layout applies
      ---
      duration_ms: 0.908748
      type: 'test'
      ...
    # Subtest: should name the texts that stay as they are when the section says where the layout does not apply
    ok 5 - should name the texts that stay as they are when the section says where the layout does not apply
      ---
      duration_ms: 0.743843
      type: 'test'
      ...
    # Subtest: should keep a line that a tool reads free of symbols when the section lists the fixed lines
    ok 6 - should keep a line that a tool reads free of symbols when the section lists the fixed lines
      ---
      duration_ms: 0.489164
      type: 'test'
      ...
    # Subtest: should say that a heading stays plain when the section speaks of headings
    ok 7 - should say that a heading stays plain when the section speaks of headings
      ---
      duration_ms: 0.413362
      type: 'test'
      ...
    # Subtest: should ask for a full short sentence when a line is a reason, a result or an instruction
    ok 8 - should ask for a full short sentence when a line is a reason, a result or an instruction
      ---
      duration_ms: 0.35133
      type: 'test'
      ...
    # Subtest: should allow a phrase when a line is a label and a value
    ok 9 - should allow a phrase when a line is a label and a value
      ---
      duration_ms: 0.222406
      type: 'test'
      ...
    # Subtest: should ask for a normal list when people read the Markdown file on GitHub
    ok 10 - should ask for a normal list when people read the Markdown file on GitHub
      ---
      duration_ms: 0.457078
      type: 'test'
      ...
    # Subtest: should say that GitHub keeps the lines when the text is an issue, a pull request body or a comment
    ok 11 - should say that GitHub keeps the lines when the text is an issue, a pull request body or a comment
      ---
      duration_ms: 0.300373
      type: 'test'
      ...
    # Subtest: should not speak of joined lines or label lines when the section is left out
    ok 12 - should not speak of joined lines or label lines when the section is left out
      ---
      duration_ms: 0.357136
      type: 'test'
      ...
    # Subtest: should keep the short-sentence rules when the section is left out
    ok 13 - should keep the short-sentence rules when the section is left out
      ---
      duration_ms: 0.185046
      type: 'test'
      ...
    1..13
ok 1 - the rule text in a session
  ---
  duration_ms: 12.27158
  type: 'suite'
  ...
# Subtest: leaving the Kigou section out
    # Subtest: should drop only the section up to the next heading of level 2 when the text has one
    ok 1 - should drop only the section up to the next heading of level 2 when the text has one
      ---
      duration_ms: 0.097535
      type: 'test'
      ...
    # Subtest: should drop the section to the end when no heading follows it
    ok 2 - should drop the section to the end when no heading follows it
      ---
      duration_ms: 0.179816
      type: 'test'
      ...
    # Subtest: should return the text unchanged when it has no such section
    ok 3 - should return the text unchanged when it has no such section
      ---
      duration_ms: 0.198082
      type: 'test'
      ...
    # Subtest: should keep every other line of the real rule when the section is dropped
    ok 4 - should keep every other line of the real rule when the section is dropped
      ---
      duration_ms: 0.098209
      type: 'test'
      ...
    1..4
ok 2 - leaving the Kigou section out
  ---
  duration_ms: 0.696866
  type: 'suite'
  ...
# Subtest: setting the two flags of the hook
    # Subtest: should inject the whole rule when the Kigou flag is true in any case, or blank
    ok 1 - should inject the whole rule when the Kigou flag is true in any case, or blank
      ---
      duration_ms: 1.242844
      type: 'test'
      ...
    # Subtest: should inject the rule without the section when the Kigou flag is false in any case
    ok 2 - should inject the rule without the section when the Kigou flag is false in any case
      ---
      duration_ms: 0.435675
      type: 'test'
      ...
    # Subtest: should exit 2 and name the flag, the value and the fix when either flag is not valid
    ok 3 - should exit 2 and name the flag, the value and the fix when either flag is not valid
      ---
      duration_ms: 0.3353
      type: 'test'
      ...
    # Subtest: should add nothing when the reply-style flag is false whatever the Kigou flag says
    ok 4 - should add nothing when the reply-style flag is false whatever the Kigou flag says
      ---
      duration_ms: 0.816601
      type: 'test'
      ...
    # Subtest: should ignore a bad Kigou flag when the event is not a session start
    ok 5 - should ignore a bad Kigou flag when the event is not a session start
      ---
      duration_ms: 0.078138
      type: 'test'
      ...
    # Subtest: should read the Kigou flag from the environment when the hook runs as a process
    ok 6 - should read the Kigou flag from the environment when the hook runs as a process
      ---
      duration_ms: 41.484554
      type: 'test'
      ...
    1..6
ok 3 - setting the two flags of the hook
  ---
  duration_ms: 44.638884
  type: 'suite'
  ...
# Subtest: the links to the layout
    # Subtest: should name the Kigou layout on the reply-style line when a SKILL.md is read
    ok 1 - should name the Kigou layout on the reply-style line when a SKILL.md is read
      ---
      duration_ms: 1.365238
      type: 'test'
      ...
    # Subtest: should link the rule in every SKILL.md when the file names the layout
    ok 2 - should link the rule in every SKILL.md when the file names the layout
      ---
      duration_ms: 1.295713
      type: 'test'
      ...
    # Subtest: should keep every SKILL.md under its size cap when the layout is named in it
    ok 3 - should keep every SKILL.md under its size cap when the layout is named in it
      ---
      duration_ms: 1.74343
      type: 'test'
      ...
    # Subtest: should have a row with the values and the default when the README flags table is read
    ok 4 - should have a row with the values and the default when the README flags table is read
      ---
      duration_ms: 0.422475
      type: 'test'
      ...
    1..4
ok 4 - the links to the layout
  ---
  duration_ms: 5.072035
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
# duration_ms 244.960274
```

## WarnTicket
<!-- verify: written by verify.mjs; sha256:d6712f6cb201abf1 -->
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
      duration_ms: 7.974914
      type: 'test'
      ...
    # Subtest: should keep the errors and exit 1 when the ticket has a dense block and no sections
    ok 2 - should keep the errors and exit 1 when the ticket has a dense block and no sections
      ---
      duration_ms: 7.583346
      type: 'test'
      ...
    # Subtest: should leave the warnings key out when no block is over the limit
    ok 3 - should leave the warnings key out when no block is over the limit
      ---
      duration_ms: 1.924941
      type: 'test'
      ...
    1..3
ok 1 - checking a ticket with dense text
  ---
  duration_ms: 19.041225
  type: 'suite'
  ...
# Subtest: checking an old ticket
    # Subtest: should give the same result as before when the only long text is the original notes
    ok 1 - should give the same result as before when the only long text is the original notes
      ---
      duration_ms: 1.170189
      type: 'test'
      ...
    # Subtest: should still refuse an old ticket when a section is missing
    ok 2 - should still refuse an old ticket when a section is missing
      ---
      duration_ms: 1.432528
      type: 'test'
      ...
    # Subtest: should still pass when an old ticket is one dense paragraph a section
    ok 3 - should still pass when an old ticket is one dense paragraph a section
      ---
      duration_ms: 2.131495
      type: 'test'
      ...
    1..3
ok 2 - checking an old ticket
  ---
  duration_ms: 5.071017
  type: 'suite'
  ...
# Subtest: setting the Kigou flag for issue-check
    # Subtest: should warn when the flag is true or blank
    ok 1 - should warn when the flag is true or blank
      ---
      duration_ms: 8.15356
      type: 'test'
      ...
    # Subtest: should give no warnings when the flag is false
    ok 2 - should give no warnings when the flag is false
      ---
      duration_ms: 4.04509
      type: 'test'
      ...
    # Subtest: should exit 2 with the flag, the value and the fix when the flag has another value
    ok 3 - should exit 2 with the flag, the value and the fix when the flag has another value
      ---
      duration_ms: 4.037981
      type: 'test'
      ...
    1..3
ok 3 - setting the Kigou flag for issue-check
  ---
  duration_ms: 16.708028
  type: 'suite'
  ...
# Subtest: writing a ticket with Kigou lines
    # Subtest: should pass the check and the guard when the Kigou lines are under plain headings
    ok 1 - should pass the check and the guard when the Kigou lines are under plain headings
      ---
      duration_ms: 3.137601
      type: 'test'
      ...
    # Subtest: should fail the check and the guard when a heading itself holds a symbol
    ok 2 - should fail the check and the guard when a heading itself holds a symbol
      ---
      duration_ms: 1.641855
      type: 'test'
      ...
    # Subtest: should pass the check and the guard when the headings are Thai and every section has Kigou lines
    ok 3 - should pass the check and the guard when the headings are Thai and every section has Kigou lines
      ---
      duration_ms: 7.954163
      type: 'test'
      ...
    1..3
ok 4 - writing a ticket with Kigou lines
  ---
  duration_ms: 12.980253
  type: 'suite'
  ...
# Subtest: running the command as a process
    # Subtest: should print one JSON line with the warnings and exit 0 when the flag is not set
    ok 1 - should print one JSON line with the warnings and exit 0 when the flag is not set
      ---
      duration_ms: 97.888858
      type: 'test'
      ...
    1..1
ok 5 - running the command as a process
  ---
  duration_ms: 98.008625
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
# duration_ms 322.567683
```

## WarnReport
<!-- verify: written by verify.mjs; sha256:8b85b7a35e35c3b7 -->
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
      duration_ms: 4.606021
      type: 'test'
      ...
    # Subtest: should join a line to the row above when it has no symbol
    ok 2 - should join a line to the row above when it has no symbol
      ---
      duration_ms: 1.404498
      type: 'test'
      ...
    # Subtest: should read the level from the full-width spaces only when other blanks are around the symbol
    ok 3 - should read the level from the full-width spaces only when other blanks are around the symbol
      ---
      duration_ms: 0.547163
      type: 'test'
      ...
    # Subtest: should keep the plain line as a paragraph when it comes before the first Kigou line
    ok 4 - should keep the plain line as a paragraph when it comes before the first Kigou line
      ---
      duration_ms: 0.497543
      type: 'test'
      ...
    # Subtest: should show rows when the paragraph is in a quote
    ok 5 - should show rows when the paragraph is in a quote
      ---
      duration_ms: 0.454583
      type: 'test'
      ...
    # Subtest: should show HTML as text when it is in a row, a joined line or the line before
    ok 6 - should show HTML as text when it is in a row, a joined line or the line before
      ---
      duration_ms: 0.503743
      type: 'test'
      ...
    # Subtest: should clean the result with the row markup allowed when the page is drawn
    ok 7 - should clean the result with the row markup allowed when the page is drawn
      ---
      duration_ms: 0.424217
      type: 'test'
      ...
    # Subtest: should have a two-column style for a row when the page is built
    ok 8 - should have a two-column style for a row when the page is built
      ---
      duration_ms: 0.660041
      type: 'test'
      ...
    1..8
ok 1 - showing Kigou lines on the report page
  ---
  duration_ms: 10.919238
  type: 'suite'
  ...
# Subtest: links and code spans around the rows of the report page
    # Subtest: should keep a reference link when its definition stands anywhere in the report
    ok 1 - should keep a reference link when its definition stands anywhere in the report
      ---
      duration_ms: 0.672205
      type: 'test'
      ...
    # Subtest: should leave the paragraph to marked when the symbol is inside a code span that wraps
    ok 2 - should leave the paragraph to marked when the symbol is inside a code span that wraps
      ---
      duration_ms: 1.408551
      type: 'test'
      ...
    1..2
ok 2 - links and code spans around the rows of the report page
  ---
  duration_ms: 2.391536
  type: 'suite'
  ...
# Subtest: report text with no Kigou line
    # Subtest: should give the paragraph of marked when the text has no symbol
    ok 1 - should give the paragraph of marked when the text has no symbol
      ---
      duration_ms: 0.83683
      type: 'test'
      ...
    # Subtest: should give the paragraph of marked when a symbol is only in the middle of a line or in code
    ok 2 - should give the paragraph of marked when a symbol is only in the middle of a line or in code
      ---
      duration_ms: 1.722753
      type: 'test'
      ...
    # Subtest: should give the paragraph of marked when a symbol has no text after it or is not a listed one
    ok 3 - should give the paragraph of marked when a symbol has no text after it or is not a listed one
      ---
      duration_ms: 0.754766
      type: 'test'
      ...
    # Subtest: should leave the paragraph to marked when it is a direct child of a list item
    ok 4 - should leave the paragraph to marked when it is a direct child of a list item
      ---
      duration_ms: 0.302646
      type: 'test'
      ...
    # Subtest: should leave the paragraph to marked when the walk never saw its token
    ok 5 - should leave the paragraph to marked when the walk never saw its token
      ---
      duration_ms: 0.348852
      type: 'test'
      ...
    1..5
ok 3 - report text with no Kigou line
  ---
  duration_ms: 4.209479
  type: 'suite'
  ...
# Subtest: building a report with dense text
    # Subtest: should name each dense block on stderr and still build the page when the flag is not set
    ok 1 - should name each dense block on stderr and still build the page when the flag is not set
      ---
      duration_ms: 95.258018
      type: 'test'
      ...
    # Subtest: should print nothing on stderr when every block is within the limit
    ok 2 - should print nothing on stderr when every block is within the limit
      ---
      duration_ms: 85.582479
      type: 'test'
      ...
    # Subtest: should still refuse the report when a needed section is missing next to a dense block
    ok 3 - should still refuse the report when a needed section is missing next to a dense block
      ---
      duration_ms: 81.509789
      type: 'test'
      ...
    # Subtest: should build the page with no layout warning when ticket-writer is not installed next to the skill
    ok 4 - should build the page with no layout warning when ticket-writer is not installed next to the skill
      ---
      duration_ms: 81.547018
      type: 'test'
      ...
    # Subtest: should name the copy when only the translated text that the page shows is dense
    ok 5 - should name the copy when only the translated text that the page shows is dense
      ---
      duration_ms: 91.242854
      type: 'test'
      ...
    # Subtest: should give no warning when the module of ticket-writer was not found
    ok 6 - should give no warning when the module of ticket-writer was not found
      ---
      duration_ms: 1.54725
      type: 'test'
      ...
    # Subtest: should print no warning when the Kigou flag is false
    ok 7 - should print no warning when the Kigou flag is false
      ---
      duration_ms: 161.331416
      type: 'test'
      ...
    # Subtest: should exit 2 with the flag, the value and the fix and write no page when the Kigou flag has another value
    ok 8 - should exit 2 with the flag, the value and the fix and write no page when the Kigou flag has another value
      ---
      duration_ms: 78.983645
      type: 'test'
      ...
    # Subtest: should exit 2 for a bad flag value before it reads the report when the report is missing too
    ok 9 - should exit 2 for a bad flag value before it reads the report when the report is missing too
      ---
      duration_ms: 89.761421
      type: 'test'
      ...
    1..9
ok 4 - building a report with dense text
  ---
  duration_ms: 770.804818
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
# duration_ms 944.844414
```

## Count
<!-- verify: written by verify.mjs; sha256:97c2c3db6fb65cb5 -->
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
      duration_ms: 1.69914
      type: 'test'
      ...
    # Subtest: should count the words between which there is no space when the text is Thai
    ok 2 - should count the words between which there is no space when the text is Thai
      ---
      duration_ms: 2.679505
      type: 'test'
      ...
    # Subtest: should count both languages when the text mixes Thai and English
    ok 3 - should count both languages when the text mixes Thai and English
      ---
      duration_ms: 0.263638
      type: 'test'
      ...
    # Subtest: should count one word when the text is a code span or a URL
    ok 4 - should count one word when the text is a code span or a URL
      ---
      duration_ms: 0.467191
      type: 'test'
      ...
    # Subtest: should count zero when the text holds no word
    ok 5 - should count zero when the text holds no word
      ---
      duration_ms: 0.318478
      type: 'test'
      ...
    1..5
ok 1 - counting the words of a text
  ---
  duration_ms: 6.872446
  type: 'suite'
  ...
# Subtest: finding the dense blocks of a text
    # Subtest: should name the first line and the word count when a paragraph is over the limit
    ok 1 - should name the first line and the word count when a paragraph is over the limit
      ---
      duration_ms: 3.403102
      type: 'test'
      ...
    # Subtest: should allow a block when it holds exactly the limit and name it when it holds one word more
    ok 2 - should allow a block when it holds exactly the limit and name it when it holds one word more
      ---
      duration_ms: 0.934381
      type: 'test'
      ...
    # Subtest: should find a dense block when the paragraph is Thai with no space
    ok 3 - should find a dense block when the paragraph is Thai with no space
      ---
      duration_ms: 2.31306
      type: 'test'
      ...
    # Subtest: should name every block in order when the text holds more than one
    ok 4 - should name every block in order when the text holds more than one
      ---
      duration_ms: 0.876526
      type: 'test'
      ...
    # Subtest: should count nothing when the long text is a heading, a table, a quote, code or an HTML comment
    ok 5 - should count nothing when the long text is a heading, a table, a quote, code or an HTML comment
      ---
      duration_ms: 0.950946
      type: 'test'
      ...
    # Subtest: should keep the right line number when code and comments come before the block
    ok 6 - should keep the right line number when code and comments come before the block
      ---
      duration_ms: 0.613577
      type: 'test'
      ...
    # Subtest: should end a block when a heading, a table, a quote, a fence, a list item or a Kigou line follows with no blank line
    ok 7 - should end a block when a heading, a table, a quote, a fence, a list item or a Kigou line follows with no blank line
      ---
      duration_ms: 2.11625
      type: 'test'
      ...
    # Subtest: should judge each list item alone when a list holds many words
    ok 8 - should judge each list item alone when a list holds many words
      ---
      duration_ms: 1.134387
      type: 'test'
      ...
    # Subtest: should count the text after the code when a fence opens in a list item or a line only starts with a code span
    ok 9 - should count the text after the code when a fence opens in a list item or a line only starts with a code span
      ---
      duration_ms: 0.539866
      type: 'test'
      ...
    # Subtest: should warn when a block holds 61 words and skip a fence in a numbered item
    ok 10 - should warn when a block holds 61 words and skip a fence in a numbered item
      ---
      duration_ms: 0.305128
      type: 'test'
      ...
    # Subtest: should count the text when an HTML comment never closes
    ok 11 - should count the text when an HTML c
... [cut: the output was 8513 chars; the first and last 4000 are kept] ...
     ---
      duration_ms: 0.358778
      type: 'test'
      ...
    # Subtest: should count a line with no marker as part of the item when it follows a list item or a Kigou line
    ok 14 - should count a line with no marker as part of the item when it follows a list item or a Kigou line
      ---
      duration_ms: 0.42014
      type: 'test'
      ...
    # Subtest: should start a new block at each Kigou symbol when the lines follow each other
    ok 15 - should start a new block at each Kigou symbol when the lines follow each other
      ---
      duration_ms: 2.347913
      type: 'test'
      ...
    # Subtest: should stay one block when a symbol is only in the middle of the lines
    ok 16 - should stay one block when a symbol is only in the middle of the lines
      ---
      duration_ms: 0.329125
      type: 'test'
      ...
    # Subtest: should skip the original notes when the heading names them in any listed way
    ok 17 - should skip the original notes when the heading names them in any listed way
      ---
      duration_ms: 0.723166
      type: 'test'
      ...
    # Subtest: should count again when a heading of the same or a higher level ends the original notes
    ok 18 - should count again when a heading of the same or a higher level ends the original notes
      ---
      duration_ms: 0.543509
      type: 'test'
      ...
    # Subtest: should count the text when a heading only contains the words of the notes heading
    ok 19 - should count the text when a heading only contains the words of the notes heading
      ---
      duration_ms: 0.217886
      type: 'test'
      ...
    # Subtest: should find nothing when the text is empty
    ok 20 - should find nothing when the text is empty
      ---
      duration_ms: 0.12667
      type: 'test'
      ...
    1..20
ok 2 - finding the dense blocks of a text
  ---
  duration_ms: 542.106289
  type: 'suite'
  ...
# Subtest: writing the warnings
    # Subtest: should write one line with the line number, the count and the limit when a block is dense
    ok 1 - should write one line with the line number, the count and the limit when a block is dense
      ---
      duration_ms: 0.422133
      type: 'test'
      ...
    # Subtest: should write no warning when every block is within the limit
    ok 2 - should write no warning when every block is within the limit
      ---
      duration_ms: 0.295371
      type: 'test'
      ...
    # Subtest: should warn when the flag is true in any case, or blank
    ok 3 - should warn when the flag is true in any case, or blank
      ---
      duration_ms: 0.695222
      type: 'test'
      ...
    # Subtest: should write no warning when the flag is false in any case
    ok 4 - should write no warning when the flag is false in any case
      ---
      duration_ms: 0.168416
      type: 'test'
      ...
    # Subtest: should throw a FlagError with the flag and the value when the flag is not true or false
    ok 5 - should throw a FlagError with the flag and the value when the flag is not true or false
      ---
      duration_ms: 0.724307
      type: 'test'
      ...
    1..5
ok 3 - writing the warnings
  ---
  duration_ms: 2.557384
  type: 'suite'
  ...
# Subtest: random texts
    # Subtest: should find exactly the dense blocks that were built in when the text is made of random parts
    ok 1 - should find exactly the dense blocks that were built in when the text is made of random parts
      ---
      duration_ms: 70.003573
      type: 'test'
      ...
    # Subtest: should return ordered lines inside the text with counts over the limit when the text is random characters
    ok 2 - should return ordered lines inside the text with counts over the limit when the text is random characters
      ---
      duration_ms: 15.686556
      type: 'test'
      ...
    1..2
ok 4 - random texts
  ---
  duration_ms: 85.836668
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
# duration_ms 811.285988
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
<!-- verify: written by verify.mjs; sha256:ebb6aed69cbd46bc -->
env: cloud (local shell)
run: node docs/verify/kigou-style/same.mjs issues df08a41
result: pass
expect: exit 0; regex /^\d+ issues compared with df08a41, 0 differ$/m
```
21 of them get a warning about dense text
44 issues compared with df08a41, 0 differ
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

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:490346ae46167855 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| new issues and PRs with a text block over 60 words (counted after the merge) | 22 of 43 open issues, 10 of the last 20 closed PRs | 0 of the next 10 | Rule, WarnTicket, WarnReport | met |
| real samples that Nut finds easier to scan | 0 of 3 | 3 of 3 | Samples | met |
